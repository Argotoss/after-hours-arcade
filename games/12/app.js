(() => {
  'use strict';
  const {W,H,levels,toolkit,types,piece,clamp,inside,size,deg}=Office;
  const allTools=[...toolkit,'gate'],annex=Office.wingStart,oddTools=Office.oddTools;
  const annexTools=[...oddTools,'ramp','ball'];
  let oddDrawer=false,from=0,lastOdd=annex;
  let verdict=null,examinerTime=-1,previousMood='',lastSceneTime=-1;
  let lastFlight=[],pin='';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {g,c,path,rect,label,part,icon,dark,N,red,gold}=Art;
  const $=id=>document.getElementById(id);
  const el=(id,html)=>$(id).innerHTML=html;
  const show=(id,visible)=>$(id).hidden=!visible;
  const bind=(id,fn)=>$(id).onclick=fn;
  const pad=i=>String(i).padStart(2,'0');
  const sandbox=levels.findIndex(l=>l.sandbox), key='bad-patent-office-v1';
  const state={current:0,files:{},best:{},filings:{},ribbons:{},sound:false,music:true};
  const validPart=(l,p)=>p&&(toolkit.includes(p.type)||(l.sandbox&&p.type==='gate')||
    ((l.sandbox||l.wing)&&oddTools.includes(p.type)))&&[p.x,p.y,p.a].every(Number.isFinite);
  const cleanParts=(l,file)=>file.slice(0,40).filter(p=>validPart(l,p)).map(p=>
    piece(p.type,clamp(p.x,0,W),clamp(p.y,0,H),p.a%360));
  try{
    const raw=JSON.parse(localStorage.getItem(key));
    if(raw && typeof raw==='object') {
      if(Number.isInteger(raw.current)&&levels[raw.current])state.current=raw.current;
      levels.forEach((l,i)=>{
        const file=raw.files?.[i];
        if(Array.isArray(file))state.files[i]=cleanParts(l,file);
        const best=raw.best?.[i];
        if(!l.sandbox&&Number.isInteger(best)&&best>=0&&best<=40)state.best[i]=best;
        const f=raw.filings?.[i];
        if(l.wing&&Array.isArray(f?.build)&&f.build.length&&f.build.length<=40&&Number.isInteger(f.score)&&f.score>=0&&f.score<=100){
          const savedBuild=cleanParts(l,f.build);
          if(savedBuild.length===f.build.length)
            state.filings[i]={score:f.score,build:savedBuild,route:OddTrace.clean(f.route)};
        }
      });
      state.ribbons=OddRibbons.restore(raw.ribbons,cleanParts);
      if(Number.isInteger(raw.from)&&levels[raw.from]&&!levels[raw.from].wing)from=raw.from;
      if(Number.isInteger(raw.lastOdd)&&levels[raw.lastOdd]?.wing)lastOdd=raw.lastOdd;
      state.sound=raw.sound===true;state.music=raw.music!==false;
    }
  }catch{}
  let n,level,build,undo=[],redo=[],sel=-1,tool=null,drag=null,ghost=false;
  let film=null,speed=1,blueprint=false,pan=0,zoom=false;
  let sim=null,running=false,raf=0,last=0,carry=0,events=0,notice;
  document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
  el('logo',Art.logo());
  function save() {
    if(level.wing)lastOdd=n;else from=n;
    state.current=n;state.from=from;state.lastOdd=lastOdd;state.files[n]=build;
    try{localStorage.setItem(key,JSON.stringify(state));el('saved',icon('check')+'Saved locally')}
    catch{el('saved','Session only · saving unavailable')}
  }
  function speak(msg,ms=2600){
    clearTimeout(notice);show('note',!!msg);
    if(msg){$('note').textContent=msg;notice=setTimeout(()=>show('note',false),ms)}
  }
  function setSound(){
    el('sound',icon(state.sound?'sound':'mute'));
    $('sound').title=state.sound?'Mute sound':'Enable sound';
    $('sound').setAttribute('aria-label',$('sound').title);
    Sound.music(state.music);
    if(!state.sound||!navigator.userActivation||navigator.userActivation.isActive)Sound.enable(state.sound);
  }
  function fileTag(){
    const result=state.best[n];
    $('number').className='case-tag'+(result!=null?(result<=level.par?' medal':' completed'):'');
    el('number',level.sandbox?icon('sandbox'):(level.wing?'WING':'CASE')+'<strong>'+pad(level.wing?n-annex+1:n+1)+'</strong>');
    $('number').title=level.sandbox?'Load a sample invention':'Read the commission';
    $('number').setAttribute('aria-label',$('number').title);
  }
  function setView(x){
    const rect=$('stage').getBoundingClientRect();
    const width=Math.min(W*.75,H*rect.width/rect.height);
    pan=clamp(x,0,W-width);
    $('stage').setAttribute('viewBox',pan+' 0 '+width+' '+H);
    $('zoom').textContent='−';
    $('zoom').setAttribute('aria-label','Fit drawing');
    $('zoom').title='Fit drawing';
    preview();
  }
  bind('zoom',()=>{
    if(zoom){resetView();preview();return}
    zoom=true;setView((build[sel]?.x??W/2)-W*.32);
    speak('Drag the paper to pan.',1800);
  });
  function resetView(){
    zoom=false;pan=0;
    $('stage').setAttribute('viewBox','0 0 '+W+' '+H);
    $('zoom').textContent='+';
    $('zoom').setAttribute('aria-label','Enlarge the drawing');
    $('zoom').title='Enlarge the drawing';
  }
  function closeHint(){
    show('guidebox',false);show('hint',!sim);
  }
  function openCase(index){
    stop();film=sim=verdict=null;drag=tool=null;sel=-1;n=index;level=levels[n];ghost=n===0;blueprint=false;
    lastFlight=[];pin='';
    closeHint();resetView();
    if(level.royal)ghost=true;
    oddDrawer=!!level.wing;
    document.body.classList.toggle('annex',oddDrawer);
    el('annex',level.wing?'← <span>Workshop</span>':'✦ <span>Oddities</span>');
    $('annex').title=level.wing?'Back to the workshop':'Visit the Oddities wing';
    $('annex').setAttribute('aria-label',$('annex').title);
    drawTray();
    build=state.files[n]||[];undo=[];redo=[];
    $('title').textContent=level.title;$('brief').textContent=level.brief;
    fileTag();
    el('hint',level.sandbox?icon('folder')+'Samples':icon('bulb')+'Hint');
    $('hint').title=level.sandbox?'Load a sandbox sample':'Examiner’s hint (H)';
    $('sandbox').classList.toggle('active',!!level.sandbox);
    $('modal').close();speak();save();edit();
  }
  function pose(p){return 'translate('+p.x+' '+p.y+') rotate('+(p.spin??p.a)+')'}
  function placed(q){
    return build.some(p=>p.type===q.type&&p.x===q.x&&p.y===q.y&&
      (p.type==='ball'||p.type==='bell'||(p.a-q.a)%360===0));
  }
  function visibleGuide(){
    return !sim&&!blueprint&&ghost&&level.guide&&(!level.royal||!build.length)&&
      !build.some(p=>Math.hypot(p.x-level.guide.x,p.y-level.guide.y)<70);
  }
  function stencil(p,i=0){
    if(p.type!=='portal')return illustration(p);
    const cups=[...level.fixed,...level.solution.slice(0,i)].filter(p=>p.type==='portal');
    return WingUI.draw(p,0,cups.length);
  }
  function suggestPart(){
    if(sim)return;
    const next=blueprint?level.solution.find(q=>!placed(q)):level.royal&&!build.length?level.guide:null;
    const flip=next&&!visibleTools().includes(next.type);
    $('swap').classList.toggle('suggested',!!flip);
    $('swap').title=flip?'Find the '+types[next.type].name.toLowerCase()+' here (Q)':'Change parts tray (Q)';
    for(const button of document.querySelectorAll('.part')){
      const type=button.dataset.type,pick=type===next?.type;
      button.classList.toggle('suggested',pick);
      button.title=(pick?'Next on the drawing. ':'')+types[type].help;
    }
  }
  function scene() {
    let board=level.bed?Art.bedside(sim?.count>0):'';
    level.cats.forEach(([x,y],i)=>board+=g('translate('+x+' '+y+')',catArt(sim?.cat===i)));
    if(n===0&&!sim) {
      board+=g('rotate(-7 200 60)',label(172,54,'Start here','script',dark))+
        path('M164 49Q142 45 132 58m0-10v10l10 0','none','stroke="'+dark+'" stroke-width="2.3"')+
        g('rotate(-8 790 203)',label(752,200,'Ring me!','script',dark))+
        path('M793 210Q818 221 829 253l-12-7m12 7 3-13','none','stroke="'+dark+'" stroke-width="2.5"')+
        path('M78 77l-9-2m13-10-12-7m18-2-7-11','none','stroke="'+red+'"')+
        g('rotate(-6 260 366)',label(247,373,'Shhh…','script',N))+
        path('M301 382q21 18 58 11m-10-7 10 7-10 8','none','stroke-width="2"');
    }
    board+=WingUI.scenery(level,sim,build);
    updateExaminer(true);
    el('scenery',board);
    let hint='';
    if(!sim&&blueprint) {
      hint=level.solution.map((p,i)=>placed(p)?'':g(pose(p),stencil(p,i),'opacity=".33"')).join('');
    } else if(visibleGuide()){
      const p=level.guide,{w,h}=size(p);
      hint=oddTools.includes(p.type)?g(pose(p),stencil(p),'opacity=".32"'):
        g(pose(p),rect(-w/2,-h/2-3,w,h+6,5,'#ffcc6a55','stroke-dasharray="7 6" stroke="#358e85" stroke-width="2.5"'));
      if(p.type==='portal')hint+=g(pose(p),c(0,0,38,'none','stroke-dasharray="7 6" stroke="#8860aa"'));
      if(n===0)hint+=g('rotate(-5 454 145)',label(362,136,'Drag a ramp here','script',dark))+
        path('M441 148q27 33-4 64l-1-13m1 13 13-4','none','stroke="'+dark+'" stroke-width="2.4"');
    }
    el('ghost',hint);
    suggestPart();
    show('empty',level.sandbox&&!build.length&&!tool&&!sim);
  }
  // Stamp on the last chime. Rewinding restores the same gesture.
  function updateExaminer(force=false){
    if(!level.wing||sim?.cascade!=null){
      if($('examiner').childElementCount)el('examiner','');
      return;
    }
    const lastRing=sim?.count&&sim.count===level.fixed.filter(p=>p.goal&&p.type==='bell').length;
    const mood=sim?(sim.ended==='cat'?'cat':sim.ended&&sim.ended!=='win'?'miss':lastRing?'success':'watch'):tool||sel>=0?'inspect':'idle';
    const time=reduced.matches?1:!sim?.t?0:lastRing?sim.t-(film.events.slice(0,sim.eventCount).findLast(e=>e.kind==='ring')?.t??0):sim.t;
    const tick=Math.floor(time*15);
    if(force||previousMood!==mood||tick!==examinerTime){
      previousMood=mood;examinerTime=tick;
      el('examiner',WingUI.examiner(level,mood,time));
    }
  }
  function illustration(p,j=Infinity) {
    if(!oddTools.includes(p.type))return part(p);
    const cups=p.type==='portal'?(sim?.parts||[...level.fixed,...build]).slice(0,j).filter(q=>q.type==='portal').length:0;
    if(reduced.matches&&sim)return WingUI.draw({...p,fired:-10},0,cups);
    return WingUI.draw(p,sim?.t||0,cups);
  }
  function drawing(p,j) {
    let body=illustration(p,j);
    if(p.type==='bell'&&p.goal){
      const index=level.fixed.filter(q=>q.type==='bell'&&q.goal).findIndex(q=>q.x===p.x&&q.y===p.y);
      if(!p.on)body+=path('M-25 -17l-7-7m3 17-11-3M26-17l7-7m-3 17 10-3','none','stroke-width="2.5"');
      if(!p.on&&level.ordered)body+=c(0,-46,13,gold,'stroke-width="2"')+label(0,-40,index+1,'index');
    }
    if(p.type==='fan')body+=path('M50-18h166M45 0h196M50 18h166','none','class="wind" stroke="#21877c" opacity=".6" stroke-width="2" stroke-dasharray="12 9"');
    if(!sim&&sel>=0&&j===sel+level.fixed.length&&!drag) {
      const {w,h}=size(p);body=rect(-w/2-7,-h/2-7,w+14,h+14,7,'#71d5cc35','stroke="#167e79" stroke-width="2" stroke-dasharray="5 4"')+body;
    }
    return g(pose(p),body,'id="p'+j+'"');
  }
  function render() {
    scene();
    const parts=sim?sim.parts:[...level.fixed,...build];
    el('pieces',parts.map((p,j)=>({p,j})).sort((a,b)=>(a.p.type==='ball')-(b.p.type==='ball')).map(({p,j})=>drawing(p,j)).join(''));
    preview();
  }
  function placeScreen(p){
    return new DOMPoint(p.x,p.y).matrixTransform($('stage').getScreenCTM());
  }
  function preview() {
    el('preview',tool&&tool.visible?g(pose(tool),illustration(tool),'opacity=".7"'):'');
    const chosen=sel>=0&&!tool&&!drag&&!sim;
    show('selection',chosen);
    show('flip',chosen&&oddTools.includes(build[sel].type));
    if(chosen){
      const p=build[sel],pos=placeScreen(p),b=$('paper').getBoundingClientRect();
      const y=pos.y-b.top, gap=Math.abs(Math.sin(deg(p.a)))*size(p).w/2+30;
      const inset=$('selection').offsetWidth/2+6;
      $('selection').style.left=clamp(pos.x-b.left,inset,b.width-inset)+'px';
      $('selection').style.top=clamp(y>gap+52?y-gap-48:y+gap,5,b.height-54)+'px';
    }
    document.querySelectorAll('.part').forEach(b=>b.classList.toggle('active',b.dataset.type===tool?.type));
  }
  function actions(){
    for(const id of ['undo','redo','reset','hint','drawer','zoom'])show(id,!sim);
    show('playback',!!sim);show('hint',!sim&&$('guidebox').hidden);
    const extras=level.wing||level.sandbox?'<kbd>Q</kbd> Swap trays &nbsp; '+(oddDrawer?'<kbd>F</kbd> Flip &nbsp; ':''):'';
    el('instructions',sim?'<kbd>Space</kbd> Play / pause &nbsp; <kbd>←</kbd> <kbd>→</kbd> Step &nbsp; <kbd>Esc</kbd> Edit':
      extras+'<kbd>R</kbd> Rotate &nbsp; <kbd>Del</kbd> Remove &nbsp; <kbd>Space</kbd> Run / pause');

    show('rewind',!!sim);
    $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
    const [ic,name]=!sim?['play','Run test']:running?['pause','Pause']:!sim.ended?['play','Resume']:sim.ended==='win'?['next',(n===sandbox-1||n===levels.length-1)?'All cases':'Next case']:['play','Retry'];
    el('run',icon(ic)+name);$('run').title=name+' (Space)';
    document.querySelectorAll('.part').forEach(b=>b.disabled=!!sim);
    $('paper').classList.toggle('testing',!!sim);
    $('paper').classList.toggle('paused',!!sim&&!running);
  }
  function edit(){
    clearScene();show('result',false);el('trace','');el('effects','');
    actions();render();reference();
  }
  function reference(cycle=false){
    const best=state.filings[n]?.route||[];
    const options=[''];
    if(lastFlight.length>1)options.push('last');
    if(best.length>1&&(!lastFlight.length||JSON.stringify(lastFlight)!==JSON.stringify(best)))options.push('best');
    if(pin&&!options.includes(pin))pin=options[1]||'';
    const next=()=>options[(options.indexOf(pin)+1)%options.length];
    if(cycle){
      pin=next();
      speak(pin==='best'?'Green ink shows your highest-scoring flight.':pin==='last'?'Violet ink shows the last flight.':'Flight path hidden.');
    }
    const button=$('compare');
    button.dataset.pin=pin;
    button.querySelector('span').textContent=pin==='last'?'Last':pin==='best'?'Best':'Trace';
    button.title=({last:'Trace the last flight',best:'Trace your highest-scoring flight','':'Hide the flight path'})[next()]+' (T)';
    button.setAttribute('aria-label',button.title);
    show('compare',!sim&&level.wing&&options.length>1);
    el('reference',pin?OddTrace.draw(pin==='last'?lastFlight:best,pin):'');
  }
  bind('compare',()=>{if(!sim&&level.wing)reference(true)});
  function commit(next,select=-1) {
    if(next.length>40){tool=drag=null;render();speak('Forty parts! The paperwork drawer is full.');return}
    undo.push(build);if(undo.length>90)undo.shift();
    build=next;redo=[];sel=select;tool=drag=null;save();edit();
  }
  function back(forward){
    if(sim)return;
    const from=forward?redo:undo;
    if(!from.length)return;
    (forward?undo:redo).push(build);build=from.pop();sel=-1;tool=drag=null;save();edit();
  }
  function turn(dir){
    if(sim||(drag&&!drag.new))return;
    const p=tool||build[sel];if(!p)return;
    const a=(p.a+dir*15+360)%360;
    if(tool){p.a=a;preview()}
    else commit(build.map((v,i)=>i===sel?{...p,a}:v),sel);
    Sound.play('rotate');
  }
  function remove(){if(sel>=0&&!sim){commit(build.filter((_,i)=>i!==sel));Sound.play('remove')}}
  function choose(type,kbd=false) {
    if(sim||drag)return;
    closeHint();speak();
    const guide=blueprint&&level.solution.find(q=>q.type===type&&!placed(q));
    const pos=guide||(visibleGuide()&&level.guide.type===type?level.guide:{x:W/2,y:H/2});
    sel=-1;tool={...piece(type,pos.x,pos.y),visible:kbd};if(guide)tool.a=guide.a;render();Sound.play('select');
    if(kbd)$('stage').focus({preventScroll:true});
  }
  function add(){
    const {type,x,y,a}=tool;
    commit([...build,piece(type,x,y,a)],build.length);Sound.play('place');speak();
  }
  function point(e){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform($('stage').getScreenCTM().inverse());
  }
  const inSheet=p=>p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H;
  function snap(x,y,free=false) {
    const moving=tool||drag?.start;
    if(!free&&blueprint&&moving){
      const match=level.solution.find(q=>q.type===moving.type&&Math.hypot(q.x-x,q.y-y)<45);
      if(match)return {x:match.x,y:match.y,a:match.a};
    }
    if(!free&&visibleGuide()&&level.guide.type===moving?.type&&Math.hypot(level.guide.x-x,level.guide.y-y)<40)
      return {x:level.guide.x,y:level.guide.y};
    return {x:clamp(Math.round(x/5)*5,15,W-15),y:clamp(Math.round(y/5)*5,15,H-15)};
  }
  function visibleTools(){return oddDrawer?annexTools:allTools}
  function drawTray(){
    show('swap',level.wing||level.sandbox);
    $('drawer').classList.toggle('has-swap',!!(level.wing||level.sandbox));
    $('swap').textContent=oddDrawer?'Basics':'Oddities';
    $('parts').classList.toggle('free-build',!!level.sandbox&&!oddDrawer);
    el('parts',visibleTools().map((type,i)=>'<button class="part" data-type="'+type+'" title="'+types[type].help+'"><small>'+(i+1)+'</small>'+(oddTools.includes(type)?WingUI.icon(type):Art.iconPart(type))+types[type].name+'</button>').join(''));
    document.querySelectorAll('.part').forEach(btn=>{
      btn.onpointerdown=e=>{
        if(sim||e.button!==0||drag||!e.isPrimary)return;e.preventDefault();
        choose(btn.dataset.type);drag={new:true,id:e.pointerId};
        btn.setPointerCapture(e.pointerId);
      };
      btn.onclick=e=>{if(e.detail===0)choose(btn.dataset.type,true)};
    });
    const gate=document.querySelector('.part[data-type="gate"]');
    if(gate)gate.hidden=!level.sandbox;
  }
  bind('swap',()=>{if(!sim){drag=tool=null;oddDrawer=!oddDrawer;drawTray();actions();render()}});
  bind('annex',()=>openCase(level.wing?from:lastOdd));
  $('stage').onpointerdown=e=>{
    if(sim||e.button!==0||drag||!e.isPrimary)return;e.preventDefault();
    const p=point(e);speak();closeHint();
    if(tool&&!inSheet(p)){speak('Move closer to the center of the drawing.');return}
    if(tool){Object.assign(tool,snap(p.x,p.y));add();return}
    sel=build.findLastIndex(v=>inside(v,p.x,p.y,10));
    if(sel>=0){
      const q=build[sel];drag={id:e.pointerId,dx:p.x-q.x,dy:p.y-q.y,start:q};$('stage').setPointerCapture(e.pointerId);
    } else if(zoom&&!tool){
      drag={pan:true,x:e.clientX,origin:pan,id:e.pointerId};
      $('stage').setPointerCapture(e.pointerId);
    } else if(level.fixed.some(v=>inside(v,p.x,p.y))) speak('Fixed to the drawing. Add parts from the tray below.');
    render();
  };
  window.addEventListener('pointermove',e=>{
    if(sim||!e.isPrimary)return;
    const p=point(e);
    if(tool){
      tool.visible=inSheet(p);Object.assign(tool,snap(p.x,p.y));preview();
      $('stage').style.cursor='crosshair';
    }else if(drag?.pan){
      setView(drag.origin-(e.clientX-drag.x)/$('stage').getScreenCTM().a);
    }else if(drag){
      const next={...drag.start,...snap(p.x-drag.dx,p.y-drag.dy)};drag.next=next;
      $('p'+(level.fixed.length+sel))?.setAttribute('transform',pose(next));
    }else $('stage').style.cursor=build.some(q=>inside(q,p.x,p.y))?'grab':'default';
  });
  window.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;
    if(d.pan)return;
    if(d.new&&tool){
      const loc=point(e);
      if(inSheet(loc)){Object.assign(tool,snap(loc.x,loc.y));add()}
      else speak((level.wing&&oddTools.includes(tool.type)?GooseExaminer.advice('inspect',tool.type):types[tool.type].help)+' Tap to place.');
    }
    else if(d.next&&inSheet(point(e))&&(d.next.x!==d.start.x||d.next.y!==d.start.y||d.next.a!==d.start.a)){
      commit(build.map((v,i)=>i===sel?d.next:v),sel);Sound.play('place');
    }else render();
  });
  window.addEventListener('pointercancel',()=>{if(drag){tool=drag=null;render()}});
  function stop(){
    running=false;cancelAnimationFrame(raf);Sound.running(false);
  }
  function rewind(){
    if(!sim)return;
    if(level.wing&&sim.tick)lastFlight=OddTrace.take(sim,film.events);
    stop();sim=film=verdict=null;Sound.play('rewind');edit();
  }
  function traceAndRevise(){
    pin='last';rewind();
    speak('Violet ink shows your last flight. Tap the path icon to change or hide it.',3400);
  }
  const descriptions={
    portal:'Teacup transfer',glove:'Knockout punch',magnet:'Magnetic pull',parasol:'Parasol jump',bubble:'Soap flight',copier:'Ball copied',
    tap:'Impact',flip:'Lever tipped',click:'Switch pressed',boing:'Spring fired',
    ring:'Goal bell rang',chime:'Practice bell rang',meow:'Cat startled',
    cat:'Cat awake',miss:'Test failed',win:'Patent approved',done:'Test finished'
  };
  const breakfast=[
    [0,'By royal appointment',''],
    [.36,'The breakfast bell','chime'],
    [1.05,'A gentle tap','flip'],
    [1.27,'Toaster armed','click'],
    [1.82,'Toast takes flight','boing'],
    [2.32,'Butter goes into orbit','tap'],
    [3.30,'One formal collar','honk'],
    [3.92,'A very buttery crown','ring'],
    [4.8,'Long live the loaf!','win']
  ];
  function timeBar(){
    $('clock').textContent=sim.t.toFixed(2)+' s';
    $('slider').max=Math.max(1,film.end);$('slider').value=film.position;
    $('slider').setAttribute('aria-valuetext',sim.t.toFixed(2)+' seconds');
    if(!sim.ended){show('review',false);show('testState',true)}
    $('testState').textContent=sim.ended?'Test report':!running?'Paused':sim.cascade!=null?'Breakfast':'Testing…';
    const total=level.fixed.filter(p=>p.type==='bell'&&p.goal).length;
    const buttons=sim.parts.filter(p=>p.type==='switch'&&p.goal);
    const status=level.sandbox?build.length+' part'+(build.length===1?'':'s'):
      buttons.length&&level.wing?sim.count+'/'+total+' bells · '+buttons.filter(p=>p.on).length+'/'+buttons.length+' switches':
      sim.count+' of '+total+' bell'+(total===1?'':'s');
    if($('eventStatus').textContent!==status)$('eventStatus').textContent=status;
    $('step').disabled=!!sim.ended;
    const event=film.events[sim.eventCount-1];
    let detail='Ball released';
    if(event){
      const on=sim.parts[event.id];
      detail=(descriptions[event.kind]||'Contact')+(event.kind==='tap'?' on '+types[on.type].name.toLowerCase():'');
      if(!sim.ended)detail+='  ·  '+event.t.toFixed(2)+' s';
    }
    $('lastEvent').textContent=sim.cascade!=null?breakfast.findLast(([at])=>at<=sim.cascade)[1]:detail;
    const marks=film.events.filter(e=>!['win','cat','done'].includes(e.kind)).slice(-40);
    if(level.royal&&film.events.at(-1)?.kind==='win'){
      const start=film.events.at(-1).t;
      for(const [at] of breakfast)marks.push({kind:'breakfast',t:start+at});
    }
    el('markers',marks.map(e=>'<i class="'+e.kind+'" style="left:'+Math.min(100,e.t/(Math.max(1,film.end)*Office.frameDuration)*100)+'%"></i>').join(''));
  }
  function run(){
    if(running){stop();actions();timeBar();return}
    if(sim?.ended){
      if(sim.ended==='win'){if(n===sandbox-1||n===levels.length-1)cases();else openCase(n+1)}
      else {seek(0);run()}
      return;
    }
    if(!sim){
      if(level.sandbox&&!build.some(p=>p.type==='ball')){speak('First place a ball to set things in motion.');return}
      resetView();closeHint();
      sel=-1;drag=tool=null;
      verdict=null;film=Office.recorder(level,build);sim=film.frame;events=carry=0;
      render();show('compare',false);speak();Sound.play('run');
    }
    running=true;actions();timeBar();Sound.running(true);last=performance.now();raf=requestAnimationFrame(frame);
  }
  function frame(now){
    if(!running)return;
    carry+=Math.min(.1,(now-last)/1000)*speed;last=now;
    let changed=false;
    while(carry>=Office.frameDuration&&!sim.ended){
      sim=film.next();carry-=Office.frameDuration;changed=true;
    }
    if(changed)paintFilm();
    if(running)raf=requestAnimationFrame(frame);
  }
  function fileWin(){
    if(verdict)return;
    state.best[n]=Math.min(state.best[n]??Infinity,build.length);
    if(level.wing){
      const result={...sim,t:sim.machineTime??sim.t,ended:'win'};
      verdict=OddJury.evaluate(level,build,result,film.events.slice(0,sim.eventCount));
      for(const award of verdict.awards){
        if(state.ribbons[award.id])continue;
        award.fresh=true;
        state.ribbons[award.id]={index:n,score:verdict.score,build:cleanParts(level,build)};
      }
      const old=state.filings[n];
      verdict.record=!old||verdict.score>old.score;
      if(verdict.record||(old?.score===verdict.score&&build.length<old.build.length)){
        state.filings[n]={score:verdict.score,build:cleanParts(level,build),route:OddTrace.take(result,film.events)};
      }
    }else verdict={};
    save();fileTag();
  }
  function showReport(){
    const win=sim.ended==='win';
    if(win)fileWin();
    const partCount=build.length+' part'+(build.length===1?'':'s');
    const grade=win&&level.wing?
      '<button class="jury-ticket" id="marks">'+(verdict.record?'New best · ':'')+verdict.score+'/100 · Jury report '+icon('next')+'</button>':
      win?'<span class="grade">'+(build.length<=level.par?'★ Gold seal':'✓ Approved')+' · '+partCount+' · '+sim.t.toFixed(2)+' s</span>':
      level.wing?'<button class="jury-ticket" id="trace-flight">'+icon('rewind')+' Trace flight & edit</button>':'';
    const title=win?'Patent approved!':sim.ended==='cat'?'Objection!':level.sandbox?'Field notes':'Back to the drawing board';
    const message=sim.ended==='cat'?level.complaint:sim.message;
    const advice=level.wing&&!win?WingUI.diagnosis(level,sim,film.events):'';
    $('result').className='floating '+sim.ended;
    el('result','<button class="result-dismiss" aria-label="Hide result">'+icon('close')+'</button><h2>'+title+'</h2><p>'+message+'</p>'+
      (advice?'<p class="diagnosis">'+advice+'</p>':'')+grade);
    show('review',false);show('testState',true);
    $('result').querySelector('.result-dismiss').onclick=()=>{
      show('result',false);show('testState',false);show('review',true);
      $('review').focus({preventScroll:true});
    };
    if($('marks'))bind('marks',juryReport);
    if($('trace-flight'))bind('trace-flight',traceAndRevise);
    show('result',true);
  }
  bind('review',()=>{if(sim?.ended){showReport();$('result').querySelector('.result-dismiss').focus({preventScroll:true})}});
  function clearScene(){
    lastSceneTime=-1;
    $('paper').classList.remove('in-cascade');
    show('skip-scene',false);el('cascade','');
  }
  function breakfastFilm(silent){
    fileWin();
    if(running&&reduced.matches){
      sim=film.seek(film.end);
      lastSceneTime=OddCascade.duration-.01;
    }
    events=sim.eventCount;
    $('paper').classList.add('in-cascade');
    show('skip-scene',!sim.ended);
    el('cascade',OddCascade.svg(sim.cascade));
    if(!silent)for(const [at,,cue] of breakfast){
      if(cue&&lastSceneTime<at&&sim.cascade>=at)Sound.play(cue);
    }
    lastSceneTime=sim.cascade;
    timeBar();
    if(sim.ended){stop();actions();showReport()}
  }
  function paintFilm(silent=false) {
    if(sim.cascade!=null){breakfastFilm(silent);return}
    if(lastSceneTime>=0)clearScene();
    updateExaminer();
    if(level.wing||level.sandbox)el('effects',reduced.matches?'':WingUI.effects(sim,film.events));
    if($('pieces').childElementCount!==sim.parts.length)render();
    for(const p of sim.parts) {
      const node=$('p'+p.id);
      if(oddTools.includes(p.type)&&!reduced.matches){
        const stamp=String(sim.t-p.fired<.44?sim.tick:Math.floor(sim.tick/10)*10);
        if(node.dataset.drawn!==stamp){
          node.innerHTML=illustration(p,p.id);
          node.dataset.drawn=stamp;
        }
      }
      if(p.type==='ball'&&(p.soapUntil>sim.t||node.dataset.soapy)){
        const soapy=p.soapUntil>sim.t;node.dataset.soapy=soapy?'1':'';
        node.innerHTML=(soapy?c(0,0,25,'#8bd3e266','stroke="#228c90" stroke-width="2"'):'')+part(p);
      }
      if(p.type==='ball'||p.type==='lever')node.setAttribute('transform',pose(p));
      if(p.type==='gate')node.style.opacity=sim.open?'.13':'1';
      if(p.type==='ball')node.style.display=p.out?'none':'';
    }
    while(events<sim.eventCount) {
      const e=film.events[events++],p=sim.parts[e.id];
      if(!silent)Sound.play(({portal:'chime',glove:'flip',parasol:'boing',bubble:'select',magnet:'tap',copier:'click'})[e.kind]||e.kind);
      if(e.kind==='ring'||e.kind==='meow')scene();
      if(p?.on&&!oddTools.includes(p.type)){$('p'+e.id).innerHTML=part(p);$('p'+e.id).classList.add('ringing')}
      if(e.kind==='boing')$('p'+e.id).classList.add('sprung');
    }
    timeBar();
    el('trace',sim.balls.map(b=>b.points>1?path('M'+b.trail.slice(Math.max(0,b.points-150),b.points).map((q,i)=>(i?(q[2]?'M':'L'):'')+Math.round(q[0])+' '+Math.round(q[1])).join(''),'none','stroke="'+(b.red?red:dark)+'" opacity=".62" stroke-width="3" stroke-dasharray="1 9"'):'').join(''));
    if(!sim.ended)return;
    stop();actions();showReport();
  }
  function seek(frame) {
    if(!film)return;
    stop();sim=film.seek(frame);carry=0;events=sim.eventCount;
    show('result',false);render();actions();paintFilm(true);
  }
  function step(){
    if(!film||sim.ended)return;
    stop();sim=film.next();carry=0;actions();paintFilm();
  }
  $('slider').oninput=e=>seek(+e.target.value);
  bind('skip-scene',()=>{if(sim?.cascade!=null)seek(film.end)});
  bind('again',()=>{seek(0);run()});
  bind('speed',()=>{speed=speed===1 ? .5 : speed===.5 ? .25 : 1;$('speed').textContent=({1:'1×',.5:'½×',.25:'¼×'})[speed]});
  bind('step',step);
  function dialog(title,html){
    if(running){stop();actions();timeBar()}
    el('content','<h2 id="modal-heading">'+title+'</h2>'+html);
    if(!$('modal').open)$('modal').showModal();
    $('modal').scrollTop=0;
  }
  function juryReport(){
    if(!verdict||!level.wing)return;
    const v=verdict;
    dialog(v.headline,
      '<div class="verdict">'+OddJury.medal(v.score)+'<div><b>'+v.score+' / 100</b><span>Record '+state.filings[n].score+' · '+build.length+' part'+(build.length===1?'':'s')+'</span></div></div>'+
      '<p>'+v.reason+'</p><div class="breakdown">'+
      v.breakdown.map((row,i)=>'<div><b>'+row.label+'</b><meter min="0" max="'+[30,20,30,20][i]+'" value="'+row.points+'"></meter><span>+'+row.points+'</span></div>').join('')+'</div>'+
      v.awards.map(a=>'<p class="award"><b>★ '+a.title+(a.fresh?' · New!':'')+'</b> '+a.detail+'</p>').join('')+
      OddRibbons.button(state.ribbons)+
      '<p class="fineprint">Only working combinations earn bonuses. Every added part counts toward thrift. Try a flight that skips some of the examiner’s route.</p>'+
      '<div class="row"><button id="tinker">Trace flight & edit</button><button id="close-report" class="raised">Back to film</button></div>');
    bind('open-ribbons',()=>ribbons(juryReport));
    bind('tinker',()=>{$('modal').close();traceAndRevise()});
    bind('close-report',()=>$('modal').close());
  }
  function retrieve(file){
    $('modal').close();
    if(file.index!=null&&file.index!==n)openCase(file.index);
    if(sim)rewind();
    closeHint();resetView();blueprint=false;pin='';
    commit(cleanParts(level,file.build));
    speak('Patent retrieved. Your last sketch is in Undo.');
  }
  function ribbons(backTo){
    const count=Object.keys(state.ribbons).length;
    dialog('Jury ribbons',
      '<button class="back-to" id="ribbon-return">← Back to '+(backTo===juryReport?'the report':'cases')+'</button>'+
      '<p class="summary">'+count+' of '+OddRibbons.catalog.length+' earned'+(count===OddRibbons.catalog.length?' · The goose is out of ribbon!':'')+'</p>'+
      '<p class="fineprint">A grey ribbon suggests a case. A coloured one retrieves the first machine to win it and replaces that case’s sketch. Undo brings the sketch back.</p>'+
      OddRibbons.album(state.ribbons));
    bind('ribbon-return',backTo);
    document.querySelectorAll('[data-ribbon]').forEach(button=>button.onclick=()=>{
      const id=button.dataset.ribbon;
      const file=state.ribbons[id];
      if(file){retrieve(file);return}
      const ribbon=OddRibbons.catalog.find(r=>r.id===id);
      const target=annex+ribbon.slot;
      if(n!==target)openCase(target);
      else{$('modal').close();if(sim)rewind()}
      speak(ribbon.tip,4700);
    });
  }
  function cases(wing=!!level.wing){
    const files=levels.map((l,i)=>({l,i})).filter(({l})=>!!l.wing===wing);
    const approved=files.filter(({l,i})=>!l.sandbox&&state.best[i]!=null).length;
    const medals=files.filter(({l,i})=>state.best[i]<=l.par).length;
    const total=files.filter(({l})=>!l.sandbox).length;
    dialog('Case files',
      '<div class="file-tabs"><button id="base-list" aria-pressed="'+(!wing)+'">Workshop</button><button id="odd-list" aria-pressed="'+wing+'">✦ Oddities</button></div>'+
      '<p class="summary">'+approved+' of '+total+' approved &nbsp; · &nbsp; ★ '+medals+' gold seals</p>'+
      (wing?OddRibbons.button(state.ribbons):'')+
      files.map(({l,i})=>{
        const best=state.best[i],score=state.filings[i]?.score;
        const stamp=best!=null?(best<=l.par?'★':'✓')+' '+(score!=null?score+'/100':best+' part'+(best===1?'':'s')):l.sandbox?'Free build':'Goal '+l.par;
        return '<button class="case-link '+(i===n?'current':'')+'" data-index="'+i+'"><b>'+(l.sandbox?'∞':l.wing?'W'+pad(i-annex+1):pad(i+1))+'</b>'+l.title+'<em class="'+(best!=null?'':'unfiled')+'">'+stamp+'</em></button>';
      }).join('')+'<p>'+(wing?'A new route can beat the official design. Open the wing tag to retrieve your best-scoring machine.':'Each drawing saves separately. Use the goal number of parts or fewer to earn a gold seal.')+'</p>');
    bind('base-list',()=>cases(false));bind('odd-list',()=>cases(true));
    if(wing)bind('open-ribbons',()=>ribbons(()=>cases(true)));
    document.querySelectorAll('.case-link').forEach(b=>b.onclick=()=>{
      if(+b.dataset.index===n)$('modal').close();else openCase(+b.dataset.index);
    });
  }
  function samples(){
    dialog('Sample inventions','<p>Try a working design. Every part is editable. Loading one replaces this sketch, and Undo brings it back.</p>'+
      Office.specimens.map((s,i)=>'<button class="specimen" data-example="'+i+'">'+s.title+'<span>'+s.note+'</span></button>').join(''));
    document.querySelectorAll('.specimen').forEach(b=>b.onclick=()=>{
      $('modal').close();if(sim)rewind();
      resetView();commit(Office.specimens[+b.dataset.example].pieces.map(p=>({...p})));
    });
  }
  function commission(){
    if(level.sandbox){samples();return}
    const best=state.best[n],file=state.filings[n];
    const design=file?'<button id="load-filing" class="load-filing">'+OddJury.medal(file.score)+'<span>Retrieve my '+file.score+'-point patent<small>Replace this sketch. Undo brings it back.</small></span></button>':'';
    dialog(level.title,'<p class="form-code">'+(level.wing?'Oddities '+pad(n-annex+1):'File '+pad(n+1))+' · '+level.client+'</p><p class="letter">“'+level.letter+'”</p>'+
      '<p><b>'+level.brief+'</b></p><p>★ Use '+level.par+' added part'+(level.par===1?'':'s')+' or fewer for a gold seal.</p>'+
      (best!=null?'<p class="summary">Approved · Personal best of '+best+' part'+(best===1?'':'s')+'</p>':'')+
      design+'<div class="row"><button id="all-files">Case files</button><button class="raised" id="return">Back to work</button></div>');
    if(file)bind('load-filing',()=>retrieve(file));
    bind('all-files',()=>cases());bind('return',()=>$('modal').close());
  }
  function help(){
    dialog('How to invent','<p>Guide the <b>red ball</b> through every gold bell. Follow the numbers on the bells, if present. Keep all balls away from sleeping cats. The printed pieces are fixed.</p>'+
      '<p>Drag from the tray, or tap a part and tap the sheet. Select a placed part to rotate, duplicate or remove it. Each turn is 15°. On small screens, use + to zoom and drag empty paper to pan.</p>'+
      '<p>Press <b>Run test</b> to release the balls. Scrub the recording to find the first mistake. Rewind to edit. Tests stop after 15 seconds of simulated time.</p>'+
      '<p>Open the case tag to read a commission. In Sandbox, open the bucket for sample machines.</p>'+
      '<p><b>Oddities</b> adds six inventions and a jury. Switch trays with <b>Q</b> to mix them with workshop parts. Match teacups by letter. Rotate the exit to bend the flight. The jury marks real detours, clever substitutions and teamwork, up to 100 points.</p>'+
      '<p><b>Trace flight & edit</b> pins the last red flight to your drawing. In Oddities, press <b>T</b> after rewinding to cycle through your last route, a different personal best and a clean sheet. Open <b>Jury ribbons</b> in Cases to find challenges and retrieve winning designs.</p>'+
      '<details><summary>Keyboard controls</summary><p>1–8 choose parts · 9 chooses a sandbox gate in Basics · Q swaps trays · Arrows move · Shift moves farther · Enter places · R rotates · Shift R reverses · F flips an Oddity 180° · Tab on the sheet selects parts · D duplicates · Delete removes · Cmd/Ctrl Z undoes · Shift Cmd/Ctrl Z redoes · H gives a hint.</p><p>Space runs or pauses · Left and right step through tests · Esc rewinds or cancels.</p></details>'+
      '<details><summary>Parts manual</summary><div id="guide-list">'+[...allTools,...oddTools].map(t=>'<div><b>'+types[t].name+'</b> · '+types[t].help+'</div>').join('')+'</div></details>'+
      '<label><input id="music" type="checkbox" '+(state.music?'checked':'')+'>Play music during tests when sound is on</label>'+
      '<p>Drawings and records are saved in this browser when local storage is available.</p>');
    $('music').onchange=e=>{state.music=e.target.checked;Sound.music(state.music);save()};
  }
  function hint(){
    if(level.sandbox){samples();return}
    if(!$('guidebox').hidden){closeHint();return}
    ghost=true;scene();speak();
    $('clue').textContent=level.hint;
    $('blueprint').textContent=blueprint?'Hide construction':'Show construction';
    show('guidebox',true);show('hint',false);
  }
  bind('number',commission);
  bind('hide-hint',closeHint);
  bind('blueprint',()=>{
    blueprint=!blueprint;ghost=n===0||level.royal;closeHint();scene();
    if(blueprint)speak('Follow the star in the tray. Each part snaps to its matching outline.',3500);
  });
  function reset(){
    dialog('Reset this drawing?','<p>This clears your added parts on this sheet. Other cases and your best results stay put.</p><div class="row"><button id="cancel">Keep working</button><button class="raised" id="clear">Clear drawing</button></div>');
    bind('cancel',()=>$('modal').close());bind('clear',()=>{$('modal').close();closeHint();pin='';blueprint=false;ghost=n===0||level.royal;commit([]);speak('Drawing cleared. Undo to bring your parts back.')});
  }
  bind('undo',()=>back(false));bind('redo',()=>back(true));bind('left',()=>turn(-1));bind('right',()=>turn(1));
  bind('flip',()=>turn(12));bind('remove',remove);bind('copy',()=>{if(sel>=0){tool={...build[sel],visible:true};tool.y=clamp(tool.y+45,20,H-20);sel=-1;render()}});
  bind('reset',reset);bind('run',run);bind('rewind',rewind);bind('cases',()=>cases());bind('sandbox',()=>level.sandbox?cases():openCase(sandbox));
  bind('hint',hint);bind('help',help);bind('close',()=>$('modal').close());
  bind('sound',()=>{state.sound=!state.sound;setSound();Sound.play('chime');save()});
  document.addEventListener('keydown',e=>{
    if($('modal').open)return;
    const k=e.key.toLowerCase();
    if((e.metaKey||e.ctrlKey)&&k==='z'){e.preventDefault();back(e.shiftKey);return}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(drag&&k!=='escape'&&k!=='r')return;
    if(k==='?')help();
    else if(k===' '){e.preventDefault();if(!e.repeat)run()}
    else if(k==='escape'){if(sim)rewind();else{tool=drag=null;sel=-1;closeHint();speak();render()}}
    else if(sim){if(k==='arrowleft'){e.preventDefault();seek(film.position-1)}else if(k==='arrowright'){e.preventDefault();step()}return}
    else if(k==='h')hint();
    else if(k==='t'&&!$('compare').hidden)reference(true);
    else if(k==='q'&&(level.wing||level.sandbox))$('swap').click();
    else if(k==='f'&&oddTools.includes((tool||build[sel])?.type))turn(12);
    else if(k==='r')turn(e.shiftKey?-1:1);
    else if(k==='d')$('copy').click();
    else if(k==='delete'||k==='backspace'){e.preventDefault();remove()}
    else if(/^[1-8]$/.test(k)||(k==='9'&&level.sandbox&&!oddDrawer))choose(visibleTools()[+k-1],true);
    else if(k==='enter'&&tool){e.preventDefault();add()}
    else if(k==='tab'&&e.target===$('stage')&&build.length&&sel<build.length-1&&!e.shiftKey){e.preventDefault();tool=null;sel++;render()}
    else if(k.startsWith('arrow')&&(tool||sel>=0)){
      e.preventDefault();const p=tool||build[sel],d=e.shiftKey?25:5;
      const pos=snap(p.x+d*((k==='arrowright')-(k==='arrowleft')),p.y+d*((k==='arrowdown')-(k==='arrowup')),true);
      if(tool){Object.assign(tool,pos,{visible:true});preview()}
      else commit(build.map((q,i)=>i===sel?{...q,...pos}:q),sel);
    }
  });
  window.addEventListener('resize',()=>{if(zoom){if(innerWidth>790)resetView();else setView(pan)}preview()});
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('hidden-tab',document.hidden);
    if(document.hidden&&running){stop();actions();timeBar()}
  });
  if(state.sound){
    const unlock=()=>{Sound.enable(state.sound);window.removeEventListener('keydown',unlock,true);window.removeEventListener('pointerdown',unlock,true)};
    window.addEventListener('keydown',unlock,true);window.addEventListener('pointerdown',unlock,true);
  }
  setSound();openCase(state.current);
})();

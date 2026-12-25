(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const chapters = [
    {
      name:'The First Fold', goal:2, start:3, rows:2,
      objective:'Guide the traveler to the star beyond the canals.',
      art:['dome','garden','gate','start','water','court'],
      walls:[[1,4]],
      ending:'You crossed the water without a bridge. In the next court, each floor bears a seal.'
    },
    {
      name:'The Seal Garden', goal:0, start:5, rows:2,
      objective:'Gather every seal, then enter the star. Visit each court only once.',
      art:['gate','spire','court','water','garden','start'],
      walls:[],
      ending:'The seals open a door to the very center of the palace. Find a path that ends inside it.'
    },
    {
      name:'The Inner Sky', goal:4, start:6, rows:3,
      objective:'Visit every court once. Finish at the star inside the palace.',
      art:['dome','garden','spire','court','gate','garden','start','water','court'],
      walls:[],
      ending:'Inside the last door lies the first courtyard, small enough to hold in your hand.'
    }
  ];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const roman=['I','II','III'];
  let state, history, tabs, fractions, animation, tick=0, previous=0, frozen=false;
  let frame=0, lastPaint=-Infinity, pending=null, sound=false, audio, dialogAction;
  const busy=()=>!!animation||$('modal').open||document.hidden;

  function note(notes) {
    if(!sound||!audio||document.hidden)return;
    const time=audio.currentTime;
    notes.forEach((f,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),start=time+i*.106;
      osc.type='sine';osc.frequency.value=f;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.052,start+.02);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.72);
      osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.76);
    });
  }
  async function toggleSound() {
    try {
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      sound=!sound;
      if(sound){await audio.resume();note([392,523.25])}
      else await audio.suspend();
      $('audio').setAttribute('aria-pressed',String(sound));
      $('audio').title=(sound?'Sound on':'Sound off')+' (M)';
      $('audio').querySelector('use').setAttribute('href',sound?'#sound':'#mute');
    } catch {
      sound=false;$('audio').disabled=true;$('audio').title='Sound is unavailable in this browser';
    }
  }

  function newGame(level) {
    const data=chapters[level];
    state={...data,level,cols:3,pos:data.start,visited:new Set([data.start]),edges:[],fold:-1,ready:-1};
    for(let i=0;i<data.art.length;i++){
      const add=(to,axis,hinge)=>{
        if(data.walls.some(([a,b])=>i===a&&to===b))return;
        state.edges.push({index:state.edges.length,a:i,b:to,axis,hinge});
      };
      if(i%3!==2)add(i+1,'x',i%3);
      if(i+3<data.art.length)add(i+3,'y',2+Math.floor(i/3));
    }
    history=[];animation=null;pending=null;
    fractions=new Array(state.rows+1).fill(0);
    $('counter').textContent='Chamber '+roman[level]+' / III';
    $('name').textContent=data.name;
    $('objective').textContent=data.objective;
    $('tabs').replaceChildren();
    tabs=fractions.map((_,i)=>{
      const btn=document.createElement('button');
      btn.className='fold-tab';
      btn.style.setProperty('--angle',i<2?'24deg':'-24deg');
      btn.innerHTML='<svg aria-hidden="true"><use href="#fold"/></svg>';
      btn.addEventListener('click',()=>fold(i));
      $('tabs').append(btn);return btn;
    });
    sync();
    resize();
    if(level===0)Palace.remember();
  }
  function snapshot() {
    history.push({pos:state.pos,fold:state.fold,visited:new Set(state.visited)});
  }
  function undo() {
    if(busy()||!history.length)return;
    const prev=history.pop();
    const before=state.fold;
    Object.assign(state,prev);
    note([392,293.66]);
    if(before!==state.fold)startFold(before,state.fold);
    else {sync();rebuild();paint()}
  }
  function edgeAt(pos,hinge) {
    return state.edges.find(e=>(e.a===pos||e.b===pos)&&e.hinge===hinge);
  }
  function opposite(edge,pos) {return edge.a===pos?edge.b:edge.a}
  function allowed(pos,visited,next) {
    if(!state.level)return true;
    return !visited.has(next)&&(next!==state.goal||visited.size===state.art.length-1);
  }
  // Breadth-first hints for the open court, then search unvisited seals in order.
  function solution() {
    const queue=[{pos:state.pos,visited:new Set(state.visited),path:[]}],seen=new Set();
    while(queue.length){
      const {pos,visited,path}=queue.shift();
      if(pos===state.goal)return path;
      if(!state.level&&seen.has(pos))continue;
      seen.add(pos);
      for(const e of state.edges) {
        if(e.a!==pos&&e.b!==pos)continue;
        const to=opposite(e,pos);
        if(allowed(pos,visited,to))queue.push({pos:to,visited:new Set([...visited,to]),path:[...path,e]});
      }
    }
    return [];
  }
  function describeRoom(id) {
    return 'row '+(Math.floor(id/state.cols)+1)+', column '+(id%state.cols+1);
  }
  function tabName(i) {
    return i<2?'columns '+(i+1)+' and '+(i+2):'rows '+(i-1)+' and '+i;
  }
  function sync() {
    state.open=state.level===0||state.visited.size>=state.art.length-1;
    const arrived=state.pos===state.goal;
    const edge=edgeAt(state.pos,state.fold);
    const to=edge?opposite(edge,state.pos):-1;
    const canCross=!arrived&&edge&&allowed(state.pos,state.visited,to);
    state.ready=canCross?edge.index:-1;
    pending=canCross?to:null;
    $('tally').hidden=!state.level;
    $('tally').innerHTML='<svg aria-hidden="true"><use href="#star"/></svg>'+Math.min(state.art.length-1,state.visited.size)+' / '+(state.art.length-1)+' seals';
    $('back').disabled=history.length===0;
    for(let [i,btn] of tabs.entries()){
      const active=state.fold===i;
      btn.setAttribute('aria-pressed',String(active));
      btn.querySelector('use').setAttribute('href',active?'#unfold':'#fold');
      const name=(active?'Unfold ':'Fold ')+tabName(i)+' ('+(i+1)+')';
      btn.title=name;btn.setAttribute('aria-label',name);
      btn.classList.remove('pulse');
    }
    $('cross').hidden=$('step').hidden=!canCross;
    $('map').style.cursor='';
    $('description').textContent='Traveler at '+describeRoom(state.pos)+'. Star at '+describeRoom(state.goal)+'. '+
      (canCross?'Arches joined. Press Space to cross to '+describeRoom(to)+'.':'');
    if(canCross) {
      $('step').setAttribute('aria-label','Cross to '+describeRoom(to)+(to===state.goal?' and enter the star':''));
      $('status').textContent='';
    } else {
      let msg='Choose a brass tab to fold the map.';
      if(state.fold>=0) {
        if(!edge)msg='The arches are still apart. Try another fold.';
        else if(to===state.goal&&!state.open)msg='Gather the remaining seals to open this door.';
        else msg='This court is sealed. Choose another fold.';
      }
      if(state.level&&state.visited.size>1&&!solution().length)msg='This path ends here. Undo a step to try again.';
      $('status').textContent=arrived?'The star opens.':msg;
    }
  }
  function hint() {
    if(busy())return;
    const path=solution();
    tabs.forEach(b=>b.classList.remove('pulse'));
    if(!path.length){
      $('status').textContent='Undo your last crossing to find another route.';
      $('back').focus();return;
    }
    if(state.fold===path[0].hinge) {
      $('cross').focus();
      $('status').textContent='Follow the glowing diamond.';
      return;
    }
    const n=path[0].hinge;
    tabs[n].classList.add('pulse');
    $('status').textContent='Fold '+tabName(n)+' with the glowing tab.';
    $('cross').hidden=true;
    tabs[n].focus({preventScroll:true});
  }
  function startFold(from,to) {
    const both=from!==-1&&to!==-1;
    run({kind:'fold',from,to,both,duration:both?825:565});
  }
  function fold(i) {
    if(busy())return;
    snapshot();
    const from=state.fold;
    state.fold=state.fold===i?-1:i;
    note(state.fold===-1?[392,293.66]:[293.66,440]);
    startFold(from,state.fold);
  }
  function cross() {
    if(busy()||pending===null)return;
    snapshot();note([440]);
    run({kind:'walk',to:pending,duration:840});
  }
  function run(action) {
    animation={...action,elapsed:0};
    pending=null;
    $('step').hidden=$('cross').hidden=true;
    $('status').textContent=action.kind==='fold'?'Folding the map…':action.kind==='walk'?'Crossing the fold…':'';
    tabs.forEach(b=>b.classList.remove('pulse'));
    $('tabs').inert=true;
    $('back').disabled=$('hint-btn').disabled=true;
    state.ready=-1;
    previous=0;
    if(reduced.matches)finish();
    else request();
  }
  function finish() {
    const a=animation;
    animation=null;
    if(a.kind==='walk') {
      state.pos=a.to;state.visited.add(a.to);
      if(a.to===state.goal){
        note([392,523.25,659.26,783.99]);
        run({kind:'arrival',duration:state.level===2?1950:870});return;
      }
      note(state.level?[523.25,659.26]:[523.25]);
      const from=state.fold;
      state.fold=-1;
      run({kind:'fold',from,to:-1,both:false,duration:385});
      return;
    }
    fractions=fractions.map((_,i)=>state.fold===i?1:0);
    $('tabs').inert=false;$('hint-btn').disabled=false;
    sync();rebuild();paint();
    if(a.kind==='arrival')complete();
  }
  function progress() {return animation?Math.min(1,animation.elapsed/animation.duration):0}
  const ease=t=>.5-Math.cos(t*Math.PI)*.5;
  function paint() {
    const t=ease(progress());
    const movement=animation?.kind==='walk'?{t,to:animation.to}:null;
    Palace.paint(state,tick,movement,animation?.kind==='arrival'?t:0);
  }
  function rebuild() {
    const coords=Palace.build(state,fractions);
    tabs.forEach((btn,i)=>{
      btn.style.left=coords[i][0]+'px';btn.style.top=coords[i][1]+'px';
    });
    if(pending!==null){
      const [x,y]=Palace.waypoint(pending,pending===state.goal?66:2);
      $('step').style.left=x+'px';$('step').style.top=y+'px';
    }
  }
  function resize(){Palace.resize(state);rebuild();paint()}
  function request(){
    if(!frame&&!frozen&&(!reduced.matches||animation))frame=requestAnimationFrame(loop);
  }
  function loop(now) {
    frame=0;
    if(frozen)return;
    const dt=previous?Math.min(75,now-previous):0;
    tick+=dt;previous=now;
    if(animation){
      animation.elapsed+=dt;
      const t=progress();
      if(t>=1)finish();
      else if(animation.kind==='fold'){
        const {from,to,both}=animation;
        if(from>=0)fractions[from]=1-ease(both?Math.min(1,t*2):t);
        if(to>=0)fractions[to]=ease(both?Math.max(0,2*t-1):t);
        rebuild();
      }
    }
    if(animation||tick-lastPaint>54){paint();lastPaint=tick}
    request();
  }
  function pause() {
    frozen=document.hidden||$('modal').open;
    if(frozen){cancelAnimationFrame(frame);frame=0;previous=0}
    else request();
    if(audio&&sound) {
      if(document.hidden)audio.suspend().catch(()=>{});
      else audio.resume().catch(()=>{});
    }
  }
  function dialog(kicker,title,html,button,action,locked=false) {
    $('dismiss').hidden=locked;
    const final=locked&&state.level===chapters.length-1;
    $('within').hidden=!final;
    document.querySelector('.panel-mark').toggleAttribute('hidden',final);
    if(final)Palace.inside($('within'));
    $('kicker').textContent=kicker;$('modal-title').textContent=title;
    $('explanation').innerHTML=html;
    $('continue').textContent=button;
    dialogAction=action;
    $('modal').showModal();pause();$('continue').focus();
  }
  function complete() {
    const last=state.level===chapters.length-1;
    dialog(last?'All three chambers':'Chamber '+roman[state.level]+' complete',last?'The palace within':state.name,
      '<p>'+state.ending+'</p>',last?'Play again':'Next chamber',()=>newGame(last?0:state.level+1),true);
  }
  function help(){
    if($('modal').open)return;
    dialog('Paper Horizon','How to play',
      '<p><b>Fold a canal.</b> Use a brass tab to tuck the water under the page. The map opens again after each crossing.</p>'+
      '<p><b>Cross the fold.</b> When two arches meet beside the traveler, select the glowing diamond or press the crossing button.</p>'+
      '<p>'+(state.level?'Each court holds one seal. Collect them all without revisiting a court, then enter the star. Undo lets you retrace your path.':'Reach the star in the red doorway. You can revisit courts in this chamber.')+'</p>'+
      '<small>1–'+tabs.length+' fold · Space crosses · Z undoes<br>H gives a hint · R restarts · M toggles sound</small>',
      'Back to the map',null);
  }
  $('modal').addEventListener('cancel',e=>{if($('dismiss').hidden)e.preventDefault()});
  $('modal').addEventListener('close',pause);
  $('dismiss').onclick=()=>$('modal').close();
  $('continue').onclick=()=>{$('modal').close();if(dialogAction)dialogAction();pause()};
  $('reset').onclick=()=>{newGame(state.level);$('tabs').inert=false;$('hint-btn').disabled=false;note([329.63,293.66])};
  $('guide').onclick=help;
  $('audio').onclick=toggleSound;
  $('hint-btn').onclick=hint;
  $('back').onclick=undo;
  $('step').onclick=$('cross').onclick=cross;
  $('map').addEventListener('pointermove',e=>{
    $('map').style.cursor=pending!==null&&Palace.hit(pending,e.clientX,e.clientY)?'pointer':'';
  });
  $('map').addEventListener('click',e=>{
    if(pending!==null&&Palace.hit(pending,e.clientX,e.clientY))cross();
  });
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('modal').open)return;
    const k=e.key.toLowerCase();
    if(k>='1'&&k<='4'&&tabs[Number(k)-1])fold(Number(k)-1);
    else if(k===' '&&pending!==null){e.preventDefault();cross()}
    else if(k==='h')hint();
    else if(k==='r')$('reset').click();
    else if(k==='z')undo();
    else if(k==='m')toggleSound();
    else if(k==='?')help();
  });
  document.addEventListener('visibilitychange',pause);
  window.addEventListener('resize',resize);
  reduced.addEventListener('change',()=>{if(reduced.matches&&animation)finish();paint();request()});
  newGame(0);pause();
})();

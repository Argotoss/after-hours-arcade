/* Offline application controller. Simulation time is independent of redraws. */
(function(){
  "use strict";
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const {icon,tool,crest}=Art;
  const {clamp,random}=Geography;
  const fmt=n=>n.toLocaleString('en-US');
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const show=(el,visible)=>el.hidden=!visible;
  const storage='godsim.atlas.1.';
  const powerKeys=Object.keys(Sim.POWERS);
  const narrow=()=>window.innerWidth<=1000 || window.innerHeight<560;
  let w,geo,branch=null,speed=1,running=false,interval=null,lastTime=0,credit=0;
  let destination=null;
  let power='inspect',sheet=!narrow(),selection=null,trail=[],modal=null,saveDirty=false,canSave=true;
  let noticeTimeout,tipTimeout,autoTimer,hoverId=null;
  const dialog=$('#dialog'),sheetEl=$('#sheet');
  const ornament='<div class="ornament" aria-hidden="true">'+icon('spark',13)+'</div>';
  const content=$('#modalBody');
  let priorFocus=null;
  function noisePaper(){
    const a=Ink.canvas(144,144),c=a.getContext('2d'),img=c.createImageData(144,144);
    const rnd=random('paper');
    for(let i=0;i<img.data.length;i+=4){
      const bg=rnd()<.48;
      img.data[i]=bg?137:255;img.data[i+1]=bg?90:251;img.data[i+2]=bg?37:221;
      img.data[i+3]=Math.floor(rnd()*(bg?21:13));
    }
    c.putImageData(img,0,0);
    document.documentElement.style.setProperty('--grain','url('+a.toDataURL()+')');
  }
  function compass(){
    let rays='';
    for(let i=0;i<32;i++) {
      const cardinal=i%8===0, diagonal=i%4===0;
      const s=cardinal?1:diagonal?.72:.51;
      rays+='<g transform="rotate('+i*11.25+' 60 65)"><path d="M60 26v'+(i%2?4:6)+'" stroke="#f8d790" stroke-width="1"/>';
      if(i%2===0) rays+='<g transform="translate(60 65) scale('+s+')"><path d="M-7 -7L0 -47L7 -7L0 0Z" fill="#ffe1a0" stroke="#263b38" stroke-width="1.6"/><path d="M0 -46L6 -7L0 -1Z" fill="#35443b"/></g>';
      rays+='</g>';
    }
    $('#compass').innerHTML='<svg viewBox="0 0 120 124" aria-hidden="true"><circle cx="60" cy="65" r="37" fill="#173a4180" stroke="#273d37" stroke-width="3"/><circle cx="60" cy="65" r="37" stroke="#e6c286" stroke-width="1.7" fill="none"/><circle cx="60" cy="65" r="30" fill="#2b4d4a9c" stroke="#c69e64" stroke-width=".8"/>'+rays+'<circle cx="60" cy="65" r="6" fill="#d49d50" stroke="#493a29" stroke-width="1.5"/><circle cx="60" cy="65" r="3" fill="#fadb99"/><text x="60" y="14" font-family="Georgia" font-size="16" text-anchor="middle" fill="#fff1bc">N</text></svg>';
  }
  const btn=(action,text,classes='',attrs='')=>'<button class="'+classes+'" data-action="'+action+'" '+attrs+'>'+text+'</button>';
  const named=(action,symbol,label)=>btn(action,icon(symbol),'iconBtn','aria-label="'+esc(label)+'"');
  function entity(kind,id,text,classes='link') {
    const obj=kind==='town'?w.sites[id]:kind==='nation'?w.nations[id]:Sim.person(w,id);
    if(!obj) return esc(text||'Earlier generation');
    return '<button class="'+classes+'" data-kind="'+kind+'" data-id="'+id+'">'+(text || esc(obj.name))+'</button>';
  }
  function prose(text){
    return esc(text).replace(/\{([tnp])(\d+)\}/g,(_,key,id)=>entity(({t:'town',p:'person',n:'nation'})[key],+id));
  }
  function entry(e){
    return '<article class="entry" data-kind="'+e.type+'"><button class="seal" data-record="'+e.id+'" aria-label="Read record">'+icon(e.type)+'</button><div><span class="date">Year '+fmt(e.year)+'</span><h3><button data-record="'+e.id+'">'+esc(e.title)+'</button></h3><p>'+prose(e.text)+'</p></div></article>';
  }
  function notice(message){
    clearTimeout(noticeTimeout); $('#notice').textContent=message;
    show($('#notice'),true);
    noticeTimeout=setTimeout(()=>show($('#notice'),false),3100);
  }
  function read(key) {
    try {return JSON.parse(localStorage.getItem(storage+key)||'null');}
    catch {canSave=false;return null;}
  }
  function write(key,value){
    try {localStorage.setItem(storage+key,JSON.stringify(value)); canSave=true; return true;}
    catch {canSave=false;return false;}
  }
  function pack(){return {world:w,branch,speed:destination?.speed||speed,mode:map.mode,view:{...map.view},selection,sheet};}
  function valid(data) {
    const m=data?.world;
    return m?.version===Sim.VERSION && typeof m.seed==='string' && Array.isArray(m.towns) && m.towns.length>=10 &&
      Array.isArray(m.events) && m.events.length && Array.isArray(m.nations) && !!m.people && m.year>0;
  }
  function save() {
    clearTimeout(autoTimer);
    if(!w || !saveDirty) return;
    const wasAvailable=canSave;
    const saved=write('auto',pack());
    saveDirty=false;
    if(!saved && wasAvailable) notice('Storage is full or blocked. This world is only in memory.');
  }
  function dirty(){
    if(!saveDirty) autoTimer=setTimeout(save,canSave?1250:15000);
    saveDirty=true;
  }
  function start(data,seed=Sim.DEFAULT_SEED){
    running=false;destination=null;stopLoop();PowersArt.stop();
    const restore=valid(data);
    geo=Geography.create(restore?data.world.seed:seed);
    w=restore?data.world:Sim.create(seed,geo);
    Household.begin(w);
    branch=restore && w.cube && data.branch?.silent?.year===w.year ? data.branch : null;
    power='inspect'; trail=[];selection=restore?data.selection:null;
    sheet=restore?!!data.sheet && !narrow():!narrow();
    speed=restore?[1,5,25].includes(data.speed)?data.speed:1:1;
    map.mode=restore && Object.hasOwn(LAYERS,data.mode)?data.mode:'terrain';
    show(sheetEl,sheet);show($('#openSheet'),!sheet);
    map.power=power;map.load(w,geo);
    if(restore && data.view) map.view={...data.view};
    $('#seedName').textContent=w.seed;
    document.title=w.seed+' · GODSIM';
    updateLayers(); updatePowers(); refresh(true);
    map.draw();
    dirty();
  }
  function yearClock(){
    $('#year').textContent='Year '+fmt(w.year);
    $('#era').textContent=Sim.ERAS[w.era][0];
    const label=running?'Pause':'Play';
    const b=$('#play');
    if(b.getAttribute('aria-label')!==label || !b.children.length){
      b.setAttribute('aria-label',label);b.dataset.tip=label+' · Space';b.innerHTML=icon(label.toLowerCase(),23);
    }
    for(const button of $$('[data-speed]')) button.setAttribute('aria-pressed',+button.dataset.speed===speed);
    const counts=[Sim.population(w),w.nations.filter(n=>!n.fallen).length,Sim.living(w).length];
    $$('.stat').forEach((el,i)=>{
      const value=fmt(counts[i]);
      el.querySelector('b').textContent=value;
      el.setAttribute('aria-label',value+' '+el.dataset.tip.toLowerCase());
    });
  }
  function step(n=1) {
    const wasHome=w.watch?.site;
    for(let i=0;i<n;i++) {
      const family=w.watch?.legacy;
      const oldPage=family?.serial,oldQuestion=family?.offer;
      Sim.step(w);
      if(branch) Timelines.advance(w,branch);
      if(running && !destination && family?.pauses){
        const change=family.memories.find(m=>m.id>oldPage && ['exile','return','succession','callback'].includes(m.type));
        if(change || family.pauses===2 && family.offer && oldQuestion!==family.offer){
          play(false);
          if(change){visitMemory(change.id);notice('House '+w.watch.family+' · '+change.title);}
          else petition();
          break;
        }
      }
      if(destination) {
        const {kind,target}=destination;
        const reply=kind==='pledge' && w.watch?.legacy.memories.find(m=>m.type==='callback' && m.cause===target);
        const change=kind==='family'?w.watch?.current!==destination.head:kind==='petition'?w.watch?.legacy.offer:kind==='pledge'?reply:w.era!==destination.era;
        if(change || w.year>=destination.until) {
          running=false;endJourney();stopLoop();
          if(reply) visitMemory(reply.id);
          else if(kind==='petition' && change) petition();
          else {
            if(kind==='family' && w.watch) inspect('family',w.watch.current);
            notice(change?(kind==='family'?'A new head of the household · '+Sim.person(w,w.watch.current).name:Sim.ERAS[w.era][0]):'A century has passed.');
          }
          break;
        }
      }
    }
    dirty();
    refresh(false);
    if(w.watch && selection?.kind==='family' && sheet && wasHome!==w.watch.site) focusSelection(true);
  }
  function stopLoop(){
    clearInterval(interval);interval=null;credit=0;
  }
  function clockLoop(){
    stopLoop();
    if(!running||document.hidden||dialog.open)return;
    lastTime=performance.now();
    interval=setInterval(()=>{
      if(document.hidden||dialog.open || !running)return;
      const time=performance.now();
      credit+=Math.min(.4,(time-lastTime)/1000)*speed;lastTime=time;
      const n=Math.floor(credit);
      if(n>0){ credit-=n;step(n); }
    },speed===25?110:80);
  }
  function play(value) {
    const journeyEnded=!!destination;
    if(journeyEnded) endJourney();
    running=value;clockLoop();yearClock();
    if(journeyEnded)updateSheet(false);
    if(!running) save();
  }
  function endJourney(){
    if(destination) speed=destination.speed;
    destination=null;
  }
  function journey(kind,target) {
    if(dialog.open) closeDialog();
    endJourney();
    if(kind==='petition' && w.watch?.legacy.offer){petition();return;}
    destination={kind,target,head:w.watch?.current,era:w.era,until:w.year+100,speed};
    running=true;speed=25;clockLoop();yearClock();updateSheet(false);
    notice(({family:'Following time to the next generation.',petition:'Waiting for the next family decision.',
      pledge:'Following the promise through time.',age:'Advancing to the next era or one century.'})[kind]);
  }
  function cancelTip(){
    clearTimeout(tipTimeout);
    show($('#tooltip'),false);
  }
  function tip(node){
    cancelTip();
    if(!node || !node.dataset.tip || !matchMedia('(hover:hover)').matches) return;
    tipTimeout=setTimeout(()=>{
      if(!node.isConnected || dialog.open || !(node.matches(':hover')||node.matches(':focus-visible'))) return;
      const el=$('#tooltip'), b=node.getBoundingClientRect();
      let text=esc(node.dataset.tip);
      if(node.dataset.power) {
        const name=node.dataset.power,used=name==='cube'&&w.cube;
        text='<small>'+ (powerKeys.indexOf(name)+1)+'</small><strong>'+Sim.POWERS[name][0]+'</strong>'+
          (used?'At '+esc(Sim.label(w,w.cube.site))+'. Inspect its legacy and compare the world without it.':text);
      }
      el.innerHTML=text;show(el,true);
      el.style.left=clamp(b.x+b.width/2-el.offsetWidth/2,9,innerWidth-el.offsetWidth-9)+'px';
      el.style.top=(b.top<90?b.bottom+10:b.top-el.offsetHeight-13)+'px';
    },260);
  }
  function hover(id,x=0,y=0){
    const el=$('#hover');
    hoverId=id;
    if(id==null || dialog.open){show(el,false);return;}
    const t=w.towns[id],n=w.nations[t.nation],s=w.sites[id];
    el.innerHTML='<strong>'+crest(n,21)+esc(s.name)+'</strong>'+(t.pop?
      (power==='inspect'?esc(n.name)+' · '+fmt(t.pop)+' people<br>'+s.resource+' · '+Sim.temporary(w,t):'Apply '+Sim.POWERS[power][0]+' here'):'Ruins since year '+t.fallen);
    show(el,true);
    el.style.left=clamp(x+18,5,innerWidth-el.offsetWidth-8)+'px';
    el.style.top=clamp(y-el.offsetHeight-12,7,innerHeight-el.offsetHeight-8)+'px';
  }
  function dismiss(){
    show($('#layerList'),false);$('#layers').setAttribute('aria-expanded','false');
    cancelTip();
  }
  function select(id){
    if(power!=='inspect') {
      if(id==null || !w.towns[id]?.pop){ notice('Choose a village with a glowing ring.'); return; }
      usePower(id); return;
    }
    if(id==null) { if(selection) chronicle(); return; }
    inspect('town',id);
  }
  function previewMemory(id,x,y){
    const l=w.watch?.legacy;
    if(!l || dialog.open)return;
    const m=l.memories.find(m=>m.id===id);
    const el=$('#hover');
    hoverId='memory';
    el.innerHTML='<strong>'+icon('life',18)+'House '+esc(w.watch.family)+'</strong>'+
      (m?'Y'+fmt(m.year)+' · '+esc(m.title):esc(l.heirloom.name)+' · '+esc(Sim.label(w,l.site)));
    show(el,true);
    el.style.left=clamp(x+18,5,innerWidth-el.offsetWidth-8)+'px';
    el.style.top=clamp(y-el.offsetHeight-12,7,innerHeight-el.offsetHeight-8)+'px';
  }
  const map=new Atlas($('#atlas'),{select,hover,dismiss,memory:visitMemory,previewMemory,
    margin:()=>sheet && !narrow()?sheetEl.offsetWidth+parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')):0,
    sheet:()=>sheet,change:dirty});
  function choose(name){
    cancelTip();hover(null);
    if(name==='cube' && w.cube) {
      power='inspect';updatePowers();cubeBook();return;
    }
    power=power===name?'inspect':name;
    if(power!=='inspect' && narrow() && sheet) toggleSheet(false);
    updatePowers();
  }
  function updatePowers(){
    map.power=power;
    map.el.style.cursor=power==='inspect'?'grab':'crosshair';
    for(const el of $$('[data-power]')) el.setAttribute('aria-pressed',el.dataset.power===power);
    show($('#target'),power!=='inspect');
    if(power!=='inspect') $('#target').innerHTML='<strong>'+Sim.POWERS[power][0]+'</strong>Choose a village '+btn('targetList','List','link')+named('cancel','close','Cancel power');
    map.invalidate();
  }
  function usePower(id){
    const followed=w.watch?.site===id && ['family','memory'].includes(selection?.kind);
    const split=power==='cube'?Timelines.fork(w):null;
    const result=Sim.intervene(w,power,id);
    if(result.error){notice(result.error); return;}
    if(split) branch=split;
    if(branch) Timelines.capture(w,branch);
    const which=power;
    power='inspect'; updatePowers();
    if(followed){
      selection={kind:'family',id:w.watch.current};trail=[];
      toggleSheet(true);
      const arrival=w.watch.site;
      if(arrival!==id) {
        const m=w.watch.legacy.memories.find(m=>m.from===id && m.site===arrival && m.year===w.year && m.type==='exile');
        if(m)visitMemory(m.id);
        else focusSelection(true);
      }else focusSelection(true);
    }else if(!narrow()) {
      selection=null;trail=[];toggleSheet(true);
    }
    if(!followed)map.focus(id);
    PowersArt.burst(map,id,which);
    const e=Sim.recordById(w,result.event);
    notice(e.title+' · '+w.sites[id].name+(which==='cube'&&!running?' · Play to see its influence spread.':''));
    dirty();refresh(true);save();
  }
  function updateLayers(){
    const current=map.mode;
    $('#layers span').textContent=LAYERS[current];
    $('#layerList').innerHTML=Object.entries(LAYERS).map(([key,title])=>
      '<button data-layer="'+key+'" aria-pressed="'+(key===current)+'">'+icon(key)+title+(key===current?icon('yes',16):'')+'</button>').join('');
    legend();
  }
  function legend(){
    const el=$('#legend'), mode=map.mode;
    const swatch=(color,label)=>'<span><b style="background:'+color+'"></b>'+label+'</span>';
    let html='';
    if(mode==='belief') html=Sim.BELIEFS.filter((b,i)=>Sim.living(w).some(t=>t.faith===i)).map(b=>swatch(b.color,b.name)).join('');
    if(mode==='nations') html=w.nations.filter(n=>!n.fallen).map(n=>entity('nation',n.id,crest(n,19)+n.name,'')).join('');
    if(mode==='food') html=swatch('#2c8352','Surplus')+swatch('#c9862a','Deficit')+swatch('#972d20','Hunger')+'Annual grain balance';
    if(mode==='cube') html=w.cube?swatch('#acb19d','Unfamiliar')+swatch('#d19de4','Rumors · 8%')+swatch('#9142c4','Belief · 36%')+swatch('#5510ac','Doctrine · 64%'):'Place the Cube to see its teachings spread.';
    if(mode==='trade') html=swatch('#1e5d48','Open route')+swatch('#8c7758','Closed route')+swatch('#ac3223','At war');
    if(el.innerHTML!==html) el.innerHTML=html; show(el,!!html);
  }
  function role(p) {
    const t=w.towns[p.site], n=w.nations[t.nation];
    return p.died?p.role:p.id===t.speaker&&n.capital===t.id&&!n.fallen?'Leader of '+n.name:p.role;
  }
  const years=p=>fmt((p.died||w.year)-p.born);
  function face(p,size=44) {
    return Portrait.face(w,p,size);
  }
  function marginalia(kind,item){
    const text=Voices[kind](w,item);
    if(!text)return '';
    const label=kind==='person'?'Household lore':kind==='town'?'Local color':'Customs';
    return '<aside class="marginalia"><span class="kicker">'+label+'</span><p>'+esc(text)+'</p></aside>';
  }
  const section=title=>'<h3 class="sub">'+title+'</h3>';
  const row=(label,value)=>'<div class="detail"><span>'+label+'</span><b>'+value+'</b></div>';
  const bar=(percent,color='#547953')=>'<div class="meter"><div style="width:'+clamp(percent,0,100)+'%;background:'+color+'"></div></div>';
  function personLink(id) {
    const p=Sim.person(w,id);
    if(!p) return '<span class="quiet">Earlier generation</span>';
    return entity('person',p.id,face(p,36)+'<span><b>'+p.name+'</b><small>'+role(p)+' · '+(p.died?'Died at ':'Age ')+years(p)+'</small></span>'+icon('right',15),'personRow');
  }
  function followButton(p) {
    if(!p) return '';
    if(w.watch?.line===p.line) return btn('family',icon('life',17)+'Following the '+p.family+' family','action small');
    return btn('follow',icon('life',17)+'Follow '+p.family+' family','action small','data-id="'+p.id+'"');
  }
  function chooseFamily(){
    const books=new Map((w.familyBooks||[]).map(b=>[b.line,b]));
    const houses=Object.values(w.people).filter(p=>!p.died && p.role!=='Heir')
      .sort((a,b)=>Number(b.line===w.watch?.line)-Number(a.line===w.watch?.line)||
        Number(books.has(b.line))-Number(books.has(a.line))||Number(b.site!==b.seat)-Number(a.site!==a.seat)||
        Number(b.role==='Speaker')-Number(a.role==='Speaker')||a.family.localeCompare(b.family));
    const label=p=>p.line===w.watch?.line?'View':books.has(p.line)?'Resume':'Follow';
    const action=p=>btn(w.watch?.line===p.line?'family':'follow',label(p),'action small','data-id="'+p.id+'" aria-label="'+
        label(p)+' the '+p.family+' family in '+Sim.label(w,p.site)+'"');
    let featured=0, matches=houses;
    const html='<p class="lede">Follow a family through the ages. Leave a letter for someone you may never meet.</p>'+
      '<div id="featuredHouse"></div>'+
      btn('scenario',icon('spark',16)+'New story · The Door Without a House','textBtn','data-id="'+Experiments.findIndex(e=>e.id==='homecoming')+'"')+
      '<input id="familySearch" type="search" autocomplete="off" placeholder="Find a name, craft, village or heirloom" aria-label="Find a family">'+
      '<div id="familyCount" class="quiet" role="status"></div>'+
      '<div class="houses">'+houses.map(p=>{
        const n=w.nations[w.towns[p.site].nation];
        const old=books.get(p.line);
        const sub=old?(old.compact?'Condensed book':'Last followed')+' · Y'+fmt(old.legacy.last):n.name+' · Generation '+p.generation;
        const terms=[p.name,p.trait,p.role,p.career,role(p),n.name,Sim.label(w,p.site),Sim.label(w,p.seat),Household.heirloomFor(w,p).name].join(' ').toLowerCase();
        return '<div class="house" data-terms="'+esc(terms)+'">'+face(p,40)+'<div>'+entity('person',p.id,p.name)+
          '<small>'+role(p)+' · '+Sim.label(w,p.site)+'</small><small>'+sub+'</small></div>'+action(p)+'</div>';
      }).join('')+'</div><p>Only the family you follow records memories. Three more registers stay on the shelf. Older books keep their heirloom, tallies and outstanding promises.</p>';
    showDialog('families','Follow a family',html);
    const feature=$('#featuredHouse');
    function preview(){
      show(feature,matches.length>0);
      if(!matches.length)return;
      const p=matches[featured],r=Household.heirloomFor(w,p);
      feature.innerHTML=RelicArt.draw(r,98)+'<div><div class="kicker">'+esc(Sim.label(w,p.site))+' · House '+esc(p.family)+'</div>'+
        '<b>'+esc(r.name)+'</b><p>'+esc(r.detail)+'</p><div>'+action(p)+'<button class="textBtn" id="anotherHouse">Another family '+icon('right',13)+'</button></div></div>';
      show($('#anotherHouse'),matches.length>1);
      $('#anotherHouse').onclick=()=>{featured=(featured+1)%matches.length;preview();$('#anotherHouse').focus({preventScroll:true});};
    }
    const input=$('#familySearch'),rows=$$('.houses .house');
    function filter(){
      const terms=input.value.toLowerCase().trim().split(/\s+/);
      matches=[]; featured=0;
      for(const [i,row] of rows.entries()){
        row.hidden=terms.some(part=>!row.dataset.terms.includes(part));
        if(!row.hidden)matches.push(houses[i]);
      }
      const total=matches.length;
      preview();
      $('#familyCount').textContent=total?total+(total===1?' family':' families')+' · Year '+fmt(w.year):'No family matches. Try a village or a shorter name.';
    }
    input.addEventListener('input',filter);
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter' && matches.length===1){e.preventDefault();feature.querySelector('button').click();}
    });
    filter();
  }
  function follow(id) {
    play(false);
    Sim.follow(w,id);
    if(!w.watch) return;
    power='inspect';updatePowers();
    trail=[];selection=null;
    inspect('family',w.watch.current,true);refresh(true);save();
    notice('Following the '+w.watch.family+' family through the ages.');
  }
  function familyCard() {
    const v=w.watch,p=Sim.person(w,v.current);
    const sub=v.legacy.offer?'Decision · '+v.legacy.offer.title:v.standing+' · '+Sim.label(w,p.site);
    return btn('family',face(p,37)+'<span><b>House '+v.family+' · Gen. '+p.generation+'</b><small>'+esc(sub)+'</small></span>'+icon('right',16),'familyCard personRow');
  }
  function effectText(change,neighbor){
    if(!change)return '';
    const names={coin:'coins',ties:'ties',condition:'condition',grain:'grain',research:'research',
      standing:'relations'+(neighbor!=null?' with '+w.nations[neighbor].name:'')};
    return Object.entries(names).filter(([k])=>change[k]).map(([k,label])=>
      (change[k]>0?'+':'−')+fmt(Math.abs(change[k]))+' '+(k==='coin'&&Math.abs(change[k])===1?'coin':label)).join(' · ');
  }
  function effectsOf(m){
    const text=effectText(m.effects,m.neighbor);
    return text?'<span class="familyDeltas">'+esc(text)+'</span>':'';
  }
  function petition(){
    const l=w.watch?.legacy,o=l?.offer;
    if(!o || !w.watch)return;
    play(false);
    const p=Sim.person(w,w.watch.current),t=w.towns[p.site];
    let html='<div class="tableHost">'+face(p,55)+'<div><div class="kicker">'+esc(Sim.label(w,p.site))+' · Year '+fmt(w.year)+'</div><b>'+esc(p.name)+' · Gen. '+p.generation+'</b></div></div>'+
        '<p class="lede">'+esc(o.text)+'</p><div class="tableStock">'+RelicArt.draw(l.heirloom,47)+
        '<span>'+l.coin+' coins · '+l.ties+' ties · '+l.heirloom.condition+'% intact<br>'+fmt(t.food)+' of '+fmt(Sim.maxFood(w,t))+' grain in the village</span></div>';
    html+=o.options.map((choice,i)=>{
      const current=Household.preview(w,choice.effects);
      const details=effectText(current.effects,current.neighbor);
      const missing=Object.entries({coin:'coins',ties:'ties'}).filter(([k])=>-choice.effects[k]>l[k])
        .map(([k,label])=>(-choice.effects[k])+' '+label).join(' and ');
      const timing=choice.delay?'Reply in year '+fmt(w.year+choice.delay):'';
      return btn('answer','<b>'+esc(choice.label)+'</b><span>'+esc(choice.detail)+'</span>'+
        '<small>'+esc(current.affordable?[details,timing].filter(Boolean).join(' · '):'Requires '+missing)+'</small>',
        'letterOption','data-id="'+i+'"'+(current.affordable?'':' disabled'));
    }).join('');
    html+='<div class="rowActions">'+btn('answer','Decline','textBtn','data-id="-1"')+btn('family','Decide later · before Y'+o.until,'textBtn')+'</div>';
    showDialog('petition',o.title,html);
  }
  function preserveChoice(){
    if(branch) Timelines.capture(w,branch);
    dirty();refresh(true);save();
  }
  function answer(id){
    const m=Household.answer(w,id);
    if(!m)return;
    preserveChoice();
    if(m.declined){closeDialog();notice('The household puts the question aside.');return;}
    let html='<div class="kicker">House '+esc(w.watch.family)+' · Year '+fmt(m.year)+'</div>'+
      '<p class="lede">'+esc(m.text)+'</p>'+effectsOf(m);
    if(m.due)html+='<p>The family expects an answer in year '+fmt(m.due)+'. The world may look different by then.</p>';
    html+='<div class="rowActions">'+memoryLink(m,icon('locate',16)+'See on map')+
      (m.due?btn('pledge',icon('step',15)+'Wait for the reply','action small','data-id="'+m.id+'"'):btn('family','Return to family','action small'))+'</div>';
    showDialog('answered',m.title,html);
  }
  const {letterNames,letterNotes}=Household;
  function homecoming(){
    const plan=Sim.homecoming(w);
    if(!plan)return;
    play(false);
    const {from,dest,coin,ties,migrants,reason,scar}=plan,host=w.towns[from],l=w.watch.legacy;
    const here=esc(Sim.label(w,from)),there=esc(Sim.label(w,dest));
    let html='<div class="letterFront">'+RelicArt.draw(l.heirloom,128)+'<div><div class="kicker">House '+esc(w.watch.family)+' · In exile</div>'+
      '<p class="lede">The old families can go back together. The people of '+here+' have offered to help build the first roofs.</p></div></div>'+
      '<p>'+fmt(migrants)+' residents would travel from '+here+' to '+there+' with one measure of grain each. The new village would answer to '+esc(w.nations[host.nation].name)+'.</p>'+
      row('Family savings',l.coin+' coins · '+l.ties+' ties')+row('Cost',coin+' coins · '+ties+' ties')+
      row('Host village',fmt(host.pop)+' people · '+fmt(host.food)+' grain')+
      (scar>=w.year?'<p>The fields are scorched through year '+fmt(scar)+'. The first harvests could be small.</p>':'')+
      '<p>Wait and other settlers might raise the village again. Your kin will return with them at no cost.</p>'+
      (reason?'<p class="familyWarning">'+esc(reason)+'</p>':'')+
      '<div class="rowActions">'+btn('family',icon('back',15)+'Stay in '+here,'textBtn')+
      btn('rebuild','Lead the return','action small',reason?'disabled':'')+'</div>';
    showDialog('homecoming','Back to '+Sim.label(w,dest),html);
  }
  function visitMemory(id){
    if(!w.watch) return;
    play(false);hover(null);
    power='inspect';updatePowers();
    const m=w.watch.legacy.memories.find(m=>m.id===id);
    if(!m){inspect('family',w.watch.current,true);return;}
    if(!selection || selection.kind!=='memory'){
      if(selection?.kind!=='family') trail.push({kind:'family',id:w.watch.current});
      else trail.push(selection);
      if(trail.length>15)trail.shift();
    }
    inspect('memory',m.id,true,true);
  }
  function memoryLink(m,caption,cls='textBtn'){
    return btn('memory',caption||esc(m.title),cls,'data-id="'+m.id+'"');
  }
  function familyRegister(id){
    if(!w.watch)return;
    const selected=id || (selection?.kind==='memory'?selection.id:null);
    showDialog('register','The '+w.watch.family+' register','<div id="keepsakeBook"></div>',true);
    FamilyBook.mount($('#keepsakeBook'),w,{selected,locate:visitMemory,inspectPerson:i=>inspect('person',i,true),
      archive:event=>archive({event}),back:livingFamily,heirloom:inheritance});
  }
  function workshop(){
    if(!w.watch)return;
    play(false);
    showDialog('workshop','The mending bench','<div id="workshop"></div>',true);
    Workshop.mount($('#workshop'),w,{back:inheritance,finish:request=>{
      const m=Household.repair(w,request);
      if(!m){workshop();return;}
      preserveChoice();
      familyRegister(m.id);
    }});
  }
  function livingFamily(){
    if(!w.watch)return;
    if(power!=='inspect')choose('inspect');
    if(selection?.kind==='memory' && trail.at(-1)?.kind==='family'){
      trail.pop();inspect('family',w.watch.current,true,true);
    }else inspect('family',w.watch.current,true);
  }
  function memoryInfo(m){
    const l=w.watch.legacy,all=l.memories,index=all.indexOf(m);
    const cause=all.find(p=>p.id===m.cause);
    const next=all.filter(p=>p.cause===m.id);
    const same=all.filter(p=>p.site===m.site && p.id!==m.id);
    const person=Sim.person(w,m.person);
    const earlier=all[index+1],later=all[index-1];
    let html='<div class="pageTurn">'+
      (earlier?memoryLink(earlier,icon('back',15)+'Older'):'<span>Oldest</span>')+
      '<span>'+(all.length-index)+' / '+all.length+'</span>'+
      (later?memoryLink(later,'Newer'+icon('right',15)):'<span>Newest</span>')+'</div>'+
      '<div class="kicker">Year '+fmt(m.year)+' · Generation '+m.generation+'</div>'+
      '<h3 class="sub">'+esc(m.title)+'</h3><div class="memoryProse">'+esc(m.text)+'</div>'+effectsOf(m)+
      row('Keeper',person?entity('person',m.person):esc(m.personName))+
      (m.parent && m.parent!==m.person?row('Parent',entity('person',m.parent,m.parentName)):'')+
      (m.child && Sim.person(w,m.child)?row('Child',entity('person',m.child)):'')+
      (m.previous && Sim.person(w,m.previous)?row('Previous keeper',entity('person',m.previous)):'')+
      (m.from!=null?row('From',entity('town',m.from)):'')+row('Place',entity('town',m.site))+
      (m.home!=null && m.home!==m.site?row('Home then',entity('town',m.home)):'')+
      (m.standing?row('Status then',esc(m.standing)):'')+
      (Sim.BELIEFS[m.faith]?row('Faith then',esc(Sim.BELIEFS[m.faith].name)):'');
    if(l.pledges.some(q=>q.memory===m.id) || l.heirGift?.memory===m.id && l.heirGift.due)
      html+=btn('pledge',icon('step',15)+'Wait for Y'+fmt(m.due),'action small','data-id="'+m.id+'"');
    if(cause)html+=section('It began here')+memoryLink(cause,'Y'+fmt(cause.year)+' · '+esc(cause.title));
    else if(m.causeYear)html+='<p class="quiet">An earlier page dates this promise to year '+fmt(m.causeYear)+'.</p>';
    if(next.length)html+=section('What followed')+next.map(p=>memoryLink(p,'Y'+fmt(p.year)+' · '+esc(p.title))).join('');
    if(m.event && Sim.recordById(w,m.event))html+='<button class="textBtn" data-record="'+m.event+'">'+icon('book',15)+'Read public record</button>';
    if(same.length)html+=section('At this place')+same.slice(0,5).map(p=>memoryLink(p,'Y'+fmt(p.year)+' · '+esc(p.title),'textBtn siteMemory')).join('');
    if(index===all.length-1 && l.earlier)html+='<p class="quiet">'+fmt(l.earlier)+' older entries survive as tallies.</p>';
    return html;
  }
  function heirloomCard(){
    const l=w.watch.legacy,r=l.heirloom,m=l.memories[0];
    const lastReply=l.memories.find(page=>page.type==='callback');
    const q=l.pledges.slice().sort((a,b)=>a.due-b.due)[0];
    const question=l.offer?btn('petition',icon('quill',18)+'<span><small>Decide before year '+fmt(l.offer.until)+'</small>'+esc(l.offer.title)+'</span>','action small tableAsk'):
      q?btn('pledge',icon('step',16)+'Wait for a reply · Y'+fmt(q.due),'action small','data-id="'+q.memory+'"'):
      btn('nextPetition',icon('step',15)+'Next family decision','action small');
    return '<div class="keepsake">'+btn('inheritance',RelicArt.draw(r,66)+'<span><small>Family heirloom</small><b>'+esc(r.name)+'</b><small>'+r.condition+'% intact · '+l.coin+' coins</small></span>'+icon('right',15),'keepsakeHead')+
      (destination?btn('play',icon('pause',16)+'Pause here','action small'):question)+
      '<div class="rowActions">'+btn('inheritance',l.heirGift?'Sealed letter':'Leave a letter','textBtn')+
      memoryLink(m,icon('locate',15)+'Trace map')+'</div>'+
      btn('register',icon('book',17)+'Family register'+icon('right',14),'textBtn openRegister')+
      '<p><b>Y'+m.year+' · '+esc(m.title)+'</b> '+esc(m.text)+'</p>'+effectsOf(m)+
      (lastReply && m!==lastReply?memoryLink(lastReply,'Last reply · '+esc(lastReply.title),'textBtn lastReply'):'')+'</div>';
  }
  function inheritance(){
    if(!w.watch) return;
    const l=w.watch.legacy,r=l.heirloom,g=l.heirGift;
    let html='<div class="letterFront">'+RelicArt.draw(r,128)+'<div><div class="kicker">'+esc(r.material)+' · '+esc(r.originName)+'</div><p>'+esc(r.detail)+'</p>'+
      '<b>'+r.condition+'% intact · '+l.coin+' coins · '+l.ties+' ties</b></div></div>';
    if(r.dedication?.title)html+='<p class="dedication">'+esc(r.dedication.method)+' · In memory of “'+esc(r.dedication.title)+'” from year '+fmt(r.dedication.year)+'.</p>';
    html+='<div class="rowActions chestLinks">'+btn('register',icon('book',16)+'Family register','textBtn')+
      btn('workshop',icon('spark',16)+'Mending bench','textBtn')+'</div>';
    if(g) {
      html+='<h3>'+letterNames[g.key]+'</h3><blockquote class="familyNote">“'+esc(letterNotes[g.key])+'”<cite>'+esc(g.by)+' · Year '+fmt(g.year)+'</cite></blockquote>';
      if(g.due)html+='<p>The seal bears the date '+fmt(g.due)+'. What will remain of '+esc(Sim.label(w,g.site))+' by then?</p>'+
        btn('pledge',icon('step',15)+(g.due>w.year?'Advance to year '+fmt(g.due):'Read it next winter'),'action small','data-id="'+g.memory+'"');
      else html+='<p>The letter opens at the next succession'+(g.key==='haven'?' or flight into exile':g.key==='mercy'?' or food shortage':'')+'.</p>';
    }
    else html+='<h3>Leave a letter</h3><p>There is room in the lining of the chest for one sealed note. Choose when it should be read.</p>'+
      [['century','Seal a letter for 100 years. Its fate depends on what happens to this place.'],
        ['haven','Find up to 12 coins at the next succession or flight into exile.'],
        ['craft','Pass on a pattern. Your heir can restore 24 condition and gain 5 ties.'],
        ['mercy','Share up to 50 grain and gain 12 ties at the next shortage or succession.']].map(([key,detail])=>
        btn('inscribe','<b>'+letterNames[key]+'</b><span>'+detail+'</span>','letterOption','data-choice="'+key+'"')).join('');
    if(l.pledges.length)html+='<h3>Awaiting an answer</h3>'+l.pledges.slice().sort((a,b)=>a.due-b.due).map(q=>
      btn('pledge',icon('step',15)+'Y'+fmt(q.due)+' · '+esc(q.label),'textBtn siteMemory','data-id="'+q.memory+'"')).join('');
    html+='<div class="rowActions">'+btn('family',icon('back',15)+'House '+esc(w.watch.family),'textBtn')+btn('nextHead',icon('step',15)+'Next generation','action small')+'</div>';
    showDialog('inheritance',r.name,html);
  }
  function familyInfo(){
    const v=w.watch,p=Sim.person(w,v.current),t=w.towns[p.site];
    const first=v.records.filter(e=>e.type==='life'||e.type==='fall'||e.type==='war'||e.type==='faith').slice(0,3);
    let html='<div class="tagline">Following since year '+fmt(v.since)+'</div>'+personLink(p.id)+
      '<div class="houseRank">'+icon(v.standing==='Ruling house'?'crown':'life',19)+v.standing+' · Gen. '+p.generation+'</div>'+
      (p.site!==p.seat?btn('homecoming',icon('town',18)+'Return to '+esc(Sim.label(w,p.seat)),'action small'):'')+
      heirloomCard()+
      row('Home',entity('town',t.id))+row('Allegiance',entity('nation',t.nation))+
      row('Years in power',fmt(v.crowns))+row('Changes of rule',fmt(v.changes))+
      row('War years',fmt(v.wars))+row('Lean years',fmt(v.hunger));
    if (v.flights) html+=row('Flights into exile',fmt(v.flights));
    if(p.child) html+=section('Next in line')+personLink(p.child);
    else html+='<p class="quiet">No heir yet.</p>';
    if(!destination)html+=btn('nextHead',icon('step',16)+'Go to next generation','action small');
    const pauses=['Off','Major events','Major events and decisions'][v.legacy.pauses||0];
    html+=btn('pauseFamily',icon('clock',18)+'<span>Pause for this family<b>'+pauses+'</b></span>'+icon('right',15),'textBtn pauseFamily')+
      '<p class="quiet">During ordinary play, stop for succession, exile, return and replies. Select again to include decisions or turn pauses off.</p>';
    if(v.governments.length>1) html+=section('Banners remembered')+'<div class="standards">'+
      v.governments.map(id=>entity('nation',id,crest(w.nations[id],28),'standard') ).join('')+'</div>';
    if(v.chronology.length) html+=section('Turns of fortune')+v.chronology.slice(0,3).map(e=>
      '<div class="turn"><span class="kicker">Year '+fmt(e.year)+' · '+e.title+'</span><p>'+prose(e.text)+'</p></div>').join('');
    if(first.length) html+=section('In the family record')+first.map(entry).join('');
    else html+='<p class="quiet">As the years pass, this page tracks successions, wars and changes of allegiance.</p>';
    return html+'<div class="rowActions">'+btn('chooseFamily','Change family','textBtn')+btn('unfollow','Stop following','textBtn')+'</div>';
  }
  function experimentCard(){
    const exp=Experiments.find(e=>e.id===w.experiment);
    if(!exp) return '';
    return '<div class="experimentCard"><span class="kicker">'+esc(exp.title)+'</span><b>'+esc(exp.question)+'</b><p>'+esc(exp.observe(w))+'</p></div>';
  }
  function experiments(){
    const list=Experiments.map((exp,i)=>'<section class="experimentRow"><h3>'+esc(exp.title)+'</h3>'+
      '<p>'+esc(exp.description)+'</p><p><em>'+esc(exp.question)+'</em></p>'+
      btn('scenario',icon('spark',16)+'Open '+esc(exp.seed),'action small','data-id="'+i+'"')+'</section>').join('');
    showDialog('experiments','World experiments','<p>Each story starts with a few powers already used. Watch what follows, or intervene to change it.</p>'+list);
  }
  function companions(){
    const titles=[
      ['succession','crown','Crown of Ash','Keep a royal line alive through twelve reigns.'],
      ['islands','wave','The Broken Sea','Lead seven islands through eight rising tides.'],
      ['tongues','book','The First Words','Find the common root of languages you shaped.'],
      ['market','trade','Caravan','Read the seasons and trade between seven cities.'],
      ['gods','faith','Little Pantheon','Combine sacred motifs and carry a new rite across the sea.'],
      ['ruins','search','The Archaeologists','Rebuild a lost dynasty from fragments and tool marks.'],
      ['lab1','wave','The Riverwrights','Guide water to dry fields through a network of channels.'],
      ['lab2','mountain','Fire on the Ridge','Pass a storm warning from beacon to beacon.'],
      ['lab3','town','Hearth &amp; Harbor','Choose the districts of a growing coastal settlement.'],
      ['lab4','globe','The Cartographer’s Trial','Draw a landscape, then cross it with an expedition.'],
      ['orrery','sun','Orrery of the Ancients','Turn the rings and read the night sky.'],
      ['council','people','Council of Nine','Build a coalition and see which promises survive a vote.'],
      ['foundry','tech','The Royal Foundry','Fit gear trains and belts to drive a city’s workshops.'],
      ['skybound','move','Skybound','Carry mail through mountain winds in an expedition balloon.'],
      ['seedkeepers','harvest','Seedkeepers','Plant a garden for pollinators through four seasons.']
    ];
    const target=canSave?'':' target="_blank" rel="noopener"';
    const links=titles.map(([slug,symbol,title,copy])=>'<a class="companion"'+target+' href="extras/'+slug+'/index.html">'+
      icon(symbol,23)+'<span><b>'+title+'</b><small>'+copy+'</small></span>'+icon('right',17)+'</a>').join('');
    showDialog('companions','Beyond the atlas','<p>These are separate local games. '+(canSave?'Your world stays paused while you are away. Use the browser’s Back command to return.':'Storage is blocked. Companions open in a new tab to protect the current world.')+'</p>'+links);
  }
  function startExperiment(id){
    const exp=Experiments[id];
    confirm('Begin '+esc(exp.title)+'?',esc(exp.question)+' '+(canSave?'The current world stays available as the previous world.':'Storage is blocked. You will lose the current world.'),'Begin',()=>swap(null,exp.seed,exp));
  }
  function townInfo(t) {
    const n=w.nations[t.nation],s=w.sites[t.id];
    const isCapital=n.capital===t.id && !n.fallen;
    let html='<div class="tagline">'+(t.pop?(isCapital?'Capital':'Settlement')+' of ':'Ruins of ')+entity('nation',n.id)+'</div>';
    const page=w.watch?.legacy.memories.find(m=>m.site===t.id || m.from===t.id);
    if(page)html+=memoryLink(page,icon('life',16)+'House '+esc(w.watch.family)+' · Y'+fmt(page.year)+' · '+esc(page.title),'textBtn siteMemory');
    if(w.cube?.site===t.id) html+=btn('echoes',icon('cube')+' The Cube · Year '+fmt(w.cube.year)+icon('right',15),'purple');
    if(!t.pop) return html+'<p class="copy">The last inhabitants left in year '+t.fallen+'. '+(t.id===w.cube?.site?'Pilgrims still visit the Cube.':'The empty ground may be settled again.')+'</p>';
    html+='<div class="heroStat">'+icon('people',25)+fmt(t.pop)+'<small>'+(t.change>0?'+':'')+fmt(t.change)+' this year</small></div>';
    html+=row(s.biome+' · '+s.water,s.resource)+row('Harvest / need',fmt(t.harvest)+' / '+fmt(t.pop))+bar(100*t.harvest/t.pop,t.harvest<t.pop?'#b57b34':'#577548');
    html+=row('Stored grain',fmt(t.food))+row('Net grain trade',(t.trade>0?'+':'')+fmt(t.trade))+row('Conditions',Sim.temporary(w,t));
    if(t.rain>=w.year||t.drought>=w.year||t.scar>=w.year) html+=row('Through year',fmt(Math.max(t.rain,t.drought,t.scar)));
    html+=section('People')+personLink(t.speaker)+followButton(Sim.person(w,t.speaker))+personLink(t.artisan);
    html+=section('Belief')+btn('faith',icon('faith',17)+Sim.BELIEFS[t.faith].name,'textBtn','data-id="'+t.faith+'"');
    if(w.cube) html+=row('Cube influence',Math.round(t.echo)+'%')+bar(t.echo,'#784a97');
    html+=section('Routes')+Sim.adjacent(w,t.id).map(r=>{
      const u=Sim.other(w,r,t.id),rel=Sim.relation(w,t.nation,u.nation);
      return row(entity('town',u.id),!u.pop?'Ruins':rel?.war?'At war':r.open?w.sites[u.id].resource:'Closed');
    }).join('');
    return html;
  }
  function nationInfo(n){
    const towns=Sim.domain(w,n.id), leader=Sim.leader(w,n);
    const succession=btn('reigns',icon('crown',16)+'Rulers and succession','textBtn','data-id="'+n.id+'"');
    if(n.fallen) return '<p class="copy">This council lost its last settlement in year '+n.fallen+'. Its story survives in the archive.</p>'+succession;
    let html='<div class="tagline">'+Sim.ERAS.filter(e=>n.tech>=e[1]).at(-1)[0]+'</div>';
    html+=row('Capital',entity('town',n.capital))+row('Population',fmt(towns.reduce((s,t)=>s+t.pop,0)));
    html+=personLink(leader.id)+followButton(leader)+succession;
    html+=section('Discoveries')+row('Inventions',n.tech+' / '+Sim.TECH.length);
    if(n.tech<Sim.TECH.length) {
      const [name,r]=Sim.TECH[n.tech];
      html+=row('Pursuing',name)+bar(n.know*100/Sim.nextCost(n))+'<p class="quiet">'+(n.stock.includes(r)?r+' speeds this discovery.':'Access to '+r.toLowerCase()+' would speed discovery.')+'</p>';
    }
    html+=btn('era',icon('tech',16)+'Invention ledger','textBtn','data-id="'+n.id+'"');
    html+=section('Territory')+towns.map(t=>row(entity('town',t.id),fmt(t.pop))).join('')+'<p class="quiet">Local and imported goods include '+n.stock.join(', ').toLowerCase()+'.</p>';
    html+=section('State faith')+btn('faith',Sim.BELIEFS[n.faith].name,'textBtn','data-id="'+n.faith+'"');
    html+=section('Neighbors');
    if(n.truce>=w.year) html+='<p class="copy">Protected by treaty through year '+n.truce+'.</p>';
    for(const r of w.relations) {
      if((r.a!==n.id&&r.b!==n.id)||!Sim.borders(w,r).length) continue;
      const b=r.a===n.id?r.b:r.a;
      html+=row(entity('nation',b),r.war?'War since '+r.war:r.value< -20?'Hostile':r.value>20?'Friendly':'Wary')+'<p class="quiet">'+r.reason+' · '+Math.round(r.value)+' standing</p>';
    }
    return html;
  }
  function reigns(id){
    const n=w.nations[id];
    let html='<p class="lede">'+(n.fallen?'The last seal was surrendered in year '+numYear(n.fallen)+'.':
      'The council sits in '+Sim.label(w,n.capital)+'. '+Sim.leader(w,n).name+' bears the seal.')+'</p>';
    const list=n.reigns||[];
    for (let i=0;i<list.length;i++){
      const rec=list[i], elder=list[i+1], p=Sim.person(w,rec.person);
      const link=p?entity('person',p.id,rec.name):esc(rec.name);
      const detail=rec.end?rec.reason:'In office';
      const term=rec.end?'Years '+numYear(rec.begin)+'–'+numYear(rec.end):'Since year '+numYear(rec.begin);
      html+='<div class="reign">'+(p?face(p,42):crest(n,42))+'<div><div class="kicker">'+term+'</div><b>'+link+'</b>'+
        '<small>'+entity('town',rec.capital)+' · '+detail+'</small>'+
        (elder && elder.line!==rec.line?'<small>A different family takes the seal.</small>':'')+'</div></div>';
    }
    if(n.former) html+='<p>'+fmt(n.former)+' earlier terms have been folded into the annals.</p>';
    if(!list.length) html+='<p>The council’s record begins with the next yearly count.</p>';
    showDialog('reigns','Rulers of '+n.name,html);
    function numYear(year){return fmt(year);}
  }
  function personInfo(p){
    let html='<div class="portraitBlock">'+face(p,92)+'<div><b>'+role(p)+'</b><p>'+p.trait+' · '+(p.died?'Died at ':'Age ')+years(p)+'</p></div></div>';
    html+=row('Home',entity('town',p.site))+row('Belief',Sim.BELIEFS[p.faith].name)+row('Generation',fmt(p.generation));
    html+=followButton(p)+section('Family line');
    if(p.parent) html+='<div class="kicker">Parent</div>'+personLink(p.parent);
    if(p.child) html+='<div class="kicker">Child</div>'+personLink(p.child);
    if(!p.child && !p.parent) html+='<p class="quiet">This household is in its first generation.</p>';
    const deeds=p.deeds.map(id=>Sim.recordById(w,id)).filter(Boolean);
    if(deeds.length) html+=section('Remembered for')+deeds.map(entry).join('');
    return html;
  }
  function currentSite() {
    if(!selection) return null;
    const {kind,id}=selection;
    if(kind==='town') return id;
    if(kind==='person') return Sim.person(w,id)?.site;
    if(kind==='family') return Sim.person(w,w.watch?.current)?.site;
    if(kind==='memory') return w.watch?.legacy.memories.find(m=>m.id===id)?.site;
    return w.nations[id]?.capital;
  }
  function focusSelection(zoom=false){
    const site=currentSite();
    if(sheet && w.watch && ['family','memory'].includes(selection?.kind)){
      const m=selection.kind==='memory'?w.watch.legacy.memories.find(m=>m.id===selection.id):null;
      const box=map.el.getBoundingClientRect(), panel=sheetEl.getBoundingClientRect();
      const bottom=$('#dock').getBoundingClientRect().top-box.top-10;
      const top=$('.mapTools').getBoundingClientRect().bottom-box.top+6;
      const stacked=panel.width>box.width*.72;
      const room={top,right:stacked?box.width:panel.left-box.left-6,
        bottom:stacked?Math.min(bottom,panel.top-box.top-5):bottom};
      if(room.right>105 && room.bottom>top+66){
        const p=Sim.person(w,w.watch.current);
        map.frameMemory(site,m?m.from:p.seat,room);return;
      }
    }
    map.focus(site,zoom);
  }
  function inspect(kind,id,focus=false,back=false){
    if(dialog.open) closeDialog();
    if(selection && !back && (selection.kind!==kind||selection.id!==id)) {
      trail.push(selection); if(trail.length>15) trail.shift();
    }
    selection={kind,id};toggleSheet(true);
    focusSelection(focus || narrow());dirty();
  }
  function chronicle(){
    selection=null;trail=[];toggleSheet(!narrow());dirty();
  }
  function toggleSheet(open){
    sheet=open;show(sheetEl,open);show($('#openSheet'),!open);
    map.resize();updateSheet(true);dirty();
  }
  function updateSheet(reset){
    show(sheetEl,sheet);show($('#openSheet'),!sheet);
    const head=$('#sheetHead'),body=$('#sheetBody'),footer=$('#sheetFoot');
    let title='Chronicle', lead=icon('quill',26),html='',foot='';
    if(selection?.kind==='family' && w.watch)selection.id=w.watch.current;
    if(selection?.kind==='memory' && currentSite()==null) selection=w.watch?{kind:'family',id:w.watch.current}:null;
    const site=currentSite();
    map.legacyView={expanded:sheet && ['family','memory'].includes(selection?.kind),selected:selection?.kind==='memory'?selection.id:null};
    map.selected=sheet?site:null;map.invalidate();
    if(!sheet) return;
    if(selection) {
      const {kind,id}=selection;
      const town=w.towns[site],p=Sim.person(w,id);
      if(kind==='town'){title=w.sites[id].name;html=townInfo(town)+marginalia("town",town);}
      else if(kind==='nation'){title=w.nations[id].name;html=nationInfo(w.nations[id])+marginalia("nation",w.nations[id]);}
      else if(kind==='person' && p){title=p.name;html=personInfo(p)+marginalia("person",p);}
      else if(kind==='family' && w.watch){title='House '+w.watch.family;html=familyInfo();}
      else if(kind==='memory' && w.watch){title='House '+w.watch.family;html=memoryInfo(w.watch.legacy.memories.find(m=>m.id===id));}
      else {selection=null;updateSheet(true);return;}
      lead=named('back','back','Back')+crest(w.nations[kind==='nation'?id:town.nation]);
      foot=kind==='memory'?btn('family',icon('life',18)+'Living family')+'<span>·</span>'+btn('register',icon('book',17)+'Register'):
        btn('locate',icon('locate',18)+'Find')+'<span>·</span>'+btn('related',icon('book',18)+(kind==='person'||kind==='family'?'Family tree':'History'));
    } else {
      if(w.experiment) html+=experimentCard();
      if(w.watch) html+=familyCard();
      html+=w.events.slice(0,3).map(entry).join('');
      foot=btn('archive',icon('book',19)+'Open history'+icon('arrow',17));
    }
    const header='<div class="sheetTitle">'+lead+'<h2>'+esc(title)+'</h2>'+named(selection?'chronicle':'hide',selection?'close':'minus',selection?'Close details':'Minimize chronicle')+'</div>'+ornament;
    const scroll=body.scrollTop;
    if(header!==head.dataset.html){head.innerHTML=header;head.dataset.html=header;}
    if(html!==body.dataset.html){
      const idx=[...body.querySelectorAll('button')].indexOf(document.activeElement);
      body.innerHTML=html; body.dataset.html=html;
      if(idx>=0&&!reset) body.querySelectorAll('button')[idx]?.focus({preventScroll:true});
    }
    if(foot!==footer.dataset.html){footer.innerHTML=foot;footer.dataset.html=foot;}
    body.scrollTop=reset?0:scroll;
  }
  function refresh(reset){
    show($('#echoes'),!!w.cube);
    const families=$('#families');
    const caption=w.watch?'House '+w.watch.family:'Families';
    families.querySelector('span').textContent=caption;
    families.setAttribute('aria-label',w.watch?'Following '+caption:'Follow a family');
    families.dataset.tip=w.watch?'View '+caption+' · Generation '+Sim.person(w,w.watch.current).generation:'Follow a family through the ages';
    families.classList.toggle('watching',!!w.watch);
    families.classList.toggle('waiting',!!w.watch?.legacy.offer);
    if(w.watch?.legacy.offer){
      families.dataset.tip+=' · A decision awaits';
      families.setAttribute('aria-label',caption+', a decision awaits');
    }
    yearClock();updateSheet(reset);legend();map.invalidate();
    if(hoverId!=null) hover(null);
  }
  function showDialog(name,title,html,wide=false){
    dismiss();hover(null);
    if(!dialog.open){priorFocus=document.activeElement;dialog.showModal();}
    modal=name;stopLoop();dialog.className='paper '+(wide?'wide':'');
    dialog.setAttribute('aria-label',title);
    if(name!=='archive') dialog.setAttribute('aria-labelledby','modalHeading');
    else dialog.removeAttribute('aria-labelledby');
    content.innerHTML=name==='archive'?html:'<div class="dialogInner"><h2 id="modalHeading">'+esc(title)+'</h2>'+ornament+html+'</div>';
    content.scrollTop=0;$('#closeDialog').focus({preventScroll:true});
  }
  function closeDialog(){
    if(!dialog.open)return;
    dialog.close();modal=null;content.innerHTML='';clockLoop();
    if(priorFocus?.isConnected) priorFocus.focus({preventScroll:true});
  }
  function archive(options={}){
    showDialog('archive','World history','<div id="archive"></div>',true);
    HistoryBook.mount($('#archive'),w,{...options,inspect:(kind,id)=>inspect(kind,id,true),follow:id=>follow(id),register:familyRegister});
  }
  function cubeBook(tab='influence'){
    if(!w.cube) return;
    const page=Oracle.page(w,branch,tab,entry);
    showDialog('cube','The Cube at '+Sim.label(w,w.cube.site),page.html,true);
    page.bind?.(content);
  }
  function find(tab='towns',target=false) {
    const tabs=[['towns','Settlements'],['nations','Nations'],['population','People']];
    const title=target?Sim.POWERS[power][0]+' · Choose a village':'World index';
    const active=Sim.living(w);
    const overview={
      population:row('Population',fmt(Sim.population(w)))+row('Highest recorded count',fmt(w.peak))+row('People moved over time',fmt(w.migration)),
      nations:row('Standing councils',w.nations.filter(n=>!n.fallen).length)+row('Active wars',w.relations.filter(r=>r.war).length)+row('Wars begun',fmt(w.wars)),
      towns:row('Settlements',active.length+' / '+w.sites.length)+row('Open trade routes',w.routes.filter(r=>r.open).length)+row('Grain in store',fmt(active.reduce((sum,t)=>sum+t.food,0)))
    };
    const html=(target?'':'<div class="tabs">'+tabs.map(([a,b])=>btn(a,b,tab===a?'active':'')).join('')+'</div>')+
      (target?'':'<div class="census">'+overview[tab]+'</div>')+
      (!target && tab==='population'?'<p>Names represent two household lines per settlement. Population totals also include all unnamed residents.</p>':'')+
      '<input type="search" id="query" placeholder="'+({towns:'Place, resource or region',nations:'Nation, faith or ruler',population:'Name, role, trait or home'})[tab]+'…" aria-label="Search">'+
      '<div id="results"></div>';
    showDialog('find',title,html);
    const render=()=>{
      const q=$('#query').value.toLowerCase().trim();
      const last=tab==='population'?Object.values(w.people).filter(p=>!p.died):tab==='nations'?w.nations:w.towns.filter(t=>t&&(!target||t.pop));
      const searchTerms=t=>{
        if(tab==='towns'){
          const s=w.sites[t.id];
          return [s.name,s.resource,s.biome,s.water,w.nations[t.nation].name,Sim.BELIEFS[t.faith].name,t.pop?'':'ruins'];
        }
        if(tab==='nations')return [t.name,Sim.BELIEFS[t.faith].name,t.fallen?'fallen':Sim.leader(w,t).name];
        return [t.name,t.trait,role(t),Sim.label(w,t.site),Sim.BELIEFS[t.faith].name];
      };
      const words=q.split(/\s+/).filter(Boolean);
      $('#results').innerHTML=last.filter(t=>{
        const terms=searchTerms(t).join(' ').toLowerCase();
        return words.every(word=>terms.includes(word));
      }).map(t=>{
        if(tab==='population') return personLink(t.id);
        const isTown=tab==='towns',n=isTown?w.nations[t.nation]:t;
        const obj=crest(n,27)+'<span><b>'+(isTown?w.sites[t.id].name:n.name)+'</b><small>'+(isTown?n.name+' · '+(t.pop?fmt(t.pop)+' people':'Ruins'):n.fallen?'Fallen in '+n.fallen:Sim.leader(w,n).name+' · '+Sim.domain(w,n.id).length+' settlements')+'</small></span>'+icon('right',16);
        return target?btn('cast',obj,'personRow','data-id="'+t.id+'"'):entity(isTown?'town':'nation',t.id,obj,'personRow');
      }).join('')||'<p class="copy">No matching records.</p>';
    };
    $('#query').addEventListener('input',render);render();$('#query').focus();
  }
  function help(){
    showDialog('help','How to play','<p class="lede">Choose The Cube, then a village. Press Play and see who turns a strange visitor into a faith.</p>'+
      '<h3>Watch two histories</h3><p>When the Cube arrives, a second copy of this world continues silently without new interventions. Select Echoes to compare populations and borders, read the legends or decide who guards the stone.</p>'+
      '<h3>Follow a house</h3><p>Press J to choose a family. A small pennant marks its home. Select a dated seal to visit a memory and use [ or ] for older or newer pages. A family can lose a throne, flee a ruined village and later return.</p>'+
      '<h3>Make a promise</h3><p>Follow without acting, or answer a request at the family table. Coins are household savings. Ties measure help owed by neighbors. Your choices can affect food, discoveries or treaties. Choose Wait for the reply to see how a promise turns out. Open the heirloom to seal a letter for the next keeper.</p>'+
      '<h3>Read the world</h3><p>Select a town or a colored shield. Open its nation to see discoveries and rivals, or choose a person to follow a family. Chronicle titles open records with links to their causes.</p>'+
      '<h3>Try a different future</h3><p>Save a timeline before acting. Drop a meteor, make peace, or bring rain, then restore and try another path. The same seed and choices produce the same world.</p>'+
      '<h3>Controls</h3>'+[['Space','Play / pause'],['Right arrow','Advance one year'],['1 – 7','Select a power, left to right'],['F','Find or target a settlement'],['H','Open history'],['L','Map layers'],['B','Worlds and saves'],['Drag · WASD','Pan the atlas'],['Scroll · pinch · + −','Zoom'],['0','Return to the starting view'],['Escape','Close or cancel'],['?','Show this guide']].map(([key,v])=>row('<kbd>'+key+'</kbd>',v)).join('')+
      '<h3>What is simulated</h3><p>People are counted in settlement totals. Two representative households per settlement carry family histories. One tick is one year. Harvests, trade, migration, discoveries and allegiances respond to local conditions. Dotted roads connect partners, pale seams mark borders. Older records condense into century summaries.</p>'+
      '<p>The world runs entirely on this device. Leaving the tab or opening a book pauses time.</p>');
  }
  function eras(id){
    const n=w.nations[id] || w.nations.filter(t=>!t.fallen).sort((a,b)=>b.tech-a.tech)[0];
    const content=Sim.ERAS.map(([name,threshold,text],i)=>'<section class="eraRow '+(w.era===i?'current':'')+'"><h3>'+icon('sun',17)+name+'</h3><p>'+(w.era>=i?text:'Begins with '+Sim.TECH[threshold-1][0].toLowerCase()+'.')+'</p></section>').join('');
    showDialog('era','The ages',btn('nextAge',icon('step',16)+(w.era===Sim.ERAS.length-1?'Advance a century':'Go to next age'),'action small')+content+'<h3>Inventions of '+n.name+'</h3>'+Sim.TECH.map(([name,r,e],i)=>row(i<n.tech?icon('yes',15)+' '+name:name,e)).join(''));
  }
  function worldMenu(){
    let saves='';
    for(let i=1;i<=3;i++){
      const data=read('slot'+i);
      saves+='<div class="slot"><div><b>'+(valid(data)?esc(data.world.seed)+' · Year '+fmt(data.world.year):'Empty timeline '+i)+'</b><small>'+(valid(data)?Sim.ERAS[data.world.era][0]:'Available')+'</small></div>'+
        (valid(data)?btn('load','Restore','textBtn','data-id="'+i+'"'):'')+btn('saveSlot',valid(data)?'Replace':'Save here','action small','data-id="'+i+'"')+'</div>';
    }
    const last=read('before');
    showDialog('world','Worlds & saves','<p class="lede">'+esc(w.seed)+' · Year '+fmt(w.year)+'</p><p>'+(canSave?'Progress saves automatically in this browser. Keep a timeline to revisit a turning point.':'This browser blocked local storage. Saves are unavailable here.')+'</p>'+
      saves+(valid(last)?btn('previous',icon('reset',16)+'Previous world · '+esc(last.world.seed)+' · Year '+fmt(last.world.year),'textBtn'):'')+
      '<h3>Begin a world</h3><p>The name is the seed. Repeat it to see the same geography and founding families.</p><div class="seedInput"><input id="newSeed" type="text" maxlength="24" autocomplete="off" placeholder="World name" aria-label="World name">'+named('random','die','Suggest a world name')+'</div>'+
      '<div class="rowActions">'+btn('reset','Restart '+esc(w.seed),'textBtn')+btn('new','Create world','action')+'</div>'+
      '<div class="shelfLinks">'+btn('experiments',icon('spark',16)+'World experiments','textBtn')+btn('companions',icon('book',16)+'Other games','textBtn')+'</div>');
  }
  let pending=null;
  function confirm(title,description,label,ok){
    pending=ok;
    showDialog('confirm',title,'<p class="lede">'+description+'</p><div class="rowActions">'+btn('world','Cancel','textBtn')+btn('confirm',label,'action')+'</div>');
  }
  function swap(data,seed,exp,discard=false) {
    if(!discard && !write('before',pack())){
      confirm('The current world could not be saved','Storage is full or blocked. Continuing will discard this world. Cancel to keep playing it.','Discard and continue',()=>swap(data,seed,exp,true));
      return;
    }
    play(false);closeDialog();start(data,seed);
    if(exp){
      const fork=Timelines.fork(w);
      exp.setup(w);w.experiment=exp.id;
      if(w.cube) {
        branch=fork;
        // Scenario setup is bounded to eight ticks, before normal play begins.
        for(let i=fork.start;i<w.year;i++) Sim.step(branch.silent);
        Timelines.capture(w,branch);
      }
      if(exp.id==='homecoming' && w.watch) inspect('family',w.watch.current,true);
      refresh(true);
    }
    save();notice('Opened '+w.seed+' · Year '+fmt(w.year));
  }
  function slot(id){
    const key='slot'+id;
    const store=()=>{
      if(write(key,pack())){closeDialog();notice('Saved timeline '+id+' · Year '+fmt(w.year));}
      else {notice('Save failed. Check local storage.');worldMenu();}
    };
    if(valid(read(key))) confirm('Replace this timeline?','The current world will replace timeline '+id+'. Other timelines are safe.','Replace',store);
    else store();
  }
  function setLayer(mode) {
    map.mode=mode;dismiss();updateLayers();map.invalidate();dirty();
  }
  function activate(action,b){
    const id=+b?.dataset.id;
    switch(action) {
      case 'play':play(!running); break;
      case 'step':play(false);step();break;
      case 'nextHead':if(w.watch)journey('family');break;
      case 'nextAge':journey('age');break;
      case 'plus':map.zoom(1.25);break;
      case 'minus':map.zoom(.8);break;
      case 'fit':map.fit();dirty();break;
      case 'help':help();break;
      case 'archive':archive();break;
      case 'echoes':cubeBook();break;
      case 'cubeStory':cubeBook('stories');break;
      case 'compare':cubeBook('compare');break;
      case 'revealCube':closeDialog();inspect('town',w.cube.site,true);break;
      case 'cubeLayer':closeDialog();if(narrow())toggleSheet(false);setLayer('cube');map.fit();break;
      case 'edict':{
        const result=Sim.dedicate(w,b.dataset.law);
        if(result.error){notice(result.error);break;}
        dirty();save();refresh(true);cubeBook();break;
      }
      case 'world':worldMenu();break;
      case 'era':eras(id);break;
      case 'reigns':reigns(id);break;
      case 'search':find('towns',power!=='inspect');break;
      case 'towns':case 'nations':case 'population':find(action);break;
      case 'cast':closeDialog();usePower(id);break;
      case 'targetList':find('towns',true);break;
      case 'layers':{
        const open=$('#layerList').hidden;
        show($('#layerList'),open);$('#layers').setAttribute('aria-expanded',open);
        break;
      }
      case 'cancel':choose('inspect');break;
      case 'hide':toggleSheet(false);break;
      case 'show':selection=null;trail=[];choose('inspect');toggleSheet(true);break;
      case 'back':if(trail.length){const a=trail.pop();inspect(a.kind,a.id,false,true);}else chronicle();break;
      case 'chronicle':chronicle();break;
      case 'locate':focusSelection(true);dirty();break;
      case 'related':if(selection) archive(selection.kind==='family'?{person:w.watch.current}:{[selection.kind]:selection.id});break;
      case 'faith':showDialog('faith',Sim.BELIEFS[id].name,'<p class="lede">'+Sim.BELIEFS[id].text+'</p><h3>Practiced in</h3>'+Sim.living(w).filter(t=>t.faith===id).map(t=>row(entity('town',t.id),fmt(t.pop)+' people')).join(''));break;
      case 'closeDialog':closeDialog();break;
      case 'saveSlot':slot(id);break;
      case 'load':case 'previous':{
        const data=read(action==='load'?'slot'+id:'before');
        if(valid(data)) confirm('Restore '+esc(data.world.seed)+'?','Return to year '+fmt(data.world.year)+'. Your current world will be kept as the previous world.','Restore',()=>swap(data));break;
      }
      case 'random':$('#newSeed').value=['Amber','Vesper','Linden','Moon','Bright','Thorn'][Math.floor(Math.random()*6)]+['mere','haven','holt','field','vale','wick'][Math.floor(Math.random()*6)];break;
      case 'new':case 'reset':{
        const seed=action==='reset'?w.seed:$('#newSeed').value.trim().replace(/\s+/g,' ');
        if(!seed){$('#newSeed').focus();$('#newSeed').placeholder='Enter a name first';break;}
        confirm((action==='reset'?'Restart ':'Create ')+esc(seed)+'?',canSave?'Begin at year 1. The current world stays available as the previous world. Your saved timelines will remain intact.':'Local storage is blocked. The current world will be lost.',action==='reset'?'Restart':'Create',()=>swap(null,seed));break;
      }
      case 'confirm':{const fn=pending;pending=null;fn?.();break;}
      case 'follow':follow(id);break;
      case 'families':w.watch?livingFamily():chooseFamily();break;
      case 'chooseFamily':chooseFamily();break;
      case 'pauseFamily':{
        const l=w.watch?.legacy;
        if(!l)break;
        l.pauses=((l.pauses||0)+1)%3;dirty();updateSheet(false);save();
        notice(['Family pauses off','Pause at major family events','Pause at events and decisions'][l.pauses]);
        break;
      }
      case 'homecoming':homecoming();break;
      case 'rebuild':{
        const page=Household.returnHome(w);
        if(page){preserveChoice();visitMemory(page.id);save();}
        else homecoming();
        break;
      }
      case 'petition':petition();break;
      case 'answer':answer(id);break;
      case 'nextPetition':if(w.watch)journey('petition');break;
      case 'pledge':{
        const l=w.watch?.legacy;
        if(l && (l.pledges.some(q=>q.memory===id) || l.heirGift?.memory===id && l.heirGift.due))journey('pledge',id);
        break;
      }
      case 'memory':visitMemory(id);break;
      case 'register':familyRegister(id);break;
      case 'workshop':workshop();break;
      case 'inheritance':inheritance();break;
      case 'inscribe':{
        const m=Household.inscribe(w,b.dataset.choice);
        if(m){preserveChoice();inheritance();}
        break;
      }
      case 'family':livingFamily();break;
      case 'unfollow':if(destination)play(false);Sim.follow(w,null);chronicle();refresh(true);save();break;
      case 'experiments':experiments();break;
      case 'companions':save();companions();break;
      case 'scenario':startExperiment(id);break;
    }
  }
  function bind(){
    document.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!e.target.closest('.mapTools')) dismiss();
      cancelTip();
      if(!b)return;
      const d=b.dataset;
      if(d.power) choose(d.power);
      else if(d.kind && d.id) inspect(d.kind,+d.id,true);
      else if(d.record) archive({event:+d.record});
      else if(d.layer) setLayer(d.layer);
      else if(d.speed) {
        endJourney();speed=+d.speed;play(true);dirty();
      } else if(d.action) activate(d.action,b);
    });
    document.addEventListener('pointerover',e=>{
      const b=e.target.closest('[data-tip]');
      if(b&&!b.contains(e.relatedTarget))tip(b);
    });
    document.addEventListener('pointerout',e=>{
      const b=e.target.closest('[data-tip]');
      if(b&&!b.contains(e.relatedTarget))cancelTip();
    });
    document.addEventListener('focusin',e=>{if(e.target.dataset.tip)tip(e.target);});
    document.addEventListener('focusout',cancelTip);
    dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const rect=dialog.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeDialog();
    });
    document.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
      if(dialog.open){
        if(e.key==='Enter'&&e.target.id==='newSeed')activate('new');
        if(e.key==='Enter'&&e.target.id==='query')$('#results button')?.click();
        return;
      }
      const key=e.key.toLowerCase();
      if(key==='escape'){
        if(!$('#layerList').hidden)dismiss();
        else if(power!=='inspect')choose('inspect');
        else if(selection)chronicle(); else toggleSheet(!sheet);
        return;
      }
      if(e.target.closest('input,select,textarea'))return;
      if(key===' ' && e.target.matches('button:focus-visible') && e.target!==$('#play') && e.target.matches(':focus') && keyboardNav)return;
      if(key==='tab'){keyboardNav=true;return;}
      if(/^[1-7]$/.test(key)){if(!e.repeat)choose(powerKeys[+key-1]);return;}
      if(w.watch && (key==='[' || key===']')){
        const all=w.watch.legacy.memories;
        const i=selection?.kind==='memory'?all.findIndex(m=>m.id===selection.id):-1;
        const m=all[i<0?0:clamp(i+(key==='['?1:-1),0,all.length-1)];
        e.preventDefault();if(m)visitMemory(m.id);return;
      }
      const action=({' ':'play',arrowright:'step','+':'plus','=':'plus','-':'minus','0':'fit',f:'search',l:'layers','?':'help',h:'archive',b:'world',j:'families'})[key];
      if(action){e.preventDefault();if(!e.repeat || ['step','plus','minus'].includes(action))activate(action);return;}
      const delta={a:[-55,0],d:[55,0],w:[0,-55],s:[0,55],arrowup:[0,-55],arrowdown:[0,55],arrowleft:[-55,0]}[key];
      if(delta){e.preventDefault();map.pan(...delta);dirty();}
    });
    let keyboardNav=false;
    document.addEventListener('pointerdown',()=>{keyboardNav=false;});
    window.addEventListener('resize',()=>{
      map.resize();cancelTip();hover(null);
      if(sheet && selection) focusSelection();
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){stopLoop();save();} else {map.invalidate();clockLoop();}
    });
    window.addEventListener('pagehide',save);
  }
  function init(){
    noisePaper();compass();
    for(const node of $$('[data-icon]'))node.innerHTML=icon(node.dataset.icon);
    $('#mark').innerHTML=Art.sunburst();
    $('#powers').innerHTML=powerKeys.map((key,i)=>'<button data-power="'+key+'" data-tip="'+esc(Sim.POWERS[key][1])+'" aria-pressed="'+(i===0)+'">'+tool(key)+'<span>'+Sim.POWERS[key][0]+'</span></button>').join('');
    bind();
    start(read('auto'));
  }
  init();
})();

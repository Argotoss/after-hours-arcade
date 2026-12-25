'use strict';
(()=>{
const $=q=>document.querySelector(q);
const {clamp,parts,presets,preset,blank,validate,titles,voices,tones,noteName}=Score;
const {picture,icon}=Icons;
const main=$('#scene'),modal=$('#panel'),inside=$('#panel-content'),hover=$('#hover');
const AUTO='soundgarden.active.v1',LIB='soundgarden.library.v1';
const tools=[...parts,'erase'];
const hints={
  firefly:'Click to add fireflies · Drag to draw a melody',
  flower:'Plant flowers to play chords · Drag higher for a brighter voicing',
  glass:'Place glass to catch musical raindrops · Higher glass rings higher',
  train:'Place lanterns along the railway · Each one plays a bass note',
  hill:'Draw the edge of the meadow · Higher hills add offbeats',
  erase:'Click or brush over sounds to remove them · Undo to bring them back'
};
const descriptions={
  firefly:'Pluck the harp',flower:'Bloom into chords',glass:'Catch rain as chimes',train:'Add a bass lantern',hill:'Shape the rhythm',erase:'Erase sounds'
};
let canSave=true,fromStorage=false;
let score=preset(4),library=[],tool='firefly',undo=[],redo=[],focus=null,drag=null,flash=null;
let raf=0,lastPaint=-100,lastTip='',noticeTimer,needsPaint=true;
let keyPos={step:28,y:.5},keyboard=false,controlOrigin=null,rendering=false;
let listening=false,currentPass=-1,taps=[],parked=false;
try{
  const loaded=localStorage.getItem(AUTO);
  if(loaded){score=validate(JSON.parse(loaded));fromStorage=true;}
}catch{canSave=false;}
try{
  const saved=JSON.parse(localStorage.getItem(LIB)||'[]');
  if(Array.isArray(saved))library=saved.map(validate);
}catch{canSave=false;}
function store(key,obj){
  try{localStorage.setItem(key,JSON.stringify(obj));return true;}catch{return false;}
}
const snapshot=()=>JSON.stringify(score);
const paint=()=>{needsPaint=true;};
function announce(s){$('#announce').textContent=s;}
function tell(s,delay=2400){
  const n=$('#toast');n.textContent=s;n.hidden=false;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.hidden=true;},delay);
}
function autosave(){
  if(store(AUTO,score)){canSave=true;return;}
  if(canSave){
    canSave=false;tell('Local save unavailable. Export a garden file to keep your work.',4500);
  }
}
function refresh(){
  $('#garden-name').textContent=score.name;
  $('#choose').title='Choose a garden · '+score.name;
  $('#bpm').textContent=score.tempo+' BPM';
  $('#scale').textContent=score.key;
  $('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length;
  $('#sky-icon').innerHTML=icon(score.weather==='Clear'?'weather':score.weather==='Lanterns'?'lantern':score.weather);
  $('#weather').title='Weather · '+score.weather;
  $('#weather').setAttribute('aria-label','Weather, '+score.weather+', '+score.palette+' light');
  $('#tempo').setAttribute('aria-label','Tempo, '+score.tempo+' beats per minute');
  $('#key').setAttribute('aria-label','Scale, '+score.key);
  $('#mixer').classList.toggle('marked',parts.some(t=>score.tracks[t].solo||score.tracks[t].muted)||score.volume===0);
  Sound.sync();paint();
}
function saveChange(previous){
  if(previous===snapshot())return;
  undo.push(previous);if(undo.length>100)undo.shift();
  redo=[];refresh();autosave();
}
function change(fn){const previous=snapshot();fn();saveChange(previous);}
function history(reverse){
  if(drag)finishDrag();
  const a=reverse?redo:undo,b=reverse?undo:redo;
  if(!a.length)return;
  b.push(snapshot());score=JSON.parse(a.pop());
  clearFocus();refresh();autosave();tell(reverse?'Redone':'Undone',1100);
}
function playState(){
  const running=Sound.playing,text=running?'Pause':'Play';
  document.body.classList.toggle('playing',running);
  $('#play').innerHTML=icon(running?'pause':'play');$('#play').title=text+' (Space)';
  $('#play').setAttribute('aria-label',text);announce((running?'Playing ':'Paused ')+score.name);
  $('#listen-play').innerHTML=icon(running?'pause':'play');
  $('#listen-play').setAttribute('aria-label',text);
  const listen=$('[data-act=listen]');
  if(listen)listen.innerHTML=icon(running?'pause':'play')+text;
  paint();
}
Sound.init(()=>score,playState);
function toggle(){
  if(Sound.playing)Sound.pause();
  else Sound.play().catch(()=>{Sound.pause(true);tell('Sound could not start. Enable audio for this file.',4000);});
}
function updateSleeve(){
  const pass=Sound.section();
  if(pass===currentPass)return;
  currentPass=pass;
  $('#track-title').textContent=score.name;
  $('#track-section').textContent=score.evolve?(pass+1)+' / 8 · '+Sound.movement():score.key+' · '+score.tempo+' BPM';
  const lines=window.Postcards;
  $('#postcard').textContent=lines?(Object.hasOwn(lines,score.name)?lines[score.name]:lines.original)[pass]:'The valley lights up one window at a time.';
  $('#prev').hidden=$('#next').hidden=!score.evolve;
}
function listenView(enter){
  if(modal.open)modal.close();
  finishDrag();clearFocus();
  listening=enter;currentPass=-1;
  $('#listening').hidden=!enter;
  main.inert=enter;document.body.classList.toggle('listening',enter);
  if(enter){
    $('#toast').hidden=true;updateSleeve();if(!Sound.playing)toggle();$('#listen-play').focus({preventScroll:true});
  }else main.focus({preventScroll:true});
  resize();
}
$('#back-to-edit').onclick=()=>listenView(false);
$('#listen-view').onclick=()=>listenView(true);
$('#listen-play').onclick=toggle;
$('#prev').onclick=()=>Sound.seek(-1);
$('#next').onclick=()=>Sound.seek(1);
function swap(next){
  const was=Sound.playing;Sound.pause(true);clearFocus();
  change(()=>{score=validate(next);});
  modal.close();tell(score.name);if(was)toggle();
}
function choose(next){
  tool=next;
  document.querySelectorAll('#palette button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tool===tool));
  $('#tip').textContent=hints[tool];
  if(matchMedia('(pointer:coarse)').matches)$('#tip').textContent=hints[tool].replace('Click','Tap');
  clearFocus();announce(titles[tool]+'. '+hints[tool]);
}
$('#palette').innerHTML=tools.map((k,i)=>`<button class="tile" data-tool="${k}" aria-label="${titles[k]}" aria-keyshortcuts="${i+1}" title="${descriptions[k]} (${i+1})">${picture(k)}${titles[k]}</button>`).join('');
$('#palette').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.tool);};
$('#play').onclick=toggle;
$('#undo').onclick=()=>history(false);
$('#redo').onclick=()=>history(true);
function clearFocus(){
  focus=null;hover.hidden=true;keyboard=false;main.style.cursor='crosshair';paint();
}
const label=n=>{
  if(n.type==='hill')return n.y>.58?'Beat + brush':'Beat';
  const ns=tones(score,n).map(noteName);
  return n.type==='flower'?ns.join(' · '):ns[0];
};
function highlight(n,existing=false,erase=false){
  if(!n){clearFocus();return;}
  focus={...n,existing,erasing:erase};
  const p=Art.point(n,Art.time());
  const text=(erase?'Erase ':voices[n.type]+'  ')+(erase?titles[n.type]:label(n));
  if(lastTip!==text){hover.textContent=text;lastTip=text;}
  hover.hidden=false;
  const w=hover.offsetWidth/2+6;
  hover.style.left=clamp(p.x,w,innerWidth-w)+'px';
  hover.style.top=Math.max(54,p.y-32)+'px';
  main.style.cursor=erase?'cell':existing?(drag?'grabbing':'grab'):'crosshair';paint();
  if(keyboard)announce('Step '+(n.step+1)+'. '+text);
}
function relocate(a,n){
  const occupied=score.notes.find(q=>q.type===n.type && q.step===n.step && q.step!==a.step);
  remove(a);
  if(occupied)occupied.step=a.step;
  put(n);
}
function preview(n){
  flash={...n,at:performance.now()};
  try{Sound.preview(n);}catch{tell('Sound preview unavailable.');}
  paint();
}
function put(n,listen=true){
  if(n.type==='hill')score.hills[n.step/2]=n.y;
  else{
    const old=score.notes.findIndex(q=>q.step===n.step&&q.type===n.type);
    if(old<0)score.notes.push(n);else score.notes[old]=n;
  }
  if(listen)preview(n);
  paint();
}
function remove(n){
  if(!n)return;
  if(n.type==='hill')score.hills[n.step/2]=null;
  else score.notes=score.notes.filter(q=>q.type!==n.type||q.step!==n.step);
  paint();
}
function finishDrag(){
  if(!drag)return;
  const action=drag;drag=null;
  if(main.hasPointerCapture(action.id))main.releasePointerCapture(action.id);
  if(action.transport){
    clearFocus();
    if(action.cancelled)return;
    if(!action.seeking||action.resume)toggle();
    return;
  }
  saveChange(action.before);clearFocus();
}
function eraseLine(x,y){
  const d=Math.hypot(x-drag.x,y-drag.y);
  const count=Math.max(1,Math.ceil(d/9));
  for(let i=1;i<=count;i++){
    const f=i/count;
    const target=Art.hit(score,drag.x+(x-drag.x)*f,drag.y+(y-drag.y)*f,drag.touch);
    if(target)remove(target);
  }
  drag.x=x;drag.y=y;
}
main.oncontextmenu=e=>e.preventDefault();
main.onpointerdown=e=>{
  if(drag || !e.isPrimary || e.button===1 || e.clientY>Art.height+13)return;
  e.preventDefault();main.focus({preventScroll:true});keyboard=false;
  const x=e.clientX,y=e.clientY,touch=e.pointerType==='touch';
  main.setPointerCapture(e.pointerId);
  let picked=Art.hit(score,x,y,touch,tool);
  const erasing=tool==='erase'||e.button===2||e.altKey;
  if(!erasing && tool!=='train' && tool!=='hill' && Art.trainAt(score,x,y)){
    drag={id:e.pointerId,x,y,touch,transport:true,resume:Sound.playing};
    clearFocus();main.style.cursor='ew-resize';return;
  }
  // The hill extends across the whole screen. Only grab it in the hill tool.
  if(picked?.type==='hill' && !erasing && tool!=='hill')picked=null;
  if(tool==='hill' && !erasing)picked=null;
  drag={id:e.pointerId,x,y,touch,before:snapshot(),erasing,picked};
  if(erasing){remove(picked);clearFocus();return;}
  const n=picked||Art.fromPoint(tool,x,y);
  drag.last=n;drag.lastPlaced=n.step;
  if(picked)preview(n);else put(n);
  highlight(n,true);
};
main.onpointermove=e=>{
  const x=e.clientX,y=e.clientY;
  if(!drag){
    if(e.pointerType==='touch'||y>Art.height){clearFocus();return;}
    keyboard=false;
    if(!e.altKey&&!['train','hill','erase'].includes(tool)&&Art.trainAt(score,x,y)){
      clearFocus();main.style.cursor='ew-resize';
      hover.textContent=lastTip='Click to play or pause · Drag to seek';
      hover.hidden=false;hover.style.left=clamp(x,130,innerWidth-130)+'px';hover.style.top=y-20+'px';
      return;
    }
    const n=Art.hit(score,x,y,false,tool);
    const erase=e.altKey||tool==='erase';
    const target=n&&(erase||(tool!=='hill'&&n.type!=='hill'))?n:null;
    highlight(target||(erase?null:Art.fromPoint(tool,x,y)),!!target,erase);return;
  }
  if(drag.id!==e.pointerId)return;
  if(drag.transport){
    if(!drag.seeking && Math.abs(x-drag.x)<4)return;
    if(!drag.seeking){Sound.pause();drag.seeking=true;}
    const pos=Score.stepFor(x/innerWidth);
    if(pos!==drag.step){
      Sound.locate(pos);drag.step=pos;
      hover.textContent=lastTip='Bar '+(1+Math.floor(pos/8))+' · Beat '+(1+Math.floor(pos%8/2));
      hover.hidden=false;hover.style.left=clamp(x,65,innerWidth-65)+'px';hover.style.top=Math.max(50,y-35)+'px';
    }
    return;
  }
  if(drag.erasing){eraseLine(x,y);return;}
  const last=drag.last;
  if(drag.picked){
    if(Math.hypot(x-drag.x,y-drag.y)<3)return;
    const a=drag.picked;
    const n=Art.fromPoint(a.type,x,y);
    // Preserve the grab offset and trade places with a note at the destination.
    const delta=Art.fromPoint(a.type,drag.x,drag.y);
    const p0=Art.point(a,Art.time());
    n.y=Art.fromPoint(a.type,x,p0.y+y-drag.y).y;
    n.step=clamp(a.step+n.step-delta.step,0,63);
    if(last.step===n.step && last.y===n.y)return;
    score=JSON.parse(drag.before);relocate(a,n);
    drag.last=n;highlight(n,true);return;
  }
  const n=Art.fromPoint(tool,x,y);
  if(last.step===n.step && Math.abs(last.y-n.y)<.022)return;
  const step=tool==='hill'?2:1,dist=Math.abs(n.step-last.step);
  // Fill the path between sparse pointer events and thin out long legato strokes.
  const space={firefly:2,flower:5,glass:3,train:2,hill:2}[tool];
  const count=Math.max(1,dist/step);
  let lastNote;
  for(let k=1;k<=count;k++){
    const f=k/count;
    const pos=last.step+(n.step-last.step)*f;
    if(tool!=='hill' && pos!==drag.lastPlaced && Math.abs(pos-drag.lastPlaced)<space)continue;
    const next={type:tool,step:Math.round(pos),y:Math.round((last.y+(n.y-last.y)*f)*100)/100};
    put(next,false);lastNote=next;drag.lastPlaced=next.step;
  }
  if(lastNote)preview(lastNote);
  drag.last=n;highlight(n,true);
};
main.onpointerup=e=>{if(e.pointerId===drag?.id)finishDrag();};
main.onpointercancel=main.onlostpointercapture=main.onpointerup;
main.onpointerleave=()=>{if(!drag)clearFocus();};
main.onblur=()=>{if(!drag)clearFocus();};
function drawingKey(key,move=false){
  keyboard=true;
  const kind=tool==='erase'?'firefly':tool;
  let {step,y}=keyPos;
  const source=score.notes.find(q=>q.step===step && q.type===kind);
  const shift=move && !!source && tool!=='erase';
  if(shift)y=source.y;
  const intervals=['train','flower'].includes(kind)?4:kind==='hill'?10:9;
  if(key==='ArrowLeft')step-=kind==='hill'?2:1;
  if(key==='ArrowRight')step+=kind==='hill'?2:1;
  if(key==='ArrowUp')y=(Math.round(y*intervals)+1)/intervals;
  if(key==='ArrowDown')y=(Math.round(y*intervals)-1)/intervals;
  if(kind==='hill')step-=step%2;
  keyPos={step:clamp(step,0,kind==='hill'?62:63),y:clamp(Math.round(y*100)/100)};
  const n={type:kind,...keyPos};
  const existing=kind==='hill'?(score.hills[n.step/2]===null?null:n):score.notes.find(q=>q.step===n.step && q.type===kind);
  if(key==='Delete'||key==='Backspace'||(key==='Enter'&&tool==='erase')){
    const target=existing||(tool==='erase'?score.notes.find(q=>q.step===n.step):null);
    change(()=>remove(target));
    if(target)tell(titles[target.type]+' removed',900);
  }else if(key==='Enter')change(()=>put(n));
  else if(shift && key.startsWith('Arrow'))change(()=>relocate(source,n));
  highlight(n,!!existing||key==='Enter',tool==='erase');
}
document.addEventListener('keydown',e=>{
  if(parked || modal.open || e.isComposing)return;
  const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(k==='l'&&!mod){e.preventDefault();if(!e.repeat)listenView(!listening);return;}
  if(listening){
    if(k==='escape')listenView(false);
    else if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle();}
    else if(score.evolve && (k==='arrowleft'||k==='arrowright')){e.preventDefault();Sound.seek(k==='arrowleft'?-1:1);}
    return;
  }
  if(mod){
    if(k==='z'||k==='y'){e.preventDefault();history(e.shiftKey||k==='y');}
    if(k==='s'){e.preventDefault();panel('library');}
    return;
  }
  if(k==='escape'){
    if(drag){if(drag.transport)drag.cancelled=true;else score=JSON.parse(drag.before);finishDrag();}else clearFocus();
  }else if(e.code==='Space' && !(e.target.nodeName==='BUTTON' && e.target.matches(':focus-visible') && e.target.id!=='play')){
    e.preventDefault();if(!e.repeat)toggle();
  }else if(k==='home'){e.preventDefault();const was=Sound.playing;Sound.pause(true);if(was)toggle();}
  else if(/^[1-6]$/.test(k)){choose(tools[Number(k)-1]);main.focus({preventScroll:true});drawingKey('');}
  else if(k==='m')panel('mixer');
  else if(k==='v')panel('phrase');
  else if(k==='?'||k==='h')panel('help');
  else if(e.target===main && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Delete','Backspace'].includes(e.key)){
    e.preventDefault();drawingKey(e.key,e.shiftKey);
  }
});
function resize(){if(!parked){Art.resize(score);paint();}}
function frame(t){
  if(parked||document.hidden)return;
  const active=Sound.playing||drag||flash;
  if(needsPaint || ((active||!Art.reduced) && t-lastPaint>(active?32:75))){
    if(flash && t-flash.at>1500)flash=null;
    Art.draw(score,focus,flash,!!(drag&&tool==='hill'));
    if(listening)updateSleeve();
    const stage=$('#movement');
    if(stage && modal.open){
      const label=score.evolve?Sound.movement()+' · '+(Sound.section()+1)+'/8':'Same arrangement each loop';
      if(stage.textContent!==label)stage.textContent=label;
    }
    $('.play-wrap').style.setProperty('--angle',Sound.phase()/64*360+'deg');
    lastPaint=t;needsPaint=false;
  }
  raf=requestAnimationFrame(frame);
}
function sleep(){
  if(drag?.transport)drag.cancelled=true;
  finishDrag();endControl();cancelAnimationFrame(raf);Sound.pause();clearFocus();
}
function returnToVale(){
  parked=false;$('#garden').hidden=false;
  cancelAnimationFrame(raf);resize();raf=requestAnimationFrame(frame);
  $('#to-sun').focus({preventScroll:true});
}
$('#to-sun').onclick=()=>{
  if(!window.Sunhouse)return;
  sleep();parked=true;$('#garden').hidden=true;
  try{window.Sunhouse.enter(returnToVale,Score.validate(score));}
  catch{ $('#sunhouse').hidden=true;returnToVale();tell('The Sunhouse could not open. Your garden is safe.');}
};
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
  if(parked)return;
  if(document.hidden)sleep();else {cancelAnimationFrame(raf);paint();raf=requestAnimationFrame(frame);}
});
window.addEventListener('pagehide',sleep);
window.addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden){cancelAnimationFrame(raf);resize();raf=requestAnimationFrame(frame);}});
choose(tool);refresh();resize();raf=requestAnimationFrame(frame);
if(!canSave)tell('Storage unavailable. Use Export to keep your garden.',4400);
else if(fromStorage)announce('Restored '+score.name+' from this browser.');

const companions=[
  ['fieldbook','Sound Garden Fieldbook','Play five botanical voices to unlock an ensemble.','flower'],
  ['tape','Velvet Tape','Record and reverse a four-track performance.','train'],
  ['pond','Glasswater','Follow the ripples between water lilies.','glass'],
  ['city','Night Line','Turn a glowing rail map into a soundtrack.','train'],
  ['vinyl','Pocket Groove','Chop and scratch a synthesized record.','firefly'],
  ['choir','Cloud Choir','Draw a flight path and hear a flock sing.','hill'],
  ['piano','Dust Piano','Punch a paper roll for a miniature theatre.','glass'],
  ['lab1','Moss & Marble','Build a chiming marble run in a moss garden.','hill'],
  ['lab2','Honey Circuit','Plan a pollination route on a nectar budget.','flower'],
  ['lab3','Echo Orrery','Remember a phrase played by six planets.','firefly'],
  ['lab4', 'Silk Loom', 'Weave repeating melodies into patterned cloth.', 'flower'],
  ['pendulum', 'Pendulum Grove', 'Tune the lengths and pitches of six jeweled chimes.', 'glass'],
  ['reedboat', 'Reedboat', 'Steer a paper boat through a moonlit river.', 'hill'],
  ['bloomkeeper', 'Bloom Keeper', 'Catch fireflies in time with the music.', 'firefly'],
  ['porcelain', 'Porcelain Beats', 'Record a rhythm on a set of singing teacups.', 'glass'],
  ['duet', 'Lantern Duet', 'Play bass and harp together on a shared keyboard.', 'firefly'],
  ['mothlight', 'Mothlight', 'Rotate mirrors to guide a moth through stained glass.', 'glass'],
  ['dewdial', 'Dew Dial', 'Tune a droplet by ear and see your pitch error.', 'glass'],
  ['rainharp', 'Rain Harp', 'Sweep across nine luminous strings or play keys 1–9.', 'glass']
];
const names={companions:'More instruments',phrase:'Shape a phrase',scenes:'Choose a garden',library:'My gardens',export:'Export',tempo:'Tempo',key:'Scale',weather:'Weather & light',mixer:'Mixer',help:'How to play',clear:'Start fresh?',reset:'Restore this garden?',delete:'Delete saved garden?'};
const action=(id,title,symbol,cls='')=>`<button class="action ${cls}" data-act="${id}">${symbol?icon(symbol):''}${title}</button>`;
const safe=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const detail=(id,title,sub,svg,chosen=false)=>`<button data-act="${id}" class="${chosen?'selected':''}">${svg}<span>${title}<small>${sub}</small></span>${chosen?icon('check'):''}</button>`;
const thumb=(p,i)=>{
  const colors={dusk:['#354980','#ffb090','#4d557e'],sunset:['#944b79','#ffb687','#7c406b'],rain:['#243f68','#b4cfe0','#40617e'],aurora:['#153a5e','#6ce5ba','#23617b']}[p.palette];
  return `<svg class="thumbnail" viewBox="0 0 80 52" aria-hidden="true">
   <defs><linearGradient id="mini${i}" x2="0" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs>
   <path fill="url(#mini${i})" d="M0 0h80v39H0z"/>
   <circle cx="${i%2===0?55:23}" cy="14" r="${p.palette==='sunset'?9:6}" fill="#ffefbc"/>
   <path d="M0 33 16 21 24 31 37 18 58 34 71 23 80 31V52H0Z" fill="${colors[2]}"/>
   <path d="M0 24 18 38Q55 44 80 25V52H0Z" fill="#153543"/>
   ${p.firefly.slice(0,8).map(([x,y])=>`<circle cx="${3+1.12*x}" cy="${47-y*12}" r="1" fill="#ffce76"/>`).join('')}
   </svg>`;
};
const range=(id,label,value,min=0,max=100)=>`<input type="range" min="${min}" max="${max}" step="1" aria-label="${label}" data-range="${id}" value="${Math.round(value)}">`;
const fileButton=()=>action('import','Open garden file','upload');
function resetTarget(){
  const local=library.find(s=>s.name===score.name);
  if(local)return {copy:local,label:'last saved copy of'};
  const index=presets.findIndex(p=>p.name===score.name);
  return {copy:preset(index<0?4:index),label:'original score for'};
}
const mixControls=()=>parts.map(k=>{
  const track=score.tracks[k];
  return `<div class="row"><span class="mix-icon">${picture(k)}</span>
  <span class="mix-title">${titles[k]}<small>${voices[k]}</small></span>
  ${range(k,titles[k]+' volume',track.volume*100)}
  <button class="toggle" aria-pressed="${track.muted}" data-act="mute-${k}" aria-label="Mute ${titles[k]}" title="Mute ${titles[k]}">M</button>
  <button class="toggle solo" aria-pressed="${track.solo}" data-act="solo-${k}" aria-label="Solo ${titles[k]}" title="Solo ${titles[k]}">S</button></div>`;
}).join('');
const weatherCopy={
  Clear:['Clear skies','The melody rings out on its own.','Clear'],
  Breeze:['Evening breeze','Petals drift by. The harp answers in octaves.','Breeze'],
  Rain:['Gentle rain','Raindrops play a second, lower glass chime.','Rain'],
  Lanterns:['Lantern festival','Floating lanterns carry a soft chord echo.','lantern']
};
const skies={dusk:'Twilight',sunset:'Sunset',rain:'Blue hour',aurora:'Aurora'};
const titleNode=$('#modal-title');
function body(type,id){
  switch(type){
    case 'companions':return `<p class="faint">These instruments open here. Use your browser’s Back button to return. Save your garden before leaving.</p>
      <div class="list collection">${companions.map(([slug,name,tip,k])=>`<a href="extras/${slug}/index.html">${picture(k)}<span>${name}<small>${tip}</small></span>${icon('right')}</a>`).join('')}</div>`;
    case 'scenes':return `<div class="row scene-actions">${action('clear','New garden','plus')}${action('library','My gardens','folder')}</div>
      <div class="list scores">${[4,0,1,2,3,5,6,7].map(i=>{
        const p=presets[i];return detail('preset-'+i,p.name,p.description,thumb(p,i),score.name===p.name);
      }).join('')}</div>
      <p class="faint">Choose a piece to open its original score. Undo takes you back.</p>`;
    case 'library':return `<label class="stack">Save a copy in this browser
      <span class="row"><input type="text" id="save-name" autocomplete="off" maxlength="42" aria-label="Garden name" value="${safe(score.name)}">
      ${action('save','Save','save','primary')}</span></label>
      <p id="file-error" class="warn" role="status" hidden></p>
      <p class="faint">${canSave?'Your latest edits are also saved automatically here.':'Browser storage is unavailable. Use Export to keep a file.'}</p>
      ${library.length?`<hr><div class="list">${library.map((s,i)=>`<div class="row">${detail('load-'+i,safe(s.name),s.key+' · '+s.tempo+' BPM · '+s.notes.length+' notes',icon('notes'))}
       <button data-act="delete-${i}" aria-label="Delete saved garden ${safe(s.name)}" title="Delete saved garden">${icon('trash')}</button></div>`).join('')}</div>`:''}
      <hr>${fileButton()}<div class="grid">${action('clear','New garden','plus')}${action('reset','Reset','reset')}</div>`;
    case 'export':return `<p>Save <strong>${safe(score.name)}</strong> to this device.</p>
      <div class="list">
      ${detail('wav','Audio loop · WAV','Eight bars · '+(64*Score.duration(score)).toFixed(1)+' s · 44.1 kHz stereo',icon('wave'))}
      ${detail('json','Garden file · JSON','Keep the notes, scenery, tempo and mix editable.',icon('file'))}</div>
      <p id="file-error" hidden role="status" class="warn"></p>
      <p class="faint">The WAV captures one pass of the current arrangement with your mixer settings. The garden file opens in Sound Garden.</p><hr>${fileButton()}`;
    case 'tempo':return `<div class="row">${action('slower','−',null)}${range('tempo','Tempo in BPM',score.tempo,64,128)}${action('faster','+',null)}</div>
       <div class="row"><output id="tempo-value">${score.tempo} BPM</output><span class="flex"></span><span id="seconds" class="faint">${(64*Score.duration(score)).toFixed(1)} seconds per loop</span></div>
       ${action('taptempo','Tap a beat','tempo')}<span id="tap-status" class="sr" role="status"></span>
       <hr><p class="faint">Eight bars, four beats each. The train follows your tempo.</p>${action('home','Back to the first beat','reset')}`;
    case 'key':return `<p>The garden uses five notes from each scale so you can draw freely.</p>
       <div class="grid">${Object.keys(Score.keys).map(k=>action('key-'+k,k,k===score.key?'check':'notes',k===score.key?'selected':'')).join('')}</div>`;
    case 'weather':return `<div class="list">${Score.weathers.map(w=>detail('sky-'+w,weatherCopy[w][0],weatherCopy[w][1],icon(weatherCopy[w][2]),w===score.weather)).join('')}</div>
       <hr><strong>Light</strong><div class="grid">${Object.keys(skies).map(k=>action('light-'+k,skies[k],k===score.palette?'check':'landscape',k===score.palette?'selected':'')).join('')}</div>`;
    case 'phrase':return `<p>Change one part and leave the rest of the garden in place. Every change can be undone.</p>
      <label class="stack">Instrument<select id="part-choice" class="action">${parts.map(k=>'<option value="'+k+'" '+(tool===k?'selected':'')+'>'+titles[k]+' · '+voices[k]+'</option>').join('')}</select></label>
      <div class="grid">${action('shift-early','Beat earlier','left')}${action('shift-late','Beat later','right')}
      ${action('shift-reverse','Reverse','reset')}${action('shift-invert','Flip height','invert')}</div>
      <p class="faint" id="phrase-status" role="status">Notes that pass the edge of the garden loop back to the start.</p>
      <hr><div class="grid">${action('listen',Sound.playing?'Pause':'Play',Sound.playing?'pause':'play','primary')}${action('backstep','Undo','undo')}</div>` ;
    case 'mixer':return `<div class="row"><span class="mix-icon">${icon('speaker')}</span><strong class="mix-title">Master</strong>
      ${range('master','Master volume',score.volume*100)}<output id="volume">${Math.round(score.volume*100)}%</output></div><hr>
      ${mixControls()}<hr><p class="faint"><strong>M</strong> mutes a part. <strong>S</strong> lets only the solo parts play.</p>
      <div class="row evolve"><span class="flex stack"><strong>Evolving arrangement</strong><small class="faint" id="movement"></small></span><button aria-pressed="${score.evolve}" class="action ${score.evolve?'selected':''}" data-act="evolve" aria-label="Evolving arrangement">${score.evolve?'On':'Off'}</button></div>
      <div class="grid">${action('listen',Sound.playing?'Pause':'Play',Sound.playing?'pause':'play','primary')}${action('unmix','Reset mix','reset')}</div>
      ${action('phrase','Shape a phrase · V','wave')}`;
    case 'help':return `<p><strong>Press play and follow the train.</strong> It takes eight bars to cross the garden. Place a sound further right to hear it later, or higher up to raise its pitch.</p>
      <div class="list">${detail('sunhouse','Visit the Sunhouse','Grow a duet in a glasshouse. Each garden keeps its own score.',icon('sun'))}</div>
      <div class="grid listen-actions">${action('immersive','Listening view · L','expand')}${action('companions','More instruments','notes')}</div>
      <div class="stack lessons">${parts.map((k,i)=>`<div class="row"><span class="mix-icon">${picture(k)}</span><p><strong>${titles[k]}</strong> · ${['Draw a trail of harp notes in the sky.','Plant a chord in the meadow and watch it open.','Set out crystals for raindrops to strike.','Place bass lanterns along the railway.','Trace the ridge to shape the drums. Raise it for extra offbeats.'][i]}</p></div>`).join('')}</div>
      <p>In Listening view, <kbd>←</kbd> and <kbd>→</kbd> skip between arrangements. <kbd>Esc</kbd> returns to drawing.</p>
      <p>Each loop changes the accompaniment around your notes. Turn off <strong>Evolving arrangement</strong> in Mixer to repeat the first pass.</p>
      <p>Click the locomotive to play or pause. Drag it along the railway to start from a different beat.</p>
      <p>Drag any object to move it. Right-click or use the eraser to remove sounds. Hold <kbd>Alt</kbd> as you draw to erase.</p>
      <hr><p><kbd>Space</kbd> Play or pause &nbsp; <kbd>Home</kbd> Rewind<br>
      <kbd>1</kbd>–<kbd>6</kbd> Choose a tool &nbsp; <kbd>M</kbd> Mixer &nbsp; <kbd>V</kbd> Shape a phrase &nbsp; <kbd>?</kbd> Help<br>
      <kbd>←</kbd> <kbd>→</kbd> Move in time &nbsp; <kbd>↑</kbd> <kbd>↓</kbd> Change height<br>
      <kbd>Shift</kbd> + arrows to move an existing note<br>
      <kbd>Enter</kbd> Place &nbsp; <kbd>Delete</kbd> Remove &nbsp; <kbd>Esc</kbd> Cancel<br>
      <kbd>⌘ / Ctrl</kbd> + <kbd>Z</kbd> Undo &nbsp; Add <kbd>Shift</kbd> to redo.</p>
      <p class="faint">Choose a piece from the garden name. The folder holds local saves. Export keeps an editable file or a WAV loop.</p>
      ${action('done','Back to the garden','check','primary')}`;
    case 'clear':return `<p>Start with a quiet landscape in ${score.key}. You can undo this change. Saved copies stay in My gardens.</p>
      <div class="grid">${action('done','Cancel')}${action('empty','Start fresh','plus','primary')}</div>`;
    case 'reset':return `<p>Return to the ${resetTarget().label} <strong>${safe(resetTarget().copy.name)}</strong>? You can undo this change. Saved copies stay in My gardens.</p>
      <div class="grid">${action('done','Cancel')}${action('original','Restore','reset','primary')}</div>`;
    case 'delete':return `<p>Delete the saved copy of <strong>${safe(library[id].name)}</strong> from this browser? This cannot be undone. Your open garden will stay intact.</p>
      <div class="grid">${action('library','Cancel')}${action('remove-'+id,'Delete copy','trash','danger')}</div>`;
  }
}
function endControl(){
  if(controlOrigin!==null){saveChange(controlOrigin);controlOrigin=null;}
}
function panel(type,id){
  finishDrag();endControl();clearFocus();
  const back=modal.open;taps=[];
  titleNode.textContent=names[type];modal.dataset.type=type;
  inside.innerHTML=body(type,id);modal.scrollTop=0;
  if(!back)modal.showModal();else $('#close').focus({preventScroll:true});
  if(type==='export' && rendering)busyButton();
  if(type==='phrase')$('[data-act=backstep]').disabled=!undo.length;
}
document.querySelectorAll('[data-action]').forEach(n=>n.onclick=()=>panel(n.dataset.action));
$('#close').onclick=()=>modal.close();
modal.onclose=()=>{endControl();clearFocus();};
modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
function problem(text){
  const n=$('#file-error');
  if(n && modal.open){n.hidden=false;n.textContent=text;}else tell(text,4300);
}
function download(blob,extension,name){
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.href=url;link.download=(name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim()||'Sound Garden')+'.'+extension;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);
}
function busyButton(){
  const b=$('[data-act=wav]');
  if(b){b.disabled=true;b.textContent='Rendering your loop…';}
}
async function wav(){
  if(rendering)return;
  const copy=validate(score);
  const hasSound=k=>Score.audible(copy,k)&&copy.tracks[k].volume>0;
  if(copy.volume===0 || !(copy.notes.some(n=>hasSound(n.type))||hasSound('hill')&&copy.hills.some(y=>y!==null))){
    problem('This mix is silent. Add a sound or turn up an active part in Mixer.');return;
  }
  rendering=true;busyButton();
  try{
    const audio=await Sound.render(copy,Sound.section());
    download(audio,'wav',copy.name);
    if(modal.dataset.type==='export')modal.close();
    tell('WAV loop ready');
  }catch{problem('This browser could not render the loop. You can still save a garden file.');}
  finally{
    rendering=false;
    const b=$('[data-act=wav]');if(b){b.disabled=false;b.textContent='Audio loop · WAV';}
  }
}
function saveCopy(){
  const name=$('#save-name').value.trim();
  if(!name){problem('Give this garden a name first.');$('#save-name').focus();return;}
  const entry=validate({...score,name}),list=[entry,...library];
  if(!store(LIB,list)){problem('Could not save here. Export a garden file instead.');return;}
  library=list;change(()=>{score.name=name;});autosave();modal.close();tell('Saved in My gardens');
}
$('#import').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>65536)throw Error();
    const data=JSON.parse(await file.text());
    if(data?.format==='sound-garden/sunhouse'){
      problem('This is a Sunhouse score. Choose Sunhouse, then open the folder and select Open file.');
      return;
    }
    const next=validate(data);
    swap(next);
  }catch{problem('Choose a Sound Garden JSON file up to 64 KB. Your garden is unchanged.');}
};
inside.oninput=e=>{
  const id=e.target.dataset.range;
  if(!id)return;
  if(controlOrigin===null)controlOrigin=snapshot();
  const v=Number(e.target.value);
  if(id==='tempo'){
    score.tempo=v;$('#tempo-value').textContent=v+' BPM';
    $('#seconds').textContent=(64*Score.duration(score)).toFixed(1)+' seconds per loop';
  }else if(id==='master'){score.volume=v/100;$('#volume').textContent=v+'%';}
  else score.tracks[id].volume=v/100;
  refresh();
};
inside.onchange=endControl;
inside.onkeydown=e=>{
  if(e.target.id==='save-name'&&e.key==='Enter'){e.preventDefault();saveCopy();}
  else if(e.code==='Space' && e.target.tagName!=='BUTTON'&&e.target.type!=='text'){e.preventDefault();if(!e.repeat)toggle();}
};
inside.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||!b.dataset.act)return;
  endControl();
  const id=b.dataset.act,[op,arg]=id.split('-');
  if(Object.hasOwn(names,id))panel(id);
  else if(op==='preset')swap({...preset(+arg),volume:score.volume});
  else if(op==='key'){change(()=>{score.key=arg;});modal.close();}
  else if(op==='sky'||op==='light'){
    change(()=>{score[op==='sky'?'weather':'palette']=arg;});modal.close();
  }else if(op==='mute'||op==='solo'){
    const prop=op==='mute'?'muted':'solo',t=score.tracks[arg];
    change(()=>{t[prop]=!t[prop];if(t[prop])t[prop==='muted'?'solo':'muted']=false;});
    for(const n of [op==='mute'?'solo':'mute',op])$('[data-act="'+n+'-'+arg+'"]').setAttribute('aria-pressed',t[n==='mute'?'muted':'solo']);
  }else if(op==='shift'){
    const part=$('#part-choice').value;
    const empty=part==='hill'?score.hills.every(v=>v===null):!score.notes.some(n=>n.type===part);
    const feedback={early:'moved one beat earlier',late:'moved one beat later',reverse:'reversed in time',invert:'flipped in height'};
    if(!empty)change(()=>Score.transform(score,part,arg));
    $('#phrase-status').textContent=empty?'Draw with '+titles[part]+' first.':titles[part]+' · '+feedback[arg];
    $('[data-act=backstep]').disabled=!undo.length;
  }else if(op==='backstep'){
    history(false);b.disabled=!undo.length;$('#phrase-status').textContent='Last change undone.';
  }else if(op==='taptempo'){
    const now=performance.now();
    const gap=now-(taps[taps.length-1]??0);
    if(gap>1450)taps=[];
    if(taps.length&&gap<180)return;
    taps=[...taps,now].slice(-6);
    let feedback='Tap again';
    if(taps.length>1){
      const bpm=clamp(Math.round(60000*(taps.length-1)/(now-taps[0])),64,128);
      change(()=>{score.tempo=bpm;});
      $('[data-range=tempo]').value=bpm;
      $('#tempo-value').textContent=bpm+' BPM';
      $('#seconds').textContent=(64*Score.duration(score)).toFixed(1)+' seconds per loop';
      feedback='Tap a beat · '+bpm+' BPM';
    }
    b.innerHTML=icon('tempo')+feedback;
    $('#tap-status').textContent=feedback;
  }else if(op==='slower'||op==='faster'){
    const slider=$('[data-range=tempo]');
    slider.value=score.tempo+(op==='faster'?1:-1);slider.dispatchEvent(new Event('input',{bubbles:true}));endControl();
  }else if(id==='home'){const was=Sound.playing;Sound.pause(true);if(was)toggle();modal.close();}
  else if(id==='listen'){toggle();}
  else if(id==='immersive')listenView(true);
  else if(id==='sunhouse'){modal.close();$('#to-sun').click();}
  else if(id==='evolve'){
    change(()=>{score.evolve=!score.evolve;});
    b.textContent=score.evolve?'On':'Off';b.classList.toggle('selected',score.evolve);
    b.setAttribute('aria-pressed',String(score.evolve));
  }
  else if(id==='done')modal.close();
  else if(id==='unmix'){change(()=>{const v=preset();score.tracks=v.tracks;score.volume=v.volume;});panel('mixer');}
  else if(id==='empty')swap(blank(score));
  else if(id==='original')swap({...resetTarget().copy,volume:score.volume});
  else if(id==='save')saveCopy();
  else if(op==='load')swap(library[+arg]);
  else if(op==='delete')panel('delete',+arg);
  else if(op==='remove'){
    const list=library.filter((_,i)=>i!==+arg);
    if(store(LIB,list)){library=list;panel('library');}
    else{panel('library');problem('This browser could not delete the copy.');}
  }else if(id==='import')$('#import').click();
  else if(id==='json'){download(new Blob([JSON.stringify(score,null,2)],{type:'application/json'}),'json',score.name);modal.close();tell('Garden file ready');}
  else if(id==='wav')wav();
};
})();

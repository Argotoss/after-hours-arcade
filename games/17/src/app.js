"use strict";

const SAVE_KEY='black-box.local.archive.v1';
const panel=$('#entries'), audio=$('#audio'), dialog=$('#dialog');
const tabs=['transcript','events','evidence'];
const currentSave=()=>({version:1,active:state.active,cases:state.cases,speed:state.speed,bonus:state.bonus});
function freshCase(c) {
  return {time:c.start,mode:'profile',tab:'transcript',pins:[],picks:[-1,-1,-1],witness:[null,null,null],theory:-1,exhibit:-1,tests:[null,null,null],
    last:null,best:null,trial:null,...(c.id==='ember'?freshEmber():{})};
}
function loadData(raw) {
  const clean={version:1,active:0,speed:1,bonus:{},cases:CASES.map(freshCase)};
  if(!raw||raw.version!==1||!Array.isArray(raw.cases))return clean;
  if(Number.isInteger(raw.active)&&CASES[raw.active])clean.active=raw.active;
  if([.5,1,1.5,2,4].includes(raw.speed))clean.speed=raw.speed;
  if(raw.bonus&&typeof raw.bonus==='object'&&!Array.isArray(raw.bonus)){
    const b=raw.bonus;
    clean.bonus={solved:b.solved===true,aligned:b.aligned===true};
    if(Number.isInteger(b.shift)&&Math.abs(b.shift)<=10&&!(b.shift%2))clean.bonus.shift=b.shift;
    if(['sync','late','same'].includes(b.error))clean.bonus.error=b.error;
  }
  CASES.forEach((c,i)=>{
    const from=raw.cases[i],to=clean.cases[i];
    if(!from||typeof from!=='object')return;
    if(Number.isFinite(from.time))to.time=clamp(from.time,0,c.time);
    if(from.mode==='map')to.mode='map';
    if(c.id==='ember')restoreEmber(from,to);
    if(tabs.includes(from.tab))to.tab=from.tab;
    const validPins=arr=>Array.isArray(arr)?Array.from(new Set(arr.filter(key=>typeof key==='string'&&findRecord(c,key)))).slice(0,3):[];
    const validAnswers=arr=>Array.isArray(arr)&&arr.length===3&&arr.every(x=>Number.isInteger(x)&&x>=-1&&x<3);
    to.pins=validPins(from.pins);
    if(validAnswers(from.picks))to.picks=from.picks.slice();
    for(const key of ['last','best']){
      const report=from[key];
      if(report&&validAnswers(report.picks)&&!report.picks.includes(-1))to[key]={picks:report.picks.slice(),pins:validPins(report.pins)};
      if(to[key]&&c.id==='ember')to[key].sync=cleanClocks(report.sync);
    }
    if([0,1,2].includes(from.theory))to.theory=from.theory;
    if([0,1,2].includes(from.exhibit))to.exhibit=from.exhibit;
    if(Array.isArray(from.tests))to.tests=to.tests.map((_,j)=>typeof from.tests[j]==='boolean'?from.tests[j]:null);
    if(Array.isArray(from.witness))to.witness=to.witness.map((_,j)=>['supports','contradicts'].includes(from.witness[j])?from.witness[j]:null);
    if(from.trial&&[0,1,2].includes(from.trial.move)&&Number.isFinite(from.trial.at))
      to.trial={move:from.trial.move,at:clamp(Math.round(from.trial.at),c.sim.min,c.sim.max)};
  });
  return clean;
}
let canStore=true;
function restore() {
  try {return loadData(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{canStore=false;return loadData();}
}
let state=restore(), c, p, activeKey='',following=true,playing=false,sound=false;
let raf=0, startClock=0, startPlay=0, lastDraw=0,lastSync=0,toastTimer,resizeFrame;
let pendingPin=null, keyboardNavigation=false;
function save(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(currentSave()));canStore=true}catch{canStore=false}
}
function toast(message){
  $('#toasts').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toasts').textContent='',2500);
}
function soundLabel() {
  const btn=$('.sound-btn');
  const effects=c.id==='ember';
  btn.title=effects?'Festival effects and radio cues · dialogue in transcript':'Radio audio';
  btn.setAttribute('aria-label',effects?'Festival audio':'Radio audio');
  btn.innerHTML=icon(sound?'sound':'mute')+'<span>Audio '+(sound?'on':'off')+'</span>';
  btn.setAttribute('aria-pressed',String(sound));
}
function syncSound(force=false) {
  if(c.id==='ember'){
    if(!sound||!playing||document.hidden){if(typeof EmberAudio!=='undefined')EmberAudio.pause();return;}
    if(force&&(typeof EmberAudio==='undefined'||!EmberAudio.play(p.time,state.speed,c.radio))){
      sound=false;soundLabel();toast('Effects unavailable. Read the tape in Transcript.');
    }
    return;
  }
  if(!sound||!playing||document.hidden){audio.pause();return;}
  if(force||Math.abs(audio.currentTime-p.time)>.23)audio.currentTime=p.time;
  audio.playbackRate=state.speed;
  if(audio.paused)audio.play().catch(err=>{
    if(err.name==='AbortError'||!sound||!playing)return;
    sound=false;soundLabel();toast('Audio unavailable in this browser. The full tape is transcribed.');
  });
}
function playFrame(now) {
  if(!playing)return;
  if(now-lastDraw>=1000/30-1){
    // With audio enabled the media clock is authoritative. Waiting for the
    // first decoded sample avoids a jump ahead of the first word on a cold load.
    let sec=startPlay+Math.max(0,now-startClock)*.001*state.speed;
    if(sound && c.id!=='ember' && !audio.error && !audio.ended) {
      sec=audio.seeking||audio.readyState<2?p.time:audio.currentTime;
      startPlay=sec;startClock=now;
    }
    p.time=clamp(c.id!=='ember'&&audio.ended&&sound?c.time:sec,0,c.time);
    if(sound&&c.id==='ember')EmberAudio.tick(p.time,state.speed,c.radio);
    updateTime();lastDraw=now;
    if(now-lastSync>750){save();syncSound();lastSync=now;}
    if(p.time>=c.time){pauseTape();return;}
  }
  raf=requestAnimationFrame(playFrame);
}
function playLabel() {
  $('#workstation').classList.toggle('running',playing);
  $('#play').innerHTML=icon(playing?'pause':p.time>=c.time?'reset':'play');
  const label=playing?'Pause':p.time>=c.time?'Replay':'Play';
  $('#play').setAttribute('aria-label',label);
  $('#play').title=label+' (Space)';
}
function pauseTape(){
  playing=false;cancelAnimationFrame(raf);audio.pause();
  if(c?.id==='ember'&&typeof EmberAudio!=='undefined')EmberAudio.pause();
  playLabel();save();
}
function playTape(){
  if(playing||dialog.open||document.hidden)return;
  if(p.time>=c.time)p.time=0;
  playing=true;startPlay=p.time;startClock=performance.now();
  follow(true);playLabel();updateTime(true);syncSound(true);raf=requestAnimationFrame(playFrame);
}
function seekTo(t,continuePlaying=false) {
  p.time=clamp(t,0,c.time);
  if(!continuePlaying&&playing)pauseTape();
  if(playing){startPlay=p.time;startClock=performance.now();syncSound(true);}
  follow(true);updateTime(true);playLabel();save();
}
function shiftTransmission(sign){
  const next=sign===1?c.radio.find(([t])=>t>p.time+.1):c.radio.slice().reverse().find(([t])=>t<p.time-.5);
  seekTo(next?next[0]:sign===1?c.time:0,playing);
}

function selectedRecord() {
  if(p.tab==='transcript')return 'r'+lastAt(c.radio,p.time);
  if(p.tab==='events')return c.events[0][0]>p.time?'':'e'+lastAt(c.events,p.time);
  return p.pins.find(k=>Math.floor(p.time)===findRecord(c,k).t)||'';
}
function speakerClass(r) {
  if(r.type!=='radio')return r.type==='weather'?'sky-event':r.type;
  if(r.title==='Captain')return 'captain';
  if(r.title==='First officer')return 'first';
  if(r.title.endsWith('radio'))return 'ground';
  if(['System','Guide','Cabin'].includes(r.title))return 'system';
  return 'guest';
}
const typeIcons={system:'bolt',statement:'quote',log:'log',weather:'cloud',trace:'wave',radio:'radio'};
function pinButton(key) {
  const active=p.pins.includes(key),r=findRecord(c,key);
  const title=(active?'Remove ':'Mark ')+r.title+' at '+stamp(r.t);
  return `<button class="pin-button" data-do="pin" data-key="${key}" aria-label="${title}" title="${title}" aria-pressed="${active}">${icon(active?'pinned':'bookmark')}</button>`;
}
function entry(r) {
  const radio=r.type==='radio';
  return `<article class="entry ${speakerClass(r)} ${radio?'':'event-row'}" data-record="${r.key}">
    <button class="jump" data-do="jump" data-key="${r.key}" title="Seek to ${stamp(r.t)}">
      <span class="entry-stamp">${stamp(r.t)}${icon(radio?'wave':'cross')}</span>
      <span class="line-body"><span class="speaker">${radio?'':icon(typeIcons[r.type])}${r.title}</span><span class="words">${r.text}</span></span>
    </button>${pinButton(r.key)}
    ${r.sync?'<button class="event-exhibit" data-do="strip" data-key="'+r.key+'">'+icon('camera')+' Inspect strip</button>':''}
    ${r.key===EXHIBITS[c.id].key?'<button class="event-exhibit" data-do="exhibit">'+icon('search')+' Inspect exhibit</button>':''}</article>`;
}
function follow(on) {
  following=on;
  $('#follow-area').hidden=on||p.tab==='evidence';
}
function positionEntry(force) {
  const key=selectedRecord();
  if(key===activeKey&&!force)return;
  activeKey=key;
  const previous=panel.querySelector('.active');
  if(previous){previous.classList.remove('active');previous.querySelector('.jump').removeAttribute('aria-current');}
  const el=panel.querySelector('[data-record="'+key+'"]');
  if(!el)return;
  el.classList.add('active');el.querySelector('.jump').setAttribute('aria-current','true');
  if(!following||p.tab==='evidence')return;
  const top=el.offsetTop-panel.scrollTop;
  if(force||top<0||top+el.offsetHeight>panel.clientHeight-50){
    let before=el;
    while(before.previousElementSibling&&el.offsetTop-before.previousElementSibling.offsetTop<panel.clientHeight*.44)
      before=before.previousElementSibling;
    panel.scrollTop=before.offsetTop;
  }
}
function refreshEntries(center=true) {
  const before=panel.scrollTop;
  $$('.tabs button').forEach(button=>{
    button.setAttribute('aria-selected',String(p.tab===button.dataset.tab));
    button.tabIndex=p.tab===button.dataset.tab?0:-1;
  });
  panel.setAttribute('aria-labelledby','tab-'+p.tab);
  if(p.tab==='evidence'){
    const rows=p.pins.map(k=>findRecord(c,k)).sort((a,b)=>a.t-b.t);
    panel.innerHTML=rows.length?`<div class="panel-caption"><strong>${rows.length} of 3 marked</strong>Build your report with a clue for the trigger, a clue for its effect and a clue for the outcome.${rows.length>1?'<button class="text-btn" data-do="compare">'+icon('wave')+' Compare marks</button>':''}</div>`+rows.map(entry).join(''):
      `<div class="empty">${icon('bookmarkPlus')}<h3>Your evidence file</h3><p>Bookmark a transmission or an event, or mark a moment on the traces. Keep three clues that explain what happened.</p><button class="btn border" data-do="tab" data-tab="events">Browse events ${icon('arrow')}</button></div>`;
  } else panel.innerHTML=records(c).filter(r=>p.tab==='transcript'?r.type==='radio':r.type!=='radio').map(entry).join('');
  activeKey='';positionEntry(center);
  if(!center)panel.scrollTop=before;
  refreshPins();
}
function refreshPins(){
  $('#evidence-count').textContent=p.pins.length;
  $('#evidence-count').classList.toggle('has-pins',p.pins.length>0);
  const width=$('#chart-holder').clientWidth;
  const slots=[];
  const marks=p.pins.map(key=>{
    const r=findRecord(c,key);
    const x=r.t/c.time*width;
    const lane=slots.filter(other=>Math.abs(other-x)<19).length;
    slots.push(x);
    return `<button style="left:${r.t/c.time*100}%;margin-top:${lane*17}px" data-do="revisit" data-key="${key}" title="${stamp(r.t)} · ${r.title}" aria-label="Review ${r.title} at ${stamp(r.t)}">${icon('pinned')}</button>`;
  }).join('');
  const keyEvents={echo:['e2','e4','e7','e8','e10'],frost:['e3','e5','e7','e8','e9'],swell:['e2','e5','e6','e8','e9'],ember:['e1','e2','e5','e9','e11','e12']};
  const cues=keyEvents[c.id].map(key=>{
    const r=findRecord(c,key);
    const x=r.t/c.time*width;
    if(slots.some(other=>Math.abs(other-x)<21))return '';
    slots.push(x);
    return `<button class="event-cue" style="left:${r.t/c.time*100}%" data-do="revisit" data-key="${key}" title="${stamp(r.t)} · ${r.title}" aria-label="Inspect ${r.title} at ${stamp(r.t)}"><span></span></button>`;
  }).join('');
  $('#chart-pins').innerHTML=marks+cues;
  updateCaption();
  updateMark();
}
// In the stacked layout the full recorder sits below the graphs. Keep the
// current transmission and its bookmark reachable beside the transport.
function updateCaption(){
  const root=$('#short-caption');
  if(c.id!=='ember'||window.innerWidth>850){
    if(root.dataset.line){root.replaceChildren();delete root.dataset.line;}
    return;
  }
  const index=lastAt(c.radio,p.time),key='r'+index;
  const signature=key+'-'+p.pins.includes(key);
  if(root.dataset.line===signature)return;
  root.dataset.line=signature;
  const focused=root.contains(document.activeElement)?document.activeElement.dataset.do:'';
  const [time,speaker,line]=c.radio[index];
  root.innerHTML=`<button class="short-line" data-do="revisit" data-key="${key}">
    <span><time>${stamp(time)}</time> ${speaker} ${icon('diagonal')}</span>
    <span>${line}</span></button>${pinButton(key)}`;
  if(focused)root.querySelector('[data-do="'+focused+'"]')?.focus({preventScroll:true});
}
function updateMark(){
  const active=p.pins.includes('t'+Math.floor(p.time));
  const btn=$('#mark');
  if(btn.classList.contains('active')===active)return;
  btn.classList.toggle('active',active);
  btn.setAttribute('aria-pressed',String(active));
  btn.innerHTML=icon(active?'pinned':'bookmarkPlus')+'<span>'+(active?'Marked':'Mark moment')+'</span><kbd>M</kbd>';
}
function setTab(tab){
  if(!tabs.includes(tab))return;
  p.tab=tab;follow(true);panel.scrollTop=0;refreshEntries();save();
}
function togglePin(key) {
  if(!findRecord(c,key))return;
  if(p.pins.includes(key)){
    p.pins=p.pins.filter(k=>k!==key);toast('Removed from evidence');
  } else {
    if(p.pins.length===3){pendingPin=key;openModal('replace');return;}
    p.pins.push(key);toast('Evidence marked · '+p.pins.length+' of 3');
  }
  const focus=panel.contains(document.activeElement);
  refreshEntries(false);save();
  if(focus)panel.querySelector('[data-do="pin"][data-key="'+key+'"]')?.focus({preventScroll:true});
}
function revisit(key) {
  const r=findRecord(c,key);
  if(!r)return;
  closeModal();
  setTab(r.type==='radio'?'transcript':r.type==='trace'?'evidence':'events');
  seekTo(r.t);
  if(window.innerWidth<=850)$('#recorder').scrollIntoView({block:'start'});
}
function hhmmss(c,t){
  const [h,m]=c.local.split(':').map(Number);
  const n=h*3600+m*60+Math.floor(t);
  return [Math.floor(n/3600)%24,Math.floor(n%3600/60),n%60].map(i=>String(i).padStart(2,'0')).join(':');
}
function drawRecording(){
  if(p.mode==='camera')drawEmberCamera();
  else drawCourse($('#route'),$('#aircraft'),c,p.time,p.mode,null,false,p.sync);
}
function updateTime(force=false){
  const t=p.time;
  const [,condition,wind]=c.weather[lastAt(c.weather,t)];
  $('#elapsed').textContent=stamp(t);$('#clock').textContent=hhmmss(c,t);
  $('#condition').textContent=condition;$('#wind').textContent=wind;
  $('#seek').value=String(t);
  $('#seek').setAttribute('aria-valuetext',stamp(t)+' of '+stamp(c.time));
  setGraphTime(c,t);
  drawRecording();
  positionEntry(force);updateMark();updateCaption();
}
function paintScene(){
  const canvas=$('#terrain');
  const camera=$('#camera-view'), compare=p.mode==='camera';
  $('#scene').classList.toggle('camera-active',compare);
  $('#scene-hint').hidden=true;
  const sites=$('#chart-sites');
  sites.hidden=c.id!=='ember'||p.mode!=='map';
  if(!sites.hidden&&!sites.childElementCount)sites.innerHTML=EmberChart.targets();
  camera.hidden=!compare;
  if(compare){
    if(!camera.firstElementChild){
      const current=p;
      EmberCamera.mount(camera,current.wipe,(value,commit)=>{
        current.wipe=value;
        if(commit)save();
      });
    }
  }else{
    if(camera.firstElementChild)EmberCamera.unmount(camera);
    resizeCanvas(canvas);
    if(p.mode==='map')paintMap(canvas,c);else paintLandscape(canvas,c);
  }
  $('#scene').classList.toggle('map-active',p.mode==='map');
  $('#aircraft').classList.toggle('map-plane',p.mode==='map');
  $('#aircraft').innerHTML=p.mode==='map'?icon('plane'):airframe(c);
  $$('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===p.mode)));
  drawRecording();
}
function setupCase(i){
  if(c)pauseTape();
  if($('#camera-view').firstElementChild)EmberCamera.unmount($('#camera-view'));
  state.active=i;c=CASES[i];p=state.cases[i];
  document.title=c.title+' · BLACK BOX';
  $('#case-tag').innerHTML=`<span class="serial">Case ${c.number}</span><span class="divider"></span><span>${c.flight}</span>`;
  $('#case-name').textContent=c.title;
  $('#route-names').innerHTML=c.route.join(icon('arrow'));
  $('#duration').textContent=stamp(c.time);
  $('#speed').value=String(state.speed);
  $('#seek').max=String(c.time);
  const ember=c.id==='ember';
  document.body.classList.toggle('ember-case',ember);
  updateCaseShortcut();
  $('[data-view="camera"]').hidden=!ember;
  $('.sync-button').hidden=!ember;
  if(ember){audio.removeAttribute('src');audio.load();refreshSyncButton();}
  else{audio.src='assets/'+c.id+'.mp3';audio.volume=.58;}
  graphLabels(c);drawTraces(c);paintScene();
  setTab(p.tab);updateTime(true);playLabel();soundLabel();save();
}
function changeSize(){
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>{
    if(document.hidden)return;
    paintScene();drawTraces(c);refreshPins();updateTime(true);
    if(dialog.open)resizeDialog();
  });
}

function act(button) {
  const {do:action,key,tab,view}=button.dataset;
  switch(action){
    case 'view':p.mode=view;paintScene();save();break;
    case 'play':if(playing)pauseTape();else playTape();break;
    case 'prev':shiftTransmission(-1);break;
    case 'next':shiftTransmission(1);break;
    case 'sound':startClock=performance.now();startPlay=p.time;sound=!sound;soundLabel();syncSound(true);if(sound&&!playing)toast(c.id==='ember'?'Festival effects on · Dialogue in Transcript':'Radio enabled · Press play to listen');break;
    case 'tab':setTab(tab);break;
    case 'jump':seekTo(findRecord(c,key).t,playing);break;
    case 'pin':togglePin(key);if(modalView==='witnesses')openModal('witnesses',true);break;
    case 'mark':togglePin('t'+Math.floor(p.time));break;
    case 'follow':follow(true);positionEntry(true);break;
    case 'revisit':revisit(key);break;
    default:dialogAction(button);
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(btn&&!btn.disabled&&(btn.dataset.do||btn.dataset.bonus))act(btn);
});
panel.addEventListener('wheel',()=>{if(panel.scrollHeight>panel.clientHeight)follow(false)},{passive:true});
panel.addEventListener('touchmove',()=>{if(panel.scrollHeight>panel.clientHeight)follow(false)},{passive:true});
panel.addEventListener('focusin',e=>{if(keyboardNavigation&&e.target!==panel&&!playing)follow(false)});
$('.tabs').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.stopPropagation();e.preventDefault();
  setTab(tabs[(tabs.indexOf(p.tab)+(e.key==='ArrowRight'?1:2))%3]);$('#tab-'+p.tab).focus();
});
$('#speed').addEventListener('change',e=>{
  state.speed=Number(e.target.value);startClock=performance.now();startPlay=p.time;syncSound(true);save();
});
$('#seek').addEventListener('input',e=>seekTo(Number(e.target.value)));
$('#seek').addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||e.buttons){$('#chart-tooltip').hidden=true;return;}
  const box=e.currentTarget.getBoundingClientRect();
  const x=e.clientX-box.left,t=clamp(Math.round(x/box.width*c.time),0,c.time);
  const tip=$('#chart-tooltip');
  tip.innerHTML=stamp(t)+reading(c,t).map((v,i)=>`<span style="color:${inks[i]}">${c.channels[i][0]}<b>${displayValue(c,i,v)} ${c.channels[i][1]}</b></span>`).join('');
  tip.hidden=false;
  tip.style.left=clamp(x+14,0,box.width-tip.offsetWidth)+'px';
});
for(const event of ['pointerleave','pointerdown'])$('#seek').addEventListener(event,()=>$('#chart-tooltip').hidden=true);
function sceneSeek(e){
  const box=$('#scene').getBoundingClientRect();
  const x=e.clientX-box.left,y=e.clientY-box.top;
  let time=0,distance=Infinity;
  for(let t=0;t<=c.time;t++){
    const [a,b]=routePoint(c,t,null,box.width,box.height,p.mode);
    const d=(x-a)**2+(p.mode==='map'?(y-b)**2:0);
    if(d<distance){distance=d;time=t;}
  }
  return time;
}
$('#scene').addEventListener('click',e=>{
  if(p.mode==='camera'||e.target.closest('button'))return;
  seekTo(sceneSeek(e),playing);$('#scene-hint').hidden=true;
});
$('#scene').addEventListener('pointermove',e=>{
  const tip=$('#scene-hint');
  if(p.mode==='camera'||e.pointerType==='touch'||e.target.closest('button')){tip.hidden=true;return;}
  const box=$('#scene').getBoundingClientRect();
  tip.hidden=false;tip.textContent=stamp(sceneSeek(e));
  tip.style.left=clamp(e.clientX-box.left+12,0,box.width-70)+'px';
  tip.style.top=clamp(e.clientY-box.top+15,2,box.height-31)+'px';
});
$('#scene').addEventListener('pointerleave',()=>$('#scene-hint').hidden=true);
document.addEventListener('pointerdown',()=>{keyboardNavigation=false;});
document.addEventListener('keydown',e=>{
  if(e.key==='Tab')keyboardNavigation=true;
  if(e.metaKey||e.altKey||e.ctrlKey||dialog.open||e.target.matches('select,textarea,[contenteditable="true"]'))return;
  if(e.code==='Space'&&keyboardNavigation&&e.target.matches('button'))return;
  if(e.code==='Space'){e.preventDefault();playing?pauseTape():playTape();}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();const sign=e.key==='ArrowLeft'?-1:1;
    if(e.shiftKey)shiftTransmission(sign);else seekTo(p.time+5*sign,playing);
  }
  if(e.key==='Home'||e.key==='End'){e.preventDefault();seekTo(e.key==='Home'?0:c.time);}
  if(e.key.toLowerCase()==='m'&&!e.repeat)togglePin('t'+Math.floor(p.time));
  if(e.key==='?')openModal('help');
});
window.addEventListener('pagehide',()=>{pauseTape();stopSim();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pauseTape();stopSim();}
  else changeSize();
});
window.addEventListener('resize',changeSize);
for(const node of $$('[data-icon]'))node.outerHTML=icon(node.dataset.icon);
setupCase(state.active);
if(!canStore)toast('Storage unavailable · Use Case files to download your progress');

initDialog();

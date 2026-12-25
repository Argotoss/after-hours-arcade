'use strict';
const key='secondhand.v1', names=['Pocket watch','Cassette player','Music box'],times=['9:15 AM','1:20 PM','5:40 PM'];
const fresh=job=>({job,phase:'open',screws:[false,false],route:0,bands:[2,3,1],seen:0});
// A partial or manually edited record must never strand a player between steps.
function valid(v){
  if(!v||![0,1,2].includes(v.job)||!Array.isArray(v.screws)||v.screws.length!==2||
    !v.screws.every(x=>typeof x==='boolean')||!Array.isArray(v.bands)||v.bands.length!==3||
    ![...v.bands,v.route].every(x=>[0,1,2,3].includes(x))||
    !Number.isInteger(v.seen)||v.seen<0||v.seen>7)return false;
  const n=v.screws.filter(Boolean).length;
  const intact=v.bands.join('')==='231'&&v.route===0;
  const solved=v.job===2?v.bands.every(x=>x===0)&&v.route===0:v.route===3;
  switch(v.phase){
    case 'open':return intact&&n<2;
    case 'lift':case 'inspect':return intact&&n===2;
    case 'fix':return !solved&&n===2&&(v.job===2?v.route===0:v.route<3);
    case 'close':return solved&&n===2;
    case 'fasten':return solved&&n>0;
    case 'test':case 'done':return solved&&n===0;
    case 'end':return solved&&n===0&&v.job===2;
    default:return false;
  }
}
function read(){
  try{
    const v=JSON.parse(localStorage.getItem(key));
    if(valid(v))return v;
  }catch{}
  return fresh(0);
}
let s=read(),saved=false,on=false,tipTimer,keyboard=false,drag;
const audio=window.shopAudio;
const cue=(name,i)=>audio?.cue(name,s.job,i);
// The recording plays for twelve seconds. Its transport is intentionally transient.
const tape={time:0,start:null,timeout:0};
function tapeTime(){
  return tape.start===null?tape.time:Math.min(12,tape.time+(performance.now()-tape.start)/1000);
}
function stopTape(pos=0){
  clearTimeout(tape.timeout);tape.start=null;tape.time=pos;
  audio?.stop();
}
function playTape(from=0){
  stopTape(Math.min(10.36,from));tape.start=performance.now();
  audio?.cue('test',1,0,tape.time);
  tape.timeout=setTimeout(()=>{
    tape.start=null;tape.time=0;
    if(s.job===1&&s.phase==='done'){render();if(!$('dialog').open)say('The ferry answers the piano. The tape clicks to a stop.')}
  },(12-tape.time)*1000);
}
function transport(id){
  const button=+id[4];
  if(!['test','done'].includes(s.phase)){cue('error');say(s.phase==='open'?'A muffled click. Nothing inside is turning.':'The panel needs both screws before it will play.');return}
  if(s.phase==='test'){cue('turn');say('Press the orange play key to test the new belt.');return}
  const pos=tapeTime();
  if(button===0){stopTape();cue('turn');say('Stopped. Back at the start of side B.')}
  if(button===1){playTape(Math.max(0,pos-4));say('Rewinding four seconds…')}
  if(button===3){playTape(Math.min(10.36,pos+4));say('Skipping ahead four seconds…')}
  if(button===4){
    if(tape.start===null){playTape(pos);say('Playing side B.')}
    else{stopTape(pos);cue('turn');say('Paused. Press play to continue.')}
  }
  render(id);
}
const paths={
  sun:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
  sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q24 12 19 18',
  mute:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10',
  help:'M8 8C8 3 16 3 16 8C16 12 12 11 12 15M12 19v.3',
  menu:'M3 6H21M3 12H21M3 18H21',
  bulb:'M9 18H15M10 21H14M9 15Q9 14 7 12A6.4 6.4 0 1 1 17 12Q15 14 15 15Z',
  driver:'M4 20L11 13M7 19L4 21L3 20L5 17M9 12L12 15M11 11L17 4Q20 1 22 5L21 7L14 13ZM14 10L19 5',
  lens:'M14 14L21 21M16 9A7 7 0 1 1 2 9A7 7 0 1 1 16 9M6 9Q6 6 9 6',
  tick:'M4 12L10 18L21 6',
  lift:'M5 14L12 10L19 14L12 18ZM5 18L12 22L19 18M12 8V2M9 5L12 2L15 5',
  play:'M7 4L20 12L7 20Z'
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='help'?2.4:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
$('sound').innerHTML=icon('mute');$('help').innerHTML=icon('help');$('menu').innerHTML=icon('menu');
function hot(id,label,art,x,y,r,h){

  const area=h?`<rect class="hot" x="${x-r/2}" y="${y-h/2}" width="${r}" height="${h}" rx="9"/>`:`<circle class="hot" cx="${x}" cy="${y}" r="${r}"/>`;
  return `<g role="button" tabindex="0" aria-label="${label}" data-act="${id}" ${id==='p0'&&!s.job?'data-drag="1"':''}><title>${label}</title>${art}${area}</g>`;
}
function instructions(){
  const {job,phase,route,bands,screws}=s;
  const n=screws.filter(Boolean).length;
  switch(phase){
    case 'open':return [n?'Remove the last screw':'Loosen the two screws','Tap or turn a screw to set it aside.','driver','s'+screws.indexOf(false),'Look for the slotted brass heads on the rim.'];
    case 'lift':return ['Lift the '+['dial','front panel','lid'][job],'Select the cover to put it in the parts tray.','lift','lift','Lift from the middle of the case.'];
    case 'inspect':return ['Find the fault','Examine the parts inside. What looks out of place?','lens','look0',['A wheel is resting against the lower left of the case.','Look closely at the rubber drive belt.','Check the pins on the brass cylinder.'][job]];
    case 'fix':
      if(job===0)return [
        ['Pick up the loose wheel','Select it, or drag it to the empty axle.','lens','p0','The wheel at lower left has no screw in its middle.'],
        ['Seat the wheel','Place it on the empty axle to mesh the teeth.','lens','p1','The empty axle lies at the very center.'],
        ['Set the regulator','Turn the red lever to the middle mark.','driver','p2','Select the ruby just above the balance spring.']
      ][route];
      if(job===1)return ['Fit a new belt',['Start on 1, then drag or tap each pulley in order.','Loop the belt over the guide.','Finish at the flywheel.'][route],'driver','p'+route,'Follow the glowing pulley. The belt will pull snug.'];
      return ['Tune the cylinder','Tap or slide each band to line up the marks.','driver','p'+bands.findIndex(x=>x!==0),'Keep turning the highlighted band until its mark meets the line.'];
    case 'close':return ['Replace the cover','Select it in the parts tray to close the case.','lift','cover','The cover is in the wide compartment of the tray.'];
    case 'fasten':return [n===2?'Refit the two screws':'Fit the last screw','Select an empty socket or a screw in the tray.','driver','s'+screws.indexOf(true),'A screw fits into each dark socket.'];
    case 'test':return [['Wind the watch','Press play','Wind the key'][job],'Try the repair. Turn sound on to listen.','play','test',['Turn the ridged crown above the dial.','Press the play button on the cassette player.','Turn the winding key.'][job]];
    case 'done':return [['Tick, tick, tick.','The reels turn again.','Every note in place.'][job],'Punch a keepsake ticket, or return it as it is.','tick'];
    case 'end':return ['Closed for the evening','Three repairs, three stories.','tick'];
  }
}
function tray(){
  if(s.phase==='done')return TicketMarks.tray(s.job);
  document.querySelector('.tray-label').innerHTML='<i></i>Parts tray<i></i>';
  $('slots').innerHTML=[0,1,2].map(i=>{
    const present=i<2?s.screws[i]:['inspect','fix','close'].includes(s.phase);
    const ready=present&&(i<2?s.phase==='fasten':s.phase==='close');
    const tag=ready?'button':'div';
    const ghost=i<2?'<circle cx="40" cy="40" r="20"/><path d="M25 25L55 55"/>':'<rect x="7" y="13" width="66" height="54" rx="8"/><path d="M17 23H63V57H17Z"/>';
    const art=!present?`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="5 4">${ghost}</svg>`:i<2?`<svg viewBox="0 0 78 78">${G(39,39,screw(0,0,20,i?35:100),0,cast)}</svg>`:s.job?window.otherCover(s.job):`<svg viewBox="-230 -230 460 460">${watchFace()}</svg>`;
    return `<${tag} class="slot${present?'':' empty'}" ${ready?'data-act="'+(i===2?'cover':'refit'+i)+'"':''} aria-label="${!present?'Empty':ready?'Replace':'Stored'} ${i<2?'screw '+(i+1):'cover'}">${art}</${tag}>`;
  }).join('');
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
}
function render(focus){
  const st=stories[s.job],d=instructions();
  document.body.dataset.phase=s.phase;
  document.body.dataset.time=s.phase==='end'?'night':['morning','noon','evening'][s.job];
  $('day').innerHTML=icon('sun')+(s.phase==='end'?'7:05 PM':times[s.job])+'<em></em><b>Repair '+(s.job+1)+' of 3</b>';
  $('serial').textContent='Nº 0'+(41+s.job);$('item').textContent=names[s.job];
  $('letter').innerHTML=st.letter+'<span>— '+st.signature+'</span>';$('sketch').innerHTML=st.drawing;
  const finished=['done','end'].includes(s.phase);
  $('stamp').textContent=finished?'Repaired':'In repair';$('stamp').classList.toggle('done',finished);
  $('work').innerHTML=drawBench({...s,playing:tape.start!==null,paused:tape.start===null&&tape.time>0},hot);tray();
  $('action').textContent=d[0];$('detail').textContent=d[1];
  document.querySelector('.guide-icon').innerHTML=icon(d[2]);
  $('hint').innerHTML=finished?(s.phase==='end'?'Journal':'Return'):icon('bulb')+'Hint';
  $('hint').classList.toggle('primary',finished);
  if(keyboard&&focus){
    const find=id=>document.querySelector('[data-act="'+id+'"]');
    const next=s.job===2&&focus.startsWith('p')&&s.bands[+focus[1]]!==0?find(focus):null;
    (next||find(d[3])||find(focus)||$('hint')).focus({preventScroll:true});
  }
}
function hideTip(){
  clearTimeout(tipTimer);$('bubble').hidden=true;
  document.querySelectorAll('.lit').forEach(n=>n.classList.remove('lit'));
}
function say(text){
  $('bubble').textContent=text;$('bubble').hidden=false;
  clearTimeout(tipTimer);tipTimer=setTimeout(hideTip,5300);
}
function act(id,direction=1){
  if(Starling.active)return Starling.act(id,direction);
  if(!id)return;
  hideTip();
  if(s.phase==='done'&&/^die[012]$/.test(id))return TicketMarks.apply(s.job,+id[3]);
  if(id.startsWith('deck'))return transport(id);
  if(id.startsWith('refit'))id='s'+id.slice(-1);
  const i=Number(id.slice(-1)),p=s.phase;
  window.movePart?.(id);
  if(/^s[01]$/.test(id)){
    if(p==='open'&&!s.screws[i]){
      s.screws[i]=true;cue('screw',i);if(s.screws.every(Boolean))s.phase='lift';
    }else if(p==='fasten'&&s.screws[i]){
      s.screws[i]=false;cue('fasten',i);if(!s.screws.some(Boolean))s.phase='test';
    }else return;
  }else if(id==='lift'&&p==='lift'){
    s.phase='inspect';cue('lift');
  }else if(id.startsWith('look')){
    s.seen|=1<<i;say(stories[s.job].observations[i]);cue('inspect',i);
    if(i===0&&p==='inspect')s.phase='fix';
    else{save();return}
  }else if(id.startsWith('p')&&p==='fix'){
    if(s.job===2){
      s.bands[i]=(s.bands[i]+direction+4)%4;cue('turn',i);
      if(s.bands.every(x=>x===0))s.phase='close';
    }else if(i===s.route){
      s.route++;cue(!s.job&&!i?'pickup':'place',i);
      if(s.route===3)s.phase='close';
    }else if(!s.job&&i===0&&s.route===1){s.route=0;cue('pickup')}
    else{cue('error');say(s.job?'The belt would slip here. '+instructions()[1]:'Pick up the loose wheel first.');return}
  }else if(id==='cover'&&p==='close'){s.phase='fasten';cue('close')}
  else if(id==='test'&&['test','done'].includes(p)){s.phase='done';if(s.job===1)playTape(tape.start===null?tape.time:0);else cue('test')}
  else return;
  save();render(id);
  if(p==='fix'&&s.phase==='close')say(['The teeth catch. The little spring is breathing again.','The belt pulls taut. Both spindles turn freely.','Three marks in a single line. The pins brush the comb.'][s.job]);
}
function modal(kicker,title,body,buttons=''){
  hideTip();const d=$('dialog');
  d.classList.remove('wide');
  d.innerHTML=`<article class="paper"><button class="x" aria-label="Close" data-dismiss>×</button><div class="kicker">${kicker}</div><h2 id="modal-heading">${title}</h2>${body}<div class="btns">${buttons||'<button data-dismiss>Back to the bench</button>'}</div></article>`;
  if(!d.open)d.showModal();
  d.scrollTop=0;
  d.querySelector('.btns button').focus({preventScroll:true});
}
function finish(){
  const story=stories[s.job];
  modal('Ticket 0'+(41+s.job)+' · Collected',names[s.job],'<p>'+story.payoff+'</p><p class="memory">'+story.coda+'</p>','<button id="next">'+(s.job===2?'Close the shop':'Next customer')+' →</button>');
  $('next').onclick=()=>{
    stopTape();$('dialog').close();
    if(s.job===2){s.phase='end';cue('end');save();render();journal()}
    else{s=fresh(s.job+1);cue('return');save();render('s0')}
  };
}
function journal(){
  const receipts=names.map((n,i)=>'<details><summary class="receipt">'+n+TicketMarks.impression(i)+'<small>RETURNED ✓</small></summary><p>'+stories[i].payoff+'</p></details>').join('');
  modal('Saturday · 7:05 PM','The lantern boat','<div class="harbor">'+harbor()+'</div><p class="memory">'+window.shopCoda+'</p>'+receipts,'<button id="horn">Sound the ferry horn</button><button id="evening">After hours →</button><button data-dismiss class="alt">Stay a while</button><button id="again" class="alt">Play again</button>');
  $('dialog').classList.add('wide');
  $('evening').onclick=Starling.open;
  $('again').onclick=()=>reset(true);
  $('horn').onclick=()=>{
    if(!on)toggleSound();
    cue('horn');
    const call=$('dialog').querySelector('.call');
    call.classList.remove('answered');void call.getBoundingClientRect();call.classList.add('answered');
    $('dialog').querySelector('.memory').textContent='You give one long low toot. A small cap appears above the rail, dips, then bobs furiously back and forth.';
    $('horn').textContent='Sound the horn again';
  };
}
function reset(all){
  modal('Start over',all?'Restart the day?':'Restart this repair?', '<p>'+(all?'This clears all three repairs and their ticket marks. The after-hours theatre and its saved boarding passes are safe.':'This item and its ticket will return to their original condition. Earlier repairs are safe.')+'</p>', '<button data-dismiss class="alt">Cancel</button><button class="danger" id="confirm">Restart</button>');
  $('confirm').onclick=()=>{stopTape();TicketMarks.clear(all?null:s.job);s=fresh(all?0:s.job);save();$('dialog').close();render('s0')};
}
$('menu').onclick=()=>{
  if(Starling.active)return Starling.menu();
  const found=stories[s.job].observations.filter((_,i)=>s.seen&(1<<i));
  const notes=found.length?'<details><summary class="receipt">On the bench<small>'+found.length+' / 3</small></summary>'+found.map(n=>'<p>'+n+'</p>').join('')+'</details>':'';
  const collected=stories.slice(0,s.phase==='end'?3:s.job).map((st,i)=>'<details><summary class="receipt">'+names[i]+'<small>RETURNED ✓</small></summary><p>'+st.payoff+'</p></details>').join('');
  modal('Secondhand','Shop notebook',notes+collected+'<p>'+(saved?'Progress is saved in this browser on this device after each action.':'Storage is unavailable here. Keep this window open to continue playing.')+'</p>',(s.phase==='end'?'':'<button id="restart" class="alt">Restart repair</button>')+'<button id="erase" class="alt">Restart day</button><button data-dismiss>Resume</button>');
  if($('restart'))$('restart').onclick=()=>reset(false);$('erase').onclick=()=>reset(true);
};
$('help').onclick=()=>Starling.active?Starling.help():modal('Bench notes','How to play','<p>Repair three keepsakes before the lantern boat leaves. There’s no timer and no penalty for experimenting.</p><p>Select the parts directly. You can also drag the wheel, trace a belt through the pulleys, or slide the cylinder bands. Fit the cover from the parts tray. After testing, you can punch a symbol into the repair ticket. Look for it at the after-hours bench.</p><p><b>Tab</b> moves between parts. <b>Enter</b> or <b>Space</b> selects one. Use the up and down arrows on cylinder bands. <b>H</b> gives a hint, <b>S</b> switches sound, and <b>Esc</b> closes notes.</p>');
$('dialog').onclick=e=>{if(e.target.hasAttribute('data-dismiss')||e.target===$('dialog'))$('dialog').close()};
$('sound').onclick=toggleSound;
function setSound(wanted){
  const engine=Starling.active?window.theatreAudio:audio;
  const enabled=engine?.enable(wanted);
  on=Boolean(wanted&&enabled);
  if(wanted&&!enabled)say('Sound is unavailable in this browser. All repairs still work.');
  $('sound').innerHTML=icon(on?'sound':'mute');
  $('sound').setAttribute('aria-pressed',String(on));$('sound').title='Turn sound '+(on?'off':'on')+' (S)';
  $('sound').setAttribute('aria-label',$('sound').title);
}
function toggleSound(){
  setSound(!on);
  if(Starling.active)return Starling.audioChanged();
  if(on&&s.phase!=='end'){if(s.job===1&&s.phase==='done'){playTape();render()}else cue(s.phase==='done'?'test':'turn')}
};
$('hint').onclick=()=>{
  if(Starling.active)return Starling.hint();
  if(s.phase==='done')return finish();if(s.phase==='end')return journal();
  hideTip();cue('hint');const d=instructions();say(d[4]);
  const target=document.querySelector('[data-act="'+d[3]+'"]');target?.classList.add('lit');
};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||$('dialog').open)return;
  keyboard=true;
  const k=e.key.toLowerCase(),id=e.target.closest('[data-act]')?.dataset.act;
  if(id&&(k==='enter'||k===' ')&&e.target.getAttribute('role')==='button'){e.preventDefault();if(!e.repeat)act(id)}
  if((Starling.active?id?.startsWith('cam'):s.job===2&&id?.startsWith('p'))&&(k==='arrowup'||k==='arrowdown')){e.preventDefault();act(id,k==='arrowup'?-1:1)}
  if(k==='h')$('hint').click();if(k==='?')$('help').click();if(k==='s')$('sound').click();if(k==='escape')hideTip();
});
document.addEventListener('pointerdown',e=>{keyboard=false});
document.addEventListener('click',e=>{const target=e.target.closest('[data-act]');if(target)act(target.dataset.act)});
function visibility(){
  document.body.classList.toggle('paused',document.hidden);
  if(document.hidden){
    hideTip();
    if(tape.start!==null){stopTape(tapeTime());render()}
  }
}
document.addEventListener('visibilitychange',visibility);
window.addEventListener('pageshow',visibility);
visibility();
save();render();
Starling.init();
if(s.phase==='end'&&!Starling.active)journal();

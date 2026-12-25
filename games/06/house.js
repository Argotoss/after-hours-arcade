'use strict';
// A return travels from the far end of the strip. Its mirror is the outgoing call.
const laundryReturn='BKKBK';
const houseStops={
 door:{
  name:'Front door · 4C',key:'KKB',reply:'BK',speaker:'Milo · on the landing',
  lead:'Milo has a bowl in each hand. Two knocks with his elbow, then a ring with his nose. I used to answer by doing exactly the same.',
  tip:'Knock twice. Ring once. Press Send. There’s no hurry.',
  response:'“Pip? I’m in. I caught my coat on the lower hook and the whole thing came away. Nell left you a call book inside.”'
 },
 four:{
  name:'Next door · 4B',key:'BKK',reply:laundryReturn,part:'delay',label:'Open service timer',speaker:'Next door · 4B',
  lead:'Nell fitted a buzzer by his chair. Every time the city cuts the power, the timer goes back to a minute. That’s not long enough.',
  tip:'Open the timer and try a dry run. The two little peaks should line up.',
  response:'“Oh, hello. I could hear you perfectly well the whole time. Here’s the laundry’s return. Read it backwards to get through.”'
 },
 bakery:{
  name:'Cinder Mill Bakery',key:'KBB',reply:laundryReturn,part:'bread',label:'Unfold delivery slip',speaker:'The night baker',
  lead:'Two bags for half a loaf. I told Nell that was wasteful. She told me to watch what she did with the end piece.',
  tip:'Turn over the little bag. Find the rest of the bicycle on the slip.',
  response:'“Is that our egg lady? Tell her the boy still makes two breakfasts. Here’s the laundry’s return. Send it back in reverse.”'
 },
 wash:{
  name:'Washhouse Six',key:[...laundryReturn].reverse().join(''),reply:'KK',speaker:'Nell · Washhouse Six',
  lead:'The five marks above are coming back from the laundry. Start with the one on the right and work left.',
  tip:'The last knock goes first. Ring next, then read the other three marks from right to left.',
  response:'Two taps. A little breath. “Who’s at my desk? Listen, please stay there. There are forty-three of us here.”'
 }
};
function houseState(){
 const h=view('house');
 h.station??='door';h.pattern??='';h.answers??=[];h.delay??={};h.bread??={};h.watch??={};
 h.solved??={};h.page??='phone';h.tips??={};h.kitchen??={};
 h.hook??=h.kitchen.parcel==='marble'?3:0;
 return h;
}
const houseAnswered=k=>!!S.views.house?.answers?.includes(k);
const houseOpen=k=>k==='door'||(k==='wash'?houseAnswered('four')||houseAnswered('bakery'):houseAnswered('door'));
const houseKeys=p=>[...p].map(k=>k==='K'?'Knock':'Ring').join(' · ');
const houseComplete=()=>Object.keys(houseStops).every(houseAnswered);
const houseMemory=id=>MEMORIES.find(m=>m.id===id)?.requires.every(seen);
function nextHouseStop(){
 if(!houseAnswered('door'))return 'door';
 if(houseOpen('wash')&&!houseAnswered('wash'))return 'wash';
 if(!houseAnswered('four')&&!houseAnswered('bakery')&&S.views.house?.station==='bakery')return 'bakery';
 if(!houseAnswered('four'))return 'four';
 if(!houseAnswered('bakery'))return 'bakery';
 return '';
}
function watchInvitation(){
 const id=nextHouseStop();
 const label=id?'Open '+houseStops[id].name:'Set up the night watch';
 const line=houseComplete()?'All four doors have volunteered. Make a roster so each hand has relief before dawn.':'The brass circuit can hold the gate for one night if four households take turns. Reach both neighbours and the washhouse on the Housephone.';
 return `<div class="option-box blocked"><strong>A watch on the stairs</strong>
  <p>${line}</p>${button('house-next','',ico('house',16)+esc(label),'soft')}</div>`;
}
function houseNext(){
 const id=nextHouseStop();
 stopHouseChime();
 if(!id){openApp('house',{page:'watch'});return}
 houseVisit(id);
}
function greetHouse(){
 const h=houseState();
 if(h.welcomed||h.page!=='phone'||h.station!=='door'||h.pattern||houseAnswered('door')||S.signal.ending||document.hidden)return;
 h.welcomed=true;
 if(playing||stationBus)stopAudio();
 stopMixer();
 houseChime(houseStops.door.key);
}
function houseVisit(id){
 if(!Object.hasOwn(houseStops,id)||!houseOpen(id))return;
 const h=houseState();
 if(h.station!==id){h.pattern='';h.notice='';h.station=id}
 openApp('house',{page:'phone'});
}
function waitingLine(){
 if(!houseAnswered('wash')||S.signal.house||S.signal.ending)return '';
 return `<aside class="hp-waiting">${avatar('nell',33)}<div><b>Nell is on the house line</b><small>Washhouse Six · private connection</small></div>
  ${button('house-join','','Speak to Nell','primary')}</aside>`;
}
function houseRedraw(samePage=true,focusAction=''){
 const el=winEl('house');
 if(!el){save();return}
 const prev=el.contains(document.activeElement)?document.activeElement:null;
 const keyboard=prev?.matches(':focus-visible');
 if(samePage)refresh('house');else drawWindow('house');
 if(keyboard){
 const next=$$('button:enabled',el).find(b=>(focusAction?b.dataset.do===focusAction:
   b.dataset.do===prev.dataset.do&&b.dataset.arg===prev.dataset.arg)&&b.getClientRects().length);
  (next||el).focus({preventScroll:true});
  next?.scrollIntoView({block:'nearest'});
 }
 save();
}
function housePart(part,solved){
 const h=houseState();
 if(solved&&!h.solved[part]){
  h.solved[part]=true;soundCue('found');
  if(part==='watch'){brassPost('watch');refresh('signal');refresh('pip')}
 }
 houseRedraw();
}
function houseSelect(){
 const h=houseState();
 return HouseMap.render({current:h.station,unlocked:Object.keys(houseStops).filter(houseOpen),answered:h.answers})+kitchenButton();
}
function kitchenButton(){
 return button('house-window','',ico('photos',17)+'Kitchen window'+ico(KitchenLine.ready()?'check':'right',14),'soft hv-open');
}
function houseDevice(){
 const h=houseState(),k=h.station,d=houseStops[k],done=houseAnswered(k),part=d.part;
 const reply=done?d.reply:k==='door'?d.key:k==='wash'?laundryReturn:'';
 const device=HousePlate.render({pattern:h.pattern,limit:d.key.length,station:d.name,lit:done,reply,from:k==='door'?'Milo':'Reply'});
 const choices=[];
 let line=done?d.response:d.lead;
 const go=(id,label,style='primary')=>button('house-station',id,label,style);
 if(done){
  if(houseComplete())choices.push(button('house-next','',canWatch()?'View night watch':'Set up night watch','primary'));
  if(k==='door'){
   choices.push(go('four','Call 4B'),go('bakery','Try the bakery','soft'));
  }else if(k==='wash'){
   choices.push(button('house-join','','Speak to Nell '+ico('next',16),'primary'));
   if(!houseComplete())choices.push(houseAnswered('four')?go('bakery','Try the bakery too','soft'):go('four','Call 4B too','soft'));
  }else{
   choices.push(go('wash',houseAnswered('wash')?'Back to Nell':'Try Washhouse Six'));
   if(!houseAnswered(k==='four'?'bakery':'four'))choices.push(k==='four'?go('bakery','Try the bakery too','soft'):go('four','Call 4B too','soft'));
   choices.push(button('house-artifact',part,d.label,'soft'));
  }
 }else{
  if(part&&h.solved[part]){
   line=(k==='four'?'Under the timer. ':'Under the fold. ')+houseKeys(d.key)+'.';
   choices.push(button('house-use',k,'Put on the line','primary',h.pattern===d.key?'hidden':''));
   choices.push(button('house-artifact',part,d.label,'soft'));
  }else{
   if(part)choices.push(button('house-artifact',part,d.label,'primary'));
   if(k==='wash'&&houseMemory('stencil'))choices.push(button('house-mirror','','Use Nell’s backwards G','primary'));
   if(h.tips[k])line=h.tips[k]===2?houseKeys(d.key)+'. Now press Send.':d.tip;
   if(!h.tips[k]||(!part&&h.tips[k]!==2))choices.push(button('house-hint',k,h.tips[k]?'Show the taps':'Ask Pip','soft'));
  }
 }
 const play=reply?button('house-play',reply,ico('wave',16)+' Replay','micro hp-replay','aria-label="Replay '+houseKeys(reply)+'"'):'';
 return `<div class="hp-device">${device}</div><div class="hp-copy">
  <div class="hp-talk">${done?(k==='wash'?avatar('nell',36):k==='door'?avatar('kit',36):ico('house',29)):obj('pip',40)}
   <div><div class="hp-who"><b>${done?d.speaker:'Pip'}</b>${play}</div><p>${esc(line)}</p></div>
  </div>
  <div class="hp-notice" role="status">${esc(h.notice||'')}</div><div class="hp-choices">${choices.join('')}</div>
  ${done?'<div class="hp-records">'+brassRecordLink(k)+kitchenButton()+'</div>':''}</div>`;
}
function houseArtifact(part){
 const h=houseState(),mod=part==='delay'?HouseDelay:HouseBread;
 return mod.render({state:h[part],known:houseMemory(part==='delay'?'patience':'heel'),solved:!!h.solved[part]});
}
function houseBook(){
 return `<div class="hp-book"><div class="eyebrow">4C   /   Private circuit</div><h2>The call book</h2>
  <p>Knock with <kbd>K</kbd> or ring with <kbd>B</kbd>, then Send. Backspace lifts the last mark. Copy Milo at the front door. Reach either neighbour for the laundry’s return call.</p>
  ${Object.entries(houseStops).map(([id,d])=>`<div class="hp-entry">
    ${button('house-station',id,'<strong>'+esc(d.name)+'</strong>'+ico('right',16),'hp-link')}
    ${houseAnswered(id)?'<p>'+houseKeys(d.key)+'</p>'+brassRecordLink(id):
    '<p>'+(!houseOpen(id)?(id==='wash'?'Ask a neighbour.':'First answer the front door.'):d.part&&!h.solved[d.part]?d.label+' to find the marks.':d.lead)+'</p>'}
   </div>`).join('')}
  ${houseComplete()?canWatch()?button('house-next','','View night watch','soft'):watchInvitation():''}
  <div class="hp-choices">${button('house-back','','Return to the line','primary')}${fileLink('kit')}${kitchenButton()}</div>
  </div>`;
}
renderers.house=()=>{
 const h=houseState();
 if(S.signal.ending)return HouseAfter.render();
 const active=page=>page===h.page?'aria-current="page"':'';
 const nav=button('house-back','',ico('house',17)+'<span>Line</span>','micro hp-return','aria-label="Back to Housephone" '+active('phone'))+
  button('house-map','','Directory','micro hp-directory',active('map'))+
  button('house-book','','Call book','micro',active('book'))+
  (houseAnswered('wash')&&!S.signal.house?button('house-join','','Nell '+ico('next',14),'micro'):button('open','signal','Signal '+ico('next',14),'micro'));
 return `<div class="hp-app"><header class="hp-nav">${nav}</header><div class="scroll hp-scroll" data-scroll>
  ${h.page==='window'?KitchenLine.render():h.page==='book'?houseBook():h.page==='watch'&&houseComplete()?HouseWatch.render({state:h.watch,known:houseMemory('tram'),solved:canWatch()}):h.page==='delay'||h.page==='bread'?houseArtifact(h.page):
   `<div class="hp-columns ${h.page==='map'?'map-open':''}"><aside class="hp-map">${houseSelect()}</aside><div class="hp-desk">${houseDevice()}</div></div>`}
 </div></div>`;
};

// One short phrase at a time. Never start a second phrase on an old window.
let houseAudio=null,houseTimers=[];
function stopHouseChime(){
 if(houseAudio){houseAudio.disconnect();houseAudio=null}
 houseTimers.forEach(clearTimeout);houseTimers=[];
}
function houseChime(pattern){
 stopHouseChime();
 if(document.hidden)return;
 if(engine()){houseAudio=context.createGain();houseAudio.connect(master)}
 const plate=$('[data-house-plate]');
 [...pattern].forEach((key,i)=>{
  const at=i*.43;
  if(houseAudio){
   if(key==='K'){
    hiss(at,.058,.24,802,houseAudio);
    tone(222,at,.16,.27,'triangle',houseAudio,108);
    tone(103,at+.013,.24,.14,'sine',houseAudio,74);
   }else{
    hiss(at,.044,.08,1324,houseAudio);
    tone(767,at,.75,.19,'sine',houseAudio);
    tone(1537,at,.57,.047,'sine',houseAudio);
    tone(2254,at+.009,.27,.031,'sine',houseAudio);
   }
  }
  const flash=()=>{if(!document.hidden&&plate?.isConnected)HousePlate.flash(key)};
  if(!i)flash();else houseTimers.push(setTimeout(flash,at*1000));
 });
}
function houseEntry(pattern,notice=''){
 const h=houseState(),root=winEl('house'),plate=root&&$('[data-house-plate]',root);
 h.pattern=pattern;h.notice=notice;
 if(!plate||!$('.hp-copy',root)){houseRedraw();return}
 const d=houseStops[h.station];
 if(h.page==='phone')$('.hp-columns',root)?.classList.remove('map-open');
 HousePlate.write(plate,pattern,d.key.length);
 const load=$('.hp-choices [data-do="house-use"]',root);
 if(load)load.hidden=pattern===d.key;
 $('.hp-notice',root).textContent=notice;
 save();
}
function houseKey(key){
 const h=houseState();
 if(h.pattern.length>=houseStops[h.station].key.length){
  houseEntry(h.pattern,'Strip full. Send it, undo a mark or clear the strip.');return;
 }
 h.page='phone';houseEntry(h.pattern+key);houseChime(key);
}
function housePage(page,focus=''){
 stopHouseChime();
 const h=houseState();h.page=page;h.notice='';
 houseRedraw(false,focus);
}
function houseSend(){
 const h=houseState(),id=h.station,d=houseStops[id];
 if(d.part&&!h.solved[d.part]){
  houseEntry(h.pattern,d.label+' to restore this line first.');return;
 }
 if(h.pattern!==d.key){
  houseEntry('',h.pattern?'No answer to '+houseKeys(h.pattern)+'. Try again.':'Knock or ring first.');return;
 }
 const fresh=!houseAnswered(id);
 h.answers=uniq([...h.answers,id]);h.pattern=h.notice='';
 if(fresh)recoverBrassRecord(id);
 houseRedraw(true,id==='wash'?'house-join':'house-send');
 houseChime(d.reply);
 if(fresh){
  const copy=$('.hp-copy',winEl('house'));
  copy?.scrollIntoView({block:'nearest'});
 }
}
Object.assign(actions,{
 'house-tap':houseKey,
 'house-next':houseNext,
 'house-visit':houseVisit,
 'house-review'(){
  if(!canWatch()||S.signal.ending)return;
  if(!S.signal.house)connectVia('house');
  setChannel('choose');
  $('[data-do="confirm-call"][data-arg="watch"]',winEl('signal'))?.scrollIntoView({block:'nearest'});
 },
 'house-play'(pattern){
  houseEntry(houseState().pattern,'On the line · '+houseKeys(pattern));houseChime(pattern);
 },
 'house-erase'(){houseEntry(houseState().pattern.slice(0,-1))},
 'house-clear'(){houseEntry('')},
 'house-station'(id){
  const h=houseState();
  if(!houseOpen(id)){toast(id==='wash'?'Call 4B or the bakery for the return pattern.':'Answer Milo at the front door first.');return}
  if(h.station!==id)h.pattern='';
  h.station=id;housePage('phone','house-tap');
 },
 'house-send':houseSend,
 'house-map'(){housePage(houseState().page==='map'?'phone':'map')},
 'house-book'(){housePage(houseState().page==='book'?'phone':'book')},
 'house-back'(){housePage('phone','house-tap')},
 'house-hint'(id){const h=houseState();h.tips[id]=h.tips[id]?2:1;houseRedraw()},
 'house-artifact'(part){
  if(houseStops[houseState().station].part===part)housePage(part,houseState().solved[part]?'house-use':part==='delay'?'hd-step':'hb-bag');
 },
 'house-use'(id){
  const h=houseState();
  if(!h.solved[houseStops[id].part]||!houseOpen(id))return;
  h.station=id;h.pattern=houseStops[id].key;h.page='phone';h.notice='Loaded. Press Send.';houseRedraw(false,'house-send');
 },
 'house-mirror'(){
  const h=houseState();
  h.pattern=houseStops.wash.key;h.notice='“Turn the stencil over,” I said. Works on this strip too. Press Send.';
  houseRedraw(true,'house-send');houseChime(h.pattern);
 },
 'house-join'(){if(houseAnswered('wash')&&!S.signal.ending){stopHouseChime();connectVia('house')}}
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||overlay||front()?.id!=='house'||S.signal.ending||e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.target.matches('input,textarea,select'))return;
 const h=houseState();
 if(h.page!=='phone'&&!(h.page==='map'&&$('.hp-desk',winEl('house'))?.getClientRects().length))return;
 const k=e.key.toUpperCase();
 if(k==='K'||k==='B'){e.preventDefault();houseKey(k)}
 if(e.key==='Backspace'){e.preventDefault();actions['house-erase']()}
 if(e.key==='Enter'&&(!e.target.closest('button')||e.target.closest('[data-do="house-tap"]')&&h.pattern.length===houseStops[h.station].key.length)){
  e.preventDefault();houseSend();
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHouseChime()});

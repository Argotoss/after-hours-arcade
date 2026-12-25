'use strict';
// A field comparison on the back of the official receipt. The two measurements
// are deliberately kept separate from the signed evidence on the front.
const HouseSlip=(()=>{
 const holes=Array.from({length:32},(_,i)=>`<circle cx="${10+i*13}" cy="10" r="3.1"/><circle cx="${10+i*13}" cy="154" r="3.1"/>`).join('');
 const ticks=Array.from({length:31},(_,i)=>`<path d="M${30+12*i} 93v${i%5?5:10}"/>`).join('');
 const captions={
  grid:'The voice line was cut twenty minutes before the noon roll. This edge has the counter seal.',
  timer:'A domestic bell lost its setting in the same cut. The replacement minute would leave the person at the door twenty-three seconds too late.'
 };
 function illustration(mode){
  const back=mode!=='grid';
  return `<svg class="hc-card" viewBox="0 0 425 164" aria-hidden="true">
   <defs>
    <linearGradient id="hc-stock" x2=".95" y2=".2">
     <stop stop-color="#f8ebc8"/><stop offset=".5" stop-color="#eed9a3"/><stop offset=".74" stop-color="#faf0d2"/><stop offset="1" stop-color="#dfbf89"/>
    </linearGradient>
    <pattern id="hc-dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".55" fill="#795738" opacity=".27"/></pattern>
   </defs>
   <path d="M1 1L401 1 424 25V163H1Z" fill="url(#hc-stock)"/>
   <path d="M401 1v25h23L401 1Z" fill="#ba955b"/>
   <path d="M2 14H411M2 148H424" stroke="#906b46" stroke-dasharray="2 3" opacity=".65"/>
   <g fill="#20303b">${holes}</g>
   <rect x="3" y="16" width="404" height="131" fill="url(#hc-dots)"/>
   <g fill="#324d62" font-family="var(--mono)" font-weight="600">
    <text x="23" y="35" font-size="12" letter-spacing="1.7">${mode==='grid'?'06 · SEALED LINE TRIP':'4B · LATCH TEST'}</text>
    <path d="M23 43H398" stroke="#ad9374"/>
    <text x="27" y="75" font-size="25">${back?'60 s':'11:40'}</text>
    <text x="207" y="69" font-size="12" text-anchor="middle" fill="#99442c">${back?'23 s short':'20 min early'}</text>
    <text x="391" y="75" font-size="25" text-anchor="end">${back?'83 s':'12:00'}</text>
    <g stroke="#35516a" fill="none">${ticks}<path d="M29 93H390"/></g>
    <path d="M30 86H390" stroke="#a64230" stroke-width="2.3"/>
    <circle cx="30" cy="86" r="5" fill="#963827"/><circle cx="390" cy="86" r="5"/>
    <g font-size="12"><text x="26" y="122">${back?'CITY RESET':'UPLINK CUT'}</text>
     <text x="394" y="122" text-anchor="end">${back?'LATCH OPENS':'NOON ROLL'}</text></g>
    <text x="26" y="139" font-size="10">MERROW · 22 OCT 2087</text>
   </g>
   <g stroke="#b0402e" fill="none" transform="translate(317 33) rotate(-6)" opacity=".8">
    <rect x="-45" y="-13" width="90" height="24" rx="4" stroke-width="1.8"/>
    <text text-anchor="middle" y="4" fill="#a94131" stroke="none" font-family="var(--mono)" font-size="12" font-weight="700" letter-spacing="1.2">${back?'BENCH':'SIGNED'}</text>
   </g>
  </svg>`;
 }
 function render(){
  const h=houseState(),mode=h.paper||'grid';
  const face=(value,name)=>button('hc-face',value,name,'micro','aria-pressed="'+(mode===value)+'"');
  return `<section class="hc-reader" aria-label="Two sides of the counter slip">
   <div class="hc-face">${illustration(mode)}</div>
   <div class="hp-choices">${face('grid','Uplink')+face('timer','Door timer')}</div>
   <p role="status">${esc(captions[mode])}</p>
   ${mode==='timer'&&(byId('bellMargin')||!S.signal.ending)?`<div class="hp-choices">${byId('bellMargin')?fileLink('bellMargin'):button('hc-keep','',ico('notes',16)+' Save Pip’s comparison','soft')}</div>`:''}
  </section>`;
 }
 function redraw(focus,arg=''){
  const keyboard=document.activeElement?.matches(':focus-visible');
  refresh('files');save();
  if(keyboard)$(`.hc-reader [data-do="${focus}"][data-arg="${arg}"]`,winEl('files'))?.focus();
 }
 Object.assign(actions,{
  'hc-face'(mode){
   if(!['grid','timer'].includes(mode))return;
   houseState().paper=mode;redraw('hc-face',mode);
  },
  'hc-keep'(){
   if(byId('bellMargin')||S.signal.ending||!houseAnswered('four'))return;
   S.notes.unshift({app:'notes',folder:'work',id:'bellMargin',title:'Twenty-three seconds',by:'Pip · copied at the kitchen table',
    date:'22 Oct · '+when(false)[0],
    body:`One small correction, before this goes to Ren.

The man next door takes eighty-three seconds to reach the latch. A city minute leaves him twenty-three seconds short. I timed it for Nell. She paid me a raisin. It’s still here.

This isn’t why the washhouse came back empty. The uplink there had been cut twenty minutes before the roll. Even if every person had been standing at the microphone with their mouth open, nobody would have heard.

You can show Ren the numbers. Please leave my neighbour’s address off the copy.`,
    links:['bellSeal','test','ren','house']});
   redraw('record','bellMargin');
   refresh('notes');refresh('messages');refresh('signal');
   soundCue('send');toast('Saved in City work · Twenty-three seconds');
  }
 });
 return {render};
})();

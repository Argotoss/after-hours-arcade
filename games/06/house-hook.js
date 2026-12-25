'use strict';
// A scale drawing on the inventory links two different memories of the same screw hole.
const HouseHook=(()=>{
 const stage=()=>S.views.house?.hook??(S.views.house?.kitchen?.parcel==='marble'?3:0);
 const taken=()=>stage()===3;
 const grain=Array.from({length:45},(_,i)=>{
  const x=(i*313)%412-20,y=(i*49)%155;
  return `<path d="M${x} ${y}q23 -3 48 0t59 -1" stroke="${i%4?'#b4b272':'#27283a'}" opacity="${i%3?'.12':'.44'}" fill="none"/>`;
 }).join('');
 const screw=(x,y,n)=>`<g transform="translate(${x} ${y}) rotate(${n})">
  <circle cy="1" r="6" fill="#40291e"/><circle r="5" fill="url(#hk-metal)"/>
  <path d="M-4 0H4" stroke="#432e22" stroke-width="1.8"/></g>`;
 function hook(x,y,turn){
  return `<g transform="translate(${x} ${y}) rotate(${turn})">
   <path d="M-14-17Q-14-29 0-29T14-17V13Q14 26 0 26T-14 13Z" stroke="#141611" stroke-width="2.8" fill="url(#hk-metal)"/>
   <path d="M-8-12V12M8-12V12" stroke="#594432" stroke-width="1.6"/>
   ${screw(0,-18,18)}${screw(0,15,77)}
   <path d="M0 0Q-5 50 21 47T41 21" stroke="#152025" stroke-width="16" stroke-linecap="round" fill="none"/>
   <path d="M0-2Q-5 47 21 44T41 18" stroke="url(#hk-bronze)" stroke-width="13" stroke-linecap="round" fill="none"/>
   <path d="M-1 0Q-4 44 21 41T39 18" stroke="#ffe49e" stroke-width="2.3" stroke-linecap="round" fill="none"/>
   <circle cx="40" cy="16" r="10" stroke="#5b3e31" fill="url(#hk-round)"/>
  </g>`;
 }
 const sphere=`<g><circle cy="1" r="14" fill="#18202c"/><circle r="13" fill="url(#hk-sea)"/>
  <path d="M-12 0Q-4-10 2-1T12 1Q6 16-2 7T-12 0" fill="#a3eada" opacity=".8"/>
  <ellipse cx="-5" cy="-6" rx="4" ry="2.2" fill="#fff9d6" transform="rotate(-28 -5 -6)"/>
  <path d="M0 11q9-1 10-10" fill="none" stroke="#a9f6ec" stroke-width="1.5"/></g>`;
 function panel(step){
  const fishTurn=step>=2?-110:0;
  return `<svg class="hk-board" viewBox="0 0 420 166" aria-hidden="true">
   <defs>
    <linearGradient id="hk-board" x2="0" y2="1"><stop stop-color="#446863"/><stop offset="1" stop-color="#1b3439"/></linearGradient>
    <linearGradient id="hk-metal"><stop stop-color="#7b4a2d"/><stop offset=".35" stop-color="#f6ce7a"/><stop offset=".55" stop-color="#efba74"/><stop offset="1" stop-color="#8f5029"/></linearGradient>
    <linearGradient id="hk-bronze" x2=".28" y2="1"><stop stop-color="#744329"/><stop offset=".6" stop-color="#b07748"/><stop offset=".87" stop-color="#eeb76b"/><stop offset="1" stop-color="#6c4027"/></linearGradient>
    <radialGradient id="hk-round" cx=".35" cy=".2" r=".77"><stop stop-color="#fff5c7"/><stop offset=".5" stop-color="#d89a4c"/><stop offset="1" stop-color="#6b3b22"/></radialGradient>
    <radialGradient id="hk-sea" cx=".34" cy=".37" r=".68"><stop stop-color="#afffee"/><stop offset=".41" stop-color="#299794"/><stop offset=".82" stop-color="#234e7c"/><stop offset="1" stop-color="#72dcd4"/></radialGradient>
   </defs>
   <rect width="420" height="166" fill="url(#hk-board)"/>${grain}
   <path d="M0 77H420M0 0H420M0 158H420" stroke="#111f2a" stroke-width="3"/><path d="M0 80H420M0 4H420" stroke="#e4d59a" stroke-opacity=".27"/>
   <g transform="translate(266 13) rotate(-1)"><rect width="126" height="38" rx="4" fill="#d9b786"/>
    <rect x="4" y="4" width="118" height="30" rx="3" fill="#162e36"/>
    <text x="63" y="26" text-anchor="middle" fill="#f2d299" letter-spacing="3" font-family="Georgia,serif" font-size="21">4C</text>
    ${screw(14,19,-14)}${screw(112,19,44)}
   </g>
   <path d="M18 42l10-6m12 18 7-3m124 47 14 2m115 29 18-11m-2 21 12-7M68 123l19-4" stroke="#cfac78" opacity=".5" stroke-linecap="round"/>
   ${hook(82,39,0)}
   <circle cx="257" cy="101" r="17" fill="#1e282b" stroke="#866447" stroke-width="3"/>
   ${step<3?'<g transform="translate(257 101)">'+sphere+'</g>':''}
   <g transform="translate(220 101) rotate(${fishTurn})">
    <path d="M0-1Q34-38 76 0 34 32 0-1L-14-18Q-9 0-14 17Z" fill="url(#hk-metal)" stroke="#452e1e" stroke-width="2"/>
    <path d="M25-14Q16 0 25 13M34-15Q23 0 34 15M44-13Q34 0 44 13M48-11Q43 1 50 10" stroke="#82512b" fill="none" stroke-width="2"/>
    <circle cx="57" cy="-3" r="3" fill="#36201d"/>${screw(3,-1,22)}
   </g>
   ${hook(198,88,step?-34:0)}
   ${step===3?`<g transform="translate(354 128) scale(1.7)">${sphere}</g>`:''}
   ${screw(15,14,54)}${screw(405,146,-34)}
  </svg>`;
 }
 function render(){
  const h=houseState(),s=stage();
  const known=houseMemory('hook');
  const words=s===3?'Milo’s marble is in the tray. Hold it close and Pip will do the tide.':s===2?'A little ocean in the wall. It hasn’t moved in twenty years.':s===1?'There’s a hinge in the tail. The fish can turn now.':h.high?'A worn spot from Nell’s radio. The smaller person had a hook of his own.':known?'Pip remembers which hook Nell left low for Milo. There’s a scratch where his sleeve used to catch.':'Two hooks, one loose screw. Which one belonged to a six-year-old?';
  const actions=s===3?button('hook-tide','','Listen to the tide','soft')+button('house-window','','Go to the window','primary'):
   s===2?button('hook-take','','Lift out the marble','primary'):
   s===1?button('hook-turn','','Turn the brass fish','primary'):
   button('hook-high','','Upper hook','soft')+button('hook-low','',known?'Milo’s lower hook':'Lower hook',known?'primary':'soft');
  return `<div class="hk-paper">
   <div class="hk-caption">Cable House   /   Inside door</div>
   <div class="hk-drawing">${panel(s)}
    ${!s?button('hook-high','','','hk-hit hk-high','aria-label="Inspect the upper hook"')+button('hook-low','','','hk-hit hk-low','aria-label="Inspect the lower hook"'):
    s===1?button('hook-turn','','','hk-hit hk-fish','aria-label="Swing the fish away from the screw hole"'):
    s===2?button('hook-take','','','hk-hit hk-marble','aria-label="Take the marble from the wall"'):''}
   </div>
   <div class="hk-status" role="status">${words}</div>
   <div class="hp-choices">${actions}</div></div>`;
 }
 function turn(next,high=false){
  if(S.signal.ending)return;
  const h=houseState();
  if(next&&!((h.hook||0)===next-1))return;
  const keyboard=document.activeElement?.matches(':focus-visible');
  h.hook=next;h.high=high;
  if(next===3){brassPost('marble');soundCue('found')}else soundCue('click');
  refresh('files');refresh('house');save();
  const root=winEl('files');
  if(keyboard&&root)$('.hk-paper .hp-choices button',root)?.focus();
 }
 Object.assign(actions,{
  'hook-high'(){turn(0,true)},
  'hook-low'(){turn(1)},
  'hook-turn'(){turn(2)},
  'hook-take'(){turn(3)},
  'hook-tide'(){
   const status=$('.hk-status');
   if(status)status.textContent='[A wave runs up the shingle. Something very small at the bottom of the sea says “Again.”]';
   if(!engine())return;
   stopHouseChime();
   houseAudio=context.createGain();houseAudio.connect(master);
   for(let i=0;i<5;i++){
    hiss(i*.29,1.08,[.034,.073,.12,.065,.036][i],550+130*i,houseAudio);
    tone(71-i*2,i*.27,1.12,.044,'sine',houseAudio,53);
   }
   tone(887,1.7,.3,.06,'triangle',houseAudio,589);
  }
 });
 return {render,taken};
})();

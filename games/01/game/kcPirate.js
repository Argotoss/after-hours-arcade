'use strict';
(()=>{
// Two bits each for channel and aerial, two frame memories, then replay and freeze.
const times=['23:59','00:00','00:01'], channels=['07','03','13'], aims=['Up','Left','Right'];
const tape=()=>Court.get('pirate')|0;
const read=()=>{
 const n=tape(), t=Court.time(), ch=(n&3)%3, aim=((n>>2)&3)%3;
 const target=[[1,0,2],[2,1,0],[0,0,0]][ch][t];
 return {t,ch,aim,target,lock:aim===target,frames:n&48,won:Court.won('pirate'),
  replay:!!(n&64),still:(n>>7)===1+ch*3+t};
};
function save(n,focus){
 Court.set('pirate',n);
 Court.refresh(focus);
}
actions.kcPirateChannel=v=>save((tape()&124)|Number(v),`[data-act="kcPirateChannel"][data-val="${v}"]`);
actions.kcPirateWatch=()=>actions.kcPirateChannel('2');
actions.kcPirateAim=v=>save((tape()&115)|(Number(v)<<2),`[data-act="kcPirateAim"][data-val="${v}"]`);
actions.kcPirateHold=()=>{
 const {ch,t,lock,frames,won,still}=read();
 if(!lock)return;
 let n=tape()&127;
 if(ch===0&&t!==1)n|=t===0?16:32;
 else if(ch===2&&t===1){
  if(won)n^=64;
  else if(frames===48){Court.win('pirate');n&=~64}
  else return;
 }else if(!still)n|=(1+ch*3+t)<<7;
 save(n,ch===0?'#kcPirateNote':'[data-act="kcPirateHold"]');
};

const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const at=(x,y,k,body)=>`<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const ink='#201a45', lamps=['#ffbf63','#fd7868','#82efd9','#fff1ab'];
const type=(x,y,str,size=17,c='#fff6c1')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="Courier New,monospace" font-size="${size}" font-weight="bold">${str}</text>`;
const spark=(x,y,k,c)=>at(x,y,k,`<path fill="${c}" d="M0-8 2-2 7 0 2 2 0 8-2 2-7 0-2-2Z"/>`);
function whale(){
 return `<g class="kpSwim" stroke="#743344" stroke-width="3" stroke-linejoin="round">
 <path d="M-91 35-110 133M38 40 56 154M101 8 131 103" stroke="#ffd793" stroke-width="1.5" fill="none"/>
 <path fill="url(#kcPiratePaper)" d="M-127 5C-129-54-56-74 7-43Q71-8 102-23Q102-51 136-58Q142-36 128-20Q155-25 168-9Q130 12 107-3C67 38-1 67-70 55Q-124 45-127 5Z"/>
 <path d="M-126 11Q-76 21-33 10Q25 23 98-1C54 32 0 64-70 55Q-118 47-126 11" fill="#fff2ad"/>
 <path d="M-80-48Q-111-6-82 51M-49-54Q-71-4-48 57M-15-51Q-20-6-9 53M19-36Q17 5 31 39M53-23Q49-4 63 21M83-20L88 8" stroke="#c35a38" stroke-width="2" opacity=".54" fill="none"/>
 <path d="M-100-31Q-59-58-12-41" fill="none" stroke="#fff4b7" stroke-width="6" stroke-linecap="round"/>
 <path d="M-24 13Q-4 51 46 56Q31 14-24 13Z" fill="#ffb346"/>
 <circle cx="-85" cy="-7" r="7" fill="${ink}"/><circle cx="-87" cy="-10" r="2.5" stroke="none" fill="white"/>
 <ellipse cx="-73" cy="3" rx="8" ry="4" fill="#ff7566" stroke="none"/>
 <path d="M-125 9Q-100 24-89 12" fill="none"/>
 <path d="M-61-59Q-68-79-87-75M-56-61Q-49-88-29-82M-60-65V-85" fill="none" stroke="#91f7ef" stroke-linecap="round" stroke-width="5"/>
 <path d="M150 0q28 25 48 10t36 5M137-47q30 10 51-6t40-6" fill="none" stroke="#ff7885" stroke-width="4"/>
 ${spark(-42,-17,1.3,'#fffcc2')}${spark(13,-6,.8,'#fffcc2')}
 </g>`;
}
function block(t){
 return `<rect width="560" height="320" fill="url(#kcPirateDusk)"/>
 <circle cx="465" cy="60" r="36" fill="#fff4bd"/><circle cx="480" cy="48" r="33" fill="#383871"/>
 ${many(53,i=>spark((i*93+27)%560,(i*i*13+17*i+9)%197,.2+i%4*.11,lamps[i%4]))}
 ${many(19,i=>`<path d="M${i*31-9} 258v-${61+(i*29%68)}h38V258Z" fill="#41336b"/>`)}
 ${many(5,i=>at(i*119-13,[146,209,211,197,135][i],1,`<rect width="117" height="194" fill="${i%2?'#49294d':'#29234b'}"/>
 <path d="M-3 0H120M0 50H117M0 102H117" stroke="#935071" stroke-width="5"/>
 <path d="M30 0v-24m-12-6 28 11m-26 1 23-10M77 0v-9h19v9" fill="none" stroke="${ink}" stroke-width="3"/>
 ${many(9,j=>at(9+j%3*36,9+Math.floor(j/3)*51,1,`<rect width="25" height="32" fill="${(j+i*3+t)%5?lamps[(i*j+t)%4]:'#120f33'}"/>
 <path d="M0 0Q15 12 0 29M25 0Q10 10 25 27" fill="#e24f63" opacity=".7"/>
 <path d="M12 0V32M0 10H25" stroke="#663958" stroke-width="2"/>`))}
 `))}
 <path d="M0 125Q265 270 560 122" fill="none" stroke="#f6c786" stroke-width="1.7"/>
 ${many(19,i=>at(i*30+6,127+72*Math.sin(i/18*Math.PI),1,`<path d="M-6 0H6L0 15Z" fill="${lamps[(i+t)%4]}"/>`))}
 `;
}
function crowd(t){
 return `<path d="M0 280H560V320H0Z" fill="${ink}"/>${many(15,i=>{
 const skin=['#ffc47f','#ae5a44','#f29e73','#854838'][i%4];
 return at(i*40,263+(i*11%21),.89+(i%3)*.1,`<g stroke="#191332" stroke-width="3" stroke-linejoin="round">
 <path d="M-14 40V18Q0 5 14 18V40Z" fill="${lamps[(i+t)%4]}"/>
 <path d="M-10 21L-22 ${i%2?-4:7}M12 21L21 ${i%2?7:-10}" fill="none" stroke="${skin}" stroke-width="6" stroke-linecap="round"/>
 <circle r="13" fill="${skin}"/><path d="M-13 0Q-16-18 1-15Q14-16 13-4L4-10-2-5-7-8Z" fill="#211935"/>
 <path d="M-6-2v3M5-2v3M-4 5q4 5 8 0" fill="none" stroke-width="2"/>
 ${i%3===0?'<path d="M-12-10 0-33 12-10Z" fill="#7cf2dc"/>':''}</g>`);
 })}`;
}
function parade(t,missing){
 const x=[168,264,370][t];
 return block(t)+`<ellipse cx="${x}" cy="108" rx="197" ry="119" fill="url(#kcPirateGlow)"/>`+
 at(x,112,1,whale())+crowd(t)+(missing?`<path fill="#130f2c" opacity=".87" d="M0 88H560V154H0ZM0 167H560V180H0Z"/>${type(280,130,'00:00  /  FIELD LOST',27)}`:'');
}
function survey(back){
 const feed=parade(1,false);
 const overlay=back?many(48,i=>`<path d="M${(i*157)%560} ${(i*53)%236}l${i%2?5:-5} 8" stroke="${lamps[(i*3)%4]}" stroke-width="4"/>`):
 `<path d="M34 80V51H72M488 51H526V80M526 238V273H488M72 273H34V238" stroke="#d7fff5" stroke-width="3" fill="none"/>
 ${many(10,i=>`<path d="M${44+52*i} 45V276" stroke="#baf7e7" opacity=".18"/>`)}
 ${many(5,i=>`<path d="M34 ${56+52*i}H526" stroke="#baf7e7" opacity=".18"/>`)}
 ${many(3,i=>at(122+160*i,277,1,'<path d="M-21-9V-22H-9M9-22H21V-9M21 9V22H9M-9 22H-21V9" stroke="#ff6c65" fill="none" stroke-width="2"/>'))}`;
 return (back?feed:`<g class="kpMono">${feed}</g>`)+overlay+
 `<g transform="rotate(${back?-3:0} 280 203)">
 <rect x="88" y="157" width="384" height="87" fill="${back?'#fbbb56':'#101921'}" stroke="${back?ink:'#f76861'}" stroke-width="4"/>
 ${type(280,181,back?'07 + 13   /   ROOF TV':'SITE SURVEY  /  KITE COURT',21,back?ink:'#d9fff3')}
 ${type(280,228,back?'WE LIVE HERE!':'VACANT',back?43:51,back?ink:'#ff7267')}</g>`;
}
function sports(t,still){
 const swimmer=`<g class="kpDive" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-21 7-44-13M19 11 42-9M-14 17-11 38H-19M12 17 20 34H27" fill="none"/>
 <path d="M-37 12Q-33-8-15-16L-23-26-8-34 0-28 11-35 22-29 12-17Q42-2 34 15Q30 28-2 28Q-33 28-37 12Z" fill="#fff5c3"/>
 <path d="M-15-16 12-17M-8-14-18-8M0-15-1-8M6-15 13-9" fill="none" stroke="#cd7856" stroke-width="3"/>
 <path d="M-36 3H33" stroke="#326278" stroke-width="7"/>
 <rect x="-25" y="-3" width="21" height="15" rx="6" fill="#7ef7ee"/><rect x="1" y="-3" width="21" height="15" rx="6" fill="#7ef7ee"/>
 <path d="M-17 1-21 5M8 1 4 5" stroke="white" stroke-width="2"/>
 <path d="M-6 16q5 6 11 0" fill="none" stroke-width="2"/>
 ${t===2?'<path d="M-16 18 2 38 18 17" stroke="#d6384c" fill="none"/><circle cy="39" r="12" fill="#ffc346" stroke-width="3"/>':''}</g>`;
 return `<rect width="560" height="320" fill="#4fc9bd"/>
 ${many(16,i=>`<path d="M302 188 269-265H335Z" transform="rotate(${i*22.5} 302 188)" fill="#81e1cd"/>`)}
 <g transform="rotate(-5 236 55)">
 <path d="M137 27H420L407 48 423 69H123L140 49 122 27Z" fill="#d44554" stroke="${ink}" stroke-width="4"/>
 ${type(274,57,'DUMPLING DIVING',28)}</g>
 <path d="M22 273V120H56V273M23 148H56M23 172H56M23 196H56M23 220H56M23 244H56" fill="none" stroke="${ink}" stroke-width="7"/>
 <path d="M9 113H177V127H9Z" fill="#fff4b5" stroke="${ink}" stroke-width="4"/>
 ${many(4,i=>at(445+i*30,119+(i%2)*14,.78,`<circle r="21" fill="#ffb88a" stroke="${ink}" stroke-width="4"/><path d="M-23 0Q-25-38 15-22L20-10-24-9Z" fill="${lamps[i]}"/><path d="M-12-5V2M1-5V2M-11 10Q-6 5-2 10" stroke="${ink}" stroke-width="4"/>`))}
 <path d="M0 235H560V320H0Z" fill="#dc6053"/><path d="M0 255H560M0 285H560" stroke="#ff9e7c" stroke-width="4"/>
 <g stroke="${ink}" stroke-width="5">
 <path d="M120 189Q152 310 295 310Q438 310 470 189Z" fill="#fff4c6"/>
 <path d="M137 228Q267 291 452 228L439 247Q300 315 151 246Z" stroke="none" fill="#3265af"/>
 <ellipse cx="295" cy="190" rx="177" ry="48" fill="#fff9cd"/>
 <ellipse cx="295" cy="194" rx="165" ry="37" fill="#ee8837" stroke-width="2"/></g>
 ${many(17,i=>at(158+(i*79)%271,180+(i*29)%31,1,`<ellipse rx="${5+i%6}" ry="4" fill="none" stroke="${['#fff397','#6aaf47','#f5cd6b'][i%3]}" stroke-width="4"/>`))}
 ${t===1?`<path d="M234 195 187 125Q239 146 259 160L247 86 301 154Q337 91 376 96L344 159 427 131 361 197" fill="#ffa839" stroke="#a64733" stroke-width="4"/>
 ${many(18,i=>`<circle cx="${191+i*17}" cy="${79+i*37%78}" r="${4+i%6}" fill="#ffbd58" stroke="#bb563d" stroke-width="2"/>`)}`:''}
 ${at([216,302,307][t],[112,176,132][t],t===2?1.36:1,`<g transform="rotate(${[-33,168,0][t]})">${swimmer}</g>`)}
 ${still?['10','10','SOUP'].map((v,i)=>at(159+i*120,261,1,`<rect x="-51" y="-30" width="102" height="60" rx="5" fill="#fffde5" stroke="${ink}" stroke-width="5"/>${type(0,12,v,36,ink)}`)).join(''):''}`;
}
function testCard(t,still){
 return `<rect width="560" height="320" fill="#1a2343"/>${many(7,i=>`<rect x="${80*i}" y="46" width="80" height="219" fill="${['#fbf8bc','#feed58','#65e8d8','#7fcb53','#f260ac','#fa5556','#5055d2'][i]}"/>`)}
 ${many(28,i=>`<rect x="${20*i}" y="265" width="20" height="14" fill="${i%2?ink:'#fff'}"/>`)}
 <circle cx="280" cy="148" r="125" fill="${ink}" stroke="white" stroke-width="4"/>
 <circle cx="280" cy="148" r="115" fill="#40395f" stroke="#fefbda" stroke-width="4" stroke-dasharray="2 12.45"/>
 ${at(280,134,1,`<g stroke="#191939" stroke-width="4" stroke-linejoin="round">
 <path d="M-6 32V57H10M21 36V57H36" fill="none" stroke="#ffd573" stroke-width="6"/>
 <g transform="translate(0 ${t?12:0}) rotate(${still?21:-6})">
 <path d="M-15 19-93-18-69 15-85 20-12 32Z" fill="#8996aa"/>
 <path d="M-57 2Q-8-5 7-54C32-104 82-57 56-23Q75 43 2 43Q-41 41-57 2Z" fill="#aaaec4"/>
 <path d="M-4-25Q42-4 60-29L61-12Q46 13-17-4Z" fill="#6ec2af" stroke="none"/>
 <path d="M-59 5Q-4-31 16 6Q14 36-59 5Z" fill="#717a9f"/>
 <path d="M-33-4-22 14M-18-6-9 16" stroke="#383a5b" stroke-width="8"/>
 <path d="M56-49 83-37 56-31Z" fill="#ffb656"/>
 <circle cx="36" cy="-47" r="12" fill="#ffdc72"/><circle cx="38" cy="-46" r="5" fill="#15152c"/>
 ${still?'<path d="M69-33 95-41 102-22 77-15Z" fill="#ffcd69"/><path d="M74-41 83-39 76-19 69-22Z" fill="#ee635c"/>':''}
 </g></g>`)}
 <path d="M142 191H418V238H142Z" stroke="white" stroke-width="2" fill="#151632"/>
 ${type(280,222,still?'FAULT EATEN':t?'PLEASE SIT DOWN':'PLEASE STAND BY',27)}
 ${type(280,307,still?'SERVICE WILL RESUME AFTER LUNCH':'KITE COURT  /  TEST CARD P',18)}`;
}
function picture(s){
 const {t,ch,aim,lock,won,replay,still,frames}=s;
 const back=won&&!replay&&lock;
 const held=ch===0&&t!==1&&lock&&!!(frames&(t===0?16:32));
 const scene=ch===0?parade(t,t===1):ch===1?sports(t,still):t===1?survey(back):testCard(t,still);
 const desc=ch===0?(t===1?'A dark stripe cuts through the missing frame.':'Neighbors fly a glowing paper whale over the apartments.'):
 ch===1?['A dumpling in goggles leaps from a diving board.','The dumpling lands in a giant bowl of broth.','The dumpling wears a gold medal.'][t]:
 t!==1?(still?'A pigeon eats the test card.':'A pigeon sits in front of color bars.'):
 back?'The parade is back in color. A banner reads “WE LIVE HERE!”':'A survey marks Kite Court VACANT over footage of cheering neighbors flying a whale lantern.';
 return `<div class="kpGlass ${still||held?'kpStill':''}">
 <svg viewBox="0 0 560 320" role="img" aria-label="${esc(desc)} ${lock?'Clear picture.':'Weak signal.'}" focusable="false">
 <defs>
 <linearGradient id="kcPirateDusk" x2="0" y2="1"><stop stop-color="#1b2459"/><stop offset=".48" stop-color="#704d98"/><stop offset=".87" stop-color="#f89276"/></linearGradient>
 <radialGradient id="kcPirateGlow"><stop stop-color="#ffb442" stop-opacity=".85"/><stop offset="1" stop-color="#ffac3a" stop-opacity="0"/></radialGradient>
 <linearGradient id="kcPiratePaper" x2="0" y2="1"><stop stop-color="#ff8157"/><stop offset=".58" stop-color="#ffe670"/><stop offset="1" stop-color="#fc9350"/></linearGradient>
 <g id="kcPirateImage">${scene}</g>
 </defs>
 <use href="#kcPirateImage"/>
 ${lock?'':`<use href="#kcPirateImage" x="${aim===1?-15:15}" opacity=".28" class="kpGhost"/>
 ${many(25,i=>`<rect x="${(i*131+t*37)%600-98}" y="${(i*79+aim*17)%318}" width="${20+i*53%200}" height="${1+i%3}" fill="white" opacity=".${1+i%3}"/>`)}`}
 <path d="M14 14h101v29H14ZM451 14h95v29h-95Z" fill="#110e28" opacity=".85"/>
 ${type(64,35,'CH '+channels[ch],21,'#adffcf')}${type(499,35,times[t],21,'#adffcf')}
 ${held?`<rect x="211" y="283" width="138" height="28" fill="#12172d"/>${type(280,304,'Ⅱ  HELD',21,'#a6ffd4')}`:''}
 </svg></div>`;
}
function instructions(s){
 const {ch,t,lock,target,frames,won,replay,still}=s;
 const hint='Aim '+aims[target].toLowerCase()+' for a clear picture.';
 const next=frames===48?'Set 00:00 · CH 13 · aerial up.':`On CH 07, hold ${frames===16?'00:01':'23:59'}.`;
 if(ch===0&&t!==1){
  if(frames&(t===0?16:32))return ['Frame held',won?'The pirate cut is on 13 at midnight.':next,false];
  return ['Hold '+times[t],lock?'Picture clear. Hold this frame for the pirate cut.':'Follow the whale. '+hint,lock];
 }
 if(ch===2&&t===1){
  if(!lock)return ['Cut in',hint,false];
  if(won)return [replay?'Play pirate cut':'Replay survey',replay?'Original survey. Everyone is still in the picture.':'One light on! The whole block is on air.',true];
  return ['Cut in',frames===48?'Both frames held. Put the neighbors back on air!':'Vacant? Get the parade onto this feed. '+next,frames===48];
 }
 if(ch===0)return ['Watch CH 13',frames===48?'Both frames ready. Find the survey on 13.':'Midnight’s gone. '+next,true];
 return [still?'Resume':ch===1?'Show scores':'Flip card',lock?(won?'Roof TV thanks you for interfering.':next):hint,lock];
}
function key(id,v,label,pressed){
 return `<button type="button" data-act="kcPirate${id}" data-val="${v}" aria-pressed="${pressed}" aria-describedby="kcPirateNote">${label}</button>`;
}
function render(){
 const s=read(), {t,ch,aim,lock,frames,still,won,replay}=s;
 const [label,hint,enabled]=instructions(s);
 const line=ch===1?(still?'Judge three gives it a soup.':['“Two twists and straight into the broth.”','“Oh! A splash on the front two rows!”','“The gold goes to a wonton from 4B.”'][t]):
 ch===2?(t===1?(won&&!replay&&lock?'“If we’re vacant, who’s holding the string?”':'SURVEY · KITE COURT · RESIDENTS 0 · VACANT'):still?'The technician has eaten the fault.':'Test transmission. Please do as the bird says.'):
 ['“Left a bit! Mind the chimney!”','[Tape skips. A second signal leaks through on 13.]','“Over to the right! Who gave the whale a tailwind?”'][t];
 return `<div class="kpCase">
 <div class="kpTV">${picture(s)}
 <div class="kpCC" role="status"><b>CC</b> ${line}</div>
 <div class="kpGrille"><i></i><strong>SEAGULL <small>STEREO</small></strong><i></i></div></div>
 <div class="kpDial">
 <div class="kpLabel">UHF <span>CHANNEL</span></div>
 <div class="kpChannels" role="group" aria-label="Channel">
 ${[1,0,2].map(i=>key('Channel',i,`<b>${channels[i]}</b> ${['Whale parade','Dumpling diving','Survey relay'][i]}`,i===ch)).join('')}</div>
 <div class="kpLabel">AERIAL <span>${lock?'LOCKED':'WEAK'}</span></div>
 <div class="kpAims" role="group" aria-label="Aerial direction">${[1,0,2].map(i=>key('Aim',i,`<b aria-hidden="true">${['↑','↖','↗'][i]}</b>${aims[i]}`,i===aim)).join('')}</div>
 <div class="kpMemory">${[0,2].map(i=>`<span class="${frames&(i?32:16)?'kpGot':''}">${frames&(i?32:16)?'✓':'□'} ${times[i]}</span>`).join('')}</div>
 <button type="button" data-act="${ch===0&&t===1?'kcPirateWatch':'kcPirateHold'}" data-val="" class="kpHold" aria-describedby="kcPirateNote" ${enabled?'':'disabled'}>${label}</button>
 </div></div>
 <div id="kcPirateNote" tabindex="-1" role="status"><b>${won?'ON AIR':frames===48?'SPLICE':'V-HOLD'}</b> ${hint}</div>`;
}
function aerial(){
 const {aim,lock}=read();
 return `<svg viewBox="0 0 94 72" aria-hidden="true" focusable="false">
 <g transform="rotate(${[0,-27,27][aim]} 46 49)" fill="none" stroke="#fff4c1" stroke-width="4" stroke-linecap="round">
 <path d="M37 50 46 11 56 50M32 17H60M29 27H63M35 44 55 35M38 35 56 44"/>
 <circle cx="46" cy="10" r="5" fill="${lock?'#8cfaca':'#ff7755'}" stroke="#12223f" stroke-width="2"/>
 <path stroke="${lock?'#78fdd0':'#ffbe77'}" d="M21 13q-9 10 0 19M71 13q9 10 0 19${lock?'M13 7q-14 16 0 31M79 7q14 16 0 31':''}"/></g>
 <path d="M8 70V52H23V46H64V53H86V70Z" fill="#fc7861" stroke="#171430" stroke-width="3"/>
 ${many(7,i=>`<rect x="${13+i*11}" y="57" width="6" height="9" fill="${lamps[(i+aim)%4]}"/>`)}
 </svg>`;
}
layouts.kcPirate=(_,html)=>`<div class="kpWrap">${Court.bar()}
 <header class="kpHead"><h1>${aerial()}ROOF <em>TV!</em></h1><div>KITE COURT PIRATE TELEVISION<br><b>One aerial. Everybody’s business.</b></div></header>
 ${html}
 <footer class="kpFoot">${L('kcHub','Kite Court')} &nbsp; / &nbsp; Next stop → ${L('kcPigeon','Pigeon club')}</footer></div>`;
page('kcPirate','tv.kitecourt.bay/','Roof TV! · Kite Court Pirate Television','kcPirate',render,{tags:'whale lantern parade roof aerial television pirate broadcast missing midnight Kite Court'});
})();

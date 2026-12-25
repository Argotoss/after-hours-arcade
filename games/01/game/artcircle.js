'use strict';
(()=>{
// Bits 0–5 hold the three toys, 6–7 the ticket, 8–10 the current mount.
// Bits 11 and 12 are the extra entrant and seat height. Bits 13–15 stamp the programme.
const entries=[
 {id:'artBolt',name:'Haywire 486',by:'chipdip',tip:'Open the case'},
 {id:'artJelly',name:'Pudding Cup',by:'Auntie Flo',tip:'Lift the lid'},
 {id:'artStar',name:'Moon Hopper',by:'orbit_girl',tip:'Try the decoder'},
 {id:'artStool',name:'Old Reliable',by:'Mum',tip:'See the original'}
];
const bits=()=>S.sections.art|0;
const setting=i=>(bits()>>(i*2))&3;
const ticket=()=>(bits()>>6)&3;
const ready=()=>!!ticket();
const seat=()=>(bits()>>8)&7;
const entered=()=>ready()&&!!(bits()&2048)&&seat()>0&&seat()<=4;
const raised=()=>!!(bits()&4096);
const count=()=>entered()?4:3;
const mount=()=>ready()&&seat()<=count()?seat():0;
const checked=i=>ready()&&!!(bits()&(8192<<i));
const ridden=()=>!!mount();
const holdingOn=()=>!entered()&&mount()===ticket();
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const svg=(w,h,body,label)=>`<svg viewBox="0 0 ${w} ${h}" ${label?'role="img" aria-label="'+esc(label)+'"':'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const star=(x,y,r,c)=>at(x,y,r/10,`<path fill="${c}" stroke="none" d="M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z"/>`);
const stars=(w,h,n)=>repeat(n,i=>star((i*73+19)%w,(i*43+i*i*7+16)%h,1.3+(i*7%5),['#ffefae','#faffff','#9be4ff'][i%3]));
const dots=(n,x,y,gap,r,color)=>repeat(n,i=>`<circle cx="${x+gap*i}" cy="${y}" r="${r}" fill="${color}"/>`);
const button=(key,label,value='')=>act(key,label,value,'artBtn');
const result=html=>`<div class="artResult" id="artOutcome" tabindex="-1" role="status">${html}</div>`;
function update(next,el){
 S.sections.art=next&65535;
 persist();redraw();
 // The engine replaces the page. Put keyboard focus back on the toy or its result.
 if(!el)return;
 const {act:key,val}=el.dataset;
 const selector=key==='artSpoon'?`[data-act="artSpoon"][data-val="${setting(1)%3+1}"]`:
  key==='artAdmit'?'.artAdmit a':`[data-act="${key}"][data-val="${val}"]`;
 const target=screenEl.querySelector(selector)||screenEl.querySelector('.artControls button');
 if(target)target.setAttribute('aria-describedby','artOutcome');
 (target||screenEl.querySelector('.artResult'))?.focus({preventScroll:true});
}
function tryEntry(i,mode,el){
 const shift=2*i;
 update((bits()&~((3<<shift)|192))|(mode<<shift)|((i+1)<<6)|(8192<<i),el);
}
actions.artHatch=(v,el)=>tryEntry(0,v==='shut'?0:setting(0)===1?2:1,el);
actions.artSpoon=(v,el)=>tryEntry(1,Number(v),el);
actions.artLens=(_,el)=>tryEntry(2,setting(2)===1?2:setting(2)===2?3:1,el);
actions.artCrank=(_,el)=>{
 if(ready())update((bits()&~1792)|((mount()?mount()%count()+1:ticket())<<8),el);
};
actions.artTwist=(_,el)=>{if(ridden())update(bits()^4096,el)};
actions.artAdmit=(_,el)=>{if(ridden())update((bits()&~1792)|2048|(4<<8),el)};

// Every entry fits a 224 x 158 drawing. The same artwork fits on the roundabout.
function hardware(mode){
 const turbo=mode===2;
 const wheel=x=>at(x,128,1,`<circle r="20" fill="#222740"/><circle r="15" fill="#626580"/><circle r="10" fill="#b5ecf1"/><circle r="4" fill="#ec7a40"/>
 <path d="M-16-2q3-12 15-14" fill="none" stroke="#cbcce3"/>`);
 return `<g stroke="#191d3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <path d="M54 76C15 36 42 113 14 95L9 87" stroke="#191d3a" stroke-width="6" fill="none"/>
 <path fill="#d2cdad" d="M5 84 1 77 13 71 18 80 14 88Z"/><path d="M4 75 1 70M11 72 8 66"/>
 ${turbo?'<path fill="#ff8034" d="M51 92 15 79 25 96 1 98 27 107 17 117 54 109Z"/><path stroke="none" fill="#ffeda0" d="M52 96 21 99 53 106Z"/>':''}
 <path d="M56 104 69 132 81 101M126 107 140 132 146 102" fill="#9091a3"/>
 ${wheel(69)}${wheel(140)}
 <path fill="#83829b" d="M112 76 129 59 141 24 177 55 154 108 126 116Z"/>
 <path d="M136 39 155 51M130 50 151 62M123 61 145 73" fill="none" stroke="#d7d4be"/>
 <path d="M153 24 149 5 166 17 179 2 183 27" fill="#cac29f"/>
 <rect x="139" y="16" width="57" height="48" rx="6" fill="#e2debd"/>
 <path d="M144 21H189" stroke="#fff9db"/>
 <rect x="153" y="25" width="37" height="27" rx="5" fill="#18323f"/>
 <path stroke="#90ff85" stroke-width="4" fill="none" d="${turbo?'M161 32l6 4-6 4M176 32l6 4-6 4':'M163 32v7M179 32v7'}"/>
 <path stroke="#90ff85" stroke-width="2" fill="none" d="M167 42q4 6 9 0"/>
 <path d="M170 48H215L219 63 212 70H175Z" fill="#c6bea4"/><path d="M183 55H207M196 60H205" stroke-width="2"/>
 <rect x="43" y="59" width="111" height="59" rx="5" fill="#b0ab9d"/>
 <rect x="43" y="59" width="111" height="52" rx="5" fill="#ede9d1"/>
 <path d="M49 64H148" stroke="white"/><path fill="#fe8657" d="M76 58 86 51H120L127 58Z"/>
 <rect x="113" y="69" width="33" height="11" fill="#797988"/><path d="M118 74H139"/>
 <circle cx="139" cy="99" r="5" fill="${turbo?'#fa6e4a':'#9feb60'}"/><path d="M115 90H125M115 95H125M115 100H125" stroke-width="2"/>
 ${mode?at(78,86,1,`<rect x="-28" y="-20" width="56" height="40" rx="2" fill="#25394e"/>
 <circle r="18" fill="#5e9192" stroke="#ffeeaa" stroke-width="2"/><path d="M-13 12 13-12M-12-13 12 13" stroke="#bce9bf" stroke-width="1.5"/>
 <g stroke-width="1.8" transform="rotate(${turbo?-18:0})"><path d="M-15 7Q-12-11 0-10L10-6 17 3Q13 11-2 11Z" fill="#ffb05d"/>
 <circle cy="-9" cx="-2" r="5" fill="#ffb9ac"/><circle cx="8" cy="-2" r="1.5"/>
 <path d="M-9 10l-5 3M5 10l5 3" fill="none"/><path fill="#fff7de" stroke="none" d="M-13 6Q1 8 14 1Q10 13-13 6"/>
 ${turbo?'<path fill="#fe4757" d="M-9-8H10L12-5H-11L-18-9-17-12Z"/>':''}</g>`):
 `<rect x="50" y="68" width="54" height="36" rx="2" fill="#c2bea7" stroke-width="1.6"/>
 ${repeat(6,i=>`<path d="M${58+i*7} 76v19" stroke-width="2"/>`)}`}
 </g>`;
}
const jellyFlavours=[
 ['Strawberry','#e94464','#a61344','#ff91a3'],['Lime','#70c857','#22734c','#c7f575'],['Grape','#9c69de','#653778','#eeb3ff']
];
function pudding(mode){
 const [,base,deep,light]=jellyFlavours[mode-1]||jellyFlavours[0];
 return `<g stroke="#712749" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
 <path fill="#fff3d4" d="M70 69C46 35 17 49 18 66Q4 76 14 88Q3 101 15 107Q25 124 41 110Q23 92 47 83Q51 76 70 80Z"/>
 <path fill="none" stroke="#df956a" d="M23 77Q35 59 50 69M22 100Q20 86 33 83"/>
 <path fill="${deep}" d="M57 94Q52 127 48 138Q66 145 78 137L85 96M123 93L123 139Q134 145 149 138L150 85"/>
 <path fill="${base}" d="M51 76Q57 61 78 64L122 67Q138 67 138 43Q140 22 161 22Q182 20 189 42L210 49Q222 65 201 73Q185 78 168 65L165 99Q163 111 174 134Q175 146 148 144Q138 142 137 113Q118 123 99 115L97 136Q95 149 71 143Q66 140 70 113Q40 108 51 76Z"/>
 <path fill="${light}" stroke="none" d="M55 92Q92 106 120 90T162 77L161 96Q121 121 76 105Q54 102 55 92M148 43Q150 20 175 30L168 50Z"/>
 <path fill="none" stroke="#fff7c0" stroke-width="5" d="M60 83Q62 71 74 72M82 72H93M151 45Q153 34 162 33M79 121V134M149 116 153 133"/>
 <path fill="#fff4dd" d="M151 35Q143 49 145 54Q135 62 142 68Q134 86 120 75Q111 71 120 61Q113 50 125 46Q119 34 130 31Q128 17 149 17Q162 7 172 23Q162 23 151 35Z"/>
 <path stroke="#edb57c" stroke-width="2" fill="none" d="M133 29Q145 31 148 22M127 51Q137 50 139 42M123 67Q133 66 133 59"/>
 <path fill="${light}" d="M170 28Q178 5 184 12L181 34Z"/>
 <path d="M153 16Q149 7 157 2" stroke="#46633a" fill="none"/><circle cx="150" cy="17" r="8" fill="#e52745"/><circle cx="148" cy="14" r="2" fill="#fff" stroke="none"/>
 <path d="M169 46q5 7 11 0M197 62q5 0 7-3" fill="none"/><circle cx="206" cy="55" r="1.8"/>
 <g stroke="none" fill="#ffe59e"><circle cx="92" cy="91" r="6"/><circle cx="124" cy="101" r="4"/><circle cx="145" cy="84" r="3"/></g>
 ${star(108,81,8,'#fffada')}${star(158,58,5,'#fffada')}
 </g>`;
}
function skyPony(){
 return `<g stroke="#252656" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <path d="M65 70Q43 28 9 44L23 53 3 61Q22 75 43 70Q24 75 16 93Q54 96 65 70Z" fill="#8875eb"/>
 <path d="M15 54Q35 50 53 66M26 83Q39 81 53 70" fill="none" stroke="#f4a1f2"/>
 <path fill="#5b60b8" d="M75 91 56 113 26 121 33 131 68 126 94 105M138 90 169 89 189 109 197 99 178 76 149 72Z"/>
 <path fill="#87e3f9" d="M66 70Q79 55 110 64Q130 70 138 37L141 14 155 24Q172 17 188 38L213 46 206 61Q198 64 169 58Q163 94 143 100L158 119 188 123 184 135 148 133 122 107Q110 114 92 109L81 132 52 149 49 137 66 122 70 101Q54 91 66 70Z"/>
 <path fill="#3856aa" d="M79 75Q107 78 128 70L148 45 158 62 144 87 121 100 85 94Z" stroke="none"/>
 <path fill="#fcda64" d="M168 27 202 5 181 35Z"/>
 <path fill="#a88bf5" d="M151 25Q123 5 106 25L119 29Q101 31 99 52Q111 44 119 47L111 59Q128 69 135 46L139 35Z"/>
 <path d="M164 39q6 8 12 1M201 51l2 1" fill="none"/>
 <path fill="none" stroke="#fff" stroke-width="1.5" d="M73 87 103 76 119 92 143 73 154 50M103 76 109 97"/>
 ${[[73,87],[103,76],[119,92],[143,73],[154,50],[109,97],[36,61]].map(([x,y])=>star(x,y,6,'#fff2a1')).join('')}
 <path fill="#ffda71" d="M48 137 56 134 61 144 51 150ZM181 122 192 123 187 136 178 135Z"/>
 </g>`;
}
function stool(){
 const lift=raised()?15:0;
 return `<g stroke="#452339" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
 <path fill="#af563a" d="M78 80 55 143H69L92 91 125 97 143 140 154 139 140 80Z"/>
 <path fill="#ffbc60" d="M80 79 74 145 87 147 97 95 130 95 152 148 167 144 145 78Z"/>
 <path d="M84 120 148 120 133 111H96Z" fill="#d57f37"/>
 <path d="M97 86 97 55 123 55V86Z" fill="#9897a2"/>
 ${repeat(4,i=>`<path d="M98 ${62+i*6}l24-4" stroke-width="2"/>`)}
 ${at(0,-lift,1,`<path fill="#ffdc70" d="M60 51Q31 54 33 83T12 100L18 117Q54 120 51 87T75 73Z"/>
 <path fill="none" stroke="#89412a" stroke-width="2" stroke-dasharray="3 4" d="M20 101 26 116M33 87H50M37 67 53 74"/>
 <path fill="#bc283d" d="M50 52V67C51 84 168 84 169 65V51Z"/>
 <ellipse cx="109" cy="52" rx="60" ry="15" fill="#ed5042"/><path d="M63 51Q76 41 111 43" stroke="#fff6bb" stroke-width="4" fill="none"/>
 <path fill="#dd9c50" d="M144 62 153 35 146 20 161 25 174 16 174 30 205 45 201 58 177 56 163 75Z"/>
 <path d="M157 39 142 33M153 46 138 42M150 53 135 51" stroke="#ffca66" stroke-width="5"/>
 <circle cx="174" cy="39" r="2.8"/><path d="M188 49q6 5 13 2" fill="none"/>
 <path fill="#ffe9ad" opacity=".85" stroke="none" d="M138 65 166 56 170 67 142 75Z"/>`)}
 </g>`;
}
const pony=i=>[hardware,pudding,skyPony,stool][i](setting(i));

const rosette=(ink,petal)=>svg(90,110,`<g stroke="${ink}" stroke-width="2" stroke-linejoin="round">
 <path fill="${petal}" d="M25 51 9 101 27 93 34 107 49 59 58 108 68 93 84 99 66 49Z"/>
 ${repeat(14,i=>`<ellipse cx="45" cy="21" rx="10" ry="18" transform="rotate(${i*360/14} 45 42)" fill="${petal}"/>`)}
 <circle cx="45" cy="42" r="29" fill="#ffd46a"/><circle cx="45" cy="42" r="25" fill="#fff5c3" stroke-dasharray="2 3"/>
 <path fill="${ink}" d="M32 57Q42 52 38 41L32 46 27 40 36 31 35 25 43 29 49 24 48 30Q60 36 60 57Z"/>
 <circle cx="40" cy="35" r="1.7" fill="#fff" stroke="none"/></g>`);
const medal=()=>rosette('#213b7a','#549cef');
const allTried=()=>[0,1,2].every(checked);
const ring=i=>`<nav class="artRing" aria-label="No-Horse web ring">
 ${L(entries[(i+2)%3].id,'« prev')} ${L('artHub','No-Horse Web Ring')} ${L(entries[(i+1)%3].id,'next »')}
 </nav>`;
const pass=i=>checked(i)?
 `<div class="artPass"><b>ADMIT ONE</b> ${L('artRide',ridden()?'Back to the roundabout »':'Inside the prize tent »')}</div>`:'';
// Once the stool joins the show, its three admirers put up their own tributes.
function tribute(i){
 if(!entered())return '';
 const picture=[
  `<rect width="126" height="82" fill="#16293c"/>
   <g stroke="#11192f" stroke-width="2.5" stroke-linejoin="round">
    <path d="M37 39 28 65H41L48 39M74 39 81 65H95L87 39" fill="#bac6e1"/>
    <path d="M41 25Q40 6 55 15H69Q83 6 82 25L88 35H39Z" fill="#ffb05d"/>
    <circle cx="55" cy="23" r="1.5"/><circle cx="69" cy="23" r="1.5"/>
    <path d="M28 31H94V46H28Z" fill="#f35b50"/><path d="M63 37H83"/>
    ${[25,44,80,99].map(x=>`<circle cx="${x}" cy="65" r="10" fill="#696995"/><circle cx="${x}" cy="65" r="4" fill="#ffcb67"/>`).join('')}
   </g><path stroke="#8affc7" stroke-width="2" d="M5 30H22M8 37H25M2 44H19"/>`,
  `<rect width="126" height="82" fill="#ffe2c6"/>
   <g stroke="#86344b" stroke-width="2" stroke-linejoin="round">
    <ellipse cx="63" cy="66" rx="52" ry="12" fill="#fffdf3"/>
    ${[36,51,75,90].map((x,j)=>`<path d="M${x} 33l${j<2?-6:6} 30" stroke="#9e5537" stroke-width="11"/><path d="M${x} 33l${j<2?-6:6} 30" stroke="#edb16e" stroke-width="7"/>`).join('')}
    <path d="M27 29V41Q63 51 99 41V29Z" fill="#d94258"/><ellipse cx="63" cy="29" rx="36" ry="8" fill="#ff7c84"/>
    <path fill="#fffde3" d="M41 29Q39 20 52 21Q56 12 70 17Q85 17 86 29Z"/>
    <path d="M66 12Q66 5 74 3" fill="none"/><circle cx="63" cy="14" r="6" fill="#ef3348"/>
   </g>`,
  `<rect width="126" height="82" fill="#231c53"/>${stars(126,82,18)}
   <path d="M31 19 63 10 95 19 63 29 31 19 16 70M48 24 44 61M78 24 82 61M95 19 110 70" fill="none" stroke="#b09bfc" stroke-width="2"/>
   ${[[31,19],[63,10],[95,19],[63,29],[16,70],[48,24],[44,61],[78,24],[82,61],[110,70]].map(([x,y])=>star(x,y,7,'#fff89a')).join('')}`
 ][i];
 const caption=[
  'Old Reliable DX. Four-wheel drive. Dennis has his licence.',
  'Old Reliable in shortbread &amp; jam. I made a dozen and saved her two.',
  'i put her stool up in the sky. so she can see the whole ride.'
 ][i];
 const description=['A hamster driving a stool with four wheels.','A tiny jam stool on biscuit legs.','A stool drawn in stars.'][i];
 return `<div class="artTribute">${svg(126,82,picture,description)}<div>${L('artHub','Old Reliable Fan Club')}<br>${caption}</div></div>`;
}
const root='www.turnstile-club.net/show/';
const gallery=()=>`<div class="artFair">
 <div class="artDate">Bellwether Bay &nbsp; ✦ &nbsp; Internet Class &nbsp; ✦ &nbsp; August 2004</div>
 <header>${medal()}<h1><span>The No-Horse</span> Horse Show</h1>${rosette('#8f283c','#f77358')}</header>
 <p class="artRules">Make a pony out of <i>anything.</i> Actual horses must wait outside.</p>
 <div class="artLine"><span>${entered()?'~ Mum’s pony has a fan club! ~':'~ Meet the entries ~'}</span></div>
 <div class="artEntries${entered()?' artQuartet':''}">${entries.slice(0,count()).map(({id,name,by,tip},i)=>L(id,`
  <span class="artNumber">No. 0${i+1} &nbsp; / &nbsp; ${by}</span>
  <span class="artPhoto">${svg(240,172,`<ellipse cx="119" cy="153" rx="91" ry="9" fill="#523b7c" opacity=".14"/>${at(8,5,1,pony(i))}`)}
  ${allTried()||i===3?medal():''}</span>
  <strong>${name}</strong><span class="artTip">${i<3&&entered()?'New fan picture':i<3&&checked(i)?'✓ Tried it! Visit again':tip} »</span>`,'artEntry')).join('')}</div>
 ${ready()?`<div class="artFairPass">
  ${L('artRide',ridden()?'Ride the roundabout again »':'Your ticket to the prize tent »')}
  ${ridden()?' &nbsp; '+L('artLetter','A letter from Mum'):''}</div>`:
  '<p class="artInvitation">Try any entry for a ticket to the <b>prize tent!</b></p>'}
 ${allTried()?'<p class="artPrizeNote"><b>Judges’ decision</b> &nbsp; A dead heat. We had to cut up the blue ribbon.</p>':''}
 <div class="artFairFoot">Hosted by the Turnstile Club &nbsp; | &nbsp; ${L('directory','Bay directory')} · ${L('links','Link swaps')} · ${L('home','Low Tide')}</div>
 </div>`;
page('artHub',root,'The No-Horse Horse Show!','artShow',gallery,{tags:'art amateur competition pony web ring turnstile club carousel'});

function workbench(){
 const mode=setting(0), fast=mode===2;
 return `<div class="artLab">
  <header><span>CHIPDIP://</span> homebuilt division <b>v1.04</b></header>
  <div class="artLabBody">
  <h1>HAYWIRE <em>486</em></h1>
  <p>Dad said the old PC was taking up space. Now it takes up space <i>and</i> wins races.</p>
  <div class="artCRT">${svg(448,203,`
   ${repeat(12,i=>`<path d="M0 ${i*18}h448" stroke="#235164"/>`)}
   ${repeat(25,i=>`<path d="M${i*18} 0v203" stroke="#235164"/>`)}
   <path d="M0 181H448" stroke="#84eac8" stroke-width="2"/><path d="M0 186H448" stroke="#478889"/>
   ${fast?repeat(15,i=>`<path d="M${i*43%62} ${40+i*9} h${75+i*5%30}" stroke="${i%2?'#80ffaa':'#78a5dc'}" stroke-width="2"/>`):''}
   ${at(89,3,1.2,hardware(mode))}
   ${repeat(9,i=>`<rect x="395" y="${163-i*9}" width="29" height="6" fill="${i<(fast?9:3)?i>6?'#ff8b67':'#84ffa0':'#286379'}"/>`)}
   ${dots(3,29,25,11,3,'#6abfb3')}
   `,mode?fast?'A streamlined computer pony. A hamster with a red headband runs in the wheel inside.':'The case is open. A tiny hamster is powering the pony.':'A beige computer on wheels with a smiling green monitor for a head.')}
   <div><b>HAY-OS</b> &nbsp; ${fast?'66':'33'} MHz &nbsp; // &nbsp; ${fast?'OVERCLOCKED':'SYSTEM OK'}</div></div>
  <div class="artControls">${button('artHatch',mode?fast?'Back to 33 MHz':'Engage TURBO »':'Pop the side panel »')}
   ${mode?button('artHatch','Shut case','shut'):''}</div>
  ${result(!mode?'Power supply classified. No screwdrivers needed.':fast?'<b>66 MHz!</b> He ties that headband himself.':'<b>1 hamsterpower.</b> This is Dennis. He works for sunflower seeds.')}
  ${tribute(0)}${pass(0)}</div>${ring(0)}
 </div>`;
}
page('artBolt','www.shoalnet.net/~chipdip/haywire.htm','Haywire 486 // chipdip’s homebuilt division','artBench',workbench,{tags:'computer art horse show hamster'});

function dessert(){
 const mode=setting(1);
 const tray=`<ellipse cx="216" cy="166" rx="168" ry="27" fill="#ae7d85" opacity=".24"/>
 <g stroke="#54717c" stroke-width="2"><path fill="#a0c4c6" d="M47 154Q47 192 216 192T385 154Z"/><ellipse cx="216" cy="154" rx="169" ry="26" fill="#faf7e2"/>
 <ellipse cx="216" cy="154" rx="142" ry="17" fill="#ffdaca" stroke="#e69572"/></g>`;
 const lid=`<g stroke="#536573" stroke-width="3">
 <path d="M204 37V22H228V37" fill="#93b9bd"/><ellipse cx="216" cy="20" rx="22" ry="9" fill="#e1f3ea"/>
 <path d="M62 149Q74 34 216 32Q356 34 370 149Q230 184 62 149Z" fill="#87a9b5"/>
 <path d="M65 143Q81 33 216 33Q273 36 306 61Q253 47 258 155Q171 164 65 143Z" stroke="none" fill="#c6dee1"/>
 <path d="M103 128Q120 62 186 52M125 127Q141 87 160 83" fill="none" stroke="#fffbea" stroke-width="11" stroke-linecap="round"/>
 <path d="M290 68Q323 81 334 132" fill="none" stroke="#587585" stroke-width="6" stroke-linecap="round"/>
 <path d="M60 142Q199 170 372 142L378 156Q213 188 54 156Z" fill="#eaf4e9"/></g>`;
 const notes=['She’s been in the icebox since Thursday.','Strawberry. Serves eight. Or, if you get attached, none.','Lime. Those are bits of pear. My husband thought they were teeth.','Grape. She has won the purple division three years running.'];
 return `<div class="artRecipe">
  <div class="artKitchenHead">❧ &nbsp; Auntie Flo’s Recipe Exchange &nbsp; ❧</div>
  <h1>Pudding Cup</h1>
  <p><i>A cold supper centrepiece</i> &nbsp; · &nbsp; <b>Difficulty</b> &nbsp; Quite.</p>
  <div class="artTray">${svg(432,204,`${tray}${mode?at(99,4,1.05,pudding(mode)):lid}
   ${star(69,52,10,'#da5974')}${star(361,75,8,'#da5974')}${star(377,55,5,'#da5974')}`,
   mode?jellyFlavours[mode-1][0]+' jelly pony with a piped cream mane and a cherry on top.':'A polished silver dome on a platter.')}</div>
  <div class="artControls">${mode?jellyFlavours.map(([name],i)=>mode===i+1?`<b class="artFlavour">✓ ${name}</b>`:button('artSpoon',name,i+1)).join(''):button('artSpoon','Lift the lid!',1)}</div>
  ${result(notes[mode])}
  <p class="artKitchenNote">${mode?button('artSpoon','Put the lid back',0)+' &nbsp; · &nbsp; ':''}More sweets at ${L('bakery','Taffy’s Bakery')}</p>
  ${tribute(1)}${pass(1)}
  ${ring(1)}
 </div>`;
}
page('artJelly','www.flos-recipebox.net/cold/pony.html','Pudding Cup · Auntie Flo’s Recipe Exchange','artKitchen',dessert,{tags:'dessert art horse show recipe jelly'});

// The decoder passes only the print’s red channel. The red scribbles really do disappear.
function decoder(mode){
 if(mode===2)return svg(440,201,`<rect width="440" height="201" fill="#182255"/>${stars(440,201,87)}
   <path d="M0 164Q65 115 148 171T340 147T440 176V202H0" fill="#37327b"/>
   <path d="M0 181Q83 137 171 182T335 179T440 167V202H0" fill="#6652af"/>
   <path fill="#ffe894" d="M220 137a27 27 0 1 0 32 31q-33 9-32-31Z"/>
   <path d="M205 160q3 5 7 0M209 170q6 8 13 1" stroke="#573773" stroke-width="2" fill="none"/>
   ${at(88,5,1.2,skyPony())}`,'A blue pony with a comet tail, a golden horn and a constellation on her back leaps over the moon.');
 const film=mode===1;
 return svg(440,201,`<defs><filter id="artRuby" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="1 0 0 0 0  .75 0 0 0 0  .61 0 0 0 0  0 0 0 1 0"/>
 </filter></defs>
 <g${film?' filter="url(#artRuby)"':''}>
 <path fill="#fff9ee" d="M0 0H440V201H0Z"/>
 ${at(88,5,1.2,`<g fill="none" stroke="#44b7d3" stroke-width="3.3" stroke-linejoin="round">
  <path d="M63 74Q46 27 9 44L23 53 3 61Q22 75 43 70Q24 75 16 93Q54 96 63 74Q79 55 110 64Q130 70 138 37L141 14 155 24 168 27 202 5 181 35 213 46 206 61 169 58Q163 94 143 100L158 119 188 123 184 135 148 133 122 107Q110 114 92 109L81 132 52 149 49 137 66 122 70 101Q54 91 63 74Z"/>
  <path d="M66 98 56 113 26 121 33 131 68 126 86 108M150 91 169 89 189 109 197 99 178 76 163 75M165 38q6 8 12 1M73 87 103 76 119 92 143 73 154 50M103 76 109 97"/></g>
  ${[[73,87],[103,76],[119,92],[143,73],[154,50],[109,97],[36,61]].map(([x,y])=>star(x,y,7,'#44b7d3')).join('')}`)}
 ${repeat(26,i=>star((i*71)%440,(i*53)%201,3+i%6,'#66c4de'))}
 <g class="artRedInk" fill="none" stroke-linejoin="round">${repeat(82,i=>{
  const x=i*157%476-18,y=i*113%231-15;
  return `<path d="M${x-54} ${y-32} q51 103 89 24l-32 44 61-28-63-24 31 63" transform="rotate(${i*61%360} ${x} ${y})" stroke="${['#ff7379','#ff9e74','#ff545e'][i%3]}" stroke-width="${2+i%3}"/>`;
 })}</g></g>`,film?'Through red film, the scribbles vanish and a leaping unicorn appears.':'Tangled red and blue lines on a decoder card. There is something hidden in the lines.');
}
function night(){
 const mode=setting(2);
 return `<div class="artObservatory">
  <div class="artOrbit">✩ &nbsp; o r b i t _ g i r l ’ s &nbsp; sky club &nbsp; ✩</div>
  <h1>Moon Hopper</h1>
  <p>i made a secret constellation. you need the red plastic from a pair of 3-D glasses.</p>
  <div class="artLightbox${mode===1?' artRed':''}">${decoder(mode)}</div>
  <div class="artControls">${button('artLens',mode===1?'Show her in the sky »':mode===2?'Shuffle the lines back':'Slide red film over it »')}</div>
  ${result(mode===1?'see her? the red lines disappear. those six stars are her saddle.':mode===2?'she jumps over the moon. the cow hates this.':'i saved you a piece. mind the sharp corner.')}
  ${tribute(2)}${pass(2)}${ring(2)}
 </div>`;
}
page('artStar','members.starspun.net/orbit_girl/redfilm.htm','Moon Hopper ✩ orbit_girl’s sky club','artSky',night,{tags:'decoder optical toy constellation art horse show'});

function mum(i){
 const y=i===3?(raised()?28:43):i===0?57:65;
 return at(103,y,1,`<g stroke="#33223c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
 <path fill="#233966" d="M-14-2Q-13 9 5 7L13 34 31 34Q31 27 23 26L21 5Q19-9 5-10Z"/>
 <path d="M11 28 23 27" stroke="#fff1cb" stroke-width="3"/>
 <path fill="#d94b46" d="M-15-1Q-19-24-9-33Q3-41 13-27L17-9Q6 1-15-1Z"/>
 <path fill="#ff7052" d="M8-24 19-17 30-22 32-13 18-8 9-12"/>
 <circle cx="33" cy="-18" r="4" fill="#ffdbad"/>
 ${holdingOn()?`<path fill="#ff7052" d="M-11-24-6-8 26-4 29-12 3-16-3-24"/>
 <circle cx="30" cy="-8" r="5" fill="#ffdbad"/>`:
 `<path fill="#ffdbad" d="M-18-27-33-39-29-49-25-47-24-40-14-34Z"/>
 <path d="M-35-42-38-47M-33-44-35-51M-31-45-31-52" stroke="#ffdbad" stroke-width="3"/>
 <path fill="#ff7052" d="M-10-14-30-33-23-40-8-29"/>`}
 <circle cx="-16" cy="-55" r="9" fill="#fff1da"/>
 <path fill="#ffdbad" d="M-13-52Q-11-67 9-60Q20-57 18-46L23-41 19-39Q18-29 5-30Q-12-29-13-52Z"/>
 <path fill="#fff1da" d="M-10-35Q-25-58-8-65Q4-71 17-62L19-55Q12-52 6-57Q2-45-6-44L-7-36Z"/>
 <path d="M-6-45 3-46M14-47 20-48" fill="none" stroke-width="2"/>
 <circle cx="9" cy="-46" r="5.8" fill="#ffebbc" stroke-width="1.8"/>
 <circle cx="10" cy="-46" r="1.6" stroke="none" fill="#2f2641"/>
 <circle cx="-6" cy="-37" r="3" fill="#ffdc51" stroke-width="1"/>
 <path d="M8-37q4 4 9 1" stroke-width="1.7" fill="none"/>
 <path d="M-11-34 7-30 4-24-12-27-27-22-25-28-38-29-28-34Z" fill="#ffe17f"/>
 </g>`);
}
function canopy(){
 const stripe=['#dd4753','#fff1b1','#dc4756','#ffdb95'];
 return `<g stroke="#6b293e" stroke-width="2" stroke-linejoin="round">
 <path d="M360 37V4" stroke="#ffc965" stroke-width="4"/><path fill="#f95355" d="M360 6Q376 1 400 14L361 22Z"/>
 <circle cx="360" cy="33" r="8" fill="#ffdb6b"/>
 ${repeat(14,i=>{
  const x=38+46*i;
  return `<path d="M360 34 Q${(x+360)/2} 88 ${x} 102H${x+46}Q${(x+406)/2} 88 360 34Z" fill="${stripe[i%4]}" stroke-width="1.2"/>`;
 })}
 <path d="M36 97H684V111H36Z" fill="#d99030"/><path d="M37 99H683" stroke="#ffef82" stroke-width="3"/>
 ${repeat(14,i=>at(38+i*46,109,1,`<path d="M0 0H46V8Q23 40 0 8Z" fill="${i%2?'#a2324a':'#286273'}"/><path d="M1 6Q23 34 45 6" fill="none" stroke="#ffd55c" stroke-width="3"/>${star(23,9,7,'#fff5b4')}`))}
 <path d="M321 67Q328 56 342 55Q360 38 378 55Q392 56 399 67L392 82H328Z" fill="#268187" stroke="#ffcd55" stroke-width="4"/>
 <path d="M339 65 344 71 353 66 360 73 368 66 378 72 382 65" fill="none" stroke="#ffefb5" stroke-width="3"/>
 </g>`;
}
function ridePicture(){
 const current=mount(), n=count(), first=(current||ticket())-1;
 const bulbs=current?'#fffbab':'#dab173';
 const stalls=n===3?[[147,165,.79],[360,158,1],[573,165,.79]]:[[108,183,.6],[270,175,.86],[454,171,.71],[612,183,.6]];
 const pier=repeat(27,i=>{
  const y=188+(i*i*3+i*11)%33,x=i*28-9;
  return `<path fill="${i%2?'#3c3972':'#343263'}" d="M${x} 234V${y}l14-10 15 10V234Z"/>
   <path fill="#ffce96" opacity="${i%3?'.86':'.3'}" d="M${x+4} ${y+5}h4v6h-4Zm10 0h4v6h-4Z"/>`;
 });
 const row=stalls.map(([x,y,s],index)=>{
  const which=(first+index+n-1)%n;
  const up=current&&index!==1?((which%2)*2-1)*9:0;
  return `<path d="M${x+20} 104v201" stroke="#733753" stroke-width="11"/><path d="M${x+20} 105v201" stroke="#f3a957" stroke-width="7"/>
   <path d="M${x+19} 108v198" stroke="#ffefaf" stroke-width="2"/>
   <ellipse cx="${x}" cy="${index===1?310:295}" rx="${97*s}" ry="7" fill="#7b374c" opacity=".58"/>
   ${at(x-s*112,y+up,s,pony(which)+(current&&index===1?mum(which):''))}`;
 }).join('');
 const names=entries.slice(0,n).map(e=>e.name).join(', ');
 return svg(720,362,`<defs><linearGradient id="artDusk" x1="0" x2="0" y1="0" y2="1">
 <stop stop-color="#16174f"/><stop offset=".36" stop-color="#6e529a"/><stop offset=".78" stop-color="#fd9485"/><stop offset="1" stop-color="#ffe2a3"/></linearGradient></defs>
 <rect width="720" height="232" fill="url(#artDusk)"/>${stars(720,147,59)}
 <path fill="#ffedac" d="M81 22a24 24 0 1 0 28 32A27 27 0 0 1 81 22Z"/>
 <path fill="#fca197" opacity=".76" d="M0 162h120l-27-4-10-9-9 3-15-15-11-3-18 17H0ZM720 153h-107l24-14 15 2 21-18 15 2 11 11 21 3Z"/>
 ${pier}<path fill="#2c467b" d="M0 229H720V362H0Z"/>
 ${repeat(57,i=>`<path d="M${(i*67)%738-20} ${233+i*7%127}h${9+i*17%44}" stroke="${['#6994ba','#ffc298','#957fb8'][i%3]}" stroke-width="${i%2+1}"/>`)}
 <path fill="#181937" d="M0 328h720v34H0Z"/><path stroke="#b26265" stroke-width="4" d="M0 327H720"/>
 <path fill="#8f384a" stroke="#542449" stroke-width="3" d="M305 113H415L398 165V266L421 292H299L322 266V165Z"/>
 <path fill="#2e6267" stroke="#f9c561" stroke-width="4" d="M328 124H392V270H328Z"/>
 ${repeat(5,i=>star(360,150+i*25,10,'#ffc450'))}
 <path d="M89 118v174M631 118v174" stroke="#633657" stroke-width="10"/>
 <path d="M89 118v174M631 118v174" stroke="#f1b85a" stroke-width="5"/>
 <path d="M38 295H682V334L656 346H64L38 334Z" fill="#952e48" stroke="#481b41" stroke-width="3"/>
 <ellipse cx="360" cy="298" rx="322" ry="23" fill="#d98b60" stroke="#783848" stroke-width="3"/>
 <path d="M38 304Q360 353 682 304M63 343H657" fill="none" stroke="#ffcf67" stroke-width="6"/>
 ${repeat(30,i=>`<circle cx="${70+i*20}" cy="334" r="4" fill="${bulbs}"/>`)}
 ${row}${canopy()}${dots(43,45,104,15,3.8,bulbs)}
 ${current?[[120,137],[590,149],[33,189],[668,146],[481,36],[219,40],[480,296]].map(([x,y])=>star(x,y,9,'#fff7b1')).join(''):''}
 `,(current?'The bulbs light up. A woman in a yellow scarf '+(holdingOn()?'holds on with both hands on ':'waves from ')+entries[first].name+'. ':'A striped roundabout at sunset on the pier. ')+'The mounts are '+names+'.');
}
const locked=()=>`<div class="artClosed"><h1>The gate’s shut.</h1><p>${ready()?L('artRide','Give Mum a turn first »'):L('artHub','Try a pony at the No-Horse Horse Show »')}</p></div>`;
function carousel(){
 if(!ready())return locked();
 const current=mount(), next=current?current%count():ticket()-1;
 const reports=['“I’d trust that little fellow with the steering.”','“I can smell the strawberries from here.”','“We’re higher than the clock tower!”','“Goodness. I never knew it could do that.”'];
 if(setting(1)===2)reports[1]='“I’m taking that lime one home.”';
 if(setting(1)===3)reports[1]='“Grape! Matches my good coat.”';
 return `<div class="artPier">
  <div class="artLights">· ✦ · &nbsp; THE TURNSTILE CLUB PRESENTS &nbsp; · ✦ ·</div>
  <h1>One ride for Mum</h1>
  <p>For thirty summers Mum took tickets at the pier roundabout. I asked which horse she used to ride. “Me? I had the stool.”</p>
  <p>So we made her one she can ride in her slippers.</p>
  <div class="artCarousel">${ridePicture()}</div>
  <div class="artControls">${button('artCrank',(current?'Another turn on ':'Give Mum a ride on ')+entries[next].name+' »')}</div>
  ${result(current?`<p><b>${entries[current-1].name}</b> &nbsp; ${reports[current-1]}</p>${L('artLetter','✉ A message from Mum »','artLetterLink')}`:'The other two ponies are ready for a turn, too.')}
  <div class="artPierNav">${L('artHub','« Back to the show')} &nbsp; · &nbsp; ${L('cam','The real pier')}</div>
 </div>`;
}
page('artRide',root+'prize.htm','One ride for Mum · The Turnstile Club','artTent',carousel,{requires:ready});
const clip=svg(34,40,'<path d="M15 27 26 12Q30 4 22 4Q19 4 16 8L5 24Q-2 36 10 37Q16 38 20 31L31 15M11 21 18 11Q22 6 24 10L13 26Q8 31 7 28" stroke="#31518a" stroke-width="3" stroke-linecap="round" fill="none"/>');
page('artLetter',root+'thanks.htm','Re: your roundabout · a letter from Mum','artPostbox',()=>!ridden()?locked():`
 <div class="artMail">
  <h1>✉ &nbsp; Re: your roundabout</h1>
  <div class="artHeaders"><b>From</b><span>Mum &lt;ticketlady@shoalnet.net&gt;</span>
   <b>To</b><span>The Pony Committee</span><b>Sent</b><span>Fri, 27 Aug 2004, 9:42 PM</span></div>
  <div class="artLetterBody">
   <p>Dear all,</p><p>I forgot to wave the first time round. I was looking for myself in the ticket box.</p>
   <p>You could always tell which little ones were on their first ride. They held on with both hands.</p>
   <p>I had both hands on the edge of the desk.</p>
   <p>Love,<br>Mum</p>
   <p>P.S. Am I too late for the show? I did this with the mouse.</p>
  </div>
  <div class="artAttachment">${L('artStool',clip+'<span><b>BESTSEAT.BMP</b><br>Open Mum’s drawing »</span>')}</div>
  <div class="artMailLinks">${L('artRide','« The roundabout')} · ${L('artHub','The horse show')}</div>
 </div>`,{requires:ridden});
function fourth(){
 if(!ridden())return locked();
 return `<div class="artDrawing">
  <div class="artFilename">BESTSEAT.BMP &nbsp;·&nbsp; 16 colours</div>
  <div class="artSheet">
   <h1>Old Reliable</h1>
   <div class="artPic">${svg(360,175,`<path d="M32 155Q51 142 73 152T123 151T198 153T304 149T339 153" fill="none" stroke="#a9c146" stroke-width="4"/>
    ${at(60,-1,1.06,stool())}
    ${[[54,63],[38,97],[278,37],[305,105],[286,119]].map(([x,y])=>star(x,y,9,'#ee9b16')).join('')}
    <path d="M280 77V45L304 68 294 69 301 82 293 86 286 73Z" fill="#fff" stroke="#2b2941" stroke-width="2"/>
   `,'Mum’s red ticket stool with a cardboard pony head and a tail made of tickets. The seat is '+(raised()?'raised.':'lowered.'))}
   ${entered()?medal():''}</div>
   <p>Four good legs. A tail of spare tickets.<br>He only knows one trick.</p>
   ${button('artTwist',raised()?'Twist the seat down ↶':'Twist the seat up ↷')}
   ${result(entered()?'Entry No. 04 &nbsp; ✦ &nbsp; First prize, working ponies.':raised()?'“Just high enough to see over the counter.”':'“We started work on the very same day.”')}
  </div>
  <div class="artAdmit">${entered()?L('artRide','See Old Reliable on the roundabout »'):button('artAdmit','Enter him in the show for Mum »')}</div>
  <div class="artMailLinks">${L('artLetter','« Her letter')} · ${L('artHub',entered()?'Her new fan club!':'See all entries')}</div>
 </div>`;
}
page('artStool',root+'bestseat.bmp','BESTSEAT.BMP · Old Reliable','artPaint',fourth,{requires:ridden,unlisted:true});
})();

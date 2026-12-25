'use strict';
// All the scenery is drawn in market coordinates, 800 by 340.
function nightMarket(){
 let seed=105;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const star=(x,y,r,c='#ffe5a0')=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${r})" d="M0 -1Q.08 -.08 .75 0Q.08 .08 0 1Q-.08 .08 -.75 0Q-.08 -.08 0 -1"/>`;
 const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#fire)"/>`;
 const lights=(left,right,y,sag,num)=>`<path d="M${left} ${y}q${(right-left)/2} ${sag*2} ${right-left} 0" fill="none" stroke="#17142c" stroke-width="2"/>`+repeat(num,i=>{
 const t=(i+.5)/num,x=left+t*(right-left),h=y+4*sag*t*(1-t);
 return `<path stroke="#17142c" stroke-width="2" d="M${x} ${h}v7"/>${glow(x,h+7,15)}<ellipse fill="${i%3?'#ffe9a1':'#ff9670'}" cx="${x}" cy="${h+7}" rx="2.8" ry="4"/>`
 });
 const roof=(x,y,w,c)=>`<path fill="${c}" d="M${x-w} ${y}q${w*.84} -5 ${w} -${w*.72}q${w*.23} ${w*.64} ${w} ${w*.72}l-9 5h-${w*2-18}z"/>`;
 function pagoda(x,y,w,c){
 return `<path d="M${x} ${y+15}v-${w+16}" stroke="${c}" stroke-width="2"/>`+repeat(3,j=>{
 const h=y+j*27,r=w+j*7;
 return `<rect x="${x-r*.68}" y="${h}" width="${r*1.36}" height="95" fill="${c}"/>`+repeat(5,k=>`<rect x="${x+(k-2)*r*.23-2}" y="${h+6}" width="4" height="10" opacity="${.22+rand()*.63}" fill="#ffbf6e"/>`)+roof(x,h,r,c)
 });
 }
 function stall(right){
 const a=right?'#398694':'#b0495b',b=right?'#86c7ac':'#f58b68',d=right?'#235567':'#763752';
 return `<g transform="${right?'translate(800 2) scale(-1 1)':'translate(0 0)'}">
 <rect x="-20" y="146" width="209" height="185" fill="#281931"/>
 <rect x="7" y="169" width="174" height="119" fill="url(#shop)"/>
 ${repeat(3,j=>`<path d="M${j*82+5} 155v148" stroke="#361f37" stroke-width="11"/><path d="M${j*82+8} 157v119" stroke="#a8544c" stroke-width="2"/>`)}
 ${repeat(6,i=>`<path fill="${i%2?a:d}" d="M${-17+i*27} 87h27l${(i+1)*9} 71h-36z"/><path fill="${i%2?b:a}" stroke="${d}" stroke-width="1" d="M${-17+i*36} 157h36v12q-19 27-36 0z"/><path fill="none" stroke="#ffce7e" stroke-width="2" d="M${-17+i*36} 166q18 24 36 0"/>`)}
 <path fill="${d}" d="M-19 88Q58 87 81 53Q100 77 146 86L151 92H-19Z"/>
 <path fill="none" stroke="#ffcc78" stroke-width="3" d="M-10 91H146M-9 156h209"/>
 <path stroke="#fabc62" stroke-width="3" d="M81 63V27"/><path fill="${b}" d="M81 26l41 5-10 7 11 8-42-4z"/>
 ${star(96,36,7)}
 ${repeat(5,i=>`<path d="M${i*35+15} 179v${i%2?11:7}" stroke="#e49a4b"/>${glow(i*35+15,189,22)}<circle cx="${i*35+15}" cy="189" r="3" fill="#ffe998"/>`)}
 <path stroke="#36192e" stroke-width="2" d="M27 169v35M153 168v39"/>
 ${[27,153].map(x=>`<g transform="translate(${x} 215)">${glow(0,0,45)}<rect x="-9" y="-19" width="18" height="37" fill="#452239"/><rect x="-14" y="-15" width="28" height="30" rx="8" fill="#fc804e"/><ellipse rx="9" ry="15" fill="#ffd06a"/>${star(0,0,9,'#fff6b8')}<path stroke="#ffbb5a" stroke-width="2" d="M0 17v12"/></g>`).join('')}
 <g transform="translate(85 233) scale(.92)">${merchant(right)}</g>
 <path fill="#43263d" d="M-10 273H195L227 345H-10Z"/><path fill="${d}" d="M-10 286h193l19 60H-10z"/><path stroke="#e19853" stroke-width="3" d="M0 280H197"/>
 ${repeat(6,i=>star(i*33+5,302,9,b))}
 ${repeat(4,j=>{let x=[9,40,137,168][j],h=16+rand()*18;return `<g transform="translate(${x} 273)"><path fill="${['#9d5492','#5ebdb6','#e66b71','#f68e5e'][j]}" stroke="#381e39" stroke-width="2" d="M-10 0Q-16 -${h*.8} -5 -${h*.8}v-8h10v8Q16 -${h*.8} 10 0Z"/><path stroke="#ffc28a" stroke-width="4" d="M-7 -${h*.8+7}h14"/>${star(-1,-10,6)}</g>`})}
 </g>`
 }
 let s=`<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#132449"/><stop offset=".34" stop-color="#374577"/><stop offset=".64" stop-color="#a46489"/><stop offset=".8" stop-color="#feaa79"/><stop offset="1" stop-color="#361e41"/></linearGradient>
 <radialGradient id="fire"><stop stop-color="#ffe89a" stop-opacity=".85"/><stop offset=".44" stop-color="#ffbb5b" stop-opacity=".33"/><stop offset="1" stop-color="#ff922d" stop-opacity="0"/></radialGradient>
 <radialGradient id="moon"><stop stop-color="#fffad1"/><stop offset="1" stop-color="#f8cb86"/></radialGradient>
 <radialGradient id="shop"><stop stop-color="#d37950"/><stop offset="1" stop-color="#3b1b38"/></radialGradient>
 <linearGradient id="road" x2="0" y2="1"><stop stop-color="#ac6571"/><stop offset=".6" stop-color="#4f3d63"/><stop offset="1" stop-color="#191a38"/></linearGradient>
 </defs><rect width="800" height="340" fill="url(#sky)"/>
 ${repeat(170,i=>{let x=rand()*800,y=rand()*212;return i%9? `<circle cx="${x}" cy="${y}" r="${rand()*1.25}" fill="#fff5c3" opacity="${rand()*.6+.3}"/>`:star(x,y,rand()*6+2)})}
 <g fill="#e2bbbe" opacity=".18">${repeat(18,i=>`<path transform="translate(${rand()*840-100} ${65+rand()*135}) scale(${rand()+.4})" d="M0 0q25 -5 47 -4q24 -12 47 -4l37 4 22 4z"/>`)}</g>
 ${glow(400,135,174)}<circle cx="400" cy="135" r="75" fill="url(#moon)"/>
 <g stroke="#ffe2a5" fill="none" opacity=".6"><circle cx="400" cy="135" r="81"/><circle cx="400" cy="135" r="87" stroke-dasharray="1 9" stroke-width="3"/></g>
 <path fill="#524775" d="M0 189L70 133L148 180L252 130L320 194L355 181L400 223L504 169L548 187L687 113L800 122V300H0Z"/>
 ${pagoda(176,125,34,'#34355b')}${pagoda(615,119,38,'#34355b')}
 ${repeat(21,k=>{let x=k*40,y=192+rand()*32;return `<rect x="${x-25}" y="${y}" width="50" height="91" fill="#332e52"/>${roof(x,y,33,'#292744')}${repeat(4,j=>`<rect x="${x-16+j*10}" y="${y+9}" width="4" height="13" fill="#ffc47e" opacity="${.25+rand()*.7}"/>`)}`})}
 <rect y="250" width="800" height="90" fill="url(#road)"/>
 ${repeat(105,()=>`<ellipse cx="${rand()*800}" cy="${250+rand()*90}" rx="${rand()*26}" ry="${rand()*2}" fill="${rand()<.4?'#fabe81':'#191a33'}" opacity=".32"/>`)}
 ${[false,true].map(right=>`<g transform="${right?'translate(800 0) scale(-1 1)':''}">${repeat(5,j=>{let x=330-j*42,y=230-j*10;return `<g transform="translate(${x} ${y}) scale(${.55+j*.25})"><rect y="2" x="-35" width="70" height="54" fill="#422445"/><rect y="6" x="-29" width="58" height="30" fill="#cd6b58"/><path fill="${j%2?'#86405b':'#31607a'}" d="M-46 6l12 -24h62L46 6z"/><path stroke="#ffce71" stroke-width="3" d="M-46 6h92M-35 36h70"/>${glow(0,20,35)}${repeat(4,k=>`<circle cx="${k*14-21}" cy="20" r="4" fill="#ffdf91"/>`)}</g>`})}</g>`).join('')}
 ${lights(146,376,193,35,10)}${lights(424,654,193,35,10)}
 ${stall(false)}${stall(true)}
 ${lights(-8,808,-14,57,20)}
 <path d="M-4 0Q400 125 804 0M248 53V88M552 53V88" fill="none" stroke="#19172d" stroke-width="3"/>
 ${[248,552].map(x=>`<circle cx="${x}" cy="54" r="5" stroke="#ffc984" stroke-width="2" fill="#34233a"/>`).join('')}
 ${repeat(31,i=>`<g class="spark" style="animation-delay:-${rand()*5}s">${star(160+rand()*480,50+rand()*213,rand()*5+1)}</g>`)}`;
 $('scene').innerHTML=svg('0 0 800 340',s).replace('<svg','<svg preserveAspectRatio="none"');
}
function merchant(owl){
 const half=owl?`<path fill="#80534a" d="M0 -26Q21 -20 36 -36L32 -3Q38 35 0 33Z"/><ellipse cx="14" cy="-2" rx="18" ry="22" fill="#ffce8b"/><circle cx="14" cy="-2" r="12" fill="#3c2540" stroke="#ffe7a4" stroke-width="2"/><circle cx="11" cy="-4" r="4" fill="#ffecc6"/><path fill="#a96c48" d="M1 22l6 8 7-8-7 4zm13 -5 6 8 6-8-6 4z"/>`:`<path fill="#1e2238" d="M0 -23L12 -21L31 -35L32 -8Q40 22 0 24Z"/><path fill="#d77b76" d="M18 -21L28 -29V-14Z"/><ellipse cx="15" cy="-4" rx="8" ry="10" fill="#ffcf71"/><ellipse cx="14" cy="-5" rx="3.5" ry="8" fill="#332038"/><circle cx="16" cy="-9" r="2" fill="#fff"/><path stroke="#f7cf9f" stroke-linecap="round" fill="none" stroke-width="1.5" d="M0 9Q6 16 11 8M23 4l16 -5M23 8l17 3M22 11l14 7"/>`;
 return `<ellipse cy="28" rx="32" ry="22" fill="${owl?'#5c3b4e':'#c44c5a'}"/>${half}<g transform="scale(-1 1)">${half}</g><path fill="${owl?'#efa246':'#ff9491'}" d="M-5 4H5L0 ${owl?15:9}Z"/>${owl?'<path d="M-18 -26Q-11 -52 13 -34L23 -21Z" fill="#3a6e77" stroke="#f4ba65" stroke-width="2"/>':'<path d="M-20 21Q0 29 20 21" stroke="#fcb344" stroke-width="4" fill="none"/><circle cy="29" r="7" fill="#ffe3a2"/><path d="M-9 -21L0 -12L9 -21Z" fill="#df785a"/>'}`;
}

function moth(i){
 const [,,,a,b]=species[i],ink=['#512b34','#632b50','#164a55','#4d2443','#392f64','#173f59'][i],
 ivory=['#fff1a0','#ffe3cc','#eeffc1','#ffd2aa','#ffe4f9','#c6ffeb'][i];
 const upper=[
 'M2 5Q-4 -21 29 -32Q49 -38 68 -35Q66 -6 49 6Q30 19 2 5Z',
 'M2 6Q-1 -13 20 -29Q43 -43 65 -26Q79 -15 54 1Q36 16 2 6Z',
 'M3 5Q0 -18 25 -26Q52 -29 70 -42Q65 -10 53 3Q36 16 3 5Z',
 'M2 5Q5 -20 17 -26L32 -24L43 -36L50 -32L70 -37L61 -16L65 -8L49 -3L47 5Q28 17 2 5Z',
 'M1 4Q-4 -20 37 -41Q45 -33 57 -32Q53 -28 68 -22Q63 -2 41 6Q28 12 1 4Z',
 'M3 6Q-1 -16 21 -27Q37 -36 66 -32L69 -19L61 -14L61 -8L54 -6Q49 12 3 6Z'
 ][i];
 const lower=[
 'M2 -1Q35 -14 48 11Q58 30 33 37Q8 40 2 -1Z',
 'M2 -1Q43 -15 49 16Q53 28 40 35Q32 37 25 32Q14 39 7 28Z',
 'M2 0Q42 -18 47 15Q43 30 31 30Q18 33 35 50Q17 50 10 28Z',
 'M2 0L45 2L52 20L43 18L41 31L31 28L24 42L11 32Z',
 'M1 0Q54 -10 48 20Q44 32 31 29Q21 27 25 45Q8 36 1 0Z',
 'M1 1Q26 -7 49 9L46 24L38 24L36 33L26 32L19 40Q7 34 1 1Z'
 ][i];
 const line=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 const gem=(x,y,r,c)=>`<path transform="translate(${x} ${y}) scale(${r})" fill="${c}" d="M0 -1Q.1 -.12 .77 0Q.1 .12 0 1Q-.1 .12 -.77 0Q-.1 -.12 0 -1"/>`;
 const spot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const markings=[
 `<path fill="${b}" d="M6 -3L20 -23L19 -9L29 -9L17 4Z"/>${spot(42,-13,12,b)}${spot(42,-13,8,ivory)}${spot(42,-13,5,ink)}${gem(42,-13,4,a)}`,
 `<path fill="${ivory}" d="M8 -3Q18 -21 36 -26Q34 -9 8 -3Z"/>${line('M16 5Q39 0 42 -26',b,4)}${spot(51,-16,7,b)}${spot(53,-18,4,ivory)}${gem(24,-13,6,b)}`,
 `<path fill="${b}" d="M5 2Q27 -25 56 -27Q40 -23 29 -3Q21 5 5 2"/>${spot(37,-15,8,ivory)}${spot(39,-16,5,ink)}${spot(41,-17,2,ivory)}${line('M12 5Q41 7 61 -26',ivory,2)}`,
 `<path d="M6 4L20 -22L23 -14L37 -18L45 -28L44 -8L32 -1L28 -7L17 5Z" fill="${b}"/><path fill="${ivory}" d="M14 -1L24 -12L28 -8L39 -15L31 -4L24 -7Z"/>${gem(51,-17,8,ivory)}`,
 `<path d="M35 -30A13 13 0 1 0 47 -10A15 15 0 0 1 35 -30Z" fill="${ivory}"/>${gem(43,-20,7,b)}${gem(16,-9,4,ivory)}${gem(50,-10,4,ivory)}${spot(23,-22,2,b)}`,
 `<path fill="${b}" d="M7 2L25 -23L37 -26L28 -11L53 -25L43 -10L33 -5L22 -8L18 3Z"/><path d="M14 0L26 -18L23 -7L32 -4L21 -4Z" fill="${ivory}"/>${gem(47,-19,8,ivory)}`
 ][i];
 const half=`
 <path d="${lower}" stroke="${ink}" stroke-width="2.4" fill="${b}"/>
 <path d="${lower}" transform="scale(.86 .8)" fill="${a}"/>
 ${line('M6 5Q10 19 24 28M40 11Q38 27 26 28',b,1.8)}
 ${spot(26,18,8,ink)}${spot(26,18,5,i%2?ivory:b)}${gem(26,18,4,i%2?b:ivory)}
 ${spot(15,13,1.4,ivory)}${spot(39,14,1.7,ivory)}
 <path fill="${b}" stroke="${ink}" stroke-width="2.4" d="${upper}"/>
 <path d="${upper}" fill="${a}" transform="scale(.87 .88)"/>
 ${line('M5 1Q17 -4 30 -21M10 1L41 -4M16 -8L19 -20',b,1)}
 ${markings}
 ${line('M7 4Q27 14 48 2',ink,2)}
 ${spot(55,-6,1.6,ivory)}${spot(59,-12,1.4,ivory)}${spot(61,-18,1.6,ivory)}
 ${line('M1 -10Q4 -28 18 -38',ink,2.6)}${line('M2 -10Q5 -28 18 -38',ivory,1)}
 ${line('M6 -24L6 -30M9 -28L10 -35M12 -32L14 -38',ink,1.5)}${spot(18,-38,1.8,ivory)}`;
 return svg('-75 -46 150 100',`<g stroke-linejoin="round"><g class="wing">${half}</g><g transform="scale(-1 1)"><g class="wing">${half}</g></g><path fill="${ink}" d="M-5 1Q-7 19 0 31Q7 19 5 1Z"/>${line('M-3 10H3M-3 16H3M-2 22H2',a,2)}<ellipse cy="-4" rx="6" ry="12" fill="${ivory}" stroke="${ink}" stroke-width="2"/><ellipse cy="-5" rx="3" ry="7" fill="${a}"/>${spot(0,-14,5,ink)}${spot(-2,-15,1,ivory)}${spot(2,-15,1,ivory)}</g>`);
}

/* The Last Guest. All four sets are drawn here and share one twelve-second clock. */
const Film = (() => {
  const many = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const n = (i,m) => Math.abs(Math.sin(i*42.728+2)*197.23)%1*m;
  const by = id => document.getElementById(id);
  const trans = (id, value) => by(id).setAttribute('transform',value);
  const move = (id,x,y) => trans(id, `translate(${x} ${y})`);
  const spin = (id,d,x,y) => trans(id,`rotate(${d} ${x} ${y})`);
  const shadow = '#142038';
  const colors = ['#fa8264','#fdd97a','#73c7bd','#fff1ce','#b4a1f2'];
  const foliage = (x,y,s,flip=1) => `<g transform="translate(${x} ${y}) scale(${s*flip} ${s})" fill="#11233a">
    <path d="M0 5Q-16-33-58-39Q-56-20-20-12Q-69-27-77-7Q-34 7 0 5M3 0Q-5-51 25-71Q31-39 9-12Q43-60 76-47Q70-25 43-21Q83-29 92-10Q48 7 3 0"/>
    <path d="M-5 0Q-46-58-30-78Q-12-71-9-23Q-6-88 8-97Q24-87-5 0" fill="#143047"/>
    <path d="M-5-4Q-4-26-32-53M0 0Q17-33 41-39" fill="none" stroke="#286073" stroke-width="2"/>
    <g fill="#e4795f"><circle cx="-33" cy="-55" r="5"/><circle cx="-43" cy="-49" r="4"/><circle cx="37" cy="-41" r="4"/></g>
  </g>`;
  const pine = (x,y,s,fill) => `<path fill="${fill}" transform="translate(${x} ${y}) scale(${s})" d="M-5 0v-30l-48 8 30-45-19 6 25-50-14 3 21-40-8 3 19-64 17 64-7-2 22 42-16-5 26 45-18-6 28 51-47-10V0z"/>`;
  const defs = `
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#172748"/><stop offset=".54" stop-color="#327392"/><stop offset="1" stop-color="#7dc7bd"/></linearGradient>
    <linearGradient id="street" x2="0" y2="1"><stop stop-color="#7caaa8"/><stop offset="1" stop-color="#314968"/></linearGradient>
    <linearGradient id="walls" x2=".15" y2="1"><stop stop-color="#544567"/><stop offset="1" stop-color="#242b4c"/></linearGradient>
    <linearGradient id="redDoor" x2=".2" y2="1"><stop stop-color="#d44f48"/><stop offset="1" stop-color="#852d3c"/></linearGradient>
    <linearGradient id="brass" x2=".4" y2="1"><stop stop-color="#fff5a9"/><stop offset=".42" stop-color="#ffc15b"/><stop offset="1" stop-color="#bd6235"/></linearGradient>
    <linearGradient id="coat" x2="0" y2="1"><stop stop-color="#ffdf64"/><stop offset="1" stop-color="#f8a032"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#ffbd58" stop-opacity=".68"/><stop offset="1" stop-color="#ffbb4a" stop-opacity="0"/></radialGradient>
    <radialGradient id="dim" r=".72"><stop offset=".5" stop-color="#101536" stop-opacity="0"/><stop offset="1" stop-color="#101536" stop-opacity=".43"/></radialGradient>
    <radialGradient id="hall"><stop stop-color="#476f76"/><stop offset="1" stop-color="#152842"/></radialGradient>
    <pattern id="paper" width="87" height="73" patternUnits="userSpaceOnUse">${many(112,i=>`<circle cx="${n(i,87).toFixed(1)}" cy="${n(i+201,73).toFixed(1)}" r="${i%3?.53:.84}" fill="${i%2?'#000321':'#fff4db'}" opacity=".14"/>`)}</pattern>
    <pattern id="wallpaper" width="86" height="124" patternUnits="userSpaceOnUse"><path d="M43 0 86 62 43 124 0 62z" fill="none" stroke="#d7bb8d" stroke-width="2" opacity=".15"/><path d="M43 47q-12 14-1 22-18-19-19 0 19-5 20 11 1-16 20-11-1-19-19 0 11-8-1-22" fill="#d7bb8d" opacity=".24"/></pattern>
    <path id="spark" d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12" fill="#fff5cb"/>
    <path id="cloud" d="M-70 0Q-77-9-51-9Q-41-33-20-24Q-4-57 30-40Q53-38 59-15Q86-22 98-7L135 0Z" fill="#a2c6cb"/>
    <g id="window" stroke="#171e38" stroke-width="5" stroke-linejoin="round">
      <path d="M-24 0v-55q0-22 24-36 24 14 24 36V0z" fill="#f2a04b"/>
      <path d="M-18-7v-47q0-17 18-29 18 12 18 29v47" fill="#ffe38c" stroke="none"/>
      <path d="M0-87V0m-23-44h46m-46-14 23 14 23-14M-30 2h60" fill="none"/>
      <path d="M-14-12v-17m5 7v9" stroke="#fff9cd" stroke-width="2"/>
    </g>
    <g id="lamp">
      <circle r="77" fill="url(#glow)"/>
      <path d="M-13-16 0-31 13-16 10 13 0 21-10 13Z" fill="#ffd46a" stroke="#1b2236" stroke-width="4"/>
      <path d="M-14-16h28L0-31zM0 18v12" fill="#394252" stroke="#1b2236" stroke-width="4"/>
      <path d="M-5-9v13" stroke="#fffacd" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g id="owl" stroke="#622f2c" stroke-width="2.4">
      <path d="M-32-33-8-24h16l24-9-5 28q4 24-27 49Q-31 19-27-5Z" fill="url(#brass)"/>
      <path d="m-23-22 20 10 3 7 3-7 20-10M-22 4-9 17M22 4 9 17M-9 29l9 7 9-7" fill="none"/>
      <g fill="#643730"><circle cx="-12" cy="-4" r="9"/><circle cx="12" cy="-4" r="9"/></g>
      <g fill="#fff1a7" stroke="none"><circle cx="-14" cy="-7" r="3.6"/><circle cx="10" cy="-7" r="3.6"/></g>
      <path d="M-7 4 0 0 7 4 0 14Z" fill="#fff2a1"/>
      <path d="M-25-24-11-18M16-21l8-3" stroke="#fff5b4"/>
      <g id="ring">
        <circle cy="46" r="31" stroke="#552535" stroke-width="13" fill="none"/>
        <circle cy="46" r="31" stroke="url(#brass)" stroke-width="9.5" fill="none"/>
        <path d="M-31 38q-3 15 7 25M7 75q13-3 18-11" stroke="#fff1b1" fill="none"/>
      </g>
      <path d="M-10 13q10-6 20 0v9q-10 5-20 0z" fill="#ffd76e"/>
    </g>
    <g id="door" stroke="#4d2335" stroke-linejoin="round">
      <rect width="240" height="300" fill="url(#redDoor)" stroke-width="6"/>
      ${many(8,i=>`<path d="M${i*30} 2v293" stroke="#672336" stroke-width="2" opacity=".6"/><path d="M${i*30+3} 4v291" stroke="#ff9767" opacity=".32"/>`)}
      <g fill="none" stroke-width="4"><rect x="14" y="12" width="212" height="275" rx="3"/><path d="M27 60 60 26h120l33 34v120l-33 33H60l-33-33ZM27 228h186v45H27z"/>
      <path d="M31 62 62 30h116m-147 201h177" stroke="#f47e55" stroke-width="2"/></g>
      ${many(4,i=>`<circle cx="${i%2?200:40}" cy="${i<2?39:199}" r="5" fill="#f5ba66" stroke-width="2"/>`)}
      <path d="M237 40h-39l-15 8 15 8h39m0 188h-39l-15 8 15 8h39" stroke-width="3" fill="#454058"/>
      <circle cx="28" cy="170" r="13" fill="url(#brass)" stroke-width="4"/>
      <use href="#owl" x="120" y="99"/>
    </g>
    <g id="bunny" stroke="#1a2437" stroke-width="4.3" stroke-linejoin="round" stroke-linecap="round">
      <g id="bootA"><path d="M5-54 31-49 26-21q23-4 24 14L47-3H9L8-32Z" fill="#784550"/><path d="M8-9h40" stroke="#301e35"/></g>
      <g id="bootB"><path d="M-31-54h29l-7 31q22-1 23 15L10-3h-41L-32-36Z" fill="#ab4543"/><path d="M-30-9h39" stroke="#472638"/><path d="M-26-24v-10" stroke="#ffae6d" stroke-width="3"/></g>
      <path d="M-50-69q-15-8-22 4-12 19 13 24l21-9" fill="#fef0d2"/>
      <path d="M-28-126Q-57-114-68-51Q-49-33 49-41Q53-90 21-119Z" fill="url(#coat)"/>
      <path d="M-54-67q24 25 100 16l2 10q-86 7-115-10z" fill="#e58431" stroke="none"/>
      <path d="M-64-47q43 14 113 6M16-114Q31-90 30-43" fill="none"/>
      <path d="M-50-72q-2 6-5 9m11-35q-7 11-8 18" stroke="#fff7a4" stroke-width="5"/>
      <g fill="#983f32" stroke-width="2"><circle cx="22" cy="-83" r="3"/><circle cx="28" cy="-62" r="3"/></g>
      <g id="scarf"><path d="M-28-117q-36 4-49-8-28-23-60-8l15 7-12 15q28-11 45 4 20 14 61 4Z" fill="#ed5d43"/><path d="m-111-136-1 18m10-15-2 16" stroke="#ffb562" stroke-width="4"/></g>
      <g id="head">
        <g id="ears">
          <path d="M-37-181Q-95-224-78-258Q-62-275-43-238L-15-189Z" fill="#f8e7c9"/>
          <path d="M-54-214q-28-33-17-40 8-4 24 34" stroke="none" fill="#e58a79"/>
          <path d="M-16-187Q-25-274 3-273Q30-270 10-184Z" fill="#fff1d2"/>
          <path d="M-7-196Q-13-258 3-262Q14-254 4-199" fill="#f29a85" stroke="none"/>
        </g>
        <path d="M-30-202Q10-215 35-190Q44-181 46-166Q70-155 52-138Q36-117-6-119Q-55-119-61-158Q-64-188-30-202" fill="#fff4d8"/>
        <path d="M-56-163q8 33 53 34l39-2q-15 10-43 10-46 0-49-42" fill="#f2caa6" stroke="none"/>
        <ellipse cx="-17" cy="-151" rx="12" ry="7" stroke="none" fill="#f7ad8d"/>
        <path d="M-7-185q7-7 14-4m26 5 5 1" stroke-width="3.5" fill="none"/>
        <g id="eyes" fill="#182138" stroke="none">
          <ellipse cx="9" cy="-169" rx="6.8" ry="10"/><ellipse cx="39" cy="-169" rx="4" ry="7"/>
          <circle cx="11" cy="-173" r="2" fill="white"/>
        </g>
        <path d="M45-158Q64-163 56-153l-6 2Z" fill="#572e39" stroke-width="2.6"/>
        <path d="M50-151q-3 9-10 5" stroke-width="2.5" fill="none"/>
        <path d="M-27-157l-14-1m16 7-17 4" stroke-width="2.4"/>
      </g>
      <path d="M-38-128Q-4-115 30-129L34-113Q6-98-40-111Z" fill="#f65439"/>
      <path d="M-27-121q16 4 33 2" stroke="#ff9960" stroke-width="3" fill="none"/>
      <g id="paw">
        <g transform="translate(37 -99) rotate(13)">
          <path d="M-11-22h53V15h-53z" fill="#fff3ca" stroke-width="3.2"/>
          <path d="M-10-19 15-1l26-18" fill="none" stroke-width="2.5"/>
          <circle cx="15" cy="-4" r="6" fill="#ca3c39" stroke-width="2"/>
        </g>
        <path d="M17-87q12-4 18-13 9-7 13 3 9 4 2 14-8 10-22 12z" fill="#fff3d4"/>
        <path d="M-25-99q-16 9-6 25 10 15 60 6l-5-24-31 3" fill="#ffca4b"/>
        <path d="M14-90l5 23" stroke="#b25630" stroke-width="3"/>
      </g>
    </g>
  </defs>`;
  const villa = `
    <g stroke="#16223e" stroke-width="6" stroke-linejoin="round">
      <path d="M573 333V152h55V91h69V64h118v61h73V63h68V80h30v288Z" fill="url(#walls)"/>
      <path d="M580 172 535 185 620 39l62 103 80-140 90 120 78-149 70 161-104-36L849 163l-187-8Z" fill="#1d2645"/>
      <path d="m536 183 84-145 60 106 82-142 90 115 77-144" fill="none" stroke="#4c647c" stroke-width="9"/>
      <path d="M620 44V8m0 0 30 9-30 8" fill="#ed664d"/>
      <path d="M559 156 619 91l60 67v184H559Z" fill="#394263"/>
      <path d="M542 164 619 82l75 80-6 12-69-69-66 69Z" fill="#222b4d"/>
      <path d="M667 347V130l96-91 95 92v216Z" fill="url(#walls)"/>
      <path d="M644 139 763 22l119 117-6 16L763 50 652 155Z" fill="#222a47"/>
      <path d="M644 138 763 22l119 117" stroke="#71819c" stroke-width="4" fill="none"/>
      <path d="M855 142 930 61l62 70v213H855Z" fill="#363557"/>
      <path d="M838 148 930 47l72 86" stroke-width="15"/>
      <path d="M551 268h113m190-17h119M554 326h402" stroke="#202643" stroke-width="12"/>
    </g>
    <g transform="translate(762 115)">
      <circle r="38" fill="#26243e" stroke="#131d39" stroke-width="5"/>
      <circle r="30" fill="#ffc469" stroke="#98614f" stroke-width="3"/>
      ${many(12,i=>`<path d="M0-23v-5" transform="rotate(${30*i})" stroke="#673748" stroke-width="2"/>`)}
      <path d="M-17-10 0 0v-22" fill="none" stroke="#3d263f" stroke-width="5" stroke-linecap="round"/>
      <circle r="4" fill="#693751"/>
    </g>
    <use href="#window" transform="translate(617 244) scale(1.13)"/>
    <use href="#window" x="917" y="219"/>
    <use href="#window" transform="translate(919 321) scale(.71)"/>
    <use href="#window" transform="translate(613 328) scale(.54)"/>
    <path d="M678 353V178l84-27 82 27v175Z" fill="#1b213b" stroke="#111a33" stroke-width="6"/>
    <use href="#door" transform="translate(697 183) scale(.54)"/>
    <path d="M669 354H860M655 367h216M630 382h261" stroke="#192139" stroke-width="16"/>
    <path d="M669 348H860M655 361h216M630 376h261" stroke="#827085" stroke-width="6"/>
    <use href="#lamp" x="670" y="230"/><use href="#lamp" x="856" y="230"/>
  `;
  const outside = `
    <rect width="960" height="480" fill="url(#sky)"/>
    ${many(85,i=>`<circle cx="${n(i,960)}" cy="${n(i+200,278)}" r="${.6+n(i+21,1.3)}" fill="#fff0bd" opacity=".8"/>`)}
    <g id="stars">${many(14,i=>`<use href="#spark" transform="translate(${n(i+70,690)} ${n(i+33,222)}) scale(${.35+n(i, .48)})"/>`)}</g>
    <circle cx="232" cy="145" r="151" fill="#f4e3a9" opacity=".055"/>
    <circle cx="232" cy="145" r="124" fill="#fff0c4" opacity=".1"/>
    <circle cx="232" cy="145" r="99" fill="#ffedb0"/>
    <circle cx="228" cy="141" r="94" fill="#fff1bf"/>
    <g fill="#f7d893" opacity=".52"><circle cx="259" cy="93" r="17"/><circle cx="281" cy="115" r="9"/><circle cx="178" cy="145" r="13"/><circle cx="191" cy="126" r="6"/></g>
    <g opacity=".53" id="clouds">
      <use href="#cloud" transform="translate(32 130) scale(1.48 .73)"/>
      <use href="#cloud" transform="translate(414 91) scale(.92 .6)"/>
      <use href="#cloud" transform="translate(425 193) scale(1.55 .68)"/>
      <use href="#cloud" transform="translate(88 203) scale(.9 .48)"/>
    </g>
    <g fill="#192d48"><path d="M333 83q11-13 24-3 11-17 30-11-19 3-24 19l-7 4q-5-10-23-9M377 57q11-6 16-1 5-7 16-5-11 2-14 10h-4q-2-5-14-4"/></g>
    <path d="M0 258Q72 188 176 271T396 263Q525 164 716 232V403H0Z" fill="#377486"/>
    ${many(21,i=>pine(i*31,333+n(i,38),.24+n(i, .46),'#27576c'))}
    <path d="M0 262q122 0 215 36t249-11q115-31 198-13v132H0Z" fill="#213f59"/>
    ${pine(14,330,1.38,'#142d49')}${pine(90,354,.83,'#163752')}${pine(508,301,1.22,'#1c344f')}${pine(454,332,.8,'#1b3853')}
    <path d="M0 372Q305 355 540 310L960 274V480H0Z" fill="#24425d"/>
    ${villa}
    <g stroke="#15223b" stroke-width="4" fill="#15223b">
      ${many(17,i=>`<path transform="translate(${i*36} ${391-i*3.2})" d="M0 0v-79m-4 0 4-12 4 12Z"/>`)}
      <path d="M0 318 577 266M0 328 577 276M0 364 577 311" stroke-width="5"/>
    </g>
    <path d="M0 377Q362 341 584 328l33 53 247-4L960 470V480H0Z" fill="url(#street)"/>
    <path d="M-10 387Q384 346 575 339l26 41" fill="none" stroke="#aac4b2" stroke-width="5"/>
    <path d="M663 382 543 480h391l-93-98" fill="#e89865" opacity=".23"/>
    <g stroke="#253956" stroke-width="3" opacity=".62" fill="none">
      ${many(4,j=>`<path d="M-20 ${394+j*33}Q250 ${369+j*36} 604 ${356+j*31}"/>${many(8,i=>`<path d="M${i*84+j%2*34} ${395+j*33-i*5}l-16 21"/>`)}`)}
    </g>
    <g fill="#c6d9c4" opacity=".58">${many(22,i=>`<ellipse cx="${n(i,920)}" cy="${388+n(i+25,88)}" rx="${3+n(i+2,29)}" ry="${i%2?1.8:1}"/>`)}</g>
    <ellipse id="bShadow" rx="84" ry="12" fill="#152440" opacity=".7"/>
    <g id="walk"><use href="#bunny"/></g>
    ${foliage(0,462,1.4)}${foliage(118,500,1.1,-1)}${foliage(960,461,1.7,-1)}${foliage(854,490,1.1)}${foliage(770,500,.7,-1)}
    <path d="M0 453q125 15 223 42H0zM722 489q111-35 238-48v39Z" fill="#102038"/>
  `;
  const knock = `
    <rect width="960" height="480" fill="#381e33"/>
    <use href="#door" transform="translate(0 -236) scale(4)"/>
    <g id="rap">
      <path d="M-20 522 232 312l123 112-66 98Z" fill="url(#coat)" stroke="${shadow}" stroke-width="11"/>
      <path d="M-5 474 206 321l18 10L32 480" fill="#ffe95b"/>
      <path d="M235 333q-10-29-2-52l-17-59q-4-31 23-31l40 23q-8-38 19-50 24-13 42 17 26-16 44 14 22-4 33 17 29-1 26 34l-22 65q-12 35-80 69Z" fill="#fff2d6" stroke="${shadow}" stroke-width="10"/>
      <path d="M266 224q53 21 51 71m23-114 9 35m35-21-2 32m35-15-7 27" fill="none" stroke="#422b3d" stroke-width="7" stroke-linecap="round"/>
      <path d="M173 345l64-45 146 99-55 61Z" fill="#ffcd44" stroke="${shadow}" stroke-width="10"/>
      <path d="M206 362l32-25 87 59" stroke="#fff396" stroke-width="12" fill="none"/>
    </g>
    <g id="impact" fill="#ffe289" stroke="#422638" stroke-width="3">
      <path d="m433 262-4-92 35 9zM457 284l96-48-1 31zM448 307l84 11-17 25z"/>
    </g>`;
  const opens = `
    <rect width="960" height="480" fill="url(#walls)"/>
    <rect width="960" height="480" fill="url(#wallpaper)"/>
    <path d="M398 444V-25h410v469Z" fill="#0c1226" stroke="#17182d" stroke-width="32"/>
    <ellipse cx="616" cy="429" rx="250" ry="38" fill="#17243c"/>
    <g id="peek" fill="#fff4bb"><ellipse cx="574" cy="211" rx="14" ry="24"/><ellipse cx="642" cy="211" rx="14" ry="24"/></g>
    <g id="swing"><use href="#door" transform="translate(-355 -4) scale(1.48)"/></g>
    <path d="M0 439H960V480H0Z" fill="url(#street)"/><path d="M368 438h471" stroke="#1b263b" stroke-width="18"/>
    <use href="#lamp" transform="translate(334 93) scale(2.2)"/><use href="#lamp" transform="translate(883 93) scale(2.2)"/>
    <g id="stepBack"><use href="#bunny"/></g>
  `;
  const reveal = `
    <rect width="960" height="480" fill="url(#hall)"/>
    <rect width="960" height="480" fill="url(#wallpaper)"/>
    <circle cx="558" cy="230" r="354" fill="url(#glow)" opacity=".52"/>
    <g stroke="#141e36" stroke-width="4">
      <path d="M-50-48Q242 165 515-18 770 151 1006-31" fill="none"/>
      ${many(14,i=>`<path transform="translate(${i*75-15} ${i<7? -24+Math.sin(i*.428)*89:-23+Math.sin((i-7)*.486)*77}) rotate(${(i%7-3)*-8})" d="M-29 0h58L0 67Z" fill="${colors[i%5]}"/>`)}
    </g>
    <path d="M0 350h960v130H0z" fill="#312e48"/>
    <g id="ghost" stroke="#1c2438" stroke-linejoin="round" stroke-width="6">
      <path d="M420 277q8-179 148-179 153 0 152 171 6 72 50 89-2 42-72 20-23 45-79 9-47 60-110 3-54 35-89-6-61 19-72-9 55-32 72-98" fill="#b3e4d7"/>
      <path d="M430 274q7-164 138-164 129 0 136 153 6 48 26 72-2 23-51 16-29 24-73 9-47 26-91-1-49 21-77-1-45 13-48 7 35-46 40-91" fill="#edfff0" stroke="none"/>
      <path d="M516 116 595 12l18 123q-60-28-97-19" fill="#ff7154"/>
      <path d="M535 102l19-24 49 14 6 28zM565 61l15-21 17 5 5 27Z" fill="#ffda66" stroke="none"/>
      <circle cx="594" cy="17" r="13" fill="#ffda66"/>
      <g fill="#172238"><ellipse cx="504" cy="211" rx="12" ry="20"/><ellipse cx="617" cy="211" rx="12" ry="20"/>
        <path d="M529 226q36 8 68-3-7 48-38 45-22 0-30-42Z"/></g>
      <path d="M544 255q18-17 38-5-24 23-38 5" fill="#f18783" stroke="none"/>
      <g fill="#fea78e" stroke="none"><ellipse cx="472" cy="241" rx="23" ry="11"/><ellipse cx="645" cy="241" rx="23" ry="11"/></g>
      <path d="M359 396q112 34 335 5l-8 23q-170 42-316-6Z" fill="#73beba"/>
      <path d="M405 333q103-45 236 0v66q-102 40-236-4Z" fill="#f49077"/>
      <path d="M406 362q100 34 235 1" fill="none" stroke-width="10" stroke="#fff1ce"/>
      <path d="M403 321q76-32 238 0l6 27q-4 18-33 11-31 18-65-1-29 19-69-2-42 14-57-6-28 4-20-29Z" fill="#fff0cf"/>
      <ellipse cx="522" cy="323" rx="120" ry="24" fill="#ffdfa1"/>
      ${many(7,i=>`<circle cx="${427+31*i}" cy="${i%2?317:326}" r="9" fill="#e96253" stroke-width="3"/>`)}
      <rect x="511" y="269" width="20" height="58" rx="3" fill="#86d5c6" stroke-width="4"/>
      <path d="m514 285 14-8m-14 24 14-8m-14 25 14-8" stroke="#fff9d8" stroke-width="5"/>
      <path d="M358 372q-32-71 15-83 43-5 40 56-6 39-55 27M649 356q-3-50 31-53 40-2 32 41-11 36-63 12" fill="#ebfdeb"/>
    </g>
    <circle id="flameGlow" cx="521" cy="245" r="88" fill="url(#glow)"/>
    <path id="flame" d="M521 266q-29-6-5-48 41 41 5 48" fill="#fff08c" stroke="#ff9143" stroke-width="5"/>
    <g id="guest"><use href="#bunny" transform="translate(97 574) scale(1.87)"/></g>
    <g id="bits">${many(74,i=>`<path d="M-4-9h8V9h-8Z" fill="${colors[i%5]}" transform="translate(${n(i,965)} ${n(i+123,850)-390}) rotate(${n(i,180)})"/>`)}</g>
  `;
  let old = -1;
  function mount() {
    by('art').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 480" aria-hidden="true">${defs}
      <g stroke-linecap="round" stroke-linejoin="round">${[outside,knock,opens,reveal].map((set,i)=>`<g id="set${i}" display="none">${set}</g>`).join('')}</g>
      <rect width="960" height="480" fill="url(#dim)"/><rect width="960" height="480" fill="url(#paper)"/></svg>`;
  }
  const descriptions = [
    'A rabbit in a yellow raincoat walks toward a crooked mansion with a letter.',
    'A soft paw knocks on a scarlet door with a golden owl knocker.',
    'The door creaks open. Two glowing eyes peer out of the darkness.',
    'A little ghost in a party hat floats out with a birthday cake.'
  ];
  const clamp = x => Math.min(1,Math.max(0,x));
  const ease = x => x*x*(3-2*x);
  function paint(time, reduced) {
    const scene = Math.min(3,Math.floor(time/3000));
    const t = (time-scene*3000)/1000;
    if (old!==scene) {
      if (old>=0) by('set'+old).setAttribute('display','none');
      by('set'+scene).setAttribute('display','inline');
      by('art').setAttribute('aria-label',descriptions[scene]);
      old=scene;
    }
    const bob = reduced?0:Math.sin(t*5);
    const blink = !reduced && (Math.abs(t-1.68)<.065 || Math.abs(t-2.67)<.06);
    trans('eyes',`translate(0 -169) scale(1 ${blink ? .08 : 1}) translate(0 169)`);
    spin('head',-4+bob*2,0,-122);
    spin('ears',bob*2.7,-18,-190);
    spin('scarf',bob*4,-27,-116);
    spin('paw',bob*4,-19,-89);
    const walk = scene===0 && !reduced? Math.sin((t-.52)*Math.PI*2.09):0;
    spin('bootA',walk*21,8,-51);
    spin('bootB',-walk*24,-16,-50);
    if(scene===0) {
      const p=clamp(t/2.98), x=290+272*p, y=444-52*p;
      move('clouds',reduced?0:t*8,0);
      by('stars').setAttribute('opacity',.8+bob*.18);
      move('bShadow',x-11,y-1);
      trans('walk',`translate(${x} ${y-7*Math.abs(walk)}) scale(1.06)`);
    } else if (scene===1) {
      const hit = Math.max(...[.58,1.05,1.52].map(q=>Math.exp(-((t-q)**2)/.012)));
      move('rap',-83+hit*95,72-hit*86);
      by('impact').setAttribute('opacity',hit>.4?1:0);
      trans('ring',`translate(0 15) scale(1 ${1-hit*.1}) translate(0 -15)`);
    } else if (scene===2) {
      const p=ease(clamp((t-.26)/1.82));
      trans('swing',`translate(780 0) scale(${1-.97*p} 1) skewY(${7*p})`);
      trans('stepBack',`translate(${269-p*43} 484) rotate(${-6*p}) scale(1.53)`);
      by('peek').setAttribute('opacity',t>1.47 && !blink?1:0);
    } else {
      const lift=(1-ease(clamp((t-.08)/.65)))*162+bob*5;
      for(const id of ['ghost','flameGlow','flame']) move(id,0,lift);
      by('flameGlow').setAttribute('opacity',.75+bob*.22);
      move('guest',0,Math.min(0,bob*8));
      move('bits',reduced?0:18*Math.sin(t*3),reduced?0:t*130);
    }
    return scene;
  }
  return {mount,paint,descriptions};
})();

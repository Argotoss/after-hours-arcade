'use strict';
// The painted stage is in bench coordinates. Moving cutouts sit inside fixed
// registration groups so a paused or reduced-motion stage is composed, too.
window.theatreShow = (() => {
  const ink = '#14202c', cream = '#fff1be', brass = '#deb16e';
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const path = (d, fill, stroke='none', width=1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const line = (d, stroke=ink, width=1) => path(d, 'none', stroke, width);
  const rect = (x,y,w,h,fill,r=0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const dot = (x,y,r,fill,stroke='none',width=1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const at = (x,y,art,extra='') => `<g transform="translate(${x} ${y}) ${extra}">${art}</g>`;
  const move = (name, art) => `<g class="ts-${name}">${art}</g>`;
  const label = (x,y,size,w,copy,fill) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="Baskerville,Georgia,serif" font-weight="bold" font-size="${size}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${fill}">${copy}</text>`;
  const paint = name => 'url(#ts-' + name + ')';
  const gradient = (id, colors) => `<linearGradient id="ts-${id}" x2="0" y2="1">${colors.map((c,i) =>
    `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const star = (x,y,r,col=cream) => at(x,y,path('M0 -1Q.1 -.13 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.13 0 -1Z',col),`scale(${r})`);
  const glow = (x,y,r) => dot(x,y,r,paint('bloom'));
  const pin = (x,y) => dot(x,y,2.4,'#613c28',ink)+dot(x-.3,y-.5,1.65,brass)+dot(x-.7,y-.9,.7,cream);

  const motion = `<style>
    @keyframes ts-cross {0%,100%{transform:translateX(-58px)} 50%{transform:translateX(58px)}}
    @keyframes ts-brass {0%,7%,93%,100%{transform:translateX(-58px)} 48%,52%{transform:translateX(58px)}}
    @keyframes ts-heave {0%,100%{transform:translateY(-2px) rotate(-1deg)} 50%{transform:translateY(2.2px) rotate(1deg)}}
    @keyframes ts-tide {from{transform:translate(-9px,1px)} to{transform:translate(10px,-2px)}}
    @keyframes ts-dip {from{transform:rotate(-8deg)} to{transform:rotate(8deg)}}
    @keyframes ts-sweep {0%,100%{transform:rotate(-10deg);opacity:.28} 43%{opacity:.9} 57%{transform:rotate(9deg);opacity:.5}}
    @keyframes ts-flash {0%,100%{opacity:.45} 42%{opacity:1} 60%{opacity:.82}}
    @keyframes ts-flight {0%,100%{transform:translate(-53px,4px) rotate(-12deg)} 32%{transform:translate(19px,-3px) rotate(5deg)} 60%{transform:translate(96px,-37px) rotate(-8deg)} 81%{transform:translate(30px,-5px) rotate(8deg)}}
    @keyframes ts-flap {to{transform:scaleY(.5) skewX(8deg)}}
    @keyframes ts-veil {to{transform:translate(22px,-9px);opacity:.6}}
    @keyframes ts-smoke {from{opacity:0;transform:translate(0,0) scale(.5)} 24%{opacity:.55} to{opacity:0;transform:translate(-37px,-24px) scale(1.3)}}
    @keyframes ts-nod {0%,40%,100%{transform:rotate(0)} 50%,68%{transform:rotate(-18deg)}}
    @keyframes ts-tick {to{transform:rotate(360deg)}}
    .ts-playing .ts-cross{animation:ts-cross 16s -4s ease-in-out infinite}
    .ts-playing .ts-brass{animation:ts-brass 26s -7.15s ease-in-out infinite}
    .ts-playing .ts-heave{animation:ts-heave 3.8s ease-in-out infinite}
    .ts-playing .ts-tide{animation:ts-tide 3.9s ease-in-out infinite alternate}
    .ts-playing .ts-swell{animation:ts-tide 3s ease-in-out infinite alternate-reverse}
    .ts-playing .ts-dip{animation:ts-dip 2.4s ease-in-out infinite alternate}
    .ts-playing .ts-sweep{animation:ts-sweep 8s ease-in-out infinite}
    .ts-playing .ts-flash{animation:ts-flash 3.1s ease-in-out infinite}
    .ts-playing .ts-wink{animation:ts-flash 4.7s -2s ease-in-out infinite reverse}
    .ts-playing .ts-flight{animation:ts-flight 14s -1.5s ease-in-out infinite}
    .ts-playing .ts-flap{animation:ts-flap 1.1s ease-in-out infinite alternate}
    .ts-playing .ts-veil{animation:ts-veil 9s ease-in-out infinite alternate}
    .ts-playing .ts-nod{animation:ts-nod 7s ease-in-out infinite}
    .ts-playing .ts-tick{animation:ts-tick 60s steps(60) infinite}
    .ts-playing .ts-smoke{opacity:0;animation:ts-smoke 4s linear infinite}
    .ts-playing .ts-smoke+.ts-smoke{animation-delay:-2s}
    .ts-still *, .still .ts-playing *, .paused .ts-playing *{animation-play-state:paused!important}
    @media(prefers-reduced-motion:reduce){.ts-playing *{animation:none!important}}
  </style>`;

  function materials(north) {
    return `<defs>
      <clipPath id="ts-window"><rect x="178" y="130" width="444" height="318"/></clipPath>
      <pattern id="ts-fibre" patternUnits="userSpaceOnUse" width="63" height="57">
        ${line(repeat(31,i=>`M${(i*47)%63} ${(i*i*31+7*i)%57}l${.45+i%4*.43} -.38`),'#fff4be20',.6)}
        ${line(repeat(27,i=>`M${(i*i*25+17)%63} ${(i*19+5*i*i)%57}l${.6+i%3*.39} .16`),'#240d2726',.8)}
      </pattern>
      <filter id="ts-relief" x="-14%" y="-16%" width="128%" height="135%">
        <feDropShadow dx="1.5" dy="3" stdDeviation="1.4" flood-color="#130d1d" flood-opacity=".62"/>
      </filter>
      ${gradient('sky',north?['#09162e','#123456','#20656e','#6ab2a6','#a2d4b8']:['#14223e','#393653','#975469','#e58661','#ffd486'])}
      ${gradient('water',north?['#34818a','#21596c','#102e48','#091b2b']:['#ad6859','#495972','#213c52','#101e32'])}
      ${gradient('glass',['#f49339','#ffd077','#fff0ad'])}
      ${gradient('bottle',['#38b69a','#86f4c7','#ecffd3'])}
      ${gradient('roof',['#662f31','#a84735','#d27040'])}
      <radialGradient id="ts-shade" r=".72"><stop offset=".57" stop-color="#181326" stop-opacity="0"/><stop offset="1" stop-color="#0b0b1c" stop-opacity=".67"/></radialGradient>
      <linearGradient id="ts-edge" x2="0" y2="1"><stop stop-color="#090715" stop-opacity=".75"/><stop offset="1" stop-color="#090715" stop-opacity="0"/></linearGradient>
      <radialGradient id="ts-bloom"><stop stop-color="#fff5a8" stop-opacity=".85"/><stop offset=".32" stop-color="#ffbf52" stop-opacity=".42"/><stop offset="1" stop-color="#ff8234" stop-opacity="0"/></radialGradient>
      <linearGradient id="ts-beam"><stop stop-color="#ffe88d" stop-opacity=".72"/><stop offset="1" stop-color="#ffe9a7" stop-opacity="0"/></linearGradient>
      <linearGradient id="ts-aurora" x2=".15" y2="1"><stop stop-color="#718ddb" stop-opacity="0"/><stop offset=".7" stop-color="#6af8ce" stop-opacity=".28"/><stop offset="1" stop-color="#9bf2c9" stop-opacity=".7"/></linearGradient>
    </defs>`;
  }

  function heavens(north,memories,level,marks) {
    const pale = north ? '#cdffed' : '#ffe3a2';
    const lights = north ?
      move('veil',path('M130 105H670V151C532 170 529 256 415 213S233 133 130 240Z',paint('aurora'))+
        path('M130 101H670V140C570 133 530 222 437 194S252 137 130 202Z',paint('aurora'))+
        line('M151 220Q240 135 391 205T655 155','#84ffcf69',1.8)) :
      move('veil',path('M158 213Q193 210 203 201Q222 192 245 207L288 211L257 215ZM433 242L466 236Q475 226 493 232Q511 215 536 228Q552 232 592 235L523 241ZM339 246L279 242L289 239Q304 228 318 237L355 241Z','#ffba887a')+
        line('M179 216L246 218M487 245L573 241M276 248L308 249','#ffc18f99',1.4));
    const sky = rect(178,130,444,184,paint('sky'))+lights+
      repeat(north?105:50,i => dot(181+(i*137)%439,133+(i*i*31+13*i)%108,.35+(i%6)*.11,pale))+
      line('M280 129V165','#edc7899c',.85)+dot(280,166,2,brass)+
      (level ? glow(280,185,40) : '')+
      path('M281 164A21 21 0 1 0 301 197Q266 197 281 164Z',pale,'#b88657',.8)+
      line('M267 177Q260 198 284 204','#fff7cc',1.4)+
      move('wink',star(301,177,6)+star(221,162,4)+star(455,163,4)+star(543,196,5)+star(580,151,3));
    const chart = line('M365 197L386 181L411 188L434 166L448 193L428 208L411 188','#ffe6ab8a',1.1)+
      move('flash',star(365,197,5,pale)+star(411,188,7,pale)+star(448,193,4,pale)+star(428,208,3,pale))+
      [[386,181],[434,166]].map(([x,y])=> memories&1 ?
        (level?glow(x,y,13):'')+dot(x,y,7,'none',brass,.8)+star(x,y,10,'#fff8cd') : star(x,y,4,pale)).join('');
    const compass=marks[0]===0?at(411,188,
      dot(0,0,20,'none',brass,1)+dot(0,0,17,'none',pale,.7)+
      repeat(16,i=>at(0,0,line('M0-20V-17',pale,1),`rotate(${i*22.5})`))+
      at(0,0,path('M0-19L4 0L0 19L-4 0Z',cream,ink,.8)+path('M0-19L4 0H-4Z','#c8593f')+
        dot(0,0,2.4,brass,ink,.6),'rotate(26)')):'';
    const crest=marks[2]===0?path('M-4-13A4.4 4.4 0 1 0 0-5Q-6-5-4-13Z','#803e27')+
      star(3,5,3.8,'#8e411e'):star(-4,-9,4.6,'#8e411e')+star(3,5,3.8,'#8e411e');
    const bird = path('M-3 -1L-26 -4L-17 1L-26 8L-5 4L11 1L22 -5L14 -8Z','#ffdf8a',ink,.8)+
      path('M-17 1L-26 8L-5 4L11 1L14 -8Z','#d58d43')+
      move('flap',path('M-7 0L-22 -19L-5 -14L10 -3Z','#ffeeb0',ink,.9)+
        path('M-22 -19L-3 -5L10 -3L-7 0Z','#d89641')+
        path('M-5 2L5 16L10 -3Z','#ffdf7b',ink,.9)+path('M5 16L5 1L10 -3Z','#bb773d')+
        line('M-17 -16L-15 -13M-13 -13L-11 -10M-9 -10L-7 -7M-2 2L0 5M1 7L3 10','#9c5330',.85)+
        (memories&4 ? crest : ''))+dot(14,-5,1,ink);
    const wingmate=marks[2]===1?at(-32,14,bird,'scale(.48)'):'';
    return sky+chart+compass+at(419,226,move('flight',bird+wingmate));
  }

  function coast(north,level,memories,marks) {
    const ridge = north?'#376277':'#9a5961', cliff=north?'#1e4154':'#543c52';
    const distant = path('M170 264L205 249L251 268L289 251L343 272L413 239L464 262L501 244L576 260L633 228V320H170Z',ridge)+
      path('M386 252L413 239L443 252L416 245L410 249L405 246Z',north?'#a1ccc4':'#ffc99b')+
      path('M170 269Q229 239 274 266L314 279L353 263L399 277Q491 244 528 271L612 246L639 251V320H170Z',cliff)+
      path('M440 290V259L448 237L456 259V290Z','#343144')+
      line('M438 259H458M448 239V231',ink,2)+dot(448,232,1.8,brass)+
      rect(444,263,3,8,level?cream:ink,1.5)+rect(450,263,3,8,level?cream:ink,1.5)+
      repeat(19,i=>{
        const w=17+i*7%12, h=16+i*13%25;
        return at(171+i*24,308-h,rect(1,-8,4,11,ink)+path(`M0 0L${w/2} -11L${w} 0V${h}H0Z`,i%2?'#293241':'#363042')+
          line(`M-2 0L${w/2} -12L${w+2} 0`,'#1b2433',3)+
          repeat(2,j=>rect(4+j*8,4,4,6,level && (i+j)%3?'#ffc376':'#162434',.6)));
      })+rect(175,305,455,9,ink);
    const tower = path('M166 313L178 289L207 284L223 292L247 287L278 303L286 316Z',ink)+
      path('M211 294L219 237H239L247 295Z','#f3d9aa',ink,2)+
      path('M216 254L241 251L243 265L214 268Z','#bd5037')+
      path('M231 239H239L247 295H234Z','#47263655')+
      rect(225,277,7,17,ink,3)+rect(226,245,4,8,ink,2)+
      rect(214,235,30,6,ink,1)+rect(219,219,20,16,ink)+rect(222,221,14,12,level?paint('glass'):'#766363')+
      line('M229 208V199M211 235V229H247V235M217 229V235M241 229V235',ink,1.5)+
      path('M213 220L229 207L245 220Z','#823735',ink,2)+dot(229,205,2,brass)+
      (level? at(229,227,move('sweep',path('M0 -2L253 -31V35L0 2Z',paint('beam'))))+move('flash',glow(229,227,31)+dot(229,227,4,cream)):'');
    const notes = memories&2 ? at(310,261,move('dip',line('M-10 2V-10L4 -14V-2M-10 -7L4 -11',cream,1.8)+
      dot(-13,2,3,cream)+dot(1,-2,3,cream)+line('M14 -10V-22Q22 -18 19 -15',cream,1.6)+dot(11,-10,3,cream))) : '';
    const trees = [[181,300,1],[202,300,1.4],[256,301,.9],[267,303,.68],[474,310,.92]].map(([x,y,k])=>
      at(x,y,path('M-2 0V-8H-10L-5 -19L-8 -18L-3 -28L-5 -27L0 -41L6 -25L3 -26L9 -16L5 -17L11 -7H2V0Z',ink)+
        line('M0 -34L-3 -25M-1 -22L-5 -16M0 -16L-6 -9','#5c7876',.9),`scale(${k})`)).join('');
    const gulls=at(313,246,move('dip',path('M-29-8Q-15-10-10 0Q-5-10 7-11Q-6-6-9 5Q-18-6-29-8Z',cream,ink,.6)+
      path('M-2 7Q6 6 11 12Q18 3 28 5Q17 8 11 17Z',cream,ink,.6)));
    return distant+tower+trees+(marks[1]===0?gulls:notes);
  }

  function workshop(level,north,aboard) {
    const lit=level>=2, pane=lit?paint('glass'):'#51434a';
    const slips = repeat(4,i=>at(499+i*38,350,
      rect(-3,0,9,24,ink,1)+line('M-1 0V20','#865137',2)+
      line('M-7 24H11M-1 27H8','#b9ac86',1.25)+pin(1,0)))+
      line('M502 368L524 352M537 369L559 352M575 368L598 351',ink,4);
    const house = slips+rect(487,337,150,20,ink)+rect(491,336,144,5,'#986344')+
      line('M490 339H626M492 344H627','#e4a95c',1.1)+repeat(4,i=>pin(501+i*36,350))+
      rect(587,210,14,36,'#733832')+rect(584,207,20,6,ink)+
      line('M587 216H596M593 221H601M590 225H596','#df8458',1.2)+
      path('M499 256L557 212L617 256V336H499Z','#92452f',ink,3)+
      path('M514 257L560 222L606 257V336H514Z','#ecae69',ink,2)+
      path('M486 262L538 212L561 207L626 255L616 264L560 221L512 264Z',paint('roof'),ink,3)+
      line('M505 262L560 216L619 261','#ffba69',3)+
      line('M497 254L510 254M506 245L520 245M515 236H531M524 227H543M533 218H554M592 240L609 241M602 249L617 250','#e39056',1.45)+
      line('M514 261L560 225L610 262','#783a29',2)+
      dot(560,246,11,ink,brass,2)+dot(560,246,8,pane)+line('M560 238V254M552 246H568',ink,1.8)+
      rect(509,264,103,71,'#154040',2)+rect(509,265,103,20,ink,2)+
      rect(512,267,97,16,'#793929',1)+line('M514 268H607M514 282H607',brass)+
      label(560,279,12,88,'SECONDHAND',lit?cream:'#e4be88')+
      rect(518,290,60,37,ink,2)+rect(521,292,54,31,pane,1)+
      rect(582,289,23,46,'#733b2c',1)+rect(585,292,17,21,pane,1)+
      line('M593 292V313M585 301H602M519 299H577M548 293V299',ink,1.6)+
      dot(598,320,1.6,brass)+rect(515,324,64,5,'#ba6e40',1);
    // The miniature in Minnow's letter has an apron, a green mat and a nick
    // in the bench. Only this pane glows through the piece of bottle glass.
    const bench = (lit&&north?rect(521,300,54,21,paint('bottle')):'')+
      (aboard?line('M527 318V310H536V318M525 311H538','#542c29',2):at(535,310,move('nod',dot(1,-5,5,'#3b2826')+path('M4 -7L8 -4L5 -3Z','#3b2826')+
        dot(6,-6,2,'none','#a26637',1)))+
      path('M526 320Q527 308 536 309L545 315L553 316V319Z','#332632')+
      path('M531 309L536 309L540 315H545V320H532Z','#18736a')+
      line('M532 310L535 318M540 316L550 317','#ffd484',1.3))+
      line('M560 318L568 307L562 303M557 318H569','#382632',2)+
      path('M563 301L555 304L564 309Z','#343437')+
      (lit?move('wink',glow(559,309,14)+dot(559,307,2,cream)):'')+
      dot(553,316,2.5,brass,ink)+rect(520,319,55,4,'#15564e')+
      line('M521 319H544L546 321L548 319H575','#77ddab',1.45);
    const timepiece = line('M512 240H485V249M511 248L499 240',ink,3)+
      dot(485,249,4,'none',brass,2)+rect(481,252,8,5,brass,1)+
      (lit?glow(485,271,33):'')+dot(485,271,17,ink,brass,2)+dot(485,271,13,lit?cream:'#bf9865','#9a532d',1.6)+
      at(485,271,repeat(12,i=>at(0,0,line('M0 -10V-11',ink,1.3),`rotate(${i*30})`)))+
      line('M479 267L485 271L493 265',ink,2)+
      at(485,271,move('tick',line('M0 3V-10','#b43c28',1.1)))+dot(485,271,1.8,'#b25532');
    return `<g filter="url(#ts-relief)">${house+bench+timepiece}</g>`;
  }

  function ferry(level,steel,aboard) {
    const lit=level>=2, pane=lit?paint('glass'):'#5b4c4a', stripe=steel?'#5292a8':'#d99b48';
    const steam = level===3 ? at(-52,-71,repeat(2,()=>move('smoke',
      path('M-8 0C-17 -3 -12 -12 -6 -10Q0 -18 6 -10Q14 -10 12 -3Q9 1 -8 0Z','#fae8c1')))) : '';
    const rig = steam+line('M-91 -5V-26M36 -57V-101M91 -8V-37',ink,2)+
      path('M35 -100Q22 -96 3 -100L8 -93L1 -88Q23 -84 35 -89Z','#df5331',ink,1.3)+star(24,-93,4)+
      path('M-54 -34L-60 -70H-42L-38 -34Z',ink)+
      path('M-59 -65H-42L-41 -59H-58Z','#dc6842')+rect(-61,-72,21,4,ink,1)+
      rect(-77,-41,101,39,'#e1bd80',2)+rect(-81,-44,108,6,ink,2)+
      repeat(6,i=>rect(-73+i*14,-36,12,21,ink,2)+rect(-71+i*14,-34,8,16,pane,1))+
      rect(10,-61,47,54,ink,2)+rect(12,-58,43,52,'#f3d69a',2)+rect(5,-63,57,6,ink,2)+
      rect(15,-54,37,26,ink,1)+rect(17,-52,33,22,pane)+line('M27 -53V-30',ink,2)+
      line('M19 -41V-34H25M21 -34V-30M25 -34V-30','#773829',2)+
      dot(39,-44,4.4,ink)+path('M32 -30Q32 -42 40 -41L47 -35V-30Z',ink)+
      path('M33 -46L35 -51H44L47 -47Z','#253448')+line('M47 -37L50 -32',ink,2);
    const child = rect(65,-19,16,10,'#95522f')+path('M65 -19L69 -31L76 -30L79 -19Z','#b6432b',ink,1.2)+
      dot(72,-34,5,'#ffd298',ink,1.3)+dot(74,-34,.9,ink)+
      path('M64 -35Q62 -43 73 -43L79 -38L82 -36Z','#24364a',ink,1.3)+line('M65 -37L78 -38',brass,1.5)+
      at(76,-27,move('dip',line('M0 0L6 -6','#b54028',3.3)+dot(6,-6,1.7,'#ffd298')));
    const hull = line('M-94 -10V-20H-77M57 -21L92 -24V-13M64 -21V-11M83 -23V-11',ink,1.6)+
      path('M-101 -13Q-13 -6 101 -17Q93 5 69 10H-85Z',ink,'#f9d694',1.5)+
      path('M-97 -8Q-15 -1 96 -12L93 -7Q-12 3 -94 -3Z','#b2442d')+
      line('M-89 3Q-7 8 85 1',stripe,2)+label(37,-15,8,36,'STARLING',ink)+pin(-78,-4)+pin(78,-7);
    // Sample the hanging cable itself to keep every lantern on the curve.
    function lanterns(x0,y0,cx,cy,x1,y1,n) {
      return line(`M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`,ink,1.15)+repeat(n,i=>{
        const t=(i+.5)/n,u=1-t,x=(u*u*x0+2*u*t*cx+t*t*x1).toFixed(1),y=(u*u*y0+2*u*t*cy+t*t*y1).toFixed(1);
        return at(x,y,line('M0 0V4',ink,1.3)+(lit?move(i%2?'wink':'flash',glow(0,6,11)):'')+
          rect(-2.6,3,5.2,6,lit?i%3?'#fff5b0':'#ff9b4e':'#8c5c43',2));
      });
    }
    const passenger=aboard?at(23,-42,
      dot(-1,-4,4,ink)+path('M1 -6L5 -4L2 -3Z',ink)+
      dot(3,-5,1.7,'none','#79472a',1)+
      path('M-6 10V1Q0-6 6 2L8 10Z','#36262b')+
      path('M-4 0L1 0L3 6H5V11H-4Z','#0a806b')+
      line('M-3 0L-1 6L5 7','#cbffd7',1)+
      at(-4,3,move('nod',line('M1 0L-4-4L-4-8',ink,2.4)+dot(-4,-8,1.5,ink)))):'';
    const boat = rig+passenger+lanterns(-91,-26,-8,-38,36,-100,10)+lanterns(36,-99,72,-69,91,-37,6)+child+hull;
    return at(357,367,move(steel?'cross':'brass',move('heave',boat)+
      (lit?move('wink',repeat(4,i=>at(-68+i*32,16,
        path('M-8 0H7L3 3H-10ZM-3 6H13L5 8H-4ZM-10 13H6L-1 15H-11Z','#ffd98c99')))):'')+
      move('tide',line('M-122 12Q-109 8 -91 12T-55 12M53 11Q78 15 98 9L111 11M-86 16H-32M21 15H69','#ffe2a1',1.7))));
  }

  function water(north,level) {
    const shimmer = (x,y,n,col) => at(x,y,repeat(n,i=>line(`M${(i*31)%29-18} ${i*4}q${4+i%6} -2 ${8+(i*7)%21} 0`,col,1.2+i%3*.45)));
    return rect(171,310,460,145,paint('water'))+
      move('swell',repeat(50,i=>line(`M${167+(i*101)%443} ${316+(i*37)%120}q10 -2 ${10+i%22} 0`,'#d3eeeb42',1.3)))+
      move('tide',shimmer(228,316,19,level?'#ffd77fbe':'#eec8ad4a')+shimmer(433,317,23,north?'#aaf4d866':'#fdc68975')+
      (level>=2?shimmer(549,359,22,'#ffb452bb')+shimmer(373,380,14,'#ffe085ab'):''));
  }

  function footlights(level,north) {
    const wave = (y,fill,edge,n) => {
      const d = `M137 ${y}`+repeat(13,i=>`q${n/2} ${i%2?7:10} ${n} -1`);
      return path(d+'V460H137Z',fill)+line(d,edge,2);
    };
    const waves = move('swell',wave(412,north?'#174962':'#284860','#78a4a8',43)+
      line('M255 420q12 4 25 0M413 414q18 5 30 1M550 417q21 3 35 -1','#accebe',1.3))+
      move('tide',wave(435,'#102937','#508994',45)+line('M302 444q16 4 32 -1M486 434q14 5 28 1','#6fabac',1.6));
    const pier = repeat(3,i=>at(183+i*38,397,rect(-5,-10,12,60,ink,2)+line('M-2 -8V40','#a8663b',2)+pin(1,13)))+
      path('M171 389H270L285 401H171Z','#925b39',ink,2)+rect(170,401,115,9,'#482e29')+
      line('M174 401H284M189 390L198 400M214 390L225 400M238 390L251 400',brass,1.4)+
      rect(236,375,12,19,ink,3)+rect(231,373,22,6,ink,3)+
      line('M182 363Q211 411 243 380Q248 378 249 384L236 387','#c99154',3.4)+
      line('M193 390V332Q193 323 205 323H218V330M194 340L209 324',ink,4)+
      at(218,330,move('dip',line('M0 0V7',ink,2)+path('M-10 11L0 4L10 11L7 29H-7Z',ink)+
        rect(-6,12,12,14,level>=2?paint('glass'):'#604f47',1)+(level>=2?glow(0,18,30)+dot(0,18,3,cream):'')+
        line('M-6 12L-5 26H5L6 12',ink,1.4)));
    return waves+pier;
  }

  return function theatreShow(s,hot) {
    const show=s.step==='show', level=show?3:s.turns||0, north=s.lens===1, steel=s.drive===1;
    const scene=heavens(north,s.memories,level,s.marks)+coast(north,level,s.memories,s.marks)+water(north,level)+
      workshop(level,north,s.aboard)+ferry(level,steel,s.aboard)+footlights(level,north)+
      rect(178,130,444,318,paint('fibre'))+rect(178,130,444,318,paint('shade'))+rect(178,130,444,19,paint('edge'));
    const spot=(i,label,x,y,r,sx,sy)=>{
      const read=!!(s.discoveries&(1<<i));
      const sparkle=at(sx,sy,'<g class="ts-clue">'+glow(0,0,20)+star(0,0,11,'#fffae5')+
        dot(0,0,12.5,'none','#fff6c1',.9)+'</g>');
      return hot('scene'+i,label,sparkle,x,y,r).replace('role="button"',
        'role="button" class="ts-spot'+(read?' seen':'')+'" aria-pressed="'+read+'"');
    };
    const boarding=s.aboard?at(357,367,move(steel?'cross':'brass',move('heave',
      hot('bridge','Visit the wheelhouse and signal the shore',glow(30,-56,19)+star(30,-56,8),29,-40,83,74)))):'';
    const targets=show?spot(0,'Look through the shop window',543,285,73,594,270)+
      spot(1,'Look at the ferry landing',232,383,49,218,347)+
      spot(2,'Trace the constellation',406,190,52,409,187):'';
    return materials(north)+(show?motion:'')+
      `<g clip-path="url(#ts-window)" stroke-linejoin="round" stroke-linecap="round">
        <g aria-hidden="true" pointer-events="none" class="${show?'ts-playing':''}${show&&!s.running?' ts-still':''}">
          ${scene}${level<3?rect(178,130,444,318,['#0d162981','#0d16294d','#0d16291a'][level]):''}
        </g>${targets}<g class="${show?'ts-playing':''}">${boarding}</g>
      </g>`;
  };
})();

/* Hand-built paper shapes for the basin, the trams and their passengers. */
'use strict';
const TramArt = (() => {
  let seed = 2087;
  function rand() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296 }
  const int = (a,b) => Math.floor(rand() * (b-a+1)) + a;
  const choose = list => list[int(0,list.length-1)];
  const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const path = (d,fill,attr='') => `<path d="${d}" fill="${fill}" ${attr}/>`;
  const box = (x,y,w,h,fill,attr='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${attr}/>`;
  const dot = (x,y,r,fill,attr='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
  const at = (x,y,k,inside) => `<g transform="translate(${x} ${y}) scale(${k})">${inside}</g>`;
  const lines = (d,c,w=1) => path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
  const gold = '#ffcd79', navy = '#122937';
  function scenery() {
    seed=2087;
    let s = `<defs>
      <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
        <stop stop-color="#0b1c34"/><stop offset=".48" stop-color="#252e51"/>
        <stop offset=".73" stop-color="#535170"/><stop offset=".9" stop-color="#d07a69"/>
        <stop offset="1" stop-color="#ffbb76"/></linearGradient>
      <linearGradient id="sea" x1="0" x2="0" y1="0" y2="1">
        <stop stop-color="#457182"/><stop offset=".21" stop-color="#2a5869"/>
        <stop offset=".64" stop-color="#163c50"/><stop offset="1" stop-color="#112f42"/>
      </linearGradient>
      <radialGradient id="aura"><stop stop-color="#ffdc85" stop-opacity=".68"/><stop offset="1" stop-color="#ffba72" stop-opacity="0"/></radialGradient>
      <pattern id="fleck" patternUnits="userSpaceOnUse" width="157" height="161">
        ${repeat(195,()=>box(int(0,157),int(0,161),int(1,3),1,choose(['#fbd8a1','#051927'])))}
      </pattern>
      <pattern id="lights" patternUnits="userSpaceOnUse" width="51" height="35">
        ${repeat(24,i=>box((i%6)*8+2,Math.floor(i/6)*9,3,4,choose(['#ffd591','#293d54','#c58358','#ffb76a','#162f44'])))}
      </pattern>
      <g id="pine"><path d="M-1 0v-8h-7l5-8h-3l4-9h-2l4-12 5 13H3l5 9H5l5 7H2v8z" fill="#102d38"/><path d="m0-35 5 11H2l5 8H4l4 7H0z" fill="#224746"/></g>
      <g id="lamp"><path d="M0 0v-22h7" fill="none" stroke="#1b313a" stroke-width="2"/><circle cx="7" cy="-21" r="13" fill="url(#aura)"/><circle cx="7" cy="-21" r="2" fill="#ffcf78"/></g>
      <g id="mast">
        <path d="M-10 0 0-84 10 0m-16-29H6m-13 9L5-40H-5l12 20zm3-23 7-14h-6l7 14zM0-80v-16" fill="none" stroke="#223347" stroke-width="2"/>
        <path d="M-30 0 0-75 31 0" fill="none" stroke="#253746" stroke-width="1"/><circle cy="-96" r="7" fill="url(#aura)"/><circle cy="-96" r="2.2" fill="#ff8458"/>
      </g>
    </defs>`;
    s+=box(-2000,-2000,5000,4000,'#0b1c34')+box(-2000,-165,5000,327,'url(#sky)');
    s+=repeat(148,()=>dot(int(-390,1390),int(-240,82),choose([.6,.7,1,1.3]),'#ffe5af',`opacity=".${int(4,9)}"`));
    s+=dot(593,72,151,'url(#aura)')+dot(593,72,48,'#ffe3a2')+dot(592,71,44,'#ffe8b1');
    s+=path('M-300 85Q80 47 175 64T396 83Q140 67-300 99M674 64l189-27 207 8-180 4zM336 43l114-8 75 4zM470 77l95-6 55 6zM512 86l222-7 58 11z','#f6a27e','opacity=".32"');
    for(let i=0;i<3;i++){
      let d='M-500 165';
      for(let x=-500;x<1700;x+=int(24,61))d+=` L${x} ${Math.round(115+16*i-43*Math.abs(Math.sin(x*.006+1.5)) +int(-14,12))}`;
      s+=path(d+'V165Z',['#73576a','#4c4a62','#333e54'][i]);
    }
    s+=repeat(7,i=>at(395+i*21,int(37,76),choose([.6,.8,1,1.2]),lines('M-6-2Q-1-2 0 2Q2-2 6-2','#1b2b41',1.6)));
    s+=at(181,129,1,'<use href="#mast"/>')+at(234,125,.78,'<use href="#mast"/>')+at(957,132,.73,'<use href="#mast"/>');
    s+=lines('M181 48Q210 91 234 64M181 55Q210 98 234 71','#28344a');
    for(let x=-440;x<1450;){
      const w=int(6,23),h=int(9,39)+Math.round(Math.abs(Math.cos(x/88))*11);
      s+=box(x,162-h,w,h,choose(['#21354a','#29394f','#2a4357','#253a50']))+box(x+1,165-h,w-2,h-4,'url(#lights)','opacity=".62"');
      if(rand()<.24)s+=box(x+3,156-h,3,9,'#243647');
      x+=w;
    }
    s+=box(-2000,161,5000,2000,'#112f42')+box(-2000,161,5000,550,'url(#sea)');
    s+=box(-1800,161,4700,2,'#de9773','opacity=".48"');
    s+=repeat(120,i=>{const x=int(-150,1150);return `<g opacity=".${int(1,4)}">${repeat(5,k=>box(x+int(-4,4),164+k*int(3,10),int(2,9),int(1,3),choose(['#ffb96d','#7599a3','#fe8f53'])))}</g>`});
    s+=repeat(122,()=>{let y=int(163,373),d=Math.round(14+(y-160)*.53);return box(587+int(-d,d),y,int(6,38),int(1,3),choose(['#f9b879','#ffdd8f','#fb996a']),`opacity=".${y>240?1:int(2,7)}"`)});
    s+=repeat(500,()=>{const x=int(-260,1260),y=int(184,820),w=int(4,36);return path(`M${x} ${y}l${w} -1 4 1 -${w} 1z`,choose(['#91b9b9','#051d36','#74a3b1']),`opacity=".${int(1,3)}"`)});
    // The dry edges of the old hill and the eastern industrial shore.
    s+=island('M-500 164H-95L91 193 141 251 91 292 21 314 39 400-62 476-500 476Z');
    s+=island('M1500 184H1112L945 226 971 281 1031 307 991 382 1050 429 1500 429Z');
    s+=island('M-400 672 13 544 120 506 218 510 324 578 352 685 465 761 465 1240H-400Z');
    s+=island('M1480 507 994 515 890 504 738 539 681 624 620 649 652 787 550 1200H1480Z');
    for(const [x,y,w,h] of [[244,243,108,52],[750,243,117,52],[130,398,91,55],[870,398,102,56],[500,400,104,70],[245,552,94,50],[750,552,113,49]]) {
      s+=island(`M${x-w} ${y-4}l21 -${h-23} ${w-35} -19 ${w-10} 6 24 ${h-28} -12 32 -${w-12} ${h-18} -${w-34} -11z`);
    }
    // Quays, breakwaters and racks of drying nets.
    s+=repeat(5,i=>pier(327+i*20,649+i*3,40+i*7))+repeat(4,i=>pier(902+i*20,520-i*3,-43));
    s+=pier(543,436,70)+pier(559,434,47)+pier(678,233,-40)+pier(825,220,-26);
    for(let i=0;i<14;i++)s+=house(int(-100,73),int(213,279),int(18,31),int(20,70));
    for(let i=0;i<11;i++)s+=house(int(987,1130),int(240,292),int(18,34),int(30,93));
    for(let i=0;i<15;i++)s+=pine(int(44,150),int(199,269),int(6,12)/10);
    for(const [x,y,w,h] of [[194,229,22,29],[215,226,28,40],[243,225,29,60],[274,229,35,26],[80,384,27,42],[111,377,33,60],[142,374,26,32],[174,386,21,30],[453,380,29,46],[481,379,34,29],[512,376,33,38],[553,388,19,24],[186,539,31,42],[225,533,21,34],[255,541,23,53],[279,541,27,72],[304,543,23,35],[714,224,31,29],[748,223,22,41],[776,228,27,30],[838,379,32,28],[870,381,34,35],[903,386,27,24],[723,541,26,39],[762,536,28,29],[790,535,32,53]])s+=house(x,y,w,h);
    // Clock tower and its copper roof over Upper Hall.
    s+=at(255,195,1,box(-10,-24,20,32,'#996957')+box(-8,-20,16,24,'#c38b65')+path('M-13-24 0-49 14-24Z','#183348')+lines('M0-47v-12',navy,2)+dot(0,-13,7,'#ffde8b')+lines('M0-18v5h4',navy,1.4));
    // Circular Exchange, with glazed roof.
    s+=at(500,361,1,path('M-44 17V-4Q0-60 44-4v21z','#183342')+path('M-40-4Q0-54 40-4Z','#729092')+lines('M-25-3Q0-54 26-3M0-29V-4M-43-4H43','#173947',3)+repeat(9,i=>box(i*9-38,1,5,12,choose([gold,'#c27b56','#f5e1a9'])))+lines('M0-29v-16','#233749',3)+path('M1-45 19-40 1-36Z','#ff845a'));
    // North Pier lighthouse.
    s+=at(794,217,1,path('M-10 0-5-51H5L10 0Z','#f1c896')+path('M-7-31H7L8-18H-8ZM-12-52 0-64 12-52Z','#bd5945')+box(-7,-51,14,9,'#ffe185')+lines('M-10-42H10M-7-51H7',navy,2)+dot(0,-46,25,'url(#aura)'));
    s+=path('M786 167 655 147 640 174 786 174Z','#ffe195','opacity=".19"');
    // Fish market tent roofs and the boatyard crane.
    s+=at(879,370,1,repeat(8,i=>path(`M${i*10-40} -8h10l4 14h-10z`,i%2?'#e26f51':'#ffdb98'))+lines('M-36 6v14M42 6v14',navy,2));
    s+=at(897,549,1,lines('M-6 0 0-85 7 0M-5-21 4-45H-4L5-21ZM-29-72H68L0-85ZM62-72v31m0-2q8 8-2 9',navy,3)+box(-28,-71,24,16,'#a46748')+box(-25,-68,12,8,gold)+dot(0,-87,3,'#ec7253'));
    for(let i=0;i<12;i++)s+=pine(int(103,173),int(504,549),int(7,15)/10);
    for(let i=0;i<26;i++)s+=house(int(-109,156),int(580,710),int(17,45),int(20,73));
    for(let i=0;i<27;i++)s+=house(int(872,1110),int(568,722),int(22,51),int(20,77));
    for(let i=0;i<22;i++)s+=pine(int(141,321),int(630,715),int(8,21)/10);
    for(let i=0;i<20;i++)s+=pine(int(683,860),int(631,712),int(9,18)/10);
    for(const [x,y] of [[201,242],[322,235],[72,410],[179,406],[827,238],[832,401],[933,402],[548,413],[441,412],[298,556],[677,566],[819,555],[345,652],[889,544]])s+=at(x,y,1,'<use href="#lamp"/>');
    s+=boat(507,241,.76)+boat(380,577,.91)+boat(66,491,.56)+boat(953,317,.58);
    s+=repeat(12,i=>at(int(458,583),int(532,625),.8,lines('M-4 0h8M-8 3H4','#639698',1.3)+path('M-2 0 0-8 2 0Z','#e7a46d')));
    s+=box(-500,-290,2000,1400,'url(#fleck)','opacity=".12"');
    return s;
  }
  function island(d) {
    return path(d,'#142d3d','stroke="#79a2a3" stroke-width="2" transform="translate(0 10)"')+
      path(d,'#315157','stroke="#1c3540" stroke-width="7" stroke-linejoin="round"')+
      path(d,'#365655','stroke="#7a8a78" stroke-width="2" stroke-linejoin="round"')+
      path(d,'url(#fleck)','opacity=".2"');
  }
  function pine(x,y,k){return at(x,y,k,'<use href="#pine"/>')}
  function pier(x,y,h){return at(x,y,1,box(-6,Math.min(0,h),12,Math.abs(h),'#182d36')+repeat(Math.floor(Math.abs(h)/5),i=>box(-5,Math.min(0,h)+i*5,10,4,'#6a6557')))}
  function house(x,y,w,h) {
    let c=choose(['#3f5460','#725452','#575669','#335364','#93624e','#456575']);
    return at(x,y,1,box(0,-h,w,h,c)+path(`M${w} 0l8-5v-${h}l-8 5Z`,'#162f3f')+
      path(`M-2 -${h}l9-6h${w+3}l-8 6Z`,choose(['#bd7256','#82726c','#486274']))+
      box(w-8,-h-11,4,8,'#243e47')+
      repeat(Math.floor((h-2)/10),j=>repeat(Math.floor((w-2)/7),i=>box(4+i*7,5+j*10-h,3,5,choose(['#f6b56f','#183649','#e39056','#183649','#ffe19d']))))+
      box(0,-3,w,3,'#293a42'));
  }
  function boat(x,y,k){
    return at(x,y,k,lines('M-68 1h93M-48 5h56M-20 9h12m6 0h13','#90afae',1.7)+
      path('M-34-9H35L24 0H-27Z',navy)+box(-23,-22,38,12,'#d7ad75')+box(-27,-24,46,3,navy)+
      box(-12,-34,6,10,navy)+box(4,-36,2,12,navy)+dot(5,-36,3,gold)+repeat(5,i=>box(i*7-20,-20,5,7,i%3?gold:navy))+
      lines('M-31-7H29','#d16448',3)+dot(27,-9,12,'url(#aura)'));
  }
  function car(id){
    const c=id==='A'?'#ffb340':'#70d6db', dark=id==='A'?'#b45731':'#2c8293';
    return `<g>
      <ellipse cx="0" cy="0" rx="43" ry="9" fill="#061a2b" opacity=".5"/>
      <path d="M-14-49 1-59 16-49 0-41Z" stroke="#102333" stroke-width="4" fill="none"/>
      <path d="M-10-60h22" stroke="#0e2433" stroke-width="4" stroke-linecap="round"/>
      <rect x="-33" y="-13" width="66" height="11" fill="#112735" rx="5"/>
      <rect x="-39" y="-45" width="78" height="38" fill="${c}" rx="7" stroke="#102738" stroke-width="4"/>
      <path d="M-36-14H36v4h-72Z" fill="${dark}"/>
      <rect x="-37" y="-42" width="74" height="20" rx="5" fill="#fff0bd"/>
      <rect x="-39" y="-48" width="78" height="7" rx="3" fill="#172c35"/>
      <path d="M-32-47H32" stroke="#a9b5ad" stroke-width="2.5"/>
      ${[-34,-22,13,25].map(x=>box(x,-38,9,14,'#193542','rx="1"')+path(`M${x+1}-37h7l-7 10Z`,'#638188')).join('')}
      <rect x="-12" y="-41" width="24" height="30" fill="#112936" rx="2"/>
      <text x="0" y="-19" text-anchor="middle" fill="${c}" font-family="Arial,sans-serif" font-weight="900" font-size="23">${id}</text>
      ${[-31,31].map(x=>dot(x,-17,9,'url(#aura)')+dot(x,-17,3,'#fff6c7')).join('')}
    </g>`;
  }
  function poster(){
    return `<svg class="poster" viewBox="0 0 340 207" aria-hidden="true">
      <defs><clipPath id="frame"><path d="M0 207V95Q36 0 170 0T340 95V207Z"/></clipPath></defs>
      <g clip-path="url(#frame)">
        <path fill="#f3a955" d="M0 0h340v207H0Z"/><circle fill="#ffdf94" cx="230" cy="81" r="61"/>
        <path d="M0 51 115 73 0 70M196 58l166-19v12zm-65 24 235-9-100 11Z" fill="#fff0bb"/>
        <path d="M0 96 40 77 91 90 132 66 194 82 245 68 265 78 340 53v104H0Z" fill="#b86646"/>
        <path d="M0 101 50 90 128 117 210 89 268 105 341 72v108H0Z" fill="#477071"/>
        <path d="M0 136H340V207H0Z" fill="#31616a"/>
        <path d="M6 156h100l-20 3H6zm183 30h134l-71 4h-63zM0 191h125l-22 2H0zm188-30h161v2H195zm40 10h52l-9 3h-51z" fill="#e6af6b"/>
        <g fill="#183743"><path d="M319 177V37h-4v140zm-50-74 49-64v5l-43 59zM24 170V15h-4v155Z"/>
        <path d="M-6 134 346 164v11L-6 148zm20 9v49l8 3v-48zm119 11v58h13v-57zm143 14v46h18v-45z"/>
        </g>
        <g fill="none" stroke="#183743" stroke-width="2.2"><path d="M-5 25Q112 46 159 32T351 12M-4 11Q135 34 162 25T350 7"/>
        <path d="M126 65 159 33 190 58 153 85Z" stroke-width="4"/></g>
        <path d="M44 76 189 54 273 68v84l-86 7-143-21Z" fill="#132f39"/>
        <path d="M48 80 192 60v91L48 134Z" fill="#be4c32"/>
        <path d="M191 59 269 70v76l-78 6Z" fill="#e16c3c"/>
        <path d="M45 79 269 68l-76-17ZM189 148l85-6v10l-85 7Z" fill="#172f3b"/>
        <path d="M46 81 190 65v53L46 116Z" fill="#f5d399"/>
        ${repeat(9,i=>box(51+i*15,85-i*1.6,11,26+i*1.5,'#183845','rx="1"'))}
        <path d="M199 73 264 80v38l-65-1Z" fill="#f9d991"/>
        <path d="M203 78 231 81v32h-28zm32 3 25 2v30h-25Z" fill="#173340"/>
        <path d="M206 80 226 82l-20 24Zm31 4 19 2-19 21Z" fill="#52777a"/>
        <path d="M198 119H266v6l-68 1zm-151 0 142 6v6l-142-10Z" fill="#f9da97"/>
        <path d="M162 72h17v73h-17ZM80 79h11v59H80Z" fill="#173340"/>
        <circle cx="232" cy="135" r="10" fill="#172f3b"/><circle cx="232" cy="135" r="6" fill="#ffe5a0"/>
        <path d="M45 72 186 48 274 64v7l-85-12L44 79z" fill="#152f39"/>
        ${lines('M235 28q5-1 8 4 2-5 8-5M255 38q6-2 9 2 3-5 7-5','#193743',2)}
        ${box(0,0,340,207,'url(#fleck)','opacity=".23"')}
      </g>
    </svg>`;
  }
  function portrait(i){
    const n=i%6, skin=['#edaf80','#b86e4c','#e6a976','#93553f','#d69362','#edbc8e'][n];
    const hair=['#382c31','#222d39','#eee0bf','#2a2734','#523336','#a45637'][n];
    const coat=['#b74933','#3b6b78','#856053','#e0a046','#30546b','#438487'][n];
    const bg=['#e6b35a','#86bdb4','#df9c6b','#8bb7bc','#db8a64','#e4c17e'][n];
    const styles=[
      '<path d="M15 49Q8 10 39 10Q64 9 64 45L53 64H26Z"/><circle cx="25" cy="15" r="12"/>',
      '<path d="M19 48V25Q21 8 42 10T62 30L55 52Z"/>',
      '<path d="M18 45Q10 19 27 16Q38 2 55 14Q67 17 58 45Z"/>',
      '<circle cx="26" cy="28" r="16"/><circle cx="44" cy="21" r="17"/><circle cx="57" cy="31" r="13"/><circle cx="21" cy="45" r="13"/><circle cx="56" cy="46" r="15"/>',
      '<path d="M17 51V24Q19 11 37 10T62 22L57 51Z"/>',
      '<path d="M18 56Q9 11 38 11Q69 11 63 60Z"/><circle cx="56" cy="54" r="12"/>'
    ];
    return `<svg class="portrait" viewBox="0 0 80 80" aria-hidden="true" style="border-radius:50%;background:${bg}">
      <g fill="${hair}">${styles[n]}</g>
      <path d="M6 82Q7 64 30 60H50Q73 62 76 82Z" fill="${coat}"/>
      <path d="M32 46v14l-5 2q12 18 26 0l-6-2V46Z" fill="${skin}"/>
      <path d="M32 48v10q9 7 15-1v-9Z" fill="#763d30" opacity=".45"/>
      ${dot(21,40,5,skin)+dot(58,40,5,skin)}
      <path d="M21 33Q21 15 39 15T58 34L56 46Q52 58 40 59Q27 59 23 48Z" fill="${skin}"/>
      <path d="M19 36Q12 11 39 11T60 37L53 28 45 21Q37 31 22 30Z" fill="${hair}"/>
      ${dot(31,38,2,'#202733')+dot(48,38,2,'#202733')}
      ${lines('M27 33q4-2 8 0M44 33q4-2 8 0',hair,1.8)}
      ${lines('M40 39l-2 5h3M35 49q5 4 10-1','#703c30',1.5)}
      ${n===1||n===4?path('M20 31 26 44Q31 54 39 50Q47 52 54 45L59 32 56 50Q53 62 40 62Q25 61 23 49Z',hair):''}
      ${n===1||n===5?path('M16 21Q20 4 39 4T63 21v7H16Z',n===1?'#bd5234':'#254a5a')+box(15,21,49,7,n===1?'#f78745':'#386e7b','rx="2"'):''}
      ${n===2||n===4?lines('M23 37h15q0 10-7 10t-8-10m18 0h15q0 10-7 10t-8-10m-3 1h3','#24333a',2):''}
      ${n===0||n===2||n===5?path('M22 58q18 11 34 0l5 9-16 5 7 10H38l-4-10-14-6Z',n===0?'#ffe3a3':'#ab4933'):path('M19 64 29 59 40 70 50 59 61 64 48 76 40 70 31 76Z','#f3d9a1')}
    </svg>`;
  }
  return {scenery,car,poster,portrait};
})();

'use strict';

const FarArt = (() => {
  let print = 0;
  const night = '#040e1e', deep = '#0a2136', teal = '#4b939e', foam = '#a4e7df';
  const ivory = '#fff6cc', gold = '#ffb34e';
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const path = (d, fill, a=1) => `<path fill="${fill}" opacity="${a}" d="${d}"/>`;
  const line = (d, color, w=1, a=1) =>
    `<path d="${d}" stroke="${color}" stroke-width="${w}" opacity="${a}" fill="none"/>`;
  const oval = (x,y,rx,ry,c,a=1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${a}"/>`;
  const at = (x,y,s,art,angle=0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${art}</g>`;
  const star = (x,y,r,c=ivory) => at(x,y,r,path('M0-1L.16-.16 .8 0 .16 .16 0 1-.16 .16-.8 0-.16-.16Z',c));

  function inks(seed) {
    const id = 'gs-far-' + (++print) + '-';
    const defs = [];
    function ink(tag, attrs, body) {
      const key = id + defs.length;
      defs.push(`<${tag} id="${key}" ${attrs}>${body}</${tag}>`);
      return 'url(#' + key + ')';
    }
    const wash = (...colors) => ink('linearGradient','x2="0" y2="100%"',colors.map((c,i) =>
      `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join(''));
    const halo = c => ink('radialGradient','',`<stop stop-color="${c}"/>
      <stop offset=".43" stop-color="${c}" stop-opacity=".33"/>
      <stop offset="1" stop-color="${c}" stop-opacity="0"/>`);
    const hatch = ink('pattern','patternUnits="userSpaceOnUse" width="5" height="5"',
      line('M-1 6L6-1M4 6L6 4M-1 1L1-1',night,1.3));
    const grain = ink('pattern','patternUnits="userSpaceOnUse" width="59" height="47"',
      [ivory,night].map((c,k)=>line(repeat(31,i =>
        'M'+(i*31+17*k)%59+' '+(i*23+i*i*3+9*k)%47+'h'+(1+i%3)),c,1+k*.4)).join(''));
    let state = (seed & 65535) + 1;
    const rand = n => {
      state = (Math.imul(state,1664525) + 1013904223) >>> 0;
      return Math.floor(n * state / 4294967296);
    };
    // Clip only the reflected ink. Alternating thin and thick gaps leave clear water between the cuts.
    function rippleBands(x,y,w,h,art) {
      const bands = repeat(Math.ceil(h/5),i =>
        'M'+x+' '+(y+5*i)+'h'+w+'v'+[3,1,2,4,1,3,2][i%7]+'h-'+w+'Z');
      const clip = ink('clipPath','clipPathUnits="userSpaceOnUse"',path(bands,night));
      return `<g clip-path="${clip}">${art}</g>`;
    }
    return {id,defs,wash,hatch,grain,rand,rippleBands,amber:halo('#ff9f3c'),glow:halo('#70fff0')};
  }

  // A print's broken strokes line up across the different visits to the lake.
  function shimmer(p,x,y,w,h,c,n=22) {
    return [1,.54].map((a,j)=>line(repeat(n,i=>{
      const t = (i+p.rand(5)*.2)/n;
      const width = Math.ceil(w*(.3+t*.7));
      const len = 2+p.rand(width);
      return 'M'+(x+p.rand(width*2)-width-Math.floor(len/2))+' '+(y+Math.floor(h*t))+'h'+len;
    }),c,j?1:1.55,a*(j ? .65 : .72))).join('');
  }

  const fir = (x,y,h,c=night) => at(x,y,h/100,path(
    'M-2 0V-15L-25-10-11-25-19-22-9-35-20-30-10-45-14-42-5-58-12-52-5-69-8-66-2-83 0-100 5-74 8-69 4-70 12-55 7-58 16-42 9-45 19-30 11-34 25-16 13-21 22-12 2-17V0Z',c)+
    (h>=75?at(0,0,x<325?'1 1':'-1 1',
      path('M1-90L3-78 1-81ZM2-73L10-57 5-62ZM6-53L13-44 10-45 5-49ZM8-40L16-32 10-35ZM3-34L17-22 8-26 13-23 5-27Z','#234557',.78)+
      line('M1-39V-28M1-17V-4M7-52L13-45',teal,.68,.44)):''));

  function valley(p,scene) {
    const dark = scene==='carry' || scene==='cut';
    const sky = dark?p.wash('#010512','#07152a','#17354b','#527c83'):
      p.wash('#040e26','#113454','#287285','#9bdbca');
    const water = p.wash(dark?'#366172':'#57969e','#133954','#0c233c','#030d1c');
    const crags = 'M0 65L40 72 77 94 120 80 144 87 181 65 204 81 220 77 255 97 275 93 316 115 358 98 376 101 417 75 436 79 458 62 488 82 499 79 517 89 576 46 597 58 650 28V146H0Z';
    return path('M0 0H650V150H0Z',sky)+
      oval(354,133,273,98,p.glow,dark ? .18 : .5)+
      [1,1.5,2].map((w,j)=>line(repeat(142>>j,()=>'M'+p.rand(650)+' '+p.rand(113)+'h'+w),
        j===2?ivory:foam,w,.43+.15*j)).join('')+
      star(195,28,5)+star(474,40,4)+star(517,21,3)+star(268,50,3)+
      oval(117,46,74,63,p.glow,.44)+
      path('M127 23A24 24 0 1 0 139 57Q105 67 112 37Q116 26 127 23Z',ivory)+
      line('M96 65A30 30 0 0 1 127 17M142 62Q132 78 109 75',foam,1,.6)+
      path('M12 61L103 51 84 56 152 51 101 60ZM355 63L490 48 443 56 525 50 411 62ZM155 44L245 37 215 42Z',foam,.27)+
      line('M25 67L90 61M120 59L177 53M416 65L517 55M192 47L225 43',foam,1,.6)+
      path(crags,dark?'#172d44':'#346582')+path(crags,p.hatch,.26)+
      path('M120 80L144 87 181 65 173 76 179 74 144 92ZM181 65L203 81 191 76 197 86 180 72ZM358 98L376 101 417 75 397 96 400 90 376 104ZM428 86L458 62 455 71 468 84 458 78 452 86 452 74ZM517 89L576 46 560 70 568 57 536 85Z',foam,dark ? .14 : .43)+
      line('M121 81L107 91M163 80L151 91M160 91L171 85M183 78L176 92M192 83L199 92M220 77L209 93M275 93L252 107M285 103L277 109M373 113L400 94M406 99L418 81M440 89L431 101M457 85L452 96M525 91L542 82M566 75L576 51',foam,1.3,.27)+
      path('M0 74L72 98 116 96 153 109 180 101 210 113 228 104 282 126 316 119 354 125 401 109 428 111 494 93 507 94 598 62 650 52V146H0Z','#183d58')+
      path('M82 112L247 119 343 132 482 111 532 109 451 122 421 122 347 137 274 137Z',foam,.38)+
      path('M0 74L69 96 97 113 157 120 185 128 257 136 304 142 395 137 487 125 580 88 650 64V152H0Z','#0a283f')+
      repeat(37,i=>fir(i*5,103+Math.floor(i*.85),13+p.rand(27),'#0a283f'))+
      repeat(29,i=>fir(480+i*6,133-i*2,16+p.rand(33),'#0a283f'))+
      path('M113 136L268 134 324 139 480 126 438 136 342 140 444 139 387 145H202Z',foam,.62)+
      path('M0 144H650V250H0Z',water)+
      path('M0 144H262L153 152 207 153 117 168 0 195ZM650 144H481L580 161 492 168 650 193Z',deep,.63)+
      [night,teal,foam].map((c,j)=>line(repeat(89-j*15,()=>
        'M'+p.rand(650)+' '+(145+p.rand(105))+'h'+(3+p.rand(39))),c,[2.3,1.4,1][j],.37)).join('')+
      shimmer(p,117,146,34,61,foam)+
      line('M204 145H430M283 149H375M139 151H235M195 155H301',foam,1.4,.74)+
      (dark?path('M0 0H650V250H0Z','#020916',.21):'');
  }

  function drownedStreet(p) {
    // On the first visit only the bell roof and the tops of the poles are still above water.
    const belfry = 'M-44 0L-27-10H-9V-26L0-48 9-26V-13H29L43 0Z';
    return p.rippleBands(160,161,157,49,at(238,162,'1 -.84',path(belfry,night,.52)+
      line('M-8-24L0-49 10-24M7-20V-6M-29-9L-4-10M11-11H28',teal,3,.8)))+
      at(238,161,1,path(belfry,'#09223a')+
        path('M-11-25L0-50 1-27ZM-43 0L-28-10H-10L-31 0ZM8-12H29L19 0H8Z','#26506a')+
        line('M-12-25L0-50 11-25M0-49V-56M-11-25H10M-44 0L-28-10H-10M8-13H29L43 0',teal,1.5)+
        path('M-5-13V-19A2 2 0 0 1-1-19V-13ZM2-13V-19A2 2 0 0 1 6-19V-13Z',teal))+
      line('M29 91Q126 159 164 129Q183 153 197 158M29 96Q112 154 154 130Q180 159 192 161',deep,1.5)+
      line('M163 170L155 127M144 131L168 127M149 137L165 134M151 131L150 124M163 129L162 122',night,2.7)+
      line('M151 127H155M161 124H165M156 136L161 162M146 170H178M199 162H294M230 167H261M207 171H223',foam,1.3,.76)+
      line('M275 81Q282 80 286 85Q288 78 295 78M302 72Q306 71 309 74Q310 70 314 69M251 92Q255 90 258 94Q261 89 265 90',deep,1.8);
  }

  function farPier(p,lit) {
    return (lit?oval(551,159,86,80,p.amber,.45)+
      p.rippleBands(488,155,119,63,path('M530 155H539L550 200 519 206ZM546 154H554L564 219H540ZM562 152H568L576 204H564ZM575 152H582L594 189H581Z',gold,.43)):'')+
      shimmer(p,554,150,29,71,lit?gold:deep)+
      path('M501 142L555 125 583 126 617 110 650 97V163L590 159 568 151Z',night)+
      fir(516,140,51)+fir(586,135,75)+fir(613,147,108)+fir(642,137,135)+
      at(556,137,1,
        (lit?oval(0,-12,70,50,p.amber,.8):'')+
        path('M-29 0V-23L-12-40H15L27-22V0ZM10-36V-49H17V-34Z',night)+
        path('M-27 0V-22L-13-36 1-22V0Z','#193c4e')+
        path('M-33-20L-13-42H15L32-20H0L-13-35-27-20Z',deep)+
        line('M-33-20L-13-42H15L32-20M-13-41L4-21H28M10-48H17',teal,1.8)+
        path('M-23-17H-14V-6H-23ZM-10-18H-3V0H-10ZM7-17H14V-8H7ZM17-17H24V-8H17ZM-16-27H-10V-22H-16Z',lit?ivory:'#081725')+
        (lit?oval(-6,-9,34,29,p.amber,.78)+line('M-21-12H-14M-19-17V-6M6-13H24',night)+
          path('M-10 0H-3L17 8H-72Z',gold,.67)+
          line('M-10-17H-3V0H-10M-22-17H-15M7-17H14M17-17H24',ivory,2)+
          path('M12-49Q-8-54 2-62T-10-78Q19-75 7-64T16-49Z',foam,.49):''))+
      path('M418 143H582V150H418ZM423 137H429V174H423ZM486 139H492V165H486ZM537 140H544V161H537ZM580 135H588V163H580ZM427 166L452 148H457L427 172ZM539 155L513 148H504L539 159Z',night)+
      line('M417 143H582M422 137H430M485 139H493M537 140H545M579 135H589',lit?gold:foam,1.65)+
      line('M425 151V163M490 151V160M538 150V159M421 147H571',teal,1,.7)+
      line('M417 175H435M481 166H507M529 162H555M567 167H604',foam,1.5,.57);
  }

  function lantern(p,x,y,s,lit=true,angle=0) {
    return at(x,y,s,
      (lit?oval(0,0,39,39,p.amber,.94):'')+
      line('M-4-7V-11A4 4 0 0 1 4-11V-7',night,2)+
      path('M-8-6L-4-10H4L8-6 6 8H-6Z',lit?'#6c382d':night)+
      path('M-5-5H5L4 6H-4Z',lit?gold:'#214155')+
      path('M-2-4H2V5H-2Z',lit?ivory:deep)+
      line('M-8-6H8M-6 8H6M-5-5L-4 5',lit?ivory:foam,1.45),angle);
  }

  function sable(p) {
    // The second reflection grows antennae, then two sweeping, translucent sails.
    const wing = 'M0 0C48 4 76-61 151-47C118-42 117 1 77 13Q108 23 124 48Q71 22 46 35Q20 48 0 70Z';
    const veins = 'M1 22Q64-34 134-43M3 32Q97-11 134-43M9 34Q53 3 90 9M24 28Q73 8 109 38M17 33Q59 21 84 27M2 57Q22 24 71 23';
    const half = () => path(wing,'#41c7c2',.29)+path(wing,p.hatch,.36)+
      line(wing,foam,1.6,.8)+line(veins,foam,1.25,.67)+
      path('M6 4Q64-35 106-39Q62-18 25 18ZM12 45Q60 5 114 40Q56 19 12 51Z',foam,.41)+
      line('M4 4Q43-8 67-47T116-70M11 45C52 8 120 58 167 30M10 58C49 35 89 91 146 59',foam,1.3,.82)+
      line('M5 6L38-7 65-19 87-34 120-41 95-15 76 6 35 19 56 24 91 27 119 45M13 44L35 19 38-7',ivory,1,.81)+
      [[38,-7],[65,-19],[87,-34],[120,-41],[95,-15],[76,6],[35,19],[56,24],[91,27],[119,45],[116,-70],[167,30]].map(
        ([x,y],i)=>i%3?oval(x,y,1.8,1.8,ivory):star(x,y,6)).join('')+
      line(repeat(56,()=>{const x=p.rand(114);return 'M'+x+' '+(p.rand(31)-Math.floor(x*.5)+9)+'h1.7';}),foam,1.6);
    return oval(312,94,208,124,p.glow,.68)+
      p.rippleBands(145,179,339,72,at(312,212,'1 -.51',
        [1,-1].map(s=>at(0,0,s+' 1',path(wing,foam,.24)+line(veins,foam,2,.75)+
          line('M1 42Q48 62 124 48M10 58C49 35 89 91 146 59',foam,2,.7))).join('')+
        star(0,13,22,gold)))+
      shimmer(p,312,177,23,66,ivory)+
      line('M259 178Q306 173 370 179T458 172M286 184Q347 194 430 177M304 191Q355 197 399 188',foam,1.4)+
      at(312,85,1,
        half()+'<g transform="scale(-1 1)">'+half()+'</g>'+
        path('M0-42Q0-17 26-9Q34 16 15 38L0 90-15 38Q-34 16-26-9Q0-17 0-42Z',deep)+
        line('M0-42Q0-17 26-9Q34 16 15 38L0 90-15 38Q-34 16-26-9Q0-17 0-42ZM-23-8Q0 21 23-8M-18 14L0 50 18 14',foam,1.9)+
        oval(0,11,45,57,p.amber,.85)+star(0,13,23,gold)+star(0,13,12)+
        star(0,-38,7)+star(0,52,5))+
      lantern(p,312,177,.85,true,180);
  }

  function wheelhouseWindows(lit) {
    const pane = lit?gold:'#0a2033';
    return repeat(16,i=>at(-101+i*13,0,1,
      path('M0-29V-41Q4-47 9-41V-29Z',lit && i%3?ivory:pane)+
      (lit?line(i%4===0?'M1-36H8M5-42V-30':i%4===1?'M0-32H9M2-32V-37H5V-32':'M0-39H9',
        '#925235',1.25,.84):'')));
  }

  function ferryReflection(p,lit) {
    const windows = wheelhouseWindows(lit);
    return p.rippleBands(87,165,326,71,at(247,165,'1 -.82',
      path('M-129-7H130L98-31H69V-74H34V-59H-65L-80-77-104-35Z',night,.6)+
      `<g opacity=".53">${windows}</g>`+
      line('M-145-31L-99-23H94L146-34M-110-51H108M-46-93V-49M29-76H77',foam,2,.79)))+
      repeat(8,i=>shimmer(p,142+i*30,168,12,23+p.rand(34),lit?gold:teal,9))+
      line('M79 172H142M109 179H184M280 176H341M347 169H395M256 194H294M301 200H357M323 186H381',foam,1.3,.77);
  }

  // Local origin is the centre of the waterline. The tow eye is at (138,-24).
  function ferry(p,lit=true) {
    const glow = lit?ivory:teal;
    const glass = lit?gold:'#0a2033';
    return oval(0,-30,195,77,p.glow,.43)+
      (lit?path('M-20-85C-51-111-77-75-117-95C-95-80-72-83-56-87Q-32-94-20-80Z',foam,.57)+
        path('M-21-84Q-43-103-85-97T-153-106Q-124-90-88-93T-21-80Z',foam,.32)+
        line('M-33-90Q-52-102-78-98M-143-93Q-117-81-100-85',ivory,1.3,.68):'')+
      line('M-105-39L-47-92 103-40M-47-91L42-85 122-31M-47-80L34-73 91-50',foam,1.2,.88)+
      path('M-29-85H-15L-11-55H-26Z',night)+
      line('M-31-85H-13M-28-70H-13',foam,2)+
      path('M-29-81H-15L-14-75H-28Z',lit?'#cb603b':teal)+
      path('M-106-30V-51H-93V-66L-79-78-63-64V-51H-54V-62L-34-78-17-62V-52H-6V-67L7-82 21-67V-52H34V-75H73V-51H104V-29Z',deep)+
      path('M-79-76L-64-63V-51H-79ZM-34-76L-18-62V-51H-34ZM7-78L20-66V-51H7ZM34-74H73V-70H34Z','#275066')+
      line('M-99-63L-79-80-60-62M-58-61L-34-80-14-61M-9-65L7-84 25-65M29-76H77M30-52H79M-110-51H108M-47-51V-93M42-76V-90',foam,2)+
      path('M-47-92L-75-88-64-85-73-81-47-84Z',lit?gold:teal)+
      path('M-89-62H-82V-54H-89ZM-78-62H-71V-54H-78ZM-40-64H-29V-55H-40ZM1-65H12V-55H1ZM39-71H47V-58H39ZM51-71H59V-58H51ZM63-71H70V-58H63Z',glass)+
      path('M-145-31L-99-23H94L146-34 137-13 111-1H-107L-130-9Z',deep)+
      line('M-145-31L-99-23H94L146-34 137-13 111-1H-107L-130-9Z',foam,2.1)+
      path('M-138-24L-105-17H104L141-27 132-18 109-12H-111Z',teal)+
      path('M-107-49H104V-24H-107Z',deep)+
      wheelhouseWindows(lit)+
      (lit?oval(0,-34,140,28,p.amber,.54):'')+
      (lit?oval(53,-61,32,24,p.amber,.51)+line('M1-61H12M6-66V-55M-40-60H-29M-35-64V-55M39-66H70',deep,1.2):'')+
      line('M-136-30V-38H-107M-125-38V-27M-115-38V-25M104-39H132V-31M113-39V-27M123-39V-29M-109-48H106M-103-25H104',foam,1.7)+
      line(repeat(14,i=>'M'+(i*15-99)+'-7h4'),glow,2.8)+
      line('M82-51V-61H99V-51M90-51V-60M-135-22L-107-15H-39M76-15H106L131-20',foam,1.25)+
      oval(-111,-24,6.1,6.1,lit?'#d5533a':teal)+oval(-111,-24,3.3,3.3,night)+
      line('M-117-24H-114M-108-24H-105M-111-30V-27M-111-21V-18',ivory,2)+
      oval(138,-24,3,3,night)+star(-47,-93,4,glow)+
      path('M-173 3L-108-2H117L156 1 76 3-37 2-120 6Z',foam,.86);
  }

  function girl(tethered) {
    const loops = 'M-14-21Q0-17 9-21M-7-17Q-1-15 10-18';
    return path('M-6-12H5L8 0H1L0-8-2 0H-10L-6-4Z',night)+
      path('M-7-27Q-15-37-4-43Q10-47 11-29L7-26 14-7-10-9-7-20-13-18-17-22Z',night)+
      path('M-5-27L5-29 12-9-8-11-5-22-12-19-14-22ZM-8-35Q-5-46 5-39L9-30 0-28-3-37Z',gold)+
      path('M-9-35H-3L-1-30-7-28-10-31ZM-16-23H-12V-19H-16Z',ivory)+
      path('M-7-28L6-30Q18-22 34-30L26-22Q14-20 4-25L-5-25Z','#d45739')+
      line('M-2-24L-3-11M5-25L9-13',ivory,1.4)+
      (tethered?line(loops,'#78382b',3.3)+line(loops,ivory,1.55):'');
  }

  function witness(p) {
    return oval(453,116,43,47,p.amber,.58)+
      line('M385 140Q423 155 442 122',night,4)+line('M385 139Q423 154 442 121',ivory,2.2)+
      at(454,143,1,girl(true));
  }

  function road(mark) {
    return path(mark==='1'?'M459 144Q486 135 521 135L570 138 608 124 586 119 643 107 604 119 620 124 579 141 528 138 490 144Z':
      'M462 144L508 134 540 137 509 138 486 144Z',teal,.72)+
      at(502,140,1,
        path('M-3-27Q-10-32-3-39Q5-42 6-33L3-28 9-10H4L9 0H5L0-8-5 0H-9L-4-11-10-9-7-23Z',night)+
        path('M-2-26L3-28 7-12-7-11Z','#296071')+
        line('M-5-35Q-1-41 4-36M4-27L8-12M-6-20L-8-12',foam,1.4)+
        (mark==='0'?star(3,-21,4):''));
  }

  function crossing(p,scene,mark) {
    if (scene==='first') return drownedStreet(p);
    if (scene==='answer') {
      const trace = mark==='0'?'M456 161L505 143 565 139 603 124 630 118':
        'M456 161Q470 182 437 204T409 250';
      return sable(p)+(mark?line(trace,gold,4,.34)+line(trace,ivory,1.3,.86):'');
    }
    if (scene==='witness' || scene==='hold') {
      const lit = scene==='witness';
      return ferryReflection(p,lit)+
        at(247,164,1,ferry(p,lit))+
        (lit?witness(p):line('M385 140Q408 151 426 138',foam,2)+
          (mark==='0'?lantern(p,456,161,.95)+shimmer(p,456,173,10,37,gold,12):
            mark==='1'?line('M426 143H577',ivory,2,.8):''));
    }
    if (scene==='choice') {
      return path('M267 250Q370 184 173 98L219 88Q354 146 326 207Q380 162 481 145L512 158Q376 196 356 250Z',foam,.22)+
        line('M303 257Q366 179 214 105M349 248Q383 182 503 160',foam,5)+
        line('M280 250Q364 183 182 98M320 256Q368 185 445 157',ivory,2)+
        path('M323 250Q356 180 456 158Q394 171 350 250Z',gold,.54)+
        line('M329 242Q360 198 405 177M371 225L397 200M270 151L287 168M263 134Q332 178 305 219',ivory,1.5)+
        star(297,171,6)+star(319,212,7)+star(379,188,4)+star(343,231,5)+
        at(229,109,'-.64 .64',ferry(p),17)+at(451,158,.64,ferry(p))+
        shimmer(p,432,164,39,44,gold,16);
    }
    if (scene==='carry') {
      return path('M0 213Q187 196 352 115L257 103Q170 157 0 168Z',foam,.21)+
        line('M17 190Q147 176 343 106M93 190Q209 166 398 89',foam,3)+
        line('M52 175Q162 158 280 110M154 186L312 122M141 162L254 134',ivory,1.5)+
        repeat(19,i=>star(74+i*10,163-i*3+p.rand(30),2+p.rand(5)))+
        (mark==='0'?oval(150,39,20,20,p.amber)+star(150,39,8):
          mark==='1'?line('M0 185Q168 176 326 112',gold,4)+line('M0 185Q168 176 326 112',ivory,1.5):'')+
        at(328,111,.92,ferry(p)+at(119,-28,.76,girl(false)),-14);
    }
    if (scene==='cut') {
      const rope = 'M425 137Q422 188 365 184L355 181M179 200Q249 210 281 175';
      return road(mark)+line(rope,night,5)+line(rope,'#98b5ad',2.4)+
        line('M358 182L350 177M358 182H347M358 182L348 186M278 178L282 168M278 178L289 171M278 178H289',foam,1.6)+
        oval(319,178,41,38,p.glow,.35)+lantern(p,319,171,1.48,false,21)+
        line('M292 192Q310 187 344 191M301 196Q323 199 353 193M268 204H332',foam,1.4,.76);
    }
    return '';
  }

  function nearPier(p,call,mark,scene,cup,partner) {
    const lit = scene!=='cut';
    return fir(29,206,194)+fir(65,205,111)+fir(8,216,149)+
      path('M0 178L68 177 89 189 148 193 174 205 0 250Z',night)+
      path('M0 206L102 191H234L198 214H0Z','#244758')+
      line('M49 195H227M29 199H220M8 205H214',night,2)+
      path('M0 205H229V219H0ZM72 213H82V250H72ZM198 210H210V248H198ZM125 218L195 247H183L107 218Z',night)+
      line('M0 205H228M74 225V250M199 218V243',teal,2)+
      line('M35 220H154M175 220H227M181 248H222',foam,1.2,.66)+
      [...call].map((bit,i)=>{
        const x=89+i*34, w=bit==='1'?22:7;
        return (lit?shimmer(p,x,222,7,28,foam,8)+oval(x,212,w+7,15,p.glow,.63):'')+
          `<rect x="${x-w/2}" y="208" width="${w}" height="7" rx="3" fill="${lit?ivory:teal}"/>`;
      }).join('')+
      path('M218 185L225 182 234 185V238H218Z',night)+
      line('M218 185H234M232 186V223M218 202H234M218 205H234',teal,1.6)+
      (mark?line(mark==='1'?'M220 194H232':'M224 194H228',lit?gold:teal,4):'')+
      (partner==='mara'?path('M27 195V168H30V162H40V168H44V195Z','#ad3d35')+
        line('M30 163H40M28 172H43M28 191H43',ivory,2):'')+
      (partner==='ivo'?path('M17 195V188L29 182H54V190L40 195Z','#517e7c')+
        line('M18 192H39L52 186',ivory,2.4):'')+
      (cup?line('M68 183Q79 181 76 189L69 191',foam,2)+
        path('M54 181H70L68 194H56Z',foam)+line('M54 182H70',ivory,2)+
        path('M60 179Q51 173 59 167T57 155Q68 160 62 168T60 179Z',ivory,.74):'')+
      path('M0 250V218L40 228 78 250ZM489 250L546 235 574 237 600 218 619 211 650 185V250Z',night)+
      repeat(12,i=>at(533+10*i,252,(58+p.rand(60))/100,
        path('M0 0Q-1-28-14-41Q-2-36 1-11L5-56 5-12Q10-34 22-37L7 0Z',night)+
        (i%3===0?line('M4-41L4-64',night,2)+line('M4-61V-73',night,5)+
          line('M2-71V-63M-11-39L-6-33',teal,1.4,.74):''),p.rand(35)-16));
  }

  function draw({stage,call,seed,choice,cup,partner,mark}={}) {
    const scene = stage==='end' && ['hold','carry','cut'].includes(choice) ? choice :
      ['answer','witness','choice'].includes(stage) ? stage : 'first';
    const captions = {
      first:'Two shores of a flooded valley. A single amber lantern hangs under the far ferry pier.',
      answer:'One lantern has two reflections. From the second, a colony of borrowing stars unfolds into the luminous wings of Sable.',
      witness:'A little girl in an amber coat holds a ghost ferry by a rope wrapped twice around her waist. A whole town shines in its windows.',
      choice:'Two spectral crossings fork from one wake. One climbs into the stars and one turns toward the far pier.',
      hold:'The empty ferry stays tied to the pier. A home on the far bank is aglow.',
      carry:'A girl stands alone at the bow as the ferry carries the lights of a town into the black sky. The far bank is dark.',
      cut:'An unlit lantern drifts free between the frayed ends of a rope. A woman walks away along the dark shore.'
    };
    const p = inks(seed);
    const bits = typeof call==='string' && /^[01]{4}$/.test(call)?call:'010';
    const duty = mark==='1'||mark==='0'?mark:'';
    const pulse = bit => bit==='1'?'long':'short';
    const label = captions[scene]+(bits.length===4?' The near pier bears your call, ':' The near pier repeats the three knocks, ')+[...bits].map(pulse).join(', ')+'.'+
      (duty?' A separate '+pulse(duty)+' mark is on the post.':'')+
      (partner==='mara'?' A red flask rests on the dock.':partner==='ivo'?' A ledger rests on the dock.':'')+
      (cup?' Steam rises from a cup.':'');
    const art = valley(p,scene)+farPier(p,scene==='hold')+
      (scene==='first'||scene==='answer'?shimmer(p,456,173,13,65,gold)+lantern(p,456,161,.95):'')+
      crossing(p,scene,duty)+nearPier(p,bits,duty,scene,cup,partner)+
      (scene==='first'?'<g class="far-spark" opacity="0">'+oval(456,161,56,56,p.amber)+oval(456,161,23,23,p.amber)+
        line('M429 161H483M456 132V188',ivory,1.3)+star(456,161,11)+shimmer(p,456,175,16,63,gold,16)+'</g>':'');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 650 250" role="img" aria-labelledby="${p.id}title" overflow="hidden">
      <title id="${p.id}title">${label}</title>
      <defs>${p.defs.join('')}</defs>
      ${art}
      <rect width="650" height="250" fill="${p.grain}" opacity=".125"/>
    </svg>`;
  }

  return {draw};
})();

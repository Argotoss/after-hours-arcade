(() => {

  'use strict';
  const {ports, chars} = window.Yard;
  const art = window.YARD_ART;
  const at = (x,y,inside,scale=1,angle=0) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${inside}</g>`;
  const use = (id,x,y,s=1,r=0) => `<use href="#${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;
  const line = (d,c,w,extra='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
  const oval = (x,y,rx,ry,c,extra='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${extra}/>`;
  const repeat = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const n = x => Math.round(x*100)/100;
  let seed = 1983;
  const rnd = () => (seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const roll = (min,max)=>Math.round(min+rnd()*(max-min));
  const pick = arr=>arr[Math.floor(rnd()*arr.length)];

  function trees() {
    const palettes = [
      ['#467853','#659951','#8cb656','#b3cc64'],
      ['#386c53','#4e875b','#71a561','#9fc465'],
      ['#84783d','#b59642','#deb04c','#efcf68'],
      ['#527744','#78a544','#abbd4e','#cadb70']
    ];
    return palettes.map(([a,b,c,d],i)=>`<g id="tree${i}">
      <ellipse cx="9" cy="3" rx="26" ry="10" fill="#466f43" opacity=".29"/>
      <path d="M-3 -19 -4 1 Q1 5 5 1 L3 -16" fill="#805d43" stroke="#584938" stroke-width="1.5"/>
      <path d="M-20-20Q-27-33-16-40Q-11-55 2-49Q19-52 20-37Q32-26 20-15Q12-7 2-12Q-15-6-20-20" fill="${a}"/>
      <path d="M-20-19Q-30-31-19-40Q-16-55 0-51Q13-55 18-40Q24-32 19-25Q14-17 3-20Q-9-11-20-19" fill="${b}"/>
      <path d="M-21-26Q-27-37-18-42Q-12-55 0-51Q14-54 15-42Q14-34 7-34Q2-26-8-30Q-15-23-21-26" fill="${c}"/>
      <path d="M-17-40Q-12-52 1-49L-5-45L-11-44ZM-1-37l3-4 5 1-5 3" fill="${d}"/>
      <path d="M-9-23q4-3 7 0m12-6 4-2" stroke="${a}" fill="none" stroke-width="1.4" stroke-linecap="round"/>
    </g>`).join('') + `<g id="pine">
      <ellipse fill="#567842" cx="9" cy="3" rx="20" ry="8" opacity=".31"/>
      <path stroke="#70503a" stroke-width="6" d="M0-21V1"/>
      <path fill="#315e4c" d="M0-69 -20-14Q-2-4 20-14Z"/>
      <path fill="#4a8060" d="M0-69 -18-25 -10-24 -20-15 -4-18 1-14Z"/>
      <path fill="#397050" d="M0-68 -16-29 -5-31 1-26 17-28Z"/>
      <path fill="#76a057" d="M0-69 -16-30 -6-35 0-30Z"/>
      <path fill="#92b866" d="M0-69 -11-42 -2-47Z"/>
    </g><g id="tuft"><path d="M-5-4-1 0m2 0 1-6m1 6 4-3" stroke="#70984a" fill="none" stroke-linecap="round" stroke-width="1.8"/></g>
    <g id="flower"><path d="M-4-3 0 2 4-5M0 2V-8" stroke="#6b984e" stroke-width="2" fill="none"/>
      <g fill="#fff5c9"><circle r="2.6" cy="-7"/><circle cx="-4" cy="-4" r="2.3"/></g><circle cx="4" cy="-5" r="2.2" fill="#ffd46a"/></g>`;
  }

  function garden(x,y,rx,ry,count,types=['tree0','tree0','tree1','tree3','pine']) {
    const pts = Array.from({length:count},()=>{
      const a = rnd()*6.28, r = Math.sqrt(rnd());
      return [x+Math.round(r*rx*Math.cos(a)),y+Math.round(r*ry*Math.sin(a))];
    });
    return pts.sort((a,b)=>a[1]-b[1]).map(([px,py])=>use(pick(types),px,py,roll(58,118)/100)).join('');
  }

  function fence(x,y,count,dx=24,dy=0) {
    const d = `M${x} ${y}l${count*dx} ${count*dy}`;
    return line(d,'#637644',5,'opacity=".32" transform="translate(4 2)"')+
      line(d,'#9b7955',4,'transform="translate(0 -7)"')+line(d,'#ffe9b2',3,'transform="translate(0 -9)"')+
      repeat(count+1,i=>at(x+dx*i,y+dy*i,'<path d="M-2 0v-13l2-2 3 2V0Z" fill="#ffefc1" stroke="#886e51" stroke-width="1"/>'));
  }
  function road(d,w=28) {
    return line(d,'#93ae64',w+8)+line(d,'#d7c589',w+3)+line(d,'#ede0ad',w)+line(d,'#d9c897',2,'stroke-dasharray="14 12 4 22"');
  }
  const river = 'M1020-500C1040-190 762-140 749 40S732 227 760 313S792 461 746 532S683 634 584 699S452 898 387 1200';
  function terrain() {
    const fields = `
      <rect x="-600" y="-540" width="2400" height="2000" fill="#b5cd79"/>
      <path d="M-500 39 15-94 325 92 195 333-345 368ZM277 290 582 242 579 446 355 483ZM807 668 1510 493 1510 968 993 937" fill="#a6c570"/>
      <path d="M-320 609 273 557 477 833 146 1107-258 1105Z" fill="#c3d37d"/>
      <path d="M126-156 464-160 631 73 190 139Z" fill="url(#crops)"/>
      <path d="M839-146 1449-116 1372 163 1042 107 937 13Z" fill="url(#corn)"/>
      <path d="M-312 387 149 311 247 440-150 513Z" fill="url(#crops)"/>
      <path d="M813 637 928 626 1139 1078 901 1036Z" fill="url(#crops)"/>
      <path d="M76 675 400 626 454 903 34 968Z" fill="url(#corn)"/>
      <path d="M864 280 1500 319 1500 514 866 507Z" fill="#a4c571"/>
      <rect x="-600" y="-400" width="2400" height="1650" fill="url(#meadow)"/>`;
    const water = line(river,'#86aa62',119)+line(river,'#d3cf86',106)+line(river,'#f2df9d',99)+
      line(river,'#8bd1b8',91)+line(river,'#51b5ac',78)+line(river,'#4baaa7',50)+
      line(river,'#93dfca',2,'stroke-dasharray="9 38 86 31" transform="translate(28 0)"')+
      line(river,'#c7e9c9',3,'stroke-dasharray="19 38 56 48" transform="translate(-36 0)"')+
      line(river,'#80c9bb',2,'stroke-dasharray="40 101 19 36" transform="translate(-19 0)"');
    const ways = road('M-300-60Q33 135 184 97T451 53Q621 18 777 92T1134 72L1465-111',32)+
      road('M513-261Q560-18 492 55L491 147',25)+
      road('M-342 475Q-12 372 159 392L237 375',23)+
      road('M1652 450Q1264 345 1038 386L952 379',25)+
      road('M-350 829Q-92 708 201 679T498 642Q660 615 798 719T1184 731L1586 735',32)+
      road('M332 1082L242 669',22)+road('M1010 732 1007 595',23);
    return fields+water+ways+`
      <g transform="translate(748 81) rotate(19)">
        <rect x="-72" y="-21" width="144" height="52" rx="1" fill="#354d40" opacity=".38"/>
        <rect x="-72" y="-21" width="144" height="42" rx="1" fill="#aa7752" stroke="#79593e" stroke-width="2"/>
        ${repeat(16,i=>line('M'+(-68+9*i)+' -18v37','#d5a873',7))}
        ${line('M-75-22H75M-75 21H75','#644b37',5)}
        ${line('M-75-24H75M-75 19H75','#ffe8ab',3)}
      </g>
      <g transform="translate(678 654) rotate(33)">
        <rect x="-82" y="-21" width="164" height="52" fill="#385a47" opacity=".3"/>
        <rect x="-82" y="-20" width="164" height="40" fill="#e8d49d"/>
        ${line('M-85-22H85M-85 21H85','#804f3d',7)}
        ${line('M-85-24H85M-85 19H85','#ffedb9',3)}
      </g>
      ${[[743,142],[777,175],[755,354],[785,383],[766,450],[737,557],[701,596],[629,668],[562,730],[513,785]].map(([x,y])=>at(x,y,'<path d="M-12 0h12m4 0h4m-13 6h12" stroke="#c1ecdc" stroke-linecap="round" stroke-width="2" fill="none"/>')).join('')}`;
  }


  function village() {
    const build = (type,x,y,s=1) => at(x,y,art.building(type),s);
    const life = (type,x,y,s=1) => at(x,y,art.life(type),s);
    const platform = (x,y,w,h) => `<rect x="${x+3}" y="${y+7}" width="${w}" height="${h}" fill="#6c7258" opacity=".5" rx="8"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e1cf9f" stroke="#998768" stroke-width="2" rx="6"/>
      ${line('M'+(x+8)+' '+(y+h-6)+'h'+(w-16),'#fff4d3',5,'stroke-dasharray="14 3"')}`;
    const woodland = [
      [-45,70,170,102,40],[197,39,78,40,9],[330,90,52,37,8],[632,55,47,51,7],
      [1010,44,68,31,9],[1212,92,112,65,21],[1287,164,97,30,7],
      [62,361,84,38,10],[1152,349,86,33,10],[37,457,122,17,7],[1200,448,92,16,6],
      [23,667,134,37,16],[57,793,97,50,13],[498,724,30,65,9],
      [696,741,50,63,12],[1105,701,71,32,8],[1289,628,110,43,18],
      [141,874,128,50,7],[903,882,241,68,29],[339,-69,200,76,15],
      [963,-48,102,38,11],[1565,240,111,450,30],[-301,295,91,460,24]
    ].map(args=>garden(...args)).join('');
    return woodland+
      fence(202,118,6,24,-3)+fence(823,153,6,22,-4)+fence(1076,113,8,21,3)+
      fence(336,601,10,23,-2)+fence(812,610,7,23,-3)+fence(40,733,8,21,-4)+
      garden(290,169,46,16,4)+garden(661,173,39,28,5)+garden(887,190,49,20,5)+
      garden(847,558,36,19,4)+garden(364,576,31,13,3)+
      build('cottage',216,69,.9)+build('cottage',1140,60,1)+build('mill',909,76,1.08)+
      build('water',833,116,.88)+
      platform(360,144,307,80)+build('station',506,143,1.17)+
      life('lamp',378,190)+life('bench',412,202)+life('clock',640,183)+
      life('passenger',462,201)+life('passenger',477,198,.88)+life('porter',553,202)+
      life('cart',585,206)+life('bicycle',385,131)+life('dog',500,209)+
      build('kiosk',332,197)+life('crates',317,223,.85)+
      build('tower',136,344,.93)+life('bicycle',175,382)+life('porter',124,393,.86)+
      build('cottage',1066,349,.91)+life('bench',1019,374)+life('dog',1078,410)+
      life('cyclist',1140,382)+garden(1034,449,82,12,4,['tree0','tree3'])+
      garden(151,448,53,12,5,['tree0','tree3'])+
      build('cottage',181,645,.87)+build('cottage',289,633,.92)+
      life('cyclist',330,657)+life('cart',257,648,.8)+life('lamp',374,626)+
      build('water',930,559,1.03)+build('shed',1003,656,1.14)+life('crates',908,677)+
      life('porter',892,690)+life('cart',837,686)+
      build('mill',382,818,1.1)+build('cottage',779,803)+build('cottage',1224,795)+
      garden(521,565,64,14,7)+garden(606,568,29,25,4,['pine','tree1'])+
      garden(870,690,34,17,4)+garden(410,741,22,32,3)+
      `<g transform="translate(732 170) rotate(-8)">
        <path d="M-11 0Q-9-23 0-25Q16-9 10 20L-8 20Z" fill="#287e75" opacity=".48" transform="translate(4 4)"/>
        <path d="M-11 0Q-9-23 0-25Q16-9 10 20L-8 20Z" fill="#a55332" stroke="#734f3d" stroke-width="2"/>
        <path d="M-7 0Q-8-12 0-20Q11-9 7 15L-6 15Z" fill="#f1c782"/>
        <path d="M-9-5H9M-9 8H9" stroke="#ab643b" stroke-width="5"/>
        <path d="M-25 16 15-12M-14-12 26 16" stroke="#f8e6be" stroke-width="2.7"/>
      </g>`+
      [[483,60],[616,112],[70,394],[998,733],[287,682],[665,88]].map(([x,y],i)=>at(x,y,`
        <rect x="-18" y="-6" width="38" height="19" fill="#615534" opacity=".34" rx="6"/>
        <rect x="-20" y="-9" width="38" height="18" rx="5" fill="${['#e16746','#275b5a','#f0b042'][i%3]}" stroke="#455746" stroke-width="2"/>
        <rect x="-12" y="-8" width="21" height="15" rx="3" fill="#234c45"/>
        <rect x="-8" y="-7" width="12" height="13" rx="2" fill="#f9deaa"/>
        <path d="M16-5v3m0 4v3" stroke="#fff4be" stroke-width="2"/>`,.87,i===0?90:i===2?-12:0)).join('');
  }

  // Shared analytic geometry for the rails, moving vehicles and route overlay.
  const ease = t => t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t);
  function point(from,to,distance) {
    const p = ports[from], q = ports[to];
    return {x:p.x+p.dir*distance, y:p.y+(q.y-p.y)*ease(distance/542)-q.turn*53*ease((distance-542)/177)};
  }
  function path(from,to,a,b,offset=0) {
    const count=Math.ceil(Math.abs(b-a)/10);
    return repeat(count+1,i=>{
      const s=a+(b-a)*i/count;
      const p=point(from,to,s), q=point(from,to,s+0.2);
      const slope=Math.atan2(q.y-p.y,q.x-p.x);
      return (i?'L':'M')+n(p.x-offset*Math.sin(slope))+' '+n(p.y+offset*Math.cos(slope));
    });
  }
  function rails() {
    const pieces = [];
    for(const f of chars) {
      const p = ports[f];
      pieces.push(distance=>path(f,p.straight,-860,0,distance));
      pieces.push(distance=>path(f,p.straight,542,1402,distance));
      if (p.dir===1) {
        pieces.push(distance=>path(f,p.straight,0,542,distance));
        pieces.push(distance=>path(f,p.across,0,542,distance));
      }
    }
    const combine = offset=>pieces.map(fn=>fn(offset)).join('');
    const base=combine(0), sides=combine(9)+combine(-9);
    const bridges = [[752,259,0,134],[760,308,-29,142],[782,445,23,149],[760,501,0,151]]
      .map(([x,y,a,w])=>at(x,y,`<rect x="${-w/2}" y="-24" width="${w}" height="56" fill="#234339" opacity=".28"/>
        <rect x="${-w/2}" y="-26" width="${w}" height="52" rx="2" fill="#696c60"/>
        ${line('M'+(-w/2)+' -25h'+w+'M'+(-w/2)+' 25h'+w,'#3b5f54',6)}
        ${line('M'+(-w/2)+' -26h'+w+'M'+(-w/2)+' 24h'+w,'#c7d0ac',2)}
        ${line('M'+(-w/2)+' -24h'+w+'M'+(-w/2)+' 26h'+w,'#304b44',5,'stroke-dasharray="4 10"')}`,1,a)).join('');
    return bridges+line(base,'#726d55',45,'opacity=".34" transform="translate(2 5)"')+
      line(base,'#aa9873',42)+line(base,'#c2af8c',37)+line(base,'url(#stone)',33)+
      line(base,'#775f4b',29,'stroke-dasharray="6 6"')+line(base,'#a17a57',26,'stroke-dasharray="3 9"')+
      line(sides,'#3b453e',5.8)+line(sides,'#dad8bb',2.4,'transform="translate(0 -1)"')+
      line('M578 365 622 395M578 395 622 365','#393f38',3.3,'stroke-dasharray="4 12"')+
      chars.map(c=>{
        const {x,y,dir,turn} = ports[c];
        return at(x,y,`<g transform="scale(${dir} ${turn})"><path d="M-29 0H43" stroke="#5d5241" stroke-width="7"/><path d="M-28 0H43" stroke="#b09a78" stroke-width="2"/>
          <path d="M-63 25V-9" stroke="#314d40" stroke-width="5"/>
          <path d="M-73 26h20" stroke="#49483b" stroke-width="5"/>
          <rect x="-73" y="13" width="20" height="29" rx="8" fill="#193e36" stroke="#fbebbd" stroke-width="2"/>
          <circle id="signal${c}" cx="-63" cy="27.5" r="6.8" fill="#91df8b"/></g>`);
      }).join('');
  }


  function yardLife() {
    const siding='M838 686H984Q1064 686 1105 734T1260 787H1490';
    const steamClouds=repeat(3,i=>`<circle class="puff" cx="868" cy="667" r="${4+i*1.7}" style="animation-delay:-${i*1.45}s" fill="#fff9df"/>`);
    return line(siding,'#a89873',31)+line(siding,'#775f4b',24,'stroke-dasharray="5 6"')+
      [-7,7].map(d=>line(siding,'#37483a',4,`transform="translate(0 ${d})"`)+line(siding,'#d9d4b8',1.8,`transform="translate(0 ${d-1})"`)).join('')+
      '<path d="M839 675v22m-5-17h11m-11 12h11" stroke="#743e2e" stroke-width="5"/>'+
      '<g transform="translate(888 682) scale(-.84 .84)"><use href="#loc-steam"/><use href="#car-freight" x="-69"/><use href="#car-freight" x="-132"/></g>'+
      steamClouds+
      '<g class="birds" fill="none" stroke="#304f48" stroke-width="3" stroke-linecap="round"><path d="M137 76q7-4 12 3 4-9 12-8m19-8q6-2 10 3 4-8 9-7m-40 36q6-2 10 3 4-8 9-7"/></g>';
  }
  function sign(c,name=ports[c].name) {
    const {dir,turn,y}=ports[c];
    const x=600-dir*465;
    const labelY=y-turn*101;
    return at(x,labelY,`
      <g fill="#685337"><rect x="-72" y="12" width="7" height="22"/><rect x="65" y="12" width="7" height="22"/></g>
      <rect x="-96" y="-19" width="196" height="49" rx="8" fill="#466041" opacity=".3"/>
      <rect x="-98" y="-23" width="196" height="47" rx="8" fill="#fff5d8" stroke="#28493a" stroke-width="3"/>
      <rect x="-91" y="-17" width="35" height="35" rx="5" fill="#21483f"/>
      <text x="-73.5" y="8.5" text-anchor="middle" fill="#fff7dc" font-size="24" font-weight="800">${c}</text>
      <text x="20" y="8.5" text-anchor="middle" fill="#203f36" font-size="24.5" letter-spacing="-.7" font-weight="800">${name}</text>`);
  }
  function sw(c) {
    const {x,y,dir,turn}=ports[c];
    return `<g class="lever" id="lever${c}" role="button" data-lever="${c}" tabindex="0" transform="translate(${x-dir*33} ${y+turn*76})">
      <path d="M0 0L${dir*33} ${-turn*58}" stroke="#24433b" stroke-width="7" stroke-linecap="round"/>
      <path d="M0 0L${dir*33} ${-turn*58}" stroke="#fff1cd" stroke-width="3" stroke-linecap="round"/>
      <rect x="-65" y="-35" width="130" height="70" rx="35" fill="transparent"/>
      <g class="lever-face">
        <rect x="-55" y="-24" width="110" height="59" rx="29" fill="#24443a" opacity=".45"/>
        <rect x="-55" y="-30" width="110" height="59" rx="29" stroke="#fff6d8" stroke-width="3.5" fill="#173f39" class="lever-body"/>
        <circle cx="-25" cy="0" r="20" fill="#ffca64"/>
        <text x="-25" y="9" font-size="26" text-anchor="middle" font-weight="900" fill="#163c36">${c}</text>
        <g transform="translate(22 0) scale(${dir} ${turn})" stroke-width="4.6" fill="none" stroke="#fffce9" stroke-linejoin="round" stroke-linecap="round">
          <path d="M-17-7H17M10-14 17-7 10 0" class="direct"/>
          <path d="M-17-7C4-7-3 13 17 13M10 6 17 13 10 20" class="cross"/>
        </g>
      </g></g>`;
  }
  function render() {
    const svg=document.getElementById('yard');
    const stock=window.BreakwaterStock;
    document.getElementById('artLibrary').innerHTML = art.defs+Object.keys(Yard.names).map(k=>
      `<g id="loc-${k}">${art.train(k)}</g><g id="car-${k}">${art.coach(k)}</g>`).join('')+
      `<g id="loc-rescue">${stock.engine}</g><g id="car-rescue">${stock.coach}</g><g id="storm-beam">${stock.beam}</g>`;
    svg.innerHTML = `<defs>
      ${trees()}
      <pattern id="crops" width="15" height="15" patternTransform="rotate(32)" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#a4bd60"/><rect width="5" height="15" fill="#94b35d"/><rect x="5" width="3" height="15" fill="#b9cc73"/></pattern>
      <pattern id="corn" width="14" height="16" patternTransform="rotate(-25)" patternUnits="userSpaceOnUse"><rect width="14" height="16" fill="#e7c86d"/><rect width="4" height="16" fill="#d9b560"/><path d="M7 3l2 5m2 3 2 4" stroke="#f9de84" stroke-width="2"/></pattern>
      <pattern id="meadow" width="291" height="227" patternUnits="userSpaceOnUse">
        ${repeat(32,()=>oval(roll(0,291),roll(0,227),roll(2,8),roll(1,3),pick(['#fff9a3','#96a54b','#7da255']),'opacity=".32"'))}
        ${repeat(11,i=>use(i<3?'flower':'tuft',roll(6,284),roll(7,220),roll(53,99)/100))}
      </pattern>
      <pattern id="stone" width="61" height="47" patternUnits="userSpaceOnUse">
        ${repeat(42,()=>oval(roll(0,61),roll(0,47),roll(1,3),roll(1,2),pick(['#857457','#ac9b78','#f0d7b1']),'opacity=".45"'))}
      </pattern>
      <radialGradient id="lampGlow"><stop stop-color="#ffe2a2" stop-opacity=".87"/><stop offset="1" stop-color="#ffb951" stop-opacity="0"/></radialGradient>
    </defs>
    <g id="land">
      <g id="homeLand">${terrain()}${village()}${yardLife()}</g>
      <g id="stormLand" style="display:none"></g>
      <g id="tracks">${rails()}</g>
    </g>
    <rect id="shade" x="-600" y="-540" width="2400" height="2000" pointer-events="none"/>
    <g id="lanterns">${[[378,183],[640,164],[502,158],[286,638],[374,613],[920,85],[1068,353],[130,343],[997,675]].map(([x,y])=>oval(x,y,61,44,'url(#lampGlow)')+oval(x,y,4,4,'#fff6b8')).join('')}</g>
    <g id="weather" pointer-events="none"></g>
    <g id="routes"></g><g id="barriers" pointer-events="none"></g>
    <g id="signs">${chars.map(c=>sign(c)).join('')}</g>
    <g id="vehicles"></g><g id="levers">${chars.map(sw).join('')}</g>
    <g id="flying" pointer-events="none"></g>`;
    function resize() {
      const ratio=svg.clientWidth/Math.max(1,svg.clientHeight);
      const width=Math.max(1200,650*ratio);
      const height=width/ratio;
      svg.setAttribute('viewBox', [600-width/2,380-height/2,width,height].join(' '));
    }
    new ResizeObserver(resize).observe(svg);
    resize();
  }
  function district(names) {
    const coast=document.getElementById('stormLand');
    if(names&&!coast.hasChildNodes()&&window.BreakwaterDistrict)coast.innerHTML=window.BreakwaterDistrict();
    const showCoast=names&&coast.hasChildNodes();
    document.getElementById('homeLand').style.display=showCoast?'none':'';
    coast.style.display=showCoast?'':'none';
    document.getElementById('signs').innerHTML=chars.map(c=>sign(c,names?.[c])).join('');
    document.getElementById('weather').replaceChildren();
    document.getElementById('barriers').replaceChildren();
  }
  function routeLine(from,to,color,dashed=false) {
    const start=ports[from], d=path(from,to,-32,663);
    return line(d,'#213d34',12,'opacity=".37" stroke-linecap="round"')+
      line(d,color,7.5,`stroke-linecap="round" ${dashed?'stroke-dasharray="14 12"':''}`)+
      [95,442].map(i=>{
        const p=point(from,to,i), q=point(from,to,i+1);
        return at(p.x,p.y,`<path d="M-6-10 6 0-6 10" stroke="#173831" fill="none" stroke-width="10" stroke-linejoin="round"/><path d="M-6-10 6 0-6 10" stroke="${color}" fill="none" stroke-width="5.6" stroke-linejoin="round"/>`,1,Math.atan2(q.y-p.y,start.dir)*180/Math.PI);
      }).join('');
  }
  function pose(from,to,distance) {
    const p=point(from,to,distance), q=point(from,to,distance+1);
    const dir=ports[from].dir;
    return `translate(${n(p.x)} ${n(p.y-4)}) rotate(${n(Math.atan((q.y-p.y)*dir)*180/Math.PI)}) scale(${dir*1.14} 1.14)`;
  }
  window.Scene = {render, district, point, routeLine, pose, at, use};

})();


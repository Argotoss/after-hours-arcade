(() => {
  'use strict';
  const times = ['23:59', '00:00', '00:01'];
  const names = ['Blank', 'Moon', 'Fish', 'Wave', 'Star', 'Plum', 'Kite'];
  // Each rubber face is drawn around the origin in a 48-unit square.
  const cuts = [
    '<circle r="17" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 4" fill="none"/>',
    '<path d="M6-20A20 20 0 1 0 20 8Q5 16-3 2T6-20Z"/><path d="M12-15l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    '<path fill-rule="evenodd" d="M-22 0Q-9-17 10-5L21-14Q17 0 21 14L10 5Q-9 17-22 0ZM-14-2a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM-4-7Q1 0-4 7Q5 0-4-7Z"/><path d="M-6-9L4-15 9-7ZM-6 9L4 15 9 7Z"/>',
    '<path d="M-22 9C-8 9-16-18 6-16Q20-15 20-3Q12-10 6-3Q14-6 15 3Q7-2 3 6Q-5 15-22 9Z"/><path d="M-21 13Q-7 18 2 11Q10 5 21 9Q13 10 5 16Q-8 23-21 13Z"/><circle cx="-16" cy="-9" r="3"/>',
    '<path fill-rule="evenodd" d="M0-22L6-7 22-6 10 4 14 20 0 11-14 20-10 4-22-6-6-7ZM0-9L-3-2-10-2-5 3-6 10 0 6 6 10 5 3 10-2 3-2Z"/>',
    Array.from({length:5}, (_,i) => `<path transform="rotate(${i*72})" d="M0-4Q-14-12-5-20L0-17 5-20Q14-12 0-4Z"/>`).join('')+'<circle r="3"/>',
    '<path d="M-13-10L4-22 16-6-2 10Z"/><path stroke="currentColor" stroke-width="2.5" fill="none" d="M-2 8C15 18-7 24-16 13"/><path d="M-6 19l-7-8-3 9 12-6Z"/><path fill="none" stroke="#ffe8aa" stroke-width="1.6" d="M-12-10L15-6M4-21L-2 9"/>'
  ];
  const papers = [
    ['Persimmon','#fd7952','#ffbd62','#ad3341','#752339'],
    ['Sea glass','#56dacf','#a2efd4','#287990','#184663'],
    ['Wisteria','#be8edc','#f3c6e8','#79458e','#502963'],
    ['Honey','#ffc04d','#ffe891','#cf682e','#893b23']
  ];
  // Three 3-bit impressions, 2-bit paper, test bulb and flight view.
  const PAPER = 3 << 9, BULB = 1 << 11, FLIGHT = 1 << 12;
  const state = () => Court.get('lantern');
  const prints = n => times.map((_, i) => (n >> (3*i) & 7) % 7);
  const mark = (i,x,y,s=1,c='currentColor',angle=0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})" fill="${c}" color="${c}">${cuts[i]}</g>`;
  const icon = i => `<svg viewBox="-25 -25 50 50" aria-hidden="true">${mark(i,0,0)}</svg>`;
  // The camera, contact sheet and final print all use this exact paper and die.
  Court.lanternLook=()=>{
    const n=state(),m=prints(n),p=papers[(n>>9)&3];
    return {
      color:p[1],calf:m.every(Boolean)&&m[0]===m[2]&&m[1]!==m[0],
      description:p[0]+' paper with '+m.map(v=>names[v].toLowerCase()).join(', ')+' stamps.',
      ink:m.map((v,i)=>`<circle cx="${36+24*i}" cy="${-6+i*2}" r="8" fill="#fff3ba" stroke="${p[3]}"/>`+
        mark(v,36+24*i,-6+i*2,.285,p[4],(i-1)*6)).join('')
    };
  };
  const firefly = `<svg viewBox="0 0 52 46" aria-hidden="true" class="kclBug">
    <path d="M37 13Q36 3 48 7M34 12Q31 3 26 4" fill="none" stroke="#ffe39d" stroke-width="2"/>
    <path fill="#f88571" stroke="#ffe5ae" stroke-width="1.5" d="M29 19Q3-5 3 12Q3 22 29 19ZM32 22Q27 46 41 41Q55 33 32 22Z"/>
    <path fill="#ffe584" stroke="#faac56" stroke-width="2" d="M34 18Q28 40 7 39Q8 20 34 18Z"/>
    <path stroke="#562440" stroke-width="4" d="M19 22l8 9m-4-12 8 8"/>
    <circle cx="34" cy="17" r="6" fill="#ffdec0"/><circle cx="36" cy="15" r="2" fill="#3d2144"/>
  </svg>`;
  const repeat = (n,fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const disk = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const paint = id => 'url(#kcLantern'+id+')';
  const glint = (x,y,s,c='#fff6bf') => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z"/>`;
  const whaleBody = 'M58 188C42 61 199 58 304 103S448 190 489 115Q446 93 447 41Q506 56 515 96Q543 65 583 86Q563 129 519 130C471 258 238 337 103 249Q64 224 58 188Z';
  function meshes(p,lit,t){
    const sky = [['#172759','#83447b','#fa9572'],['#080e35','#293d79','#8860a8'],['#0b2446','#275b86','#f89691']][t];
    return `<defs>
      <linearGradient id="kcLanternSky" x2="0" y2="1">${sky.map((c,i)=>`<stop offset="${i/2}" stop-color="${c}"/>`).join('')}</linearGradient>
      <radialGradient id="kcLanternPaper" cx=".5" cy=".48" r=".57">
        <stop stop-color="${lit?'#fffde1':p[2]}"/><stop offset=".46" stop-color="${lit?'#fff3a9':p[1]}"/>
        <stop offset=".8" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[3]}"/>
      </radialGradient>
      <radialGradient id="kcLanternGlow"><stop stop-color="#ffeb92" stop-opacity=".85"/><stop offset="1" stop-color="${p[1]}" stop-opacity="0"/></radialGradient>
      <clipPath id="kcLanternHide"><path d="${whaleBody}"/></clipPath>
      <pattern id="kcLanternFibers" width="31" height="27" patternUnits="userSpaceOnUse">
        <path stroke="#fff9cd" opacity=".27" d="M2 5l2 1m11 10 5 1M9 24l5-3M20 3l2 1"/>
        <path stroke="${p[4]}" opacity=".18" d="M3 19l4-1M17 7l5 2m4 10 3-3"/>
      </pattern>
    </defs>`;
  }
  // Neighbours' little lamps follow a sagging washing line on either side.
  function strings(side,t){
    return `<g transform="translate(${side?600:0} ${side?42:66}) scale(${side?-1:1} 1)">
      <path d="M-5 0Q116 154 296 0" fill="none" stroke="#181329" stroke-width="2.5"/>
      ${repeat(5,i=>{
        const u=(i+1)/8, x=232*u+64*u*u, y=308*(1-u)*u;
        const c=['#ff7564','#ffd279','#62d5c0'][(i+t+side)%3];
        return `<g transform="translate(${x} ${y}) rotate(${12-i*5})">
          ${disk(0,20,30,paint('Glow'))}
          <path stroke="#311534" stroke-width="2" d="M0-2v40m-7-28H7M-7 31H7"/>
          <rect x="-10" y="11" width="20" height="19" rx="8" fill="${c}" stroke="#ffec96"/>
          <path stroke="#fff5a9" opacity=".72" d="M-9 16H9M-10 21H10M-9 26H9M0 34v9"/>
          ${disk(0,21,4,'#fff6b8')}</g>`;
      })}
    </g>`;
  }
  function night(t,flying){
    return `<path fill="${paint('Sky')}" d="M0 0h600v382H0z"/>
      ${repeat(62,i=>disk((i*137+23)%600,(i*i*31+17)%270,i%3===0?1.3:.75,'#feefcb'))}
      ${repeat(14,i=>glint((i*73+37)%596,(i*193+71)%240,.45+i%4*.16))}
      <g transform="translate(${flying?383:501} ${[64,49,58][t]})">
        ${disk(0,0,66,paint('Glow'))}${disk(0,0,23,'#fff2cd')}
        <path fill="#f3bf98" opacity=".55" d="M-14-12Q-21-5-17 8Q-21-8-7-17Z"/>
        ${disk(11,-5,4,'#ffdea7')}${disk(7,-12,2,'#ffdea7')}</g>
      <path fill="#e4afd3" opacity=".27" d="M-10 240q57-4 60-15q9-22 38-15q22-41 64 6q14-11 38 11l62 10ZM362 91q36-2 48-15q14-14 40-5q14-33 42 5l48 7zM361 270Q384 254 430 259Q434 233 464 238Q486 207 521 235Q548 221 571 248L620 250V266Z"/>
      <path fill="#483465" opacity=".82" d="M0 279Q65 226 142 267T297 248T483 264T601 232V345H0Z"/>
      ${flying?'':strings(0,t)+strings(1,t)}
      ${repeat(14,i=>`<g transform="translate(${i*45-9} ${274+(i*29)%50})">
        <path fill="#191838" d="M0 0h46v112H0zM5 0v-7h12v7z"/>
        ${repeat(12,j=>`<path d="M${6+j%3*13} ${10+Math.floor(j/3)*18}h7v10h-7z" fill="${(j*7+i*3+t)%5<2?'#ffbf74':'#34335b'}"/>`)}</g>`)}
      ${repeat(6,i=>`<path stroke="#1b1736" stroke-width="2" d="M${71+i*90} ${300+i%3*13}v-37m-9 7 17-4m-13 9 10-2"/>`)}
      <path d="M0 336H600M0 376H600" fill="none" stroke="#100f2b" stroke-width="9"/>
      <path d="M0 331H600" stroke="#a16483" stroke-width="2"/>
      ${repeat(24,i=>`<path stroke="#100f2b" stroke-width="5" d="M${i*26} 335v45"/>`)}`;
  }
  function balcony(t){
    return `<g fill="#100f29">
      <path d="M0 301H46L40 336H0ZM0 295H51V303H0Z"/>
      ${repeat(10,i=>`<path transform="translate(21 299) rotate(${i*15-72}) scale(${1+i%3*.45})" d="M0 0Q-3-15-9-26Q-11-40 0-48Q12-31 6-21Q0-8 0 0Z"/>`)}
      <g transform="translate(${[543,539,531][t]} 331)">
        <path d="M-26 0Q-27-41-13-49Q-23-56-20-83L-7-73Q0-76 9-73L22-82Q24-56 14-50Q28-29 26 0Z"/>
        <path d="M18-7Q52-1 35 23Q24 38 43 43" fill="none" stroke="#100f29" stroke-linecap="round" stroke-width="10"/>
        <path d="M-13-47Q0-43 14-47" fill="none" stroke="#ff735b" stroke-width="3"/>${disk(-3,-43,3,'#ffd978')}
        ${t===1?'<path stroke="#ffdfa1" stroke-width="2" d="M-14-61l7 1m7 0 7-1"/>':disk(-11,-61,2.4,'#ffe999')+disk(4,-61,2.4,'#ffe999')}
      </g>
    </g>`;
  }
  function lamp(m,t,p,lit){
    return `<path d="M300 0v56" stroke="#e9b569" stroke-width="4"/>
      ${lit?disk(300,170,222,paint('Glow')):''}
      <path d="M231 56L300 17 369 56" stroke="#ffc279" stroke-width="3" fill="none"/>
      <rect x="228" y="46" width="144" height="244" rx="8" fill="#57243a" stroke="#ffc868" stroke-width="4"/>
      ${repeat(2,j=>repeat(11,i=>glint(240+i*12,54+228*j,.48,'#ffcd72')))}
      <rect x="143" y="60" width="314" height="216" rx="104" fill="${paint('Paper')}" stroke="${p[3]}" stroke-width="3"/>
      ${repeat(15,i=>{const y=70+i*14, d=Math.min(98,Math.abs(168-y)), x=247-Math.sqrt(104*104-d*d);
        return `<path stroke="${p[4]}" opacity=".27" stroke-width="2" fill="none" d="M${x} ${y}Q300 ${y+15} ${600-x} ${y}"/>`})}
      <rect x="143" y="60" width="314" height="216" rx="104" fill="${paint('Fibers')}"/>
      ${repeat(2,j=>`<g transform="translate(300 ${j?270:67}) scale(1 ${j?-1:1})">
        <path d="M-103 10Q0 34 103 10M-118 21Q0 46 118 21" stroke="#ffedac" stroke-width="2" opacity=".8" fill="none"/>
        ${repeat(9,i=>glint((i-4)*23,27-(i-4)**2*.62,.6,'#ffe796'))}
      </g>`)}
      ${m.map((v,i)=>`<g transform="translate(${211+89*i} ${i===1?172:167})">
        <circle r="39" stroke="${i===t?'#fffde5':p[3]}" stroke-width="${i===t?4:1.5}" fill="#ffefbd" fill-opacity=".72"/>
        <circle r="34" fill="none" stroke="${p[4]}" opacity=".65" stroke-dasharray="2 3"/>
        ${i===t?'<path fill="#fff6bb" stroke="#ab4b39" d="M-9-56H9L0-44Z"/>':''}
        <g ${i===t?'class="kclImpression"':''}>${mark(v,0,0,1.3,p[4],(i-1)*6)}</g></g>`).join('')}
      <path fill="${p[3]}" stroke="#ffd476" stroke-width="2" d="M296 289h8v22l12 44-16-4-16 4 12-44z"/>${disk(300,308,9,'#ffcb66')}`;
  }
  function whale(m,p,calf,t){
    return `<g class="kclFloat">
      <ellipse cx="288" cy="170" rx="310" ry="182" fill="${paint('Glow')}"/>
      <path d="M165 92Q164 30 112 57M170 90Q188 14 223 42M169 87Q194 54 241 74" stroke="#ffe8a0" stroke-width="2" stroke-dasharray="3 5" fill="none"/>
      ${glint(110,56,1.3)}${glint(224,41,1.6)}${glint(241,74,.9)}${glint(177,29,.7)}
      ${repeat(5,i=>`<g transform="translate(${119+i*65} ${[257,271,259,244,218][i]})">
        <path d="M0-12v29l-4 19 4-2 5 2-5-19" fill="${p[1]}" stroke="#ffcb70" stroke-width="1.5"/>
        ${disk(0,13,16,paint('Glow'))}${disk(0,13,5,'#ffec92')}
      </g>`)}
      <path fill="${paint('Paper')}" stroke="#ffda86" stroke-width="4" d="${whaleBody}"/>
      <g clip-path="${paint('Hide')}">
        <path fill="#fff5bb" opacity=".8" d="M42 186Q110 231 167 198C259 177 361 240 510 140L434 306H42Z"/>
        <g fill="none" stroke="${p[3]}" opacity=".48">
          ${repeat(18,i=>`<path stroke-width="1.7" d="M${76+i*25} 50q${(i-7)*9} 129 4 247"/>`)}
          ${repeat(5,i=>`<path transform="translate(0 ${i*10})" d="M45 195Q110 236 167 202C259 182 361 245 510 145"/>`)}
          <path stroke-width="2" d="M449 43Q506 137 451 160M467 48Q510 107 505 133M583 85Q539 97 502 134M571 113Q530 115 496 145"/>
        </g>
        <path fill="${paint('Fibers')}" d="${whaleBody}"/>
        <path d="M67 146Q124 36 335 128Q424 167 456 151" fill="none" stroke="#ffefae" stroke-width="3"/>
        ${repeat(14,i=>disk(115+i*22,105+(i-3)**2*.7,2.4,'#fff9cd'))}
      </g>
      ${m.map((v,i)=>`<g transform="translate(${190+70*i} ${149+i*13})">
        <circle r="30" fill="#fff4ba" stroke="${p[3]}" stroke-width="1.5"/>
        <circle r="27" fill="none" stroke="${p[3]}" stroke-dasharray="2 4"/>
        <g ${t===i?'class="kclImpression"':''}>${mark(v,0,0,1.03,p[4],i*5)}</g></g>`).join('')}
      ${disk(115,170,13,'#fff4b7')}${disk(114,171,10,'#442139')}${disk(111,166,3.8,'#fff')}
      <ellipse cx="132" cy="188" rx="13" ry="6" fill="#f17461" opacity=".82"/>
      <path d="M59 196Q110 231 167 198m-7-2 10 5" fill="none" stroke="${p[4]}" stroke-linecap="round" stroke-width="3.5"/>
      <path fill="${paint('Paper')}" stroke="#ffda86" stroke-width="3" d="M210 216Q298 212 342 302Q257 299 210 216Z"/>
      <path d="M213 217Q293 242 340 301M216 218Q278 277 341 301" stroke="${p[3]}" stroke-width="1.8" opacity=".75" fill="none"/>
      ${repeat(7,i=>glint(365+i*16,187-i*i*1.25,.68))}
      ${calf?`<g transform="translate(451 264)"><g class="kclCalf">
        ${disk(0,0,77,paint('Glow'))}
        <path fill="${paint('Paper')}" stroke="#fff1aa" stroke-width="2" d="M-46 6Q-44-31-5-16T49-18L39-34 57-26 72-31 60-10Q28 29-8 26T-46 6Z"/>
        ${disk(-30,3,3,p[4])}${mark(m[1],-6,1,.44,p[4])}
        <path fill="#ffef9f" d="M-5 15Q14 15 27 35Q6 35-5 15Z"/>
        <path d="M-45 9q7 8 19 2" fill="none" stroke="${p[4]}" stroke-width="2"/>
        ${glint(-31,-31,1)}${glint(-12,-37,.65)}
      </g></g>`:''}
    </g>`;
  }
  function draw(){
    const n=state(), t=Court.time(), m=prints(n), count=m.filter(Boolean).length;
    const flying=!!(n & FLIGHT) && count===3 && Court.won('lantern'), lit=flying || !!(n & BULB);
    const paper=n>>9 & 3, p=papers[paper], calf=flying && m[0]===m[2] && m[1]!==m[0];
    const hint=flying ? (calf?'Two matching ends! A calf slips out of the fold.':'Try folding time. Match the two ends and leave the middle different.') :
      count===3?'All three panels are ready. Send them over the roofs!':m[t]?'Switch to '+times[m.indexOf(0)]+' above to stamp the next panel.':'Choose a stamp for '+times[t]+'. Any design will do.';
    const alt=(flying?'A flying whale lantern'+(calf?' and a baby whale':''):'A hanging lantern')+' in '+p[0]+' paper, '+(lit?'lit':'unlit')+'. '+m.map((v,i)=>times[i]+' '+names[v]).join(', ')+'.';
    return `${Court.bar()}<div class="kclFrame">
      <header class="kclHead">${firefly}<h1>Firefly</h1><b>Balcony Lantern Club</b><small>PARADE NIGHT &nbsp; / &nbsp; ’04</small></header>
      <div class="kclBench">
        <section class="kclScene" aria-label="Balcony">
          <svg class="kclView" role="img" aria-label="${esc(alt)}" viewBox="0 0 600 382">
            ${meshes(p,lit,t)}${night(t,flying)}${flying?whale(m,p,calf,t):lamp(m,t,p,lit)}${balcony(t)}
          </svg>
          ${flying?'<div class="kclSwitch">✦ Parade light earned</div>':act('kcLanternBulb',lit?'◉ Dim lamp':'☼ Test light','','kclSwitch')}
          <div class="kclStrip">${m.map((v,i)=>`<div ${t===i?'aria-current="time"':''}>${icon(v)}<span>${times[i]}<b>${names[v]}</b></span></div>`).join('')}</div>
        </section>
        <section class="kclTray">
          <h2>Stamp ${times[t]}</h2>
          <div>${flying?'The whale wears your prints. Try another stamp in flight.':'One print per minute. Stamp again to replace it.'}</div>
          <div class="kclStamps" role="group" aria-label="Stamp ${times[t]}">${names.slice(1).map((name,i)=>`<button type="button" data-act="kcLanternPress" data-val="${i+1}" aria-describedby="kcLanternNote" aria-pressed="${m[t]===i+1}">${icon(i+1)}${name}</button>`).join('')}</div>
          <div class="kclLabel">Paper <b>${p[0]}</b></div>
          <div class="kclPaper" role="group" aria-label="Paper color">${papers.map(([name,color],i)=>`<button type="button" data-act="kcLanternPaper" data-val="${i}" style="--kclPaper:${color}" title="${name}" aria-label="${name}" aria-pressed="${paper===i}">${paper===i?'✓':''}</button>`).join('')}</div>
          <button type="button" data-act="kcLanternFly" data-val="" aria-describedby="kcLanternNote" class="kclFly" ${count<3?'disabled':''}>${flying?'Bring it down':count<3?'Launch lantern · '+count+'/3': 'Light &amp; launch ↑'}</button>
          <div id="kcLanternNote" class="kclNote" role="status">${m[t]&&!flying?'<b>'+names[m[t]]+' · '+times[t]+'.</b> ':''}${hint}</div>
        </section>
      </div>
      <footer>${L('kcHub','Kite Court')} <span>✦ &nbsp; FIREFLY.BAY &nbsp; ✦</span> ${L('kcLift','To the lift »')}</footer>
    </div>`;
  }
  function update(n,action,value=''){
    Court.set('lantern',n);
    Court.refresh(`[data-act="kcLantern${action}"][data-val="${value}"]`);
    if(action==='Press'){
      document.querySelector('.kcLantern .kclImpression')?.classList.add('kclPressed');
    }
    if(action==='Fly' && (n & FLIGHT)){
      const scene=document.querySelector('.kcLantern .kclView');
      scene?.classList.add('kclTakeoff');
      scene?.scrollIntoView({block:'nearest'});
    }
  }
  actions.kcLanternPress=v=>{
    if(!/^[1-6]$/.test(v))return;
    const shift=Court.time()*3;
    update((state() & ~(7 << shift)) | (+v << shift) | BULB,'Press',v);
  };
  actions.kcLanternPaper=v=>{
    if(/^[0-3]$/.test(v))update((state() & ~PAPER) | (+v << 9),'Paper',v);
  };
  actions.kcLanternBulb=()=>update(state() ^ BULB,'Bulb');
  actions.kcLanternFly=()=>{
    const n=state();
    if(!prints(n).every(Boolean))return;
    if(!Court.won('lantern'))Court.win('lantern');
    update((n ^ FLIGHT) | BULB,'Fly');
  };
  page('kcLantern','www.firefly.bay/workshop/','Firefly · Balcony Lantern Club','kcLantern',draw,
    {tags:'Kite Court balcony lantern makers stamp paper craft light midnight parade'});
})();

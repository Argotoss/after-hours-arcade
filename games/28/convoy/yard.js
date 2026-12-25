/* A sectional drawing of the cutter. The bridge owns the orders and the watch. */
(() => {
  'use strict';
  const stations = {davit:'A', pump:'B', stove:'C', bow:'D'};
  const patchSize = 3;
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const ink = '#102e3d', cream = '#fff1cb', brass = '#efb958', rust = '#cd5433';
  const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
  const line = (stroke, width, d) => `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
  const cut = (fill, d, width=2) => `<path fill="${fill}" stroke="${ink}" stroke-width="${width}" d="${d}"/>`;
  const disc = (x,y,r,fill,stroke=ink,width=1.5) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const place = (x,y,art) => `<g transform="translate(${x} ${y})">${art}</g>`;
  const parts = n => n+' part'+(n===1?'':'s');
  const tick = '<svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15"><path d="M2 8l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';

  function workOrder(s, action, jobs, id) {
    const patch = id==='patch', key = patch ? id : 'fit/'+id;
    const job = jobs.get(key), refit = window.Convoy.refits[id];
    const fitted = !patch && s.fitted.includes(id);
    const missing = window.Convoy.maxHull - s.hull;
    const cost = patch ? 1 : refit.parts;
    const disabled = !job || job.disabled || fitted;
    const selected = !disabled && action===key;
    const state = fitted ? tick+' Fitted' : patch && !missing ? tick+' Sound' :
      selected ? tick+' Selected' : disabled ? (s.parts<cost ? 'Need '+(cost-s.parts)+' more' : 'Unavailable') : '';
    const name = job?.name || (patch ? 'Caulk the hull' : refit.name);
    const benefit = patch ? (missing ? 'Restore '+Math.min(patchSize,missing)+' hull' :
      'Repairs restore up to '+patchSize+' hull for 1 part.') : refit.note;
    const gauge = patch && `<span class="cy-hull">Hull ${s.hull}/${window.Convoy.maxHull}
      <span class="cy-meter" aria-hidden="true">${repeat(window.Convoy.maxHull,i=>
        `<i class="${i<s.hull?'cy-whole':selected && i<s.hull+patchSize?'cy-repair':''}"></i>`)}</span></span>`;
    return `<button type="button" class="cy-order${patch?' cy-patch':''}${fitted || (patch && !missing)?' cy-done':''}"
        data-cv="order" data-id="${key}" aria-pressed="${selected}" ${disabled?'disabled':''}>
      ${patch ? gauge : `<span class="cy-letter" aria-hidden="true">${stations[id]}</span>`}
      <span class="cy-text"><span class="cy-row"><b>${name}</b>
        ${state ? `<span class="cy-status">${state}</span>` : ''}
        ${patch && !missing ? '' : `<span class="cy-cost">${parts(cost)}${fitted?' spent':''}</span>`}
      </span><span class="cy-benefit">${benefit}</span></span>
    </button>`;
  }

  window.ConvoyYard = function (s, action) {
    const jobs = new Map(window.Convoy.options(s).map(job => [job.id,job]));
    const chosen = jobs.has(action) && !jobs.get(action).disabled ? action : '';
    return `<section class="cv-yard cy-yard" aria-label="Shipyard">
      <div class="cy-head"><h2>Shipyard</h2><span>1 watch per job</span>
        <strong><svg viewBox="0 0 26 26" width="23" height="23" aria-hidden="true">
          ${cut(brass,'M3 8l10-6 10 6v11l-10 5-10-5Z')}${disc(13,13,5,cream)}
          ${line(ink,1.3,'M4 16l9 5 9-5')}</svg>${parts(s.parts)} available</strong>
      </div>
      ${drawing(s,chosen)}
      <div class="cy-orders">
        ${workOrder(s,chosen,jobs,'patch')}
        ${Object.keys(stations).map(id => workOrder(s,chosen,jobs,id)).join('')}
      </div>
    </section>`;
  };

  function drawing(s, chosen) {
    const fitted = s.fitted.map(id => window.Convoy.refits[id].name).join(', ');
    const preview = chosen==='patch' ? 'Hull repair' : window.Convoy.refits[chosen.slice(4)]?.name;
    return `<svg class="cy-plate" viewBox="0 0 900 350" role="img" focusable="false"
        aria-label="Cutter cutaway. Hull ${s.hull} of ${window.Convoy.maxHull}. ${fitted ? 'Fitted equipment includes '+fitted+'.' : 'No upgrades fitted.'}${preview?' Previewing '+preview+'.':''}"
        stroke-linejoin="round" stroke-linecap="round">
      ${backdrop(s)}
      ${deck(s)}
      ${hull(s)}
      ${equipment(s,chosen)}
      ${seams(s,chosen)}
      ${labels(s,chosen)}
    </svg>`;
  }

  function backdrop(s) {
    const night = s.turn%3===2, dawn = s.turn%3===0;
    const top = night ? '#14334b' : dawn ? '#77a1ab' : '#6499ab';
    const low = night ? '#7699a4' : dawn ? '#ffdda2' : '#f1efcf';
    const weather = window.Convoy.weather(s);
    const floe = cut('#83b5bc','M0 0l11-6 28-1 18 2 7 6-16 5H14Z',1.2) +
      path('#e6f4e4','M0 0l11-6 28-1 18 2 7 6-27 2Z') + line('#527e8a',1,'M16 1l14-4 9 2');
    return `<defs>
      <linearGradient id="cy-sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient>
      <linearGradient id="cy-sea" x2="0" y2="1"><stop stop-color="#4c8291"/><stop offset=".44" stop-color="#245462"/><stop offset="1" stop-color="#102e40"/></linearGradient>
      <linearGradient id="cy-metal"><stop stop-color="#70332b"/><stop offset=".2" stop-color="#cf6d37"/><stop offset=".45" stop-color="#ffce73"/><stop offset=".75" stop-color="#bd552d"/><stop offset="1" stop-color="#6b3128"/></linearGradient>
      <pattern id="cy-hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-1 5L5-1M1 7L7 1" stroke="#102735" stroke-width="1.2" opacity=".35"/></pattern>
      <pattern id="cy-grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M0 36V0h36" fill="none" stroke="#effad7" opacity=".19"/></pattern>
    </defs>
    ${path('url(#cy-sky)','M0 0h900v170H0Z')}
    ${disc(634,91,36,night?'#f2edcc':'#ffe6a1','none')}
    ${night ? repeat(34,i=>disc(13+(i*91)%876,12+(i*61)%94,i%3===0?1.5:.85,cream,'none')) : ''}
    <g opacity=".55">${path(night?'#52717e':'#ffefd2','M0 81l77-5 34 3 26-4 55 5 64 1-107 4H0ZM551 105l65-5 32 2 28-4 62 4 87-1 75 4ZM186 56l44-3 15 1 36-4 33 4-47 4Z')}</g>
    ${path('#7598a2','M0 119l46-22 17 10 54-22 54 19 41-15 58 32 60-8 43-12 38 11 97 23 84-9 67-17 26-18 25 7 22-15 64 37 40-20 23 11 41-27v86H0Z')}
    ${path('#dde6d9','M0 119l46-22 17 10 54-22 54 19 41-15 58 32-61-20-20 10-26 1-42-9-6-10-24 18-21 2-17-1-8-7ZM640 115l45-24 25 7 22-15 64 37-50-19-13-12-10 15-24-1-12-6-16 16ZM815 110l21-10 23 11 41-27-7 16-28 15-25-8Z')}
    ${path('#385f70','M0 136l28-9 35 6 24-19 18 3 21 15 95 14 112-17 59 12 103 11 79-2 33-10 52-2 45-18 47 15 43 2 40-11 38 7 28-16v55H0Z')}
    ${path('#dae8d9','M0 136l28-9 35 6 24-19 18 3 21 15 38 6-46-2-26-12-6 1-21 15-45-7ZM659 138l45-18 47 15 43 2-26 4-60-14ZM800 137l34-11 38 7 28-16v7l-21 14-50-6Z')}
    ${weather==='fog' ? '<path fill="#f3f4dc" opacity=".42" d="M0 97l310 13 153-3 437-11v71H0Z"/>' : ''}
    ${path('url(#cy-sea)','M0 159h900v191H0Z')}
    ${path('url(#cy-grid)','M0 0h900v350H0Z')}
    ${line('#d4eadb',2,'M0 159h900M0 167h45m24 0h116m568 3h98m10 0h39')}
    <g opacity=".52">${repeat(53,i=>line(i%3?'#a1cbc6':ink,i%3?1.2:2.4,`M${(i*131)%932-32} ${165+(i*53)%119}h${7+(i*7)%46}`))}</g>
    ${place(-5,188,floe)}${place(835,202,floe)}${place(37,219,floe)}${place(764,245,floe)}
    ${line('#b9dbcf',1.1,'M23 15h-9v9m862-9h9v9M14 326v9h9m853 0h9v-9')}
    <g opacity=".5">${repeat(43,i=>line(cream,1,`M${30+i*20} 337v${i%5===1?-8:-4}`))}</g>`;
  }

  function deck(s) {
    const glass = s.turn%3===2 ? '#ffcf6a' : '#8db7b7';
    const rail = (x,y,n) => place(x,y,
      line(ink,2,`M0 0v-17h${n*23}M0-9h${n*23}`) +
      repeat(n,i=>line(ink,2,`M${23*(i+1)} 0v-17`)));
    const pane = cut(ink,'M0 0h21v21H0Z') + path(glass,'M2 2h17v15H2z') +
      path('#fff2ce','M2 13l9-11h4L4 16H2Z') + line(ink,1.3,'M11 1v18');
    const buoy = disc(0,0,13,rust) + disc(0,0,7,'#274754') +
      line(cream,5,'M0-10h.2M0 10h.2M-10 0h.2M10 0h.2');
    const winch = cut('#6a8e8f','M-18 0v-5l7-1v-10h22v10l7 1v5Z') +
      disc(0,-10,10,brass) + disc(0,-10,5,ink) + line('#987044',2,'M-20-11h5m29 0h13');

    return `<g>
      ${s.coal ? `<g opacity=".6">${path('#fff0d3','M338 67q-5-14-26-13-17 2-29-8-9-7-27-5-18 1-36-14 17 4 32 2 18-3 29 4 12-6 27 3 23-5 30 10 22 3 18 21Z')}${line('#f8ebd3',2,'M311 58q-20 2-31-9m-15-2-25-5')}</g>` : ''}
      ${line(ink,1.7,'M129 164Q369 141 563 29L787 147M352 71Q470 93 563 39L692 152M403 160L563 31 605 158M563 65Q413 126 237 165')}
      ${cut('#d3a868','M558 165l3-146h4l4 146Z')}
      ${line(ink,3.8,'M535 61h57M545 43h38M562 24V14')}
      ${cut(rust,'M565 18q13-5 25 0t27 0l-10 9 10 6q-21 4-31 0t-21-1Z',1.5)}
      ${line('#f7b467',1.5,'M570 21q10-2 18 0t16 1')}
      ${cut(cream,'M553 65h21l-4 8h-13ZM558 40v-8h10v8Z')}
      ${disc(563,14,3,brass)}
      ${rail(84,166,10)}${rail(588,162,4)}
      ${cut('#b6462b','M341 139l-15-77 37-4 14 81Z')}
      ${path('url(#cy-metal)','M343 137l-14-73 32-3 13 76Z')}
      ${cut(ink,'M323 61l42-4 2 10-42 5ZM337 119l36-5 3 12-37 5Z')}
      ${cut(cream,'M330 85l36-5 2 10-36 5Z',1.1)}
      ${line(ink,1.6,'M320 75l9-1 10 53m-23-50 10 52m-7-39 12-2m-9 14 11-2m-9 14 11-2')}
      ${cut('#ccaa71','M289 168v-32h25l8-8h87l12 40Z')}
      ${cut('#f6e1aa','M280 136h134v7H280Z')}
      ${repeat(5,i=>disc(306+21*i,155,6,ink,'#95603a',2)+disc(305+21*i,154,3,glass,'none'))}
      ${cut('#f1d49a','M400 167v-41h28V94h115l-6 37h15v36Z')}
      ${path('#b4814d','M401 130h25v35h-25zm109-1h30v35h-30Z')}
      ${cut('#ab402a','M417 88h137l-3 9H420Z')}
      ${cut('#f0edcf','M415 88l17-5 38 2 23-2 41 1 20 4Z',1.2)}
      ${repeat(4,i=>place(435+26*i,101,pane))}
      ${cut('#7c4728','M443 167v-31h20v31Z')}${disc(453,146,5,glass)}
      ${line(ink,2.4,'M397 128h157M427 96v69M509 130v33M491 83V67l6-3v20')}
      ${line('#fff2c7',2,'M402 131h146M407 138h12m-12 5h12m-12 5h12')}
      ${place(488,147,buoy)}
      ${cut('#75412a','M582 165v-18h46l5 18Z')}${line(brass,2,'M586 151h39m-39 5h42m-23-8v14')}
      ${place(664,160,winch)}
      ${line(ink,2,'M685 158v-19l109-14 8 19M713 154v-18m28 15v-19m28 15v-18M686 148l111-14')}
      ${cut('#faf1d2','M724 151l3-16h7l4 15Z')}
      ${cut(ink,'M95 165l-4-10h-5v-4h21v4h-5v10ZM751 149v-10h-4v-4h18v4h-5v9Z')}
      ${cut('#bd7844','M112 156l12-17 37-5 62 1 30 6-14 16Z')}
      ${cut(cream,'M105 139q65 4 153-1l-6 6-141 1Z')}
      ${line(ink,1.8,'M145 145l7 10m62-10-5 11M121 151h121M129 157l-5 9m105-10 5 10')}
    </g>`;
  }

  function hull(s) {
    const boiler = cut('url(#cy-metal)','M-25 23v-37q1-12 25-12t25 12v37Z') +
      line(ink,3,'M-24-11h48M-24 13h48M-13-24v-5H9v5') +
      line('#ffe6a1',1.5,'M-20-15q5-7 18-7M-19-7v14') +
      disc(0,-5,9,cream,ink,2.4) + line(ink,1.8,`M0-5l${s.coal ? '4-4':'-4 3'}`) +
      cut(ink,'M-14 23V12q14-13 28 0v11Z') +
      (s.coal ? path('#ec6a32','M-10 21l1-8 5 4 4-9 4 7 6-2-2 8Z') +
        path('#ffde72','M-5 21l1-5 3 2 3-5 3 8Z') : '') +
      repeat(5,i=>disc(-18+i*9,-15,1.2,ink,'none'));
    const wheel = disc(0,0,23,'#132f3d',brass,3) +
      repeat(8,i=>`<path transform="rotate(${i*45})" d="M0 0v-20" stroke="#dc9851" stroke-width="3"/>`) +
      disc(0,0,7,rust) + disc(0,0,3,cream);
    const hold = cut('#bf7540','M0 0h29v21H0Z') +
      line('#f3c778',3,'M2 3l25 15m-25 0L27 3') + line(ink,1,'M5 0v21M24 0v21');
    const skin = 'M65 160Q278 171 521 164Q699 159 830 135L794 196Q751 259 665 271L565 276H249Q166 274 154 233L101 218Q82 211 65 160Z';
    return `<g>
      ${cut('#755647','M109 215v51l-9-3-13-19 4-22ZM121 232h66v7h-66Z')}
      ${cut(brass,'M122 235q-6-10-3-19 11 2 8 18 14 2 13 13-9 5-15-9-5 18-16 15-1-11 13-18Z')}
      ${disc(124,236,4,brass)}
      ${cut('#21475a',skin,3)}
      ${path('url(#cy-hatch)',skin)}
      ${cut('#a6402b','M97 215q318 9 686-6-46 54-118 62l-100 5H249q-83-2-95-43Z')}
      ${path('#742f28','M167 253l32 5 474 3q56-1 110-52-46 54-118 62l-100 5H249q-60 0-82-23Z')}
      ${line('#f08349',3,'M110 218q294 9 668-6M197 262q48 10 119 7h292l66-5')}
      ${line(ink,3,'M207 271l43 5h315l99-4M81 194q411 18 717-18')}
      ${line('#eabc73',4,'M72 171q421 23 748-23')}
      ${line('#f8ebcd',3,'M65 160Q278 171 521 164Q699 159 830 135')}
      ${repeat(15,i=>place(112+42*i,185+Math.round(4*Math.sin(i/4))-Math.max(0,i-9)*2,
        disc(0,0,6.6,ink,'#dfba78',2)+disc(-1,-1,3.8,'#75a5ae','none')+line(cream,1.3,'M-3-1l2-2')))}
      ${line('#e7c495',1.4,'M97 201l55 5m551-15 55-5M98 206l48 4m558-14 52-5')}
      ${repeat(11,i=>disc(171+i*51,264,1.7,'#ebb16a','none'))}
      ${cut('#8f5a37','M154 199h531l13 6-10 29-20 23H205q-34-4-42-30Z',3)}
      ${cut('#132f3e','M164 204h522l-9 28-14 19H207q-27-4-35-27Z')}
      ${repeat(20,i=>line('#425762',2,`M${188+25*i} 206v${i===0?32:42}`))}
      ${line('#a67a4a',4,'M180 210h462m-422 35h413M278 203v49m62-49v49m138-49v49m146-49v49')}
      ${line('#edb963',2,'M181 210h461m-362-5v42m62-42v42m138-42v42m146-42v42')}
      ${line('#bc8355',6,'M144 236h78m20-5 34 8h13v-19h23m146 14h37v-17h20v28h18')}
      ${line('#ffe0a2',1.6,'M144 234h78m20-5 34 8h11v-19h25m146 14h35v-17h24v28h16')}
      ${place(232,227,wheel)}
      ${place(374,228,boiler)}${place(437,228,boiler)}
      ${place(635,227,hold)}${place(638,206,hold)}
      ${cut('#93623f','M533 247v-8h77v8Z')}
      ${line('#e1ac69',2.2,'M534 241h76M538 212h67m-52 2v3m17-3v3m17-3v3')}
      ${cut('#51727a','M286 248v-7h45v7Z')}
      ${line('#bc8950',2,'M288 242h40M303 238v-8h24v-17h-9')}
      ${cut(ink,'M741 173l3-12 18-3-9 13Z')}
      ${disc(749,165,4,'#a4b8ac')}
      ${line('#d0a259',3,'M749 165l-4 22m-10-12 22-4m-24 11q9 14 24-5')}
      ${line('#93b6b4',1.4,'M796 167h10m-16 8h10m-16 8h10m-16 8h10m-16 8h10')}
      ${line('#9bc4be',1.2,'M50 229h44m-58 6h37m704-9h80m-45 8h68M172 280h49m13 4h228m42 0h97m47-3h69')}
    </g>`;
  }

  function equipment(s, chosen) {
    // An order shows the proposed fitting in outline until the watch is spent.
    const fit = (id,art) => s.fitted.includes(id) ? art :
      chosen==='fit/'+id ? `<g class="cy-plan">${art}</g>` : '';
    const davit = cut('#ecb154','M-4 0v-48q0-15 16-15h25v7H12q-8 0-8 8V0Z') +
      cut('#9e653c','M-8 0v-7H8v7ZM-4-27v-9l24-21h9Z') +
      line(ink,2,'M36-61v31m-5-3v4q4 5 9 0v-4M32-27l-11 0-11 5m29-5 10 5') +
      disc(36,-60,5,brass) + disc(36,-60,2,ink);
    return fit('davit',place(115,165,davit)+place(213,165,davit)) +
      fit('pump',place(307,225,
        cut('#70aaa2','M-16 15v-25l6-8h20l6 8v25Z') +
        line(ink,3,'M-19-9h38M-19 12h38M-8-17v-6h-13m30 7v-7h25') +
        line('#f8c064',3.5,'M-11-6H8q6 0 6 4t-6 4H-7q-6 0-6 4t6 4h19') +
        disc(-11,-6,3,cream))) +
      fit('stove',place(572,235,
        cut('#ce5935','M-27 4v-22h54V4Z') +
        cut('#527980','M14-19v-12h5v12Zm-44 1h60v4h-60Z') +
        cut(ink,'M-22 0v-10h18V0Z') + line(brass,2,'M-19-7h11m-11 4h11') +
        disc(5,-5,4,brass)+disc(17,-5,4,brass)+
        cut('#f5c061','M-19-27H5l-3 9h-18Zm-2-2H8v3h-29Z') +
        line(cream,1.8,'M-13-32q-4-2 0-5m10 5q-4-2 0-5'))) +
      fit('bow',
        cut('#6c979d','M769 151l64-20-10 34 39 15-42 9-33 28-29 1 32-37Z',3) +
        cut('#d69242','M831 134l-17 34 48 12-47 4-29 28-15 1 27-34Z') +
        line('#ffe291',2.5,'M828 141l-18 29 37 10M818 181l-34 28') +
        repeat(5,i=>disc(782+9*i,153-2.6*i,2.4,cream)));
  }

  function seams(s, chosen) {
    const gaps = [[712,225,-17],[158,208,3],[484,263,0],[742,201,-7],[314,264,0],[118,213,5],[607,263,-2],[208,259,7]];
    const missing = window.Convoy.maxHull-s.hull;
    return gaps.slice(0,missing).map(([x,y,a],i)=>
      `<g transform="translate(${x} ${y}) rotate(${a})">${chosen==='patch' && i>=missing-patchSize ?
        cut('#fac05e','M-15-6h30V6h-30Z')+line(ink,2,'M-11 0h1m20 0h1') :
        line('#ffb976',6,'M-15-5l11 6 4-5 5 8 11-2')+line('#281f21',3.5,'M-15-5l11 6 4-5 5 8 11-2')+
        line('#c1e0dc',1.8,'M-3 6l-4 7m10-5 1 7m5-9 4 5')}</g>`).join('');
  }

  function labels(s,chosen) {
    const station = (id,x,y,d,px,py) => {
      const current = chosen==='fit/'+id, fitted = s.fitted.includes(id);
      const color = current ? '#ffcb64' : fitted ? '#a4e7ca' : cream;
      const name = window.Convoy.refits[id].name;
      return `<g class="cy-pin cy-${id}">
        ${line(ink,4,d)}${line(color,1.5,d)}${disc(px,py,4.5,color,ink,2)}
        <g transform="translate(${x} ${y})">
          <g class="cy-station-name">
            ${path(ink,`M0-15H${name.length*9+40}l6 15-6 15H0Z`)}
            <text x="23" y="6" fill="${color}" font-size="17" font-weight="600">${name}</text>
          </g>
          <g class="cy-stamp">${disc(0,0,17,color,ink,2.5)}
            <text x="0" y="6" text-anchor="middle" fill="${ink}" font-size="18" font-weight="bold">${stations[id]}</text>
          </g>
        </g>
      </g>`;
    };
    return station('davit',49,40,'M155 51v24l-23 27',132,102) +
      station('pump',176,309,'M306 300v-33l-9-24',297,243) +
      station('stove',553,309,'M584 300v-29l10-31',594,240) +
      station('bow',732,40,'M804 52v47l11 40',815,139) +
      `<g class="cy-boiler-label">${line('#d4dbc4',1.3,'M406 254v37m-4-4 4 4 4-4')}
        <text x="406" y="314" text-anchor="middle" fill="#e4e6d1" font-size="15" letter-spacing="2">BOILERS</text></g>`;
  }
})();

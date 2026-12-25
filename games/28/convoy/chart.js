/* A pilot's chart. Only the HTML pins take input. The bridge issues the orders. */
(() => {
  'use strict';
  const ink = '#102f40', ivory = '#fff5db', gold = '#ffcb68', rust = '#cd5134';
  const snow = '#e0eddf', ice = '#8bbfc4', rock = '#356073';
  const fill = (colour, d) => `<path fill="${colour}" d="${d}"/>`;
  const line = (colour, w, d) => `<path fill="none" stroke="${colour}" stroke-width="${w}" d="${d}"/>`;
  const cut = (colour, d, w = 1.8) => `<path fill="${colour}" stroke="${ink}" stroke-width="${w}" d="${d}"/>`;
  const place = (x,y,k,art) => `<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
  const repeat = (n,fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const vignette = art => `<svg aria-hidden="true" focusable="false" viewBox="-32 -32 64 64" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;

  // Small cuts for the stations. The waterline passes just below the lane junction.
  const wake = line(ink,4,'M-23 13q6-3 12 0t12 0 12 0 11 0') +
    line(snow,2.4,'M-23 12q6-3 12 0t12 0 12 0 11 0M-14 17l11 1m6 0 12-1');
  const flag = cut('#f26545','M6-23l17 3-6 3 6 4-17-2Z',1.3);
  const pier = cut('#a6693b','M-23 5h46v4h-46zM-18 9h5v5h-5zM11 9h5v6h-5z') +
    line(gold,1,'M-21 6h37');
  const cottage = cut('#ce5936','M-18-6l11-9 10 8v12h-21z') +
    cut('#e3984a','M3-7h14V5H3z') +
    cut(snow,'M-22-5l14-13 20 1 10 12H2l-10-8-10 9Z') +
    fill(ink,'M-11 5v-8h6v8zM6-4h8v6H6z') + fill(gold,'M7-3h2v4H7zm4 0h2v4h-2z');
  const lighthouse = cut(ivory,'M-10 9l5-25H5L10 9Z') +
    fill(rust,'M-5-13l11-2 1 6-14 4zM-8 0L8-5l1 6-18 5z') +
    cut(gold,'M-5-16v-8H5v8Z') + cut(rust,'M-9-24l9-6 9 6Z') +
    line(ink,2.5,'M-8-16H8M0 8V5') + line(gold,2,'M-16-21l-10-2m10 5-7 2M16-21l10-2m-10 5 7 2');
  const buoy = cut(rust,'M-16 4l8-6 5-18h6L8-2l8 6-4 9h-24z') +
    fill(ivory,'M-6-4l1-6H5l1 6zM-14 5h28l-1 4h-26z') +
    cut(gold,'M-4-20a4 4 0 1 1 8 0 4 4 0 1 1-8 0Z');
  const anchor = 'M0-15a6 6 0 1 0 0-12 6 6 0 1 0 0 12V10M-12-9H12M-19-1Q0 21 19-1';
  const stations = {
    home: line(ink,8,anchor) + line(gold,4,anchor) +
      cut(gold,'M-22 4l-2-12 12 4ZM22 4l2-12-12 4Z',1.2),
    bell: cut(rust,'M-15 4h30l-5 10h-20z') +
      cut('#51918d','M-15 4l5-21h20l5 21h-5L7-13H-7L-10 4Z') +
      cut(gold,'M-8-2q3-2 3-6a5 5 0 0 1 10 0q0 4 3 6H2q-2 6-4 0Z') +
      cut(ivory,'M-15-16l15-9 15 9Z') + line(ivory,1.8,'M-19-10q-4 4-1 8m40-8q4 4 1 8'),
    kiln: cut('#a34c32','M7 3l2-25h7l3 25zM8-22v-4h9v4z') +
      line('#c4d6cc',2.5,'M13-29q-6-3-12 0') + cottage + pier,
    eye: cut('#487286','M-26 13l8-16 5-3 5-18 5 4 2 32ZM4 12l4-22 6-6 4 11 10 18Z') +
      fill(ink,'M-17 11l9-28 1 30zm27 1 4-19 5 18Z') +
      fill(snow,'M-22 6l4-9 5-3 5-18 5 4 1 10-5-5-3 9-5 4-1 6zm29-8 1-8 6-6 4 11 4 6-9-8-2 5Z'),
    sound: buoy + line(ice,2,'M-25 0q4-3 8-1m33 0q5-2 9-1M-19 22q10-2 18 0t19 0'),
    relay: line(ink,3.8,'M13 3v-29m-8 4h16m-16 6h16M-26-12Q-5-5 12-21') +
      line(ivory,1.8,'M13-6v-20m-7 4h14m-14 6h14') + place(-5,1,.8,cottage) + pier,
    haven: cut('#7e9c9b','M-23 12l3-12h6v-16h6v15l4-4L1 3h7v-14h7V1l8 10Z') +
      cut(snow,'M-18-17l2-4 11 1v5h-13ZM5-11v-4l7-1 6 2v3ZM-24 4l13-10 8-1L8 4H3l-9-6-12 9Z') +
      line(ink,2,'M-11 1v10M12-6v6M-5 5v5')
  };

  const stranded = {
    lark: line(ink,3,'M-10 4v-21M6 3v-27M-17-11H0M-5-17h20') +
      cut(ivory,'M-9-15l-9 13h8ZM5-21L-4-4H5ZM8-16L20-3H8Z',1.2) +
      cut('#bf7740','M-25 0l32 2 19-4-8 14h-36Z'),
    moth: line(ink,3,'M6 5v-29M-23 2l12-18 10 15') +
      line(ice,1.4,'M-22 0l11-16 16 6M7-17L23-2') +
      cut('#eaad62','M-14 3V-8H1V3Z') + cut(ivory,'M-18-8l3-4H2l2 4Z') +
      fill(ink,'M-11-6h4v5h-4zm6 0h4v5h-4z') +
      cut('#508982','M-25 1l36 1 16-6-8 16h-37Z'),
    mercy: cut(rust,'M-10-4l-2-15h7l2 15Z') + line(ink,2.5,'M6-6v-17') +
      cut(ivory,'M-18 3V-7h14v-5H9v6h9v9Z') + line(ink,2.7,'M-14-2h1m4 0h1m4 0h1m4 0h1m4 0h1m4 0h1') +
      cut(ivory,'M-28 0l36 2 20-5-8 15h-40Z') + fill('#377765','M-24 4l47 1-2 4-42-1Z')
  };
  const cutter = cut('#d05b33','M-14 3l-2-18h8l2 18Z') + cut(ink,'M-17-18h10v4h-10z') +
    line(ink,2,'M9-4v-18M4-16h10M10-18L23 0') +
    cut(ivory,'M-12 2V-5h7v-7H9V2Z') + cut('#a3482e','M-8-13H11v3H-8Z') +
    fill(ink,'M-3-8h4v5h-4zm6 0h4v5H3Z') + fill(rust,'M10-22l13 3-13 3Z') +
    cut('#173d4e','M-27 0L4 2l24-6-9 16h-37Z') +
    fill('#e1623b','M-21 7l43-3-4 7h-36Z') + line(ivory,1.7,'M-17 4h2m4 0h2m4 0h2M11 2l7-1') +
    line('#fff1cd',2,'M-17-21q-4-3-7-2m-2 2-3-1') + wake;

  // Each leg has a slight, fixed sweep. Re-tracing it adds only one strip of wake.
  const bends = [-13,11,-10,12,10,9,-12,-12,6,9,10,8,-8,-8,-10,8,7];
  function route(lane,s,selected) {
    const C = window.Convoy;
    const a = C.port(lane.a), b = C.port(lane.b);
    const dx = b.x-a.x, dy = b.y-a.y, len = Math.hypot(dx,dy);
    const nx = -dy/len, ny = dx/len, bend = bends[lane.index] || 0;
    const x = (a.x+b.x)/2, y = (a.y+b.y)/2;
    const d = `M${a.x} ${a.y}Q${x+nx*bend} ${y+ny*bend} ${b.x} ${b.y}`;
    const sailed = s.trail.some((id,i) => (id===a.id && s.trail[i+1]===b.id) ||
      (id===b.id && s.trail[i+1]===a.id));
    const emphasis = lane.to ? (lane.to===selected ? ' is-course' : ' is-near') : '';
    const mark = lane.ice==='sealed' ? line(ink,7,'M-6-6L6 6M-6 6L6-6') +
      line('#ff9579',3.6,'M-6-6L6 6M-6 6L6-6') :
      lane.ice==='pack' ? cut(gold,'M-7 0L0-6 7 0 0 6Z',2.4) : '';
    return `<g class="cvc-lane cvc-${lane.ice}${emphasis}">
      <path class="cvc-bed" d="${d}"/>
      ${sailed ? `<path class="cvc-wake" transform="translate(${nx*8} ${ny*8})" d="${d}"/>` : ''}
      <path class="cvc-thread" d="${d}"/>
      ${mark ? place(x+nx*bend/2,y+ny*bend/2,1,mark) : ''}
    </g>`;
  }

  const signals = {
    waiting:line(ivory,3.2,'M10 5v6M10 15v.1'),
    rescued:line(ink,2.7,'M5 10l3 3 7-7'),
    lost:line(ivory,2.5,'M6 6l8 8m-8 0 8-8')
  };
  const signal = key => `<svg class="cvc-signal cvc-${key}" aria-hidden="true" focusable="false" viewBox="0 0 20 20" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="9" stroke="${ink}" stroke-width="1.5"/>${signals[key]}</svg>`;
  function pin(p,s,selected,lanes) {
    const C = window.Convoy, here = s.at===p.id;
    const ship = p.kind==='ship', waiting = ship && C.waiting(s,p.id);
    const status = !ship ? '' : waiting ? 'waiting' : C.found(s,p.id) ? 'rescued' : 'lost';
    const art = ship ? `<g transform="rotate(${p.id==='lark' ? 11 : -6})">${stranded[p.id]}${waiting ? flag : ''}</g>` : stations[p.id];
    const lane = lanes.find(l => l.to===p.id);
    const crew = C.crews[p.id];
    const detail = ship ? (waiting ? `${crew.count} waiting, rescue by watch ${crew.due}` :
      s.tow.includes(p.id) ? 'Crew aboard' : s.home.includes(p.id) ? 'Crew safe at Greywake' : 'Signal lost') :
      p.kind==='depot' ? (s.used.includes(p.id) ? 'Reserve taken' : 'Supply depot') : '';
    const label = [p.name, here ? 'Your ship' : lane ? lane.ice+' lane' : 'No direct passage',detail].filter(Boolean).join(' · ');
    return `<button type="button" class="cv-pin${ship ? ' cvc-ship cvc-'+status : ''}" data-cv="port" data-id="${p.id}"
      aria-label="${label}" title="${label}" aria-pressed="${selected===p.id}"${here ? ' aria-current="location"' : ''}
      style="left:${p.x/8}%;top:${p.y/5}%">
      <span class="cvc-art">${vignette(here ? cutter : art+wake)}</span>
      ${status ? signal(status) : ''}<b>${p.name}</b>
    </button>`;
  }

  function legend(s) {
    const key = (kind,name) => `<span><i class="cvc-${kind}"></i>${name}</span>`;
    return `<div class="cvc-key">
      <div>${key('open','Open')}${key('pack','Pack')}${key('sealed','Sealed')}${key('wake','Sailed')}</div>
      <div><span>${vignette('<circle r="31" fill="'+gold+'"/>'+cutter)}Your ship</span>
      <span>${signal('waiting')}Waiting</span><span>${signal('rescued')}Rescued</span>
      ${s.lost.length ? `<span>${signal('lost')}Lost</span>` : ''}</div>
    </div>`;
  }

  window.ConvoyChart = (s,selected) => {
    const C = window.Convoy, lanes = C.chart(s);
    return `<div class="cv-map" role="group" aria-label="Rescue chart. Select a station to inspect it.">
      <div class="cvc-water">
        <svg class="cvc-plate" aria-hidden="true" focusable="false" viewBox="0 0 800 500" preserveAspectRatio="none" stroke-linejoin="round" stroke-linecap="round">
          ${coast}
          <g fill="none">${lanes.map(l => route(l,s,selected)).join('')}</g>
        </svg>
        ${compass}
        ${C.ports.map(p => pin(p,s,selected,lanes)).join('')}
      </div>${legend(s)}
    </div>`;
  };

  const compass = `<svg class="cvc-rose" viewBox="-50 -59 100 109" aria-hidden="true" focusable="false" fill="none" stroke="#f4d293">
    <circle r="34" stroke-width=".8"/><circle r="30" stroke-width="3" stroke-dasharray="1 3.712"/>
    <circle r="24" stroke-width=".8"/>
    ${repeat(8, i => `<g transform="rotate(${i*45}) scale(${i%2 ? .6 : 1})">
      <path d="M-6 0L0-43 6 0" fill="#163949"/><path d="M-6 0L0-43V0Z" fill="#f3d9a8" stroke="none"/>
    </g>`)}
    <circle r="6" fill="#193949"/><circle r="2" fill="#f4d293"/>
    <path d="M-5-47h4m-2 0v-10m-2 0h3l6 10v-10m-2 0h4" stroke-width="1.6"/>
  </svg>`;

  // Keep the engraving fixed across watches so only the navigation marks change.
  const pine = fill(ink,'M-8 0l6-11-4 1 4-9-2 1 4-11 5 12-3-1 5 9-4-1L9 0Z') +
    fill(snow,'M-7-3l5-8-4 1 4-9-2 1 4-11 2 7-2-2-2 8 4 2-3-1-2 6 3-1Z');
  const berg = fill('#102f40','M-43 9L25 5 43 12 9 16-27 14Z') +
    fill('#5996ab','M-37 0l12-3 9-11 4 1 7-15 9 8 3 10 10-7 12 13 8 2-5 12-36 3-33-4Z') +
    fill('#b4d8d5','M-37 0l12-3 9-11 4 1 7-15 4 9-8 22-20 1-3 4-4-1ZM6 1l4-13 7-5-3 11 7 6Z') +
    fill(snow,'M-37 0l12-3 9-11 4 1 7-15 9 8-7-3-7 15-6-2-4 8-5 2ZM-4 1l14-13 7-5 12 13-12-9L5 0ZM-38 0l37 2 38-4-10 4-29 3-35-2Z') +
    line('#306881',1,'M-28 4l2 5m4-4 1 4m5-4v4m9-3v5M3 5v6m4-6v3m14-4-2 6m5-6-1 5M-6 0l5-13m14 13 3-7') +
    line('#a3ced0',1.2,'M-47 10l21 1m33 2 31-2m-5-4 14-1M-15 17l23-1');
  const floe = fill('#558fa3','M-23 0l12-6 29 1 5 3-4 7-24 3-18-4Z') +
    fill('#c1dcda','M-23 0l12-6L9-8 23-2 13 2l-1 2-22 1Z') +
    fill(snow,'M-22 0l11-6 20-2 4 2-20 2-5 3Z') +
    line('#53879a',1,'M-4 3l8-5-5-1 5-2M-14 4V2m21 0-1 4');
  const coast = `
    <defs>
      <pattern id="cvc-sea" patternUnits="userSpaceOnUse" width="157" height="93">
        ${line('#b9dddd',.9,'M3 23l24-1m-15 4h7M65 6l21-1M47 58l16 1m23-9 10 1M9 85l7-1m14-6 19-1m68-55 22 1m-16 3 6 1M108 71l23-1m-14-4 5 1M66 39q6-5 11 0t10 0M16 49q4-3 9 0t10 0M136 84l11 1')}
        ${line('#061e32',1.5,'M15 30h19m51-13 21-1m-30 27 9-1M8 75h14m13-19 6-1M127 38l22-1m-45 19h8m-38 29 17-1')}
      </pattern>
      <pattern id="cvc-grid" patternUnits="userSpaceOnUse" width="100" height="100">
        <path d="M100 0H0V100" fill="none" stroke="#dac998" stroke-width="1.5"/>
        <path d="M50 0v4M0 50h4M50 96v4M96 50h4" stroke="#dac998" stroke-width="1.4"/>
      </pattern>
    </defs>
    <path d="M0 0H800V500H0Z" fill="url(#cvc-sea)" opacity=".23"/>
    <path d="M0 0H800V500H0Z" fill="url(#cvc-grid)" opacity=".16"/>
    <g opacity=".18">${line('#d6d3ac',.8,'M0 41L800 365M0 125L306 0M0 0L494 500M0 168L164 0M51 0L253 500M119 0L0 286M0 80H800M83 0V500')}</g>
    <g opacity=".38">
      ${line('#8cc7c3',1.2,'M-1 102Q37 119 27 139T47 185Q96 191 84 225T136 277Q160 319 91 339T43 374Q69 397 40 410T-2 436M-1 118Q23 128 15 147T46 193Q83 200 71 228T126 284Q143 307 88 325T29 378Q57 398 0 412M555 500Q584 460 646 463T692 411Q673 367 726 356T770 319Q756 295 802 280M616 500Q631 484 668 477T706 420Q693 373 738 368T787 326Q793 301 807 308M463-1Q462 21 524 26T583 54Q590 71 621 61T674-3')}
    </g>
    ${[[161,60,.68],[179,72,.28],[49,411,.65],[92,432,.4],[310,59,.3],[357,34,.5],[461,38,.44],[502,95,.29],[484,138,.44],[304,157,.36],[307,251,.9],[270,277,.46],[205,309,.35],[166,290,.29],[340,335,.52],[356,343,.26],[448,314,.34],[522,266,.66],[544,257,.32],[554,460,.72],[506,446,.34],[652,202,.52],[756,139,.63],[772,151,.32],[670,399,.33],[609,442,.49],[44,82,.24],[53,457,.72],[180,464,.44],[346,458,.61]].map(([x,y,k]) => place(x,y,k,floe)).join('')}
    ${place(233,37,.9,berg)}${place(277,47,.42,berg)}${place(246,260,1.05,berg)}
    ${place(124,402,.85,berg)}${place(505,242,.76,berg)}${place(678,428,.64,berg)}
    ${place(624,44,.61,berg)}${place(765,167,.44,berg)}
    <g opacity=".8">
      ${fill(ink,'M94 468q7-11-3-13-17-1-20-15 17 1 29 10 12-13 32-13-5 13-21 17-9 2-3 14Z')}
      ${line('#94c5c6',1.3,'M72 441q15 0 28 10 13-12 31-13M80 446l12 6m15-1 14-8m-37 24q9-2 15 0t17 0m-48 5 23 1m16 0 21-2m-39 6 16 1')}
    </g>
    <!-- Greywake headland, lantern and a timber quay -->
    ${fill(rock,'M0 144l21 34 8 25 25 15 5 25 14 9 15 19-5 29-19 4-7 16-26 3-16 32L0 372Z')}
    ${fill(ink,'M0 216l25 18 2 11 17-9 6 28 24 1 14 6-5 29-19 4-7 16-26 3-16 32L0 372Z')}
    ${fill('#739499','M0 158l21 20 8 25 25 15 5 25 14 9 15 19-26-4-23 5-9 16L0 301Z')}
    ${fill(snow,'M0 136l18 43-3 9 14 15 25 15 5 25 14 9 15 19-22-9-13 1-23 13-8-1-22 10v-14l26-8 4-8-16 1 24-19-15 4L0 260Z')}
    ${line('#6494a0',1.6,'M2 296l18-8-11 30m11-17-4 19m12-30-6 25m13-35-4 12m14-18-5 28m12-32-3 13m8-15-1 25m10-26-2 22m9-20-2 20M0 354l12-14M1 345l5-6')}
    ${place(7,228,1.28,pine)}${place(23,230,.93,pine)}${place(16,246,1.2,pine)}
    ${place(38,246,.66,cottage)}${place(58,249,1.04,lighthouse)}${place(19,263,.78,cottage)}
    ${place(70,289,1.05,pier)}
    ${line(ice,1.5,'M0 365l18-14 16-24 24-3 9-14m-12 21H37l-7 12M4 373l10-6m41-40 24-7')}
    <!-- A sheer ice shelf across the north -->
    ${fill('#6296aa','M461 0l15 12 73 9 26 15 37-3 2-13 32-2 20-18Z')}
    ${fill(ice,'M479 0l11 13 25 1 1-8 5 11 24 3 13-9 8 17 10 6 10-2 2-12 8 8 13-18 25 6 25-16Z')}
    ${fill(snow,'M458 0l34 9 29-4 30 10 11-2 13 11 26-9 9 3 16-10 15 2 26-10Z')}
    ${line('#31667e',1,'M513 9v6m12-7 1 9m15-5 1 6m13-4 2 9m16 0 1 8m5-8 1 11m6-12 2 9m14-15 2 12m7-8v6m6-13 2 5m17-10 1 5')}
    <!-- South-eastern skerries -->
    ${fill('#325366','M618 500l56-22 30-20 16-13 9-36 32-28 17-43 22-18V500Z')}
    ${fill('#82a5aa','M625 500l54-26 41-29 10-54 21 9 28-68 21-14V500Z')}
    ${fill(ink,'M677 500l56-92 4 44 31-64 8 16 24-61v157Z')}
    ${fill(snow,'M588 500l28-11 29-2 21-14 20-3 26-27 18-52 21 9 28-68 21-14v19l-15 18-7-4-8 26-5-3-13 49-18-14-10 44-5-8-24 33 32-11-13 17 39-12 47-29v18l-44 21-47 4-29 14Z')}
    ${line('#456577',1.3,'M675 475l-12 11m28-13-21 18m37-33-18 23m24-21-9 8m30-47-8 29m13-20-1 19m33-60-8 34m14-42-5 20m12-28-3 13m13-29-3 15')}
    ${[[749,474,1.2],[759,466,.82],[765,470,1.6],[773,455,.98],[784,456,1.7],[795,448,1.24],[720,493,.72],[784,495,1.35],[798,486,1.6]].map(([x,y,k]) => place(x,y,k,pine)).join('')}
    ${line(ice,1.5,'M602 480l40-1 19-13 22-3 26-29m-36 17 11-1 16-17M740 381l12-16 14-32 31-27')}
    ${line(ink,2,'M131 114q6-2 11 4 3-7 9-8m-36 23q4-2 8 2 3-5 7-5m27-25q4-2 7 2 2-4 6-4M573 408q4-1 7 3 2-6 7-6m-36 13q4-2 7 2 4-4 8-4')}
  `;
})();

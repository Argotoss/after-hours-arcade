'use strict';

window.ChamberVerdict = function(ctx) {
  const {outcome, method, title, text, bread, blocs, yes, swing, deals = {}, media, evidence} = ctx;
  const decree = outcome === 'decree', dark = outcome === 'dissolved';
  const restored = outcome === 'restored', accord = outcome === 'accord';
  const truce = outcome === 'truce';
  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const ink = '#173b36', night = '#102e2d', jade = '#52746a', paper = '#faebc8';
  const red = '#b33f2a', gold = '#edb75c', stone = dark ? '#839687' : '#dcc498';
  const path = (d, fill = ink) => `<path fill="${fill}" d="${d}"/>`;
  const cut = (d, color = ink, width = 1) =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none"/>`;
  const disc = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const pair = shapes => shapes + `<g transform="scale(-1 1)">${shapes}</g>`;

  // The axis of the plate runs through the clock and the meeting edges of the doors.
  const sky = `
    <path d="M-400 0H400V248H-400Z" fill="${ink}"/>
    ${cut(repeat(31, i => `M-400 ${3+i*4}h800`), '#33544c', .85)}
    ${disc(-208, 43, 26, paper)}
    ${path('M-399 74L-345 67Q-321 53-293 60Q-275 44-242 55L-182 61L-128 67H-315Z M143 59L220 46Q245 25 280 39Q291 31 328 45L400 51Z', jade)}
    ${cut('M-371 68h174M-258 58h61M-325 75h127M216 48h166M190 54h147M260 41h28', stone)}
    ${repeat(27, i => disc((i*149)%782-390, (i*37)%57+5, i%4 ? .8 : 1.5, paper))}
    ${pair(path('M170 134L223 103L249 104V77H279V89H308V67L323 58L338 67V91H365V76H400V202H171Z', night) +
      repeat(6, i => path(`M${302+i*18} 179q-13-57 0-${67+i%3*17}q14 35 0 ${67+i%3*17}`, ink)))}
  `;

  function windowBay(i) {
    const lit = !dark && (!truce || i%2 === 0) && (!decree || i < 2);
    return `<g transform="translate(${163+i*32} 118)">
      ${path('M-11 45V0H11V45Z', night)}
      ${path('M-8 43V3H8V43Z', lit ? gold : ink)}
      ${cut('M0 3V43M-9 14H9M-9 30H9', night, 2)}
      ${cut('M-13-3H13M-13 46H13', stone, 2)}
    </g>`;
  }
  function pillar(x) {
    return `<g transform="translate(${x} 94)">
      ${path('M-14 0H14L11 7H8L10 75H13V81H-13V75H-10L-8 7H-11Z', stone)}
      ${path('M-10 75L-8 7H-3L-4 75Z M-14 0H14L11 4H-11Z', jade)}
      ${cut('M-11 7H11M-10 74H10M-13 78H13M0 10V72M4 10L5 72', ink, 1.2)}
      ${cut('M7 10L8 72', paper, 1.5)}
    </g>`;
  }
  const facade = pair(`
    ${path('M114 95H296V103H288V173H300V183H114Z', stone)}
    ${path('M115 103H289V108H115ZM115 168H288V174H115Z', jade)}
    ${cut('M114 99H296M114 112H289M114 166H289M114 176H298', ink, 2)}
    ${repeat(4, windowBay)}
    ${path('M0 88H144V177H0Z', night)}
    ${cut(repeat(14, i => `M46 ${100+5*i}h97`), jade, .85)}
    ${pillar(66)}${pillar(102)}${pillar(136)}
  `);
  const pediment = `
    ${path('M-163 80L0 8L163 80L153 86V96H-153V86Z', stone)}
    ${path('M-145 78L0 16L145 78Z')}
    ${path('M-124 74L0 22L124 74Z', jade)}
    ${pair(cut(repeat(22, i => `M${24+i*4} 73l${(22-i)*1.5} -${(22-i)*1.25}`), ink, 1.3))}
    ${cut('M-156 82H156M-153 94H153', ink, 2)}
    ${path(repeat(38, i => `M${-149+i*8} 85h4v5h-4Z`))}
    ${disc(0, 51, 24, night)}${disc(0, 51, 21, stone)}${disc(0, 51, 18, dark ? '#aab6a0' : paper)}
    ${repeat(12, i => `<path transform="rotate(${i*30} 0 51)" d="M0 34v${i%3 ? 3 : 5}" stroke="${ink}" stroke-width="2"/>`)}
    ${cut('M0 53V38', ink, 3)}${disc(0, 51, 2.8, red)}
  `;

  // The opening determines both the light in the hall and its reflection on the steps.
  const gap = restored ? 39 : accord ? 26 : truce ? 9 : 0;
  const stairs = `
    ${path('M-400 182H400V248H-400Z', jade)}
    ${path('M-151 174H151L242 248H-242Z', stone)}
    ${gap ? path(`M-${gap} 174H${gap}L${gap*3} 248H-${gap*3}Z`, paper) : ''}
    ${cut(repeat(8, i => `M-${153+i*11} ${177+i*9}h${306+i*22}`), ink, 3)}
    ${pair(path('M146 174H164L267 248H236Z') + cut('M155 175L251 248', stone, 3))}
  `;
  const doors = `
    ${path('M-47 174V99H47V174Z', stone)}
    ${path('M-43 174V104H43V174Z', night)}
    ${gap ? path(`M-${gap} 174V106H${gap}V174Z`, gold) +
      path(`M-${gap} 174L${gap} 109V174Z`, paper) : ''}
    ${pair(`<g transform="translate(${gap} 0) scale(${(42-gap)/42} 1)">
      ${path('M1 106H42V174H1Z', ink)}
      ${cut('M6 111H36V139H6ZM6 145H36V169H6Z', jade, 2)}
      ${cut('M5 142h5', gold, 2)}
    </g>`)}
    ${decree ? path('M-48 133H48V143H-48Z', red) + disc(0, 138, 8, gold) + disc(0, 138, 5, red) : ''}
    ${dark ? path('M-50 97Q0 126 50 97V109Q0 138-50 109Z', night) : ''}
  `;

  function sentry(x) {
    return `<g transform="translate(${x} 131)">
      ${path('M-5 2L-6-2H6L5 2H8L4 4L3 10L9 14L10 30H7L6 46H1L0 30L-2 46H-7L-6 28H-9L-8 13L-3 10L-4 3Z', night)}
      ${path('M-4 3H4L3 9H-3Z', stone)}
      ${cut('M-6 2H5M-6 13L6 24M-7 25H7', gold, 1.5)}
      ${cut('M-8 26V14L-4 10M5 11L9 14V27', jade, 1.5)}
      ${cut('M9 34L12 0', night, 3)}
    </g>`;
  }
  const lamps = pair(`<g transform="translate(221 103)">
    ${path('M-4 83V30L-12 21L-15 0H-19L-4-10L0-17L4-10L19 0H15L12 21L4 30V83Z', night)}
    ${path('M-11 2H11L8 19H-8Z', dark ? stone : gold)}
    ${cut('M0 1V20', ink, 2)}${cut('M2 32V82', stone)}
  </g>`);

  // Profiles face the House until the clerks extinguish the lights.
  function spectator(x, y, size, i, gesture = '') {
    const facing = (x < 0 ? 1 : -1) * (dark ? -1 : 1);
    const collar = i%4 === 1 ? red : jade;
    const hat = [
      'M-14-6L-8-8L-6-17L6-16L9-8L16-6L11-4H-10Z',
      'M-10-4Q-9-17 7-11L15-6L8-5L-9-3Z',
      'M-8 6Q-18 3-12-4Q-10-16 3-12Q10-11 9-6L2-7L-4 6Z'
    ][i%3];
    return `<g transform="translate(${x} ${y}) scale(${facing*size} ${size})">
      ${path('M-24 64L-21 25Q-20 18-9 15L-6 8Q-12 4-9-6L6-8L8-2L11 2L8 3L7 9L3 10L4 14L16 20L22 64Z', night)}
      ${path('M4-5L8-2L11 2L8 3L7 9L1 8L4 6L2 1Z', stone)}
      ${path(hat, night)}
      ${cut(i%3 === 0 ? 'M-10-8L9-8M-5-15H5' : 'M-9-7Q-5-12 5-10', jade, 1.6)}
      ${path('M-12 12L4 10L10 18L-8 16L-13 22Z', collar)}
      ${cut('M-18 22L-7 18L4 33M-17 28L-20 49M-12 28L-15 45', jade, 1.5)}
      ${gesture === 'wave' ? path('M6 22L22 6L28-19L26-26L30-29L31-22L37-32L40-30L38-19L34-15L32 10L13 37Z', night) +
        cut('M26-13L35-11', stone, 2) : ''}
      ${gesture === 'sheet' ? path('M7 22L20 16L22-6L31-4L32 23L13 38Z', night) +
        path('M16-26L39-22L34 2L12-3Z', paper) +
        (truce ? path('M16-26L39-22L38-17L15-21Z', red) +
          cut(repeat(5, j => `M${18-j*.5} ${-18+j*2.7}l16 3`), jade, 1.3) : '') +
        path('M21-6L26-8L28 1H19Z', night) : ''}
    </g>`;
  }
  function flag(x, side) {
    return `<g transform="translate(${x} 202) scale(${side} 1) rotate(12)">
      ${cut('M0 9V-105', night, 4)}${disc(0, -106, 3, gold)}
      ${path('M2-102C24-113 42-91 74-103L62-85L74-70C41-57 24-79 2-68Z', red)}
      ${path('M2-88C24-99 42-77 66-87L62-81C41-71 24-93 2-82Z', paper)}
      ${cut('M28-101L24-75M33-100L29-74', '#872d20', 1.4)}
    </g>`;
  }
  const crowd = `
    ${decree ? sentry(-33) + sentry(33) : ''}
    ${repeat(24, i => spectator((i%2 ? 1 : -1)*(78+Math.floor(i/2)*28), 179+i*11%17, .65, i))}
    ${restored || accord ? flag(-123, -1) : ''}
    ${restored ? flag(135, 1) + repeat(9, i =>
      `<path transform="translate(${i%2 ? -80-i*10 : 74+i*12} ${117+i*17%56}) rotate(${i*43})" d="M-7-4H7V4H-7Z" fill="${paper}"/>`) : ''}
    ${repeat(16, i => spectator((i%2 ? 1 : -1)*(56+Math.floor(i/2)*46), 201+i*7%13, 1.05, i+1,
      (restored && i%3 === 0) || (accord && i === 1) ? 'wave' : decree && i === 0 ? 'sheet' : ''))}
    ${[-366,-284,-204,-130,-77,92,162,240,319,386].map((x,i) =>
      spectator(x, 225-i*13%23, 1.65, i+2, restored && i === 4 ? 'sheet' :
        accord && i === 6 ? 'wave' : truce && i === 5 ? 'sheet' : '')).join('')}
  `;
  const description = {
    restored:'The doors stand wide open. People wave papers and flags under the midnight clock.',
    accord:'A flag rises above the cheering crowd outside the brightly lit chamber.',
    truce:'A thin strip of light falls across the steps. A spectator holds up a calendar page.',
    dissolved:'The windows go dark. People turn away from the chamber steps.',
    decree:'Two sentries stand at the barred doors. A blank sheet rises above the crowd.'
  }[outcome];
  const engraving = `<svg class="cv-plate" viewBox="-400 0 800 248" preserveAspectRatio="xMidYMid slice"
      role="img" aria-label="${escape(description)}" stroke-linejoin="round">
    ${sky}${facade}${pediment}${stairs}${doors}${lamps}${crowd}
    <g opacity=".09">${cut(repeat(62, i => `M-400 ${2+4*i}h800`), paper, .85)}</g>
  </svg>`;

  const memory = evidence ? {
    0:'Your grain train ran on railway time. The telegraphist kept a record of both clocks.',
    1:'The customs clerk saved the receipt for your third wheat ship. Seal 733.',
    2:'There it is again, the chipped zero from your ten-copper bread stamp.',
    '-1':'Your bread bill lost, but the clerk kept the second carbon of the vote.'
  }[bread] : {
    0:'The baker who opened his doors when your grain train arrived is here in his apron.',
    1:'A woman on the steps wears a shawl cut from one of your Veyran flour sacks.',
    2:'Someone has chalked your price on the steps. Ten copper a loaf.',
    '-1':'You recognize the blue pencil the clerk used to strike out your bread bill.'
  }[bread];
  const mediaNote = {
    open:'In the gallery you opened, the last reporter puts down her pencil.',
    embargo:'The typesetter you kept waiting has fallen asleep in his chair.',
    radio:'A boy on the steps switches off the radio that carried your voice.'
  }[media];
  const terms = {
    labor:['Union observers','Paid night shift'], field:['Seed at state cost','Village flour priority'],
    port:['Import monopoly','Open warehouse accounts'], law:['Palace audit','Independent court'],
    guard:['Sentries at the press doors','Recall to barracks']
  };
  const rows = blocs.map(b => {
    const pledge = b.id==='core'&&ctx.absent?ctx.absent+' abstaining':terms[b.id]?.[deals[b.id]];
    return `<tr><th scope="row">${escape(b.name)}${pledge ? `<small>${escape(pledge)}</small>` : ''}</th>
      <td>${escape(b.seats)}</td><td>${escape(b.support)}</td></tr>`;
  }).join('');
  const press = {open:'Open gallery', embargo:'Edition held', radio:'Radio address'}[media];
  const shortfall = n => `${n} more ${n === 1 ? 'vote' : 'votes'}`;
  const rule = decree ? 'Your decree ended debate before a vote could be taken.' :
    dark ? `You needed ${shortfall(51-yes)} to ${evidence ? 'void the writ' : 'win a thirty-day truce'}.` :
    truce ? `You cleared 51 for a truce. An accord needed ${shortfall(67-yes)}.` :
    restored ? 'Your witness made a simple majority of 51 enough to void the writ.' :
    'Without a verified witness, the House needed 67 votes for an accord.';
  const methodLabel = decree ? 'Presidential decree' : method === 'timeout' ? 'Time expired · Automatic count' : 'Recorded vote';
  return `<section class="cv-verdict" aria-label="Verdict of the sitting">
    <style>
      .cv-verdict {container-type:inline-size;min-width:0;margin-top:14px;color:#173b36;background:#f5ecd4;font:17px/1.42 Georgia,serif}
      .cv-verdict .cv-line {display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;border-top:3px double;padding:8px 0;color:#8f3827;font:700 11px/1.3 "Helvetica Neue",Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase}
      .cv-verdict .cv-plate {display:block;width:100%;height:auto;min-height:145px;overflow:hidden}
      .cv-verdict h2 {margin:14px 0 8px;font:bold clamp(28px,6cqi,43px)/1.04 Georgia,serif;letter-spacing:-.035em;text-wrap:balance}
      .cv-verdict p {margin:0;max-width:76ch;text-wrap:pretty}
      .cv-verdict .cv-memory {border-left:3px solid #a03b29;margin:12px 0 16px;padding-left:12px;color:#684326;font:italic 16px/1.4 Georgia,serif}
      .cv-verdict details {border-block:1px solid #a99771;padding:0}
      .cv-verdict summary {display:flex;align-items:center;gap:10px;min-height:46px;cursor:pointer;list-style:none;padding:6px 4px;font:bold 16px/1.2 Georgia,serif}
      .cv-verdict summary::-webkit-details-marker {display:none}
      .cv-verdict summary::after {content:"";width:7px;height:7px;flex:none;border:solid #923925;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg);margin:0 5px}
      .cv-verdict details[open] summary::after {transform:translateY(2px) rotate(225deg)}
      .cv-verdict summary:hover {background:#173b360b}
      .cv-verdict summary:focus-visible {outline:2px solid #923925;outline-offset:2px}
      .cv-verdict summary b {margin-left:auto;white-space:nowrap;color:#8f3827;font:bold 15px "Courier New",monospace}
      .cv-verdict table {width:100%;border-collapse:collapse;font:15px/1.3 Georgia,serif}
      .cv-verdict th,.cv-verdict td {padding:6px 4px;border-top:1px solid #ad9f806e;text-align:right;font-variant-numeric:tabular-nums}
      .cv-verdict th:first-child {text-align:left}
      .cv-verdict tbody th {font-weight:normal}
      .cv-verdict thead th {font:600 11px/1.4 Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase}
      .cv-verdict small {display:block;font:12px/1.4 Arial,sans-serif;color:#70452e}
      .cv-verdict tfoot tr:last-child>* {border-top:3px double #a99771;font-weight:bold}
      .cv-verdict .cv-rule {margin:6px 4px 12px;font:14px/1.4 Georgia,serif}
      @container (max-width:410px) {
        .cv-verdict .cv-line {font-size:10px;letter-spacing:.06em}
        .cv-verdict summary {font-size:15px;gap:6px}
        .cv-verdict table {font-size:14px}
        .cv-verdict thead th {font-size:10px}
      }
    </style>
    <div class="cv-line"><span>Bellor · Midnight</span><span>${methodLabel}</span></div>
    ${engraving}
    <h2>${escape(title)}</h2>
    <p>${escape(text)}</p>
    <p class="cv-memory">${escape([memory, mediaNote].filter(Boolean).join(' '))}</p>
    <details>
      <summary>${decree ? 'Pledges before decree' : 'Roll call'}<b>${escape(yes)} / 100${decree ? '' : ' yes'}</b></summary>
      <table aria-label="Bloc pledges and media swing">
        <thead><tr><th scope="col">Bloc</th><th scope="col">Seats</th><th scope="col">Pledged</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr><th scope="row" colspan="2">Bloc pledges</th><td>${yes-swing}</td></tr>
          <tr><th scope="row" colspan="2">Media swing${press ? ' · '+escape(press) : ''}</th><td>${swing ? '+' : ''}${escape(swing)}</td></tr>
          <tr><th scope="row" colspan="2">${decree ? 'Support before decree' : 'Votes in favor'}</th><td>${escape(yes)}</td></tr>
        </tfoot>
      </table>
      <p class="cv-rule">${escape(rule)}</p>
    </details>
  </section>`;
};

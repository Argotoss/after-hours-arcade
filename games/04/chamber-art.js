'use strict';

window.ChamberArt = function ({blocs, selected, yes, threshold}) {
  const ink = '#173b36', walnut = '#543523', ivory = '#fff4d8', brass = '#daaa57';
  const esc = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'})[c]);
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const num = n => +n.toFixed(2);
  const deg = a => num(-a * 180 / Math.PI);
  const point = (r, a) => num(r * Math.sin(a)) + ' ' + num(r * Math.cos(a));
  const path = (d, fill, stroke = 'none', w = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d, color, w) => path(d, 'none', color, w);
  const arc = (r, a, b) => `M${point(r,a)}A${r} ${r} 0 0 0 ${point(r,b)}`;
  const band = (r, s, a, b) =>
    `${arc(s,a,b)}L${point(r,b)}A${r} ${r} 0 0 1 ${point(r,a)}Z`;
  const half = Math.PI / 2, squash = .81, top = 65;
  const bowl = `translate(330 ${top}) scale(1 ${squash})`;
  const mirror = draw => [-1,1].map(side =>
    `<g transform="scale(${side} 1)">${draw}</g>`).join('');

  // Each delegation owns a continuous wedge. Apportion its seats across
  // concentric benches in proportion to the usable length of each bench.
  const radii = [140,177,214,251,288];
  function rows(seats) {
    const counts = radii.map(() => 0);
    for (let i = 0; i < seats; i++) {
      let best = 0;
      for (let j = 1; j < counts.length; j++) {
        if (radii[j] / (counts[j] + .5) > radii[best] / (counts[best] + .5)) best = j;
      }
      counts[best]++;
    }
    return counts;
  }

  // A carved frame, a piped leather cushion and a ballot on the writing ledge.
  function seat(r, angle, width, index, position) {
    const pledged = position==='pledged' || position==='swing';
    const slip = pledged || (position!=='absent' && index % 4 !== 1);
    return `<g class="chamber-seat" data-vote="${position}" transform="rotate(${deg(angle)}) translate(0 ${r}) scale(${num(Math.min(1.09, width/25))} 1)">
      <path d="M-11 0Q0-4 11 0L12 14Q0 21-12 14Z" fill="#38251a" stroke="#38251a" stroke-width="1.5"/>
      <path d="M-9-1Q0-3 9-1L9 12Q0 16-9 12Z" fill="currentColor" stroke="#f3cf92" stroke-width="1"/>
      <path d="M-8 1Q0-1 8 1M-10 10Q0 7 10 10" fill="none" stroke="#fff9dc" stroke-opacity=".46" stroke-width="1.4"/>
      <path d="M-10 9Q0 6 10 9L10 14Q0 18-10 14Z" fill="currentColor" stroke="#39291d" stroke-width="1.2"/>
      <path d="M-10 11Q0 15 10 11L10 14Q0 18-10 14Z" fill="#261b15" opacity=".26"/>
      <path d="M-11 1v10M11 1v10" stroke="#bd8650" stroke-width="2.1"/>
      <path d="M-9 12h1.7M7.3 12H9" stroke="#ffd798" stroke-width="1.6"/>
      ${position==='absent' ? line('M-8 0L8 13M8 0L-8 13', '#ffe6d3', 3.2) : ''}
      ${position==='swing' ? '<circle r="6" cy="7" fill="#ffd371" stroke="#573310" stroke-width="1.5"/>' : ''}
      ${slip ? `<g transform="translate(${index % 3 - 1} -9) rotate(${index % 2 ? 8 : -7})">
        <path d="M-5-4H5V4H-5Z" fill="${ivory}" stroke="${walnut}" stroke-width=".8"/>
        ${pledged ? line('M-3-.2l2 2 4-4', ink, 1.65) : line('M-3-1h6M-3 1h4', '#997853', .8)}
      </g>` : line('M-6-7l10-3', '#3b291e', 1.6)}
    </g>`;
  }

  function bench(r, count, a, b, pledged, row) {
    const pitch = (b-a) / Math.max(1,count);
    return path(band(r-16,r-3,a,b), row % 2 ? '#915531' : '#a4653c', walnut, 1.5) +
      line(arc(r-14,a,b), '#e3b777', 1.5) +
      line(arc(r-11,a,b) + arc(r-7,a,b), '#804524', .7) +
      line(arc(r-4,a,b), '#ce9359', 1.4) +
      repeat(count, i => {
        const joint = a + pitch*i;
        return (i ? line(`M${point(r-13,joint)}L${point(r-5,joint)}`, walnut, .9) : '') +
          seat(r, joint + pitch/2, pitch*(r-8), i+row, pledged());
      });
  }

  const floor = `<g transform="${bowl}" aria-hidden="true">
    ${path(band(1,317,-half,half), '#48281b', '#48281b', 2)}
    ${path(band(1,314,-half,half), '#cf9f63', walnut, 1.6)}
    ${path(band(1,307,-half,half), '#ecd4a5', walnut, 1.5)}
    ${line(arc(312,-half,half), '#ffe7b1', 1.6)}
    ${repeat(90, i => {
      const a = -half + (i+.5)*Math.PI/90;
      return line(`M${point(308,a)}L${point(311,a)}`, '#724d34', 1.1);
    })}
    ${path(band(1,120,-half,half), '#cda369', walnut, 1.2)}
    ${path(band(1,116,-half,half), '#f6e5bb', walnut)}
    ${repeat(39, i => {
      const a = -half + (i+.5)*Math.PI/39;
      return line(`M${point(69,a)}L${point(115,a)}`, '#d8b783', .9);
    })}
    ${line(arc(110,-half,half) + arc(105,-half,half), '#a47a4c', 1)}
    ${repeat(19, i => line(arc(129+i*9,-half,half), '#b79969', 1))}
  </g>`;

  const sun = `<g transform="translate(0 37)">
    ${repeat(32, i => `<path transform="rotate(${i*11.25})" d="M-2-17L0-${i%2 ? 27 : 34}L2-17Z" fill="${i%2 ? '#c08b3d' : '#e3af54'}" stroke="#77542f" stroke-width=".7"/>`)}
    <circle r="19" fill="${ink}" stroke="#715232" stroke-width="1.4"/>
    <circle r="16.5" fill="none" stroke="#e9b766" stroke-width="1.3"/>
    <path d="M-12-3L0-10 12-3ZM-10-1H10M-8 1V7M-3 1V7M3 1V7M8 1V7M-11 9H11" fill="#efc477" stroke="#efc477" stroke-width="2"/>
    ${mirror(`<path d="M16 21Q43 17 53-12" fill="none" stroke="${ink}" stroke-width="1.4"/>
      ${repeat(7, i => `<g transform="translate(${num(24+6.6*i-.36*i*i)} ${num(19-1.6*i-.46*i*i)}) rotate(${58-8*i})">
        <path d="M0 0Q-8-4-5-13Q1-9 0 0M1 0Q2-9 10-10Q9-2 1 0" fill="#416052"/>
        <path d="M0 0L-4-10M1 0L8-8" fill="none" stroke="#d7bb79" stroke-width=".8"/>
      </g>`)}`)}
  </g>`;

  const dais = `<g transform="translate(330 0)" aria-hidden="true">
    ${mirror(`<path d="M60 26H134M67 31H126M78 36H120" stroke="#ac8950" stroke-width="1.2"/>
      <path d="M137 26l5-4 5 4-5 4Z" fill="#a87d45"/>`)}
    ${sun}
    <path d="M-116 62H116L110 103Q0 172-110 103Z" fill="#503623" stroke="#422b1f" stroke-width="2"/>
    <path d="M-112 74H112L107 99Q0 162-107 99Z" fill="#905330" stroke="#ba8450" stroke-width="2"/>
    ${mirror(`<path d="M76 84l28-7-2 20-26 13Z" fill="#5c3623" stroke="#d89f5a" stroke-width="1.3"/>
      ${repeat(6, i => line(`M${80+i*4} ${86-i}v${19-i}`, '#b67a46', 1.6))}`)}
    <path d="M-109 55Q0 68 109 55L118 76Q0 105-118 76Z" fill="#b77c48" stroke="${walnut}" stroke-width="2.3"/>
    <path d="M-115 73Q0 99 115 73M-104 58Q0 71 104 58" fill="none" stroke="#f1c47e" stroke-width="2"/>
    ${mirror(`<g transform="translate(83 69) rotate(-8)">
      <path d="M-13-7H12V8H-13Z" fill="#e1bd81" stroke="${walnut}"/>
      <path d="M-13-8H10V6H-13Z" fill="${ivory}" stroke="${walnut}" transform="rotate(10)"/>
      <path d="M-9-4L6-2M-9-1L3 1M-10 2L0 3" stroke="#9e845c" stroke-width="1"/>
      <path d="M-22 5L-17-10" stroke="${ink}" stroke-width="2.3"/>
    </g>`)}
    <path d="M-61 73H61L67 79V117L60 124H-60L-67 117V79Z" fill="${yes >= threshold ? '#245541' : ink}" stroke="#462f21" stroke-width="3"/>
    <path d="M-59 76H59L64 81V115L58 121H-58L-64 115V81Z" fill="none" stroke="${brass}" stroke-width="1.5"/>
    ${mirror('<circle cx="56" cy="98" r="2" fill="#f3ce88"/>')}
    <text y="100" fill="${ivory}" font-size="26" font-weight="bold">${esc(yes)} YES</text>
    <text y="116" fill="#f4d395" font-family="Arial,sans-serif" font-size="13" font-weight="bold" letter-spacing="1">${esc(threshold)} NEEDED</text>
  </g>`;

  function plate(bloc, index, mid, pledged) {
    const upper = index === 0 || index === 5;
    const x = [115,83,247,413,577,545][index], y = upper ? 31 : 358;
    const edgeX = num(330 + 316*Math.sin(mid)), edgeY = num(top + 316*squash*Math.cos(mid));
    const guide = upper ? `M${x} 54V65` :
      `M${edgeX} ${edgeY}V${num((edgeY+324)/2)}Q${edgeX} 326 ${x} 335`;
    const short = String(bloc.short);
    const fit = short.length >= 5 ?
      ` textLength="${Math.min(98,short.length*12)}" lengthAdjust="spacingAndGlyphs"` : '';
    return `${line(guide, walnut, 1.5)}
      ${upper ? '' : `<circle cx="${edgeX}" cy="${edgeY}" r="3.5" fill="${brass}" stroke="${walnut}" stroke-width="1.5"/>`}
      <g transform="translate(${x} ${y})">
        <path d="M-77-17L-71-23H71L77-17V17L71 23H-71L-77 17Z" fill="#9a7441" transform="translate(1 2)" opacity=".42"/>
        <path class="ca-plaque" d="M-77-17L-71-23H71L77-17V17L71 23H-71L-77 17Z"/>
        <path d="M-73-15L-68-19H-33V19H-68L-73 15Z" fill="currentColor" stroke="${walnut}" stroke-width=".9"/>
        <text x="-53" y="8" font-size="25" font-weight="bold" fill="#fffbed" stroke="#35271c" stroke-width="2.2" paint-order="stroke">${esc(bloc.seats)}</text>
        <text class="ca-name" x="21" y="7" font-size="20" font-weight="bold"${fit}>${esc(short)}</text>
        ${pledged ? `<circle cx="-69" cy="-16" r="10" fill="${ink}" stroke="#f2ca7d" stroke-width="2"/>
          ${line('M-74-16l3.5 3.5 6.5-7', ivory, 2.3)}` : ''}
      </g>`;
  }

  const aisle = .057;
  let start = -half + .012;
  const sweep = Math.PI - .024 - aisle*(blocs.length-1);
  const sections = blocs.map((bloc, index) => {
    const a = start, b = a + sweep*bloc.seats/100;
    start = b + aisle;
    const counts = rows(bloc.seats);
    const pledged = bloc.support===bloc.seats;
    let seen=0;
    function status(){
      const n=seen++;
      if(n<bloc.support)return 'pledged';
      if(n<bloc.support+(bloc.swing||0))return 'swing';
      return bloc.id==='core'?'absent':'open';
    }
    const label = esc(`${bloc.name}, ${bloc.seats} ${bloc.seats === 1 ? 'seat' : 'seats'}, ${bloc.support} pledged, ${bloc.swing||0} swing votes`);
    return `<g data-bloc="${esc(bloc.id)}" role="button" tabindex="0" aria-label="${label}" aria-pressed="${bloc.id === selected}" color="${esc(bloc.color)}">
      <title>${label}</title>
      <g transform="${bowl}">
        ${path(band(119,315,a-.012,b+.012), 'transparent')}
        <path class="ca-section" d="${band(121,306,a,b)}"/>
        ${repeat(5, i => bench(radii[i], counts[i], a, b, status, i))}
        ${path(band(307,315,a,b), 'currentColor', walnut, 1)}
        ${line(arc(309,a,b), '#ffeac2', .85)}
        <path class="ca-rim" d="${band(121,316,a,b)}" fill="none" pointer-events="none"/>
      </g>
      ${plate(bloc, index, (a+b)/2, pledged)}
    </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" class="chamber-art" viewBox="0 0 660 390" width="100%" role="group"
    aria-label="Parliament of Orsena, ${esc(yes)} votes in favor, ${esc(threshold)} needed" font-family="Georgia, 'Times New Roman', serif"
    text-anchor="middle" stroke-linecap="round" stroke-linejoin="round" style="display:block;height:auto">
    <style>
      .chamber-art [data-bloc] { cursor:pointer; outline:none; }
      .chamber-art .ca-section { fill:#d6b780; stroke:#78513a; stroke-width:1.6 }
      .chamber-art .ca-rim { stroke:transparent; stroke-width:3 }
      .chamber-art .ca-plaque { fill:#fff3d4; stroke:#745335; stroke-width:1.6 }
      .chamber-art .ca-name { fill:${ink} }
      .chamber-art [data-bloc]:is(:hover,:focus-visible) .ca-section { fill:#ffe4a0 }
      .chamber-art [data-bloc]:is(:hover,:focus-visible) .ca-plaque { stroke:${ink}; stroke-width:3; fill:#ffe4a0 }
      .chamber-art [data-bloc]:is(:hover,:focus-visible) .ca-rim { stroke:${ink} }
      .chamber-art [data-bloc][aria-pressed="true"] .ca-section { fill:#f9d684; stroke:${ink}; stroke-width:4 }
      .chamber-art [data-bloc][aria-pressed="true"] .ca-plaque { fill:${ink}; stroke:#bd842d; stroke-width:3 }
      .chamber-art [aria-pressed="true"] .ca-name { fill:${ivory} }
      .chamber-art [aria-pressed="true"] .ca-rim { stroke:#d78a22; stroke-width:4 }
      .chamber-art [data-bloc]:focus-visible .ca-rim { stroke:#142f2d; stroke-width:5; stroke-dasharray:8 5 }
      .chamber-art [data-bloc]:focus-visible .ca-plaque { stroke:#bd521e; stroke-width:4 }
    </style>
    <rect width="660" height="390" fill="#f7edd4"/>
    ${floor}${dais}${sections}
  </svg>`;
};

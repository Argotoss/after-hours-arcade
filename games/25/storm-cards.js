/* Signal Yard · Breakwater souvenirs, in watch order. */
(() => {
  'use strict';

  const ink = '#102339', foam = '#c9eee1', cream = '#fff2ca';
  const gold = '#ffcb62', orange = '#ff782b', red = '#d94531';
  const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
  const line = (stroke, width, d) =>
    `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
  const disc = (fill, x, y, r) => `<circle fill="${fill}" cx="${x}" cy="${y}" r="${r}"/>`;
  const at = (x, y, scale, shape, angle = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${shape}</g>`;
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

  function card(place, title, caption, description, top, horizon, scene) {
    const id = 'bw-card-' + place + '-';
    const sheet = 'M0 0H360V160H0Z';
    const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 160" role="img" aria-label="${description}">
      <defs>
        <linearGradient id="${id}sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="104">
          <stop stop-color="${top}"/><stop offset="1" stop-color="${horizon}"/>
        </linearGradient>
        <pattern id="${id}grain" width="31" height="23" patternUnits="userSpaceOnUse">
          <path fill="#fff5da" opacity=".14" d="M1 4h3l-2 .6zM17 7h1v.8h-1zM23 18l4-.3-3 1zM6 13l1-1v1zM14 21h2v.6h-2z"/>
          <path fill="#352925" opacity=".1" d="M8 1h2l-1 1zM28 10l2-.5v.8zM13 16h3l-2 .7zM20 3h1v.7h-1zM2 19h2v.5H2z"/>
        </pattern>
      </defs>
      ${path('url(#' + id + 'sky)', sheet)}${scene}${path('url(#' + id + 'grain)', sheet)}
    </svg>`;
    return { title, caption, art };
  }

  const squall = (color, opacity) => `<g opacity="${opacity}">` +
    line(color, .85, repeat(49, i => `M${(i * 73) % 383 - 3} ${(i * 41) % 111 - 12}l-9 13`)) +
    '</g>';
  const ring = (x, y, scale) => at(x, y, scale,
    disc(ink, 0, 0, 9) + disc(cream, 0, 0, 8) + disc(ink, 0, 0, 4) +
    path(red, 'M-2-8h4v4h-4zM-2 4h4v4h-4zM-8-2h4v4h-4zM4-2h4v4H4z'), 45);

  // The launch reappears in its cradle on the last train.
  const launch =
    line(ink, 1.8, 'M-39-5v-10h18M21-13h19v7M-8-23v-20m-6 7h13') +
    path(red, 'M-9-43l-21 1 7 3-10 2 24 1Z') +
    path(ink, 'M-26-6l4-16h-3l3-5H11l12 18Z') +
    path(cream, 'M-24-7l4-15H9L19-7Z') +
    path(orange, 'M-23-23l2-3H9l3 3Z') +
    path(ink, 'M-20-20h9v9h-10zm12 0H1v9h-9zm12 0h5l6 9H4Z') +
    path(gold, 'M-19-19h7l-8 7Zm12 0h7l-7 7ZM5-19h3l5 7H5Z') +
    path(ink, 'M-52-10Q15-4 55-17L47 1Q42 10 27 11H-34Q-44 10-52-10Z') +
    path(orange, 'M-49-9Q13-3 52-15L48-6Q19 2-45-2Z') +
    path(cream, 'M-46-3Q21 0 49-8L47-5Q19 3-44 0Z') +
    path('#285975', 'M-41 3Q15 6 45-2L38 5Q15 11-35 8Z') +
    ring(-29, -5, .66) + disc(cream, -8, -43, 1.8);

  const clifftop = card('clifftop', 'The Clifftop Call',
    'The first flare turns the chalk cliffs pink. The lifeboat is already away.',
    'A scarlet flare lights the chalk cliffs as an orange lifeboat climbs a breaking wave.',
    '#293955', '#ffab83',
    path('#3e5069', 'M0 0h181l-20 8-63 7 32 1-51 8-79 2ZM360 0h-70l-27 9 38-1-44 10 54-3 49 6Z') +
    path('#83596a', 'M0 35l92-6 56-10 38 1-48 12-55 6ZM249 43l111-23v24l-70 6 14-6ZM108 55l66-9 18 2-19 4Z') +
    path('#ff9478', 'M86 63l109-10 26 3-44 4ZM200 68l90-11-34 7ZM261 72l99-16v7Z') +
    disc('#db5d59', 214, 27, 21) + disc('#fc6a52', 214, 27, 14) +
    path('#ffb07a', 'M128 76q21-13 31-14 4-6 16-8 5-7 14-10l22-16-18 17-11 5-7 8-18 7Z') +
    path(cream, 'M213 8l3 14 10-4-7 8 12 3-14 1-2 12-3-11-12 5 9-9-10-4 12 1Z') +
    disc(cream, 201, 15, 1.5) + disc(gold, 229, 36, 1.5) + disc(cream, 221, 12, 1) +
    path('#455978', 'M178 86l32-9 28 1 17-9 35 1 33-11 37-3v40H178Z') +
    path('#407b88', 'M0 83l88-4 46 3 35-2 85 5 58-7 48 4v78H0Z') +
    path('#f28a77', 'M169 82l67 3-24 2-27-2ZM184 89l41-1-12 3ZM156 94l28-3 17 2-29 3ZM210 96l26-4-9 4Z') +
    path('#17394f', 'M0 40l39-5 41 7 14 12 45 4-5 14 16 15 13 4-37 12-126 22Z') +
    path('#f3967c', 'M77 46l17 8 45 4-5 14 16 15-27 3-10-15-1 16-19 4 4-21-9 11Z') +
    path('#ac6166', 'M82 49l14 7 7 34-10 5 4-21-9 11ZM119 59l12 1-2 11 8 14-14 5Z') +
    path('#634762', 'M0 46l62-2 12 22-4 21-19 10-3-33-4 18-21 19 4-26-9 8Z') +
    path(ink, 'M0 40l39-5 41 7 14 12 45 4-20 4-35-5-21-9-27 4L0 48Z') +
    // The signal box and its wind-whipped pennant.
    path(ink, 'M31 40V24h-5l11-9h27l12 12h-5v16ZM84 48V11h2v37Z') +
    path(gold, 'M35 26h8v8h-8zm10 0h6v8h-6zm8 0h6v8h-6zm8 0h6v8h-6Z') +
    path('#ff6850', 'M86 13l12 3 19-1-9 5 12 3-19-1-15-4Z') +
    line(ink, 1.1, 'M75 41l49 11v5m-11-7v6m-11-8v7m-11-9v7') +
    squall(foam, .43) +
    path('#19516c', 'M0 117q29-24 72-14t80-1q22-10 51 3l61-6 55-9 41-4v74H0Z') +
    path('#5ab6b6', 'M0 114q35-25 79-9l38 2-41 5-29-7ZM265 103q57-23 95-17v13l-39-3Z') +
    path(foam, 'M26 104l17-10 15 4 6-10 8 9 16-4-8 8 20 4-25 3-28-7ZM120 101l39-12-10 7 16 1-32 6ZM301 92l17-7 6 2 11-6 25 5-24 1Z') +
    at(225, 110, 1.16, launch, -11) +
    path('#1e8292', 'M0 132q33-25 86-10t94 4q43 5 96-20t84 0v54H0Z') +
    path(foam, 'M98 116q25 4 42 0l-7-7 20 7-6-10 17 9 3-7 13 16 32 3-31 6-35-7-24 2 12-5ZM247 117l22-11 10-14 1 8 14-12-4 10 17-7-6 9 19-3 18 5-32 1-35 11Z') +
    path('#133b59', 'M0 138q41-23 91-6t103 8l79-17-48 22q41 0 83-23l52-6v44H0Z') +
    path('#6ac0bc', 'M0 130l38-10 29 5-22 2 28 7-44-5-29 8ZM97 140l42-3 23 5-29 1ZM272 142l39-22 26-5-9 8 32-2-32 8Z') +
    path(ink, 'M0 144l21-10 18 8 19-2 33 20H0ZM306 160l17-16 13 1 15-14 9 4v25Z') +
    path(foam, 'M32 120l7-5 16 4 16-2 13 7-38-3ZM200 139l26-8 16-1-21 7ZM306 122l9-10 14 3 10-8 21 3-25 9Z') +
    disc(cream, 155, 102, 2) + disc(foam, 143, 106, 1.5) + disc(foam, 290, 83, 2)
  );

  const iron = '#172d3d', rust = '#ad4a34', ochre = '#f19841';
  const drydock = card('drydock', 'High Water at Drydock',
    'The sea climbs the harbour steps, one green stair at a time.',
    'A dock crane lifts a block of stone over the rising green tide beside a row of lit sheds.',
    '#18364e', '#92cebb',
    path('#28516a', 'M0 0h290l-51 8-65-1-82 14 29 1L0 43ZM360 5l-83 19 39-2-75 18 119-14Z') +
    path('#609498', 'M0 48l101-22-21 11 67-8-91 22ZM148 46l60-13-24 10ZM237 52l123-20v6Z') +
    path('#396675', 'M0 67l42-3 23 7 28-9 54 12 38-5 24 6 76-13 75 4v38H0Z') +
    path('#284d60', 'M0 76l33-3 19 5 54-3 38 6 12-10 15 11 48-5 26-11 38 6v26H0Z') +
    path('#284d60', 'M130 80V43h5v37zm-8-38 34-14-2 4-23 13-27 4v-5ZM289 75V30h6v45zm-12-47 15-3 40 14-21-3-18-6-16 5Z') +
    line('#284d60', 1, 'M104 44l28-11 24-5v21M277 28l16-10 39 21v19') +
    path('#2d8e8c', 'M0 88h360v72H0Z') +
    path('#85c8ae', 'M98 88h136l-46 4 15 3-32 1-15-3ZM132 101l39-4 40 3-38 4ZM131 113l26-5 48-2-36 6Z') +
    // A row of sawtooth roofs and their broken reflections.
    path(iron, 'M218 95V73l25-19v15l30-19v14l30-20v17l31-21 26 5v50Z') +
    path(rust, 'M222 75l19-15v14l29-18v13l30-18v16l32-21 28 3v38H222Z') +
    path(iron, 'M218 73h142v4H218zm24-10h3v25h-3zm29-4h3v29h-3zm30-2h3v31h-3zm31-13h4v44h-4Z') +
    path('#e8a65b', 'M219 72l24-18 1 4-24 16ZM245 68l28-18v4l-28 17ZM274 64l29-20v4l-29 19ZM304 60l30-20 1 4-31 19Z') +
    repeat(10, i => path(i % 4 === 2 ? '#74403a' : gold, `M${225 + i * 12} 79h8v6h-8Z`)) +
    path(iron, 'M213 89h147v7H213Z') +
    repeat(8, i => path(iron, `M${220 + 18 * i} 95h5v9h-5Z`)) +
    path('#155767', 'M360 95l-115 3-28 9 43-1-33 10 54-6 79 4ZM95 96l40-5-7 11 17 9-13 8 49 6-84 6Z') +
    path(ochre, 'M224 97h19l-16 3ZM258 99l41-2-14 3ZM241 105l36-3-8 4-21 1ZM297 104l40-4-24 6ZM225 111l40-2-14 4ZM279 110l27-2-11 4Z') +
    squall(foam, .32) +
    // The hoist, sling and suspended sea-wall stone.
    line(iron, 1.4, 'M196 20v33l4 4 4-4V19M200 56v5l-15 10m15-10 15 10') +
    disc(iron, 200, 55, 4) + disc(ochre, 200, 55, 2) +
    path(iron, 'M181 70l10-5h21l7 5v13l-12 3h-26Z') +
    path('#b6c7ad', 'M182 71l9-5h20l-5 5Z') +
    path('#748b88', 'M182 72h24v12h-24Z') +
    path('#3d6269', 'M207 72l10-3v12l-10 3Z') +
    line(iron, 2, 'M190 68v17m14-15v15') +
    path(iron, 'M0 89h145v13H0ZM24 89l41-39h32l36 39h-16L88 61H74L41 89ZM11 48l57-13 18-26 20 30-10 3-10-24-11 24-64 12Z') +
    line(iron, 1.6, 'M15 49L84 6l116 10M84 8l61 20M86 10l23 32') +
    path(iron, 'M19 48l71-7 110-29 7 9L100 56H19Z') +
    path(ochre, 'M21 49l68-6 111-28 3 5L98 53H21Z') +
    path(rust, 'M20 53h78l105-33-2 4-101 33H20Z') +
    line(iron, 1.9, 'M105 40l12 6 7-11 12 5 7-10 11 5 7-10 11 4 6-8 10 3 6-8') +
    disc(iron, 200, 18, 5) + disc(gold, 200, 18, 2.2) +
    path(iron, 'M16 45h28v18H16ZM53 53V34h33l9 15v13H53Z') +
    path(ochre, 'M56 37h28l8 13v9H56ZM18 47h23v10H18ZM31 88l34-29h6L38 88ZM93 60h5l29 28h-6Z') +
    path(iron, 'M61 39h22l6 12H61ZM72 56h5v3h-5Z') +
    path(cream, 'M63 41h7v8h-7zm9 0h9l5 8H72Z') +
    line(iron, 3, 'M46 83h66M58 67l28 17 17-11M69 62l32 21M52 72l10 11') +
    line(gold, 1.6, 'M0 90h144M47 81h65') +
    path(iron, 'M0 97h118v8h-10v20H0ZM126 99h10v15h-10Z') +
    path('#1b6f77', 'M0 115l74-6 61 12 42-5 32 2 45-6 106 5v43H0Z') +
    path('#62bcb0', 'M0 121l71-16 50 9-26 3 59 11-71 6ZM144 117l62-7 12 3-24 4ZM194 127l66-9-24 9-27 1ZM124 147l51-16 17 2Z') +
    path(iron, 'M0 96h70v9h23v11h23v10h25v12h24v12l25 10H0Z') +
    path('#467982', 'M0 97h69v5H0ZM0 106h92v5H0ZM0 117h115v5H0ZM0 127h140v5H0ZM0 139h164v5H0Z') +
    path('#4caaa4', 'M0 118l33-3 39 5 46-1 35 6-51-1-31 7-71 1ZM0 140l80-6 42 5 80-5-55 14 10 2-36 10H0Z') +
    path(foam, 'M0 112l46 7 27 1-36 3ZM78 123l35-8 15 4 21-1 9 6-22-2-11 4ZM15 137l54-5-12 5ZM104 139l38-8 30 3-34 2ZM180 121l45-4-24 5ZM218 139l63-14-34 11Z') +
    // Tide staff, mooring chain and the near edge of the quay.
    path(iron, 'M271 140l5-84h15l-4 85Z') +
    at(279, 60, 1,
      path(cream, 'M0 0h8v69H0Z') +
      repeat(5, i => path(red, `M0 ${i * 14}h8v7H0Z`)) +
      repeat(10, i => path(iron, `M0 ${i * 7}h4v1.5H0Z`)), 3) +
    path('#155767', 'M168 160l42-14 39-4 30-18 22 7 59-11v40Z') +
    path(foam, 'M251 132l23-12 9 4 17-4 8 4-22 5-10-2ZM188 151l52-10-20 8Z') +
    path(iron, 'M245 160l49-27 66-13v40ZM317 136v-18l-7-5v-6l29-4 8 5-1 6-7 3v15Z') +
    path('#647f83', 'M261 155l33-22 66-13-27 10-29 6ZM310 107l29-4 8 5-26 4Z') +
    line(iron, 5, 'M322 118q-45 33-102 42M331 120q14 6 29 1') +
    line(ochre, 1.5, 'M322 116q-45 33-106 44M331 118q14 6 29 1')
  );

  const midnight = '#0c1934', cobalt = '#254876', mist = '#81b9cb';
  const star = (x, y, size) => at(x, y, size,
    path(cream, 'M0-5l1 4 3 1-3 1-1 4-1-4-3-1 3-1Z'));
  const stars = positions => positions.map(([x, y]) => disc(cream, x, y, .8)).join('');

  const beacon = card('beacon', 'The Light at Beacon',
    'Once each turn, the beam picks out a red hull among the rocks.',
    'A striped lighthouse sweeps its beam over a listing trawler on the rocks at Beacon.',
    '#101735', '#625986',
    stars([[16, 11], [39, 29], [77, 12], [114, 7], [124, 25], [183, 15],
      [193, 26], [221, 12], [301, 19], [318, 7], [340, 23]]) +
    star(97, 19, .8) + star(204, 9, .55) + star(324, 30, .65) +
    path('#272e58', 'M0 5l27 4 15 11 36 4-17 4 39 5-100 7ZM142 0h64l-12 5-20-1-18 7-42 6ZM360 8l-24 4 24 6ZM360 33l-43 4-21 7 28-1-35 7h71Z') +
    path('#3d4072', 'M0 33l35-5 24 7 26-4 49 9 44-1-53 11-95 5L0 63ZM360 57l-102 7-36 12 69-5 69 5Z') +
    path('#81769b', 'M0 67l55-11 38 3-60 12ZM91 59l64-14-17 6ZM160 72l64-13-32 10Z') +
    path('#313764', 'M0 87l40-6 28-7 32 11 29-3 33-12 28-1 42 17v24H0Z') +
    path('#202e56', 'M0 91l37-5 14 4 38-1 35-2 17 4 33-12 37 2 24 10v12H0Z') +
    path(cobalt, 'M0 96l50 1 36-4 55 4 34-4 185 5v62H0Z') +
    path('#49799a', 'M0 103l48-4 34 3 21-5 56 2 39-2-29 6-74 5-51-4-44 7ZM111 116l57-11 39-2 39 13-38-4-49 10Z') +
    squall(mist, .23) +
    // Flat bands of light preserve the hard edges of the print.
    '<g opacity=".34">' + path('#ffdfa0', 'M257 33L0 57v65l257-83Z') + '</g>' +
    '<g opacity=".66">' + path('#fff0ac', 'M257 34L0 76v25l257-63Z') + '</g>' +
    path('#ffe5a0', 'M254 34L67 72l186-35Z') +
    path('#baad8b', 'M0 102l26-6 33 4-19 2ZM99 99l41-2-8 3ZM16 110l50-6-20 7Z') +
    // A stranded fishing boat, bow down on the reef.
    at(90, 100, 1,
      line(midnight, 1.15, 'M-42-9l20-42 29 31 16-21 17 29M-22-47l45 11') +
      path(midnight, 'M-24-9v-47h3v47ZM-30-49h16v3h-16ZM21-7v-37h3v37ZM-45-11l90-6-10 21-13 5h-54Z') +
      path(red, 'M-42-8l83-6-7 14-66 6Z') +
      path(cream, 'M-44-11l89-6-1 3-86 6ZM-15-11v-14h26l6 12Z') +
      path(midnight, 'M-19-24v-4h33v4ZM-12-22h6v7h-6zm8 0h6v7h-6zm8 0h6l3 7H4Z') +
      path(gold, 'M-11-21h4v5h-4zm8 0h4v5h-4ZM5-21h4l2 5H5Z') +
      path('#ff6242', 'M-24-54l-14 3 14 2Z') +
      disc(gold, 22, -45, 1.6) + ring(-24, -6, .39), 12) +
    path(midnight, 'M0 120l20-10 24 4 17-11 23 5 7 6 21-5 12-10 10 2 13 14 17 3 12 10H0Z') +
    path('#355686', 'M19 110l26 4-18 4ZM54 108l7-5 23 5-18 2ZM112 109l12-10 10 2 7 10-13-6Z') +
    path('#416d97', 'M0 122l32-7 24 6 32-3 58-2 57-5 37 25-240 22Z') +
    path(mist, 'M0 115l18 1 7 5 21 3-27 2ZM74 114l22 4 21-7 13 2-23 8-20 2ZM138 110l16-10-4 8 13-5-7 9 27-3-15 6-22 1Z') +
    // Lantern room, gallery and the tapering red and white tower.
    disc('#d78b5e', 258, 36, 15) + disc('#ffcc6a', 258, 36, 12) +
    path(midnight, 'M256 19V7h3v12l14 9h-4v18h-22V28h-5Z') +
    path(red, 'M247 26l11-8 10 8Z') +
    path(cream, 'M249 30h18v13h-18Z') +
    path(gold, 'M250 31h4v11h-4zm12 0h4v11h-4Z') +
    path(midnight, 'M252 29h1.5v15H252zm11 0h1.5v15H263ZM238 45h40v4l-7 4h-26l-7-4Z') +
    line(midnight, 1.4, 'M239 46v-7h38v7m-33-7v7m28-7v7') +
    path(cream, 'M246 52h24l10 64h-45Z') +
    path('#e2493b', 'M244 62h28l3 17h-34ZM238 95h39l3 16h-45Z') +
    path('#8ea3ad', 'M260 52h10l10 64h-16Z') +
    path('#a43e49', 'M261 62h11l3 17h-13ZM263 95h14l3 16h-16Z') +
    path(midnight, 'M249 66h5v9h-5zm-2 17h5v8h-5zm3 34v-12a5 5 0 0 1 10 0v12Z') +
    path(gold, 'M250 67h3v6h-3zm-2 17h3v6h-3Z') +
    path(cream, 'M282 112V94l13-14 14 14v18Z') +
    path('#8399a2', 'M309 94h32v18h-32Z') +
    path('#b63d39', 'M277 95l18-19h32l18 19h-37l-13-13-13 13Z') +
    path(midnight, 'M287 97h6v9h-6zm12 0h6v15h-6zm14 0h24v10h-24ZM321 80V69h6v15Z') +
    path(gold, 'M288 98h4v7h-4zm27 1h8v6h-8zm11 0h8v6h-8Z') +
    path(midnight, 'M118 160l26-21 26 1 11-12 12 2 23-19 32 1 12-4 46 2 32-8 22-11v69Z') +
    path('#36517a', 'M152 138l18 2 11-12 12 2 23-19 32 1-25 7-7 16-5-10-14 12-4-4-11 12ZM244 121l29-11 33 1 39-10-16 16-18 1-12 21-4-17-24 6Z') +
    path('#142744', 'M0 135l37-12 41 13 37-6 42 14 28 16H0Z') +
    path(mist, 'M0 135l27-14 13 1 8 7 26 5-31-1-14-5ZM82 137l28-8 27 3-19 1-16 6ZM165 137l15-14-3 8 12-6-11 12Z') +
    path('#36517a', 'M0 151l33-6 33 6-36-2ZM74 155l32-13 33 6-26 1Z')
  );

  const blue = '#122742', teal = '#226671', copper = '#c74b27';
  const bogie = x => at(x, 109, 1,
    repeat(2, i => disc(blue, i * 15, 0, 7) + disc('#52777b', i * 15, 0, 5) +
      disc(blue, i * 15, 0, 3.5) + disc(gold, i * 15, 0, 1.5)) +
    line('#9bb8a4', 1.5, 'M0 0h15'));
  const haven = card('haven', 'Haven After Midnight',
    'The rain has stopped. On the platform you can hear the last engine ticking itself cool.',
    'The last orange rescue train reaches a moonlit platform where a lantern is waiting under the clock.',
    '#101f44', '#5bc3b2',
    stars([[6, 27], [20, 12], [34, 41], [45, 28], [66, 15], [79, 45], [108, 13],
      [123, 32], [142, 20], [152, 8], [172, 37], [181, 24], [199, 9], [208, 43],
      [218, 29], [237, 17], [243, 35], [256, 8], [264, 52]]) +
    star(43, 13, .82) + star(129, 10, .56) + star(159, 30, .65) +
    star(204, 23, .95) + star(232, 44, .6) +
    path(cream, 'M94 8a21 21 0 1 0 17 31A20 20 0 0 1 94 8Z') +
    path('#69b2b4', 'M0 51l40-5 30 3-46 4ZM75 55l36-5 53 3-56 2ZM180 44l22-3 32 2ZM227 60l43-6 28 1-27 4Z') +
    path('#2d7682', 'M0 68l51-12 55 15 37-8 39 5 38-9 36 7 31-4 42 13v25H0Z') +
    path(teal, 'M0 79l40-7 24 6 35 1 46-9 56 10 54-3 42-9v34H0Z') +
    path(blue, 'M0 89l59-7 54 3 21-7 55 8 35-2 17-11 20 9 24-12 75 4v39H0Z') +
    path(gold, 'M94 84h4v3h-4zm10 0h4v3h-4zm17-2h3v3h-3zm9-1h4v3h-4zm104-1h4v4h-4zm9 0h4v4h-4z') +
    // A pool of lamplight on the wet platform.
    path(blue, 'M0 107h360v53H0Z') +
    path('#407480', 'M0 118h256l-84 6 87 2-23 5-151 1 11-4L0 127ZM0 141l176-4-54 9 74 5-174 6Z') +
    path('#d7713e', 'M0 119h234l-38 4-68-2-26 4-20-4-82 2ZM63 132l116-6 30 1-21 4-62-1-45 5ZM128 144l58-6 30 1-38 3-2 4-71 2Z') +
    path('#efa85d', 'M212 111l80-10 68 3v18l-67 4-60-8Z') +
    path('#994838', 'M266 105l43-2 47 7-25 2 29 1v7l-43-4-20 1Z') +
    path(blue, 'M0 116h242v3H0ZM0 126l254-5 106 5v8l-102-10L0 130Z') +
    line(cream, 1.4, 'M0 116h245M0 125l248-4') +
    path('#6da399', 'M0 157l242-18 20 4-98 5-26 6ZM232 147l117-6 11 5-53-1Z') +
    path(gold, 'M187 134l62-6 24 1-35 5ZM229 156l30-8 56 2-42 2ZM297 137l24-6 39 2-50 2Z') +
    // Waiting room, canopy and the clock just past twelve.
    path('#663838', 'M305 53h55v53h-55Z') +
    path(blue, 'M304 56h56v8h-56zm9 12h42v33h-42Z') +
    path(gold, 'M316 71h10v13h-10zm13 0h10v13h-10zm13 0h10v13h-10zM316 87h10v11h-10zm13 0h10v11h-10zm13 0h10v11h-10Z') +
    path(cream, 'M316 71h10l-10 11Zm13 0h10l-10 11Zm13 0h10l-10 11Z') +
    path(blue, 'M241 0h119v40l-77-16-15 2ZM299 21h6v88h-6ZM337 27h8v88h-8Z') +
    path('#467581', 'M259 4l101 12v5L267 10ZM275 17l85 12v4Z') +
    line(blue, 3.3, 'M301 58l-25-38M302 53l26-25m-3 0-23 12-17-12M316 25v14M342 61l18-21') +
    path(gold, 'M272 23l24 2v3l-22-2ZM323 31l33 5v3l-33-5ZM300 64h1v42h-1Z') +
    disc(blue, 316, 49, 17) + disc('#de8d46', 316, 49, 14) + disc(cream, 316, 49, 12.5) +
    at(316, 49, 1, repeat(12, i => `<g transform="rotate(${i * 30})">` +
      path(blue, 'M-.65-11h1.3v2h-1.3Z') + '</g>') +
      line(blue, 1.65, 'M0-7V0l7-6') + disc(blue, 0, 0, 1.4)) +
    // The returning launch rides on two chocks behind the engine.
    path(blue, 'M0 93h102v10h15v6H0Z') +
    path(copper, 'M0 94h100v9H0Z') +
    path(orange, 'M0 95h100v5H0Z') +
    path(gold, 'M0 96h100v2H0ZM12 93l-4-10h8l4 10zm62 0 4-10h8l-4 10Z') +
    at(44, 80, .96, launch) + bogie(9) + bogie(69) +
    // Cream cab, diagonal stripes and blue roof lamp of the rescue diesel.
    bogie(125) + bogie(199) +
    path(blue, 'M106 108V75l9-10h59l6-9h29l17 15 11 17v15l-9 5Z') +
    path(orange, 'M109 101V76l8-8h57l5 8h43l12 13v13Z') +
    path('#ffad49', 'M110 76l7-8h57l-4 8ZM204 91l22-9 8 7-15 5Z') +
    path(copper, 'M109 96h94l31-5v11H109Z') +
    path(cream, 'M170 94V73l11-15h27l16 15 5 10-25 11ZM136 95l10-16h7l-10 16zm11 0 10-16h7l-10 16Z') +
    path(blue, 'M173 73h30v17h-30zm33 0 7-7 10 10 3 6-20 6ZM112 79h22v13h-22ZM180 65h19v3h-19Z') +
    path(gold, 'M175 75h11v12h-11zm14 0h12v12h-12zm19-1 5-5 8 8 2 4-15 4Z') +
    path(cream, 'M175 75h9l-9 9Zm14 0h9l-9 9Zm19-1 5-5 3 3-8 9Z') +
    line('#62919a', 1.5, 'M116 81v9m4-9v9m4-9v9m4-9v9') +
    path('#85e9e9', 'M186 57v-4a5 5 0 0 1 10 0v4Z') +
    path(cream, 'M188 55v-3l3-2v5ZM109 97h93l30-6v2l-30 7h-93Z') +
    ring(168, 89, .91) +
    path('#ffcb62', 'M231 90l49-4 20 23-68-14Z') +
    path(cream, 'M232 91l47 2 7 8-54-7Z') +
    disc(blue, 232, 92, 6) + disc(gold, 232, 92, 4.5) + disc(cream, 232, 92, 3) +
    // A raised hand and a hurricane lantern in silhouette.
    path(blue, 'M267 110l4-22-10-12 2-3 12 9 7-1 7 12-3 3-6-8 3 22h-6l-2-14-3 14Z') +
    disc(blue, 277, 77, 4.4) +
    path(blue, 'M270 75l4-4h7l3 5Z') +
    path(orange, 'M271 83l8-1 5 10-16 1 4-5Z') +
    path(gold, 'M267 81l5 3-2 3ZM271 74l4-3h5l2 3Z') +
    line(blue, 1.1, 'M284 99q3-10 7 0') +
    path(blue, 'M283 98h9l-1 8h-7Z') + path(cream, 'M285 99h5v5h-5Z') +
    path(blue, 'M264 111l18-1 18 5-19-1ZM285 120l75 9v8l-49-9Z')
  );

  window.BREAKWATER_CARDS = [clifftop, drydock, beacon, haven];
})();

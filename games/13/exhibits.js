/* The Glass Canary · Evidence illustrations, drawn on a common 120 × 90 plate. */
(() => {
  'use strict';

  const ink = '#241e19', red = '#a03428', blue = '#293f5d', gold = '#e8be70';
  const serif = "Georgia, 'Times New Roman', serif";
  const type = "'Courier New', Courier, monospace";
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const fixed = n => +n.toFixed(2);
  const path = (d, fill, stroke = ink, width = 1, attrs = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`;
  const line = (d, color = ink, width = .7, attrs) => path(d, 'none', color, width, attrs);
  const flat = (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
  const oval = (cx, cy, rx, ry, fill, stroke = 'none', width = .75) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x, y, r, fill, stroke, width) => oval(x, y, r, r, fill, stroke, width);
  const label = (x, y, value, size, color, length, face = serif, weight = 700) =>
    `<text x="${x}" y="${y}" font-family="${face}" font-size="${size}" font-weight="${weight}" text-anchor="middle" fill="${color}" textLength="${length}" lengthAdjust="spacingAndGlyphs">${value}</text>`;
  const shadow = (d, dx = 2, dy = 2.6) => `
    <g transform="translate(${dx} ${dy})">${flat(d, '#4b3019', .19)}</g>
    <g transform="translate(${dx * .5} ${dy * .55})">${flat(d, '#291b12', .22)}</g>`;
  const polar = (x, y, r, a) => `${fixed(x + r * Math.cos(a))} ${fixed(y + r * Math.sin(a))}`;
  const star = (x, y, r, fill, stroke = 'none', width = .6) =>
    path(repeat(10, i => (i ? 'L' : 'M') + polar(x, y, i % 2 ? r * .46 : r, Math.PI * (i / 5 - .5))) + 'Z', fill, stroke, width);

  // Every copy gets its own paint servers, even when the same plate appears twice.
  let serial = 0;
  function materials() {
    const prefix = `gc-ex-${++serial}-`;
    const defs = [];
    function paint(build) {
      const id = prefix + defs.length;
      defs.push(build(id));
      return `url(#${id})`;
    }
    const gradient = (colors, vertical = false) => paint(id =>
      `<linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">` +
      colors.map((color, i) => `<stop offset="${fixed(i / (colors.length - 1))}" stop-color="${color}"/>`).join('') +
      '</linearGradient>');
    const pattern = (w, h, content) => paint(id =>
      `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${content}</pattern>`);
    const grain = pattern(19, 17, `
      <path d="M1 3l1.2-.3M5 10l.5-.3M12 16l2-.5M8 5h.3M17 7l.9-.5M3 14h.4M11 1h.4M13 11l1 .2M15 4h.3"
        stroke="#311e11" stroke-width=".48" opacity=".23"/>
      <path d="M4 5l1 .3M1 11h.2M8 14l1.4-.2M11 8l2-.5M16 13h.5M7 2h.4M16 1l.5.2"
        stroke="#fff9de" stroke-width=".48" opacity=".34"/>`);
    const brass = gradient(['#784227', '#d09448', '#ffe1a0', '#ca9349', '#8a4c26', '#e3b46b', '#825334']);
    return { defs, gradient, pattern, grain, brass };
  }

  // A · Café chit, with a nib-drawn signature and a double-ring table stamp.
  function receipt({ gradient, grain }) {
    const stock = gradient(['#e6cfa3', '#fff9e6', '#fffbed', '#f7e9c7', '#ddbd88']);
    const slip = 'M32 8L44 8.3 47 7.7 71 8.2 73 7.7 86.8 8.3 86.5 31 87.2 35 86.6 59 87 73 80 81.7' +
      repeat(16, i => `l-1.5 -${i % 3 === 1 ? 1.7 : 1.15}L${77 - 3 * i} ${i % 2 ? 81.8 : 81.3}`) +
      'L32.3 59 31.7 57 32.2 39 31.6 37Z';
    return `<g transform="rotate(-8.5 60 45)">
      ${shadow(slip)}
      ${path(slip, stock, ink, 1.45)}
      ${flat('M32.8 8.8L36.4 9 35.4 45 32.9 70ZM33 45L61 43 86 43.8 72 45.4 38 46Z', '#ae8653', .18)}
      ${line('M35 10V77M83.6 11V73', '#bc6546', .42)}
      ${line('M37.8 14.5H52M66.5 14.5H81M41 12.6H52.5M66 12.6H77.5', red, .7)}
      ${flat('M53 15l-1.8-3.2 4.7 2-1.4-3.6 3.6 3 .9-4.1 1.1 4.1 3.6-3-1.5 3.6 4.3-2-1.6 3.2Z', red)}
      ${label(59.3, 23.2, 'ROOF CAFÉ', 8.8, ink, 44.6)}
      ${line('M37.4 25.4H81M38 26.8H80.5', red, .65)}
      ${label(59.5, 31.2, 'R E C E I P T', 3.8, '#674734', 28, type)}
      ${label(59.5, 41.5, '9:10 PM', 10.1, ink, 40, type)}
      ${line('M36.9 44.3L82.1 44M37.1 51.1H82.2M37 57.3H82M37 63.1H82.1M44.7 44.3V63M68 44.2V63', '#896e50', .45)}
      ${label(40.9, 49.6, '1', 4.5, ink, 2.7, type)}
      ${label(55.8, 49.6, 'POT OF TEA', 3.6, ink, 19.5, type)}
      ${label(40.9, 55.8, '2', 4.5, ink, 2.7, type)}
      ${label(51.5, 55.8, 'CUPS', 3.7, ink, 10.2, type)}
      ${label(51, 61.6, 'HOUSE ACCT.', 3.6, '#6d4931', 23, type)}
      <g transform="translate(75.3 54.5) rotate(-13)" opacity=".93">
        ${dot(0, 0, 10.35, '#f4d0a6', red, 1.55)}
        ${dot(0, 0, 8.6, 'none', red, .68)}
        ${line('M-8.5 -3H8.5M-8.4 3H8.4', red, .6)}
        ${label(0, 1.85, 'TABLE', 5.2, red, 16.4)}
        ${label(0, 8, '6', 5.6, red, 3.7)}
        ${star(0, -5.8, 2.3, red)}${star(-4.3, -5.2, 1, red)}${star(4.3, -5.2, 1, red)}
        ${line('M-9 -6l2 1.2M6 4l4 2M-6 7l-.7 .8', '#eed0a6', .45)}
      </g>
      ${line('M36.3 73.1L81 72.7', '#917455', .48)}
      <g transform="translate(35 65) skewX(-10)" aria-label="Vivian March">
        ${line('M1 2C-.7 0 2.2-2 2.5.1L4 7.7Q5 4 9-1M7.4 4.5Q6 8.9 9.8 4.4L10.4 7Q13.3 4.9 12.3 3.8Q12.4 6.4 14.3 4.5Q13.2 8.2 16.5 5Q17.8 3.5 18.4 4.8Q15.7 3.6 15.6 6.5Q16 7.8 18.5 4.5Q17.5 7.9 20.4 4.3L20 6.8Q23 2.1 23.2 5.3Q22.9 7.6 25.4 5.2', blue, .83)}
        ${dot(8, 2.6, .59, blue)}${dot(14.8, 2.7, .54, blue)}
        ${line('M25.2 7.5L29 .2 29.8 6.2 34.3-.9Q32 9.9 35.5 5.4M38.7 4.2Q36.5 3.1 35.2 6Q35 8 38.6 4.2Q37.6 7.9 40 4.1L39.5 6.5Q41 3.1 42 4.1M45 4.3Q44.9 3.1 43.4 4.5Q40.6 8.3 46 5.2Q50.3-2.8 48.4.3Q46.4 3 45.7 6.7Q49.1 2.4 49 5.6Q49 7.5 51.6 4.7M20.2 9Q32.5 7.2 50.6 7.9', blue, .84)}
      </g>
      ${label(44, 77.3, 'S I G N E D', 2.8, '#895c40', 14.5, type)}
      ${path('M79.9 81.3L79 73.7 86.7 73Z', '#d5b57d', '#885939', .7)}
      ${line('M33.6 14l.4 13M84.6 37l.6 4M73.6 78l4.3-1M36 9.7h9', '#fff9ec', .9)}
      ${flat(slip, grain)}
    </g>`;
  }

  function wheel(x, y, radius, teeth, edge, face, hub) {
    const tooth = Math.PI * 2 / teeth;
    const rim = repeat(teeth, i => [0, .15, .55, .7].map((fraction, j) =>
      (i || j ? 'L' : 'M') + polar(x, y, radius * (j === 0 || j === 3 ? .83 : 1), (i + fraction) * tooth)
    ).join('')) + 'Z';
    return path(rim, face, edge, .65) +
      dot(x, y, radius * .62, hub, edge, .62) +
      line(repeat(6, i => `M${x} ${y}L${polar(x, y, radius * .62, i * Math.PI / 3)}`), edge, .68) +
      dot(x, y, radius * .22, face, edge, .77);
  }

  // B and D share the crystal cutting, works, and feet. Only the original has the ring.
  function songbird(original) {
    const edge = original ? '#fff7d1' : '#2c1c14';
    const face = original ? '#35729a' : '#ba9059';
    const pale = original ? '#b9e8ee' : '#fff1c4';
    const deep = original ? '#102e4c' : '#513925';
    const glass = original ? '#689fbd' : '#e5c592';
    const body = 'M34 46.5Q42.6 35.8 56 31.7L61 25Q63.7 16.8 71.9 16.2Q81 16.3 82.8 24.7L80.7 30Q83.4 42.8 69 51.9L61 54.1 51.4 52.3Z';
    return `
      ${path('M44 40.1L19.6 56.9 29 55.8 21.3 62.5 38.5 56.1 50 48Z', face, edge, 1.35)}
      ${line('M23.7 55.2L39.8 48 28.5 56.3M23 61.5L44 49.4M36.2 46L34.1 50.2', pale, .92)}
      ${path('M55 49L57.1 56.7 54.5 63.7 57.4 64 60 56.2 59 50ZM66.3 50L66.5 56.4 68.6 63.6 71.5 63.9 69.8 56.3 70.7 49.7Z', glass, edge, 1.1)}
      ${line('M50.1 65Q52.9 62.1 56.4 63.5L61.3 63.2 63 64.9M56.2 63.6L58.6 65.7M64.3 65L68.7 63.4 75.4 63.4 77.3 65M69.8 63.5L72.5 65.6', edge, 1.5)}
      ${path(body, face, edge, 1.55)}
      ${flat('M34.8 46.2L57.1 32.7 74.4 31.7 63.6 38 46 48.8ZM70.6 17L80.9 23 73.1 22.2 62.8 24.6Z', glass)}
      ${flat('M50.8 51.3L67 45 78.9 38.4 69 51 60.8 53.1ZM72.8 31.8L80.3 29.5 79.8 37Z', deep)}
      ${flat('M75 31.9L80 34.7 75 43 70.8 45.9ZM63.4 24.7L71.7 17.1 68.6 23.8ZM57 31.9L66.3 28.8 63.2 34.2Z', pale)}
      ${line('M61.1 25L67 29.5 73.2 31.7 80.4 29.8M66.8 29.5L71.8 16.5 77.4 20.7 82.1 24.7 73.3 31.2 71.7 25.9 66.8 29.5 56.2 32.2M61.2 25.2L69 23.8 77.3 20.7M80.4 29.8L80.1 38.4 70.2 45.7 69 51.1 63.3 47.8 60.8 53.5 55.5 47.4', edge, .65)}
      ${path('M81.1 23.3L91.2 20.6 83.1 26.3 89.2 28.9 80.7 28Z', pale, edge, 1.08)}
      ${line('M82 25L87.1 22.7M82.1 27.1L85.2 28.1', deep, .66)}
      ${dot(75.8, 24.1, 3.17, deep, pale, .8)}
      ${dot(75.8, 24.2, 1.75, '#201b18', edge, .5)}
      ${dot(76.5, 23.4, .77, '#fff9db')}
      ${path('M61.9 35.8Q54.3 29.1 44.1 36.1L30.2 48.9 43.2 48.2 37.6 52.1Q51.5 50.7 61.1 43.6Z', face, edge, 1.2)}
      ${flat('M31.8 48.3L51.2 36.5 42.4 46.2ZM39.3 51.4L50 42.8 47.4 48Z', glass)}
      ${line('M31.7 48.3L53.9 36.5 43.6 48 55.6 41.3M39.4 51.4L55.8 44M45.3 35.6L50.2 36.2 45.1 41.1 38.6 42.1M51 34.4L54.2 36.4', pale, .9)}
      ${wheel(57.5, 41.6, 8.6, 12, edge, deep, face)}
      ${wheel(68.9, 36.8, 4.65, 9, edge, face, deep)}
      ${line('M64.9 45.7L69.7 43.1 72.6 39.9M50.4 41.5L54.6 34.3', pale, .78)}
      ${original ? `
        ${path('M65.9 57.8Q69.1 58.2 72.2 56.2L73.1 60.7Q70 62.6 66.8 62Z', '#174cd6', '#fff9d8', 1.05)}
        ${line('M67.2 58.9Q69.7 59.4 71.5 57.9', '#77b3ff', 1.1)}
        ${line('M93 19.7L96.1 16.6M94.4 23.6L100 22.4M93.5 27.2L97.9 28.8', edge, 1.13)}` : ''}
    `;
  }

  function drawing({ gradient, grain, pattern }) {
    const cyan = '#a0d4df', ivory = '#fff6cf';
    const stock = gradient(['#18334c', '#205074', '#19466c', '#15385b', '#122e49']);
    const grid = pattern(5, 5, line('M0 5V0H5', '#a6d7dc', .3, 'opacity=".55"'));
    const sheet = 'M8.2 8.8L34.3 8 53.7 8.3 55 9 57 8.4 104.1 8.2 111.4 15 111.2 41.3 110.6 44.2 111.7 46 111.2 80.4 77.4 80.6 75.7 79.8 74.5 80.4 8.5 81 8 52.3 8.7 49.4Z';
    return `<g transform="rotate(4 60 45)">
      ${shadow(sheet)}
      ${path(sheet, stock, ink, 1.5)}
      ${flat(sheet, grid)}
      ${line('M11.5 12L107.8 11.7V77.3L11.8 77.7ZM11.9 68.3H107.5M71 68.5V77.2', cyan, .75)}
      ${line('M14.4 20.2H36.8M14.5 21.4H32.9M17 25V63.8M14.8 32H54.4M14.8 63.7H50M32.1 66.2H105M85.2 15.5V36M15 27.6L19 24M15.1 64.1L19 60.5', cyan, .49)}
      ${line('M13.9 41.6H104.7M57.6 12.1V66.3M75.7 13V63.1M23.4 58.8L93.5 26.2', cyan, .43, 'stroke-dasharray="4 1.8 .5 1.8" opacity=".8"')}
      ${label(25.7, 18.3, 'PLATE IV', 5.2, ivory, 22.3)}
      ${dot(57.5, 41.5, 12.1, 'none', cyan, .45)}
      ${line('M23.4 30.7V25.3H31.9M26.9 22.6V28M26.1 33L31 28.3H42.6M39 28.3L46.7 35.3', cyan, .56)}
      ${songbird(true)}
      ${line('M72.5 59.1H80.1L84 54.9M89.9 40.1L96 34.1H104.5M92.5 39.4V64M80.2 51.2H105', cyan, .74)}
      <g transform="translate(92.6 51.5)">
        ${dot(0, 0, 10.1, '#162f50', ivory, .93)}
        ${dot(0, 0, 8.5, 'none', cyan, .34)}
        ${path('M-3.5 -8.7L-1.6 9.5 3.6 9.1 1.9-9.2Z', '#497d9d', cyan, .74)}
        ${path('M-6.3-2.1Q-.6-.3 5.6-4L6.6 2.6Q1.5 6-5.3 4.3Z', '#2054e2', ivory, 1.16)}
        ${line('M-5.3-.6Q.1 1 4.9-2.3M-3.5-.2L-2.9 3.2', '#88c5ff', 1.2)}
        ${line('M.8-.9L1.1 3.9M-2.2-6.4L-.9-3M1 5.4L1.5 8.4', cyan, .55)}
      </g>
      ${label(34.1, 75.3, 'C A N A R Y', 6.4, ivory, 35)}
      ${label(60.4, 74.8, '1891', 4.6, cyan, 12.5, type)}
      ${flat('M72.2 68.9H106.6V76.8H72.2Z', '#d2e8df')}
      ${label(89.3, 75.1, '1840 g', 8.4, '#173555', 29, type)}
      ${line('M54.4 9L55.2 46 54.6 79M9.3 47.5L54.7 46.6 110.5 47.2', '#d2ece9', .7, 'opacity=".22"')}
      ${path('M103.8 8.4L103.1 16 111.3 15Z', '#7190a0', '#241e19', .8)}
      ${line('M9.5 32l-.4 9M92 79.4l9-.4M10 10l5.4-.2M108.7 58v7', cyan, .6)}
      ${flat(sheet, grain)}
    </g>`;
  }

  // C · Punched scale tape, curled back on itself under a spring clip.
  function register({ gradient, grain, brass }) {
    const stock = gradient(['#d0a569', '#f4dfb4', '#faf0cf', '#eddcb1', '#fff8dc', '#c39861']);
    const curl = gradient(['#9c7248', '#dfc594', '#fff2ca', '#c89a64']);
    const tape = 'M6.5 22L11.4 23.4 13.2 21.3 17.5 22.4 20 21 24.9 22.4 35 21.3Q66 20.1 97.4 21.7Q108.8 22.6 111.1 16.7L110.1 62.3Q109.9 68.3 99.3 69.4Q64 68 33 70L24 69.7 16 70.7 12.1 68.8 7 70.2 9.3 63.1 6.1 59.7 8.3 52.3 6.8 50.1 9.3 46.5 7.3 42.2 8.4 36.3 6.1 34.6 8.8 30.2Z';
    const holes = repeat(14, i => {
      const x = 14.5 + i * 6.75;
      const dip = fixed(Math.cos(i * .49) * .55);
      return `<g transform="translate(${x} ${dip})">` + [25.8, 64.9].map(y =>
        dot(0, y, 1.77, '#6d4c30', '#fff4d5', .6) + dot(.3, y + .42, 1.36, '#f2e5c7')
      ).join('') + '</g>';
    });
    const clip = 'M17.3 29L17.6 23.6Q23.8 21.9 22.5 18.2C18 8.1 34.9 5.2 33 16.7Q30 21 37.2 23.3L37.8 29Z';
    return `<g transform="rotate(6.6 60 45)">
      ${shadow(tape)}
      ${path('M92 23Q100 12.3 107.5 14Q115.7 14.4 114.2 23.7L112.8 63.2Q112.7 67.4 104.7 68.2Z', curl, ink, 1.3)}
      ${path('M97 22.4Q104 13 109 16L110.8 19 105 24Z', '#805336', ink, .8)}
      ${path(tape, stock, ink, 1.47)}
      ${line('M10.6 29.5Q60 28.1 103.3 29.1M10.5 61.2Q54.6 60.2 103.6 61', '#af5140', .71)}
      ${holes}
      ${line('M11 37.5L100.3 37.1M11 47.8L100.5 47.2M12 30.1L11.5 60.4M48 37.7V60.2M62.5 37.4V60.3M99.4 29.6V60.2', '#98724d', .56)}
      ${label(67.4, 35.4, 'LIFT REGISTER', 6.1, '#823d2b', 52.6, type)}
      ${label(30.6, 45.7, '8:40', 8.3, '#554539', 23.1, type)}
      ${label(80.9, 45.3, '620 g', 8.2, '#554539', 24, type)}
      ${flat('M54.4 45.7V42H52L55.3 38.6 58.8 42H56.3V45.7Z', '#675344')}
      ${label(30.4, 58, '8:46', 11.6, ink, 30.4, type)}
      ${label(80.3, 57.8, '1840 g', 10.9, ink, 33.2, type)}
      ${flat('M54.1 49.2H56.9V54H60L55.4 58.9 50.9 54H54.1Z', red)}
      ${line('M15.9 58.9Q45.5 61.4 95.1 58.5', red, .7)}
      ${line('M101.8 23.6Q99 45.8 101.7 67.6M108 23.2L106.6 59.7M37.7 23L41 40.1 39.9 68.6', '#a88356', .5, 'opacity=".55"')}
      ${line('M103.8 24L103.2 36M105.2 45.9L104.3 65.8M18 68.8L30.7 68', '#fff9e1', 1)}
      ${flat(tape, grain)}
      <g transform="rotate(-7 27 24)">
        ${shadow(clip, 1.8, 3.3)}
        ${path(clip, brass, ink, 1.37)}
        ${dot(27.5, 14.7, 3.2, '#5e3823', ink, .9)}
        ${dot(27.8, 15.1, 2.55, '#f3e7cc')}
        ${line('M23.4 13.1Q25.3 8.7 30.8 11.6M19.7 24.7H34.9', '#ffedaf', 1.07)}
        ${path('M15.9 26.9H38.4L39.2 32.7Q28.2 34.5 15.5 33Z', brass, ink, 1.3)}
        ${path('M15.7 32.1L39.2 31.7 38.9 34 15.7 34.1Z', '#86532e', ink, .79)}
        ${line('M17 28H37.7M17.4 32.7H28', '#ffdfa1', .85)}
        ${line('M21 29.7L22 30.9M25 29.7L26 30.9M29 29.7L30 30.9M33 29.7L34 30.9', '#734020', .65)}
      </g>
    </g>`;
  }

  // D · The reflected dial and the two unbroken legs are kept clear of the glare.
  function photograph({ gradient, grain }) {
    const print = gradient(['#271e19', '#765539', '#dabb83', '#876443', '#271e19']);
    const dome = gradient(['#7b5737', '#dfc490', '#fae5b3', '#d1ae77', '#866643']);
    const edge = 'M13.5 8' + 'q1.5-1.6 3 0'.repeat(31) + 'q1.6 1.5 0 3'.repeat(24) +
      'q-1.5 1.6-3 0'.repeat(31) + 'q-1.6-1.5 0-3'.repeat(24) + 'Z';
    const cloche = 'M29.6 61.8L29.9 44.6C30.2 27.1 43.9 18.1 60.2 18.5C78.6 18.5 89.8 30.3 90.2 46L90.3 62.6Z';
    const cream = '#fff2c9', brown = '#462e1c';
    return `<g transform="rotate(-5.4 60 45)">
      ${shadow(edge)}
      ${path(edge, '#fff8e4', '#493222', 1.08)}
      ${path('M17.1 11.5H102.8V70.3H17.2Z', print, '#473222', 1.04)}
      ${flat('M17.6 12H49L37.6 19.7 34.7 30.4 27.7 38 22 61 17.8 64ZM102.1 12H71L84.7 20 92.4 38.3 97.2 60.7 102.2 62Z', '#271913', .55)}
      ${line('M24 13Q23 31 18.2 39M31 13L20.8 49M36.6 13L21.3 57M91.5 13Q99 33.8 100 48M84 12.5L97 40M96.1 13L102 34.8', '#bd9662', .73, 'opacity=".64"')}
      ${flat('M17.7 61.5L41.3 56 85.5 56.9 102.3 62.3V69.9H17.7Z', '#412d20')}
      ${line('M18.5 64L98.7 63.8M18 68H101.8M23 66L30 61M98 66L92.4 60.6', '#bd915a', .64)}
      ${oval(60.2, 15.4, 4.7, 2.9, '#e9cea1', '#3f2a1c', 1.13)}
      ${path('M58.2 16L56.5 19.9H63.7L62.2 16Z', '#926b44', '#432c1b', 1)}
      ${line('M56.8 14.8L59.5 13.6', cream, 1.08)}
      ${path(cloche, dome, cream, 1.27)}
      ${line('M32 61L32.1 44Q34 21.3 60 20.5Q86.2 21.2 87.6 46.3V61.9', '#795537', .99)}
      <g transform="translate(45.4 32.2) rotate(3)" opacity=".91">
        ${dot(0, 0, 8.2, '#523b28', cream, .63)}
        ${dot(0, 0, 6.95, '#f6dfad', '#362518', .69)}
        ${line(repeat(12, i => `M${polar(0, 0, 6.21, i * Math.PI / 6)}L${polar(0, 0, 5.28, i * Math.PI / 6)}`), brown, .68)}
        ${line('M-3.98 .17L0 0 -2.63-4.56', '#291e17', 1.18)}
        ${dot(0, 0, .9, brown)}
      </g>
      ${path('M28.5 61.4Q60 56.5 91.6 61.4L92.8 65.8Q60 72.5 27.2 65.8Z', '#392317', '#281a12', 1.2)}
      ${oval(60, 61.4, 31.4, 3.74, '#b48c56', '#3a271b', 1.09)}
      ${oval(60, 61.2, 26.8, 2.41, '#f2d89e', '#684628', .8)}
      ${line('M29.4 65Q59 70.8 91.2 65M33.4 64.1L43.2 65.3M73.6 65.4L87.4 64.1', '#dcac6a', .88)}
      <g transform="translate(17.2 14.15) scale(.72)">${songbird(false)}</g>
      ${flat('M34.3 40.4Q35.2 34.3 36.4 33L35.8 48.5 34 51.4ZM70.6 22.5Q83.8 26.3 86.1 40.4L83.1 37.8Q80.8 28.7 70.6 22.5ZM85.4 43.3L86.8 44.3V56.9L85.2 53.7Z', cream, .81)}
      ${line('M31.8 55.8L31.5 45M52 22.9L56.6 21.7M39.5 24.7Q47 18.6 58.1 18.8M87.2 38.3L88 43.6M88 46.2V54.8', '#ffefc0', .81)}
      ${line('M20.1 18.2L20.6 29.3M25.2 43.5L25 48.8M96.5 18L96.7 25.3M73.2 66L75 66.4M70.7 14L74.4 14.1', '#ffe6ad', .46, 'opacity=".7"')}
      ${flat(edge, grain)}
      <g transform="translate(48.2 71.8) skewX(-12)" aria-label="8:55 PM">
        ${line('M2.8 2.8C-1.1 1.4 2.5-1.4 4.7.5C6.5 2.5 1.1 2.9 1.1 4.9C1.1 7.9 7.9 5.1 2.8 2.8M14.4.2L10.6.1 10.3 2.6C15 .6 15.4 7.6 10 5.6M21 .1L17.3.2 16.9 2.8C21.7.9 22 7.4 16.8 5.5', '#453529', 1.02)}
        ${dot(7.7, 1.9, .7, '#453529')}${dot(7.5, 4.7, .7, '#453529')}
      </g>
    </g>`;
  }

  // E · Rolled brass edges on the carton, fine cuts and an open bore on the wax.
  function recording({ gradient, grain, brass }) {
    const enamel = gradient(['#531e1a', '#a33225', '#bf4431', '#a93323', '#84251d', '#501f19']);
    const labelPaper = gradient(['#bb854c', '#ffe4a0', '#fff1be', '#e9c587', '#af7940']);
    const wax = gradient(['#181819', '#442f26', '#786251', '#4b4139', '#251e1a', '#151516', '#29211e', '#473126', '#151414'], true);
    const rim = gradient(['#32261e', '#a98458', '#4c3629', '#221b18', '#77604b']);
    const can = 'M16.4 14C16.4 4 66.8 4 66.8 14V70.4C66.8 80.4 16.4 80.4 16.4 70.4Z';
    const tube = 'M0-18C-12-18-12 18 0 18H38C50 18 50-18 38-18Z';
    const band = y => path(`M15.9 ${y}c.5 10 51 9.5 51.3 0v3.2c-.2 9.8-51.2 10.1-51.3 0Z`, brass, ink, .91);
    return `<g transform="rotate(-6.3 42 45)">
      ${shadow(can, 2.9, 3.2)}
      ${path(can, enamel, ink, 1.65)}
      ${line('M19 18.4V67M22.1 20V69M60.9 21V70M64.4 18.5V67', '#eabc6e', .62)}
      ${line('M17.6 21C22.7 29.5 60.5 29.4 65.8 21M17.4 64C21.7 71.9 61.2 72.5 65.8 63.8', gold, .7)}
      ${band(68.1)}
      ${band(14.9)}
      ${oval(41.55, 14.6, 25.7, 7.79, brass, ink, 1.32)}
      ${oval(41.55, 14.25, 22.7, 5.85, '#962c20', '#683620', .9)}
      ${oval(41.7, 14.25, 19.8, 4.68, 'none', '#ebbc66', .64)}
      ${line(repeat(24, i => {
        const a = i * Math.PI / 12;
        return `M${fixed(41.6 + Math.cos(a) * 7)} ${fixed(14.2 + Math.sin(a) * 1.5)}L${fixed(41.6 + Math.cos(a) * 17.5)} ${fixed(14.2 + Math.sin(a) * 4)}`;
      }), '#db9a52', .5)}
      ${oval(41.6, 14.2, 6, 1.54, brass, '#572c20', .67)}
      ${path('M18.5 32L23.7 34.7 29.5 34.7Q41.5 25.3 53.8 34.7L60.6 34.6 64.8 32V53.8Q59.3 58.2 51.9 58.5Q41.3 66 30.1 58.5Q22.5 57.7 18.5 54Z', labelPaper, '#54291d', 1.04)}
      ${line('M20.2 35.6Q24.3 37.6 31 37L41.6 32 52.3 37Q59.5 37.7 62.8 35.4M20.3 52Q25.3 55 31.7 55.2L41.4 60 51.8 55.2 60.1 54.2', red, .8)}
      ${line('M24 39.2H59M24.2 49.6H58.2', '#854427', .84)}
      ${label(41.2, 47.5, 'CANARY', 8.6, '#432417', 37.6)}
      ${label(41.5, 54.9, 'I N   D', 5.3, red, 12.2)}
      ${star(41.6, 36.3, 2.6, red)}${star(30.8, 52.5, 1.5, red)}${star(52, 52.5, 1.5, red)}
      ${label(41.8, 68.5, '9:00', 6.3, '#ffe4a5', 17, type)}
      ${line('M23.7 62.7L30.7 65.5 24.7 65.2M59.8 62.7L52.8 65.5 58.9 65.2', '#f7d68f', .81)}
      ${flat(can, grain)}
    </g>
    <g transform="translate(70.8 47.8) rotate(25)">
      ${shadow(tube, 2.8, 3.5)}
      ${path(tube, wax, ink, 1.64)}
      ${line('M1.9-17.5C-9.2-16.6-10 15.8 2 17.6M33.6-17.8C22-17.7 22.2 17.6 33.6 17.9', '#bf976a', .9)}
      ${line(repeat(27, i => `M${fixed(3.35 + i * 1.11)}-17.6c-11.3.6-11.8 34.6 0 35.2`), '#150f0e', .59, 'opacity=".88"')}
      ${line(repeat(26, i => `M${fixed(-2 + i * 1.12)}-12.8q-2.6 5-2.55 11`), '#e1c096', .41, 'opacity=".64"')}
      ${line('M-3-7L20.8-7.5M2.4-9.4L16-9.7M10.8 13.8L24.1 14.1', '#e1bf8d', .49, 'opacity=".65"')}
      ${line('M8.2-11L14.2-4.8M10.7-12.7L16.3-7.4', '#e2c6a6', .74)}
      ${oval(38, 0, 9.1, 18, rim, '#1d1614', 1.42)}
      ${oval(38.1, -.2, 7.74, 16.6, 'none', '#b08a5e', .7)}
      ${oval(38.2, 0, 5.98, 13.71, '#151313', '#141313', 1)}
      ${flat('M38.2-13.2C30.4-12.1 30.5 12.4 38.3 13.2C34.1 9.5 33.5-9.7 38.2-13.2Z', '#544033')}
      ${line('M32.4 9.3Q35.4 18.6 40.1 15.6M42-10.2Q45.5-.6 42.6 8.2', '#d2ab75', .78)}
      ${line('M36.2-14.9L37.1-16.8M33-11.4L33.8-10.3M29.1 2.7L30.9 4.8', '#dac297', .69)}
    </g>`;
  }

  // F · The covers use one oblique plane. The page block and ribbon sit between them.
  function ledger({ gradient, grain, pattern, brass }) {
    const cloth = gradient(['#122a25', '#345347', '#23483d', '#193c35', '#142e29']);
    const back = gradient(['#14271e', '#486759', '#1b3d34', '#11261e', '#25483a']);
    const linen = pattern(2.5, 2.5, line('M0 .6H2.5M.6 0V2.5', '#e7dab2', .27, 'opacity=".31"'));
    const copper = gradient(['#804226', '#e7a469', '#f3bb7d', '#b8663b', '#753d29']);
    const board = 'M3.3 0H72.4Q74.2 0 74.2 2.2V66.3Q74.2 68 72.5 68H2.3Q-3.8 67.7-4.2 63.2V6.6Q-3.5 1.6 3.3 0Z';
    const corner = `
      ${path('M59.4-.2H72.9Q74.8-.2 74.8 1.6V14.6L70.1 14.1Q69 6.4 60.1 5Z', copper, ink, .9)}
      ${line('M60.8 1.5H72.8V13.3M66.7 4.4Q70.5 6.1 71 9.9', '#ffe0a2', .76)}
      ${dot(63.3, 2.9, .88, '#72402d')}${dot(72, 10.8, .88, '#72402d')}
      ${dot(71.3, 3.3, 1.3, brass, '#69361e', .65)}`;
    return `<g transform="matrix(1 .145 -.24 .925 30 4.4)">
      <g transform="translate(3.8 7)">
        ${shadow(board, 2.5, 2.5)}
        ${path(board, '#162d26', ink, 1.8)}
      </g>
      ${path('M-4 60Q-6.5 76 5.3 75.1L74.3 75.1 74.4 68.8 8.1 60Z', back, ink, 1.33)}
      ${path('M2.6 65.6L72.3 65 73.2 1.5 77.1 7.5 76.9 72.7 5.1 73.2Q-1.6 72.6 2.6 65.6Z', '#e0c495', ink, 1.04)}
      ${flat('M72.5 2L76.9 7.5V72.1L73.1 67Z', '#b69060')}
      ${line('M74.8 5.5V67.4L76.4 70.9M5 69.5H27.1M7.9 71H46M54.8 71L75 70.6M45.9 69.3H73.2', '#795032', .52)}
      ${line('M5 72H30M35 69.9H68.5M76 13.3V45.2', '#fff0bd', .6)}
      ${path('M42.5 68L51.6 67.4 49.3 83.3 44.6 79.6 38.8 83.9Z', '#9d342a', ink, 1.17)}
      ${line('M43.7 71L41.8 79.4M49.7 70L47.6 80', '#e59b69', .68)}
      ${path(board, cloth, ink, 1.73)}
      ${flat(board, linen)}
      ${line('M9.6 3.3H70.5V64.2H9.8ZM12.3 5.8H67.9V61.7H12.5Z', '#bc9557', .75)}
      ${line('M19 8H61M19 59.4H61M14.4 17V51M65.8 17V51', '#bd9662', .46, 'stroke-dasharray=".65 1.45"')}
      ${path('M1.5 0Q-5.8 1-4.3 10V65.3Q-1.6 68.6 6.9 68.1L7.4 0Z', back, ink, .98)}
      ${line('M-1.1 5V62M5.2 1.8V66.6M8.3 1V67', '#8d9568', .63)}
      ${repeat(4, i => {
        const y = [7.6, 14.2, 50.2, 56.9][i];
        return path(`M-4.6 ${y}q5-2.5 11.6-.6v3.4q-7.2-1.4-11.6.7Z`, '#294539', ink, .92) +
          line(`M-3.6 ${y + .8}q4.4-2.2 10.1-.6`, '#d4ac64', .89);
      })}
      ${corner}
      <g transform="translate(0 68) scale(1 -1)">${corner}</g>
      ${path('M22.4 19.8H57.7L62.5 24.6V43.5L57.6 48.4H22.3L17.6 43.6V24.5Z', '#162d28', '#ddaf63', 1.2)}
      ${line('M23.1 21.7H56.8L60.7 25.5V42.3L57.1 46.5H23L19.6 42.5V25.3Z', '#9b7542', .64)}
      ${label(40.2, 32.7, 'WAGE', 10.2, '#f6d590', 31)}
      ${label(40.1, 43.1, 'LEDGER', 8.88, '#f6d590', 37.3)}
      ${line('M27 35.3H37.7M42.6 35.3H53.7', gold, .58)}
      ${flat('M37.7 35.2L40.2 34 42.6 35.2 40.2 36.6Z', gold)}
      ${[0, 1].map(i => `<g transform="${i ? 'translate(0 68) scale(1 -1)' : ''}">
        ${line('M23.4 13.4H33.7L40.1 17.8 46.4 13.4H57M30.3 11.4H35.1L40.1 14.5 45 11.4H49.9', '#dfb66e', .75)}
        ${flat('M37.9 10.6L40.1 8.7 42.3 10.6 40.1 12.5Z', '#dfb66e')}
      </g>`).join('')}
      ${line('M14.8 6.7L17 6.5M68.6 52.3L69.5 45M11 45L10 51.4M26 64.3L36 64.9M45.8 4.8L53.8 4.2', '#bdad83', .56)}
      ${flat(board, grain)}
    </g>`;
  }

  // G · A torn bearer’s half, with a second ink for the number and an engraved border.
  function ticket({ gradient, grain, pattern }) {
    const paper = gradient(['#cf7761', '#ed9984', '#ffc1a8', '#f4a690', '#df866f']);
    const crimson = '#8c2924', claret = '#702220';
    const lace = pattern(8, 6, line('M-4 3Q0-2 4 3T12 3M-4 3Q0 8 4 3T12 3', '#962b22', .45));
    const stub = 'M9.6 17.2L32.1 17.5Q35.2 23.2 38.6 17.4L83.9 17.3 84.9 18 86.2 17.4 110.3 17.2 106.8 23.8 110.9 26.4 108.1 31.7 111.2 34.8 106.5 40.1 109.9 43.8 106.5 45.7 110.1 50.2 108.9 52.3 111.7 55.8 107.1 59.9 110.2 65.6 107.2 66.7 109.3 72.5 38.4 72.5Q35 66.9 32 72.6L9.4 72.6 9.2 51.2C17.9 51.1 17.5 38.4 9.2 38.6Z';
    const rosette = (x, y) => `<g transform="translate(${x} ${y})">
      ${repeat(6, i => `<ellipse rx="2.1" ry="4.25" transform="rotate(${i * 30})" fill="none" stroke="${crimson}" stroke-width=".58"/>`)}
      ${dot(0, 0, 1.7, claret)}
    </g>`;
    return `<g transform="rotate(-9.5 60 45)">
      ${shadow(stub, 2.3, 2.6)}
      ${path(stub, paper, ink, 1.54)}
      ${flat('M12.4 20.3H31.1V69.6H12.6V54.1Q23.8 44.6 12.5 35.9Z', crimson)}
      ${line('M14.4 22.2H29.2V67.6H14.6V54.9Q25.6 45 14.6 35.4Z', '#ffc1a4', .75)}
      <g transform="translate(25.2 44.9) rotate(-90)">
        ${label(0, 0, 'QUAY LOAN OFFICE', 4.53, '#ffd3b0', 41.4)}
      </g>
      ${line('M35.1 21.3L35.1 68.5', '#7a312a', .94, 'stroke-dasharray="1.45 1.9"')}
      ${line('M39.1 20.1H104.1V69.6H39ZM41.1 22.1H102V67.8H41.1Z', crimson, .85)}
      ${flat('M42 22.7H101.4V67H42Z', lace, .25)}
      ${path('M44.4 25.1H98.9L99.1 32.6H44.2Z', crimson, claret, .7)}
      ${label(71.8, 31.1, 'PAWN TICKET', 6.3, '#ffe0bb', 47.7)}
      ${line('M44.8 38.1H53M90.1 38.1H98M46.8 39.9H53.2M90.1 39.9H96', crimson, .73)}
      ${label(71.7, 42.6, 'No. 74', 10.1, claret, 32, type)}
      ${path('M49.7 45.1H93.9Q94.5 49.2 98 49.7V57.4Q94.5 58.2 93.8 61.8H49.9Q49.3 58.1 45.7 57.4V49.6Q49.4 49.1 49.7 45.1Z', '#ffc9a9', crimson, .99)}
      ${label(71.6, 59, '£360', 17.4, '#32201a', 39.9)}
      ${label(71.6, 66.3, '8:52 PM', 4.7, claret, 21, type)}
      ${line('M46 64.7H57.8M85.2 64.7H97.6', crimson, .65)}
      ${rosette(41, 22.4)}${rosette(102, 67.7)}
      ${line('M107.6 18.4L105.3 23.7 108.6 26.5M109.3 35.1L105.3 39.9M109.6 55.7L105.8 59.3 108.6 65M106.4 68.3L107.7 71', '#ffceaf', .86)}
      ${flat('M12.2 57.6L26.1 71.5 17.6 71.8 10.4 67.7ZM70.6 18L74 18 73.1 52 72.1 70.7Z', '#a04732', .12)}
      ${flat(stub, grain)}
    </g>`;
  }

  // H · The knotted bill is tied to the repaired handle, leaving the star and catches visible.
  function bill({ gradient, grain, brass }) {
    const hide = gradient(['#476650', '#37553f', '#224537', '#182f27'], true);
    const leather = gradient(['#432a20', '#905531', '#633b24', '#342017'], true);
    const vellum = gradient(['#d8b27b', '#fbe8bc', '#fff4d8', '#e9c991']);
    const box = 'M6.3 32.7Q6.3 26.3 13 25.9L105.8 25.4Q112.8 25.4 113.1 32.4L113.6 58.3Q113.7 65.4 106.8 65.6L13 66Q6.4 65.7 6.4 59.1Z';
    const handle = 'M38.8 27.1L39.7 18Q40.6 11.6 46.7 11.3L65.7 10.9Q73.4 10.7 74 17.7L75.2 27.4 69.1 27.5 67.7 18.5Q67.4 16.8 64.8 16.9L48.2 17.2Q46 17.1 45.8 19.8L44.9 27.2Z';
    const latch = x => `<g transform="translate(${x} 42)">
      ${path('M-4.1-6Q-4.1-7.5-2.6-7.5H2.9Q4-7.5 4-6V8.6H-4.1Z', brass, ink, 1.1)}
      ${path('M-3.1-3.6H3.1V4.1Q0 6.4-3.1 4.1Z', '#724326', ink, .78)}
      ${path('M-2.2-3.7H2.1V2.1L0 3.6-2.2 2.1Z', brass, ink, .7)}
      ${line('M-2.2-5.8H2.1M-2.1 6.8H2.1', '#ffe8a3', .81)}
    </g>`;
    const tag = 'M56 39.6L63.6 31.4 88.4 31.4 96.2 39.7 96 76.9 90.5 82.4 56.3 82Z';
    return `<g transform="rotate(-8 60 45)">
      ${shadow(handle)}
      ${path(handle, leather, ink, 1.63)}
      ${line('M41.4 21.1Q41 13.7 47.7 13.5L65.2 13.2Q71.8 12.8 71.6 19.2', '#d99961', 1)}
      ${line('M49.2 11.3L51.6 17.2M52.3 11.4L54.7 16.9M55.2 11.2L57.6 17.1M50.1 16.9L56.8 11.2', ink, 1.24)}
      ${shadow(box, 2.1, 3.2)}
      ${path(box, hide, ink, 1.8)}
      ${line('M10 58V33.1Q10.1 29.3 14.9 29L104.6 28.7Q109.9 28.3 110 33.2V57.7Q110.3 61.5 105.3 62.1L14.9 62.7Q10 62.4 10 58Z', '#91a16a', .78, 'stroke-dasharray="1.5 1.3"')}
      ${line('M6.6 42.6L112.8 42', ink, 2.54)}
      ${line('M7.8 41.7L112.1 41.2M12.9 64.1L107.1 63.5', '#bd9154', .68)}
      ${[0, 1].map(i => `<g transform="${i ? 'translate(119.9 -.4) scale(-1 1)' : ''}">
        ${path('M6.5 35.7L6.6 31.8Q6.8 26.3 12.5 26H21Q20 30.8 16.2 31.2L11.5 33.3Q11.4 35.6 6.5 35.7ZM6.5 55.4Q11.1 55.7 12.2 59.2L16.3 60.8Q20.2 61 21.5 65.8H13Q6.2 65.8 6.5 59Z', leather, ink, 1.03)}
        ${dot(10.6, 30.9, 1.2, brass, ink, .66)}${dot(10.6, 60.4, 1.2, brass, ink, .66)}
        ${line('M14.4 27.9L18 27.5M14.4 63.8H18', '#d5a270', .82)}
      </g>`).join('')}
      ${[42, 72].map(x => path(`M${x - 5} 24.7h10v5.6h-10Z`, brass, ink, 1.1) +
        dot(x, 27.6, 1.05, '#5d3b20', ink, .7)).join('')}
      ${latch(16.4)}${latch(103.8)}
      ${star(29.8, 35.4, 9.3, '#1b2319', ink, 1)}
      ${star(29.5, 34.7, 8.8, brass, '#5a391d', .88)}
      ${flat('M29.5 26L29.5 34.7 21.1 32 27.2 31.4ZM29.5 34.7L34.7 41.6 33.6 36.1Z', '#ffe6a5')}
      ${dot(29.5, 34.7, 1.02, '#996335', '#5a371b', .64)}
      ${line('M26.4 55.8L31.5 53.8M29.1 56.5L31 55.8M36.9 59.9L47.1 59.6M84 34.2L94.2 33.2', '#aeb28a', .57)}
      ${flat(box, grain)}
      ${line('M61.6 14.2C56.2 25.3 72.9 31.9 81.8 37.2', ink, 2.54)}
      ${line('M61.6 14.2C56.2 25.3 72.9 31.9 81.8 37.2', '#ddba7c', 1.28)}
      <g transform="rotate(17 75 54)">
        ${shadow(tag, 2.2, 2.5)}
        ${path(tag, vellum, ink, 1.25)}
        ${path('M90.7 82.1L90.3 76.7 95.8 76.9Z', '#c19e67', '#745131', .64)}
        ${line('M59 78.9V41L65 34.6H86.5L93.2 41V74.6M59 79H87.9', '#ac6a44', .54)}
        ${dot(76, 36, 3.57, brass, '#6d4526', .8)}
        ${dot(76, 36, 1.96, '#231f17')}
        ${label(76.1, 46, 'PIKE &amp; SON', 5.79, '#3c2a1e', 32.1)}
        ${label(76.1, 50.3, 'WATCHMAKERS', 3.57, '#713f2c', 25.8)}
        ${line('M61.4 52.2H90.7M62 53.4H90.1M61.3 60H91.1', '#a46042', .58)}
        ${label(76.1, 58.6, 'B I L L', 4.9, '#37291c', 16)}
        ${line(repeat(5, i => `M62 ${63.3 + i * 1.44}H90.4`), '#8e785b', .44)}
        ${line('M69 64V60.6M73.6 64V60.6M69 60.5H73.6M85.2 68.1V62.5', blue, 1.05)}
        ${oval(67.9, 64.5, 1.64, 1.16, blue)}${oval(72.5, 64.5, 1.64, 1.16, blue)}${oval(84.1, 68.3, 1.62, 1.18, blue)}
        <g transform="rotate(-7 76 74)">
          ${line('M66.8 71H85.1V77.7H66.8Z', red, .92)}
          ${label(76, 76.3, 'PAID', 5.3, red, 14.1, type)}
        </g>
        ${flat(tag, grain)}
      </g>
      ${line('M81.2 36.9Q81 26.2 65 16.1C61.7 13.7 65.3 10.2 61.6 9.8Q59.8 9.7 59.8 12.2L61.3 17.2 64.3 12.5', ink, 2.68)}
      ${line('M81.2 36.9Q81 26.2 65 16.1C61.7 13.7 65.3 10.2 61.6 9.8Q59.8 9.7 59.8 12.2L61.3 17.2 64.3 12.5', '#e5c589', 1.33)}
    </g>`;
  }

  const plates = {
    A: ['Café receipt', receipt],
    B: ['Maker’s drawing', drawing],
    C: ['Lift register', register],
    D: ['Press photograph', photograph],
    E: ['Wax cylinder', recording],
    F: ['Wage ledger', ledger],
    G: ['Pawn ticket', ticket],
    H: ['Watchmaker’s bill', bill]
  };

  window.drawExhibit = letter => {
    const key = String(letter).trim().toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(plates, key)) return '';
    const [name, illustrate] = plates[key];
    const kit = materials();
    const art = illustrate(kit);
    return `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" role="img" aria-label="${name}" focusable="false" stroke-linecap="round" stroke-linejoin="round" style="letter-spacing:normal;text-transform:none;text-shadow:none"><defs>${kit.defs.join('')}</defs>${art}</svg>`;
  };
})();


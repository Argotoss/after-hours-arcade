/* The detachable faces and movements share their materials with the tray miniatures. */
(() => {
  'use strict';

  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  const n = value => +value.toFixed(2);
  const paint = name => 'url(#shd-' + name + ')';
  const circle = (x, y, r, fill, stroke = 'none', sw = 1, attrs = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
  const rect = (x, y, w, h, r, fill, stroke = 'none', sw = 1, attrs = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
  const path = (d, fill, stroke = 'none', sw = 1, attrs = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
  const line = (d, color, width = 1, attrs = '') => path(d, 'none', color, width, attrs);
  const group = (transform, body, attrs = '') => `<g transform="${transform}" ${attrs}>${body}</g>`;
  const at = (x, y, body, rotation = 0, attrs = '') =>
    group(`translate(${x} ${y}) rotate(${rotation})`, body, attrs);
  const type = (x, y, size, label, fill, attrs = '') =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-family="Helvetica Neue,Arial,sans-serif" font-weight="700" font-size="${size}" ${attrs}>${label}</text>`;
  const axes = {
    v: 'x2="0" y2="100%"', h: 'x2="100%" y2="0"',
    d: 'x2="85%" y2="100%"', r: 'cx="33%" cy="24%" r="80%"'
  };
  function gradient(id, direction, palette) {
    const tag = direction === 'r' ? 'radialGradient' : 'linearGradient';
    const colors = palette.split(' ');
    return `<${tag} id="shd-${id}" ${axes[direction]}>` +
      colors.map((color, i) => {
        const [hex, pos] = color.split(':');
        return `<stop offset="${pos || n(i / (colors.length - 1))}" stop-color="#${hex}"/>`;
      }).join('') + `</${tag}>`;
  }

  const gold = paint('gold'), edge = paint('edge'), silver = paint('silver');
  const steel = paint('steel'), brass = paint('brass'), black = paint('black');
  const satin = paint('satin'), brushed = paint('brushed'), paper = paint('paper');
  const walnut = paint('walnut'), figure = paint('figure'), pearl = paint('pearl');
  const cast = 'filter="url(#shd-cast)"';
  const common = [
    ['gold', 'd', '74431e ffd985:0.14 fff4b3:0.23 ce893e:0.46 80431c:0.59 f5c76d:0.75 fff2b2:0.83 7e421f'],
    ['brass', 'v', '542c0b e5a74a:0.06 ffe49b:0.18 fbf2b8:0.29 d8a554:0.48 ab632a:0.71 603019:0.87 b97532:0.95 f8cd81'],
    ['edge', 'd', 'fff3ba f2bc65:0.25 b27631:0.44 40200f:0.67 71381a:0.86 c98539'],
    ['silver', 'd', '616263 eae6d5:0.16 fffdf1:0.25 b3afa2:0.39 686b69:0.56 ede8d8:0.79 636463'],
    ['steel', 'v', '393931 87897f:0.09 e5e2d4:0.2 fdf9ea:0.34 b1b2aa:0.55 5c605f:0.79 313436:0.93 858b86'],
    ['black', 'd', '66727a:0 303e48:0.09 202f38:0.45 182127:0.8 101417'],
    ['paper', 'd', 'fff7d9 f4e7c1 e0cda0'],
    ['rivet', 'r', 'fffdf3 fff6d6:0.23 b6ac93:0.48 706653:0.8 353129'],
    ['enamel', 'r', 'd6fff5 57aaa0:0.24 0b6666:0.53 053831'],
    ['garnet', 'r', 'ffd68c e15434:0.27 8c2119:0.5 350d0d']
  ];
  const tapeColors = [
    ['satin', 'h', '8b8b83 dbd8c8:0.05 f4f0e2:0.31 d9d5c9:0.56 b3b4af:0.78 d4d0c0:0.93 92928c'],
    ['shell', 'd', '566578 32455a:0.25 1b293e:0.67 0e1821:0.91 303a45'],
    ['key', 'v', '8a918f:0 48565e:0.06 3a4750:0.22 1f2c37:0.82 151e26:0.96 4a5050'],
    ['orange', 'v', 'ffd296 ff8d49:0.08 f27032:0.48 d84612:0.92 f98945'],
    ['glass', 'd', 'daf4ff30:0 99daec18:0.35 1934460d:0.36 03122735:0.78 8cb6bd18'],
    ['tape', 'r', '584235 211717:0.53 423327:0.65 171516:0.72 38271c:0.95 170e0e'],
    ['ivory', 'v', '94744f fff5d3:0.23 f1d89d:0.56 a47c49:0.89 523116'],
    ['plate', 'd', 'a49d83 e7dfc7:0.28 c5c2ad:0.61 888779:0.9 b2ad95'],
    ['cell', 'v', '211b1a 4f514c:0.17 787a75:0.28 414541:0.4 242621:0.68 141716:0.91 51544b']
  ];
  const musicColors = [
    ['walnut', 'd', '3b180d 8f4b24:0.12 b06836:0.23 713219:0.43 562313:0.53 934724:0.68 612713:0.83 2c1109'],
    ['mould', 'v', '431d0f c57d42:0.09 7b391c:0.22 4e2112:0.62 220e09:0.91 73341c'],
    ['lacquer', 'r', 'ffbd622e fff2d116:0.31 712f0d00:0.58 21090361'],
    ['sky', 'r', '32565a 19373e:0.45 102631:0.77 09181f'],
    ['pearl', 'd', 'b2bcaf fff8d8:0.18 e8e4c8:0.39 a6bdb2:0.52 f6e5bb:0.76 c2a67b'],
    ['moon', 'd', 'f6c466 fff7b5:0.26 e8b75f:0.54 c98032:0.8 ffd686'],
    ['velvet', 'r', '8c3730 642120:0.54 351112'],
    ['tooth', 'h', '353a39 e9ebdb:0.13 a1a699:0.35 717975:0.81 292d2d'],
    ['drum', 'v', '3a1c0c a96525:0.055 d89d42:0.16 f2cb76:0.23 fff0ae:0.32 e0ad54:0.48 bb752e:0.63 773d1a:0.83 4c2610:0.92 c28d3d'],
    ['plate', 'd', '946236 e8bd67:0.21 f9dc93:0.31 ca8d42:0.62 a7632a:0.79 e6ac58']
  ];

  // Tapered lines follow the same growth rings, with a different sheen on each side.
  function veneer() {
    const tracks = repeat(128, i => {
      const y = i * 4 - 20, a = n(16 * Math.sin(i / 11)), b = n(8 * Math.cos(i / 5));
      const d = `M-12 ${y}c66 ${a} 82 ${a + b} 139 ${b}S212 ${y - a} 278 ${y + b}S386 ${y + a} 449 ${y - b}S558 ${y + a} 617 ${y}`;
      return line(d, i % 4 ? '#260802' : '#f6ac5a', n(.6 + 2.3 * Math.cos(i * 2.76) ** 6),
        `opacity="${n(.08 + .14 * Math.sin(i * 1.7) ** 2)}"`);
    });
    const eyes = repeat(13, i => {
      const w = 28 + i * 6, h = 2 + i * 1.54;
      return line(`M${-w} 0q${w} ${-h} ${w * 2} 0Q15 ${h * 1.9} ${-w} 0Z`, i % 3 ? '#2b09055c' : '#fab25a40', .9);
    });
    return `<pattern id="shd-figure" width="600" height="465" patternUnits="userSpaceOnUse" patternTransform="rotate(-11 400 300)">${tracks}${at(231, 153, eyes)}${at(480, 371, eyes, -4)}</pattern>`;
  }
  // Fine, fixed flecks of worn finish. Batch them in two paths so rebuilding
  // the bench after a click doesn't create hundreds of individual SVG nodes.
  function flecks() {
    let state = 9707;
    const random = () => (state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296;
    const specks = color => line(repeat(150, () =>
      `M${n(random() * 107)} ${n(random() * 97)}l${n(.1 + random() ** 5 * 2.5)} -.2`),
      color, .86, 'stroke-linecap="round"');
    return `<pattern id="shd-flecks" width="107" height="97" patternUnits="userSpaceOnUse">
      ${specks('#2f130827')}${specks('#fff0cb33')}
    </pattern>`;
  }

  const materials = (music, mini) => `<defs>
    ${common.concat(music ? musicColors : tapeColors).map(args => gradient(...args)).join('')}
    ${mini ? '' : flecks()}
    <pattern id="shd-brushed" width="93" height="41" patternUnits="userSpaceOnUse">
      ${repeat(29, i => line(`M${i * 43 % 70 - 27} ${n(i * 1.42)}h${48 + i * 17 % 68}`, i % 3 ? '#382e201a' : '#fffcec45', i % 5 ? .47 : .95))}
    </pattern>
    <filter id="shd-cast" x="-35%" y="-40%" width="180%" height="200%" color-interpolation-filters="sRGB">
      <feDropShadow dx="2" dy="4" stdDeviation="2.5" flood-color="#100802" flood-opacity=".68"/>
    </filter>
    <filter id="shd-blur" x="-20%" y="-20%" width="150%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
    ${music ? (mini ? '' : veneer()) : `
      <pattern id="shd-grille" width="9" height="8" patternUnits="userSpaceOnUse">
        ${circle(4, 4.9, 2.63, '#fffbea') + circle(4, 4, 2.7, '#646663') + circle(4, 3.65, 2.07, '#131b1c')}
      </pattern>
      <clipPath id="shd-window"><rect x="208" y="81" width="384" height="125" rx="14"/></clipPath>
    `}
  </defs>`;
  const animations = `<style>
    @keyframes shd-spin {to{transform:rotate(360deg)}}
    @keyframes shd-light {from{opacity:.42}to{opacity:1}}
    .shd-spool {transform-origin:0 0;animation:shd-spin var(--shd-period) linear infinite}
    .shd-wind {transform-origin:0 0;animation:shd-spin 9s linear infinite reverse}
    .shd-glint {animation:shd-light 1.7s ease-in-out infinite alternate}
    @media(prefers-reduced-motion:reduce){.shd-spool,.shd-wind,.shd-glint{animation:none}}
  </style>`;
  const benchMaterials = new Map(), trayCovers = new Map();
  const shadow = rect(145, 70, 518, 491, 34, '#080d09a6', 'none', 0, 'filter="url(#shd-blur)"') +
    rect(143, 65, 517, 490, 31, '#09090672');
  const stud = (x, y, r = 4) => circle(x + .4, y + 1, r + 1, '#1d130d90') +
    circle(x, y, r, paint('rivet'), '#483825', .7);
  const bearing = (x, y, r) => circle(x, y, r + 1, '#302218', '#fae5b3', .9) +
    circle(x, y, r, silver) + circle(x, y, r * .59, '#201e19', '#61533a') +
    circle(x, y, r * .27, '#131414');
  const wear = (width, height) => repeat(24, i =>
    line(`M${(i * 157) % width} ${(83 * i) % height}l${3 + (i * 73) % 17} ${i % 7 - 4}`,
      i % 3 ? '#fff6db42' : '#291b1430', i % 2 ? .54 : .97));

  // The recorder's housing stays on the bench when the brushed aluminium fascia lifts.
  function deckShell() {
    return rect(142, 59, 516, 492, 31, '#11171b', '#151612', 2) +
      rect(140, 53, 518, 491, 30, paint('shell'), '#070f13', 2.5) +
      rect(142, 54, 513, 485, 29, 'none', silver, 2.5) +
      rect(146, 58, 507, 480, 26, black, '#050e15', 2) +
      rect(151, 63, 498, 470, 22, '#242d2d', '#a8a899', 1.5) +
      rect(650, 144, 11, 76, 4, '#091416', '#151818', 1.5) +
      repeat(16, i => rect(653, 149 + i * 4.2, 8, 2.7, 1, steel)) +
      rect(653, 257, 8, 52, 2.5, steel, '#111b1f') +
      rect(655, 264, 6, 27, 1.5, black) +
      line('M159 535Q164 544 182 544H624', '#828479', 1.2) +
      line('M202 540H586', '#000b0f', 1.4);
  }

  function reel(x, radius, running) {
    const rotor = circle(0, 0, 29, paper, '#4b4030', 2) + circle(0, 0, 24.5, '#d4c195', '#fffceb', 1.6) +
      circle(0, 0, 20, '#181c20', '#86734e', 2) +
      repeat(6, i => at(0, 0, path('M-4 -21H4L3 -13H-3Z', '#fdf4d4', '#baad8b', .85) +
        circle(0, -26, 1.1, '#804c31'), i * 60)) +
      circle(0, 0, 12, black, '#0f0f0f', 1.4) +
      repeat(3, i => at(0, 0, rect(-2.2, -13, 4.4, 6, 1, '#686d68'), 30 + i * 120)) +
      stud(0, 0, 4.7);
    return at(x, 0, circle(0, 0, radius, paint('tape'), '#17110e', 2.2) +
      repeat(8, i => circle(0, 0, radius - i * 1.85, 'none', i % 2 ? '#0b0908a0' : '#cfab8142', .71)) +
      circle(0, 0, 33, '#232728', '#ad9b7d', 1.2) +
      `<g${running ? ` class="shd-spool" style="--shd-period:${n(radius / 18)}s"` : ''}>${rotor}</g>`);
  }

  function cassette(running, mini) {
    const label = rect(-181, -99, 362, 157, 8, paper, '#1d2224', 2.1) +
      rect(-171, -89, 39, 36, 3, '#202a30') + type(-151.5, -62, 27, 'B', '#f5eacc') +
      type(145, -63, 20, 'C60', '#252824', 'letter-spacing="-1"') +
      line('M-122 -56H113M-122 -76H113', '#917b5d', .8) +
      at(-4, -62, `<text text-anchor="middle" font-family="Bradley Hand,Segoe Print,cursive" font-size="22" textLength="213" lengthAdjust="spacingAndGlyphs" font-weight="600" font-style="italic" fill="#393c3e">Piano, windows open</text>`, -2) +
      rect(-180, -46, 360, 12, 0, '#d44720') + rect(-180, -34, 360, 7, 0, '#ef8835') +
      rect(-180, -27, 360, 5, 0, '#efae44') +
      rect(-180, 39, 360, 5, 0, '#d44720') + rect(-180, 44, 360, 3, 0, '#ef8835');
    const transport = rect(-154, -37, 308, 74, 34, '#242a2c', '#fff3ce', 2.1) +
      rect(-151, -34, 302, 68, 32, '#4e534e', '#181a19', 2.2) +
      `<clipPath id="shd-spools"><rect x="-150" y="-33" width="300" height="66" rx="32"/></clipPath>
        <g clip-path="url(#shd-spools)">${reel(-104, 78, running)}${reel(104, 56, running)}</g>` +
      line('M-62 -29H61M-62 29H61', '#f9ecc370', 1.5) +
      repeat(13, i => line(`M${(i - 6) * 8} -18v${i % 3 ? 5 : 10}`, '#e3dcbf', 1.4)) +
      type(0, 15, 11, '50', '#efe4c5');
    return rect(-197, -114, 394, 227, 12, '#11171b', '#121518', 2) +
      rect(-194, -111, 388, 221, 10, black, '#969587', 1.5) +
      rect(-189, -107, 378, 211, 7, 'none', '#060f12', 1.3) + label + transport +
      path('M-141 109L-124 71Q-123 68 -118 68H118Q123 68 124 71L141 109Z', '#303b40', '#090f12', 2.3) +
      line('M-134 105L-120 73H120L134 105', '#778080', 1.4) +
      repeat(2, i => {
        const side = i ? 1 : -1;
        return bearing(side * 84, 89, 10.1) + bearing(side * 50, 89, 6.5) +
          stud(side * 184, 96, 3.2) + stud(side * 184, -101, 3.2) +
          repeat(7, j => line(`M${side * 148} ${68 + j * 4}h${side * 24}`, '#090f16', 2.6));
      }) + circle(0, 79, 3.6, '#101518', '#989385') +
      (mini ? '' : at(-177, -99, wear(341, 187)));
  }

  function tapeDoor(running, mini) {
    return rect(156, 134, 488, 289, 12, '#171f24', '#e4dfce', 1.2) +
      rect(158, 133, 484, 286, 11, paint('shell'), '#070f18', 2.6) +
      rect(163, 138, 474, 274, 8, 'none', '#647784', 1.2) +
      rect(181, 148, 438, 254, 15, '#080d11', '#0b1216', 3) +
      rect(185, 151, 430, 249, 13, '#1b292e', '#657078', 1.4) +
      at(400, 276, cassette(running, mini)) +
      rect(186, 152, 428, 247, 12, paint('glass'), '#151d25', 2) +
      path('M197 153H324L211 397H197Q187 397 187 386V166Q187 153 197 153Z', '#ddf7fc13') +
      path('M346 153H362L249 397H233ZM548 153H584L469 397H433Z', '#ecfcff0d') +
      line('M188 277V168Q188 154 201 154H596M199 396H598Q611 396 611 382', '#d2f3f865', 1.5) +
      repeat(2, i => rect(i ? 545 : 193, 410, 62, 10, 2, steel, '#14191b'));
  }

  function deckKeys(s, hot) {
    const keys = [
      [222, 73, 'STOP', 'M-10 -10H10V10H-10Z'],
      [300, 75, 'REW', 'M0 -10L-15 0L0 10ZM14 -10L0 0L14 10Z'],
      [392, 103, 'PLAY', 'M-9 -14L14 0L-9 14Z'],
      [484, 75, 'F.FWD', 'M0 -10L15 0L0 10ZM-14 -10L0 0L-14 10Z'],
      [562, 73, 'PAUSE', 'M-10 -10H-3V10H-10ZM3 -10H10V10H3Z']
    ];
    return rect(177, 446, 429, 78, 8, silver, '#514f47', 1.2) +
      rect(180, 448, 423, 73, 7, '#050c11', '#363532', 1.4) +
      keys.map(([x, w, label, icon], i) => {
        const play = i === 2, down = s.phase === 'done' && (play ? s.playing : i === 4 && s.paused);
        const mark = play ? '#fff7dc' : '#f5edd8';
        const rocker = at(x, down ? 487 : 482,
          rect(-w / 2, -30, w, down ? 61 : 66, 4, play ? '#852709' : '#0f171d', '#060a0d', 1.2) +
          rect(1 - w / 2, -30, w - 2, 57, 4, paint(play ? 'orange' : 'key'), play ? '#ffd486' : '#8b9090', 1) +
          line(`M${5 - w / 2} -28h${w - 10}`, '#fffcde67', 1.2) +
          at(1, -3, path(icon, play ? '#b7421b' : '#111619')) + at(0, -4.4, path(icon, mark)) +
          repeat(2, j => line(`M${8 - w / 2} ${17 + 4 * j}h${w - 16}`, '#05081173', 2) +
            line(`M${8 - w / 2} ${18 + 4 * j}h${w - 16}`, '#ffefd54d')));
        return type(x, 440, 11, label, play ? '#a33616' : '#222d31', 'letter-spacing="1.2"') +
          (hot && s.phase !== 'lift' ? hot(play && ['test', 'done'].includes(s.phase) ? 'test' : 'deck' + i,
            ['Stop', 'Rewind', 'Play', 'Fast forward', 'Pause'][i], rocker, x, 482, w - 3, 64) : rocker);
      }).join('');
  }

  function deckFront(s, hot, mini) {
    const running = s.phase === 'done' && s.playing;
    const logo = at(212, 78, repeat(3, i =>
      path(`M${i * 11} 25l12 -24h8l-12 24Z`, ['#263643', '#e69528', '#cb4924'][i]))) +
      type(307, 103, 30, 'ARCO', '#22323b', 'font-style="italic" letter-spacing="1.5"') +
      type(305, 119, 10.1, 'STEREO  CASSETTE  PLAYER', '#253038', 'letter-spacing="1.15"') +
      rect(394, 79, 45, 22, 2, '#243137') +
      type(416.5, 94.5, 12, 'S–82', '#fdf2d4', 'letter-spacing=".7"') +
      type(407, 117, 8.5, 'BATT', '#313331', 'letter-spacing=".8"') +
      circle(433, 114, 6, '#161719', '#fff9db') +
      circle(433, 114, 4.3, running ? '#f74c20' : paint('garnet')) +
      (running ? circle(433, 114, 6.7, '#ff78207d', '#ff8236', 1, 'class="shd-glint"') : '') +
      circle(431.5, 112.3, 1.1, '#ffc58a');
    return rect(148, 59, 504, 476, 24, silver, '#101519', 2) +
      rect(151, 62, 497, 469, 21, satin, '#eee7d6', 1.2) +
      rect(151, 62, 497, 469, 21, brushed) +
      line('M159 130H641M160 424H639', '#5b6060', 1.4) +
      line('M159 131H641M160 425H639', '#fff7da', .9) +
      logo + rect(459, 72, 171, 48, 6, paint('grille')) +
      (mini ? '' : at(180, 66, wear(418, 461))) +
      tapeDoor(running, mini) + deckKeys(s, hot);
  }

  function tapeWindow() {
    return rect(200, 74, 400, 139, 16, steel, '#131b1c', 2) +
      rect(204, 78, 392, 131, 15, '#0f1616', '#1d2626', 1.5) +
      `<g clip-path="url(#shd-window)">${group('translate(400 166) scale(.91)', cassette(false, false))}</g>` +
      rect(207, 80, 386, 127, 14, paint('glass'), '#141b20', 3) +
      line('M210 130V96Q210 83 224 83H579', '#efeaca7d', 1.5) +
      repeat(2, i => rect(i ? 566 : 217, 198, 17, 15, 2, steel, '#191b17'));
  }

  // A folded scrap of the same ticket that appears in the repair notes.
  function batteries() {
    const cell = rect(-78, -13, 156, 26, 4, steel, '#0c1415') +
      rect(-73, -20, 145, 40, 4, paint('cell'), '#111716', 1.3) +
      rect(32, -20, 40, 40, 2, brass) +
      rect(26, -20, 3, 40, 0, paint('ivory')) + rect(30, -20, 2, 40, 0, '#9a411a') +
      type(52, 7, 23, '+', '#301d13') + type(-57, 7, 23, '−', '#f6f1e0') +
      type(-10, 4.5, 14, 'AA  1.5V', '#fff7d9', 'font-style="italic"') +
      line('M-65 -13H65', '#fffcef4a', 1.1);
    const ticket = path('M-31 -28L33 -24L32 27L-34 25Z', '#d99932', '#694124') +
      path('M-31 -28H26L33 -19V23H-31Z', '#ffdd71', '#7a4521') +
      line('M-29 -23H24L29 -16V18H-27V-21M-29 7H29', '#a6532b', .9) +
      line('M-31 -10H32', '#a6532b', .8, 'stroke-dasharray="2 2"') +
      type(0, 3, 12, 'FERRY', '#863e22', 'letter-spacing="1.4"') +
      type(-1, 15.5, 7.3, '0 4 2 7 6', '#98462b') +
      path('M26 -28L22 -17L33 -19Z', '#fff5c8', '#9d5924', .75);
    return rect(202, 447, 395, 73, 9, black, '#87867a', 1.7) +
      rect(211, 454, 377, 58, 6, '#101417', '#090b09', 3) +
      repeat(2, side => {
        const x = side ? 492 : 307;
        return at(x, 483, cell + repeat(4, i =>
          line(`M${-90 + i * 4} -14l-2 28`, silver, 2.4)) + rect(78, -16, 5, 31, 1.5, brass), side * 180);
      }) + at(399, 482, ticket, -7, cast);
  }

  const wheels = [
    { x: 261, y: 361, r: 23, target: 55, name: 'Motor spindle' },
    { x: 365, y: 264, r: 25, target: 44, name: 'Guide pulley' },
    { x: 515, y: 346, r: 66, target: 76, name: 'Flywheel' }
  ];

  // Use external tangents so the belt actually sits in each different-sized groove.
  function beltPath(route, broken) {
    if (!broken && !route) return '';
    const tangents = wheels.map((a, i) => {
      const b = wheels[(i + 1) % 3], dx = b.x - a.x, dy = b.y - a.y;
      const length = Math.hypot(dx, dy), t = (a.r - b.r) / length;
      const k = Math.sqrt(1 - t * t), nx = (dx * t + dy * k) / length, ny = (dy * t - dx * k) / length;
      const touch = p => `${n(p.x + nx * p.r)} ${n(p.y + ny * p.r)}`;
      return [touch(a), touch(b)];
    });
    const corner = i => `A${wheels[i].r} ${wheels[i].r} 0 0 1 ${tangents[i][0]}`;
    let d = `M${tangents[2][1]}${corner(0)}`;
    if (broken || route >= 2) d += `L${tangents[0][1]}${corner(1)}`;
    if (broken) {
      d += `Q391 242 396 264T428 286M465 261Q448 244 479 247T${tangents[1][1]}${corner(2)}L${tangents[2][1]}`;
    } else if (route >= 3) {
      d += `L${tangents[1][1]}${corner(2)}Z`;
    }
    return at(2, 4, line(d, '#271d1499', 10)) + line(d, '#070a0a', 9.5) +
      line(d, '#282721', 5.2) + at(0, -1.7, line(d, '#666354', 1.15)) +
      (broken ? line('M427 282l4 4 -4 5m38 -34l-4 3 2 5', '#141413', 2.7) : '');
  }

  function wheelBody(i) {
    if (i === 0) {
      return circle(0, 3, 53, '#28292290') + circle(0, 0, 50, silver, '#383b32', 2) +
        circle(0, 0, 45, paint('cell'), '#f7e8c1', 1.2) +
        repeat(5, j => at(0, 0, path('M-14 -38Q0 -43 14 -38L11 -31Q0 -35 -11 -31Z', '#060b0b', '#a09f92', .9), j * 72)) +
        circle(0, 0, 29, gold, '#141812', 2.4) + circle(0, 0, 23, brass, '#512b12', 1.6);
    }
    if (i === 1) {
      return circle(2, 4, 33, '#27221789') + circle(0, 0, 32, paint('ivory'), '#493824', 1.3) +
        circle(0, 0, 28.5, '#ab8d5c', '#fff2cd') + circle(0, 0, 24, paper, '#544029', 1.2);
    }
    return circle(1, 4, 73, '#251e169e') + circle(0, 0, 71, silver, '#302413', 2) +
      circle(0, 0, 66, '#44433e', '#e6e5d7', 1.4) + circle(0, 0, 61, silver, '#171916', 2) +
      circle(0, 0, 58, 'none', '#fffde4', .9) + circle(0, 0, 54, '#465050', '#54514b', 1.3) +
      repeat(6, j => at(0, 0, path('M-8 -55H8L5 -25H-5Z', silver, '#43443b', .75) +
        line('M-6 -54L-3 -28', '#fffde2', 1.4) + circle(0, -45, 3, '#22251e', '#efdfb1'), j * 60 + 15)) +
      circle(0, 0, 30, silver, '#1a1b18', 1.5) + circle(0, 0, 25, steel, '#f8efda');
  }

  function drive(s, hot) {
    const fixing = s.phase === 'fix', broken = s.phase === 'inspect';
    const route = s.phase === 'close' ? 3 : s.route || 0;
    const pulley = (w, i) => {
      const badge = fixing ? circle(0, 0, 19.5, gold, '#482a11', 1.4) +
        circle(0, 0, 16.8, i < route ? '#125349' : '#262d2c', i < route ? '#9be6c6' : '#f6d589', 1.3) +
        type(0, 7.5, 22, i + 1, i < route ? '#baffda' : '#ffebad') :
        bearing(0, 0, i === 2 ? 17 : 12) + stud(0, 0, i === 2 ? 7 : 5);
      const art = at(w.x, w.y, wheelBody(i) + badge);
      return fixing ? hot('p' + i, `${i + 1}. ${w.name}`, art, w.x, w.y, w.target) : art;
    };
    const assembly = wheels.map(pulley).join('') +
      `<g pointer-events="none">${beltPath(route, broken)}</g>`;
    return fixing ? assembly : hot('look0', broken ? 'Broken drive belt' : 'Drive belt', assembly, 399, 326, 403, 221);
  }

  function deckMovement(s, hot) {
    const board = rect(158, 70, 483, 457, 17, '#173733', '#060f0e', 2) +
      rect(161, 73, 477, 451, 15, 'none', '#809876', 1) +
      repeat(2, side => group(side ? 'translate(800 0) scale(-1 1)' : 'translate(0 0)',
        repeat(5, i => {
          const x = 170 + i * 6;
          return line(`M${x} 473V${372 - i * 11}l14 -14V${252 - i * 5}l-9 -9V${145 + i * 6}`, '#b99b52', 1.65) +
            stud(x, 473, 2.45) + circle(x + 5, 145 + i * 6, 3.1, gold, '#69321a', .7);
        }) + rect(168, 186, 27, 38, 4, '#24312b', '#a8ad94') +
        repeat(5, i => rect(165, 190 + i * 6.7, 33, 3.8, .8, steel)) +
        rect(170, 186, 23, 38, 2, '#14191b', '#080a08') + circle(176, 191, 1.6, '#bac7a4') +
        rect(171, 289, 20, 12, 2, '#dfc98d', '#161c15') +
        repeat(3, j => rect(174 + j * 5, 289, 2, 12, 0, ['#622619', '#d97518', '#161d15'][j])) +
        circle(184, 413, 15, '#0f201d', '#8e8d6a') + circle(182, 409, 12, silver, '#181d17', 2) +
        line('M175 404l14 10m-13 -1l12 -8', '#494c45', 1.5)
      ));
    const wires = [
      ['M227 421Q171 415 169 377V316Q169 292 211 289', '#b23e21', '#ff9778'],
      ['M231 428Q180 422 177 377V326Q178 300 210 301', '#2d3333', '#98978a'],
      ['M579 203Q619 208 618 261V321Q619 344 598 347', '#cda44d', '#fff1aa'],
      ['M582 194Q628 208 627 253V330Q626 361 596 360', '#9d3517', '#ff824b']
    ].map(([d, c, hi]) => line(d, '#0d150f', 8) + line(d, c, 6.4) + at(-1, -1, line(d, hi, 1.2))).join('');
    const plate = 'M203 267L223 242H267L283 219H549L566 242H584Q602 242 602 260V401L578 434H226L199 405V323L209 310Z';
    const chassis = at(2, 5, path(plate, '#0c1412', '#070b09', 3.5)) +
      path(plate, paint('plate'), '#3e4136', 2.2) + path(plate, brushed) +
      line('M205 274L225 245H270L285 221H546L564 244H583Q597 244 600 260', '#fdf9dd', 2) +
      line('M202 403L228 431H578L598 402', '#686550', 2.5) +
      repeat(3, i => rect(313 + i * 11, 349, 5, 20, 2.5, '#464a40', '#ece7d1')) +
      type(375, 424, 10.5, 'DC  3V', '#515345', 'letter-spacing="1.4"') +
      rect(354, 427, 42, 2, 0, '#525649') +
      type(259, 274, 11, 'MOTOR', '#43473d', 'letter-spacing="1.2"') +
      type(429, 236, 11, 'GUIDE', '#43473d', 'letter-spacing="1.2"') +
      type(373, 335, 11, 'FLYWHEEL', '#43473d', 'letter-spacing="1"') +
      line('M243 281H272L266 301M403 232H396L389 239M411 331H427L438 341', '#676e5e', 1.4) +
      rect(513, 239, 31, 8, 4, '#1b231f', '#fff7de') +
      [[220, 284], [300, 235], [576, 262], [576, 409], [237, 419], [423, 422]].map(([x, y]) => stud(x, y, 5.1)).join('') +
      at(220, 240, wear(330, 165));
    return board + wires + chassis +
      hot('look1', 'Examine the tape window', tapeWindow(), 400, 144, 393, 133) +
      drive(s, hot) + hot('look2', 'Examine the battery bay', batteries(), 400, 483, 395, 75);
  }

  // Walnut music box. The gold inlay is recessed over a dark engraved outline.
  const gleam = (x, y, r, fill = gold, angle = 0) => at(x, y,
    group(`scale(${n(r / 12)})`, path('M0 -12Q1 -2 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -2 0 -12Z', fill)), angle);
  function compassStar(x, y, r, fill = gold) {
    return at(x, y, group(`scale(${n(r / 28)})`,
      path('M0 -28L4 -9L15 -15L9 -4L25 0L9 4L15 15L4 9L0 28L-4 9L-15 15L-9 4L-25 0L-9 -4L-15 -15L-4 -9Z',
        fill, '#482918', .95) +
      path('M0 -27L4 -8L0 0L-4 -8ZM-24 0L-9 4L0 0L-9 -4ZM0 0L4 -8L14 -14L9 -4Z', '#fff2b7') +
      path('M0 0L9 4L24 0L9 -4ZM0 0L0 27L-4 8ZM0 0L-4 -8L-14 -14L-9 -4Z', '#93501d') +
      circle(0, 0, 3, '#fff3ba', '#9d5723', .8)));
  }

  function boxShell() {
    return rect(142, 60, 516, 491, 35, '#29120b', '#160b08', 2.2) +
      rect(139, 54, 522, 492, 35, paint('mould'), '#31150c', 2.8) +
      rect(141, 54, 518, 487, 34, walnut, edge, 2.4) +
      rect(145, 57, 510, 480, 31, 'none', '#351407', 4) +
      rect(148, 60, 504, 476, 28, paint('mould'), '#d8904d', 1.7) +
      rect(151, 63, 498, 470, 25, walnut, '#351509', 2.4) +
      line('M156 526Q165 538 180 538H622Q643 538 651 521', '#efad5985', 1.4) +
      line('M174 543H623', '#321008', 2.1);
  }

  function cornerPlates() {
    const outline = 'M148 157V84Q148 62 173 62H248L240 71Q212 73 210 91Q205 106 192 113Q167 118 160 147Z';
    const bracket = at(1, 2, path(outline, '#280f06')) + path(outline, gold, '#3c200b', 1.5) +
      line('M153 142V86Q153 68 174 68H230M160 132Q171 113 190 109Q203 105 205 89', '#69381b', 1.1) +
      line('M151 127V86Q151 66 174 66H235', '#fff4bd', 1.6) +
      line('M157 128Q166 111 188 106Q200 102 202 86', '#fee09c', 1.4) +
      stud(201, 77, 3.2);
    return bracket + group('translate(800 608) scale(-1 -1)', bracket) +
      group('translate(800 0) scale(-1 1)', bracket + compassStar(175, 91, 16, brass)) +
      group('translate(0 608) scale(1 -1)', bracket + compassStar(175, 91, 16, brass));
  }

  function lidScrolls(mini) {
    // Repeated left and right cut veneers grow from the border into the sky disc.
    const vine = 'M192 140Q238 90 300 112C281 118 258 145 252 162Q244 180 229 183C198 190 194 147 216 145C238 143 233 165 222 162M193 158V390C193 449 245 482 304 479C337 477 362 450 330 433C304 419 275 455 303 461Q316 463 318 452M200 292Q206 245 244 229M196 361Q209 414 258 413Q284 412 277 392C272 376 249 386 260 397M202 462Q238 497 325 495';
    const petals = 'M197 316Q183 276 220 257Q215 283 197 316ZM198 314Q221 294 226 304Q218 324 198 314ZM208 215Q224 190 249 184Q241 203 208 215ZM218 401Q200 366 216 349Q215 373 252 410Q232 411 218 401ZM270 475Q231 478 219 440Q254 448 270 475ZM250 116Q224 108 213 122Q228 129 250 116ZM283 425Q250 437 241 418Q259 421 283 425Z';
    const side = line(vine, '#36180b', 4.8) + line(vine, gold, 2.6) +
      path(petals, pearl, '#603314', 1.4) +
      line('M198 304Q200 277 216 263M202 315L220 308M209 214L238 191M221 396L216 368M228 448L260 469M247 421L275 425', '#a87538', 1.1) +
      compassStar(209, 238, 17) + gleam(214, 333, 10, pearl) + gleam(262, 141, 8) +
      gleam(276, 455, 8, pearl) + gleam(225, 426, 8) +
      circle(221, 161, 4, pearl, '#52280e') + circle(315, 452, 4, pearl, '#52280e') +
      (mini ? '' : repeat(19, i => circle(184, 155 + i * 15, 1.85, gold, '#481c0b', .6)));
    const border = 'M197 94H603L627 118V483L603 507H197L173 483V118Z';
    return rect(162, 81, 476, 437, 22, 'none', '#281109', 6.4) +
      rect(162, 81, 476, 437, 22, 'none', gold, 3.8) +
      rect(168, 88, 464, 424, 16, 'none', '#e3b46b', 1.1) +
      line(border, '#39170c', 3.6) + line(border, gold, 1.9) +
      side + group('translate(800 0) scale(-1 1)', side);
  }

  function crescent() {
    // A chased profile, with two brighter cuts along the outside of the moon.
    const moon = 'M45 -106C-35 -133 -115 -76 -112 4C-109 86 -35 130 49 99C15 95 -8 74 -16 51C-7 47 -8 37 -15 31Q-20 27 -12 22L-7 17L-17 13Q-13 9 -17 5Q-3 6 1 0Q-16 -12 -23 -33Q-29 -44 -18 -61Q0 -92 45 -106Z';
    const cuts = 'M27 -105C-56 -114 -108 -55 -105 5C-101 82 -33 118 30 100M-75 -65Q-111 -14 -89 44M-80 54Q-61 88 -18 96M-68 -72Q-44 -95 -12 -97';
    const face = 'M-69 -20Q-54 -39 -33 -28M-65 -19Q-54 -27 -36 -24M-65 -10Q-49 5 -33 -12Q-44 1 -61 -7M-59 -6Q-63 -2 -67 -3M-54 -4Q-56 1 -61 2M-48 -4L-52 2M-22 -13Q-15 -3 -10 -3M-15 2Q-22 -3 -25 6M-32 19Q-22 15 -14 17M-32 19Q-24 23 -15 21M-28 37Q-23 45 -14 43';
    return at(1.7, 3.2, path(moon, '#081214', '#090d0d', 3.1)) +
      path(moon, paint('moon'), '#f7d68c', 2.1) +
      path(moon, brushed) + line(cuts, '#915111', 1.3) + at(0, -1.6, line(cuts, '#ffefab', 1.1)) +
      line('M32 -103Q-35 -79 -28 -39M-21 56Q-6 94 32 98', '#ffedab', 2.5) +
      line(face, '#633316', 2.4, 'stroke-linecap="round" stroke-linejoin="round"') +
      path('M-65 -10Q-50 1 -33 -12Q-45 5 -65 -10Z', '#683312') +
      path('M-32 19Q-18 17 -8 18L-18 21Z', '#88481b') +
      line('M-61 -15Q-45 -21 -33 -15M-56 -1Q-42 2 -36 -5M-26 24L-16 25', '#a16125', 1.15) +
      repeat(6, i => line(`M${-66 + i * 4} ${13 - i % 2 * 2}l-6 8`, '#a66323', 1)) +
      line('M-85 -8C-74 -44 -53 -55 -34 -63Q-67 -59 -85 -8M-81 19Q-69 57 -35 76Q-74 66 -81 19Z', '#9d5923', 1.45) +
      gleam(-69, -46, 9.5, '#904819', 19) + gleam(-52, 48, 10.4, '#a35f23', -16) +
      circle(-84, 0, 3.5, '#ab6b31', '#fff0a7') +
      repeat(7, i => at(-4, 0, circle(-99, 0, 1.55, '#a96329'), i * 13 - 38));
  }

  function constellation(running, mini) {
    const field = mini ? '' : repeat(73, i => {
      const t = i * 2.39996, radius = 138 * Math.sqrt((i + 1) / 74);
      const x = n(Math.cos(t) * radius), y = n(Math.sin(t) * radius);
      return circle(x, y, i % 8 ? 1.18 : 1.96, i % 2 ? '#f5cb79' : '#f7eaca',
        'none', 0, `opacity="${n(.43 + .42 * Math.sin(i * 52.3) ** 2)}"`);
    });
    const stars = [
      [49, -19, 41], [84, 36, 16], [18, 60, 12], [87, -72, 13],
      [8, -60, 9], [116, -10, 9], [53, 78, 13], [14, 24, 8],
      [-74, 91, 11], [-113, 48, 7], [-85, -80, 8], [-7, -125, 10]
    ];
    const tracery = line('M-133 24Q-118 107 12 57T133 -34M-43 -123Q62 -115 105 -42Q138 27 59 100', '#d2ad64a0', 1.05) +
      line('M-85 -80Q-2 -139 84 -73L116 -10L84 36L53 78', '#edd68479', 1, 'stroke-dasharray="2 4"') +
      circle(106, -38, 3.1, gold) + circle(113, 12, 2.6, pearl);
    const outer = circle(0, 3, 166, '#2d1209', '#c07738', 1.2) +
      circle(0, 0, 166, gold, '#361d0d', 2.7) +
      circle(0, 0, 161, '#542813', '#ffdc87', 1.5) +
      circle(0, 0, 157, '#1b2929', edge, 2.2) +
      repeat(48, i => at(0, 0, i % 4 === 0 ?
        path('M0 -158L7 -151L0 -144L-7 -151Z', pearl, '#bf8739', 1.3) :
        path('M-7 -151Q0 -159 7 -151Q0 -144 -7 -151Z', gold), i * 7.5)) +
      circle(0, 0, 144, paint('sky'), gold, 3.5) +
      circle(0, 0, 140, 'none', '#ebc37a', .9);
    return at(400, 261, outer + field + tracery + at(0, 0, crescent(), -8) +
      stars.map(([x, y, r], i) => at(x, y,
        i % 3 ? gleam(0, 0, r, i % 2 ? pearl : gold, (i % 5 - 2) * 7) : compassStar(0, 0, r), 0,
        running && i % 3 ? `class="shd-glint" style="animation-delay:-${n(i * .42)}s"` : '')).join(''));
  }

  function windingKey(running) {
    const disk = circle(0, 1, 49, '#361506', '#e3b46e', 1.1) +
      circle(0, 0, 46, edge, '#431f0b', 1.7) + circle(0, 0, 42, brass, '#ffdc87', 1.1) +
      circle(0, 0, 38, '#56301b', '#e2af59', 1) +
      repeat(28, i => at(0, 0, circle(0, -34, 1.68, gold), i * 360 / 28)) +
      circle(0, 0, 30, gold, '#32170c', 1.5) + circle(0, 0, 26, black, '#fff3bb', 1.5) +
      circle(0, 0, 19.5, edge, '#68411e', 1.2);
    const wing = 'M-4 -9C-17 -12 -17 -28 -35 -28C-62 -28 -65 10 -46 20C-29 31 -21 19 -11 11L-3 10ZM-20 -2C-26 -21 -46 -22 -47 -3C-48 18 -25 15 -20 -2Z';
    const half = at(0, 3, path(wing, '#794219', '#48240f', 2.4, 'fill-rule="evenodd"')) +
      path(wing, gold, '#543013', 1.8, 'fill-rule="evenodd"') +
      line('M-10 -8C-25 -14 -21 -28 -39 -25Q-57 -21 -54 0M-46 6Q-36 24 -19 2', '#fff6bf', 2) +
      line('M-12 5Q-29 27 -47 14M-23 -7Q-34 -21 -45 -10', '#8c491d', 1.25);
    const key = half + group('scale(-1 1)', half) +
      circle(0, 0, 16, brass, '#4b200c', 1.5) + circle(0, 0, 12.5, gold, '#f7d887', .95) +
      circle(0, 0, 8.7, paint('enamel'), '#5b3015', 1.2) + circle(-2.2, -3.2, 1.6, '#fafcd6');
    // Keep the cast shadow fixed in the light as the key unwinds.
    return at(400, 475, disk + at(0, 0,
      `<g${running ? ' class="shd-wind"' : ''}>${key}</g>`, -18, cast));
  }

  function boxFront(s, hot, mini) {
    const running = s.phase === 'done' || s.phase === 'end';
    const key = windingKey(running);
    return rect(153, 66, 494, 463, 24, walnut, '#341107', 1.7) +
      (mini ? '' : rect(153, 66, 494, 463, 24, figure)) +
      rect(154, 67, 492, 461, 24, paint('lacquer'), '#df9c50', 1.3) +
      lidScrolls(mini) + constellation(running, mini) + cornerPlates() +
      (mini ? '' : at(175, 87, wear(426, 409))) +
      (s.phase === 'test' || s.phase === 'done' ? hot('test', 'Play', key, 400, 475, 61) : key);
  }

  // Three separate sleeves share an axle. Pins wrap around the cylinder while
  // the ivory registration line stays fixed between the two ruby pointers.
  const bandCenters = [290, 400, 510];
  const indexY = 215;
  const markerOffset = [0, 40, -51, -28];
  // Uneven intervals keep each quarter-turn visibly different, even between
  // positions with a similar number of pins on the near half of the drum.
  const pinSteps = [0, 3, 7, 12];
  function cylinderBand(i, position) {
    const pins = repeat(8, col => {
      const px = (col < 4 ? -45 : -18) + col * 9;
      return repeat(4, row => {
        const step = (pinSteps[row] + col * 7 + i * 5 + position * 4) % 16;
        const angle = (step + .5) * Math.PI / 8;
        if (angle > Math.PI) return '';
        const py = n(-69 * Math.cos(angle));
        const projection = n(Math.cos(angle) * -4.7);
        const point = py + projection;
        return at(px, py,
          circle(1.7, 2.4, 3.9, '#54250886') +
          line(`M0 0v${projection}`, '#6b3b19', 5.2) +
          line(`M-1 0v${projection}`, '#d7bb78', 1.8)) +
          circle(px, n(point), 2.8, paint('rivet'), '#552b11', .85);
      });
    });
    const align = markerOffset[position], aligned = position === 0;
    const marker = circle(0, align + 1, 14.6, '#46220d', '#fbdb8d', 1.3) +
      circle(0, align, 12.3, edge, '#6d3410', 1.1) +
      circle(0, align, 9.6, paint(aligned ? 'enamel' : 'garnet'), '#fff6cc', 2.1) +
      (aligned ? path('M-6 0L-2 4L6 -4', 'none', '#fdf9dc', 2.7, 'stroke-linecap="round" stroke-linejoin="round"') :
        circle(-2.8, align - 3.2, 2.2, '#fff7b4'));
    return at(bandCenters[i], indexY,
      rect(-54, -75, 108, 150, 6, paint('drum'), '#381906', 1.85) +
      rect(-53, -74, 106, 148, 6, brushed) +
      repeat(2, j => {
        const side = j ? 1 : -1;
        return rect(side * 50 - 2, -74, 4, 148, 1, brass, '#774419', .8) +
          line(`M${side * 47} -71v142`, '#fff3b982', 1.35) +
          line(`M${side * 14} -71v142`, '#7a491e80', 1) +
          line(`M${side * 13} -71v142`, '#fff3b982', 1);
      }) +
      rect(-12.5, -72, 25, 144, 2, '#64351a22') +
      repeat(13, j => line(`M-4.5 ${n(67.5 * Math.sin((j - 6) * .23))}h9`, '#5b301090', 1.2)) +
      pins +
      line('M-54 0H54', '#472412', 6.7) +
      line('M-54 0H54', '#fff9d6', 3.2) +
      markerLineEnds() + marker);
  }

  function markerLineEnds() {
    return path('M-24 -6L-16 0L-24 6ZM24 -6L16 0L24 6Z', '#fff9d6', '#683617', .7);
  }

  function cylinder(s, hot) {
    const positions = s.phase === 'close' ? [0, 0, 0] : s.bands || [2, 3, 1];
    const sections = bandCenters.map((x, i) => {
      const pos = positions[i], art = cylinderBand(i, pos);
      const state = ['aligned', 'below the line', 'high above the line', 'above the line'][pos];
      return s.phase === 'fix' ?
        hot('p' + i, `Turn band ${i + 1}, ${state}`, art, x, indexY, 108, 150) : art;
    }).join('');
    return s.phase === 'fix' ? sections :
      hot('look0', 'Examine the music cylinder', sections, 400, indexY, 330, 150);
  }

  function cylinderSupports() {
    const endPlate = rect(214, 144, 24, 143, 5, brass, '#391e0f', 1.6) +
      repeat(22, i => {
        const y = n(215 - Math.cos((i + .5) * Math.PI / 22) * 70);
        return rect(217, y, 15, 2.55, .8, steel, '#603617', .65);
      }) +
      rect(194, 187, 24, 57, 7, brass, '#361a0c', 1.4) +
      rect(189, 166, 15, 98, 3, brass, '#4d280d', 1.5) +
      rect(183, 190, 25, 50, 5, gold, '#6a3b13') +
      stud(196, 179, 4.1) + stud(196, 251, 4.1) +
      path('M200 205L233 215L200 225Z', gold, '#411f0c', 1.6) +
      path('M202 209L225 215L202 221Z', '#fff3c8') +
      circle(196, 215, 8, paint('garnet'), '#ffdb91', 1.5);
    return rect(195, 201, 410, 28, 4, steel, '#1e120c', 2.2) +
      rect(233, 142, 338, 154, 9, '#2b160a') + endPlate +
      group('translate(800 0) scale(-1 1)', endPlate);
  }

  function steelComb() {
    // All tips face the cylinder. The slanting bridge sets their speaking lengths.
    const teeth = repeat(30, i => {
      const x = 245 + i * 10.37, h = n(76 - 1.05 * i);
      return at(n(x), 293,
        path(`M.2 0H8.9L9.5 ${h}H0Z`, paint('tooth'), '#202a29', .78) +
        line(`M2 3V${h - 3}`, '#fffee6b5', 1.1) +
        rect(.1, -.3, 9, 5, .8, silver, '#3f382b', .6) +
        rect(1.6, 6.3, 5.6, 2.5, .5, '#394846') +
        (i % 3 ? '' : line(`M1 ${h - 5}h7`, '#f6edce', 1.25)));
    });
    const bridge = 'M238 365L562 333V382Q562 393 552 393H247Q238 393 238 384Z';
    return rect(234, 295, 333, 102, 6, '#150f09', '#b57d3d', 1.5) +
      rect(240, 306, 320, 68, 3, '#202d2d') + teeth +
      path(bridge, paint('plate'), '#41230f', 2.3) + path(bridge, brushed) +
      line('M241 367L559 336M243 389H557', '#fff3bd', 1.8) +
      line('M241 371L559 340M243 386H557', '#854d26', 1.45) +
      repeat(4, i => {
        const x = 258 + 94 * i, y = 379 - i * 4.2;
        return circle(x, y, 9, gold, '#774016', 1.5) + bearing(x, y, 6.8) + stud(x, y, 3.7);
      }) + gleam(399, 371, 13, '#895122') + gleam(382, 373, 6, '#895122') + gleam(416, 369, 6, '#895122');
  }

  function swallow() {
    const ink = '#764827';
    const fold = (d, color) => path(d, color, ink, 1.05, 'stroke-linejoin="round"');
    // Back wing, forked tail, breast, beak and front wing are folded from a yellow ferry ticket.
    return at(400, 461,
      fold('M-5 -2L-30 -47L23 -22L48 -6Z', '#d09033') +
      fold('M-19 0L-89 -45L-16 -34L23 -6Z', '#ffdf74') +
      fold('M-89 -45L-22 -13L-5 1L-35 3Z', '#e4a43d') +
      line('M-78 -40L-23 -29L6 -5', '#fff2a4', 1.8) +
      fold('M-20 1L-99 -6L-57 8L-84 30L-17 13Z', '#f7be4f') +
      fold('M-98 -6L-30 3L-57 8Z', '#ffe582') +
      fold('M-80 28L-15 9L-9 4L-52 10Z', '#cb822c') +
      fold('M-40 3L61 -16L88 -6L60 -3L49 10L0 15Z', '#ffda61') +
      fold('M58 -15L88 -6L66 -6Z', '#fff6a2') +
      fold('M-42 4L56 -14L32 2L-4 12Z', '#ffeb91') +
      fold('M-16 10L28 46L42 15L46 -2Z', '#ffd46a') +
      fold('M-16 10L26 13L28 46Z', '#edaa3e') +
      fold('M26 13L46 -2L28 46Z', '#ffe694') +
      line('M-12 11L24 15L26 39M-53 6L51 -12', '#fff5a2', 1.6) +
      line('M-75 -39L-56 -17M-62 -40L-40 -12M-8 12L19 35M32 29L39 8', '#a6532b', 1.6,
        'stroke-dasharray="3 3"') +
      circle(59, -9, 2.25, '#633a20') +
      gleam(-30, -23, 10.5, '#7b3b20', -16) + gleam(14, 22, 10, '#7b3b20', 8),
      -3, cast);
  }

  function keepsake() {
    return rect(231, 405, 338, 108, 17, '#3a160c', '#ecc77d', 2) +
      rect(235, 409, 330, 100, 14, paint('velvet'), '#140c08', 3) +
      rect(240, 414, 320, 90, 12, 'none', '#af6450', .9, 'stroke-dasharray="3 4"') +
      repeat(2, i => at(i ? 532 : 268, 459, gleam(0, 0, 17, '#c38c55') +
        circle(0, -23, 1.85, '#c38c55') + circle(0, 23, 1.85, '#c38c55'))) +
      swallow();
  }

  function governor() {
    const wheel = circle(0, 1, 28, '#40200f', '#b58040', 1.5) +
      circle(0, 0, 26, gold, '#341a0e', 1.3) +
      circle(0, 0, 21, '#583417', '#ffe3a3', 1.4) +
      repeat(6, i => at(0, 0, rect(-2.2, -22, 4.4, 22, .9, gold), i * 60)) +
      bearing(0, 0, 9) + stud(0, 0, 3.6);
    const cradle = path('M177 288H210L219 301V378L203 392H177Z', paint('plate'), '#4c210b', 2.1) +
      rect(183, 302, 29, 61, 8, '#251309', '#f5cb6b', 1.5) +
      rect(193, 296, 8, 77, 3, steel, '#371f0f') +
      repeat(8, i => line(`M184 ${308 + i * 6}l24 7`, brass, 4)) +
      stud(195, 381, 5.4) + at(199, 426, wheel);
    return cradle + group('translate(800 0) scale(-1 1)', cradle);
  }

  function boxMovement(s, hot) {
    const base = rect(155, 67, 490, 463, 23, walnut, gold, 1.4) +
      rect(155, 67, 490, 463, 23, figure) +
      rect(167, 80, 466, 436, 20, '#34150e', '#e1a458', 2.1) +
      rect(172, 85, 456, 425, 17, '#4c2514', '#251008', 3.4) +
      rect(172, 85, 456, 425, 17, figure) +
      rect(204, 121, 392, 284, 28, '#32180a', '#120b09', 2) +
      rect(204, 117, 392, 284, 28, paint('plate'), '#e3b362', 1.7) +
      rect(204, 117, 392, 284, 28, brushed) +
      rect(213, 126, 374, 265, 22, '#40210e', '#7a4519', 2.6) +
      rect(219, 131, 362, 252, 19, '#1c100c', '#f8cc79') +
      repeat(2, side => {
        const x = side ? 477 : 238;
        return rect(x, 82, 85, 39, 3, gold, '#371b0c', 2) +
          rect(x - 3, 96, 91, 14, 3, brass, '#4d2911', 1.5) +
          repeat(5, i => line(`M${x + 6 + i * 18} 96v14`, '#3d240d', 1.3)) +
          stud(x + 13, 89, 3.5) + stud(x + 72, 89, 3.5);
      }) + compassStar(400, 101, 14) + gleam(375, 101, 7) + gleam(425, 101, 7) +
      cornerPlates() + governor() + cylinderSupports();
    return base + cylinder(s, hot) +
      hot('look1', 'Examine the steel comb', steelComb(), 400, 345, 335, 104) +
      hot('look2', 'Examine the folded paper swallow', keepsake(), 400, 459, 339, 110);
  }

  window.otherDevice = function (s, hot) {
    const music = s.job === 2;
    const exposed = ['inspect', 'fix', 'close'].includes(s.phase);
    const moving = s.phase === 'done' || s.phase === 'end';
    let body;
    if (exposed) {
      body = music ? boxMovement(s, hot) : deckMovement(s, hot);
    } else {
      body = music ? boxFront(s, hot, false) : deckFront(s, hot, false);
      if (s.phase === 'lift') body = hot('lift', 'Lift cover', body, 400, 304, 465, 410);
    }
    if (!benchMaterials.has(s.job)) benchMaterials.set(s.job, materials(music, false));
    const patina = rect(150, 62, 500, 473, 24, paint('flecks'), 'none', 0, 'pointer-events="none"');
    const svg = benchMaterials.get(s.job) + (moving ? animations : '') + shadow +
      (music ? boxShell() : deckShell()) + body + patina;
    return svg.replaceAll('shd-', music ? 'shd-box-' : 'shd-deck-');
  };

  window.otherCover = function (job) {
    if (trayCovers.has(job)) return trayCovers.get(job);
    const music = job === 2, s = { job, phase: 'open' };
    const face = music ? boxFront(s, null, true) : deckFront(s, null, true);
    const holes = bearing(172, 100, 15) + bearing(628, 508, 15);
    // Standalone IDs keep the miniature independent of the movement on the bench.
    const art = (materials(music, true) + face + holes).replaceAll('shd-', 'shd-tray-' + job + '-');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="137 49 526 507" aria-hidden="true">${art}</svg>`;
    trayCovers.set(job, svg);
    return svg;
  };
})();

// Backstage • two- and three-ink gig prints, record jackets and the road crew.
// Everything needed by a print travels with its SVG, including the display face.
(function () {
  'use strict';

  let serial = 0;
  const ink = '#161717';
  const stock = '#f5e6bf';
  const red = '#fa481d';
  const lime = '#d7fa39';
  const palettes = {
    // Stock, key, large colour plate, small colour plate.
    basement: [
      [stock, ink, red, lime], ['#f9e9c5', '#1b1624', '#9564ec', '#ff562c'],
      ['#f3d9ac', '#191b17', '#d2f03d', '#f14522'], ['#efdfe0', '#1a192a', '#f8442c', '#ceadff'],
      ['#f5e8ca', '#1e142c', '#ff682f', '#b69bff'], ['#f4ebb9', '#1d1830', '#9966eb', '#dffa47'],
      ['#f2cd88', '#1a1618', '#e93517', '#fff2b0'], ['#f5e2c1', '#1a1820', '#d4f542', '#ff502a']
    ],
    coast: [
      ['#faeabb', '#0a2728', '#ff6339', '#58d9ba'], ['#e7f2ce', '#102237', '#42c39e', '#fc5536'],
      ['#f7e4c4', '#0e2732', '#4eb8d4', '#fc5028'], ['#fff0c9', '#15243c', '#ff624a', '#59dbcf'],
      ['#f7dbac', '#151c47', '#fc5a35', '#c4f968'], ['#ebf3cf', '#132836', '#59c9ad', '#ff8b38'],
      ['#f2eab8', '#181a32', '#9d8bdc', '#ff653a'], ['#ebf0ce', '#102127', '#ff713b', '#c7fa59']
    ],
    downtown: [
      ['#f3e8cd', '#1d1730', '#a079fa', '#f9532e'], ['#f9e4ca', '#1c1720', '#ff6038', '#d0f149'],
      ['#f5e0dc', '#161226', '#ae8afc', '#ff593b'], ['#f0d7e7', '#201634', '#e74b7d', '#e3fa5c'],
      ['#eee5d9', '#151720', '#c9f63c', '#9e7cec'], ['#f0dec7', '#1d1628', '#fc4d32', '#b39bff'],
      ['#f5e3b9', '#1a162f', '#9666ed', '#c5fb5a'], ['#f6dfd9', '#191626', '#ac80fe', '#d8ff3b']
    ]
  };

  function clean(value, fallback) {
    const text = String(value == null ? '' : value)
      .replace(/[\u0000-\u001f\u007f\ufffe\uffff]/g, ' ').trim();
    return text || fallback;
  }
  function escape(value) {
    return String(value).replace(/[&<>"']/g, ch =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]);
  }
  function options(input) {
    const obj = input || {};
    const scene = Object.prototype.hasOwnProperty.call(palettes, obj.scene) ? obj.scene : 'basement';
    const gig = Math.max(1, Math.min(8, Math.floor(Number(obj.gig) || 1)));
    const v = obj.variant == null ? gig - 1 : Number(obj.variant) & 7;
    const [paper, black, pop, accent] = palettes[scene][v];
    return {
      id: 'backstage-print-' + (++serial) + '-',
      band: clean(obj.band, 'Velvet Static'), venue: clean(obj.venue, 'The Spillway'),
      date: clean(obj.date, 'FRI 12 SEP'), title: clean(obj.title, 'After Hours'),
      grade: clean(obj.grade, ''), gig, scene, v, paper, black, pop, accent
    };
  }

  const round = n => Math.round(n * 100) / 100;
  const pad = n => String(n).padStart(2, '0');
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const tag = (name, attrs, body) => '<' + name + ' ' + attrs +
    (body == null ? '/>' : '>' + body + '</' + name + '>');
  const path = (d, fill, extra = '') => tag('path', 'd="' + d + '" fill="' + fill + '" ' + extra);
  const line = (d, color, w = 1, extra = '') =>
    path(d, 'none', 'stroke="' + color + '" stroke-width="' + w + '" ' + extra);
  const rect = (x, y, w, h, color, extra = '') => tag('rect',
    'x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + color + '" ' + extra);
  const circle = (x, y, r, color, extra = '') => tag('circle',
    'cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" ' + extra);
  const group = (transform, body, extra = '') => tag('g', 'transform="' + transform + '" ' + extra, body);
  const at = (x, y, s, body) => group('translate(' + x + ' ' + y + ') scale(' + s + ')', body);
  const reflect = body => body + group('translate(600 0) scale(-1 1)', body);
  const border = (color, w) => 'stroke="' + color + '" stroke-width="' + w + '"';
  const url = (o, key) => 'url(#' + o.id + key + ')';
  const clipped = (o, key, body) => tag('g', 'clip-path="' + url(o, key) + '"', body);

  // Narrow, uneven wood type, drawn on a 100-unit cap height. Widths include
  // the overshoot, but leave the space between neighbouring sorts to the setter.
  const face = {
    A: [68, 'M0 100L12 1L54 0L68 100H44L42 82H25L23 100ZM27 64H40L33 17Z'],
    B: [65, 'M1 0H43Q62 0 62 17V35Q62 45 52 48Q65 51 65 64V82Q65 100 44 100H0ZM25 17V40H32Q39 40 39 34V22Q39 17 33 17ZM25 57V83H33Q40 83 40 77V63Q40 57 33 57Z'],
    C: [64, 'M63 40H38V24Q38 16 32 16Q25 16 25 24V76Q25 84 32 84Q39 84 39 76V58L64 57V78Q64 101 33 101Q0 101 0 80V22Q0 -1 32 -1Q63 -1 63 21Z'],
    D: [65, 'M1 0H35Q65 0 65 23V76Q65 100 35 100H0ZM26 18V82H31Q40 82 40 74V26Q40 18 31 18Z'],
    E: [55, 'M1 0H55V19H25V39H51V58H25V81H55V100H0Z'],
    F: [55, 'M0 0H55L54 20H25V42H50V61H25V100H0Z'],
    G: [66, 'M65 35H40V23Q40 16 33 16T26 23V77Q26 84 33 84T40 77V62H32V45H65V100H51L48 94Q44 101 26 101Q0 101 0 79V22Q0 -1 33 -1Q65 -1 65 22Z'],
    H: [66, 'M0 0H25V39H41V0H66L65 100H41V59H25V100H0Z'],
    I: [26, 'M0 0H26L25 100H0Z'],
    J: [56, 'M31 0H56V78Q56 101 27 101Q0 101 0 82V58H19V78Q19 84 25 84T31 78Z'],
    K: [69, 'M0 0H25V41L43 0H68L47 45L69 100H42L29 62L25 71V100H0Z'],
    L: [53, 'M1 0H26L25 80H53V100H0Z'],
    M: [84, 'M0 100L1 0H33L42 53L51 0H84V100H62L63 41L52 100H32L21 42L22 100Z'],
    N: [68, 'M0 0H26L46 55L44 0H68V100H43L22 44L24 100H0Z'],
    O: [66, 'M33 -1Q66 -1 66 23V77Q66 101 33 101Q0 101 0 78V22Q0 -1 33 -1ZM33 16Q26 16 26 23V77Q26 84 33 84T40 77V23Q40 16 33 16Z'],
    P: [63, 'M1 0H40Q63 0 63 19V43Q63 63 41 63H25V100H0ZM25 17V46H32Q39 46 39 39V24Q39 17 32 17Z'],
    Q: [70, 'M33 -1Q66 -1 66 22V78L64 87L70 96L55 103L49 98L33 101Q0 101 0 78V22Q0 -1 33 -1ZM33 16Q25 16 25 23V77Q25 85 34 83L30 75L41 69V23Q41 16 33 16Z'],
    R: [66, 'M0 0H41Q64 0 64 18V35Q64 49 51 51Q64 54 64 68V88L66 100H41L39 89V67Q39 60 32 60H25V100H0ZM25 17V43H32Q39 43 39 36V23Q39 17 32 17Z'],
    S: [63, 'M62 32H38V22Q38 16 32 16T25 22Q24 31 34 37L50 47Q63 55 63 70V79Q63 101 31 101Q0 101 0 80V66H25V77Q25 84 32 84T39 77Q40 68 29 61L13 51Q0 43 0 29V21Q0 -1 31 -1Q62 -1 62 19Z'],
    T: [62, 'M0 0H62V20H44L43 100H18V20H0Z'],
    U: [65, 'M0 0H25V76Q25 84 32 84T40 76V0H65V78Q65 101 32 101Q0 101 0 78Z'],
    V: [68, 'M0 0H26L34 76L43 0H68L52 100H15Z'],
    W: [90, 'M0 0H23L29 63L35 0H56L62 63L68 0H90L79 100H51L45 47L39 100H11Z'],
    X: [67, 'M0 0H26L34 32L42 0H67L50 48L67 100H41L33 67L25 100H0L17 48Z'],
    Y: [68, 'M0 0H26L34 39L43 0H68L47 63V100H21V63Z'],
    Z: [59, 'M1 0H59V17L27 81H59V100H0V83L32 19H1Z'],
    '0': [62, 'M31 -1Q62 -1 62 24V76Q62 101 31 101Q0 101 0 76V24Q0 -1 31 -1ZM31 16Q23 16 23 25V75Q23 84 31 84T39 75V25Q39 16 31 16Z'],
    '1': [39, 'M0 12L19 0H39V100H15V27L0 32Z'],
    '2': [60, 'M0 38V21Q0 -1 30 -1T60 21V31Q60 46 42 61Q26 75 25 81H60V100H0V86Q0 69 21 51Q37 37 37 28V22Q37 16 30 16T23 23V38Z'],
    '3': [60, 'M0 31V21Q0 -1 30 -1T59 19V34Q59 45 47 48Q60 51 60 64V80Q60 101 29 101Q0 101 0 81V66H23V78Q23 84 30 84T37 77V64Q37 57 28 57H18V40H29Q36 40 36 33V22Q36 16 30 16Q23 16 23 22V31Z'],
    '4': [64, 'M0 62L22 0H55V61H64V80H55V100H32V80H0ZM17 61H33V17Z'],
    '5': [60, 'M2 0H58V18H23L22 39Q27 33 39 33Q60 33 60 52V79Q60 101 30 101T0 80V68H23V77Q23 84 30 84T37 77V56Q37 49 30 49Q23 49 23 58H1Z'],
    '6': [61, 'M60 29H37V22Q37 16 30 16T23 23V43Q30 36 41 36Q61 36 61 55V79Q61 101 30 101Q0 101 0 79V22Q0 -1 30 -1T60 20ZM30 52Q23 52 23 59V78Q23 84 30 84T38 78V59Q38 52 30 52Z'],
    '7': [58, 'M0 0H58V17Q35 65 34 100H9Q12 56 34 19H0Z'],
    '8': [61, 'M30 -1Q60 -1 60 18V33Q60 43 50 48Q61 53 61 65V80Q61 101 30 101T0 80V65Q0 53 11 48Q1 44 1 32V18Q1 -1 30 -1ZM30 15Q24 15 24 22V34Q24 40 30 40T37 34V22Q37 15 30 15ZM30 57Q23 57 23 64V78Q23 85 30 85T38 78V64Q38 57 30 57Z'],
    '9': [61, 'M0 71H23V78Q23 84 30 84T38 77V57Q31 64 20 64Q0 64 0 45V21Q0 -1 30 -1Q61 -1 61 21V78Q61 101 30 101T0 80ZM30 48Q38 48 38 41V22Q38 16 30 16T23 22V41Q23 48 30 48Z'],
    '!': [27, 'M0 0H27L23 70H4ZM1 78H26V100H1Z'],
    '&': [76, 'M68 48L60 71L76 100H52L47 92Q38 101 25 101Q0 101 0 76Q0 59 15 48Q4 35 4 22Q4 -1 30 -1T56 20Q56 33 40 49L47 59L51 48ZM29 35Q39 25 36 18Q30 11 24 19Q22 26 29 35ZM25 62Q14 79 25 84Q32 86 37 78Z'],
    '-': [38, 'M0 44H38V61H0Z'], '.': [22, 'M0 78H22V100H0Z'],
    "'": [19, 'M0 0H19L12 30H0Z'], '/': [49, 'M30 0H49L19 100H0Z'],
    '+': [58, 'M20 21H38V42H58V60H38V81H20V60H0V42H20Z'],
    ' ': [22, '']
  };

  function caption(value, x, y, width, size, color, weight = 800) {
    return tag('text', 'x="' + x + '" y="' + y + '" textLength="' + width +
      '" lengthAdjust="spacingAndGlyphs" font-family="sans-serif" font-weight="' +
      weight + '" font-size="' + size + '" fill="' + color + '"', escape(value));
  }
  function type(value, x, y, width, height, color, lean = 0, gap = 5) {
    const letters = Array.from(value.toUpperCase().replace(/’/g, "'"));
    if (letters.length > 42 || letters.some(ch => !face[ch])) {
      return caption(value, x, y + height * 0.96, width, height * 1.27, color, 900);
    }
    let advance = 0;
    const shapes = letters.map(ch => {
      const [w, d] = face[ch];
      const sort = d && tag('path', 'transform="translate(' + advance + ' 0)" d="' + d + '"');
      advance += w + gap;
      return sort;
    }).join('');
    const slant = Math.min(lean, width / 8);
    return group('matrix(' + ((width - slant) / Math.max(1, advance - gap)) +
      ' 0 ' + (-slant / 100) + ' ' + (height / 100) + ' ' + (x + slant) + ' ' + y + ')',
      shapes, 'fill="' + color + '" fill-rule="evenodd" aria-label="' + escape(value) + '"');
  }

  // The screens are small repeat tiles. Keep the image free of raster filters
  // so a wall of eight different bills stays inexpensive to paint.
  function random(seed) {
    let state = seed;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }
  function definitions(o) {
    const r = random(731 + o.v);
    const tile = (key, w, h, body) => tag('pattern', 'id="' + o.id + key +
      '" patternUnits="userSpaceOnUse" width="' + w + '" height="' + h + '"', body);
    const grit = (n, color) => path(many(n, i => {
      const x = Math.floor(r() * 127), y = Math.floor(r() * 139);
      const size = i % 9 === 0 ? 2 : 1;
      return 'M' + x + ' ' + y + 'l' + (i % 7 === 0 ? 5 : size) +
        ' -0.5l-' + size + ' ' + size + 'h-' + size + 'Z';
    }), color);
    return tag('defs', '', tile('dot', 6, 6, circle(1.5, 1.5, 1.22, o.black) +
      circle(4.5, 4.5, 1.22, o.black)) +
      tile('cut', 8, 8, line('M-1 1L1 -1M-1 9L9 -1M7 9L9 7', o.black, 2)) +
      tile('wear', 127, 139, grit(120, o.paper) + grit(64, o.black) +
        path('M7 43l9 -2l4 1zM80 99l-20 1l14 -2zM18 127l6 -1l13 .2zM45 3l2 9l-2 -2z', o.paper)) +
      tag('clipPath', 'id="' + o.id + 'panel"', rect(0, 0, 600, 480, 'white')));
  }
  function print(o, w, h, label, content, wear = 0.38) {
    return tag('svg', 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h +
      '" role="img" aria-labelledby="' + o.id + 'title" overflow="hidden"',
      tag('title', 'id="' + o.id + 'title"', escape(label)) + definitions(o) +
      rect(0, 0, w, h, o.paper) + content +
      rect(0, 0, w, h, url(o, 'wear'), 'opacity="' + wear + '" pointer-events="none"'));
  }
  // Larger flecks occur in little banks where the squeegee skipped. A single
  // compound path breaks up the big solid letters without softening the edges.
  function dryInk(o, y, h, color) {
    const r = random(1099 + 31 * o.v + o.gig);
    const chips = many(24, () => {
      const x = Math.floor(r() * 546) + 10;
      const top = Math.floor(r() * (h - 8)) + y;
      return many(5, i => {
        const w = i === 0 ? 9 + Math.floor(r() * 22) : 1 + Math.floor(r() * 6);
        const left = x + Math.floor(r() * 22), row = top + Math.floor(r() * 9);
        return 'M' + left + ' ' + row + 'l' + w + ' -1l-' + Math.ceil(w * 0.43) +
          ' 1.5l-' + Math.ceil(w * 0.67) + ' 0.5Z';
      });
    });
    return path(chips, color, 'opacity=".64"');
  }
  function spark(x, y, radius, color) {
    return at(x, y, radius / 20, path('M0 -23Q1 -2 19 0Q2 1 0 23Q-1 2 -19 0Q-2 -1 0 -23Z', color));
  }
  function rays(x, y, count, inner, outer, spread, color, angle = 0) {
    const step = 2 * Math.PI / count;
    const pt = (a, r) => round(x + Math.cos(a) * r) + ' ' + round(y + Math.sin(a) * r);
    return path(many(count, i => {
      const a = i * step + angle;
      const h = typeof outer === 'function' ? outer(i) : outer;
      return 'M' + pt(a, inner) + 'L' + pt(a - step * spread, h) + 'L' +
        pt(a + step * spread, h) + 'Z';
    }), color);
  }
  function flight(x, y, size, color) {
    return at(x, y, size, path('M-21 -4Q-7 -5 0 1Q7 -9 22 -10Q7 -5 1 7Q-8 -1 -21 -4Z', color));
  }
  function cables(color) {
    return path('M22 384L34 168L41 167L37 384ZM9 181L69 184L70 191L9 187Z' +
      'M15 171H21V182H15ZM54 174H61V185H54ZM46 200L67 202V207L46 206Z' +
      'M532 389L540 241L545 239L543 389ZM520 254L563 253L564 258L520 259Z' +
      'M523 246H528V255H523ZM553 246H558V255H553Z', color) +
      line('M-10 139Q3 167 18 174Q96 256 205 227M-6 153Q21 178 58 177Q121 267 234 262' +
        'M63 202Q102 262 187 265M39 195L62 188M544 270L557 257' +
        'M554 251Q588 245 619 212M526 251Q463 291 404 290M526 252Q560 246 610 187', color, 2.4) +
      line('M-4 124Q24 179 60 180Q149 263 249 221M551 253Q599 231 622 192', color, 1);
  }
  function mills(o) {
    const k = o.black;
    return path('M-9 425V310H25V321H55V303H79V320H98V287L117 276V292L142 281V315H158V306H189V372' +
      'H400V334L425 323V339L456 321V338L485 325V312H529V299H549V319H572V293L609 282V425Z' +
      'M55 321L59 247H70L75 320ZM82 320L88 221H100L106 320ZM477 337L483 273H492L497 337Z' +
      'M560 349L568 209H581L587 352ZM548 324L550 266H559L560 324Z', k) +
      path('M59 255H71V261H59ZM58 267H72V272H58ZM87 231H101V238H87ZM86 245H102V251H86Z' +
        'M567 222H582V230H567ZM566 236H583V244H566Z', o.pop) +
      path('M89 215Q81 213 77 207Q62 211 54 200Q32 199 31 189L-4 185V164Q16 165 27 177Q43 171 51 185Q75 183 79 197Q101 201 98 215Z' +
        'M564 202Q549 203 540 192Q515 196 510 183Q489 182 475 169Q495 176 506 171Q527 166 539 179Q571 169 578 202Z',
      url(o, 'dot')) +
      path(many(10, i => 'M' + (3 + 14 * i) + ' 335h8v6h-8ZM' + (455 + 15 * i) + ' 350h9v5h-9Z'), o.paper);
  }
  function blocks(o) {
    const r = random(o.v + 71);
    let buildings = '', lights = '', aerials = '';
    for (let x = -6; x < 600;) {
      const w = Math.floor(r() * 27) + 16;
      const y = Math.floor(196 + 115 * r() + 116 * (1 - Math.abs(x - 300) / 300));
      buildings += 'M' + x + ' 430V' + y + 'h6v-8h' + (w - 12) + 'v8h6V430Z';
      if (r() < 0.5) aerials += 'M' + (x + 8) + ' ' + y + 'v-' + (20 + Math.floor(29 * r()));
      for (let j = 0; j < w - 9; j += 8) {
        for (let h = y + 6; h < 389; h += 14) {
          if (r() < 0.38) lights += 'M' + (x + j + 4) + ' ' + h + 'h4v7h-4Z';
        }
      }
      x += w - 1;
    }
    return path(buildings, o.black) + line(aerials, o.black, 2) + path(lights, o.accent);
  }
  function coast(o) {
    const k = o.black;
    return path('M-5 259L19 313L56 322L87 351L118 345L149 369L208 386V414H-5Z' +
      'M392 416V392L449 365L481 365L500 342L533 337L552 302L582 297L610 262V416Z', k) +
      path('M58 348L72 227H97L113 356ZM65 228V219H104V228ZM65 197L84 181L104 197Z', k) +
      rect(72, 198, 25, 21, o.accent, border(k, 4)) +
      path('M73 234H91L65 272ZM67 290L97 248L99 277L64 324ZM65 340L100 297L103 328L89 344Z', o.paper) +
      line('M84 181V166M62 218V210H107V224M84 218V199', k, 2.5) +
      path('M97 205L222 178V228L97 211Z', url(o, 'cut')) +
      line('M3 296L23 332L58 347M497 372L537 351L560 318L595 304M19 362L56 372L78 389M549 377L595 342', o.paper, 3) +
      flight(481, 276, 0.8, k) + flight(514, 249, 0.5, k);
  }
  function bridge(o) {
    const k = o.black;
    const truss = many(11, i => 'M' + (i * 57) + ' 373l28 -32l29 32');
    return path('M0 371H600V380H0ZM0 337H600V343H0Z' +
      'M63 380H92L87 418H67ZM497 380H528L522 421H503ZM176 378H195V411H176ZM404 378H424V411H404Z', k) +
      line(truss, k, 5) + line('M0 334H600M0 383H600', o.paper, 1.6) +
      line('M0 329H600M0 333H600' + many(31, i => 'M' + (i * 20) + ' 338v-9'), k, 1.8);
  }
  function river(o, light) {
    const r = random(97 * o.v + 2);
    const glints = many(65, () => {
      const x = Math.round(r() * 600), y = Math.round(403 + r() * 75);
      const w = Math.floor(4 + 66 * r());
      return 'M' + x + ' ' + y + 'l' + w + ' -1l-' + (w * 0.7) + ' 3Z';
    });
    return path('M0 397L44 394L81 399L109 397L144 402L196 397L254 399L302 395L351 399L460 396L489 400L540 394L600 397V480H0Z', o.black) +
      path('M113 403L452 400L375 405L436 408L171 410L216 406ZM191 416L391 412L344 418L388 419L209 422L247 417Z' +
        'M228 426L361 423L323 431L349 433L237 437L274 432ZM231 444L348 442L264 447L334 448L312 453L253 450ZM262 462L330 460L278 466Z', o.pop) +
      path(glints, light, 'opacity=".75"');
  }
  function skyline(o, light) {
    const land = o.scene === 'coast' ? coast(o) : o.scene === 'downtown' ? blocks(o) : mills(o);
    return land + (o.scene === 'coast' ? '' : bridge(o)) + river(o, light);
  }

  // The Spillway. Cut the negative shapes out of a single black silhouette.
  function panther(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const edge = 'M301 78L279 68L283 78L251 69L256 79L226 82Q176 34 110 20' +
      'Q106 69 137 151L119 135L128 175L111 166L121 208L96 227L113 229L93 259' +
      'L126 254L110 281L142 273L131 300L159 291L169 321L177 311L196 346' +
      'L202 336Q216 388 258 414L255 404L288 425L286 417L301 426';
    const ear = 'M125 39Q186 55 215 92L196 86L210 105L184 94L194 120L174 108' +
      'L181 133L165 117L167 143Q141 105 125 39Z';
    const brow = 'M158 134Q187 119 229 144L214 125Q246 139 273 175' +
      'L236 152L259 176Q207 140 158 134Z';
    const eye = 'M163 157Q220 152 269 193Q192 205 163 157Z';
    const blaze = 'M38 52L112 134L85 131L152 207L53 125L83 127Z';
    const cheek = 'M135 210L183 197L162 212L213 199L183 218L235 205L211 226' +
      'L175 228L203 211L157 224L164 215Z';
    const muzzle = 'M191 264Q220 222 261 238L249 226Q279 230 291 254' +
      'Q268 284 219 263L234 276Q200 273 205 249Z';
    const jaw = 'M221 268Q245 297 300 264Q355 297 379 268' +
      'Q363 395 300 399Q237 395 221 268Z';
    const fang = 'M224 266L251 275Q245 303 263 337Q230 326 224 266Z';
    const tongue = 'M264 371Q253 343 269 337Q280 323 300 340Q327 321 338 344' +
      'Q346 357 333 376Q303 401 264 371Z';
    const whisker = 'M223 246Q170 221 48 244Q157 215 223 246Z' +
      'M232 254Q142 244 55 297Q127 242 232 254Z' +
      'M220 261Q162 274 98 344Q155 271 220 261Z' +
      'M245 257Q174 283 143 364Q169 282 245 257Z';
    return reflect(path(blaze, a, border(k, 4)) +
      path('M60 164L104 206L67 193L86 189ZM164 17L213 30L207 39L249 53L190 47L197 39Z', k)) +
      reflect(line(edge, p, 10, 'stroke-linejoin="round"')) +
      reflect(path(edge, k) + path(ear, b) +
        path('M137 51L169 103L150 85L162 122Q141 85 137 51ZM164 62L197 96L176 83L181 101Z', p) +
        path('M145 58L187 101L167 91L171 106Z', k) +
        path('M208 109L247 92L236 105L269 89L247 115L252 107L225 120L235 105Z' +
          'M272 109L294 135L282 128L294 166ZM184 131L168 121L181 122L164 99L205 133Z', b) +
        path(brow, p) + path(eye, a) +
        path('M187 170Q215 187 239 186L261 191Q203 198 187 170Z', p) +
        path('M213 161Q230 169 225 193Q206 184 213 161Z', k) +
        circle(219, 171, 3.2, p) +
        path('M128 183L143 193L146 180L165 198L147 193L147 201ZM150 151L165 174L153 169L171 186L147 174L152 175Z' +
          'M265 184L286 193L272 195L278 203L243 210L267 198L233 201Z', p) +
        path(cheek, b) + path('M134 235L162 230L139 241L154 238L123 262L135 244L121 246Z', p) +
        path('M159 261L169 243L169 273L185 259L176 290L170 277L152 288Z' +
          'M186 287Q206 322 224 324L212 314L222 317L212 298L227 311L211 276L215 300Z', b) +
        path('M231 350L242 357L239 350Q247 365 260 377L238 366L249 381Z' +
          'M261 390Q290 407 300 401V413Z', p)) +
      path(jaw, b) +
      path('M237 273Q271 299 300 274Q329 299 363 273L340 340L330 366H270L249 332Z', k) +
      path('M271 309Q292 292 300 298Q308 292 330 309L307 305L300 322L291 305Z', b) +
      path(tongue, b) +
      path('M267 349Q275 332 294 344Z M306 344Q324 334 330 349Z' +
        'M269 365L285 378L275 366L296 384Z', p) +
      path('M285 341Q302 346 300 372L307 343L300 340Z', k) +
      reflect(path('M255 279L267 299L275 278L283 292L291 273L300 284V262H261Z', p) +
        path(fang, p, border(k, 3)) + path('M229 272L241 277L245 308Z', a) +
        path('M250 329Q252 364 270 381L275 366L287 384L293 373L300 387V395Q258 387 250 329Z', p) +
        path(muzzle, p) + path('M214 250Q230 238 251 241L235 244L241 250L226 247Z', k) +
        path('M227 263L251 261L281 251L268 262L241 268Z', b) +
        circle(256, 248, 4, k) + circle(245, 255, 3, k) + circle(266, 255, 2.8, k) +
        path(whisker, p, border(k, 1.4)) + path(whisker, p)) +
      path('M254 219Q300 203 346 219L338 237L300 261L262 237Z', k) +
      path('M262 219Q300 211 338 219L324 230L316 228L300 244L284 228L276 230Z', b) +
      path('M270 220Q298 215 325 219L296 224L283 221Z', p) +
      line('M300 243V268', k, 6);
  }

  // A second plate for the late show, with hand-cut eyespots and a skull thorax.
  function moth(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const fore = 'M294 206C243 129 196 70 37 63Q18 61 24 95L46 158Q49 182 67 178' +
      'Q75 202 92 198Q104 230 123 217Q138 239 155 226Q191 256 260 243Z';
    const lower = 'M277 217Q145 197 102 262Q79 319 141 357Q172 380 194 365Q227 378 235 348' +
      'Q247 343 254 320Q283 312 282 264Z';
    const tail = 'M166 315Q161 356 120 415Q172 398 205 337Z';
    const cell = 'M259 204Q191 129 52 84Q140 147 259 204Z';
    const arc = 'M149 107Q185 119 191 152Q194 177 165 176Q126 165 132 131Q133 116 149 107Z';
    const antenna = 'M294 177Q280 91 216 55Q279 66 300 170Z';
    return reflect(
      path(tail, k, border(p, 4)) +
      path('M175 346Q160 388 134 404L186 350Z', a) +
      path(lower, k, border(p, 5)) +
      path('M249 245Q177 208 117 264Q108 320 157 346Q206 367 235 319L259 264Z', a) +
      path('M248 240L129 272L131 283L237 258L146 324L170 334L259 256L195 345L213 339L269 267Z', k) +
      circle(179, 287, 40, k) + circle(179, 287, 30, p) + circle(179, 287, 23, b) +
      circle(179, 287, 16, k) + spark(177, 285, 10, p) +
      path('M116 289L105 296L113 307ZM124 315L116 322L130 331ZM139 334L134 340L150 349Z' +
        'M164 350L174 361L182 355ZM202 349L211 355L224 338Z', p) +
      path(fore, k, border(p, 5)) +
      path('M259 188Q194 90 44 78Q184 115 259 188Z' +
        'M253 221L71 158Q153 212 253 221ZM225 227Q189 233 150 211L172 229Z', a) +
      path(cell, p) + path(arc, k) +
      path('M56 93Q136 162 236 207Q151 184 76 139Z', b) +
      path('M86 147L98 159L106 155L121 175L132 169L150 191L167 189L201 205L134 185Z', p) +
      path('M68 151L43 99L46 121L56 153L60 145ZM82 172L99 178L94 188ZM109 190L125 196L120 206Z' +
        'M132 202L147 207L144 215ZM51 86L66 104L54 100Z', p) +
      group('rotate(37 156 143)', circle(156, 143, 28, k) + circle(156, 143, 21, a) +
        path('M144 145Q154 121 171 142Q159 165 144 145Z', k) + circle(158, 142, 4, p)) +
      line('M278 203Q212 120 190 118M262 240Q171 222 123 243M262 251Q234 320 225 329', p, 2) +
      path(antenna, k, border(p, 2)) +
      line('M234 69L235 56M243 76L245 60M251 84L254 67M260 92L263 76M269 103L273 86M276 115L283 99M283 128L290 116', k, 4)
    ) +
      path('M271 253Q242 336 300 396Q358 336 329 253Z', k, border(p, 4)) +
      path(many(5, i => 'M' + (272 + i * 3) + ' ' + (302 + i * 15) + 'q' + (28 - i * 3) +
        ' 11 ' + (56 - i * 6) + ' 0q-' + (28 - i * 3) + ' 25 -' + (56 - i * 6) + ' 0Z'), a) +
      circle(300, 180, 33, k, border(p, 4)) +
      reflect(circle(282, 176, 8, a) + path('M296 153L292 140L277 124L291 145Z', k)) +
      path('M300 184C226 183 232 243 247 254L244 268L270 277L275 300L300 309L325 300L330 277L356 268L353 254C368 243 374 183 300 184Z',
        p, border(k, 7)) +
      reflect(path('M256 234Q259 219 289 230Q301 261 271 260Q255 259 256 234Z', k) +
        path('M266 218L252 231L254 216L281 198L263 216Z M253 262L274 267L269 273Z', k) +
        circle(277, 244, 5, b) + line('M278 282L280 299M288 284L290 303', k, 3)) +
      path('M300 252L310 273L300 269L290 273Z', k) +
      line('M300 282V306M274 288Q300 295 326 288', k, 3) +
      spark(300, 208, 12, b);
  }

  function microphone(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const bolt = 'M34 137L147 164L104 184L189 209L61 201L108 169Z';
    const stem = 'M279 305H321V450H279Z';
    const voice = 'M196 126Q196 52 300 52Q404 52 404 126V226Q404 296 300 296Q196 296 196 226Z';
    const housing = 'M160 177H187V238Q187 301 300 312Q413 301 413 238V177H440V242Q439 337 300 344Q161 337 160 242Z';
    const vents = many(5, i => {
      const y = 124 + i * 27;
      return 'M209 ' + y + 'q26 7 72 8v17q-42 0 -72 -8Z';
    });
    const cord = 'M303 296C286 460 69 432 80 350C92 266 179 315 164 364C138 455 216 483 473 417Q568 392 628 474';
    return reflect(path(bolt, a, border(k, 4)) + path('M82 242L163 230L113 254L122 277L67 301L96 265Z', k) +
      spark(110, 97, 21, k) + spark(49, 224, 9, a)) +
      line(cord, p, 20) + line(cord, k, 14) +
      group('rotate(-16 300 229)',
        path(stem, k, border(p, 4)) + rect(294, 338, 7, 111, p) +
        rect(263, 332, 74, 31, k, 'rx="5" ' + border(p, 3)) +
        rect(268, 344, 64, 6, b) +
        path(housing, k, border(p, 5)) +
        line('M169 186V237Q167 319 300 334Q431 318 431 239V186', p, 4) +
        path(voice, k, border(p, 6)) +
        path('M202 123Q202 61 300 61Q398 61 398 123V221Q398 286 300 286Q202 286 202 221Z', p) +
        path('M246 75Q194 104 212 239Q229 278 300 284L311 284Q279 224 307 63Z', url(o, 'dot')) +
        reflect(path('M209 120Q216 86 269 75Q249 85 245 126ZM252 126Q260 79 284 71L282 128Z' +
          'M220 251L255 257L266 275Q235 269 220 251ZM265 258L284 260L286 277L275 276Z', k) +
          path(vents, k) +
          path('M214 135L252 144L214 141ZM214 162L254 171L214 168ZM214 189L260 198L214 195ZM214 217L253 225L214 222Z', b) +
          rect(153, 182, 38, 39, k, 'rx="6" ' + border(p, 4)) +
          rect(161, 188, 9, 27, a) + line('M179 187V216', p, 2)) +
        path('M290 68H310V278H290Z', k) +
        line('M296 74V269', p, 3) +
        circle(300, 190, 31, k, border(p, 5)) +
        path('M304 166L283 193H297L291 216L318 183H303Z', a) +
        spark(369, 97, 28, p));
  }

  // River bird, a profile in long knife strokes. The long back feathers
  // overlap from the tips towards the shoulder.
  function heron(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const wing = 'M266 264Q161 220 55 61L101 81L86 46L145 87L130 35Q205 80 238 124' +
      'L203 29Q294 100 311 204L326 262Z';
    const neck = 'M129 299Q197 274 236 248Q293 207 378 235' +
      'C443 266 483 247 416 197Q338 145 379 99Q400 74 436 91L462 111L435 139' +
      'C395 131 419 154 464 186Q532 239 483 281Q455 303 392 295Q337 296 288 319' +
      'Q233 337 190 321L144 329L166 308Z';
    const feathers = [
      [49, 72, 179, 166], [35, 101, 193, 184], [28, 137, 200, 201], [36, 173, 209, 214],
      [43, 210, 218, 228], [61, 242, 219, 242], [81, 268, 233, 253]
    ].map(([x, y, x1, y1]) =>
      path('M286 255Q' + x1 + ' ' + (y1 - 20) + ' ' + x + ' ' + y + 'Q' +
        (x1 - 55) + ' ' + (y1 + 36) + ' 271 276Z', k, border(p, 3)) +
      path('M' + (x + 25) + ' ' + (y + 13) + 'Q' + x1 + ' ' + y1 + ' 248 252Z', p)
    ).join('');
    return path('M215 315L46 374L40 391L66 379L198 340L107 395L94 414L120 405L253 326Z', k, border(p, 3)) +
      path(wing, k, border(p, 5)) +
      path('M108 62L176 129L150 64L236 160L232 138L280 211L185 154L133 102Z' +
        'M217 51L252 91L286 165L259 129ZM71 80L116 103L173 162Z', p) +
      path('M162 86L225 158L177 122L203 164Z M254 123L283 183L248 154Z', b) +
      feathers + path(neck, k, border(p, 5)) +
      path('M392 104Q352 141 427 192Q505 246 446 265L470 241Q476 225 420 184Q363 140 392 104Z' +
        'M417 134Q385 121 413 160Q378 135 394 119Z', p) +
      path('M385 96L316 81L361 98L318 107L374 112ZM381 113L327 152L372 136Z', k, border(p, 2)) +
      path('M449 106L582 153L450 131L425 119Z', a, border(k, 5)) +
      path('M452 117L559 147L444 123L412 138L422 120Z', k) +
      path('M398 105Q418 88 443 109L424 124L399 112L375 119Z', p) +
      circle(422, 109, 12, a, border(k, 3)) + circle(424, 109, 5, k) +
      path('M171 298L259 246L231 274L294 242L275 263L313 249L278 287L309 274L292 294L359 259' +
        'L340 280L402 269L379 286L441 278Q382 286 305 313L271 314L288 304L230 319L256 300L202 316L233 293Z', p) +
      path('M189 288Q234 208 286 201L258 218L322 207L288 228L337 225Q311 232 243 268L260 246Z', k) +
      path('M202 266L251 222L287 213L231 249L238 238ZM312 267L366 245L349 262L386 253L357 269Z', a) +
      path('M191 299L246 277L232 292L275 278L255 299L273 295L224 314L241 299L211 307Z', url(o, 'dot')) +
      flight(514, 78, 1, k) + flight(483, 55, 0.6, k) + flight(542, 55, 0.4, k);
  }

  function rose(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const leaf = 'M227 297Q117 294 66 217L88 221L71 197L101 206L92 183L144 204' +
      'L139 188L184 212L181 191L219 226L211 199L253 260Z';
    const flower = 'M300 78Q235 20 192 82Q148 66 143 122Q77 157 137 206Q118 264 202 269Q220 331 300 298' +
      'Q380 331 398 269Q483 264 463 206Q523 157 459 122Q447 66 408 82Q365 20 300 78Z';
    const petal = 'M290 239Q225 251 197 195L207 191Q185 155 160 149Q167 100 221 103Q193 138 226 157' +
      'Q283 171 290 239Z';
    const stem = 'M296 293Q304 340 248 432L273 440Q320 365 318 287Z';
    return path(stem, k, border(p, 4)) + path('M295 360L320 339L302 369L312 390L290 383' +
      'L269 419L279 388L256 366L281 370L290 344L275 321L301 341Z', k) +
      reflect(path(leaf, k, border(p, 5)) +
        path('M91 214L213 276L167 235L184 261L138 221L148 240Z' +
          'M126 249L178 273L149 267L186 287L166 268Z', a) +
        path('M260 344Q188 306 126 338L143 340L105 376L149 362L139 380L196 357L181 373L242 348L262 354Z', k, border(p, 3)) +
        path('M142 355Q171 335 238 340L199 342L181 351L185 345Z', p)) +
      path(flower, k, border(p, 6)) +
      reflect(path('M188 108Q141 118 166 143Q106 149 145 193L155 160Q171 178 176 199' +
        'L169 226L149 211Q145 256 216 254Q221 307 284 289Q197 269 187 185L177 134Z', b) +
        path('M206 88Q254 35 299 98L268 110L228 88Z', a) +
        path(petal, b, border(k, 5)) +
        path('M177 138Q181 116 207 112Q195 142 218 162Q254 172 270 206Q244 178 216 177Z' +
          'M210 206L225 208L224 198Q251 229 277 232Q238 236 210 206Z', p) +
        path('M211 191L232 187L268 224L234 204ZM177 219L204 248L174 234Z', url(o, 'dot'))) +
      path('M222 124Q243 82 314 102Q386 97 377 141Q376 156 336 182L300 226Q291 173 244 154Z', b, border(k, 6)) +
      path('M235 122Q257 99 301 108Q340 100 363 126Q319 106 285 132L319 141Q359 117 371 141Q374 149 330 174Q307 188 298 207Q288 161 243 150Z', p) +
      path('M243 125Q296 100 329 125Q298 119 290 131L308 136Q351 117 365 145' +
        'Q340 133 316 161L302 189Q288 153 242 142L276 145L259 132L277 119Z' +
        'M260 250Q317 246 351 208Q352 254 310 267L345 259Q328 290 289 285Z', k) +
      path('M216 254Q264 266 304 245Q359 215 396 231Q364 238 347 270Q309 315 247 275Z', a, border(k, 5)) +
      path('M251 266Q296 276 349 239L316 269L337 259Q306 296 251 266Z', b) +
      reflect(spark(92, 113, 24, k) + spark(90, 314, 14, a));
  }

  function cassette(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const spool = x => circle(x, 226, 44, k, border(p, 3)) +
      circle(x, 226, 32, p) + circle(x, 226, 24, k) +
      many(6, i => group('rotate(' + i * 60 + ' ' + x + ' 226)', rect(x - 5, 200, 10, 10, p)));
    const tape = 'M170 333C96 435 33 407 27 365C17 300 113 323 113 393C113 468 250 463 285 399' +
      'C333 310 496 447 544 357Q573 311 522 307Q472 314 477 377Q486 434 572 414';
    const screw = 'M-6 0H6M0 -6V6';
    return line(tape, p, 16) + line(tape, k, 10) +
      group('rotate(-10 300 225)',
        rect(78, 91, 455, 282, k, 'rx="19" ' + border(p, 6)) +
        rect(72, 81, 455, 280, k, 'rx="17" ' + border(p, 5)) +
        rect(88, 98, 424, 191, p, 'rx="14"') +
        rect(89, 190, 422, 85, b) +
        rect(89, 257, 422, 7, a) + rect(89, 269, 422, 9, k) +
        rect(101, 109, 67, 63, k, 'rx="4"') +
        type('A', 115, 118, 39, 45, a, 3) +
        line('M184 126H493M184 154H493M184 174H493', k, 2) +
        group('rotate(3 300 138)', type('DEMO', 192, 106, 192, 60, k, 10, 8)) +
        type('90', 433, 116, 51, 40, b) +
        rect(148, 173, 304, 106, k, 'rx="52" ' + border(p, 5)) +
        spool(203) + spool(397) +
        rect(260, 201, 80, 46, p, 'rx="6"') +
        path('M260 201H277Q287 226 277 247H260Z M329 201H340V247H329Q320 226 329 201Z', b) +
        line('M260 225H340' + many(7, i => 'M' + (270 + i * 10) + ' 225v-' + (i % 3 ? 5 : 12)), k, 2) +
        path('M144 358L163 299H437L456 358Z', k, border(p, 3)) +
        path('M155 351L169 306H430L442 351Z', url(o, 'cut'), 'stroke="' + b + '" stroke-width="2"') +
        reflect(circle(190, 335, 11, p) + circle(190, 335, 7, k) +
          rect(236, 316, 19, 17, p, 'rx="3"') +
          line(many(10, i => 'M' + (93 + i * 5) + ' 301v19'), p, 2) +
          at(94, 340, 1, circle(0, 0, 10, p) + line(screw, k, 3))) +
        at(300, 324, 1, circle(0, 0, 11, p) + line(screw, k, 3)) +
        path('M120 210L101 239L116 235L104 256L138 221L122 225L137 205Z', k) +
        spark(477, 224, 22, p)) +
      spark(80, 100, 34, k) + spark(125, 61, 14, p) + spark(520, 311, 25, a);
  }

  function saucer(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const dome = 'M182 145Q183 32 300 29Q417 32 418 145Z';
    const deck = 'M50 156Q107 102 301 104Q466 104 550 156L556 177Q512 215 301 224Q90 216 44 177Z';
    const guitar = 'M-7 0H7V83Q16 101 29 79Q41 88 32 107Q27 120 47 139Q66 167 41 188' +
      'Q23 205 -13 195Q-53 186 -50 154Q-49 140 -35 118Q-31 114 -36 97Q-46 69 -30 59Q-27 90 -7 83Z';
    return path('M214 177L79 480H511L386 177Z', a) +
      path('M217 182L85 480H186Z M344 186L489 480H460ZM284 179L235 480H267Z', url(o, 'cut')) +
      path('M242 191L184 480H203Z M361 195L422 480H449Z', p) +
      group('translate(329 283) rotate(28) scale(.74)',
        path(guitar, k, border(p, 5)) +
        path('M-28 97Q-7 116 25 96L14 119Q48 165 17 174L-17 172L-34 154Q-11 138 -28 97Z', b) +
        rect(-9, -63, 18, 188, k, border(p, 3)) +
        path('M-10 -59L-14 -108L-2 -124L17 -110L10 -58Z', k, border(p, 4)) +
        line(many(11, i => 'M-8 ' + (-45 + i * 13) + 'h16') + 'M0 -98V151M-5 -73V151M5 -73V151', p, 1.4) +
        rect(-20, 144, 40, 10, p) + rect(-17, 114, 34, 9, p) +
        circle(32, 164, 6, p)) +
      group('rotate(-6 300 153)',
        path(deck, k, border(p, 6)) +
        path('M60 155Q113 111 300 112Q482 110 540 155Q297 200 60 155Z', p) +
        path('M78 152L175 124L126 150L198 134L159 157L253 149L228 171Z', url(o, 'dot')) +
        path(dome, k, border(p, 5)) +
        path('M192 136Q200 39 300 40Q400 40 410 136Q295 172 192 136Z', b) +
        path('M204 126Q223 57 275 54L235 110L243 70Z M227 124Q271 41 310 52L253 120Z', p) +
        path('M346 53Q380 82 390 131L311 142L335 130L365 122Z', url(o, 'dot')) +
        path('M181 139Q300 169 419 139V151Q300 181 181 151Z', k) +
        line('M57 170Q294 222 543 170', a, 6) +
        many(11, i => circle(95 + i * 41, 204 - Math.pow(i - 5, 2) * 0.62, 5.2, p)) +
        spark(367, 72, 22, p)) +
      spark(143, 254, 19, k) + spark(390, 285, 17, p) + spark(245, 325, 10, k) +
      flight(102, 82, 0.67, k);
  }

  function eye(o) {
    const { black: k, paper: p, accent: a, pop: b } = o;
    const white = 'M65 220Q296 12 535 220Q300 409 65 220Z';
    const lash = 'M80 203Q150 128 111 87L175 133L157 60L220 117L211 42L259 101L271 30L301 99V122Z';
    return reflect(path('M185 249L93 368L195 337L141 424L269 291Z', a, border(k, 6)) +
      path(lash, k, border(p, 3))) +
      path(white, k, border(p, 6)) +
      path('M97 220Q300 50 503 220Q300 378 97 220Z', p) +
      path('M97 220Q279 66 503 220Q278 113 97 220Z', url(o, 'dot')) +
      circle(300, 215, 91, k) + circle(300, 215, 82, a) +
      rays(300, 215, 36, 36, i => 82 - i % 4 * 3, 0.28, k) +
      circle(300, 215, 53, k) + spark(285, 202, 31, p) + circle(324, 241, 7, p) +
      reflect(path('M109 261Q159 302 253 321L200 340L221 322L161 318L176 309Z' +
        'M131 276L107 307L150 286ZM252 327L239 360L269 334L278 375L300 338V318Z', k)) +
      path('M366 320Q400 354 384 374Q354 392 347 368Q344 357 366 320Z', b, border(k, 4)) +
      spark(360, 361, 9, p);
  }

  const plates = {
    basement: [panther, moth, microphone, heron, rose, cassette, saucer, eye],
    coast: [heron, saucer, rose, moth, cassette, eye, panther, microphone],
    downtown: [cassette, microphone, eye, saucer, panther, rose, moth, heron]
  };
  function festival(o) {
    const { black: k, accent: a, paper: p, pop: b } = o;
    const amp = y => at(0, y, 1, rect(7, 0, 85, 90, k, border(p, 2)) +
      circle(49, 45, 37, a) + circle(49, 45, 34, k) + circle(49, 45, 29, p) +
      circle(49, 45, 27, k) + circle(49, 45, 12, b));
    const r = random(397);
    const heads = many(24, i => {
      const x = i * 26, y = 418 + Math.floor(r() * 36);
      return 'M' + x + ' ' + y + 'c-18 -14 -29 11 -15 26l-18 15v31h63v-32l-20 -14q12 -23 -10 -26Z';
    });
    const horns = 'M0 94L4 43L-4 23L-6 0L-1 -3L8 17L15 14L21 18L32 -3L36 0L31 23L21 48L24 94Z';
    return reflect(
      group('rotate(-6 49 300)', amp(150) + amp(240) + amp(330)) +
      path('M6 140L10 105L105 113L92 150Z', k) + line('M17 128L90 135', a, 6) +
      group('translate(103 329) rotate(-17) scale(1.45)', path(horns, k, border(p, 2)) +
        path('M6 19L7 28L19 32L11 37L24 31L10 25Z', p)) +
      group('translate(184 369) rotate(13)', path(horns, k, border(p, 2))) +
      group('translate(238 391) rotate(-16) scale(.9)', path(horns, k, border(p, 2)))
    ) + path(heads, k) + rect(0, 465, 600, 15, k);
  }
  function picture(o, sleeve = false) {
    const { black: k, paper: p, pop: b, accent: a, v } = o;
    const big = o.gig === 8;
    const solid = sleeve || [2, 4, 6].includes(v) || big;
    const sky = solid ? b : p;
    const sun = solid ? (big || v % 2 ? a : p) : b;
    const screen = v % 3 === 0 || big
      ? rays(300, 214, big ? 40 : 54, 100, i => i % 2 ? 288 : 410, big ? 0.22 : 0.11, sun, 0.08)
      : rect(0, 0, 600, 480, url(o, 'dot'), 'opacity=".32"');
    const plate = plates[o.scene][sleeve ? (v + 3) % 8 : v];
    const subject = big ? eye(o) : plate(o);
    const sceneStars = reflect(spark(47, 57, 14, k) + spark(92, 39, 6, k) + spark(62, 108, 8, k));
    return clipped(o, 'panel',
      rect(0, 0, 600, 480, sky) + screen +
      circle(300, 217, 202, sun) +
      circle(300, 217, 191, 'none', border(sky, 2)) +
      (v % 3 === 1 ? circle(300, 217, 188, url(o, 'cut'), 'opacity=".16"') : '') +
      (o.scene === 'basement' ? cables(k) : '') +
      sceneStars + skyline(o, p) +
      (big ? at(39, 6, 0.87, subject) + festival(o) : subject));
  }

  function headline(value, x, y, w, h, color, lean) {
    const words = value.split(/\s+/);
    if (value.length > 19 && words.length > 1 && h >= 62) {
      let cut = 1;
      for (let i = 2; i < words.length; i++) {
        if (Math.abs(words.slice(0, i).join(' ').length - value.length / 2) <
            Math.abs(words.slice(0, cut).join(' ').length - value.length / 2)) cut = i;
      }
      return type(words.slice(0, cut).join(' '), x, y, w, h * 0.47, color, lean / 2) +
        type(words.slice(cut).join(' '), x, y + h * 0.53, w, h * 0.47, color, lean / 2);
    }
    const width = Math.min(w, Math.max(h * 1.2, Array.from(value).length * h * 1.12));
    const space = (w - width) / 2;
    const ends = space > 0.42 * h ? spark(x + space / 2, y + h / 2, Math.min(space, h) / 3, color) +
      spark(x + w - space / 2, y + h / 2, Math.min(space, h) / 3, color) : '';
    return ends + type(value, x + space, y, width, h, color, lean);
  }
  function showDate(o, ground) {
    const parts = o.date.match(/^([a-z]{3})\s+(\d{1,2})\s+([a-z]{3})$/i);
    const { black: k } = o;
    return rect(384, 674, 198, 108, ground) + (parts
      ? group('translate(426 770) rotate(-90)', type(parts[1], 0, -31, 84, 31, k, 1)) +
        line('M435 685V771', k, 3) +
        type(parts[2], 445, 686, 70, 84, k, 2) +
        type(parts[3], 523, 686, 50, 84, k, 2)
      : headline(o.date, 395, 689, 176, 78, k, 2));
  }
  function poster(input) {
    const o = options(input);
    const { black: k, pop: b, paper: p, accent: a, band, venue, date, grade, gig, v } = o;
    const dark = v % 3 === 1 || gig === 8;
    const ground = dark ? k : p;
    const color = dark ? p : k;
    const headlineColor = gig === 8 ? a : color;
    const tilt = v % 2 ? 0.016 : -0.016;
    const lean = v % 3 === 2 ? 1 : 12;
    const cap = gig === 8 ? 'RIVER CITY FESTIVAL' : 'LIVE IN CONCERT';
    const folio = grade ? 'SET GRADE   ' + grade : 'GIG NO. ' + pad(gig);
    const crown =
      type(cap, 19, 16, gig === 8 ? 188 : 140, 18, color, 1, 10) +
      line('M' + (gig === 8 ? 220 : 172) + ' 25H460', color, 3) +
      rect(286, 12, 28, 26, ground) +
      spark(300, 25, 13, dark ? a : b) +
      type(folio, 472, 16, 110, 18, color, 1, 9);
    const name = group('matrix(1 ' + tilt + ' 0 1 0 ' + (-300 * tilt) + ')',
      headline(band, 22, 53, 560, 136, b, lean) +
      headline(band, 18, 49, 560, 136, headlineColor, lean));
    const image = at(18, 205, 0.94, picture(o)) +
      rect(18, 205, 564, 451.2, 'none', border(color, 3.5));
    const foot = type('LIVE AT', 19, 675, 67, 14, color, 1, 12) +
      line('M96 682H366', color, 2.8) +
      headline(venue, 18, 700, 348, 81, color, 4) + showDate(o, dark ? a : b);
    return print(o, 600, 800, band + ' — ' + venue + ' — ' + date +
      (gig === 8 ? ' — River City Festival' : '') + (grade ? ' — ' + grade : ''),
      rect(0, 0, 600, 800, ground) + crown + name + dryInk(o, 48, 143, ground) + image + foot);
  }

  function labelMark(o, x, y, size, paper, color) {
    return at(x, y, size / 60,
      circle(0, 0, 29, paper, border(color, 2)) +
      circle(0, 0, 24, color) + circle(0, 0, 12, paper) + circle(0, 0, 4, color) +
      line('M-18 7A20 20 0 0 1 0 -19M18 -7A20 20 0 0 1 0 19', paper, 2));
  }
  function cover(input) {
    const o = options(input);
    const { pop: b, paper: p, black: k, accent: a, v, band, title } = o;
    const art = picture(o, true);
    const code = 'RC-' + pad(o.gig) + pad(v + 1);
    let jacket;
    switch (v % 3) {
      case 0:
        jacket = rect(0, 0, 600, 600, b) +
          at(0, 95, 1, art) + rect(0, 524, 600, 76, k) +
          headline(band, 13, 11, 574, 83, k, 6) +
          line('M15 536H585', p, 2) +
          headline(title, 15, 547, 474, 41, p, 3) +
          labelMark(o, 562, 567, 44, k, a) +
          group('translate(528 588) rotate(-90)', type(code, 0, -14, 42, 13, p, 0, 9));
        break;
      case 1:
        jacket = at(-75, 0, 1.25, art) +
          group('rotate(-4 300 300)',
            rect(27, 21, 359, 80, k) +
            headline(band, 39, 31, 335, 59, p, 4) +
            rect(-10, 438, 607, 108, p) +
            headline(title, 7, 448, 573, 87, k, 6)) +
          labelMark(o, 547, 53, 61, a, k) +
          caption(code + '   /   STEREO', 25, 589, 115, 11, p);
        break;
      default:
        jacket = rect(0, 0, 600, 600, k) +
          rect(13, 13, 574, 574, p) + rect(26, 26, 548, 548, k) +
          group('translate(25 575) rotate(-90)',
            headline(band, 8, 8, 534, 73, a, 5)) +
          rect(115, 26, 459, 548, b) +
          at(115, 87, 0.765, art) +
          headline(title, 126, 470, 436, 89, k, 5) +
          line('M127 77H560M127 458H560', k, 3) +
          labelMark(o, 144, 52, 35, b, k) + type(code, 173, 42, 80, 19, k, 1, 8) +
          type('STEREO', 473, 42, 87, 19, k, 0, 12) +
          line('M267 52H455', k, 3);
    }
    const rubbedEdges = path('M0 0H120L78 2L83 4L14 3L6 10L3 68L2 36L0 99Z' +
      'M600 600H490L575 597L590 592L596 587L597 554L600 517Z' +
      'M600 0V120L597 36L591 12L545 2Z M0 600V551L4 580L10 594L91 600Z', p) +
      path('M0 600L41 550L10 591L82 588L23 592ZM600 0L569 47L593 10L572 21Z', p, 'opacity=".52"');
    return print(o, 600, 600, band + ' — ' + title, jacket + rubbedEdges, 0.43);
  }

  // The tour van. Draw the far wheels, body, window rubber, chrome and near
  // wheels in separate passes so the tyres can sit inside the arches.
  function road(o) {
    const { paper: p, black: k, pop: b, accent: a } = o;
    const sun = o.scene === 'coast' ? 209 : 685;
    const r = random(83 + o.v);
    const tracks = many(45, () => {
      const x = Math.floor(r() * 900), y = Math.floor(343 + r() * 106);
      return 'M' + x + ' ' + y + 'l' + Math.floor(8 + 62 * r()) + ' -1l-9 3Z';
    });
    const pole = 'M842 325L865 55L876 51L862 325ZM826 71L899 76V83L825 78Z' +
      'M833 60H839V74H833ZM887 64H893V78H887ZM848 101H883V108H848Z';
    const wire = 'M483 -12Q690 108 836 65Q886 58 914 33M596 -15Q717 91 890 69L916 54' +
      'M644 -7Q761 122 888 71M418 0Q685 160 851 106M852 107L869 78M866 93L891 78';
    return rect(0, 0, 900, 450, p) +
      circle(sun, 179, 169, b) +
      circle(sun, 179, 157, 'none', border(p, 2)) +
      path('M0 113L199 107L173 114L344 111L267 119H0ZM0 129L204 125L113 131Z' +
        'M482 135L668 130L651 135L872 131L815 141H482ZM515 153L788 146L692 156Z', p) +
      path('M0 269V173L52 197L98 180L222 235L327 168L404 209L436 196L596 259' +
        'L712 183L784 205L862 173L900 191V308H0Z', url(o, 'dot')) +
      group('translate(0 -67) scale(1.5 .87)', skyline(o, p)) +
      (o.scene === 'coast' ? flight(626, 74, 1, k) + flight(672, 52, 0.74, k) +
        flight(748, 90, 0.52, k) + flight(703, 91, 0.4, k) :
        path(pole, k) + line(wire, k, 2.4) +
        path('M851 95H868V126H849ZM841 106L849 108V116L841 113Z', k) +
        line('M-16 0Q67 65 174 49M-21 -12Q98 41 174 27M-10 5Q63 76 162 56', k, 2)) +
      (o.gig === 8 ? festivalFlags(k, b, a) : '') +
      rect(0, 340, 900, 110, p) +
      path('M0 342L900 341V347H0ZM0 351L900 350V383L823 386L874 390L708 397L585 392L130 394L0 384Z', k) +
      path('M0 372L100 365L54 372L135 376L0 380ZM18 355L98 354L88 357Z' +
        'M813 371L900 362L900 375L829 377Z', p) +
      path(tracks, k, 'opacity=".68"') +
      path('M0 406L180 398L669 392L884 383L803 394L834 398L677 405L753 410L585 414L473 422' +
        'L178 412L238 409ZM242 430L594 427L343 433ZM665 424L866 414L743 424Z', k);
  }
  function festivalFlags(k, b, a) {
    const catenary = x => 72 - Math.pow((x - 460) / 58, 2);
    return line('M-20 4Q460 140 920 9', k, 2) + many(19, i => {
      const x = 4 + 48 * i, y = round(catenary(x));
      return path('M' + x + ' ' + y + 'l21 32L' + (x + 38) + ' ' + round(catenary(x + 38)) + 'Z',
        [b, a, k][i % 3], border(k, 2));
    });
  }
  function wheel(o, x, y, size) {
    const { black: k, paper: p, pop: b } = o;
    const tread = many(26, i => group('rotate(' + round(i * 360 / 26) + ')',
      path('M-4 -57L-10 -50L1 -52L5 -57Z', p, 'opacity=".48"')));
    const lugs = many(6, i => group('rotate(' + (i * 60) + ')',
      path('M-9 -28Q0 -32 9 -28L5 -21H-5Z', k) + circle(0, -14, 2.3, k)));
    return at(x, y, size,
      circle(12, 0, 61, k) + circle(0, 0, 61, k) +
      circle(0, 0, 58, 'none', border(p, 1.7)) + tread +
      path('M-49 -1A48 48 0 0 1 43 -22Q-8 -76 -49 -1Z', p) +
      circle(0, 0, 36, p) + circle(0, 0, 32, k) + circle(0, 0, 30, p) + lugs +
      circle(0, 0, 11, k) + circle(0, 0, 7, b) +
      path('M-6 2Q-8 -8 3 -5Z M-21 25Q9 41 30 14Q19 37 -5 35Z', p) +
      line('M-37 16A40 40 0 0 0 36 18', p, 2));
  }
  function luggage(o) {
    const { black: k, paper: p, pop: b, accent: a } = o;
    const caseEnd = 'M177 66Q166 38 205 36Q223 32 238 44L261 47Q284 26 319 38' +
      'L334 52L402 53L409 45L438 48L442 70L406 73L399 66L327 67' +
      'Q307 83 283 77Q262 64 244 73Q198 99 177 66Z';
    const bars = 'M141 131V102H156V130ZM331 125V95H348V125ZM502 119V90H519V119Z';
    return group('rotate(-2 330 96)',
      rect(145, 69, 225, 46, k, 'rx="8" ' + border(p, 3)) +
      rect(156, 79, 205, 25, b, 'rx="5"') +
      line('M149 93H370M203 73V108M245 73V108M339 73V108', k, 5) +
      rect(264, 86, 35, 10, p, 'rx="2" ' + border(k, 3)) +
      (o.gig > 2 || o.v % 2 ? path(caseEnd, k, border(p, 4)) +
        line('M187 58L252 56L274 51L312 56L430 58', p, 2.5) +
        path('M195 42H205V78H195ZM300 38L309 40L309 74H300Z', a) +
        circle(227, 53, 10, b) + spark(227, 53, 7, p)
        : group('rotate(-7 266 67)', rect(182, 45, 154, 30, k, 'rx="15" ' + border(p, 3)) +
          path('M193 51L226 48L219 58L247 55L234 59L263 64L198 68Z', a) +
          line('M214 50V70M307 49V71', p, 5))) +
      rect(374, 35, 117, 78, k, 'rx="5" ' + border(p, 3)) +
      rect(385, 45, 95, 55, b) + rect(385, 45, 95, 55, url(o, 'cut')) +
      line('M379 49V41H398M469 41H486V56M418 31V27H448V31', k, 4) +
      rect(422, 51, 22, 10, p, border(k, 3)) +
      rect(397, 34, 8, 76, k) + rect(458, 34, 8, 76, k) +
      line('M401 35V107M462 35V107', p, 2) +
      (o.gig > 4 ? at(523, 77, 1, circle(0, 0, 28, k, border(p, 3)) +
        circle(0, 0, 19, 'none', border(a, 4)) + circle(0, 0, 8, a)) : '') +
      line('M141 87Q194 116 232 51L276 108L336 67L386 101L426 39L472 104L527 89', k, 3)
    ) + path(bars, k) +
      path('M116 101L549 88V100L116 114Z', k, border(p, 2)) +
      line('M137 102L148 126M247 99L257 123M360 96L372 120M473 93L482 117M535 91L546 115', k, 5);
  }

  function side(o) {
    const { black: k, paper: p, pop: b, accent: a } = o;
    const panel = 'M79 338L83 174Q84 134 121 130L549 113Q580 111 599 134L668 241' +
      'L705 267L692 374L643 373Q640 280 565 287Q493 292 495 369L288 361' +
      'Q286 285 217 283Q150 282 148 354L90 351Z';
    const rocker = 'M80 313L151 315L143 343L84 341ZM287 316L497 323L490 359L293 352Z' +
      'M640 329L699 334L695 366L650 365Z';
    const trim = 'M84 253L670 247L704 265L701 288L635 286L610 272H527L495 283L270 279' +
      'L248 268H184L153 277L83 276Z';
    const arch = 'M139 351Q143 271 218 272Q291 274 296 358M485 366Q487 278 566 275Q650 275 653 372';
    const checks = many(11, i =>
      'M' + (287 + i * 18) + ' 283h9v9h-9ZM' + (296 + i * 18) + ' 292h9v9h-9Z');
    const lettering = group('matrix(1 -.018 -.065 1 16 6)',
      headline(o.band, 124, 174, 310, 71, b, 5) +
      headline(o.band, 121, 171, 310, 71, k, 5));
    return path(panel, p, border(k, 7)) +
      path('M93 158L107 142L555 122L587 139L446 139L128 153L105 169L97 249H88Z', url(o, 'dot')) +
      path(rocker, b) + path(rocker, url(o, 'cut')) +
      line('M92 344L143 345M292 355L490 362M650 368L693 370', k, 5) +
      line('M86 305L154 307M286 309L498 316M634 321L701 323', k, 3.5) +
      path(trim, b) +
      line('M85 252L668 246L700 264M84 277L155 278M284 279L500 283M645 285L701 288', k, 3) +
      path(checks, k) +
      path('M87 220L92 161Q98 142 122 140L546 123L576 128L123 146Q99 147 99 170Z' +
        'M84 255L100 254L98 304L82 300Z', k) +
      path('M84 265H94V293H84Z', b) +
      line('M111 242L114 169Q116 158 130 158L440 146L437 239M448 137L446 327L453 345L481 347' +
        'M654 367L665 255L572 135L448 138M119 249L116 332L139 333', k, 2.4) +
      line(arch, k, 4) + line('M140 336Q164 264 238 276M496 324Q543 248 616 292', p, 4) +
      lettering +
      path('M106 264L162 261L146 270L106 269ZM257 258L442 255L439 259L278 262Z', a) +
      rect(460, 254, 38, 13, k, 'rx="5"') + rect(464, 256, 28, 4, p) +
      rect(395, 254, 29, 11, k, 'rx="4"') + line('M399 257H420', p, 2) +
      path('M70 326L135 330L132 352L67 350L62 342Z', k, border(p, 2)) +
      path('M70 331L128 334L124 341L68 337Z', p) +
      path('M306 338L329 336L316 341L350 341L338 345H385L309 348Z' +
        'M652 351L681 346L676 352Z M101 311L138 310L129 316H102Z', p) +
      line('M355 325L391 322L382 327L408 324M652 303L678 299M136 284L149 284', k, 2) +
      group('translate(346 328) rotate(-6)', rect(-20, -8, 41, 16, k, border(p, 2)) +
        type('TOUR', -17, -5, 35, 10, p, 1, 8)) +
      circle(416, 330, 13, a, border(k, 2)) +
      path('M408 330L417 323L415 328L425 327L414 337L417 331Z', k);
  }
  function cab(o) {
    const { black: k, paper: p, pop: b, accent: a } = o;
    const roof = 'M539 113L695 120Q716 122 730 139L798 230L835 253L834 313L699 350' +
      'L702 268L664 246L591 137Q572 114 539 113Z';
    const glass = 'M596 137L715 142L785 228L665 238Z';
    const window = 'M471 149L550 146Q561 145 571 158L628 235L463 238L463 162Q463 151 471 149Z';
    const sideMirror = 'M603 200L623 201Q631 202 632 210L632 239Q632 247 624 247L605 245Q599 244 599 238V207Z';
    return path(roof, p, border(k, 6)) +
      path('M565 119L699 125L716 134L591 130ZM675 248L792 235L809 244L709 258Z', url(o, 'dot')) +
      path(glass, k, border(k, 5)) +
      path('M614 145L699 149L752 217L669 229Z', b) +
      path('M619 146L661 147L681 228L671 229ZM672 148L706 147L751 218L728 224Z', url(o, 'cut')) +
      path('M628 147L643 147L676 211ZM650 148L660 148L684 199Z' +
        'M688 153L709 153L750 214L735 214Z', p) +
      path('M618 149L666 147L692 158L624 156ZM657 212L755 202L776 225L667 235Z', k) +
      line('M670 227L711 204L686 217M727 220L748 202L728 215', p, 3.2) +
      path('M768 193L795 179L816 182L818 212L805 214L801 198L780 208Z', k) +
      path('M798 186L811 189V204H806L805 191Z', p) +
      path(window, k, border(k, 6)) +
      path('M474 158L542 154L550 163L547 224L475 229Z', b) +
      path('M559 159L611 229L564 229Z', a) +
      path('M474 158L499 157L540 225L518 225ZM505 156H513L543 208ZM562 170L601 225L591 225Z', p) +
      path('M474 164L502 222L473 222ZM503 159L538 155L546 204Z', url(o, 'dot')) +
      path('M480 236L477 204Q475 193 486 187Q503 183 507 207L513 221L533 224L537 237Z', k) +
      line('M482 192Q494 184 500 205M567 231L592 213M579 198L601 226', k, 5) +
      path('M546 152L554 152L566 233L553 232Z', k) +
      line('M610 218L591 251H603L620 226', k, 5) +
      path(sideMirror, k, border(p, 2)) +
      path('M606 206L624 207L627 235L608 236Z', p) +
      path('M608 213L623 230L620 210Z', b) +
      path('M606 249L622 248L630 255H609Z', k) +
      line('M655 274L695 276L830 254M786 228L796 230M683 245L786 233', k, 3.5) +
      path('M694 251L743 245L750 250L729 250L759 254L712 260Z', b);
  }
  function grille(o) {
    const { black: k, paper: p, pop: b, accent: a } = o;
    const faceplate = 'M696 270L833 252L833 339L695 360Z';
    const radiator = 'M737 273L799 265L799 322L736 329Z';
    const bumper = 'M655 349L692 355L836 334L844 339L842 360L693 382L653 377Z';
    const lamp = (x, y, w) => group('translate(' + x + ' ' + y + ') skewY(-7) scale(' + w + ' 1)',
      rect(0, 0, 33, 39, p, 'rx="4"') +
      rect(3, 3, 27, 33, k, 'rx="4"') +
      circle(16.5, 19.5, 12, a) +
      path('M7 17L13 10L18 10L10 24ZM14 27L23 14L25 20L20 26Z', p) +
      rect(0, 43, 33, 13, b, border(p, 1.7)) + line('M5 46H27', p, 2));
    const bars = many(7, i => 'M740 ' + (278 + i * 7) + 'l55 -7');
    return path(faceplate, k, border(k, 4)) +
      path(radiator, k, border(p, 2)) + line(bars, p, 2.5) +
      path('M752 291L781 286L780 302L751 306Z', k) +
      path('M755 298L766 289L766 295L777 291L765 303L765 298Z', a) +
      lamp(700, 277, 1) + lamp(803, 264, 0.81) +
      path('M695 337L834 320L834 334L695 356Z', p) +
      path('M701 340L830 324L829 331L701 347Z', url(o, 'dot')) +
      path(bumper, k, border(p, 2.5)) +
      path('M658 355L691 361L837 340L836 349L694 372L658 365Z', p) +
      path('M659 357L689 362L688 369L658 364Z', b) +
      group('translate(743 350) skewY(-8)', rect(0, 0, 48, 23, a, border(k, 3)) +
        type('RC-' + pad(o.gig), 5, 5, 38, 13, k, 0, 8)) +
      path('M665 292L690 294L690 311L664 307Z', k) +
      path('M669 296L685 298L685 305L669 303Z', b) +
      spark(714, 286, 21, p) + spark(825, 266, 12, p);
  }
  function van(input) {
    const o = options(input);
    const { black: k, paper: p } = o;
    const chassis = path('M97 311L752 301L808 356L747 376L493 385L119 364Z', k);
    const speed = line('M19 219L74 217M41 228L73 227M-3 257L65 255M17 267H61M-8 315H45', k, 3) +
      line('M7 323H79M37 289H67M7 295L77 294M57 205L77 204', p, 3);
    return print(o, 900, 450, o.band + ' — On the road to ' + o.venue + ', ' + o.date,
      road(o) + speed + wheel(o, 737, 350, 0.86) + chassis +
      luggage(o) + side(o) + cab(o) + grille(o) +
      wheel(o, 216, 350, 1) + wheel(o, 566, 356, 1.08), 0.32);
  }

  window.BackstageArt = { poster, cover, van };
}());

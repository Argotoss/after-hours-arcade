/* The Auction • illustrations for the lots. All coordinates are in the same 240 × 200 frame. */
(function () {
  'use strict';

  // Colour ramps run from the sunlit edges into the brown of the shadows.
  const ramps = {
    gold: 'fff2b3 f1c36a b8762e f3cc72 955422 64331a',
    brass: 'f9d487 c79042 945022 653b24',
    bronze: 'f7bb70 ad6234 804027 4d2922',
    wood: 'd99050 a9542d 78381f 502618',
    redwood: 'f1b56c b55828 8a3019 5b2418 391d18',
    leather: 'ad5c38 843921 642819 441f1a',
    tar: '57554a 333533 202627 16191c',
    fold: '86503b 5a2c25 342024 20191a',
    steel: 'fff3cc b0b7a5 727c73 424844 252b2c',
    petrol: '79aaa1 367677 1d5158 12363d 11272d',
    enamel: '93c4b8 4b948d 245c60 18343e',
    blue: '7399af 386285 244363 152b46',
    paper: 'fff6d8 f2dfb6 e5c693 c6965f',
    ivory: 'fff9de f6e7c1 e0c294 bb905a',
    red: 'f68651 cf4326 941f1c 541b19',
    linen: 'fff8df ecdcb6 d5bc91 b3996e',
    // Vertical bands of light reflected in rolled metal, glass and turned wood.
    '|rim': '67391f d59842 ffe395 c2883e 92602e f5c05c 704122',
    '|tin': '112e40 376580 57859b 315d7c 213e5c 142a40 284763',
    '|china': '50697a 9baead e5e5ce fffae2 e5dec4 b2b8ab 677d82 465969',
    '|reed': '632b1c af5329 dd8b49 9e4224 661f15 481f16',
    '|glass': '416e69 8cbaaa d2dfbb 8ab19e 396d71 164754',
    '*lens': '30565b 0b1720 172b37 38606c 151821',
    '*opal': 'caf1d8 5ab6a8 237575 123c4e 0b202b',
    '*ruby': 'ffbf83 ea5030 a62120 68191e 39161c',
    '*fire': 'ffffdb ffe99d f2ac48 d26626 712e1b',
    '*fur': 'edbd78 cd8a4c a65b32 703b25',
    '*face': 'fff9df faeac0 e5c88f b38752'
  };

  window.auctionArt = function (key, uniquePrefix) {
    const id = 'lot-' + String(uniquePrefix == null ? key : uniquePrefix)
      .replace(/[^a-zA-Z0-9-]/g, ch => '_' + ch.charCodeAt(0).toString(16) + '_') + '-';
    const ink = '#30201b', dark = '#1c1d1b', umber = '#60381f', cream = '#fff0bd';
    const honey = '#dba651', glint = '#fff8d2', rust = '#b14726', patina = '#618782';
    const used = new Set();
    function paint(name) {
      if (!Object.prototype.hasOwnProperty.call(ramps, name)) return name;
      used.add(name);
      return 'url(#' + id + name.replace(/^[|*]/, '') + ')';
    }
    function gradient(name) {
      const radial = name[0] === '*', tag = radial ? 'radialGradient' : 'linearGradient';
      const attrs = radial ? 'cx=".38" cy=".32" r=".72"' :
        name[0] === '|' ? 'x2="1" y2="0"' : 'x2=".68" y2="1"';
      const stops = ramps[name].split(' ').map((col, i, a) =>
        '<stop offset="' + i / (a.length - 1) + '" stop-color="#' + col + '"/>').join('');
      return '<' + tag + ' id="' + id + name.replace(/^[|*]/, '') + '" ' + attrs + '>' + stops + '</' + tag + '>';
    }
    const style = (f, s, w, a) => ' fill="' + paint(f) + '"' +
      (s ? ' stroke="' + paint(s) + '" stroke-width="' + w + '"' : '') +
      (a !== 1 ? ' opacity="' + a + '"' : '') + '/>';
    const p = (d, f, s = ink, w = 1.8, a = 1) => '<path d="' + d + '"' + style(f, s, w, a);
    const l = (d, s = ink, w = 1.3, a = 1) => p(d, 'none', s, w, a);
    const e = (x, y, rx, ry, f, s = ink, w = 1.8, a = 1) =>
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + style(f, s, w, a);
    const c = (x, y, r, f, s = ink, w = 1.8, a = 1) => e(x, y, r, r, f, s, w, a);
    const b = (x, y, width, height, r, f, s = ink, w = 1.8, a = 1) =>
      '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="' + r + '"' + style(f, s, w, a);
    const g = (transform, body) => '<g transform="' + transform + '">' + body + '</g>';
    const at = (x, y, body, scale = 1) => g('translate(' + x + ' ' + y + ') scale(' + scale + ')', body);
    const turn = (deg, x, y, body) => g('rotate(' + deg + ' ' + x + ' ' + y + ')', body);
    const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
    const both = body => body + g('translate(240 0) scale(-1 1)', body);
    const label = (x, y, size, str, colour = ink, spacing = 1) =>
      '<text x="' + x + '" y="' + y + '" font-family="Georgia,serif" text-anchor="middle" font-weight="bold" letter-spacing="' +
      spacing + '" font-size="' + size + '" fill="' + colour + '">' + str + '</text>';
    const shadow = (x, y, rx, ry) =>
      e(x + 3, y, rx, ry, '#241512', null, 0, .13) + e(x, y, rx * .81, ry * .75, '#20120f', null, 0, .23) +
      e(x - 2, y - 1, rx * .57, ry * .48, '#180f0d', null, 0, .28);
    const screw = (x, y, r = 2.4) => c(x, y, r, 'gold', ink, .95) +
      l('M' + (x - r * .6) + ' ' + (y + r * .43) + 'l' + (r * 1.2) + ' ' + (-r * .86), umber, .86);
    const sparkle = (x, y, size = 1) => at(x, y,
      p('M0-8Q.8-.9 6 0Q.8.8 0 8Q-.8.8-6 0Q-.8-.8 0-8', glint, null), size);
    // Two paths keep fine graduations inexpensive when several lots share a screen.
    function ticks(x, y, r, n, length, col, width = 1, every = 5) {
      let small = '', large = '';
      for (let i = 0; i < n; i++) {
        const t = i * 2 * Math.PI / n;
        const point = radius => (x + radius * Math.sin(t)).toFixed(2) + ' ' + (y - radius * Math.cos(t)).toFixed(2);
        const mark = 'M' + point(r) + 'L' + point(r - (i % every ? length * .53 : length));
        if (i % every) small += mark;
        else large += mark;
      }
      return (small ? l(small, col, width) : '') + l(large, col, width * 1.6);
    }
    const gulls = (x, y, size = 1) => at(x, y,
      l('M0 0q5-2 8 2q2-5 8-5M18 5q3-1 5 1q2-3 5-3', '#3d4340', 1.35), size);
    const gear = (x, y, r) => c(x, y, r, 'brass') + ticks(x, y, r - .3, 24, 2.4, umber, .85, 1) +
      c(x, y, r * .71, 'gold', umber, 1) + screw(x, y, r * .31);

    function camera() {
      // The ground glass, leather carrying handle and walnut case sit behind the pleats.
      const body =
        p('M35 39L39 26Q40 18 51 16L99 9Q113 7 117 17L122 27L111 29L106 21Q105 18 100 19L53 25Q48 26 47 30L46 38Z', 'leather', ink, 2.5) +
        l('M39 32Q39 22 51 20L101 12Q111 10 114 20', '#db9554', 1.6) +
        l('M53 22l42-6M64 20l5-1', '#57311f', 1) +
        p('M16 40L126 24L148 34L149 139L39 159L16 144Z', 'redwood', ink, 2.8) +
        p('M16 40L39 51V159L16 144Z', 'wood') +
        p('M16 40L126 24L148 34L39 51Z', 'wood') +
        l('M19 40L125 25M41 49L145 33M19 44L19 142', '#f8bf71', 1.55) +
        p('M21 52L34 58V140L21 132Z', 'tar', ink, 1.5) +
        l('M23 56L31 60V108M23 128L23 87', '#81725a', 1.1) +
        repeat(10, i => l('M23 ' + (66 + 5.9 * i) + 'l7 3.5', '#867662', .65, .48)) +
        p('M39 51L148 34V140L39 159Z', 'redwood', ink, 2.1) +
        p('M44 56L142 41V135L44 152Z', 'tar', umber, 1.2) +
        l('M42 54L144 38M42 55V149M48 60L129 48', '#efad5e', 1.5) +
        p('M16 40L30 38L52 49V63L39 65L27 59V51L16 46Z', 'gold', ink, 1.4) +
        l('M28 42L40 48V63M29 51L37 55', umber, 1.1) + screw(45, 56) + screw(33, 56, 1.8) +
        p('M17 126L29 132V141L40 146L54 144V157L39 160L17 145Z', 'brass') +
        screw(24, 140) + screw(45, 152) +
        p('M35 34L49 32L57 38L40 41ZM102 24L117 22L126 27L109 30Z', 'gold', ink, 1.3) +
        screw(44, 36, 1.9) + screw(114, 26, 1.9) +
        p('M103 32L127 28L140 33L114 37Z', 'brass', umber, 1.2) +
        l('M61 39l34-5M54 43l16-2M71 38l4-1', '#f6bc75', 1.1) +
        l('M63 44q7-3 15-3t16-2l14-4M36 72v13m0 22v13M20 111v11', '#75321b', .85) +
        l('M41 62l4-1m-20 75 4 2m4 8 2 1m53-110 8-2', '#f8d68c', 1.15) +
        b(118, 23, 16, 9, 2, '|rim', ink, 1.25) +
        repeat(5, i => l('M' + (120 + i * 2.85) + ' 25v5', umber, .74)) +
        e(126, 23, 8, 2.7, 'gold', ink, 1.2) + l('M121 23l7-1', glint, 1);
      const bed =
        p('M37 151L147 133L222 157V169L114 190L37 161Z', 'redwood', ink, 2.5) +
        p('M37 151L145 132L222 157L114 178Z', 'wood') +
        p('M52 152L144 137L209 157L115 173Z', 'tar', ink, 1.4) +
        p('M114 178L222 157V168L114 190Z', 'leather') +
        l('M39 153L114 180L219 160M42 159L110 185', '#eda759', 1.6) +
        l('M61 150L121 171L202 156M81 148L145 167M98 143L160 164', honey, 2.3) +
        p('M116 176L217 157V164L116 184Z', 'gold', ink, 1.2) +
        l('M124 180L211 163', umber, .9) + screw(122, 180, 1.8) + screw(210, 162, 1.8) +
        p('M41 151L51 154V165L40 161ZM100 174L115 179V189L100 184Z', 'gold', ink, 1.2) +
        repeat(13, i => at(130 + i * 5.85, 177.1 - i * 1.1,
          l(i % 3 ? 'M0 0v1.5' : 'M0-1v3.5', '#68411e', .7))) +
        gear(91, 174, 8.4) + gear(201, 170, 7.3);
      const bellows = p('M51 58L135 45L193 66L196 151L120 168L51 141Z', 'fold', ink, 2.1) +
        repeat(9, i => {
          const x = 50 + i * 7.7, y = 55 + i * 2.6;
          return at(x, y,
            p('M0 0L83-13L92-9L10 5Z', '#442323', ink, 1.4) +
            p('M0 0L82-13L87-11L5 2Z', i % 3 === 1 ? '#aa6646' : '#905039', null) +
            l('M2 0L81-12.5', '#ec9c69', 1.13, .78) +
            p('M0 0L10 5V90L0 86Z', 'fold', ink, 1.4) +
            l('M1 2L1 83L5 85', '#bc7048', 1.2, .82) +
            l('M4 5L4 82', '#361d20', 1.3) +
            l('M2 5l2 5M2 78l2 3M5 0l11-2', '#eea866', .87, .62));
        });
      const standard = g('translate(119 76) skewY(-10)',
        b(-3, -3, 81, 95, 4, 'wood', ink, 2.5) + b(1, 0, 76, 90, 2, 'gold', ink, 1.3) +
        b(5, 4, 68, 82, 2, 'redwood', umber, 1.6) +
        b(9, 8, 60, 74, 3, 'tar', ink, 1.7) + b(11, 10, 56, 70, 2, 'none', '#9d7347', 1) +
        l('M3 86V2H73M7 72V22', cream, 1.2) +
        b(19, -9, 38, 12, 2, 'brass', ink, 1.4) + b(24, -6.5, 28, 6, 1, 'tar', ink, .9) +
        label(38, -1.6, 5.3, 'No.  3', cream) +
        screw(7, 7) + screw(71, 7) + screw(7, 83) + screw(71, 83) +
        b(22, 75, 35, 7, 1.3, 'gold', ink, 1.1) + label(39.5, 80.4, 5.1, 'FALKE', umber) +
        b(2, 20, 6, 48, 2, 'brass', ink, 1.1) + b(69, 20, 6, 48, 2, 'brass', ink, 1.1) +
        l('M4 22v37M70 21v19M12 17l3-3m50 0-3 3', '#f6d692', 1.05) +
        p('M12 28L10 15L14 12L19 25Z', 'steel', ink, 1.15) +
        b(9, 11, 8.5, 5, 1.5, 'gold', ink, .95));
      const struts =
        l('M33 95L90 169L122 133M33 95L58 151', ink, 8.3) +
        l('M33 95L90 169L122 133M33 95L58 151', '#b88039', 5.8) +
        l('M32 93L90 167L121 132M35 106L57 151', '#ffe49a', 1.6) +
        l('M45 113L76 153M99 161L115 142', umber, 1.15) +
        c(33, 95, 6.2, 'gold') + screw(33, 95) + screw(58, 151, 3.3) +
        screw(91, 168, 3.6) + gear(123, 133, 6.9) +
        l('M195 97L216 153L195 145', ink, 6.5) + l('M195 97L216 153L195 145', honey, 3.6) +
        screw(216, 153, 3.5);
      const lens = g('translate(174 118) skewY(-7) scale(.93 1)',
        c(-15, -5, 31.7, 'brass', ink, 2.2) + c(-11, -4, 30, 'tar') +
        c(-6, -2, 30.5, 'gold') + c(-3, -1, 29, 'brass') +
        l('M-34-11L-26-8M-31-16L-23-14M-28-21L-20-19', cream, 1.5) +
        c(0, 0, 31.3, 'gold', ink, 2.2) + ticks(0, 0, 30.2, 64, 2.2, '#764523', .85, 4) +
        c(0, 0, 27.1, 'tar', ink, 1.25) + c(0, 0, 23.3, 'none', '#b59256', .9) +
        c(0, 0, 21, 'gold', ink, 1.2) + c(0, 0, 18.7, '*lens', '#080f14', 2) +
        c(0, 0, 12.6, '#213740', '#528687', .8) +
        repeat(8, i => turn(i * 45, 0, 0, p('M-8-9Q-3-13 3-12L7-5L0-7Z', '#2f5055', '#14252d', .7))) +
        c(0, 0, 7.6, '#080f17', '#152329', 1.1) +
        repeat(7, i => turn((i - 3) * 13, 0, 0,
          label(0, -23.9, 3.2, 'ANASTAR'[i], '#f3d288', 0))) +
        repeat(5, i => turn(180 + (i - 2) * 12, 0, 0,
          label(0, -23.9, 3.2, '1:4.5'[i], '#f3d288', 0))) +
        c(-25.2, 0, 1, honey, null) + c(25.2, 0, 1, honey, null) +
        p('M-16-3Q-11-20 6-15Q-7-13-8-4Z', '#a2ddd1', null, 0, .79) +
        l('M-11 13Q1 20 12 10M5 14l4-2', '#68a0a9', 1.45) +
        p('M6-15Q14-13 16-5L10-7Z', '#b0e2d4', null, 0, .48) +
        l('M-27-12Q-21-26-7-29M15 24Q22 21 25 15', glint, 1.8) +
        c(-6, -7, 2, glint, null) + c(-1, -4, .9, glint, null) + sparkle(-21, -21, .71));
      return shadow(127, 180, 100, 11) + body + bed + bellows + standard + struts + lens;
    }

    function watch() {
      const chain = repeat(23, i => {
        const t = i / 22, x = 81 + 128 * t + 19 * Math.sin(t * 3.8);
        const y = 33 - 14 * Math.sin(t * 5.3) + 99 * t * t;
        return turn(Math.atan2(198 * t - 74 * Math.cos(t * 5.3), 128 + 72 * Math.cos(t * 3.8)) * 180 / Math.PI,
          x, y, e(x, y, 5.3, i % 2 ? 2 : 3.4, 'none', ink, 3.4) +
          e(x, y, 5.3, i % 2 ? 2 : 3.4, 'none', honey, 1.8) + l('M' + (x - 3) + ' ' + (y - 2) + 'h4', cream, 1));
      }) + turn(76, 195, 146, b(185, 143, 25, 6, 3, 'gold') + b(209, 137, 4, 18, 2, 'brass'));
      const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      return shadow(117, 178, 76, 9.5) + chain + turn(-19, 113, 111,
        e(113, 27, 16, 13, 'none', ink, 7) + e(113, 27, 16, 13, 'none', 'gold', 4.4) +
        l('M100 22Q105 12 118 16', cream, 1.5) +
        b(107, 30, 12, 21, 4, '|rim') + b(101, 31, 24, 10, 4, '|rim') +
        repeat(8, i => l('M' + (104 + i * 2.6) + ' 33v6', umber, .86)) +
        b(103, 42, 20, 6, 2, 'gold') +
        c(113, 114, 68, 'brass', ink, 2.7) + c(113, 110, 67, 'gold', umber, 1.6) +
        ticks(113, 110, 65.7, 96, 3.1, '#885127', .9, 4) + c(113, 110, 61.5, 'gold', umber, 1.2) +
        c(113, 110, 58, '*face', '#5d3c21', 2.3) + c(113, 110, 54.8, 'none', '#9d7848', .75) +
        ticks(113, 110, 53.8, 60, 4.9, '#503726', 1) +
        repeat(12, i => turn(i * 30, 113, 110,
          label(113, 72.2, 12.8, numerals[i], '#302723', -.45))) +
        c(113, 110, 32, 'none', '#b48a51', .76) +
        label(113, 91.8, 5.2, 'MARÉE', umber, 1.1) +
        l('M100 95h8m10 0h8M111 95q2-3 4 0q-2 2-4 0', umber, .7) +
        c(113, 133, 12.8, 'ivory', '#a37942', 1) + ticks(113, 133, 11.6, 30, 2.7, umber, .65) +
        l('M113 136L108 125', rust, 1.2) + c(113, 133, 1.45, 'brass', ink, .6) +
        turn(-57, 113, 110, p('M112 116L111 95Q105 91 113 80Q121 91 115 95L114 116Z', '#213640', dark, .9) +
          c(113, 90, 2.35, cream, null)) +
        turn(68, 113, 110, p('M112 119L111 81L113 65L115 81L114 119Z', '#234454', dark, .9) +
          l('M113 77V100', '#789b93', .9)) +
        c(113, 110, 4.3, 'gold', ink, 1.4) + screw(113, 110, 1.9) +
        l('M64 82Q74 62 99 56M60 91l2-4M130 163Q145 159 154 148', glint, 2, .78) +
        l('M52 99Q55 74 77 59M147 162Q162 155 172 135', glint, 2.1) +
        l('M76 149l-2 4m4-3-1 4M157 79l-6 10l3 5-6 9', '#866e49', .72, .6) +
        sparkle(62, 72, .97) + sparkle(160, 151, .65));
    }

    function tin() {
      const scene =
        e(120, 63, 66, 32, 'brass', cream, 1.25) + e(120, 63, 61, 29, 'paper', ink, 1.1) +
        e(120, 63, 57, 26.4, '#a4c5bf', '#365161', 1.2) +
        p('M65 67Q76 58 89 59Q96 51 115 56Q130 43 143 52Q158 51 176 64L170 69L120 79Z', '#f7e2b6', null) +
        e(140, 55, 10, 7.5, '#d98544', null) +
        p('M64 66Q90 62 112 66T176 65Q168 87 120 89Q77 87 64 66Z', '#36687a', null) +
        p('M77 76L96 67L111 65L131 72L141 78L121 82L95 81Z', '#304452', null) +
        p('M96 68L100 50H109L114 69Z', 'ivory', '#453836', 1.2) +
        p('M99 55L110 52L111 57L98 61ZM98 64L112 60L113 64L97 68Z', rust, null) +
        b(99, 45, 11, 6, 0, 'gold', ink, 1) + p('M95 45L104 40L114 45Z', rust, ink, 1) +
        l('M96 51H113M104 45V50M104 41V38M104 66V68', ink, 1.1) +
        p('M112 66V61H123V68ZM110 61L116 57H123L126 61Z', 'red', ink, 1) +
        l('M148 58V70M138 70h18l-3 3h-11Z', ink, 1) + p('M146 59L138 68H146Z', glint, null) +
        l('M73 68h14m-8 3h5m45-3h10m14 7h6m-61 7h21m5-2h10m-15 5h10', cream, 1.1) + gulls(77, 52, .56);
      return shadow(120, 172, 92, 12) +
        p('M30 66H210V140C210 193 30 193 30 140Z', '|tin', ink, 2.6) +
        p('M30 134C30 184 210 184 210 134V142C210 194 30 194 30 142Z', '|rim', ink, 1.5) +
        l('M31 131C33 178 206 180 209 131M32 138C35 185 206 185 208 138', '#f1ca7e', 1.35) +
        l('M35 88V137M39 93V143M201 91V142', '#c4e0ce', 1.35, .43) +
        both(l('M46 111Q66 118 80 119M47 140Q60 149 77 151', honey, 1.2) +
          p('M58 141L51 127L61 131L67 125L71 142Z', '#b48342', umber, 1) +
          l('M61 139q-3-10-10-11m12 13q1-9 5-13', cream, 1.1)) +
        p('M77 117Q119 123 163 117Q164 124 173 125V146Q165 147 162 153Q119 161 78 153Q75 148 67 146V125Q76 124 77 117Z', 'gold', ink, 1.6) +
        p('M79 121Q120 127 160 121Q163 128 169 128V143Q161 144 159 150Q119 156 81 150Q78 145 71 143V128Q78 127 79 121Z', '#17374c', '#ffe8ad', 1) +
        label(120, 140, 13.2, 'HARBOUR', '#f5d490', 1.25) + label(120, 149, 6.3, 'BISCUITS', cream, 1.6) +
        p('M26 61H214V77C214 130 26 130 26 77Z', '|tin', ink, 2.3) +
        l('M27 72C27 126 213 126 213 72', honey, 3.7) +
        l('M27 70C27 124 213 124 213 70', cream, 1.1) +
        e(120, 62, 94.5, 42.6, 'blue', ink, 2.5) + e(120, 62, 91, 40, 'none', honey, 2.6) +
        e(120, 62, 86.8, 37, 'none', '#ecd8a3', .95) +
        repeat(24, i => {
          const t = Math.PI * i / 12;
          return e(120 + 78 * Math.cos(t), 62 + 34.8 * Math.sin(t), 2.5, 1.2, honey, null);
        }) + scene +
        l('M33 53Q42 35 82 27M42 79q11 10 34 15M147 101l8-1', '#fff1be', 2.1) +
        l('M53 94l9-4m-7 6l4-1M178 101l7-1m1-3l6-3M47 146l5-4m-1 6l5-3M182 145l7-8', '#dda865', 1.2) +
        l('M45 133l1-9m4 8l2-6m135-2l5-9m3 13v-6', '#162937', 1.4, .75);
    }

    function violin() {
      const outline = 'M120 69C106 61 87 68 84 85Q82 96 87 105L82 110Q94 109 95 121Q96 134 81 134L85 139C56 174 84 202 113 200L120 198L127 200C156 202 184 174 155 139L159 134Q144 134 145 121Q146 109 158 110L153 105Q158 96 156 85C153 68 134 61 120 69Z';
      const timber = p(outline, 'leather', ink, 2.8) +
        at(0, -4, p(outline, '|reed', ink, 2.4)) +
        g('translate(120 129) scale(.93 .94) translate(-120 -133)', p(outline, 'none', '#632619', 1.4)) +
        g('translate(120 129) scale(.90 .91) translate(-120 -133)', p(outline, 'none', '#e69550', .85)) +
        l('M119 69V191M121 71V189', '#662413', .86, .8) +
        both(l('M104 73Q87 80 93 98M91 141Q72 158 86 177M88 180l5 4', '#ffc67c', 2, .85) +
          l('M101 80l-1 25m3-23v14m-8 40-2 28m14-31-2 49m-5-43-2 27m13-83-1 81', '#ffbd68', .7, .45) +
          p('M106 102Q99 103 104 110Q109 114 101 125Q93 135 98 139Q103 142 104 137Q102 134 100 137Q97 135 103 129Q112 118 106 108Q104 106 107 106Q110 103 106 102Z', '#301a17', ink, .65) +
          l('M100 121l7 2', ink, 1.6));
      const fittings = p('M115 73L114 12Q110 8 113 2Q121-5 127 2Q130 7 125 13L126 74Z', 'wood', ink, 2.2) +
        c(120, 6, 6.7, 'redwood', ink, 1.4) + l('M117 8q-2-5 3-5q5 1 2 5q-3 2-3-1', honey, 1.1) +
        b(116, 12, 8, 22, 1, 'tar', ink, 1.2) +
        repeat(4, i => at(120, 15 + i * 5.3, g('scale(' + (i % 2 ? -1 : 1) + ' 1)',
          l('M-3 0H10', ink, 2.4) + e(11, 0, 3.3, 4.1, 'tar', ink, 1.2) + l('M10-2l2 1', cream, .9)))) +
        p('M115 35H125L130 102H110Z', 'tar', ink, 1.7) +
        p('M108 122L113 117H127L132 122L129 126L127 123H113L111 126Z', 'ivory', umber, 1.1) +
        p('M109 145Q120 141 131 145L125 180L123 196H117L115 180Z', 'tar', ink, 1.8) +
        p('M91 174C94 166 112 169 122 179Q132 192 116 195C102 196 89 187 91 174Z', 'tar', ink, 1.6) +
        l('M95 174Q101 169 115 178M115 150L118 166', '#91836b', 1.4) +
        repeat(4, i => l('M' + (117 + i * 2) + ' 30L' + (114 + i * 4) + ' 121V147', i < 2 ? '#f5dfb2' : '#cda877', .85) +
          c(114 + i * 4, 147, 1.25, 'gold', ink, .6)) + b(115, 193, 10, 6, 2, 'tar');
      const bow = turn(52, 126, 111,
        p('M122 1L128 8Q124 96 123 205H120Q120 81 119 6Z', 'redwood', ink, 1.5) +
        l('M128 8L130 195', '#f9dda1', 2.6) + l('M130 9V195', umber, .8) +
        b(119, 173, 12, 22, 1, 'tar', ink, 1.2) + c(125, 185, 2.8, 'ivory', honey, .7) +
        b(118, 166, 7, 9, 1, 'gold', ink, 1) + b(119, 201, 6, 6, 1, 'gold', ink, 1));
      return shadow(106, 181, 79, 10) + turn(34, 120, 103, at(-8, -3, timber + fittings)) + bow;
    }

    function brooch() {
      const lower = p('M118 103C99 79 56 94 48 124Q43 141 56 145Q54 160 69 158Q81 175 91 161L95 175Q99 183 103 170Q101 156 112 146Q118 135 118 103Z', 'gold', ink, 2.4) +
        p('M113 108C99 97 70 95 54 121Q50 133 60 141Q60 153 72 153Q80 166 92 153Q106 147 113 108Z', 'petrol', umber, 1.6) +
        l('M111 111Q79 112 57 138M111 111Q85 121 71 152M111 115Q93 137 90 154', honey, 1.8) +
        p('M106 119Q96 156 79 148C58 139 80 114 106 119Z', 'gold', umber, 1.1) +
        e(86, 134, 10.5, 11, '*ruby', ink, 1.4) + c(83, 130, 2.4, cream, null) +
        l('M71 115Q55 122 58 133M64 145l3 2M98 165l1 5', cream, 1.3);
      const upper = p('M118 97C102 67 75 37 31 34Q8 33 16 54Q19 67 27 72Q24 87 38 92Q40 108 56 108Q65 125 82 117Q96 125 115 108Z', 'gold', ink, 2.6) +
        p('M113 98C93 69 71 45 30 40Q15 38 22 54Q24 65 34 71Q29 84 44 89Q45 101 59 102Q68 116 82 111Q98 120 113 104Z', 'petrol', '#583823', 1.5) +
        p('M109 97Q69 53 24 48Q26 41 36 44Q82 53 109 97Z', '#63a89c', honey, 1.2) +
        p('M108 101Q73 75 35 71Q45 93 66 92Q85 92 108 101Z', 'enamel', honey, 1.45) +
        l('M111 104Q75 96 58 102M109 103Q76 105 82 111M68 92L51 78L40 58M71 66Q62 75 61 85M84 76L79 90', honey, 1.6) +
        p('M86 82Q59 81 49 67C38 47 75 55 86 82Z', 'gold', umber, 1.2) +
        e(63.5, 66, 10.4, 9.3, 'tar', ink, 1.3) + e(64, 66, 7.6, 6.7, '*opal', honey, 1) +
        c(62, 64, 2.9, cream, null) +
        p('M24 50Q39 53 42 65Q30 65 24 50ZM38 77L51 82Q49 93 38 77ZM50 94L61 94Q58 103 50 94Z', 'red', honey, 1.25) +
        l('M21 43Q29 32 64 46M30 74q0 12 11 14M47 98q3 7 11 6M66 110q5 5 10 4', glint, 1.3) +
        c(73, 99, 2.3, cream, umber, .8) + c(81, 100, 1.8, honey, umber, .8) +
        c(89, 101, 1.4, honey, umber, .7);
      const body = both(l('M118 77Q118 50 95 37Q83 29 89 21Q94 16 99 24', ink, 4.7) +
        l('M118 77Q118 50 95 37Q83 29 89 21Q94 16 99 24', honey, 2.3) +
        c(99, 25, 4.4, '*opal', ink, 1.4)) +
        p('M110 100Q105 141 120 165Q135 141 130 100Z', 'gold', ink, 2.3) +
        repeat(5, i => e(120, 122 + i * 6.8, 10 - i * 1.15, 6.7 - i * .61, 'gold', umber, 1.3)) +
        e(120, 76, 11, 12, 'gold') + both(c(113, 72, 4, '*ruby', ink, 1.1)) +
        e(120, 102, 16, 25, 'gold', ink, 2.1) + e(120, 102, 12, 20.5, '*opal', ink, 1.5) +
        p('M111 101Q112 86 123 85Q116 92 117 98Z', '#d2f3ce', null, 0, .8) +
        l('M124 117q5-6 5-12', '#68b3ac', 1.5) + sparkle(114, 90, 1.1) + sparkle(177, 64, .75);
      return shadow(118, 173, 81, 10) + both(lower + upper) + body;
    }

    function postcard() {
      const reverse = turn(8, 121, 106,
        b(30, 43, 182, 128, 2, 'paper', ink, 2.2) + b(33, 46, 176, 122, 1, 'none', '#b98952', .8) +
        l('M121 61V159M130 131H196M130 144H196M130 157H196', '#886d58', .86) +
        label(120, 57, 8, 'POST CARD', umber, 2.5) +
        b(175, 51, 26, 29, 1, '#7b9b8a', umber, 1) + b(178, 54, 20, 23, 1, 'none', cream, 1.3) +
        e(188, 64, 7, 8, '#467166', cream, 1) + label(188, 68, 9, '4', cream) +
        repeat(4, i => l('M162 ' + (66 + 3 * i) + 'q8-4 17 0t17 0', ink, .85, .7)) +
        c(160, 69, 13, 'none', '#4d433b', 1) + c(160, 69, 10, 'none', '#4d433b', .8) +
        label(160, 71, 5, '1958', ink, .15) +
        l('M142 136q8-8 12-6t8-2q2 3 8-2t14 1M154 153l10-7-3 5q6-6 9-4t14-1', '#425260', 1.2));
      const print = b(24, 37, 178, 123, 1.6, 'paper', ink, 2.15) +
        b(31, 44, 164, 98, 0, '#9dc3be', '#73432b', 1.5) +
        c(155, 74, 20, '#f4c578', null) +
        p('M32 79Q36 70 53 70Q63 61 84 71L112 78ZM106 61Q113 57 120 58Q130 48 142 58L154 61ZM138 88Q153 84 169 87Q181 76 194 83V93H138Z', '#f3e5c4', null) +
        p('M32 103L32 88L53 79L80 88L100 87L130 99L169 92L194 94V141H32Z', '#668683', null) +
        p('M32 101Q82 103 114 99L194 97V142H32Z', 'enamel', null) +
        p('M32 116L91 105L109 115Q68 125 65 142H32Z', '#dab577', null) +
        repeat(5, i => at(36 + 13.5 * i, 89 + i * 2.3,
          b(0, 0, 14, 17 - i, 0, i % 2 ? '#f5daa6' : '#f6edce', '#65402b', .85) +
          p('M-2 0L6-8L16 0Z', i % 2 ? '#9a3925' : '#b95534', '#523b2e', .8) +
          b(3, 4, 3.2, 5, 0, '#344c4e', null) + b(9, 6, 3, 7, 0, '#53746e', null))) +
        p('M127 120Q147 124 173 118L166 127L138 129Z', '#542b21', ink, 1.1) +
        p('M150 76L129 117L150 116ZM154 87L155 117L170 115Z', '#fff1cb', '#4c4a3e', 1) +
        l('M152 72V123M132 123L168 121', '#30302c', 1.2) +
        p('M152 72L140 75L152 78Z', rust, null) +
        l('M107 110h12m-5 7h8m-21 7h13m18 8h29m-13 3h7m8-3h10m3-22h12m-13-4h8m-97 27h17', cream, 1.2) +
        gulls(66, 60, .85) + gulls(110, 82, .67) +
        p('M31 141V117L54 114L65 122L87 127L96 141Z', '#264f51', null) +
        l('M34 134l16-15m-4 18l17-9m-4 10l14-6', '#819b70', 2.2) +
        l('M31 44H195V142H31Z', umber, 1) + label(112, 154, 8.5, 'GREETINGS FROM THE BAY', '#8e3926', 1.35) +
        p('M24 139V160H39L34 151Z', '#b28558', umber, .95) +
        p('M24 139L40 154L34 151Z', '#f5e1b4', null) +
        l('M183 38l4 15-1 6 6 11M32 41l12-1m-15 4v13M167 146l11-2', '#b88455', .9, .8) +
        l('M184 38l4 15-1 6 6 11', cream, .9);
      return shadow(117, 175, 96, 11) + at(7, -3, reverse) +
        at(-5, 0, turn(-10, 112, 101, b(27, 40, 178, 122, 2, '#45261e', null, 0, .28) + print));
    }

    function compass() {
      const lid = turn(-9, 116, 79,
        b(104, 8, 25, 11, 3, '|rim') + e(116, 64, 68, 52, 'brass', ink, 2.6) +
        e(116, 63, 64, 48, 'gold', ink, 1.5) + e(116, 63, 58, 43, 'petrol', umber, 2) +
        e(116, 63, 54, 39, 'none', honey, 1) +
        repeat(14, i => {
          const t = Math.PI * (.94 + i * .087);
          return c(116 + 50 * Math.cos(t), 63 + 35 * Math.sin(t), 1.2, honey, null);
        }) +
        l('M116 46V79M99 52H133M89 62Q97 78 116 80Q135 78 143 62', ink, 6.5) +
        l('M116 46V79M99 52H133M89 62Q97 78 116 80Q135 78 143 62', honey, 3.65) +
        c(116, 42, 6, 'none', honey, 3) +
        p('M84 57L98 64L89 66L85 72ZM148 57L134 64L143 66L147 72Z', 'gold', umber, 1) +
        l('M61 46Q75 22 105 19M141 23l10 5', glint, 1.5));
      const dial = g('translate(120 122) scale(1 .60)',
        c(0, 0, 81, 'gold', ink, 2.7) + c(0, 0, 75.5, 'tar', ink, 2.2) +
        c(0, 0, 71, '*face', honey, 2.8) + ticks(0, 0, 68, 96, 7, ink, 1, 4) +
        c(0, 0, 60, 'none', umber, 1.25) + c(0, 0, 44, 'none', '#a0743b', .9) +
        c(0, 0, 29, 'none', '#84603c', 1) +
        repeat(16, i => turn(i * 22.5, 0, 0,
          p('M0 0L-6-9L0-' + (i % 2 ? 26 : i % 4 ? 38 : 45) + 'L6-9Z', i ? '#24484a' : rust, ink, .9) +
          p('M0 0L0-' + (i % 2 ? 26 : i % 4 ? 38 : 45) + 'L6-9Z', 'ivory', ink, .85))) +
        label(0, -46, 15, 'N', '#a63522') + label(0, 57, 15, 'S') +
        label(-51, 5, 14, 'W') + label(51, 5, 14, 'E') +
        turn(31, 0, 0, p('M0-57L7 0L0 57L-7 0Z', 'steel', ink, 1.8) +
          p('M0-57L7 0L-7 0Z', 'red', ink, 1.2) + l('M0-49L-4-4M4 4L0 48', cream, 1.35)) +
        c(0, 0, 8.5, 'gold', ink, 1.5) + screw(0, 0, 3.7) +
        l('M-65-17Q-54-53-18-64M42 52Q52 45 58 35', glint, 3.6, .84));
      return shadow(121, 176, 83, 11) + lid +
        b(84, 76, 72, 13, 4, '|rim') + p('M39 121H201V135C201 201 39 201 39 135Z', '|rim', ink, 2.6) +
        l('M40 131C42 195 198 195 200 131', umber, 1.6) +
        l('M41 134C43 198 197 198 199 134', honey, 1) +
        dial + b(108, 167, 24, 13, 3, 'brass', ink, 1.45) + screw(120, 174, 3.4) +
        l('M44 106Q54 91 78 82M158 163l11-5M60 160l5 4', cream, 1.8) + sparkle(64, 87, .95);
    }

    function lantern() {
      const handle = l('M74 98Q47 67 70 35Q89 8 120 8Q165 7 180 52Q188 77 165 98', ink, 5.4) +
        l('M74 98Q47 67 70 35Q89 8 120 8Q165 7 180 52Q188 77 165 98', '#90907a', 2.4) +
        l('M67 43Q80 13 111 10M167 29l5 8', cream, 1.15) +
        b(99, 5, 42, 8, 4, 'tar', ink, 1.6) + l('M103 7h30', '#847158', 1.4) +
        c(120, 35, 10, 'none', ink, 5.4) + c(120, 35, 10, 'none', honey, 2.6);
      const frame = both(
        p('M109 51Q68 48 65 84L60 126Q59 152 85 163L95 148Q74 142 75 126L79 86Q80 66 108 66Z', 'petrol', ink, 2.6) +
        l('M96 54Q72 55 69 83L64 126Q64 143 78 151', '#80a59b', 2.15) +
        l('M76 85L72 127Q72 143 88 150', '#142c2e', 1.6) +
        l('M68 104l1-8M65 124v6M72 66l5-4', '#d2bd86', 1.4) +
        b(61, 83, 21, 14, 4, 'brass', ink, 1.6) + screw(70, 90, 4) +
        l('M79 144L89 139', ink, 3.5));
      const globe =
        p('M95 70Q93 91 84 106C70 131 89 153 120 154C151 153 170 131 156 106Q147 91 145 70Z', '*fire', ink, 2.4) +
        p('M94 78Q98 90 87 111Q78 124 90 137Q97 148 110 147Q81 134 99 104L106 77Z', '#ffec9d', null, 0, .54) +
        p('M145 83Q148 102 155 112Q165 139 133 146Q153 133 146 117Q138 96 138 80Z', '#923519', null, 0, .38) +
        e(120, 132, 22, 7, '#c35f1e', '#91451f', 1.1) +
        p('M104 137L108 124L114 122H126L132 124L136 137Z', '|rim', umber, 1.4) +
        e(120, 124, 11.6, 3.5, 'tar', umber, 1.3) +
        p('M120 125C102 124 109 107 116 101Q123 93 118 85Q132 94 127 107L132 103C139 115 131 125 120 125Z', '#ffe17c', '#d47128', 1.35) +
        p('M120 123Q111 120 117 109L120 102Q123 110 127 113Q130 121 120 123Z', '#fffde4', null) +
        l('M120 125V120', ink, 2.2) + l('M99 81Q97 97 90 109M87 116Q84 127 92 134', '#fffae0', 3.6, .9) +
        l('M141 82Q142 98 151 111M155 121l-1 6', '#ffd989', 1.65) +
        both(l('M83 76Q92 107 134 134L150 145', ink, 4.1) +
          l('M83 76Q92 107 134 134L150 145', '#98734c', 1.8)) +
        l('M79 118Q120 129 161 118', ink, 3.9) + l('M80 117Q120 128 160 117', '#d7ab68', 1.8);
      const hood =
        p('M81 72L99 58L101 41H139L141 58L159 72Q120 84 81 72Z', 'petrol', ink, 2.25) +
        e(120, 42, 23.5, 6, 'enamel', ink, 1.85) + e(120, 40, 16, 3.8, 'petrol', ink, 1.3) +
        repeat(7, i => b(104 + i * 4.7, 48, 3.1, 8.6, 1.45, '#112326', '#897a52', .55)) +
        l('M98 59Q120 65 142 59M87 70Q120 78 154 70', ink, 2) +
        l('M99 61Q113 65 125 64M88 68l15-6M105 40q9-3 15-2', '#a8bd9d', 1.6) +
        p('M79 70Q119 79 161 70L163 76Q120 87 77 76Z', '|rim', ink, 1.7);
      const tank = p('M81 146Q120 157 159 146L170 164L169 175Q120 190 71 175L70 164Z', 'petrol', ink, 2.5) +
        e(120, 148, 40, 9.5, 'enamel', ink, 1.75) + e(120, 145, 30, 7.5, 'tar', ink, 1.6) +
        p('M90 140Q120 149 150 140V147Q120 155 90 147Z', '|rim', ink, 1.6) +
        l('M75 162Q120 175 165 162M73 171Q120 185 167 171', '#102f34', 2.3) +
        l('M76 164Q120 177 164 164M76 173Q96 180 130 179', '#88aea0', 1.3) +
        turn(-17, 162, 151, b(151, 145, 22, 11, 3, '|rim', ink, 1.6) +
          e(162, 146, 10.5, 3, 'gold', ink, 1.3)) +
        gear(120, 166, 9.3) + l('M82 160l3-4m-1 6 3-2m53 15 7-2m10-6 3-2', '#daac6b', 1.3);
      return shadow(121, 181, 61, 9) + at(0, 2, handle + frame + globe + hood + tank);
    }

    function ship() {
      // A low cradle leaves the cork and the bottle heel clear of the tabletop.
      const cradle = b(53, 162, 148, 17, 5, 'redwood', ink, 2.3) + b(48, 173, 158, 9, 3, 'wood', ink, 2) +
        l('M53 175H201M60 166h115', '#eea866', 1.45) +
        p('M62 152H87L94 171H56ZM172 152H195L201 171H166Z', 'wood', ink, 2) +
        b(94, 164, 71, 13, 2, 'gold', ink, 1.3) + screw(99, 170.5, 1.6) + screw(160, 170.5, 1.6) +
        label(129, 173.4, 7, 'AURORA', ink, 1.4);
      const outline = 'M31 77H63Q73 77 82 64Q94 38 116 38L201 38Q223 38 225 66V132Q224 159 203 161H116Q94 161 83 136Q75 119 62 119H31Z';
      const glass = p(outline, '|glass', '#162e30', 2.65, .94) +
        p('M38 81H66Q79 81 87 65Q98 43 118 43H199Q216 44 216 70V130Q216 153 199 155H116Q97 154 87 132Q79 115 66 115H38Z', '#b4cbb0', '#446e65', 1.4, .82) +
        p('M82 117Q101 130 120 117T160 117T215 112L215 135Q211 155 198 155H117Q96 155 87 132Z', '#447b78', null) +
        p('M86 132Q102 128 113 133Q130 137 140 133Q166 126 186 131L214 127Q212 154 197 155H117Q95 154 86 132Z', 'petrol', null) +
        l('M40 107H64Q75 108 82 114M110 149q17 4 38 2m4 0h9m11 1h16', '#93b5a0', 1.3);
      const rigging = l('M86 114L115 75L148 55L180 71L205 121M100 121L148 55L195 123M120 122L148 64L166 125M95 120L116 78L133 124M164 121L181 75L198 118', '#604931', .88) +
        l('M115 123V70M148 124V53M181 122V65M79 112L104 124', ink, 2.15) +
        p('M148 54Q160 48 168 54L160 56L166 59Q154 56 148 61Z', 'red', umber, .74) +
        p('M115 70l12 2-12 4ZM181 65l13 3-13 3Z', rust, umber, .7);
      const sails = [[115, 77, 9, 13], [115, 92, 12, 21], [148, 63, 10, 13], [148, 78, 13, 15],
        [148, 95, 16, 20], [181, 74, 9, 14], [181, 90, 12, 21]].map(([x, y, w, h]) =>
        at(x, y, g('scale(' + (w / 12) + ' ' + (h / 18) + ')',
          p('M-10 0H11Q6 10 12 18Q0 14-13 18Q-16 9-10 0Z', 'ivory', '#503c27', 1.05) +
          l('M-13 0H13M-10 16Q0 13 10 16', '#60452c', 1) +
          l('M-3 2Q-7 9-5 14M4 2Q1 8 4 14', '#c19c68', .85) +
          l('M-10 4l-2 8', glint, 1.4)))).join('') +
        p('M105 88L84 111L99 115ZM194 94L207 114L196 111Z', 'ivory', umber, .9);
      const hull = p('M88 116L111 120H166L171 115L199 113L194 129Q183 137 164 138L113 135Q99 133 88 116Z', 'redwood', ink, 1.65) +
        l('M94 121Q130 128 174 122L195 119M102 129Q158 136 193 126', honey, 1.5) +
        repeat(11, i => b(106 + i * 7.7, 125 + 1.9 * Math.sin(i / 3) - i * .26, 3.6, 3.4, .3, dark, honey, .56)) +
        b(177, 115, 15, 5, .5, 'gold', ink, .8) + l('M182 115V120M187 115V120', ink, .95) +
        p('M92 133Q102 128 111 134Q123 139 138 133Q157 139 170 134Q182 129 194 134Q202 135 212 129Q211 145 197 149H111Q98 147 92 133Z', '#2c6269', null) +
        l('M95 134q7-4 14 0t13 1m11 4q6-5 16-1t18-1m6-4q6-4 13-1t17 0m-91 11h18m39 1h19m-41 3h6', '#d6e0bf', 1.4);
      const cork = b(11, 81, 42, 34, 5, 'wood', ink, 1.8) + e(13, 98, 5, 16.3, 'brass', ink, 1.5) +
        l('M21 86l5 1m-6 9 3-1m-4 11h6m-2 4h3m8-18 7-2m4 14h4M36 108l6-1', '#60331c', 1.5) +
        b(28, 73, 12, 50, 5, 'enamel', '#1d3430', 2) + b(40, 78, 17, 40, 2, '#43877a', ink, .85, .55) +
        l('M31 80V98M44 84H68M46 111H65', '#cbe5c6', 2.1);
      const reflections = l(outline, '#213432', 2.1) +
        l('M72 81Q85 79 91 61Q101 44 117 44H174M184 44H198Q214 44 216 62', '#f3f5d2', 3.1, .9) +
        p('M92 68Q97 50 120 49H176L164 55L117 56Q104 56 92 68Z', glint, null, 0, .44) +
        l('M221 66V131Q221 145 211 153M103 154Q109 158 126 158H184', '#91b5a4', 2.85) +
        l('M211 61q3 10 2 24m0 7v7M78 109q6 2 10 9', '#ecf7d8', 2.2) +
        l('M201 46Q213 60 210 96V131Q209 148 197 154', '#30615c', 1.5, .68) + sparkle(96, 54, .7);
      return shadow(130, 180, 90, 8.5) + cradle + glass + rigging + sails + hull + reflections + cork;
    }

    function typewriter() {
      const paper = p('M64 72Q68 48 59 12L171 8Q182 29 177 72Z', 'paper', ink, 2) +
        p('M151 9L171 8L174 24L165 17Z', '#d2ad71', umber, .86) +
        l('M62 15L150 12M68 28L71 53', '#fff8dc', 1.65) +
        label(108, 27, 5.3, 'THE HARBOUR', '#544132', 1.25) +
        repeat(5, i => at(78, 32 + i * 4.4,
          l('M0 0h8m3 0h16m4 0h8m4 0h' + (i % 2 ? 14 : 9) +
            (i < 4 ? 'm3 0h11m3 0h' + (i % 2 ? 5 : 14) : ''), '#615443', 1.3, .82)));
      const carriage = b(23, 58, 194, 11, 3, 'steel', ink, 2) +
        b(36, 54, 168, 29, 6, 'tar', ink, 2.2) + b(41, 58, 158, 16, 5, 'steel', ink, 1.5) +
        b(48, 61, 144, 10, 4, '#211e1b', ink, 1) +
        b(62, 54, 116, 17, 1, 'ivory', ink, 1) +
        b(47, 57, 146, 3.8, 1.8, 'steel', ink, .9) +
        both(b(17, 51, 15, 23, 4, 'tar', ink, 2) +
          l('M20 54V69M24 54V69M28 54V69', '#7c7965', .9) +
          b(41, 51, 12, 31, 3, 'petrol', ink, 1.7) + b(72, 53, 8, 12, 2, 'tar', ink, 1.2) +
          l('M75 55v7M44 54v14', '#a8b8a0', 1.35)) +
        l('M48 65L28 38L13 40', ink, 6.7) + l('M48 65L28 38L13 40', '#a4a897', 3.6) +
        b(8, 35, 18, 8, 3, 'tar', ink, 1.6) + l('M11 37h10', '#b9aa89', 1.35);
      const shell = both(b(36, 165, 27, 17, 4, 'tar', ink, 2)) +
        p('M34 79Q34 73 43 73H197Q206 73 206 79L218 147V165Q217 177 205 177H35Q23 177 22 165V147Z', 'petrol', ink, 2.65) +
        p('M37 82H203L201 128H39Z', 'tar', ink, 1.65) +
        p('M34 85Q35 76 41 76H199Q205 76 206 85L210 115H30Z', 'enamel', ink, 1.8) +
        both(e(61, 87, 21, 8.2, 'tar', ink, 1.8) + e(61, 86, 16, 5.7, 'none', '#7f806c', 1.2) +
          e(61, 86, 9.5, 3.9, 'tar', '#9c9172', .85) + e(61, 85.5, 3, 1.9, 'gold', ink, .9)) +
        p('M77 78H163Q153 108 120 108Q87 108 77 78Z', 'tar', ink, 1.8) +
        repeat(25, i => {
          const t = (i - 12) * .098;
          return l('M' + (120 + 40 * Math.sin(t)) + ' ' + (73 + 31 * Math.cos(t)) +
            'L' + (120 + 20 * Math.sin(t)) + ' ' + (72 + 14 * Math.cos(t)), '#a39c81', 1.15);
        }) +
        p('M107 67H133L128 87H112Z', 'steel', ink, 1.4) + b(115, 66, 10, 14, 1, 'tar', ink, 1.1) +
        b(118, 64, 4, 17, 1, 'red', ink, .86) +
        p('M30 101Q120 115 210 101L216 147L207 163H33L24 147Z', 'petrol', ink, 1.85) +
        p('M42 110H198L205 153Q205 158 199 158H41Q35 158 35 153Z', 'tar', ink, 1.8) +
        l('M30 119L27 147Q27 169 39 170H180M39 79H73M170 79H198M210 114l2 15', '#80b4a1', 1.6) +
        b(92, 96, 56, 14, 4, 'gold', ink, 1.45) + b(95, 98, 50, 10, 2, '#183a3e', umber, .8) +
        label(120, 105.5, 7.4, 'ATLAS', cream, 1.75) + screw(39, 101) + screw(201, 101);
      const keys = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row, i) =>
        repeat(row.length, j => at(120 + (j - (row.length - 1) / 2) * (13.7 + i * .72), 115 + i * 10.1,
          e(0, 2.4, 6.3, 5.3, 'steel', ink, 1.25) + e(0, 0, 6.35, 5.15, 'ivory', ink, 1.15) +
          e(0, 0, 4.9, 3.8, 'none', '#947045', .56) + label(0, 2.18, 6.6, row[j], '#252a27', 0)))).join('') +
        both(b(42, 141, 18, 10, 3, 'steel', ink, 1.4) + b(43, 140, 16, 8, 3, 'ivory', ink, 1.2) +
          l('M48 144h6m-3-2-3 2 3 2', ink, 1)) +
        b(68, 153, 104, 12, 4, 'tar', ink, 1.6) + b(69, 152, 102, 9, 4, 'ivory', ink, 1.4) +
        l('M74 154H159', glint, 1.35) + l('M42 173h147M199 172q11-1 13-9', '#1d3331', 1.25);
      return shadow(120, 178, 103, 10.5) + paper + carriage + shell + keys;
    }

    function keyArt() {
      const tag = turn(14, 159, 122,
        p('M142 80L177 80L187 91L187 164L134 164V91Z', 'paper', ink, 1.9) +
        p('M137 93L144 84H175L183 93V159H137Z', 'none', '#aa7946', 1.15) +
        c(160, 94, 6, 'brass', umber, 1.3) + c(160, 94, 3, '#4d3021', ink, .9) +
        label(160, 113, 6.3, 'LOCKER', '#86542b', 1.1) +
        label(160, 138, 24, '27', '#883421', .2) + l('M145 145H175M150 148H170', umber, .95) +
        l('M180 156l-8 7m5-6-4 3m-32-53 3-4', '#b4895d', 1.3));
      const string = l('M166 97Q182 90 186 63Q188 38 172 45Q159 53 181 59Q218 75 166 97', ink, 4.6) +
        l('M166 97Q182 90 186 63Q188 38 172 45Q159 53 181 59Q218 75 166 97', '#bb8d58', 2.7) +
        l('M168 96Q185 84 186 66M181 59Q197 69 190 79', '#ffe1a0', .95);
      const key = b(106, 68, 28, 12, 4, 'brass', ink, 1.7) +
        b(111, 73, 18, 124, 6, '|rim', ink, 2.2) +
        p('M128 157H159V167H151V176H161V193H147V186H138V193H128Z', 'gold', ink, 2) +
        l('M131 160H156V164H148V179H156V189M135 165V183H141V176', umber, 1.4) +
        l('M132 162h12M133 174v-7M151 181h5', cream, 1.25) +
        l('M115 82V190M118 105v23M118 138v10', '#ffe2a1', 1.5) +
        l('M125 89V190M121 133v6M119 175l-1 5', '#684024', 1.1) +
        b(105, 78, 30, 8, 3, '|rim', ink, 1.5) + b(107, 86, 26, 5, 2, 'gold', ink, 1.2) +
        b(108, 149, 24, 6, 2, '|rim', ink, 1.35) + b(109, 193, 22, 6, 3, 'gold', ink, 1.35) +
        both(l('M120 71C102 78 79 65 78 45C77 30 88 23 98 27C99 8 116 5 120 10', ink, 13) +
          l('M120 71C102 78 79 65 78 45C77 30 88 23 98 27C99 8 116 5 120 10', 'gold', 9.2) +
          l('M117 68Q97 72 97 55C98 41 115 49 107 57M98 27Q97 36 107 40Q116 43 120 35', ink, 8.6) +
          l('M117 68Q97 72 97 55C98 41 115 49 107 57M98 27Q97 36 107 40Q116 43 120 35', honey, 5.5) +
          l('M76 45Q76 28 90 26M96 60Q91 47 103 46M96 27Q97 10 112 6', cream, 1.7) +
          c(81, 57, 5.5, 'gold', ink, 1.2) + c(80, 56, 2.1, patina, umber, .86)) +
        p('M120 26L132 47L120 65L108 47Z', 'gold', ink, 1.65) +
        p('M120 33L127 47L120 58L113 47Z', '*opal', umber, 1.25) + sparkle(117, 44, .6) +
        c(120, 9, 6.8, 'gold', ink, 1.5) + screw(120, 9);
      return shadow(108, 178, 78, 9) + tag + at(0, -11, turn(48, 120, 107, key)) +
        string + sparkle(117, 94, .73);
    }

    function book() {
      const pages = p('M26 56L147 29L215 138L216 155L96 187Q86 190 77 179L24 81Z', 'leather', ink, 2.5) +
        p('M82 160L205 129L211 150L94 181L85 177Z', 'paper', ink, 1.8) +
        p('M139 34L149 31L211 129V150L139 52Z', 'ivory', ink, 1.8) +
        repeat(5, i => l('M92 ' + (162 + i * 3.5) + 'l' + (i % 2 ? 110 : 116) + ' -30',
          i % 2 ? '#f5e1b5' : '#987446', .82)) +
        l('M101 179L197 154M169 66L209 130M177 85L207 134M202 130l-6-10', '#966f45', .95) +
        p('M142 157L161 152L170 185L159 180L151 191Z', 'red', ink, 1.45) +
        l('M146 158l6 27M159 156l7 24', '#f79855', 1.1) +
        p('M140 40L153 31L210 121L217 132L213 139L151 39Z', 'leather', ink, 1.6);
      const cover = p('M27 48L149 17L216 129Q218 133 212 135L92 167L80 164L19 62Q18 52 27 48Z', 'leather', ink, 2.8) +
        p('M33 48L149 19L214 130L94 162Z', 'redwood', ink, 1.3) +
        p('M46 51L145 26L203 126L100 154Z', 'leather', '#cc8747', 1.65) +
        p('M51 53L143 30L197 124L102 149Z', 'none', '#dfae62', .94) +
        l('M40 47L146 20M96 162L212 131M70 53l17-4M163 129l22-6', '#eda963', 1.15) +
        p('M19 61Q18 54 28 49L36 47L99 161Q87 168 95 185Q87 190 77 180L23 83Z', 'redwood', ink, 1.9) +
        l('M27 51L87 162Q79 169 85 180M34 50L94 160', '#f3a963', 1.5) +
        l('M22 62L79 167M25 67L77 163', '#572117', 1.65) +
        repeat(5, i => at(24 + i * 13.2, 67 + i * 23.8,
          p('M-3 0Q-1-12 15-12L19-5Q3-5 1 7Z', 'wood', ink, 1.4) +
          l('M-1 0Q3-9 16-9M2 4Q6-4 18-6', honey, 1.5))) +
        p('M125 23L150 16L164 41L153 39L148 29L136 32Z', 'gold', ink, 1.45) +
        p('M191 137L216 130L200 104L194 114L200 123L187 127Z', 'gold', ink, 1.5) +
        screw(148, 23, 2.1) + screw(207, 128, 2.1) +
        l('M130 26l12-3M204 132l8-2M191 133l4-1', cream, 1.1);
      const print = g('matrix(.97 -.25 .54 .91 65 54)',
        b(0, 0, 73, 91, 4, 'none', '#b77643', .85) +
        p('M7 25Q17 24 16 17H57Q58 24 66 25V55Q58 56 57 63H16Q16 56 7 55Z', '#442422', honey, 1.5) +
        l('M12 30H61M12 50H61M27 22H46M28 58H45', honey, .95) +
        label(36.5, 44.25, 10.1, 'LEDGER', '#f4cd7f', 1.12) +
        label(36.5, 74, 6.5, '1936', '#e7b964', 1.15) +
        l('M16 73Q25 72 26 78Q36 85 47 78Q49 72 57 73M22 10Q30 5 36 11Q43 5 51 10', '#d2a35f', 1.05) +
        p('M36 5L39 10L36 14L33 10Z', honey, null));
      const clasp = p('M177 88L193 84L201 96L202 111L190 115L188 99L180 101L172 94Z', 'brass', ink, 1.75) +
        p('M163 87L185 81L194 97L172 103Q162 104 158 94Q157 89 163 87Z', 'gold', ink, 1.65) +
        l('M164 90L183 85L190 95M176 85l9 15', cream, 1.1) +
        screw(165, 94, 2.65) + screw(183, 91, 2.5) +
        l('M104 139l8-3m-5 6 3-1M131 39l7-1m1 4 3-1M60 64l5 8M142 132l6-3m-2 4 8-4', '#d78c59', .97);
      return shadow(128, 178, 90, 11) + pages + cover + print + clasp;
    }

    function radio() {
      const cabinet = both(b(41, 165, 29, 15, 5, 'tar', ink, 2)) +
        p('M19 67Q19 37 47 34L189 30Q215 31 221 52V152Q221 172 202 174H38Q19 174 19 154Z', 'wood', ink, 2.8) +
        p('M27 51Q32 37 55 37L191 34Q208 35 214 48L172 55Z', '#cb8150', umber, 1.15) +
        l('M49 40L189 36M65 43l111-4m-52 4 55-2m24-1 5 4', '#f0b274', 1.1) +
        b(19, 42, 196, 132, 21, 'redwood', ink, 2.4) +
        b(24, 47, 186, 121, 17, 'wood', '#eaa564', 1.45) +
        b(28, 51, 178, 113, 15, 'leather', '#582819', 1.7) +
        repeat(6, i => l('M38 ' + (144 + i * 2.6) + 'q26-5 61 0t62 0l32-2', '#c17748', .9, .55)) +
        l('M22 83V67Q22 45 45 45H109M117 45h28M30 154q4 10 18 10', '#efad6b', 1.7) +
        l('M216 64V144M201 168q7-2 10-10', '#562b1f', 1.5);
      const grille = b(33, 56, 103, 84, 11, 'gold', ink, 1.8) +
        b(37, 60, 95, 76, 8, '#725235', ink, 1.5) +
        e(84.5, 97.5, 34, 33, '#412f26', '#5a3d27', 2.8) +
        repeat(21, i => l('M' + (41 + i * 4.35) + ' 64v68', i % 2 ? '#c29c60' : '#b68e57', 1.15, .93)) +
        repeat(16, i => l('M40 ' + (65 + i * 4.35) + 'q22 1 44 0t45 0', '#e2ba76', 1.08, .78)) +
        repeat(5, i => at(35, 69 + i * 14,
          b(0, 0, 99, 5, 2.4, 'wood', ink, 1.15) +
          l('M2 1H97M5 3.8h47', '#efbd78', .9))) +
        b(36.5, 59.5, 96, 77, 8.5, 'none', '#eac07a', 1);
      const tuning = b(140, 56, 61, 84, 10, 'gold', ink, 1.8) +
        b(144, 60, 53, 76, 7, 'petrol', ink, 1.6) +
        b(147, 63, 47, 70, 5, 'none', '#b8a765', .86) +
        repeat(3, j => at(150, 73 + j * 19,
          l('M0 5H41', '#c5c58a', .8) +
          repeat(13, i => l('M' + i * 3.4 + ' 4v-' + (i % 3 ? 2 : 5), '#f3d37a', .85)) +
          label(20, -3, 5.2, ['LW  200   300', 'MW  500   800', 'FM  88   102'][j], '#ffe0a2', .2))) +
        l('M176 65V121', '#ff6935', 1.75) +
        p('M172 125L176 116L180 125Z', 'red', umber, .74) +
        l('M149 66l12-1M149 68v24', '#c2e0c3', 1.25, .6) +
        label(170.5, 130, 4, 'KILOCYCLES', cream, .6);
      const knob = (x, y) => c(x + 1, y + 3, 14, '#321e1a', ink, 1.4) +
        c(x, y, 13.6, 'gold', ink, 1.6) + c(x, y, 10.7, 'tar', ink, 1.1) +
        ticks(x, y, 10, 20, 1.6, '#ad8d58', .66, 2) + c(x, y, 7.7, 'ivory', umber, 1.1) +
        l('M' + x + ' ' + (y - 7) + 'l-2 3', ink, 1.35);
      return shadow(122, 176, 100, 10) + cabinet + grille + tuning +
        b(77, 144, 82, 16, 5, 'tar', ink, 1.7) +
        repeat(6, i => at(80 + i * 12.8, 145,
          b(0, 2, 11.6, 12, 1.7, 'brass', ink, .95) +
          b(0, 0, 11.6, 10, 1.7, i === 4 ? 'red' : 'ivory', ink, .95) +
          l('M2 2h7', glint, .93))) +
        knob(54, 152) + knob(182, 152) + b(59, 91, 51, 14, 6, 'gold', ink, 1.35) +
        b(62, 93, 45, 10, 4, '#633220', umber, .7) + label(84.5, 100.8, 7, 'FJORD', cream, 1.5) +
        l('M31 55l4-3m8-1 6-1m141 118 7-2m7-12 1-4', '#efbc78', 1.1);
    }

    function vase() {
      const cobalt = '#234667', blue = '#39618a', white = '#f1ead1';
      const profile = 'M88 22Q104 55 88 71C78 79 58 89 58 116Q58 146 84 164L83 175Q120 187 157 175L156 164Q182 146 182 116C182 89 162 79 152 71Q136 55 152 22';
      const pot = p(profile, '|china', ink, 2.45) +
        p('M87 22Q120 32 153 22L149 34Q120 43 91 34Z', 'blue', cobalt, 1.3) +
        e(120, 21, 33.6, 8.3, '|china', ink, 2.15) +
        e(120, 20.6, 28.7, 5.3, '#4b6269', cobalt, 1.35) +
        p('M95 21Q120 15 145 21Q122 13 95 21Z', '#213443', null) +
        l('M91 23Q112 31 144 25M93 31Q120 39 147 31', white, 1.2) +
        l('M93 38Q120 46 147 38M95 57Q120 65 145 57M93 61Q120 69 147 61', cobalt, 1.55) +
        repeat(5, i => at(100 + i * 10, 48 + (2 - Math.abs(2 - i)) * 1.25,
          p('M0-6L4 0L0 8L-4 0Z', blue, cobalt, .75) +
          p('M0-3L1.7 0L0 4L-1.7 0Z', white, null))) +
        p('M89 69Q120 78 151 69L162 79Q120 93 78 79Z', 'blue', cobalt, 1.4) +
        repeat(7, i => at(90 + i * 10, 75.5 + (9 - (i - 3) ** 2) * .45,
          p('M-4-1Q-1-3 0-5Q1-3 4-1Q2 0 0 3Z', white, null) + c(0, -1, 1.1, blue, null))) +
        l('M75 82Q120 98 165 82M73 85Q120 101 167 85', cobalt, 1.25) +
        p('M73 153Q120 169 167 153L156 165Q120 176 84 165Z', 'blue', cobalt, 1.15) +
        l('M78 157Q120 171 162 157M85 169Q120 179 155 169', white, 1.25) +
        l('M84 172Q120 183 156 172M84 175Q120 186 156 175', cobalt, 1.6);
      const landscape = p('M65 139Q80 125 93 124L111 129L126 126L141 133L169 120L177 132Q171 152 151 153L114 156L79 150Z', '#6691a1', null, 0, .54) +
        p('M61 122L70 108L78 114L89 100L105 122L121 110L137 123L156 103L179 116L179 130Q164 114 154 123L139 130L111 125L94 130L80 126L62 136Z', blue, null, 0, .64) +
        l('M67 124l10-8 7 3m-6-4 11-11 5 10m35 8 8 3 19-16 7 4M72 138q10-6 28-4m-31 7 26-4m24 3h34m-39 4h15m4 0h8M100 149h21m18-1h16m-34 4h6', cobalt, 1.05) +
        p('M91 128L97 118H118L124 128Z', '#ede4c9', cobalt, 1.25) +
        b(96, 114, 22, 14, 0, '#e2e2c6', cobalt, 1.15) +
        p('M90 115Q102 112 107 102Q114 112 124 115Q108 120 90 115Z', cobalt, cobalt, 1.1) +
        l('M107 99v7M101 117v11M107 117v11M113 117v11M88 129h40M84 132h47', cobalt, 1.6) +
        p('M131 134Q140 140 151 134L147 139H136Z', cobalt, null) +
        l('M142 134V124M143 124l6 8h-6', cobalt, 1) + gulls(119, 102, .65);
      const blossom = (x, y, size) => at(x, y, repeat(5, i => turn(i * 72, 0, 0,
        e(0, -3.4, 2.45, 3.5, '#d6dfc7', cobalt, 1.1) + l('M0-1V-4', blue, .8))) +
        c(0, 0, 2.2, cobalt, white, .7), size);
      const bough = l('M164 151Q172 129 162 110L160 98M164 119L151 112L147 102M168 135Q174 117 178 114', cobalt, 3.3) +
        l('M155 114Q143 114 138 110M152 111L153 103M163 105L169 98M161 128l-6-6', cobalt, 1.4) +
        blossom(145, 105, .93) + blossom(155, 112, .73) + blossom(161, 98, 1.05) +
        blossom(169, 117, .9) + blossom(152, 120, .73) +
        p('M166 128Q155 130 153 125Q162 123 166 128ZM170 136Q178 123 178 128Q178 133 170 136Z', cobalt, null);
      return shadow(120, 178, 53, 8.5) + pot + landscape + bough +
        l('M97 36Q105 57 94 69M77 88Q62 102 66 124M68 132l4 9M91 164l5 2', '#fffae5', 3.2, .68) +
        l('M82 86Q65 106 75 131', white, 6, .24) +
        l('M142 40l-3 5 3 8-2 5m2-5 3-2M99 171l4-5 7-1 1-3', '#7f795f', .78, .82) +
        l(profile, ink, 1.65) + sparkle(96, 25, .6);
    }

    function medal() {
      const ribbon = p('M68 23L83 14H158L172 23L166 75L126 107H114L74 75Z', 'blue', ink, 2.45) +
        p('M72 23H99L107 90L75 73ZM141 23H168L165 73L133 90Z', 'red', ink, 1.2) +
        p('M85 23H93L99 91L90 85ZM147 23H155L150 85L141 91Z', 'ivory', umber, .86) +
        p('M107 23H133L128 99L120 105L112 99Z', 'petrol', ink, 1.15) +
        repeat(18, i => {
          const x = 75 + i * 5.26;
          return l('M' + x + ' 27L' + (120 + (x - 120) * .83) + ' ' + (101 - Math.abs(x - 120) * .65),
            i % 2 ? '#f5dc9a' : '#261b18', .9, .37);
        }) +
        l('M75 69L120 101L165 69M78 76L120 106L162 76', ink, 1.4) +
        l('M76 71L120 103L164 71', honey, 1.5) +
        b(65, 12, 110, 17, 4, 'gold', ink, 2.15) + b(70, 16, 100, 9, 2, 'brass', umber, 1.2) +
        l('M70 14H166M75 26H167', cream, 1.1) + screw(73, 20, 2.4) + screw(167, 20, 2.4) +
        label(120, 23.2, 8, 'FOR SERVICE', '#502812', 1.45) +
        p('M108 74H132L128 93Q120 99 112 93Z', 'bronze', ink, 1.6) +
        e(120, 93, 10.5, 12, 'none', ink, 6.4) + e(120, 93, 10.5, 12, 'none', 'gold', 3.55);
      const ray = p('M-12-27L0-49L12-27L0-15Z', 'gold', ink, 1.45) +
        p('M0-46L10-28L0-21Z', '#81421f', null) +
        l('M-8-28L0-44L0-26', '#ffda8b', 1.1);
      const wreath = both(l('M125 160Q95 158 97 134Q98 125 105 121', '#75411d', 1.85) +
        repeat(7, i => turn(-i * 17, 120, 136,
          p('M101 118Q94 116 96 109Q101 112 101 118ZM102 119Q108 120 107 114Q103 115 102 119Z', 'gold', umber, .74))));
      const face = at(120, 136, repeat(12, i => turn(30 * i + 15, 0, 0, ray)) +
        repeat(6, i => turn(60 * i, 0, 0,
          p('M-11-24L-7-40L0-44L7-40L11-24Z', 'gold', ink, 1.2) +
          p('M-7-26L-5-38L0-41L5-38L7-26Z', 'red', umber, .86) +
          l('M-4-31L-3-37L1-39', '#ffb573', 1.15))) +
        c(0, 0, 33, 'bronze', ink, 1.85) + c(0, 0, 30, 'gold', umber, 1.3) +
        c(0, 0, 26.4, 'petrol', umber, 1.55) + c(0, 0, 17, 'bronze', honey, 1.45)) +
        wreath +
        p('M120 121L123 131L134 131L125 138L128 149L120 142L111 149L114 138L106 131L117 131Z', 'gold', umber, 1.1) +
        l('M120 123V136L128 148M108 132L120 136L132 132M120 136L112 148', umber, .85) +
        c(120, 136, 3, '*ruby', umber, .85) +
        l('M91 138Q90 119 108 111M139 156q9-8 9-16', cream, 1.45);
      return shadow(121, 181, 59, 8.7) + turn(-7, 120, 110, ribbon + face + sparkle(80, 14, .87) + sparkle(97, 113, .61));
    }

    function projector() {
      const reel = (x, y, scale) => at(x, y,
        c(2.5, 1, 39.5, 'tar', ink, 2.4) + c(0, 0, 39.3, 'steel', ink, 2.1) +
        c(0, 0, 36.8, 'none', '#e3d4ad', 1.15) + c(0, 0, 34, 'none', '#474c46', 1.1) +
        repeat(5, i => turn(72 * i, 0, 0,
          p('M-8-13Q-18-22-12-27Q0-34 12-27Q18-22 8-13Q0-8-8-13Z', '#262728', ink, 1.55) +
          l('M-11-25Q0-30 11-25M-11-22Q0-27 11-22M-10-19Q0-23 10-19M-7-16Q0-19 7-16', '#665140', .94) +
          l('M-12-16Q0-3 12-16', '#f7e8bf', 1.1) +
          c(0, -32.3, 1.15, '#3f413f', null))) +
        c(0, 0, 9.2, 'brass', ink, 1.45) + c(0, 0, 6, 'tar', ink, 1.15) +
        screw(0, 0, 3.75) + l('M-34-12Q-28-30-10-35M18 31l6-4', glint, 1.5), scale);
      const chassis = p('M51 165L48 180L32 181L37 162ZM146 165L153 180L169 179L163 160Z', 'tar', ink, 2) +
        b(28, 155, 151, 18, 5, 'petrol', ink, 2.5) +
        l('M30 160H173M46 169H145', '#84a8a0', 1.4) +
        p('M45 95L47 77L66 59L77 63L63 88L64 100ZM121 85L145 45L160 51L144 94Z', 'steel', ink, 2.2) +
        p('M43 83L150 79Q160 79 165 90L177 107V153Q177 163 166 163H42Q33 163 33 155V96Q33 84 43 83Z', 'petrol', ink, 2.6) +
        b(38, 89, 114, 68, 7, 'enamel', ink, 1.75) +
        b(42, 93, 106, 60, 5, 'none', '#99b29a', .95) +
        b(47, 98, 36, 49, 4, '#244648', ink, 1.5) +
        repeat(8, i => at(51, 102 + i * 5.5,
          b(0, 0, 28, 3.1, 1.3, '#17282a', ink, .75) +
          l('M1 3.5H26', '#7da799', .85))) +
        b(89, 102, 52, 18, 3, 'tar', ink, 1.6) + b(91, 104, 48, 14, 2, 'none', honey, 1) +
        label(115, 113.8, 7.8, 'CINÉ 8', cream, 1) +
        c(104, 136, 12, 'gold', ink, 1.6) + ticks(104, 136, 10.6, 16, 1.8, umber, .86, 2) +
        c(104, 136, 7.5, 'tar', ink, 1.15) + l('M105 136l-4-5', cream, 1.9) +
        c(130, 134, 7, 'brass', ink, 1.5) + c(130, 134, 4.5, '*ruby', umber, .8) +
        label(130, 147, 4.7, 'RUN', cream, .6) +
        screw(44, 95, 1.8) + screw(146, 95, 1.8) + screw(44, 151, 1.8) + screw(146, 151, 1.8);
      const gate = b(151, 94, 19, 62, 3, 'steel', ink, 1.8) +
        b(154, 97, 11, 51, 2, 'tar', ink, 1.2) + gear(159, 102, 6.4) + gear(159, 146, 6.5) +
        l('M121 60Q107 78 120 86Q126 90 141 87Q158 83 159 99L159 146Q183 156 185 140V85Q183 74 178 66', ink, 4.95) +
        l('M121 60Q107 78 120 86Q126 90 141 87Q158 83 159 99L159 146Q183 156 185 140V85Q183 74 178 66', '#965736', 2.1) +
        repeat(7, i => b(184.1, 85 + i * 4, 1.65, 1.6, 0, honey, null)) +
        c(125, 86, 5.5, 'steel', ink, 1.45) + screw(125, 86, 2.2) +
        c(184, 90, 5.5, 'steel', ink, 1.45) + screw(184, 90, 2.2);
      const lens = b(163, 109, 43, 31, 5, 'tar', ink, 2.2) +
        b(171, 106, 14, 37, 3, 'brass', ink, 1.6) +
        repeat(5, i => l('M' + (173 + i * 2.6) + ' 108v31', umber, .9)) +
        p('M185 108L206 103L213 104V145L206 146L185 140Z', 'tar', ink, 1.75) +
        l('M188 111L204 107M189 114l13-3M190 138l14 3', '#86836d', 1.4) +
        e(211, 124.5, 13.5, 22.5, 'steel', ink, 2.25) + e(213, 124.5, 11.6, 20, 'gold', ink, 1.3) +
        e(214.5, 124.5, 9.2, 17.2, '*lens', ink, 1.5) + e(215, 124.5, 5.6, 12, '#132832', '#609297', .85) +
        p('M208 122Q211 107 219 113Q215 113 214 121Z', '#b6e4ce', null) +
        l('M217 135l3-6M206 109l3-3', glint, 1.25) + sparkle(211, 113, .61);
      return shadow(117, 179, 97, 10) + chassis + gate + reel(60, 52, .98) + reel(151, 48, 1.045) + lens +
        l('M39 163l8 1m5-2 5 1m77 3 6-1m6 3h7', '#cfaa74', 1.1);
    }

    function ring() {
      // The inner wall of the shank catches reflected light from the setting.
      const band = p('M63 81C33 126 58 180 109 184C177 190 203 136 174 76L152 81C176 122 163 161 123 164C82 168 67 128 89 92Z', '|rim', ink, 2.8) +
        p('M68 90C51 135 77 179 122 175C166 173 190 130 164 83L152 80C175 123 158 161 123 164C88 167 68 132 90 93Z', 'brass', umber, 1.4) +
        l('M55 113Q48 158 91 175Q124 187 151 173M169 159q17-25 9-51', '#ffe994', 2.4) +
        l('M66 110C58 138 88 177 124 169M156 152Q183 127 164 90', '#6f3a1c', 1.45) +
        l('M81 161l7 5m41 14 10-2m24-15 4-6', cream, 1.5) +
        both(p('M50 119Q51 76 81 53L92 78Q72 89 69 132L60 126Z', 'gold', ink, 2.1) +
          p('M55 114L60 88L79 65L82 81L64 121Z', 'brass', umber, 1.45) +
          l('M55 101Q59 80 75 65M59 106l3-11', glint, 1.75));
      const shoulder = both(p('M53 88L58 68L84 56L91 79L65 100Z', 'gold', ink, 1.85) +
        p('M57 86L62 71L78 62L84 78L65 94Z', '#604324', umber, 1.1) +
        [[67, 78, 8.6], [60, 96, 5.5], [57, 110, 3.9]].map(([x, y, size]) =>
          at(x, y, c(0, 0, 10, 'gold', ink, 1.5) +
            p('M-7-3L-2-7L5-6L8 0L3 7L-4 6L-8 2Z', 'ivory', umber, 1.15) +
            p('M-2-7L0 0L5-6L3 7L0 0L-4 6L-7-3L0 0Z', '#81a4ac', null) +
            p('M-5-3L0-5L4 0L0 4Z', glint, null), size / 10)).join(''));
      const crown = p('M73 40L93 20H147L167 40V84L146 109H94L73 84Z', '|rim', ink, 2.5) +
        p('M76 37L94 18H146L164 37V79L146 98H94L76 79Z', 'gold', ink, 1.7) +
        l('M78 42V38L95 20H143M94 101H146L163 84', cream, 1.6) +
        p('M81 40L96 24H144L159 40V77L144 92H96L81 77Z', '#0b3436', ink, 2.15);
      const stone = p('M83 41L97 26H143L157 41V76L143 90H97L83 76Z', '*opal', '#102f35', 1.2) +
        p('M97 26H143L135 40H105Z', '#70c1a8', null) +
        p('M83 41L97 26L105 40L96 48Z', '#b3e4c1', null) +
        p('M143 26L157 41L144 48L135 40Z', '#32827b', null) +
        p('M83 41L96 48V69L83 76Z', '#368e85', null) +
        p('M157 41L144 48V69L157 76Z', '#123f54', null) +
        p('M83 76L96 69L105 77L97 90Z', '#207576', null) +
        p('M157 76L144 69L135 77L143 90Z', '#4cbfa5', null) +
        p('M97 90L105 77H135L143 90Z', '#114956', null) +
        p('M96 48L105 40H135L144 48V69L135 77H105L96 69Z', 'petrol', '#155960', 1.1) +
        p('M105 40H135L144 48L105 68L96 63V48Z', '#59baa6', null, 0, .64) +
        p('M108 43H131L99 58V50Z', '#d2f3ce', null, 0, .43) +
        p('M100 28H137L118 33L105 38ZM86 45L93 50L85 70Z', '#d7f0cc', null, 0, .68) +
        l('M86 40L98 28H137M97 53V48L106 41H134M135 77L144 69V62M125 88H142L155 76', '#a6d8b3', 1.45) +
        l('M92 39l7-7m8-3h11M98 54v-5l7-6M150 76l3-4', '#e5f4ce', 1.55) +
        both(p('M76 35Q78 29 83 28L94 38Q95 44 89 45ZM76 80L88 71Q95 72 93 79L83 88Q77 87 76 80Z', 'gold', ink, 1.55) +
          l('M80 34l9 7M79 80l8-5', glint, 1.35)) +
        sparkle(99, 29, 1.38) + sparkle(149, 75, .81) + sparkle(65, 78, .67);
      return shadow(130, 180, 67, 9) + turn(-19, 120, 104, band + shoulder + crown + stone);
    }

    function bear() {
      const ear = e(73, 38, 21, 21, '*fur', ink, 2.45) +
        e(73, 39, 13.5, 14.2, 'leather', umber, 1.65) +
        p('M64 46Q56 28 75 29Q87 30 82 44Z', '#d38c57', null) +
        l('M57 33q4-14 18-13M64 38q2-9 10-7', '#ffcf88', 1.65) +
        l('M55 32l1-5m6-4 4-4m9 7 3-2m-11 0-1 4', '#7d4428', 1.05);
      const head = both(ear) +
        p('M76 45Q84 25 103 24L100 20Q107 18 115 20L114 15L123 20L130 16L132 21Q153 21 164 44Q176 54 174 72Q176 94 149 103Q121 116 94 104Q65 98 65 74Q64 56 76 45Z', '*fur', ink, 2.6) +
        p('M70 69Q71 43 97 33L99 37Q106 30 113 31L111 39Q89 40 77 62Z', '#f4c278', null, 0, .66) +
        p('M170 58Q181 89 144 100L147 95L125 105Q151 88 159 72L160 79Z', '#824323', null, 0, .36) +
        l('M120 21Q115 37 120 62M119 28l5-2m-9 10 7-2m-6 10 6-2m-5 10 6-2', '#854723', 1.16) +
        l('M117 25Q114 45 118 53M83 42l9-8m3-2 8-3M71 72l2-7m1 18 3 6', '#ffd589', 1.4) +
        both(l('M80 53l2-4m0 9 2-4m1-8 3-2m2 32-1 5m-6-10-2 5m4 9 2 5m8-47 4-3m5 7 3-3', '#894321', 1.18, .8) +
          l('M87 52Q94 47 102 51', '#894c2b', 2.1) +
          e(94, 62, 8.3, 9.2, '#824722', null, 0, .63) +
          e(94, 61, 6.7, 7.3, 'tar', ink, 1.7) +
          c(91.8, 58.2, 1.95, glint, null) + c(95.7, 63.3, .92, '#c6a579', null)) +
        p('M88 82Q88 69 105 65Q121 58 137 66Q153 71 152 85Q151 101 122 104Q92 103 88 82Z', 'linen', '#744123', 1.75) +
        p('M91 83Q94 95 118 97Q146 95 150 82Q149 102 121 103Q96 100 91 83Z', '#b38457', null, 0, .47) +
        l('M120 77V87M106 86Q114 95 120 87Q126 95 134 86', '#512d1e', 2) +
        p('M108 72Q108 66 121 66Q134 66 133 72Q129 80 120 81Q111 79 108 72Z', 'tar', ink, 1.8) +
        l('M112 70Q116 67 124 69M112 73l4 4m9-6-3 6', '#887563', 1.15) +
        both(l('M95 79l-3 1m5 7-3 1m8 6-2 2m9 1-1 3', '#956a44', 1.1) +
          c(103, 80, 1.06, '#986d46', null) + c(99, 83, .8, '#986d46', null));
      const body = both(
        p('M92 96Q64 90 45 119C31 141 49 159 66 150Q85 146 99 126Z', '*fur', ink, 2.35) +
        p('M44 125Q46 118 56 117Q70 118 73 130Q76 142 62 148Q43 152 44 125Z', 'wood', umber, 1.5) +
        l('M51 118l-2 5m9-6-2 6m8-3-3 5M51 146l-1-3m12 4 2-5', '#865032', 1.25) +
        l('M52 112l5-4m3 1 4-4m2 9 4-4m-17 19-4 6', '#f5bc76', 1.45)) +
        p('M88 98Q120 88 151 98Q179 126 161 162Q148 177 120 178Q83 177 76 156Q67 130 88 98Z', '*fur', ink, 2.4) +
        e(120, 139, 34, 33, 'brass', '#80402a', 1.35) +
        p('M92 133C98 113 119 110 132 115Q155 126 145 152Q134 173 110 165Q87 157 92 133Z', '#e5b678', null) +
        l('M120 121Q114 146 120 168M117 136l5-1m-7 9 6-1m-6 10 7-1m-5 9 6-1', '#976035', 1.25) +
        turn(-8, 104, 139, b(94, 130, 19, 20, 2, '#487779', umber, 1.4) +
          l('M99 128v4m7-4v4m6 3h4m-4 9h4m-9 4v4m-6-4v4m-9-13h4m-4-5h4', '#f5d399', 1.2) +
          l('M98 143l10-8m-7 10 7-5', '#2b5057', 1.05)) +
        l('M84 126l1-6m0 9 3-5m58 36 4-4m5-24-2-4', '#815031', 1.2);
      const foot = turn(-23, 71, 154,
        p('M47 148Q45 125 67 125Q88 122 98 151Q107 177 79 183Q47 185 47 148Z', '*fur', ink, 2.5) +
        e(70, 154, 18.5, 23.5, 'leather', umber, 1.5) +
        e(70, 154, 16, 21.3, '#c58859', '#773e23', 1.18) +
        p('M58 156Q54 140 69 136Q80 136 83 152L79 147Q67 140 58 156Z', '#e3b27e', null) +
        repeat(13, i => {
          const t = Math.PI * 2 * i / 13;
          return turn(i * 360 / 13, 70 + 16 * Math.cos(t), 154 + 21.3 * Math.sin(t),
            at(70 + 16 * Math.cos(t), 154 + 21.3 * Math.sin(t), l('M-2 0H2', '#754224', 1.2)));
        }) + l('M57 131l6-3m9-1 5 1m9 5 4 5m1 14 2 4m-27 4 5-6m-2 8 4-4', '#f5c381', 1.35));
      const scarf = p('M129 103L150 105Q155 121 171 144L151 154Q139 134 129 103Z', 'red', ink, 2.05) +
        l('M146 144L165 134M143 138L162 129', '#f3bd76', 2.25) +
        repeat(7, i => l('M' + (151 + i * 3.1) + ' ' + (152 - i * 1.52) + 'l3 6', i % 2 ? '#67211c' : '#c44929', 2.35)) +
        p('M81 91Q106 106 156 94Q165 99 160 110Q123 126 80 109Q76 99 81 91Z', 'red', ink, 2.2) +
        l('M81 98Q117 114 157 100M80 104Q115 119 158 106', '#f0ae69', 1.8) +
        l('M91 101l-3 8m16-3-1 7m13-5v7m13-7 1 6', '#81241b', 1.15, .81) +
        p('M138 103Q143 94 154 99Q162 106 155 116Q145 120 138 114Z', 'red', ink, 1.7) +
        l('M141 105q6 0 11 8m-7-11 9 6', '#fbc989', 1.55);
      return shadow(121, 177, 82, 11) + body + both(foot) + scarf + turn(-6, 120, 86, head);
    }

    const drawings = {
      camera, watch, tin, violin, brooch, postcard, compass, lantern, ship,
      typewriter, key: keyArt, book, radio, vase, medal, projector, ring, bear
    };
    const artwork = Object.prototype.hasOwnProperty.call(drawings, key) ? drawings[key]() : '';
    return '<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">' +
      '<defs>' + Array.from(used, gradient).join('') + '</defs>' + artwork + '</svg>';
  };
})();

/* The Morning edition. Coordinates are in the printer's 720 by 300 plate. */
(function () {
  'use strict';
  let impression = 0;
  const ink = '#202e2c', paper = '#f1e7cd', red = '#a43725';
  const path = (d, fill = ink, stroke = 'none', w = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d, w = 1, color = ink) => path(d, 'none', color, w);
  const rect = (x, y, w, h, color = ink) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
  const disc = (x, y, r, color = ink) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const at = (x, y, s, body, flip = false, rotation = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${flip ? -s : s} ${s})">${body}</g>`;
  const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');

  window.MorningArt = function (day, angle) {
    day = Math.max(0, Math.min(4, day | 0));
    angle = Math.max(0, Math.min(2, angle | 0));
    const uid = 'morning-cut-' + (++impression) + '-';
    const texture = name => 'url(#' + uid + name + ')';
    const hatch = texture('h'), dots = texture('d'), cut = texture('c'), shade = texture('s');
    const pattern = (name, w, h, art) =>
      `<pattern id="${uid + name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${art}</pattern>`;
    const defs = '<defs>' +
      pattern('h', 6, 9, line('M-1 1L1 -2 M-1 10L7 -2 M5 10L7 7', 1.3)) +
      pattern('d', 7, 6, disc(1, 1, .9) + disc(4.5, 4, .75)) +
      pattern('c', 5, 10, line('M-1 8L4 -2 M1 14L7 2', 1.1, paper)) +
      pattern('s', 9, 6, line('M0 1H9 M0 4H9', 1.3)) + '</defs>';
    const street = angle === 1, alarm = angle === 2;
    const flag = (x, y, s, flip = false) => at(x, y, s,
      line('M0 0V52', 4.5, paper) + line('M0 0V52', 2.4) + disc(0, 0, 2.2) +
      path('M1 2C15 -6 21 9 44 2L35 11L48 18C26 24 19 10 1 19Z', red, paper, 1.2) +
      path('M3 4Q13 1 22 7L10 5L4 13Z', paper), flip);

    // Flat caps, kerchiefs, overcoats and turned collars. The origin is at the feet.
    function citizen(x, y, s, type, flip = false, raised = false, scarf = false) {
      const kind = type % 4;
      const head = [
        'M-12 -82Q-14 -94 -1 -95L11 -90L16 -86L7 -85L-6 -82Z',
        'M-16 -84L-10 -88L-7 -98L6 -97L10 -88L17 -86L13 -84Z',
        'M-14 -63L-10 -82Q-10 -97 2 -95L11 -88L4 -86L-4 -73L-1 -63Z',
        'M-11 -81L-11 -89L-5 -95L6 -94L12 -88L3 -85L-3 -78Z'
      ][kind];
      return at(x, y, s,
        path('M-15 0L-13 -21L-20 -21L-16 -58L-12 -64L-6 -68L-6 -76L-10 -83L-5 -91L6 -90L9 -82L13 -78L9 -77L8 -71L3 -70L4 -66L12 -61L18 -27L13 -24L14 -19L9 -19L14 0L4 0L-2 -23L-6 0Z') +
        path('M-2 -83L7 -85L8 -81L11 -78L7 -78L7 -73L2 -73L-1 -77L-4 -77L-5 -81L-2 -79Z', paper) +
        path('M2 -82L8 -82L5 -80Z') + path(head) +
        line(kind === 2 ? 'M-12 -67L-7 -85L0 -92' : 'M-9 -87L-2 -89L8 -88', 1.1, paper) +
        path('M-6 -70L3 -66L6 -67L1 -55Z', paper) +
        path('M-13 -62L-6 -65L-2 -48L-8 -55L-6 -57ZM-15 -54L-10 -52L-15 -26L-18 -24ZM-10 -18L-7 -18L-10 -3Z', cut) +
        line('M-12 -55L-10 -39L-14 -28L-6 -31 M7 -56L10 -34 M-2 -48L0 -26', 1.2, paper) +
        (scarf ? path('M-9 -70L7 -67L5 -61L-3 -62L-9 -45L-12 -51L-8 -63L-13 -65Z', red) : '') +
        (raised ? path('M6 -61L20 -71L24 -95L22 -99L23 -106L27 -104L30 -108L35 -104L34 -98L31 -94L31 -67L12 -45Z') +
          line('M11 -57L24 -69L27 -92M25 -96L31 -95', 1.6, paper) : ''), flip);
    }
    const crowd = (x, y, n, gap, scale, march = false) => repeat(n, i =>
      citizen(x + gap * i, y + (i * 13 % 9), scale * (.85 + (i * 7 % 6) / 18),
        i, i % 5 === 3, march && i % 5 === 1));

    function skyline(y) {
      return repeat(31, i => {
        const h = 12 + i * 19 % 37, w = 22 + i * 7 % 19;
        return at(i * 27 - 43, y, 1, path(`M0 5V-${h}L${w / 2} -${h + (i % 3) * 5}L${w} -${h}V5Z`, paper, ink, 1.5) +
          rect(0, -h, w, h, i % 2 ? hatch : shade) + rect(3, -h - 7, 4, 9) +
          repeat(3, j => rect(5 + 6 * j, 4 - h, 3, 7)));
      });
    }
    function sun(x, y, r) {
      return at(x, y, 1, repeat(36, i => at(0, 0, 1,
        path('M-4 -34L-24 -700L31 -700Z', i % 3 ? dots : hatch), false, i * 10)) +
        disc(0, 0, r + 5, paper) + disc(0, 0, r, red));
    }
    const gulls = (x, y) => at(x, y, 1, path('M0 0Q15 -4 23 5Q28 -7 46 -9Q30 -3 24 11Q16 3 0 0ZM49 19Q57 15 64 21Q69 11 80 13Q69 16 65 26Z'));
    const cloud = (x, y, s) => at(x, y, s,
      path('M-28 4L4 -2Q10 -14 27 -9Q44 -35 71 -16Q103 -40 122 -16Q145 -20 154 -6L218 0L64 6Z', paper) +
      path('M-28 4L4 -2Q10 -14 27 -9Q44 -35 71 -16Q103 -40 122 -16Q145 -20 154 -6L218 0L64 6Z', shade) +
      path('M17 -5L52 -10L82 -6L119 -9L143 -5L87 -6L50 -3Z', paper));
    function parliament(x, y, s) {
      const wing = path('M50 0V-66H63V-75H158V-69H166V-63H160V0Z', paper, ink, 3) +
        rect(61, -60, 101, 60, hatch) + rect(60, -69, 106, 5) +
        repeat(6, i => at(69 + 15 * i, 0, 1, path('M0 -7V-44Q4 -57 9 -44V-7Z') +
          line('M4 -41V-24M0 -29H9', 1, paper))) + rect(63, -13, 98, 4) + flag(141, -112, .73);
      return at(x, y, s, wing + at(0, 0, 1, wing, true) +
        flag(0, -196, .8) + rect(-10, -166, 20, 23) +
        path('M-14 -163L0 -177L14 -163Z') + line('M-5 -160V-149M1 -160V-150', 2, paper) +
        path('M-54 -94Q-49 -144 0 -151Q49 -144 54 -94Z', paper, ink, 4) +
        path('M-51 -95Q-48 -135 -9 -147Q-28 -128 -28 -95Z', hatch) +
        path('M3 -149Q50 -138 54 -94H15Q16 -134 3 -149Z') +
        repeat(7, i => line(`M${(i - 3) * 2} -148Q${(i - 3) * 14} -132 ${(i - 3) * 15} -94`, 2.3, i > 4 ? paper : ink)) +
        rect(-58, -98, 116, 10) + rect(-51, -88, 102, 27, paper) +
        repeat(11, i => rect(-51 + i * 9.6, -87, 6, 21)) +
        path('M-79 -50L0 -82L79 -50V-44H-79Z', paper, ink, 3) +
        path('M-65 -53L0 -77L65 -53Z') + disc(0, -63, 8, paper) + disc(0, -63, 5, red) +
        rect(-67, -44, 134, 44) + repeat(8, i => at(i * 18 - 63, 0, 1,
          path('M-7 -43H7L4 -38L5 -6H7V-3H-7V-6H-5L-4 -38Z', paper) +
          line('M2 -38V-8', 2))) + rect(-177, -5, 354, 10) + rect(-180, 7, 360, 4));
    }
    function water(y, wild) {
      return rect(-60, y, 850, 350 - y) + repeat(wild ? 6 : 8, j =>
        repeat(10, i => at(i * 93 - 98 + (j % 2) * 45, y + 7 + j * 17 + (i * 5 % 7), 1,
          path(wild ? 'M0 6Q22 6 36 -4Q54 -15 66 -4L56 -5L68 0Q53 -3 39 5L48 0Q23 11 0 6Z' :
            'M0 0L46 -2L80 0L38 2ZM32 6L68 5L52 7Z', paper))));
    }
    function boat(x, y, s, flip) {
      return at(x, y, s, citizen(12, -1, .66, 0, false, true, true) +
        citizen(-29, 1, .58, 2) + citizen(44, -3, .56, 1, true) +
        path('M-92 -32Q-9 -11 90 -38L60 -3L-55 1Z', ink, paper, 3) +
        path('M-76 -25L-44 -13L35 -18L-19 -10L-52 -10Z', paper) +
        line('M-39 -41L58 8', 5, paper) + path('M37 -6L70 4L69 11L48 6Z', paper), flip, -5);
    }
    function crate(x, y, s, ballot = false) {
      return at(x, y, s, path('M0 0V-47L18 -55L74 -51V-5L55 2Z', paper, ink, 3) +
        path('M55 0V-45L74 -51V-5Z') + line('M0 -47L55 -45M5 -42V-5H50V-40Z', 2) +
        (ballot ? path('M16 -49L28 -52L55 -50L43 -48Z') +
          path('M25 -50L19 -71L41 -76L46 -50Z', paper, ink, 2) +
          line('M23 -67L38 -70M31 -62L40 -64', 1.3) + rect(23, -46, 9, 17, red) +
          disc(27, -29, 7, red) + rect(7, -21, 41, 12, hatch) :
          line('M5 -40L50 -5M5 -5L50 -40', 5)) + line('M60 -41L70 -45M60 -34L70 -38M60 -8L70 -12', 1.5, paper));
    }
    function crane(x, y, s, flip) {
      return at(x, y, s, path('M-27 0L-10 -98H8L34 0H22L0 -65L-16 0Z') +
        line('M-19 -16L13 -40L-6 -66M24 -15L-12 -38L7 -65', 3) +
        path('M-40 -95H19V-122H-8L-14 -109H-40Z') + rect(-3, -118, 17, 13, paper) +
        line('M-38 -108L-5 -164L145 -181L10 -99M-6 -164L0 -114', 3) +
        path('M9 -112L145 -184L150 -177L15 -97Z', paper, ink, 4) +
        repeat(9, i => line(`M${15 + i * 14} ${-102 - 8 * i}l0 -12l14 4`, 2)) +
        line('M143 -178V-92L124 -76H161L143 -92', 2) + crate(123, -48, .54), flip);
    }
    function banner(x, y, s, tilt) {
      return at(x, y, s, line('M0 0V-143', 4) +
        path('M-49 -151L48 -155L46 -107L-50 -103Z', paper, ink, 4) +
        path('M-46 -148L-39 -148L-46 -118ZM42 -137L43 -110L26 -110Z', hatch), false, tilt);
    }
    function storm() {
      return rect(-70, -60, 860, 257, hatch) +
        path('M-60 -44H810V39L707 63L744 40L593 83L645 51L497 96L556 60L388 94L466 45L249 73L318 37L119 101L163 66L-60 137Z') +
        path('M-40 44L162 10L61 43L274 12L-16 89ZM423 22L646 -10L563 18L738 7L513 48L563 26Z', cut) +
        path('M-40 123L242 36L161 84L355 48L270 101L480 69L416 105L617 55L542 108L797 41V222H-40Z', paper) +
        path('M-40 143L213 73L119 112L309 78L199 140L535 82L458 115L774 52V211H-40Z', dots) +
        path('M601 -40L512 56L553 47L463 159L591 30L551 36L651 -40Z', paper, ink, 1.5) +
        path('M223 115L330 62L303 63L418 23L396 43L487 26L399 65L452 56L412 95Z', paper);
    }

    function flood() {
      return storm() + (alarm ? path('M255 -40L147 86L195 66L83 193L239 37L193 54L305 -40Z', red, paper, 3) : '') +
        skyline(211) + parliament(street ? 430 : 363, 213, street ? .9 : 1.02) +
        water(208, true) + boat(alarm ? 456 : 503, 266, alarm ? 1.3 : .97, false) + boat(143, 239, .63, true) +
        path('M-50 267L56 245L98 252L138 288L240 321H-50ZM530 326L672 261L765 242V335Z') +
        citizen(54, 309, 1.58, 2, false, true) + citizen(103, 318, 1.24, 0, false, false, true) +
        citizen(682, 312, 1.45, 1, true, true) +
        repeat(82, i => at(i * 137 % 810 - 35, i * 47 % 290 - 30, .65 + i % 5 * .15,
          path('M0 0L-27 45L-14 25Z', i % 3 ? paper : ink)));
    }
    function relief() {
      return sun(435, 115, 49) + cloud(-40, 88, 1.35) + cloud(492, 115, .91) +
        skyline(188) + crane(114, 204, 1.09, false) +
        crane(638, 203, .95, true) + gulls(327, 50) + water(186, false) +
        path('M-45 196L780 221V340H-45Z', paper, ink, 5) +
        path('M-50 202L778 228L778 257L-50 222ZM22 300L398 226L211 300Z', hatch) +
        crowd(34, 227, 22, 16, .64) + crowd(341, 261, 9, -32, .91) +
        crate(481, 240, 1.18) + crate(575, 240, 1.18) + crate(528, 179, 1.16) +
        citizen(454, 263, 1.33, 0, true, alarm, true) +
        path('M450 199L419 212L382 209L387 218L424 224L455 210Z', ink, paper, 2) +
        path('M380 206L381 185L420 187L420 210Z', paper, ink, 3) +
        path('M396 186L405 187L405 208L397 208Z', red) + crate(569, 308, 1.56) +
        citizen(34, 319, 1.7, 2) + citizen(106, 329, 1.59, 1) + citizen(174, 326, 1.36, 0, false, false, true);
    }
    function broadcast() {
      const signal = at(362, 0, 1,
        repeat(alarm ? 7 : 4, i => {
          const r = 28 + i * 21;
          return line(`M${-r} ${40-r*.68}q${-r*.55} ${r*.68} 0 ${r*1.36}M${r} ${40-r*.68}q${r*.55} ${r*.68} 0 ${r*1.36}`,
            alarm ? 6 : 4, i === 1 || (alarm && i % 2) ? red : ink);
        }));
      return rect(-50, 0, 820, 200, dots) + skyline(215) +
        signal +
        line('M204 222L362 48L506 222M279 231L362 96L442 221', 1.6) +
        path('M302 234L360 33H364L419 234H406L362 68L317 234Z') +
        repeat(8, i => {
          const w = 6 + i * 6, y = 57 + 21 * i;
          return line(`M${362-w} ${y}h${w*2}l-${w*2+6} 21M${362-w} ${y}l${w*2+6} 21`, 3);
        }) + disc(362, 37, 10, paper) + disc(362, 37, 7, red) +
        crowd(0, 247, 41, 18, .77, true) + banner(132, 260, 1.3, -9) +
        banner(249, 259, .91, 6) + banner(554, 259, 1.23, 8) + banner(675, 255, .92, -6) +
        crowd(0, 300, 24, 32, 1.08, true) + citizen(112, 339, 1.94, 1, false, true, true) +
        citizen(309, 340, 1.66, 2, false, true) + citizen(582, 349, 1.9, 0, true, true, true);
    }
    function court() {
      const judge = (x, y, s) => at(x, y, s, path('M-44 0L-39 -48L-20 -61L-10 -62L-11 -74Q-20 -101 0 -102Q21 -101 11 -73L9 -61L35 -51L45 0Z', ink, paper, 2) +
        path('M-10 -85L-6 -92L10 -88L8 -74L3 -67H-4L-9 -74ZM-12 -63L0 -57L12 -63L6 -36L0 -42L-5 -36Z', paper) +
        path('M-8 -84L-1 -82L-5 -80ZM1 -82L8 -84L4 -80ZM0 -81L3 -75H-2ZM-4 -72H4L0 -74Z') +
        path('M-35 -45L-18 -57L-28 -4H-40ZM20 -54L33 -40L39 -5L28 -10Z', cut) +
        line('M-17 -55L-6 -9M17 -55L6 -9M-11 -89L-5 -97L8 -94', 1.5, paper));
      return rect(-60, -30, 850, 260) + rect(-50, 25, 830, 160, cut) +
        repeat(8, i => at(10 + 101 * i, 0, 1, rect(-29, 24, 58, 159, paper) +
          repeat(7, j => path(`M${j*8-27} 34l4 4v142h-5Z`)) +
          rect(-35, 162, 70, 18, paper) + rect(-40, 175, 80, 5) + rect(-38, 17, 76, 11, paper))) +
        rect(-60, 3, 840, 9, paper) + rect(-60, 15, 840, 4, paper) +
        judge(272, 184, 1.06) + judge(450, 184, 1.06) + judge(361, 183, 1.26) +
        rect(158, 177, 404, 45, paper) + rect(164, 182, 392, 38) +
        rect(160, 191, 400, 3, paper) + disc(361, 196, 16, paper) + disc(361, 196, 12, red) +
        banner(73, 255, 1.1, 9) + banner(622, 268, 1.09, -12) +
        crowd(-4, 306, 30, 26, .99, true) + citizen(146, 337, 1.72, 0, false, true, true) +
        citizen(568, 339, 1.67, 2, true, true);
    }
    function crossing() {
      return sun(175, 92, 54) + cloud(-23, 112, .85) + cloud(528, 74, 1.1) +
        skyline(189) + parliament(495, 190, .89) + gulls(246, 40) +
        water(190, alarm) + at(343, 268, 1,
          path('M-194 -46V-116H-66V-40Z', paper, ink, 4) +
          rect(-205, -120, 151, 9) + rect(-194, -74, 128, 24, hatch) +
          repeat(5, i => rect(-187 + 24 * i, -104, 17, 24)) +
          rect(-163, -160, 29, 40) + rect(-163, -152, 29, 9, red) +
          flag(-81, -175, 1.1) + citizen(-38, -38, .95, 0) + citizen(130, -40, 1.04, 1, true) +
          crate(-18, -46, .92, true) + crate(54, -46, .92, true) +
          line('M-230 -39V-74H-194M154 -42V-77H202V-50M177 -77V-51', 3) +
          path('M-254 -56L128 -46L249 -72L210 -10L173 1H-205Z', ink, paper, 4) +
          path('M-240 -46L143 -37L233 -58L225 -48L135 -30L-235 -39Z', paper) +
          repeat(12, i => disc(i * 32 - 200, -21, 4.5, paper)) +
          path('M-304 4L-179 -4L-42 6L194 -5L247 -21L217 0L249 -4L193 8L-131 11Z', paper)) +
        citizen(664, 330, 1.69, 2, true, true, true) + citizen(46, 343, 1.57, 0);
    }
    // At street level the reader looks over the shoulder of a dockworker.
    function witness() {
      return at(35, 169, .98,
        path('M-67 160V88L-34 74L-19 60L-25 34L-36 19L-30 -6L-7 -26L31 -20L47 -8L45 8L53 24L45 28L44 43L36 54L19 53L20 65L50 75L89 95L122 153Z', ink, paper, 3) +
        path('M9 10L37 -2L43 1L41 10L48 23L39 26L39 31L30 33L41 35L37 46L26 48L4 33L-3 31L-8 21L-3 15L5 20Z', paper) +
        path('M21 12L41 6L38 15L34 11L30 16L25 14ZM34 19L40 23L35 25ZM0 25L-4 21L1 20L5 26L2 29Z') +
        path('M8 21L20 32L29 37L36 36L31 46L8 32Z', hatch) +
        path('M-51 9L-54 -12L-33 -36L-2 -46L28 -40L53 -25L71 -19L49 -10L4 5L-28 15Z', ink, paper, 2.5) +
        path('M-47 -7L-29 -31L-4 -41L19 -38L-12 -31L-32 -6ZM-3 -32L26 -34L44 -25L6 -28Z', cut) +
        line('M-41 6L-11 -7L46 -22M1 -4L47 -15L60 -18M-19 21L-13 30L-11 38', 2, paper) +
        path('M-33 65L-18 50L13 63L38 56L41 72L55 103L32 92L4 76Z', red, paper, 2) +
        path('M-58 91L-28 78L23 90L-26 91L-40 110ZM59 84L84 98L115 145L89 141Z', cut) +
        line('M-40 82L-24 72L22 91L57 126M-27 105L12 100L32 105', 2.7, paper));
    }

    function breaker(x, y, scale) {
      return at(x, y, scale,
        path('M-25 34Q48 25 88 -18Q127 -64 169 -47L184 -34L161 -38L174 -29Q147 -35 142 -14Q140 19 246 28L278 63H-25Z', ink, paper, 3) +
        path('M33 21Q73 8 103 -26L92 -19Q119 -51 157 -45L138 -40L153 -38Q116 -27 111 2L114 -17Q93 10 54 21L79 7Z', paper) +
        path('M90 26Q124 8 131 -17Q127 18 215 31L167 30L198 38Q132 35 128 10Z', cut) +
        repeat(13, i => disc(95 + i * 31 % 112, -46 - i * 13 % 25, 1 + i % 3, paper)));
    }
    function danger() {
      if (day === 0 || day === 4) return breaker(85, 290, day === 0 ? 1.16 : .85) + breaker(507, 292, .92);
      if (day === 1) return at(186, 128, 1.35,
        line('M-12 -171L38 -85L5 -46M38 -85L70 -49', 4) +
        crate(0, 0, 1) + line('M12 -43L12 -3M44 -42L44 -3', 5, red), false, -14);
      return citizen(222, 363, 2.23, 3, false, true, true) +
        citizen(465, 381, 2.28, 1, true, true) + banner(660, 300, 1.44, -15);
    }
    const scene = [flood, relief, broadcast, court, crossing][day]();
    const frame = street ? at(-38, -27, 1.1, scene) :
      alarm ? at(-27, -6, 1.09, scene, false, -1.6) : scene;
    const foreground = street ? witness() + citizen(687, 353, 2.25, 2, true, day !== 1) :
      alarm ? danger() : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      defs + rect(0, 0, 720, 300, paper) + frame + foreground + '</svg>';
  };
}());

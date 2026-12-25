// STARLING's open cabinet. The bench supplies the shared metalwork and hit regions.
(() => {
  'use strict';

  const paint = id => 'url(#tm-' + id + ')';
  const walnut = paint('walnut'), teal = paint('teal'), gold = paint('gold');
  const edge = '#401f10', cream = '#ffe5a0', recess = '#101a1b';
  const round = x => +x.toFixed(2);
  const pair = art => art + '<g transform="translate(800 0) scale(-1 1)">' + art + '</g>';
  const line = (d, color, width = 1, attrs = '') => P(d, 'none', color, width, attrs);
  const turned = (art, teeth, reverse = false) =>
    `<g class="tm-wheel" style="animation-duration:calc(var(--tm-pitch) * ${teeth});animation-direction:${reverse ? 'reverse' : 'normal'}">${art}</g>`;
  const pin = (x, y, r = 4) => C(x, y, r + 1, edge) + C(x, y, r, metal) +
    C(x, y, r * .55, steel, edge, .65) + C(x - r * .23, y - r * .32, r * .18, '#fffbe3');
  const vertical = 'x1="0" y1="0" x2="0" y2="100%"';
  const radial = 'cx="43%" cy="37%" r="66%"';
  const halo = (id, tint) => `<radialGradient id="tm-${id}">
    <stop stop-color="#fffdd5" stop-opacity=".85"/>
    <stop offset=".32" stop-color="${tint}" stop-opacity=".58"/>
    <stop offset=".7" stop-color="${tint}" stop-opacity=".18"/>
    <stop offset="1" stop-color="${tint}" stop-opacity="0"/>
  </radialGradient>`;
  const arch = 'M179 140V106Q179 90 197 90H268C325 90 342 60 400 60S475 90 532 90H603Q621 90 621 106V140Q621 149 612 149H188Q179 149 179 140Z';
  const contour = 'M148 520V114H139V92H152V80H188L196 72H269C322 72 334 42 400 42S478 72 531 72H604L612 80H648V92H661V114H652V520H661V543H638L631 560H582L575 543H225L218 560H169L162 543H139V520Z';

  function veneer() {
    const rand = seed(742);
    const streaks = many(55, i => {
      const y = round(i * 1.8);
      const a = round(Math.sin(i * .145) * 7 + rand());
      return line(`M-8 ${y}q60 ${a} 120 0t120 0t120 0t120 0t120 0`,
        i % 4 ? '#210d0763' : '#ffc38642', round(.35 + rand() ** 3 * 2.4));
    });
    return '<pattern id="tm-veneer" width="600" height="90" patternUnits="userSpaceOnUse">' +
      streaks + '</pattern>';
  }

  // Sample both slider-cranks at the gear angles. Each rod keeps its length as
  // the crank pin orbits and the other end runs along its straight guide.
  const keyframes = (name, transform) => '@keyframes tm-' + name + '{' + many(33, i =>
    `${i * 3.125}%{transform:${transform(i * Math.PI / 16)}}`) + '}';
  const lift = a => `translateY(${round(4 * Math.cos(a) + 46 - Math.sqrt(46 ** 2 - (4 * Math.sin(a)) ** 2))}px)`;
  const pivot = a => `translate(${round(4 * Math.sin(a))}px,${round(4 * Math.cos(a))}px) rotate(${round(-Math.asin(4 * Math.sin(a) / 46) * 180 / Math.PI)}deg)`;
  const slide = a => `translateX(${round(6 * Math.cos(a) - Math.sqrt(76 ** 2 - (23 - 6 * Math.sin(a)) ** 2))}px)`;
  const link = a => `translate(${round(6 * Math.cos(a))}px,${round(6 * Math.sin(a))}px) rotate(${round(-Math.asin((23 - 6 * Math.sin(a)) / 76) * 180 / Math.PI)}deg)`;
  const materials = `<defs>
    ${gradient('tm-walnut', '35160e a7552d 75321b 492112 8e4422 542211 31150e', vertical)}
    ${gradient('tm-teal', '4b8377 265d61 133d47 0c2b36 225963', radial, 'radial')}
    ${gradient('tm-gold', '825023 f9cf7c fff1b6 d89a47 995721 eab465 8b481c')}
    ${gradient('tm-roll', '673416 e1a44e fff2b6 e9b658 a66329 562b15 bf7c35', vertical)}
    ${gradient('tm-bay', '354140 242d2b 131e20 090f11', radial, 'radial')}
    ${gradient('tm-night', '10182c 234359 916163 d9a060', vertical)}
    ${gradient('tm-north', '0e1a31 163951 176b73 69b19e', vertical)}
    ${gradient('tm-blue', '264569 7dbcda c9edff 4789b3 163b5c 4994b9 152a40')}
    ${gradient('tm-faded', 'eee2bc bdaa8c 937b65 65524e 463331', radial, 'radial')}
    ${gradient('tm-amber', 'fffeda fff098 ffbb2f db5414 892209 450e05', radial, 'radial')}
    ${gradient('tm-sea', 'efffff aaffed 33e5d8 0ca8ac 065364 06182c', radial, 'radial')}
    ${halo('sunlight', '#ffb030')}${halo('seaglow', '#42fff3')}
    ${veneer()}
    <clipPath id="tm-stage"><path d="${arch}"/></clipPath>
    <clipPath id="tm-break"><path d="M-70 -70H13L8 -46L15 -38L4 -28L8 -15L-6 8L-11 30L-25 34L-20 45L-35 70H-70Z"/></clipPath>
    <clipPath id="tm-fragment"><path d="M70 -70H16L11 -46L18 -38L7 -28L11 -15L-3 8L-8 30L-22 34L-17 45L-32 70H70Z"/></clipPath>
  </defs>
  <style>
    @keyframes tm-turn{to{transform:rotate(360deg)}}
    ${keyframes('lift', lift)}
    ${keyframes('pivot', pivot)}
    ${keyframes('slide', slide)}
    ${keyframes('link', link)}
    @keyframes tm-rock{0%,100%{transform:rotate(-1.3deg)}50%{transform:rotate(1.3deg)}}
    @keyframes tm-shine{0%,100%{opacity:.63}50%{opacity:1}}
    .tm-on .tm-wheel{animation-name:tm-turn;animation-timing-function:linear;animation-iteration-count:infinite}
    .tm-ferry{transform:${lift(0)}}
    .tm-arm{transform:${pivot(0)}}
    .tm-slider{transform:${slide(0)}}
    .tm-link{transform:${link(0)}}
    .tm-on .tm-ferry{animation:tm-lift calc(var(--tm-pitch) * 13) linear infinite}
    .tm-on .tm-roll{animation:tm-rock calc(var(--tm-pitch) * 13) ease-in-out infinite}
    .tm-on .tm-arm{animation:tm-pivot calc(var(--tm-pitch) * 13) linear infinite}
    .tm-on .tm-slider{animation:tm-slide calc(var(--tm-pitch) * 15) linear infinite}
    .tm-on .tm-link{animation:tm-link calc(var(--tm-pitch) * 15) linear infinite}
    .tm-on .tm-glow{animation:tm-shine 4s ease-in-out infinite}
    .paused .tm-on *{animation-play-state:paused!important}
    @media(prefers-reduced-motion:reduce){.tm-on *{animation:none!important}}
  </style>`;

  function shell() {
    const roll = paint('roll');
    const hinge = y => G(163, y,
      R(-10, -26, 19, 52, 5, brass, edge, 1.5) +
      R(-6, -29, 11, 58, 4, brass, edge) +
      many(4, i => R(-8, -24 + 14 * i, 15, 6, 1, roll, edge, .8)) +
      line('M-3 -18V-10M-3 -4V4M-3 10V18', '#fff4bd', 1.3));
    const side = R(151, 110, 26, 342, 4, walnut, edge, 2) +
      R(154, 119, 18, 323, 6, teal, gold, 1.7) +
      R(158, 124, 10, 314, 4, 'none', '#d2ad66') +
      R(172, 109, 6, 340, 2, brass, edge) +
      R(139, 111, 42, 9, 2, roll, edge) + R(142, 440, 42, 8, 2, roll, edge) +
      hinge(190) + hinge(389) + screw(163, 138, 4, 25) + screw(163, 425, 4, 73) +
      star(163, 289, 1.08, gold) + pin(163, 262, 2.8) + pin(163, 316, 2.8);
    const apron = R(161, 456, 478, 68, 6, teal, gold, 2.2) +
      R(139, 448, 522, 8, 2, roll, edge) + R(139, 524, 522, 10, 2, roll, edge) +
      R(139, 534, 522, 9, 2, walnut, edge) +
      pair(R(167, 547, 53, 8, 3, roll, edge) + pin(176, 469) + pin(176, 510) +
        line('M193 490H224Q250 490 256 474Q260 462 273 468Q281 476 272 480Q263 482 266 474M215 490Q233 513 266 510H287M207 490Q230 467 257 470', '#e7b666', 1.7) +
        P('M220 486Q228 474 247 475Q239 485 220 486M231 495Q261 493 268 505Q246 505 231 495', gold) +
        star(199, 490, .97, gold) + star(287, 490, .86, gold));
    const crown = 'M151 109V91H162V84H191L199 76H270C326 76 342 47 400 47S474 76 530 76H601L609 84H638V91H649V109L632 119H168Z';
    const bed = R(173, 103, 454, 343, 10, teal, '#371609', 2) +
      R(180, 157, 440, 151, 22, paint('bay'), '#051213', 5) +
      R(177, 154, 446, 157, 25, 'none', gold, 3.2) +
      R(182, 159, 436, 147, 20, 'none', '#896336', 1) +
      R(179, 316, 442, 125, 13, 'none', '#b08a50', 1.1) +
      pair(pin(190, 328) + pin(190, 429) + star(201, 345, .62, '#dcb671') +
        star(201, 415, .62, '#dcb671'));
    return P(contour, walnut, '#26160e', 2.8, shadows) + P(contour, paint('veneer')) +
      P(crown, teal, gold, 3) + bed + pair(side + screw(163, 100, 5, 35)) +
      apron + P(contour, 'url(#patina)') + star(400, 52, .57, cream);
  }

  function stage(light, live, north, faded) {
    const rand = seed(425);
    const windows = live ? light : '#e5b568';
    const ferry = P('M-73 -3Q0 1 74 -8L62 7H-63Z', '#112434', cream, 1.4) +
      line('M-67 1Q0 6 69 -4', '#d55232', 3) +
      R(-53, -23, 100, 19, 2, enamel, edge, 1.4) +
      R(-57, -26, 109, 4, 1, '#28363b', cream) +
      many(9, i => R(-49 + i * 10.6, -20, 7.7, 11, 1, faded && i === 4 ? '#263237' : windows, '#402617', 1.6)) +
      R(9, -35, 29, 10, 1, enamel, edge) + R(6, -38, 35, 4, 1, '#142935', cream) +
      many(3, i => R(12 + i * 8.5, -33, 6, 6, 1, windows, edge)) +
      P('M-34 -26L-38 -45H-26L-23 -26Z', '#1a262b', cream) +
      line('M-36 -39H-25', '#cb5030', 4) +
      line('M26 -38V-54M-67 -4V-12Q-10 -14 26 -51Q44 -27 65 -17V-7', cream, 1.1) +
      P('M25 -54L4 -52L10 -48L4 -43L25 -45Z', '#bd4628', cream, .6) +
      C(49, -10, 4, 'none', '#bf492d', 2);
    const tower = P('M538 127L542 104H550L555 127Z', enamel, edge) +
      P('M539 121L552 113L551 109L540 115Z', '#ae4733') +
      R(540, 98, 12, 7, .7, windows, edge) + P('M538 98L546 92L554 98Z', '#431a10', cream, .6) +
      R(537, 104, 18, 2, 0, gold, edge, .5) +
      (live ? '<g class="tm-glow">' + P('M545 101L455 78L466 112Z', light + '45') +
        star(546, 101, .8, '#fffacb') + '</g>' : '');
    return P(arch, 'none', edge, 8) + P(arch, 'none', gold, 5.5) +
      '<g clip-path="url(#tm-stage)">' +
      R(177, 60, 446, 78, 0, paint(live && north ? 'north' : 'night')) +
      (live && north ? P('M195 86Q278 117 360 56L478 48Q366 111 195 86', '#7effce57') +
        P('M336 62Q477 98 612 80Q484 114 336 62', '#c4ffe93a') : '') +
      many(54, () => C(round(182 + rand() * 435), round(68 + rand() * 44), round(.38 + rand() * .88), cream)) +
      P('M535 91A12 12 0 1 0 549 110A14 14 0 0 1 535 91', '#fff1be') +
      star(306, 93, .61, cream) + star(462, 79, .53, cream) +
      P('M170 109Q216 91 261 117Q300 94 347 117T471 111Q498 98 539 117Q572 95 624 114V141H170Z', '#354250') +
      many(27, i => G(172 + i * 17, round(126 - rand() * 10),
        P('M0 0L9 -8L18 0V30H0Z', '#1a2a33') + R(4, 3, 3, 5, 0, '#f2b863') + R(10, 3, 3, 5, 0, '#986847'))) +
      '<g transform="translate(800 0) scale(-1 1)">' + tower +
      P('M504 130Q549 121 569 123L597 116L627 112V132Z', '#11222a') + '</g>' +
      R(176, 128, 448, 25, 0, '#183e48') +
      many(45, () => line(`M${round(178 + rand() * 438)} ${round(130 + rand() * 18)}h${round(rand() * 21)}`, '#f8db9680')) +
      (live ? many(6, i => line(`M${240 + i * 2} ${130 + i * 3}h${28 - i * 3}`, light, 1.5)) : '') +
      G(417, 134, '<g class="tm-ferry"><g class="tm-roll">' + G(-17, -4, ferry) + '</g></g>') +
      line('M313 141H343M457 141H489M473 144H482', cream, 1.4) +
      R(177, 60, 446, 90, 0, 'url(#patina)') +
      '</g>' + P(arch, 'none', edge, 1.5);
  }

  // All wheels use the same tooth depth and pitch. The indexes below put each
  // tooth into its neighbor's gap, including the oblique pinion at the bottom.
  function cogwheel(teeth, blueWheel = false, damaged = false) {
    const r = teeth * 2, big = teeth === 28, spokes = big ? (blueWheel ? 8 : 6) : 5;
    const point = (angle, distance) => round(Math.cos(angle) * distance) + ' ' + round(Math.sin(angle) * distance);
    const tooth = [[-.5, -2.35], [-.33, -2.35], [-.15, 1.9], [.15, 1.9], [.33, -2.35]];
    const outline = 'M' + many(teeth, i => {
      const missing = damaged && (i === 21 || i === 22);
      return (missing ? [[-.5, -2.35], [-.28, -6.3], [.2, -4.8]] : tooth)
        .map(([offset, depth]) => point((i + offset) * 2 * Math.PI / teeth, r + depth)).join(' ') + ' ';
    }) + 'Z';
    const outer = round(r * (big ? .765 : .7)), inner = round(r * .33);
    const holes = many(spokes, i => {
      const theta = 2 * Math.PI / spokes, a = i * theta - 1.25, b = a + theta;
      return `M${point(a + .1, outer)}A${outer} ${outer} 0 0 1 ${point(b - .1, outer)}` +
        `L${point(b - .2, inner)}A${inner} ${inner} 0 0 0 ${point(a + .2, inner)}Z`;
    });
    const body = outline + holes;
    const shade = blueWheel ? '#0d2539' : '#533113', glint = blueWheel ? '#dbfaff' : cream;
    return P(body, shade, '#100e0b', 1.2, 'fill-rule="evenodd" transform="translate(0 1.8)"') +
      P(body, blueWheel ? paint('blue') : gold, shade, 1.05, 'fill-rule="evenodd"') +
      line(holes, glint, .65) + C(0, 0, outer + 1.4, 'none', glint, .85) +
      C(0, 0, r * .27, metal, shade, 1) +
      (big ? C(0, 0, 48, 'none', shade, 1.2) + C(0, 0, 49.2, 'none', glint, .9) +
        many(spokes, i => G(0, 0, pin(33, 0, 2.4), -71.62 + i * 360 / spokes)) +
        P(body, 'url(#patina)', 'none', 0, 'fill-rule="evenodd"') : '');
  }

  function wheel(x, y, teeth, reverse, phase = 0) {
    return G(x, y, turned(G(0, 0, cogwheel(teeth), phase), teeth, reverse) +
      pin(0, 0, teeth * .34), 0, cast);
  }

  function springBarrel() {
    const spiral = 'M' + many(100, i => {
      const a = i * Math.PI / 10, r = 3 + i * .125;
      return round(r * Math.cos(a)) + ' ' + round(r * Math.sin(a)) + ' ';
    });
    const spring = C(0, 0, 16, '#281e17', rim, 1.8) + line(spiral, '#dcc596', 1.05) +
      G(0, 0, R(-3, -18, 6, 36, 2, brass, edge, .8) + pin(0, -13, 1.8) + pin(0, 13, 1.8), 36);
    return G(207, 186, turned(cogwheel(11) + spring, 11) + pin(0, 0, 4.7), 0, cast);
  }

  function linkage() {
    const guide = R(301, 287, 51, 17, 5, metal, edge, 1.4) +
      R(305, 290, 43, 11, 4, '#211610', '#ffe8ad', .85) +
      line('M306 296H347', '#c2b9a2', 3) +
      G(399, 296, '<g class="tm-slider">' + R(-8, -8, 16, 16, 2, brass, edge) + '</g>');
    const rod = G(399, 273, '<g class="tm-link">' +
      P('M-76 -5L-9 -4Q-4 -9 3 -6C11 -2 9 8 0 8L-11 4L-76 5Q-84 0 -76 -5Z', steel, edge, 1.4) +
      R(-65, -2, 52, 4, 2, '#4e4b40', '#ffffdc', .9) +
      pin(-76, 0, 4.6) + pin(0, 0, 5) + '</g>');
    const arm = G(417, 180, '<g class="tm-arm">' +
      P('M-7 0L-4 -34Q-10 -49 0 -51Q10 -49 4 -34L7 0Q0 14 -7 0Z', brass, edge, 1.4) +
      R(-2.2, -36, 4.4, 26, 2, '#683617', cream, .9) +
      pin(0, -46, 3.8) + pin(0, 0, 5) + '</g>');
    return guide + rod + R(407, 143, 20, 15, 3, steel, edge, 1.5) + arm +
      R(406, 146, 22, 8, 2, paint('roll'), edge, 1.1) + pin(410, 150, 2) + pin(424, 150, 2);
  }

  function fittings() {
    const wire = (d, color) => line(d, '#090e0f', 6) + line(d, color, 3.8) + line(d, '#ffe2b25e', .8);
    const contacts = R(406, 213, 53, 26, 6, '#633c25', edge, 2) +
      R(410, 217, 46, 18, 4, '#211814', '#ae733f') +
      wire('M418 227Q420 275 467 276H512', '#a94629') +
      wire('M438 227V252Q438 293 484 293H512', '#c18e49') +
      R(411, 221, 35, 10, 3, paint('roll'), edge) +
      screw(418, 226, 4.6, 16) + screw(439, 226, 4.6, -58) +
      P('M493 281H534V298L526 303H500L493 298Z', brass, edge, 1.4) +
      many(4, i => R(498 + i * 8, 290, 5, 10, 2, '#291b0f', '#e4b25c', .7));
    return wire('M562 200C597 182 604 188 604 222V270Q604 294 575 294H551', '#ce5631') +
      wire('M567 244C597 247 553 308 596 305Q612 306 612 271V195Q612 166 577 166H530V195', '#47998a') +
      R(588, 227, 26, 14, 3, brass, edge) + pin(593, 234) + contacts +
      R(190, 372, 420, 15, 5, steel, edge, 2) +
      many(4, i => G(202 + i * 132, 380,
        R(-8, -24, 16, 48, 4, brass, edge) + pin(0, -17) + pin(0, 17))) +
      C(285, 230, 61, '#0c1415', '#865225', 1.5) +
      C(285, 230, 52, 'none', '#51402d', 1.6) +
      springBarrel() + wheel(207, 230, 11, true, 180 / 11) + wheel(207, 278, 13, false, 180 / 13) +
      wheel(365, 230, 12, true, 15) + wheel(365, 180, 13, false, 90 / 13) +
      wheel(417, 180, 13, true, 270 / 13) + wheel(399, 273, 15, false, 9);
  }

  function socket(r, picked, tint) {
    const active = picked != null;
    return C(0, 0, r, active ? tint + '1a' : 'none', active ? tint : cream, active ? 3 : 2,
      'stroke-dasharray="6 5"') +
      (active ? many(4, i => G(0, 0, P(`M-5 ${4-r}h10l-5 7Z`, tint), 90 * i)) : '');
  }

  function driveArt(s) {
    const broken = s.step === 'inspect', empty = !broken && s.drive == null;
    const blueWheel = !broken && s.drive === 1;
    const disk = empty ? '' : cogwheel(28, blueWheel, broken);
    let part;
    if (broken) {
      part = '<g id="tm-split"><defs><g id="tm-damaged">' + disk + '</g></defs>' +
        '<g clip-path="url(#tm-break)"><use href="#tm-damaged"/></g>' +
        G(2.5, 1, '<g clip-path="url(#tm-fragment)"><use href="#tm-damaged"/></g>', 3) +
        line('M10 -51L8 -46L15 -38L4 -28M-11 30L-25 34L-20 45L-26 52', '#ffe8a0', 1.8) +
        P('M-42 56L-35 54L-32 58L-37 63L-43 60ZM-25 63L-23 58L-17 58L-18 65Z', gold, edge, 1.3)+'</g>';
    } else if (empty) {
      part = socket(54, s.picked, s.picked === 1 ? '#9ae0ff' : '#ffda71') +
        C(0, 0, 40, 'none', '#8e7245') + C(0, 0, 15, rim) + C(0, 0, 9, steel, edge);
    } else {
      part = '<g id="tm-fitted-drive">'+turned(disk, 28)+'</g>';
    }
    return G(285, 230, part +
      (empty ? pin(0, 0) : screw(0, 0, 8, 27)), 0, cast);
  }

  function lensArt(s, light, live, faded) {
    const empty = !faded && s.lens == null;
    const glass = faded ? 'faded' : s.lens === 1 ? 'sea' : 'amber';
    const glow = paint(s.lens === 1 ? 'seaglow' : 'sunlight');
    const chamber = C(0, 3, 62, '#713310', edge, 2) + C(0, 0, 62, gold, edge, 2) +
      C(0, 0, 60, 'none', cream) + C(0, 0, 58, teal, edge, 2) +
      many(8, i => G(0, 0, pin(0, -54, 2.8) +
        line('M6 -53Q20 -51 32 -43', '#efc271', 1.1), i * 45)) +
      C(0, 0, 49, metal, edge, 1.8) + C(0, 0, 45, recess, edge, 2);
    const pane = empty ?
      socket(40, s.picked, s.picked === 1 ? '#81fff2' : '#ffcf52') +
      C(0, 0, 27, 'none', '#6c5634', 2) +
      many(4, i => G(0, 0, R(-2, -27, 4, 17, 1, '#774022', '#a0794c', .8), 45 + i * 90)) +
      C(0, 0, 12, '#231512', gold, 3) + C(0, 0, 6, '#0f0b0a', '#a07751') :
      C(0, 0, 44, paint(glass), '#23160e', 2.6) +
      many(5, i => C(0, .8, 11 + i * 7, 'none', '#3c241030', 1.9) +
        C(0, 0, 11 + i * 7, 'none', '#fff5ce7d', 1.1)) +
      (faded ? P('M-40 8L-35 7L-29 13L-24 10L-14 16L-6 14L-9 24L-1 35L-6 41Q-34 35 -40 8ZM16 -35L28 -26L32 -17L26 -20L19 -16L13 -21Z', '#534c444d') +
        line('M-35 10L-29 14L-23 10L-16 17L-8 15M-30 -6L-14 -19M14 8L23 -4M10 15L22 1M-7 32L-14 23', '#ffeabe95', 1.1) +
        C(0, 0, 42, 'url(#patina)') : '') +
      P('M-39 -8A40 40 0 0 1 21 -34Q-15 -27 -39 -8Z', '#fff8dc9c') +
      P('M-32 -2Q-10 -25 19 -28L13 -19Q-13 -13 -32 -2Z', '#fff8dc36') +
      line('M12 37Q31 32 36 15', '#fff8d183', 2.3);
    const shine = live ? '<g class="tm-glow" pointer-events="none">' +
      C(0, 0, 91, glow) + C(0, 0, 26, light + '40') +
      star(0, 0, 1.8, '#fffde8') + star(-23, -19, .64, '#ffffff') + '</g>' : '';
    return G(514, 230, chamber + '<g id="tm-pane">'+pane+'</g>', 0, cast) + G(514, 230, shine);
  }

  function cam(i, state, active) {
    const aligned = state === 0;
    const ink = aligned ? '#82ffcf' : active ? '#fff1b1' : '#cc9a59';
    const lobe = 'M-28 11Q-36 -12 0 -39Q36 -12 28 11Q24 31 0 31Q-24 31 -28 11Z';
    const pointer = P(lobe, '#6d360e', '#140e09', 1.6, 'transform="translate(0 2)"') +
      P(lobe, gold, edge, 1.7) + line('M-25 9Q-32 -11 0 -36Q26 -14 26 1', '#fff4bd', 1.35) +
      P('M0 -35L10 -10H-10Z', aligned ? '#117665' : '#b43820', '#512813', 1.3) +
      line('M0 -29V-14', '#fff8d6', 2.6) + pin(-17, 12) + pin(17, 12) +
      P('M-9 20Q0 24 9 20L6 15Q0 18 -6 15Z', '#663710', '#ffe8b1');
    const indicator = P('M-12 -60H12L0 -47Z', ink, '#402310', 1.6) +
      line('M-7 -58H7', '#9d5927', .9) +
      (aligned ? C(0, 0, 45, 'none', ink, 2.3) +
        line('M-5 -57L-1 -53L5 -59', '#124737', 2.1, 'stroke-linecap="round"') : '');
    // The drag handler rotates the final two child groups, leaving the index fixed.
    return G(268 + i * 132, 380,
      C(0, 0, 48, metal, edge, 2) + C(0, 0, 44, recess, edge, 1.5) +
      C(0, 0, 36, 'none', '#906f41', .8) +
      many(24, j => G(0, 0, line('M0 -43V-' + (j % 6 ? 40 : 37), cream, j % 6 ? 1 : 2.6), 15 * j)) +
      '<g data-cam-rotor="'+i+'">'+G(0, 0, pointer, state * 90) +
      screw(0, 0, 8, 22 + state * 90) + '</g>' + indicator, 0, cast);
  }

  function inspected(done, x, y) {
    return done ? G(x, y, C(0, 0, 11.5, '#126252', gold, 2) +
      line('M-6 0L-1.6 4.5L6 -5', '#fff8ce', 2.7, 'stroke-linecap="round" stroke-linejoin="round"'), 0, cast) : '';
  }

  function slip() {
    return R(295, 487, 210, 26, 6, '#100f0d', gold, 2) + G(400, 477,
      P('M-94 -24H78L94 -10V25H-94Z', enamel, '#784729', 1.4) +
      P('M78 -24V-10H94Z', '#c59155', '#916036') +
      line('M-71 -24V25', '#b08551', 1, 'stroke-dasharray="2 2"') +
      line('M-29 -24L-26 24', '#b895674f', 2) +
      R(-85, -17, 151, 34, 1, 'none', '#976448') +
      T(-13, 0, 13, 'S T A R L I N G', '#653825', 'font-weight="bold"') +
      line('M-64 7H-32M7 7H35', '#735440', 1) +
      many(3, i => G(-25 + 13 * i, 8, line('M-4 -1L0 -5L4 -1M0 -5V5', '#284457', 1.8))) +
      C(60, 6, 15, 'none', '#a44632', 1.7) + star(60, 6, .9, '#a44632') +
      R(-94, -24, 171, 49, 0, 'url(#patina)'), -4, cast) +
      R(295, 501, 210, 13, 3, paint('roll'), edge, 1.3) + pin(303, 507, 3) + pin(497, 507, 3);
  }

  function nameplate() {
    const type = 'font-weight="bold" letter-spacing="3.5"';
    return G(400, 490, P('M-85 -21H85Q85 -12 98 -11V11Q85 12 85 21H-85Q-85 12 -98 11V-11Q-85 -12 -85 -21Z', gold, edge, 2) +
      R(-80, -17, 160, 34, 5, 'none', '#804418', 1.2) + pin(-89, 0, 3.2) + pin(89, 0, 3.2) +
      T(2, 8.5, 21, 'STARLING', '#ffe5a0', type) + T(2, 7, 21, 'STARLING', edge, type), 0, cast);
  }

  function handle() {
    return G(400, 493,
      R(-101, -26, 202, 52, 13, gold, edge, 2) +
      R(-95, -21, 190, 42, 11, teal, edge) +
      R(-68, -14, 136, 34, 11, '#0a1717') +
      screw(-82, 0, 6) + screw(82, 0, 6) +
      R(-66, -14, 14, 32, 5, brass, edge) + R(52, -14, 14, 32, 5, brass, edge) +
      P('M-9 12H9L0 19Z',cream) + '<g id="tm-closure">' +
      R(-66, -17, 132, 25, 9, paint('roll'), edge, 2) +
      R(-47, -18, 94, 27, 5, gold, edge) +
      many(2, i => G(i ? 55 : -61, -12, many(3, j => line(`M${j * 3} 0v15`, '#563218', 1.1)))) +
      T(1, 1, 14, 'CLOSE', '#44220c', 'font-weight="bold" letter-spacing="2.5"')+'</g>', 0, cast);
  }

  // The frame and gear train are unchanged across the three cam controls.
  const mechanism = shell() + fittings();
  // The replacement in your hand and the wheel on the axle have the same
  // pitch, spokes and enamel. The tray borrows the bench's metal gradients.
  window.theatreSpare = (kind,index) => {
    const part = kind === 'drive' ? cogwheel(28,index === 1) :
      C(0, 0, 55, gold, edge, 2) + C(0, 0, 51, paint(index ? 'sea' : 'amber'), edge, 2) +
      many(5, i => C(0, 0, 13 + 8*i, 'none', '#fff8d687', 1.5)) +
      P('M-42-10Q-28-49 14-44Q-25-38-42-10Z', '#fff8de99') +
      line('M12 43Q36 36 42 17', '#fff8d1b3', 2.8);
    return '<svg viewBox="-66 -66 132 132" aria-hidden="true">'+G(0,0,part,0,cast)+'</svg>';
  };
  window.theatreMovement = (s, hot) => {
    const inspect = s.step === 'inspect', trial = s.step === 'trial';
    const live = trial && s.running, faded = inspect || s.step === 'drive';
    const light = s.lens === 1 ? '#81fff2' : '#ffcf52';
    let drive = driveArt(s), lens = lensArt(s, light, trial, faded);
    if (inspect) {
      drive = hot('inspect0', 'Inspect split drive wheel', drive + inspected(s.inspected & 1, 325, 269), 285, 230, 65);
      lens = hot('inspect1', 'Inspect faded lens', lens + inspected(s.inspected & 2, 555, 269), 514, 230, 63);
    } else if (s.step === 'drive' && s.drive == null) {
      drive = hot('fitDrive', 'Fit the selected gear', drive, 285, 230, 65);
    } else if (s.step === 'lens' && s.lens == null) {
      lens = hot('fitLens', 'Fit the selected lens', lens, 514, 230, 63);
    }
    const cams = many(3, i => {
      const state = trial ? 0 : s.cams[i];
      const position = ['up, aligned', 'right', 'down', 'left'][state];
      const art = cam(i, state, s.step === 'sync');
      const coupling = i === 2 ? '' : ' Cam ' + (i + 2) + ' turns ' + (s.drive ? 'with it.' : 'the opposite way.');
      return s.step === 'sync' ? hot('cam' + i, 'Turn cam ' + (i + 1) +
        ' clockwise. Pointer faces ' + position + '. Target is up.' + coupling, art, 268 + 132 * i, 380, 49) : art;
    });
    const lower = inspect ? hot('inspect2', 'Inspect hidden paper slip', slip() +
      inspected(s.inspected & 4, 480, 487), 400, 477, 198, 60) :
      trial ? hot('seal', 'Pull down or select to close the panel', handle(), 400, 493, 206, 68) : nameplate();
    // One tooth per clock tick, matching the brass and blue steel trial tempos.
    return materials + `<g class="${live ? 'tm-on' : 'tm-still'}" style="--tm-pitch:${s.drive === 1 ? .218 : .26}s">` +
      mechanism + stage(light, trial, s.lens === 1, faded) + linkage() + drive + lens + cams + lower + '</g>';
  };
})();

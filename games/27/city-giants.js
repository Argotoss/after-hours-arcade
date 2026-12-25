// Six window-sized dioramas. All animated joints turn around a local (0, 0).
(function (window) {
  'use strict';

  const ink = '#0b2025', bronze = '#804320', gold = '#f6c469', gilt = '#fff0b0';
  const cream = '#fff6db', mint = '#85ffe1', pool = '#143a41';
  const materials = {
    dusk:   '0:#0b2836 38:#18505a 73:#447d78 100:#ecb876',
    night:  '0:#101d39 48:#12425c 80:#357480 100:#ffc779',
    air:    '0:#11394d 49:#237784 84:#76b9ac 100:#f1ca8c',
    water:  '0:#3ca399 19:#176f77 58:#125161 100:#092834',
    iron:   '0:#a8b7ac 10:#677f7d 42:#40585a 78:#1b3037 100:#58716d',
    brass:  '0:#fff4af 15:#ffd881 42:#e8a248 71:#b86b2b 92:#f2b456 100:#ffe08b',
    fluted: '0:#844123 13:#d38134 33:#ffcd71 49:#fff1b1 78:#eda749 100:#8c4621',
    copper: '0:#ffd192 17:#ff9c6c 48:#e76439 79:#ad3924 100:#f38a48',
    red:    '0:#ffb170 18:#fa6a42 42:#df432e 76:#ab2728 100:#681d25',
    ivory:  '0:#fffce2 40:#ffefb5 84:#edc578 100:#c18c47',
    sea:    '0:#80f2d6 19:#30b9ad 54:#147e7d 86:#075261 100:#063641',
    jade:   '0:#d0f7a2 16:#7ad596 42:#20a37f 76:#037466 100:#044442',
    ice:    '0:#e3ffff 28:#aaf3ef 55:#53c9da 82:#2e94b1 100:#205573',
    panes:  '0:#5ab7b2 30:#27767a 73:#134b54 100:#072a37',
    orchid: '0:#ffdef5 28:#e59ed4 63:#ad599d 100:#693265',
    lamp:   '*0:#ffffea 22:#daffe5 54:#60f4cc 86:#17b59e 100:#08746d',
    ember:  '*0:#fffdeb 27:#fff089 67:#ffac35 100:#e45422',
    lens:   '*0:#cffff4 27:#77eeda 51:#19bcbf 78:#147789 100:#103d57'
  };
  let serial = 0;

  function paint(id, key) {
    if (key === 'glow' || key === 'mist') {
      const hue = key === 'glow' ? '#ffd865' : mint;
      return `<radialGradient id="${id}-${key}"><stop stop-color="${hue}" stop-opacity=".72"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient>`;
    }
    const spec = materials[key];
    const radial = spec.startsWith('*');
    const tag = radial ? 'radialGradient' : 'linearGradient';
    const axis = radial ? 'cx=".38" cy=".29" r=".74"' : key === 'fluted' ? 'x2="1" y2="0"' : 'x2="0" y2="1"';
    const stops = spec.replace('*', '').split(' ').map(stop => {
      const [offset, color] = stop.split(':');
      return `<stop offset="${offset}%" stop-color="${color}"/>`;
    }).join('');
    return `<${tag} id="${id}-${key}" ${axis}>${stops}</${tag}>`;
  }

  const style = (fill, stroke, weight = 1) =>
    `fill="${fill || 'none'}"` + (stroke ? ` stroke="${stroke}" stroke-width="${weight}"` : '');
  const path = (d, ...s) => `<path d="${d}" ${style(...s)}/>`;
  const line = (d, color, w) => path(d, null, color, w);
  const disc = (x, y, r, ...s) => `<circle cx="${x}" cy="${y}" r="${r}" ${style(...s)}/>`;
  const oval = (x, y, rx, ry, ...s) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(...s)}/>`;
  const rect = (x, y, w, h, r, ...s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${style(...s)}/>`;
  const group = (attrs, body) => `<g ${attrs}>${body}</g>`;
  const at = (x, y, body, scale = 1) => group(`transform="translate(${x} ${y}) scale(${scale})"`, body);
  const rotate = (a, body) => group(`transform="rotate(${a})"`, body);
  const reflect = body => group('transform="scale(-1 1)"', body);
  const pair = body => body + reflect(body);
  const fade = (opacity, body) => group(`opacity="${opacity}"`, body);
  const part = (name, body) => group(`class="tf-giant__${name}"`, body);
  const from = (level, body) => part(`from-${level}`, body);
  const before = (level, body) => part(`before-${level}`, body);
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const around = (n, body) => repeat(n, i => rotate(360 * i / n, body));

  function bolt(x, y, r = 1.65) {
    return at(x, y, disc(0, 0, 2, '@brass', ink, .85) + line('M-1 .75 1-.75', bronze, .8), r / 2);
  }
  function gem(x, y, r, color = '@lamp') {
    return disc(x, y, r + 1, '@brass', ink, 1) + disc(x, y, r, color, bronze, .6) +
      disc(x - r * .28, y - r * .35, r * .23, cream);
  }
  function beacon(x, y, r, level, color = '@ember') {
    return gem(x, y, r, pool) + from(level, disc(x, y, r * 4, color === '@lamp' ? '@mist' : '@glow') +
      gem(x, y, r, color));
  }
  function gear(x, y, r, enamel = '@brass') {
    const tooth = path('M-2.6-7 -1.6-10H1.6L2.6-7Z', enamel, ink, .8);
    return at(x, y, disc(0, 0, 7.7, enamel, ink, .9) + around(8, tooth) +
      disc(0, 0, 6, '#915026', gilt, .7) + around(4, disc(0, -4.1, 1.4, ink)) + bolt(0, 0, 2.8), r / 10);
  }
  function star(x, y, size, color = cream) {
    return at(x, y, path('M0-5Q.65-.55 4 0Q.6 .6 0 5Q-.6 .6-4 0Q-.65-.55 0-5Z', color), size / 5);
  }
  function glints(points) {
    return from(4, points.map(([x, y, r], i) => at(x, y,
      part(i % 2 ? 'spark-alt' : 'spark', star(0, 0, r) + disc(0, 0, r * 1.6, '@glow')))).join(''));
  }
  function sky(fill = '@dusk') {
    const stars = [[8, 24], [17, 7], [29, 18], [50, 9], [73, 21], [84, 5], [108, 11],
      [147, 6], [159, 19], [183, 9], [209, 15], [225, 6], [247, 17], [261, 9], [265, 33]];
    return rect(0, 0, 270, 100, 0, fill) +
      part('horizon', oval(135, 62, 165, 70, '@glow')) +
      fade(.63, stars.map(([x, y], i) => i % 4 === 0 ? star(x, y, 2.2, mint) : disc(x, y, .65, cream)).join(''));
  }
  // Two receding banks, leaving dark, quiet space behind the working parts.
  function quays() {
    const skyline = [[0, 45, 17], [16, 52, 13], [28, 38, 17], [44, 49, 21], [63, 53, 12],
      [76, 61, 26], [159, 56, 32], [185, 51, 22], [210, 57, 14], [223, 40, 16], [239, 51, 15], [252, 37, 19]];
    return path('M0 54Q40 20 85 51T182 50T270 47V90H0Z', '#316065') +
      skyline.map(([x, y, w], i) => at(x, y,
        path(`M0 42V0L${w / 2}-7 ${w} 0V42Z`, i % 2 ? '#19434a' : '#1c4d51') +
        from(1, line('M4 5v3m5-3v3', '#f4c985', 1.7)))).join('') +
      path('M0 70Q28 51 71 67T151 64T226 68Q259 48 270 59V87H0Z', '#103940');
  }
  function canal(y) {
    return at(0, y, rect(0, 0, 270, 100 - y, 0, '@water') +
      fade(.53, line('M0 2H57M88 1H146M158 2H213M224 1H270M13 8h24m5 0h8M117 6h32M214 10h34', mint, 1)) +
      part('ripples', fade(.68, line('M-7 12H17m8 0h5M55 8h18m4 0h7M102 13h25m13 0h7M164 9h28m4 0h5M248 14h25', '#54b7af', 1.3))) +
      from(2, part('reflection', line('M10 4h15m-9 3h7m-12 5h17M149 4h25m-19 4h11m-8 5h6M232 5h19m-14 3h9m-12 4h13', gold, 1.35))));
  }
  function windowRow(x, y, count, level = 1) {
    return repeat(count, i => at(x + 10 * i, y,
      path('M0 9V3a3 3 0 0 1 6 0v6Z', ink, '#467271', .85) +
      from(level, path('M.8 8V3a2.2 2.2 0 0 1 4.4 0v5Z', '@ivory')) + line('M.5 4H5.5', ink, .8)));
  }

  // The wheel's eccentric pin slides across a slot. The yoke and pump rod
  // follow just the vertical component of the same eight-unit throw.
  function waterwheel() {
    const paddle = path('M-6-35 -4-42H6L7-35Z', '@copper', ink, 1.25) +
      line('M-3-40H4', '#ffdf9a', 1.3);
    const spoke = path('M-3-6 -4-30Q0-34 4-30L3-6Z', '@fluted', ink, 1.2) +
      line('M-1-12V-27', gilt, .9) + bolt(0, -26);
    const rim = disc(0, 0, 33, null, ink, 8) + disc(0, 0, 33, null, '@brass', 5.7) +
      disc(0, 0, 31.7, null, bronze, 1) + disc(0, 0, 35, null, gilt, .9) +
      around(16, disc(0, -33, 1.15, bronze));
    return at(96, 50, disc(0, 0, 36, '#092832', ink, 2) +
      from(1, disc(0, 0, 35, '@mist')) +
      part('wheel', around(16, paddle) + around(8, spoke) + rim +
        disc(0, 0, 18, null, ink, 4) + disc(0, 0, 18, null, '#d17b3d', 2.4) +
        disc(0, 0, 12.5, '@red', ink, 1.4) + disc(0, 0, 10.6, null, gold, .8) + bolt(0, 0, 4.8)) +
      part('yoke', at(0, -8, rect(11, -2.7, 53, 5.4, 2, '@brass', ink, 1.3) +
        rect(-14, -5, 28, 10, 5, '@iron', ink, 1.2) +
        rect(-11.5, -2.8, 23, 5.6, 2.8, ink, '#98b4ab', .7) +
        rect(57, -3.2, 8, 27, 2, '@fluted', ink, 1.1) + bolt(61, 0, 3.2))) +
      part('wheel', gem(0, -8, 2.2, '@lens')));
  }
  function splash(x, y, scale) {
    const spray = path('M-17 1Q-13-3-9-2Q-13-5-13-8Q-4-7-2-2Q1-9 5-10L4-4Q10-8 15-6L9-2Q15-3 19 1Z', '@ice') +
      line('M-12 1H12M-20 1h4m35 0h3', '#cafff1', 1.5);
    return at(x, y, part('spume', spray) +
      part('spray', disc(-10, -10, 1.8, mint) + disc(-16, -6, 1, cream) + disc(10, -10, 1.3, cream)), scale);
  }
  function mill() {
    const house = path('M-3 80V43L23 22 49 43V81Z', '#8c4c34', ink, 1.4) +
      rect(4, 12, 9, 20, 1, '@copper', ink, 1.4) + rect(2, 10, 13, 5, 1, '@brass', ink, 1.3) +
      path('M-5 41 23 17 51 41 48 46 23 26-4 47Z', '@sea', ink, 1.5) +
      line('M-3 41 23 19 48 41', '#81dcc1', 1.2) +
      windowRow(5, 48, 4) + windowRow(5, 63, 4) +
      rect(-3, 76, 63, 8, 1, '@iron', ink, 1.4);
    const channel = rect(-3, 34, 57, 7, 1, '@brass', ink, 1.2) +
      line('M4 37H48', bronze, 1) + bolt(8, 37) + bolt(43, 37) +
      from(1, path('M0 29H41Q57 29 62 43L68 59 58 57Q56 34 39 34H0Z', '@ice') +
        part('flow', line('M-3 31H39Q57 31 60 49L63 66', '#e3ffff', 1.7)));
    const main = 'M176 65V42Q176 22 196 22H207Q228 22 228 43V47';
    const plumbing = line(main, ink, 15) + line(main, '#ac5e31', 12) +
      line('M172 60V41Q172 18 196 18H207Q227 18 231 36', '#ffa55f', 3.6) +
      line('M184 21Q188 19 194 19H211Q220 19 225 26', '#ffe8aa', 1.5) +
      rect(195, 13.5, 8, 17, 1.5, '@brass', ink, 1.3) + bolt(199, 22) +
      rect(219, 40, 18, 8, 2, '@fluted', ink, 1.5) + line('M220 46H236', bronze, 1.2) +
      oval(228, 48, 8, 1.8, ink);
    const housing = rect(137, 65, 60, 17, 3, '@sea', ink, 1.6) +
      rect(143, 49, 28, 27, 4, '@red', ink, 1.6) + rect(148, 51, 18, 21, 2, ink, bronze, 1) +
      rect(169, 50, 20, 26, 4, '@copper', ink, 1.5) + windowRow(176, 57, 1, 2);
    const dial = at(165, 28, disc(0, 0, 14, '@brass', ink, 1.7) +
      disc(0, 0, 11, '@ivory', bronze, 1.3) +
      repeat(7, i => rotate(i * 30 - 90, line('M0-9V-7', i > 4 ? '#dd5333' : bronze, 1.1))) +
      part('needle', path('M-1 2 0-8 1 2Z', '#ad2721', '#872d1a', .8)) + bolt(0, 0, 2.3) +
      line('M-8 5H8', bronze, .9));
    const trickle = from(2, before(3, path('M224 48H232Q229 50 229 55H227Q227 50 224 48Z', '@ice') +
      part('drip', path('M228 57Q220 68 228 68Q236 68 228 57Z', '@ice', pool, .8) +
        disc(227, 64, 1, cream) + disc(228, 74, 1.8, mint))));
    const stream = from(3, path('M222 48H234L238 88H217Z', '@ice') +
      part('flow', line('M224 49 222 85M231 51 233 90', '#d2ffff', 1.9)) +
      from(4, path('M220 48Q208 58 207 84H211Q213 62 222 49M236 48Q247 55 250 83H247Q243 58 234 49', '#7fe4de') +
        part('flow', line('M220 50Q211 61 209 84M236 50Q247 62 248 84', cream, 1.2))));
    return sky() + quays() + house + channel + plumbing + housing + waterwheel() +
      rect(143, 66, 28, 12, 2, '@red', ink, 1.3) + rect(133, 77, 68, 7, 2, '@iron', ink, 1.4) +
      bolt(139, 80) + bolt(195, 80) + rect(141, 63, 32, 7, 2, '@brass', ink, 1.3) +
      bolt(145, 66.5) + bolt(169, 66.5) +
      dial + beacon(181, 47, 3.3, 2, '@lamp') +
      canal(83) + from(1, splash(67, 87, .8)) + from(2, splash(117, 89, .78)) +
      trickle + stream + from(3, splash(228, 88, 1.15)) +
      from(4, splash(205, 87, .6) + splash(250, 86, .65)) +
      glints([[73, 24, 5], [119, 68, 4], [187, 18, 4], [237, 42, 4.5], [223, 72, 3]]);
  }

  function glasshouse() {
    // Radial glazing bars disappear behind the flowers, like a fanlight.
    const rib = 'M-81 85V63Q-81 19 0 9Q81 19 81 63V85';
    const wing = path('M-132 88V65Q-132 38-105 34L-74 27V88Z', '@panes', ink, 2) +
      line('M-131 63H-73M-118 42V86M-102 34V87M-87 30V85', '#76b4a1', 1.6) +
      line('M-133 64Q-132 38-105 34L-74 27', gold, 2.2) +
      fade(.52, path('M-126 59Q-124 44-110 41L-124 59ZM-116 60-101 39-94 38-109 60Z', mint));
    const panes = pair(wing) + path(rib + 'Z', '@panes', ink, 2.6) +
      from(1, oval(0, 62, 79, 56, '@mist')) +
      from(3, oval(0, 44, 58, 45, '@glow')) +
      fade(.57, pair(line('M-57 86V56Q-57 26 0 9M-29 86V53Q-29 22 0 9M-78 46Q-43 37 0 37M-81 65H0', '#a8e4cb', 1.4))) +
      line('M0 10V84', '#b6e0c3', 1.6) +
      line(rib, '#79512e', 4.5) + line(rib, gold, 2.5) +
      pair(rect(-85, 59, 8, 29, 1, '@fluted', ink, 1.3) + rect(-87, 58, 12, 5, 1, '@brass', ink, 1.1) +
        path('M-74 41Q-63 25-35 20L-53 34Z', '#8dd8c6')) +
      path('M-13 12 0 5 13 12Z', '@copper', ink, 1.2) + beacon(0, 6, 3.3, 3, '@lamp');
    return at(135, 0, panes);
  }
  function leaf() {
    return path('M0 0Q-16 5-23-15Q-7-16 0 0Z', '@jade', ink, 1.4) +
      line('M-20-13Q-11-6-3-2', '#b5e69b', 1.2) + bolt(-4, -2);
  }
  function flower(x, y, scale, color, level) {
    const bud = path('M0 14Q-20 1 0-19Q19 1 0 14Z', color, ink, 1.6) +
      line('M-5-3Q-6-8 0-16', cream, 1.5) +
      pair(path('M0 15Q-13 13-13-5Q-4-1 0 10Z', '@jade', ink, 1.4)) +
      rect(-6, 11, 12, 5, 2, '@brass', ink, 1.2);
    const petal = path('M0-4C-19-20-2-31 4-24Q13-16 0-4Z', color, ink, 1.35) +
      line('M-5-17Q-5-24 0-24', '#ffe8b6', 1.6) +
      path('M-2-9 0-19 2-9Z', gold);
    const rosette = disc(0, 0, 34, '@glow') +
      part('petals', around(8, rotate(22.5, path('M-5-12 0-23 5-12Z', '@brass', ink, 1))) +
        around(8, petal)) +
      disc(0, 0, 10.1, '@brass', ink, 1.5) + disc(0, 0, 8.3, bronze) +
      part('pollen', around(8, disc(0, -6.5, 1.4, gilt))) + gem(0, 0, 3.6, '@ember');
    const stem = rect(x - 2.6, y, 5.2, 88 - y, 1, '@fluted', ink, 1.3) +
      at(x, 77, leaf() + reflect(rotate(22, leaf())), .7 + scale * .24) +
      bolt(x, 77, 3.1) + rect(x - 6, 81, 12, 7, 2, '@brass', ink, 1.3);
    return stem + at(x, y, before(level, bud) + from(level, part('open', rosette)), scale);
  }
  function butterfly(x, y) {
    const wing = path('M0 0Q-3-9-9-6Q-12 0-6 2Q-8 8-2 6Z', '@copper', ink, 1) +
      disc(-6, -2, 1.5, gilt);
    return at(x, y, part('flit', part('flutter', pair(wing)) + rect(-1.3, -3, 2.6, 8, 1.3, '@brass', ink)));
  }
  function garden() {
    const hedges = path('M0 67Q14 53 24 68Q30 49 50 66T92 65T135 71T209 59Q229 47 240 65Q261 55 270 65V100H0Z', '#104438') +
      repeat(16, i => at(8 + i * 17, 85 + (i % 3), rotate(i % 2 ? -14 : 31,
        path('M0 0Q-13-8-3-22Q7-18 0 0Z', i % 2 ? '#237052' : '#1a5e48', '#143d39', 1))));
    const planter = rect(-3, 86, 276, 16, 1, '@sea', ink, 1.4) +
      rect(-3, 85, 276, 5, 1, '@brass', ink, 1.4) +
      repeat(9, i => at(15 + 30 * i, 95, path('M-10 0Q-5-5 0 0Q5-5 10 0Q5 5 0 0Q-5 5-10 0Z', '#72c09a') + bolt(0, 0, 2))) +
      at(135, 91, disc(0, 0, 9.5, '@brass', ink, 1.2) + part('drive', gear(0, 0, 8, '@copper')) + beacon(0, 0, 2.6, 1, '@lamp'));
    return sky() + path('M0 45Q39 23 89 47T170 45T270 39V100H0Z', '#235b53') +
      glasshouse() + hedges +
      flower(28, 65, .49, '@ice', 4) + flower(242, 65, .49, '@ice', 4) +
      flower(83, 54, .74, '@brass', 1) + flower(187, 54, .74, '@orchid', 2) +
      flower(135, 44, 1.06, '@red', 3) + planter +
      from(4, butterfly(41, 28) + at(270, -6, reflect(butterfly(52, 26)))) +
      glints([[23, 45, 4], [62, 37, 3], [112, 23, 4.5], [157, 36, 4], [207, 48, 4], [245, 40, 4]]);
  }

  function belfry(level) {
    const tower = pair(rect(-42, 18, 8, 76, 2, '@iron', ink, 1.4) +
      rect(-43, 74, 10, 14, 1, '@fluted', ink, 1.3) +
      path('M-42 44Q-40 20-14 17V21Q-31 25-35 44Z', '@copper', ink, 1.3) +
      rect(-44, 18, 12, 6, 1, '@brass', ink, 1.2) + bolt(-38, 21, 2.2)) +
      path('M-47 16Q-24 13 0 3Q24 13 47 16V20H-47Z', '@sea', ink, 1.6) +
      line('M-46 17H46', gold, 1.8) + beacon(0, 9.5, 3.4, level) +
      rect(-5, 17, 10, 9, 2, '@fluted', ink, 1.3);
    const shell = 'M-23 36Q-16 31-15 19Q-14 5-5 5Q0 1 5 5Q14 5 15 19Q16 31 23 36L24 40H-24Z';
    const bell = path(shell, '@brass', ink, 1.8) + before(level, fade(.54, path(shell, '#674638'))) +
      line('M-17 30Q0 34 17 30M-10 10Q0 13 10 10', bronze, 1.35) +
      line('M-12 27Q-11 13-7 11M-15 34Q0 37 15 34', gilt, 1.45) +
      path('M-5 22 0 15 5 22 0 28Z', '@sea', bronze, 1.1) +
      beacon(0, 22, 2.2, level, '@lamp') +
      oval(0, 40, 24, 4, '#41231c', ink, 1.35) + oval(0, 40, 21, 2.6, '#351e1c', gold, 1.1) +
      at(0, 32, part('clapper', rect(-1.6, 0, 3.2, 14, 1, '@fluted', ink, .9) + disc(0, 13, 4.3, '@copper', ink, 1.1)));
    const waves = line('M-25 43Q-31 51-24 58M-29 39Q-39 51-28 62', gilt, 1.9);
    return tower + from(level, oval(0, 52, 41, 38, '@glow')) +
      at(0, 21, part('bell', bell) + bolt(0, 0, 3.7)) + part('ring', waves);
  }
  function mallet() {
    return at(-24, 62, part('strike',
      path('M0-5-18-8-26-6-27-1-16 2-1 5Z', '@sea', ink, 1.5) +
      line('M-5-3-16-5', mint, 1) + line('M-16-4-31-7', ink, 6) +
      line('M-16-4-31-7', gold, 3) + bolt(-16, -4, 3.7) +
      at(-31, -7, rotate(13, rect(-5.4, -8, 10.8, 16, 3, '@red', ink, 1.4) +
        rect(-3, -9, 6, 18, 1, '@fluted', ink, 1.1)))) + bolt(0, 0, 4.8));
  }
  function ringer() {
    const chest = pair(disc(-23, 62, 8, '@copper', ink, 1.6)) +
      path('M-15 54H15Q25 57 20 85L12 94H-12L-20 85Q-25 57-15 54Z', '@sea', ink, 1.8) +
      pair(path('M-16 61Q-19 71-15 85L-11 84Q-15 71-11 61Z', '@brass', bronze, 1.1)) +
      at(0, 78, part('drive', gear(0, 0, 12)) + beacon(0, 0, 4.1, 1, '@lamp')) +
      at(0, 60, pair(path('M0 0Q-16-12-11 5Q-10 8 0 1Z', '@red', ink, 1.35)) + bolt(0, 0, 3.3));
    const eyes = pair(disc(-10, 40, 6.8, '@fluted', ink, 1.1) + disc(-10, 40, 5.2, ink) +
      before(1, line('M-14 41Q-10 43-6 41', gold, 1.6)) +
      from(1, at(-10, 40, part('blink', disc(0, 0, 4.8, '@ivory') + disc(.5, .2, 3, ink) + disc(-.4, -.9, 1.1, cream)))) +
      oval(-16, 47, 3.1, 1.6, '#ec6740'));
    const head = pair(rect(-28, 33, 11, 16, 4, '@copper', ink, 1.5) + bolt(-25, 41, 2.2)) +
      rect(-23, 25, 46, 31, 10, '@brass', ink, 1.8) +
      rect(-20, 32, 40, 18, 8, '#17333a', bronze, 1.1) + eyes +
      from(1, line('M-3.5 46Q0 50 3.5 46', mint, 1.5)) +
      at(0, 17, part('plume', path('M-3 0Q-3-14 15-12L11-9 15-8Q5-3 1 2Z', '@red', ink, 1.3) +
        line('M0-1Q4-7 9-9', '#ffbc87', 1.2))) +
      path('M-20 28Q-19 12 0 12Q19 12 20 28Z', '@sea', ink, 1.7) +
      line('M-13 22Q-9 16-3 16', mint, 1.3) +
      rect(-25, 25, 50, 6, 3, '@brass', ink, 1.4) + beacon(0, 25, 4.3, 1);
    return chest + at(0, 55, part('nod', at(0, -55, head)));
  }
  function bells() {
    const notes = disc(0, 0, 2.9, gold, ink, .8) + disc(9, -3, 2.9, gold, ink, .8) +
      path('M1 0V-12L11-15V-3H9V-10L3-8V0Z', gilt, bronze, .7);
    const side = level => at(-81, 0, belfry(level)) + mallet() +
      from(4, at(-101, 84, part('notes', level === 2 ? notes : at(9, 0, reflect(notes)))));
    return sky() + quays() +
      at(135, 0, ringer() + part('west', side(2)) + part('east', reflect(side(3))) +
        rect(-140, 89, 280, 14, 1, '@iron', ink, 1.4) +
        rect(-140, 88, 280, 4, 1, '@brass', ink, 1.3) +
        repeat(13, i => bolt(-120 + 20 * i, 96, 2))) +
      glints([[36, 33, 4], [71, 57, 4], [118, 24, 3.6], [145, 75, 4], [195, 59, 5], [236, 32, 4.5]]);
  }

  function bridgeHalf() {
    // Leaf and counterweight share a trunnion. Mirroring the whole assembly
    // keeps the rail heads level with one another as the two leaves close.
    const pier = path('M17 86 23 69H73L80 86Z', '@iron', ink, 1.6) +
      rect(15, 82, 67, 5, 1, '@sea', ink, 1.4) + line('M24 79H74', '#77948a', 1.4);
    const tower = path('M29 70 36 18H52L59 70Z', '@sea', ink, 2) +
      path('M36 60 40 26H48L52 60Z', pool, ink, 1.4) +
      line('M36 59 50 45 39 34 48 26M52 59 38 45 49 34 40 26', gold, 1.6) +
      line('M32 58 38 23M56 58 50 23', mint, 1.2) +
      line('M-3 49Q26 43 40 17M-3 54Q26 48 43 20', ink, 2.8) +
      line('M-3 49Q26 43 40 17M-3 54Q26 48 43 20', gold, 1.1) +
      line('M8 48V63M20 42V63M31 34V63', ink, 1.3) +
      rect(31, 14, 26, 13, 3, '@copper', ink, 1.4) +
      path('M28 15 44 5 60 15Z', '@sea', ink, 1.5) + bolt(44, 9.5, 2) +
      disc(44, 21, 9, '@brass', ink, 1.3) + gem(44, 21, 5, '@red') +
      from(1, disc(44, 21, 13, '@glow') + gem(44, 21, 5, '@ember')) +
      from(3, disc(44, 21, 17, '@mist') + gem(44, 21, 5, '@lamp'));
    const rail = rect(-3, 62, 70, 9, 1, '@iron', ink, 1.4) +
      line('M-3 63H65', gilt, 1.8) + repeat(5, i => bolt(5 + i * 12, 67));
    const leaf = path('M-8-3H68V5L9 12H-8Z', ink, ink, 1.2) +
      path('M0 0H67V4L5 10Z', '#2c6668') +
      line('M6 9 13 0 20 8 27 0 34 7 41 0 48 6 55 0 61 4', gold, 2) +
      line('M4 10 67 4', '#b87b42', 2.2) +
      rect(-6, -4, 74, 5, .8, '@copper', ink, 1.2) + line('M-4-3H67', gilt, 1.2) +
      rect(-16, -3, 15, 12, 2, '@iron', ink, 1.2) + bolt(-12, 3, 2);
    return pier + tower + rail + at(67, 66, part('deck', leaf + gear(0, 0, 11.6)) +
      gem(0, 0, 4, '@lens')) + beacon(27, 77, 2.2, 1) + beacon(42, 77, 2.2, 2);
  }
  function tram() {
    const wheel = disc(0, 0, 4.3, '@iron', ink, 1.2) +
      around(4, line('M0 0V-3', gold, 1)) + bolt(0, 0, 1.6);
    const riders = repeat(4, i => at(-18.5 + 9.6 * i, -18,
      rect(0, 0, 8, 10, 2, pool, bronze, .9) +
      from(1, rect(.4, .4, 7.2, 9.2, 1.5, '@ivory') +
        at(4, 6 + (i % 2), disc(0, -1, 1.65, '#684331') + path('M-3 3Q0-3 3 3Z', '#684331')))));
    const trolley = line('M-5-21-10-28 1-33 10-28 5-21M-5-33H7', ink, 2.7) +
      line('M-5-21-10-28 1-33 10-28 5-21M-5-33H7', gold, 1.2);
    return at(0, 59, part('tram', trolley +
      at(-15, 0, part('axle', wheel)) + at(15, 0, part('axle', wheel)) +
      rect(-25, -5, 50, 5, 1.5, '@iron', ink, 1.2) +
      rect(-23, -21, 46, 19, 4, '@red', ink, 1.4) +
      rect(-23, -20, 46, 13, 2.5, '@ivory', bronze, 1) + riders +
      rect(-25, -24, 50, 5, 2.5, '@sea', ink, 1.5) +
      line('M-21-22H19', mint, 1) + line('M-21-6H21', gold, 1.1) +
      pair(beacon(-22, -6, 2.1, 3)) + gem(0, -5, 2.1, '@lens')));
  }
  function bridge() {
    const tug = rect(-8, -8, 15, 6, 1.5, '@ivory', ink, 1) +
      rect(1, -11, 4, 4, .6, '@red', ink) + line('M-6-5h3m2 0h3', ink, 1.8) +
      path('M-16-3H16L11 2H-11Z', '@copper', ink, 1.1) + line('M-20 2h36', mint, 1.2);
    return sky() + quays() + canal(84) +
      from(3, at(135, 85, part('tug', tug))) +
      at(135, 0, pair(at(-135, 0, bridgeHalf()))) + tram() +
      glints([[32, 14, 4], [58, 68, 3.5], [102, 62, 3.5], [169, 62, 4.5], [216, 72, 4], [235, 18, 4.5]]);
  }

  function mountains() {
    const peak = path('M-65 63 0 0 65 63Z', '#2e6973') +
      path('M0 0 65 63 19 63-4 38 7 28Z', '#183f55') +
      path('M-23 23 0 0 24 24 11 19 6 22 0 11-6 18-11 16Z', '#a6dcd7') +
      path('M0 0 24 24 11 19 6 22 0 11Z', '#6ba2af');
    const pine = path('M0-24 6-14H3L9-6H5L11 0H-11L-5-6H-9L-3-14H-6Z', '#0b2b35');
    return at(75, 43, peak) + at(196, 48, peak) + at(239, 36, peak, 1.15) + at(19, 40, peak, 1.2) +
      path('M0 76Q21 60 60 81L130 66 192 82Q227 69 270 65V100H0Z', '#164453') +
      repeat(9, i => at([3, 18, 30, 43, 61, 205, 226, 248, 265][i], 91 - (i % 3) * 4, pine, 1 + .21 * (i % 4))) +
      path('M0 90 40 86 82 79 175 78 203 86 234 90 270 85V100H0Z', '#0d2833') +
      path('M0 91 40 86 82 79 68 87 36 90 15 95ZM166 79 213 86 241 90 267 86 252 92 213 93Z', '#80bdb7');
  }
  function observatory() {
    const arch = 'M-48 1Q-47-43 0-44Q47-43 48 1';
    const dome = path(arch + 'Z', '@sea', ink, 2.2) +
      pair(line('M-30-1Q-30-41 0-44M-42-1Q-41-34 0-44', '#12383b', 3) +
        line('M-30-1Q-30-41 0-44M-42-1Q-41-34 0-44', gold, 1.3)) +
      path('M-17 0Q-16-32-3-44H9Q20-32 19 0Z', '#09222e', ink, 1.6) +
      line('M-17 0Q-16-32-3-44M19 0Q20-32 9-44', '#d07c42', 3.2) +
      line('M-42-24Q-20-19-15-20M-46-12Q-28-10-19-10', '#98e5cd', 1) +
      rect(-52, -2, 104, 7, 2, '@brass', ink, 1.6) +
      repeat(11, i => bolt(-46 + i * 9.2, 1.5, 1.5));
    const foundation = rect(-47, 2, 94, 24, 2, '@iron', ink, 1.7) +
      rect(-44, 6, 88, 14, 2, '#25404a', ink, 1.1) +
      pair(windowRow(-39, 8, 3)) +
      path('M-9 24V12Q0 1 9 12V24Z', '@copper', ink, 1.4) +
      line('M0 10V24', bronze, 1.2) + beacon(0, 15, 2.6, 1, '@lamp') +
      rect(-50, 22, 100, 5, 1.2, '@brass', ink, 1.4);
    const annex = path('M-19 0Q-19-15 0-16Q19-15 19 0V15H-19Z', '@copper', ink, 1.5) +
      line('M-21 0H21', ink, 5) + line('M-21 0H21', gold, 2.8) +
      windowRow(-13, 3, 3, 2) + beacon(0, -16, 2.2, 2);
    return at(67, 75, annex) + at(117, 69, foundation + dome);
  }
  function telescope() {
    const beam = from(3, part('beam', path('M82-7 165-17V17L82 7Z', '#94ffdf') +
      line('M83 0H163', cream, 1.4)));
    const eyepiece = rect(-36, -4, 25, 8, 2, '@iron', ink, 1.4) +
      rect(-36, -7, 6, 14, 1.5, '@fluted', ink, 1.3) + rect(-41, -4, 6, 8, 1.5, '@copper', ink, 1.3);
    const tube = path('M-24-7 31-10V10L-24 7Z', '@brass', ink, 1.6) +
      rect(-25, -9, 6, 18, 1.8, '@fluted', ink, 1.1) +
      path('M21-11 78-14V14L21 11Z', '@sea', ink, 1.6) +
      line('M30-8 71-10', mint, 1.2) + line('M32 6 69 8', '#075466', 1.2) +
      [21, 32, 63, 71].map((x, i) => rect(x, -13 - i, 5, 26 + 2 * i, 1.4, '@fluted', ink, 1.1) +
        bolt(x + 2.5, 2, 1.5)).join('') +
      path('M38-1 48-6 58-1 48 4Z', '@brass', bronze, 1.2) + gem(48, -1, 2.4, '@lens') +
      oval(78, 0, 6.7, 16, '@brass', ink, 1.6) + oval(79, 0, 5, 13, pool, bronze, 1.1) +
      from(2, disc(80, 0, 24, '@mist') + oval(79, 0, 5, 13, '@lens', mint, 1.2) +
        line('M79-10Q76-7 77-1', cream, 1.6));
    const finder = line('M0-8V-14H15V-8', gold, 3.6) + rect(-6, -19, 28, 6, 1.2, '@copper', ink, 1.2) +
      rect(17, -20.5, 6, 9, 1.2, '@fluted', ink);
    const cradle = path('M-17 13-9-3H9L17 13Z', '@copper', ink, 1.6) +
      disc(0, 0, 13.5, '@iron', ink, 1.4) + part('drive', gear(0, 0, 12)) + gem(0, 0, 4.7, '@lens');
    return at(118, 57, part('scope', beam + eyepiece + tube + finder) + cradle);
  }
  function stars() {
    const moon = at(31, 20, disc(0, 0, 23, '@glow') +
      path('M4-13C-6-4-1 10 13 5A13.5 13.5 0 1 1 4-13Z', '@ivory', '#ffec9f', .9) + star(6, -3, 3.6, gilt));
    const points = [[194, 9], [208, 19], [222, 15], [235, 22], [243, 10], [257, 17], [250, 30]];
    const map = from(3, fade(.76, line('M194 9 208 19 222 15 235 22 243 10 257 17 250 30 235 22', '#ffdf9a', 1))) +
      from(2, points.map(([x, y], i) => disc(x, y, 4, '@glow') + star(x, y, i % 2 ? 3.2 : 2.4, cream)).join(''));
    const comet = from(4, at(78, 16, part('comet',
      path('M-38-11 0-1V1Z', '#77dadf') + line('M-18-5 0 0', cream, 1) +
      disc(0, 0, 10, '@glow') + star(0, 0, 5.2))));
    return sky('@night') + moon + mountains() + map + comet + observatory() + telescope() +
      glints([[36, 16, 3.5], [74, 54, 4], [150, 67, 4], [208, 19, 4.5], [243, 10, 4.6], [250, 30, 3.4]]);
  }

  function cloudBank() {
    const cloud = path('M-46 6Q-41-7-28-4Q-16-26 4-9Q14-15 24-4Q36-7 45 6Z', '#8dd0bf') +
      path('M-32 0Q-16-24 4-9Q17-14 23-5Q10-10 3-5Q-16-14-32 0Z', '#ffedbe');
    return fade(.45, at(8, 41, cloud, .9) + at(247, 37, cloud, .72)) +
      fade(.66, part('clouds', at(6, 73, cloud) + at(72, 81, cloud, 1.2) + at(209, 77, cloud) + at(270, 69, cloud))) +
      path('M0 89Q7 67 34 79Q42 63 64 79Q94 76 107 93H143Q170 82 192 88Q209 70 225 83Q245 62 270 78V100H0Z', '#376b75') +
      at(6, 94, cloud, 1.32) + at(248, 96, cloud, 1.55);
  }
  function cabin() {
    const blade = path('M0 1Q-10-12-2-13Q5-14 0 1Z', '@copper', ink, 1.2) + line('M-2-3-4-10', gilt, .9);
    const suspension = 'M83 56 94 79M108 60 108 77M136 57 133 77M164 51 148 79';
    return line(suspension, ink, 3.3) + line(suspension, gold, 1.3) +
      rect(142, 78, 24, 5, 2, '@brass', ink, 1.2) +
      at(166, 80, part('propeller', around(3, blade)) + bolt(0, 0, 3.4)) +
      path('M88 75H155Q152 92 137 92H103Q90 90 88 75Z', '@red', ink, 1.7) +
      rect(93, 73, 55, 13, 3, '@iron', ink, 1.2) + windowRow(98, 75, 5) +
      rect(87, 71, 68, 5, 2, '@brass', ink, 1.3) +
      line('M96 87H148', gold, 1.3) + bolt(92, 73.5) + bolt(150, 73.5);
  }
  function flukes() {
    return at(195, 43, part('tail',
      path('M-8-4Q8-31 50-28Q44-9 23-4Q47-3 53 21Q24 24 6 11L-8 5Z', '@sea', ink, 1.9) +
      path('M8-7Q18-24 45-25Q36-18 25-16L31-16Q27-11 8-7Z', '#67d8c6') +
      path('M8 3Q36-2 48 18Q32 17 20 9L25 16Z', '#28a8a2') +
      line('M-1 0Q23-7 43-23M-1 0Q24 0 45 16', gold, 1.6) +
      line('M18-7Q36-11 47-25M20 5Q39 7 48 19', '#9dede0', 1.2) +
      bolt(13, -5) + bolt(13, 4)));
  }
  function hull() {
    const skin = path('M198 37Q173 35 148 23C116 8 52 9 37 33C22 57 53 69 93 69Q152 70 199 48Z', '@sea', ink, 2.2);
    const plating = line('M103 15Q85 38 102 68M132 18Q114 44 131 65M161 29Q151 42 160 60', '#084652', 2.5) +
      line('M104 15Q86 38 103 68M133 19Q115 44 132 65M162 29Q152 42 161 59', '#67c8b3', .95) +
      line('M46 30Q64 15 99 17M109 18Q134 20 149 28', '#a8fff0', 2.4) +
      line('M53 31Q68 23 78 23', cream, 1.4) +
      line('M91 52Q137 57 193 43', ink, 4.2) + line('M91 52Q137 57 193 43', gold, 2.1);
    const belly = path('M34 48Q45 57 76 51Q145 60 192 47Q153 68 94 69Q44 70 34 48Z', '@ivory', ink, 1.35) +
      line('M47 54Q50 60 56 61M58 54Q60 60 68 64M71 53Q74 63 81 66M85 54Q87 63 95 67M99 55Q102 63 110 67M115 56Q116 61 125 65M140 55 148 61M153 54 159 58M166 52 170 55', '#b97c42', 1.2);
    const face = disc(72, 39, 9.2, '@brass', ink, 1.5) + disc(72, 39, 7.3, ink) +
      before(1, line('M67 40Q72 44 77 40', gold, 1.9)) +
      from(1, at(72, 39, part('blink', disc(0, 0, 6.8, '@ivory') + disc(-.9, .2, 5.2, '#0c2836') +
        disc(-2.2, -1.4, 1.9, cream) + disc(.7, 2.6, .9, mint)))) +
      oval(85, 46, 4.4, 2.3, '#fa8368') +
      line('M35 47Q43 56 58 47M56 46 60 48', ink, 2.1) +
      line('M41 49Q45 51 52 49', cream, 1.1);
    const fin = at(109, 50, part('fin', path('M-3-4Q21-9 38 17Q21 20 5 10Q-4 5-3-4Z', '@ice', ink, 1.6) +
      path('M3 0Q17 0 33 14Q14 14 3 0Z', '@sea', '#196c72', .9) +
      line('M10 4 25 12', mint, 1.1)) + bolt(0, 0, 4.1));
    return path('M114 21Q129 6 146 8L143 17 151 26Z', '@copper', ink, 1.6) +
      line('M132 13 142 10', gilt, 1.2) + skin + plating + belly + face +
      beacon(109, 35, 4.8, 1) + beacon(137, 36, 4.8, 2) + beacon(169, 41, 3.6, 3) +
      at(194, 43, rotate(-10, rect(-4, -8, 8, 16, 2, '@fluted', ink, 1.3) + bolt(0, 0, 2.3))) + fin;
  }
  function whale() {
    const fountain = at(88, 15, from(3, part('spout',
      pair(path('M-1 0Q-1-12-13-10Q-5-7-4 0Z', '@ice')) +
      from(4, pair(path('M-2 0Q-12-13-22-5Q-13-7-6 0Z', mint) +
        disc(-16, -10, 1.3, cream) + disc(-22, -2, 1.2, mint)) + star(0, -9, 3.2)))) +
      rect(-6, -1, 12, 4, 1.8, '@brass', ink, 1.15));
    const pennant = from(2, at(145, 12, part('pennant',
      path('M-2-3Q6-7 13-3T32-3L27 2 32 6Q22 10 13 6T-2 6Z', '@red', ink, 1.25) +
      line('M3-2Q7-4 12-1T26 0', '#ffcc86', 1.1) + star(6, 1, 3.4, gilt))) + bolt(144, 13, 2.4));
    const vessel = cabin() + flukes() + hull() + fountain + pennant +
      glints([[54, 25, 4], [113, 30, 3.5], [141, 9, 4], [152, 72, 4], [195, 36, 4], [235, 21, 4.5]]);
    return sky('@air') + cloudBank() + at(135, 47, part('whale', at(-135, -47, vessel)));
  }

  const scenes = {mill, garden, bells, bridge, stars, whale};
  window.FoundryGiant = function (id) {
    if (!Object.prototype.hasOwnProperty.call(scenes, id)) return '';
    // The board and the enlarged victory view can show the same client at once.
    const prefix = 'tfGiant' + (++serial).toString(36);
    const used = new Set();
    const art = scenes[id]().replace(/@([a-zA-Z]+)/g, (_, key) => {
      used.add(key);
      return `url(#${prefix}-${key})`;
    });
    const defs = Array.from(used, key => paint(prefix, key)).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="tf-giant" width="100%" viewBox="0 0 270 100" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${art}</svg>`;
  };
})(window);

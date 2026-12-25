// Tiny Foundry • a clockwork town on the canal
(function (window) {
  'use strict';

  const ink = '#091f29', night = '#102f39', bronze = '#7b4026';
  const gold = '#f6bc61', ivory = '#fff1b1', mint = '#a1ffdc';
  let serial = 0;

  // Direction, then evenly spaced enamel stops with optional opacity.
  const paints = {
    dusk:    'y 0b2039 174357 286c74 79a395 edba82',
    festival: 'y 14274d 30516c 98657a f0946a ffda84',
    water:   'y 216167 123b4a 0b2433 0a1c29',
    iron:    'y 90b4a7 466d6b 24454d 142c38 3d595a',
    slate:   'y 487484 2c5161 20394b 122938',
    patina:  'y 8bceb8 318889 145969 113944',
    jade:    'y d4ffad 56d293 159678 07504a',
    glass:   'y c5fff2 51d7c6 178e95 116372 0b3347',
    peacock: 'y 86f1d9 26b2b1 117e90 0c4459 172f45',
    red:     'y ffb875 ef6843 b53730 751e2c',
    copper:  'y ffcd85 f08a4d c45030 842d28 e17842',
    russet:  'y cc9264 9b523a 603836 492c30',
    brass:   'y fff8b7 ffd77a eda349 b3602b eda34a ffe49b',
    brassX:  'x 954920 ef9a43 fff1a6 ffd374 d1762d 803825',
    pewterX: 'x 273844 7b928b d3d5ab 81978c 36505a 1c3542',
    ivory:   'y fffde1 ffe7a3 d8974d',
    warm:    'y fffbd7 ffe388 ff963c',
    cool:    'y effffd 9dffdc 35d8c6',
    pearl:   'r fffff0 ffe384 fe9941 b94528',
    lens:    'r f9fff1 79ffdf 1bcdcf 126e8b 153250',
    amber:   'r ffe489/.88 ffb94b/.45 ff8c36/.14 ff7624/0',
    mist:    'r fffff4/.68 9dffed/.3 6de5e7/.1 51cdd5/0',
    aurora:  'r b6ffd3/.89 52edbf/.45 25d5ac/.18 15bfa8/0',
    shade:   'r 031322/0 031322/0 031322/.06 031322/.48'
  };

  function gradient(prefix, name) {
    const [axis, ...stops] = paints[name].split(' ');
    const tag = axis === 'r' ? 'radialGradient' : 'linearGradient';
    const direction = axis === 'r' ? 'cx=".5" cy=".5" r=".5"'
      : axis === 'x' ? 'x2="1" y2="0"' : 'x2="0" y2="1"';
    const colors = stops.map((stop, i) => {
      const [color, opacity = 1] = stop.split('/');
      return `<stop offset="${i / (stops.length - 1)}" stop-color="#${color}" stop-opacity="${opacity}"/>`;
    }).join('');
    return `<${tag} id="${prefix}${name}" ${direction}>${colors}</${tag}>`;
  }

  const style = (f, s, w) => `fill="${f || 'none'}"` + (s ? ` stroke="${s}" stroke-width="${w || 1}"` : '');
  const p = (d, f, s, w) => `<path d="${d}" ${style(f, s, w)}/>`;
  const line = (d, s, w) => p(d, null, s, w);
  const c = (x, y, r, f, s, w) => `<circle cx="${x}" cy="${y}" r="${r}" ${style(f, s, w)}/>`;
  const oval = (x, y, rx, ry, f, s, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(f, s, w)}/>`;
  const box = (x, y, w, h, r, f, s, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${style(f, s, sw)}/>`;
  const g = (art, attrs) => `<g ${attrs}>${art}</g>`;
  const at = (x, y, art, scale = 1) => g(art, `transform="translate(${x} ${y}) scale(${scale})"`);
  const turn = (angle, art) => g(art, `transform="rotate(${angle})"`);
  const mirror = art => art + g(art, 'transform="scale(-1 1)"');
  const fade = (opacity, art) => g(art, `opacity="${opacity}"`);
  const motion = (name, art) => g(art, `class="tf-panorama__${name}"`);
  const stirring = (level, art) => level === 1 ? motion('pilot', art) : art;
  const many = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const around = (n, art) => many(n, i => turn(360 * i / n, art));
  const lit = (level, on = '@warm') => level ? on : '#173540';
  const metal = level => level ? '@brass' : '@pewterX';
  const halo = (x, y, r, fill = '@amber') => c(x, y, r, fill);
  const pin = (x, y, r, fill = '@pearl') => c(x, y, r, fill, ink, 1.6) + c(x - r * .26, y - r * .32, r * .23, ivory);
  const spark = (x, y, r, color = ivory) => at(x, y,
    p('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z', color), r / 10);

  // A single compound path per bank keeps even the distant streets inexpensive.
  function panes(x, y, count, step, width, height, fill, stroke) {
    return p(many(count, i => `M${x + i * step} ${y}h${width}v${height}h-${width}Z`), fill, stroke, 1.3);
  }

  function cloud(x, y, scale) {
    return at(x, y,
      p('M-65 0Q-58-5-42-5C-42-14-29-17-22-12C-15-35 16-28 15-12Q32-16 36-6Q56-6 69 0Z', '#95d8cb') +
      line('M-47 4H26M36 4H49M-26 8H12', '#bde0cb', 1.8) +
      line('M-22-12C-12-18-5-7-12-6', '#468995', 2.8), scale);
  }

  function firework(x, y, size, color, phase) {
    const spray = line('M0-11Q1-20 7-25M-4-16-5-19', color, 1.9) +
      c(9, -27, 1.6, ivory) + c(-6, -23, 1.1, color);
    return at(x, y, motion(phase, halo(0, 0, 37) +
      around(10, spray) + around(5, line('M0-4 2-8', ivory, 1.5)) + spark(0, 0, 6, '#fffde3')), size);
  }

  function sky(levels, complete) {
    const moon = at(145, 34, halo(0, 0, 56, '@mist') +
      p('M9-18C-14-24-31 7-10 18Q7 27 19 9C-1 16-10-9 9-18Z', '@ivory', '#ffefbe', 1.3) +
      line('M-16 2Q-17 13-4 17', '#eab567', 2.6) + spark(13, -7, 5));
    const stars = [[8, 24], [33, 13], [78, 43], [108, 13], [119, 53], [173, 11], [193, 39], [250, 13],
      [278, 51], [293, 24], [352, 32], [383, 10], [396, 53], [459, 20], [488, 37], [511, 9], [541, 45],
      [551, 19], [604, 34], [653, 11], [678, 38], [694, 14], [755, 9], [782, 21]];
    return box(0, 0, 800, 170, 0, complete ? '@festival' : '@dusk') +
      levels.map((level, i) => level ? fade(level === 2 ? .72 : .34,
        oval([66, 197, 315, 452, 585, 736][i], 121, 105, 92, i === 1 || i === 4 ? '@aurora' : '@amber')) : '').join('') +
      fade(.83, stars.map(([x, y], i) => i % 4 === 1 ? spark(x, y, 4.5, '#d4fff0') : c(x, y, 1.2, ivory)).join('')) +
      moon + fade(.18, cloud(7, 54, .7) + cloud(137, 65, .71) + cloud(257, 39, .46) +
        cloud(365, 72, .68) + cloud(500, 60, .85) + cloud(740, 98, 1.2)) +
      (complete ? firework(61, 27, .73, '#aaffec', 'bloom') + firework(224, 36, .95, '#ffd492', 'burst') +
        firework(432, 43, 1.28, '#aaffeb', 'bloom') + firework(516, 25, .71, '#ffb28e', 'burst')
        : line('M411 36Q417 35 420 41Q424 34 431 34M436 45Q440 44 443 49Q445 44 450 44M397 48Q402 48 404 52Q407 48 411 48', '#102f42', 2));
  }

  function hills() {
    return fade(.63, p('M0 79 31 63 58 86 82 72 117 98 157 76 189 90 225 66 242 75 277 51 310 83 332 76 363 97 393 80 411 88 448 64 465 78 477 71 506 88 549 47 581 76 603 60 633 88 651 73 687 94 733 70 766 86 800 59V165H0Z', '#315c69') +
      p('M247 74 277 51 294 68 280 63 275 67 271 61ZM431 77 448 64 464 78 449 72 446 76 444 72ZM518 77 549 47 573 70 552 60 546 67 543 60Z', '#8fc2b7')) +
      p('M0 111Q35 87 69 104T137 104Q171 77 204 101T262 90L275 83 306 105Q349 80 379 99T445 93Q473 82 528 109L557 76 612 118 641 92 684 111 733 93 752 102 784 83 800 88V170H0Z', '#214958') +
      p('M0 132V102H12V89H21V95H38V118H63V106H89V115H103V106H114V83L120 70 127 83V103H142V95L151 87 160 95V118H181V97H201V113H227V101H245V92H255V81L261 72 267 81V104H282V110H300V92H328V97H347V112H353V93L363 84 373 93V105H386V95H409V99H418V106H426V89L437 79 448 89V112H454V101H469V85L475 74 481 85V97H492V106H506V92H516V82H532V98H549V88H582V120H624V99H648V85L658 75 668 85V110H679V94H687V101H710V90H744V105H772V87L779 74 786 87V103H800V165H0Z', '#193c4b') +
      line('M120 73V64M261 75V68M437 81V70M475 78V67M658 79V69M779 80V71', '#193c4b', 1.7);
  }

  function quay(x, width) {
    const arches = many(Math.floor(width / 30), i => `M${5 + i * 30} 23v-5a10 10 0 0 1 20 0v5Z`);
    return at(x, 147, box(0, 0, width, 23, 1, '@slate', ink, 2) +
      p(arches, ink, '#41616a', 1.6) + box(-1, 0, width + 2, 6, 2, '@iron', ink, 1.7) +
      line(`M1 1h${width - 2}`, '#b9c9a8', 1.3));
  }

  function house(x, top, width, level, roof) {
    const h = 149 - top, w = width / 2;
    return at(x, top,
      box(-w, 0, width, h, 1, '@iron', ink, 2) +
      p(`M${-w - 3} 2L-5 -14H${w - 4}L${w + 3} 2Z`, roof, ink, 2) +
      line(`M${1 - w} 0H${w}`, '#d7a765', 1.6) +
      panes(-w + 4, 7, 2, w - 1, w - 7, h - 10, lit(level), ink) +
      (level ? halo(0, 12, 19) : ''));
  }

  function streets([mill, garden, bells, bridge, stars, whale]) {
    const lights = (level, x, y, n) => level === 2 ? panes(x, y, n, 7, 3.2, 5, '#ffc77b') : '';
    return lights(mill, 116, 87, 2) + lights(garden, 257, 85, 2) +
      lights(bells, 355, 97, 3) + lights(bridge, 429, 95, 3) +
      lights(bridge, 416, 113, 12) + lights(bridge, 469, 102, 5) +
      lights(stars, 650, 89, 3) + lights(whale, 775, 91, 2) +
      house(130, 120, 26, mill === 2, '@patina') + house(267, 121, 24, garden === 2, '@russet') +
      house(359, 115, 27, bells === 2, '@patina') + house(384, 118, 24, bridge === 2, '@russet') +
      house(656, 122, 29, stars === 2, '@patina') + house(787, 116, 30, whale === 2, '@russet') +
      quay(0, 404) + quay(500, 300);
  }

  function reflection(x, level, cool) {
    const glints = line('M-28 1H-7M1 1H21M-16 5H5M10 5H30M-9 10H13M-24 13H-13M-2 15H9M-15 19H2M1 23H6',
      level ? (cool ? mint : '#ffcd71') : '#437a7e', 2.2);
    return at(x, 171, (level ? fade(level === 2 ? .82 : .37, oval(0, 3, 60, 31, cool ? '@aurora' : '@amber')) : '') +
      fade([.44, .54, .93][level], level ? motion(cool ? 'ripple' : 'eddy', glints) : glints));
  }

  function canal(levels) {
    return box(0, 166, 800, 34, 0, '@water') +
      line('M0 166H800', '#478582', 1.5) +
      line('M-5 177h33m3 0h9m62 9h42m7 0h7m66-6h36m15 12h17m52-14h28m10 10h26m62 3h43m-5-14h38m60 11h34m9-9h40m68 11h52', '#27616a', 1.8) +
      levels.map((level, i) => reflection([73, 198, 317, 451, 589, 728][i], level, i === 1 || i === 4)).join('');
  }

  function waterwheel(level) {
    const paddle = box(-8, -38, 16, 8, 1.7, level === 2 ? '@copper' : '@russet', ink, 2.1) +
      line('M-6-36H5', level ? ivory : '#d79960', 1.6) +
      p('M-3-30H3L2 0H-2Z', level ? '@brassX' : '#cf8c50', ink, 1.5);
    const rim = around(12, paddle) + c(0, 0, 30, null, ink, 9.5) +
      c(0, 0, 30, null, metal(level), 5.5) +
      around(12, c(0, -30, 1.55, ink)) + c(0, 0, 12, '@brass', ink, 2.8) +
      around(4, c(0, -9, 1.25, bronze));
    return at(74, 135, c(0, 1, 36, '#112e35', ink, 3) +
      (level ? motion(level === 2 ? 'wheel' : 'crank', rim) : rim) +
      pin(0, 0, 6.7, level ? '@lens' : '@iron') + (level ? halo(0, 0, 14, '@mist') : ''));
  }

  function millhouse(level) {
    const chimney = box(17, 53, 17, 49, 1, '@russet', ink, 2.4) +
      line('M18 69H33M18 80H33M26 69V79', '#673432', 1.7) +
      box(14, 50, 23, 10, 2, '@iron', ink, 2.2) + line('M17 53H34', gold, 1.7);
    const steam = p('M21 48C-3 40 11 31 16 32C32 31 13 19 9 23C29 8 41 36 22 38Q15 40 30 48Z', '#c4e6d3');
    const gable = p('M32 149V95L74 60 116 95V149Z', '@iron', ink, 2.8) +
      p('M22 96Q43 85 67 55L74 51 81 55Q106 85 126 96L116 102Q93 90 74 67Q54 90 32 102Z',
        level === 2 ? '@copper' : '@russet', ink, 3) +
      line('M31 94Q54 78 71 56L76 56Q98 82 116 94', level ? ivory : '#dc9f67', 2.3) +
      c(74, 83, 10, '@brass', ink, 2.4) + c(74, 83, 6.8, lit(level), bronze, 1.6) +
      line('M68 83H80M74 77V89', bronze, 1.6) + (level ? halo(74, 83, 20) : '');
    const race = p('M-3 113H25Q43 113 43 131V167H31V133Q31 125 23 125H-3Z', '@iron', ink, 2.7) +
      line('M0 117H24Q35 117 38 127', gold, 1.7) +
      (level === 2 ? p('M32 129Q39 133 40 144L44 163 55 171H21Q31 166 32 154Z', '@glass') +
        line('M35 134 36 154 33 162M40 143 43 159', '#b6ffff', 2.2) : '');
    const splash = line('M24 173Q32 162 44 173Q58 165 66 172M77 172Q83 167 91 172Q100 163 110 172H121', '#9cfff0', 2.6) +
      motion('drops', p('M24 165Q15 163 19 159T24 165M49 162Q47 152 52 155T49 162M105 163Q106 153 111 156T105 163', '#bcffed'));
    return (level ? fade(.58, motion('steam', steam)) : '') + chimney +
      box(-6, 98, 54, 51, 2, '@slate', ink, 2) +
      p('M-10 102 2 80H35L53 102Z', level === 2 ? '@red' : '@russet', ink, 2.4) +
      line('M0 99H35', gold, 2) + panes(4, 129, 2, 13, 8, 15, lit(level === 2), ink) +
      gable + race + waterwheel(level) + (level === 2 ? splash : line('M48 173H72M82 173H99', '#80b9ac', 1.9));
  }

  function flower(level) {
    const petal = p('M0-5Q-16-18 0-30Q16-18 0-5Z', ['@russet', '@copper', '@red'][level], ink, 2) +
      p('M0-10Q-6-20 0-26Q6-20 0-10Z', level ? '@ivory' : '#da9b6b');
    const petals = around(8, petal);
    const head = (level ? motion(level === 2 ? 'petals' : 'bud', petals) : petals) +
      c(0, 0, 11, metal(level), ink, 2.1) + around(8, c(0, -8.5, 1.1, bronze)) +
      pin(0, 0, 6, level ? '@pearl' : '@iron') +
      (level === 2 ? spark(0, 0, 6, '#fffde3') : '');
    const leaf = p('M2 32Q8 12 30 16Q26 33 2 32Z', level === 2 ? '@jade' : '@patina', ink, 2) +
      line('M6 30 23 20', level === 2 ? '#c2ffd1' : '#699f95', 1.7);
    return box(-3, 4, 6, 34, 2, '@brassX', ink, 1.6) + mirror(leaf) +
      at(0, level === 2 ? -3 : 1, head, [.75, .87, 1][level]);
  }

  function conservatory(level) {
    const glass = ['@slate', '@patina', '@glass'][level];
    const rib = level === 2 ? gold : '#9baf92';
    const wing = p('M32 146V124Q36 103 51 103Q66 103 67 124V146Z', glass, ink, 2.5) +
      line('M52 105Q60 111 59 141M36 124H66', rib, 2.1) +
      box(44, 138, 24, 8, 2, '@iron', ink, 1.8) + pin(51, 103, 3.7, metal(level));
    const dome = p('M-46 144V111A46 46 0 0 1 46 111V144Z', glass, ink, 3) +
      mirror(line('M3 66Q32 72 32 111V143M44 108V142', rib, 2.1) +
        line('M8 70Q32 73 40 94', level === 2 ? '#ecffe4' : '#6d999a', 1.9)) +
      line('M-45 109H45M0 66V92', rib, 2.1) +
      p('M-12 68-7 61H7L12 68Z', '@brass', ink, 2) +
      pin(0, 57, 5, level === 2 ? '@pearl' : '@lens');
    return at(197, 0, mirror(wing) + dome +
      (level ? halo(0, 111, level === 2 ? 56 : 33, '@aurora') : '') +
      at(0, 109, flower(level)) +
      box(-50, 141, 100, 10, 2, '@iron', ink, 2.3) + line('M-47 143H47', rib, 2) +
      panes(-39, 146, 6, 14, 8, 2.7, lit(level === 2, mint)) +
      (level === 2 ? motion('pollen', spark(-27, 91, 6) + spark(36, 124, 4) + spark(24, 80, 4, mint)) : ''));
  }

  function dial(level) {
    const hand = line('M0 2V-10', ink, 2.7);
    return at(0, 112,
      c(0, 0, 18, level ? '@brass' : '@pewterX', ink, 2.5) +
      c(0, 0, 14.5, level ? '@ivory' : '#587879', ink, 1.8) +
      around(12, line('M0-12V-10.5', level ? bronze : ink, 1.4)) +
      line('M0 0-7-4', ink, 3.2) + turn(39, level ? motion(level === 2 ? 'hand' : 'tick', hand) : hand) +
      c(0, 0, 2.3, '#d95b32', ink, 1.3));
  }

  function belfry(level) {
    const bell = c(0, 30, 4.7, '@copper', ink, 2.2) +
      p('M-16 28C-7 19-16 6-3 4V0H3V4C16 6 7 19 16 28Z',
        level ? '@brassX' : '@pewterX', ink, 2.4) +
      line('M-7 17Q-7 9-3 8', level ? '#fff7b2' : '#b4c6b8', 2.3) +
      box(-16, 25, 32, 5, 2, level ? '@brass' : '@russet', ink, 1.7);
    const arch = p('M-26 89V44H26V89Z', night, ink, 2.6) +
      (level ? halo(0, 70, 31) : '') +
      mirror(box(19, 45, 7, 42, 2, metal(level), ink, 1.7)) +
      at(0, 49, level === 2 ? motion('chime', bell) : bell) +
      box(-30, 84, 60, 8, 2, '@iron', ink, 2.3) + line('M-27 86H27', gold, 1.7);
    const roof = p('M-32 44Q-8 35-5 18H5Q8 35 32 44V48H-32Z',
      level === 2 ? '@red' : '@patina', ink, 2.8) +
      mirror(line('M2 21Q4 35 14 43', level ? gold : '#79a89b', 1.9)) +
      box(-33, 44, 66, 6, 2, '@brass', ink, 2) +
      line('M0 19V5', ink, 3.6) + line('M0 18V5', gold, 1.8) +
      (level === 2 ? p('M2 6Q10 1 25 8L17 11 22 17Q14 12 2 15Z', '@red', ink, 1.6) : '') +
      pin(0, 18, 4.2, level ? '@pearl' : '@brass');
    const base = p('M-26 149-22 87H22L26 149Z', '@slate', ink, 2.8) +
      mirror(p('M22 150V113L31 123 36 150Z', '@iron', ink, 2.1) +
        line('M19 97 21 146', '#b48c56', 2.1)) +
      p('M-9 149V140A9 9 0 0 1 9 140V149Z', lit(level === 2), ink, 2) +
      line('M0 134V148', ink, 2) + dial(level);
    const peal = mirror(line('M34 59Q40 67 34 74M41 54Q51 67 41 79', '#ffe49a', 2.4));
    return at(317, 0, base + arch + roof + (level === 2 ? motion('peal', peal) + spark(-17, 103, 5) : ''));
  }

  function tram(level) {
    const wheels = mirror(c(13, -4, 4.3, '@iron', ink, 1.9) + c(13, -4, 1.7, gold));
    const body = box(-21, -25, 42, 21, 4, level ? '@red' : '@russet', ink, 2.5) +
      line('M-20-10H20', ivory, 2.3) +
      panes(-17, -22, 4, 9, 7, 10, lit(level), ink) +
      line('M0-23V-6', ink, 1.8) + box(-23, -28, 46, 6, 2.5, metal(level), ink, 2.2);
    const collector = line('M0-26-8-31 0-36 8-31 0-26M-6-36H6', ink, 2.1);
    const lamps = mirror(c(20, -8, 2.5, lit(level), bronze, 1.3) + (level ? halo(20, -8, 9) : ''));
    return collector + wheels + body + lamps;
  }

  function drawbridge(level) {
    // Both hoist lines terminate on their leaf, including at the two raised stops.
    const angle = [44, 20, 0][level], radians = angle * Math.PI / 180;
    const pinX = -51 + 46 * Math.cos(radians) + 3 * Math.sin(radians);
    const pinY = 139 - 46 * Math.sin(radians) + 3 * Math.cos(radians);
    const cable = `M-91 137-51 88L${pinX.toFixed(2)} ${pinY.toFixed(2)}`;
    const tower = p('M-63 153-58 88H-44L-39 153Z', '@iron', ink, 2.5) +
      p('M-57 134-54 100H-48L-45 134Z', night, ink, 1.7) +
      line('M-55 130-47 117-54 104M-47 130-55 117-48 104', '#a88d5a', 1.7) +
      box(-61, 86, 20, 10, 2, metal(level), ink, 2.3) +
      p('M-62 85-51 73-40 85Z', level ? '@copper' : '@patina', ink, 2.1) +
      pin(-51, 74, 4.6, level ? '@pearl' : '@iron') +
      (level ? stirring(level, halo(-51, 74, 16)) : '') +
      box(-65, 150, 25, 17, 2, '@slate', ink, 2) + line('M-63 154H-42', '#99b19b', 1.8);
    const leaf = p('M0 0H51V7L0 15Z', night, ink, 2) +
      line('M0 13 10 2 19 11 27 2 35 9 43 2 50 7M1 14 50 7', level ? gold : '#809d8c', 2.3) +
      box(0, 0, 51, 4, .8, metal(level), ink, 1.5) + pin(46, 3, 2.5, '@brass');
    const half = line(cable, ink, 4) + line(cable, level ? gold : '#87aaa0', 1.8) +
      tower + box(-101, 139, 51, 9, 1, '@iron', ink, 2) + line('M-101 140H-52', gold, 1.6) +
      at(-51, 139, turn(-angle, leaf)) + pin(-51, 141, 7.5, '@brass') + c(-51, 141, 2.8, ink);
    const car = level === 2 ? motion('tram', tram(level)) : at(-77, 0, tram(level));
    return at(452, 0, p('M-53 166-26 141H26L53 166Z', '@water') +
      line('M-23 157H0M10 161H37M2 152H10', '#52948e', 1.5) +
      line(level === 2 ? 'M-92 103H92' : 'M-92 103H-51M51 103H92', ink, 1.4) +
      mirror(half) + at(0, 139, car));
  }

  function mountain(level) {
    const crag = p('M-83 166-68 140-54 128-45 111-28 93H25L44 108 49 123 61 133 71 166Z', '@slate', ink, 2.6) +
      p('M-39 155-7 108 4 120-1 135 20 154 12 166H-36ZM31 105 46 128 37 124 59 166H42L24 143Z', '#163745') +
      p('M-51 124-42 107-26 93H25L45 110 52 128 31 113 32 124 18 115 10 119 0 109-21 124-19 112Z', '#87bfb6') +
      p('M-43 113-23 95H26L40 110 18 106 9 111-3 105-15 112-17 105Z', '#daf5d9');
    const tunnel = p('M-65 150V128A17 17 0 0 1-31 128V150Z', '@iron', ink, 2) +
      p('M-60 146V129A12 12 0 0 1-36 129V146Z', ink, '#648088', 1.8) +
      box(-53, 111, 10, 7, 1, metal(level), ink, 1.6);
    const trail = 'M-30 152H10Q20 152 12 148L-15 137Q-20 133-12 131L10 125';
    const pine = p('M0-31 9-14H5L13-1H-13L-5-14H-9Z', '#0b333b', ink, 1.5) +
      line('M-7-15 0-28 4-20M-10-3-3-14', '#418883', 1.8);
    return crag + line(trail, ink, 5) + line(trail, level === 2 ? gold : '#668487', 2.2) +
      tunnel + at(48, 147, pine, 1.12) + at(59, 152, pine, .73) + at(29, 158, pine, .89) +
      (level === 2 ? halo(-15, 134, 13) + pin(-15, 134, 3.2) + pin(12, 151, 3.2) : '');
  }

  function telescope(level) {
    const tube = box(-11, -6, 43, 12, 2, '@iron', ink, 2.4) +
      box(11, -8, 29, 16, 2, metal(level), ink, 2) +
      box(32, -10, 28, 20, 2, level === 2 ? '@copper' : '@patina', ink, 2.4) +
      line('M36-6H57', level ? ivory : '#9fe6d6', 2) +
      box(52, -13, 11, 26, 3, '@brass', ink, 2.2) +
      oval(63, 0, 5.2, 12.5, level ? '@lens' : '@iron', ink, 2.2) +
      (level ? stirring(level, halo(65, 0, 21, '@mist')) : '') +
      (level === 2 ? spark(65, -4, 7, '#ecffff') : '');
    return at(3, 65, turn([-17, -26, -33][level], level === 2 ? motion('scope', tube) : tube) +
      c(0, 0, 11, '@brass', ink, 2.4) + pin(0, 0, 6.7, level ? '@lens' : '@iron'));
  }

  function observatory(level) {
    const dome = p('M-36 79V75A36 36 0 0 1 36 75V79Z', level === 2 ? '@peacock' : '@patina', ink, 3) +
      mirror(line('M-5 40Q-24 47-24 77', '#183e47', 2) +
        line('M-6 41Q-21 48-21 75', '#86c8ad', 1.6)) +
      p('M-9 75-7 40Q0 37 8 40L14 76Z', night, ink, 2.3) +
      line('M-31 63Q-28 52-17 47', mint, 2.5);
    const deck = box(-33, 75, 66, 27, 4, '@iron', ink, 2.5) +
      panes(-28, 83, 6, 10, 6, 12, lit(level, '@cool'), ink) +
      box(-40, 74, 80, 7, 2, '@brass', ink, 2.1) +
      box(-39, 97, 78, 7, 2, '@iron', ink, 2.2) +
      (level ? oval(0, 89, 46, 19, '@mist') : '');
    const stars = line('M-34 25-16 12 8 23 25 10 42 17', '#7de2dd', 1.4) +
      spark(-34, 25, 4, mint) + spark(-16, 12, 5) + spark(8, 23, 7) + spark(25, 10, 4, mint) + spark(42, 17, 5);
    return at(590, 0, (level === 2 ? motion('shine', stars) : '') +
      mountain(level) + dome + deck + telescope(level));
  }

  function airfield(level) {
    const roof = p('M-50 148Q0 95 50 148Z', level ? '@patina' : '@slate', ink, 2.4) +
      p('M-50 147Q0 89 50 147L45 150Q0 100-45 150Z', level === 2 ? '@copper' : '@russet', ink, 2.4) +
      panes(-22, 137, 5, 10, 5, 9, lit(level), ink) +
      line('M-48 149H48', gold, 2.1);
    const mast = p('M-5 149-3 106H3L5 149Z', '@iron', ink, 2.1) +
      box(-6, 103, 12, 9, 1, '@brass', ink, 1.9) +
      line('M0 104V95', ink, 3.1) + pin(0, 96, 4.9, level ? '@pearl' : '@iron') +
      (level ? halo(0, 96, 17) : '');
    return at(727, 0, (!level ? line('M-30 91Q-38 122-54 126M14 86Q30 119 50 120', ink, 2) : '') +
      roof + at(-54, 41, mast, .73) + at(50, 0, mast));
  }

  function gondola(level) {
    const rotor = p('M0 0Q-6-10 0-11Q6-10 0 0Q6 10 0 11Q-6 10 0 0Z', '@brass', ink, 1.4);
    return line('M-35 17-28 35M-9 15-7 35M15 12 3 35M0 39H16', ink, 2.5) +
      p('M-35 32H10L3 45Q-11 51-28 45Z', level ? '@red' : '@russet', ink, 2.3) +
      box(-36, 31, 47, 5, 1, '@brass', ink, 1.8) +
      panes(-26, 37, 4, 7.5, 5, 6, lit(level), ink) +
      at(15, 39, (level === 2 ? motion('rotor', rotor) : rotor) + pin(0, 0, 2.6, '@copper'));
  }

  function skyWhale(level) {
    const hull = level === 2 ? '@peacock' : '@patina';
    const flukes = p('M-4-3Q5-22 29-18Q26-5 11 0Q26 3 31 16Q10 22-4 4Z', hull, ink, 2.8) +
      line('M1-4Q8-13 22-14M1 4Q13 13 24 13', level ? mint : '#74b6b0', 2.2) +
      line('M-1-2 6-2M-1 2 6 2', gold, 1.9);
    const back = p('M-58 2C-61-23-40-33-15-30C11-28 18-7 39-9L40-1C20 6 16 26-17 27Q-52 30-58 2Z',
      hull, ink, 3) +
      line('M-52-12Q-44-28-19-26M-12-25Q-1-23 7-16', level === 2 ? '#caffeb' : '#9dd2ba', 2.7) +
      p('M-56 8Q-44 15-32 8Q-4 21 25 5Q10 26-17 27Q-47 29-56 8Z', '@ivory', ink, 1.9) +
      line('M-47 12Q-42 21-35 22M-37 12Q-31 22-25 24M-28 12Q-23 22-16 25M-18 15Q-14 22-8 24', '#b67138', 1.7);
    const harness = p('M-25-30Q-15-2-24 26L-17 27Q-7-4-18-30ZM12-13Q19-1 13 16L19 11Q24 1 18-8Z', '@brassX', bronze, 1.6) +
      pin(-6, -6, 5.5, level ? '@pearl' : '@iron') + pin(7, -4, 4.2, level ? '@pearl' : '@iron') +
      line('M28-8 31 3', gold, 3.3);
    const openEye = c(0, 0, 7.2, '@ivory', ink, 2.1) + c(-1, 0, 4.5, ink) + c(-2, -2, 1.65, '#fffde2');
    const eye = level ? at(-41, -3, level === 2 ? motion('blink', openEye) : openEye)
      : line('M-48-4Q-42 3-36-4', ink, 3.2);
    const flipper = p('M-4 0C11-5 25 7 28 18Q6 19-4 6Z', hull, ink, 2.1) +
      line('M2 3Q13 4 21 14', level ? mint : '#84bbaf', 2.1) + pin(0, 3, 4, '@brass');
    const spray = line('M-30-30Q-34-43-42-40M-29-30Q-24-45-18-40', '#90f6e5', 2.5) +
      c(-46, -37, 2.2, '#c6fff7') + c(-14, -38, 2, mint) + spark(-30, -42, 4);
    const whale = gondola(level) + at(34, -5, level === 2 ? motion('tail', flukes) : flukes) +
      back + harness + eye + at(-14, 8, level ? motion('fin', flipper) : flipper) +
      (level === 2 ? motion('spout', spray) + spark(-19, -23, 5) : '');
    return at(727, [72, 64, 53][level], level ? motion(level === 2 ? 'soar' : 'hover', whale) : whale);
  }

  function garland(x, y, endX, endY, sag, count) {
    const string = `M${x} ${y}Q${(x + endX) / 2} ${(y + endY) / 2 + 2 * sag} ${endX} ${endY}`;
    return line(string, night, 1.8) + many(count, i => {
      const t = (i + 1) / (count + 1);
      const flag = i % 2 ? p('M-4 0H4L1 10Z', i % 4 === 1 ? '@red' : '@jade', ink, 1.2)
        : halo(0, 3, 10) + c(0, 3, 2.8, ivory, bronze, 1.1);
      return at(x + (endX - x) * t, y + (endY - y) * t + 4 * sag * t * (1 - t), flag);
    });
  }

  function festival() {
    return garland(74, 54, 197, 58, 28, 9) + garland(197, 58, 317, 35, 25, 9) +
      garland(342, 48, 401, 74, 12, 5) + garland(401, 74, 503, 74, 13, 7) +
      garland(503, 74, 556, 69, 14, 5) + garland(624, 77, 673, 111, 12, 5);
  }

  function foreground(awake) {
    const boat = line('M-28 1H-9M-20 5H1M6 4H15', '#76b4ab', 1.6) +
      p('M-15-7-2 0H8L17-10 4-6-2-16-5-6Z', '@ivory', ink, 1.6) +
      p('M-15-7-2 0 4-6-4-3Z', '#d97547') + line('M-2-15-1-5 4-6', '#9d5a39', 1.3);
    const bollards = line('M0 178Q18 204 38 192', ink, 4.5) +
      line('M0 177Q18 203 38 191', '#617472', 1.7) +
      box(-5, 171, 16, 33, 2, night, ink, 2.2) + box(-7, 169, 20, 8, 2, '@iron', ink, 2.2) +
      box(31, 188, 12, 16, 2, night, ink, 2.2) + box(29, 185, 16, 7, 2, '@iron', ink, 2);
    return at(259, 186, awake ? motion('boat', boat) : boat) +
      bollards + g(bollards, 'transform="translate(800 0) scale(-1 1)"') +
      fade(.52, box(0, 0, 800, 200, 0, '@shade'));
  }

  window.FoundryPanorama = function (stages) {
    const levels = ['mill', 'garden', 'bells', 'bridge', 'stars', 'whale'].map(key => {
      const level = stages && stages[key];
      return level === 1 || level === 2 ? level : 0;
    });
    const [mill, garden, bells, bridge, stars, whale] = levels;
    const complete = levels.every(level => level === 2);
    const scene = sky(levels, complete) + hills() + streets(levels) + canal(levels) +
      (complete ? festival() : '') + millhouse(mill) + conservatory(garden) + belfry(bells) +
      observatory(stars) + drawbridge(bridge) + airfield(whale) + skyWhale(whale) + foreground(mill === 2);

    // Every copy owns its paint servers, including when two choosers coexist.
    const prefix = 'tfPanorama-' + (++serial).toString(36) + '-';
    const used = new Set();
    const art = scene.replace(/@([a-zA-Z]+)/g, (_, name) => {
      used.add(name);
      return `url(#${prefix}${name})`;
    });
    const defs = Array.from(used, name => gradient(prefix, name)).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="tf-panorama" viewBox="0 0 800 200" width="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${art}</svg>`;
  };
})(window);

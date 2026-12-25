// The Infinite Library • engraved plates and cloth bindings
(() => {
  'use strict';

  // Cloth, shadow, watered silk, and the enamel in the corner settings.
  const bindings = [
    ['#812f31', '#341722', '#ad503b', '#68b9ab'],
    ['#273766', '#10162f', '#4b5992', '#91ced3'],
    ['#1b5845', '#092823', '#39775a', '#ef8353'],
    ['#165570', '#09273f', '#337f93', '#e7a14d'],
    ['#953f20', '#421b17', '#ba6836', '#81beb3'],
    ['#563760', '#22172d', '#81517d', '#e8936d'],
    ['#22625f', '#0b2a34', '#40877a', '#ed7e4f'],
    ['#3b3064', '#19152f', '#655193', '#80dacf'],
    ['#172f43', '#060f1c', '#315466', '#e96343']
  ];

  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const group = (transform, body, extra = '') => `<g transform="${transform}" ${extra}>${body}</g>`;
  const at = (x, y, body, scale = 1) => group(`translate(${x} ${y}) scale(${scale})`, body);
  const pair = body => body + group('translate(180 0) scale(-1 1)', body);
  const turn = (angle, body) => group(`rotate(${angle})`, body);

  function plate(which, uid, cloth) {
    const index = Number.isInteger(+which) && bindings[+which] ? +which : 0;
    const [ground, shade, sheen, jewel] = bindings[index];
    const token = Array.from(String(uid), c => c.codePointAt(0).toString(36)).join('-');
    const id = `lib-${cloth ? 'c' : 'r'}${index}-${token}-`;
    const ref = name => `url(#${id}${name})`;
    const ink = cloth ? shade : '#0a2432';
    const night = cloth ? ground : '#133645';
    const deep = cloth ? shade : '#1f4d57';
    const sea = cloth ? sheen : '#49857e';
    const jade = cloth ? jewel : '#91bca5';
    const ivory = cloth ? '#ffe8ac' : '#f9e8be';
    const light = '#fff4cc', stone = '#ccb781', ochre = '#d69443';
    const brass = '#f2be5d', russet = '#8e4d32', red = cloth ? jewel : '#d75739';
    const metal = ref('gold'), paper = ref('ivory'), copper = ref('copper');
    const hatch = ref('cut'), glint = ref('gleam');

    const style = (f, s, w) => `fill="${f}" stroke="${s}" stroke-width="${w}"`;
    const p = (d, f = 'none', s = ink, w = 1.4) => `<path d="${d}" ${style(f, s, w)}/>`;
    const line = (d, s = ink, w = 1) => p(d, 'none', s, w);
    const fill = (d, f) => p(d, f, 'none', 0);
    const e = (x, y, rx, ry, f = 'none', s = ink, w = 1.4) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(f, s, w)}/>`;
    const c = (x, y, r, f = 'none', s = ink, w = 1.4) => e(x, y, r, r, f, s, w);
    const rect = (x, y, width, height, f, s = ink, w = 1, r = 0) =>
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" ${style(f, s, w)}/>`;
    // A sliver of uncut paper around the silhouette separates each plate from the chart.
    const edge = (d, f, w = 1.6) => p(d, f, ivory, w + 2.45) + p(d, f, ink, w);
    const grad = (name, colors, x = 1, y = 0) =>
      `<linearGradient id="${id + name}" x2="${x}" y2="${y}">` +
      colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('') +
      '</linearGradient>';
    const pattern = (name, w, h, body) =>
      `<pattern id="${id + name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
    const defs = grad('gold', ['#a26327', '#f2bc57', '#ffedaa', '#d9993d', '#f8ce75', '#a76527']) +
      grad('ivory', [light, ivory, '#e0ca91', '#b08b57'], .65, .9) +
      grad('copper', [jade, sea, deep, night, sea]) +
      grad('window', ['#fff0ad', '#f5bc57', '#ce6734'], .12, 1) +
      pattern('cut', 6.4, 6.4,
        line('M-1 1L1-1M-.4 6.8L6.8-.4M5.4 7.4L7.4 5.4', ink, .86) +
        line('M-.4 3.6L3.6-.4M3 6.6L6.6 3M.7 4.1L2 5.4', ink, .58)) +
      pattern('gleam', 3.5, 3.5, line('M-1 2.5L1 4.5M0 0L3.5 3.5M2.5-1L4.5 1', ivory, .54));

    function star(x, y, r, f = brass, small = false) {
      return at(x, y,
        fill('M0-10L1.7-2 7-6 2.6-.9 9 0 2.6 1 7 6 1.7 2 0 10-1.7 2-7 6-2.6 1-9 0-2.6-.9-7-6-1.7-2Z', f) +
        (small ? '' : fill('M0-10V0L-9 0-2 1 0 10V0L9 0 2-1Z', light)), r / 10);
    }

    function rays(n, r, len, color = brass, width = .8) {
      // One compound path keeps the fine dial marks light on the map's DOM.
      return line(many(n, i => {
        const angle = 2 * Math.PI * i / n;
        const point = radius => `${(Math.sin(angle) * radius).toFixed(2)} ${(-Math.cos(angle) * radius).toFixed(2)}`;
        return `M${point(r)}L${point(r + (i % 2 ? len * .5 : len))}`;
      }), color, width);
    }

    function finial(x, y, s = 1, flag = false) {
      return at(x, y, line('M0 0V-15', ivory, 2.4) + line('M0 0V-15', ink, .8) +
        (flag ? edge('M0-15C8-22 13-9 23-16 16-5 8-14 0-7Z', red, 1.1) +
          line('M2-14Q7-16 11-13', light, .8) : '') +
        c(0, -4, 3, metal, ink, 1) + c(0, -15, 1.55, brass, ink, .7), s);
    }

    function arch(x, y, rx, h, f = ref('window'), s = ink, w = 1.5) {
      return p(`M${x - rx} ${y}v${rx - h}a${rx} ${rx} 0 0 1 ${rx * 2} 0V${y}Z`, f, s, w);
    }

    function lancet(x, y, s = 1, dark = false) {
      return at(x, y, arch(0, 0, 5, 19, ink, stone, .9) +
        arch(0, -1.5, 3.45, 16, dark ? deep : ref('window'), ink, .6) +
        line('M0-1V-17M-4-10H4M-4-6H4M-3-15L0-11 3-15', ink, .9) +
        line('M-5 1H5', ivory, 1.3), s);
    }

    function pillar(x, y, h, s = 1) {
      return group(`translate(${x} ${y}) scale(${s} 1)`,
        rect(-4, -h, 8, h, paper, ink, 1.4) + rect(1, -h, 3, h, hatch, 'none') +
        line(`M-2 ${4 - h}V-5M.4 ${4 - h}V-5`, russet, .85) +
        p('M-7 0H7V-4H5V-7H-5V-4H-7Z', paper) +
        at(0, -h, p('M-7 0H7L6 4Q3 4 4 8H-4Q-3 4-6 4Z', metal) +
          line('M-6 3H6M-4 6H4', ink, .9)));
    }

    function dome(x, y, rx, h, gilt = false) {
      const d = 'M-30 0Q-31-19-14-26Q-4-30 0-37Q4-30 14-26Q31-19 30 0Q0 9-30 0Z';
      return group(`translate(${x} ${y}) scale(${rx / 30} ${h / 37})`,
        edge(d, gilt ? metal : copper) +
        fill('M4-31Q23-25 23 2L8 4Q11-21 4-31Z', hatch) +
        line('M0-34Q-28-19-24 1M-1-34Q-14-19-11 3M0-35V4M0-34Q16-18 12 3M1-34Q27-18 24 1', ink, 1.45) +
        line('M-1-33Q-26-18-22-.5M-1-32Q-12-19-9 2M1-32V3M2-33Q17-17 14 2', gilt ? light : brass, 1) +
        line('M-26-12Q0-5 26-12M-20-21Q0-16 20-21', ink, 1) +
        p('M-32-3Q0 5 32-3V1Q0 10-32 1Z', gilt ? paper : metal, ink, 1.3));
    }

    function tower(x, y, s = 1, round = false, flag = false, roof = copper) {
      const body = 'M-13 0V-43Q0-47 13-43V0Q1 8-13 0Z';
      return at(x, y, edge(body, paper) +
        fill('M2 3V-44L13-42V0Q10 3 2 3Z', sea) +
        fill('M2 3V-44L13-42V0Q10 3 2 3Z', hatch) +
        line('M-13-13Q0-10 13-13M-13-10Q0-7 13-10M-13-36Q0-32 13-36M-11-6H-6M6-4H11', ink, 1.2) +
        lancet(-5, -16, .85) + lancet(6, -16, .75, !round) +
        p('M-15-45Q0-41 15-45V-39Q0-34-15-39Z', metal) +
        line('M-13-42L13-41M0-42V-38M-8-43V-39M8-43V-39') +
        (round ? dome(0, -44, 16, 21, roof === metal) : (
          edge('M-17-44Q-5-53 0-73Q5-53 17-44Q0-37-17-44Z', roof) +
          fill('M0-71Q4-53 16-44L2-41Z', hatch) +
          line('M0-70L-7-43M0-70L2-41M-10-51Q0-47 10-51M-6-58Q0-56 6-58', ink, 1.3) +
          line('M-15-44Q0-39 15-44M-1-67L-9-44', brass, 1.4))) +
        finial(0, round ? -64 : -72, .9, flag), s);
    }

    // Tiles meet at the front of the terrace. The darker right face is cross-cut.
    function terrace(y, w = 1, stairs = true) {
      return group(`translate(90 ${y}) scale(${w} 1)`,
        edge('M-80-9L-61-24 18-31 80-13 80-2 58 8 7 17-66 6-80-1Z', deep) +
        fill('M-79-7L5 6 5 16-66 5-79-1Z', stone) +
        fill('M-79-7L5 6 5 16-66 5-79-1Z', hatch) +
        line('M-77-4L5 11 77-6M-64-4V5M-52-2V7M-40 1V9M-25 4V11M-11 4V13M21 5V13M37 1V10M53-3V7M65-7V4', ink, 1.35) +
        edge('M-81-11L-58-25 16-32 81-15 81-11 58-1 5 9-66-2-81-7Z', metal, 1.25) +
        p('M-81-11L-58-25 16-32 81-15 58-5 5 5-66-6Z', paper) +
        line('M-61-8L13-27 71-15 3 1ZM-31-5L38-23M-3-1L59-18M-34-16L30-5M-10-23L51-10', russet, .85) +
        (stairs ? many(5, i => p(`M${-17 - i * 2} ${3 + 3 * i}h${37 + 4 * i}l3 2v2h-${43 + 4 * i}v-2Z`, paper, ink, 1) +
          line(`M${-19 - i * 2} ${5 + i * 3}h${41 + 4 * i}`, russet, .86)) : ''));
    }

    function cypress(x, y, s, flip = false) {
      return group(`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`,
        line('M0 0L0-15', ink, 3) +
        edge('M0-5Q-11-6-8-16L-6-14Q-9-23-4-27L-3-24Q-6-33 0-43Q5-37 4-29L6-31Q9-26 6-19L8-21Q14-8 0-5Z', sea, 1.3) +
        fill('M0-40L0-6Q12-8 8-19L6-15 6-29 3-23Z', deep) +
        line('M0-3V-33M0-11L-5-15M1-13L6-18M0-19L-5-23M0-26L3-30', ink, 1.15) +
        line('M-5-11L-7-15M-3-17L-6-21M-2-28L-2-33', ivory, 1.4));
    }

    function sparkles(points) {
      return points.map(([x, y, size]) => star(x, y, size, ivory, true) +
        c(x + size * .85, y - size * .9, .92, brass, 'none')).join('');
    }

    // Emblems are drawn around a local origin so the same carving can be
    // stamped into a binding or set into the architecture of its room.
    function book() {
      const pages = 'M0-11Q-16-23-37-19L-43 12Q-20 8 0 20Q20 8 43 12L37-19Q18-23 0-11Z';
      return p('M-47 17L-41-15-4-9H4L41-15 47 17 7 23Q0 29-7 23Z', red, ink, 2.4) +
        p('M-44 15L-39-17-4-9H4L39-17 44 15Q19 13 3 23H-3Q-22 13-44 15Z', metal, ink, 1.5) +
        p(pages, paper, ink, 1.7) +
        fill('M-4-13L0 19 5-14 1-10Z', stone) +
        line('M0-10V20M-36-16Q-15-18-4-9M4-9Q17-18 35-16M-42 9Q-19 6-3 17M3 17Q21 6 42 9', russet, 1.05) +
        many(5, i => at(0, i * 3.55, line(`M${-32 - i * .65}-11q14-1 24 5M8-6q10-6 ${22 + (i % 2) * 4} -5`, ink, .9))) +
        p('M13 1L12 25 16 21 19 25 18-1Z', red, ink, 1.1) +
        line('M-44 17L-13 21M21 20L44 16', brass, 1.15);
    }

    function telescope() {
      // The counterweight and tripod sit behind the tube.
      return p('M-7 1L-29 40-24 40 0 9 20 40 26 40 5 1Z', metal, ink, 2) +
        p('M-3 1L-4 43 2 43 4 1Z', paper, ink, 1.65) +
        line('M-26 38L-5 6M22 38L2 6M-15 20H13', russet, 1.3) +
        turn(-31,
          p('M-47-6H-31V4H-47Z', metal, ink, 1.8) +
          rect(-49, -8, 5, 14, deep, ink, 1.6, 1) +
          p('M-34-10L-15-12V8L-34 7Z', copper, ink, 1.8) +
          p('M-17-13L47-18V13L-17 9Z', metal, ink, 2) +
          fill('M-16 2L45 3V11L-16 8Z', hatch) +
          line('M-13-9L38-13M-31-6L-19-7', light, 2.3) +
          line('M-16 2L42 4M-15 6L41 9', russet, 1.15) +
          [-31, -15, 23, 38].map((x, i) => rect(x, [-10, -14, -17, -19][i], 5, [18, 24, 30, 34][i], i === 2 ? red : metal, ink, 1.55, 1)).join('') +
          e(47, -2.5, 7.7, 17.6, metal, ink, 2) + e(48, -2, 5.2, 13.4, night, ink, 1.25) +
          e(48, -6, 2.3, 5.6, jade, 'none') + c(48, -9, 1.35, light, 'none')) +
        c(0, 3, 8.5, metal, ink, 1.9) + c(0, 3, 5.2, deep) + star(0, 3, 5, ivory) +
        line('M-30 40H-22M-6 43H4M18 40H27', ink, 2.5);
    }

    function tree() {
      const crown = 'M-39-5C-53-10-47-24-38-25Q-41-36-28-34Q-26-45-14-42C-10-53 7-51 11-43Q22-47 26-35Q42-36 39-22C52-18 50-5 41-3Q37 9 23 3L-14 3Q-27 10-31 2Q-40 4-39-5Z';
      const trunk = 'M-30 39C-11 34-7 29-8 12Q-10 3-27-5L-34-18-23-8-13-6-21-19-20-30-16-19-5-7-7-25 0-39-2-26 3-14 15-24 19-36 20-21 7-5Q19-5 29-16L36-21 30-10Q21 0 11 3C2 10 5 26 12 31L30 39 12 37 22 42 3 39-2 44-7 39-21 43-16 37Z';
      return p(crown, cloth ? sheen : deep, ink, 2.2) +
        p(crown, hatch, ink, 1) +
        p('M-42-11Q-47-20-36-22Q-37-34-25-30Q-23-42-13-38Q-8-50 5-44Q10-38 4-34Q16-34 13-21Q4-24 1-13Q-8-18-15-10Q-21-15-29-8Z', cloth ? jewel : sea) +
        p('M12-28Q17-40 24-32Q38-35 36-22Q49-17 42-9Q34-12 29-5Q22-11 17-8L13-16Z', cloth ? brass : jade) +
        fill('M-41-20Q-34-24-31-19Q-28-28-22-25Q-26-34-18-35L-16-28Q-11-34-7-31L-8-38Q-4-44 4-41Q-1-36 1-29Q-10-23-14-19Q-16-27-21-20L-20-13Q-27-17-31-12Z', cloth ? brass : jade) +
        p(trunk, metal, ink, 1.8) +
        line('M-16 36Q-1 27-4 9Q-6 1-14-2M-2 35Q-8 31 0 18T0-12M10 35Q-1 27 3 10Q4 2 17-2M-3-7L-4-25M-12 33L-7 28M6 38L1 34', russet, 1.25) +
        line('M-6 27Q-2 19-5 8M2 32Q0 24 2 17M3 0L17-19', ivory, 1.3) +
        [[-38,-15,-40],[-31,-21,25],[-29,-28,-42],[-21,-32,37],[-15,-36,-12],[-8,-35,31],[0,-43,58],[7,-35,32],[12,-28,-10],[24,-30,37],[30,-24,-26],[36,-16,33],[41,-9,24],[25,-4,52],[-33,-5,-58],[-23,0,-59],[8,-13,25],[-10,-18,-25],[-2,-20,22],[22,-17,50],[-17,-10,-15],[16,-4,42]].map(
          ([x, y, a], i) => at(x, y, turn(a, p('M0 4Q-7-1 0-7Q6-2 0 4Z', [ivory, brass, jade, sea][i % 4], ink, .95) +
            line('M0 4V-3', ink, .68)), .73 + (i % 3) * .13)).join('') +
        [[-37,-10],[-25,-18],[-13,-28],[1,-31],[25,-22],[34,-8],[11,-19],[-21,-5]].map(
          ([x, y]) => c(x, y, 2.65, cloth ? ivory : red, ink, 1) + c(x - .5, y - .85, .85, light, 'none')).join('') +
        line('M-35 40L-24 39M-12 44H-6M3 43H12M23 41H37', ink, 1.4);
    }

    function ship() {
      const sail = 'M-19-16L16-20Q11-4 20 9Q-2 3-21 14Q-10 1-19-16Z';
      const canvas = (x, y, scale, tilt) => at(x, y, turn(tilt,
        p(sail, paper, ink, 1.5) +
        fill('M-18-14Q-6-1-17 10L-7 6Q-2-4-12-14ZM10-17L15-19Q10-3 18 7L13 6Q6-1 10-17Z', hatch) +
        line('M-9-16Q-2-6-6 6M2-17Q-1-5 4 5M-22-16L19-21', ink, .95) +
        line('M-17-13L13-17', light, 1.25)), scale);
      return line('M-33 21L-26-23V17M-9 22L-7-45M17 16L20-30M-48 12L-7-41 37 13M-24-19L19-27 50 12M-8-28L-33 18M19-24L-7 17', ink, 1.4) +
        line('M-7-41L-8 20M19-27L17 17M-26-20L-28 17', ochre, 1.7) +
        (cloth ? p : edge)('M-7-44C-19-51-23-37-36-43Q-29-37-23-39Q-31-34-30-30Q-21-37-7-35Z', red) +
        p('M20-30Q30-33 39-25L19-24Z', red, ink, 1.1) +
        p('M24-21Q33-3 47 7Q28 1 22 9Z', paper) +
        line('M26-12Q34 0 42 5M25-7Q26 2 34 4', russet, .85) +
        canvas(-28, 1, .64, -7) + canvas(16, 1, .73, 2) +
        canvas(-7, -21, .66, 3) + canvas(-6, 2, .92, 0) +
        star(-7, -3, 8, red, true) +
        p('M-43 9L-36 7-34 13Q-4 22 33 11L48 7 38 16 31 29Q10 41-26 32L-39 23Z', red, ink, 2) +
        p('M-39 13Q-5 24 40 12L35 23Q3 35-33 24Z', deep, ink, 1.4) +
        line('M-43 10Q-1 25 43 10M-35 25Q-3 35 33 24M35 12L51 3', brass, 2.2) +
        many(7, i => c(i * 9 - 27, 21 + 3.6 * Math.sin(i * Math.PI / 6), 1.75, ivory, ink, .85)) +
        line('M-30 28L-17 32M-7 33L14 32M17 31L29 28', russet, 1.4) +
        line('M-50 33Q-43 29-36 33T-22 33M13 34Q21 30 29 34T47 33M-42 40Q-35 36-28 40T-14 40T0 40T14 40T28 40T42 40M-23 45Q-16 41-9 45T5 45T19 45', cloth ? brass : ivory, 1.55);
    }

    function bell() {
      const body = 'M-37 20Q-23 8-23-10Q-23-32-7-34H7Q23-32 23-10Q23 8 37 20L39 26Q0 38-39 26Z';
      return rect(-29, -47, 58, 9, russet, ink, 1.6, 1.8) +
        rect(-24, -48, 5, 11, metal) + rect(19, -48, 5, 11, metal) +
        e(0, -37, 8.5, 9.5, 'none', ink, 6.5) + e(0, -37, 8.5, 9.5, 'none', brass, 3.6) +
        p(body, metal, ink, 2.1) +
        fill('M-17-15Q-14-30-8-31Q-14-20-12-7L-15 13-26 17Q-18 3-17-15Z', ivory) +
        fill('M10-31Q22-26 22-10Q22 6 34 19L16 22Q9 8 14-8T10-31Z', hatch) +
        line('M-22-18Q0-25 22-18M-23-14Q0-21 23-14M-26 6Q0 1 26 6M-29 11Q0 6 29 11M-36 19Q0 14 36 19', ink, 1.25) +
        line('M-21-16Q0-23 21-16M-27 9Q0 4 27 9M-34 21Q0 16 34 21', light, 1.55) +
        e(0, 27, 39, 8.5, metal, ink, 1.75) + e(0, 27.5, 33.5, 5.3, ink, russet, 1.3) +
        p('M-3 24V32Q-12 36-7 43Q0 50 7 43Q12 36 3 32V24Z', metal, ink, 1.65) +
        line('M-5 40Q-6 36-2 35', light, 2) +
        c(0, -6.5, 9.2, night, ochre, 1.15) + star(0, -6.5, 9, ivory) +
        [-1, 1].map(side => group(`scale(${side} 1)`, line('M32-7Q37-3 36 3M38-13Q47-5 45 4', cloth ? brass : ivory, 1.75))).join('');
    }

    function quill() {
      const feather = 'M-18 24Q-20-1-6-18L-6-8Q-4-21 5-30L4-21Q10-36 24-41L20-33Q30-47 47-49Q48-31 37-18L29-15 35-15Q31-6 22-3L11-2 19 0Q15 6 5 9L-3 9 0 11Q-11 13-18 24Z';
      return p('M-38 41V22L-28 15V9H-10V15L-1 22V42Q-20 48-38 41Z', copper, ink, 2) +
        p('M-37 24Q-19 29-2 24V39Q-19 44-37 39Z', night) +
        line('M-35 25V37L-30 38V26M-8 27V38M-30 19L-12 19', jade, 1.6) +
        e(-19, 11, 12, 4, metal, ink, 1.7) + e(-19, 10.5, 8.8, 2.5, ink) +
        star(-20, 33, 7.5, brass) +
        at(0, -15, turn(3.2, p(feather, paper, ink, 2) +
          fill('M-14 17Q7-18 43-45L28-22 11-7 21-9 0 6Z', cloth ? jewel : jade) +
          fill('M-12 13Q17-20 41-42L29-20 17-10 7-5-3 7Z', hatch) +
          line('M-14 13L-13-2M-10 8L-8-10M-5 1L0-17M1-7L5-21M7-13L15-31M14-20L23-36M22-27L34-42M-8 9L2 6M0 0L11-3M8-10L24-14M14-16L31-21M21-23L36-30M28-31L40-38', russet, .9) +
          line('M-22 31Q-1-9 42-44', ink, 3.2) + line('M-22 31Q-1-9 42-44', ivory, 1.35)), .835) +
        p('M4 28L28 21 44 31 13 43 3 39Z', paper, ink, 1.5) +
        line('M11 30L23 27M14 33L32 27M18 36L29 32M10 40L42 29', russet, .9);
    }

    function bird() {
      const wing = 'M-11 9C-24 11-40-7-53-28Q-44-24-31-23L-41-33Q-14-29-4-15Q-1-14 3-6Z';
      const flight = 'M-31-1Q-34-14-22-14Q-14-14-10-8L-2-6Q5-28 27-38Q37-43 47-49Q46-39 34-29L48-35Q44-22 29-17L42-20Q36-9 23-7L33-7Q28-1 16 1L10 6Q22 18 42 21Q37 25 24 24L39 36Q23 36 10 26L21 42Q3 33-3 20Q-25 16-31-1Z';
      return p(wing, cloth ? jewel : jade, ink, 1.85) +
        line('M-46-24L-29-9M-36-23L-22-11M-33-29L-19-19M-25-27L-13-15', ink, 1) +
        p('M-29-10L-47-6-28-4Z', metal, ink, 1.45) +
        p(flight, paper, ink, 2) +
        fill('M5 0Q24-16 43-42Q34-34 22-29Q8-21 5 0ZM-19 7Q-5 13 6 9L27 27 10 22 16 34Q4 29-2 18Z', cloth ? brass : jade) +
        fill('M2-4Q10-21 22-27L39-38Q16-15 2-4ZM-13 12Q4 14 13 22L6 20 14 33 1 22Z', hatch) +
        line('M8-8Q20-17 34-29M11-4Q23-8 31-18M12-1L25-8M-5-4Q3 2 6-7M-2 10Q6 16 23 23M6 14L11 26M11 13L29 22M17-25Q25-30 34-39', ink, 1.35) +
        p('M-30-9Q-23-18-15-11L-11-7Q-18-10-26-6Z', red, ink, 1.15) +
        c(-23, -8, 2.55, ink, ivory, .7) + c(-23.6, -8.7, .85, light, 'none') +
        line('M-27-1Q-20-4-15-3M-24 2L-19 1M-19 5L-15 4M-11 17L-20 26-27 25M-6 19L-13 29-19 29', ink, 1.15) +
        line('M-43-6Q-49 2-43 12M-46 5L-38 3', cloth ? brass : jade, 1.25) +
        p('M-44 11Q-38 10-37 18Q-45 18-44 11ZM-43 4Q-39-3-34 2Q-36 6-43 4Z', cloth ? jewel : sea, ink, .85);
    }

    function orrery() {
      const orbit = (angle, rx, ry) => turn(angle, e(0, 0, rx, ry, 'none', ink, 4.7) +
        e(0, 0, rx, ry, 'none', metal, 2.55) +
        e(-.4, -.35, rx, ry, 'none', ivory, .55));
      const globe = (x, y, r, color) => c(x, y, r, color, ink, 1.5) +
        at(x, y, fill('M2-9A9.2 9.2 0 0 1-4 8Q7 7 2-9Z', hatch) +
          line('M-6-2Q-5-6-1-6', light, 1.7), r / 9);
      return p('M-20 47L-13 42H-7L-3 26H3L7 42H13L20 47Z', metal, ink, 1.6) +
        rect(-22, 46, 44, 4, metal, ink, 1.2, 1.5) +
        line('M-3 39L3 39M-5 42L7 42', russet, 1.15) +
        turn(18, rect(-2, -46, 4, 88, metal, ink, 1.05) + c(0, -47, 4, brass)) +
        orbit(-35, 44, 31) + orbit(31, 48, 18) + orbit(-19, 52, 14) +
        at(0, 0, rays(16, 13.5, 8, ink, 3.3) + rays(16, 13.5, 7.5, brass, 1.8)) +
        globe(0, 0, 14, metal) +
        star(0, 0, 11, light, true) +
        turn(-19, line('M-50 4C-42 18 38 18 50 4', ink, 4.5) + line('M-50 4C-42 18 38 18 50 4', brass, 2.2)) +
        globe(-35, -22, 8.8, red) + globe(36, 24, 6.6, paper) +
        globe(-28, 20, 6.3, sea) + globe(31, -23, 10.3, jade) +
        at(31, -23, turn(-23, line('M-10-3Q-22-1-15 3Q3 8 16 2Q20 0 10-3', ink, 3.7) +
          line('M-10-3Q-22-1-15 3Q3 8 16 2Q20 0 10-3', brass, 2))) +
        globe(-3, -34, 3.55, ivory) + globe(-47, 12, 3.1, metal);
    }

    function bookcase(x, y, cols, rows, lean = 0) {
      const w = 4 * cols + 4, h = rows * 13 + 3;
      return group(`translate(${x} ${y}) skewY(${lean})`,
        rect(0, 0, w, h, night, ink, 2) +
        many(rows, row => at(2, 1 + row * 13,
          many(cols, i => {
            const k = (3 * i + 7 * row) % 11;
            const height = 7.5 + (k % 4);
            return rect(i * 4 + .25, 11 - height, 3.5, height, [russet, jade, ochre, red, stone, sea][k % 6], ink, .6) +
              line(`M${i * 4 + 1} ${13 - height}h1.8M${i * 4 + 1} 9h1.8`, ivory, .54);
          }) + rect(-2, 11, w, 2.4, ochre, ink, .8))) +
        rect(-2, -2, w + 4, 4, metal, ink, 1) +
        line(`M1 2V${h}M${w - 1} 2V${h}`, brass, 1.3));
    }

    // Radiating wedge joints, an engraved archivolt and a keystone.
    function archway(x, y, r, h, depth, isGold = false) {
      const cy = y - h + r;
      const frame = isGold ? metal : paper;
      return arch(x, y, r, h, frame, ink, 2.2) +
        at(x, cy, many(17, i => turn(-90 + i * (180 / 16),
          line(`M0 ${-r}v${depth}`, ink, i % 4 ? .88 : 1.45)))) +
        arch(x, y, r - depth + 2, h - depth + 2, isGold ? ochre : sea, ink, 1.4) +
        arch(x, y, r - depth, h - depth, night, ink, 1.5) +
        at(x, cy - r, p(`M-5-2H5L3 ${depth + 3}H-3Z`, metal, ink, 1.2) +
          c(0, 2.5, 1.7, red, ink, .6));
    }

    function wheel(x, y, r, clock = false) {
      return at(x, y, c(0, 0, 16, metal, ink, 1.8) + c(0, 0, 13.5, clock ? paper : deep, ink, 1.3) +
        (clock ?
          many(12, i => turn(i * 30, line('M0-12V-9.5', ink, 1.5))) +
          line('M-6-4L0 0 3-9', ink, 2.2) + c(0, 0, 1.8, red, ink, .8) :
          many(8, i => turn(i * 45, p('M0-3Q-6-8 0-12Q6-8 0-3Z', i % 2 ? ivory : brass, ink, .9))) +
          c(0, 0, 3.5, red, ink, 1)) + line('M-10-10Q-4-16 5-13', light, .86), r / 16);
    }

    function planter(x, y, s, flowers = true) {
      return at(x, y, p('M-9-11L-6 0H6L9-11Z', red, ink, 1.4) +
        line('M-4-9L-3-3M0-9V-3M4-9L3-3', brass, 1) +
        [-58, -28, 12, 42, 63].map((a, i) => at(0, -11, turn(a,
          p('M0 0Q-7-10 0-18Q6-14 0 0Z', i % 2 ? sea : jade, ink, 1.2) +
          line('M0-1V-13', ink, .85)), 1 - (i % 3) * .1)).join('') +
        (flowers ? [[-9, -23], [1, -28], [9, -21]].map(([u, v], i) =>
          c(u, v, 3.5, i % 2 ? red : brass, ink, 1.25) + c(u, v, 1.25, ivory, 'none')).join('') : '') +
        rect(-10, -13, 20, 4, metal, ink, 1.1, 1));
    }

    function vine(x, y, direction) {
      return group(`translate(${x} ${y}) scale(${direction} 1)`,
        line('M0 0C4-10-10-10-6-21S5-30 2-38M-6-19Q-13-24-15-20Q-15-17-12-19', ink, 2.6) +
        line('M0 0C4-10-10-10-6-21S5-30 2-38M-6-19Q-13-24-15-20Q-15-17-12-19', brass, 1.05) +
        [[0,-3,44],[-2,-9,-64],[-6,-15,47],[-5,-24,-36],[0,-30,65],[2,-35,-18]].map(
          ([u,v,a], i) => at(u, v, turn(a,
            p('M0 0Q-7-3-3-9L0-12 3-9Q6-4 0 0Z', i % 2 ? sea : jade, ink, 1) +
            line('M0-1V-8M0-4L-2-6', ivory, .7)), .87)).join('') +
        c(2, -13, 2.6, red, ink, 1) + c(1.3, -13.6, .75, light, 'none'));
    }

    function atrium() {
      const gable = 'M36 42L88 8 144 36V43L89 16 36 49Z';
      return sparkles([[17, 47, 5], [57, 14, 5], [125, 12, 4], [159, 33, 6]]) +
        terrace(116) + tower(36, 98, .87, false, true) + tower(143, 96, .82, true) +
        edge('M25 99V56L50 42 89 13 130 40 158 54V97L118 108 54 109Z', paper) +
        p('M27 58L54 48V104L27 98ZM125 48L156 56V98L125 105Z', deep) +
        bookcase(24, 55, 7, 4, -12) + bookcase(124, 48, 7, 4, 12) +
        edge('M44 106V40L89 12 135 38V105Z', copper) +
        archway(90, 102, 39, 77, 8) +
        arch(90, 100, 28, 64, ref('window'), ink, 1.6) +
        line('M63 63H117M65 68H115M90 37V84M76 41V83M104 41V84M90 63L69 46M90 63L112 46', ink, 2) +
        wheel(90, 61, 13) + bookcase(60, 74, 14, 2) +
        pair(pillar(28, 106, 53, .88) + pillar(51, 108, 65, 1.05) +
          p('M18 56L48 42V49L18 60Z', metal) +
          line('M19 54L41 44', ivory, 1.5)) +
        p('M42 40L89 11 137 39Z', paper, ink, 1.8) +
        p('M56 36L89 17 123 36Z', night) +
        line('M62 34L88 19 115 34M49 40H132', brass, 1.35) +
        many(13, i => rect(49 + i * 6.6, 40, 4, 4, ivory, ink, .8)) +
        rect(43, 36, 94, 4.3, metal, ink, 1.35) + edge(gable, metal) +
        star(89, 27, 9.5, brass) +
        cypress(15, 107, .72) + cypress(164, 104, .82, true) +
        e(90, 108, 51, 7.3, ink, 'none') + at(90, 88, book(), 1.09);
    }

    function observatory() {
      const drum = 'M23 51Q65 67 106 51V94Q69 113 23 98Z';
      return sparkles([[12, 61, 5], [22, 32, 6], [114, 13, 6], [154, 12, 4], [165, 59, 5]]) +
        terrace(116, .99) + tower(141, 103, 1.04, true, false, metal) +
        edge(drum, copper) +
        fill('M58 62Q85 61 106 53V94Q89 103 58 104Z', hatch) +
        p('M23 57Q64 72 106 57V63Q67 77 23 63Z', metal) +
        p('M22 89Q57 102 106 88V95Q67 111 22 96Z', paper) +
        many(6, i => lancet(30 + i * 13, 89 + Math.sin(i * .6) * 5, 1.16)) +
        dome(64, 54, 43, 41) +
        p('M63 15Q91 24 93 55L74 57Q76 28 63 15Z', night, ink, 1.6) +
        line('M67 18Q93 27 94 52M25 51Q57 62 105 53', ivory, 1.25) + finial(64, 15, .73) +
        cypress(20, 105, .82) + planter(152, 108, .73, false) +
        p('M54 93Q95 106 145 88V106Q98 125 54 109Z', deep, ink, 1.8) +
        e(99.5, 97, 46, 11, paper, ink, 1.6) +
        line('M55 99Q92 116 144 99M54 104Q98 120 144 104', brass, 1.15) +
        many(10, i => line(`M${58 + i * 9} ${103 + 7 * Math.sin(i * .35)}v4`, ink, 1.35)) +
        at(99, 62, telescope(), 1.1) +
        star(155, 20, 10, ivory);
    }

    function conservatory() {
      const glass = 'M19 99V61L38 44 61 40 90 14 120 39 144 44 161 61V99L118 108H60Z';
      const lantern = 'M46 97V54L90 15 134 54V97Z';
      return sparkles([[21, 33, 5], [130, 23, 5], [154, 34, 3.5]]) +
        terrace(116) + edge(glass, copper) +
        pair(p('M19 63L39 46 63 42 53 60Z', jade) +
          p('M21 66L56 61V102L21 96Z', sea) +
          p('M27 67L48 63V88L27 87Z', ref('window'), ink, .9) +
          fill('M22 67L53 64V100L22 95Z', glint) +
          line('M27 62L44 45M37 61L51 44M48 61L58 43M27 65V96M38 64V98M49 61V100M20 77H50M21 87L53 89', ink, 1.45) +
          p('M16 62L51 57V62L16 67Z', metal, ink, 1.15) +
          finial(38, 45, .74)) +
        edge(lantern, night) +
        p('M49 53L90 17 131 53Z', jade) +
        line('M58 53L90 16 70 53M122 53L90 16 110 53M90 16V52M59 44H122M71 33H108', deep, 1.45) +
        p('M42 55L89 12 138 55 134 58 89 20 46 58Z', metal) +
        finial(90, 14, .7) +
        arch(90, 101, 38, 73, deep, brass, 2) +
        arch(90, 100, 34, 69, sea, ink, 1.5) +
        line('M56 65H124M90 32V93M69 40V98M111 40V98M56 79H124M56 91H124M90 65L63 47M90 65L116 47', jade, 1.5) +
        pair(pillar(49, 106, 53, .88) + pillar(21, 101, 38, .68) + vine(49, 98, 1) +
          cypress(13, 104, .74) + planter(33, 111, .88)) +
        p('M52 101Q87 95 128 101L123 112Q93 119 57 112Z', deep) +
        e(90, 102, 38, 7.4, sea) +
        line('M56 108Q90 117 124 108', brass, 1.65) +
        at(90, 62, tree(), 1.01) + planter(56, 114, .62, false) + planter(126, 112, .63, false);
    }

    function tideArchive() {
      const water = 'M8 106Q17 96 31 98L62 90 131 90 168 104Q161 113 170 116L146 122Q142 130 120 129L101 135 70 130Q60 133 45 125L17 121 23 116Q8 115 8 106Z';
      const lightHouse = 'M19 100L25 44H43L50 99Z';
      const surf = p('M-20 1Q-11 0-5-7Q4-15 11-7Q3-10 4-5Q6 1 17-2L23 1Q6 7-5 3Z', jade, ink, 1.15) +
        p('M-10-2Q1-18 11-7Q2-9 5-4Q-1-8-4-4L-2-8Z', light, ink, .8) +
        line('M-10 1Q-5-3-1-1T9 1', deep, 1.3) + c(13, -7, 1.32, ivory, 'none');
      return sparkles([[9, 62, 4.5], [56, 22, 5], [131, 18, 5.5], [168, 41, 5]]) +
        edge(water, sea) +
        fill('M10 108L56 99 84 106 162 106 145 122 121 129 101 134 73 129 45 124Z', deep) +
        many(5, i => line(`M${20 + i * 7} ${108 + i * 4.4}q5-4 11 0t11 0t10 0t11 0t13 0t12 0t10 0t12 0`, i % 2 ? jade : ivory, 1.2)) +
        tower(142, 93, .95, false, true, metal) +
        edge('M18 98V79L65 67 129 65 161 81V102L125 95 51 98Z', paper) +
        arch(88, 98, 34, 32, night, ink, 1.25) +
        arch(36, 101, 14, 21, deep) + arch(142, 101, 14, 21, deep) +
        p('M16 77L58 66 137 66 164 79V85L136 73H58L16 83Z', metal) +
        edge(lightHouse, paper) + fill('M37 46H43L49 98H38Z', hatch) +
        p('M24 55L44 51 45 63 22 68ZM21 79L46 72 48 84 20 91Z', red, ink, 1) +
        lancet(33, 78, .68) +
        rect(20, 40, 27, 5, metal, ink, 1.35) +
        rect(25, 25, 17, 15, ref('window'), ink, 1.7) +
        line('M30 25V40M37 25V40M18 34H48M19 34V40M48 34V40', ink, 1.2) +
        line('M21 30L10 26M20 32L7 32M46 30L56 27M48 33L60 34', brass, 1.25) +
        edge('M21 26L33 13 47 26Z', copper, 1.25) + finial(33, 14, .62) +
        edge('M12 101L18 94 37 96 50 91 61 101 52 106 19 107Z', stone, 1.35) +
        line('M19 95L25 103 38 96 46 104 52 95M15 102L25 103M45 104L55 103', ink, 1.15) +
        line('M60 26Q65 22 71 26Q72 20 79 19M140 26Q147 24 151 27Q155 21 161 21', ivory, 1.85) +
        at(96, 65, ship(), 1.1) +
        at(46, 113, surf, .91) + group('translate(139 111) scale(-.87 .87)', surf) +
        line('M17 111Q24 107 31 111T45 111M126 116Q132 112 139 116T154 116M53 124L64 125M83 129H96', light, 1.45);
    }

    function belfry() {
      const facade = 'M47 111V43L89 8 130 34 136 107 116 113Z';
      const roof = 'M39 46L87 5 107 10 144 41 132 46 89 14 46 51Z';
      return sparkles([[17, 40, 4], [56, 17, 5], [127, 13, 5], [166, 42, 4]]) +
        terrace(116, .96) +
        tower(35, 101, .84, false, false, metal) + tower(145, 100, .85, false, false, metal) +
        edge(facade, paper) +
        fill('M120 32L130 35 135 106 120 111Z', hatch) +
        line('M49 58H130M49 72H130M49 86H131M48 99H132M53 58V72M51 85V99M128 72V85', russet, 1.15) +
        edge(roof, red) +
        fill('M88 7L106 11 141 41 131 44Z', hatch) +
        line('M42 46L88 9 134 44M99 10L136 41M106 13L115 14M116 25L126 26M125 34L136 35', brass, 1.15) +
        p('M56 42L88 18 123 42Z', deep) +
        line('M59 40L88 20 119 40M63 40H112', brass, 1.6) +
        archway(90, 106, 38, 73, 7, true) +
        fill('M60 100V66L66 52 75 46H105L120 61V100Z', hatch) +
        line('M60 58L75 43M105 43L121 59M61 94L119 94', ochre, 2) +
        pair(pillar(54, 110, 53, .9) +
          cypress(20, 107, .72) + planter(36, 111, .55, false)) +
        at(90, 73, turn(-9, bell()), .8) +
        p('M44 103Q91 110 136 103V111Q93 119 44 111Z', metal) +
        line('M45 107Q90 114 135 107', ink, 1.15) +
        wheel(89, 29, 13.5, true) +
        line('M18 29Q23 25 29 28Q29 23 37 21M136 24Q141 22 146 26Q147 19 153 18', ivory, 1.75);
    }

    function scriptorium() {
      const gable = 'M17 57L59 14 102 49V99L61 110 18 99Z';
      const roof = 'M9 55L56 10 88 17 130 49 103 58 59 20 16 62Z';
      return sparkles([[15, 32, 4.8], [91, 8, 4], [142, 18, 5], [161, 41, 5]]) +
        terrace(116) + tower(143, 102, .83, true) +
        edge('M82 34L147 56 152 98 99 108 77 95Z', deep) +
        bookcase(100, 54, 11, 3, 10) +
        edge('M84 23L95 20 157 51 149 64 95 48Z', copper) +
        line('M106 33L143 51M112 42L149 59M121 36L113 48M134 42L129 52', jade, 1.25) +
        edge(gable, paper) +
        fill('M60 17L101 50V99L60 108Z', hatch) +
        edge(roof, copper) +
        fill('M61 13L88 18 127 48 105 53Z', glint) +
        line('M12 57L58 15 104 54M67 16L109 52M80 17L121 49', brass, 1.45) +
        p('M26 56L59 24 93 55Z', night) +
        line('M30 54L59 27 89 53M58 25V55M36 48H83', ochre, 1.4) +
        wheel(59, 43, 11.5) +
        p('M17 53L59 56 102 53V58L59 62 17 58Z', metal) +
        group('translate(26 63) skewY(8)', rect(0, 0, 27, 31, deep, ink, 2) +
          lancet(7, 28, 1.2) + lancet(20, 28, 1.2)) +
        bookcase(63, 64, 7, 3, -9) +
        line('M22 59V99L59 106V60M24 96L55 101M25 92L32 98M52 96L47 100', russet, 3) +
        p('M21 96L59 103 98 94V102L59 110 21 102Z', metal) +
        cypress(15, 105, .62) + cypress(158, 103, .76, true) +
        e(101, 109, 52, 7, ink, 'none') +
        p('M50 95L125 87 154 99 153 107 81 117 50 108Z', russet, ink, 1.8) +
        p('M50 95L125 87 154 99 81 110Z', paper) +
        line('M55 103L81 113 149 104M82 109V116', ochre, 1.3) +
        [0, 1, 2].map(i => at(41 + i * 2.3, 107 - i * 5.3, turn(i % 2 ? 3 : -5,
          rect(-11, -5, 33, 6, i % 2 ? sea : red, ink, 1.2, 1.5) +
          rect(-9, -3.7, 21, 3, paper, ink, .6) + line('M16-4V0M19-4V0', brass, .9)))).join('') +
        at(103, 61, quill(), 1.04);
    }

    function aviary() {
      const cage = 'M29 97V59C27 26 69 31 90 12C111 31 153 26 151 59V97Q90 122 29 97Z';
      return sparkles([[15, 51, 4], [51, 18, 5.5], [124, 13, 4], [160, 42, 6]]) +
        terrace(116, 1, false) +
        tower(33, 96, .72, true, false, metal) + tower(147, 96, .72, true, false, metal) +
        edge(cage, copper) +
        fill('M32 57Q88 83 148 57V96Q94 120 32 96Z', night) +
        line('M30 56Q91 82 150 56M36 42Q90 65 144 42M54 31Q90 47 126 31', ink, 2.7) +
        line('M30 55Q91 81 150 55M36 41Q90 64 144 41M54 30Q90 46 126 30', brass, 1.2) +
        many(9, i => {
          const x = 33 + i * 14.25;
          const y = 55 + Math.sin(i * Math.PI / 8) * 12;
          const d = `M90 14C${x} 32 ${x} 35 ${x} ${y}V${y + 40}`;
          return line(d, ink, 3) + line(d, i % 2 ? brass : stone, 1.35) + c(x, y, 2.55, metal, ink, 1);
        }) +
        pair(pillar(32, 103, 50, .79) + cypress(19, 108, .82)) +
        p('M26 92Q90 119 154 92V103Q90 132 26 103Z', metal) +
        line('M29 99Q90 125 151 99M29 95Q90 122 151 95', ink, 1.05) +
        p('M78 20Q83 14 90 11Q97 14 102 20Q90 25 78 20Z', metal) +
        finial(90, 12, .57) + star(90, 16, 5, ivory) +
        arch(90, 106, 39, 77, night, ink, 4.3) +
        arch(90, 106, 38.5, 76.5, 'none', metal, 2.15) +
        line('M57 93Q86 101 123 94M90 31V45', brass, 1.4) +
        star(90, 44, 5.5, ivory) +
        line('M68 92L68 86M124 90L123 82M73 87Q81 85 85 94', jade, 1.25) +
        pair(vine(33, 99, -1) + planter(39, 112, .79)) +
        at(87, 67, bird(), 1.08) +
        p('M59 107Q90 115 121 107L119 113Q90 122 61 113Z', metal) +
        star(90, 114, 6, ivory);
    }

    function planetarium() {
      const deck = 'M23 92Q88 66 157 92V105Q92 136 23 105Z';
      return sparkles([[14, 53, 5], [41, 21, 4], [68, 11, 6], [132, 18, 4], [164, 37, 5]]) +
        terrace(116, .99, false) +
        tower(33, 100, .86, true, true) + tower(146, 98, .87, true, false, metal) +
        at(90, 65, c(0, 0, 53, night, ivory, 3.8) + c(0, 0, 53, 'none', ink, 1.5) +
          c(0, 0, 50, 'none', ochre, 1.5) + c(0, 0, 43, 'none', sea, 1.1) +
          rays(60, 44, 5, stone, .88) +
          many(12, i => turn(i * 30, star(0, -37, i % 3 ? 2.65 : 4.6, ivory)))) +
        edge(deck, copper) +
        many(9, i => {
          const y = 103 + 12 * Math.sin(i * Math.PI / 8);
          return lancet(30 + 15 * i, y, .65);
        }) +
        e(90, 91, 69, 13.5, paper, ink, 1.8) + e(90, 90, 63, 10.5, deep, ink, 1.25) +
        line('M23 96Q90 124 157 96M26 105Q90 132 154 105', brass, 1.2) +
        at(90, 56, orrery(), 1.04) +
        pair(cypress(17, 109, .61) + planter(44, 114, .56, false)) +
        p('M68 111Q90 116 112 111L116 119Q90 127 64 119Z', metal) +
        p('M63 119Q90 126 117 119L123 125Q90 136 57 125Z', paper) +
        line('M64 122Q90 129 116 122', russet, 1);
    }

    function portal() {
      const outer = 'M-39 34V-7C-39-29-13-34 0-48C13-34 39-29 39-7V34Z';
      return p(outer, metal, ink, 2.1) +
        p('M-34 31V-7Q-34-24 0-43Q34-24 34-7V31Z', deep, ink, 1.5) +
        p('M-29 32V-7C-29-21-10-25 0-37C10-25 29-21 29-7V32Z', metal, ink, 1.35) +
        p('M-24 33V-6Q-24-17 0-30Q24-17 24-6V33Z', ink, russet, 1.3) +
        line('M-36 32V-7Q-36-24 0-45Q36-24 36-7V32M-26 31V-8Q-26-19 0-33Q26-19 26-8V31', ivory, 1.25) +
        [-1, 1].map(side => group(`scale(${side} 1)`,
          line('M10-38L6-31M21-32L16-24M30-26L23-19M37-16L28-12M39-5H29', ink, 1.17) +
          pillar(34, 36, 44, 1.2) +
          line('M16 28V18M20 28V11M12 28V21', brass, 1.25) +
          star(15, -4, 3.6, ivory) + star(9, 6, 2.6, brass))).join('') +
        c(0, -39, 6.7, metal, ink, 1.35) + c(0, -39, 4.4, red, ink, 1.15) +
        star(0, -39, 4, ivory) +
        p('M4-22A12 12 0 1 0 11-2A13 13 0 0 1 4-22Z', metal, ink, 1) +
        star(7, -13, 6.5, ivory) +
        line('M0 0V14M-5 10L-2 15M5 10L2 15', brass, 1.2) +
        at(0, 22, book(), .49) +
        rect(-41, 33, 82, 4.6, metal, ink, 1.25) +
        p('M-23 38H23L30 47H-30Z', paper, ink, 1.45) +
        line('M-25 41H25M-28 44H28', ink, 1.1);
    }

    function bindery() {
      const firmament = line('M24 64A67 67 0 0 1 156 64M33 62A59 59 0 0 1 147 62', ochre, 1) +
        at(90, 76, many(29, i => turn((i - 14) * 5.5,
          line(`M0-60v-${i % 4 ? 3 : 7}`, brass, i % 4 ? .8 : 1.6)))) +
        pair(star(54, 22, 7.5, brass) + star(31, 45, 4, ivory));
      return sparkles([[18, 28, 6], [56, 9, 4], [126, 9, 5], [161, 25, 5.5]]) +
        firmament + terrace(116, 1.05) +
        pair(tower(44, 85, .86, false, false, metal) + tower(24, 102, .86, true)) +
        edge('M22 103V76L49 56 63 36 90 28 117 36 131 56 158 76V103L91 117Z', paper) +
        pair(p('M23 78L56 63V109L23 102Z', deep) +
          p('M16 78L49 55H61L56 69 16 82Z', copper) +
          line('M20 78L55 64M30 69L48 60M38 70L47 58M24 100L51 105', brass, 1.45) +
          lancet(31, 98, .91) + lancet(44, 101, 1.3) +
          pillar(22, 105, 26, .64)) +
        edge('M55 65V38Q90 23 125 38V65Z', paper) +
        many(6, i => lancet(61 + i * 11.6, 59, .93)) +
        dome(90, 40, 36, 33, true) +
        star(90, 9, 8.5, ivory) +
        pair(tower(54, 107, .76, true, false, metal) +
          cypress(14, 108, .71) + planter(34, 111, .56, false)) +
        at(90, 73, portal(), 1.05) +
        pair(planter(49, 114, .54, false)) +
        p('M66 110L74 109 68 134H57ZM106 109L114 110 123 134H112Z', red, ink, 1.15) +
        line('M69 112L63 132M111 112L117 132', brass, 1.25);
    }

    // Cloth bindings. Fine crossed warp and weft are printed below the tooling.
    function bindingDefs() {
      return grad('cloth', [shade, ground, sheen, ground, shade], 1, .6) +
        grad('spine', [shade, ground, sheen, ground, shade, ground, shade]) +
        grad('foil', ['#926127', '#edb75d', '#fff1ac', '#d29647', '#ffdd83', '#aa6a2a'], .77, 1) +
        grad('rib', [shade, sheen, ground, shade], 0, 1) +
        pattern('linen', 3.2, 4,
          line('M.45 0V4M2 0V4', '#fff1c9', .28) + line('M0 .6H3.2M0 2.6H3.2', '#070e18', .57) +
          line('M0 1.15H1.5M1.65 3.2H3.2', '#e3b976', .35)) +
        pattern('brocade', 24, 28,
          line('M12 0Q12 8 0 14Q12 20 12 28Q12 20 24 14Q12 8 12 0Z', brass, .7) +
          p('M12 8Q18 14 12 20Q6 14 12 8Z', 'none', brass, .55) +
          star(12, 14, 3.1, brass, true) + c(0, 14, 1.6, brass, 'none') + c(24, 14, 1.6, brass, 'none'));
    }

    function rosette(x, y, size) {
      return at(x, y,
        many(8, i => turn(i * 45, p('M0 0Q-5-6 0-10Q5-6 0 0Z', i % 2 ? brass : ivory, shade, .75))) +
        c(0, 0, 4.3, metal, shade, .8) + c(0, 0, 2.65, jewel, shade, .75) +
        c(-.8, -1.15, .78, light, 'none'), size / 10);
    }

    function foliage() {
      const curve = 'M0 0C11-6 22-4 23-19C25-33 10-34 7-25C4-16 17-11 17-21Q16-25 13-22';
      return line(curve, shade, 3.3) + line(curve, metal, 1.6) +
        fill('M2-1Q1-14 8-16Q12-10 2-1ZM6-3Q21-3 21 3Q11 7 6-3ZM17-8Q26-14 31-10Q27-4 17-8ZM22-16Q23-28 32-27Q33-20 22-16ZM20-27Q15-36 25-41Q29-33 20-27ZM13-31Q5-37 10-41Q16-40 13-31Z', metal) +
        line('M2-1L7-13M7-3L18 2M19-8L28-9M22-17L30-25M20-27L24-37M13-32L11-39', shade, .65) +
        c(13, -22, 1.8, ivory, shade, .6) + c(29, -16, 1.15, brass, 'none') +
        c(5, -33, 1.25, brass, 'none');
    }

    function corner() {
      const spray = at(4, 4, turn(95, foliage()), .84);
      return p('M0 0H44Q24 4 15 15Q4 24 0 48Z', shade, brass, .85) +
        line('M3 40V3H37M6 22V6H22', ref('foil'), 1.25) +
        spray + group('matrix(0 1 1 0 0 0)', spray) +
        line('M5 5Q17 14 24 24Q31 34 36 29Q39 25 35 24Q31 24 33 27M18 18Q15 25 22 33Q26 38 29 36', brass, 1.2) +
        fill('M21 21Q19 11 25 11Q29 19 21 21ZM21 21Q13 18 11 26Q19 28 21 21Z', metal) +
        rosette(9, 9, 8.5) + rosette(23, 23, 4.3) +
        c(4, 34, 1.2, jewel, 'none') + c(34, 4, 1.2, jewel, 'none');
    }

    function spine() {
      const band = y => at(0, y, rect(.8, -3.4, 19.5, 7.5, ref('rib'), shade, .9, 1.6) +
        line('M1-2H19M1 2H19', metal, 1) + line('M3 0H16', brass, .6));
      const stamp = at(10.3, 0,
        p('M0-18Q0-10 6-4L3 0 6 4Q0 10 0 18Q0 10-6 4L-3 0-6-4Q0-10 0-18Z', shade, brass, .75) +
        line('M0-15V15', brass, .7) + rosette(0, 0, 5.3) +
        c(0, -9, 1, brass, 'none') + c(0, 9, 1, brass, 'none'));
      return rect(.5, .5, 21, 239, ref('spine'), shade, 1, 2.3) +
        group('translate(0 0)', rect(1, 1, 19, 238, ref('linen'), 'none'), 'opacity=".32"') +
        line('M3 4V236M17.5 4V236', metal, .65) +
        line('M20.5 2V238M23 2V238', shade, 1.4) +
        line('M22 3V237M24 3V237', sheen, .85) +
        [10, 27, 70, 170, 213, 230].map(band).join('') +
        at(0, 48, stamp) + at(0, 192, stamp) + at(0, 120, stamp) +
        [18.5, 221.5, 84, 156].map(y => star(10.3, y, 4.7, brass)).join('') +
        line('M10 90V100M10 140V150', brass, 1.2) +
        c(10.3, 95, 1.75, jewel, brass, .75) + c(10.3, 145, 1.75, jewel, brass, .75);
    }

    function fillets() {
      const band = (length, count) => many(count, i => {
        const pitch = length / count;
        return at((i + .5) * pitch, 0, i % 2 ?
          p('M-3.3 0L0-1.6 3.3 0 0 1.6Z', metal, shade, .45) : c(0, 0, 1.04, ivory, 'none'));
      });
      const leaf = corner();
      const f = ref('foil');
      return rect(26, 6, 148, 228, 'none', shade, 3.3, 2) +
        rect(26, 6, 148, 228, 'none', f, 1.4, 2) +
        rect(28, 8, 144, 224, 'none', brass, .6, 1) +
        rect(33, 13, 134, 214, 'none', shade, 2.9) +
        rect(33, 13, 134, 214, 'none', f, 1.15) +
        rect(35.5, 15.5, 129, 209, 'none', brass, .6) +
        at(31, 10.5, band(138, 23)) + at(31, 229.5, band(138, 23)) +
        at(30.5, 14, turn(90, band(212, 35))) + at(169.5, 14, turn(90, band(212, 35))) +
        at(33, 13, leaf) + group('translate(167 13) scale(-1 1)', leaf) +
        group('translate(33 227) scale(1 -1)', leaf) + group('translate(167 227) scale(-1 -1)', leaf);
    }

    function cartouche() {
      // The inner die varies by collection. Both faces of each sprig are engraved.
      const crest = p('M0-99L6-91 18-88Q10-86 7-81L0-72-7-81Q-10-86-18-88L-6-91Z', ground, metal, 1.6) +
        line('M-32-94Q-17-94-12-88Q-25-91-30-85M32-94Q17-94 12-88Q25-91 30-85', brass, .95) +
        rosette(0, -87, 7.7) +
        fill('M-5-96Q-16-95-19-100Q-9-103-5-96ZM5-96Q16-95 19-100Q9-103 5-96Z', metal) +
        c(0, -101, 2, jewel, brass, .9) + c(-24, -98, 1.2, brass, 'none') + c(24, -98, 1.2, brass, 'none');
      const dies = [
        'M-57 43V-14Q-57-57 0-73Q57-57 57-14V43Q43 58 22 61L0 73-22 61Q-43 58-57 43Z',
        'M0-70L16-58A57 60 0 0 1 16 58L0 70-16 58A57 60 0 0 1-16-58Z',
        'M0-76C94-48 61 47 0 76C-61 47-94-48 0-76Z',
        'M0-72L40-54 57-29V29L40 54 0 72-40 54-57 29V-29L-40-54Z',
        'M-55 45V-22C-55-41-44-51-25-52Q-22-68 0-73Q22-68 25-52C44-51 55-41 55-22V45Q36 47 32 59L0 73-32 59Q-36 47-55 45Z',
        'M0-76C15-53 53-62 53-26Q64 0 53 26C53 62 15 53 0 76C-15 53-53 62-53 26Q-64 0-53-26C-53-62-15-53 0-76Z',
        'M0-73Q11-62 30-59Q57-53 57-22V24Q57 54 32 58Q14 61 0 73Q-14 61-32 58Q-57 54-57 24V-22Q-57-53-30-59Q-11-62 0-73Z',
        'M0-73L13-58A59 59 0 0 1 55-20L61 0 55 20A59 59 0 0 1 13 58L0 73-13 58A59 59 0 0 1-55 20L-61 0-55-20A59 59 0 0 1-13-58Z',
        'M0-77Q10-59 32-56C57-53 58-31 53-20L61 0 54 21V42L38 53 18 59 0 75-18 59-38 53-54 42V21L-61 0-53-20C-58-31-57-53-32-56Q-10-59 0-77Z'
      ];
      const shape = dies[index];
      const jewelSide = p('M-64 0L-58-10-51 0-58 10Z', metal, shade, 1) +
        p('M-62 0L-58-6-54 0-58 6Z', jewel, shade, .9) + c(-59, -1, 1.15, light, 'none');
      const frond = at(-53, -45, turn(-15, foliage()), .77);
      return crest + turn(180, crest) +
        frond + group('scale(-1 1)', frond) + group('scale(1 -1)', frond) + turn(180, frond) +
        at(.7, 1.5, p(shape, shade, shade, 5)) +
        p(shape, ground, ref('foil'), 3.1) +
        group('scale(.955 .962)', p(shape, shade, brass, 1.1)) +
        group('scale(.917 .93)', p(shape, ground, ochre, .8)) +
        group('scale(.915 .929)', fill(shape, ref('linen')), 'opacity=".25"') +
        jewelSide + group('scale(-1 1)', jewelSide) +
        star(0, -61, 5.5, ivory) + star(0, 61, 5.5, ivory);
    }

    function bookStamp() {
      return at(0, -15, c(0, 0, 24, shade, ochre, 1) + c(0, 0, 21, 'none', brass, .7) +
        rays(24, 23, 9, brass, 1.15) + c(0, 0, 14, ground, brass, 1.1) +
        star(0, 0, 16, brass) + c(0, 0, 3.1, jewel, ivory, .7)) +
        at(0, 16, book(), .97) +
        line('M-30 39Q-20 42-10 40M30 39Q20 42 10 40', brass, 1.1);
    }

    function stamp() {
      const points = [
        [[-36,-24,5],[36,-24,5],[-40,-9,3],[40,-9,3]],
        [[-34,-25,4],[-14,-36,6],[9,-42,3],[41,13,5],[-41,22,3]],
        [[-36,14,4],[33,11,6],[-29,26,3],[25,28,3]],
        [[-35,-28,4],[7,-37,4],[30,-31,5]],
        [[-39,-19,4],[39,-19,4],[-38,27,3],[38,27,3]],
        [[-28,-17,6],[-38,4,3],[32,5,5],[12,18,3]],
        [[-11,-38,5],[-32,-14,3],[36,9,6],[-27,29,5]],
        [[-23,-37,4],[3,-43,3],[26,33,3],[-37,28,5]],
        [[-40,-27,4],[40,-27,4],[-22,-42,3],[22,-42,3]]
      ];
      const halo = (r, n) => c(0, 0, r, 'none', brass, .78) + c(0, 0, r - 3.5, 'none', ochre, .65) +
        rays(n, r - 3, 3, brass, .84);
      const scenes = [
        bookStamp,
        () => halo(50, 60) +
          line('M-39-21L-16-33 10-40 32-32M-9-26L-14-35M-20 32L4 22 26 33', brass, .7) +
          at(0, 0, telescope(), .93),
        () => e(0, -10, 39, 38, shade, ochre, 1.05) +
          e(0, -10, 36, 35, ground, brass, .65) +
          at(0, -2, tree(), .93) +
          line('M-19 41Q0 45 19 41M-10 46Q0 48 10 46', brass, 1),
        () => at(2, 0, c(0, 0, 37, shade, brass, .75) +
          rays(32, 38, 9, brass, .9)) + at(-1, 2, ship(), .91),
        () => arch(0, 34, 43, 82, shade, ochre, .96) +
          arch(0, 34, 40, 79, ground, brass, .65) + at(0, 1, turn(-7, bell()), .94),
        () => e(0, -3, 42, 44, shade, ochre, .85) +
          e(0, -3, 39, 41, ground, brass, .65) + at(-1, 3, quill(), .92),
        () => e(0, 0, 39, 47, shade, ochre, 1.15) +
          e(0, 0, 36, 44, ground, brass, .75) +
          at(0, 1, bird(), .94),
        () => halo(51, 72) + at(0, -1, orrery(), .89),
        () => c(0, -7, 39, shade, brass, .85) +
          at(0, -7, rays(48, 40, 8, brass, .92)) + at(0, 0, portal(), .98)
      ];
      return scenes[index]() + sparkles(points[index]);
    }

    function cover() {
      return rect(.5, .5, 179, 239, ref('cloth'), shade, 1, 3.3) +
        rect(22, 1.75, 156, 236.5, 'none', sheen, 1.5, 2.2) +
        group('translate(0 0)', rect(22, 2, 155, 236, ref('linen'), 'none'), 'opacity=".47"') +
        group('translate(0 0)', rect(35, 15, 130, 210, ref('brocade'), 'none'), 'opacity=".17"') +
        line('M176 4V236H23', shade, 1.55) + line('M25 3H176', sheen, 1.3) +
        spine() + fillets() + at(100, 120, cartouche() + stamp());
    }

    const rooms = [atrium, observatory, conservatory, tideArchive, belfry, scriptorium, aviary, planetarium, bindery];
    const art = cloth ? cover() : rooms[index]();
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 ${cloth ? 240 : 140}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><defs>${defs}${cloth ? bindingDefs() : ''}</defs>${art}</svg>`;
  }

  window.ENGRAVING = {
    room: (index, uid) => plate(index, uid, false),
    cover: (index, uid) => plate(index, uid, true)
  };
})();

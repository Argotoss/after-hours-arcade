/* Painted plates for the Lark 72 dive. Positions are in dive coordinates. */
(function () {
  'use strict';
  const tau = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  let water, banks, garden, fringe;
  function randomStream(seed) {
    return function () {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function plate(x, y, w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    g.translate(-x, -y);
    g.lineJoin = g.lineCap = 'round';
    draw(g);
    return function (ctx, v, dx, dy) {
      const l = Math.max(0, Math.floor(v.x - dx - x - 1));
      const r = Math.min(w, Math.ceil(v.x + v.w - dx - x + 1));
      const u = Math.max(0, Math.floor(v.y - dy - y - 1));
      const b = Math.min(h, Math.ceil(v.y + v.h - dy - y + 1));
      if (r > l && b > u) ctx.drawImage(canvas, l, u, r - l, b - u,
        x + dx + l, y + dy + u, r - l, b - u);
    };
  }
  function path(g, d, fill, stroke, weight) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = weight; g.stroke(p); }
    return p;
  }
  function oval(g, x, y, rx, ry, c, a = 0) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, tau);
    g.fillStyle = c;
    g.fill();
  }
  function fade(g, x, y, u, v, ...colors) {
    const f = g.createLinearGradient(x, y, u, v);
    colors.forEach((c, i) => f.addColorStop(i / (colors.length - 1), c));
    return f;
  }
  function halo(g, x, y, r, color, edge) {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, edge);
    g.fillStyle = light;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function ocean(g) {
    const rng = randomStream(885);
    g.fillStyle = fade(g, 0, -30, 0, 960, '#aaffdc', '#29cfcb', '#078dac',
      '#095881', '#103559', '#081932');
    g.fillRect(-360, -280, 2860, 1660);
    for (const [x, y, r] of [[420, 157, 593], [1320, 81, 680], [1850, 198, 360]]) {
      halo(g, x, y, r, '#74ffe4c7', '#25f4c800');
      halo(g, x, y - 70, r * .52, '#fffdd47d', '#a8fff800');
    }
    // Long broken reflections of the surface, progressively foreshortened.
    for (let i = 0; i < 840; i++) {
      const x = rng() * 2700 - 300, y = 172 * rng() ** 2 - 22;
      const a = 4 + rng() ** 2 * 87, b = .6 + rng() * 5;
      g.globalAlpha = (.18 + .72 * rng()) * (1 - y / 180);
      path(g, 'M' + x + ' ' + y + 'q' + a / 2 + ' ' + (-b * 2) + ' ' + a + ' 0l' +
        (-a * .62) + ' ' + b + 'Z', rng() < .72 ? '#c1ffe799' : '#027e954f');
    }
    g.globalAlpha = 1;
    ridge(g, rng, [[-360,240],[-26,295],[84,390],[115,465],[228,505],[298,610],
      [456,625],[551,512],[642,483],[754,545],[801,462],[881,392],[997,457],
      [1110,574],[1262,597],[1320,529],[1422,481],[1504,353],[1553,334],[1664,450],
      [1720,514],[1835,431],[1955,520],[2285,333],[2500,283]],
      ['#08739373','#09527b8a','#06385f99'], .6);
    // The shafts spread out from several gaps in the waves.
    for (const origin of [395, 601, 1320, 1690]) {
      for (let i = 0; i < 24; i++) {
        const x = origin + (rng() - .5) * 270, slope = (x - origin) * 2.2 - 185;
        const w = 3 + rng() ** 3 * 107, h = 530 + rng() * 398;
        const light = fade(g, x, 12, x + slope, h, '#ffffdb57', '#b9ffe729', '#76fdee00');
        g.globalAlpha = .14 + rng() * .66;
        path(g, 'M' + x + ' -30l' + w + ' 0L' + (x + slope + w * 2) + ' ' +
          h + 'h' + (-w * 2.35) + 'Z', light);
      }
    }
    g.globalAlpha = 1;
    // A very fine suspended grain keeps the water from reading as flat bands.
    for (let i = 0; i < 15500; i++) {
      g.fillStyle = i % 3 ? '#99f3de16' : '#023c6517';
      g.fillRect(rng() * 2640 - 250, rng() * 1060, .45 + rng() * 1.4, .45 + rng());
    }
  }

  // Faceted basalt shelves separated by eroded chimneys.
  function ridge(g, rng, line, colors, scale) {
    const points = [line[0]];
    for (let i = 1; i < line.length; i++) {
      const [x, y] = line[i - 1], [u, v] = line[i];
      const n = Math.ceil((u - x) / (33 * scale));
      for (let j = 1; j <= n; j++) {
        const f = j / n, px = x + (u - x) * f;
        const py = y + (v - y) * f + (rng() - .5) * 55 * scale;
        const prev = points[points.length - 1];
        points.push([px - rng() * 18 * scale, prev[1] - rng() * 5], [px, py]);
      }
    }
    const p = new Path2D();
    p.moveTo(points[0][0], 1220);
    for (const [x,y] of points) p.lineTo(x,y);
    p.lineTo(points[points.length - 1][0], 1220);
    p.closePath();
    path(g, p, fade(g, 0, 330, 0, 970, ...colors));
    g.save();
    g.clip(p);
    for (let i = 0; i < points.length - 1; i += 2) {
      const [x,y] = points[i], [u,v] = points[i + 1], drop = rng() * 176 + 27;
      path(g, 'M' + x + ' ' + y + 'L' + u + ' ' + v + 'l-5 ' + (drop * .82) +
        'L' + (x - 16) + ' ' + (y + drop) + 'Z', fade(g, 0, y, 0, y + drop,
          rng() < .58 ? '#031c422c' : '#50dbc325', '#0b496a00'));
    }
    g.restore();
    for (let i = 1; i < points.length; i += 2) {
      const [x,y] = points[i];
      if (rng() > .29) continue;
      for (let j = 0; j < 5; j++) {
        const h = (rng() * 31 + 5) * scale, a = (rng() - .5) * h;
        path(g, 'M' + (x - 5) + ' ' + (y + 3) + 'q' + (-a * .6) + ' ' + (-h * .52) +
          ' ' + a + ' ' + (-h) + 'q' + (-a * .75) + ' ' + (h * .5) + ' ' +
          (4 - a) + ' ' + h + 'Z', colors[0]);
      }
    }
  }
  function canyon(g) {
    const rng = randomStream(3552);
    ridge(g, rng, [[-320,262],[-42,335],[53,438],[92,544],[161,559],[200,660],
      [309,699],[355,645],[426,603],[482,673],[535,705],[691,628],[755,550],
      [829,499],[870,528],[934,644],[1073,697],[1164,628],[1220,659],
      [1284,575],[1375,466],[1427,462],[1494,561],[1583,658],[1776,684],
      [1865,602],[1919,473],[1962,393],[2074,365],[2232,266],[2560,190]],
      ['#075773aa','#08365bc9','#09203d'], 1.15);
    ridge(g, rng, [[-330,329],[-77,437],[54,554],[82,619],[138,658],[245,742],
      [393,760],[488,720],[550,731],[667,776],[805,748],[943,702],[1107,705],
      [1286,748],[1403,688],[1520,644],[1618,723],[1716,768],[1893,705],
      [1961,619],[2046,478],[2122,499],[2248,356],[2560,347]],
      ['#084463','#0a2c4b','#081834'], 1.5);
    // Shafts continue through the haze in front of the canyon walls.
    for (const x of [259, 319, 776, 801, 1341, 1622, 1839]) {
      const w = 17 + rng() * 78;
      path(g, 'M' + x + ' 64h' + w + 'l-174 820h' + (-w * 2.5) + 'Z',
        fade(g, 0, 85, 0, 884, '#93ffee00', '#54fae219', '#42eff100'));
    }
  }

  function rock(g, rng, x, y, w, h, near) {
    g.save();
    g.translate(x, y);
    const n = 7 + Math.floor(rng() * 5), p = new Path2D();
    const rim = new Path2D();
    p.moveTo(-w, 0);
    rim.moveTo(-w, 0);
    for (let i = 1; i <= n; i++) {
      const a = i * Math.PI / n, r = .83 + rng() * .24;
      const u = -cos(a) * w * r, v = -sin(a) * h * r;
      p.lineTo(u,v);
      rim.lineTo(u,v);
    }
    p.lineTo(.79 * w, .29 * h);
    p.lineTo(-.87 * w, .24 * h);
    p.closePath();
    path(g, p, fade(g, 0, -h, 0, h * .22, ...(near ?
      ['#15536a','#082639','#031326'] : ['#257785','#0e4257','#09223d'])), '#061d33', 2);
    g.clip(p);
    path(g, rim, null, near ? '#389284' : '#50ab9c', 4 + rng() * 5);
    for (let i = 0; i < 9; i++) {
      const u = (rng() - .5) * w * 2, v = -h * rng();
      path(g, 'M' + u + ' ' + v + 'l' + (w * rng() * .44) + ' -6l' +
        (-w * .25) + ' ' + (h * .38) + 'Z', i % 2 ? '#06152f45' : '#77b9ab17');
    }
    for (let i = 0; i < 42; i++) {
      oval(g, (rng() * 2 - 1) * w, -rng() * h, rng() * 4, rng() * 1.9,
        i % 3 ? '#00163250' : '#73d0ae40', -.15);
    }
    g.restore();
  }

  // Sea fans grow in flattened sprays, with warm polyps at the ends.
  function fan(g, rng, x, y, size, kind) {
    const [shadow, body, tip] = [
      ['#582e43','#d85c52','#ffb47a'], ['#50344c','#ec9259','#ffe0a0'],
      ['#0a3846','#26a493','#93e7bd'], ['#132a45','#325472','#7796a6']
    ][kind];
    function twig(u, v, angle, length, level) {
      const a = u + sin(angle) * length, b = v - cos(angle) * length;
      const weight = size * (.012 + level * level * .0035);
      const d = new Path2D();
      d.moveTo(u,v);
      d.quadraticCurveTo(u + sin(angle) * length * .82, v - length * .26, a, b);
      path(g, d, null, shadow, weight * 1.5 + .8);
      path(g, d, null, body, weight);
      if (level < 2) {
        oval(g, a, b, weight * .91, weight * 1.14, tip, angle);
        oval(g, u + (a - u) * .67 + 1, b + (v - b) * .33, .85, 1, tip);
      }
      if (!level) return;
      const turn = .32 + rng() * .52;
      twig(a, b, angle * .58 - turn, length * (.64 + rng() * .32), level - 1);
      twig(a, b, angle * .58 + turn, length * (.64 + rng() * .32), level - 1);
      if (rng() < .19) twig(a, b, angle * .52, length * .8, level - 1);
    }
    for (let i = -1; i <= 1; i++) twig(x, y, i * .87, size * (.23 + rng() * .13), 4);
  }

  function sponges(g, rng, x, y, size) {
    for (let i = 0; i < 6; i++) {
      const h = size * (.35 + rng() * .65), w = h * (.09 + rng() * .1);
      g.save();
      g.translate(x + (rng() - .5) * size * .5, y);
      g.rotate((rng() - .5) * .92);
      path(g, 'M' + (-w) + ' ' + (-h) + 'Q' + (-w * .57) + ' ' + (-h * .52) +
        ' ' + (-w * .72) + ' 0h' + (w * 1.3) + 'L' + w + ' ' + (-h) + 'Z',
        fade(g, -w, 0, w, 0, '#7b4851','#e99859','#a25245','#773d4b'), '#411e38', 1.3);
      oval(g, 0, -h, w * 1.15, w * .53, '#ffc879');
      oval(g, 0, -h, w * .8, w * .31, '#51273d');
      for (let k = 0; k < 8; k++) oval(g, (rng() - .5) * w, -h * (.12 + rng() * .76),
        .7 + rng(), .65 + rng(), '#67323a70');
      g.restore();
    }
  }

  function bed(g) {
    const rng = randomStream(974);
    const floor = new Path2D();
    floor.moveTo(-360, 1190);
    for (let x = -360; x <= 2820; x += 15) {
      floor.lineTo(x, 842 + sin(x * .006) * 12 + sin(x * .033) * 5 + rng() * 4);
    }
    floor.lineTo(2820, 1190);
    floor.closePath();
    path(g, floor, fade(g, 0, 825, 0, 1090, '#24647a','#184057','#081d36','#04142a'));
    g.save();
    g.clip(floor);
    for (let i = 0; i < 340; i++) {
      const x = rng() * 3000 - 300, y = 824 + rng() * 239, w = rng() * 176;
      path(g, 'M' + x + ' ' + y + 'q' + (w * .5) + ' -9 ' + w + ' -2q' +
        (-w * .37) + ' -2 ' + (-w) + ' 2Z', i % 2 ? '#0c203649' : '#6ec3ad29');
    }
    for (let i = 0; i < 2850; i++) {
      const x = rng() * 2950 - 250, y = 823 + rng() * 190;
      const w = .3 + rng() ** 4 * 5;
      oval(g, x, y, w, w * .53, i % 4 ? '#08203583' : '#87c5ad70');
    }
    // A soft contact shadow and the long scar ploughed into the sand.
    oval(g, 1170, 850, 784, 38, '#03152e80');
    oval(g, 1100, 863, 602, 15, '#0616306e');
    g.restore();
    for (let i = 0; i < 58; i++) {
      const x = i * 48 - 90 + rng() * 30, y = 844 + rng() * 18;
      const h = 9 + rng() ** 2 * 42;
      if (i % 3 === 0) fan(g, rng, x, y - h * .41, 28 + rng() * 55, 3);
      rock(g, rng, x, y, 22 + rng() * 62, h, false);
    }
    // Crooked outcrops on either side leave a quiet pocket at the drop point.
    for (const [x,y,w,h] of [[-54,751,160,209],[74,786,128,100],[169,818,99,69],
      [302,847,133,44],[398,852,69,34],[574,864,82,36],[1091,859,110,33],
      [1580,847,119,38],[1858,819,144,61],[1960,843,67,48],[2169,838,113,77],
      [2297,799,141,111],[2408,731,125,179],[2521,727,112,278]]) {
      fan(g, rng, x - w * .32, y - h * .67, 45 + h * .6, 2);
      rock(g, rng, x, y, w, h, false);
      for (let i = 0; i < 4; i++) {
        rock(g, rng, x + (rng() - .5) * w * 1.6, y + rng() * 23,
          w * (.12 + .37 * rng()), h * (.17 + .26 * rng()), false);
      }
    }
    for (const [x,y,h,k] of [[72,710,111,0],[143,751,54,1],[202,786,66,2],
      [342,825,61,0],[480,853,43,1],[1278,853,48,2],[1553,840,58,0],
      [1842,796,84,1],[1980,848,50,2],[2208,799,95,0],[2318,724,127,2],[2387,665,92,1]]) {
      fan(g, rng, x, y, h, k);
      sponges(g, rng, x + 17, y + 4, h * .55);
      rock(g, rng, x, y + 7, h * .41, h * .19, false);
    }
  }

  function star(g, x, y, r, angle) {
    g.save();
    g.translate(x, y);
    g.scale(1, .73);
    g.rotate(angle);
    const p = new Path2D();
    p.moveTo(r, 0);
    for (let j = 0; j < 5; j++) {
      const a = (j + .5) * tau / 5, b = (j + 1) * tau / 5;
      p.quadraticCurveTo(cos(a) * r * .19, sin(a) * r * .19,
        cos(b) * r, sin(b) * r);
    }
    p.closePath();
    path(g, p, '#de6847', '#642e38', 3.4);
    path(g, p, null, '#fdae6d', 1.2);
    for (let j = 0; j < 5; j++) {
      const a = j * tau / 5;
      for (let f = .2; f < .85; f += .19)
        oval(g, cos(a) * r * f, sin(a) * r * f, 1.1, 1.1, '#ffe4a8');
    }
    g.restore();
  }

  function foreground(g) {
    const rng = randomStream(2463);
    for (const [x,y,w,h] of [[-1,860,153,129],[95,890,136,86],[283,963,158,73],
      [474,940,138,63],[779,975,166,63],[996,933,104,50],[1267,971,193,78],
      [1516,917,131,55],[1691,965,134,79],[1920,911,119,65],[2112,971,174,66],
      [2274,887,133,71],[2400,858,146,151]]) {
      const c = rng() > .5 ? 2 : 0;
      fan(g, rng, x - .24 * w, y - h * .72, h * .87, c);
      sponges(g, rng, x + w * .18, y - h * .69, h * .6);
      rock(g, rng, x, y, w, h, true);
      for (let i = 0; i < 8; i++) {
        rock(g, rng, x + (rng() - .5) * w * 2.25, y + rng() * 32,
          (.1 + rng() * .27) * w, 8 + rng() * .36 * h, true);
      }
    }
    for (let x = -120; x < 2640; x += 73) {
      rock(g, rng, x, 1063, rng() * 68 + 79, rng() * 83 + 65, true);
    }
    star(g, 84, 836, 19, .23);
    star(g, 423, 916, 17, -.4);
    star(g, 1491, 893, 13, .57);
    star(g, 2336, 813, 21, .29);
  }

  // Alternate broad fronds on a flexible stalk. Their tips lag the current.
  const beds = [[15,772,294],[91,840,189],[173,900,159],[279,911,107],[414,913,121],
    [574,946,109],[793,956,91],[962,913,84],[1137,1001,131],[1327,925,106],
    [1462,883,106],[1637,953,123],[1785,961,103],[1949,899,136],[2055,946,114],
    [2216,931,150],[2318,827,175],[2411,787,293]];
  function kelp(g, view, t) {
    for (const [x,y,height] of beds) {
      if (x + 130 < view.x || x - 130 > view.x + view.w || y - height - 38 > view.y + view.h) continue;
      for (let k = -1; k <= 1; k++) {
        const h = height * (1 - .24 * Math.abs(k));
        const count = 4 + Math.floor(h / 26);
        const phase = t * .76 + x + k * 1.1;
        const lean = k * h * .22 + 7;
        const px = f => x + k * 7 + lean * f + h * f * .094 * sin(phase - f * 4.4);
        const p = new Path2D();
        p.moveTo(px(0), y);
        for (let j = 1; j <= count; j++) p.lineTo(px(j / count), y - j * h / count);
        path(g, p, null, '#062131', 3.9);
        path(g, p, null, k === 0 ? '#3f987e' : '#1a6b63', 1.7);
        for (let j = 1; j <= count; j++) {
          const f = j / count, side = j % 2 ? -1 : 1;
          const u = px(f), v = y - h * f;
          const len = (13 + h * .106) * (1.25 - f * .58);
          const a = side * len * (.95 + .19 * sin(phase - f * 4)) + 3;
          const b = -len * (.7 + f * .59 + .25 * cos(phase + j));
          g.beginPath();
          g.moveTo(u,v);
          g.bezierCurveTo(u + a * .78, v + 1, u + a * .71, v + b * .7, u + a, v + b);
          g.bezierCurveTo(u + a * .45, v + b * .7, u + a * .11, v + b * .93, u,v);
          g.fillStyle = k === 0 ? (j % 3 ? '#16746a' : '#218979') : (j % 3 ? '#073947' : '#095052');
          g.fill();
          g.lineWidth = 1.3;
          g.strokeStyle = '#041f32';
          g.stroke();
          g.beginPath();
          g.moveTo(u,v);
          g.quadraticCurveTo(u + a * .32, v + b * .62, u + a * .89, v + b * .91);
          g.lineWidth = 1;
          g.strokeStyle = k === 0 ? '#66c99d' : '#2d8978';
          g.stroke();
          if (j % 4 === 1) oval(g, u, v, 2.4, 3.6, k ? '#429584' : '#bcd283', .3);
        }
      }
    }
  }

  // Slow changes in the angle of the refracted light play over the fixed rays.
  function shimmer(g, view, t) {
    const light = fade(g, 0, 12, 0, 799, '#fffdd882', '#97ffe943', '#95ffe800');
    g.fillStyle = light;
    for (const x of [266, 399, 427, 610, 948, 1167, 1363, 1418, 1771]) {
      const top = x + view.x * .57 + 12 * sin(t * .21 + x);
      if (top + 82 < view.x || top - 439 > view.x + view.w) continue;
      const base = top - 183 + 74 * cos(x) + 32 * sin(t * .3 + x);
      const width = 25 + sin(x) * 21;
      g.globalAlpha = .17 + .14 * sin(t * .52 + x);
      g.beginPath();
      g.moveTo(top, -12);
      g.lineTo(top + width, -12);
      g.lineTo(base + width * 1.8, 806);
      g.lineTo(base - width, 806);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
  }

  const schools = [
    [513,342,17,1,13,.83], [182,551,9,1,10,.64], [998,209,23,-1,18,.54],
    [1208,366,14,-1,16,.91], [1727,276,24,1,10,.58], [2012,459,10,-1,14,.77],
    [2197,192,18,1,19,1.08], [809,117,15,1,17,1.12], [1681,101,21,-1,16,.83]
  ];
  let fish;
  function shoals(g, v, t) {
    if (!fish) {
      fish = {
        body: new Path2D('M-8 0Q0 -7 8 -.3Q3 5 -8 0Z'),
        fin: new Path2D('M-4 -1L-3 -5 3 -2ZM-3 1L0 5 1 1Z'),
        silver: new Path2D('M-5 -.8Q2 -5 7 -.6Q2 -2 -5 -.8Z'),
        fork: new Path2D('M-6 0L-13 -4 -11 0 -13 4Z')
      };
    }
    for (const [x,y,n,dir,speed,scale] of schools) {
      if (y + 96 < v.y || y - 96 > v.y + v.h) continue;
      const cx = ((x + dir * speed * t + 400) % 3240 + 3240) % 3240 - 400;
      if (cx + 270 < v.x || cx - 270 > v.x + v.w) continue;
      const cy = y + 24 * sin(t * .26 + x);
      for (let j = 0; j < n; j++) {
        const phase = j * 32.7 + x, f = Math.sqrt(j / n);
        const u = cx - dir * (j * 8.6 + f * 31 * cos(phase)) + 7 * sin(t * .92 + phase);
        const b = cy + f * 59 * sin(phase) + 5 * sin(t * 1.6 + j);
        const s = scale * (.84 + .3 * cos(phase * 2));
        g.save();
        g.translate(u,b);
        g.scale(dir * s, s);
        g.rotate(.12 * cos(t * 1.47 + j) + .11 * cos(t * .26 + x));
        g.globalAlpha = .64 + .14 * sin(phase);
        path(g, fish.fin, '#064865');
        path(g, fish.body, '#053a53');
        path(g, fish.silver, j % 5 === 0 ? '#ffd486' : '#9af3d5');
        if (scale > .76) oval(g, 4.7, -.5, .76, .76, '#d1f6c9');
        g.translate(-6, 0);
        g.scale(.74 + sin(phase + t * 9) * .28, 1);
        g.translate(6, 0);
        path(g, fish.fork, j % 5 === 0 ? '#ffae62' : '#08435e');
        g.restore();
      }
    }
  }

  const motes = [];
  const drift = randomStream(1541);
  for (let i = 0; i < 690; i++) {
    motes.push([drift() * 2980 - 270, drift() * 1270, .35 + drift() ** 3 * 1.53, drift() * tau]);
  }
  function plankton(g, v, t, front) {
    for (let i = front ? 0 : 1; i < motes.length; i += front ? 5 : 1) {
      if (!front && i % 5 === 0) continue;
      const [x,y,r,p] = motes[i];
      if (x < v.x - 39 || x > v.x + v.w + 39) continue;
      const b = ((y - t * (1 + r * 2.8)) % 1270 + 1270) % 1270 - 112;
      if (b < v.y - 3 || b > v.y + v.h + 3) continue;
      const u = x + sin(p + t * .33) * 21 + sin(t * .66 + y) * 9;
      g.globalAlpha = (front ? .32 : .41) + .21 * sin(t * 1.2 + p);
      if (r > 1.63) oval(g, u, b, r * 2.6, r * 2.6, '#77fcef31');
      oval(g, u, b, r, r * .87, i % 11 ? '#bffbe6' : '#ffebad');
    }
    g.globalAlpha = 1;
  }
  function bubbles(g, v, t) {
    for (const [x,y] of [[153,764],[381,817],[810,843],[1282,808],[1864,743],[2253,780]]) {
      if (x < v.x - 42 || x > v.x + v.w + 42) continue;
      for (let j = 0; j < 5; j++) {
        const f = ((t * .085 + x * .0141 + j * .043) % 1);
        if (f > .78) continue;
        const u = x + 17 * sin(6 * f + x) + 5 * sin(t * 1.7 + j);
        const b = y - f * 378;
        const r = (2.1 + 1.23 * cos(j * 3.58) + f * 2.8);
        g.globalAlpha = Math.min(1, f * 14, (.78 - f) * 6) * .65;
        g.beginPath();
        g.ellipse(u,b,r * 1.07,r,0,0,tau);
        g.strokeStyle = '#89e8de';
        g.lineWidth = .85;
        g.stroke();
        oval(g, u - r * .33, b - r * .55, r * .37, r * .17, '#edfff0', -.43);
        oval(g, u + r * .33, b + r * .65, r * .24, r * .11, '#b8fff6', -.47);
      }
    }
    g.globalAlpha = 1;
  }

  window.MaydaySea = function (ctx, view, t, front) {
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    if (!front) {
      if (!water) water = plate(-180, -100, 2770, 1260, ocean);
      ctx.fillStyle = '#081932';
      ctx.fillRect(view.x - 1, view.y - 1, view.w + 2, view.h + 2);
      water(ctx, view, view.x * .57, view.y * .12);
      if (!banks) banks = plate(-170, 95, 2730, 1055, canyon);
      banks(ctx, view, view.x * .27, view.y * .06);
      shimmer(ctx, view, t);
      shoals(ctx, view, t);
      plankton(ctx, view, t, false);
      if (!garden) garden = plate(-160, 288, 2760, 862, bed);
      garden(ctx, view, 0, 0);
    } else {
      kelp(ctx, view, t);
      if (!fringe) fringe = plate(-160, 473, 2760, 677, foreground);
      fringe(ctx, view, 0, 0);
      plankton(ctx, view, t, true);
      bubbles(ctx, view, t);
    }
    ctx.restore();
  };
})();

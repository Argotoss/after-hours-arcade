(() => {
  'use strict';

  // All drawing coordinates refer to the original pixel grid. Only the final
  // image is enlarged, so even fractional CSS sizes keep the stepped contours.
  const ink = '#20162f';
  const white = '#fffaff';
  const cache = new Map();

  function random(seed) {
    return n => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor(seed * n / 4294967296);
    };
  }

  function mix(a, b, t) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    const left = parseInt(a.slice(1), 16);
    const right = parseInt(b.slice(1), 16);
    let rgb = 0;
    for (let shift = 0; shift < 24; shift += 8) {
      const l = (left >> shift) & 255;
      const r = (right >> shift) & 255;
      rgb |= Math.round(l + (r - l) * t) << shift;
    }
    return '#' + rgb.toString(16).padStart(6, '0');
  }

  function grid(width, height) {
    const pixels = Array(width * height);
    const get = (x, y) => pixels[y * width + x];
    function dot(x, y, color) {
      if (x >= 0 && y >= 0 && x < width && y < height) pixels[y * width + x] = color;
    }
    function box(x, y, w, h, color) {
      const x0 = Math.max(0, x), x1 = Math.min(width, x + w);
      if (x1 <= x0) return;
      for (let j = Math.max(0, y); j < Math.min(height, y + h); j++) {
        pixels.fill(color, width * j + x0, width * j + x1);
      }
    }
    function oval(cx, cy, rx, ry, color) {
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        const reach = (rx + 0.4) * Math.sqrt(1 - ((y - cy) / (ry + 0.4)) ** 2);
        const x = Math.ceil(cx - reach);
        box(x, y, Math.floor(cx + reach) - x + 1, 1, color);
      }
    }
    function round(x, y, w, h, r, color) {
      for (let row = 0; row < h; row++) {
        const dy = Math.max(0, r - row, row - (h - r - 1));
        const inset = Math.max(0, r - Math.floor(Math.sqrt((r + 0.4) ** 2 - dy ** 2)));
        box(x + inset, y + row, w - 2 * inset, 1, color);
      }
    }
    function line(x, y, endX, endY, color, size = 1) {
      const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y)) || 1;
      for (let i = 0; i <= steps; i++) {
        const px = Math.round(x + (endX - x) * i / steps);
        const py = Math.round(y + (endY - y) * i / steps);
        if (size === 1) dot(px, py, color);
        else box(px, py, size, size, color);
      }
    }
    function path(points, color, size) {
      for (let i = 2; i < points.length; i += 2) {
        line(points[i - 2], points[i - 1], points[i], points[i + 1], color, size);
      }
    }
    function polygon(points, color) {
      let top = height, bottom = 0;
      for (let i = 1; i < points.length; i += 2) {
        top = Math.min(top, points[i]);
        bottom = Math.max(bottom, points[i]);
      }
      for (let y = Math.max(0, top); y <= Math.min(height - 1, bottom); y++) {
        const hits = [];
        for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
          const y1 = points[i + 1], y2 = points[j + 1];
          if ((y1 > y) !== (y2 > y)) {
            hits.push(points[i] + (y - y1) * (points[j] - points[i]) / (y2 - y1));
          }
        }
        hits.sort((a, b) => a - b);
        for (let i = 0; i < hits.length - 1; i += 2) {
          const x = Math.ceil(hits[i]);
          box(x, y, Math.floor(hits[i + 1]) - x + 1, 1, color);
        }
      }
      path(points.concat(points.slice(0, 2)), color);
    }
    function gradient(stops) {
      for (let i = 1; i < stops.length; i++) {
        const [from, a] = stops[i - 1], [to, b] = stops[i];
        for (let y = from; y <= to; y++) {
          box(0, y, width, 1, mix(a, b, (y - from) / (to - from)));
        }
      }
    }
    function halo(cx, cy, radius, color, strength) {
      for (let y = Math.max(0, cy - radius); y <= Math.min(height - 1, cy + radius); y++) {
        for (let x = Math.max(0, cx - radius); x <= Math.min(width - 1, cx + radius); x++) {
          const falloff = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / radius ** 2;
          if (falloff > 0) dot(x, y, mix(get(x, y), color, strength * falloff ** 2));
        }
      }
    }
    function star(x, y, r, color = white) {
      box(x, y - r, 1, 2 * r + 1, color);
      const arm = Math.max(1, r - 1);
      box(x - arm, y, 2 * arm + 1, 1, color);
      if (r >= 3) box(x - 1, y - 1, 3, 3, color);
      if (r >= 4) {
        box(x - 1, y - 2, 3, 5, color);
        box(x - 2, y - 1, 5, 3, color);
      }
    }
    function png() {
      const canvas = document.createElement('canvas');
      const scale = 4;
      canvas.width = width * scale;
      canvas.height = height * scale;
      const context = canvas.getContext('2d', { alpha: false });
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width;) {
          const color = get(x, y);
          let end = x + 1;
          while (end < width && get(end, y) === color) end++;
          context.fillStyle = color;
          context.fillRect(x * scale, y * scale, (end - x) * scale, scale);
          x = end;
        }
      }
      return canvas.toDataURL('image/png');
    }
    return { get, dot, box, oval, round, line, path, polygon, gradient, halo, star, png };
  }

  // The pictures in the feed share a tiny night sky, with different star maps.
  function stars(g, pick, count, depth) {
    const colors = ['#dcb6ff', '#8279d4', '#98eaff', '#ffbcdf', white];
    for (let i = 0; i < count; i++) {
      const x = pick(196), y = pick(depth);
      const c = colors[pick(colors.length)];
      if (i % 17 === 0) g.star(x, y, 1, c);
      else g.dot(x, y, c);
    }
  }

  function glint(g, x, y, r, color = '#ffdeff') {
    g.halo(x, y, r + 3, color, 0.48);
    g.star(x, y, r, color);
    g.star(x, y, Math.max(1, r - 2), white);
  }

  function comet(g, x, y, length, direction = 1) {
    for (let i = 0; i < length; i++) {
      const px = x + direction * i, py = y - Math.round(i * 0.43);
      if (px < 0 || px >= 196 || py < 0) break;
      g.dot(px, py, mix(white, g.get(px, py), i / length));
      if (i < length * 0.52) g.dot(px, py + 1, mix('#ffa4f1', g.get(px, py + 1), i * 1.8 / length));
    }
    glint(g, x, y, 2);
  }

  function saturn(g, x, y, r) {
    const { oval, dot, line, box } = g;
    g.halo(x, y, r * 2 + 2, '#fa769e', 0.3);
    const ring = front => {
      for (let i = -r * 2; i <= r * 2; i++) {
        const bend = Math.sqrt(1 - (i / (2 * r)) ** 2);
        const py = y + Math.round(-i * 0.35 + (front ? 1 : -1) * bend * r * 0.38);
        dot(x + i, py, front ? '#fff1be' : '#f795d7');
        if (front) dot(x + i, py + 1, '#e78acf');
      }
    };
    ring(false);
    oval(x, y, r, r, '#ffb171');
    oval(x + 1, y + 1, r - 1, r - 1, '#ef699c');
    line(x - r + 1, y, x + r - 2, y - 3, '#ffdf91');
    box(x - 2, y - r + 1, 3, 1, '#fff0b0');
    ring(true);
  }

  function discoMoon(g, cx, cy, pick) {
    const { dot, oval, box, path, line } = g;
    const r = 24;
    g.halo(cx, cy, 44, '#eabeff', 0.8);
    oval(cx, cy + 1, r + 1, r + 1, '#9d67d1');
    oval(cx, cy, r + 1, r + 1, '#fff1ff');

    // Trace longitude and latitude on a sphere. Vary light per mirror tile,
    // compressing the seams at the limb and curving them toward the poles.
    const tiltCos = Math.cos(0.12), tiltSin = Math.sin(0.12);
    const tiles = Array.from({ length: 14 }, () =>
      Array.from({ length: 16 }, () => (pick(7) - 3) * 0.046));
    const tones = ['#7858b6', '#9688dd', '#afa7f0', '#b7c9fa', '#c4e7fc', '#e4faff', '#fffaff'];
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const nx = x / (r + 0.4), ny = y / (r + 0.4);
        const d = nx * nx + ny * ny;
        if (d >= 1) continue;
        const nz = Math.sqrt(1 - d);
        const lat = ny * tiltCos - nz * tiltSin;
        const lon = Math.atan2(nx, nz * tiltCos + ny * tiltSin);
        const u = 7.5 + lon * 3.65, v = 6.4 + Math.asin(lat) * 3.65;
        const col = Math.floor(u), row = Math.floor(v);
        const shift = tiles[row][col];
        const light = 0.26 + 0.39 * nz - 0.19 * nx - 0.33 * ny + shift;
        let face = tones[Math.max(0, Math.min(6, Math.floor(light * 7)))];
        if (shift > 0.11) face = mix(face, '#fff4ff', 0.54);
        if (shift < -0.07 && ny < 0.4) face = mix(face, '#84ddff', 0.55);
        if ((col + row * 3) % 7 === 0) face = mix(face, '#ffc1f6', 0.62);
        if (nx > 0.6 || ny > 0.6) face = mix(face, '#ec94f3', 0.32);
        const seam = (u - col < 0.145 / Math.max(0.55, nz)) ||
                     (v - row < 0.145 / Math.max(0.64, Math.sqrt(1 - lat * lat)));
        if (seam) face = mix(face, '#7559b2', 0.47);
        else if (u - col > 0.85 || v - row > 0.86) face = mix(face, white, 0.52);
        if (d > 0.91) face = mix(face, ny + nx > 0.6 ? '#ffc7fb' : white, 0.7);
        dot(cx + x, cy + y, face);
      }
    }

    // Downcast eyes, lashes, flushed cheeks and a little tucked-in smile.
    for (const side of [-1, 1]) {
      const x = cx + side * 9, y = cy + 2;
      const cheek = cx + side * 14;
      oval(cheek, y + 5, 5, 2, '#fa87b7');
      box(cheek - 3, y + 4, 7, 2, '#ffacc3');
      for (const i of [-2, 1]) line(cheek + i, y + 6, cheek + i + 1, y + 4, '#fa5c9d');
      path([x - 2 * side, y - 7, x, y - 6, x + 3 * side, y - 6], '#564782');
      oval(x, y + 1, 3, 3, '#fff3ff');
      oval(x - side, y + 1, 2, 3, '#292047');
      box(x - 3, y - 2, 7, 2, '#21183a');
      dot(x + side * 3, y - 2, '#21183a');
      dot(x + side * 4, y - 3, '#21183a');
      box(x - side - 1, y, 2, 2, white);
      dot(x - side + 1, y + 3, '#9278d2');
    }
    path([cx - 3, cy + 6, cx - 2, cy + 8, cx + 1, cy + 8, cx + 2, cy + 7, cx + 2, cy + 6], '#362045', 2);
    glint(g, cx - 15, cy - 15, 5, '#ebffff');
    glint(g, cx + 16, cy - 12, 3, '#ffffff');
    glint(g, cx + 18, cy + 15, 4, '#ffdbff');
    glint(g, cx - 6, cy + 18, 2);
  }

  function ridges(g, points, base, shade, light, pick) {
    const ridge = [];
    for (let i = 2; i < points.length; i += 2) {
      const x1 = points[i - 2], y1 = points[i - 1], x2 = points[i], y2 = points[i + 1];
      for (let x = x1; x < x2; x++) {
        const y = Math.round(y1 + (y2 - y1) * (x - x1) / (x2 - x1)) + pick(2);
        g.box(x, y, 1, base - y + 1, shade);
        ridge[x] = y;
      }
    }
    for (let x = 0; x < 196; x++) {
      const facing = x < 98 ? 1 : -1;
      if (ridge[x + facing] > ridge[x] && pick(5)) {
        const length = Math.min(pick(5) + 1, base - ridge[x]);
        g.line(x, ridge[x], x - facing * Math.round(length * 0.6), ridge[x] + length, light);
      }
    }
  }

  function palm(g, x, y, h, dir, shade, rim) {
    const { polygon, path, line } = g;
    const tx = x + dir * Math.round(h * 0.25), ty = y - h;
    const bend = Math.round(h * 0.06);
    polygon([x - 3, y, x - 2 + dir * bend, y - Math.round(h * 0.46), tx - 1, ty,
      tx + 1, ty, x + 2 + dir * bend, y - Math.round(h * 0.46), x + 3, y], shade);
    line(tx + dir, ty, x + dir * (bend + 2), y - Math.round(h * 0.46), rim);

    // Each arch has its own pinnae, with holes between them near the tip.
    const fronds = [[-26, 3, 8], [-21, -11, 6], [-8, -16, 5], [12, -14, 6],
      [25, -5, 7], [29, 9, 10], [17, 18, 7], [6, 21, 4], [-13, 16, 7], [-22, 12, 7]];
    for (const [dx, dy, arc] of fronds) {
      const size = h / 46;
      const curve = t => [
        tx + dir * Math.round(dx * t * size),
        ty + Math.round((dy * t - 4 * arc * t * (1 - t)) * size)
      ];
      let prev = [tx, ty];
      for (let i = 1; i <= 16; i++) {
        const t = i / 16;
        const [px, py] = curve(t);
        const length = Math.round((1.5 + 4 * Math.sin(t * Math.PI)) * size * (i % 3 === 0 ? 0.6 : 1));
        const lean = Math.sign(dx) * dir * Math.round(length * (dy < -6 ? 0.86 : 0.44));
        path([...prev, px, py], shade, h > 32 && i < 10 ? 2 : 1);
        line(px, py, px + lean, py + length, shade);
        if (i < 9 && dy < 0) g.dot(px, py - 1, rim);
        prev = [px, py];
      }
    }
    g.oval(tx, ty + 1, 3, 3, shade);
  }

  function lagoon(g, pick, cx) {
    g.gradient([[61, '#fe93bb'], [64, '#c951b1'], [70, '#6737ac'], [79, '#24225e']]);
    for (let y = 61; y < 80; y++) {
      const distance = y - 61;
      const width = 8 + Math.floor(distance * 1.3);
      for (let i = 0; i < 24; i++) {
        const x = pick(196);
        const c = Math.abs(x - cx) < width + 15 ? '#ff8ac2' : '#4d257e';
        g.box(x, y, 1 + pick(10), 1, mix(g.get(x, y), c, (3 + pick(6)) / 9));
      }
      for (let i = 0; i < 4; i++) {
        const len = 2 + pick(width);
        const x = cx - Math.floor(len / 2) + pick(width) - Math.floor(width / 2);
        const light = ['#ffb3cf', '#ff78b6', '#ffe8d9', '#ffdebc'][pick(4)];
        g.box(x, y, len, 1, mix(light, '#ba50c5', 0.024 * distance));
      }
      if (distance % 3 !== 2) g.box(cx - 6 + pick(5), y, pick(11) + 3, 1, '#fff3da');
    }
    for (const [x, y] of [[74, 69], [111, 73], [91, 77], [126, 66], [56, 76]]) {
      g.star(x, y, 1, '#ffe4fa');
    }
    glint(g, cx - 9, 65, 2, '#fff3d4');
    glint(g, cx + 19, 76, 2, '#ffd4da');
  }

  function moon(g, pick, variant) {
    const cx = [98, 102, 94, 100][variant];
    const [zenith, night, twilight, dusk, sunset] = [
      ['#15133e', '#392075', '#7f3ab1', '#db55ad', '#ff8e9e'],
      ['#11133d', '#262576', '#6741bc', '#d657bd', '#ff8bb0'],
      ['#1b103d', '#482278', '#983bad', '#e960a1', '#ff988b'],
      ['#111344', '#31227b', '#8042b7', '#e357bd', '#ff91a4']
    ][variant];
    g.gradient([[0, zenith], [16, night], [31, twilight], [44, dusk], [53, sunset],
      [61, '#ffd49a'], [79, '#321e67']]);
    g.halo(98, 50, 68, '#ff9eb2', 0.42);
    stars(g, pick, 132, 43);
    comet(g, 57, 12 + variant, 27);
    comet(g, 150, 31, 16);
    saturn(g, 52, 24 + variant, 5);
    g.halo(139, 21, 10, '#70dbff', 0.28);
    g.oval(139, 21, 4, 4, '#93ecff');
    g.oval(140, 22, 3, 3, '#8082f0');
    g.line(136, 20, 143, 22, '#d7e9ff');
    g.line(138, 23, 141, 24, '#b687eb');
    for (const [x, y, r] of [[12, 9, 2], [31, 15, 3], [65, 26, 3], [79, 6, 2],
      [127, 14, 3], [143, 9, 2], [159, 18, 2], [132, 31, 2], [59, 39, 2]]) {
      glint(g, x, y, r, x % 2 ? '#ffcffd' : '#a9faff');
    }
    for (let i = 0; i < 25; i++) {
      const x = pick(196), y = 37 + pick(20), w = 3 + pick(23);
      g.box(x, y, w, 1, y < 46 ? '#e874cf' : '#ffaeae');
      if (i % 3 === 0) g.box(x + 2, y - 1, Math.floor(w * 0.55), 1, '#ff98bd');
    }
    discoMoon(g, cx, 30, pick);
    ridges(g, [0, 41, 13, 44, 31, 35, 38, 42, 44, 40, 58, 51, 65, 46, 75, 52,
      88, 55, 96, 59, 105, 57, 118, 51, 126, 53, 141, 41, 152, 45, 164, 37,
      177, 42, 196, 39], 61, '#8746a1', '#d975c4', pick);
    ridges(g, [0, 40, 16, 46, 25, 43, 35, 50, 43, 47, 55, 54, 60, 53, 72, 57,
      84, 58, 98, 61, 110, 59, 122, 57, 134, 50, 142, 52, 157, 44, 167, 47,
      182, 38, 196, 46], 61, '#44277f', '#8950b5', pick);
    lagoon(g, pick, cx);
    for (const side of [1, -1]) {
      const at = x => side > 0 ? x : 195 - x;
      const dark = '#151333';
      const edge = '#502370';
      g.polygon([at(0), 46, at(21), 55, at(29), 58, at(45), 60, at(59), 62,
        at(40), 63, at(35), 65, at(0), 68], '#271952');
      palm(g, at(31), 62, side === 1 ? 17 : 22, side, '#291850', '#762e8e');
      palm(g, at(5), 71, side === 1 ? 49 : 55, side, dark, edge);
      palm(g, at(16), 74, side === 1 ? 30 : 32, side, dark, edge);
      g.polygon([at(0), 58, at(10), 62, at(21), 68, at(37), 71, at(49), 76,
        at(67), 79, at(0), 79], dark);
      for (let i = 0; i < 18; i++) {
        const x = pick(38), y = 62 + Math.round(x * 0.35);
        g.polygon([at(x), y + 2, at(x + pick(14) - 4), y - 2 - pick(8), at(x + 3), y + 1], dark);
      }
    }
  }

  // Stickers are drawn on a transparent 32-pixel grid before a continuous
  // dark keyline is added around the entire silhouette, including accessories.
  const backdrops = [
    ['#fdc1e6', '#d485d4'], ['#dcc5ff', '#9575db'], ['#93f9e1', '#43becc'],
    ['#9cdbff', '#6b8ee6'], ['#ffcc91', '#fa807c'], ['#b2dcff', '#8483e6'],
    ['#bdffcf', '#5bcfab'], ['#dcb5ff', '#9d71e6'], ['#ffe69f', '#ff9e7d'],
    ['#bbf9d1', '#63c9ad'], ['#ffc9a3', '#ee8196'], ['#b5e9ff', '#769dff'],
    ['#ffb9e8', '#d476c4'], ['#8ff5ef', '#61b1db'], ['#bcfdd5', '#71dbad'],
    ['#ffdda0', '#f6957d'], ['#ffb7bf', '#eb779d'], ['#fbe899', '#ed9984'],
    ['#d5bbff', '#9c78e7'], ['#a4eaff', '#7389e8']
  ];

  function eye(g, x, y, h = 5, w = 3) {
    g.round(x, y, w, h, 1, ink);
    g.dot(x, y + 1, ink);
    g.dot(x + 1, y + 1, white);
  }

  function blush(g, x, y, gap, color = '#ff8999') {
    g.box(x - gap - 1, y, 4, 2, color);
    g.box(x + gap - 2, y, 4, 2, color);
  }

  function grin(g, x, y) {
    g.box(x - 2, y, 6, 2, ink);
    g.box(x - 1, y + 2, 4, 2, ink);
    g.box(x, y + 2, 2, 1, '#ff798e');
  }

  function happy(g, x, y) {
    g.path([x, y + 2, x + 1, y, x + 2, y, x + 3, y + 2], ink);
    g.box(x + 1, y + 1, 2, 1, ink);
  }

  function frog(g) {
    const { oval, box, path, dot, polygon } = g;
    oval(15.5, 28, 8.5, 5, '#43ad68');
    oval(15.5, 29, 5.5, 4, '#e6fb9d');
    oval(15.5, 18, 12.5, 8, '#369c66');
    oval(15.5, 16.5, 12.5, 7.5, '#81e561');
    for (const x of [9, 22]) {
      oval(x, 11, 5, 5, '#8eec63');
      oval(x, 11, 3, 3, '#ecffb6');
      oval(x, 11, 2, 3, ink);
      box(x - 1, 9, 2, 2, white);
      dot(x + 1, 12, '#7285a5');
    }
    oval(15.5, 21, 8.5, 3, '#d7fa8f');
    blush(g, 15, 16, 8, '#ff9795');
    box(14, 15, 1, 1, '#357152');
    box(17, 15, 1, 1, '#357152');
    path([10, 18, 12, 20, 19, 20, 21, 18], ink);
    box(12, 19, 8, 1, ink);
    box(5, 14, 2, 1, '#d1ff8e');
    // A little newsroom visor with a slip of paper in its band.
    polygon([10, 7, 11, 4, 17, 3, 20, 5, 20, 7, 22, 8, 11, 8], ink);
    box(12, 5, 7, 2, '#397772');
    box(16, 7, 5, 1, '#61b2a1');
    box(13, 3, 4, 3, '#fff3cd');
    box(14, 4, 2, 1, '#816873');
  }

  function ghost(g) {
    const { oval, box, path, polygon, round } = g;
    polygon([6, 16, 2, 13, 2, 18, 6, 22, 7, 24, 6, 27, 11, 25, 16, 28,
      21, 25, 26, 27, 25, 22, 29, 17, 29, 14, 25, 17], '#4c86e6');
    oval(15.5, 15, 10.5, 10, '#4c86e6');
    round(5, 6, 20, 19, 8, '#72cffd');
    box(5, 15, 20, 8, '#72cffd');
    polygon([6, 15, 2, 13, 3, 17, 8, 21, 7, 25, 11, 23, 16, 26,
      21, 23, 24, 25, 23, 20, 28, 17, 29, 14, 23, 17], '#83dbff');
    oval(14, 13, 8, 6, '#83dbff');
    path([7, 13, 8, 10, 11, 8, 15, 7], '#cdf9ff', 2);
    box(17, 7, 2, 1, '#d9ffff');
    eye(g, 9, 13, 5);
    eye(g, 19, 13, 5);
    blush(g, 15, 18, 7, '#c297ec');
    oval(15, 19, 1, 2, ink);
    box(15, 20, 1, 1, '#fa92c9');
  }

  function cat(g) {
    const { oval, box, polygon, path, line } = g;
    oval(16, 29, 9, 6, '#e9823d');
    oval(16, 30, 5, 5, '#fff2c3');
    polygon([4, 16, 5, 5, 7, 5, 13, 10, 18, 10, 24, 5, 26, 5, 27, 16], '#ffb551');
    polygon([6, 13, 7, 7, 11, 11], '#ef7663');
    polygon([20, 11, 24, 7, 25, 13], '#ef7663');
    oval(15.5, 18, 12.5, 9, '#e67c3c');
    oval(15.5, 17, 12.5, 8, '#ffbf63');
    polygon([12, 10, 13, 13, 14, 10], '#d3743e');
    box(15, 9, 2, 4, '#d3743e');
    polygon([18, 10, 19, 13, 20, 10], '#d3743e');
    oval(15.5, 22, 8.5, 3, '#fff1c5');
    oval(13, 20, 3, 2, '#fff1c5');
    oval(18, 20, 3, 2, '#fff1c5');
    eye(g, 9, 15);
    eye(g, 20, 15);
    blush(g, 15, 20, 8, '#ff8b79');
    box(14, 18, 4, 1, '#9e444d');
    box(15, 19, 2, 2, '#9e444d');
    path([12, 21, 13, 22, 14, 22, 15, 21, 16, 21, 17, 22, 18, 22, 19, 21], ink);
    for (const y of [18, 22]) {
      line(2, y, 6, y === 18 ? 19 : 21, ink);
      line(25, y === 18 ? 19 : 21, 29, y, ink);
    }
  }

  function flower(g) {
    const { oval, box, polygon, line } = g;
    box(14, 22, 4, 10, '#2eb775');
    polygon([15, 30, 10, 24, 5, 24, 7, 28, 13, 31], '#5edd78');
    polygon([17, 30, 21, 25, 27, 23, 24, 29, 17, 31], '#41c78b');
    line(8, 26, 14, 30, '#269571');
    line(23, 26, 17, 30, '#269571');
    const petals = [[16, 6], [22, 8], [25, 15], [22, 21], [16, 23], [9, 21], [6, 15], [9, 8]];
    for (const [x, y] of petals) oval(x, y, 4, 4, '#eb8b36');
    for (const [x, y] of petals) {
      oval(x, y - 1, 4, 3, '#ffdc3f');
      oval(x - 1, y - 2, 2, 1, '#fff389');
    }
    oval(15.5, 14.5, 8.5, 8.5, '#a85239');
    oval(15.5, 14.5, 7.5, 7.5, '#ffac48');
    oval(15.5, 13.5, 7.5, 6.5, '#ffcb65');
    happy(g, 10, 12);
    happy(g, 18, 12);
    box(9, 15, 3, 2, '#fc786c');
    box(19, 15, 3, 2, '#fc786c');
    grin(g, 15, 16);
  }

  function robot(g) {
    const { oval, box, round, line, path } = g;
    box(14, 5, 3, 5, '#62799a');
    oval(15, 4, 2, 2, '#ff5d70');
    box(14, 3, 2, 1, '#fff4af');
    round(8, 24, 16, 8, 3, '#677699');
    box(11, 26, 10, 3, '#dadff2');
    box(13, 27, 6, 1, '#38c4cd');
    round(2, 13, 28, 8, 2, '#55638e');
    box(2, 14, 2, 4, '#7ce4ea');
    box(28, 14, 2, 4, '#7ce4ea');
    round(4, 8, 24, 18, 4, '#7789af');
    round(4, 8, 23, 16, 4, '#d7e8f7');
    box(8, 8, 15, 2, '#f4feff');
    round(6, 11, 20, 12, 3, '#839dbc');
    round(6, 11, 20, 11, 3, '#272543');
    box(9, 12, 13, 1, '#424468');
    line(7, 14, 9, 12, '#424468');
    for (const x of [10, 19]) {
      box(x, 14, 3, 4, '#5cf9df');
      box(x, 14, 2, 1, '#dbffff');
    }
    path([13, 18, 14, 19, 17, 19, 18, 18], '#5cf9df');
    box(8, 19, 3, 1, '#ef80bb');
    box(21, 19, 3, 1, '#ef80bb');
  }

  function toast(g) {
    const { round, box, polygon, dot, path } = g;
    round(6, 11, 20, 17, 3, '#a65137');
    round(3, 5, 26, 12, 5, '#b75e36');
    round(6, 10, 19, 16, 3, '#ec8941');
    round(3, 5, 25, 10, 5, '#ec8941');
    round(8, 10, 15, 14, 2, '#ffe4a3');
    round(5, 7, 21, 8, 4, '#ffe4a3');
    box(9, 7, 12, 1, '#fff6c2');
    box(8, 13, 1, 9, '#fff6c2');
    for (const [x, y] of [[8, 11], [10, 13], [11, 21], [21, 11], [18, 22], [15, 15], [23, 12]]) {
      dot(x, y, '#eab576');
    }
    polygon([10, 9, 15, 7, 20, 9, 20, 11, 15, 13, 10, 11], '#e79436');
    polygon([10, 9, 15, 7, 20, 9, 15, 11], '#ffdc39');
    path([11, 9, 15, 8, 17, 8], '#fff888');
    eye(g, 10, 15, 4);
    eye(g, 18, 15, 4);
    box(8, 19, 3, 2, '#ffa182');
    box(20, 19, 3, 2, '#ffa182');
    path([13, 19, 14, 20, 16, 20, 17, 19], ink);
  }

  function bunny(g) {
    const { oval, box, round, polygon, line } = g;
    oval(16, 29, 8, 5, '#e2ccf2');
    round(7, 3, 7, 16, 3, '#fff4fa');
    round(9, 5, 3, 9, 1, '#ff9eba');
    polygon([17, 15, 19, 7, 22, 3, 25, 3, 27, 6, 22, 16], '#e2ccf2');
    polygon([17, 14, 19, 7, 22, 3, 25, 3, 26, 5, 21, 16], '#fff4fa');
    line(20, 12, 23, 6, '#ff9eba', 2);
    oval(15.5, 20, 11.5, 8, '#dbbee7');
    oval(15.5, 19, 11.5, 7, '#fff4fa');
    box(9, 14, 11, 1, white);
    eye(g, 9, 17);
    eye(g, 19, 17);
    blush(g, 15, 21, 8, '#ffa4c3');
    box(14, 20, 3, 1, '#b45d81');
    box(15, 21, 1, 2, '#9c4a71');
    box(13, 23, 2, 1, ink);
    box(16, 23, 2, 1, ink);
    // Folded ribbon.
    polygon([20, 10, 24, 12, 28, 10, 28, 15, 24, 14, 20, 15], '#9b3b76');
    box(21, 11, 2, 3, '#f85e95');
    box(26, 11, 2, 3, '#f85e95');
    box(23, 12, 3, 2, '#ff8eaf');
  }

  function skull(g) {
    const { oval, box, round, path, dot } = g;
    round(7, 24, 18, 8, 3, '#463060');
    box(10, 26, 11, 2, '#e2669e');
    round(9, 17, 14, 11, 2, '#b6b0d7');
    round(9, 17, 13, 9, 2, '#fff6e3');
    oval(15.5, 14, 11.5, 10, '#beb8da');
    oval(15, 13, 10, 9, '#fff6e3');
    round(5, 13, 21, 9, 3, '#fff6e3');
    path([7, 11, 10, 7, 14, 6], white, 2);
    path([19, 5, 17, 8, 19, 9, 17, 11], '#a6a0c1');
    for (const x of [10, 21]) {
      oval(x, 16, 3, 3, ink);
      box(x - 2, 14, 5, 4, ink);
      dot(x, 17, '#66518d');
    }
    g.star(10, 15, 1, '#d0fff2');
    box(20, 15, 2, 2, '#ffbde0');
    box(15, 19, 2, 2, '#453056');
    box(14, 20, 4, 1, '#453056');
    for (const x of [12, 15, 18]) box(x, 23, 1, 4, '#61486e');
    box(6, 20, 4, 1, '#ffa9b1');
    box(21, 20, 4, 1, '#ffa9b1');
  }

  function bird(g) {
    const { oval, box, polygon, path } = g;
    polygon([10, 14, 8, 7, 13, 9, 13, 4, 18, 9, 17, 5, 21, 9, 21, 13], '#1692bd');
    polygon([10, 22, 2, 17, 3, 23, 9, 26], '#137aac');
    oval(15, 20, 10, 9, '#2286bc');
    oval(15, 18, 10, 9, '#43cddb');
    oval(17, 15, 9, 7, '#43cddb');
    path([10, 13, 13, 10, 18, 9], '#9ffcec', 2);
    oval(18, 22, 7, 6, '#ecffe5');
    oval(10, 21, 5, 4, '#187eb0');
    polygon([5, 18, 11, 18, 14, 22, 10, 21, 12, 24, 6, 22], '#35b5d7');
    oval(19, 15, 4, 4, '#fffce1');
    oval(20, 15, 2, 3, ink);
    box(19, 13, 2, 2, white);
    box(13, 18, 4, 2, '#ff8a95');
    polygon([24, 15, 27, 15, 30, 17, 27, 20, 24, 20], '#e7753a');
    polygon([24, 15, 27, 15, 30, 17, 24, 17], '#ffce47');
    box(24, 18, 5, 1, '#7c4243');
  }

  function mushroom(g) {
    const { oval, box, round, polygon, line } = g;
    polygon([6, 25, 9, 27, 9, 23, 14, 28, 22, 24, 21, 28, 26, 25, 23, 30, 8, 30], '#32a372');
    round(8, 13, 16, 15, 5, '#e1a375');
    round(9, 14, 13, 13, 4, '#fff0c1');
    oval(15.5, 15, 13.5, 4, '#833b4b');
    for (let x = 4; x < 28; x += 3) line(15, 13, x, 18, '#cd7161');
    box(9, 17, 13, 4, '#ffd89f');
    box(9, 19, 13, 3, '#fff0c1');
    oval(15.5, 14, 13.5, 3, '#b63855');
    round(4, 6, 24, 10, 5, '#de3d51');
    oval(15, 11, 10, 7, '#ff5d54');
    oval(15, 13, 12, 3, '#ff5d54');
    oval(11, 8, 3, 2, '#fff7d7');
    oval(20, 11, 3, 3, '#fff7d7');
    oval(5, 13, 2, 1, '#ffdea7');
    box(14, 14, 3, 1, '#ffdea7');
    box(25, 13, 2, 2, '#ffdea7');
    eye(g, 11, 20, 4);
    eye(g, 18, 20, 4);
    box(9, 23, 2, 1, '#ff9d86');
    box(21, 23, 2, 1, '#ff9d86');
    box(15, 23, 2, 1, ink);
  }

  function planet(g) {
    const { oval, box, line, dot, path } = g;
    // The amber ring crosses in front of the sphere only on its near side.
    const orbit = front => {
      for (let x = 1; x <= 30; x++) {
        const offset = (x - 15.5) / 14.5;
        const y = Math.round(15.5 - offset * 5 + (front ? 1 : -1) * 5 * Math.sqrt(1 - offset * offset));
        box(x, y, 1, 3, '#b96b52');
        box(x, y, 1, 2, '#ffbe50');
        if (front) dot(x, y, '#fff3a9');
      }
    };
    orbit(false);
    oval(15.5, 15.5, 10.5, 10.5, '#6844bd');
    oval(15, 14, 10, 9, '#9669e6');
    oval(14, 13, 8, 7, '#ac8cfa');
    path([7, 11, 12, 10, 20, 7], '#8adbf6', 2);
    line(9, 9, 15, 6, '#eadbff', 2);
    line(14, 24, 21, 22, '#e58ce5');
    eye(g, 9, 13, 4);
    eye(g, 18, 11, 4);
    box(7, 17, 3, 1, '#ffafce');
    box(21, 15, 3, 1, '#ffafce');
    path([13, 16, 14, 17, 16, 16, 17, 15], ink);
    orbit(true);
    g.star(6, 6, 2, '#fff8ce');
    g.star(25, 24, 1, '#faffc9');
  }

  function dog(g) {
    const { oval, box, polygon, round, path } = g;
    oval(16, 29, 8, 6, '#da8c46');
    box(9, 26, 14, 3, '#ed565d');
    box(14, 28, 4, 3, '#ffdf64');
    round(5, 7, 22, 20, 8, '#d78a45');
    round(5, 7, 21, 18, 7, '#ffbf68');
    polygon([12, 7, 17, 7, 16, 11, 18, 17, 12, 18, 14, 12], '#fff0bd');
    oval(21, 15, 5, 6, '#ce783e');
    oval(15.5, 22, 8.5, 4, '#fff0bd');
    oval(13, 20, 4, 3, '#fff0bd');
    oval(18, 20, 4, 3, '#fff0bd');
    for (const dir of [-1, 1]) {
      const x = n => dir === -1 ? n : 31 - n;
      polygon([x(4), 9, x(8), 6, x(11), 7, x(8), 17, x(5), 21, x(2), 19, x(2), 13], '#754051');
      polygon([x(4), 9, x(8), 6, x(10), 7, x(7), 16, x(5), 19, x(3), 18, x(3), 12], '#a4553f');
      path([x(4), 12, x(6), 9, x(8), 8], '#e38f54');
    }
    eye(g, 9, 14);
    eye(g, 20, 14);
    box(13, 18, 6, 2, ink);
    box(14, 20, 4, 1, ink);
    box(14, 18, 2, 1, '#726277');
    round(13, 21, 6, 6, 2, ink);
    round(14, 22, 4, 4, 1, '#fa7286');
    box(16, 22, 1, 2, '#cd496e');
    path([10, 21, 11, 22, 13, 22, 15, 20, 16, 20, 18, 22, 20, 22, 21, 21], ink);
  }

  function bat(g) {
    const { oval, box, polygon, path, round } = g;
    for (const side of [-1, 1]) {
      const x = n => side === -1 ? n : 31 - n;
      polygon([x(12), 21, x(6), 18, x(1), 18, x(3), 21, x(3), 25, x(6), 24,
        x(9), 27, x(11), 26, x(14), 30], '#4c326f');
      path([x(4), 20, x(7), 21, x(9), 24], '#9164bc');
      polygon([x(6), 15, x(5), 4, x(8), 5, x(14), 10], '#533479');
      polygon([x(7), 12, x(7), 6, x(11), 10], '#fa83bd');
    }
    oval(15.5, 17, 10.5, 9, '#523781');
    oval(15.5, 16, 9.5, 8, '#966bcd');
    oval(15.5, 19, 7.5, 5, '#c28af0');
    path([6, 16, 6, 12, 10, 8, 14, 7, 18, 7, 22, 9, 24, 12, 24, 16], ink, 2);
    path([7, 11, 11, 8, 19, 8, 24, 12], '#ff80c3');
    for (const x of [3, 23]) {
      round(x, 13, 6, 9, 2, ink);
      round(x + 1, 14, 4, 7, 1, '#e14e97');
      box(x + 1, 15, 2, 4, '#ffacd5');
    }
    happy(g, 10, 15);
    happy(g, 18, 15);
    box(12, 19, 8, 2, ink);
    box(13, 21, 6, 2, ink);
    for (const x of [13, 17]) {
      box(x, 20, 2, 2, white);
      box(x, 22, 1, 1, white);
    }
    box(15, 22, 2, 1, '#ff7c9f');
  }

  function diskette(g) {
    const { box, polygon, path, dot } = g;
    polygon([5, 5, 23, 5, 27, 9, 27, 26, 26, 27, 5, 27, 4, 26, 4, 6], '#503b9a');
    polygon([5, 5, 23, 5, 26, 8, 26, 25, 5, 25, 4, 24, 4, 6], '#836af0');
    box(5, 6, 2, 15, '#ab98ff');
    box(8, 5, 15, 9, '#483775');
    box(10, 5, 12, 8, '#bfc8e3');
    box(10, 5, 2, 7, '#f0efff');
    box(17, 6, 4, 6, '#372d59');
    box(8, 15, 16, 12, ink);
    box(9, 16, 14, 11, '#fff1db');
    box(9, 16, 14, 1, '#ffa991');
    box(9, 25, 14, 2, '#ff849a');
    eye(g, 11, 18, 4);
    eye(g, 18, 18, 4);
    path([14, 22, 15, 23, 16, 23, 17, 22], ink);
    box(9, 22, 3, 1, '#ff98a1');
    box(20, 22, 3, 1, '#ff98a1');
    box(5, 22, 2, 2, ink);
    box(25, 22, 2, 2, ink);
    dot(25, 10, '#d0baff');
  }

  function peach(g) {
    const { oval, box, polygon, path, line } = g;
    polygon([15, 11, 16, 7, 20, 4, 26, 4, 24, 8, 20, 10], '#198463');
    polygon([16, 9, 20, 5, 25, 4, 23, 7, 20, 8], '#64dd78');
    line(16, 10, 13, 5, '#814a3e', 2);
    polygon([4, 17, 6, 13, 22, 12, 27, 17, 25, 23, 17, 28, 14, 28, 7, 24], '#e35970');
    oval(11, 17, 8, 8, '#ff8b79');
    oval(20, 17, 8, 8, '#ee5e72');
    oval(20, 16, 7, 7, '#ff9778');
    oval(12, 16, 8, 7, '#ffae7e');
    polygon([6, 19, 24, 18, 24, 22, 17, 27, 14, 26], '#ff8b79');
    path([16, 10, 17, 12, 17, 14], '#e05b68');
    path([6, 14, 8, 12, 11, 11], '#ffddb1', 2);
    box(22, 12, 2, 1, '#ffcd9c');
    eye(g, 9, 16);
    path([21, 16, 18, 18, 22, 19], ink, 2);
    blush(g, 15, 21, 7, '#f35779');
    path([14, 19, 16, 20, 14, 21, 16, 22, 14, 23], '#6b2d49');
  }

  function snail(g) {
    const { oval, box, line, path, polygon } = g;
    polygon([2, 23, 7, 23, 15, 19, 22, 19, 25, 24, 23, 27, 9, 27, 5, 26], '#e98b47');
    oval(15, 24, 10, 2, '#ffcd66');
    for (const [x, end] of [[19, 18], [25, 27]]) {
      line(x, 17, end, 10, '#ef9941', 2);
      line(x, 17, end, 10, '#ffdc72');
      oval(end, 10, 3, 3, '#ffda73');
      oval(end, 10, 2, 2, '#fff7ce');
      eye(g, end - 1, 8, 4);
    }
    oval(22, 19, 6, 6, '#ffbc55');
    oval(22, 18, 6, 5, '#ffdf79');
    box(17, 17, 3, 2, '#ff8c76');
    box(26, 17, 2, 2, '#ff8c76');
    path([20, 17, 21, 19, 23, 19, 25, 17], ink);
    oval(10, 17, 8, 8, '#254769');
    oval(10, 17, 7, 7, '#37b8b2');
    oval(9, 16, 6, 6, '#89f1dc');
    path([5, 19, 5, 15, 8, 12, 12, 12, 15, 15, 15, 19, 12, 22, 9, 22,
      7, 20, 7, 17, 9, 15, 11, 15, 12, 16, 12, 18, 10, 18], '#34799b', 2);
    box(6, 12, 2, 2, '#dcfff0');
  }

  function shark(g) {
    const { oval, box, polygon, path, line } = g;
    polygon([9, 13, 10, 9, 8, 4, 12, 5, 19, 12], '#4275bb');
    polygon([11, 11, 9, 5, 15, 9, 17, 11], '#69beee');
    polygon([7, 19, 1, 14, 2, 20, 1, 26, 9, 23], '#538bce');
    oval(16, 18, 12, 8, '#3e79bd');
    polygon([5, 18, 8, 13, 13, 10, 20, 10, 25, 13, 29, 17, 29, 19, 25, 22,
      16, 25, 9, 24], '#71c9f5');
    polygon([8, 21, 16, 18, 28, 18, 28, 22, 24, 25, 18, 27, 12, 25], '#effcff');
    polygon([13, 19, 28, 19, 24, 23, 20, 25, 17, 24], '#472842');
    polygon([14, 19, 17, 19, 16, 21], white);
    polygon([19, 19, 22, 19, 20, 21], white);
    polygon([24, 19, 26, 19, 25, 21], white);
    polygon([18, 24, 19, 22, 21, 24], white);
    polygon([22, 23, 23, 22, 24, 23], white);
    for (let x = 8; x < 13; x += 2) line(x, 16, x - 1, 19, '#3266a1');
    eye(g, 17, 13, 4);
    box(14, 17, 4, 1, '#f593be');
    box(26, 16, 2, 1, '#2b4d80');
    path([8, 21, 6, 25, 11, 23], '#4278ba', 2);
    line(13, 11, 19, 11, '#b6f5ff');
  }

  function wizard(g) {
    const { oval, box, polygon, path, round } = g;
    round(7, 14, 18, 14, 5, '#6146a8');
    polygon([7, 19, 9, 25, 11, 24, 12, 28, 14, 27, 16, 30, 21, 27, 21, 25, 23, 25, 25, 17], '#b1b8e3');
    polygon([8, 18, 10, 24, 11, 22, 14, 26, 15, 25, 17, 28, 20, 24, 21, 24, 23, 19], '#f3edff');
    oval(15.5, 17, 8.5, 5, '#302445');
    box(11, 17, 2, 4, '#ffde71');
    box(18, 17, 2, 4, '#ffde71');
    box(11, 17, 2, 1, white);
    box(18, 17, 2, 1, white);
    polygon([5, 14, 11, 6, 17, 3, 24, 4, 21, 7, 25, 14], '#523898');
    polygon([6, 13, 12, 6, 17, 3, 23, 4, 18, 7, 19, 13], '#8160e2');
    path([9, 10, 14, 5, 20, 4], '#b697ff');
    box(8, 11, 15, 3, '#ffb841');
    round(3, 13, 26, 4, 2, '#39286d');
    round(4, 13, 23, 2, 1, '#9878f0');
    box(6, 13, 6, 1, '#cfb1ff');
    box(15, 11, 4, 3, '#46336e');
    box(16, 11, 2, 2, '#5cf4dc');
    g.star(16, 8, 2, '#fff6a2');
    g.star(26, 9, 1, '#fff9bd');
  }

  function alien(g) {
    const { oval, box, polygon, path, line } = g;
    oval(15.5, 28, 9.5, 4, '#7285b4');
    oval(15.5, 26, 9.5, 3, '#d1f6f7');
    box(12, 27, 7, 2, '#2d587b');
    box(14, 27, 3, 2, '#fa75b0');
    for (const [x, tip] of [[11, 8], [19, 23]]) {
      line(x, 10, tip, 5, '#57c871', 2);
      oval(tip, 5, 2, 2, '#70ff96');
      box(tip - 1, 4, 2, 1, white);
    }
    oval(15.5, 15, 11.5, 8, '#46b874');
    polygon([4, 15, 27, 15, 26, 19, 20, 25, 17, 26, 14, 26, 11, 25, 5, 19], '#46b874');
    oval(15, 14, 10, 7, '#88f779');
    polygon([5, 15, 25, 15, 24, 19, 19, 24, 14, 25, 7, 20], '#88f779');
    path([8, 12, 11, 10, 16, 9], '#c6ffad', 2);
    for (const side of [1, -1]) {
      const x = n => side === 1 ? n : 31 - n;
      polygon([x(7), 13, x(10), 13, x(13), 16, x(13), 19, x(10), 19, x(7), 16], ink);
      box(x(9), 14, 2, 2, '#f0ffeb');
      box(x(11), 17, 1, 1, '#8e6eac');
    }
    box(8, 20, 3, 1, '#60c6a9');
    box(20, 20, 3, 1, '#60c6a9');
    path([13, 21, 14, 22, 16, 22, 18, 20], ink);
  }

  function flame(g) {
    const { oval, box, polygon, path } = g;
    polygon([4, 19, 6, 11, 9, 14, 14, 8, 14, 3, 19, 6, 22, 14, 25, 10, 28, 18,
      26, 24, 22, 27, 16, 29, 10, 28, 6, 24], '#ee4553');
    polygon([6, 19, 8, 14, 9, 16, 15, 9, 15, 5, 19, 10, 21, 17, 25, 13,
      26, 19, 24, 24, 19, 27, 12, 27, 8, 24], '#ff8536');
    oval(15.5, 21, 8.5, 6, '#ffcb47');
    polygon([9, 21, 9, 17, 12, 18, 16, 11, 18, 14, 18, 18, 21, 15, 23, 20], '#ffcb47');
    oval(15.5, 23, 5.5, 4, '#fff494');
    happy(g, 10, 17);
    happy(g, 18, 17);
    box(8, 20, 3, 2, '#ff8361');
    box(21, 20, 3, 2, '#ff8361');
    grin(g, 15, 20);
    path([13, 26, 15, 27, 18, 26], '#fffedd');
    box(9, 7, 2, 3, '#ffad38');
    box(23, 6, 1, 2, '#ff7e45');
  }

  const characters = [frog, ghost, cat, flower, robot, toast, bunny, skull, bird, mushroom,
    planet, dog, bat, diskette, peach, snail, shark, wizard, alien, flame];

  function avatar(id) {
    if (!Number.isInteger(id) || id < 1 || id > characters.length) id = 1;
    if (cache.has(id)) return cache.get(id);
    const art = grid(32, 32), card = grid(32, 32);
    const [top, bottom] = backdrops[id - 1];
    card.gradient([[0, top], [31, bottom]]);
    card.star(5, 9, 1, mix(top, white, 0.8));
    card.star(26, 6, 1, mix(top, white, 0.8));
    card.box(3, 22, 2, 2, mix(top, white, 0.45));
    card.dot(24, 3, white);
    characters[id - 1](art);
    const shadow = mix(ink, bottom, 0.68);
    for (let layer = 0; layer < 3; layer++) {
      for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          const pixel = art.get(x, y);
          if (!pixel) continue;
          if (layer === 0) card.box(x - 1, y + 1, 4, 3, shadow);
          if (layer === 1) card.box(x - 1, y - 1, 3, 3, ink);
          if (layer === 2) card.dot(x, y, pixel);
        }
      }
    }
    cache.set(id, card.png());
    return cache.get(id);
  }

  function toadstool(g, x, y, r, cap) {
    const { oval, box, line, round, path } = g;
    const [rim, shade, main, light] = cap;
    const d = n => Math.round(n * r / 30);
    const cy = y - d(25);
    // Underside of the cap and the radiating gills.
    oval(x, cy, r, d(8), '#391e47');
    oval(x, cy, r - 1, d(6), '#993959');
    for (let i = -26; i <= 26; i += 4) {
      line(x, cy - d(4), x + d(i), cy + d(6 - Math.floor(i * i / 180)), '#fda178');
    }
    round(x - d(13), cy - 1, d(26), d(27), d(9), '#57345b');
    round(x - d(12), cy, d(24), d(25), d(8), '#d88579');
    round(x - d(11), cy - 1, d(21), d(24), d(8), '#ffd59f');
    oval(x - d(3), cy + d(13), d(8), d(10), '#ffefbf');
    box(x - d(9), cy + d(4), d(19), d(3), '#f2ac79');
    if (r >= 22) {
      eye(g, x - 8, cy + 10, 6, 4);
      eye(g, x + 5, cy + 10, 6, 4);
      blush(g, x, cy + 15, 9);
      path([x - 3, cy + 15, x - 2, cy + 17, x + 1, cy + 17, x + 2, cy + 15], '#6b304a', 2);
    } else if (r >= 11) {
      box(x - 3, cy + d(12), 2, 3, ink);
      box(x + 2, cy + d(12), 2, 3, ink);
      box(x, cy + d(19), 1, 1, ink);
    }
    // Draw the dome from back to front so it overlaps the stem.
    oval(x, cy - d(9), d(24), d(16), rim);
    oval(x, cy - d(4), d(28), d(11), rim);
    oval(x, cy - d(1), r, d(5), rim);
    oval(x, cy - d(9), d(23), d(15), shade);
    oval(x, cy - d(5), d(27), d(10), shade);
    oval(x, cy - d(2), r - 1, d(5), shade);
    oval(x - d(2), cy - d(10), d(20), d(13), main);
    oval(x - d(2), cy - d(6), d(24), d(8), main);
    oval(x - d(3), cy - d(4), d(25), d(5), main);
    path([x - d(21), cy - d(12), x - d(14), cy - d(19), x - d(7), cy - d(22),
      x + d(2), cy - d(22)], light, r > 20 ? 2 : 1);
    for (const [dx, dy, size] of [[-21, -6, 4], [-10, -15, 5], [-4, -5, 3],
      [5, -20, 3], [12, -9, 6], [23, -4, 2]]) {
      oval(x + d(dx), cy + d(dy), d(size), d(size * 0.76), '#ffe5ae');
      if (r > 20) oval(x + d(dx) - 1, cy + d(dy) - 1, d(size * 0.65), d(size * 0.44), '#fff9dc');
    }
  }

  function nature(g, pick, variant) {
    const { oval, box, dot, line, polygon, path } = g;
    const caps = [
      ['#661e48', '#bd314f', '#ff5758', '#ffab79'],
      ['#43285d', '#754cbd', '#ca68f8', '#f7adff'],
      ['#7e3343', '#d06536', '#ff9e38', '#ffe87b'],
      ['#182d73', '#2c65ae', '#46c9df', '#c4f6ed']
    ];
    g.gradient([[0, '#142553'], [32, '#31748e'], [57, '#8ee5ba'], [79, '#3ba887']]);
    g.halo(99, 44, 75, '#fffda7', 0.72);
    for (let x = -6; x < 198; x += 6 + pick(10)) {
      const shade = Math.abs(98 - x) < 33 ? '#77ccac' : '#448d91';
      const w = 3 + pick(6), bend = pick(14) - 7;
      polygon([x, 0, x + w, 0, x + bend + w, 59, x + bend, 59], shade);
      line(x + bend, 31, x - 16, 4, shade, 2);
      for (let i = 0; i < 3; i++) oval(x + pick(14), pick(17), 9, 7, '#215478');
    }
    for (const x of [51, 77, 90, 138, 158]) {
      for (let y = 0; y < 59; y++) {
        const start = x - Math.round(y * 0.46);
        for (let i = 0; i < 8; i++) {
          dot(start + i, y, mix(g.get(start + i, y), '#a5ffca', 0.2 * (1 - i / 8)));
        }
      }
    }
    for (const dir of [-1, 1]) {
      const at = n => dir < 0 ? n : 195 - n;
      for (const x of [0, 27, 44]) {
        const w = 4 + pick(6);
        polygon([at(x), 0, at(x + w * 2), 0, at(x + w), 36,
          at(x + w + 3), 54, at(x + w + 14), 63, at(x - 4), 63], '#183559');
        path([at(x + w * 2), 0, at(x + w), 36, at(x + w + 3), 54, at(x + w + 13), 61], '#276170');
        line(at(x + w - 3), 22, at(x + w - 4), 52, '#102444', 2);
        line(at(x + w), 35, at(x + 22), 17, '#183559', 3);
      }
      for (let i = 0; i < 19; i++) {
        const x = pick(79);
        const y = 16 - Math.floor(x * 0.2) + pick(7);
        oval(at(x), y, 13, 8, '#27736d');
        oval(at(x), y - 3, 13, 9, '#15455b');
        oval(at(x), y - 7, 14, 10, '#112746');
      }
      for (const x of [12, 36, 58, 68]) {
        const h = 16 + pick(20);
        line(at(x), 0, at(x), h, '#143a4f');
        for (let y = 6; y < h; y += 5) {
          const off = y % 2 ? 3 : -3;
          polygon([at(x), y, at(x + off), y, at(x + off), y + 3], '#4bc18a');
        }
      }
    }
    for (let x = 0; x < 200; x += 4) {
      const y = 59 - Math.round(Math.abs(x - 98) / 8) + pick(7);
      oval(x, y, 5 + pick(5), 6, '#2e847a');
      oval(x, y + 2, 7, 6, '#195168');
    }
    g.gradient([[59, '#55bd8c'], [68, '#247a71'], [79, '#123555']]);
    oval(98, 63, 54, 7, '#71c782');
    oval(98, 66, 39, 5, '#308065');
    for (let i = 0; i < 80; i++) {
      box(pick(196), 60 + pick(20), 1 + pick(6), 1, ['#80e190', '#17465b', '#44a47c'][pick(3)]);
    }
    toadstool(g, 57, 64, 13, caps[(variant + 2) % 4]);
    toadstool(g, 140, 62, 16, caps[(variant + 1) % 4]);
    toadstool(g, 98, 66, 32, caps[variant]);
    toadstool(g, 72, 70, 9, caps[(variant + 1) % 4]);
    toadstool(g, 157, 69, 10, caps[variant]);
    for (let i = 0; i < 56; i++) {
      const x = pick(196), y = pick(75);
      if (x > 64 && x < 132 && y > 11 && y < 68) continue;
      g.halo(x, y, pick(5) + 3, '#d4ff58', 0.5);
      dot(x, y, '#fcffbe');
      if (i % 5 === 0) g.star(x, y, 1, '#ffffbc');
    }
    for (let i = 0; i < 76; i++) {
      const x = pick(196), y = 78 - Math.max(0, Math.round((Math.abs(x - 98) - 50) * 0.25)) + pick(7);
      const bend = pick(17) - 8, h = pick(10) + 4;
      polygon([x, 79, x, y, x + bend, y - h, x + 4, y - 2, x + 5, 79], '#122b47');
      if (i % 3 === 0) line(x + bend, y - h, x + 2, y + 1, '#28615c');
    }
    for (const [x, y] of [[13, 57], [40, 67], [84, 71], [133, 69], [171, 59], [184, 60]]) {
      g.halo(x, y, 6, '#ffb755', 0.5);
      g.star(x, y, 2, '#ffc276');
      dot(x, y, '#fff9b9');
    }
    glint(g, 76, 26, 3, '#fffca1');
    glint(g, 127, 34, 2, '#ffe2cd');
  }

  function skyline(g, pick, base, inset = 0) {
    const { box, line, dot } = g;
    for (let layer = 0; layer < 3; layer++) {
      const shade = ['#493279', '#272357', '#14183d'][layer];
      const trim = ['#8c56ad', '#434488', '#363369'][layer];
      for (let x = -4; x < 196;) {
        const w = 6 + pick(12);
        const height = Math.max(4, 11 + pick(26) + inset - layer * 6);
        const y = base - height;
        box(x, y, w, height, shade);
        box(x, y, w, 1, trim);
        box(x + w - 3, y, 3, height, mix(shade, trim, 0.4));
        if (height > 18 && pick(2) === 0) {
          box(x + 2, y - 3, w - 5, 3, shade);
          line(x + 4, y - 9, x + 4, y - 3, trim);
          dot(x + 4, y - 9, '#ff7899');
        }
        for (let py = y + 3; py <= base - 2; py += 4) {
          for (let px = x + 2; px <= x + w - 3; px += 4) {
            if (pick(4)) {
              const light = [trim, trim, '#e78ac0', '#79d8f6', '#ffbc98'][pick(5)];
              box(px, py, 2, pick(2) + 1, light);
            }
          }
        }
        x += w + pick(3);
      }
    }
  }

  function heart(g, x, y, c) {
    g.polygon([x - 3, y - 2, x - 1, y - 2, x, y - 1, x + 1, y - 2, x + 3, y - 2,
      x + 4, y - 1, x + 4, y + 1, x, y + 5, x - 4, y + 1, x - 4, y - 1], c);
    g.box(x - 2, y - 1, 2, 1, '#fff0e2');
  }

  function signal(g, pick, variant) {
    const { round, box, line, dot, oval, path, polygon } = g;
    const [shell, accent, screen] = [
      ['#b2dcfa', '#6290d3', '#5bfabd'], ['#ffb8cb', '#c066aa', '#ffe375'],
      ['#c5adfd', '#8667b8', '#79ecff'], ['#87e2d6', '#4b8cb5', '#fc9abe']
    ][variant];
    g.gradient([[0, '#10102d'], [18, '#2b205d'], [42, '#a44ba0'], [63, '#fb879c'], [79, '#423678']]);
    stars(g, pick, 90, 35);
    g.halo(142, 25, 30, '#ef7fcb', 0.44);
    oval(142, 25, 13, 13, '#ffdcc8');
    for (let y = 24; y < 39; y += 3) box(128, y, 29, 1, '#df74ae');
    skyline(g, pick, 65, 6);
    // Neon shop signs and transmission masts above the wet rooftops.
    for (const [x, y, color] of [[4, 29, '#ff67aa'], [34, 41, '#76ffff'], [158, 39, '#ff79ae'], [180, 25, '#8aeeff']]) {
      g.halo(x + 4, y + 8, 15, color, 0.24);
      round(x, y, 9, 17, 1, color);
      box(x + 1, y + 1, 7, 15, '#352360');
      for (let j = 0; j < 3; j++) box(x + 3, y + 3 + j * 4, 3, 2, color);
    }
    for (let i = 0; i < 80; i++) {
      const x = pick(196), y = pick(58), n = 1 + pick(5);
      line(x, y, x - Math.round(n / 2), y + n, mix(g.get(x, y), '#9feaff', 0.32));
    }
    for (const dir of [-1, 1]) {
      const at = x => dir > 0 ? x : 195 - x;
      box(at(23), 10, 4, 55, '#17142f');
      for (const y of [14, 21]) {
        line(at(14), y, at(33), y, '#17142f', 2);
        path([at(0), y - 4, at(8), y, at(14), y, at(33), y, at(48), y + 6, at(62), y + 8], '#15152b');
        box(at(17), y - 2, 2, 2, '#4d477e');
        box(at(31), y - 2, 2, 2, '#4d477e');
      }
    }
    g.gradient([[64, '#4c4a99'], [67, '#211e50'], [79, '#16193a']]);
    for (let i = 0; i < 88; i++) {
      const x = pick(196), y = 65 + pick(15);
      const color = x < 32 || (x > 145 && x < 172) ? '#f470ae' : '#58cfff';
      box(x, y, pick(12) + 1, 1, mix(g.get(x, y), color, pick(6) * 0.11));
    }
    oval(98, 70, 49, 4, '#171737');
    path([126, 62, 135, 62, 141, 68, 154, 68, 158, 65, 171, 65], '#0d0e25', 2);
    // Two rabbit ears and an expanding pair of radio waves.
    for (const dir of [-1, 1]) {
      const at = n => 96 + dir * n;
      line(96, 25, at(16), 8, '#22193d', 3);
      line(96, 24, at(16), 7, shell);
      oval(at(16), 7, 2, 2, '#fa7eab');
      dot(at(16), 6, white);
      for (const n of [0, 7]) {
        const x = at(29 + n);
        path([x, 6, x + 3 * dir, 8, x + 5 * dir, 13, x + 5 * dir, 17,
          x + 3 * dir, 21, x, 23], screen, 2);
      }
    }
    oval(96, 24, 11, 5, ink);
    round(70, 62, 11, 8, 2, '#0f1028');
    round(112, 62, 11, 8, 2, '#0f1028');
    round(60, 22, 75, 45, 7, '#14122d');
    round(62, 23, 71, 42, 6, '#47457d');
    round(62, 23, 66, 40, 6, accent);
    round(62, 23, 65, 38, 6, shell);
    path([64, 32, 64, 28, 67, 25, 115, 25], '#eef8ff');
    for (let y = 32; y < 58; y += 4) box(129, y, 3, 2, '#26244b');
    round(66, 27, 47, 32, 5, accent);
    round(67, 28, 45, 30, 5, '#251e46');
    round(69, 30, 41, 26, 4, '#0d2439');
    g.halo(89, 43, 19, screen, 0.27);
    for (let y = 32; y < 55; y += 2) box(72, y, 35, 1, mix('#0b2031', screen, 0.16));
    polygon([71, 34, 74, 31, 83, 31, 71, 42], mix('#17273c', screen, 0.33));
    for (const x of [78, 96]) {
      round(x, 37, 5, 9, 1, screen);
      box(x + 1, 38, 2, 2, '#f4ffff');
      box(x - 3, 47, 4, 2, '#ff84b5');
    }
    path([84, 46, 86, 49, 91, 49, 93, 46], screen, 2);
    for (const y of [34, 45]) {
      oval(119, y, 4, 4, '#403b68');
      oval(119, y - 1, 3, 3, accent);
      line(118, y - 3, 120, y, white);
    }
    for (let y = 52; y < 58; y += 2) box(116, y, 7, 1, '#513565');
    box(115, 29, 3, 1, '#ff5c83');
    heart(g, 150, 17, '#ff5d9d');
    glint(g, 63, 30, 3, '#d7fbff');
    glint(g, 131, 57, 2);
    glint(g, 34, 10, 2);
  }

  function steam(g, x, y, height) {
    for (let i = 0; i < height; i++) {
      const px = x + Math.round(2 * Math.sin(i * 0.48));
      const fade = 0.85 - i / height * 0.66;
      g.box(px, y - i, i > height / 2 ? 1 : 2, 1, mix(g.get(px, y - i), '#fff4da', fade));
    }
  }

  function toaster(g, color) {
    const { round, box, line, path, polygon, oval } = g;
    // Popping toast and a melting pat of butter.
    round(75, 17, 46, 34, 5, '#662d42');
    round(70, 9, 56, 22, 10, '#662d42');
    round(77, 18, 42, 30, 5, '#e47b40');
    round(72, 11, 52, 18, 8, '#e47b40');
    box(81, 19, 34, 25, '#ffe29b');
    round(76, 14, 44, 13, 6, '#ffe29b');
    path([78, 21, 79, 18, 83, 15, 110, 15], '#fff0be', 2);
    for (const [x, y] of [[81, 20], [85, 23], [86, 37], [90, 19], [107, 18], [112, 22], [106, 36]]) {
      box(x, y, 2, 2, '#f9ba6c');
    }
    polygon([89, 17, 97, 13, 106, 16, 106, 21, 99, 24, 89, 21], '#e69433');
    polygon([89, 17, 97, 13, 106, 16, 99, 20], '#ffe65b');
    path([90, 17, 97, 14, 103, 16], '#fff8a0');
    box(103, 19, 3, 6, '#ffd145');
    eye(g, 87, 26, 7, 4);
    eye(g, 105, 26, 7, 4);
    blush(g, 98, 33, 13);
    path([94, 32, 96, 35, 99, 35, 101, 32], ink, 2);
    // Enamel body, chrome lip, lever and timer.
    box(73, 63, 11, 5, ink);
    box(112, 63, 11, 5, ink);
    round(64, 39, 68, 27, 6, ink);
    round(66, 40, 64, 24, 5, '#406084');
    round(66, 40, 59, 23, 4, color);
    round(68, 40, 55, 5, 2, '#e4f9ff');
    box(73, 40, 49, 2, '#574457');
    box(78, 40, 40, 1, '#cf753e');
    path([69, 54, 69, 48, 72, 46, 81, 46], '#fff8df', 2);
    box(69, 58, 52, 2, mix(color, '#283966', 0.3));
    box(73, 62, 44, 1, '#cdebf8');
    oval(115, 52, 5, 5, '#484164');
    oval(115, 51, 4, 4, '#f1ead7');
    line(115, 51, 117, 49, '#756073', 2);
    for (const x of [81, 86, 91]) box(x, 51, 3, 2, '#365775');
    box(126, 44, 2, 15, ink);
    round(125, 45, 12, 5, 2, ink);
    box(127, 46, 8, 2, '#ff887d');
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        line(98 + dir * 32, 16 + i * 6, 98 + dir * 38, 13 + i * 8, '#ffd591', 2);
      }
    }
  }

  function ramen(g, color) {
    const { oval, box, line, polygon, path } = g;
    for (const x of [84, 97, 110]) steam(g, x, 28, 18);
    oval(98, 65, 21, 4, ink);
    oval(98, 64, 19, 3, color);
    polygon([62, 37, 134, 37, 130, 50, 124, 58, 114, 64, 82, 64, 71, 57, 65, 48], ink);
    polygon([64, 37, 132, 37, 128, 50, 121, 58, 113, 62, 83, 62, 73, 56, 67, 48], color);
    path([69, 46, 73, 53, 78, 57], '#ffd7be', 2);
    line(86, 60, 112, 60, mix(color, '#4f3159', 0.5));
    oval(98, 36, 36, 10, ink);
    oval(98, 36, 34, 9, '#fff2d6');
    oval(98, 36, 31, 7, '#db6d39');
    for (let i = 0; i < 5; i++) {
      path([76, 33 + i, 80, 31 + i, 88, 34 + i, 94, 33 + i,
        101, 35 + i, 108, 34 + i, 116, 35 + i], i % 2 ? '#f6a64b' : '#ffde78');
    }
    for (const [x, y] of [[76, 35], [83, 33], [113, 32], [101, 40], [118, 37], [93, 31]]) {
      oval(x, y, 3, 2, '#388955');
      oval(x, y, 2, 1, '#95db68');
    }
    polygon([102, 29, 109, 19, 119, 23, 113, 34], '#265755');
    path([104, 29, 109, 21, 115, 23], '#488970');
    oval(88, 32, 9, 7, '#f5cb92');
    oval(87, 31, 8, 6, '#fff2c7');
    oval(87, 31, 5, 4, '#ffac28');
    box(84, 29, 4, 1, '#ffe781');
    for (let x = 119; x <= 125; x += 6) {
      line(x - 6, 34, x + 15, 10, '#793549', 3);
      line(x - 6, 33, x + 15, 9, '#ffb667', 2);
    }
    eye(g, 87, 49, 6, 4);
    eye(g, 105, 49, 6, 4);
    blush(g, 98, 54, 13, '#ef617b');
    path([94, 53, 96, 55, 99, 55, 101, 53], ink, 2);
  }

  function food(g, pick, variant) {
    const { box, oval, round, line, polygon } = g;
    g.gradient([[0, '#21173c'], [21, '#843676'], [50, '#f68c79'], [79, '#5b314e']]);
    stars(g, pick, 70, 31);
    skyline(g, pick, 49, -2);
    // Storefront windows under a striped awning.
    for (const x of [9, 49, 142, 182]) {
      box(x, 0, 5, 49, '#401c3f');
      box(x + 4, 0, 1, 49, '#995271');
    }
    for (let x = -4; x < 196; x += 12) {
      const color = (x + 4) % 24 ? '#bc4e64' : '#f6ac91';
      round(x, -6, 12, 13, 4, '#60284d');
      round(x, -7, 12, 12, 4, color);
    }
    for (const x of [27, 168]) {
      line(x, 0, x, 13, ink, 2);
      g.halo(x, 19, 19, '#ff9644', 0.64);
      oval(x, 19, 4, 4, '#ffe39b');
      polygon([x - 10, 18, x - 5, 12, x - 2, 10, x + 2, 10,
        x + 5, 12, x + 10, 18], '#8f4152');
      box(x - 10, 17, 21, 2, '#ffc26c');
      line(x - 6, 15, x - 2, 11, '#f99765');
    }
    box(0, 45, 196, 8, '#6d3049');
    box(0, 46, 196, 2, '#ed8b72');
    for (let y = 52; y < 80; y++) {
      const row = Math.floor(Math.sqrt(y - 52) * 1.1);
      const w = 8 + (y - 52) * 0.38;
      for (let x = 0; x < 196; x++) {
        const col = Math.floor((x - 98) / w);
        g.dot(x, y, ((row + col) & 1) ? '#8b3c58' : '#c0616b');
      }
    }
    oval(100, 67, 44, 7, '#643149');
    // Black coffee and a side of strawberries.
    oval(38, 66, 19, 4, '#54324d');
    oval(37, 65, 18, 4, '#ffcdb0');
    oval(37, 65, 14, 2, '#d1877f');
    steam(g, 36, 43, 15);
    round(21, 47, 13, 13, 4, '#ffddb9');
    round(24, 50, 8, 7, 2, '#713a55');
    round(28, 45, 21, 20, 6, '#c57874');
    round(28, 45, 19, 18, 6, '#fff4d1');
    oval(38, 46, 10, 3, '#ffdcba');
    oval(38, 46, 8, 2, '#65354b');
    heart(g, 38, 54, '#ef5373');
    oval(159, 67, 21, 4, '#643149');
    oval(159, 65, 20, 4, '#ffe1b9');
    for (const [x, y] of [[158, 54], [151, 59], [166, 60]]) {
      oval(x, y, 6, 5, '#b33450');
      oval(x - 1, y, 5, 4, '#f6535e');
      polygon([x - 6, y - 5, x - 2, y - 5, x, y - 8, x + 2, y - 5,
        x + 6, y - 5, x, y - 2], '#67cb72');
      for (let i = -3; i <= 3; i += 3) box(x + i, y + pick(3), 1, 1, '#ffe194');
    }
    const color = ['#75dfd4', '#ff9575', '#ff96aa', '#8bddfe'][variant];
    if (variant % 2) ramen(g, color);
    else toaster(g, color);
    for (const [x, y] of [[58, 15], [72, 37], [144, 30], [137, 59], [49, 53]]) {
      glint(g, x, y, 3, '#ffefbd');
    }
  }

  function cloudBank(g, pick, y, top, mid, shade) {
    const { oval, box } = g;
    for (let x = -10; x < 210; x += 8 + pick(9)) {
      const r = 9 + pick(10);
      const cy = y + pick(9) - 4 - Math.round(Math.abs(x - 98) * 0.13);
      oval(x, cy, r, r - 3, top);
      oval(x, cy + 2, r, r - 3, mid);
      oval(x + 2, cy + 6, r, r - 4, shade);
      box(x - r, cy + 4, r * 2, 20, shade);
    }
  }

  function storybook(g) {
    const { polygon, path, line, box, oval } = g;
    oval(98, 76, 57, 4, '#362451');
    for (const dir of [-1, 1]) {
      const at = n => 98 + dir * n;
      polygon([98, 67, at(41), 60, at(51), 73, at(13), 75, at(6), 78, 98, 78], '#302048');
      polygon([98, 67, at(40), 61, at(48), 72, at(13), 74, at(6), 76, 98, 76], '#d45181');
      polygon([98, 65, at(16), 60, at(37), 57, at(45), 71,
        at(20), 71, at(6), 74, 98, 75], '#c08aa0');
      for (let i = 0; i < 3; i++) {
        const offset = 2 * i;
        path([98, 74 - offset, at(16), 70 - offset, at(43 - i), 69 - offset], '#ffe0b9');
      }
      polygon([98, 65, at(11), 59, at(27), 57, at(37), 55,
        at(43), 66, at(17), 67, at(8), 69, 98, 72], '#ffdda4');
      polygon([98, 65, at(12), 58, at(27), 56, at(36), 53, at(41), 64,
        at(18), 65, at(8), 67, 98, 71], '#fffae5');
      for (let i = 0; i < 3; i++) {
        path([at(8), 63 + i * 2, at(17), 60 + i * 2, at(35 + i), 58 + i * 2], '#efc5ae');
      }
      line(at(1), 66, at(13), 59, '#ffd894');
    }
    box(95, 74, 7, 3, '#fcac6f');
    polygon([117, 66, 122, 65, 125, 78, 121, 76, 119, 78], '#f66079');
    g.halo(98, 61, 27, '#ffefad', 0.72);
  }

  function dream(g, pick, variant) {
    const { oval, box, dot, line, polygon, path } = g;
    const [back, belly, rim] = [
      ['#5984ea', '#b6faff', '#88edff'], ['#8965e7', '#ffdee5', '#efa7ff'],
      ['#ef73aa', '#fff2bf', '#ffc8c7'], ['#35b8c5', '#e3ffc7', '#8effde']
    ][variant];
    g.gradient([[0, '#1a1645'], [17, '#453080'], [45, '#a35ac1'], [62, '#fb9bb8'], [79, '#ffd392']]);
    stars(g, pick, 140, 50);
    comet(g, 51, 22, 38);
    comet(g, 148, 14, 23);
    g.halo(31, 17, 18, '#ffd9a8', 0.4);
    // Let the sky show through the cutout in the crescent.
    for (let y = -10; y <= 10; y++) {
      for (let x = -10; x <= 10; x++) {
        if (x * x + y * y <= 105 && (x - 5) ** 2 + (y + 3) ** 2 > 80) {
          dot(31 + x, 17 + y, '#ffe4a3');
        }
      }
    }
    saturn(g, 172, 28, 6);
    cloudBank(g, pick, 57, '#ffd5b3', '#f798cd', '#bd6bc2');
    cloudBank(g, pick, 69, '#fbacd2', '#b675d3', '#734caa');
    cloudBank(g, pick, 81, '#c489dc', '#7753b3', '#432d79');
    storybook(g);
    for (let i = 0; i < 56; i++) {
      const y = pick(33) + 32, w = 67 - y;
      const x = 98 + pick(w * 2) - w;
      if (i % 5 === 0) g.star(x, y, 1, '#fffdd8');
      else dot(x, y, '#ffe9aa');
    }
    // A sleeping sky whale, with the tail and far flipper behind its belly.
    polygon([115, 28, 129, 27, 139, 20, 139, 15, 134, 11, 126, 10,
      132, 17, 138, 19, 143, 13, 153, 10, 151, 16, 144, 21, 136, 33,
      123, 40, 107, 40], '#362967');
    polygon([115, 29, 130, 28, 140, 20, 140, 15, 134, 12, 129, 11,
      133, 16, 139, 19, 145, 14, 151, 11, 150, 15, 143, 20,
      135, 32, 122, 39, 107, 39], back);
    path([119, 30, 130, 28, 139, 21], rim);
    path([141, 18, 147, 13, 151, 11], rim);
    polygon([86, 39, 90, 50, 81, 48, 77, 42], '#443c88');
    oval(95, 29, 30, 18, '#352765');
    oval(95, 29, 29, 17, back);
    oval(92, 31, 26, 15, belly);
    oval(94, 26, 27, 14, back);
    polygon([91, 39, 107, 41, 126, 36, 124, 30, 113, 24], back);
    path([69, 24, 76, 17, 85, 14, 96, 13, 104, 14], rim, 2);
    oval(81, 18, 3, 1, '#f3edff');
    box(73, 22, 3, 2, '#d8fcff');
    for (const [x, y] of [[108, 21], [115, 25], [111, 26], [116, 22], [124, 31], [130, 31]]) {
      oval(x, y, 1, 1, rim);
    }
    path([75, 29, 77, 32, 82, 32, 85, 29], '#262048', 2);
    oval(85, 35, 4, 2, '#ff9db7');
    line(83, 35, 84, 34, '#f777a5');
    line(86, 35, 87, 34, '#f777a5');
    path([69, 35, 72, 37, 78, 37], '#372451');
    for (let x = 80; x < 99; x += 5) line(x, 40, x + 3, 44, mix(back, belly, 0.5));
    polygon([101, 34, 109, 35, 119, 44, 119, 47, 111, 47, 105, 44, 100, 39], '#352765');
    polygon([101, 33, 108, 35, 118, 44, 118, 46, 111, 45, 105, 42, 101, 39], back);
    path([102, 38, 108, 43, 116, 45], rim);
    for (const [x, y, r] of [[42, 13, 2], [63, 16, 3], [116, 11, 2], [165, 9, 3], [136, 42, 3],
      [49, 45, 4], [85, 53, 3], [111, 56, 2], [99, 61, 3], [171, 49, 2]]) {
      glint(g, x, y, r, '#fff2b0');
    }
  }

  const scenes = { moon, nature, signal, food, dream };
  function poster(theme, variant = 0) {
    if (!Object.hasOwn(scenes, theme)) theme = 'moon';
    variant = variant & 3;
    const key = theme + variant;
    if (!cache.has(key)) {
      const g = grid(196, 80);
      const pick = random(73421 + 101 * variant);
      scenes[theme](g, pick, variant);
      cache.set(key, g.png());
    }
    return cache.get(key);
  }

  globalThis.Art = { avatar, poster };
})();

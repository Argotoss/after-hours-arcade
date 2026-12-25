window.paintSlate = function (ctx, levelIndex) {
  "use strict";
  const W = 1080, H = 620, PI = Math.PI, turn = 2 * PI;
  const { sin, cos, floor, ceil, min, max, abs } = Math;
  let seed = (0x372ac591 ^ Math.imul((levelIndex | 0) + 1, 0x9e3779b1)) || 1;
  function random() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  }
  const jitter = () => random() + random() - 1;

  ctx.save();
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.shadowColor = "transparent";
    ctx.filter = "none";
    ctx.setLineDash([]);
    ctx.lineCap = ctx.lineJoin = "round";

    // A felt eraser leaves parallel tracks that bend together with the wrist.
    const dust = new Float32Array(W * H);
    function wipe(cx, cy, length, radius, slope, bend, strength) {
      const profile = new Float32Array(2 * radius + 2);
      let nap = 0;
      for (let i = 0; i <= 2 * radius; i++) {
        const t = (i - radius) / radius;
        nap = nap * 0.79 + jitter() * 0.37;
        profile[i] = (1 - t * t) * (0.68 + nap + jitter() * 0.53);
      }
      const right = min(W, ceil(cx + length));
      for (let x = max(0, ceil(cx - length)); x < right; x++) {
        const u = (x - cx) / length;
        const top = cy - radius + slope * (x - cx) + bend * u * u + 0.45 * sin(x / 23);
        const gain = strength * (1 - u * u) * (0.9 + 0.1 * sin(7 * u));
        const bottom = min(H, ceil(top + 2 * radius));
        for (let y = max(0, ceil(top)); y < bottom; y++) {
          const v = y - top, i = floor(v);
          dust[y * W + x] += gain * (profile[i] + (profile[i + 1] - profile[i]) * (v - i));
        }
      }
    }
    for (let i = 0; i < 38; i++) {
      const x = random() * W, y = random() * H;
      const slope = jitter() * 0.62 - 0.12, bend = jitter() * 60;
      const radius = 23 + floor(random() * 37);
      wipe(x, y, 108 + random() * 210, radius, slope, bend, i % 3 ? 5.4 : -5);
      wipe(x, y + radius * 0.68, 105 + random() * 134, 5, slope, bend * 0.58, 2.3);
    }

    // Slowly varying pigment, chalk caught in the pores, and a worn ruling.
    const field = new Float32Array(128 * 128);
    for (let i = 0; i < field.length; i++) field[i] = random() * 2 - 1;
    function noise(x, y) {
      const ix = floor(x), iy = floor(y);
      const a = ix & 127, b = (ix + 1) & 127;
      const c = (iy & 127) * 128, d = ((iy + 1) & 127) * 128;
      let u = x - ix, v = y - iy;
      u *= u * (3 - 2 * u);
      v *= v * (3 - 2 * v);
      return (field[c + a] * (1 - u) + field[c + b] * u) * (1 - v)
           + (field[d + a] * (1 - u) + field[d + b] * u) * v;
    }
    const image = ctx.createImageData(W, H), pixels = image.data;
    for (let y = 0, p = 0; y < H; y++) {
      const ny = y / (H / 2) - 1, vy = ny * ny * ny;
      const ruledY = (y - H / 2) % 36 === 0;
      for (let x = 0; x < W; x++, p++) {
        const nx = x / (W / 2) - 1, vx = nx * nx * nx;
        const edge = min(x, W - 1 - x, y, H - 1 - y);
        const cloud = noise(x / 164 + 3, y / 123 + 10);
        const patina = noise(x / 49 + y / 87, y / 27 - x / 94);
        const tooth = noise(x / 6, y / 5 + x / 29);
        const rule = ruledY || (x - W / 2) % 36 === 0;
        const grain = jitter() * 7.6;
        const grit = random();
        const fleck = grit < 0.003 ? 12 + random() * 30 : grit > 0.995 ? -9 : 0;
        const wear = edge < 23 ? (23 - edge) * (0.12 + jitter() * 0.58) : 0;
        const light = 2.6 - ny * 2.1 - 8.3 * (vx * vx + vy * vy) + cloud * 4.1;
        const powder = dust[p] + 2.1 * patina + 1.7 * tooth + grain + fleck + wear
          + (rule ? 3.9 + patina * 1.5 + tooth : 0);
        const k = 4 * p;
        pixels[k] = 23 + light * 0.76 + powder;
        pixels[k + 1] = 56 + light + powder * 0.96;
        pixels[k + 2] = 53 + light * 0.96 + powder * 0.88;
        pixels[k + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);

    // A loose powder edge and a narrower, firmer stroke share the same line.
    ctx.strokeStyle = ctx.fillStyle = "#ecedd7";
    function chalk(points, opacity = 0.23, width = 1.65) {
      const path = new Path2D();
      path.moveTo(points[0][0], points[0][1]);
      ctx.globalAlpha = opacity * 0.59;
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1];
        const dx = points[i][0] - x, dy = points[i][1] - y;
        const n = max(1, ceil(Math.hypot(dx, dy) / 2.8));
        for (let j = 1; j <= n; j++) {
          const px = x + dx * j / n + jitter() * 0.73;
          const py = y + dy * j / n + jitter() * 0.73;
          path.lineTo(px, py);
          if (random() < 0.57) ctx.fillRect(px + jitter() * 3, py + jitter() * 3, 0.9, 0.8);
        }
      }
      ctx.lineWidth = width * 2.12;
      ctx.globalAlpha = opacity * 0.19;
      ctx.stroke(path);
      ctx.lineWidth = width * (0.87 + random() * 0.22);
      ctx.globalAlpha = opacity * 0.86;
      ctx.stroke(path);
    }
    function arc(x, y, r, alpha = 0.21, width = 1.5, start = 0, end = turn, ry = r) {
      const n = max(5, ceil(abs(end - start) * r / 3));
      const points = [];
      for (let i = 0; i <= n; i++) {
        const a = start + (end - start) * i / n;
        points.push([x + r * cos(a), y + ry * sin(a)]);
      }
      chalk(points, alpha, width);
    }
    function star(x, y, r) {
      const points = [];
      for (let i = 0; i <= 8; i++) {
        const a = i * PI / 4, l = i % 2 ? r * 0.31 : r;
        points.push([x + cos(a) * l * 0.78, y + sin(a) * l]);
      }
      chalk(points, 0.25, 1.3);
    }

    // A pair of meshing wheels on faint drafting lines.
    function wheel(x, y, teeth, phase) {
      const pitch = turn / teeth, r = teeth * 3.25;
      const point = (a, l) => [x + cos(a) * l, y + sin(a) * l];
      const rim = [];
      for (let i = 0; i < teeth; i++) {
        const a = phase + i * pitch;
        rim.push(point(a - pitch * 0.31, r - 5), point(a - pitch * 0.17, r + 4.6),
          point(a + pitch * 0.17, r + 4.6), point(a + pitch * 0.31, r - 5),
          point(a + pitch * 0.5, r - 5));
      }
      rim.push(rim[0]);
      chalk(rim, 0.235, 1.85);
      arc(x, y, r - 8.8, 0.15, 1.2);
      arc(x, y, r * 0.26, 0.24);
      arc(x, y, r * 0.26 + 3, 0.13, 1.1, 0.6, 5.4);
      if (teeth > 8) {
        for (let i = 0; i < 5; i++) {
          const [hx, hy] = point(phase + turn * i / 5, 21.6);
          arc(hx, hy, 5.7, 0.2, 1.4);
          arc(hx, hy, 3.6, 0.12, 1.3, PI, 4.9);
        }
      }
    }
    chalk([[9, 66], [125, 66]], 0.12, 1);
    chalk([[65, 9], [65, 123]], 0.12, 1);
    chalk([[21, 41], [157, 119]], 0.095, 1);
    arc(65, 66, 50, 0.11, 1, 2.05, 5.98);
    arc(65, 66, 52.5, 0.09, 1.2, 3.63, 4.68);
    wheel(65, 66, 12, PI / 6);
    wheel(118.5, 97, 7, PI / 6 + PI + PI / 7);
    arc(118.5, 97, 33, 0.12, 1, -1.28, 1.56);

    // A looping, broken pencil flight path leading to a folded plane.
    const flight = [
      [[812, 51], [844, 26], [868, 97], [905, 89]],
      [[905, 89], [939, 81], [908, 40], [889, 70]],
      [[889, 70], [871, 99], [907, 128], [955, 89]]
    ];
    let dash = [], distance = 0, previous;
    for (const [a, b, c, d] of flight) {
      for (let i = 0; i <= 80; i++) {
        const t = i / 80, u = 1 - t;
        const point = [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k]
          + 3 * u * t * t * c[k] + t * t * t * d[k]);
        if (previous) distance += Math.hypot(point[0] - previous[0], point[1] - previous[1]);
        if (distance % 14 < 7.8) dash.push(point);
        else if (dash.length) {
          if (dash.length > 1) chalk(dash, min(0.23, 0.08 + distance / 980), 1.55);
          dash = [];
        }
        previous = point;
      }
    }
    if (dash.length > 1) chalk(dash, 0.22);
    chalk([[1038, 26], [934, 56], [968, 71], [973, 99], [992, 82], [1022, 97], [1038, 26]], 0.29, 1.95);
    chalk([[968, 71], [1038, 26], [977, 76], [973, 99]], 0.25);
    chalk([[977, 76], [992, 82]], 0.27);
    for (let i = 0; i < 6; i++) {
      chalk([[970 + i * 0.64, 72 + i * 4], [977 + i * 1.75, 68 + i * 2.2]], 0.15, 1.12);
    }
    chalk([[938, 77], [954, 70]], 0.16, 1.4);
    chalk([[950, 79], [959, 75]], 0.15, 1.2);
    star(1044, 117, 6);

    // Compass, knurled adjusting screw, and the arc being scribed.
    chalk([[17, 579], [176, 579]], 0.13, 1.1);
    chalk([[52, 558], [52, 598]], 0.13, 1);
    arc(52, 579, 84, 0.17, 1.45, -1.38, 0.43);
    arc(52, 579, 86.5, 0.105, 1, -0.61, 0.22);
    arc(136, 579, 84, 0.12, 1, 3.03, 4.47);
    arc(52, 579, 2.2, 0.27, 1.8);
    chalk([[90, 498], [90, 486], [97, 486], [97, 498]], 0.24);
    chalk([[93, 488], [93, 495]], 0.16, 1.2);
    arc(94, 506, 9, 0.27, 1.9);
    arc(94, 506, 3.4, 0.22);
    chalk([[86, 509], [57, 562], [52, 579], [63, 566], [93, 515]], 0.245, 1.8);
    chalk([[102, 509], [130, 557], [122, 562], [95, 515]], 0.25, 1.8);
    chalk([[129, 558], [135, 571], [136, 579], [130, 574], [123, 562]], 0.26);
    chalk([[120, 556], [127, 552]], 0.21, 1.3);
    chalk([[57, 562], [63, 566]], 0.21, 1.3);
    chalk([[64, 539], [123, 539]], 0.21, 1.3);
    chalk([[64, 542], [123, 542]], 0.18, 1.1);
    chalk([[90, 533], [97, 533], [97, 548], [90, 548], [90, 533]], 0.25);
    for (let y = 536; y < 548; y += 3) chalk([[91, y], [96, y - 1]], 0.17, 1);

    // Tilted planet. The rear half of each ring disappears behind the globe.
    ctx.save();
    ctx.translate(996, 553);
    ctx.rotate(-0.33);
    arc(0, 0, 32, 0.25, 1.85, PI - 0.28, turn + 0.28);
    arc(0, 0, 32, 0.235, 1.85, 0.48, PI - 0.48);
    for (const [rx, ry, alpha] of [[61, 16, 0.25], [54, 11, 0.21], [58, 14, 0.115]]) {
      const cut = Math.acos(30 / rx);
      arc(0, 0, rx, alpha, 1.45, -cut, PI + cut, ry);
    }
    arc(0, -21, 24, 0.17, 1.25, 0.05, 3.07, 6);
    arc(0, -17, 27, 0.12, 1.1, 0.17, 2.69, 7);
    arc(0, 3, 30, 0.14, 1.4, 0.4, 2.95, 5);
    for (let i = 0; i < 6; i++) {
      const x = -17 + i * 4;
      chalk([[x, 18.7], [x + 5, Math.sqrt(30 * 30 - (x + 5) ** 2) - 1]], 0.13, 1.15);
    }
    ctx.restore();
    star(937, 515, 8.5);
    star(1040, 492, 5.8);
    star(917, 566, 4.6);
    star(1047, 588, 7.2);
    arc(958, 494, 2.4, 0.17, 1.4);
    arc(928, 542, 1.4, 0.22, 1.5);
    arc(960, 598, 1.8, 0.2, 1.3);
  } finally {
    ctx.restore();
  }
};

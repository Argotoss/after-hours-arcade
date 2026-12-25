/* The sky and the five signal portraits are drawn locally, from seeded geometry.
   All plates are stills. Only flight marks and the observation reticle move. */
window.Prints = (() => {
  'use strict';
  const {sin, cos, PI, exp, pow, sqrt, abs} = Math, TAU = 2 * PI;
  function seed(n) {
    return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function ink(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + [n >> 16, n >> 8 & 255, n & 255, Math.max(0, Math.min(alpha, 1))].join(',') + ')';
  }
  function glow(c, x, y, r, color, alpha = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    for (const [p, a] of [[0, 1], [.2, .64], [.5, .2], [1, 0]]) g.addColorStop(p, ink(color, a * alpha));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function dot(c, x, y, r, color) {
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color; c.fill();
  }
  function ring(c, x, y, rx, ry, color, w = .6, rot = 0, a = 0, b = TAU) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, a, b);
    c.lineWidth = w; c.strokeStyle = color; c.stroke();
  }
  function line(c, points, color, width = .6, fill = false) {
    c.beginPath();
    for (const p of points) c.lineTo(...p);
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    c.lineWidth = width; c.strokeStyle = color; c.stroke();
  }
  function path(c, n, fn, color, width, fill) {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(fn(i / n));
    line(c, pts, color, width, fill);
  }
  function shine(c, x, y, r, color) {
    glow(c, x, y, r * 2.8, color, .28);
    glow(c, x, y, r * .8, color, .8);
    for (let i = 0; i < 2; i++) {
      const w = i ? .8 : 1, h = r * (i ? .75 : 1.1);
      const points = [[-w, 0], [0, -h], [w, 0], [0, h], [-w, 0]];
      line(c, points.map(([a, b]) => i ? [x + a, y + b] : [x + b, y + a]), ink(color, .2), .3, ink(color, .8));
    }
    dot(c, x, y, Math.max(.5, r * .1), '#fff9e4');
  }
  function sky(canvas) {
    const random = seed(7534);
    const field = Float32Array.from({length:65536}, random);
    function noise(x, y) {
      const ix = Math.floor(x), iy = Math.floor(y);
      let tx = x - ix, ty = y - iy;
      tx *= tx * (3 - 2 * tx); ty *= ty * (3 - 2 * ty);
      const a = (ix + iy * 256) & 65535;
      return (field[a] * (1 - tx) + field[a + 1 & 65535] * tx) * (1 - ty) +
        (field[a + 256 & 65535] * (1 - tx) + field[a + 257 & 65535] * tx) * ty;
    }
    function cloud(x, y, n) {
      let v = 0, a = .5;
      for (let i = 0; i < n; i++) {
        v += noise(x, y) * a;
        const u = 1.62 * x + 1.32 * y + 3.6;
        y = 1.62 * y - 1.32 * x - 5.3; x = u; a *= .55;
      }
      return v;
    }
    const w = 1100, h = 780, base = document.createElement('canvas');
    base.width = w; base.height = h;
    const bg = base.getContext('2d'), pixels = bg.createImageData(w, h);
    let pos = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w, v = y / h;
        const f = cloud(3.2 * u + 8.19, 3 * v + 1.68, 5);
        const t = v + u * .74 - .86 + .38 * (f - .5) + sin(u * 7.1 + .5) * .068;
        const g = cloud(7 * u + f, t * 5 + 13.9, 7);
        const k = cloud(12 * u - 2 * g, 9 * v + g * 1.5, 6);
        const veil = exp(-t * t * 6.6);
        const braid = t + .22 * (g - .6);
        const dust = .11 + .89 * Math.min(1, abs(braid + .025) * 11);
        const hot = exp(-pow(braid - .11, 2) * 48) * pow(g, 2.75) * (k + .28) * dust;
        const ice = (.15 + veil * .95) * pow(k, 2.3) * (.17 + g) * dust;
        const north = .55 + .5 * sin(u * 5.9 - .8);
        const stars = pow(random(), 27) * veil * dust * 12 + (random() - .5) * 6;
        const vignette = .97 - .5 * (pow(u - .5, 2) + pow(v - .55, 2));
        pixels.data[pos++] = (5 + ice * 61 + hot * (241 - 136 * north) + stars) * vignette;
        pixels.data[pos++] = (12 + ice * 103 + hot * (116 - 30 * north) + stars) * vignette;
        pixels.data[pos++] = (19 + ice * 125 + hot * (60 + 35 * north) + stars) * vignette;
        pixels.data[pos++] = 255;
      }
    }
    bg.putImageData(pixels, 0, 0);
    const c = canvas.getContext('2d');
    canvas.width = 1650; canvas.height = 1170; c.scale(1.5, 1.5); c.drawImage(base, 0, 0);
    const range = ['#cad9ed', '#a8c0da', '#ffd5ab', '#c4e3e5', '#f7e0ca'];
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 13050; i++) {
      const x = random() * w;
      const y = i < 8100 ? random() * h : (1 - x / w * .84 + (random() + random() + random() - 1.5) * .32) * h;
      const r = .22 + 1.15 * pow(random(), 9), color = range[Math.floor(random() * range.length)];
      const a = (.16 + .83 * random()) * (i > 8100 ? .5 : 1);
      c.fillStyle = ink(color, a);
      c.fillRect(x, y, r, r);
      if (r > 1.1 && a > .6) glow(c, x + .5, y + .5, r * (2 + 5 * random()), color, .29);
    }
    for (let i = 0; i < 39; i++) shine(c, w * random(), h * random(), 1.6 + 4.1 * random(), range[i % 5]);
  }

  function planet(canvas, id, color, index) {
    canvas.width = canvas.height = 240;
    const c = canvas.getContext('2d'), r = id === 'home' ? 14 : 10.1;
    const random = seed(41 + index * 6);
    c.scale(2.4, 2.4); c.translate(50, 50);
    glow(c, 0, 0, 49, color, .23);
    glow(c, 0, 0, 27, color, .4);
    c.rotate([-.36, .34, -.66, .18, .77, -.45][index]);
    ring(c, 0, 0, r * 2.3, r * .79, ink(color, .68), .66, 0, PI, TAU);
    ring(c, 0, 0, r * 1.73, r * 1.73, ink(color, .31), .5);
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const g = c.createRadialGradient(-r * .62, -r * .72, 0, 0, 0, r * 1.35);
    g.addColorStop(0, '#fffce7'); g.addColorStop(.24, color); g.addColorStop(.52, ink(color, .68));
    g.addColorStop(.74, '#162630'); g.addColorStop(1, '#010711');
    c.fillStyle = '#0a121a'; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    for (let j = 0; j < 65; j++) {
      const y = random() * 2 * r - r;
      path(c, 12, t => [t * 2 * r - r, y + sin(PI * t + y * .025) * 2.2 + random() * .65], ink(j % 3 ? color : '#001322', random() * .25), random() * 1.2);
    }
    c.restore();
    ring(c, 0, 0, r, r, ink(color, .95), .7);
    ring(c, 0, 0, r * 2.3, r * .79, ink(color, .85), .9, 0, 0, PI);
    if (index % 2 === 0) ring(c, 0, 0, r * 2, r * .69, ink(color, .55), 1.3, 0, 0, PI);
    dot(c, -r * 2.21, r * .21, 1.35, color);
    c.rotate(-.27);
    shine(c, -r * .62, -r * .72, r * (id === 'home' ? 1.5 : .84), '#fff4d7');
  }

  function jelly(c, color, rnd) {
    c.translate(0, -6); c.rotate(-.15);
    const warm = '#f9d49a';
    // Trailing filaments. Each ends in a fine, fading comb.
    for (let j = 0; j < 176; j++) {
      const q = (j / 176 - .5) * 2, x = q * 73, a = rnd() * TAU, length = 28 + (1 - Math.abs(q) * .33) * rnd() * 114;
      const curl = 4 + rnd() * 11;
      const fn = t => [x * (1 + t * .46) + curl * t * sin(7 * t + a) + 15 * t * sin(7 * t + 3 * q), 5 + t * length + 8 * sin(a) + 9 * cos(q * 3)];
      path(c, 44, fn, ink(j % 8 ? color : warm, .14 + rnd() * .48), .25 + rnd() * .65);
      if (j % 5 === 0) {
        for (let k = 1; k < 18; k++) dot(c, ...fn(k / 18), .3 + rnd() * .65, ink(color, rnd()));
        dot(c, ...fn(1), rnd() * 1.6, warm);
      }
    }
    glow(c, 0, -30, 103, color, .18);
    const point = (t, a) => {
      const r = sin(t * PI * .53) * (1 + .07 * cos(a * 12) * t + .017 * cos(a * 32)) * (1 + .12 * pow(t, 12));
      const b = 1 - cos(t * PI * .5);
      return [cos(a) * r * 77, -86 + b * 91 + sin(a) * r * (21 - 5 * t) + 5.8 * cos(a * 12) * t * t];
    };
    for (let j = 0; j < 53; j++) {
      const t = j / 52;
      path(c, 152, u => point(t, u * TAU), ink(color, .057 + .31 * pow(t, 7)), .5, j === 52 ? ink(color, .07) : false);
    }
    for (let j = 0; j < 184; j++) {
      const a = j * TAU / 184;
      const f = t => point(t, a + .09 * sin(t * PI));
      const light = .12 + .5 * pow((cos(a * 12) + 1) * .5, 3);
      path(c, 38, f, ink(j % 19 ? color : '#fcf2d5', light), j % 3 === 0 ? .9 : .39);
      if (j % 4 === 0) for (let k = 1; k < 21; k++) dot(c, ...f(k * .05), .32 + rnd() * .5, ink('#e9fff0', rnd() * .8));
    }
    for (let j = 0; j < 21; j++) {
      const a = j / 21 * TAU;
      const [x, y] = point(1, a);
      if (j % 2) shine(c, x, y, 3.2, warm);
      ring(c, x, y, 1.8, 1.8, ink(warm, .8));
    }
    for (let j = 0; j < 18; j++) {
      ring(c, 0, -12, 14 + j * 1.34, 26 + j * .46, ink(warm, .27), .55, j * .43);
    }
    glow(c, 0, -9, 32, warm, .3); shine(c, 0, -9, 11, '#fff4cf');
    for (const side of [-1, 1]) {
      for (let j = 0; j < 13; j++) {
        const off = j * .4;
        path(c, 86, t => [side * (64 + 106 * t + 12 * sin(TAU * t)), 4 - 42 * sin(t * TAU) * t - 55 * t + 11 * sin(5 * t + off) * t], ink(color, .16 + .2 * rnd()), .55);
      }
      shine(c, side * 155, -19, 4, color);
    }
  }
  function reef(c, color, rnd) {
    c.translate(0, 47);
    function coral(x, y, a, len, n) {
      const x1 = x + len * cos(a), y1 = y + len * sin(a);
      const d = n * .5;
      line(c, [[x - d, y], [x1, y1], [x + d, y]], ink(color, .72), .5, ink('#d46a31', .55));
      if (n <= 1) {
        dot(c, x1, y1, .45 + rnd() * 1.3, ink(color, .72));
        if (rnd() < .18) shine(c, x1, y1, 3.6, '#ffbe6b');
      } else {
        for (const sign of [-1, 1]) coral(x1, y1, a + sign * (.15 + rnd() * .49), len * (.62 + rnd() * .28), n - 1);
      }
    }
    for (let i = 0; i < 17; i++) coral(0, 0, -PI * (.96 - i / 17 * .94), 32 + rnd() * 20, 7);
    glow(c, 0, -14, 121, '#ff7a38', .5);
    for (let j = 0; j < 46; j++) ring(c, 0, -14, 43 + j * .57, 22 + abs(sin(j / 13)) * 27, ink(color, .37), .72, j * .15);
    dot(c, 0, -14, 31, '#280f0d');
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7;
      const x = cos(a) * 23, y = sin(a) * 23 - 14;
      glow(c, x, y, 15, '#f7642d', .95);
      ring(c, x, y, 6, 6, color, 1.5); shine(c, x, y, 5, '#fff9c9');
    }
    shine(c, 0, -14, 18, '#ffe4a3');
  }
  function wings(c, color, rnd) {
    for (const s of [1, -1]) {
      c.save(); c.scale(s, 1);
      for (let j = 0; j <= 140; j++) {
        const a = j / 140, h = sin(a * PI), x = 35 + 116 * pow(h, .67) + 12 * sin(a * 23);
        const y = -87 + 111 * a * a;
        path(c, 44, t => [5 + x * t * (.88 + sin(t * 3) * .38), y * t - 27 * sin(t * PI) + 14 * sin(4 * a + t * 4)], ink(color, .14 + .26 * h), .55);
        const tail = t => [4 + (85 + 14 * sin(a * 14)) * sin(t * PI * .73) * (1 - .5 * a), 14 + 108 * t * a - 21 * t + 5 * cos(a * 15)];
        path(c, 50, tail, ink(color, .27), .48);
        if (j % 4 === 0) {
          dot(c, ...tail(1), 1, '#ebccae');
          ring(c, x * .931 + 5, y + 14 * sin(4 * a + 4), 1.6, 1.6, color);
        }
      }
      for (let j = 0; j < 28; j++) {
        const a = rnd() * TAU;
        path(c, 54, t => [108 * t, -7 - 76 * t + sin(t * PI * 2 + a) * 12 * t], ink(color, .35), .45);
      }
      c.restore();
    }
    for (let j = 0; j < 45; j++) ring(c, 0, -8, 19 + 26 * sin(j * .17) ** 2, 52, ink('#dbc8ff', .39), .65, j * .091);
    dot(c, 0, -8, 31, '#050910'); ring(c, 0, -8, 31, 31, '#efdfc3', 1);
    shine(c, 0, -39, 11, '#ffe4c1');
  }
  function shell(c, color, rnd) {
    c.rotate(-.58);
    function coil(t, f) {
      const a = t * TAU * 3.56;
      const r = exp(3.84 * (t - 1)) * 106;
      return [r * (1 + .37 * sin(f * PI)) * cos(a + f * .57), r * sin(a + f * .7) * (1 + .34 * cos(f * PI))];
    }
    for (let i = 0; i <= 350; i++) {
      const t = i / 350;
      path(c, 42, f => coil(t, f), ink(i % 12 ? color : '#ffe3b5', .29 + rnd() * .48), i % 12 ? .62 : 1.25);
      if (i % 5 === 0) dot(c, ...coil(t, .5), 1.65 * t, '#e1eaef');
    }
    for (let i = 0; i <= 12; i++) path(c, 550, t => coil(t, i / 12), ink(color, .67), .55);
    for (let i = 0; i < 92; i++) {
      const [x, y] = coil(1, i / 92), a = rnd() * 4;
      path(c, 45, t => [x + t * (76 + 6 * sin(t * 6 + a)) + 37 * sin(t * 4 + a) * t, y + t * 172 + 12 * sin(t * 7 + a)], ink(color, .28), .45);
    }
    shine(c, 0, 0, 22, '#f9e3b4');
  }
  function spines(c, color, rnd) {
    glow(c, 0, 0, 111, '#eb6242', .2);
    for (let j = 0; j < 116; j++) {
      const a = j / 116 * TAU, r = 51 + rnd() * 61 + abs(cos(a)) ** 6 * 42;
      const p = (t, d) => [t * cos(a + d), t * sin(a + d)];
      line(c, [p(36, -.16), p(r, 0), p(42, .18)], ink(color, .63), .61, '#2d1920');
      line(c, [p(42, .08), p(r, 0)], ink('#ffdc97', .82), .68);
      for (let k = 0; k < 4; k++) {
        const d = .48 + k * .1;
        line(c, [p(r * d, 0), p(r * (d + .2), .052)], ink(color, .84), .75);
      }
      if (j % 5 === 0) shine(c, ...p(r, 0), 4, color);
    }
    dot(c, 0, 0, 47, '#190d19');
    for (let j = 0; j < 66; j++) ring(c, 0, 0, 51, 24 + 14 * rnd(), ink(color, .4), .73, j * .16);
    for (let j = 0; j < 12; j++) {
      const a = j * TAU / 12;
      shine(c, 34 * cos(a), 34 * sin(a), 5, '#ffebbf');
    }
    ring(c, 0, 0, 20, 20, color, .9); shine(c, 0, 0, 17, '#ff9568');
  }
  const cache = new Map();
  function plate(canvas, v) {
    if (!cache.has(v.id)) {
      const paper = document.createElement('canvas');
      paper.width = 880; paper.height = 520;
      const c = paper.getContext('2d'), rnd = seed(248);
      c.scale(2, 2); c.translate(220, 130); c.lineCap = 'round';
      const tint = v.color;
      glow(c, 0, 0, 196, tint, .105);
      for (let j = 0; j < 370; j++) {
        dot(c, rnd() * 430 - 215, rnd() * 260 - 130, .25 + rnd() * .84, ink(tint, .07 + rnd() * .48));
      }
      for (const r of [69, 96, 101, 117]) ring(c, 0, 0, r, r, ink(tint, .19), .54);
      for (let j = 0; j < 120; j++) {
        const a = j / 120 * TAU, r = j % 10 === 0 ? 111 : 104;
        line(c, [[101 * cos(a), 101 * sin(a)], [r * cos(a), r * sin(a)]], ink(tint, .42), .6);
      }
      for (const side of [-1, 1]) {
        line(c, [[side * 115, 0], [side * 158, 0]], ink(tint, .37), .5);
        shine(c, side * 125, 0, 3, tint);
      }
      ({choir:jelly, kiln:reef, lacuna:wings, archive:shell, thorn:spines})[v.id](c, tint, rnd);
      cache.set(v.id, paper);
    }
    canvas.width = 880; canvas.height = 520;
    canvas.getContext('2d').drawImage(cache.get(v.id), 0, 0);
  }
  return {sky, planet, plate};
})();

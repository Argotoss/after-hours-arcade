(function () {
  'use strict';

  const TAU = Math.PI * 2, H = Math.sqrt(3) / 2;
  const { sin, cos, abs, floor, ceil, min, max } = Math;
  let ocean, island;

  function random(seed) {
    let n = seed | 0;
    return function () {
      n = (n + 0x6d2b79f5) | 0;
      let a = Math.imul(n ^ n >>> 15, 1 | n);
      a ^= a + Math.imul(a ^ a >>> 7, 61 | a);
      return ((a ^ a >>> 14) >>> 0) / 4294967296;
    };
  }

  function resolution(ctx) {
    const m = ctx.getTransform();
    // Keep the same paint cache while the camera eases in or out.
    return Math.hypot(m.a, m.b) > 1.15 ? 2 : 1;
  }

  function sheet(ctx, w, h) {
    const scale = resolution(ctx);
    const canvas = typeof document === 'undefined'
      ? new OffscreenCanvas(1, 1)
      : document.createElement('canvas');
    canvas.width = ceil(w * scale);
    canvas.height = ceil(h * scale);
    const c = canvas.getContext('2d');
    c.scale(canvas.width / w, canvas.height / h);
    c.lineJoin = c.lineCap = 'round';
    return { canvas, c, w, h, scale };
  }

  function oval(c, x, y, rx, ry, color, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, TAU);
    c.fill();
  }

  function stroke(c, path, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }

  function wave(c, x, y, size, color, width) {
    c.beginPath();
    c.moveTo(x - size, y);
    c.quadraticCurveTo(x - size * .5, y + size * .22, x, y - size * .06);
    c.quadraticCurveTo(x + size * .4, y + size * .16, x + size, y - size * .1);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function seaFan(c, x, y, size, angle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size * .72);
    const fan = new Path2D();
    for (let k = -2; k <= 2; k++) {
      const a = k * .36, b = -.98 + abs(k) * .17;
      fan.moveTo(0, 0);
      fan.quadraticCurveTo(a * .8, b * .35, a, b);
      for (let side = -1; side <= 1; side += 2) {
        fan.moveTo(a * .76, b * .59);
        fan.lineTo(a * .9 + side * .14, b * .84);
      }
    }
    stroke(c, fan, '#01677640', .12);
    c.translate(-.035, -.055);
    stroke(c, fan, '#aaffda4d', .06);
    c.restore();
  }

  function paintSea(ctx, w, h, seed) {
    const page = sheet(ctx, w, h), c = page.c, rng = random(seed);
    const area = w * h, unit = min(1.6, max(.7, min(w, h) / 640));
    c.save();
    c.scale(w, h);
    const water = c.createRadialGradient(.43, .37, .04, .5, .47, .77);
    water.addColorStop(0, '#4ce3cb');
    water.addColorStop(.42, '#1dc8c2');
    water.addColorStop(.72, '#0aa6b2');
    water.addColorStop(1, '#086582');
    c.fillStyle = water;
    c.fillRect(0, 0, 1, 1);
    c.restore();

    // Broken shoals, with a bright lip on the sunward side of each sand bar.
    for (let i = 0; i < area / (34000 * unit * unit); i++) {
      const x = rng() * w, y = rng() * h, r = (26 + rng() * 58) * unit;
      c.save();
      c.translate(x, y);
      c.rotate(rng() * .65 - .42);
      for (let j = 0; j < 11; j++) {
        const a = (rng() - .5) * r * 2, b = .2 * r * sin(a / r * 3) + rng() * r * .27;
        const l = (.1 + rng() * .48) * r;
        oval(c, a, b, l, l * .38, 'rgba(133,255,200,.065)');
        oval(c, a, b - l * .2, l * .76, l * .12, 'rgba(174,255,210,.05)');
      }
      for (let j = 0; j < 21; j++) {
        const a = (rng() - .5) * r * 2.4, b = (rng() - .35) * r;
        const l = (.6 + rng() * 2.6) * unit;
        oval(c, a, b, l, l * .64, j % 3 ? '#05667a29' : '#b5ffdd55');
      }
      if (i % 3 === 0) {
        seaFan(c, r * .57, r * .32, r * .28, .34);
        seaFan(c, r * .4, r * .37, r * .18, -.4);
      }
      c.restore();
    }

    for (let i = 0; i < area / (920 * unit * unit); i++) {
      const x = rng() * w, y = rng() * h, r = (1 + rng() ** 2 * 11) * unit;
      oval(c, x, y, r, (.35 + rng() * .8) * unit, i % 3 ? '#acfff334' : '#00637d20', -.06);
    }
    const glints = [];
    for (let i = 0; i < area / (5900 * unit * unit); i++) {
      const x = rng() * w, y = rng() * h, r = (4 + rng() * 9) * unit;
      wave(c, x, y + 1.6 * unit, r, '#03778c44', 1.6 * unit);
      wave(c, x, y, r, '#c2fff784', 1.4 * unit);
      oval(c, x + r * .52, y + 4 * unit, r * .45, .68 * unit, '#aefff46b', -.06);
      if (i % 2 === 0) glints.push([x, y, r, rng() * TAU]);
    }
    return Object.assign(page, { seed, glints, unit });
  }

  function sea(ctx, w, h, t, seed) {
    if (w <= 0 || h <= 0) return;
    if (!ocean || ocean.w !== w || ocean.h !== h || ocean.seed !== seed || ocean.scale !== resolution(ctx))
      ocean = paintSea(ctx, w, h, seed);
    const u = ocean.unit, opacity = ctx.globalAlpha;
    ctx.save();
    ctx.drawImage(ocean.canvas, 0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = 'round';
    // Tiny silver fish stay in formation, but dart and turn independently.
    const rng = random(seed ^ 8175);
    for (let j = 0; j < 5; j++) {
      const dir = j % 2 ? -1 : 1;
      const a = t * .58 + rng() * TAU;
      const x = ((rng() * (w + 180) + t * (13 + j) * u) % (w + 180)) - 90;
      const y = h * ((j + .2 + rng() * .6) / 5) + 18 * u * sin(a);
      ctx.save();
      ctx.translate(dir > 0 ? x : w - x, y);
      ctx.scale(dir * u, u);
      ctx.rotate(.35 * cos(a));
      for (let i = 0; i < 7; i++) {
        const v = t * 5 + rng() * TAU, l = 2.5 + rng() * 2;
        const fx = -i * 7 + 4 * cos(v * .51), fy = (i % 2 ? 1 : -1) * (i * 2 + rng() * 9) + 2 * sin(v);
        oval(ctx, fx, fy, l, l * .43, '#00536d65', .13 * sin(v));
        oval(ctx, fx - l, fy - sin(v), l * .33, l * .48, '#00536d58', .33 * sin(v));
        oval(ctx, fx + 1, fy - .7, l * .5, .42, '#adfff575');
      }
      ctx.restore();
    }
    for (const [x, y, r, p] of ocean.glints) {
      const f = max(0, sin(t * 1.85 + p)) ** 5;
      if (f < .035) continue;
      ctx.globalAlpha = opacity * f * .88;
      const a = x + sin(p + t) * 4 * u, b = y - u * cos(t * 1.85 + p);
      oval(ctx, a, b, r * .64, u, '#ebfff9');
      if (r > 9 * u) oval(ctx, a, b, .85 * u, 3.8 * u, '#fffde2');
    }
    ctx.restore();
  }

  // Integer half-hex coordinates weld the shoreline even with fractional centers.
  const dx = [2, 1, -1, -2, -1, 1], dy = [0, 1, 1, 0, -1, -1];
  function coastline(tiles, s) {
    const edges = new Map(), start = tiles[0];
    for (const tile of tiles) {
      const u = Math.round((tile.x - start.x) * 2 / s);
      const v = Math.round((tile.y - start.y) / (s * H));
      for (let i = 0; i < 6; i++) {
        const k = (i + 1) % 6;
        const a = [u + dx[i], v + dy[i]], b = [u + dx[k], v + dy[k]];
        if (!edges.delete(b + ':' + a)) edges.set(a + ':' + b, [a, b]);
      }
    }
    const next = new Map();
    for (const [a, b] of edges.values()) next.set(String(a), b);
    const loops = [], segments = [];
    while (next.size) {
      let key = next.keys().next().value;
      const points = [];
      while (next.has(key)) {
        const p = next.get(key);
        next.delete(key);
        points.push([start.x + p[0] * s / 2, start.y + p[1] * s * H]);
        key = String(p);
      }
      loops.push(points.map(([x, y], i) => {
        const [ax, ay] = points[(i + points.length - 1) % points.length];
        const [bx, by] = points[(i + 1) % points.length];
        segments.push({ x, y, vx: (bx - x) / s, vy: (by - y) / s });
        // The bisector points out to sea, including along an inland lagoon.
        return { x, y, nx: (by - ay) / 1.5, ny: (ax - bx) / 1.5 };
      }));
    }
    function contour(offset, rounding) {
      const path = new Path2D();
      for (const loop of loops) {
        const points = loop.map(p => [p.x + offset * p.nx, p.y + offset * p.ny]);
        const n = points.length;
        for (let i = 0; i < n; i++) {
          const [x, y] = points[i], a = points[(i + n - 1) % n], b = points[(i + 1) % n];
          const px = x + (a[0] - x) * rounding, py = y + (a[1] - y) * rounding;
          if (i === 0) path.moveTo(px, py);
          else path.lineTo(px, py);
          path.quadraticCurveTo(x, y, x + (b[0] - x) * rounding, y + (b[1] - y) * rounding);
        }
        path.closePath();
      }
      return path;
    }
    return { path: contour(0, .19), foam: contour(.51, .38), segments };
  }

  function shoreDetail(c, segments, s, seed) {
    const rng = random(seed ^ 817);
    for (const { x, y, vx, vy } of segments) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      // Short, broken vertical planes give the exposed bank depth.
      if (vx < 0) {
        for (let u = .13; u < .86;) {
          const len = .055 + .14 * rng(), depth = .048 + .093 * rng();
          const a = vx * u + vy * .076, b = vy * u - vx * .076;
          c.fillStyle = rng() < .52 ? '#0d3f4599' : '#f6ac6f75';
          c.beginPath();
          c.moveTo(a, b);
          c.lineTo(a - .014, b + depth);
          c.lineTo(a + len * vx, b + len * vy + depth * .77);
          c.lineTo(a + len * vx, b + len * vy);
          c.fill();
          u += len + .02;
        }
      }
      for (let j = 0; j < 11; j++) {
        const u = .09 + rng() * .82, d = rng() * .135 - .095;
        oval(c, vx * u + vy * d, vy * u - vx * d, .009 + rng() * .021, .011,
          j % 3 ? '#fffbd4d9' : '#c5834296', Math.atan2(vy, vx));
      }
      for (let j = 0; j < 8; j++) {
        const u = .12 + rng() * .76, d = .255 + rng() * .12;
        const a = vx * u + vy * d, b = vy * u - vx * d + .13;
        const r = .012 + .033 * rng();
        oval(c, a, b, r * 1.35, r, '#f4fff4cf');
        if (r > .035) oval(c, a, b, r * .8, r * .53, '#52d8c99e');
      }
      c.restore();
    }
  }

  const palettes = {
    grass: ['#b2e969', '#8bd959', '#62c65e', '#469f54', '#eeff94'],
    sand: ['#fff0ad', '#ffdb84', '#f7be69', '#ce884a', '#fffbd4'],
    stone: ['#688786', '#506f73', '#384f5c', '#203d49', '#acc0a4']
  };

  function ground(tile) {
    if (tile.kind === 'harbor' || tile.kind === 'sand') return 'sand';
    if (tile.kind === 'road' || tile.kind === 'lava') return 'stone';
    return 'grass';
  }

  function paintTile(c, tile, s, seed) {
    const type = ground(tile), palette = palettes[type];
    const rng = random(seed ^ Math.imul(tile.q, 73428767) ^ Math.imul(tile.r, 9122713));
    c.save();
    c.translate(tile.x, tile.y);
    c.scale(s, s);
    const hex = new Path2D();
    for (let j = 0; j < 6; j++) hex.lineTo(dx[j] / 2, dy[j] * H);
    hex.closePath();
    const light = c.createLinearGradient(-.36, -.87, .28, .96);
    light.addColorStop(0, palette[0]);
    light.addColorStop(.38 + rng() * .28, palette[1]);
    light.addColorStop(1, palette[2]);
    c.fillStyle = light;
    c.fill(hex);
    stroke(c, hex, '#174f4740', .031);
    c.clip(hex);
    c.globalAlpha = .44;
    for (let j = 0; j < 12; j++) {
      const x = rng() * 2 - 1, y = rng() * 1.8 - .9, r = .06 + rng() * .25;
      const color = j % 3 ? palette[2] : palette[0];
      oval(c, x, y, r, r * .41, color, -.17);
      oval(c, x + r * .74, y - .06, r * .63, r * .28, color, -.12);
    }
    c.globalAlpha = .64;
    for (let j = 0; j < 30; j++) {
      const x = rng() * 1.86 - .93, y = rng() * 1.66 - .83;
      const r = .012 + rng() ** 2 * .047;
      oval(c, x, y, r, r * .53, j % 3 ? palette[4] : palette[3], -.2);
    }
    if (type === 'sand') {
      for (let j = 0; j < 4; j++) {
        const x = rng() * 1.5 - .75, y = rng() * 1.4 - .7;
        wave(c, x, y, .085 + rng() * .1, '#eab05e', .018);
        wave(c, x, y - .025, .09, '#fffbd4', .017);
      }
    } else if (type === 'stone') {
      for (let j = 0; j < 9; j++) {
        const x = rng() * 1.8 - .9, y = rng() * 1.56 - .78, r = .04 + .14 * rng();
        c.fillStyle = '#29475491';
        c.beginPath();
        c.moveTo(x - r, y);
        c.lineTo(x - r * .52, y - .58 * r);
        c.lineTo(x + r * .51, y - .65 * r);
        c.lineTo(x + r, y);
        c.lineTo(x + r * .31, y + .41 * r);
        c.closePath();
        c.fill();
        oval(c, x - .24 * r, y - .49 * r, r * .54, .011, '#c6d9bb8f', -.19);
      }
    } else if (type === 'grass') {
      for (let j = 0; j < 5; j++) {
        const x = rng() * 1.5 - .75, y = rng() * 1.45 - .72;
        oval(c, x, y, .085, .027, '#479f58');
        for (let k = -1; k < 2; k++)
          oval(c, x + k * .041, y - .041, .018, .049 + rng() * .027, k ? '#409e50' : '#e5fa80', .68 * k);
      }
      if (rng() < .36) {
        c.globalAlpha = .94;
        const a = rng() * TAU, x = .63 * cos(a), y = .63 * sin(a);
        for (let j = 0; j < 3; j++) {
          const px = x + j * .08, py = y - (j % 2) * .085;
          oval(c, px, py + .025, .046, .022, '#549f48');
          oval(c, px, py, .038, .034, j === 1 ? '#ffb566' : '#fffaba');
          oval(c, px, py, .015, .015, '#ff9046');
        }
      }
    }
    c.restore();
  }

  function paintIsland(ctx, tiles, s, seed) {
    const xs = tiles.map(tile => tile.x), ys = tiles.map(tile => tile.y);
    const x = floor(min(...xs) - 2 * s), y = floor(min(...ys) - 2 * s);
    const page = sheet(ctx, ceil(max(...xs) + 2 * s - x), ceil(max(...ys) + 2 * s - y));
    const c = page.c, { path, foam, segments } = coastline(tiles, s);
    c.translate(-x, -y);
    const rim = (color, width) => stroke(c, path, color, width * s);
    c.save();
    c.translate(0, s * .13);
    rim('#03567338', 1.29);
    rim('#43e6d189', 1.18);
    rim('#77f5dba6', .91);
    rim('#b5ffe5bf', .69);
    rim('#f1fff0', .51);
    rim('#47c6b7', .4);
    rim('#114855', .27);
    c.restore();
    for (let i = 6; i > 0; i--) {
      c.save();
      c.translate(0, s * i * .025);
      rim(i === 6 ? '#123f48' : i > 3 ? '#246260' : '#a66b49', .19);
      c.restore();
    }
    rim('#784c36', .17);
    rim('#f5ae5b', .125);
    c.fillStyle = '#78bc57';
    c.fill(path);
    c.save();
    c.clip(path);
    for (const tile of tiles) paintTile(c, tile, s, seed);
    rim('#5a743954', .32);
    rim('#f6c26f', .26);
    rim('#ffe297', .21);
    rim('#fff1b1', .095);
    c.restore();
    c.setLineDash([s * .16, s * .18, s * .04, s * .31]);
    rim('#fffbd7', .037);
    shoreDetail(c, segments, s, seed);
    return Object.assign(page, { x, y, foam });
  }

  // Keep a value snapshot because the simulation may mutate its tiles in place.
  function sameGround(tiles, s, seed, scale) {
    if (!island || island.s !== s || island.seed !== seed || island.scale !== scale) return false;
    let i = 0;
    for (const tile of tiles) {
      if (tile.kind === 'water') continue;
      const prev = island.tiles[i++];
      if (!prev || prev.x !== tile.x || prev.y !== tile.y || prev.id !== tile.id ||
          prev.type !== ground(tile)) return false;
    }
    return i === island.tiles.length;
  }

  function land(ctx, tiles, s, t, seed) {
    if (s <= 0) return;
    if (!sameGround(tiles, s, seed, resolution(ctx))) {
      const solid = tiles.filter(tile => tile.kind !== 'water');
      if (!solid.length) return;
      island = paintIsland(ctx, solid, s, seed);
      island.s = s;
      island.seed = seed;
      island.tiles = solid.map(tile => ({ x: tile.x, y: tile.y, id: tile.id, type: ground(tile) }));
    }
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.drawImage(island.canvas, island.x, island.y, island.w, island.h);
    ctx.translate(s * .018 * cos(t * 1.5), s * (.13 + .033 * sin(t * 1.9)));
    ctx.setLineDash([s * .43, s * .37, s * .08, s * .23, s * .21, s * .74]);
    ctx.lineDashOffset = -t * s * .13;
    stroke(ctx, island.foam, '#cefff5aa', s * (.033 + .009 * sin(t * 1.9)));
    ctx.restore();
  }

  window.PocketTerrain = { sea, land };
})();

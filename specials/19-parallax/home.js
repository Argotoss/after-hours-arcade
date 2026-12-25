// Three ways back to Platform 19. Only the positions of the moving parts are saved.
(() => {
  'use strict';

  const pi = Math.PI, tau = 2 * pi;
  const gold = '#e9b96f', cream = '#fff2bf', ink = '#061d2a', mint = '#79f9d8';
  const clamp = t => Math.max(0, Math.min(1, t));
  function smooth(t) {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const mod = (v, n) => (v % n + n) % n;
  const two = n => String(n).padStart(2, '0');
  const turns = new WeakMap();
  const parts = [
    [['west', 'Left wing', 86, 374], ['loop', 'Moon loop', 378, 662], ['east', 'Right wing', 666, 954]],
    [['left', 'Left shutter', 158, 434], ['key', 'Front door key', 438, 602], ['right', 'Right shutter', 606, 882]],
    [['hour', 'Hour tower', 97, 413], ['minute', 'Minute tower', 627, 943]]
  ];
  const goals = [[2, 1, 2], [1, 1, 1], [23, 59]];
  const objectives = [
    'Unfold both wings and lift the moon loop to meet the rails.',
    'Open both shutters and turn the key to let the train inside.',
    'Wind the two towers back to 23:59 to open the clock.'
  ];

  function create(route) {
    return { route, pose: [[0, 0, 1], [0, 0, 0], [1, 2]][route] };
  }
  const ready = (s, i) => s.pose[i] === goals[s.route][i];
  const solved = s => s.pose.every((_, i) => ready(s, i));
  const objective = s => objectives[s.route];

  function controls(s) {
    return parts[s.route].map(([id, name, x, end], i) => {
      const v = s.pose[i];
      let action;
      if (s.route === 2) action = two(v) + '. Wind back one ' + id;
      else if (s.route === 1) action = (v ? 'Open. Close' : 'Closed. Open') + (i === 1 ? ' the door' : ' the shutter');
      else if (i === 1) action = v ? 'Raised. Lower the loop' : 'Lowered. Raise the loop';
      else action = ['Folded. Unfold halfway', 'Halfway. Unfold fully', 'Extended. Fold back'][v];
      return { id, x, y: 48, w: end - x, h: 406, label: name + ', ' + action + '.' };
    });
  }

  function press(s, id, dir = 1) {
    const i = parts[s.route].findIndex(p => p[0] === id);
    if (i < 0) return;
    const step = dir < 0 ? -1 : 1;
    turns.set(s, { id, before: s.pose.slice(), step });
    if (s.route === 2) {
      const minutes = mod(s.pose[0] * 60 + s.pose[1] - step * (i ? 1 : 60), 1440);
      s.pose = [Math.floor(minutes / 60), minutes % 60];
    } else {
      s.pose[i] = mod(s.pose[i] + step, goals[s.route][i] + 1);
    }
  }

  function hint(s) {
    if (solved(s)) return 'The line is open. Return home.';
    if (s.route === 2) {
      // Set minutes first since turning past midnight moves both drums.
      const i = ready(s, 1) ? 0 : 1, n = i ? 60 : 24;
      const back = (s.pose[i] + 1) % n, count = Math.min(back, n - back);
      return (back > n / 2 ? 'Drag down on' : 'Tap') + ' the ' + parts[2][i][0] +
        ' tower ' + (['', 'once', 'twice'][count] || count + ' times') + '.';
    }
    const i = s.pose.findIndex((_, j) => !ready(s, j));
    if (s.route === 1) return ['Open the left shutter.', 'Turn the brass key below the door.', 'Open the right shutter.'][i];
    if (i === 1) return 'Tap the moon to lift its loop.';
    return 'Tap the ' + (i ? 'right' : 'left') + ' wing ' + (s.pose[i] ? 'once.' : 'twice.');
  }
  function status(s) {
    if (solved(s)) return ['The moon is inside the bridge.', 'A little house inside your own.', '23:59 · The clock is open.'][s.route];
    if (s.route === 2) return s.pose.map(two).join(':') + ' · Each tap winds time back.';
    const n = s.pose.filter((_, i) => ready(s, i)).length;
    return n + (s.route ? ' of 3 locks open.' : ' of 3 spans in place.');
  }

  function paint(c, fill, edge, width) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(); }
  }
  function circle(c, x, y, r, fill, edge, width = 1) {
    c.beginPath(); c.arc(x, y, r, 0, tau);
    paint(c, fill, edge, width);
  }
  function box(c, x, y, w, h, r, fill, edge, width = 1) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    paint(c, fill, edge, width);
  }
  function path(c, points, edge, width = 1, fill) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    if (fill) c.closePath();
    paint(c, fill, edge, width);
  }
  function grad(c, y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function label(c, text, x, y, size, color) {
    c.fillStyle = color; c.font = 'bold ' + size + 'px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y);
  }

  const brass = (c, y, h) => grad(c, y, h, '#fff5c3', '#f0be72', '#975236', '#e7ac5e', '#74422a');
  const enamel = (c, y, h) => grad(c, y, h, '#31777a', '#12464d', '#092936', '#061d29');
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color; c.fillRect(x, y, w, h);
  }
  function star(c, x, y, r, color = cream) {
    const q = r * .19;
    path(c, [[x, y - r], [x + q, y - q], [x + r * .77, y], [x + q, y + q],
      [x, y + r], [x - q, y + q], [x - r * .77, y], [x - q, y - q]], null, 0, color);
  }
  function lamp(c, x, y, r, lit = true) {
    glow(c, x, y, 5 * r, lit ? '#ffd1788a' : '#59f5d894');
    circle(c, x, y, r, lit ? '#fff1aa' : mint, lit ? '#d28a43' : '#0a897c', 1);
    circle(c, x - r * .21, y - r * .27, r * .43, '#fffce1');
  }
  function moon(c, x, y, r, t) {
    glow(c, x, y, r * 2.8, '#84f9e3b0');
    glow(c, x, y, r * 1.6, '#ffeea6cc');
    for (const k of [1.08, 1.13, 1.46]) circle(c, x, y, r * k, null, '#ebffdb62', 1.1);
    c.save();
    circle(c, x, y, r, grad(c, y - r, r * 2, '#ffffed', '#fff5c6', '#ffcf83'), '#ffffdf', 3);
    c.clip();
    for (let i = 0; i < 37; i++) {
      const a = i * 11.6, d = r * (.76 + .25 * Math.sin(i * 2.46));
      circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.035 + (i % 5) * .023), '#cc8f531b');
    }
    c.restore();
    for (let i = 0; i < 3; i++) {
      const a = t * .1 + tau * i / 3;
      star(c, x + Math.cos(a) * r * 1.13, y + Math.sin(a) * r * 1.13, 6);
    }
  }

  // The waterfront drifts more slowly than the inverted town under the rails.
  function skyline(c, t, depth, pan) {
    c.save();
    const color = ['#368795', '#145367', '#092e40'][depth];
    const base = [303, 343, 396][depth];
    const seed = depth * 155;
    c.translate(-pan * (depth + 1), base);
    if (depth === 2) c.scale(1, -1);
    for (let x = -106, i = 0; x < 1190; i++) {
      const w = 12 + (i * 43.53 + seed) % 27;
      const y = -24 - (Math.sin(i * 38.3 + seed) + 1) * (depth === 2 ? 31 : 50);
      const m = x + w / 2;
      rect(c, x, y, w + 1, -y, color);
      rect(c, x - 1, y + 2, w + 2, 3, color);
      if (i % 3 === depth) {
        rect(c, x + w * .17, y - 10, w * .66, 14, color);
        if (i % 2) circle(c, m, y - 10, w * .33, color);
        else path(c, [[x + 2, y - 8], [m, y - w - 24], [x + w - 2, y - 8]], null, 0, color);
        rect(c, m - .8, y - w - 31, 1.6, w + 23, color);
        if (depth) circle(c, m, y - w - 31, 1.6, cream);
      }
      if (depth) {
        for (let a = 4; a < w - 3; a += 7) for (let b = 8; b < -y; b += 10) {
          const n = Math.floor(x) + a + b * 3;
          if (n % 5 > 1) continue;
          rect(c, x + a, y + b, 2.7, 5, n % 4 ? '#ffcb7599' : '#ffe499');
        }
        if (i % 6 === 1) {
          const pulse = .5 + .5 * Math.sin(t * 1.7 + i);
          glow(c, m, y + 12, 10 + pulse * 17, '#ffbd5b70');
        }
      }
      x += w;
    }
    c.restore();
  }

  const farLine = [[-32, 211], [98, 194, 258, 107, 178, 76],
    [125, 57, 78, 162, 216, 205], [279, 225, 327, 213, 444, 280]];
  function sky(c, route, f) {
    const t = f.time, pan = Math.sin(t * .14) * 5 + smooth(f.run) * 31;
    rect(c, 0, 0, 1040, 480, grad(c, 0, 480, '#061932', '#0d5270', '#39abae', '#f5cb91', '#157183', ink));
    if (route) rect(c, 0, 0, 1040, 277, grad(c, 0, 277,
      route === 1 ? '#803b715c' : '#2c1a6a8c', '#ffc48900'));
    if (f.run) {
      c.save(); c.globalAlpha *= smooth(f.run);
      rect(c, 0, 0, 1040, 327, grad(c, 0, 327, '#485989', '#ec967aa6', '#ffedb9'));
      c.restore();
    }
    for (let i = 0; i < 102; i++) {
      const x = (i * 371.23) % 1051 - pan * .12, y = 11 + (i * 117.53) % 192;
      const r = 1 + .6 * Math.cos(i * 5 + t);
      if (i % 10) circle(c, x, y, r, '#e5fff1c9');
      else star(c, x, y, 3 + 2 * r);
    }
    moon(c, [520, 782, 520][route], [141, 130, 212][route], [90, 99, 158][route], t);
    for (let i = 0; i < 9; i++) {
      const x = mod(i * 188 + t * (i % 3 + 3), 1400) - 320;
      const y = 71 + i * 21;
      c.beginPath(); c.moveTo(x, y);
      c.bezierCurveTo(x + 76, y - 2, x + 102, y - 5, x + 134, y - 11);
      c.bezierCurveTo(x + 172, y - 42, x + 183, y - 13, x + 208, y - 11);
      c.quadraticCurveTo(x + 235, y - 7, x + 294, y);
      paint(c, '#e4ffe131');
      rect(c, x + 31, y + 4, 125, 1.2, '#fcffd64f');
    }
    skyline(c, t, 0, pan);
    for (let k = 0; k < 2; k++) {
      c.save();
      if (k) { c.translate(1040, 53); c.scale(-1, .84); }
      c.translate(-pan * .7, 0);
      c.beginPath(); c.moveTo(...farLine[0]);
      for (const curve of farLine.slice(1)) c.bezierCurveTo(...curve);
      paint(c, null, '#0f4558b3', 8);
      c.setLineDash([1.5, 6]); paint(c, null, '#153546bb', 12);
      c.setLineDash([]); paint(c, null, '#ffd394ad', 3.5); paint(c, null, '#0a4b58', 1.7);
      const light = at(distantRail, mod(t * 38 + k * 82 + 227, distantRail.lengthPx));
      lamp(c, light.x, light.y, 3.2);
      c.restore();
    }
    skyline(c, t, 1, pan);
    rect(c, 0, 340, 1040, 140, grad(c, 340, 140, '#124159', '#23687a', '#071d2c'));
    skyline(c, t, 2, -pan * .53);
    rect(c, 0, 330, 1040, 150, grad(c, 330, 150, '#06192000', '#06192495'));
    for (let i = 0; i < 35; i++) {
      const x = mod(i * 77.5 - pan, 1040), y = 342 + mod(i * 13.79 + t * (i % 7 + 4), 140);
      rect(c, x, y - 9, 1, 10, '#9de9d85a');
      circle(c, x, y, 1.3, i % 2 ? '#f5c376' : '#94dbc9');
    }
  }

  // Sample once in rail coordinates so the engine and coaches turn on the same line.
  function rail(points) {
    const p = [{ x: points[0][0], y: points[0][1], d: 0 }];
    for (const segment of points.slice(1)) {
      const a = p[p.length - 1];
      const [u, v, w, z, endX, endY] = segment;
      const n = segment.length === 2 ? 1 : 40;
      for (let i = 1; i <= n; i++) {
        const t = i / n, q = 1 - t, b = p[p.length - 1];
        const x = n === 1 ? u : q ** 3 * a.x + 3 * q * t * (q * u + t * w) + t ** 3 * endX;
        const y = n === 1 ? v : q ** 3 * a.y + 3 * q * t * (q * v + t * z) + t ** 3 * endY;
        p.push({ x, y, d: b.d + Math.hypot(x - b.x, y - b.y) });
      }
    }
    p.lengthPx = p[p.length - 1].d;
    return p;
  }
  function at(p, d) {
    let a = 0, b = p.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (p[m].d < d) a = m;
      else b = m;
    }
    const u = p[a], v = p[b], t = (d - u.d) / (v.d - u.d || 1);
    return { x: mix(u.x, v.x, t), y: mix(u.y, v.y, t), angle: Math.atan2(v.y - u.y, v.x - u.x) };
  }
  const distantRail = rail(farLine);
  function track(c, p, lit) {
    c.save();
    c.lineCap = 'butt';
    c.beginPath();
    for (const pt of p) c.lineTo(pt.x, pt.y);
    paint(c, null, '#041624', 22);
    paint(c, null, '#b67847', 18);
    paint(c, null, '#082936', 15);
    c.setLineDash([3.5, 7]);
    paint(c, null, '#d39a61', 16);
    c.setLineDash([]);
    paint(c, null, lit ? mint : cream, 10);
    paint(c, null, '#153a42', 5);
    c.restore();
  }

  function carriage(c, engine, d) {
    rect(c, -34, -18, 68, 5, ink);
    box(c, -29, -23, 58, 11, 3, '#4b2421', gold, 1.2);
    for (const x of [-19, -6, 8, 21]) {
      circle(c, x, -10, 7.3, ink, '#eab576', 1.3);
      circle(c, x, -10, 4.7, '#aa4430', '#6f3726');
      circle(c, x, -10, 2, gold);
    }
    const dx = 3.4 * Math.cos(d / 7), dy = 3.4 * Math.sin(d / 7);
    path(c, [[-19 + dx, -10 + dy], [21 + dx, -10 + dy]], cream, 1.8);
    if (engine) {
      box(c, -8, -38, 37, 21, 7, grad(c, -38, 21, '#e88248', '#aa3325', '#552723'), cream, 1.6);
      for (const x of [-1, 10, 23]) rect(c, x, -37, 2.5, 18, gold);
      box(c, -3, -44, 9, 8, [4, 4, 1, 1], '#cc963e', cream);
      path(c, [[14, -38], [12, -50], [24, -50], [21, -38]], gold, 1.2, ink);
      box(c, 10, -53, 16, 5, 2, '#95452c', gold);
      box(c, -30, -48, 25, 30, 2, '#c2472c', gold, 1.5);
      box(c, -26, -44, 16, 16, [5, 5, 1, 1], cream, '#703727', 1.5);
      rect(c, -19, -44, 2, 16, '#9a523a');
      box(c, -33, -52, 31, 6, 3, '#112e38', gold, 1.5);
      path(c, [[26, -17], [35, -7], [25, -7]], gold, 1, '#ac3725');
      const beam = c.createLinearGradient(30, 0, 115, 0);
      beam.addColorStop(0, '#fff3a9a8'); beam.addColorStop(1, '#ffefae00');
      path(c, [[32, -31], [115, -52], [115, -9], [32, -24]], null, 0, beam);
      lamp(c, 30, -28, 5.2);
    } else {
      box(c, -29, -42, 58, 26, 4, enamel(c, -42, 27), cream, 1.6);
      box(c, -31, -45, 62, 6, 3, '#082636', gold, 1.4);
      for (let k = -2; k <= 2; k++) {
        box(c, k * 10.5 - 4, -36, 8, 13, [3, 3, 1, 1], grad(c, -36, 13, '#ffbe51', '#fffaca'), gold, .8);
        rect(c, k * 10.5 - 4, -32, 8, 1, '#a95837');
      }
      rect(c, -27, -21, 54, 2, gold);
    }
  }
  function train(c, p, d, f, { min = -Infinity, max = Infinity, scale = () => 1 } = {}) {
    if (d >= min && d < max) {
      const size = scale(d);
      const v = at(p, d);
      c.save();
      c.translate(v.x, v.y); c.rotate(v.angle); c.scale(size, size);
      for (let i = 0; i < 9; i++) {
        const q = mod(f.time * .59 + i / 9, 1);
        c.save(); c.globalAlpha *= (1 - q) * .63;
        circle(c, 18 - 78 * q + 4 * Math.sin(q * 14), -55 - 48 * q, 3 + q * 14, '#fff3d4');
        c.restore();
      }
      c.restore();
    }
    const cars = [d];
    for (let i = 0; i < 2; i++) {
      const a = cars[i];
      cars.push(a - 63 * scale(a - 31.5 * scale(a)));
    }
    for (let i = 2; i >= 0; i--) {
      const u = cars[i];
      if (u < min || u >= max) continue;
      const size = scale(u), v = at(p, u);
      const a = at(p, u - 18 * size), b = at(p, u + 18 * size);
      c.save();
      c.translate(v.x, v.y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); c.scale(size, size);
      carriage(c, !i, d);
      c.restore();
    }
  }
  function handle(c, x, y, open, hot, glyph) {
    const edge = open ? mint : cream;
    c.save(); c.translate(x, y);
    if (hot) { glow(c, 0, 0, 83, '#efdf8999'); c.scale(1.055, 1.055); }
    circle(c, 0, 5, 44, '#081924', '#693f26', 2);
    circle(c, 0, 0, 43, brass(c, -43, 86), hot ? '#fff' : gold, 2.4);
    circle(c, 0, 0, 36, '#07313d', '#88522c', 2);
    for (let j = 0; j < 24; j++) {
      rect(c, -1, -35, 2, j % 3 ? 2 : 5, j % 3 ? '#bf894f' : edge);
      c.rotate(tau / 24);
    }
    circle(c, 0, 0, 27, hot ? '#236168' : enamel(c, -27, 54), edge, 1.6);
    if (open) path(c, [[-13, 0], [-4, 9], [14, -11]], mint, 5);
    else if (glyph === '↓' || glyph === '↑') {
      if (glyph === '↑') c.rotate(pi);
      path(c, [[0, -13], [0, 13]], cream, 4);
      path(c, [[-12, 1], [0, 13], [12, 1]], cream, 4);
    } else {
      c.beginPath(); c.arc(0, 0, 14, -2.94, 2.29); paint(c, null, cream, 3.7);
      path(c, [[-20, -12], [-14, -2], [-3, -7]], cream, 3.7);
    }
    c.restore();
  }

  const loopPoints = [[380, 292], [450, 292, 469, 289, 520, 250],
    [577, 206, 641, 194, 641, 135], [641, 75, 588, 34, 520, 34],
    [452, 34, 399, 75, 399, 135], [399, 194, 463, 206, 520, 250],
    [571, 289, 590, 292, 660, 292]];
  const loop = rail(loopPoints);
  const overpass = rail([[0, 292], ...loopPoints, [1040, 292]]);

  function truss(c, x, y, w, a, lit) {
    c.save(); c.translate(x, y); c.rotate(a);
    const n = Math.round(w / 27), color = lit ? '#55cabc' : '#ad855a';
    path(c, [[0, 5], [w, 5], [w - 9, 31], [10, 31]], ink, 4, '#144855');
    for (let i = 0; i < n; i++) {
      const left = i * w / n, right = (i + 1) * w / n;
      path(c, [[left, 7], [(left + right) / 2, 30], [right, 7]], ink, 6);
      path(c, [[left, 7], [(left + right) / 2, 30], [right, 7]], color, 2);
    }
    path(c, [[9, 31], [w - 9, 31]], gold, 2.7);
    track(c, [{ x: 0, y: 0 }, { x: w, y: 0 }], lit);
    c.restore();
  }

  function pier(c, x, top) {
    c.save(); c.translate(x, top);
    path(c, [[-25, 0], [-12, 88], [-24, 182], [24, 182], [12, 88], [25, 0]], '#9b6946', 2, ink);
    for (const k of [-1, 1]) {
      path(c, [[17 * k, 0], [7 * k, 88], [15 * k, 182]], '#367076', 4);
      path(c, [[30 * k, 0], [17 * k, 60], [5 * k, 78]], '#b8874f', 1.5);
    }
    for (const y of [26, 35, 84, 138, 150]) {
      const w = y === 84 ? 18 : 28;
      box(c, -w, y, 2 * w, 7, 2, brass(c, y, 7), ink);
    }
    for (const y of [56, 106, 124]) box(c, -3, y, 6, 12, 3, cream, '#ba7444');
    c.restore();
  }

  // The house starts on the underside of the last span and folds over the deck.
  function landing(c, run) {
    const turn = pi * smooth((run - .53) / .32);
    c.save(); c.translate(946, 305);
    c.transform(1, 0, -.26 * Math.sin(turn), -Math.cos(turn), 0, 0);
    const lit = run > .72;
    box(c, -56, -84, 112, 80, 2, enamel(c, -84, 80), gold, 2);
    box(c, 27, -124, 15, 41, 2, '#723629', gold, 1.5);
    path(c, [[-69, -79], [0, -141], [69, -79]], ink, 5, '#a3472d');
    path(c, [[-69, -79], [0, -141], [69, -79]], gold, 2);
    path(c, [[-49, -79], [0, -124], [49, -79]], '#feb66c', 2, '#79332a');
    circle(c, 0, -97, 13, lit ? cream : '#123447', gold, 2);
    path(c, [[-12, -97], [12, -97]], '#753826', 2);
    path(c, [[0, -109], [0, -85]], '#753826', 2);
    for (const x of [-36, 0, 36]) {
      box(c, x - 11, -68, 22, 53, [11, 11, 2, 2], lit ? grad(c, -68, 53, '#ffc868', '#fff8c4') : '#112435', gold, 2);
      rect(c, x - 1, -67, 2, 49, '#76402d');
      rect(c, x - 11, -52, 22, 2, '#76402d');
      if (lit) glow(c, x, -57, 34, '#ffbe6e7c');
    }
    if (lit) glow(c, 0, -97, 44, '#ffe19289');
    for (let i = 0; i < 3; i++) {
      const w = 58 + i * 6;
      box(c, -w, -15 + i * 5, 2 * w, 5, 1, '#134551', gold);
    }
    c.restore();
  }

  function bridge(c, f, pose) {
    const lift = (1 - pose[1]) * 59;
    const mid = overpass.lengthPx / 2, d = mix(145, overpass.lengthPx - 112, smooth(f.run));
    landing(c, f.run);
    for (const k of [0, 2]) {
      c.save();
      if (k) { c.translate(1040, 0); c.scale(-1, 1); }
      pier(c, 170, 292);
      pier(c, 380, 303 + lift);
      for (const x of k ? [158] : [49, 122]) {
        path(c, [[x, 292], [x, 191], [x + 12, 183]], ink, 5);
        path(c, [[x, 292], [x, 191], [x + 12, 183]], gold, 1.5);
        lamp(c, x + 12, 189, 5);
      }
      truss(c, 0, 292, 170, 0, true);
      const a = (2 - pose[k]) * .54;
      const w = 105 * Math.cos(a), h = 105 * Math.sin(a), x = 170 + w, y = 292 - h;
      if (a) {
        c.setLineDash([6, 9]);
        path(c, [[170 + w * 2, 292], [380, 292]], '#fff7b6be', 3);
        c.setLineDash([]);
        circle(c, 380, 292, 9, '#1b3d43', cream, 2);
      }
      for (const [u, v] of [[x, y], [170 + 2 * w, 292]]) {
        path(c, [[267, 393], [u, v]], ink, 13);
        path(c, [[267, 393], [u, v]], '#a87543', 8);
        path(c, [[267, 393], [u, v]], '#f2d794', 2);
      }
      truss(c, 170, 292, 105, -a, !a);
      truss(c, x, y, 105, a, !a);
      for (const [px, py] of [[170, 292], [x, y], [170 + 2 * w, 292]]) {
        circle(c, px, py, 11, ink, gold, 3);
        lamp(c, px, py, 4.5, !!a);
      }
      for (const u of [380, 460]) {
        path(c, [[u, 288 + lift], [520, 395]], ink, 10);
        path(c, [[u, 288 + lift], [520, 395]], '#c89556', 4);
      }
      c.restore();
      handle(c, k ? 773 : 267, 393, !a, f.hover === parts[0][k][0], '↓');
    }
    // At the crossover the outbound train passes under its own return track.
    const split = (loop.length - 1) / 2;
    for (let i = 0; i < 2; i++) {
      c.save(); c.translate(0, lift);
      track(c, i ? loop.slice(split) : loop.slice(0, split + 1), !lift);
      lamp(c, i ? 660 : 380, 292, 6.5, !!lift);
      c.restore();
      train(c, overpass, d, f, i ? { min: mid } : { max: mid });
    }
    handle(c, 520, 395, !lift, f.hover === 'loop', '↑');
  }

  const spiral = rail([[0, 321], [315, 321], [395, 321, 451, 346, 535, 346],
    [732, 346, 764, 166, 520, 166], [324, 166, 307, 266, 520, 266]]);
  const dollScale = d => 1 - .81 * smooth((d - 306) / (spiral.lengthPx - 306));

  // The rails and the gaps between sleepers shrink with the rolling stock.
  function buildSpiral() {
    const edge = offset => spiral.map((pt, i) => {
      const a = spiral[Math.max(0, i - 1)], b = spiral[Math.min(spiral.length - 1, i + 1)];
      const angle = Math.atan2(b.y - a.y, b.x - a.x), w = dollScale(pt.d) * offset;
      return [pt.x - Math.sin(angle) * w, pt.y + Math.cos(angle) * w];
    });
    const bands = [11, 9, 7.5, 5, 2.5].map(w => edge(w).concat(edge(-w).reverse()));
    const ties = [];
    for (let d = 0; d < spiral.lengthPx; d += 10.5 * dollScale(d)) {
      const v = at(spiral, d), size = dollScale(d);
      const x = Math.sin(v.angle) * 8 * size, y = Math.cos(v.angle) * 8 * size;
      ties.push({ points: [[v.x - x, v.y + y], [v.x + x, v.y - y]], width: 3.3 * size });
    }
    return { bands, ties };
  }
  const spiralBed = buildSpiral();
  function spiralTrack(c, lit) {
    const band = (i, color) => path(c, spiralBed.bands[i], null, 0, color);
    band(0, ink); band(1, '#b67847'); band(2, '#082936');
    for (const tie of spiralBed.ties) path(c, tie.points, '#d39a61', tie.width);
    band(3, lit ? mint : cream); band(4, '#153a42');
  }

  function gable(c, f) {
    box(c, 263, 137, 514, 239, 7, enamel(c, 137, 239), '#834d31', 5);
    for (const x of [273, 291, 749, 767]) {
      rect(c, x - 4, 154, 8, 205, '#082533');
      rect(c, x - 3, 154, 2, 205, gold);
      for (let y = 172; y < 350; y += 38) circle(c, x, y, 3.5, gold, ink);
    }
    box(c, 251, 354, 538, 23, 5, brass(c, 354, 23), ink, 3);
    box(c, 282, 374, 476, 18, 3, enamel(c, 374, 18), gold, 2);
    for (const k of [-1, 1]) {
      c.save(); c.translate(520, 387); c.scale(k, 1);
      path(c, [[0, 26], [213, 3], [209, -12], [0, -12]], gold, 2, ink);
      for (let i = 3; i <= 10; i++) circle(c, i * 19, -1, 3, i % 2 ? '#f5b361' : '#ffe5a7');
      c.restore();
    }
    for (let i = 0; i < 7; i++) {
      const t = mod(f.time * .35 + i / 7, 1);
      circle(c, 659 + 46 * t + 6 * Math.sin(t * 11), 58 - 50 * t, 3 + t * 9, '#fff3d43a');
    }
    box(c, 642, 54, 35, 70, 3, '#863a29', gold, 2);
    for (let i = 0; i < 4; i++) rect(c, 643, 65 + i * 10, 33, 2, '#c27b4f');
    box(c, 637, 50, 45, 10, 3, brass(c, 50, 10), ink, 2);
    c.save();
    path(c, [[236, 150], [520, 31], [804, 150]], ink, 9, grad(c, 31, 120, '#d4773f', '#89382c', '#55262b'));
    c.clip();
    for (let i = 0; i < 8; i++) {
      const y = 35 + i * 15;
      for (let j = 0; j < 20; j++) {
        const x = 209 + (i % 2) * 16 + j * 32;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y + 15, x + 32, y);
        paint(c, null, '#572732', 3); paint(c, null, '#e78a516e', 1.4);
      }
    }
    c.restore();
    for (const s of [-1, 1]) {
      path(c, [[520, 31], [520 + s * 289, 151]], ink, 12);
      path(c, [[520, 31], [520 + s * 289, 151]], gold, 7);
      path(c, [[520, 31], [520 + s * 289, 151]], cream, 2);
      for (let i = 1; i <= 7; i++) circle(c, 520 + s * (40 + 25 * i), 137, 3.4, cream, '#ae653a');
    }
    box(c, 230, 143, 580, 13, 4, brass(c, 143, 13), ink, 2.5);
    circle(c, 520, 100, 34, ink, gold, 3);
    circle(c, 520, 100, 27, grad(c, 73, 54, '#ef9950', '#ffe69a'), cream, 2);
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12;
      path(c, [[520, 100], [520 + 27 * Math.cos(a), 100 + 27 * Math.sin(a)]], '#7a4528', 2);
    }
    circle(c, 520, 100, 17, '#163b3f', gold, 2);
    label(c, '19', 520, 100, 18, cream);
    glow(c, 520, 100, 53, '#ffc35645');
  }

  function shutter(c, pose, hot) {
    const z = Math.cos(pose * pi), w = Math.abs(z) * 132;
    c.save(); c.translate(304, 155);
    c.save(); c.scale(z < 0 ? -1 : 1, 1);
    box(c, -3, 0, w + 6, 201, 4, enamel(c, 0, 201), hot ? cream : gold, 3);
    if (w > 24) {
      box(c, 8, 8, w - 16, 185, 3, '#092537', '#ae7645', 2);
      for (let i = 0; i < 10; i++) {
        const y = 16 + i * 17;
        box(c, 12, y, w - 24, 14, 2, grad(c, y, 14, '#43938a', '#155458', '#0d303c'));
        rect(c, 13, y, w - 26, 1.5, '#c4e7b6ac');
      }
    }
    for (const y of [26, 172]) {
      const u = w * .42;
      path(c, [[0, y - 6], [u, y - 4], [u + 11, y], [u, y + 4], [0, y + 6]], ink, 1.8, brass(c, y - 6, 12));
      circle(c, u, y, 3, ink, gold);
      box(c, -6, y - 14, 12, 28, 4, brass(c, y - 14, 28), ink, 1.5);
    }
    c.restore();
    handle(c, z * 72, 81, pose === 1, hot, '↶');
    c.restore();
  }

  function frontDoor(c, pose, hot) {
    if (pose < 1) {
      c.save();
      c.beginPath(); c.rect(432, 155, 176, 202); c.clip();
      c.translate(520, 150 - 208 * pose);
      box(c, -83, 0, 166, 205, 5, grad(c, 0, 205, '#602a27', '#a05033', '#572527'), gold, 4);
      for (let i = -4; i <= 4; i++) rect(c, i * 18, 6, 2, 189, '#54292599');
      box(c, -61, 17, 122, 171, [61, 61, 5, 5], '#613020', gold, 2);
      box(c, -54, 24, 108, 157, [54, 54, 3, 3], '#823c2a', '#c07a48', 2);
      circle(c, 0, 88, 42, brass(c, 46, 84), '#452528', 3);
      circle(c, 0, 88, 34, hot ? '#215d5e' : '#102d37', gold, 2);
      circle(c, 0, 82, 11, cream);
      path(c, [[0, 77], [-11, 106], [11, 106]], null, 0, cream);
      for (const x of [-32, 32]) box(c, x - 16, 145, 32, 23, 2, '#472124', '#d09059', 1.5);
      c.restore();
    }
    c.save(); c.translate(520, 405);
    if (hot) glow(c, 0, 0, 83, '#ffb8599c');
    circle(c, 0, 0, 48, ink, brass(c, -46, 92), 5);
    circle(c, 0, 0, 40, enamel(c, -40, 80), pose === 1 ? mint : gold, 2);
    c.rotate(pose * pi / 2);
    path(c, [[0, 1], [0, -31], [14, -31], [14, -23], [7, -23], [7, -17], [0, -17]], gold, 6);
    circle(c, 0, 14, 13, null, gold, 7);
    path(c, [[-1.5, 1], [-1.5, -33], [14, -33]], cream, 1.9);
    circle(c, 0, 14, 16, null, cream, 1.5);
    c.restore();
  }

  // A second, furnished house stands in the first one's front room.
  function room(c, f) {
    box(c, 302, 151, 436, 207, 5, grad(c, 151, 207, '#0f3348', '#388589', '#f7be7e', '#214453'), gold, 3);
    for (let i = 0; i < 31; i++) circle(c, 314 + (i * 73.24) % 402, 170 + (i * 47.32) % 83, .8, cream);
    for (let i = 0; i < 16; i++) {
      const x = 306 + i * 26, y = 260 + Math.sin(i * 42) * 21;
      rect(c, x, y, 27, 354 - y, '#175065');
      for (let j = 0; j < 5; j++) rect(c, x + 4 + (j % 2) * 10, y + 6 + j * 8, 3, 5, '#ffd579ad');
    }
    glow(c, 520, 235, 118, '#ffdb8dcd');
    box(c, 473, 215, 94, 55, 2, '#8e4931', gold, 1.6);
    path(c, [[462, 216], [520, 186], [578, 216]], gold, 2.5, '#863627');
    circle(c, 520, 204, 7, '#fff7b2', '#54252c', 1.4);
    path(c, [[514, 204], [526, 204]], '#993e29', 1.3);
    path(c, [[520, 198], [520, 210]], '#993e29', 1.3);
    for (const x of [482, 558]) {
      box(c, x - 7, 225, 14, 28, [7, 7, 1, 1], '#f4c572', '#54252c', 1.3);
      rect(c, x - .7, 225, 1.4, 28, '#61322b');
      rect(c, x - 7, 235, 14, 1, '#61322b');
    }
    box(c, 491, 216, 58, 51, [18, 18, 0, 0], grad(c, 216, 51, '#391d27', '#954735', '#533020'), gold, 1.3);
    for (const k of [-1, 1]) {
      c.save(); c.translate(520, 0); c.scale(k, 1);
      path(c, [[22, 219], [14, 220], [22, 240], [15, 265], [28, 265], [28, 230]], '#ca653c', .7, '#8f2d2b');
      path(c, [[19, 240], [27, 241]], gold, 1.5);
      c.restore();
    }
    rect(c, 504, 247, 32, 3, '#e9b179'); rect(c, 518, 249, 4, 15, '#78432a');
    box(c, 513, 239, 13, 8, [1, 1, 4, 4], cream, '#d38d5e', .7);
    circle(c, 528, 242, 2.6, null, cream, 1.4);
    for (let j = 0; j < 2; j++) {
      const x = 517 + j * 5;
      c.beginPath(); c.moveTo(x, 237);
      c.bezierCurveTo(x - 5, 233, x + 5 * Math.sin(f.time * 2 + j), 230, x - 1, 226);
      paint(c, null, '#fff4ceba', .9);
    }
    glow(c, 520, 239, 33, '#ffc76951');
    box(c, 466, 267, 108, 6, 1, '#132f39', gold, 1.4);
    for (const x of [480, 560]) rect(c, x - 2, 273, 4, 54, ink);
  }

  function house(c, f, pose) {
    const zoom = 1 + .99 * smooth((f.run - .15) / .56) + 2.06 * smooth((f.run - .71) / .29);
    c.save(); c.translate(520, 232); c.scale(zoom, zoom); c.translate(-520, -232);
    for (const x of [96, 296, 744]) pier(c, x, x === 96 ? 321 : 369);
    gable(c, f);
    room(c, f);
    // Swing through the edge-on position, changing sides of the track as we go.
    for (let layer = 0; layer < 2; layer++) {
      if (layer) {
        spiralTrack(c, f.clear);
        train(c, spiral, mix(139, spiral.lengthPx, smooth(f.run)), f, { scale: dollScale });
      }
      for (const i of [0, 2]) {
        if ((pose[i] < .5) !== !!layer) continue;
        c.save();
        if (i) { c.translate(1040, 0); c.scale(-1, 1); }
        shutter(c, pose[i], f.hover === parts[1][i][0]);
        c.restore();
      }
    }
    frontDoor(c, pose[1], f.hover === 'key');
    c.restore();
  }

  const ramp = [424, 315, 431, 212, 520, 212];
  const crossing = rail([[0, 315], [305, 315], ramp, [609, 212, 616, 315, 735, 315], [1040, 315]]);
  const approach = rail([[0, 315], [305, 315]]), leaf = rail([[305, 315], ramp]);

  function tower(c, x, i, v, hot, locked) {
    c.save(); c.translate(x, 0);
    box(c, -74, 128, 148, 370, 8, enamel(c, 128, 336), '#a5714a', 3);
    for (const k of [-1, 1]) {
      rect(c, k * 65 - 4, 128, 8, 356, '#082535');
      rect(c, k * 65 - 1, 128, 2, 356, gold);
      box(c, k * 50 - 4, 351, 8, 79, 4, grad(c, 351, 79, '#f58646', cream, '#c5743f'), ink, 2);
      for (let j = 0; j < 5; j++) rect(c, k * 50 - 5, 358 + 16 * j, 10, 2, ink);
    }
    // The upper floors are the escapement. Their numerals roll across the seam.
    c.beginPath(); c.moveTo(-78, 118);
    c.bezierCurveTo(-75, 64, -18, 83, 0, 44);
    c.bezierCurveTo(18, 83, 75, 64, 78, 118);
    paint(c, enamel(c, 45, 70), ink, 4);
    for (let j = -3; j <= 3; j++) {
      c.beginPath(); c.moveTo(0, 44); c.bezierCurveTo(j * 6, 83, j * 24, 67, j * 24, 115);
      paint(c, null, gold, 1.8);
    }
    path(c, [[0, 31], [0, 59]], gold, 3);
    lamp(c, 0, 36, 5);
    for (const y of [108, 266, 328, 446]) box(c, -88, y, 176, 12, 3, brass(c, y, 12), ink, 2);
    box(c, -83, 114, 166, 157, 8, enamel(c, 114, 157), hot ? cream : gold, hot ? 4 : 2);
    box(c, -71, 125, 142, 100, 8, grad(c, 125, 100, '#031721', '#163745', '#051b25'), gold, 2);
    c.save(); c.clip();
    const n = Math.floor(v), partial = v - n;
    for (let j = 0; j <= 1; j++) {
      const value = two(mod(n + j, i ? 60 : 24));
      label(c, value, 0, 178 + 101 * (j - partial), 85, cream);
    }
    rect(c, -72, 173, 144, 2.8, '#31221f99');
    rect(c, -72, 176, 144, 1.3, '#ffefac50');
    c.restore();
    label(c, i ? 'MINUTES' : 'HOURS', 0, 246, 21, locked ? mint : gold);
    handle(c, 0, 389, locked, hot, '↶');
    c.restore();
  }

  function clockFace(c, f, minutes) {
    c.save(); c.translate(520, 212);
    c.save(); c.translate(0, 130); c.rotate(.23 * Math.sin(f.time * 2.34));
    path(c, [[0, 0], [0, 92]], ink, 12);
    path(c, [[0, 0], [0, 92]], gold, 5);
    circle(c, 0, 84, 26, brass(c, 58, 52), ink, 3);
    circle(c, 0, 84, 18, '#15434b', gold, 2); star(c, 0, 84, 14);
    c.restore();
    circle(c, 0, 0, 179, brass(c, -179, 358), ink, 5);
    circle(c, 0, 0, 171, '#113345', cream, 1.3);
    circle(c, 0, 0, 157, grad(c, -157, 314, '#fffde3', '#ffefba', '#eab576'), gold, 4);
    circle(c, 0, 0, 110, null, '#be8851', 1.6);
    circle(c, 0, 0, 105, null, '#be8851', .9);
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      rect(c, major ? -2.2 : -1, -151, major ? 4.4 : 2, major ? 13 : 6, '#633b2c');
      circle(c, 0, -165, major ? 3.3 : 1.4, major ? cream : gold);
      if (major) {
        path(c, [[0, -44], [-6, -72], [0, -101], [6, -72]], '#bc874944', 1, '#ca7f3822');
      }
      c.rotate(tau / 60);
    }
    for (let i = 0; i < 12; i++) {
      const a = tau * i / 12;
      label(c, String(i || 12), 124 * Math.sin(a), -124 * Math.cos(a), i % 3 ? 19 : 26, '#4e3430');
    }
    for (const i of [0, 1]) {
      const h = i ? 135 : 93, w = i ? 5 : 9;
      c.save(); c.rotate(minutes * tau / (i ? 60 : 720));
      path(c, [[0, -h], [-w, -h * .72], [-w * .4, -h * .58], [-w, 19], [0, 32],
        [w, 19], [w * .4, -h * .58], [w, -h * .72]], '#7c482d', 1.1, i ? '#b4442b' : '#102d38');
      circle(c, 0, -h * .72, w * .5, gold);
      c.restore();
    }
    c.restore();
  }

  function midnight(c, f, pose, s) {
    clockFace(c, f, f.minutes);
    const open = f.locks[0] * f.locks[1];
    for (let i = 0; i < 2; i++) {
      const cx = i ? 802 : 238;
      tower(c, cx, i, pose[i], f.hover === parts[2][i][0], ready(s, i));
      c.save();
      if (i) { c.translate(1040, 0); c.scale(-1, 1); }
      track(c, approach, true);
      c.translate(305, 315); c.rotate(-.43 * (1 - f.locks[i])); c.translate(-305, -315);
      path(c, [[305, 315], [416, 330], [520, 212]], ink, 14);
      path(c, [[305, 315], [416, 330], [520, 212]], '#b77741', 8);
      path(c, [[305, 315], [416, 330], [520, 212]], cream, 2);
      path(c, [[414, 327], [408, 282]], ink, 7);
      track(c, leaf, ready(s, i));
      circle(c, 305, 315, 13, ink, gold, 3);
      lamp(c, 305, 315, 5, !ready(s, i));
      lamp(c, 520, 212, 7, !ready(s, i));
      c.restore();
    }
    // Each side of the clock sees a different instant of the same journey.
    // The first coach arrives while the last one is still waiting to leave.
    const mid = crossing.lengthPx / 2;
    for (let i = 0; i < 2; i++) {
      if (i && !f.run) continue;
      c.save();
      c.beginPath(); c.rect(i * 520, 0, 520, 480); c.clip();
      const d = i ? mix(mid - 8, crossing.lengthPx - 112, smooth(f.run / .76))
        : mix(139, mid + 191, smooth((f.run - .27) / .73));
      train(c, crossing, d, f);
      c.restore();
    }
    const r = 17 + 27 * open, y = 212 - 20 * open;
    if (open) glow(c, 520, y, r * 2.45, '#fff3aebe');
    circle(c, 520, y, r, brass(c, y - r, 2 * r), ink, 3);
    circle(c, 520, y, r - 5, enamel(c, y - r, r * 2), open ? mint : cream, 1.7);
    if (open) {
      c.save(); c.translate(520, y); c.scale(open, open);
      c.rotate(-tau * smooth(f.run));
      for (let i = 0; i < 12; i++) {
        path(c, [[-7, -13], [0, -35], [6, -19]], '#ffd393', 1.5, '#27736d');
        c.rotate(tau / 12);
      }
      glow(c, 0, 0, 40, '#7effdac9');
      star(c, 0, 0, 22);
      c.restore();
    }
    lamp(c, 520, y, 5);
  }

  function arrival(c, route, run) {
    if (run <= .7) return;
    const progress = (run - .7) / .3;
    const x = [944, 520, 520][route], y = [192, 245, 192][route];
    for (let i = 0; i < 31; i++) {
      const a = i * 2.4, t = clamp(progress * 1.36 - i % 7 * .072);
      if (t <= 0 || t >= 1) continue;
      const radius = (route === 1 ? 199 : 112) * (1 - (1 - t) ** 2) * (.55 + .15 * (i % 5));
      const u = x + radius * Math.cos(a), v = y + radius * Math.sin(a) - t * 38;
      const r = (i % 3 ? 4 : 8) * Math.sin(pi * t);
      if (i % 3 === 0) glow(c, u, v, r * 2.6, '#ffd06b87');
      star(c, u, v, r, i % 3 ? '#ffefa9' : '#f2ffea');
    }
  }

  function draw(c, s, frame) {
    const f = { ...frame, time: frame.still ? 0 : frame.time, run: clamp(frame.run || 0), clear: solved(s) };
    const last = turns.get(s);
    const u = !f.still && !f.run && last && last.id === f.active ? smooth(f.age / .52) : 1;
    if (f.run) f.hover = null;
    const pose = s.pose.map((v, i) => {
      if (u === 1) return v;
      const before = last.before[i];
      if (s.route !== 2 || before === v) return mix(before, v, u);
      return v + last.step * (1 - u);
    });
    if (s.route === 2) {
      f.locks = s.pose.map((v, i) => {
        const now = Number(ready(s, i));
        return u === 1 ? now : mix(Number(last.before[i] === goals[2][i]), now, u);
      });
      f.minutes = s.pose[0] * 60 + s.pose[1] +
        (u === 1 ? 0 : (1 - u) * last.step * (last.id === 'hour' ? 60 : 1));
    }
    c.save();
    c.lineCap = c.lineJoin = 'round';
    c.save();
    box(c, 12, 12, 1016, 456, 30, ink);
    c.clip();
    sky(c, s.route, f);
    [bridge, house, midnight][s.route](c, f, pose, s);
    const shade = c.createRadialGradient(520, 220, 290, 520, 220, 571);
    shade.addColorStop(0, '#00142200'); shade.addColorStop(1, '#00142267');
    rect(c, 0, 0, 1040, 480, shade);
    arrival(c, s.route, f.run);
    c.restore();
    box(c, 12, 12, 1016, 456, 30, null, ink, 10);
    box(c, 12, 12, 1016, 456, 30, null, brass(c, 12, 456), 5);
    box(c, 18, 18, 1004, 444, 24, null, '#ffe2a591', 1.4);
    for (const x of [30, 1010]) for (const y of [30, 450]) {
      circle(c, x, y, 7, ink, gold, 1.5);
      star(c, x, y, 6);
    }
    c.restore();
  }
  window.ParallaxHome = { create, controls, press, solved, hint, status, objective, draw };
})();

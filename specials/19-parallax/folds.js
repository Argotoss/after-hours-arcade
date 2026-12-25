// Each drum carries three pairs of rail ends. Its left shoe indexes the drum.
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const levels = [
    {
      edges: [112, 352, 688, 928], dock: 0,
      faces: [[2, 0, 1], [1, 0, 2], [1, 2, 0]],
      loops: [0, 1, 0], initial: [1, 1, 0]
    },
    {
      edges: [104, 274, 520, 766, 936], dock: 1,
      faces: [[1, 2, 0], [0, 2, 1], [1, 0, 2], [1, 2, 0]],
      loops: [0, 1, -1, 0], initial: [0, 2, 1, 1]
    }
  ];
  const names = ['I', 'II', 'III', 'IV'];
  const ids = names.map((_, i) => 'fold-' + (i + 1));
  const tier = ['upper', 'middle', 'lower'];
  const mod = n => ((n % 3) + 3) % 3;
  const row = n => 92 + n * 94;
  const middle = (b, i) => (b.edges[i] + b.edges[i + 1]) / 2;
  // Keep the interpolation out of saved games and undo snapshots.
  const lastTurn = new WeakMap();
  const drive = (level, from, to) => from === to ? 1 : level && Math.abs(from - to) === 1 ? -1 : 0;
  const neighbours = i => names.filter((_, n) => drive(1, i, n) < 0).join(' and ');

  function create(level) {
    return { level, turns: levels[level].initial.slice() };
  }

  function controls(s) {
    const b = levels[s.level], port = tier[b.dock];
    return s.turns.map((v, i) => ({
      id: ids[i], x: b.edges[i] + 2, y: 14, w: b.edges[i + 1] - b.edges[i] - 4, h: 452,
      label: 'Turn wheel ' + names[i] + ', ' + tier[v] + ' to ' + tier[b.faces[i][v]] +
        (i === 0 ? '. Entrance at ' + port : '') +
        (i === s.turns.length - 1 ? '. Exit at ' + port : '') +
        (s.level ? '. Reverses ' + neighbours(i) : '')
    }));
  }

  function press(s, id, dir = 1) {
    const i = ids.indexOf(id);
    if (i < 0 || i >= s.turns.length) return;
    const step = dir < 0 ? -1 : 1;
    lastTurn.set(s, { id, step, from: lastTurn.get(s)?.visible, before: joints(s) });
    s.turns.forEach((v, k) => { s.turns[k] = mod(v + step * drive(s.level, i, k)); });
  }

  // A joint is closed only when its two shoes are on the same detent.
  function joints(s) {
    const b = levels[s.level];
    let target = b.dock;
    const joined = s.turns.map((pose, i) => {
      const match = pose === target;
      target = b.faces[i][pose];
      return match;
    });
    joined.push(target === b.dock);
    return joined;
  }

  function solved(s) {
    return joints(s).every(Boolean);
  }

  function status(s) {
    const j = joints(s);
    return j.every(Boolean) ? 'All joints locked' : j.filter(Boolean).length + ' of ' + j.length + ' joints locked';
  }

  function objective(s) {
    return s.level ? 'Join the rails — turning a wheel reverses its neighbours.'
      : 'Turn the brass wheels to join the rails from left to right.';
  }

  function hint(s) {
    const b = levels[s.level];
    let goal = b.dock;
    const delta = s.turns.map((v, i) => {
      const gap = goal - v;
      goal = b.faces[i][goal];
      return gap;
    });
    let turns = delta;
    if (s.level) {
      // Each required shift equals its turns minus its neighbours' turns.
      // Adding the two left equations isolates III, and the two right isolate II.
      const two = -delta[2] - delta[3], three = -delta[0] - delta[1];
      turns = [delta[0] + two, two, three, delta[3] + three];
    }
    const i = turns.findIndex(n => mod(n) !== 0);
    if (i < 0) return 'The line is clear. Run the train!';
    const step = mod(turns[i]) === 1 ? ' once' : ' twice';
    const move = 'Turn wheel ' + names[i] + step;
    if (s.level) return move + ' to turn ' + neighbours(i) + ' back.';
    return move + ' to meet the ' + tier[mod(s.turns[i] + delta[i])] + ' rail.';
  }

  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = t => Math.max(0, Math.min(1, t));
  function disc(c, x, y, r, color, edge, width = 1) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    if (color) { c.fillStyle = color; c.fill(); }
    if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(); }
  }
  function stroke(c, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function line(c, x, y, u, v, color, width) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    stroke(c, color, width);
  }
  function rect(c, x, y, w, h, r, color, edge, width = 1) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (color) { c.fillStyle = color; c.fill(); }
    if (edge) stroke(c, edge, width);
  }
  function polygon(c, color, ...xy) {
    c.beginPath();
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function arc(c, x, y, r, a, end, color, w) {
    c.beginPath();
    c.arc(x, y, r, a, end);
    stroke(c, color, w);
  }
  function metal(c, y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  const brass = (c, y, h) => metal(c, y, h, '#ffefbc', '#efbe72', '#ac6a35', '#f7d185', '#9d5929');
  const enamel = (c, y, h) => metal(c, y, h, '#286970', '#123f46', '#08232e');

  function rivet(c, x, y, r) {
    disc(c, x, y + 1, r + .8, '#051a21');
    disc(c, x, y, r, '#aa713f', '#694326');
    disc(c, x, y - .7, r * .8, '#ecca88');
    line(c, x - r * .5, y + r * .3, x + r * .45, y - r * .5, '#855431', 1.25);
  }

  // The receiving sockets sit on long, slotted brass slides.
  function slide(c, x, powered) {
    c.save();
    c.translate(x, 0);
    rect(c, -14, 53, 28, 273, 14, '#00141c99');
    rect(c, -12, 49, 24, 273, 12, enamel(c, 49, 273), '#82633f', 1.5);
    rect(c, -6, 65, 12, 243, 6, '#051a24', '#387178');
    for (const k of [0, 1, 2]) {
      disc(c, 0, row(k), 9, '#071c26', '#9d7c4c', 1.6);
      disc(c, 0, row(k), 4, '#23474d');
      if (k === 2) break;
      for (let t = 1; t < 10; t++) {
        const n = t === 5 ? 7 : 4;
        const y = row(k) + t * 9.4;
        line(c, -10, y, -10 + n, y, '#b9aa7759', 1);
        line(c, 10, y, 10 - n, y, '#b9aa7759', 1);
      }
    }
    for (const y of [56, 315]) {
      rect(c, -14, y - 5, 28, 10, 4, brass(c, y - 5, 10), '#59351f');
      rivet(c, 0, y, 3.8);
    }
    if (powered) line(c, -11, 66, -11, 305, '#64e6d687', 1);
    c.restore();
  }

  function sun(c, x, y, r) {
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      const k = i % 2 ? 1.45 : 1.7;
      line(c, x + r * 1.13 * Math.cos(a), y + r * 1.13 * Math.sin(a),
        x + r * k * Math.cos(a), y + r * k * Math.sin(a), '#ffdf95', 1.7);
    }
    disc(c, x, y, r, '#ffdf90', '#fff6c2', 1.2);
  }

  // Arrival and departure are a pair of enamel station houses.
  function station(c, x, y, moon, ready) {
    c.save();
    c.translate(x, y);
    const glass = ready ? '#65fadd' : '#f7a464';
    glow(c, 0, 0, 89, ready ? '#3beacc31' : '#ffbd6f29');
    rect(c, -37, -67, 74, 139, [37, 37, 7, 7], '#041722', '#0b2028', 3);
    rect(c, -34, -71, 68, 136, [34, 34, 5, 5], enamel(c, -71, 136), brass(c, -71, 136), 3);
    for (const r of [24, 28]) arc(c, 0, -37, r, Math.PI, TAU, '#b98a51', 1.3);
    disc(c, 0, -43, 19, '#0a2632', '#90643d', 1.4);
    glow(c, 0, -43, 26, ready ? '#72fadd50' : '#ffa74736');
    if (moon) {
      disc(c, 0, -43, 11, '#fff0b7');
      disc(c, 4, -47, 10, '#0c2e37');
      polygon(c, '#ffdc88', 7, -52, 8, -49, 11, -48, 8, -47, 7, -43, 6, -47, 3, -48, 6, -49);
    } else sun(c, 0, -43, 8);
    for (let j = -2; j <= 2; j++) {
      rect(c, j * 10 - 4, 33, 8, 24, 4, '#0a222b', '#a07544');
      rect(c, j * 10 - 2.4, 35, 4.8, 18, 2, metal(c, 34, 18, glass, '#fff2ac', '#d08042'));
      line(c, j * 10 - 3, 42, j * 10 + 3, 42, '#876335', 1.3);
    }
    for (const a of [-1, 1]) {
      rect(c, a * 30 - 2, -36, 4, 95, 2, brass(c, -36, 95));
      rivet(c, a * 30, 50, 3);
    }
    rect(c, -38, 58, 76, 8, 2, brass(c, 58, 8), '#764928');
    rect(c, -40, 65, 80, 6, 2, '#0b2833', '#977548');
    polygon(c, '#09505b', -30, 72, 0, 82, 30, 72);
    polygon(c, '#dfab62', -5, 72, 0, 83, 5, 72);
    rect(c, -38, -24, 76, 53, 4, '#071e29', brass(c, -24, 53), 2);
    c.restore();
  }

  function orrery(c, x, y, radius, flipped, time) {
    c.save();
    c.translate(x, y);
    c.scale(radius / 70, radius / 70);
    c.rotate(flipped ? .32 : -.32);
    glow(c, 0, 0, 51, flipped ? '#54dcd852' : '#e6964e55');
    const orbit = (a, z, ink) => {
      c.beginPath();
      c.ellipse(0, 0, 35, 9.2, 0, a, z);
      stroke(c, ink, 1.5);
    };
    orbit(Math.PI, TAU, '#c59859');
    disc(c, 0, 0, 14, flipped ? metal(c, -14, 28, '#defad4', '#61d8c6', '#18617b')
      : metal(c, -14, 28, '#fff7c0', '#fac478', '#be6442'), '#ffe9ac');
    arc(c, -1, 1, 11, 3.6, 5.2, '#fffee0bf', 1.2);
    orbit(0, Math.PI, '#ffe6ad');
    const a = time * .55 + (flipped ? 3 : .5);
    disc(c, 35 * Math.cos(a), 9.2 * Math.sin(a), 2.9, '#fff5c3');
    c.restore();
  }

  function mechanism(c, b, part, i, time) {
    const p = part.p, x = middle(b, i), loop = b.loops[i];
    const center = p[part.rim];
    const y = loop ? part.crossing.y + 19 : center.y + 43;
    const shaft = loop < 0 ? 304 : y;
    const light = part.hot ? '#ffda91' : '#977146';
    // A sliding piston and two articulated stays tie each span to its drive.
    rect(c, x - 10, shaft, 20, 388 - shaft, 8, '#041d27', '#553b29', 2);
    for (const k of [-1, 1]) {
      const u = x + 5 * k;
      rect(c, u - 2.5, shaft, 5, 358 - shaft, 2, brass(c, shaft, 150));
    }
    rect(c, x - 14, 296, 28, 74, 6, enamel(c, 296, 74), light, 1.5);
    for (const v of [296, 307, 331]) rect(c, x - 16, v, 32, 6, 2, brass(c, v, 6));
    const length = p[p.length - 1].s;
    const anchors = part.anchors || [position(p, .13 * length), position(p, .87 * length)];
    for (const anchor of anchors) {
      const ax = anchor.x, ay = anchor.y + 10;
      line(c, ax, ay, x, y, '#051d27', 15);
      line(c, ax, ay, x, y, light, 10);
      line(c, ax, ay - 1, x, y - 1, '#16444a', 7);
      line(c, ax, ay - 2, x, y - 2, '#43928b', 1.6);
    }
    if (!loop) {
      disc(c, x, y, 16, '#09212d', light, 2);
      disc(c, x, y, 12, brass(c, y - 12, 24));
      rivet(c, x, y, 6);
      rect(c, x - 10, center.y + 6, 20, 32, 4, enamel(c, center.y + 6, 32), light);
    } else {
      orrery(c, x, mix(center.y, part.crossing.y, .43), part.radius, loop < 0, time);
    }
  }

  // Build one centerline for both the railway and the wheels of the train.
  function curve(path, ax, ay, bx, by, x, y, steps = 18) {
    const first = path[path.length - 1];
    for (let k = 1; k <= steps; k++) {
      const t = k / steps, u = 1 - t;
      const blend = (v, a, b, z) => u*u*u*v + 3*u*t*(u*a + t*b) + t*t*t*z;
      path.push({ x: blend(first.x, ax, bx, x), y: blend(first.y, ay, by, y) });
    }
  }

  // Two quarter bends keep the inside rail smooth on a fully extended slide.
  function ramp(path, x, y) {
    const a = path[path.length - 1];
    const w = x - a.x, h = y - a.y;
    if (Math.abs(h) <= w) {
      curve(path, a.x + w * .55, a.y, x - w * .55, y, x, y);
      return;
    }
    const r = w / 2, dy = Math.sign(h) * r, m = a.x + r, k = .552285;
    curve(path, a.x + k * r, a.y, m, a.y + dy * (1 - k), m, a.y + dy, 8);
    path.push({ x: m, y: y - dy });
    curve(path, m, y - dy * (1 - k), x - k * r, y, x, y, 9);
  }

  function span(x, end, a, z, loop, fold) {
    const path = [{ x, y: a }];
    const w = end - x, m = (x + end) / 2;
    if (loop) {
      // The second pass is the bridge. Its far half vanishes under the return.
      const r = Math.min(74, w * .218) * (1 - fold * .13);
      const y = v => 186 + loop * v * (1 - fold * .16) - fold * 8;
      ramp(path, x + w * .22, y(82));
      const left = path[path.length - 1];
      curve(path, x + w * .32, y(82), m - r * .54, y(34), m, y(0));
      const crossing = path[path.length - 1];
      curve(path, m + r * .55, y(-34), m + r, y(-46), m + r, y(-82));
      curve(path, m + r, y(-118), m + r * .55, y(-138), m, y(-138));
      const rim = path.length - 1;
      curve(path, m - r * .55, y(-138), m - r, y(-118), m - r, y(-82));
      curve(path, m - r, y(-46), m - r * .55, y(-34), m, y(0));
      curve(path, m + r * .54, y(34), end - w * .32, y(82), end - w * .22, y(82));
      const right = path[path.length - 1];
      ramp(path, end, z);
      return { p: path, crossing, rim, anchors: [left, right], radius: r };
    }
    const bend = 186 + ((a + z) / 2 - 186) * .38 - fold * 27;
    const dy = (z - a) * .17;
    curve(path, x + w * .23, a, m - w * .14, bend - dy, m, bend);
    const rim = path.length - 1;
    curve(path, m + w * .14, bend + dy, end - w * .23, z, end, z);
    return { p: path, rim };
  }

  function measure(p) {
    let length = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (i) length += Math.hypot(p[i].x - a.x, p[i].y - a.y);
      p[i].s = length;
      const edge = i === 0 || i === p.length - 1;
      p[i].nx = edge ? 0 : (a.y - b.y) / d;
      p[i].ny = edge ? 1 : (b.x - a.x) / d;
    }
    return length;
  }

  // Only moving spans need to be sampled again on every animation frame.
  const detents = levels.map(b => b.faces.map(() => []));
  function geometry(s, i, a, z, fold, settled) {
    const b = levels[s.level], cache = detents[s.level][i], v = s.turns[i];
    if (settled && cache[v]) return cache[v];
    const part = span(b.edges[i], b.edges[i+1], a, z, b.loops[i], fold);
    part.length = measure(part.p);
    if (settled) cache[v] = part;
    return part;
  }

  function position(p, dist) {
    let k = 1;
    while (k < p.length - 1 && p[k].s < dist) k++;
    const a = p[k-1], b = p[k], t = clamp((dist - a.s) / (b.s - a.s));
    return {
      x: mix(a.x, b.x, t), y: mix(a.y, b.y, t),
      angle: Math.atan2(-mix(a.nx, b.nx, t), mix(a.ny, b.ny, t))
    };
  }

  function track(c, p, lit, hot, glint) {
    const stripe = (off, dy, color, width) => {
      c.beginPath();
      for (const pt of p) c.lineTo(pt.x + pt.nx * off, pt.y + pt.ny * off + dy);
      stroke(c, color, width);
    };
    if (hot) stripe(0, 0, '#fff3b638', 54);
    stripe(0, 13, '#00111966', 48);
    stripe(0, 10, '#031721', 44);
    stripe(0, 8, '#b17640', 42);
    stripe(0, 6, '#17404a', 42);
    stripe(0, 3, '#865331', 42);
    stripe(0, 0, hot ? '#fff1be' : brass(c, 35, 285), 41);
    stripe(0, 0, hot ? '#25666a' : enamel(c, 22, 290), 37);
    stripe(0, 0, '#a37b45', 29);
    stripe(0, 0, '#071f2b', 27);
    const start = p[0].s, end = p[p.length-1].s;
    for (let s = Math.ceil((start - 5) / 11) * 11 + 5; s < end; s += 11) {
      const v = position(p, s);
      const dx = Math.sin(v.angle) * 15, dy = Math.cos(v.angle) * 15;
      line(c, v.x - dx, v.y + dy, v.x + dx, v.y - dy, lit ? '#3d7879' : '#35535a', 4);
      line(c, v.x - dx, v.y + dy - 1, v.x + dx, v.y - dy - 1, '#98c3ae59', 1);
    }
    if (p.length > 2) {
      const joint = position(p, mix(start, end, .5));
      c.save();
      c.translate(joint.x, joint.y);
      c.rotate(joint.angle);
      rect(c, -6, -22, 12, 44, 2, brass(c, -22, 44), '#563522');
      line(c, 0, -22, 0, 22, '#704328', 1.5);
      for (const k of [-1, 1]) rivet(c, 0, k * 17, 3.5);
      c.restore();
    }
    for (const offset of [-9, 9]) {
      stripe(offset, 1.8, '#583724', 5.5);
      if (lit) stripe(offset, 0, '#71f4d74d', 9);
      stripe(offset, 0, lit ? '#61efd5' : '#d4a961', 3.8);
      stripe(offset, -.8, lit ? '#e3fff1' : '#fff3d4', 1.5);
    }
    if (lit && glint >= start && glint < end) {
      const v = position(p, glint);
      glow(c, v.x, v.y, 26, '#8bfff271');
      for (const k of [-9, 9]) disc(c, v.x - k * Math.sin(v.angle), v.y + k * Math.cos(v.angle), 2.8, '#f0fff1');
    }
  }

  function coupling(c, x, a, z, joined, pulse, flash) {
    if (joined && Math.abs(a - z) < 1) {
      if (flash > 0) {
        c.save();
        c.globalAlpha *= flash;
        glow(c, x, a, 55, '#76ffe884');
        const r = 30 + 18 * (1 - flash);
        disc(c, x, a, r, null, '#aaffec', 1.8);
        for (const k of [-1, 1]) {
          polygon(c, '#f2ffd9', x, a + k * (r + 10), x - 3, a + k * r, x, a + k * (r - 10), x + 3, a + k * r);
        }
        c.restore();
      }
      rect(c, x - 9, a - 21, 18, 42, 3, '#12424ae0', '#795032');
      for (const k of [-1, 1]) {
        const y = a + 18 * k;
        line(c, x - 10, a + 9 * k, x + 10, a + 9 * k, '#a2ffeb', 3.7);
        rect(c, x - 12, y - 5, 24, 10, 4, brass(c, y - 5, 10), '#5a3726');
        disc(c, x, y, 6, '#0f574e', '#e3c484', 1.5);
        glow(c, x, y, 21, '#54ffdf92');
        disc(c, x, y, 4.1, '#93ffe0');
        disc(c, x - 1, y - 1, 1.8, '#f2ffdc');
      }
      return;
    }
    for (const k of [-1, 1]) {
      const u = x + k * 6, y = k < 0 ? a : z;
      rect(c, u - 5, y - 21, 10, 43, 3, '#642f29', '#e9ad67', 1.5);
      for (const dy of [-16, -10, 10, 16]) line(c, u - 3, y + dy, u + 3, y + dy, '#fc9971', 2);
      disc(c, u, y, 10, '#492d26', '#ffcc80', 1.3);
      glow(c, u, y, 20 + pulse * 8, '#ff694e9c');
      disc(c, u, y, 7.3, '#fe725d');
      line(c, u - 4.5, y, u + 4.5, y, '#fff2cd', 2.5);
    }
  }

  function gears(c, x, end, angle, hot) {
    const r = (end - x - 114) / 4;
    const m = (x + end) / 2;
    rect(c, x, 388, end - x, 26, 6, enamel(c, 388, 26), '#855c34');
    for (const dir of [-1, 1]) {
      c.save();
      c.translate(m + dir * r, 401);
      c.rotate(dir * angle + (dir === 1 ? TAU / 24 : 0));
      const tone = hot ? '#f2c474' : '#937249';
      for (let j = 0; j < 12; j++) {
        c.rotate(TAU / 12);
        rect(c, -3.4, -r - 3, 6.8, 10, 1.3, tone, '#372d25');
      }
      disc(c, 0, 0, r - 3, tone, '#513722', 1.5);
      disc(c, 0, 0, r - 7, '#092832', '#d2a363', 1.2);
      for (let j = 0; j < 6; j++) {
        c.rotate(TAU / 6);
        line(c, 0, 0, 0, 7 - r, tone, 4);
      }
      disc(c, 0, 0, 8, '#113f46', tone, 2);
      rivet(c, 0, 0, 4.5);
      c.restore();
    }
  }

  function dial(c, x, i, angle, hot, linked, press) {
    c.save();
    c.translate(x, 401);
    if (hot || linked) glow(c, 0, 0, 84, hot ? '#ffce6f96' : '#70e6c45f');
    disc(c, 0, 7, 61, '#02141cb8');
    disc(c, 0, 5, 59, '#091922', '#886039', 2);
    disc(c, 0, 3, 57, '#754226', '#daa950', 1.6);
    c.translate(0, press * 3.5);
    disc(c, 0, 0, 56, brass(c, -56, 112), hot ? '#fff8c7' : '#ce9e5e', 2);
    disc(c, 0, 0, 49, '#102f37', '#744124', 2);
    c.save();
    c.rotate(angle);
    for (let j = 0; j < 36; j++) {
      line(c, 0, -51, 0, -55.5, '#855127', 1.4);
      line(c, 0, -41, 0, -46, j % 3 ? '#aa8857' : '#ffdf9a', j % 3 ? 1 : 2);
      c.rotate(TAU / 36);
    }
    for (let j = 0; j < 3; j++) {
      polygon(c, j ? '#b68954' : '#fff0b7', -7, -37, 0, -51, 7, -37);
      disc(c, 0, -41, 3.1, j ? '#593d2e' : '#d85a41');
      c.rotate(TAU / 3);
    }
    c.restore();
    disc(c, 0, 2, 37, '#79462c', '#512f20', 1.5);
    disc(c, 0, 0, 36, brass(c, -36, 72), '#ffdf9a', 1);
    disc(c, 0, 0, 29, hot ? '#27797a' : enamel(c, -27, 54), '#89522e', 2);
    arc(c, 0, 0, 27, 3.3, 6, '#fff3b988', 1.5);
    if (hot || linked) {
      c.save();
      if (linked) c.scale(-1, 1);
      arc(c, 0, 0, 62, -.93, .6, hot ? '#ffedb9' : '#83ead8', 2.3);
      polygon(c, hot ? '#ffedb9' : '#83ead8', 46, 44, 48, 30, 58, 37);
      c.restore();
    }
    c.fillStyle = '#fff0bb';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = 'bold 24px Georgia, serif';
    c.fillText(names[i], 0, 8.5);
    c.restore();
  }

  function train(c, car, pulse) {
    const { x, y, angle, engine } = car;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const roof = engine ? metal(c, -7, 14, '#ffb179', '#df5637', '#902e28') : enamel(c, -7, 14);
    if (engine) {
      const beam = c.createLinearGradient(13, 0, 66, 0);
      beam.addColorStop(0, '#fffac990');
      beam.addColorStop(1, '#fff1aa00');
      polygon(c, beam, 12, -3, 66, -17, 66, 17, 12, 3);
    }
    rect(c, -17, -11, 34, 26, 6, '#001018a8');
    rect(c, -18, -3, 36, 6, 2, '#4d3023', '#d2a460');
    rect(c, -15, -12, engine ? 32 : 30, 24, engine ? [4, 11, 11, 4] : 5, '#f4cd81', '#351e1c', 1.8);
    rect(c, -13.5, -10.5, engine ? 28 : 27, 21, engine ? [3, 9, 9, 3] : 4, '#082633');
    for (const k of [-1, 1]) {
      for (let u = -11; u <= (engine ? 4 : 9); u += 5.5) {
        rect(c, u, k * 8.6 - 1.8, 3.8, 3.6, .8, '#fff6bc');
      }
      if (!engine) disc(c, -14, k * 7, 1.8, '#ff6752');
    }
    rect(c, -13.5, -6.7, engine ? 24 : 27, 13.4, 3, roof, '#ffd692', 1.2);
    if (engine) {
      rect(c, -11, -5, 8, 10, 1.5, '#602f27', '#ffba73');
      rect(c, -9, -4, 4, 8, 1, '#ffe99f');
      disc(c, 4, 0, 4.5, '#152f35', '#ffc87c', 1.4);
      disc(c, 4, 0, 2, '#061821');
      glow(c, 16, 0, 24 + pulse * 4, '#fff59abe');
      disc(c, 16, 0, 4, '#fffbd0', '#e7aa56', 1);
      disc(c, 16, 0, 2.4, '#ffffff');
    } else {
      for (let u = -8; u <= 8; u += 8) rect(c, u - 2, -3.4, 4, 6.8, 1, '#367177', '#c8a05d');
    }
    c.restore();
  }

  function travel(run) {
    const t = clamp(run || 0), ramp = .08;
    if (t < ramp) return t * t / (2 * ramp * (1 - ramp));
    if (t > 1 - ramp) return 1 - (1 - t) ** 2 / (2 * ramp * (1 - ramp));
    return (t - ramp / 2) / (1 - ramp);
  }

  function draw(c, s, f) {
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'butt';
    c.setLineDash([]);
    const b = levels[s.level], j = joints(s);
    const time = f.still ? 0 : f.time;
    const hover = ids.indexOf(f.hover);
    const action = lastTurn.get(s);
    const active = !f.still && !f.run && action && action.id === f.active ? ids.indexOf(f.active) : -1;
    const t = active < 0 ? 1 : clamp(f.age / .42);
    const progress = t * t * (3 - 2 * t);
    const visible = [];
    const pieces = s.turns.map((v, i) => {
      const change = active < 0 ? 0 : action.step * drive(s.level, active, i);
      const prev = mod(v - change), face = b.faces[i];
      const old = active < 0 ? null : action.from?.[i];
      const a = mix(old?.a ?? row(prev), row(v), progress);
      const z = mix(old?.z ?? row(face[prev]), row(face[v]), progress);
      const from = old?.phase ?? prev;
      const phase = mix(from, prev + Math.round((from - prev) / 3) * 3 + change, progress);
      const push = t === 1 ? 0 : clamp((old?.push || 0) * (1 - progress) + (change ? Math.sin(t * Math.PI) : 0));
      visible.push({ a, z, phase, push });
      return {
        ...geometry(s, i, a, z, push, t === 1),
        angle: phase * TAU / 3,
        hot: i === hover, linked: hover >= 0 && drive(s.level, hover, i) < 0, push
      };
    });
    if (action) action.visible = t === 1 ? null : visible;
    const y = row(b.dock);
    const route = [
      { p: [{ x: 23, y }, { x: b.edges[0], y }] }, ...pieces,
      { p: [{ x: b.edges[b.edges.length - 1], y }, { x: 1017, y }] }
    ];
    let length = 0;
    for (const part of route) {
      part.start = length;
      length += part.length ?? measure(part.p);
      part.end = length;
    }
    const d = 49 + (length - 73) * travel(f.run);
    // Both cars follow the very same arc lengths as the sleepers. A car on
    // the first pass must disappear beneath the return span at each crossing.
    const cars = [false, true].map(engine => {
      const distance = engine ? d : d - 33;
      const part = route.find(segment => distance < segment.end);
      const local = distance - part.start, p = part.p;
      const under = part.crossing && Math.abs(local - part.crossing.s) < 70;
      return { ...position(p, local), engine, underneath: under ? part : null };
    });
    const glint = f.still || f.run ? -1 : (time * 255) % (length + 250);
    const pulse = (Math.sin(time * 3.8) + 1) / 2;
    b.edges.forEach((x, i) => slide(c, x, j[i]));
    station(c, 47, y, false, true);
    station(c, 993, y, true, j.every(Boolean));
    pieces.forEach((part, i) => mechanism(c, b, part, i, time));
    if (s.level) {
      for (let i = 1; i < pieces.length; i++) {
        const left = pieces[i-1], right = pieces[i];
        const angle = active === i ? -right.angle : active === i - 1 ? left.angle : 0;
        gears(c, middle(b, i - 1), middle(b, i), angle, left.hot || right.hot);
      }
    }
    let lit = true;
    route.forEach((part, k) => {
      const { p, start, hot } = part;
      if (k) {
        const prev = route[k - 1].p;
        lit = lit && j[k - 1] && Math.abs(prev[prev.length - 1].y - p[0].y) < 1;
      }
      if (part.crossing) {
        const rim = part.rim;
        track(c, p.slice(0, rim + 1), lit, hot, glint - start);
        for (const car of cars) if (car.underneath === part) train(c, car, pulse);
        track(c, p.slice(rim), lit, hot, glint - start);
      } else {
        track(c, p, lit, hot, glint - start);
      }
    });
    for (let i = 0; i < b.edges.length; i++) {
      const x = b.edges[i], p = route[i].p, q = route[i + 1].p;
      const flash = active >= 0 && !action.before[i] && t === 1 ? clamp(1 - (f.age - .42) / .32) : 0;
      coupling(c, x, p[p.length - 1].y, q[0].y, j[i], pulse, flash);
    }
    for (const car of cars) if (!car.underneath) train(c, car, pulse);
    pieces.forEach((part, i) => dial(c, middle(b, i), i, part.angle, part.hot, part.linked, part.push));
    c.restore();
  }

  window.ParallaxFolds = { create, controls, press, solved, hint, status, objective, draw };
})();

/* A rack of station clocks on the midnight return to Central. */
(() => {
  'use strict';
  const tau = 2 * Math.PI;
  const names = ['Central', 'Quay', 'Spire', 'Central'];
  const ids = ['0', '1', '2', '3'];
  const motions = new WeakMap();
  const times = [
    ['00:30', '00:15', '00:00', '23:45'],
    ['00:15', '00:00', '23:45', '23:30']
  ];
  const paper = '#fff0c8', gold = '#edbe74', teal = '#66ead2', coral = '#ff8b70';
  const ink = '#102f37';
  const center = i => 151 + i * 246;
  const mod = n => (n % 4 + 4) % 4;
  const station = (s, i) => names[s.level ? i : s.slots[i]];
  const timeAt = (s, i) => times[s.level][s.slots[i]];
  const correct = (s, i) => s.slots[i] === i;

  function create(level) {
    return { level, slots: level ? [1, 1, 1, 1] : [2, 0, 3, 1], selected: -1 };
  }
  function controls(s) {
    return s.slots.map((_, i) => {
      const action = s.level ? 'Target ' + times[1][i] + '. Turn the other clocks back a quarter turn.' :
        s.selected === i ? 'Selected. Tap again to cancel.' :
        s.selected < 0 ? 'Select this stop to swap.' : 'Swap with stop ' + (s.selected + 1) + '.';
      return {
        id: ids[i], x: center(i) - 114, y: 27, w: 228, h: 348,
        label: 'Stop ' + (i + 1) + ', ' + station(s, i) + ' at ' + timeAt(s, i) + '. ' +
          (correct(s, i) ? 'On time. ' : '') + action
      };
    });
  }
  function press(s, id, dir = 1) {
    const i = ids.indexOf(String(id));
    if (i < 0) return;
    const step = dir < 0 ? -1 : 1;
    motions.set(s, { i, from: s.selected, step });
    if (s.level) {
      s.slots = s.slots.map((v, j) => i === j ? v : mod(v + step));
    } else if (s.selected < 0) {
      s.selected = i;
    } else {
      const j = s.selected;
      [s.slots[i], s.slots[j]] = [s.slots[j], s.slots[i]];
      s.selected = -1;
    }
  }
  const solved = s => s.slots.every((v, i) => v === i);
  const objective = s => s.level ?
    'Tap a clock to rewind the other three until all match their brass plates.' :
    'Drag one stop onto another or tap a pair. Each call must be 15 minutes earlier.';
  function status(s) {
    if (solved(s)) return 'Back at Central 45 minutes before departure.';
    const n = s.slots.filter((v, i) => v === i).length;
    if (s.level) return n + ' of 4 on time · A quarter turn per tap.';
    if (s.selected >= 0) return station(s, s.selected) + ' at ' + timeAt(s, s.selected) + ' selected. Tap its new place.';
    return n + ' of 4 in order · Leave Central at 00:30.';
  }
  function hint(s) {
    if (solved(s)) return 'The return comes first. Run the train.';
    if (!s.level) {
      const i = s.selected < 0 ? s.slots.findIndex((v, j) => v !== j) : s.selected;
      if (correct(s, i)) return 'That stop is in place. Tap it again to let go.';
      return s.selected < 0 ? 'Tap stop ' + (s.slots.indexOf(i) + 1) + ', then stop ' + (i + 1) + '.' :
        'Move ' + timeAt(s, i) + ' to stop ' + (s.slots[i] + 1) + '.';
    }
    // Each tap advances three quarter-hour indices. If T taps remain, clock
    // i must be held still for T minus its remaining advance, modulo four.
    const delta = s.slots.map((v, i) => mod(i - v));
    const total = -delta.reduce((a, b) => a + b, 0);
    const taps = delta.map(d => mod(total - d));
    const i = taps.findIndex(n => n > 0);
    return 'Tap clock ' + (i + 1) + ' (' + names[i] + ') ' + ['', 'once', 'twice', 'three times'][taps[i]] + ' to hold it still.';
  }

  function box(g, x, y, w, h, r, color, edge, weight = 1) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    if (color) { g.fillStyle = color; g.fill(); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = weight; g.stroke(); }
  }
  function disc(g, x, y, r, color, edge, weight = 1) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    if (color) { g.fillStyle = color; g.fill(); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = weight; g.stroke(); }
  }
  function line(g, x, y, x2, y2, color, weight) {
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x2, y2);
    g.strokeStyle = color; g.lineWidth = weight; g.stroke();
  }
  function text(g, label, x, y, size, color) {
    g.font = 'bold ' + size + 'px "Avenir Next", "Trebuchet MS", Arial, sans-serif';
    g.fillStyle = color;
    g.fillText(label, x, y + size * .04);
  }
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = n => n * n * (3 - 2 * n);
  function shade(g, y, h, ...colors) {
    const grad = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
    return grad;
  }
  const brass = (g, y, h) => shade(g, y, h, '#ffedb9', '#ecbd75', '#ac6d36', '#f9d890', '#986338');
  function glow(g, x, y, r, color) {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color); light.addColorStop(1, color.slice(0, 7) + '00');
    disc(g, x, y, r, light);
  }
  function screw(g, x, y) {
    disc(g, x, y, 5, brass(g, y - 5, 10), '#593721', 1.5);
    line(g, x - 2, y + 2, x + 2, y - 2, '#76472e', 1.5);
  }

  function clock(g, minute, hour, time, pulse, target) {
    g.save();
    g.translate(0, 167);
    disc(g, 0, 4, 91, '#081d26');
    disc(g, 0, 0, 90, brass(g, -90, 180), '#694425', 2);
    disc(g, 0, 0, 84, ink, '#7d4d2a', 2);
    disc(g, 0, 0, 79, shade(g, -79, 158, '#d7ae75', '#fff0c8', '#ffedbc', '#efc588'), gold, 2);
    disc(g, 0, 0, 62, null, '#b48f58');
    disc(g, 0, 0, 37, null, '#ceaa69');
    g.save();
    for (let k = 0; k < 60; k++) {
      line(g, 0, -74, 0, k % 5 ? -70 : -65, ink, k % 5 ? 1.5 : 4);
      g.rotate(tau / 60);
    }
    g.restore();
    for (const [label, x, y] of [['12', 0, -49], ['3', 51, 0], ['6', 0, 51], ['9', -51, 0]]) {
      text(g, label, x, y, 22, ink);
    }
    // The tiny jewel travels counterclockwise, even when the hands are at rest.
    const a = -Math.floor(time) * tau / 60;
    disc(g, 82 * Math.sin(a), -82 * Math.cos(a), 3 + 2 * pulse, paper);
    if (target !== null) {
      g.save();
      g.rotate(tau * target / 60);
      g.beginPath();
      g.moveTo(-10, -85); g.lineTo(10, -85); g.lineTo(0, -65); g.closePath();
      g.fillStyle = minute === target ? teal : gold; g.fill();
      g.strokeStyle = ink; g.lineWidth = 2.5; g.stroke();
      g.restore();
    }
    g.save();
    g.rotate(tau * hour / 720);
    g.beginPath();
    g.moveTo(0, -39); g.lineTo(7, -23); g.lineTo(3, 5);
    g.lineTo(-3, 5); g.lineTo(-7, -23); g.closePath();
    g.fillStyle = ink; g.fill();
    line(g, 0, -31, 0, -16, gold, 2);
    g.restore();
    g.save();
    g.rotate(tau * minute / 60);
    line(g, 0, 16, 0, -62, '#872d20', 6);
    line(g, 0, 16, 0, -62, '#df5739', 3.5);
    disc(g, 0, 19, 5, '#d44930', '#833322', 1.5);
    g.restore();
    disc(g, 0, 0, 8, brass(g, -8, 16), ink, 2);
    disc(g, 0, 0, 3, ink);
    g.beginPath();
    g.arc(0, 0, 76, 3.86, 5.32); g.strokeStyle = '#fffcec9c'; g.lineWidth = 3; g.stroke();
    if (pulse > 0) {
      g.globalAlpha *= pulse;
      disc(g, 0, 0, 90, null, teal, 5);
      glow(g, 0, 0, 70, '#68ffe95c');
    }
    g.restore();
  }
  function display(g, s, i, step, age) {
    box(g, -96, 263, 192, 58, 7, '#04161f', '#a47a46', 2);
    const now = timeAt(s, i), old = times[s.level][mod(s.slots[i] - step)];
    for (const y of [283, 300]) disc(g, 0, y, 3.5, paper);
    for (const [j, x] of [[0, -66], [1, -27], [3, 27], [4, 66]]) {
      const t = step && now[j] !== old[j] ? clamp((age - (4 - j) * .014) / .25) : 1;
      g.save();
      g.translate(x, 292);
      const flap = (digit, half, scale) => {
        g.save();
        g.scale(1, scale);
        box(g, -18, half === 1 ? 0 : -26, 36, half ? 26 : 52, 4,
          shade(g, -26, 52, '#365058', '#172c35', '#203842'));
        g.clip();
        text(g, digit, 0, 0, 46, paper);
        g.restore();
      };
      if (t >= 1) flap(now[j], 0, 1);
      else {
        flap(now[j], -1, 1);
        flap(old[j], 1, 1);
        const k = Math.cos(t * Math.PI);
        if (Math.abs(k) > .01) flap(k > 0 ? old[j] : now[j], k > 0 ? -1 : 1, Math.abs(k));
      }
      line(g, -17, 0, 17, 0, '#01131caa', 1.6);
      g.restore();
    }
  }
  function tile(g, s, f, i, move, age, progress) {
    const dragging = !s.level && f.drag?.id === ids[i];
    const selected = (dragging || s.selected === i) && !f.run;
    const hover = f.hover === ids[i] && !f.run;
    const edge = selected ? teal : hover ? paper : '#ba9059';
    const t = ease(clamp(age / .35));
    const swap = !s.level && move && move.from >= 0 && move.from !== move.i;
    const lift = swap && i === move.i ? 1 : swap && i === move.from ? -1 : 0;
    const dx = lift ? (center(move.from) - center(move.i)) * (1 - t) * lift : 0;
    const swing = lift * Math.sin(Math.PI * t);
    const step = s.level && move && move.i !== i && t < 1 ? move.step : 0;
    const v = s.slots[i], minute = 30 - 15 * (s.level + v);
    const hour = minute + 15 * (v - mod(v - step)) * (1 - t);
    let pulse = step ? Math.sin(Math.PI * t) : selected ? .8 : 0;
    if (f.run) {
      pulse = i === 3 && f.run < .36 && !f.still ?
        Math.sin(Math.PI * f.run / .36) : clamp(1 - Math.abs(3 * progress - i) * 1.8);
    }
    g.save();
    g.translate(center(i) + dx, (selected ? -6 : 0) - 11 * swing);
    if (dragging) {
      g.translate(Math.max(125 - center(i), Math.min(915 - center(i), f.drag.x)), Math.max(-8, Math.min(42, f.drag.y)));
      g.globalAlpha = .89;
    }
    box(g, -113, 36, 226, 297, 19, '#051821');
    const enamel = shade(g, 31, 297, hover ? '#347c79' : '#216161', '#123f46', '#0b3038', '#163d40');
    box(g, -112, 31, 224, 297, 18, enamel, edge, selected ? 5 : hover ? 3 : 2);
    box(g, -106, 37, 212, 285, 13, null, '#ffe1a32b');
    if (selected) box(g, -105, 37, 210, 39, 12, teal);
    text(g, station(s, i).toUpperCase(), 0, 56, 31, selected ? ink : paper);
    for (const side of [-1, 1]) {
      screw(g, side * 93, 56);
      for (let j = 0; j < 3; j++) {
        const x = (98 - 6 * j) * side;
        line(g, x, 94, x, 239, '#b590546b', 1.5);
      }
    }
    const time = f.still ? 0 : f.time + 45 * progress;
    clock(g, minute + 15 * step * (1 - t), hour, time, pulse, s.level ? 15 * (1 - i) : null);
    display(g, s, i, step, age);
    g.restore();
  }
  function plate(g, s, i, run) {
    let label = s.level ? times[1][i] : ['LEAVE', '−15 MIN', '−15 MIN', 'RETURN'][i];
    if (run > 0 && i === 0) label = run < .23 ? 'WAITING' : 'LEFT';
    if (run > .1 && i === 3) label = 'ARRIVED';
    g.save();
    g.translate(center(i), 354);
    box(g, -108, -18, 216, 37, 10, shade(g, -18, 37, '#ffdfa2', '#f2c77f', '#cb8f50'), '#58381f', 2);
    box(g, -103, -14, 206, 29, 8, null, '#a27841');
    disc(g, -84, 0, 14, ink);
    text(g, i + 1, -84, 0, 21, paper);
    text(g, label, 0, 0, label.includes(':') ? 30 : 24, '#172e32');
    disc(g, 84, 0, 14, ink, '#fff0bd', 1.5);
    if (correct(s, i)) {
      glow(g, 84, 0, 19, '#64eed35c');
      line(g, 77, 0, 82, 5, teal, 4); line(g, 82, 5, 91, -6, teal, 4);
    } else {
      disc(g, 84, 0, 6, coral);
      disc(g, 82, -2, 1.75, paper);
    }
    g.restore();
  }
  function local(g, x, time, echo) {
    g.save();
    g.translate(x, 445);
    const trim = echo ? '#9affed' : gold;
    const body = echo ? '#299992' : '#135357';
    const light = echo ? '#d2ffef' : '#ffe4a0';
    const wheel = (x - center(0)) / 9;
    for (let k = 0; k < 5; k++) {
      const t = (time * .32 + k * .2) % 1;
      disc(g, 54 - t * 71, -55 - t * 14 + Math.cos(t * tau) * 2, 2 + t * 8, '#fff1be3b');
    }
    // Vestibule, clerestory and the five lit windows of the last coach.
    line(g, -79, -16, 68, -16, '#07151f', 8);
    box(g, -91, -45, 76, 31, 4, body, trim, 2);
    box(g, -84, -50, 61, 7, 3, '#17383d', trim);
    box(g, -94, -46, 82, 6, 3, '#0f2c37', trim);
    for (let k = 0; k < 5; k++) {
      const px = -86 + k * 13.7;
      box(g, px, -37, 10.5, 14, [4, 4, 1, 1], light, '#b87545');
      line(g, px + 1, -32, px + 9, -32, '#b16f46', 1);
    }
    line(g, -89, -19, -17, -19, trim, 2);
    disc(g, -92, -25, 2.8, coral);
    // A flared chimney and domes sit above the horizontal boiler.
    box(g, 23, -48, 12, 12, [6, 6, 0, 0], trim, ink);
    box(g, 50, -54, 11, 20, 2, body, trim, 2);
    box(g, 46, -57, 19, 6, 3, trim, ink);
    box(g, 1, -41, 69, 26, 10, shade(g, -41, 26, trim, body, '#071c28'), trim, 2);
    for (const dx of [19, 38, 56]) line(g, dx, -39, dx, -18, trim, 2);
    box(g, -10, -50, 27, 35, 3, body, trim, 2);
    box(g, -14, -53, 35, 6, 3, '#0a2531', trim);
    box(g, -5, -44, 16, 17, [6, 6, 1, 1], light, trim);
    line(g, -11, -16, 75, -16, echo ? teal : coral, 5);
    line(g, 74, -15, 85, -3, trim, 3);
    line(g, 73, -3, 85, -3, trim, 3);
    glow(g, 72, -29, 22, '#ffdc8191');
    disc(g, 72, -29, 5, '#fff5c3', trim, 2);
    for (const wx of [-78, -30, 0, 23, 46, 65]) {
      const r = wx >= 0 && wx < 60 ? 10 : 7;
      disc(g, wx, -r, r, '#102534', trim, 1.8);
      disc(g, wx, -r, r - 3.5, body, trim);
      disc(g, wx, -r, 2, trim);
    }
    const dx = Math.cos(wheel) * 5, dy = Math.sin(wheel) * 5 - 10;
    line(g, dx, dy, 46 + dx, dy, paper, 2.4);
    for (const px of [0, 23, 46]) disc(g, px + dx, dy, 2.3, trim, ink);
    g.restore();
  }
  function platform(g, s, time, run, progress) {
    g.save();
    box(g, 30, 380, 980, 74, [8, 8, 16, 16],
      shade(g, 380, 65, '#0d303e', '#2a656e', '#e7aa65'), '#b38853', 2);
    g.clip();
    for (let j = 0; j < 46; j++) {
      const x = 25 + j * 22;
      const y = 404 + 10 * Math.cos(j * 7.7) + 6 * Math.sin(j * 12.3);
      disc(g, x + 7, 384 + (j * 17) % 13, j % 3 ? .8 : 1.4, '#fff0bdad');
      box(g, x, y, 23, 55, 0, '#112f3a');
      for (let k = 0; k < 4; k++) {
        if ((j + k) % 3) box(g, x + 4 + 8 * (k % 2), y + 5 + 9 * (k >> 1), 4, 5, 1, '#f3bb7478');
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = center(i);
      const lamp = correct(s, i) ? teal : coral;
      for (const k of [-1, 1]) {
        line(g, x + k * 51, 407, x + k * 51, 443, '#0d2029', 5);
        line(g, x, 395, x + k * 62, 407, '#0a1f2c', 7);
        line(g, x, 394, x + k * 62, 406, '#ab8850', 1.5);
      }
      line(g, x - 53, 409, x + 53, 409, '#0e2430', 5);
      line(g, x, 395, x, 389, '#1a1f28', 3);
      glow(g, x, 389, 12, lamp + '88');
      disc(g, x, 389, 3.5, lamp);
    }
    box(g, 30, 444, 980, 12, 0, '#112833');
    for (let x = 35; x < 1008; x += 16) line(g, x, 447, x - 5, 453, '#96704b', 5);
    line(g, 30, 446, 1010, 446, gold, 3);
    // Yesterday's train pulls in before its twin has left the first platform.
    if (run > 0 && progress < .99) {
      g.save();
      const arrival = ease(clamp(run / .12));
      g.globalAlpha *= .88 * arrival * (1 - ease(clamp((progress - .74) / .25)));
      const x = center(3) - 131 * (1 - arrival);
      glow(g, x, 424, 118, '#62ffe8a6');
      local(g, x, time, true);
      g.restore();
    }
    local(g, center(0) + (center(3) - center(0)) * progress, time, false);
    g.restore();
  }
  function draw(g, s, f) {
    g.save();
    g.lineCap = g.lineJoin = 'round';
    g.textBaseline = 'middle'; g.textAlign = 'center';
    const move = motions.get(s);
    const age = move && !f.still && !f.drag && f.active === ids[move.i] ? f.age : 1;
    const run = f.still && f.run ? 1 : f.run;
    const progress = ease(clamp((run - .23) / .7));
    box(g, 12, 12, 1016, 456, 31, shade(g, 12, 456, '#315961', '#071c28', '#12373e'), brass(g, 12, 456), 5);
    box(g, 21, 21, 998, 438, 24, null, '#689386', 1.5);
    for (let i = 0; i < 3; i++) {
      const x = center(i) + 123;
      line(g, x, 47, x, 359, '#a18156', 2);
      const arrow = progress * 3 > i + .5 ? teal : gold;
      box(g, x - 8, 151, 16, 32, 7, ink, '#916e43');
      line(g, x - 4, 159, x + 3, 167, arrow, 3);
      line(g, x - 4, 175, x + 3, 167, arrow, 3);
      for (const y of [45, 354]) screw(g, x, y);
    }
    const front = f.drag ? Number(f.drag.id) : move && !s.level ? move.i : -1;
    for (let i = 0; i < 4; i++) if (i !== front) tile(g, s, f, i, move, age, progress);
    if (front >= 0) tile(g, s, f, front, move, age, progress);
    for (let i = 0; i < 4; i++) plate(g, s, i, run);
    platform(g, s, f.still ? 0 : f.time, run, progress);
    g.restore();
  }
  window.ParallaxHours = { create, controls, press, solved, hint, status, objective, draw };
})();

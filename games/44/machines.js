(function () {
  'use strict';

  const ink = '#102e30';
  const deep = '#082325';
  const enamel = '#28615c';
  const copper = '#a64c27';
  const ochre = '#d48730';
  const gold = '#efb947';
  const lemon = '#ffe690';
  const ivory = '#fff6d8';
  const tau = Math.PI * 2;
  const outlines = new Map();

  function local(c, x, y) {
    c.save();
    c.translate(x, y);
    c.lineJoin = 'round';
    c.lineCap = 'round';
  }

  // Only the fixed engraving and silhouette paths are shared between frames.
  function paint(c, shape, fill, stroke, weight) {
    if (typeof shape === 'string') {
      if (!outlines.has(shape)) outlines.set(shape, new Path2D(shape));
      shape = outlines.get(shape);
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.lineWidth = weight;
      c.strokeStyle = stroke;
      c.stroke(shape);
    }
  }

  function line(c, shape, color, weight) {
    paint(c, shape, null, color, weight);
  }

  function oval(c, x, y, rx, ry, fill, stroke, weight, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, tau);
    paint(c, p, fill, stroke, weight);
    return p;
  }

  function ramp(g, stops) {
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }

  function brass(c, a, b) {
    return ramp(c.createLinearGradient(a, 0, b, 0), [
      [0, '#a95826'], [.12, '#e99e32'], [.28, '#ffe589'],
      [.4, '#ffd05a'], [.63, '#edaa36'], [.84, '#b85f24'],
      [.94, '#d9852a'], [1, '#ffcf5d']
    ]);
  }

  function screw(c, x, y, r, angle) {
    local(c, x, y);
    c.scale(r / 5, r / 5);
    oval(c, 0, .7, 5, 5, ink);
    oval(c, 0, -.3, 4.1, 4.1, ochre, ink, 1);
    oval(c, -.4, -1, 3.5, 3.1, lemon);
    c.rotate(angle);
    line(c, 'M-2.7 .3H2.7', ivory, 1.4);
    line(c, 'M-2.8 -.5H2.8', ink, 1.5);
    c.restore();
  }

  function bell(c, x, y, ring = 0, t = 0) {
    local(c, x, y);
    const strike = Math.max(0, Math.min(1, ring));
    const swing = strike * Math.sin(t * 34);

    // Broken chalk strokes stay on the board as the casting rocks.
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.translate(2 * strike, 0);
      c.globalAlpha *= .72 + .28 * strike;
      line(c, 'M33 -24L38 -31 M43 -11L52 -15 M47 3L53 4', lemon, 2.5);
      line(c, 'M34 -24L37 -29 M44 -11L50 -14 M48 3L51 3.5', ivory, 1);
      if (strike > 0) {
        c.globalAlpha *= strike;
        c.translate(7 * (1 - strike), 0);
        line(c, 'M44 -32Q53 -28 55 -23 M57 -19L58 -17 M59 -8Q62 -2 59 8', ivory, 2.3);
        line(c, 'M48 13L56 17 M23 -33L26 -41 M62 -27L66 -30', gold, 2);
      }
      c.restore();
    }

    // The suspension eye stays fixed at the pivot.
    line(c, 'M-8 -27V-32C-8 -43 8 -43 8 -32V-27', deep, 8);
    line(c, 'M-8 -27V-32C-8 -43 8 -43 8 -32V-27', ochre, 4);
    line(c, 'M-9 -32Q-8 -39 -2 -39', lemon, 1.8);
    c.translate(0, -32);
    c.rotate(swing * .115);
    c.translate(0, 32);

    // Far rim, resonant cavity, and the independently swinging striker.
    oval(c, 1, 24, 40, 9.5, '#071e2180');
    oval(c, 0, 21, 40.2, 9.3, gold, deep, 3);
    oval(c, 0, 21, 36.3, 6.7, '#743a24', ink, 1.6);
    oval(c, -1, 19.7, 32.8, 5.2, deep);
    line(c, 'M-29 25Q-20 28 -12 28.5 M16 28L24 26.7', ivory, 1.2);
    local(c, 0, 10);
    c.rotate(-.43 * strike * Math.sin(34 * t + .7));
    line(c, 'M0 0V22', deep, 7.5);
    line(c, 'M0 0V22', ochre, 3.7);
    line(c, 'M-.9 6V20', lemon, 1.1);
    oval(c, 0, 23, 7.6, 7.6, copper, deep, 2.6);
    oval(c, -.7, 21.7, 6.3, 5.8, gold);
    oval(c, -2.7, 19.8, 2.7, 1.5, ivory, null, 0, -.6);
    line(c, 'M2 27.1Q4 26.4 4.8 24.7', lemon, 1);
    c.restore();

    const body = 'M-38 17C-22 5 -31 -24 0 -28C30 -25 22 3 38 17Q0 6 -38 17Z';
    paint(c, body, brass(c, -31, 31), deep, 3);
    paint(c, 'M3 -26C26 -21 19 3 30 12L19 10C14 -1 20 -17 3 -26Z', '#8c3d233e');
    paint(c, 'M-20 4Q-18 -14 -9 -18Q-14 -12 -13 1Z', '#fff1aaab');
    line(c, 'M-23 4Q-21 -10 -16 -15 M-13 -17L-11 -18', ivory, 2.1);
    line(c, 'M-8 -14L-9 -9 M-10 -5L-10 -3', lemon, 1.2);
    line(c, 'M22 1L19 4 M23 4L21 6 M25 6L23 8 M17 -12L19 -10 M18 -8L21 -6', '#884922', 1.15);
    line(c, 'M-27 8Q0 -1 27 8', '#8a4921', 1.8);
    line(c, 'M-28 10Q0 1 28 10', lemon, 1.6);
    line(c, 'M-20 -15Q0 -23 20 -15', copper, 1.45);
    line(c, 'M-19 -16.7Q0 -24.5 19 -16.7', lemon, 1.4);

    // A little enamel star set into the waist.
    paint(c, 'M0 -15L3 -8L9 -6L3 -3L0 3L-3 -3L-9 -6L-3 -8Z', enamel, ink, 1.6);
    paint(c, 'M0 -11.5L1.3 -7L5 -6L1 -5L0 -.8L-1.3 -5L-5 -6L-1.3 -7Z', lemon);
    oval(c, 0, -6, 1.3, 1.3, ivory);
    for (const side of [-1, 1]) {
      oval(c, side * 13.5, -4.7, 1.6, 1.6, gold, ink, 1);
      oval(c, side * 13.5 - .5, -5.3, .65, .65, ivory);
    }

    paint(c, 'M-13 -24L-10 -30Q0 -33 10 -30L13 -24Q0 -21 -13 -24Z', brass(c, -12, 12), ink, 2.3);
    line(c, 'M-11 -24.7Q0 -23 11 -24.7', lemon, 1.3);
    screw(c, 0, -29, 4.6, -.65);
    paint(c, 'M-39 17C-29 7 28 7 39 17Q43 20 39 23C26 16 -26 16 -39 23Q-43 20 -39 17Z', brass(c, -40, 40), deep, 2.6);
    line(c, 'M-37 17.5Q-28 12 -8 12 M-3 12H5 M30 15L36 17', ivory, 1.8);
    line(c, 'M-32 18.5Q-2 12.5 31 18.5', '#9c4e23', 1.2);
    for (const side of [-1, 1]) {
      oval(c, side * 26, 15.4, 1.65, 1.65, ink);
      oval(c, side * 26 - .4, 14.9, .85, .85, lemon);
    }
    c.restore();
  }

  function hopper(c, x, y, open = 0, t = 0) {
    local(c, x, y);
    const release = Math.max(0, Math.min(1, open));
    const travel = release * release * (3 - 2 * release);
    const timber = ramp(c.createLinearGradient(0, -51, 0, -26), [
      [0, '#f4b65b'], [.25, '#c87a3c'], [.8, '#99502d'], [1, '#6d3926']
    ]);
    paint(c, 'M-37 -47L-33 -51H33L37 -47V-28L32 -24H-32L-37 -28Z', timber, deep, 3);
    line(c, 'M-32 -48H31', '#ffdc88', 2);
    line(c, 'M-30 -43C-22 -45 -19 -40 -9 -43M9 -44Q19 -41 31 -44M-30 -33Q-18 -37 -11 -34M11 -32Q24 -35 29 -33M-31 -28H31', '#723924', 1.4);
    line(c, 'M-26 -40L-15 -39 M16 -38Q23 -40 30 -39 M-20 -31L-13 -31', '#efac55', 1);
    oval(c, 20, -40, 3.6, 1.5, null, '#894422', 1.2);

    // Sliding latch over a striped spring. The nose stops above the marble.
    paint(c, 'M-9 -37H9V-17H-9Z', deep, ink, 2);
    line(c, 'M-6 -31L6 -28L-6 -25L6 -22L-6 -19', '#b5c5a5', 2.2);
    local(c, 0, -6 * travel);
    paint(c, 'M-11 -24H11L9 -17H-9Z', brass(c, -11, 11), ink, 2.4);
    line(c, 'M-8 -22H6', lemon, 1.3);
    c.restore();

    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const metal = brass(c, 23, 39);
      paint(c, 'M23 -50L26 -53H35L39 -49V-29L34 -24H24Z', metal, ink, 2.4);
      line(c, 'M25 -48V-38M37 -45V-36', lemon, 1.2);
      screw(c, 31, -45, 4, side * .6);

      // Each jaw turns away from the release axis around its upper bearing.
      local(c, 27, -27);
      c.rotate(-.63 * travel);
      paint(c, 'M-6 -3L5 -2L3 10L0 27Q-2 42 -20 45L-23 40Q-11 34 -11 26L-10 11Z', copper, deep, 3);
      paint(c, 'M-6 -3H3L-3 26Q-4 38 -20 42L-22 39Q-12 34 -12 26L-10 10Z', brass(c, -15, 3), ink, 1.6);
      line(c, 'M-7 7L-10 25Q-10 34 -18 38', lemon, 1.9);
      line(c, 'M-2 10L-5 25', '#733b24', 2.4);
      line(c, 'M-1 11L-3 22', gold, 1);
      paint(c, 'M-24 40Q-17 36 -14 32L-11 35Q-14 40 -22 44Z', enamel, ink, 1.6);
      line(c, 'M-22 40L-16 36', '#a8d1b3', 1.4);
      screw(c, -6.5, 28, 3.4, -.7);
      c.restore();

      oval(c, 27, -27, 9.4, 9.4, copper, deep, 2.5);
      oval(c, 26.6, -27.8, 8.3, 8.3, brass(c, 18, 35), ink, 1.4);
      line(c, 'M20 -30Q23 -36 29 -35', ivory, 1.4);
      screw(c, 27, -27.5, 5.3, -.75 - travel * .63);
      c.restore();
    }

    paint(c, 'M-14 -49L-10 -55H10L14 -49L10 -31L0 -27L-10 -31Z', brass(c, -14, 14), ink, 2.6);
    line(c, 'M-10 -50L-8 -52H7', ivory, 1.6);
    oval(c, 0, -41, 9.5, 9.5, enamel, deep, 2);
    oval(c, 0, -41, 7.5, 7.5, '#154342');
    local(c, 0, .7 * Math.sin(t * 3) + travel);
    paint(c, 'M-2 -46H2V-42H5L0 -36L-5 -42H-2Z', release > .5 ? ivory : lemon);
    c.restore();
    c.restore();
  }

  function marble(c, x, y, r, spin = 0) {
    if (!(r > 0)) return;
    local(c, x, y);
    c.scale(r / 14, r / 14);
    const glow = ramp(c.createRadialGradient(0, 0, 11, 0, 0, 24), [
      [0, '#ffe9a668'], [.47, '#ffe6a323'], [1, '#ffe9a600']
    ]);
    oval(c, 0, 0, 24, 24, glow);
    const pearl = ramp(c.createRadialGradient(-5, -6, 1, 0, 0, 14), [
      [0, '#ffffff'], [.45, '#fff8db'], [.73, '#f8e6bd'],
      [.9, '#b6ccbc'], [1, '#659b96']
    ]);
    const globe = oval(c, 0, 0, 13.6, 13.6, pearl, deep, 2.2);
    c.save();
    c.clip(globe);
    c.save();
    c.rotate(spin);
    paint(c, 'M-16 -9C-11 -1 -6 0 0 -4C7 -9 14 -6 16 2C10 -4 7 -2 2 2C-6 8 -14 4 -16 -2Z', '#d73720');
    paint(c, 'M-14 -6C-5 5 0 -5 6 -5C-1 -2 -4 9 -14 0Z', '#f6592b');
    line(c, 'M-13 1C-5 9 2 0 6 -2Q10 -5 14 -.5', '#a32e20', 1.2);
    line(c, 'M-10 -2Q-5 1 1 -3.7', '#ffb37b', 1);
    paint(c, 'M-12 8C1 14 6 0 15 3L16 8C8 3 2 16 -10 12Z', '#ef4325');
    line(c, 'M-7 10Q-2 12 4 7.6', '#ff9460', .9);
    paint(c, 'M-14 -13Q-7 -4 0 -9Q8 -14 12 -7Q9 -16 -1 -13Q-8 -10 -10 -15Z', '#ec4426');
    c.restore();
    const glaze = ramp(c.createRadialGradient(-3, -4, 5, 0, 0, 14), [
      [0, '#ffffff00'], [.68, '#18434000'], [.9, '#14474740'], [1, '#12393896']
    ]);
    paint(c, globe, glaze);
    line(c, 'M-12 -3Q-10 -11 -2 -12.2M3 11.5Q9 10 11 4', ivory, 1.35);
    oval(c, -5.3, -6.7, 4.2, 2.4, '#ffffff', null, 0, -.63);
    oval(c, .5, -8.7, 1.25, 1.25, '#ffffff');
    oval(c, 7.4, 6.7, 1.7, .85, '#fffde5', null, 0, -.72);
    c.restore();
    c.restore();
  }

  function rail(c, x1, y1, x2, y2) {
    // Keep the contact edge uppermost even when a rail is authored backwards.
    if (x2 < x1 || (x1 === x2 && y2 < y1)) {
      [x1, x2] = [x2, x1];
      [y1, y2] = [y2, y1];
    }
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (!length) return;
    local(c, x1, y1);
    c.rotate(Math.atan2(y2 - y1, x2 - x1));
    const w = Math.max(18, length);
    c.scale(length / w, 1);
    const wood = ramp(c.createLinearGradient(0, 3, 0, 15), [
      [0, '#e59a50'], [.27, '#ce7838'], [.75, '#b15c30'], [1, '#773923']
    ]);
    const beam = new Path2D();
    beam.roundRect(-2, .5, w + 4, 14.5, 3);
    paint(c, beam, wood, deep, 2.8);
    const grain = new Path2D();
    const flecks = new Path2D();
    for (let i = 9; i < w - 12; i += 43) {
      const d = Math.min(43, w - 8 - i);
      const y = 8.2 + Math.sin(i * 1.7);
      grain.moveTo(i, y);
      grain.bezierCurveTo(i + .33 * d, y - 2, i + .55 * d, y + 1.2, i + .93 * d, y - .2);
      grain.moveTo(i + .19 * d, 12);
      grain.quadraticCurveTo(i + .44 * d, 10.4, i + .78 * d, 11.6);
      flecks.moveTo(i + 1, y + 1.6);
      flecks.lineTo(i + .37 * d, y + 1.2);
    }
    line(c, grain, '#853f26', 1.1);
    line(c, flecks, '#f7b664', 1);
    for (let i = 38; i < w - 21; i += 89) {
      oval(c, i, 9.6, 6, 1.9, '#c97438', '#8b4526', 1);
      oval(c, i + .7, 9.6, 2.7, .8, '#844225');
    }
    const trim = new Path2D();
    trim.roundRect(-2, 0, w + 4, 4.4, 2);
    paint(c, trim, gold, ink, 1.8);
    const contact = new Path2D();
    contact.moveTo(0, .7);
    contact.lineTo(w, .7);
    line(c, contact, ivory, 1.7);
    const count = w < 27 ? 0 : Math.max(1, Math.ceil((w - 12) / 170));
    for (let i = 0; i <= count; i++) {
      local(c, count ? 5 + i * (w - 10) / count : w / 2, 0);
      paint(c, 'M-6 3H6V14L3 18H-3L-6 14Z', brass(c, -6, 6), ink, 2);
      line(c, 'M-4 5V13L-2 15M-3 4H4', lemon, 1.3);
      screw(c, 0, 9.5, 4.1, i % 2 ? .68 : -.72);
      c.restore();
    }
    c.restore();
  }

  function peg(c, x, y, r, t = 0) {
    if (!(r > 0)) return;
    local(c, x, y);
    c.scale(r / 16, r / 16);
    const teeth = r < 12 ? 8 : 10;
    const gear = new Path2D();
    const phase = t * .23 + (x + y) * .017;
    for (let i = 0; i < teeth; i++) {
      for (const [offset, radius] of [[-.36, 12.5], [-.23, 15.6], [.23, 15.6], [.36, 12.5]]) {
        const a = (i + offset) * tau / teeth + phase;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (i === 0 && offset === -.36) gear.moveTo(px, py);
        else gear.lineTo(px, py);
      }
    }
    gear.closePath();
    local(c, .4, 1.6);
    paint(c, gear, copper, deep, 2.4);
    c.restore();
    const finish = ramp(c.createLinearGradient(-7, -13, 7, 13), [
      [0, ivory], [.2, lemon], [.48, gold], [.78, ochre], [1, '#b95e28']
    ]);
    paint(c, gear, finish, deep, 1.9);
    oval(c, 0, 0, 10.5, 10.5, copper, ink, 1.45);
    oval(c, 0, .8, 9.4, 9.4, enamel, deep, 1);
    line(c, 'M-10 -4Q-7 -11 0 -11M4 9Q8 8 9 4', lemon, 1.5);
    if (r >= 12) {
      for (let i = 0; i < 4; i++) {
        const a = phase + i * tau / 4;
        oval(c, 7.9 * Math.cos(a), 7.9 * Math.sin(a), 1.25, 1.25, gold, ink, .6);
      }
    }
    screw(c, 0, 0, r < 12 ? 7.4 : 6.3, -.8);
    c.restore();
  }

  window.ChalkMachines = { bell, hopper, marble, rail, peg };
})();

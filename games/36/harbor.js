(function () {
  'use strict';

  const ink = '#152f40';
  const foam = '#dcfffa';
  const paths = new Map();

  // Only fixed outlines go into the cache. Motion comes from local transforms.
  function draw(c, d, fill, edge, width = 1.6) {
    let path = paths.get(d);
    if (!path) {
      path = new Path2D(d);
      paths.set(d, path);
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(path);
    }
  }

  function line(c, d, color, width) {
    draw(c, d, null, color, width);
  }

  function oval(c, x, y, rx, ry, color) {
    // Canvas save/restore does not include the caller's current path.
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill(path);
  }

  function shade(c, x1, y1, x2, y2, ...colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  function wake(c, wave) {
    oval(c, 1, 18, 22, 6.5, 'rgba(0,49,71,.24)');
    oval(c, 2, 19, 17.5, 4.7, 'rgba(4,41,61,.38)');
    c.save();
    c.translate(0, wave * 0.6);
    c.scale(1 + wave * 0.04, 1);
    draw(c, 'M-28 15Q-23 13 -15 16L-12 20Q-19 16 -28 15 M-26 20Q-22 18 -15 21Q-20 20 -26 20 M13 20Q24 15 26 10Q25 17 13 20', foam);
    line(c, 'M-18 23Q-12 26 -6 25 M6 25Q15 24 20 21 M23 19l3 -2', 'rgba(179,255,248,.86)', 1.4);
    line(c, 'M-5 27Q0 28 5 27', 'rgba(235,255,248,.58)', 1);
    c.restore();
  }

  function hull(c) {
    // The aft deck and far rail sit behind the canvas.
    draw(c, 'M-22 7Q-12 2 -1 3Q13 3 24 7Q15 17 -2 17Q-17 17 -22 7Z',
      '#f5b358', ink, 2);
    draw(c, 'M-19 8Q-4 1 20 7Q8 14 -5 14Q-14 13 -19 8Z', '#703c33');
    draw(c, 'M-17 9Q-4 5 17 8Q4 14 -11 13Z', '#d48542');
    line(c, 'M-13 7l4 6 M-7 6l4 7 M6 6l3 5 M12 6l2 4', '#844835', 1);
    line(c, 'M-15 9L-8 12 M6 11l6 -3', '#ffcc75', 1.7);
    draw(c, 'M-22 7C-12 14 9 14 24 7Q21 17 10 21Q-2 25 -15 21Q-20 17 -22 7Z',
      shade(c, 0, 10, 0, 23, '#fa9e43', '#b75027', '#5a2930'), ink, 2.2);
    draw(c, 'M-18 16Q-2 23 19 14Q7 23 -10 21Z', '#743332');
    line(c, 'M-22 7Q-4 19 24 7', ink, 3.6);
    line(c, 'M-21.7 6.8Q-4 18.4 23.8 6.8', '#ffcf66', 1.9);
    line(c, 'M-19 8.2Q-14 11 -9 11.6 M14 10l6 -2', '#fff5b6', 1);
    line(c, 'M-12 20Q-2 23 9 20', '#e98339', 1);
    for (const x of [-10, -3, 4]) {
      const y = x === -3 ? 17.2 : 16.7;
      oval(c, x, y, 1.85, 1.8, '#f5ac51');
      oval(c, x, y, 1.28, 1.3, ink);
    }
    line(c, 'M16 12l-2 4', '#ffbe57', 1.2);
  }

  function rig(c, t, trim) {
    // A little give at the masthead keeps the foot planted on the deck.
    c.save();
    c.translate(-2.5, 10);
    c.transform(1, 0, 0.023 * Math.sin(t * 1.4), 1, 0, 0);
    c.translate(2.5, -10);
    line(c, 'M-20 7L-3 -21L22 7', ink, 1.1);
    line(c, 'M-3 -26L-2.5 10 M-21 5L-2.5 8', ink, 3.3);
    line(c, 'M-3 -26L-2.5 10 M-21 5L-2.5 8', '#c47034', 1.5);
    line(c, 'M-3.4 -21L-3 5', '#ffe294', 0.75);

    c.save();
    c.translate(-3, -26);
    c.transform(1, 0.075 * Math.sin(t * 2.7), 0, 1, 0, 0);
    draw(c, 'M0 0C-5 -3 -9 2 -15 0L-11 3L-14 6C-8 7 -6 3 0 5Z', trim, ink, 1.5);
    line(c, 'M-2 0.8Q-5 0 -9 1.8', '#ffb547', 1.1);
    c.restore();
    oval(c, -3, -26.6, 1.95, 1.95, ink);
    oval(c, -3.2, -26.9, 1.15, 1.15, '#ffe175');

    // Full mainsail, with curved seams and a turned, warm lower edge.
    const main = 'M-4.5 -20C-12 -15 -19.8 -7.5 -21.5 5Q-13 3.8 -4 7.8Q-1.6 -6 -4.5 -20Z';
    draw(c, main, shade(c, -19, -10, -3, 2, '#fff3bb', '#fffef0', '#ffe8ad', '#e89a51'));
    draw(c, 'M-4.5 -20Q-15 -8 -15 4.8L-21.5 5Q-19 -10 -4.5 -20Z', '#fff9db');
    line(c, 'M-5 -18Q-12 -8 -11.2 4.6 M-16 -5Q-10 -6 -4 -3.5', '#e5b675', 0.8);
    draw(c, 'M-20.8 1.7Q-12 0.4 -3.6 4.6L-4 7.8Q-13 3.8 -21.5 5Z', trim);
    draw(c, main, null, ink, 1.9);
    line(c, 'M-17 -3Q-14 -9 -9 -13', '#ffffff', 1.5);

    const jib = 'M-0.8 -17.8Q13 -10 18.5 5Q9.5 3.6 -0.5 8Q3.8 -3 -0.8 -17.8Z';
    draw(c, jib, shade(c, 2, 5, 13, -7, '#c72f28', trim, '#ff973c'));
    draw(c, 'M-0.8 -17.8Q7 -7 5.4 5.8L-0.5 8Q3.8 -3 -0.8 -17.8Z', '#ae302c');
    draw(c, 'M1 3Q9 -0.5 17 1.4L18.5 5Q10 3.5 -0.5 8Z', '#ffdf91');
    line(c, 'M4 -12Q11 -6 13.8 -1', '#ffbb5a', 1.6);
    draw(c, jib, null, ink, 1.9);
    c.restore();
  }

  window.paintSail = function paintSail(ctx, x, y, seed, time) {
    const phase = seed * 2.39996323;
    const t = time * (2.1 + 0.21 * Math.cos(phase)) + phase;
    const wave = Math.sin(t);
    const trim = (seed & 2) ? '#f65224' : '#f13c28';
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = ctx.lineCap = 'round';
    if (seed & 1) ctx.scale(-1, 1);
    wake(ctx, wave);
    ctx.translate(0, wave * 1.05);
    ctx.rotate(0.055 * Math.cos(phase) + 0.032 * Math.sin(t + 0.85));
    hull(ctx);
    rig(ctx, t, trim);
    ctx.restore();
  };

  function shoal(c, t) {
    oval(c, 0, 21, 31.5, 9.5, 'rgba(1,65,84,.31)');
    c.save();
    c.translate(0, 0.6 * Math.sin(t * 2));
    line(c, 'M-33 21q0 -3 6 -4 M-29 26q6 4 14 3 M-9 31q9 2 17 0 M14 30q12 -1 16 -7 M29 17l3 2', '#a2f6ec', 2);
    line(c, 'M-26 29l5 1 M20 30l4 -1 M30 25l2 -2', foam, 1.1);
    c.restore();
    draw(c, 'M-30 20L-26 13L-20 12L-16 8L-7 9L8 9L15 7L20 11L26 12L30 20L26 24L19 25L14 28L4 27L-2 29L-12 27L-17 28L-26 25Z',
      '#405369', ink, 2.1);
    draw(c, 'M-28 18L-25 13L-20 13L-16 9L-8 10L11 10L15 8L20 12L25 13L28 18L17 23L-6 25L-20 22Z', '#91a5a1');
    draw(c, 'M-28 18L-21 13L-15 15L-20 19Z M11 13L15 8L20 12L18 15Z M20 16L24 13L28 18L22 19Z', '#e7d3a6');
    draw(c, 'M-25 19L-19 16L-13 19L-11 24L-19 26L-26 23Z M11 21L18 16L23 18L25 23L17 26L11 25Z', '#607686', ink, 1.3);
    draw(c, 'M-25 19L-19 16L-13 19L-19 22Z M11 21L18 16L23 18L18 22Z', '#c4bfa2');
    line(c, 'M-19 22v3 M18 22l-1 3 M25 19l4 1 M-10 24l-3 3 M8 24l4 3', '#304356', 1.1);
    draw(c, 'M-20 16Q-24 13 -24 9Q-20 10 -19 13Q-18 8 -14 7L-16 15Z M18 17Q18 11 22 9L22 13Q25 10 27 11Q25 15 18 17Z', '#52ae69', ink, 1.3);
    line(c, 'M-21 12l2 3 M21 15l3 -2', '#c3e777', 1.2);
  }

  function tower(c) {
    draw(c, 'M-13 15Q0 10 13 15L14 20Q0 27 -14 20Z', '#6a7981', ink, 1.9);
    oval(c, 0, 16.5, 13, 4.2, '#d7c8a9');
    const wall = 'M-7.5 -12L-11.5 17Q0 22 11.5 17L7.5 -12Z';
    draw(c, wall, shade(c, -10, 0, 10, 0, '#f4d19d', '#fffcec', '#fff6db', '#acc6cc', '#7f9aa9'));
    draw(c, 'M-7.5 -12L7.5 -12L8.4 -5Q0 -2 -8.4 -5Z M-9.4 1Q0 4.5 9.4 1L10.4 8Q0 12 -10.4 8Z',
      shade(c, -10, 0, 10, 0, '#dc4625', '#ff7541', '#f9422a', '#b92c2b', '#75273b'));
    draw(c, 'M-7.5 -12H7.5L8 -8Q0 -5 -8 -8Z', 'rgba(92,30,40,.35)');
    draw(c, wall, null, ink, 2);
    line(c, 'M-6.7 -3L-7 0 M-8 10l-0.5 4', '#fffdf1', 1.4);
    draw(c, 'M-5 19V13A3.5 3.5 0 0 1 2 13V19.6Z', '#7d4232', ink, 1.7);
    line(c, 'M-3.2 13v5 M-1.2 12v6', '#cb7542', 0.9);
    oval(c, 0.3, 15.6, 0.85, 0.85, '#ffdc69');
    draw(c, 'M-6 19L3 19.5L5 22L-8 21.5Z M-8 21.5L5 22L7 25L-10 24.5Z', '#d8c49d', ink, 1.1);
    draw(c, 'M-3 0V-2.5a1.7 1.7 0 0 1 3.4 0V0Z M3 7V5a1.6 1.6 0 0 1 3.2 0V7Z', ink);
    line(c, 'M-1.8 -2.6v1 M4.2 4.9v1', '#86dedc', 0.85);
  }

  function lantern(c, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.3);
    const glow = c.createRadialGradient(0, -21, 2, 0, -21, 17 + 3 * pulse);
    glow.addColorStop(0, 'rgba(255,244,131,.96)');
    glow.addColorStop(0.46, 'rgba(255,202,54,.43)');
    glow.addColorStop(1, 'rgba(255,198,45,0)');
    oval(c, 0, -21, 21, 21, glow);
    line(c, 'M-14 -20l4 -1 M10 -21l4 1 M-12 -25l2 1 M10 -24l2 -1', '#fff296', 1.5);
    draw(c, 'M-7 -26H7V-15H-7Z', shade(c, -7, 0, 7, 0, '#ef7a24', '#ffe25d', '#fff7a4', '#ffcf39', '#e57721'), ink, 1.9);
    oval(c, 0, -20.6, 3.1 + pulse * 0.6, 4, '#fffdea');
    line(c, 'M-4 -25v9 M4 -25v9', '#633c28', 1.15);
    line(c, 'M0 -34V-29', ink, 1.9);
    oval(c, 0, -34, 1.8, 1.8, ink);
    oval(c, -0.3, -34.3, 1, 1, '#ffd363');
    draw(c, 'M-9 -25Q-6 -30 0 -31Q6 -30 9 -25Q0 -23 -9 -25Z',
      shade(c, -5, -30, 5, -24, '#ff8b45', '#ee412a', '#9d2731'), ink, 1.9);
    line(c, 'M-5 -27Q-3 -29 -1 -29', '#ffbd68', 1.3);
    // Wrap the gallery around the glass with a bowed brass handrail.
    draw(c, 'M-11 -15Q0 -12 11 -15L8 -11Q0 -9 -8 -11Z', '#47576a', ink, 1.8);
    line(c, 'M-11 -15v-4 M-6 -14v-4 M0 -13.6v-4 M6 -14v-4 M11 -15v-4 M-11 -19Q0 -16 11 -19', ink, 1.5);
    line(c, 'M-9 -14.5Q-3 -13 3 -13.6', '#ffcf70', 1);
  }

  window.paintBeacon = function paintBeacon(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = ctx.lineCap = 'round';
    shoal(ctx, time);
    tower(ctx);
    lantern(ctx, time);
    ctx.restore();
  };
})();

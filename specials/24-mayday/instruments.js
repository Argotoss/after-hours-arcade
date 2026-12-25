/* Lark 72 flight instruments. All dimensions are in the recorder's 900 × 212 space. */
(function () {
  'use strict';

  const DEG = Math.PI / 180, TAU = 2 * Math.PI;
  const ivory = '#fff1cb', gold = '#edc682', vermilion = '#ff6942', amber = '#ffd267';
  const dials = [
    { title: 'ALTITUDE', field: 'altitude', unit: 'm', max: 300, step: 10, major: 50 },
    { title: 'AIRSPEED', field: 'speed', unit: 'kn', max: 140, step: 5, major: 20 },
    { title: 'RPM %' },
    { title: 'HORIZON' }
  ];
  let plate;

  function shade(g, x, y, u, v, ...colors) {
    const grad = g.createLinearGradient(x, y, u, v);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    return grad;
  }

  function paint(g, shape, fill, stroke, weight = 1) {
    const p = typeof shape === 'string' ? new Path2D(shape) : shape;
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = weight; g.stroke(p); }
    return p;
  }

  function disc(g, r, color, x = 0, y = 0) {
    const p = new Path2D();
    p.arc(x, y, r, 0, TAU);
    return paint(g, p, color);
  }

  function box(g, x, y, w, h, r, color, edge) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return paint(g, p, color, edge);
  }

  // Bearings run clockwise from twelve o'clock throughout the strip.
  function arc(g, r, start, end, color, weight) {
    const p = new Path2D();
    p.arc(0, 0, r, (start - 90) * DEG, (end - 90) * DEG);
    paint(g, p, null, color, weight);
  }

  function tick(g, a, inner, outer, color, width) {
    const x = Math.sin(a * DEG), y = -Math.cos(a * DEG);
    const p = new Path2D();
    p.moveTo(x * inner, y * inner);
    p.lineTo(x * outer, y * outer);
    paint(g, p, null, color, width);
  }

  function label(g, value, x, y, size, color = ivory, mono = false) {
    g.font = 'bold ' + size + 'px ' + (mono ? 'Menlo, Consolas, monospace' : '"Helvetica Neue", Arial, sans-serif');
    g.fillStyle = color;
    g.fillText(value, x, y);
  }

  function faces(g, draw) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineCap = 'butt';
    dials.forEach((d, i) => {
      g.save();
      g.translate(112.5 + 225 * i, 106);
      draw(g, d, i);
      g.restore();
    });
  }

  function screw(g, x, y, angle) {
    g.save();
    g.translate(x, y);
    disc(g, 7.5, '#56776f', 0, 1);
    disc(g, 7.5, '#020e11');
    disc(g, 5.9, shade(g, -3, -6, 3, 6, '#ffe5a0', '#986e3d', '#503821'));
    disc(g, 4.7, shade(g, -4, -4, 4, 4, '#a38453', '#dec08a', '#73542d'));
    g.rotate(angle);
    g.fillStyle = '#f9d79c';
    g.fillRect(-5, -.2, 10, 1.8);
    g.fillStyle = '#251f18';
    g.fillRect(-5, -1.1, 10, 2);
    g.restore();
  }

  function bezel(g, index) {
    box(g, -109, -104, 218, 208, 16, shade(g, -38, -104, 38, 104,
      '#325958', '#15373b', '#0b262c', '#071c20'), '#061719');
    box(g, -107, -102, 214, 204, 14, null, '#96c8ac38');
    // Fine, fixed chips in the paint of the mounting plates.
    let seed = 72 + index;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 460; i++) {
      const x = random() * 202 - 101, y = random() * 196 - 98;
      g.fillStyle = i % 7 ? '#010f1655' : '#f7d58c60';
      g.fillRect(x, y, .7 + random() ** 3 * 3, .5 + random());
    }
    for (const x of [-89, 89]) {
      for (const y of [-84, 84]) screw(g, x, y, index * 1.3 + .074 * x + .012 * y);
    }

    disc(g, 99, '#44625b', 0, 2);
    disc(g, 99, '#020d10');
    disc(g, 96.5, shade(g, -48, -83, 48, 83,
      '#ffe6ad', '#b48a52', '#60422b', '#c69a5e', '#614328', '#f0ce84', '#91683c'));
    disc(g, 94.5, shade(g, -58, -74, 58, 74,
      '#714d2b', '#dfb86e', '#82603a', '#553b29', '#c18e50', '#604329'));
    for (let a = 0; a < 360; a += 2) tick(g, a, 92, 94.5, '#32211577', 1);
    disc(g, 91.8, shade(g, -40, -82, 40, 82, '#fff0bd', '#daa664', '#694326', '#efc77f'));
    disc(g, 89.5, '#051014');
    disc(g, 87.5, shade(g, 0, -88, 0, 88, '#031318', '#325052', '#9c875b'));
    const enamel = g.createRadialGradient(-13, -22, 3, 0, 0, 86);
    enamel.addColorStop(0, '#193a3e');
    enamel.addColorStop(.7, '#0c252c');
    enamel.addColorStop(.92, '#081c22');
    enamel.addColorStop(1, '#020d11');
    disc(g, 85.5, enamel);
  }

  function numberAt(g, value, a, r, size) {
    label(g, value, r * Math.sin(a * DEG), -r * Math.cos(a * DEG) + .5, size);
  }

  function counter(g, width) {
    box(g, -width / 2, 53, width, 22, 4, '#030e12', '#86734e');
    box(g, 2 - width / 2, 55, width - 4, 18, 2,
      shade(g, 0, 55, 0, 73, '#061316', '#193336', '#0a1c20'));
  }

  function angle(value, max) { return -124 + 248 * value / max; }

  function scale(g, d) {
    arc(g, 80, -124, 124, '#9ccabe80', 1.5);
    if (d.field === 'altitude') {
      arc(g, 80, -124, angle(30, d.max), vermilion, 4);
    } else {
      arc(g, 80, angle(70, d.max), angle(120, d.max), '#7bc9a6', 4);
      arc(g, 80, angle(120, d.max), 124, gold, 4);
    }
    for (let n = 0; n <= d.max; n += d.step) {
      const a = angle(n, d.max), major = n % d.major === 0;
      tick(g, a, major ? 66 : 71.5, 77, major ? ivory : '#b2c7b9', major ? 3 : 1.6);
      if (major) numberAt(g, n, a, 52, 15);
    }
    label(g, d.title, 0, 45, 14, gold);
    counter(g, 62);
    // Winged lozenge stamped into the upper half of the two pressure gauges.
    paint(g, 'M-23 -31H-7L-3 -23L-16 -27H-6L-7 -29H-20Z M23 -31H7L3 -23L16 -27H6L7 -29H20Z M0 -33L4 -28L0 -23L-4 -28Z', '#d2b279');
  }

  // Two opposed scales keep both needles readable even at identical RPM.
  function rpmAngle(value, side) { return side * (144 - value * 1.08); }

  function engines(g, d) {
    for (const side of [-1, 1]) {
      const color = side < 0 ? vermilion : amber;
      arc(g, 80, side * 90 - 54, side * 90 + 54, color, 3.5);
      for (let n = 0; n <= 100; n += 5) {
        const a = rpmAngle(n, side), major = n % 20 === 0;
        tick(g, a, major ? 66 : n % 10 === 0 ? 70 : 73, 77, major ? ivory : '#b2c7b9', major ? 3 : 1.5);
        if (major) numberAt(g, n, a, 54, 14);
      }
      label(g, side < 0 ? 'L' : 'R', side * 16, -61, 17, color);
    }
    paint(g, 'M0 -69V-54', null, '#99baaa80', 1.5);
    label(g, d.title, 0, 44, 14, gold);
    counter(g, 68);
    paint(g, 'M0 56V72', null, '#88764e', 1.5);
  }

  function needle(g, a, color, tail) {
    g.save();
    g.rotate(a * DEG);
    const shape = new Path2D('M-3.8 1L-2.2 -54L0 -76L2.2 -54L3.8 1Z');
    g.translate(1, 2);
    paint(g, shape, '#000a');
    g.translate(-1, -2);
    if (tail) paint(g, 'M-3 0L-5 18Q0 21 5 18L3 0Z', '#ac8050', '#0b1718', 1.5);
    paint(g, shape, color, '#391e18', .9);
    paint(g, 'M-2.6 -9L-1.6 -54L0 -71V-9Z', '#fff1bb70');
    g.restore();
  }

  function spindle(g) {
    disc(g, 11, '#020a10bb', 1, 2);
    disc(g, 10, shade(g, -5, -10, 5, 10, '#fff0b0', '#966939', '#3e281b'));
    disc(g, 8, '#10252a');
    disc(g, 5, shade(g, 0, -5, 0, 5, '#fff0b6', '#bc9057', '#654421'));
    paint(g, 'M-2.7 1.4L2.7 -1.4', null, '#573f26', 1.6);
  }

  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

  function meter(g, d, frame) {
    const value = clamp(frame[d.field], 0, d.max);
    if (d.field === 'altitude' && frame.wet) {
      box(g, -23, -38, 46, 20, 3, '#962e1e', '#ff9e65');
      label(g, 'WET', 0, -27, 14, '#fff2c3');
    }
    label(g, Math.round(value), -9, 65, 17, ivory, true);
    label(g, d.unit, 17, 65, 13, '#aed8c8');
    needle(g, angle(value, d.max), vermilion, true);
    spindle(g);
  }

  function tachometer(g, frame) {
    const left = clamp(frame.left, 0, 100), right = clamp(frame.right, 0, 100);
    label(g, Math.round(left), -16, 65, 15, '#ff926b', true);
    label(g, Math.round(right), 16, 65, 15, amber, true);
    needle(g, rpmAngle(left, -1), vermilion, false);
    needle(g, rpmAngle(right, 1), amber, false);
    spindle(g);
  }

  function bankScale(g) {
    disc(g, 67, '#070f13');
    arc(g, 67, -180, 180, '#92774c', 1.5);
    for (const a of [-90, -60, -45, -30, -20, -10, 10, 20, 30, 45, 60, 90]) {
      const major = a % 30 === 0;
      tick(g, a, 69, major ? 81 : 75, ivory, major ? 3 : 1.8);
    }
    paint(g, 'M-6 -80H6L0 -69Z', ivory);
  }

  function horizon(g, d, frame) {
    g.save();
    g.clip(disc(g, 65, null));
    g.rotate(-frame.bank * DEG);
    g.save();
    // Positive pitch moves the horizon below the fixed aircraft symbol.
    g.translate(0, clamp(frame.pitch, -90, 90) * 2.4);
    g.fillStyle = shade(g, 0, -65, 0, 0, '#125071', '#29869b', '#68bbbf');
    g.fillRect(-66, -300, 132, 300);
    g.fillStyle = shade(g, 0, 0, 0, 65, '#b46e43', '#84452d', '#452b24');
    g.fillRect(-66, 0, 132, 300);
    paint(g, 'M-66 1H66', null, '#311f18aa', 4);
    paint(g, 'M-66 0H66', null, ivory, 2.5);
    for (let n = -90; n <= 90; n += 5) {
      if (!n || Math.abs(n - frame.pitch) > 30) continue;
      const major = n % 10 === 0, y = -n * 2.4, w = major ? 18 : 9;
      g.fillStyle = '#12242d66';
      g.fillRect(-w, y, w * 2, 2);
      g.fillStyle = ivory;
      g.fillRect(-w, y - 1, w * 2, 1.7);
      if (major) {
        label(g, Math.abs(n), -29, y + .5, 12);
        label(g, Math.abs(n), 29, y + .5, 12);
      }
    }
    g.restore();
    const rim = g.createRadialGradient(0, 0, 39, 0, 0, 65);
    rim.addColorStop(0, '#00161d00');
    rim.addColorStop(.8, '#05111d33');
    rim.addColorStop(1, '#040d18aa');
    disc(g, 65, rim);
    paint(g, 'M0 -64L-6 -53H6Z', vermilion, '#472717', 1.5);
    g.restore();

    const plane = 'M-51 0H-19V8H-13 M51 0H19V8H13';
    paint(g, plane, null, '#231d1b', 8);
    paint(g, plane, null, amber, 4);
    paint(g, 'M-51 -1H-18 M51 -1H18', null, '#fff0af', 1.5);
    disc(g, 6, '#2b2118');
    disc(g, 3.5, amber);
    box(g, -44, 48, 88, 21, 5, '#08191e', '#a88d5d');
    label(g, d.title, 0, 59, 14, gold);
  }

  function glass(g) {
    const edge = g.createRadialGradient(0, 0, 57, 0, 0, 85);
    edge.addColorStop(0, '#00161d00');
    edge.addColorStop(.8, '#00161d0c');
    edge.addColorStop(1, '#00090dbb');
    disc(g, 85, edge);
    paint(g, 'M-81 -6A81 81 0 0 1 61 -53Q-20 -61 -81 -6Z',
      shade(g, -48, -76, -10, -20, '#e1ffea1e', '#e1ffea03'));
    arc(g, 83, -73, -22, '#ebffe752', 1.2);
    arc(g, 82, 102, 137, '#c1f3ea32', 1.5);
  }

  // Only the pointers, counters and attitude ball move during scrubbing.
  function makePlate() {
    const canvas = document.createElement('canvas');
    canvas.width = 1800;
    canvas.height = 424;
    const g = canvas.getContext('2d');
    g.scale(2, 2);
    faces(g, (g, d, i) => {
      bezel(g, i);
      if (i < 2) scale(g, d);
      else if (i === 2) engines(g, d);
      else bankScale(g);
    });
    return canvas;
  }

  window.MaydayDials = function (ctx, frame) {
    if (!plate) plate = makePlate();
    ctx.save();
    ctx.drawImage(plate, 0, 0, 900, 212);
    faces(ctx, (g, d, i) => {
      if (i < 2) meter(g, d, frame);
      else if (i === 2) tachometer(g, frame);
      else horizon(g, d, frame);
      glass(g);
    });
    ctx.restore();
  };
})();

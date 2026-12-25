// The city is built on both sides of gravity. All distances are in poster units.
(function () {
  'use strict';

  const W = 1600, H = 900, TAU = Math.PI * 2;
  const ink = '#092b3c', brass = '#da9c5e', lamp = '#ffe4a0';
  const loop = [
    [185, 345], [283, 262, 381, 295, 543, 266], [674, 245, 680, 119, 601, 108],
    [510, 95, 456, 219, 531, 257], [608, 296, 727, 264, 807, 354]
  ];
  let scenery;

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function plate(w, h, x, y, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    c.translate(-x, -y);
    paint(c);
    return canvas;
  }

  function wash(gradient, stops) {
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    return gradient;
  }

  function haze(c, x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function disc(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }

  function polygon(c, color, ...xy) {
    c.beginPath();
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }

  function stroke(c, color, width) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }

  function wire(c, color, width, ...xy) {
    c.beginPath();
    c.moveTo(xy[0], xy[1]);
    if (xy.length === 4) c.lineTo(xy[2], xy[3]);
    else c.bezierCurveTo(...xy.slice(2));
    stroke(c, color, width);
  }

  function spark(c, x, y, r, color) {
    const a = r * .17;
    polygon(c, color, x, y - r, x + a, y - a, x + r * .72, y,
      x + a, y + a, x, y + r, x - a, y + a, x - r * .72, y, x - a, y - a);
  }

  function firmament(c) {
    const rand = random(72);
    for (let i = 0; i < 290; i++) {
      const x = rand() * 1760 - 80, y = 288 * rand();
      c.globalAlpha = (.22 + rand() * .72) * (1 - y / 410);
      if (i % 16 === 0) spark(c, x, y, 2 + rand() * 4, '#fff3bb');
      else disc(c, x, y, .35 + rand() * .92, '#d7ffec');
    }
    c.globalAlpha = 1;
  }

  function moon(c) {
    haze(c, 0, 0, 393, '#8afde9a6');
    haze(c, 0, 0, 212, '#ffefafbd');
    const shafts = wash(c.createRadialGradient(0, 0, 119, 0, 0, 380), [
      [0, '#fff3bb25'], [1, '#fff3bb00']
    ]);
    for (const a of [-2.9, -2.72, -2.08, -1.84, -1.03, -.65, -.59, .08, .68, 2.45]) {
      polygon(c, shafts, 0, 0, Math.cos(a) * 390, Math.sin(a) * 390,
        Math.cos(a + .055) * 390, Math.sin(a + .055) * 390);
    }
    for (const r of [132, 138, 170]) {
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      stroke(c, r === 132 ? '#fff6cb88' : '#dcffde44', .9);
    }
    // The far half of the epicycle disappears behind the disc.
    c.beginPath();
    c.ellipse(0, 0, 287, 60, -.21, 0, TAU);
    stroke(c, '#f4ffce9c', 1.15);
    c.beginPath();
    c.ellipse(0, 0, 313, 66, -.21, 0, TAU);
    stroke(c, '#c2fce877', .7);
    const ivory = wash(c.createLinearGradient(-46, -120, 21, 120), [
      [0, '#fffef0'], [.5, '#fff7cd'], [.85, '#ffdf9c'], [1, '#ffc488']
    ]);
    disc(c, 0, 0, 119, '#fffddc');
    disc(c, 0, 0, 116.8, ivory);
    c.save();
    c.clip();
    const rand = random(44);
    for (let i = 0; i < 80; i++) {
      const a = rand() * TAU, r = 83 + rand() * 43;
      disc(c, r * Math.cos(a), r * Math.sin(a), 1 + rand() ** 3 * 18, '#e3b57719');
    }
    c.restore();
    c.beginPath();
    c.ellipse(0, 0, 287, 60, -.21, 0, Math.PI);
    stroke(c, '#fff9dbde', 1.7);
    for (const a of [.28, 2.46, 3.35, 5.57]) {
      const u = Math.cos(a) * 287, v = Math.sin(a) * 60;
      const x = u * Math.cos(.21) + v * Math.sin(.21);
      const y = v * Math.cos(.21) - u * Math.sin(.21);
      disc(c, x, y, 3.2, '#fff3b0');
      spark(c, x, y, 8, '#fffadb');
    }
  }

  function wisps(c) {
    const rand = random(49);
    for (const [x, y, w] of [[11, 198, .88], [548, 263, 1.15], [956, 227, .64], [1204, 179, .78]]) {
      c.save();
      c.translate(x, y);
      c.scale(w, w);
      c.beginPath();
      c.moveTo(0, 3);
      c.quadraticCurveTo(48, 1, 84, -5);
      c.bezierCurveTo(97, -15, 110, -15, 122, -14);
      c.bezierCurveTo(139, -40, 175, -39, 193, -17);
      c.quadraticCurveTo(218, -21, 239, -7);
      c.lineTo(353, 0);
      c.fillStyle = wash(c.createLinearGradient(0, -40, 0, 3), [
        [0, '#fff3ce66'], [1, '#e8ffe10e']
      ]);
      c.fill();
      wire(c, '#f6ffdf66', 1.1, 77, 5, 253, 4);
      wire(c, '#f6ffdf55', 1.5, 102, 9, 183, 9);
      c.restore();
    }
    for (let i = 0; i < 29; i++) {
      const x = rand() * W, y = 104 + rand() * 195;
      const span = 84 + rand() * 262, h = 2 + rand() * 13;
      for (const u of [x, x - W]) {
        c.beginPath();
        c.moveTo(u, y);
        c.bezierCurveTo(u + .45 * span, y - h * .38, u + .5 * span, y - h * 1.8, u + .68 * span, y - h * .65);
        c.quadraticCurveTo(u + .77 * span, y - h * .95, u + span, y - 3);
        c.quadraticCurveTo(u + span * .4, y + 3, u, y);
        c.fillStyle = i % 3 ? '#c1ffe51b' : '#fff1c636';
        c.fill();
        wire(c, '#fff6d633', .85, u + span * .14, y + 3, u + span * .76, y + 1);
      }
    }
  }

  // Pointed towers, cupolas and small observatories, drawn away from the deck.
  function skyline(c, x0, x1, base, size, color, seed, lit) {
    const rand = random(seed);
    c.fillStyle = color;
    for (let x = x0; x < x1;) {
      const w = size * (.06 + rand() * .23), h = size * (.2 + rand() ** 2 * .78);
      const y = base - h, m = x + w / 2;
      c.fillStyle = color;
      c.fillRect(x, y, w + 1, h);
      c.fillRect(x - .8, y + 2, w + 1.6, 2);
      if (rand() > .52) {
        c.fillRect(x + w * .18, y - w * .41, w * .64, w * .54);
        if (rand() > .5) disc(c, m, y - w * .42, w * .32, color);
        else polygon(c, color, x + w * .13, y - w * .4, m, y - w * 1.18, x + w * .87, y - w * .4);
        wire(c, color, 1, m, y, m, y - w * 1.4);
      }
      if (lit) {
        c.fillStyle = lit;
        for (let j = y + 6; j < base; j += 8) {
          for (let k = x + 3; k < x + w - 2; k += 5) {
            if (rand() < .32) c.fillRect(k, j, 1.7, rand() * 3 + 1);
          }
        }
      }
      x += w;
    }
  }

  function distance(c) {
    skyline(c, -190, 1790, 361, 154, '#3e999d', 51);
    for (let j = 0; j < 2; j++) {
      c.save();
      if (j) { c.translate(W, 17); c.scale(-1, 1); }
      for (let i = -2; i < 9; i++) {
        const x = i * 105, y = 151 + i * 18;
        c.beginPath();
        c.moveTo(x, 369);
        c.lineTo(x, y);
        c.lineTo(x + 106, y + 18);
        c.lineTo(x + 106, 369);
        c.lineTo(x + 99, 369);
        c.lineTo(x + 99, y + 96);
        c.bezierCurveTo(x + 99, y + 7, x + 6, y - 8, x + 6, y + 78);
        c.lineTo(x + 6, 369);
        c.fillStyle = '#388493';
        c.fill();
        wire(c, '#388493', 1, x, y - 4, x + 105, y + 14);
      }
      c.restore();
    }
    skyline(c, -190, 1790, 370, 116, '#267282', 98, '#f5e1a966');
  }

  // A glowing, ribbed copper roof and lantern room, inverted beneath a platform.
  function belfry(c, x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.fillStyle = ink;
    c.fillRect(-28, 0, 56, 46);
    c.fillRect(-24, 44, 48, 34);
    c.fillStyle = '#215461';
    c.fillRect(-25, 0, 11, 45);
    c.fillRect(-11, 0, 8, 45);
    for (let i = -2; i <= 2; i++) {
      const u = i * 9;
      c.fillStyle = i % 2 ? '#f0914e' : lamp;
      c.fillRect(u - 2.6, 50, 5.2, 17);
      disc(c, u, 67, 2.6, c.fillStyle);
      c.fillStyle = '#9b603e';
      c.fillRect(u - 2.6, 54, 5.2, 1);
      c.fillStyle = '#db9658';
      c.fillRect(u - 1.4, 12, 2.8, 13);
    }
    c.beginPath();
    c.moveTo(-26, 78);
    c.bezierCurveTo(-26, 101, -5, 103, 0, 124);
    c.bezierCurveTo(5, 103, 26, 101, 26, 78);
    c.fillStyle = wash(c.createLinearGradient(-26, 0, 26, 0), [
      [0, '#122e40'], [.27, '#438284'], [.65, '#205264'], [1, ink]
    ]);
    c.fill();
    stroke(c, ink, 2.5);
    for (let i = -2; i <= 2; i++) {
      wire(c, '#ce9660', 1.25, i * 10, 78, i * 10, 96, i * 2, 104, 0, 119);
    }
    for (const [v, w] of [[4, 32], [34, 30], [43, 28], [74, 29], [78, 26], [116, 5]]) {
      c.fillStyle = ink;
      c.fillRect(-w, v - 3, w * 2, 5);
      wire(c, brass, 1.7, -w, v, w, v);
    }
    wire(c, ink, 2, 0, 118, 0, 143);
    disc(c, 0, 127, 3.6, ink);
    disc(c, 0, 143, 2.3, lamp);
    haze(c, 0, 61, 43, '#ffad4d50');
    c.restore();
  }

  function roseWindow(c) {
    // A circular stained-glass pavilion ending in a hanging bell.
    c.save();
    c.translate(0, 49);
    polygon(c, ink, -46, -44, 46, -44, 35, 18, 8, 57, -8, 57, -35, 18);
    disc(c, 0, 0, 40, '#123547');
    disc(c, 0, 0, 36, brass);
    disc(c, 0, 0, 34, ink);
    disc(c, 0, 0, 30, '#ffb266');
    disc(c, 0, 0, 24, '#ffeeb0');
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12);
      wire(c, '#744a34', 1.65, 0, 0, 0, 31);
      wire(c, '#824936', 1.45, 0, 11, 7, 18, 7, 23, 0, 30);
      wire(c, '#824936', 1.45, 0, 11, -7, 18, -7, 23, 0, 30);
      disc(c, 0, 37, 1.3, lamp);
    }
    disc(c, 0, 0, 10, ink);
    disc(c, 0, 0, 7, lamp);
    for (const s of [-1, 1]) {
      wire(c, brass, 1.4, s * 33, 18, s * 14, 51);
      wire(c, ink, 1, s * 27, 24, s * 27, 62);
      disc(c, s * 27, 62, 2.4, lamp);
    }
    belfry(c, 0, 43, .43);
    haze(c, 0, 0, 60, '#ff982d64');
    c.restore();
  }

  function floatingStation(c, x, y, size, pavilion) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    for (const u of [-140, -114, -61, 46, 102, 136]) {
      wire(c, ink, 1.4, u, -195, u, 0);
      wire(c, '#488192', 1, u + 3, -195, u + 3, 0);
      disc(c, u, -17, 3.5, brass);
    }
    wire(c, ink, 1.5, -141, -59, -100, -8, 66, -4, 136, -78);
    wire(c, ink, 1.3, -141, -43, -100, 8, 66, 12, 136, -62);
    c.save();
    c.scale(1, -1);
    skyline(c, -130, 120, 0, 72, '#134252', pavilion ? 26 : 38, '#ffc777');
    c.restore();
    belfry(c, -96, 7, .52);
    belfry(c, -53, 14, .72);
    belfry(c, 62, 6, .84);
    belfry(c, 106, 4, .45);
    if (pavilion) roseWindow(c);
    else belfry(c, 0, 6, 1.1);
    polygon(c, ink, -162, -3, 162, -3, 124, 17, -121, 17);
    c.fillStyle = '#315f68';
    c.fillRect(-160, -8, 320, 6);
    for (let j = -157; j < 160; j += 12) {
      wire(c, ink, 1.6, j, -8, j, -17);
      wire(c, ink, 1, j + 4, -8, j + 4, -14);
    }
    wire(c, brass, 1.3, -159, -15, 159, -15);
    for (let j = -145; j <= 145; j += 8) {
      c.fillStyle = j % 3 ? brass : lamp;
      c.fillRect(j, 2, 4, 4);
    }
    wire(c, lamp, 1.5, -160, -4, 160, -4);
    wire(c, brass, 1.6, -133, 12, 133, 12);
    for (const [u, len] of [[-142, 113], [-77, 134], [85, 114], [151, 66]]) {
      wire(c, ink, 1.1, u, 4, u, len);
      polygon(c, brass, u, len - 10, u + 4, len, u, len + 10, u - 4, len);
      disc(c, u, len, 2.7, lamp);
      haze(c, u, len, 15, '#ffba6277');
    }
    c.restore();
  }

  function skyLoop(c) {
    // Separate passes give the approach and exit an over-and-under crossing.
    function rails() {
      stroke(c, '#174858', 8);
      stroke(c, '#87b7aa', 5.5);
      c.setLineDash([1.5, 6]);
      stroke(c, '#134151', 11);
      c.setLineDash([]);
      stroke(c, '#d4a36a', 3.8);
      stroke(c, '#164554', 2.2);
    }
    c.save();
    c.beginPath();
    c.moveTo(...loop[0]);
    c.bezierCurveTo(...loop[1]);
    c.bezierCurveTo(...loop[2]);
    rails();
    c.beginPath();
    c.moveTo(loop[2][4], loop[2][5]);
    c.bezierCurveTo(...loop[3]);
    c.bezierCurveTo(...loop[4]);
    rails();
    c.restore();
  }

  function railLight(c, phase, pan) {
    // The light follows the same cubic curves as the engraved rails.
    for (let i = 0; i < 3; i++) {
      const progress = ((phase - i * .027) % 4 + 4) % 4;
      const j = Math.floor(progress), u = progress - j, v = 1 - u;
      const prev = loop[j], arc = loop[j + 1];
      const x = v ** 3 * prev[prev.length - 2] + 3 * v * v * u * arc[0] +
        3 * v * u * u * arc[2] + u ** 3 * arc[4];
      const y = v ** 3 * prev[prev.length - 1] + 3 * v * v * u * arc[1] +
        3 * v * u * u * arc[3] + u ** 3 * arc[5];
      const size = i ? 10 - 2 * i : 17;
      c.drawImage(scenery.flare, x - pan - size, y - size, size * 2, size * 2);
    }
  }

  function viaduct(c, x, y, direction) {
    c.save();
    c.translate(x, y);
    c.scale(direction, 1);
    const height = u => u * u * .00053;
    for (let u = -500; u < 650; u += 125) {
      const a = height(u), b = height(u + 125);
      c.beginPath();
      c.moveTo(u, 230);
      c.lineTo(u, a);
      c.lineTo(u + 126, b);
      c.lineTo(u + 126, 230);
      c.lineTo(u + 118, 230);
      c.lineTo(u + 118, b + 92);
      c.bezierCurveTo(u + 118, b - 8, u + 7, a - 8, u + 7, a + 92);
      c.lineTo(u + 7, 230);
      c.fillStyle = '#124256';
      c.fill();
      c.beginPath();
      c.moveTo(u + 114, b + 90);
      c.bezierCurveTo(u + 114, b - 5, u + 11, a - 5, u + 11, a + 90);
      stroke(c, '#26596a', 2);
      c.fillStyle = '#113448';
      c.fillRect(u - 10, a, 20, 33);
      c.fillStyle = brass;
      c.fillRect(u - 1, a + 14, 2, 11);
      wire(c, ink, 2, u, a, u, a - 22);
      disc(c, u, a - 21, 3, lamp);
      haze(c, u, a - 21, 12, '#ffc26588');
    }
    for (const [dy, color, w] of [[4, ink, 10], [0, brass, 2], [-3, ink, 2], [-10, ink, 1.4]]) {
      c.beginPath();
      for (let u = -500; u <= 750; u += 10) c.lineTo(u, height(u) + dy);
      stroke(c, color, w);
    }
    for (let u = -500; u <= 750; u += 10) {
      wire(c, ink, 1.1, u, height(u) - 10, u, height(u));
    }
    c.restore();
  }

  function metropolis(c) {
    c.save();
    c.translate(1618, 48);
    c.scale(-.78, .86);
    c.globalAlpha = .6;
    skyLoop(c);
    c.restore();
    skyLoop(c);
    floatingStation(c, 304, 82, .97);
    floatingStation(c, 1414, 79, 1.01, true);
    viaduct(c, 30, 200, 1);
    viaduct(c, 1595, 218, -1);
  }

  function reflection(c) {
    c.save();
    c.translate(0, 1280);
    c.scale(1, -1);
    skyline(c, -225, 1825, 681, 217, '#226575', 89, '#ffd59177');
    skyline(c, -225, 1825, 648, 151, '#10394e', 25, '#ffd084bb');
    c.restore();
    c.save();
    c.globalAlpha = .68;
    for (const [x, y, size] of [[212, 645, 1], [658, 636, 1.15], [706, 636, .75], [1154, 669, .88], [1523, 644, 1.33]]) {
      belfry(c, x, y, size);
    }
    c.restore();
    const rand = random(122);
    for (let j = 0; j < 68; j++) {
      const x = rand() * 2000 - 200, y = 655 + rand() * 201;
      wire(c, '#ade5e333', .8, x, y, x, y + 6 + rand() * 58);
    }
  }

  function fallingLight(c, color) {
    haze(c, 0, 0, 8, color);
    c.fillStyle = wash(c.createLinearGradient(0, -21, 0, 0), [
      [0, color.slice(0, 7) + '00'], [1, color]
    ]);
    c.fillRect(-.65, -21, 1.3, 21);
    disc(c, 0, 0, 1.65, '#fff3ba');
  }

  function swift(c) {
    c.beginPath();
    c.moveTo(-12, -6);
    c.quadraticCurveTo(-3, -6, 0, -.5);
    c.quadraticCurveTo(3, -5, 11, -4);
    c.quadraticCurveTo(5, -3, 0, 3);
    c.quadraticCurveTo(-3, -2, -12, -6);
    c.fillStyle = '#0a3846';
    c.fill();
  }

  function paper(c) {
    // Keep the fine ink stipple still while the different planes drift.
    const tile = plate(149, 149, 0, 0, g => {
      const rand = random(391), pixels = g.createImageData(149, 149);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const tone = rand() > .5 ? 255 : 0;
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tone;
        pixels.data[i + 3] = rand() * 10;
      }
      g.putImageData(pixels, 0, 0);
    });
    return c.createPattern(tile, 'repeat');
  }

  function prepare(ctx) {
    return {
      sky: plate(1760, 300, -80, 0, firmament),
      moon: plate(800, 600, -400, -300, moon),
      mist: plate(W, 340, 0, 0, wisps),
      far: plate(1950, 370, -175, 0, distance),
      city: plate(2010, 400, -205, 0, metropolis),
      deep: plate(2000, 300, -200, 600, reflection),
      bird: plate(26, 18, -13, -9, swift),
      drop: plate(16, 30, -8, -22, c => fallingLight(c, '#ffb64da9')),
      dew: plate(16, 30, -8, -22, c => fallingLight(c, '#74fff5bd')),
      flare: plate(40, 40, -20, -20, c => {
        haze(c, 0, 0, 20, '#ffc65fbb');
        spark(c, 0, 0, 10.5, '#fffad0');
        disc(c, 0, 0, 2.8, '#fff');
      }),
      paper: paper(ctx)
    };
  }

  function satellites(c, mx, my, t, route, travel) {
    const phase = t * .14 + route * TAU / 3 + travel * .82;
    c.save();
    for (let i = 0; i < 3; i++) {
      const a = phase + i * TAU / 3 + .36;
      const u = Math.cos(a) * 287, v = Math.sin(a) * 60;
      c.globalAlpha = v < 0 ? Math.min(1, Math.max(0, (Math.hypot(u, v) - 117) / 15)) : 1;
      const x = mx + u * Math.cos(.21) + v * Math.sin(.21);
      const y = my + v * Math.cos(.21) - u * Math.sin(.21);
      const size = i ? 10 : 24;
      c.drawImage(scenery.flare, x - size, y - size, size * 2, size * 2);
    }
    c.restore();
  }

  function cloudBank(c, scroll) {
    const drift = ((scroll % W) + W) % W;
    c.drawImage(scenery.mist, -drift, 0);
    c.drawImage(scenery.mist, W - drift, 0);
  }

  window.ParallaxVista = function (ctx, f) {
    if (!scenery) scenery = prepare(ctx);
    const { time = 0, route = 0, stops = 0, look = 0, travel = 0 } = f;
    const c = ctx, t = f.still ? 0 : time;
    const dawn = f.ending ? 1 : stops * .21;
    const pan = look * 58 + travel * 65 + Math.sin(t * .08) * 21;
    const mx = 923 - pan * .095, my = 191 - dawn * 18;
    c.save();
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = wash(c.createLinearGradient(0, 0, 0, H), [
      [0, '#062235'], [.09, '#07526b'], [.19, '#0f94a4'], [.275, '#53cfc1'],
      [.385, '#f8dfaf'], [.64, '#194d68'], [.795, '#27808b'], [1, '#07182c']
    ]);
    c.fillRect(0, 0, W, H);
    if (route) {
      c.fillStyle = wash(c.createLinearGradient(0, 0, 0, 335), [
        [0, '#0b304600'], [.57, route === 1 ? '#669ee956' : '#f392b151'], [1, '#ffe4b300']
      ]);
      c.fillRect(0, 0, W, 335);
    }
    if (dawn) {
      c.globalAlpha = dawn;
      c.fillStyle = wash(c.createLinearGradient(0, 0, 0, 366), [
        [0, '#243758'], [.4, '#5896ab'], [.7, '#ffb28e'], [1, '#ffeaac']
      ]);
      c.fillRect(0, 0, W, 370);
    }
    c.globalAlpha = 1 - dawn * .46;
    c.drawImage(scenery.sky, -80 - pan * .06, 0);
    c.globalAlpha = 1;
    c.drawImage(scenery.moon, mx - 400, my - 300);
    satellites(c, mx, my, t, route, travel);
    cloudBank(c, t * 6 + pan * .3);
    for (let i = 0; i < 5; i++) {
      const x = (t * 24 + 982 - i * 22) % 1780 - 90 - pan * .25;
      const y = 172 + 16 * Math.sin(t * .33 + i * .29) + (i % 2 ? -13 : 7) * i * .5;
      const w = 17 - i * 1.4, h = w * (.57 + Math.sin(t * 3.8 + i * 5) * .27);
      c.drawImage(scenery.bird, x - w / 2, y - h / 2, w, h);
    }
    c.globalAlpha = .45;
    c.drawImage(scenery.far, -175 - pan * .36, 0);
    c.globalAlpha = 1;
    c.drawImage(scenery.city, -205 - pan, 0);
    railLight(c, 1.36 + t * .26 + travel * 4, pan);
    c.drawImage(scenery.deep, -200 + pan * .78, 600);
    haze(c, mx + pan * .5, 705, 270, dawn > .6 ? '#ffc4828a' : '#8ae3cc7a');
    c.save();
    c.translate(W, 959);
    c.scale(-1, -1);
    c.globalAlpha = .54;
    cloudBank(c, t * 9 + pan * .65);
    c.restore();
    for (let i = 1; i < 78; i++) {
      const x = (i * 617.18 + 190 - pan * (i % 5) * .26) % 1790 - 95;
      const y = 616 + (i * 176.53 + t * (7 + (i % 11) * 2)) % 320;
      c.globalAlpha = .56 + .33 * Math.sin(i + t * .8);
      const scale = .56 + (i % 7) * .12;
      c.drawImage(i % 3 ? scenery.drop : scenery.dew, x - 8 * scale, y - 22 * scale, 16 * scale, 30 * scale);
    }
    c.globalAlpha = 1;
    c.fillStyle = wash(c.createLinearGradient(0, 650, 0, 900), [
      [0, '#04192808'], [.44, '#051a324a'], [1, '#041327c0']
    ]);
    c.fillRect(0, 650, W, 250);
    c.fillStyle = scenery.paper;
    c.fillRect(0, 0, W, H);
    c.restore();
  };
})();

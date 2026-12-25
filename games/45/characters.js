(function () {
  'use strict';

  const ink = '#244c60';
  const eyeInk = '#1c3e51';
  const tau = Math.PI * 2;
  const clamp = v => Math.max(-1, Math.min(1, v));
  const paths = new Map();

  function draw(c, path, fill, stroke, weight) {
    let shape = path;
    if (typeof path === 'string') {
      if (!paths.has(path)) paths.set(path, new Path2D(path));
      shape = paths.get(path);
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke(shape);
    }
  }

  function oval(c, x, y, rx, ry, color, angle = 0) {
    const mark = new Path2D();
    mark.ellipse(x, y, rx, ry, angle, 0, tau);
    c.fillStyle = color;
    c.fill(mark);
  }

  function wash(c, x, y, endX, endY, stops) {
    const gradient = c.createLinearGradient(x, y, endX, endY);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    return gradient;
  }

  // Keep the four extremities fixed while the crown and side puffs vary.
  const clouds = Array.from({ length: 51 }, (_, n) => {
    const lean = Math.sin(n * 4.12) * 9;
    const left = Math.cos(n * 1.37) * 5;
    const right = Math.sin(n * 2.67) * 5;
    const p = new Path2D();
    p.moveTo(-72, 42);
    p.bezierCurveTo(-89, 40, -100, 28, -100, 12);
    p.bezierCurveTo(-100, -4, -89, -18 + left, -72, -20 + left);
    p.bezierCurveTo(-69, -40 + left, -52, -51 + left, -34 + lean, -45 + left);
    p.bezierCurveTo(-27 + lean, -57, -14 + lean, -62.5, 1 + lean, -62.5);
    p.bezierCurveTo(20 + lean, -62.5, 32 + lean, -54, 38 + lean, -39 + right);
    p.bezierCurveTo(57, -47 + right, 78, -33 + right, 79, -13 + right);
    p.bezierCurveTo(94, -8 + right, 100, 4, 100, 17);
    p.bezierCurveTo(100, 35, 83, 46, 65, 45);
    p.bezierCurveTo(56, 57, 37, 61, 24, 55);
    p.bezierCurveTo(8, 66, -16, 65, -30, 54);
    p.bezierCurveTo(-46, 61, -65, 56, -72, 42);
    p.closePath();
    return { p, lean, left, right };
  });

  function billows(c, shape, warm, rain) {
    const { p, lean, left, right } = shape;
    const cool = warm ? '#be526c' : rain ? '#596caa' : '#668acb';
    const milk = warm ? '#fff1be' : '#fffef3';
    c.save();
    c.clip(p);
    // Broad light reflected from the sky under the darker scallops.
    draw(c, 'M-104 1 C-99 23 -83 33 -66 26 C-59 44 -39 46 -25 37 ' +
      'C-15 49 9 51 21 38 C37 49 54 42 60 26 C78 36 98 21 103 2 V69 H-104Z',
      cool + '39');
    draw(c, 'M-104 15 Q-89 45 -68 36 Q-51 56 -27 46 Q-3 65 24 47 ' +
      'Q49 59 64 36 Q90 41 103 14 L105 70 H-105Z', cool + '3d');
    draw(c, p, null, wash(c, 0, -49, 0, 60, [
      [0, '#fff5cbba'], [.56, '#ffffff00'], [1, warm ? '#ffd9a788' : '#c6f8ff99']
    ]), 11);

    c.save();
    c.translate(lean, 0);
    draw(c, 'M-35 -31 C-29 -59 7 -70 27 -43 C8 -55 -17 -53 -35 -31Z', milk);
    draw(c, 'M-20 -47 Q-11 -54 1 -54', null, '#ffffffd9', 3.8);
    oval(c, 8, -53, 2.2, 1.65, '#fffffff0', .3);
    c.translate(0, left);
    draw(c, 'M-31 -43 Q-38 -34 -37 -24 Q-42 -34 -34 -46Z', cool + '42');
    c.restore();
    c.save();
    c.translate(0, left);
    draw(c, 'M-95 6 Q-89 -12 -68 -14 Q-63 -41 -40 -39 ' +
      'Q-61 -33 -63 -7 Q-82 -12 -95 6Z', milk);
    draw(c, 'M-77 -19 Q-61 -22 -54 -10 Q-66 -19 -78 -15Z', cool + '42');
    draw(c, 'M-89 0 Q-86 -5 -81 -7', null, '#ffffffbf', 3);
    c.restore();
    c.save();
    c.translate(0, right);
    draw(c, 'M44 -32 Q67 -42 74 -14 Q61 -34 44 -32Z', milk);
    draw(c, 'M80 -14 Q67 -18 59 -6 Q67 -12 81 -11Z', cool + '50');
    draw(c, 'M76 -6 Q88 -4 91 8', null, milk, 3.7);
    c.restore();
    draw(c, 'M-74 31 Q-68 44 -54 44 M34 48 Q47 49 55 41 M68 32 Q80 34 86 25',
      null, warm ? '#fff1c58c' : '#f5ffff91', 2.8);
    c.restore();
  }

  function cheek(c, warm) {
    c.save();
    c.translate(39, 12);
    c.rotate(-.11);
    c.scale(1, .6);
    const blush = c.createRadialGradient(0, 0, 2, 0, 0, 15);
    blush.addColorStop(0, warm ? '#f65c53ba' : '#ff8583be');
    blush.addColorStop(.63, warm ? '#ff7259a1' : '#ff929392');
    blush.addColorStop(1, '#ff919000');
    oval(c, 0, 0, 15, 15, blush);
    c.restore();
    draw(c, 'M35 14l2 -4 M41 13l2 -4', null, warm ? '#e46b58' : '#ef8587', 1.65);
    oval(c, 46, 9.5, 1.7, 1.25, '#fff1d2cb');
  }

  function face(c, mood, t, seed, lx, ly) {
    const squeeze = mood === 'rain';
    const smile = mood === 'happy';
    const tug = mood === 'tug';
    const warm = mood === 'warm';
    const period = 3.1 + (seed % 7) * .28;
    const blink = Math.min(1, Math.abs((t + seed * 1.73) % period - 1.7) * 11);
    c.save();
    c.translate(lx * (tug ? 10 : 5), 6 + ly * 4 + Math.sin(t * 2 + seed) * .9);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      cheek(c, warm);
      if (warm) {
        oval(c, 51, 4, 1.65, 1.5, '#d87551');
        oval(c, 55, 9, 1.15, 1.15, '#d87551');
        oval(c, 45, 2.8, 1.25, 1.25, '#d87551');
      }
      c.translate(25, 0);
      if (squeeze) {
        draw(c, 'M6 -7 L-6 0 L6 5 M-8 -10 Q-3 -10 3 -16', null, eyeInk, 3.8);
      } else if (smile || blink < .13) {
        draw(c, smile ? 'M-7 2 Q0 -11 8 2' : 'M-6 1 Q0 4 6 1', null, eyeInk, 4.2);
      } else {
        if (tug) draw(c, 'M-6 -15 Q-2 -20 5 -17', null, ink, 2.6);
        if (warm) draw(c, 'M-5 -14 Q0 -17 6 -13', null, '#985443', 2.4);
        c.translate(side * lx * 2.8, ly * 2.4);
        c.scale(tug ? 1.14 : 1, blink * (tug ? 1.12 : 1));
        oval(c, 0, 0, 6.2, 8.6, warm ? '#603d42' : eyeInk);
        draw(c, 'M-4 3 Q0 6 4 3 Q0 11 -4 3Z', warm ? '#c87945' : '#407994');
        oval(c, -2 * side, -3.4, 2.15, 2.3, '#ffffef');
        oval(c, side * 2.1, 3.7, 1.25, 1.1, '#76b4c6');
      }
      c.restore();
    }
    if (squeeze) {
      draw(c, 'M-10 14 Q-6 6 -1 11 Q4 5 10 14', null, eyeInk, 3.8);
    } else if (tug) {
      c.translate(0, 12);
      c.scale(1, 1 + .11 * Math.sin(t * 5 + seed));
      oval(c, 0, 0, 6.2, 6.8, eyeInk);
      oval(c, 0, 2.8, 3.6, 2, '#ff9a8b');
    } else if (smile) {
      c.scale(1.13, 1 + .06 * Math.sin(t * 7 + seed));
      draw(c, 'M-11 7 Q0 10 11 7 C10 26 -10 26 -11 7Z', '#683b4e', eyeInk, 3.1);
      draw(c, 'M-7 16 Q0 11 7 16 Q0 24 -7 16Z', '#ff9289');
    } else if (warm) {
      draw(c, 'M-11 9 Q-5 17 0 10 Q5 17 11 9', null, '#623f43', 3.4);
    } else {
      draw(c, 'M-9 9 Q0 19 9 9', null, eyeInk, 3.5);
    }
    c.restore();
  }

  window.paintCloud = function (ctx, x, y, radius, mood, time, seed = 0, lookX = 0, lookY = 0) {
    const warm = mood === 'warm';
    const rain = mood === 'rain';
    const shape = clouds[Math.abs(Math.round(seed)) % clouds.length];
    const lx = clamp(lookX), ly = clamp(lookY);
    const phase = time * 2.1 + seed * 2.47;
    let breath = Math.sin(phase) * .012;
    if (rain) breath += .038 + Math.sin(time * 26) * .014;
    if (mood === 'happy') breath += Math.cos(phase * 3.2) * .024;
    if (mood === 'tug') breath += .026 * (lx * lx - ly * ly);
    ctx.save();
    ctx.translate(x, y);
    if (mood === 'tug') ctx.rotate(lx * (.07 * ly + .035 * Math.sin(phase * 2)));
    if (mood === 'happy') ctx.rotate(.035 * Math.sin(phase * 1.6));
    ctx.scale(radius / 100 * (1 + breath), radius / 100 * (1 - breath));
    ctx.lineJoin = ctx.lineCap = 'round';
    const fill = wash(ctx, -8, -61, 6, 62, [
      [0, '#fff8d9'], [.26, warm ? '#ffe4aa' : '#fffef3'],
      [.56, warm ? '#ffc18e' : rain ? '#d9edf7' : '#f2fbff'],
      [.82, warm ? '#f69c82' : '#c7defb'], [1, warm ? '#db8090' : '#9aade7']
    ]);
    draw(ctx, shape.p, fill);
    billows(ctx, shape, warm, rain);
    draw(ctx, shape.p, null, ink, 2.75);
    face(ctx, mood, time, seed, lx, ly);
    ctx.restore();
  };

  function bow(c, x, y, angle, ripple, yellow, last) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    if (last) {
      // The loose ends are attached beneath the final knot.
      c.save();
      c.rotate(ripple * .42);
      draw(c, 'M-2 0 Q0 9 -7 17 L-2 15 L0 19 Q5 8 1 0Z', '#ffb938', ink, 1.15);
      draw(c, 'M0 0 Q6 5 5 13 L8 10 L11 12 Q9 4 2 -1Z', '#f95849', ink, 1.15);
      c.restore();
    }
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign * (1 + sign * .12 * ripple), 1);
      c.rotate(.19 * ripple * sign);
      draw(c, 'M0 0 Q5 -4 9 -4 L8 0 L10 5 Q4 4 0 1Z',
        yellow ? '#ffca44' : '#ff6957', ink, 1.3);
      draw(c, 'M1 0 L7 -2 L6 0Z', yellow ? '#fff2a1' : '#ffb47c');
      draw(c, 'M1 1 L7 1 L8 3Z', yellow ? '#ef8830' : '#d43b46');
      c.restore();
    }
    oval(c, 0, 0, 2.85, 2.85, ink);
    oval(c, 0, 0, 1.8, 1.8, '#fff0aa');
    c.restore();
  }

  function tail(c, t, wind, vertical, active) {
    const strand = new Path2D();
    const knots = [];
    let x = 0, y = 32;
    strand.moveTo(x, y);
    // Integrate the tangent of a travelling wave to preserve the cord's length.
    const drift = (.21 + .62 * wind) * (1 + .55 * vertical);
    for (let i = 1; i <= 30; i++) {
      const u = i / 30;
      const phase = t * 3.95 - 7.9 * u;
      const ripple = Math.sin(phase);
      const angle = drift * (.45 + u) + .4 * vertical * u +
        (.33 + u * .59 + (active ? .09 : 0)) * ripple + .12 * Math.sin(phase * 2.1);
      x -= Math.sin(angle) * 2.52;
      y += Math.cos(angle) * 2.52;
      strand.lineTo(x, y);
      if (i % 10 === 0) knots.push([x, y, angle, ripple, i === 20, i === 30]);
    }
    draw(c, strand, null, ink, 2.45);
    draw(c, strand, null, '#ffde8a', 1.02);
    for (const knot of knots) bow(c, ...knot);
  }

  window.paintKite = function (ctx, x, y, vx, vy, time, active) {
    const wind = Math.tanh(vx / 360);
    const vertical = Math.tanh(vy / 380);
    const sway = Math.sin(time * 2.7) * (active ? .085 : .05);
    const flutter = Math.sin(time * 4.2 + wind * 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.15 + .63 * wind + sway);
    ctx.lineJoin = ctx.lineCap = 'round';
    tail(ctx, time, wind, vertical, active);
    ctx.scale(1 + .022 * flutter - .05 * Math.abs(wind), 1);
    const diamond = 'M0 -34 Q12 -20 27 -7 Q12 13 0 34 Q-12 13 -27 -7 Q-12 -20 0 -34Z';
    const red = wash(ctx, -15, -28, 12, 27, [
      [0, '#ff9260'], [.42, '#ff5743'], [.71, '#f44643'], [1, '#c42544']
    ]);
    const gold = wash(ctx, -6, -29, 9, 26, [
      [0, '#fff599'], [.4, '#ffd442'], [.7, '#ffbc2d'], [1, '#f58928']
    ]);
    draw(ctx, diamond, red);
    draw(ctx, 'M0 -34 Q12 -20 27 -7 Q14 -10 0 -10Z ' +
      'M0 -10 Q-14 -10 -27 -7 Q-12 13 0 34Z', gold);
    // Narrow folds radiate from the central spar where the cloth is under tension.
    draw(ctx, 'M0 -10 L-22 -8 L-15 -15Z M0 -10 L0 30 L-6 19Z M0 -10 L5 -27 L12 -20Z',
      '#fffbc94a');
    draw(ctx, 'M0 -10 L15 8 L25 -6Z M0 -10 L-5 -27 L0 -32Z M0 -10 L-23 -4 L-15 8Z',
      '#b92d392b');
    if (active) {
      const gleam = Math.sin(time * 2.2) * 28;
      draw(ctx, diamond, wash(ctx, gleam - 12, -6, gleam + 12, 6, [
        [0, '#fffaca00'], [.4, '#fffaca42'], [.56, '#fffdf778'], [1, '#fffaca00']
      ]));
    }
    draw(ctx, 'M-2 -26 L-19 -8 M3 -24 L16 -10', null, '#fff5cb99', 1.45);
    draw(ctx, 'M0 -28 Q10 -16 21.8 -6 Q10 10 0 26.5 Q-10 10 -21.8 -6 Q-10 -16 0 -28Z',
      null, active ? '#fffde6' : '#fff1b4', 1.55);
    const spars = 'M0 -34 V34 M-27 -7 Q0 -13 27 -7';
    draw(ctx, spars, null, '#a4422e', 2.15);
    draw(ctx, spars, null, '#fff0b0', .95);
    draw(ctx, diamond, null, ink, 2.15);
    draw(ctx, 'M0 -16 L5.8 -10 L0 -4 L-5.8 -10Z', '#fff7c0', '#9d4038', 1.25);
    oval(ctx, 0, -10, 2.3, 2.3, '#eb4d3d');
    oval(ctx, -.6, -10.8, .88, .88, '#fffcde');
    ctx.restore();
  };
})();

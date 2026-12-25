(function () {
  'use strict';

  const ink = '#142640';
  const cream = '#fff6d8';
  const dyes = [
    { base: '#ff665d', shade: '#d83752', light: '#ffac84' },
    { base: '#ffce48', shade: '#f08c31', light: '#ffed91' },
    { base: '#47e5cf', shade: '#19afa9', light: '#a5ffde' }
  ];

  // Keep the outlines in local coordinates so the same plates work at any size.
  const plates = new Map();
  function paint(ctx, d, fill, width, stroke = ink) {
    let path = plates.get(d);
    if (!path) {
      path = new Path2D(d);
      plates.set(d, path);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke(path);
    }
  }

  function place(ctx, x, y, scale, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
  }

  const tee = 'M-7.5 -21 Q0 -18.5 7.5 -21 L16 -17.5 Q18 -16.7 19 -15 ' +
    'L26 -5.5 L17.5 1.5 L14 -2 Q13.5 8 15 18.5 Q2 23 -15 19 ' +
    'Q-13.5 8 -14 -2 L-17.5 1.5 L-26 -5.5 L-19 -15 Q-18 -16.7 -16 -17.5 Z';
  const cuffs = 'M-26 -5.5 L-23 -9.5 L-14.6 -2.5 L-17.5 1.5 Z ' +
    'M26 -5.5 L23 -9.5 L14.6 -2.5 L17.5 1.5 Z';

  function shirt(ctx, x, y, r, angle, colorIndex, timeSeconds) {
    const dye = dyes[colorIndex] || dyes[0];
    place(ctx, x, y, r / 25, angle);
    const flutter = Math.sin(timeSeconds * 4 + colorIndex * 2) * 0.016;
    ctx.scale(1 + flutter, 1 - flutter);

    paint(ctx, tee, dye.base);
    paint(ctx, 'M14 -2 L17.5 1.5 L26 -5.5 L21 -12 Q20 -7 17 -8 L14 -11 ' +
      'Q12 1 9 10 L13 8 Q10 15 5 15.5 Q-5 17 -14.5 14 L-15 19 Q2 23 15 18.5 ' +
      'Q13.5 8 14 -2 Z M-14 -2 L-17.5 1.5 L-21 -2 Q-15 -4 -14 -9 L-11 0 Z', dye.shade);
    paint(ctx, 'M-21 -11 L-17 -16 L-8 -19.5 L-7 -16 L-15 -13.5 L-19 -9 Z ' +
      'M-12 -7 Q-9 -5 -11 4 Q-13 2 -12 -7', dye.light);
    paint(ctx, cuffs, dye.light, 1.9);
    paint(ctx, 'M-14.5 14.5 Q0 18.5 14.5 14 M-14 -2 L-15 -6 M14 -2 L15 -6', null, 1.45);
    paint(ctx, 'M-10.5 -19.7 Q-9 -9 0 -9.5 Q9 -9 10.5 -19.7 L7.5 -21 L-7.5 -21 Z', dye.light, 1.8);
    paint(ctx, 'M-7.5 -21 Q0 -18.5 7.5 -21 Q6 -13 0 -13.5 Q-6 -13 -7.5 -21', ink);
    paint(ctx, tee, null, 3.1);

    if (colorIndex === 1) {
      paint(ctx, 'M0 -6.5 L3 -0.6 L9.5 0.4 L4.7 5 L5.9 11.4 L0 8.3 L-5.9 11.4 ' +
        'L-4.7 5 L-9.5 0.4 L-3 -0.6 Z', ink, 1.1);
    } else if (colorIndex === 2) {
      paint(ctx, 'M0 -6.5 L8.3 3 L0 12.5 L-8.3 3 Z', ink, 1.2);
      paint(ctx, 'M-5 3 L0 -2.6 L-1.6 3.8 Z', dye.light);
    } else {
      paint(ctx, 'M0 11 C-2 9 -9 5 -9 0 C-9 -5 -3 -6.5 0 -2 ' +
        'C3 -6.5 9 -5 9 0 C9 5 2 9 0 11 Z', cream, 2);
    }
    ctx.restore();
  }

  const stocking = 'M-15 -16 L6 -16 Q4 -3 6 0 Q7 2 15 4 C28 7 24 24 11 22 ' +
    'Q-3 20 -12 16 Q-20 13 -17 5 Q-14 -2 -15 -16 Z';
  const ribbing = 'M-18 -20 Q-18 -23 -15 -23 Q-5 -21.5 6 -23 Q9 -23.5 9 -20 ' +
    'L9 -15 Q9 -12.5 6 -12 Q-6 -10.5 -16 -12 Q-19 -12.5 -18 -16 Z';

  function sock(ctx, x, y, r, angle, timeSeconds) {
    const t = timeSeconds;
    const bounce = Math.sin(5.5 * t);
    place(ctx, x, y, r / 24, angle + bounce * 0.045);
    ctx.scale(1 - bounce * 0.022, 1 + bounce * 0.035);

    paint(ctx, stocking, '#a16aff');
    paint(ctx, 'M-15 -16 L6 -16 L5 -6 Q2 -10 -15 -8 Z M-17 5 Q-11 13 3 14 ' +
      'L1 11 Q12 16 22 11 Q24 23 11 22 Q-3 20 -12 16 Q-20 13 -17 5', '#6639c2');
    paint(ctx, 'M5.5 0.5 Q9 4.5 15 5 L12 8.5 Q7 6.5 5.5 0.5', '#d2a3ff');
    // Contrast heel and toe, with a pair of short stitches at each seam.
    paint(ctx, 'M-16.5 4 Q-5 3 -6 18.2 L-12 16 Q-20 13 -17 5 Z ' +
      'M15 4 C28 7 24 24 11 22 L8 21.5 Q4 11 15 4 Z', '#ff88ac', 2);
    paint(ctx, 'M-16 9 Q-11 14 -7 13.5 L-7 17 L-12 15 Q-16 13 -16 9 ' +
      'M8 16 Q17 21 22 12 Q22 22 11 21 L9 20.5 Z', '#d94f91');
    paint(ctx, 'M14 8 Q17 6.8 19 10', null, 2.3, '#ffe2cd');
    paint(ctx, 'M-10.5 5 L-12 7 M-7.5 8 L-10 9 M10 7 L12 9 M7.5 11 L10 12', null, 1.3);
    paint(ctx, stocking, null, 3.1);

    paint(ctx, ribbing, '#c599ff');
    paint(ctx, 'M-18 -17 Q-5 -15 9 -17 L9 -13.5 Q-5 -11 -18 -13.5 Z', '#8550d8');
    paint(ctx, 'M-14 -19.5 L-14 -16.5 M-9 -19 L-9 -16 M-4 -19 L-4 -16 ' +
      'M1 -19 L1 -16 M5.5 -19.5 L5.5 -16.5', null, 1.8, '#7542bd');
    paint(ctx, ribbing, null, 3);

    // Blink under angled lids and dart both pupils toward the same target.
    const blink = Math.max(0.06, Math.min(1, Math.abs((t + 0.8) % 3.3 - 1.65) * 13));
    const glance = 1.25 * Math.tanh(4 * Math.sin(t * 2.3));
    place(ctx, -4.5, -4.8, 1, 0);
    ctx.scale(1, blink);
    paint(ctx, 'M-8.8 -4.5 L0 -1.5 C0.5 6 -10 6 -8.8 -4.5 Z ' +
      'M0 -1.5 L8.8 -5 C10.4 5 0.4 6 0 -1.5 Z', '#fffdf0', 1.9);
    ctx.translate(glance, 0);
    paint(ctx, 'M-6.1 0 a1.85 2.5 0 1 0 3.7 0 a1.85 2.5 0 1 0 -3.7 0 ' +
      'M2.4 -0.2 a1.85 2.5 0 1 0 3.7 0 a1.85 2.5 0 1 0 -3.7 0', ink);
    ctx.restore();
    paint(ctx, 'M-13.3 -9.3 L-4.5 -6.3 L4.3 -9.8', null, 2.3);
    paint(ctx, 'M-8 0 Q-3 2 3 -1 Q2 7 -3 6 Q-6 5 -8 0 Z', ink, 1.4);
    paint(ctx, 'M-5 4 Q-3 2.2 0 3 Q-2 6.5 -5 4', '#ff7793');
    paint(ctx, 'M-3.5 1 L0.5 0.3 L-1 3 Z', cream);
    ctx.restore();
  }

  const orb = 'M17.3 0 A17.3 17.3 0 1 0 -17.3 0 A17.3 17.3 0 1 0 17.3 0 Z';
  const glint = 'M0 -6 Q0.9 -0.9 5 0 Q0.9 0.9 0 6 Q-0.9 0.9 -5 0 Q-0.9 -0.9 0 -6 Z';

  function bubble(ctx, x, y, r, timeSeconds) {
    const t = timeSeconds;
    const wobble = 0.022 * Math.sin(3.8 * t);
    place(ctx, x, y, r / 18, 0);
    ctx.scale(1 + wobble, 1 - wobble);
    const film = ctx.createRadialGradient(-3, -4, 2, 0, 0, 17.3);
    film.addColorStop(0, 'rgba(207,252,255,0.12)');
    film.addColorStop(0.58, 'rgba(88,222,255,0.27)');
    film.addColorStop(0.84, 'rgba(133,169,255,0.68)');
    film.addColorStop(1, '#e0fcff');
    paint(ctx, orb, film);
    paint(ctx, 'M-15 1 A15 15 0 0 1 9 -12', null, 3, '#74fff0');
    paint(ctx, 'M-15 2 A15 15 0 0 0 -3 14.7', null, 3, '#b899ff');
    paint(ctx, 'M-3 14.7 A15 15 0 0 0 14.8 2', null, 3.2, '#ffaad9');
    paint(ctx, 'M7 13 A15 15 0 0 0 14 5', null, 2.3, '#fff399');
    paint(ctx, orb, null, 2.1);
    paint(ctx, 'M-12 -4 Q-10 -11 -4 -12 Q0 -12 -3 -9 Q-8 -7 -9 -3 Q-12 0 -12 -4 ' +
      'M-12 3 a1.7 1.7 0 1 0 3.4 0 a1.7 1.7 0 1 0 -3.4 0', '#fffefa');
    paint(ctx, 'M-2 12 Q4 13 8 9', null, 1.8, '#fffaff');
    place(ctx, 12, -11, 0.91 + 0.17 * Math.sin(5 * t), 0.12 * Math.sin(3 * t));
    paint(ctx, glint, cream, 1.3);
    ctx.restore();
    place(ctx, -8, 8, 0.41 + 0.12 * Math.cos(5 * t), 0);
    paint(ctx, glint, '#ffffff');
    ctx.restore();
    ctx.restore();
  }

  window.LaundryArt = { shirt, sock, bubble };
})();

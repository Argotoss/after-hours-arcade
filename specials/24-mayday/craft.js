/* Brass survey launch and the K-6 receiving buoy. Coordinates are in world pixels. */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const ink = '#092331', bronze = '#633819', brass = '#efae43', glint = '#fff2b0';
  const paths = new Map(), drives = new WeakMap();
  let launch, station;

  function tools(g) {
    g.lineJoin = g.lineCap = 'round';
    function paint(path, fill, stroke, weight = 1) {
      if (typeof path === 'string') {
        if (!paths.has(path)) paths.set(path, new Path2D(path));
        path = paths.get(path);
      }
      if (fill) { g.fillStyle = fill; g.fill(path); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = weight; g.stroke(path); }
      return path;
    }
    function line(path, color, weight) { paint(path, null, color, weight); }
    function oval(x, y, rx, ry, fill, stroke, weight, angle = 0) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, angle, 0, TAU);
      return paint(p, fill, stroke, weight);
    }
    function box(x, y, w, h, r, fill, stroke, weight) {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      return paint(p, fill, stroke, weight);
    }
    function stops(gradient, colors) {
      colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c));
      return gradient;
    }
    function grad(x, y, u, v, ...colors) {
      return stops(g.createLinearGradient(x, y, u, v), colors);
    }
    function glow(x, y, r, ...colors) {
      return oval(x, y, r, r, stops(g.createRadialGradient(x, y, 0, x, y, r), colors));
    }
    function bolt(x, y, r = .85) {
      oval(x, y + r * .38, r * 1.17, r * 1.17, '#452813c9');
      oval(x, y - .12, r, r, '#d58a32');
      oval(x - r * .15, y - r * .46, r * .71, r * .49, glint);
    }
    return { paint, line, oval, box, grad, glow, bolt };
  }

  // Supersample the fixed engraving once, keeping the moving parts separate.
  function plate(w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w * 3; canvas.height = h * 3;
    const g = canvas.getContext('2d');
    g.scale(3, 3); g.translate(w / 2, h / 2);
    draw(g);
    return canvas;
  }

  function engraveLaunch(g) {
    const { paint, line, oval, box, grad, glow, bolt } = tools(g);
    const gold = (y, bottom) => grad(0, y, 0, bottom, '#ffefaf', '#edb342', '#975322', '#4d3025');
    const copper = grad(-15, 0, -8, 0, '#77391e', '#e69035', '#ffec9b', '#a8631f', '#523125');

    // Skids and the crown of the little diving bell.
    line('M-25 16L-20 27M18 18L15 27M-30 27H19Q26 27 29 22', ink, 4.5);
    line('M-25 16L-20 27M18 18L15 27M-30 27H19Q26 27 29 22', '#9d6a37', 2);
    line('M-29 26.4H19Q25 26 28 22', '#ffe294', .9);
    line('M-12 -27V-37Q-12 -41 -8 -41H-3', ink, 8);
    line('M-12 -27V-37Q-12 -41 -8 -41H-3', copper, 5);
    line('M-13 -34V-38Q-13 -42 -8 -42H-5', glint, 1);
    box(-6, -45, 5, 8, 1.5, gold(-45, -37), ink, 1.3);
    oval(-1, -41, 1.6, 3.2, '#56dded', ink, 1);
    line('M-12 -34h.1', '#fff2b0', 2);
    box(-16, -33, 8, 3.4, 1, '#eb5633', ink, 1);
    paint('M-24 -18L-21 -28Q-20 -31 -15 -31H-5Q-2 -31 0 -28L5 -19Z',
      grad(-23, 0, 3, 0, '#9d4b20', '#ffd264', '#c67726', '#6f341c'), ink, 1.8);
    box(-22, -32, 22, 3.6, 1.8, gold(-32, -28), ink, 1);
    box(-19, -27, 16, 5, 2.4, '#322c24', '#ffe995', .9);
    for (let x = -17; x < -4; x += 5) box(x, -26.4, 3.1, 3, .7, '#95f6f9');
    line('M-29 -17V-24H-23M4 -22V-26H13V-22', '#dfae63', 1.1);

    const skin = paint('M-50 -4Q-35 -19 -15 -22C10 -27 36 -24 45 -11Q54 1 43 14C29 29 -12 25 -31 16Q-41 11 -50 6Z',
      grad(0, -24, 0, 24, '#ffe9a4', '#ffcf58', '#e9a130', '#cc7620', '#884220', '#382a29'), ink, 2.5);
    g.save(); g.clip(skin);
    paint('M-50 1Q-32 19 9 17L45 8V30H-55Z', '#44222767');
    paint('M-48 -8Q-21 -23 28 -21Q-17 -19 -41 -5Z', '#fff3b1ab');
    line('M-47 4Q-7 11 44 6', '#68381c', 1.2);
    line('M-47 5Q-7 12 44 7', '#ffca6199', .85);
    for (let x = -41; x < 36; x += 5) bolt(x, 6.7 - .002 * (x - 3) ** 2, .65);
    line('M-34 -17Q-44 1 -32 18', '#743c21', 9);
    line('M-34 -17Q-44 1 -32 18', grad(0, -15, 0, 18, '#ffaf6e', '#f34c26', '#89241b'), 6.7);
    line('M-29 -17Q-39 1 -27 18', '#ffda80', 1.1);
    for (let x of [-23, 1]) {
      g.save(); g.translate(x, 0);
      line('M1 -24Q-8 -2 1 24', '#683616bb', 3.5);
      line('M1 -24Q-8 -2 1 24', gold(-22, 22), 2.3);
      for (let y = -17; y <= 18; y += 5.5) bolt(-3.5 + .008 * (y + 1) ** 2, y, .7);
      g.restore();
    }
    for (let i = 0; i < 5; i++) {
      const x = -22 + i * 3.35;
      box(x, -6.6, 1.9, 8.6, 1, '#ffe790');
      box(x, -7.5, 1.9, 8.6, 1, '#482815');
    }
    line('M-22 -13Q-16 -15 -8 -15M-31 -10L-29 -11', '#fff6b7', 1.75);
    line('M-20 19Q8 27 36 18', '#67d8c495', 1.8);
    g.restore();
    line('M-43 -8Q-30 -19 -15 -21Q4 -25 23 -21', '#fff8c4', 1.6);
    box(-51, -5, 9, 12, 2, gold(-5, 7), ink, 1.6);
    line('M-46 -4V5', '#753c24', 1.3);

    // Riveted pressure rim and the refracting glass of the observation sphere.
    g.save(); g.translate(23, -2);
    oval(-.6, 1.6, 21.3, 21.3, '#4d2a1e99');
    oval(0, 0, 20.5, 20.5, grad(-6, -20, 7, 22, '#fffac2', '#ffbc49', '#904920', '#f9b251'), bronze, 1.3);
    oval(0, 0, 17.1, 17.1, ink, '#ffda76', .95);
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      bolt(Math.cos(a) * 18.7, Math.sin(a) * 18.7, .93);
    }
    glow(0, 0, 16.1, '#efffff', '#9ff6ff', '#44cde5', '#166384');
    const glass = oval(0, 0, 15.9, 15.9, grad(0, -16, 4, 16, '#095073b3', '#6eeeff09', '#aaffff88'), '#b8ffff', .9);
    g.save(); g.clip(glass);
    paint('M-16 8Q-8 12 2 10L7 6H14V13H19V18H-19Z', '#106275aa');
    line('M6 10V6H13M-10 9V2Q-10 -1 -7 -1H-5', '#165770', 1.6);
    oval(-7, -.4, 2.5, 2.6, '#2b8491', '#f8ffd2', .7);
    line('M-7 0L-6 -1', glint, .7);
    paint('M-13 -3Q-9 -16 5 -13Q-6 -10 -10 -1Z', '#f8ffffb8');
    line('M-12 -6Q-8 -13 0 -13', '#fff', 1.9);
    oval(6, -10.7, 2.5, 1.1, '#faffff', null, 0, .39);
    line('M14 -3Q16 6 8 11', '#d2ffff', 1.4);
    line('M-12 8Q-4 16 6 13', '#45f2ff', 1.1);
    g.restore(); g.restore();
    glow(23, -2, 31, '#d2ffff2e', '#5beaff16', '#24ceff00');
  }

  function beam(g, p, t, scan) {
    const { paint, grad, glow, oval } = p;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha *= .79 + scan * .21;
    g.scale(1 + .26 * scan, 1 - .24 * scan);
    // Feathered shafts fall off before their ends, with slow-moving suspended silt.
    const shaft = grad(6, 0, 286, 0, '#fff3bb13', '#ffe8a50b', '#a8fff705', '#84e4ff00');
    for (let i = 0; i < 7; i++) {
      const spread = 26 + i * 10;
      paint(`M6 -4.4L290 -${spread}V${spread}L6 4.4Z`, shaft);
    }
    paint('M6 -3L240 -31V29L6 3Z', grad(6, 0, 229, 0, '#fff9d332', '#ffe8ae11', '#ecffdd00'));
    for (let i = 0; i < 26; i++) {
      const x = 25 + (i * 97.4 + t * 7) % 211;
      const y = Math.sin(i * 68.7 + t * .31) * (.04 + .14 * (i % 5) / 4) * x;
      g.save(); g.globalAlpha *= Math.sin((x - 25) * Math.PI / 211) * .53;
      oval(x, y, .36 + i % 4 * .2, .54, '#fff3b7');
      g.restore();
    }
    glow(13, 0, 46, '#fff4bd75', '#ffcf7e24', '#ffe4a000');
    g.restore();
  }

  function lamp(g, p, scan) {
    const { paint, grad, oval, line, glow, bolt } = p;
    oval(0, 0, 5, 5, '#713b23', ink, 1.4);
    paint('M0 -3L8 -6H11V6H8L0 3Z', grad(0, -6, 0, 6, '#fff194', '#ee992a', '#7a301b'), ink, 1.3);
    line('M7 -5V5', bronze, 1.2);
    bolt(0, 0, 1.9);
    oval(11, 0, 2.85, 6, '#ffdc69', bronze, 1);
    oval(11.9, 0, 2.45, 5.2, '#fffef3');
    g.save(); g.globalCompositeOperation = 'lighter';
    glow(13, 0, 16 + scan * 8, '#fff4c4fc', '#ffd6845a', '#ff8b3200');
    oval(14, 0, 11, .65, '#fffada9c');
    g.restore();
  }

  function drive(g, p, sub, t, tilt, speed) {
    let d = drives.get(sub);
    if (!d || d.time > t || t - d.time > .6 || Math.hypot(d.x - sub.x, d.y - sub.y) > 125) {
      d = { time: t, spin: t * 6, air: .95, trail: [] };
      drives.set(sub, d);
    }
    const dt = t - d.time;
    d.time = t; d.x = sub.x; d.y = sub.y;
    d.spin = (d.spin + dt * (5 + speed * 23)) % TAU;
    d.air += dt * (2.1 + speed * 14);
    while (d.air >= 1) {
      d.air--;
      const phase = t * 63 + d.air * 4;
      d.trail.push({
        x: sub.x - sub.face * 61 * Math.cos(tilt),
        y: sub.y - 61 * Math.sin(tilt) + Math.cos(phase) * 6,
        dx: -sub.face * (23 + 26 * speed + Math.sin(phase) * 12),
        rise: 24 + 14 * Math.sin(phase * 2.7),
        r: 1.7 + Math.sin(phase * 1.41), born: t
      });
    }
    g.save();
    const alpha = g.globalAlpha;
    while (d.trail.length && t - d.trail[0].born > 1.4) d.trail.shift();
    for (const b of d.trail) {
      const age = t - b.born, r = b.r * (.65 + age * .44);
      const x = b.x + b.dx * age + Math.sin(6 * age + b.born * 12) * 2.6;
      const y = b.y - age * (b.rise + age * 10);
      g.globalAlpha = alpha * (1 - age / 1.4);
      p.oval(x, y, r, r, '#4ce5ff21', '#a6f5fd99', .68);
      p.oval(x - r * .27, y - r * .45, r * .43, r * .29, '#eaffff');
    }
    g.restore();
    return d.spin;
  }

  window.MaydayCraft = function (ctx, sub, t) {
    if (!launch) launch = plate(112, 98, engraveLaunch);
    ctx.save();
    const p = tools(ctx);
    const { line, paint, oval, grad, bolt, glow } = p;
    const speed = Math.min(1, Math.hypot(sub.vx, sub.vy) / 155);
    const tilt = Math.tanh(sub.vy / 138) * .21 + Math.sin(t * 1.7) * .018;
    const aim = Math.atan2(Math.sin(sub.angle), sub.face * Math.cos(sub.angle)) - tilt;
    const scan = sub.scanning || 0;
    const spin = drive(ctx, p, sub, t, tilt, speed);
    ctx.translate(sub.x, sub.y); ctx.scale(sub.face, 1); ctx.rotate(tilt);
    ctx.save(); ctx.translate(43, 8); ctx.rotate(aim);
    beam(ctx, p, t, scan);
    ctx.restore();

    // Two rudders and a rotating three-blade screw seen edge-on.
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(-38, 4 * side); ctx.scale(1, side);
      ctx.rotate(.07 * Math.sin(t * 3.2) + side * tilt * .9);
      paint('M0 0L-11 0L-14 15Q-14 19 -9 17L8 9Z',
        grad(-11, 17, -4, 1, '#8a2924', '#fa532b', '#ffd866'), ink, 1.6);
      line('M-12 13L-3 10M-11 9L-4 7', '#ffcc75', 1);
      ctx.restore();
    }
    line('M-59 1H-47', ink, 5);
    line('M-59 1H-47', brass, 2);
    for (let i = 0; i < 3; i++) {
      const a = spin + i * TAU / 3;
      ctx.save(); ctx.translate(-56, 1); ctx.scale(1, Math.cos(a));
      paint('M0 0Q-7 11 -3 15Q2 17 2 11Q3 5 0 0Z',
        grad(-5, 0, 2, 0, '#744228', '#e8a947', '#fff8b6'), ink, 1.1);
      ctx.restore();
    }
    oval(-57, 1, 4, 3.6, grad(0, -3, 0, 5, '#ffe496', '#ed552c', '#822d25'), ink, 1.3);
    ctx.drawImage(launch, -56, -49, 112, 98);
    // Reflections wander over the dome independently of the pitching hull.
    ctx.save(); ctx.translate(23, -2);
    ctx.rotate(.21 * Math.sin(t * 1.23) - tilt * .8);
    ctx.globalCompositeOperation = 'lighter';
    glow(-7, -9, 14, '#dcffff66', '#a6ffff00');
    line('M-10 -5Q-7 -10 -2 -10', '#e9ffff80', 1.35);
    oval(-9, -8, 1.5, 1.15, '#f2ffffda');
    ctx.restore();
    ctx.save(); ctx.translate(-11, 12); ctx.rotate(.12 - tilt * 1.6 + Math.sin(t * 3) * .046);
    paint('M2 -3Q-7 -6 -22 3Q-27 6 -23 9Q-19 12 1 4Z',
      grad(0, -3, 1, 10, '#ffd27e', '#e65129', '#762625'), bronze, 1.5);
    line('M-21 4L-7 0M-20 7L-6 3', '#ffb64f', 1.1);
    oval(0, 0, 4.6, 4.6, brass, bronze, 1.4); bolt(0, 0, 2.1);
    ctx.restore();
    glow(-20, -31, 10, '#ff592ca8', '#ff461300');
    oval(-20, -32.3, 2.25, 1.65, '#ff5331', '#fffaaa', .65);
    ctx.translate(43, 8); ctx.rotate(aim);
    lamp(ctx, p, scan);
    ctx.restore();
  };

  function engraveRelay(g) {
    const { paint, line, oval, box, grad, bolt } = tools(g);
    const orange = grad(-32, 0, 33, 0, '#9d3524', '#ff8853', '#ffad57', '#ee5523', '#9d321d', '#4b2522');
    const china = grad(-33, 0, 34, 0, '#849c92', '#fff1c8', '#fffbe1', '#e7d4a0', '#898c75', '#415352');
    const iron = grad(-28, 0, 30, 0, '#18434b', '#a4cebc', '#618985', '#245260', '#092835');

    // Load-bearing eye, ballast, protective rails and the receiver aerial.
    oval(0, 43, 6, 8, null, ink, 5);
    oval(0, 43, 6, 8, null, '#699394', 2);
    paint('M-21 26L-11 39Q0 45 11 39L21 26Z', iron, ink, 2.4);
    box(-14, 35, 28, 5, 2, '#1a4652', ink, 1.4);
    line('M-11 36H11', '#82a8a0', 1);
    line('M-32 19Q-43 19 -42 8V-6Q-42 -15 -33 -15H34Q43 -15 43 -6V9Q43 18 32 19', ink, 5);
    line('M-32 19Q-43 19 -42 8V-6Q-42 -15 -33 -15H34Q43 -15 43 -6V9Q43 18 32 19', '#8aaca3', 2);
    line('M-21 -23L-9 -58H9L21 -23M-14 -46L17 -29M14 -46L-17 -29', ink, 5);
    line('M-21 -23L-9 -58H9L21 -23M-14 -46L17 -29M14 -46L-17 -29', '#c67942', 2.4);
    line('M-21 -23L-9 -58H9M-14 -47L16 -30', '#ffd593', 1.05);
    line('M-26 -21V-54L-22 -63V-81', ink, 3.2);
    line('M-26 -21V-54L-22 -63V-81', '#a5bba2', 1.3);
    for (let i = 0; i < 3; i++) box(-25, -69 + 3 * i, 6, 2.8, 1, china, ink, .75);
    oval(-22, -81, 2.5, 2.5, '#ffa465', ink, 1.2);
    line('M-26 -49Q-16 -38 -3 -48V-29', '#12353b', 2.5);

    // Glass lantern, cage, conical cap and ceramic base.
    box(-13, -60, 26, 6, 2, iron, ink, 1.5);
    box(-8.5, -73, 17, 14, 4, '#144954', ink, 1.7);
    line('M-11 -60V-69Q-11 -77 -4 -78H4Q11 -77 11 -69V-60', '#95a39a', 1.6);
    paint('M-12 -72Q-9 -77 -3 -78V-80H3V-78Q10 -76 12 -72Z', orange, ink, 1.5);
    line('M-9 -73L-4 -76', '#ffde9a', 1.3);
    box(-13, -56, 26, 3, 1.5, '#072332', '#648e85', .75);

    const skin = paint('M-33 -12Q-32 -28 -15 -32Q0 -35 15 -32Q32 -28 33 -12V12Q32 26 17 31Q0 36 -17 31Q-32 26 -33 12Z',
      orange, ink, 2.6);
    g.save(); g.clip(skin);
    paint('M-35 -14Q1 -10 35 -14V11Q0 16 -35 11Z', china);
    line('M-32 -18Q-1 -14 32 -18M-31 16Q0 21 31 16', '#ffe1ae', 1.1);
    paint('M-34 20Q-2 33 34 15V37H-34Z', '#421b2363');
    line('M-29 -21Q-17 -35 10 -30', '#ffd699', 2.1);
    line('M-30 -15V17M27 -22Q30 0 27 20', '#3c292386', 1.5);
    for (let i = 0; i < 9; i++) {
      const x = i * 7 - 28, y = 21 - .004 * x * x;
      bolt(x, y, 1.15); bolt(x, -y, 1.15);
    }
    // Painted K-6 stencil follows the face of the buoy.
    line('M-22 -7V7M-13 -7L-21 1M-19 -1L-13 7M-9 0H-5M8 -6Q-2 -10 -2 2C-2 10 9 10 9 3Q9 -3 -1 0', '#25383b', 3.3);
    line('M-28 -11V-6M-27 4V8M-10 23L-4 24M7 -27L13 -26', '#ffeaca9e', 1.4);
    g.restore();
    box(-18, -36, 36, 6, 2, iron, ink, 1.6);
    line('M-15 -35H13', '#ebebbd', 1.05);
    line('M-33 10Q-31 24 -19 28', '#8bc6ad', 1.25);
    // Oil-filled receiving case, spool and carbon-paper tail.
    box(13, -13, 23, 30, 4, '#14343c', ink, 2);
    box(14, -14, 21, 28, 3, grad(14, -14, 33, 13, '#ffdc89', '#a46633', '#4d3025'), ink, 1.4);
    box(16, -11, 17, 19, 2, '#0f4554', '#ffd58e', .8);
    for (let x of [20.4, 28.5]) {
      oval(x, -4, 3.55, 3.55, '#76a099', '#102f34', .8);
      oval(x, -4, 1.7, 1.7, '#132f37'); bolt(x, -4, .75);
    }
    paint('M17 -10H31L17 2Z', '#b6ffff4d');
    box(18, 8, 13, 3, 1, ink);
    paint('M20 9H29C26 16 35 18 29 24L19 23Q24 20 21 17Q18 14 20 9Z', china, bronze, .9);
    line('M22 12H26M22 15H27M24 18H29M24 21H27', '#634934', .8);
    for (const x of [16, 33]) { bolt(x, -12, .95); bolt(x, 12, .95); }
  }

  window.MaydayRelay = function (ctx, t, found) {
    if (!station) station = plate(94, 178, engraveRelay);
    ctx.save(); ctx.translate(2100, 665);
    const { paint, line, oval, grad, glow, bolt } = tools(ctx);
    const sway = .039 * Math.sin(.85 * t);
    const bob = Math.sin(t * 1.37) * 2.3;
    const drift = Math.sin(t * .62) * 3.6;
    const topX = drift - Math.sin(sway) * 49;
    const topY = bob + Math.cos(sway) * 49;

    // Alternating face-on and edge-on chain links follow the current.
    const bow = 8 + Math.sin(.61 * t) * 3.2;
    for (let i = 0; i < 24; i++) {
      const f = (i + .5) / 24;
      const x = (1 - f) * topX + Math.sin(Math.PI * f) * bow;
      const y = topY + (171 - topY) * f;
      const a = Math.atan2(topX - Math.PI * bow * Math.cos(Math.PI * f), 171 - topY);
      const w = i % 2 ? .74 : 2.35;
      oval(x, y, w, 4.1, null, '#041d2a', 3, a);
      oval(x, y, w, 4.1, null, i % 2 ? '#749492' : '#507277', 1.35, a);
      oval(x - w, y - 1.5, .47, 1.3, '#92b8a8');
    }
    oval(0, 185, 49, 6.5, '#03182680');
    oval(0, 171, 6, 7, null, ink, 5);
    oval(0, 171, 6, 7, null, '#70918b', 2);
    paint('M-33 185L-26 174L-18 171H18L27 174L34 185Z',
      grad(0, 171, 0, 186, '#87a79a', '#395d60', '#102f3c'), ink, 2);
    line('M-30 181H30M-10 172L-14 184M10 172L14 184', '#102f3c', 2);
    line('M-24 174L-17 172H17L24 174', '#a9cab1', 1.5);
    for (const x of [-21, -6, 6, 21]) bolt(x, 177, 1.4);

    ctx.translate(drift, bob); ctx.rotate(sway);
    ctx.drawImage(station, -47, -89, 94, 178);
    const pulse = found ? .64 : .43 + .56 * Math.pow(.5 + .5 * Math.cos(t * 3.6), 4);
    const bright = found ? '#93ffcb' : '#ffe389';
    const hot = found ? '#37ffc4' : '#ff7937';
    oval(0, -66, 7, 6.7, hot);
    oval(0, -66, 4.6, 5.8, bright);
    line('M-6 -71V-61M6 -71V-61M-8 -66H8', '#443b31', 1.2);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= pulse;
    glow(0, -66, 48, hot + 'b5', hot + '32', hot + '0e', hot + '00');
    glow(0, -66, 16, bright, hot + '6f', hot + '00');
    oval(0, -66, 17, .7, bright + '85');
    ctx.restore();
  };
})();

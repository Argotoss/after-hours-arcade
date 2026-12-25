(function () {
  'use strict';

  const ink = '#16373b', paper = '#fff6db', light = '#ffffed';
  const fold = '#ebcca0', shade = '#c79b75', coral = '#ff6551';
  const gold = '#efb856', gilt = '#ffe39b', pine = '#125356';
  const pi = Math.PI, tau = pi * 2;
  const { sin, cos } = Math;

  function paint(c, fill, edge, width) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke();
    }
  }

  function path(c, points, fill, edge, width = 1) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (fill) c.closePath();
    paint(c, fill, edge, width);
  }

  function oval(c, x, y, rx, ry, fill, edge, width = 1) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    paint(c, fill, edge, width);
  }

  function star(c, x, y, w, h, fill, edge, width = 1) {
    const a = w * 0.29, b = h * 0.29;
    path(c, [x, y-h, x+a, y-b, x+w, y, x+a, y+b, x, y+h, x-a, y+b,
      x-w, y, x-a, y-b], fill, edge, width);
  }

  // Each limb is two tapered strips with the lower edge turned under.
  function strip(c, x, y, u, v, r, s, color) {
    const len = Math.hypot(u-x, v-y);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v-y, u-x));
    path(c, [-1,-r, len+1,-s, len+1,s, -1,r], color, ink, 1.45);
    path(c, [0,r-0.6, len,s-0.6, len,-s+0.6], '#a66f4a48');
    c.restore();
  }

  function leg(c, side, hipX, hipY, step, lift, jump, recoil) {
    const x = hipX + side*3.4, y = hipY-1;
    const footX = side*5 + step + recoil*2;
    const footY = -3.2 - lift - jump;
    const kneeX = (x+footX)*0.5 + 1.4 + lift*0.52 + recoil*2.6;
    const kneeY = (y+footY)*0.5 - 0.6;
    const color = side > 0 ? fold : paper;
    strip(c, x, y, kneeX, kneeY, 2.6, 2.1, color);
    strip(c, kneeX, kneeY, footX, footY, 2.15, 1.85, color);
    c.save();
    c.translate(footX, footY);
    c.rotate(lift * 0.058);
    path(c, [-2.7,-1.7, 1.8,-1.7, 5.4,0.3, 5.8,2.4, -2.8,2.4], '#245258', ink, 1.5);
    path(c, [-2,1.35, 4.8,1.35, 1.5,-0.5], gold);
    c.restore();
  }

  function arm(c, side, swing, cheer, hurt, breath) {
    const x = side*6.8, y = -27.7;
    let a = side*(0.47 - swing*0.91 + 0.045*breath);
    let b = a + 0.47;
    if (cheer) {
      a = side*(2.06 + 0.14*breath);
      b = side*(2.45 + 0.22*breath);
    } else if (hurt) {
      a = side > 0 ? 1.68 : 0.85;
      b = side > 0 ? 2.04 : 2.28;
    }
    const ex = x + sin(a)*8, ey = y + cos(a)*8;
    const hx = ex + sin(b)*6.8, hy = ey + cos(b)*6.8;
    const color = side > 0 ? fold : paper;
    strip(c, x, y, ex, ey, 3.5, 2.7, color);
    strip(c, ex, ey, hx, hy, 2.7, 2.4, color);
    oval(c, hx, hy, 2.85, 2.9, light, ink, 1.35);
  }

  function ribbons(c, t, walking) {
    const f = t * (walking ? 10 : 4.1);
    const tip = sin(f)*2.1 - (walking ? 3 : 0);
    const curl = sin(f+1.4)*1.6;
    path(c, [-5,-33, -14,-31, -22,-25+curl, -19,-24+curl,
      -19,-21+curl, -12,-25, -5,-27], '#c64038', ink, 1.45);
    path(c, [-7,-33, -16,-36+curl, -27,-33+tip, -23.5,-30+tip,
      -26,-26+tip, -16,-30+curl, -7,-28], coral, ink, 1.6);
    path(c, [-8,-32.5, -16,-35+curl, -25,-32.7+tip, -16,-33+curl], '#ffa177');
    path(c, [-16,-35+curl, -16,-30.7+curl, -9,-29], '#dd443c');
  }

  function coat(c) {
    path(c, [-8,-31, 7,-31, 11,-15, 3,-12.5, -11.5,-14], paper, ink, 1.8);
    path(c, [-7.8,-30, -0.5,-23, -10.3,-14.8], fold);
    path(c, [6.8,-30, 10.1,-15.5, 3,-13.5, 0,-22.5], '#e0b98e');
    path(c, [-7.4,-29, 6.7,-29, 2.7,-14], light);
    path(c, [-6,-29, 2.7,-14, 0.4,-22.8, 6.2,-28.8], null, shade, 0.85);
    oval(c, 4.3, -20.6, 1.25, 1.25, gold, '#714c36', 0.8);
    path(c, [-9.7,-34, 8.4,-33, 9.2,-29.4, 2,-27.2, -9.5,-28.4], coral, ink, 1.5);
    path(c, [-8.7,-31.1, 2,-29.5, 8.4,-31, 8.4,-29.9, 2,-28.1, -9,-29], '#d5413a');
    path(c, [-12,-32.8, -8.7,-34.2, -6,-31.7, -8,-27.5, -12.2,-28.8], coral, ink, 1.25);
  }

  function head(c, t, cheer, hurt, nod) {
    c.save();
    c.translate(0.7, -31.4);
    c.rotate(nod);
    // A clipped-corner envelope face tucked under the hat brim.
    path(c, [-13,-18, 12.5,-19, 13.7,-7, 8,-1.3, -3.7,0,
      -11.5,-4.2], paper, ink, 1.8);
    path(c, [-12.1,-17, -6.6,-14, -4.1,-1.2, -10.7,-4.7], fold);
    path(c, [-11.6,-15.5, 12,-17, 12.4,-13.5, -6.5,-12.3], '#d1a26d72');
    path(c, [-10.2,-4.6, -6.1,-8.6, -4,-1.1], '#f6dfb6');
    oval(c, -3.8, -5.9, 2.35, 1.22, '#f49276');
    oval(c, 10.7, -6.6, 1.62, 1.05, '#f49276');

    const blink = cos(t*1.83 + 0.65) > 0.994;
    for (const x of [-0.8, 8.3]) {
      const y = -9.35 - x*0.046;
      if (hurt) {
        const s = x < 0 ? 1 : -1;
        path(c, [x-s*1.4,y-1.6, x+s*1.1,y, x-s*1.4,y+1.5], null, ink, 1.55);
      } else if (cheer) {
        c.beginPath();
        c.arc(x, y+0.75, 1.8, pi+0.2, tau-0.2);
        paint(c, null, ink, 1.65);
      } else if (blink) {
        path(c, [x-1.35,y, x+1.35,y], null, ink, 1.4);
      } else {
        oval(c, x, y, 1.58, 2.3, ink);
        oval(c, x+0.38, y-0.86, 0.52, 0.57, light);
      }
    }
    if (hurt) {
      oval(c, 4, -5.7, 1.35, 1.62, ink);
    } else {
      c.beginPath();
      c.moveTo(2, -6.4);
      c.quadraticCurveTo(4, cheer ? -2 : -3.6, 6.2, -6.65);
      paint(c, cheer ? '#914339' : null, ink, 1.15);
    }

    // The triangular crown and the turned-up, overlapping paper tabs.
    path(c, [-18.4,-18.3, -2.4,-37.4, 17.6,-19.8, 1,-15.1], paper, ink, 1.8);
    path(c, [-2.3,-36, -4.1,-18, -16.9,-18.9], '#f4dbae');
    path(c, [-2.3,-36, 16.4,-19.8, 6.7,-18.4], '#e3b787');
    path(c, [-2.3,-36, 6.7,-18.4, -3.9,-18.7], light);
    path(c, [-18.9,-22.6, 0.8,-19.4, 18,-23.9, 14.5,-15.7,
      -14.6,-14.2], paper, ink, 1.7);
    path(c, [-17.2,-21.5, 0.6,-18.7, -13.8,-15.1], fold);
    path(c, [0.6,-18.7, 16.5,-22.6, 13.9,-16.5], '#f8dfaf');
    path(c, [-5.7,-15.5, 0.6,-18.7, 6.3,-16.1], null, shade, 0.9);
    oval(c, -10.2, -18.3, 3, 3, '#b74333', ink, 0.9);
    star(c, -10.2, -18.3, 2.05, 2.3, gilt);
    c.restore();
  }

  window.drawTraveller = function drawTraveller(ctx, x, y, time, state) {
    const walk = state === 'walk', won = state === 'won', hurt = state === 'ouch';
    const phase = time * tau * 1.66;
    const swing = walk ? sin(phase) : 0;
    const breath = sin(time * (won ? 7.5 : 3.25));
    const jump = won ? 6.4 * Math.max(0, sin(time*5.2)) : 0;
    const hipX = hurt ? -3 + 0.7*sin(time*27) : 0;
    const bob = walk ? -1.85*cos(phase)**2 : -0.65*breath;
    const hipY = -14.6 + (hurt ? 2.7 : bob) - jump;
    const lean = hurt ? -0.23 : won ? 0.06*breath : walk ? 0.062 : 0.01*breath;

    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const side of [1, -1]) {
      const lift = walk ? 4.6*Math.max(0, side*cos(phase)) : won && side < 0 ? jump*0.65 : 0;
      const step = walk ? side*(8.1*swing - 4.2) : won && side < 0 ? -jump*0.7 : 0;
      leg(ctx, side, hipX, hipY, step, lift, jump, hurt ? 1 : 0);
    }
    ctx.translate(hipX, hipY);
    ctx.rotate(lean);
    ctx.translate(0, 14.6);
    ribbons(ctx, time, walk);
    arm(ctx, 1, swing, won, hurt, breath);
    coat(ctx);
    arm(ctx, -1, swing, won, hurt, breath);
    head(ctx, time, won, hurt, hurt ? -0.13 : won ? -0.1 : 0.035*breath - 0.026*swing);
    ctx.restore();
  };

  // The door's arch springs from the tops of the two straight jambs.
  const spring = -73;
  function arch(c, r, fill, edge, width = 1) {
    c.beginPath();
    c.moveTo(-r, -2);
    c.lineTo(-r, spring);
    c.arc(0, spring, r, pi, tau);
    c.lineTo(r, -2);
    if (fill) c.closePath();
    paint(c, fill, edge, width);
  }

  function doorLeaf(c, side, slide) {
    c.save();
    c.scale(side, 1);
    c.translate(slide, 0);
    path(c, [0,-101, 28,-101, 28,0, 0,0], side < 0 ? '#14565a' : '#104649', ink, 1.6);
    path(c, [2,-97, 21,-79, 21,-12, 3,-6], '#0d373e', '#48807a', 1);
    path(c, [4,-90, 19,-77, 19,-14, 5,-10], side < 0 ? '#1b6061' : '#154f51');
    path(c, [4,-90, 19,-77, 19,-14, 13,-46], '#072c353d');
    path(c, [0.6,-99, 0.6,-2], null, '#d4a25a', 1);
    path(c, [6,-46, 9,-41, 6,-35, 3,-41], '#ac693e', ink, 1.1);
    oval(c, 6, -41, 2.2, 2.2, gold, ink, 0.8);
    oval(c, 5.5, -41.7, 0.8, 0.8, light);
    c.restore();
  }

  function emblem(c, t, glow) {
    c.save();
    c.translate(0, -66 - 1.7*glow*sin(t*2.15));
    oval(c, 0, 0, 15, 15, pine, ink, 1.5);
    oval(c, 0, 0, 13.6, 13.6, '#10383d', gold, 1.05);
    for (let i = 0; i < 8; i++) {
      c.rotate(pi/4);
      oval(c, 0, -11.6, 0.72, 0.72, gilt);
    }
    c.save();
    c.rotate(pi/4);
    star(c, 0, 0, 10.8, 10.8, '#b57a3e');
    c.restore();
    star(c, 0, 0, 10, 15.7, gold, '#6d4a2d', 0.9);
    path(c, [0,-15.2, 0,0, -9.6,0, -2.8,-4.2], gilt);
    path(c, [0,15.2, 0,0, 9.6,0, 2.8,4.2], '#ffdb76');
    star(c, 0, 0, 5.6, 8.3, light);
    if (glow > 0) {
      const halo = c.createRadialGradient(0,0,1, 0,0,23);
      halo.addColorStop(0, '#fffdec');
      halo.addColorStop(0.45, '#ffd2698a');
      halo.addColorStop(1, '#ffc76200');
      c.globalAlpha *= glow*(0.9 + 0.1*sin(t*4));
      oval(c, 0, 0, 23, 23, halo);
    }
    c.restore();
  }

  function jamb(c, side) {
    c.save();
    c.scale(side, 1);
    path(c, [30.5,-67, 30.5,-14], null, '#589184', 1.2);
    path(c, [30.5,-56, 32.5,-45, 30.5,-34, 28.5,-45], gold, ink, 0.85);
    path(c, [30.5,-55, 30.5,-35, 28.9,-45], gilt);
    path(c, [24.7,-76, 37.5,-76, 37.5,-71, 34.8,-68.5, 27,-68.5, 24.7,-71], gold, ink, 1.5);
    path(c, [25.6,-74.7, 36.6,-74.7], null, gilt, 1.2);
    path(c, [26,-71.7, 36.5,-71.7, 34.3,-69.4, 27.5,-69.4], '#ad6334');
    path(c, [24.5,-1, 24.5,-11, 27,-15, 35,-15, 38,-10, 38,-1], pine, ink, 1.65);
    path(c, [25.4,-10.9, 27.6,-14, 34.6,-14, 36.8,-10.9], gold);
    path(c, [25.5,-4.3, 37,-4.3, 37,-1.9, 25.5,-1.9], '#c98642');
    oval(c, 31, -7.5, 1.45, 1.45, gilt, ink, 0.75);
    c.restore();
  }

  window.drawDoor = function drawDoor(ctx, x, y, time, open) {
    const glow = Math.max(0, Math.min(1, open || 0));
    const slide = 25 * glow*glow*(3 - 2*glow);
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = ctx.lineCap = 'round';

    const brass = ctx.createLinearGradient(-36, -90, 35, -64);
    brass.addColorStop(0, '#ffdc85');
    brass.addColorStop(0.43, '#db913c');
    brass.addColorStop(0.72, '#f5bb58');
    brass.addColorStop(1, '#b56b38');
    arch(ctx, 36, brass, ink, 2.2);
    arch(ctx, 33, pine, '#653f2a', 1.3);
    arch(ctx, 27.5, brass, ink, 1.45);
    arch(ctx, 24.5, '#ffdf8a', '#6b482d', 1.5);

    ctx.save();
    arch(ctx, 24, null, null);
    ctx.clip();
    const beam = ctx.createLinearGradient(0, -98, 0, -2);
    beam.addColorStop(0, '#f9a547');
    beam.addColorStop(0.43, '#fff1aa');
    beam.addColorStop(1, '#fffde3');
    ctx.fillStyle = beam;
    ctx.fillRect(-25, -99, 50, 98);
    path(ctx, [-5,-68, 0,-94, 17,-2, -19,-2], '#fffef187');
    path(ctx, [9,-81, 24,-40, 24,-13], '#fff9bd');
    for (let i = 0; i < 7; i++) {
      const z = (time*0.16 + i*0.419) % 1;
      const size = sin(z*pi)*(1.2 + i%3*0.42);
      star(ctx, 16*sin(i*7.9 + z*1.7), -5-z*82, size, size*1.7, '#ecaa43');
    }
    doorLeaf(ctx, -1, slide);
    doorLeaf(ctx, 1, slide);
    emblem(ctx, time, glow);
    ctx.restore();

    for (let i = 1; i < 16; i++) {
      if (i === 8) continue;
      const a = i*pi/16;
      const u = 30.2*cos(a), v = spring - 30.2*sin(a);
      if (i%4 === 0) star(ctx, u, v, 2.15, 2.7, gilt);
      else oval(ctx, u, v, 0.92, 0.92, gold);
    }
    jamb(ctx, -1);
    jamb(ctx, 1);
    path(ctx, [-7.4,-108.6, 0,-111, 7.4,-108.6, 5,-99.2,
      0,-96.8, -5,-99.2], gold, ink, 1.6);
    path(ctx, [-6.4,-108.2, 0,-110.1, 0,-97.8, -4.3,-99.8], gilt);
    star(ctx, 0, -104, 4.4, 5.2, '#c94c3b', '#8b452a', 0.8);
    oval(ctx, 0, -104, 1.15, 1.15, light);
    ctx.restore();
  };
})();

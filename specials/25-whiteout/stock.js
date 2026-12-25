(function () {
  'use strict';

  var ink = '#112337', iron = '#355169', ice = '#e5faff', gold = '#ffcb53';
  var paint = {
    plow: ['#ff8870', '#ef4026', '#9c2030'],
    fuel: ['#ffdf67', '#ffa915', '#ba5017'],
    evac: ['#85f6e5', '#16b9b2', '#096278']
  };

  function phase(time) { return time - Math.floor(time); }

  function brushes(c) {
    c.lineJoin = c.lineCap = 'round';
    function finish(fill, edge, width) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (edge) { c.strokeStyle = edge; c.lineWidth = width || 1; c.stroke(); }
    }
    function box(x, y, w, h, r, fill, edge, width) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
      finish(fill, edge, width);
    }
    function oval(x, y, a, b, fill, edge, width) {
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
      finish(fill, edge, width);
    }
    function path(points, fill, edge, width) {
      c.beginPath();
      c.moveTo(points[0], points[1]);
      for (var i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
      if (fill) c.closePath();
      finish(fill, edge, width);
    }
    function line(points, color, width) { path(points, null, color, width); }
    function shade(y, h, colors) {
      var g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, colors[0]);
      g.addColorStop(0.42, colors[1]);
      g.addColorStop(1, colors[2]);
      return g;
    }
    function light(x, y, r, color) {
      var g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(255,244,198,0)');
      oval(x, y, r, r, g);
    }
    return {box: box, oval: oval, path: path, line: line, shade: shade, light: light, finish: finish};
  }

  function chassis(b, x, w) {
    b.box(x + 1, -6, w + 1, 21, 5, 'rgba(8,24,44,.32)');
    b.box(x, -9, w, 20, 3, ink);
    for (var i = 0; i < 2; i++) {
      var axle = x + (i ? w - 10 : 3);
      b.box(axle, -11, 7, 23, 2, ink);
      b.line([axle + 1, 10.5, axle + 6, 10.5], '#637d90', 1.4);
    }
    b.box(x, -9, w, 18, 2, iron, ink, 1.3);
  }

  function wagon(b, kind, p) {
    chassis(b, -53, 32);
    b.box(-52, -9, 30, 18, 2, b.shade(-9, 18, p), ink, 1.2);
    if (kind === 'fuel') {
      b.box(-51, -9, 28, 17, 7, b.shade(-9, 17, p), ink, 1.4);
      b.line([-47, -5.5, -27, -5.5], '#fff0a0', 2);
      for (var x = -44; x <= -30; x += 14) {
        b.box(x - 1, -9, 2, 17, 0.6, iron, ink, 0.8);
        b.line([x, -7, x, -4], ice, 0.9);
      }
      b.oval(-37, -1, 4, 4, iron, ink, 1.2);
      b.oval(-37, -1, 2.4, 2.4, '#a3bfca');
      b.line([-38, -1, -36, -1], ink);
    } else if (kind === 'evac') {
      for (var j = -49; j < -24; j += 5) {
        b.box(j, 3, 3.8, 4.5, 0.7, j === -39 ? '#ffae49' : '#fff1aa', ink);
        b.box(j, -9, 3.8, 2.8, 0.6, '#ffe090', ink, 0.8);
      }
      b.box(-52, -7.5, 30, 10, 3, b.shade(-7, 10, p), ink);
      b.line([-49, -6, -25, -6], ice, 1.5);
      b.box(-42, -4.5, 10, 5, 1, iron, ink);
      for (var k = -40; k <= -34; k += 2) b.line([k, -3.5, k, -1], '#adcfda');
    } else {
      b.box(-50, -7, 26, 13, 1, iron, ink);
      for (var a = -47; a <= -27; a += 4) b.line([a, -6, a, 5], '#213950');
      b.box(-49, -6, 10, 11, 1, p[1], ink);
      b.line([-47, -4, -41, 3, -41, -4, -47, 3], '#ffab77', 1.2);
      b.box(-36, -5, 10, 9, 3, gold, ink);
      for (var s = -34; s < -27; s += 2) b.line([s, -4, s, 3], '#bc6023');
      b.line([-37, -5, -37, 4], ice, 2);
      b.line([-25, -5, -25, 4], ice, 2);
      b.line([-50, -8, -39, -8, -36, -7], ice, 1.6);
    }
    b.box(-54, 4, 2, 3, 0.8, '#ff6248', ink, 0.7);
  }

  function badge(b, kind) {
    b.oval(-9, -2, 5.2, 5.2, ink, '#ffffffaa', 0.8);
    if (kind === 'evac') {
      b.line([-12, -2, -6, -2], ice, 2.4);
      b.line([-9, -5, -9, 1], ice, 2.4);
    } else if (kind === 'fuel') {
      b.path([-9, -6, -6.5, -2, -6.5, 0, -8, 1.4, -10, 1.4, -11.5, 0, -11.5, -2], gold);
      b.line([-10, -1.5, -10, -0.5], ice);
    } else {
      for (var i = 0; i < 3; i++) {
        var dx = 3.6 * Math.sin(i * Math.PI / 3), dy = 3.6 * Math.cos(i * Math.PI / 3);
        b.line([-9 - dx, -2 - dy, -9 + dx, -2 + dy], ice, 1.3);
      }
    }
  }

  window.WJTrain = function (ctx, kind, x, y, angle, t, moving) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    var b = brushes(ctx), p = paint[kind] || paint.plow, opacity = ctx.globalAlpha;
    var beam = ctx.createLinearGradient(17, 0, 40, 0);
    beam.addColorStop(0, 'rgba(255,255,234,.79)');
    beam.addColorStop(1, 'rgba(255,255,234,0)');
    b.path([17, -7, 40, -13, 40, 0, 17, -5], beam);
    b.path([17, 7, 40, 13, 40, 0, 17, 5], beam);
    b.box(-24, -2, 10, 5, 1, ink);
    wagon(b, kind, p);
    chassis(b, -17, 35);
    b.box(-17, -9, 35, 18, 3, b.shade(-9, 18, p), ink, 1.5);
    b.line([-15, 7, 15, 7], '#ffe9b5', 1.5);
    b.box(-16, -10, 17, 19, 2, p[2], ink, 1.2);
    b.box(-14, 3.5, 12, 4.5, 1, '#ffdc73', ink);
    b.line([-8, 4, -8, 8], ink, 1.3);
    b.box(-1.5, -8, 4, 14, 1.3, '#fff0ab', ink, 1.4);
    b.line([0, -1, 2, -1], ink, 1.2);
    b.box(-17, -11, 16, 15, 3, b.shade(-11, 15, p), ink, 1.4);
    b.line([-14, -9.5, -7, -9.5, -4, -9], ice, 1.6);
    badge(b, kind);
    b.box(3, -7.5, 13, 13, 2, b.shade(-7, 13, p), ink);
    for (var v = 10; v < 15; v += 2) b.line([v, -5, v, 3], ink, 1.1);
    b.oval(6.5, -1, 3, 3.5, iron, ink, 1.2);
    b.oval(6.5, -2.5, 2.7, 2.4, ink, '#a8bbc4');
    if (kind === 'plow') {
      b.path([16, -13, 20, -12, 26, 0, 20, 12, 16, 13, 20, 0], p[1], ink, 1.5);
      b.line([19, -11, 24.5, 0, 19, 11], ice, 1.8);
      b.line([19, 0, 24, 0], p[2], 1.6);
    } else {
      b.box(16, -9, 4, 18, 1, iron, ink);
      for (var h = -5; h <= 5; h += 5) b.line([17, h - 1, 19, h + 1], gold, 1.4);
    }
    for (var side = -1; side <= 1; side += 2) {
      var ly = side * 6;
      b.light(19, ly, 9, 'rgba(255,250,195,.8)');
      b.oval(17, ly, 1.8, 1.8, '#fff', ink, 0.7);
    }
    if (moving) {
      for (var i = 0; i < 14; i++) {
        var u = phase(t * 1.7 + i * 0.37);
        ctx.globalAlpha = opacity * (1 - u) * 0.92;
        b.oval(19 - u * (10 + i % 5 * 4), (i % 2 ? 1 : -1) * (8 + u * (7 + i % 4 * 3)), 1.8 - u, 1.2 - u * 0.5, '#fff');
      }
      for (var j = 0; j < 5; j++) {
        var f = phase(t * 0.96 + j / 5);
        ctx.globalAlpha = opacity * 0.62 * (1 - f);
        b.oval(6 - f * 30, -4 - 15 * f + Math.sin(t * 4 + j) * f * 2, 2 + f * 6, 2 + f * 5, '#e6f4fb');
      }
    }
    ctx.restore();
  };

  function wake(c, b, t) {
    var opacity = c.globalAlpha;
    var foam = c.createLinearGradient(0, -30, 0, 83);
    foam.addColorStop(0, 'rgba(173,242,255,.44)');
    foam.addColorStop(0.65, 'rgba(138,222,239,.23)');
    foam.addColorStop(1, 'rgba(138,222,239,0)');
    for (var side = -1; side <= 1; side += 2) {
      c.save();
      c.scale(side, 1);
      c.beginPath();
      c.moveTo(0, -53);
      c.bezierCurveTo(32, -31, 24, 21, 43, 76);
      c.quadraticCurveTo(28, 63, 18, 83);
      c.lineTo(0, 40);
      c.closePath();
      b.finish(foam);
      for (var i = 0; i < 23; i++) {
        var u = phase(t * 0.63 + i * 0.38197 + side * 0.05);
        var y = -46 + u * 134;
        var x = 10 + Math.min(1, u * 3.9) * 14 + u * (i % 5 * 3.5) + Math.sin(i * 43) * 2;
        c.globalAlpha = opacity * (1 - u) * 0.9;
        b.line([x, y, x + 1.4, y + 3, x + 2, y + 6 + i % 4], '#ebffff', 1 + i % 3);
        b.oval(x + 4, y + 5, 1.1, 1.8, ice);
      }
      for (var j = 0; j < 17; j++) {
        var f = phase(t * 0.94 + j * 0.43);
        c.globalAlpha = opacity * (1 - f) * 0.7;
        b.oval(2 + j % 6 * 2.8 + f * 13, 46 + f * 43, 2 + f * 2, 5 + f * 4, '#cef8fd');
      }
      c.restore();
    }
  }

  function hull(c, b, scale, dy, fill, edge, width) {
    c.save();
    c.translate(0, dy);
    c.scale(scale, scale);
    c.beginPath();
    c.moveTo(0, -56);
    c.bezierCurveTo(17, -45, 24, -23, 24, -4);
    c.lineTo(22, 38);
    c.quadraticCurveTo(22, 49, 16, 51);
    c.quadraticCurveTo(0, 55, -16, 51);
    c.quadraticCurveTo(-22, 49, -22, 38);
    c.lineTo(-24, -4);
    c.bezierCurveTo(-24, -23, -17, -45, 0, -56);
    c.closePath();
    b.finish(fill, edge, width);
    c.restore();
  }

  function lifeRing(b, x, y) {
    b.oval(x, y, 5.2, 5.2, ink, ink, 1.8);
    b.oval(x, y, 4.2, 4.2, null, '#fe572b', 3);
    for (var i = -1; i <= 1; i += 2) {
      b.line([x + i * 3, y, x + i * 5.4, y], ice, 2);
      b.line([x, y + i * 3, x, y + i * 5.4], ice, 2);
    }
  }

  window.WJRescue = function (ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    var b = brushes(ctx), red = '#f44224', white = '#fff9df';
    wake(ctx, b, t);
    ctx.translate(0, Math.sin(t * 2.4) * 0.8);
    hull(ctx, b, 1.05, 3, 'rgba(0,23,48,.35)');
    hull(ctx, b, 1, 0, '#ae2531', ink, 2.2);
    hull(ctx, b, 0.98, -1.6, red, ink, 1.2);
    hull(ctx, b, 0.86, -0.5, '#567c8c', white, 2);
    hull(ctx, b, 0.8, 0.3, '#36586b', ink, 1);

    // Rubbing strakes, deck rails, and a pair of launch canisters.
    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.scale(side, 1);
      b.line([3, -47, 10, -38, 15, -28, 19, -15], white, 1.2);
      b.path([14, -35, 18, -28, 15, -19, 12, -27], white, ink, 0.7);
      b.line([22.8, -8, 22.8, 3], ink, 3.6);
      b.line([21.8, 27, 21.2, 38], ink, 3.6);
      b.line([18, 21, 17, 40, 13, 43, 4, 45], '#b7d5dc', 1.3);
      b.box(12, 12, 7, 17, 3, '#ff962c', ink, 1.4);
      b.line([14, 14, 14, 26], '#ffdda2', 1.3);
      b.line([12, 17, 19, 17], ink, 1.5);
      b.line([12, 24, 19, 24], ink, 1.5);
      b.oval(11, -23, 1.6, 2.3, '#bdd6dd', ink, 1.1);
      b.oval(14, 39, 1.6, 2.3, '#bdd6dd', ink, 1.1);
      ctx.restore();
    }

    // Bow winch and forward searchlight.
    b.line([0, -46, 0, -33], ink, 3);
    b.line([0, -45, 0, -33], '#bbd2d5', 1.2);
    b.box(-6, -36, 12, 8, 2, iron, ink, 1.4);
    b.oval(0, -33, 3.4, 3.4, '#b8ccd2', ink);
    b.oval(0, -33, 1.5, 1.5, iron);
    b.box(-5, -26, 10, 7, 2, gold, ink, 1.4);
    b.light(0, -26, 12, 'rgba(255,235,144,.72)');
    b.box(-3.5, -27, 7, 3, 1, '#fff', ink, 0.7);

    // Aft engine hatch and lifebuoy.
    b.box(-11, 14, 22, 28, 3, iron, ink, 1.4);
    for (var v = 18; v <= 39; v += 3) b.line([-8, v, 8, v], ink, 1.6);
    lifeRing(b, 0, 33);
    b.box(-9, 47, 18, 4, 1.5, ink);
    b.line([-6, 48, 6, 48], '#8aa5b3', 1.2);

    // Raised wheelhouse with a wraparound amber windscreen.
    b.box(-15, -12, 32, 34, 5, '#162d41');
    b.path([-16, 14, -16, -10, -10, -18, 10, -18, 16, -10, 16, 14, 12, 18, -12, 18], white, ink, 1.7);
    b.path([-14, -5, -14, -10, -9, -16, 9, -16, 14, -10, 14, -5], '#ffbd4f', ink, 1.4);
    b.line([-11, -11, -8, -14, 8, -14, 11, -11], '#fff0a0', 2);
    for (var k = -1; k <= 1; k++) b.line([k * 8, -16, k * 9, -7], ink, 1.6);
    b.box(-14, -9, 28, 23, 4, '#accbd4', ink, 1.5);
    b.box(-14, -11, 28, 22, 4, white, ink, 1.4);
    b.box(-11, -8, 22, 16, 2.5, b.shade(-8, 16, paint.plow), ink, 1);
    b.line([-5, 0, 5, 0], white, 4);
    b.line([0, -5, 0, 5], white, 4);
    b.oval(-16, -4, 2, 2.6, '#ff493b', ink);
    b.oval(16, -4, 2, 2.6, '#5dffd7', ink);
    b.light(-16, -4, 6, '#ff522bcc');
    b.light(16, -4, 6, '#50ffbdd9');

    // Mast, rotating radar and strobing blue beacon.
    b.line([-10, 19, 0, 12, 10, 19], ink, 2.5);
    b.line([-10, 19, 0, 12, 10, 19], '#afc2c8', 1);
    ctx.translate(0, 13);
    ctx.rotate(t * 1.8);
    b.box(-9, -1.6, 18, 3.2, 1.2, ice, ink, 1.1);
    b.oval(0, 0, 3, 3, '#35caff', ink, 1.3);
    b.light(0, 0, 5 + 6 * Math.pow(Math.cos(t * 4.5), 6), '#70deff');
    b.oval(0, 0, 1.2, 1.2, '#fff');
    ctx.restore();
  };
}());

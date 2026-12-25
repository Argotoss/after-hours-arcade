(function () {
  'use strict';

  var ink = '#162d39', dark = '#254554', steel = '#658998', silver = '#bcd8d7';
  var cream = '#fff0c8', white = '#fffbea', gold = '#ffbd49', brass = '#c77a29';
  var coral = '#ed603c', red = '#aa3428', teal = '#38b5a8', jade = '#16787b';
  var tau = 2 * Math.PI, paths = Object.create(null);

  window.PatentParts = function (ctx, type, t, hit) {
    var c = ctx, h = Math.min(1, Math.max(0, hit || 0));
    var phase = t * 2.8, kick = Math.sin(h * Math.PI * 0.6);

    // Keep the host canvas's current path intact across the draw.
    function paint(p, fill, w, edge) {
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (w) { c.strokeStyle = edge || ink; c.lineWidth = w; c.stroke(p); }
      return p;
    }
    function shape(d, fill, w, edge) {
      var p = paths[d] || (paths[d] = new Path2D(d));
      return paint(p, fill, w, edge);
    }
    function box(x, y, b, a, r, fill, w, edge) {
      var p = new Path2D();
      r = Math.min(r, b / 2, a / 2);
      p.moveTo(x + r, y);
      p.arcTo(x + b, y, x + b, y + a, r);
      p.arcTo(x + b, y + a, x, y + a, r);
      p.arcTo(x, y + a, x, y, r);
      p.arcTo(x, y, x + b, y, r);
      p.closePath();
      return paint(p, fill, w, edge);
    }
    function dot(x, y, r, fill, w, edge) {
      var p = new Path2D();
      p.arc(x, y, r, 0, tau);
      paint(p, fill, w, edge);
    }
    function line(x, y, u, v, color, w) {
      var p = new Path2D();
      p.moveTo(x, y); p.lineTo(u, v);
      paint(p, null, w, color);
    }
    function band(y, a, top, mid, bottom) {
      var g = c.createLinearGradient(0, y, 0, y + a);
      g.addColorStop(0, top); g.addColorStop(0.52, mid); g.addColorStop(1, bottom);
      return g;
    }
    function bolt(x, y, r) {
      dot(x, y, r, cream, 1.6);
      line(x - r * 0.46, y + r * 0.46, x + r * 0.46, y - r * 0.46, steel, 1.2);
    }
    function wheel(x, y, r, a) {
      c.save(); c.translate(x, y);
      dot(0, 0, r, band(-r, r * 2, cream, gold, brass), 2.5);
      dot(0, 0, r * 0.68, dark, 1.5);
      c.rotate(a);
      for (var i = 0; i < 3; i++) {
        line(0, 0, 0, -r * 0.71, gold, r * 0.3);
        c.rotate(tau / 3);
      }
      bolt(0, 0, r * 0.31);
      c.restore();
    }
    function foot(x, y, b, color) {
      box(x + 4, y + 6, b - 8, 8, 3, dark, 2.8);
      box(x, y, b, 11, 4, color || teal, 3);
      line(x + 6, y + 2.6, x + b - 6, y + 2.6, cream, 1.6);
      bolt(x + 6, y + 6, 2.2); bolt(x + b - 6, y + 6, 2.2);
    }

    function belt() {
      foot(-34, 17, 52);
      box(-27, 4, 38, 17, 4, jade, 3);
      for (var i = -20; i < 10; i += 8) line(i, 12, i - 2, 17, ink, 3);
      var track = box(-44, -21, 86, 36, 18, dark, 3.5);
      c.save();
      c.clip(track);
      var travel = (t * 19 - h * 22) % 10;
      for (i = -62; i < 60; i += 10) {
        line(i + travel, -21, i + travel + 2, -15, silver, 4);
        line(i - travel, 15, i - travel - 2, 9, steel, 4);
      }
      c.restore();
      box(-39, -16, 76, 26, 13, band(-16, 26, cream, coral, red), 2.6);
      wheel(-26, -3, 10.4, t * 1.9 - h * 2.2);
      wheel(24, -3, 10.4, t * 1.9 - h * 2.2);
      box(-13, -10, 24, 14, 6, red, 1.7);
      shape('M-8 -7L-4 -3L-8 1M0 -7L4 -3L0 1', null, 3, cream);
      for (i = 0; i < 3; i++) {
        var dx = ((t * 19 + i * 22 - h * 22) % 66 + 66) % 66 - 33;
        var rise = Math.min(1, (33 - Math.abs(dx)) / 5);
        if (rise > 0.06) box(dx - 5, -20 - 5 * rise, 10, 6 * rise, 2, gold, 1.8 * rise);
      }
    }

    function lift() {
      var top = -20 - 15 * kick + 1.8 * Math.cos(phase);
      var pitch = (21 - top) / 4;
      box(-8, top, 16, 25 - top, 4, steel, 3);
      line(-4, top + 5, -4, 20, silver, 3);
      box(-12, 6, 24, 19, 3, jade, 3);
      line(-8, 10, -8, 20, teal, 3);
      for (var i = 0; i < 4; i++) {
        var y = top + pitch * i;
        line(-18, y, 18, y + pitch / 2, ink, 8);
        line(-18, y, 18, y + pitch / 2, brass, 4.1);
      }
      for (i = 0; i < 4; i++) {
        y = top + pitch * i + pitch / 2;
        line(18, y, -18, y + pitch / 2, ink, 8.6);
        line(18, y, -18, y + pitch / 2, gold, 4.6);
        line(-13, y + pitch * 0.41 - 1, -3, y + pitch * 0.28 - 1, cream, 1.6);
      }
      foot(-31, 22, 53, teal);
      box(-24, top - 3, 48, 9, 3, red, 3);
      box(-34, top - 9, 68, 11, 4, coral, 3.2);
      line(-29, top - 6, 29, top - 6, cream, 2);
      for (i = -22; i <= 22; i += 11) line(i, top - 2, i + 3, top, red, 2);
      for (i = -1; i <= 1; i += 2) {
        line(i * 29, 12, i * 29, 3 - 10 * h, jade, 2.5);
        line(i * 35, 7, i * 35, 2 - 5 * h, gold, 2.5);
      }
    }

    function fan() {
      foot(-37, 22, 49, coral);
      box(-24, 6, 20, 19, 4, steel, 3);
      bolt(-14, 19, 3);
      box(-39, -19, 62, 30, 8, band(-19, 30, cream, teal, jade), 3);
      box(16, -22, 9, 36, 4, gold, 2.8);
      line(19, -17, 19, -11, cream, 2);
      dot(-15, -5, 28, band(-33, 56, cream, teal, jade), 3.2);
      dot(-15, -5, 22.5, dark, 2.5);
      c.save(); c.translate(-15, -5); c.rotate(t * 3.6 - 4.6 * h);
      for (var i = 0; i < 4; i++) {
        shape('M-3 -3Q-11 -19 0 -20Q10 -21 12 -14Q13 -10 3 -5L2 -2Z',
          band(-20, 17, white, cream, gold), 1.8);
        shape('M-3 -16Q1 -20 7 -16', null, 2, white);
        c.rotate(Math.PI / 2);
      }
      dot(0, 0, 7, coral, 2.2); bolt(0, 0, 3);
      c.restore();
      for (i = 0; i < 4; i++) {
        var a = Math.PI / 4 + i * Math.PI / 2;
        bolt(-15 + 25 * Math.cos(a), -5 + 25 * Math.sin(a), 1.9);
      }
      c.save(); c.translate(1.3 * Math.sin(t * 7), 0);
      var air = 'M29 -15H37C47 -15 45 -26 39 -24Q36 -23 37 -20M29 6H37C46 6 44 16 38 14';
      shape(air, null, 4.6 + h * 1.6, ink);
      shape(air, null, 2.2 + h * 1.3, h > 0.3 ? white : '#9feee1');
      shape('M29 -10L35 -5L29 0M38 -10L44 -5L38 0', null, 5.3, ink);
      shape('M29 -10L35 -5L29 0M38 -10L44 -5L38 0', null, 2.3, gold);
      c.restore();
    }

    function press() {
      var reach = 14 + 14 * kick + 1.5 * Math.sin(phase);
      foot(-40, 20, 54, teal);
      box(-34, -22, 22, 47, 5, jade, 3);
      box(-42, -16, 45, 28, 8, band(-16, 28, cream, teal, jade), 3);
      box(-15, -10, reach + 18, 15, 2, band(-10, 15, silver, white, steel), 2.5);
      box(-13, -17, 11, 29, 3, band(-17, 29, cream, gold, brass), 3);
      wheel(-28, -2, 11, phase - h * 3.2);
      box(-33, -29, 14, 10, 3, gold, 2.8);
      box(-36, -34, 20, 9, 4, coral, 2.8);
      line(-32, -31, -27, -31, cream, 2);
      c.save(); c.translate(reach, -3);
      shape('M-9 -6C1 -6 -4 -21 5 -21H8V21H5C-4 21 1 6 -9 6Z',
        band(-20, 40, cream, gold, brass), 3);
      box(3, -26, 10, 52, 4, coral, 3);
      box(11, -23, 6, 46, 2, red, 2.6);
      line(6, -21, 6, -10, cream, 2);
      line(6, 0, 6, 18, '#ff9972', 1.8);
      c.restore();
      if (h > 0.1) {
        c.save(); c.globalAlpha *= h;
        shape('M32 -34L34 -41M39 -32L44 -36M24 -34L21 -39', null, 3, coral);
        c.restore();
      }
    }

    function outlet(hot) {
      var trim = hot ? gold : silver;
      var shell = hot ? coral : teal;
      box(9, -15, 25, 23, 4, band(-15, 23, cream, trim, steel), 3);
      box(26, -19, 9, 31, 3, shell, 2.8);
      line(29, -15, 29, -9, white, 2);
      for (var i = 0; i < 3; i++) {
        var y = -12 + i * 8 + Math.cos(phase * 2 + i) * 1.4;
        var x = 43 + 2 * h - i % 2 * 3 + Math.sin(t * 5 + i) * 1.8;
        line(39, y, x, y, ink, 4.4);
        line(39, y, x, y, hot ? gold : '#9ee8ff', 2.1);
      }
    }

    function heater() {
      foot(-37, 22, 56, coral);
      outlet(true);
      box(-41, -21, 60, 46, 10, band(-21, 46, gold, coral, red), 3.2);
      box(-35, -16, 48, 34, 8, dark, 2.7);
      box(-31, -13, 40, 27, 6, '#522c31', 1.8);
      for (var i = -29; i < 10; i += 9) {
        dot(i, 10, 3, Math.sin(phase + i) > 0 ? coral : gold, 1.5);
      }
      c.save(); c.translate(-11, 12);
      c.scale(1 + h * 0.1, 0.94 + Math.sin(phase * 2.6) * 0.04 + 0.17 * h);
      c.rotate(Math.sin(phase * 1.5) * 0.055);
      shape('M-3 0C-17 0 -21 -13 -14 -26Q-13 -21 -8 -19C-12 -32 3 -36 -2 -51C12 -41 4 -29 12 -23Q16 -28 15 -32C26 -17 17 -1 6 0Z',
        band(-49, 48, '#ff9561', coral, red), 3);
      shape('M-2 0C-12 -1 -13 -10 -10 -16L-6 -11C-5 -19 3 -23 2 -32C16 -15 12 -2 4 0Z',
        band(-32, 32, gold, '#ffcb41', cream), 1.4, red);
      shape('M-3 -1Q-6 -7 2 -14Q1 -10 5 -6Q7 -1 1 0Z', white);
      c.restore();
      box(-35, 11, 48, 10, 4, brass, 2.6);
      for (i = -28; i < 11; i += 8) line(i, 14, i - 1, 17, ink, 2.8);
      for (i = 0; i < 3; i++) {
        var f = (t * 0.8 + i / 3) % 1;
        dot(i === 1 ? 7 : -31 + i * 2, -24 - f * 15, 2.7 - 1.9 * f, gold, 1.3);
      }
    }

    function snowflake(x, y, r, a) {
      c.save(); c.translate(x, y); c.rotate(a);
      for (var i = 0; i < 6; i++) {
        line(0, 0, 0, -r, white, r * 0.17);
        line(0, -r * 0.57, -r * 0.27, -r * 0.76, white, r * 0.14);
        line(0, -r * 0.57, r * 0.27, -r * 0.76, white, r * 0.14);
        c.rotate(tau / 6);
      }
      dot(0, 0, r * 0.2, '#acebfa', 1.6, white);
      c.restore();
    }

    function cooler() {
      foot(-35, 22, 53, steel);
      outlet(false);
      box(-41, -29, 61, 55, 10, band(-29, 55, silver, teal, jade), 3.2);
      box(-36, -22, 50, 42, 8, dark, 2.6);
      c.save(); c.translate(-11, -1.5);
      c.rotate(-0.15 + Math.sin(phase) * 0.055 - h * 0.32);
      shape('M-20 -13L-11 -20H13L20 -13V12L12 20H-14L-20 13Z',
        band(-20, 40, '#dbfbff', '#69d1ea', '#2480ac'), 2.4);
      shape('M-20 -13H12L20 -13M12 -13V12L20 12M12 12L12 20M12 -13L13 -20M-20 13L-13 12H12',
        null, 1.5, '#3089ac');
      shape('M-15 -15L-10 -18H5M-17 -9V0', null, 2.3, white);
      snowflake(-3, 0, 12 + 1.3 * h, t * 0.22 - h * 0.8);
      c.restore();
      shape('M-42 -24Q-43 -34 -33 -34Q-26 -41 -17 -35Q-8 -41 0 -35Q12 -37 18 -31Q24 -21 14 -22H10L7 -12Q6 -8 3 -13L1 -23Q-6 -20 -10 -24Q-17 -21 -23 -24L-26 -17Q-28 -13 -30 -18L-31 -23Q-39 -19 -42 -24Z',
        band(-37, 24, white, '#dcfbff', '#7ed3ea'), 2.6);
      line(-35, -30, -28, -32, white, 2.8);
      bolt(-35, 20, 2.6); bolt(14, 20, 2.6);
      c.save(); c.translate(29, -31); c.rotate(t * 0.5);
      shape('M0 -9L2 -2L7 0L2 2L0 9L-2 2L-7 0L-2 -2Z', white, 1.8);
      c.restore();
    }

    function bell() {
      var swing = Math.sin(t * 26 + h * 5) * h;
      foot(-39, 23, 58, teal);
      box(-36, 16, 55, 10, 4, coral, 3);
      box(-14, -4, 12, 24, 4, brass, 2.5);
      c.save(); c.translate(-8, 8); c.rotate(0.13 * swing);
      dot(0, -36, 6, gold, 2.7);
      dot(-1.5, -38, 1.8, white);
      shape('M-29 -1C-18 -9 -26 -30 -5 -33Q0 -35 5 -33C26 -30 18 -9 29 -1V3H-29Z',
        band(-33, 37, '#ffed99', gold, brass), 3.1);
      shape('M8 -29C20 -20 13 -9 24 -2L10 -2Q17 -17 8 -29Z', '#d48526');
      shape('M-17 -12Q-16 -23 -9 -26', null, 4.5, white);
      dot(-17.7, -6.5, 2, cream);
      box(-32, -3, 64, 9, 4, band(-3, 9, cream, gold, brass), 3);
      line(-25, 0, 14, 0, cream, 1.7);
      c.restore();
      line(12, 20, 31 - h * 10, -8 + 4 * swing, ink, 6);
      line(12, 20, 31 - h * 10, -8 + 4 * swing, silver, 2.4);
      dot(31 - h * 10, -8 + 4 * swing, 7.8, coral, 2.8);
      dot(29 - h * 10, -11 + 4 * swing, 2.3, cream);
      bolt(12, 20, 3.6);
      c.save(); c.translate(1.6 * Math.sin(phase * 2), 0);
      shape('M21 -18Q25 -26 18 -31M29 -16Q36 -28 24 -37M-34 -15Q-38 -23 -33 -28M-41 -12Q-48 -25 -39 -34',
        null, 2.7 + h * 1.2, ink);
      c.restore();
    }

    function ramp() {
      foot(-34, 24, 55, teal);
      shape('M-28 25L19 -15H27L16 25H6L13 5L-12 25Z',
        band(-12, 38, cream, gold, brass), 3);
      shape('M-20 23L17 -5L11 21', null, 2, cream);
      bolt(12, 20, 2.8);
      c.save(); c.translate(-1, -4); c.rotate(-0.57 - 0.045 * kick);
      box(-44, -7, 88, 20, 8, band(-7, 20, silver, teal, jade), 3.2);
      box(-41, -4, 82, 13, 6, dark, 1.8);
      for (var i = 0; i < 5; i++) {
        var x = i * 16 - 32;
        dot(x, 2.5, 5.2, i % 2 ? silver : gold, 1.6);
        c.save(); c.translate(x, 2.5); c.rotate(t * 3 - 3 * h);
        line(-2.2, 0, 2.2, 0, dark, 2);
        c.restore();
      }
      box(-45, -13, 90, 8, 3, coral, 2.8);
      line(-41, -10.6, 40, -10.6, cream, 1.4);
      for (i = 0; i < 4; i++) {
        x = ((t * 15 + i * 20 - h * 20) % 80 + 80) % 80 - 40;
        line(x, -8, x + 2, -10, red, 2);
      }
      c.restore();
      c.save(); c.translate(3 * kick, -2 * kick);
      shape('M-34 -11Q-27 -20 -17 -22L-20 -27L-5 -25L-12 -12L-14 -17Q-24 -16 -34 -11Z', gold, 2.4);
      line(-23, -19, -17, -21, cream, 1.4);
      c.restore();
    }

    function chute() {
      foot(-39, 23, 50, gold);
      box(-32, -25, 14, 51, 4, jade, 3);
      line(-28, -10, -28, 17, teal, 3.4);
      line(-25, 22, -9, 3, ink, 10);
      line(-25, 22, -9, 3, gold, 4);
      bolt(-25, 19, 3.5);
      shape('M-40 -26L-25 -35C-6 -6 5 1 36 4L34 21Q-13 22 -40 -26Z',
        band(-30, 52, '#fff0b7', gold, brass), 3.2);
      shape('M-35 -28Q-11 12 34 10', null, 4, cream);
      shape('M-41 -23Q-13 23 34 17L34 23Q-16 29 -44 -18Z',
        band(-23, 46, silver, teal, jade), 2.8);
      c.save();
      var f = ((t * 0.52 - h * 0.58) % 1 + 1) % 1;
      var x = -29 + 47 * f + 12 * f * f;
      var y = -29 + 60 * f - 27 * f * f;
      c.translate(x, y); c.rotate(t * 3.3 - h * 3.8);
      dot(0, 0, 8.3, coral, 2.6);
      shape('M-5 -2Q-4 -5 0 -5', null, 2.3, cream);
      dot(3, 3, 1.7, red);
      c.restore();
      shape('M-43 -27L-25 -39Q-20 -41 -18 -36L-16 -32L-39 -17L-44 -21Q-47 -25 -43 -27Z',
        band(-39, 19, cream, teal, jade), 3);
      line(-40, -25, -24, -35, cream, 2);
      shape('M32 2Q33 -1 37 0L42 1L39 23Q38 26 34 25L29 24Z',
        band(0, 25, cream, teal, jade), 3);
      line(36, 4, 35, 10, cream, 2);
    }

    function magnet() {
      var vibration = Math.sin(t * 25) * h;
      c.save(); c.translate(-6 + 2 * h, 5 - 2 * h);
      c.rotate(Math.PI / 4 + vibration * 0.046);
      shape('M-28 -29V4C-28 42 28 42 28 4V-29H10V4C10 18 -10 18 -10 4V-29Z',
        band(-18, 49, '#ff926b', coral, red), 3.6);
      shape('M-23 -7V5Q-23 23 -6 26', null, 3.6, '#ffb68a');
      shape('M-17 16Q-13 21 -7 22', null, 1.8, cream);
      shape('M23 -8V4Q23 19 10 24', null, 2.6, red);
      for (var i = -1; i <= 1; i += 2) {
        var x = i * 19;
        box(x - 9, -32, 18, 17, 3, band(-32, 17, white, silver, steel), 3);
        line(x - 5, -28, x + 4, -28, white, 2.3);
        box(x - 11, -18, 22, 7, 2.5, gold, 2.5);
        line(x - 7, -15.5, x + 2, -15.5, cream, 1.5);
        bolt(x, 0, 3.3);
        c.save(); c.translate(x, -34); c.scale(i, 1);
        c.scale(1, 0.83 + h * 0.17 + Math.cos(phase * 2) * 0.08);
        shape('M-5 -4L-1 -11L0 -8L6 -11L2 -3L1 -6Z', gold, 1.9);
        c.restore();
      }
      c.restore();
      c.save();
      c.translate(18 + 10 * h + Math.sin(phase), -19 - 10 * h + Math.cos(phase));
      c.rotate(0.7 + 0.18 * Math.sin(phase));
      shape('M-3 -8H3V5L0 9L-3 5Z', silver, 2);
      box(-6, -9, 12, 5, 2, cream, 2.1);
      c.restore();
    }

    c.save();
    try {
      c.setLineDash([]);
      c.lineJoin = 'round';
      c.lineCap = 'round';
      switch (type) {
        case 'belt': belt(); break;
        case 'lift': lift(); break;
        case 'fan': fan(); break;
        case 'press': press(); break;
        case 'heater': heater(); break;
        case 'cooler': cooler(); break;
        case 'bell': bell(); break;
        case 'ramp': ramp(); break;
        case 'chute': chute(); break;
        case 'magnet': magnet(); break;
      }
    } finally { c.restore(); }
  };
}());

(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var toothProfile = [-.28, -.16, .16, .28];
  var bays = [[196, 184, 0], [714, 316, Math.PI], [505, 13, 0], [392, 487, Math.PI]];
  var dials = [[825, 75], [375, 275], [75, 425]];
  var back, glass;

  function disc(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }

  function ring(c, x, y, r, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.stroke();
  }

  function stroke(c, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function halo(c, x, y, r, color) {
    var light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = light;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  function slot(c, x, y, w, h, r, color) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.fillStyle = color;
    c.fill();
  }

  function pipe(c, points, width) {
    // All the coats follow the same bent tube, from the channel to the glint.
    var coats = [[3, 1.65, '#0f2833'], [1, 1.23, '#0b222d'], [0, 1, '#1c3e49'],
                 [-1, .61, '#234954'], [-2, .15, '#305761']];
    coats.forEach(function (coat) {
      var d = coat[0] * width / 10;
      c.beginPath();
      c.moveTo(points[0] + d, points[1] + d);
      for (var i = 2; i < points.length - 2; i += 2) {
        c.arcTo(points[i] + d, points[i + 1] + d,
                points[i + 2] + d, points[i + 3] + d, width * 1.45);
      }
      c.lineTo(points[i] + d, points[i + 1] + d);
      stroke(c, coat[2], width * coat[1]);
    });
    for (var j = 0; j < points.length - 2; j += 2) {
      var dx = points[j + 2] - points[j], dy = points[j + 3] - points[j + 1];
      if (Math.abs(dx) + Math.abs(dy) < width * 5) continue;
      c.save();
      c.translate(points[j] + dx * .5, points[j + 1] + dy * .5);
      if (dy) c.rotate(Math.PI / 2);
      c.scale(width / 10, width / 10);
      slot(c, -6, -7, 12, 15, 2, '#0c252f');
      slot(c, -4.5, -7, 9, 13, 1.5, '#354b4a');
      c.fillStyle = '#52605a';
      c.fillRect(-4, -5, 8, 2);
      c.fillStyle = '#1a343b';
      c.fillRect(-.7, -7, 1.4, 13);
      c.restore();
    }
  }

  function wires(c, x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    for (var i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(25, 82 + 17 * i, 166, 68 + 12 * i, 202, -12);
      stroke(c, '#0a212b', 5);
      stroke(c, i === 1 ? '#334847' : '#1c3b46', 2);
    }
    c.restore();
  }

  function vent(c, x, y) {
    slot(c, x, y + 1, 58, 24, 5, '#2a4b54');
    slot(c, x, y, 58, 24, 5, '#0e2833');
    for (var i = 0; i < 4; i++) {
      slot(c, x + 4, y + 3 + i * 5, 50, 3, 1.5, '#1e404b');
      c.fillStyle = '#2c515a';
      c.fillRect(x + 6, y + 3 + i * 5, 46, 1);
    }
  }

  function chassis(c) {
    var paint = c.createLinearGradient(0, 0, 0, 500);
    paint.addColorStop(0, '#193a46');
    paint.addColorStop(.52, '#122d38');
    paint.addColorStop(1, '#102a35');
    c.fillStyle = paint;
    c.fillRect(0, 0, 900, 500);
    halo(c, 300, 65, 380, 'rgba(51,110,110,.21)');
    halo(c, 770, 425, 330, 'rgba(41,97,103,.18)');
    wires(c, 545, -8, 1);
    wires(c, 375, 508, -1);
    pipe(c, [-26, 78, 124, 78, 124, 23, 343, 23, 343, -20], 11);
    pipe(c, [-26, 91, 137, 91, 137, 36, 321, 36, 321, -20], 5);
    pipe(c, [197, 184, 197, 77, 375, 77, 375, 275], 7);
    pipe(c, [375, 275, 470, 275, 470, 378, 574, 378, 574, 530], 6);
    pipe(c, [449, -24, 449, 14, 524, 14, 524, 178, 825, 178, 825, 75, 923, 75], 10);
    pipe(c, [710, 316, 781, 316, 781, 422, 622, 422, 622, 522], 11);
    pipe(c, [924, 328, 795, 328, 795, 436, 637, 436, 637, 522], 5);
    pipe(c, [22, 526, 22, 295, 175, 295, 175, 184], 10);
    pipe(c, [75, 425, 75, 321, 225, 321, 225, 406, 391, 406, 391, 490], 6);
    vent(c, 21, 183);
    vent(c, 623, 78);
    vent(c, 821, 385);
    vent(c, 522, 284);
    bays.forEach(function (bay) {
      c.save();
      c.translate(bay[0], bay[1]);
      c.rotate(bay[2]);
      slot(c, -61, -39, 122, 80, 31, '#2d5058');
      slot(c, -61, -40, 122, 80, 31, '#0c242d');
      slot(c, -59, -38, 118, 76, 29, '#1e404b');
      slot(c, -55, -34, 110, 68, 26, '#0b222d');
      disc(c, 30, 23, 3.5, '#39494a');
      disc(c, 30, 23, 2.5, '#172e34');
      for (var i = -1; i <= 1; i += 2) {
        disc(c, 32, i * 30, 2, '#2e4a4b');
        disc(c, -48, i * 24, 1.7, '#456064');
      }
      c.restore();
    });
    dials.forEach(function (dial) {
      c.save();
      c.translate(dial[0], dial[1]);
      disc(c, 0, 2, 20, '#0a222c');
      disc(c, 0, 0, 19, '#3c504e');
      ring(c, 0, 0, 17.5, '#556057', 1);
      disc(c, 0, 0, 15.5, '#0b2530');
      disc(c, 0, 1, 14, '#193842');
      for (var j = -5; j <= 5; j++) {
        c.save();
        c.rotate(j * .415);
        c.fillStyle = j > 2 ? '#855d43' : '#517073';
        c.fillRect(-.7, -12.5, 1.4, j % 2 ? 3.5 : 2);
        c.restore();
      }
      disc(c, 0, 8, 2.8, '#0c2731');
      c.restore();
    });
  }

  function gear(c, x, teeth, angle, metal) {
    var r = teeth * 1.75;
    c.save();
    c.translate(x, 0);
    c.rotate(angle);
    c.beginPath();
    for (var i = 0; i < teeth; i++) {
      for (var j = 0; j < 4; j++) {
        var a = TAU * (i + toothProfile[j]) / teeth;
        var radius = r + (j === 0 || j === 3 ? -2 : 2);
        c.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      }
    }
    c.closePath();
    c.fillStyle = metal;
    c.fill();
    stroke(c, '#34515a', .8);
    disc(c, 0, 0, r - 6, '#0f2933');
    ring(c, 0, 0, r - 6, '#102631', 2);
    c.fillStyle = metal;
    for (var k = 0; k < 6; k++) {
      c.fillRect(-2, -r + 4, 4, r - 4);
      c.rotate(TAU / 6);
    }
    disc(c, 0, 0, 8, metal);
    ring(c, 0, 0, 6, '#39545a', 1);
    disc(c, 0, 0, 3.5, '#0d2731');
    c.restore();
  }

  function machinery(c, t, running) {
    bays.forEach(function (bay, i) {
      c.save();
      c.translate(bay[0], bay[1]);
      c.rotate(bay[2]);
      var turn = t * (i % 2 ? -.14 : .14) + i;
      gear(c, -19, 16, turn, '#20434e');
      // The pinion is half a tooth out of phase with the drive wheel.
      gear(c, 26.5, 10, Math.PI / 10 - turn * 16 / 10, '#354948');
      if (running) {
        halo(c, 30, 23, 26, 'rgba(230,151,64,.18)');
        disc(c, 30, 23, 1.8, '#af8454');
      }
      c.restore();
    });
    dials.forEach(function (dial, i) {
      c.save();
      c.translate(dial[0], dial[1]);
      if (running) {
        halo(c, 0, 8, 28, 'rgba(231,153,67,.23)');
        disc(c, 0, 8, 1.8, '#c59859');
      }
      c.rotate(running ? .78 + .19 * Math.sin(t * 3 + i) : -1.32);
      c.fillStyle = running ? '#ab8554' : '#726855';
      c.fillRect(-.75, -10.5, 1.5, 13.5);
      disc(c, 0, 0, 2.3, '#4d6260');
      c.restore();
    });
  }

  function reflections(c) {
    var sheen = c.createLinearGradient(-46, -26, 46, 26);
    sheen.addColorStop(0, 'rgba(110,176,178,.02)');
    sheen.addColorStop(.24, 'rgba(110,176,178,.09)');
    sheen.addColorStop(.25, 'rgba(110,176,178,0)');
    sheen.addColorStop(.31, 'rgba(110,176,178,0)');
    sheen.addColorStop(.32, 'rgba(110,176,178,.06)');
    sheen.addColorStop(.38, 'rgba(110,176,178,.06)');
    sheen.addColorStop(.39, 'rgba(110,176,178,0)');
    sheen.addColorStop(1, 'rgba(3,19,26,.17)');
    bays.forEach(function (bay) {
      c.save();
      c.translate(bay[0], bay[1]);
      slot(c, -55, -34, 110, 68, 26, sheen);
      c.restore();
    });
    dials.forEach(function (dial) {
      c.beginPath();
      c.arc(dial[0], dial[1], 13.5, 3.65, 4.85);
      stroke(c, 'rgba(145,203,195,.22)', 1.5);
    });
  }

  function grid(c) {
    reflections(c);
    var enamel = c.createLinearGradient(0, 0, 0, 100);
    enamel.addColorStop(0, 'rgba(69,130,135,.13)');
    enamel.addColorStop(.6, 'rgba(24,56,66,.08)');
    enamel.addColorStop(1, 'rgba(7,28,37,.17)');
    for (var y = 0; y < 500; y += 100) {
      for (var x = 0; x < 900; x += 100) {
        c.save();
        c.translate(x, y);
        c.fillStyle = enamel;
        c.fillRect(0, 0, 100, 100);
        c.fillStyle = 'rgba(89,157,161,.28)';
        c.fillRect(1, 1, 98, 1);
        c.fillRect(1, 2, 1, 97);
        c.strokeStyle = 'rgba(4,21,30,.76)';
        c.lineWidth = 1;
        c.strokeRect(.5, .5, 99, 99);
        for (var s = 7; s <= 93; s += 86) {
          disc(c, s, s + .7, 2.4, '#0a222c');
          disc(c, s, s, 1.7, '#345963');
          disc(c, s - .5, s - .6, .7, '#507276');
        }
        c.translate(50, 50);
        disc(c, 0, 1, 9, '#29505b');
        disc(c, 0, 0, 9, '#0f2832');
        disc(c, 0, 0, 6, '#244652');
        disc(c, 0, 0, 3.5, '#102832');
        c.fillStyle = '#305560';
        for (var k = 0; k < 4; k++) {
          c.fillRect(-.75, -14, 1.5, 3);
          c.rotate(Math.PI / 2);
        }
        c.restore();
      }
    }
    // Fine, fixed flecks of worn enamel. Never consume the game's RNG.
    var seed = 193;
    for (var n = 0; n < 2400; n++) {
      seed = seed * 16807 % 2147483647;
      c.fillStyle = n % 2 ? 'rgba(144,197,186,.07)' : 'rgba(4,17,26,.14)';
      c.fillRect(seed % 900, Math.floor(seed / 900) % 500, n % 19 ? 1 : 5, .8);
    }
    var shade = c.createRadialGradient(450, 250, 190, 450, 250, 544);
    shade.addColorStop(0, 'rgba(4,17,26,0)');
    shade.addColorStop(1, 'rgba(4,17,26,.36)');
    c.fillStyle = shade;
    c.fillRect(0, 0, 900, 500);
  }

  // Cache the stationary layers so only the mechanism between them turns.
  function layer(paint, scale) {
    var canvas = document.createElement('canvas');
    canvas.width = 900 * scale;
    canvas.height = 500 * scale;
    var c = canvas.getContext('2d');
    c.scale(scale, scale);
    paint(c);
    return canvas;
  }

  window.PatentScenery = function (ctx, t, running) {
    ctx.save();
    try {
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.shadowColor = 'transparent';
      if ('filter' in ctx) ctx.filter = 'none';
      ctx.imageSmoothingEnabled = true;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.rect(0, 0, 900, 500);
      ctx.clip();
      var scale = ctx.canvas.width > 900 ? 2 : 1;
      if (!back || back.width < 900 * scale) {
        back = layer(chassis, scale);
        glass = layer(grid, scale);
      }
      ctx.drawImage(back, 0, 0, 900, 500);
      machinery(ctx, t, running);
      ctx.drawImage(glass, 0, 0, 900, 500);
    } finally {
      ctx.beginPath();
      ctx.restore();
    }
  };
}());

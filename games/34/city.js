// Pigeon Post • The morning edition
(function () {
  'use strict';

  // The illustration is composed on an 800-unit-high sheet. Wider screens
  // reveal more of the town on either side of the valley.
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  let sheet;

  function random(seed) {
    return function () {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function box(g, color, x, y, w, h) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }

  function oval(g, color, x, y, rx, ry) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fillStyle = color;
    g.fill();
  }

  function poly(g, color, ...p) {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  }

  function line(g, color, size, ...p) {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.lineWidth = size;
    g.strokeStyle = color;
    g.stroke();
  }

  function shape(g, color, path) {
    g.fillStyle = color;
    g.fill(new Path2D(path));
  }

  function arch(g, color, x, y, w, h) {
    g.beginPath();
    g.arc(x, y + w / 2, w / 2, Math.PI, TAU);
    g.lineTo(x + w / 2, y + h);
    g.lineTo(x - w / 2, y + h);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  }

  function wash(g, x, y, rx, ry, stops) {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const color = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    stops.forEach(([at, tint]) => color.addColorStop(at, tint));
    box(g, color, -1, -1, 2, 2);
    g.restore();
  }

  // Long bases, wind-swept tips and a second cut of warm light underneath.
  function cloud(g, x, y, width, height, opacity, reverse) {
    g.save();
    g.translate(x + (reverse ? width : 0), y);
    g.scale((reverse ? -width : width) / 320, height / 84);
    g.globalAlpha = opacity;
    shape(g, '#fff9dc', 'M0 0 Q12 -6 44 -8 Q49 -21 71 -19 C77 -42 104 -51 122 -41 C138 -101 213 -97 224 -49 Q248 -53 255 -31 Q279 -32 287 -13 Q310 -10 320 -4 Q238 3 161 1 Z');
    shape(g, '#fbe8c7', 'M22 -3 Q59 -12 93 -10 Q106 -29 136 -24 Q151 -40 175 -31 C200 -54 232 -39 239 -20 Q266 -23 276 -10 L310 -4 Q194 4 22 -3Z');
    shape(g, '#fff8d8', 'M98 0 Q111 -8 146 -8 Q159 -20 180 -13 Q191 -21 208 -10 Q249 -9 263 -3 L222 0Z');
    oval(g, '#fff6d8', 83, 8, 67, 1.8);
    oval(g, '#fff6d8', 205, 13, 35, 1.1);
    oval(g, '#fff9df', 294, 5, 23, 1.2);
    g.restore();
  }

  function sky(g, w) {
    const blue = g.createLinearGradient(0, -20, 0, 640);
    blue.addColorStop(0, '#55c5db');
    blue.addColorStop(0.23, '#7ad7e3');
    blue.addColorStop(0.49, '#b9e8df');
    blue.addColorStop(0.74, '#ffeac1');
    blue.addColorStop(1, '#ffc296');
    box(g, blue, 0, -24, w, 825);

    const sun = w / 2 - Math.min(w * 0.211, 245);
    const r = clamp(w * 0.119, 46, 65);
    wash(g, sun, 267, r * 4.8, r * 4.4, [
      [0, '#fff3a7'], [0.28, '#fff3b7c9'], [0.59, '#ffe6ad54'], [1, '#fff0bd00']
    ]);
    oval(g, '#fff1aa42', sun, 267, r * 1.31, r * 1.31);
    oval(g, '#fff6c263', sun, 267, r * 1.12, r * 1.12);
    oval(g, '#fffbd5', sun, 267, r, r);
    oval(g, '#fffef0', sun, 265, r * 0.96, r * 0.96);

    const bank = Math.min(355, w * 0.52);
    cloud(g, -bank * 0.26, 201, bank, bank * 0.209, 0.88, false);
    cloud(g, w - bank * 0.68, 173, bank * 0.91, bank * 0.174, 0.83, true);
    cloud(g, sun - r * 1.93, 298, r * 2.46, 19, 0.92, false);
    cloud(g, w - bank * 0.92, 317, bank * 1.35, 64, 0.72, true);
    cloud(g, -85, 381, Math.min(390, w * 0.66), 48, 0.68, true);
    if (w > 800) {
      cloud(g, w / 2 - 135, 146, 174, 23, 0.62, false);
      cloud(g, sun - 335, 245, 163, 26, 0.64, true);
    }
    if (w > 1180) cloud(g, w / 2 + 189, 269, 247, 31, 0.57, false);
    oval(g, '#ffffe6ad', sun + r * 0.87, 313, r * 0.85, 1.45);
    oval(g, '#ffffe6a1', sun + r * 1.62, 318, r * 0.45, 0.9);
    oval(g, '#fff8d5a1', w * 0.6, 369, Math.min(w * 0.17, 127), 2.1);
  }

  function cypress(g, x, y, h, light, shade) {
    g.save();
    g.translate(x, y);
    g.scale(h / 70, h / 70);
    box(g, shade, -1.5, -12, 3, 13);
    shape(g, light, 'M0 -70 C-3 -68 -5 -57 -5 -49 C-10 -38 -11 -17 -7 -12 Q-3 -6 4 -9 C9 -11 11 -23 7 -39 Q6 -60 0 -70Z');
    shape(g, shade, 'M0 -65 Q7 -51 7 -37 C12 -19 8 -6 -3 -9 Q2 -18 0 -29 Q3 -40 0 -65Z');
    g.restore();
  }

  function bellTower(g, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    box(g, '#eab595', -21, -137, 42, 138);
    box(g, '#c88e83', 9, -137, 12, 138);
    box(g, '#f6d5aa', -21, -132, 4, 133);
    for (const top of [-136, -98, -57]) {
      box(g, '#ca8d7b', -23, top, 46, 6);
      box(g, '#ffe0ad', -24, top - 2, 48, 4);
    }
    for (const cx of [-12, 0, 15]) {
      arch(g, '#f9d6a5', cx, -126, 9, 25);
      arch(g, '#998584', cx + 0.5, -124, 6, 23);
    }
    oval(g, '#cb8979', -6, -77, 12, 12);
    oval(g, '#ffebbf', -6, -77, 10, 10);
    line(g, '#987c73', 1.7, -10, -80, -6, -77, -3, -84);
    arch(g, '#bb877b', -6, -43, 7, 22);
    box(g, '#ebbc98', -18, -147, 36, 10);
    poly(g, '#c37867', -24, -144, 0, -185, 24, -144);
    poly(g, '#e89970', -24, -144, 0, -185, 6, -144);
    line(g, '#ad796c', 1.6, 0, -182, 0, -199);
    oval(g, '#c58c69', 0, -190, 3.2, 3.2);
    g.restore();
  }

  function cupola(g, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    // Lantern, copper shell and curved gold ribs.
    line(g, '#a67b64', 1.8, 0, -104, 0, -82);
    oval(g, '#eaa15f', 0, -97, 3.4, 3.4);
    box(g, '#ffe0a6', -8, -79, 16, 23);
    box(g, '#c49179', 3, -79, 5, 22);
    arch(g, '#789994', -2, -76, 5, 13);
    arch(g, '#609b9a', 0, -89, 17, 10);
    box(g, '#f7cb8f', -11, -81, 22, 3);
    box(g, '#ce966b', -12, -62, 24, 5);
    shape(g, '#6daba8', 'M-48 0 C-47 -40 -22 -50 -10 -60 L10 -60 C22 -50 47 -40 48 0Z');
    shape(g, '#9fc6b5', 'M-47 -3 Q-45 -38 -9 -59 L-4 -59 Q-25 -37 -24 -2Z');
    shape(g, '#528d93', 'M5 -59 Q44 -40 48 0 L21 0 Q23 -37 5 -59Z');
    for (const i of [-2, -1, 0, 1, 2]) {
      g.beginPath();
      g.moveTo(i * 4, -59);
      g.bezierCurveTo(i * 11, -45, i * 19, -36, i * 20, -1);
      g.lineWidth = 1.65;
      g.strokeStyle = '#f9d396';
      g.stroke();
    }
    box(g, '#e6ae75', -50, -5, 100, 8);
    box(g, '#ffe4a9', -51, -5, 102, 3);
    g.restore();
  }

  function basilica(g, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    cupola(g, 0, -122, 1);
    box(g, '#ffdbab', -45, -120, 90, 68);
    box(g, '#d7a08a', 16, -120, 29, 68);
    for (let i = -3; i <= 3; i++) {
      const cx = i * 12.5;
      arch(g, '#edb880', cx, -114, 9, 26);
      arch(g, '#928986', cx, -112, 6, 24);
      box(g, '#fff0bb', cx - 6, -114, 2, 28);
    }
    box(g, '#e9ac7e', -51, -86, 102, 6);
    box(g, '#ffe4b2', -52, -87, 104, 3);
    box(g, '#efbc94', -86, -62, 172, 65);
    for (const sign of [-1, 1]) {
      const cx = sign * 67;
      cupola(g, cx, -88, 0.31);
      box(g, '#f9d29d', cx - 14, -87, 28, 91);
      box(g, '#d29784', cx + 6, -87, 8, 91);
      arch(g, '#a8887d', cx - 3, -80, 10, 18);
      box(g, '#ffebb6', cx - 17, -61, 34, 5);
      box(g, '#e8a579', cx - 16, -56, 32, 3);
      arch(g, '#c38c79', cx - 3, -44, 9, 17);
    }
    box(g, '#ffe2b3', -49, -55, 98, 56);
    poly(g, '#c88775', -56, -54, 0, -85, 56, -54);
    poly(g, '#ffebb9', -56, -58, 0, -87, 56, -58);
    poly(g, '#edb286', -40, -62, 0, -81, 40, -62);
    oval(g, '#fff0be', 0, -70, 6, 6);
    oval(g, '#9f8d82', 0, -70, 4, 4);
    for (let i = -2; i <= 2; i++) {
      arch(g, '#bd897b', i * 19, -43, 13, 45);
      box(g, '#f8ca98', i * 19 - 9, -50, 3, 52);
    }
    g.restore();
  }

  function distance(g, w) {
    const rnd = random(107);
    const mid = w / 2;
    const size = clamp(w / 550, 0.69, 1.1);
    const hill = (x, n) => 419 + n * 38 + 18 * Math.sin(x / 113 + n * 3)
      + 7 * Math.cos(x / 49 + n) + 12 * Math.sin(x / 240 + 1) + 4 * Math.cos(x / 23);
    for (let n = 0; n < 3; n++) {
      g.beginPath();
      g.moveTo(-2, 801);
      for (let x = -2; x < w + 9; x += 8) g.lineTo(x, hill(x, n));
      g.lineTo(w + 9, 801);
      g.fillStyle = ['#c5dacf', '#abd0c8', '#95beba'][n];
      g.fill();
      for (let x = -5; x < w; x += 5 + rnd() * 9) {
        const y = hill(x, n) + rnd() * 22;
        const width = 4 + rnd() * 13;
        const h = 4 + rnd() * 13;
        box(g, rnd() < 0.5 ? '#ffe4b9' : '#f5cbac', x, y - h, width, h);
        box(g, '#dba68d', x + width * 0.68, y - h, width * 0.32, h);
        box(g, '#de997c', x - 1, y - h, width + 2, 2);
        if (rnd() < 0.34) cypress(g, x, y + 4, 11 + rnd() * 19, '#80b3a5', '#77a5a1');
      }
    }
    bellTower(g, mid - Math.min(w * 0.347, 427), 510, size * 0.94);
    const dome = mid + Math.min(w * 0.303, 343);
    basilica(g, dome, 503, size);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        cypress(g, dome + side * (78 * size + k * 11), 508 + rnd() * 8,
          33 + rnd() * 49, '#7aa99b', '#649794');
      }
    }
    // A ribbon of densely packed little sunlit houses below the landmarks.
    box(g, '#edbb9c', 0, 600, w, 201);
    for (let row = 0; row < 3; row++) {
      for (let x = -14; x < w;) {
        const width = 15 + rnd() * 27;
        const y = 486 + 27 * row + Math.sin(x / 81 + row) * 11 + rnd() * 27;
        box(g, ['#ffe2b0', '#fad1a4', '#f7bea0', '#f4d9b8'][Math.floor(rnd() * 4)], x, y, width + 1, 88);
        box(g, '#d99c8b', x + width * 0.74, y, width * 0.26, 88);
        poly(g, '#df8c71', x - 2, y, x + width * 0.23, y - 8, x + width - 6, y - 8, x + width + 2, y);
        box(g, '#ffd49b', x - 1, y, width + 2, 1.8);
        if (rnd() < 0.5) box(g, '#d28c75', x + 5, y - 13, 3, 8);
        for (let k = 5; k < width * 0.72; k += 7) {
          box(g, '#b08d80', x + k, y + 5, 2.8, 5);
          box(g, '#ba9180', x + k, y + 16, 2.8, 5);
        }
        x += width;
      }
    }
    g.globalCompositeOperation = 'source-atop';
    box(g, '#fff1cf2b', 0, 220, w, 581);
    wash(g, mid, 474, Math.min(w * 0.43, 360), 245, [[0, '#fff0cd99'], [1, '#ffefc900']]);
    g.globalCompositeOperation = 'source-over';
  }

  // Plaster, shaded return, roof tiles, eaves, shutters.
  const colors = [
    ['#ffd292', '#e39371', '#de7050', '#aa5550', '#548b89'],
    ['#f69d7d', '#cb7270', '#c85a46', '#934e50', '#6b777b'],
    ['#ffe3b4', '#eca983', '#ea8158', '#b4604c', '#45898b'],
    ['#fac388', '#d7856f', '#cb604a', '#a24f49', '#437f80'],
    ['#f8b19a', '#da8177', '#dc6848', '#994c49', '#557f81'],
    ['#fbe1bc', '#db9a85', '#cc624c', '#a85450', '#629790']
  ];

  function chimney(g, x, y, h, pal, pair) {
    const top = y - h;
    box(g, pal[0], x, top, 13, h);
    box(g, pal[1], x + 8, top, 5, h);
    box(g, pal[3], x - 2, top - 2, 17, 4);
    box(g, '#ffd69e', x - 2, top - 3, 12, 2);
    for (let i = 0; i < (pair ? 2 : 1); i++) {
      box(g, pal[2], x + i * 7 + 1, top - 10, 5, 8);
      box(g, pal[3], x + i * 7, top - 11, 7, 2);
    }
  }

  function windowBay(g, x, y, pal, shutters, balcony, flowers) {
    if (!shutters) {
      arch(g, '#ffebc1', x, y - 11, 20, 12);
      arch(g, '#80a19c', x, y - 8, 15, 9);
      line(g, '#ffebc1', 1.2, x - 5, y - 6, x, y - 1, x + 5, y - 6);
      box(g, '#ffebc1', x - 0.6, y - 8, 1.2, 8);
    }
    box(g, '#ae605336', x - 9, y - 1, 21, 33);
    box(g, '#ffebc1', x - 10, y - 2, 20, 32);
    box(g, '#637e81', x - 8, y, 16, 28);
    box(g, '#94b0a7', x - 6, y + 2, 12, 24);
    poly(g, '#64888b', x - 6, y + 15, x + 6, y + 6, x + 6, y + 26, x - 6, y + 26);
    box(g, '#f9d6a8', x - 0.8, y, 1.6, 28);
    box(g, '#f9d6a8', x - 7, y + 9, 14, 1.5);
    if (shutters) {
      for (const dir of [-1, 1]) {
        const left = x + dir * 13 - 3.5;
        box(g, pal[4], left, y, 7, 28);
        for (let j = 3; j < 27; j += 4) box(g, '#ffefd143', left + 1, y + j, 5, 1.2);
      }
    }
    box(g, '#ffebc0', x - 12, y + 28, 24, 3);
    if (!balcony) return;
    poly(g, '#a451463b', x - 16, y + 32, x + 17, y + 32, x + 23, y + 40, x - 8, y + 40);
    box(g, '#ebad83', x - 17, y + 30, 34, 4);
    box(g, '#ffdfa8', x - 18, y + 29, 36, 2);
    for (let j = -15; j <= 15; j += 5) box(g, '#626770', x + j - 0.6, y + 19, 1.2, 11);
    box(g, '#626770', x - 16, y + 18, 32, 1.8);
    if (flowers) {
      box(g, '#ca6550', x - 12, y + 18, 20, 6);
      for (let k = 0; k < 5; k++) {
        oval(g, k % 2 ? '#57957e' : '#417e72', x - 11 + k * 5, y + 17, 4.7, 3.6);
        oval(g, k % 2 ? '#ff9e74' : '#e65551', x - 10 + k * 5, y + 14 + (k % 2) * 2, 2.7, 2.5);
      }
    }
  }

  function roof(g, pal, pitch, rnd, close, slate) {
    const top = -pitch;
    const tile = slate ? '#688c98' : pal[2];
    const shade = slate ? '#516f81' : pal[3];
    const edge = slate ? '#aac0b7' : '#ffb578';
    if (slate) {
      // Cast-iron cresting along the ridge of the steeper mansard roofs.
      for (let i = 18; i <= 104; i += 7) {
        line(g, shade, 1.35, i, top, i, top - 7);
        oval(g, shade, i, top - 8, 1.3, 1.8);
      }
      line(g, shade, 1.4, 17, top - 5, 103, top - 5);
    }
    chimney(g, 109, top + 23, 35 + rnd() * 19, pal, true);
    if (rnd() > 0.45) chimney(g, 22, top + 11, 21 + rnd() * 13, pal, false);
    poly(g, tile, -5, 1, 16, top, 105, top, 155, 1);
    poly(g, shade, 105, top, 155, 1, 129, 1);
    for (let y = 6; y < pitch; y += 6) {
      const k = y / pitch;
      line(g, slate ? '#4156714d' : '#913e392e', 1.4, 16 - 21 * k, top + y, 105 + 24 * k, top + y);
      if (close) {
        for (let x = 20 - 21 * k + ((y / 6) % 2) * 4; x < 100 + 24 * k; x += 9) {
          line(g, slate ? '#bad6d45c' : '#ffcc8a57', 1.2, x, top + y - 3, x + 1, top + y - 1, x + 5, top + y - 1);
        }
      }
    }
    line(g, edge, 3, -4, 0, 16, top, 105, top, 129, 0);
    if (rnd() < 0.74 || slate) {
      const n = rnd() > 0.52 && !slate ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? 62 : 38 + i * 48;
        poly(g, '#954b465c', x + 10, -9, x + 25, -9, x + 12, -27, x, -26);
        box(g, pal[0], x - 10, -26, 20, 18);
        box(g, '#618083', x - 6, -23, 12, 13);
        box(g, '#ffda9d', x - 1, -23, 2, 13);
        poly(g, shade, x - 14, -25, x, -36, x + 14, -25);
        line(g, '#ffd39a', 2, x - 14, -25, x, -36, x + 14, -25);
      }
    }
    box(g, shade, -5, 0, 160, 4);
    box(g, '#ffdda3', -3, 4, 156, 3);
    box(g, '#ad5b4b42', 0, 7, 150, 5);
  }

  function house(g, x, y, width, index, rnd, close) {
    const pal = colors[index];
    const scale = width / 150;
    const bottom = (805 - y) / scale;
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    box(g, pal[0], -0.5, 0, 151, bottom);
    box(g, pal[1], 125, 0, 26, bottom);
    box(g, '#fff2c180', 2, 9, 4, bottom - 9);
    const shutters = rnd() > 0.34 && index !== 5;
    const rails = rnd() > 0.4;
    for (let floor = 0, top = 23; top < bottom; floor++, top += 54) {
      box(g, '#ffe5ae9c', 0, top + 39, 125, 2.3);
      box(g, '#ae625359', 125, top + 39, 25, 2.3);
      if (close && index === 2) {
        // A narrow azulejo frieze under each row of balconies.
        box(g, '#fff1cf', 2, top + 38, 123, 6);
        for (let k = 6; k < 125; k += 8) {
          poly(g, '#709eaa', k - 4, top + 41, k, top + 38, k + 4, top + 41, k, top + 44);
          oval(g, '#ffe4a3', k, top + 41, 1, 1);
        }
      }
      box(g, '#8e6766', 134, top, 8, 27);
      box(g, '#ffc999', 133, top + 27, 11, 2);
      for (let col = 0; col < 3; col++) {
        const cx = 23 + col * 40;
        const balcony = rails ? floor % 2 === 0 : col === 1;
        const flowers = close && (rnd() > 0.47 || (index === 2 && floor === 0));
        windowBay(g, cx, top, pal, shutters, balcony, flowers);
      }
    }
    roof(g, pal, (index === 5 ? 46 : 32) + rnd() * 16, rnd, close, index === 5);
    g.restore();
  }

  function quarter(g, w, close) {
    const rnd = random(close ? 840 : 137);
    const spread = Math.min(323, w * 0.29);
    const unit = clamp(w / 650, 0.76, 1.15);
    let last = -1;
    for (let x = -42; x < w;) {
      const width = (close ? 128 + rnd() * 69 : 76 + rnd() * 42) * unit;
      const dx = (x + width / 2 - w / 2) / spread;
      const dip = Math.exp(-dx * dx * 0.83);
      const y = close ? 617 + dip * 128 + rnd() * 48 : 530 + dip * 83 + rnd() * 40;
      const index = (last + 1 + Math.floor(rnd() * (colors.length - 1))) % colors.length;
      if (rnd() < 0.55) {
        const h = (close ? 120 : 83) * unit;
        cypress(g, x + 2, y + 5, h, '#619b89', '#468481');
        cypress(g, x + 14, y + 1, h * 0.72, '#7eaa86', '#528a7d');
      }
      house(g, x, y, width, index, rnd, close);
      last = index;
      x += width;
    }
    if (close) {
      const edge = Math.min(w * 0.175, 166);
      house(g, edge - 157 * unit, 538, 157 * unit, 2, rnd, true);
      house(g, w - edge, 578, 176 * unit, 1, rnd, true);
    }
    g.globalCompositeOperation = 'source-atop';
    box(g, close ? '#ffdfb115' : '#ffebc73c', 0, 380, w, 421);
    wash(g, w / 2, 581, Math.min(w * 0.48, 370), 256, [
      [0, close ? '#ffeac13b' : '#ffebbc75'], [1, '#ffe4b700']
    ]);
    g.globalCompositeOperation = 'source-over';
  }

  function surface(width, height) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  // Bake the small paper flecks into each printed layer once, including
  // partially transparent edges. Only the small flock is drawn live.
  function paper() {
    const tile = surface(151, 137);
    const g = tile.getContext('2d');
    const bits = g.createImageData(tile.width, tile.height);
    const rnd = random(484);
    for (let i = 0; i < bits.data.length; i += 4) {
      const dark = rnd() < 0.5;
      bits.data[i] = dark ? 104 : 255;
      bits.data[i + 1] = dark ? 65 : 249;
      bits.data[i + 2] = dark ? 68 : 216;
      bits.data[i + 3] = 10 * rnd() * rnd();
    }
    g.putImageData(bits, 0, 0);
    return tile;
  }

  function print(W, H, density) {
    const w = W * 800 / H;
    const px = Math.min(density, Math.sqrt(3200000 / (W * H)));
    const grain = paper();
    function layer(top, paint) {
      const canvas = surface(Math.ceil(W * px), Math.ceil(H * px * (800 - top) / 800));
      const g = canvas.getContext('2d');
      const sy = canvas.height / (800 - top);
      g.setTransform(canvas.width / w, 0, 0, sy, 0, -top * sy);
      paint(g, w);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      box(g, g.createPattern(grain, 'repeat'), 0, 0, canvas.width, canvas.height);
      return { canvas, top };
    }
    return {
      W, H, w, density,
      sky: layer(-24, sky),
      far: layer(236, distance),
      town: layer(397, (g, width) => quarter(g, width, false)),
      roofs: layer(397, (g, width) => quarter(g, width, true))
    };
  }

  const flock = [
    [-71, 8, 0.65], [-45, -2, 0.84], [-28, 12, 0.57], [-6, -19, 1],
    [16, -6, 0.73], [42, 8, 0.87], [58, 25, 0.53], [78, 20, 0.64]
  ];

  function birds(g, w, t, drift) {
    const size = clamp(w / 590, 0.65, 1.16);
    g.save();
    g.translate(w / 2 + Math.min(w * 0.077, 94) + 14 * Math.sin(t * 0.094),
      208 + drift + 4 * Math.sin(t * 0.23));
    g.scale(size, size);
    g.fillStyle = '#407c879e';
    for (let i = 0; i < flock.length; i++) {
      const [x, y, k] = flock[i];
      const phase = i * 2.37 + t * (2.1 + (i % 3) * 0.3);
      const lift = 4.5 + 2.8 * Math.sin(phase);
      g.save();
      g.translate(x, y + 1.6 * Math.sin(phase * 0.41));
      g.scale(k, k);
      g.rotate(0.19 * Math.sin(phase * 0.25));
      g.beginPath();
      g.moveTo(-11, -lift);
      g.quadraticCurveTo(-4, -lift - 0.8, 0, -1.1);
      g.quadraticCurveTo(4, -lift - 1.8, 11, -lift - 1);
      g.quadraticCurveTo(5, -lift + 0.7, 0, 1.6);
      g.quadraticCurveTo(-5, -lift + 1.1, -11, -lift);
      g.fill();
      g.restore();
    }
    g.restore();
  }

  window.drawCity = function drawCity(ctx, W, H, rise = 0, t = 0) {
    if (!(W > 0 && H > 0)) return;
    const density = clamp(ctx.canvas.width / W, 1, 2);
    if (!sheet || sheet.W !== W || sheet.H !== H || sheet.density !== density) {
      sheet = print(W, H, density);
    }
    // All planes descend as the camera rises. Ease toward a high-altitude
    // view so the skyline stays visible even on an indefinitely long run.
    const screens = Math.max(0, rise) / H;
    const climb = screens / (4.6 + screens);
    const w = sheet.w;
    ctx.save();
    ctx.scale(H / 800, H / 800);
    function place(layer, travel) {
      ctx.drawImage(layer.canvas, 0, layer.top + travel * climb, w, 800 - layer.top);
    }
    place(sheet.sky, 18);
    birds(ctx, w, t, 24 * climb);
    place(sheet.far, 47);
    place(sheet.town, 81);
    place(sheet.roofs, 127);
    ctx.restore();
  };
})();

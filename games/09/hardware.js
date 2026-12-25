(function () {
  'use strict';

  // Sunlit edge, highlight, enamel, half tone, shadow, deep shadow, seam.
  const paints = [
    ['#fff8d8', '#ffedc5', '#f7dfb4', '#dcb892', '#b68a72', '#876056', '#523b40'],
    ['#ffda88', '#ffad60', '#f37741', '#cc5136', '#9d3b36', '#702f37', '#48273a'],
    ['#d4f4cf', '#91d6c6', '#5ba5ac', '#43838f', '#3b5f75', '#343e57', '#29283e'],
    ['#faf1b5', '#d4df94', '#a0bb82', '#74946d', '#527263', '#3b5155', '#2f3544'],
    ['#ffe2de', '#d7c1df', '#a592c0', '#8671a4', '#66547f', '#4b3b62', '#342942'],
    ['#b2a1a0', '#797787', '#4d5061', '#3e3d52', '#343247', '#292537', '#201d30']
  ];
  // Shadow, glass, reflected light, phosphor bloom, lit pixel, hot pixel.
  const screens = [
    ['#10252e', '#133b38', '#22564a', '#35956b', '#70ffad', '#cdffd0'],
    ['#30202b', '#4a2d2a', '#71402e', '#be6335', '#ffb53d', '#fff0a0'],
    ['#151c38', '#20355a', '#31557b', '#347ca1', '#62ebeb', '#d6ffef'],
    ['#29183f', '#392866', '#5c438c', '#975fad', '#ff93b9', '#fff2bb'],
    ['#111832', '#183456', '#23577c', '#3a94bc', '#82ffff', '#fffcea']
  ];
  const ink = '#20192c', black = '#131528', rubber = '#383145', metal = '#68596a';
  const cream = paints[0], graphite = paints[5];

  // The caller owns the integer translation to the center of the product's foot.
  globalThis.drawHardware = function drawHardware(ctx, spec) {
    const { type = 'pc', year = 1975, color = 0, parts = [1, 0, 0], frame = 0 } = spec || {};
    const [cpu = 1, ram = 0, display = 0] = parts;
    const p = paints[color] || cream, s = screens[display] || screens[0];
    const lamp = frame === 5 ? s[3] : s[4];

    let paint;
    function r(x, y, w, h, color) {
      if (paint !== color) {
        ctx.fillStyle = color;
        paint = color;
      }
      ctx.fillRect(x, y, w, h);
    }

    // Chamfers are built in rows, keeping even the bevels on the pixel grid.
    function box(x, y, w, h, cut, color) {
      if (h > 2 * cut) r(x, y + cut, w, h - 2 * cut, color);
      for (let i = 0; i < cut; i++) {
        r(x + cut - i, y + i, w - 2 * (cut - i), 1, color);
        r(x + cut - i, y + h - 1 - i, w - 2 * (cut - i), 1, color);
      }
    }

    function shell(x, y, w, h, cut, depth, rise, a) {
      // The top recedes up and right. A dark rear rim separates it from the room.
      for (let i = depth; i >= 0; i--) {
        const dy = Math.round(i * rise / depth);
        box(x + i, y - dy, w, h, cut, ink);
      }
      for (let i = depth - 2; i > 0; i--) {
        const dy = Math.round(i * rise / depth);
        box(x + i + 2, y - dy + 2, w - 4, h - 4, cut - 1, a[4]);
        r(x + i + cut, y - dy + 2, w - cut * 2, cut + 1, a[1]);
        r(x + w + i - cut, y - dy + cut, 2, h - 2 * cut, a[5]);
      }
      box(x, y, w, h, cut, ink);
      box(x + 2, y + 2, w - 4, h - 4, cut - 1, a[5]);
      box(x + 2, y + 2, w - 6, h - 6, cut - 1, a[3]);
      box(x + 2, y + 2, w - 7, h - 8, cut - 1, a[0]);
      box(x + 4, y + 4, w - 10, h - 10, cut - 2, a[2]);
      r(x + 5, y + 3, Math.floor(w * 0.46), 1, a[0]);
      if (h > 20) {
        // A thin warm bounce from the tabletop along the lower bevel.
        r(x + cut + 1, y + h - 4, w - 2 * cut - 5, 1, a[4]);
        r(x + 3, y + cut, 1, h - 2 * cut, a[1]);
        for (let i = 0; i < depth - 5; i++) {
          const dy = Math.round(i * rise / depth);
          r(x + w + i, y + h - cut - 2 - dy, 1, 2, a[5]);
          r(x + w + i, y + cut - 2 - dy, 1, 1, a[3]);
        }
      }
    }

    function vents(x, y, n, h, a, step = 4) {
      for (let i = 0; i < n; i++) {
        r(x + i * step + 1, y + 1, 2, h, a[1]);
        r(x + i * step, y, 2, h, a[5]);
        r(x + i * step, y, 2, 2, a[6]);
      }
    }

    function oval(cx, cy, rx, ry, c) {
      for (let j = -ry; j <= ry; j++) {
        const span = Math.round(rx * Math.sqrt(1 - j * j / ((ry + 0.3) * (ry + 0.3))));
        r(cx - span, cy + j, 2 * span + 1, 1, c);
      }
    }

    function line(x, y, endX, endY, width, c) {
      const dx = endX - x, dy = endY - y;
      const count = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let i = 0; i <= count; i++) {
        r(x + Math.round(dx * i / count), y + Math.round(dy * i / count), width, width, c);
      }
    }

    function cable(points, size = 4) {
      for (let k = 0; k < 2; k++) {
        for (let i = 1; i < points.length; i++) {
          const [x, y] = points[i - 1], [ex, ey] = points[i];
          line(x + k, y + k, ex + k, ey + k, k ? 1 : size, k ? metal : ink);
        }
      }
    }

    function spark(x, y, c) {
      r(x - 2, y, 5, 1, c);
      r(x, y - 2, 1, 5, c);
    }

    function button(x, y, radius, a) {
      oval(x, y + 1, radius, radius, ink);
      oval(x, y, radius - 1, radius - 1, a[4]);
      oval(x, y - 1, radius - 1, radius - 2, a[2]);
      r(x - radius + 2, y - 2, radius - 1, 1, a[0]);
    }

    function status(x, y) {
      for (let i = 0; i < 5; i++) {
        r(x + i * 4, y, 3, 3, i <= cpu ? lamp : rubber);
        r(x + i * 4, y + 5, 3, 2, i <= ram ? '#ffae58' : rubber);
      }
    }

    function smile(cx, cy, unit) {
      const eyes = frame === 6 ? [[-5, -2, 2, 1], [3, -2, 2, 1]] :
        [[-5, -5, 2, 4], [3, -5, 2, 4]];
      const pixels = eyes.concat([[-6, 1, 2, 2], [4, 1, 2, 2], [-5, 3, 2, 1],
        [3, 3, 2, 1], [-3, 4, 6, 1]]);
      for (let glow = unit - 1; glow >= 0; glow--) {
        for (const [x, y, w, h] of pixels) {
          r(cx + x * unit - glow, cy + y * unit - glow,
            w * unit + 2 * glow, h * unit + 2 * glow, s[4 - glow]);
        }
      }
      if (frame !== 6) {
        for (const x of [-5, 3]) r(cx + x * unit, cy - 5 * unit, unit, unit, s[5]);
      }
      r(cx - 2 * unit, cy + 4 * unit, 4 * unit, 1, s[5]);
    }

    function glass(x, y, w, h, cut) {
      box(x, y, w, h, cut, black);
      box(x + 2, y + 2, w - 4, h - 4, cut, s[0]);
      box(x + 4, y + 4, w - 8, h - 8, cut, s[1]);
      for (let row = 7; row < h - 6; row += 3) r(x + 5, y + row, w - 10, 1, s[0]);
      for (let j = 0; j < 11; j++) {
        r(x + 8, y + 6 + j, 17 - j, 1, s[2]);
        r(x + 28 - j, y + 6 + j, 3, 1, s[2]);
      }
      r(x + 10, y + 6, 12, 1, s[3]);
      r(x + 7, y + 8, 2, 6, s[2]);
      r(x + w - 21, y + h - 5, 11, 1, s[2]);
      r(x + w - 10, y + h - 7, 2, 2, s[2]);
    }

    // A miniature mountain wallpaper. All runs are opaque so the object can
    // also be drawn into a scaled canvas with no gradients or offscreen layer.
    function vista(x, y, w, h) {
      const sky = display < 2 ? [s[0], s[1], s[2], s[3]] :
        display === 2 ? ['#26295d', '#474c8f', '#7a64a1', '#ec9192'] :
        display === 3 ? ['#391b54', '#643d81', '#b05782', '#f99177'] :
        ['#13254d', '#235782', '#2d909b', '#a8d59a'];
      const sunX = x + Math.floor(w * 0.67), sunY = y + Math.floor(h * 0.44);
      const rad = Math.max(4, Math.floor(Math.min(w, h) * 0.22));
      const horizon = y + Math.floor(h * 0.72);
      for (let i = 0; i < 4; i++) {
        const top = y + Math.floor((horizon - y) * i / 4);
        r(x, top, w, horizon - top, sky[i]);
        if (i) {
          for (let j = i % 2; j < w; j += 3) r(x + j, top - 1, 1, 1, sky[i]);
        }
      }
      const sun = display < 2 ? s[4] : '#ffe5a0';
      oval(sunX, sunY, rad, rad, sun);
      for (let i = 1; i < rad; i += 4) r(sunX - rad, sunY + i, 2 * rad + 1, 1, sky[2]);
      const water = display < 2 ? s[1] : '#313362';
      r(x, horizon, w, y + h - horizon, water);
      for (let i = 0; i < y + h - horizon; i += 3) {
        const n = Math.max(1, rad - Math.floor(i / 2));
        r(sunX - n + i % 5, horizon + i, n * 2, 1, i < 3 ? sun : sky[3]);
      }
      for (let i = 0; i < w; i++) {
        const peak = Math.round(h * 0.32 - Math.abs(i - w * 0.23) * 0.58);
        const distant = Math.round(h * 0.20 - Math.abs(i - w * 0.43) * 0.61);
        const far = Math.round(h * 0.23 - Math.abs(i - w * 0.94) * 0.55);
        const height = Math.max(1, peak, distant, far);
        r(x + i, horizon - height, 1, height, i > w * 0.23 && peak === height ? sky[1] : sky[0]);
        const cliff = Math.round(Math.max(h * 0.35 - i * 0.52, h * 0.33 - (w - i) * 0.74));
        if (cliff > 0) r(x + i, y + h - cliff, 1, cliff, black);
      }
      for (let i = 0; i < w / 6; i++) {
        r(x + 2 + (31 * i + 7) % (w - 5), y + 2 + (7 * i) % Math.floor(h / 5), 1, 1, s[4]);
      }
      spark(x + Math.floor(w / 4), y + Math.floor(h / 6), frame === 2 ? s[3] : s[5]);
    }

    function monitor() {
      shell(-63, -62, 105, 10, 2, 17, 6, p);
      r(-59, -61, 96, 4, p[5]);
      shell(-80, -139, 135, 80, 6, 23, 9, p);
      // Recessed bezel, with a bright lip where the glass meets the housing.
      box(-74, -134, 111, 66, 6, p[0]);
      box(-74, -135, 110, 65, 6, p[4]);
      box(-72, -133, 107, 62, 6, p[5]);
      glass(-70, -131, 103, 59, 7);
      if (display >= 2) {
        r(-63, -124, 89, 3, s[2]);
        for (let i = 0; i < 3; i++) r(-62 + 4 * i, -124, 3, 3, ['#ff8369', '#ffcc60', '#69f8ba'][i]);
        spark(13, -114, s[5]);
        spark(-51, -94, '#ffb670');
      }
      smile(-19, -102, 3);
      if (frame < 5) {
        r(7, -86, 12, 5, s[3]);
        r(8, -85, 10, 3, s[4]);
      }
      r(38, -134, 1, 64, p[3]);
      r(39, -133, 1, 62, p[0]);
      vents(42, -129, 2, 13, p);
      if (year < 1986) {
        for (const y of [-110, -98]) {
          box(41, y + 1, 8, 8, 2, p[0]);
          box(41, y, 8, 8, 2, p[5]);
          box(42, y + 1, 6, 5, 1, rubber);
          r(44, y + 1, 1, 3, p[1]);
        }
      } else {
        for (let j = 0; j < 5; j++) {
          r(42, -112 + j * 5, 6, 4, p[4]);
          r(42, -112 + j * 5, 5, 2, p[1]);
        }
      }
      box(41, -83, 8, 10, 1, p[5]);
      r(42, -82, 6, 6, rubber);
      r(43, -81, 4, 2, lamp);
      r(-65, -67, 13, 3, p[4]);
      r(-64, -67, 3, 3, '#fe7946');
      r(-60, -67, 3, 3, '#ffb546');
      r(-56, -67, 3, 3, '#63ab99');
      for (let i = 0; i < 6; i++) {
        const x = 56 + i * 3, y = -127 - i;
        r(x + 1, y + 1, 1, 21, p[3]);
        r(x, y, 1, 21, p[6]);
        r(x, y + 40, 1, 9, p[6]);
      }
      for (let i = 0; i < 10; i++) {
        r(-26 + i * 5, -145, 3, 2, p[4]);
        r(-27 + i * 5, -143, 3, 1, p[0]);
      }
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 4; j++) r(57 + i * 4 + (j % 2), -103 + j * 2 - i, 1, 1, p[5]);
      }
      line(-71, -140, -58, -145, 1, p[0]);
      line(52, -135, 69, -142, 1, p[3]);
      line(54, -68, 74, -76, 1, p[6]);
      for (let i = 0; i < 10; i++) {
        r(54 + i * 2, -74 - Math.floor(i * 0.8), 1, 1, p[5]);
        r(55 + i * 2, -72 - Math.floor(i * 0.8), 1, 1, p[5]);
      }
      r(-48, -66, 23, 1, p[3]);
      r(-48, -65, 16, 1, p[0]);
      r(-71, -132, 2, 1, p[0]);
      r(-76, -130, 1, 36, p[0]);
      // Small retaining screws in the rear panel.
      for (const y of [-137, -81]) {
        r(72, y, 3, 3, p[5]);
        r(72, y, 2, 1, p[2]);
        r(73, y + 1, 1, 1, p[6]);
      }
    }

    function desktop() {
      box(-85, -28, 23, 8, 2, ink);
      box(39, -28, 24, 8, 2, ink);
      shell(-95, -53, 170, 30, 4, 18, 8, p);
      r(-61, -57, 115, 3, p[5]);
      box(-88, -46, 16, 15, 2, p[5]);
      box(-87, -45, 14, 12, 1, ink);
      r(-85, -44, 10, 8, '#b14a39');
      r(-85, -44, 10, 5, '#ff8146');
      r(-83, -44, 5, 1, '#ffe095');
      vents(-67, -45, 14, 12, p);
      box(-10, -46, 20, 13, 1, p[4]);
      for (let i = 0; i < 5; i++) {
        r(-7 + i * 3, -43, 2, 3, i <= cpu ? lamp : p[6]);
        r(-7 + i * 3, -38, 2, 2, i <= ram ? '#ffd273' : p[6]);
      }
      box(12, -48, 55, 18, 2, p[4]);
      box(13, -47, 53, 16, 2, rubber);
      r(15, -46, 49, 1, metal);
      r(17, -42, 44, 5, black);
      r(20, -42, 38, 1, '#584858');
      r(34, -44, 13, 8, ink);
      r(36, -44, 8, 2, metal);
      r(17, -35, 4, 2, frame === 3 ? '#ffda65' : '#dc6644');
      r(52, -36, 10, 3, p[3]);
      for (let i = 0; i < 4; i++) r(77 + i * 3, -51 - i, 1, 14, p[6]);
      if (cpu >= 2) {
        // Upgraded cooling intake in the side of the processor case.
        for (let i = 0; i < 3; i++) {
          line(76, -37 + 3 * i, 88, -42 + 3 * i, 2, p[6]);
          line(76, -36 + 3 * i, 88, -41 + 3 * i, 1, p[3]);
        }
      }
      if (ram >= 2) {
        r(14, -30, 50, 2, p[5]);
        for (let i = 0; i < ram; i++) r(16 + 12 * i, -30, 10, 1, p[0]);
      }
      if (year >= 1986) {
        // Twin half-height drives and a smaller reset switch.
        box(-69, -48, 57, 17, 2, p[3]);
        for (const y of [-47, -39]) {
          r(-67, y, 53, 7, p[2]);
          r(-65, y + 2, 39, 2, ink);
          r(-24, y + 2, 7, 3, p[5]);
          r(-24, y + 2, 7, 1, p[1]);
          r(-63, y + 5, 3, 1, lamp);
        }
        button(-80, -39, 6, p);
      }
      monitor();
    }

    function keyboard() {
      const wireless = year >= 2010;
      if (!wireless) cable([[77, -35], [95, -35], [100, -30], [100, -28], [96, -25], [88, -25], [86, -21]]);
      // Each row moves a little toward the viewer and the left edge.
      for (let row = 0; row < 24; row++) {
        const x = -93 - Math.floor(row / 2);
        r(x - 2, -26 + row, 170, 3, ink);
        if (row > 1) r(x, -26 + row, 166, 2, row > 20 ? p[4] : p[2]);
      }
      r(-101, -5, 162, 1, p[0]);
      r(-99, -3, 157, 1, p[3]);
      for (let row = 0; row < 4; row++) {
        const x = -90 - row * 2, y = -23 + row * 4;
        r(x - 2, y, 126, 5, wireless ? p[3] : p[6]);
        r(x + 126, y, 31, 5, wireless ? p[3] : p[6]);
        for (let k = 0; k < 20; k++) {
          if (row === 3 && k > 3 && k < 12) continue;
          const xx = x + k * 8 + (k > 15 ? -1 : -2 + row % 2);
          const darkKey = wireless || k === 15 || k === 0 || k === 19;
          const key = k === 0 && !row ? paints[1] : darkKey ? graphite : cream;
          const w = row === 3 && k === 3 ? 70 : 6;
          r(xx, y, w, 3, key[4]);
          r(xx + 1, y, w - 1, 2, wireless ? key[2] : key[1]);
          if (w === 6) r(xx + 2, y, 2, 1, wireless ? key[0] : key[3]);
        }
      }
      // An L-shaped return key and a small lock indicator above the keypad.
      r(19, -19, 12, 3, p[4]);
      r(20, -19, 11, 2, p[1]);
      r(24, -16, 6, 4, p[4]);
      r(25, -16, 5, 3, p[1]);
      r(47, -25, 4, 1, lamp);
      r(53, -25, 4, 1, p[3]);
      box(77, -22, 24, 21, 5, ink);
      box(79, -20, 20, 17, 4, p[4]);
      box(79, -20, 18, 14, 4, p[2]);
      r(81, -17, 2, 7, p[0]);
      r(80, -13, 17, 1, p[5]);
      r(88, -20, 1, 7, p[5]);
      if (year >= 1996) {
        box(86, -19, 5, 10, 2, p[5]);
        r(87, -18, 3, 7, rubber);
        r(87, -17, 3, 1, metal);
        r(87, -15, 3, 1, metal);
      }
    }

    function workstation() {
      const late = year >= 2025;
      // A low pedestal sits behind the keyboard. The display has a separate
      // metal neck and a dark glass front with a thin strip of painted chin.
      shell(-70, -39, 108, 13, 3, 17, 6, p);
      r(-48, -36, 56, 4, ink);
      r(-45, -35, 18, 1, metal);
      r(27, -35, 4, 2, lamp);
      box(-34, -64, 37, 22, 3, ink);
      r(-31, -59, 31, 15, p[4]);
      r(-30, -59, 20, 15, p[2]);
      r(-28, -59, 3, 15, p[0]);
      r(-31, -59, 31, 6, p[5]);
      // Compact tower with an inset glass grille and circular status light.
      shell(52, -111, 40, 84, 5, 14, 7, p);
      box(58, -104, 27, 71, 3, ink);
      box(60, -102, 23, 67, 2, rubber);
      oval(71, -85, 10, 10, black);
      oval(71, -85, 8, 8, s[3]);
      oval(71, -85, 6, 6, ink);
      for (let i = 0; i < 6; i++) r(61, -70 + i * 3, 21, 2, black);
      status(62, -47);
      for (let i = 0; i < 4; i++) r(92 + i * 3, -98 - i, 1, 48, p[6]);
      const x = -106, y = late ? -140 : -144, w = late ? 181 : 159, h = late ? 83 : 93;
      const edge = year < 2010 ? 9 : 5;
      shell(x, y, w, h, 4, 8, 4, p);
      box(x + 2, y + 2, w - 5, h - 5, 3, ink);
      box(x + 3, y + 3, w - 7, h - 7, 2, graphite[4]);
      const sx = x + edge, sy = y + edge, sw = w - edge * 2, sh = h - edge * 2 - 5;
      vista(sx, sy, sw, sh);
      r(sx, sy, sw, 3, s[0]);
      for (let k = 0; k < 3; k++) r(sx + 2 + k * 4, sy + 1, 2, 1, s[4]);
      r(sx + sw - 11, sy + 1, 8, 1, s[4]);
      // Floating terminal with the original smiling mascot.
      box(sx + 9, sy + 9, 54, 43, 2, black);
      r(sx + 11, sy + 11, 50, 39, s[1]);
      r(sx + 11, sy + 11, 50, 5, s[2]);
      for (let i = 0; i < 3; i++) r(sx + 13 + 4 * i, sy + 12, 2, 2, ['#ff946d', '#ffcd5e', '#81e3b1'][i]);
      smile(sx + 35, sy + 33, 2);
      if (frame < 5) r(sx + 50, sy + 43, 6, 2, s[4]);
      r(x + 4, y + h - 8, w - 9, 5, p[2]);
      r(x + 5, y + h - 8, w - 11, 1, p[1]);
      r(x + w - 15, y + h - 6, 4, 2, lamp);
      keyboard();
    }

    function cartridge(x, y) {
      shell(x, y, 80, 60, 4, 8, 4, graphite);
      r(x + 6, y + 5, 65, 3, metal);
      for (let j = 0; j < 5; j++) {
        r(x + 4, y + 13 + j * 5, 7, 2, ink);
        r(x + 65, y + 13 + j * 5, 8, 2, ink);
      }
      box(x + 13, y + 9, 50, 37, 2, ink);
      vista(x + 15, y + 11, 46, 33);
      // Tiny rocket on the printed label.
      const sprite = ['   w   ', '  wlw  ', '  wlw  ', '  wbw  ', ' rwllr ', 'rrwlwrr', '  rrr  ', '   y   '];
      const colors = { w: '#fff3ce', l: '#b8bfd2', b: '#304567', r: '#ee6647', y: '#ffcb68' };
      sprite.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== ' ') r(x + 25 + i * 2, y + 17 + j * 2, 2, 2, colors[row[i]]);
        }
      });
    }

    function gamepad(x, y) {
      const a = year >= 2000 ? p : graphite;
      if (year < 2005) cable([[x + 48, y + 2], [x + 48, y - 9], [x + 41, y - 14], [x + 24, y - 14], [x + 18, y - 19]]);
      for (const i of [6, 70]) {
        box(x + i, y - 3, 25, 8, 3, ink);
        r(x + i + 4, y - 1, 17, 3, metal);
      }
      for (let k = 0; k < 3; k++) {
        const c = [ink, a[4], a[2]][k];
        const m = k * 2;
        box(x + m, y + m, 101 - m * 2, 40 - m * 2, 9 - k, c);
        if (year >= 1995) {
          for (let j = 0; j < 13; j++) {
            const dx = Math.floor(j / 3), w = 29 - j - m * 2;
            r(x - dx + m, y + 34 + j - m, w, 1, c);
            r(x + 101 + dx - w - m, y + 34 + j - m, w, 1, c);
          }
        }
      }
      r(x + 11, y + 2, 78, 2, a[0]);
      r(x + 4, y + 9, 2, 12, a[1]);
      oval(x + 20, y + 19, 14, 14, a[4]);
      oval(x + 20, y + 18, 13, 13, a[3]);
      for (let k = 0; k < 2; k++) {
        const c = k ? rubber : black;
        r(x + 16 + k, y + 7 + k, 9 - k * 2, 23 - k * 3, c);
        r(x + 9 + k, y + 14 + k, 23 - k * 2, 9 - k * 3, c);
      }
      r(x + 18, y + 9, 5, 1, metal);
      r(x + 11, y + 16, 5, 1, metal);
      r(x + 25, y + 16, 5, 1, metal);
      r(x + 18, y + 16, 5, 4, ink);
      button(x + 80, y + 10, 5, paints[3]);
      button(x + 71, y + 19, 5, paints[2]);
      button(x + 89, y + 19, 5, paints[1]);
      button(x + 80, y + 28, 5, cream);
      box(x + 41, y + 8, 19, 7, 2, ink);
      r(x + 44, y + 10, 13, 2, lamp);
      if (year >= 1995) {
        for (const i of [40, 61]) {
          oval(x + i, y + 29, 8, 8, a[5]);
          button(x + i, y + 27, 7, graphite);
        }
      } else {
        box(x + 38, y + 22, 10, 5, 2, ink);
        box(x + 52, y + 22, 10, 5, 2, ink);
      }
    }

    function consoleSystem() {
      if (year < 2000) {
        const old = year < 1988;
        shell(-96, -79, 181, 47, 5, 20, 20, p);
        for (let i = 0; i < 9; i++) {
          line(-70 + i * 4, -95, -82 + i * 4, -83, 2, p[5]);
          line(59 + i * 4, -95, 47 + i * 4, -83, 2, p[5]);
        }
        box(-47, -91, 102, 9, 3, p[4]);
        box(-44, -90, 96, 7, 3, ink);
        cartridge(-39, -144);
        r(-41, -87, 87, 3, black);
        box(-90, -73, 168, 34, 3, old ? '#793f36' : p[4]);
        if (old) {
          for (let j = 0; j < 10; j++) {
            const n = (j * 37) % 70;
            r(-87 + n, -71 + j * 3, 73, 1, j % 3 ? '#96513a' : '#512f32');
          }
        }
        box(-84, -69, 108, 24, 2, ink);
        for (let i = 0; i < 5; i++) r(-79, -66 + i * 4, 72, 2, graphite[3]);
        status(-2, -62);
        button(42, -58, 10, paints[1]);
        button(64, -58, 8, old ? cream : p);
        for (let j = 0; j < 4; j++) r(86 + j * 4, -77 - j * 4, 2, 29, p[6]);
        if (old) {
          cable([[-14, -52], [-14, -24], [0, -14], [30, -14], [44, -26], [44, -37]]);
          shell(-99, -32, 90, 31, 5, 15, 14, graphite);
          oval(-56, -34, 24, 10, black);
          oval(-56, -36, 20, 8, metal);
          oval(-56, -36, 17, 7, ink);
          oval(-56, -39, 12, 6, graphite[2]);
          box(-64, -91, 16, 54, 4, ink);
          r(-61, -82, 9, 42, graphite[3]);
          r(-60, -82, 2, 40, graphite[1]);
          for (let j = 0; j < 4; j++) r(-63, -73 + j * 6, 14, 2, ink);
          button(-56, -89, 15, paints[1]);
          button(-24, -36, 8, paints[1]);
          r(-91, -24, 74, 3, p[2]);
          for (let j = 0; j < 5; j++) r(-87 + j * 6, -17, 3, 7, ink);
        } else gamepad(-51, -48);
      } else {
        const future = year >= 2020;
        shell(-86, -23, 128, 16, 4, 24, 11, graphite);
        shell(-76, -134, 94, 114, 7, 27, 13, p);
        for (let i = 0; i < 7; i++) {
          r(20 + i * 3, -120 - i, 1, 61, p[6]);
          r(21 + i * 3, -117 - i, 1, 50, p[3]);
        }
        for (let j = 0; j < 11; j++) line(-44 + j * 5, -144, -54 + j * 5, -139, 2, p[5]);
        box(-69, -127, 80, 99, 5, p[4]);
        box(-68, -126, 78, 96, 5, ink);
        box(-66, -124, 74, 92, 4, graphite[4]);
        if (future) {
          for (let j = 0; j < 55; j += 3) {
            for (let i = 0; i < 58; i += 4) r(-59 + i + j % 2, -117 + j, 2, 2, black);
          }
          oval(-30, -90, 25, 25, black);
          oval(-30, -90, 22, 22, s[3]);
          oval(-30, -90, 20, 20, s[4]);
          oval(-30, -90, 18, 18, s[0]);
          smile(-30, -90, 2);
          r(-72, -120, 2, 81, lamp);
        } else {
          oval(-29, -89, 32, 32, black);
          oval(-29, -89, 30, 30, p[5]);
          oval(-29, -90, 29, 29, p[2]);
          oval(-29, -90, 23, 23, p[3]);
          oval(-29, -89, 22, 22, p[2]);
          button(-29, -90, 10, graphite);
          r(-34, -92, 10, 3, lamp);
        }
        status(-61, -47);
        button(-11, -46, 6, paints[1]);
        gamepad(-6, -48);
      }
    }

    // Five-row LED numerals drawn directly into the glass.
    function clock(x, y, u, c) {
      const digits = [[2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [0, 2, 0, 2, 0],
        [5, 5, 7, 1, 1], [7, 5, 7, 5, 7]];
      digits.forEach((rows, i) => rows.forEach((bits, j) => {
        for (let k = 0; k < 3; k++) {
          if (bits & (4 >> k)) r(x + (i * 4 + k) * u, y + j * u, u, u, c);
        }
      }));
    }

    function reception(x, y, w) {
      for (let i = 0; i < 4; i++) r(x + i * 3, y + 3 - i, 2, 2 + i, s[5]);
      r(x + w - 13, y, 11, 5, s[5]);
      r(x + w - 2, y + 1, 2, 3, s[5]);
      r(x + w - 12, y + 1, 9, 3, s[0]);
      r(x + w - 12, y + 1, 5 + ram, 3, lamp);
    }

    function icon(x, y, index) {
      const fill = ['#52d29b', '#44a2dc', '#fa9650', '#e96173', '#9c81ed', '#edcc66', '#78b8b2', '#adb2c4'][index];
      const white = '#fffce6';
      box(x, y + 1, 12, 12, 3, ink);
      box(x, y, 12, 12, 3, display < 2 ? s[3] : fill);
      r(x + 3, y + 1, 6, 1, display < 2 ? s[4] : '#ffe5cc');
      switch (index) {
        case 0:
          r(x + 2, y + 3, 3, 4, white);
          line(x + 3, y + 6, x + 5, y + 8, 2, white);
          r(x + 6, y + 7, 4, 3, white);
          break;
        case 1:
          box(x + 2, y + 3, 8, 5, 1, white);
          r(x + 3, y + 8, 2, 2, white);
          break;
        case 2:
          r(x + 2, y + 4, 8, 5, ink);
          r(x + 4, y + 3, 3, 2, ink);
          r(x + 5, y + 5, 3, 3, white);
          break;
        case 3:
          r(x + 5, y + 3, 4, 2, white);
          r(x + 5, y + 4, 2, 5, white);
          r(x + 3, y + 7, 3, 3, white);
          break;
        case 4:
          for (let i = 0; i < 4; i++) r(x + 4 + i, y + 3 + i, 1, 7 - i * 2, white);
          break;
        case 5:
          oval(x + 5, y + 5, 2, 2, '#fff3bf');
          box(x + 4, y + 6, 6, 3, 1, white);
          break;
        case 6:
          r(x + 2, y + 4, 8, 6, white);
          line(x + 2, y + 4, x + 5, y + 7, 1, ink);
          line(x + 6, y + 7, x + 9, y + 4, 1, ink);
          break;
        default:
          oval(x + 6, y + 6, 3, 3, ink);
          oval(x + 6, y + 6, 1, 1, white);
      }
    }

    function handset() {
      const early = year < 1994;
      const a = early ? p : graphite;
      const y = early ? -121 : -137;
      const w = early ? 72 : 80, x = -Math.floor(w / 2) - 8;
      const depth = early ? 24 : 14;
      // The coiled charging cord runs behind the dock.
      cable([[27, -17], [68, -17], [78, -21], [79, -33], [74, -39], [50, -39]]);
      for (let i = 0; i < 6; i++) {
        oval(49 + 4 * i, -39, 3, 5, ink);
        r(48 + 4 * i, -42, 1, 6, metal);
      }
      shell(-71, -24, 129, 23, 5, 19, 11, graphite);
      box(-52, -29, 100, 8, 3, black);
      const ax = x + w - 11;
      box(ax, -148, 10, 26, 3, ink);
      r(ax + 2, -145, 5, 19, graphite[3]);
      r(ax + 2, -144, 1, 17, graphite[1]);
      box(ax - 3, y - 10, 16, 11, 2, ink);
      r(ax, y - 8, 9, 5, graphite[3]);
      shell(x, y, w, -14 - y, 7, depth, early ? 10 : 6, p);
      for (let i = 0; i < depth - 3; i += 4) r(x + w + i, y + 13 - Math.floor(i / 2), 2, 22, p[6]);
      box(x + w + 1, y + 48, 5, 21, 2, ink);
      r(x + w + 2, y + 50, 2, 16, metal);
      r(x + w + 2, y + 57, 2, 2, black);
      for (let j = 0; j < 3; j++) {
        box(-27, y + 6 + j * 4, 36, 3, 1, p[0]);
        box(-28, y + 5 + j * 4, 36, 3, 1, p[6]);
      }
      const sy = y + 20, sh = early ? 23 : 38;
      box(x + 6, sy, w - 12, sh, 4, p[5]);
      box(x + 7, sy + 1, w - 14, sh - 3, 3, ink);
      if (early) {
        r(x + 10, sy + 4, w - 20, 14, s[0]);
        clock(-27, sy + 6, 2, s[4]);
        for (let i = 0; i <= ram; i++) r(13, sy + 15 - 2 * i, 3, 1, s[4]);
      } else {
        r(x + 10, sy + 4, w - 20, 29, s[1]);
        reception(x + 13, sy + 7, w - 26);
        clock(-27, sy + 17, 2, s[4]);
      }
      for (let i = 0; i < 3; i++) {
        const key = [paints[3], graphite, paints[1]][i];
        box(-34 + i * 18, -76, 15, 8, 3, ink);
        box(-33 + i * 18, -75, 12, 5, 2, key[2]);
        r(-30 + i * 18, -74, 6, 1, key[1]);
      }
      box(-36, -66, 55, 39, 4, p[4]);
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 3; i++) {
          const xx = -34 + i * 17, yy = -64 + j * 9;
          box(xx, yy, 15, 8, 2, a[6]);
          box(xx + 1, yy, 13, 6, 2, a[2]);
          r(xx + 3, yy, 8, 1, a[0]);
          r(xx + 6, yy + 2, 3, 2, early ? ink : cream[2]);
        }
      }
      for (let i = 0; i < 8; i++) r(-23 + 4 * i, -23, 2, 2, p[6]);
      box(-57, -16, 93, 9, 2, graphite[3]);
      r(-53, -14, 63, 2, metal);
      for (let i = 0; i <= cpu; i++) r(16 + 4 * i, -14, 2, 3, lamp);
    }

    function smartphone() {
      const fold = year >= 2026;
      const x = fold ? -84 : -62, w = fold ? 148 : 86, y = -143;
      const edge = year < 2016 ? 6 : 4;
      shell(x, y, w, 139, 9, 9, 5, p);
      box(x + 2, y + 2, w - 4, 135, 8, ink);
      box(x + w + 1, -104, 4, 16, 1, p[6]);
      r(x + w + 1, -103, 1, 12, p[0]);
      box(x - 2, -111, 4, 10, 1, ink);
      box(x - 2, -97, 4, 10, 1, ink);
      const sx = x + edge, sy = year < 2016 ? -129 : -136, sw = w - edge * 2;
      const sh = year < 2016 ? 107 : 123;
      vista(sx, sy, sw, sh);
      for (let i = 0; i < 4; i++) {
        for (const yy of [sy + i, sy + sh - 1 - i]) {
          r(sx, yy, 4 - i, 1, ink);
          r(sx + sw - 4 + i, yy, 4 - i, 1, ink);
        }
      }
      reception(sx + 5, sy + 5, sw - 10);
      if (year < 2016) {
        box(x + 33, -137, 21, 3, 1, metal);
        r(x + 25, -137, 3, 3, s[2]);
        button(x + 43, -14, 6, graphite);
      } else {
        box(x + 31, -137, 23, 7, 3, black);
        r(x + 46, -135, 3, 3, s[2]);
        r(x + Math.floor(w / 2) - 12, -17, 24, 2, s[5]);
      }
      clock(sx + 9, sy + 17, 3, s[5]);
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 4; i++) icon(sx + 5 + i * 17, sy + sh - 22 - j * 17, i + j * 4);
      }
      if (fold) {
        r(-12, sy, 2, sh, s[0]);
        r(-10, sy, 1, sh, s[2]);
        box(0, -117, 49, 39, 4, ink);
        box(2, -115, 45, 35, 3, s[0]);
        smile(24, -98, 2);
        for (let j = 0; j < 3; j++) {
          box(0, -57 + j * 12, 49, 10, 2, s[1]);
          r(4, -54 + j * 12, 4, 4, j === 0 ? lamp : s[3]);
          r(12, -54 + j * 12, 29 - j * 4, 2, s[4]);
          r(12, -51 + j * 12, 17, 1, s[3]);
        }
      } else {
        // A pair of matching earphones in an open charging case.
        box(35, -53, 62, 33, 9, ink);
        box(37, -51, 58, 29, 8, p[1]);
        box(40, -48, 52, 23, 7, p[4]);
        box(39, -32, 54, 18, 5, p[6]);
        for (const i of [52, 77]) {
          box(i - 4, -40, 10, 25, 4, ink);
          box(i - 2, -37, 6, 21, 2, p[1]);
          oval(i, -37, 9, 8, ink);
          oval(i, -37, 7, 6, p[2]);
          oval(i - 2, -39, 4, 3, p[0]);
          r(i + 2, -40, 3, 6, p[6]);
        }
        box(34, -26, 64, 25, 7, ink);
        box(36, -24, 60, 21, 6, p[4]);
        box(36, -24, 57, 18, 5, p[2]);
        r(40, -23, 48, 2, p[0]);
        r(42, -20, 2, 8, p[1]);
        box(58, -16, 16, 6, 2, p[5]);
        for (let i = 0; i <= cpu; i++) r(59 + i * 3, -14, 2, 2, lamp);
      }
      if (fold) for (let i = 0; i <= cpu; i++) r(66, -53 + 4 * i, 2, 2, p[5]);
    }

    function watch() {
      const classic = year < 2000, round = year >= 2015;
      const band = classic ? p : graphite;
      // The strap curves over a dark display roll. Both returning edges are
      // visible to the right of the case.
      oval(25, -74, 57, 69, ink);
      oval(25, -74, 54, 66, band[4]);
      oval(27, -74, 45, 59, band[6]);
      oval(26, -74, 41, 54, rubber);
      for (let j = 0; j < 11; j++) {
        const yy = -124 + 10 * j;
        const xx = Math.round(25 + 54 * Math.sqrt(1 - ((yy + 74) / 66) ** 2));
        r(xx - 7, yy, 8, 2, band[6]);
        r(xx - 6, yy + 2, 6, 1, band[2]);
      }
      box(-44, -147, 83, 146, 12, ink);
      box(-41, -144, 78, 140, 10, band[4]);
      box(-39, -144, 67, 140, 9, band[2]);
      for (let j = 0; j < 15; j++) {
        const y = -141 + j * 9;
        if (classic) {
          r(-38, y, 65, 2, band[5]);
          r(-36, y + 2, 61, 2, band[0]);
          r(-25, y + 2, 2, 7, band[4]);
          r(8, y + 2, 2, 7, band[4]);
          r(-19, y + 3, 21, 3, band[3]);
        } else {
          for (let i = 0; i < 7; i++) {
            r(-35 + i * 9, y + 1, 5, 3, band[4]);
            r(-35 + i * 9, y + 4, 5, 1, band[1]);
          }
          r(-37, y, 2, 5, p[2]);
          r(23, y, 2, 5, p[3]);
        }
      }
      r(-27, -7, 45, 2, band[5]);
      r(-24, -6, 39, 1, band[3]);
      box(45, -97, 21, 27, 4, ink);
      box(47, -95, 17, 23, 3, p[4]);
      for (let j = 0; j < 5; j++) {
        r(49, -93 + 4 * j, 13, 2, p[6]);
        r(49, -91 + 4 * j, 11, 1, p[1]);
      }
      box(46, -60, 14, 17, 3, ink);
      r(56, -57, 3, 10, paints[1][2]);
      if (round) {
        for (let i = 0; i < 13; i++) oval(4 - i, -78 + Math.floor(i / 2), 57, 56, i < 3 ? ink : p[5]);
        oval(-9, -72, 57, 56, ink);
        oval(-9, -72, 55, 54, p[4]);
        oval(-10, -74, 54, 52, p[0]);
        oval(-9, -73, 52, 51, p[2]);
        oval(-9, -73, 49, 48, p[5]);
        oval(-9, -73, 47, 46, ink);
        oval(-9, -73, 44, 43, s[0]);
        for (let i = 0; i < 60; i++) {
          const theta = i * Math.PI / 30;
          const x = Math.round(-10 + 40 * Math.sin(theta)), y = Math.round(-74 - 39 * Math.cos(theta));
          r(x, y, i % 5 ? 2 : 3, i % 5 ? 2 : 3, i % 5 ? s[2] : s[5]);
        }
        const activity = [cpu, ram, display];
        for (let i = 0; i < 3; i++) {
          const radius = 30 - i * 6;
          const col = [display < 2 ? s[3] : '#ff725e', display < 2 ? s[5] : '#d3ec72', s[4]][i];
          for (let j = 0; j < 102; j++) {
            const theta = j * Math.PI / 72;
            const lit = j < 49 + activity[i] * 11;
            const x = Math.round(-10 + radius * Math.sin(theta)), y = Math.round(-75 - radius * Math.cos(theta));
            r(x, y, 4, 4, lit ? col : s[1]);
          }
        }
        line(-10, -74, -27, -87, 4, ink);
        line(-10, -74, 9, -94, 4, ink);
        line(-10, -74, -27, -87, 3, s[5]);
        line(-10, -74, 9, -94, 3, s[5]);
        line(-9, -73, -13, -47, 1, '#ff8255');
        oval(-9, -73, 4, 4, ink);
        oval(-9, -73, 2, 2, '#ffb561');
        spark(-42, -105, p[0]);
      } else {
        shell(-70, -118, 117, 91, 10, 14, 6, p);
        box(-63, -110, 102, 74, 8, p[5]);
        box(-61, -108, 98, 70, 7, ink);
        glass(-57, -103, 90, 53, 5);
        clock(-50, -86, 4, s[4]);
        r(-46, -94, 64, 2, s[2]);
        for (let i = 0; i < 12; i++) r(-46 + i * 6, -62, 4, 3, i < 3 + cpu * 2 ? lamp : s[2]);
        for (let i = 0; i <= ram; i++) r(-54 + 5 * i, -46, 3, 3, lamp);
        for (let i = 0; i < 3; i++) r(1 + i * 9, -46, 7, 3, [p[2], '#f27c49', '#ffbc62'][i]);
        for (const x of [-65, 35]) {
          r(x, -66, 4, 23, p[3]);
          r(x, -66, 1, 20, p[0]);
        }
      }
    }

    function headset() {
      const advanced = year >= 2028;
      // Nested bands stop at the earpieces, leaving the space underneath the
      // arch open to the workshop background.
      function arch(cx, cy, rx, ry, thickness, c) {
        for (let j = 0; j <= ry; j++) {
          const outer = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.3)) ** 2));
          const inner = j >= ry - thickness ? 0 :
            Math.round((rx - thickness) * Math.sqrt(1 - (j / (ry - thickness)) ** 2));
          r(cx - outer, cy - j, outer - inner + 1, 1, c);
          r(cx + inner, cy - j, outer - inner + 1, 1, c);
        }
      }
      arch(6, -65, 85, 83, 23, ink);
      arch(6, -65, 83, 81, 18, p[4]);
      arch(2, -65, 79, 81, 13, p[1]);
      arch(1, -65, 78, 79, 12, p[2]);
      arch(1, -65, 77, 78, 2, p[0]);
      arch(1, -65, 70, 70, 10, ink);
      arch(1, -65, 68, 68, 6, graphite[3]);
      for (let i = -4; i <= 4; i++) {
        const theta = i * 0.25;
        const startX = Math.round(1 + Math.sin(theta) * 62), startY = Math.round(-65 - Math.cos(theta) * 62);
        const endX = Math.round(1 + Math.sin(theta) * 68), endY = Math.round(-65 - Math.cos(theta) * 68);
        line(startX, startY, endX, endY, 2, ink);
      }
      // A removable sensor cartridge at the crown.
      box(-21, -148, 48, 23, 5, ink);
      box(-19, -146, 44, 19, 4, p[4]);
      box(-18, -146, 39, 16, 3, p[2]);
      r(-14, -145, 30, 2, p[0]);
      box(-12, -142, 29, 11, 2, ink);
      status(-7, -140);
      for (const dir of [-1, 1]) {
        const x = dir === -1 ? -85 : 79;
        box(x - 9, -95, 30, 80, 10, ink);
        box(x - 7, -93, 26, 76, 8, p[4]);
        box(x - 6, -91, 18, 68, 6, p[2]);
        r(x - 4, -85, 3, 53, p[1]);
        oval(x, -56, 22, 38, ink);
        oval(x, -56, 20, 35, graphite[3]);
        oval(x, -56, 17, 33, graphite[4]);
        for (let j = 0; j < 7; j++) r(x - 14, -76 + j * 6, 28, 2, ink);
      }
      // The split bridge of the visor leaves a notch between the two lenses.
      for (let i = 0; i < 4; i++) {
        const inset = i * 2, a = [ink, p[4], p[0], p[2]][i];
        box(-90 + inset, -94 + inset, 166 - inset * 2, 59 - inset * 2, 13 - i, a);
        for (const x of [-90, 1]) box(x + inset, -77 + inset, 75 - inset * 2, 61 - inset * 2, 15 - i, a);
      }
      box(-83, -87, 152, 47, 9, p[5]);
      box(-81, -85, 148, 42, 8, ink);
      for (const x of [-81, 0]) {
        box(x, -72, 67, 47, 9, ink);
        box(x + 3, -73, 61, 44, 8, s[0]);
      }
      box(-78, -82, 142, 36, 7, s[0]);
      for (let i = 0; i < 11; i++) {
        const y = -76 + i * 4;
        for (const x of [-74, 6]) r(x, y, 54, 1, s[1]);
      }
      // Reflections of the workshop windows in the smoked lenses.
      for (let j = 0; j < 27; j++) {
        const dx = Math.floor(j * 0.7);
        r(-55 - dx, -78 + j, 11, 1, j < 10 ? s[2] : s[1]);
        r(-41 - dx, -78 + j, 3, 1, s[2]);
        r(42 - dx, -78 + j, 7, 1, s[1]);
      }
      r(-54, -78, 11, 2, s[3]);
      // Signal traces converge on the central optical processor.
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const x = -8 + dir * (24 + i * 6), end = -8 + dir * (38 + i * 8);
          const y = -65 + i * 7, yy = y + (i - 1) * 7;
          const c = i <= cpu ? s[4] : s[2];
          line(-8 + dir * 12, y, x, y, 2, c);
          line(x, y, x + dir * 7, yy, 2, c);
          line(x + dir * 7, yy, end, yy, 2, c);
          oval(end, yy, 3, 3, s[3]);
          oval(end, yy, 1, 1, s[5]);
        }
      }
      box(-26, -77, 37, 37, 7, ink);
      box(-24, -75, 33, 33, 6, s[3]);
      box(-22, -73, 29, 29, 5, s[0]);
      if (advanced) smile(-8, -58, 2);
      else {
        oval(-8, -58, 11, 11, s[3]);
        oval(-8, -58, 8, 8, s[0]);
        oval(-8, -58, 5, 5, lamp);
        r(-10, -61, 4, 3, s[5]);
      }
      oval(83, -54, 20, 31, ink);
      oval(83, -54, 18, 29, p[4]);
      oval(81, -55, 16, 27, p[2]);
      oval(81, -55, 12, 21, p[5]);
      oval(81, -55, 10, 19, rubber);
      oval(81, -55, 7, 15, s[3]);
      oval(81, -55, 5, 13, ink);
      r(80, -63, 2, 16, lamp);
      if (!advanced) cable([[83, -26], [83, -10], [72, -4], [28, -4], [19, -11], [19, -17]]);
      else {
        for (const x of [-69, 23]) {
          box(x, -21, 34, 17, 5, ink);
          box(x + 2, -19, 30, 13, 4, graphite[3]);
          for (let i = 0; i < 5; i++) r(x + 5 + i * 5, -15, 3, 5, i <= ram ? lamp : metal);
        }
      }
      spark(-65, -91, p[0]);
    }

    ctx.save();
    try {
      if (type === 'console') consoleSystem();
      else if (type === 'phone') {
        if (year < 2007) handset();
        else smartphone();
      } else if (type === 'wearable') watch();
      else if (type === 'neural') headset();
      else if (year >= 1999) workstation();
      else {
        desktop();
        keyboard();
      }
      globalThis.drawMods?.(ctx, spec);
    } finally {
      ctx.restore();
    }
  };
})();

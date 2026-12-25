(() => {
  'use strict';

  const tones = ['#9ce7a4', '#ffd479', '#ff9879', '#c1a8ff'];
  const foliage = [
    ['#245d51', '#4b9d72', '#82d699'],
    ['#265e52', '#529575', '#acd586'],
    ['#215858', '#428e83', '#79c5a1'],
    ['#244c5d', '#4d8494', '#83c9c4']
  ];
  const { PI, sin, cos, min, max, sqrt } = Math;

  window.GardenBloom = function (ctx, {
    x, y, width, height, kind = 0, seed = 1, t = 0, grow = 1, pulse = 0,
    color = tones[kind], rare = false, motion = true
  }) {
    if (!(width > 0 && height > 0 && grow > 0)) return;

    // Work in a 100-unit bed with positive Y pointing towards the sky.
    const unit = min(width, height * .88) / 100;
    const H = height / unit;
    const random = i => {
      const n = sin(seed * 19.137 + i * 75.331) * 43758.5453;
      return n - Math.floor(n);
    };
    const time = motion ? t : 0;
    const phase = random(0) * 2 * PI;
    const sway = sin(time * .86 + phase) * 2.8 + sin(time * 1.37 + phase * 3) * .9;
    const lean = (random(1) - .5) * 10 + sway;
    const bow = 6 + random(2) * 7;
    const [shade, green, light] = foliage[kind];
    const ivory = '#fff8d5';
    const hair = max(.52, .48 / unit);
    const open = .46 + .54 * min(1, grow * grow * 1.2) + pulse * .055;
    const frost = rare ? '#fffbd7' : color;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale((random(3) < .5 ? -1 : 1) * unit * sqrt(grow), -unit * grow);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.globalAlpha *= min(1, grow * 5);

    function fill(ink) {
      ctx.fillStyle = ink;
      ctx.fill();
    }
    function stroke(ink, size) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = size;
      ctx.stroke();
    }
    function dot(a, b, r, ink) {
      ctx.beginPath();
      ctx.arc(a, b, r, 0, 2 * PI);
      fill(ink);
    }
    function wash(a, b, radius, strength) {
      const halo = ctx.createRadialGradient(a, b, 0, a, b, radius);
      halo.addColorStop(0, color);
      halo.addColorStop(1, color + '00');
      ctx.save();
      ctx.globalAlpha *= strength;
      ctx.fillStyle = halo;
      ctx.fillRect(a - radius, b - radius, 2 * radius, 2 * radius);
      ctx.restore();
    }
    function glint(a, b, size, index) {
      const r = size * (.68 + .32 * sin(time * 2.3 + phase + index * 2.7) + pulse * .4);
      ctx.beginPath();
      ctx.moveTo(a, b + r);
      for (const side of [1, -1]) {
        ctx.quadraticCurveTo(a, b, a + side * r * .68, b);
        ctx.quadraticCurveTo(a, b, a, b - side * r);
      }
      fill(ivory);
    }
    function gradient(h, start, middle, end) {
      const ink = ctx.createLinearGradient(0, 0, 0, h);
      ink.addColorStop(0, start);
      ink.addColorStop(.57, middle);
      ink.addColorStop(1, end);
      return ink;
    }

    // The branch and all its leaf attachments share the same cubic curve.
    function branch(a, b, c, d, bend, size) {
      const dx = c - a, dy = d - b;
      const p = dx * .32 + bend, q = dx * .72 - bend * .62;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.bezierCurveTo(a + p, b + dy / 3, a + q, b + dy * 2 / 3, c, d);
      stroke(shade, size + .95);
      stroke(light, size);
      stroke('#ecffcf99', hair * .72);
      if (rare) {
        const shimmer = ctx.createLinearGradient(a, b, c, d);
        const band = .5 + .35 * sin(time * 1.6 + phase + c * .04);
        shimmer.addColorStop(band - .15, color + '00');
        shimmer.addColorStop(band, ivory);
        shimmer.addColorStop(band + .15, color + '00');
        stroke(shimmer, size + .42);
      }
      return u => {
        const v = 1 - u;
        return [a + u * (3 * v * (v * p + u * q) + u * u * dx), b + u * dy];
      };
    }

    // A folded blade. The bright face and the dark face meet along the midrib.
    function blade(a, b, dx, dy, breadth, back, front, vein) {
      const length = Math.hypot(dx, dy);
      const nx = -dy / length * breadth, ny = dx / length * breadth;
      const cx = a + dx * .46 + nx * .48, cy = b + dy * .46 + ny * .48;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.bezierCurveTo(a + .28 * dx + nx * 1.55, b + .28 * dy + ny * 1.55,
        a + .68 * dx + nx, b + .68 * dy + ny, a + dx, b + dy);
      ctx.bezierCurveTo(a + .54 * dx - nx * .35, b + .54 * dy - ny * .35,
        a + .33 * dx - nx, b + .33 * dy - ny, a, b);
      fill(back);
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.bezierCurveTo(a + .28 * dx + nx * 1.55, b + .28 * dy + ny * 1.55,
        a + .68 * dx + nx, b + .68 * dy + ny, a + dx, b + dy);
      ctx.quadraticCurveTo(cx, cy, a, b);
      fill(front);
      if (vein) {
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.quadraticCurveTo(cx, cy, a + dx, b + dy);
        if (length > 24 && breadth > 4) {
          for (let j = 1; j <= 3; j++) {
            const u = j * .16;
            const v = 1 - u;
            const px = v * v * a + 2 * u * v * cx + u * u * (a + dx);
            const py = v * v * b + 2 * u * v * cy + u * u * (b + dy);
            ctx.moveTo(px, py);
            ctx.lineTo(px + dx * .16 + nx * v * .72, py + dy * .16 + ny * v * .72);
          }
        }
        stroke(vein, hair);
      }
    }

    function leaves(stem, count, limit) {
      for (let i = 0; i < count; i++) {
        const side = i % 2 ? 1 : -1;
        const u = .035 + i / count * limit;
        const [a, b] = stem(u);
        const dx = side * (26 + random(i + 8) * 10 - u * 10) - a * .65;
        const dy = min(H * .28, 54) * (.55 + random(i + 14) * .48) * (1 - u * .36);
        const broad = kind === 3 ? 4.7 : 6.9;
        blade(a, b, dx, dy + sway * side * u, broad * (1 - u * .52),
          i % 3 ? shade : green, i % 3 ? green : light, light);
        if (rare && i % 3 === 0) glint(a + dx, b + dy + sway * side * u, 2.2, i);
      }
    }

    function frond(endX, top, direction, r, count, spread, main) {
      // The spiral grows directly out of the last section of the rachis.
      const endY = top - r * .93;
      const stem = branch(0, 0, endX, endY, direction * (main ? bow : -8), main ? 2.1 : 1.36);
      for (let i = 0; i < count; i++) {
        const u = .1 + .83 * i / count;
        const reach = spread * (.36 + .64 * sin(PI * (u + .07))) * (1 - .38 * u);
        for (const side of [-1, 1]) {
          const [a, b] = stem(u + side * .14 / count);
          const dx = side * min(46 - side * a, reach * (.85 + .15 * random(i + 30)));
          const dy = min(endY / count * 1.24, reach * .75) + side * sway * .27;
          const size = min(reach * .25, endY / count * .54);
          blade(a, b, dx, dy, size, main ? green : shade,
            main ? (u > .6 ? color : light) : green, main && i % 2 === 0 ? '#deffc6b0' : null);
          if (rare && i % 4 === 2) glint(a + dx, b + dy, 2.5, i + side);
        }
      }
      const cx = endX + direction * r;
      wash(cx, endY, r * 2.1, .16 + .22 * pulse);
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      let a, b;
      for (let j = 1; j <= 40; j++) {
        const theta = j * .255;
        const radius = r * (1 - .022 * j);
        a = cx - direction * cos(theta) * radius;
        b = endY + sin(theta) * radius;
        ctx.lineTo(a, b);
      }
      stroke(green, r * .29);
      stroke(color, r * .19);
      dot(a, b, r * .185, ivory);
      for (let i = 0; i < 5; i++) {
        const angle = .35 + i * .41;
        dot(cx - direction * cos(angle) * r * 1.16, endY + sin(angle) * r * 1.12,
          .64 + i * .115, frost);
      }
      if (rare || pulse > .15) glint(a, b, 4, count);
    }

    function bell(a, b, scale, tilt, index) {
      ctx.save();
      ctx.translate(a, b);
      ctx.rotate(tilt + sin(time * 1.2 + index + phase) * .06);
      ctx.scale(scale * open, scale);
      wash(0, -18, 24, .21 + .25 * pulse);
      // The visible inner lip throws a warm light onto three hanging anthers.
      ctx.beginPath();
      ctx.ellipse(0, -20, 12, 3.8, 0, 0, 2 * PI);
      fill('#b5673d');
      for (let i = -1; i <= 1; i++) {
        const low = -30 + Math.abs(i) * 4;
        ctx.beginPath();
        ctx.moveTo(i * 2, -17);
        ctx.quadraticCurveTo(i * 3, -23, i * 5, low);
        stroke(color, .94);
        dot(i * 5, low, i ? 1.34 : 2, ivory);
      }
      ctx.beginPath();
      ctx.moveTo(-13, -20);
      ctx.bezierCurveTo(-6, -15, -12, -1, 0, 0);
      ctx.bezierCurveTo(12, -1, 6, -15, 13, -20);
      ctx.quadraticCurveTo(10, -23, 6, -20);
      ctx.quadraticCurveTo(0, -26, -6, -20);
      ctx.quadraticCurveTo(-10, -23, -13, -20);
      fill(gradient(-23, '#c77836', color, '#fff3a7'));
      stroke('#ffe49e', .7);
      ctx.beginPath();
      ctx.moveTo(-1, -2);
      ctx.bezierCurveTo(-6, -6, -3, -14, -6, -20);
      ctx.moveTo(1, -2);
      ctx.bezierCurveTo(6, -6, 3, -14, 6, -20);
      stroke('#fff7bdc9', 1);
      blade(0, 1, -7, -6, 2.8, green, light);
      blade(0, 1, 6, -5, 2.5, shade, green);
      if (rare) glint(-5, -12, 4.5, index);
      ctx.restore();
    }

    function lily(a, b, scale, angle) {
      ctx.save();
      ctx.translate(a, b);
      ctx.rotate(angle);
      ctx.scale(scale * open, scale * open);
      wash(0, 0, 39, .24 + .22 * pulse);
      const petal = gradient(29, '#bb4048', color, '#ffdcc0');
      const reverse = gradient(25, '#9c3549', '#e66759', color);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate(i * 2 * PI / 3 + (i < 3 ? PI / 3 : 0));
        if (i < 3) ctx.scale(.95, .88);
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.bezierCurveTo(-10, 7, -8, 19, 3, 29);
        ctx.bezierCurveTo(1, 19, 15, 11, 0, -1);
        fill(i < 3 ? reverse : petal);
        stroke('#ffd5a891', .68);
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.quadraticCurveTo(-4, 12, 2, 26);
        stroke('#fff1bdad', .82);
        for (let k = 0; k < 3; k++) dot(k % 2 ? -3.4 : 1.8, 8 + k * 3, .76, '#a73644');
        if (rare) glint(3, 28, 3, i);
        ctx.restore();
      }
      dot(0, 0, 5.2, '#ffc366');
      for (let i = 0; i < 7; i++) {
        const rad = 2 * PI * i / 7;
        const dx = 10 * cos(rad), dy = 9 * sin(rad) + 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dx * .6 + 2, dy * .4, dx, dy);
        stroke(ivory, .8);
        dot(dx, dy, 1.25, '#ffea90');
      }
      dot(0, 0, 2.7, ivory);
      ctx.restore();
    }

    function iris(a, b, scale, angle) {
      ctx.save();
      ctx.translate(a, b);
      ctx.rotate(angle);
      ctx.scale(scale * open, scale * open);
      wash(0, 12, 39, .2 + .26 * pulse);
      // Slender filaments rise through the gaps between translucent facets.
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 8, 24, side * 22, 32);
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 16, 17, side * 32, 13);
        stroke('#c9caffba', .78);
        dot(side * 22, 32, 1.65, frost);
        dot(side * 32, 13, 1.25, frost);
        if (rare) glint(side * 22, 32, 4.5, side);
      }
      const crystal = gradient(38, '#6751aa', color, '#f2e7ff');
      const shadow = gradient(38, '#453f8a', '#8e80dc', color);
      for (const i of [-2, 2, 0, -1, 1]) {
        ctx.save();
        ctx.rotate(i * .62);
        if (i) ctx.scale(1, Math.abs(i) === 2 ? .76 : .86);
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(-8, 16);
        ctx.lineTo(0, 38);
        ctx.lineTo(7, 20);
        ctx.closePath();
        fill(shadow);
        stroke('#e7dbffcb', .74);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, 16);
        ctx.lineTo(0, 38);
        ctx.lineTo(1.7, 17);
        ctx.closePath();
        fill(crystal);
        ctx.beginPath();
        ctx.moveTo(-8, 16);
        ctx.lineTo(1.7, 17);
        ctx.lineTo(7, 20);
        ctx.moveTo(1.7, 17);
        ctx.lineTo(0, 38);
        stroke('#faf6ffac', .65);
        ctx.restore();
      }
      for (const side of [-1, 1]) {
        blade(0, 1, side * 22, -9, 6, '#6455a6', color, '#e1e1ff');
        blade(0, 2, side * 15, 11, 4, '#9583e6', '#e3dcff', ivory);
      }
      dot(0, 3, 4, '#ffe4a0');
      glint(0, 4, 7, 0);
      if (rare) glint(0, 37, 4, 3);
      ctx.restore();
    }

    if (kind === 0) {
      const pairs = min(14, max(8, Math.floor(H / 16)));
      frond(25 + sway * .62, H * (.6 + random(11) * .12), 1, 7.6, pairs - 3, 22, false);
      frond(-28 + sway * .4, H * (.45 + random(10) * .13), -1, 6, pairs - 4, 19, false);
      frond(lean - 8, H - 3, 1, 12 * open, pairs, 31, true);
    } else if (kind === 1) {
      const neck = H - 21;
      const stem = branch(0, 0, lean - 7, neck, bow, 2.15);
      leaves(stem, 6, .54);
      // Stagger the bells on alternating sides of the stem.
      const count = H > 172 ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const side = i % 2 ? 1 : -1;
        const u = .38 + i * .53 / count;
        const [a, b] = stem(u);
        const dx = side * (26 + random(22 + i) * 4) + sway * u;
        const rise = min(19, H * .09);
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.bezierCurveTo(a + side * 9, b + rise, dx - side * 3, b + rise * 1.6, dx, b + rise * .57);
        stroke(green, 1.7);
        stroke(light, hair);
        bell(dx, b + rise * .57, .7 + .13 * random(i + 44), side * .14, i);
      }
      // The terminal flower hangs from a higher, more pronounced crook.
      ctx.beginPath();
      ctx.moveTo(lean - 7, neck);
      ctx.bezierCurveTo(lean - 8, H + 4, lean + 12, H + 4, lean + 12, H - 12);
      stroke(green, 2.8);
      stroke(light, 1.45);
      bell(lean + 12, H - 12, 1.12, .09, 6);
    } else {
      const isIris = kind === 3;
      const top = H - (isIris ? 38 : 29) * open;
      const stem = branch(0, 0, lean, top, -bow, 2.35);
      leaves(stem, isIris ? 7 : 6, .69);
      const bloom = isIris ? iris : lily;
      const [a, b] = stem(.33);
      const sideX = -25 + sway * .6;
      const sideY = top * (.69 + random(21) * .085);
      branch(a, b, sideX, sideY, -12, 1.42);
      bloom(sideX, sideY, .56, .34 + sway * .018);

      const [c, d] = stem(.5);
      const budX = 25 + sway * .65;
      const budY = top * .82;
      branch(c, d, budX, budY, 8, 1.3);
      blade(budX, budY, 8, 19, 6.5, isIris ? '#8464bd' : '#c35051', color, ivory);
      blade(budX, budY, 10, 9, 3.8, shade, light);
      blade(budX, budY, -2, 11, 3, shade, green);
      if (rare) glint(budX + 8, budY + 19, 3.8, 5);
      bloom(lean, top, 1, (random(17) - .5) * .29 + sway * .017);
    }
    ctx.restore();
  };
})();

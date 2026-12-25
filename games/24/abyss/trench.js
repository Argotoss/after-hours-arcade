'use strict';
window.AbyssTrench = (() => {
  const { random, polygon, ellipse, grad, glow, fish } = window.Seascape;
  const { sin, cos, PI } = Math;

  // A soft wash with a long falloff, drawn in the caller's coordinate system.
  function haze(c, x, y, rx, ry, ink, strength) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    c.globalAlpha *= strength;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, ink);
    g.addColorStop(.42, ink + '80');
    g.addColorStop(1, ink + '00');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function well(c, R) {
    haze(c, 740, 10, 870, 460, '#164e9d', .68);
    haze(c, 818, 57, 486, 250, '#1b9ba8', .63);
    haze(c, 795, 78, 198, 104, '#9df2e3', .48);

    // Refraction opens the shafts into a fan. Leave gaps of unlit water.
    for (let i = 0; i < 36; i++) {
      const x = 740 + (R() - .5) * 490, y = 52 + R() * 48;
      const end = x + (x - 940) * .79, depth = 270 + R() * 365;
      const width = 3 + R() ** 3 * 62;
      polygon(c, [[x, y], [x + width, y], [end + width * 2.4, depth], [end, depth]],
        grad(c, 0, y, 0, depth, ['#80eee900', '#7bd5ff0a', '#579fff00']));
    }

    // Torn, overlapping veils of plankton around the skylight.
    for (let i = 0; i < 65; i++) {
      const a = R() * 2 * PI, r = .32 + R() * .84;
      const x = 802 + cos(a) * 600 * r, y = 55 + sin(a) * 121 * r;
      haze(c, x, y, 45 + R() * 195, 8 + R() * 26, i % 3 ? '#081937' : '#56dbce', .09 + R() * .19);
    }
    for (let i = 0; i < 130; i++) {
      const a = R() * PI * 2, r = 30 + R() ** 1.4 * 365;
      const span = .09 + R() * .92, points = [];
      for (let j = 0; j <= 10; j++) {
        const t = a + span * j / 10;
        const x = cos(t) * r, y = sin(t) * r * .225;
        points.push([804 + x, 72 + y - x * .048 + 4 * sin(t * 5 + r * .07) + R() * 2]);
      }
      const [x, y] = points[5];
      polygon(c, [...points, [x, y + 1 + R() * 3]], i % 4 ? '#96ffeb1c' : '#07153924');
    }
    haze(c, 800, 66, 117, 41, '#b9fff4', .49);
  }

  // The farther pinnacles dissolve in blue silt. The two near walls frame
  // a narrow channel and a broken basalt window on the right.
  function walls(c) {
    haze(c, 272, 524, 443, 343, '#17527b', .36);
    haze(c, 1285, 463, 384, 340, '#354b99', .35);
    haze(c, 826, 852, 697, 289, '#106279', .3);
    const ridge = (d, top, base) => {
      c.fillStyle = grad(c, 0, 270, 0, 920, [top, base]);
      c.fill(new Path2D(d));
    };
    ridge('M0 238L79 371 141 393 160 325 177 308 182 465 216 490 283 398 292 341 318 303 322 403 347 431 365 530 417 569 438 518 458 502 471 632 532 669 556 652 579 706 661 757 706 844 834 811 888 732 912 680 927 696 963 656 979 588 1013 539 1019 597 1058 553 1087 433 1101 442 1111 502 1149 466 1183 343 1197 367 1226 239 1247 218 1240 391 1269 425 1337 391 1500 133V900H0Z',
      '#0b204a94', '#06102ca8');
    ridge('M0 167L61 234 64 299 99 319 104 421 126 435 162 546 180 520 203 403 225 379 230 511 266 553 278 610 319 629 333 550 358 495 354 601 389 701 424 717 462 690 508 749 578 783 617 900H0Z',
      '#081936', '#030a1c');
    ridge('M1500 141L1454 200 1423 321 1376 349 1361 415Q1268 435 1231 514L1211 467 1186 505 1169 638 1119 667 1103 624 1092 659 1057 747 993 789 950 900H1500Z M1210 738Q1227 466 1350 467L1328 525 1320 636 1287 676 1279 741Z',
      '#091834', '#040b20');
    ridge('M0 366L42 399 64 541 124 584 163 687 206 698 237 641 242 701 350 832 459 900H0Z M1500 351L1451 456 1430 585 1375 643 1341 737 1304 754 1268 691 1243 813 1156 900H1500Z',
      '#050f29', '#020617');
    c.fillStyle = '#438ea41c';
    c.fill(new Path2D('M203 403L225 379 216 477 194 529Z M358 495L345 591 322 626 333 550Z M1186 505L1211 467 1191 549 1174 595Z M1260 476Q1313 420 1361 415L1301 450Z M42 399L64 541 124 584 80 562Z M1375 643L1430 585 1395 634 1341 737Z'));
    haze(c, 310, 734, 434, 134, '#0f4e71', .2);
    haze(c, 1164, 688, 525, 127, '#144879', .2);
  }

  function sea(c, w, h) {
    if (w <= 0 || h <= 0) return;
    const R = random(8371);
    c.save();
    c.fillStyle = grad(c, 0, 0, 0, h, ['#0a1e45', '#0d2b55', '#081832', '#060f25', '#030b1a']);
    c.fillRect(0, 0, w, h);
    c.save();
    c.scale(w / 1500, h / 900);
    well(c, R);
    walls(c);
    c.restore();

    // Small lanternfish move in two loose, receding streams.
    const u = Math.min(w / 1270, h / 800);
    for (const [x, y, dir, count] of [[.74, .255, -1, 21], [.19, .61, 1, 13]]) {
      for (let i = 0; i < count; i++) {
        const t = R() - .5, s = (3 + R() ** 2 * 11) * u;
        const px = (x + .23 * t) * w, py = (y + .07 * sin(4 * t) + (R() - .5) * .081) * h;
        fish(c, px, py, s, '#010b21a8', dir);
        if (s > 7) {
          for (let j = 0; j < 3; j++) ellipse(c, px + dir * s * (.6 - j * .24), py + s * .09, .78, .54, '#6cfade8a');
        }
      }
    }
    for (let i = 0; i < 465; i++) {
      const x = R() * w, y = R() * h, r = .33 + R() ** 3 * 1.08;
      ellipse(c, x, y, r, r * .82, i % 6 ? '#a4e7ff40' : '#96ffc86e');
    }
    // Colonies of tiny lights strung along the currents below the walls.
    for (const [x, y, n] of [[.07,.42,14], [.83,.64,9], [.33,.81,19], [.91,.32,11]]) {
      const ink = n % 2 ? '#6ee6ff' : '#949aff';
      for (let i = 0; i < n; i++) {
        const t = i / n, px = x * w + t * 119 * u, py = y * h + (sin(6 * t) * 13 + t * 48 + R() * 9) * u;
        const r = (.5 + R() * 1.3) * Math.max(.65, u);
        glow(c, px, py, 6 * r, ink, .14);
        ellipse(c, px, py, r, r * .74, ink + '9d');
      }
    }
    c.restore();
  }

  // Long, tilted cleavage planes meet a broken band of polished stone at the rim.
  function basalt(c, x, y, rx, ry, R) {
    const n = Math.ceil(PI * (rx + ry) / 37), rim = [], ledge = [];
    for (let i = 0; i < n; i++) {
      const a = (i + R() * .43) * 2 * PI / n;
      const d = (R() - .5) * 13, inset = 9 + R() ** 2 * 43;
      rim.push([x + (rx + d) * cos(a), y + (ry + d) * sin(a)]);
      ledge.push([x + (rx - inset) * cos(a) - 6, y + (ry - inset) * sin(a)]);
    }
    polygon(c, rim, grad(c, x, y - ry, x, y + ry, ['#173650', '#0b1a34', '#050a1e', '#151731']), '#020918', 6);
    c.save();
    c.clip();
    for (let u = x - rx - ry * .35; u < x + rx + ry * .35;) {
      const width = 18 + R() * 66;
      const v = y + (R() - .5) * ry, top = y - ry - 15, bottom = y + ry + 15;
      const a = [u + ry * .31, top], b = [a[0] + width, top], p = [u + width * .54, v];
      const d = [u - ry * .31, bottom], e = [d[0] + width, bottom];
      polygon(c, [a, b, p, d], R() < .5 ? '#32497b33' : '#02041969', '#02071b59');
      polygon(c, [b, e, d, p], R() < .5 ? '#03051896' : '#28527324');
      polygon(c, [a, p, [p[0] - 8, p[1] + 46]], '#769fc11c');
      polygon(c, [b, p, [p[0] - 16, p[1] + 9], d], null, '#04081db5', 2);
      u += width;
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = rim[i], b = rim[j], p = ledge[i], q = ledge[j];
      const lit = a[1] < y;
      polygon(c, [a, b, q, p], lit ? '#27516c' : '#242b53', '#08122c', 1.5);
      polygon(c, [b, q, p], R() < .5 ? '#061532a3' : '#07162663');
      polygon(c, [a, b, [a[0] + (p[0] - a[0]) * .32, a[1] + (p[1] - a[1]) * .32]],
        lit ? '#65c6ca68' : '#7883d05e');
      if (i % 3) polygon(c, [a, p, [p[0] + 3, p[1] + (lit ? 14 : -17)]], null, '#90c6dd42', 1.1);
    }
    c.restore();
    polygon(c, [...rim, rim[0]], null, grad(c, x, y - ry, x, y + ry, ['#77c5cb', '#3d6488', '#6570ab']), 1.7);
    return rim;
  }

  // Hollow glass chimneys, with a bright lip and a dark throat.
  function flutes(c, R, ink) {
    for (let i = -2; i <= 2; i++) {
      const h = 20 + R() * 30 - Math.abs(i) * 5, w = 3 + R() * 3;
      c.save();
      c.translate(i * 6, 4);
      c.rotate(i * .21 + R() * .16);
      polygon(c, [[-w, 0], [-w * .57, -h * .72], [-w, -h], [w, -h], [w * .64, -h * .64], [w, 0]],
        grad(c, -w, 0, w, 0, ['#183551', '#458497', '#102442', '#081830']), '#08142b');
      glow(c, 0, -h, w * 3.8, ink, .25);
      ellipse(c, 0, -h, w + 1, w * .51, ink);
      ellipse(c, .4, -h + .3, w * .76, w * .31, '#142540');
      for (let j = 0; j < 4; j++) ellipse(c, R() * w - w * .5, -h - 6 - R() * 19, .8, 1, ink + '9c');
      c.restore();
    }
  }

  function plumes(c, R, ink) {
    for (let i = -1; i <= 1; i++) {
      c.save();
      c.rotate(i * .54 + R() * .21);
      const h = 35 + R() * 33, sway = R() * 15 - 5;
      const spine = t => [sway * t + 5 * sin(t * 4), -t * h];
      const stem = [];
      for (let j = 0; j <= 13; j++) {
        const t = j / 13, [x, y] = spine(t);
        stem.push([x, y]);
        if (j < 3) continue;
        const side = j % 2 ? 1 : -1, width = (3 + sin(t * PI) * 7) * side;
        polygon(c, [[x, y], [x + width * .68, y - 2], [x + width, y - 9], [x + width * .26, y - 5]], ink + '7a');
        ellipse(c, x + width, y - 9, 1.15, 2.1, ink, side * .52);
      }
      polygon(c, stem, null, '#42809b', 1.7);
      const [x, y] = spine(1);
      glow(c, x, y, 16, ink, .29);
      ellipse(c, x, y, 1.9, 3.1, '#cefff5');
      c.restore();
    }
  }

  function reef(c, shapes) {
    const R = random(39117);
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (const [x, y, rx, ry] of shapes) {
      const rim = basalt(c, x, y, rx, ry, R);
      for (let i = 0; i < rim.length; i++) {
        const [px, py] = rim[i];
        if (px < -40 || px > c.canvas.width + 40 || py < -60 || py > c.canvas.height + 60) continue;
        const angle = Math.atan2((px - x) / (rx * rx), (y - py) / (ry * ry));
        const ink = sin(i * .27 + x) > .3 ? '#9aabff' : '#55e6d1';
        c.save();
        c.translate(px, py);
        c.rotate(angle);
        c.translate(0, 5);
        // Keep tall growths in islands so the collision boundary stays readable.
        if (i % 5 === 1 && R() < .8) {
          haze(c, 0, -8, 69, 63, ink, .16);
          if (R() < .5) flutes(c, R, ink);
          else plumes(c, R, ink);
        }
        if (R() < .66) {
          glow(c, 0, 0, 30, ink, .13);
          for (let j = 0; j < 12; j++) {
            const u = (R() - .5) * 42, v = R() ** 2 * 19 - 5, s = .7 + R() ** 2 * 4.7;
            ellipse(c, u, v, s * 1.22, s, '#081931');
            ellipse(c, u, v - 1, s, s * .78, j % 4 ? ink + '82' : '#b5ffee');
            if (s > 2) ellipse(c, u, v, s * .62, s * .47, '#194061');
          }
        }
        c.restore();
      }
    }
    c.restore();
  }

  return { sea, reef };
})();

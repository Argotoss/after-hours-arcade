window.paintPorcelain = function (ctx, level) {
  const c = ctx, tau = Math.PI * 2, opening = 308;
  const ink = '#102f50', blue = '#164a86', lapis = '#2265a3';
  const milk = '#fff6dc', gilt = '#dba544', glint = '#fff1aa';
  const spice = ['#29877b', '#ba3754', '#745294'][level];
  const light = ['#9fd8b6', '#ff9c83', '#d2b5e3'][level];
  let seed = 392711 + level * 197;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function wash(g, stops) {
    for (const [t, color] of stops) g.addColorStop(t, color);
    return g;
  }
  function linear(x, y, u, v, stops) {
    return wash(c.createLinearGradient(x, y, u, v), stops);
  }
  function radial(a, b, stops) {
    return wash(c.createRadialGradient(0, 0, a, 0, 0, b), stops);
  }
  function stroke(p, color, w) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(p);
  }
  function fill(p, color) {
    c.fillStyle = color;
    c.fill(p, 'evenodd');
  }
  function dot(x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function ring(r, color, w, a = 0, b = tau) {
    c.beginPath();
    c.arc(0, 0, r, a, b);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function at(x, y, angle, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    fn();
    c.restore();
  }
  function around(n, r, start, fn) {
    for (let i = 0; i < n; i++) {
      const a = start + i * tau / n;
      at(Math.sin(a) * r, -Math.cos(a) * r, a, () => fn(i));
    }
  }
  function line(d, color, w) { stroke(new Path2D(d), color, w); }

  // Two halves of a brush impression, separated by a sliver of glaze.
  function leaf(x, y, u, v, breadth, color = blue, second = lapis) {
    const len = Math.hypot(u - x, v - y);
    at(x, y, Math.atan2(v - y, u - x), () => {
      c.scale(len, breadth);
      fill(new Path2D('M0 0 Q.22 -1 .62 -.46 Q.89 -.18 1 -.18 Q.56 .09 0 0'), color);
      fill(new Path2D('M0 .06 Q.57 .12 1 -.18 Q.42 .95 0 .06'), second);
    });
  }
  function star(x, y, r, color, points = 4) {
    const p = new Path2D();
    for (let j = 0; j < points * 2; j++) {
      const a = j * Math.PI / points, d = j % 2 ? r * .34 : r;
      p.lineTo(x + d * Math.sin(a), y - d * Math.cos(a));
    }
    p.closePath();
    fill(p, color);
  }
  function bloom(x, y, size, angle) {
    at(x, y, angle, () => {
      c.scale(size, size);
      for (let j = 0; j < 8; j++) {
        c.rotate(tau / 8);
        c.save();
        c.scale(.97 + rand() * .08, .92 + rand() * .16);
        fill(new Path2D('M0 -1 C-5 -4 -5 -11 -2 -10 Q0 -13 2 -10 C6 -11 4 -4 0 -1'),
          j % 2 ? blue : '#1c5592');
        fill(new Path2D('M-3 -8 Q-1 -11 1 -9 Q4 -9 2 -7 L0 -3Z'), lapis);
        line('M-1.8 -7.5 Q-1 -5 0 -3 L1.7 -8', '#c4dfd4', .75);
        c.restore();
      }
      dot(0, 0, 4.5, milk);
      dot(0, 0, 3.65, ink);
      for (let j = 0; j < 6; j++) {
        c.rotate(tau / 6);
        dot(0, -2.35, .9, gilt);
      }
      dot(0, 0, 1.35, glint);
    });
  }
  function berry(x, y, size) {
    dot(x, y, size + .65, milk);
    dot(x, y, size, '#72233f');
    dot(x - .25, y - .55, size * .85, spice);
    dot(x - size * .34, y - size * .45, size * .26, light);
    star(x + size * .23, y + size * .49, size * .36, ink, 5);
  }
  function cartouche(i) {
    if (level === 0) {
      bloom(0, 0, 1.05, i * .29);
      around(8, 8.6, i * .29, j => {
        dot(0, -.2, j % 2 ? .78 : 1.13, j % 2 ? milk : light);
      });
    } else if (level === 1) {
      leaf(-2, -3, -13, -8, 7);
      leaf(0, -4, 9, -11, 6, ink, lapis);
      line('M-5 0 Q-3 -5 -2 -11 M-2 -9 Q4 -8 6 -1', ink, 1.25);
      berry(-5.4, -.7, 5.2);
      berry(5, -1.7, 5.7);
      berry(.3, 5.6, 5.4);
    } else if (i % 2 === 0) {
      bloom(0, 0, 1, .2);
      star(0, 0, 9, milk);
      star(0, 0, 7, gilt);
      dot(0, 0, 1.55, spice);
    } else {
      dot(0, 0, 11.6, ink);
      dot(0, 0, 10.1, blue);
      fill(new Path2D('M1 -9 C-12 -7 -10 10 2 9 Q7 8 9 3 C-1 8 -6 -3 1 -9'), glint);
      star(4, -3.2, 4.25, milk);
      dot(-2, 7, .85, gilt);
      dot(7, .2, .8, light);
    }
  }
  function spray(side) {
    c.save();
    c.scale(side, 1);
    line('M10 2 C19 8 27 7 35 0 S46 -7 52 -1', blue, 1.55);
    line('M10 1 Q15 -6 21 -4 Q25 -3 24 0 Q23 2 21 1', lapis, 1.05);
    line('M26 5 C33 3 39 10 45 7 Q50 5 47 2 Q45 0 44 3', blue, 1.15);
    leaf(15, 5, 24, 11, 5.2);
    leaf(25, 5, 34, 10, 5.8, lapis, ink);
    leaf(30, 3, 27 + rand() * 2, -9, 6.8, ink, lapis);
    leaf(33, 1, 38.5, -8.6, 6.6);
    leaf(37, -2, 48, -6.9, 5.5, blue, lapis);
    leaf(36, 0, 42, 5, 4.2, spice, ink);
    leaf(13, -3, 19, -10, 5.2, spice, blue);
    dot(21.3, .25, 1.45, spice);
    dot(45.4, 3, 1.5, blue);
    dot(11.9, 7.7, 1.35, gilt);
    dot(24, -6.9, 1.3, gilt);
    if (level === 1) {
      berry(31.3, -5.9, 2.55);
      berry(48.5, 6, 2.35);
    } else if (level === 2) {
      star(20.8, -8, 3.2, gilt);
      star(49.7, 6, 3.15, spice);
      star(31.8, -4, 2.35, gilt);
    } else {
      leaf(28, 4, 25, -2.6, 3.9, spice, lapis);
      leaf(46, -4, 52.5, -6.7, 3.9, spice, ink);
      dot(34.5, 6.5, .95, spice);
    }
    c.restore();
  }

  c.save();
  c.translate(390, 400);
  c.lineJoin = c.lineCap = 'round';
  const field = new Path2D();
  field.rect(-390, -400, 840, 800);
  field.moveTo(opening, 0);
  field.arc(0, 0, opening, 0, tau);
  c.clip(field, 'evenodd');

  // The foot of the saucer and its twenty gently pressed flutes.
  const flute = a => 1.95 * Math.cos(20 * a) - .37 * Math.cos(40 * a)
    + .3 * Math.sin(7 * a) + .17 * Math.cos(33 * a);
  function scallop(r, depth = 1) {
    const p = new Path2D();
    for (let j = 0; j < 960; j++) {
      const a = j * tau / 960, rr = r + flute(a) * depth;
      p.lineTo(rr * Math.sin(a), -rr * Math.cos(a));
    }
    p.closePath();
    return p;
  }
  const plate = scallop(373);
  for (let j = 10; j > 0; j--) {
    at(3, 9, 0, () => fill(scallop(372 + j * 1.15), 'rgba(0,9,21,.082)'));
  }
  at(0, 3.3, 0, () => {
    stroke(plate, '#091e32', 2.9);
    fill(plate, '#805d3c');
  });
  const gold = linear(-276, -268, 274, 269, [
    [0, '#9d592a'], [.09, '#ffde7e'], [.17, '#fff0a7'], [.26, '#b9762b'],
    [.43, '#f4c864'], [.6, '#a35f27'], [.74, '#ffe08a'], [.93, '#a36429'], [1, '#eab95b']
  ]);
  stroke(plate, '#402f2b', 2.5);
  fill(plate, linear(-238, -282, 200, 303, [
    [0, '#fff9df'], [.24, '#f5edd3'], [.46, '#dde9df'], [.76, '#fff0ce'], [1, '#e0cab1']
  ]));
  fill(plate, radial(319, 375, [
    [0, '#0f325de0'], [.23, '#335a7980'], [.42, '#7296a32e'], [.63, '#fffad511'],
    [.83, '#fffde060'], [.93, '#96b5bc68'], [1, '#71513680']
  ]));
  around(20, 349, tau / 40, () => {
    fill(new Path2D('M-13 13 Q-5 -1 0 -21 Q1 0 5 13Z'), '#22587919');
    fill(new Path2D('M0 -21 Q4 4 7 12 L13 12 Q6 -2 0 -21'), '#fffdeb73');
    line('M0 -19 Q-1 -12 0 -8', '#7d8f8e80', .75);
  });
  stroke(scallop(371.3), gold, 3.55);
  stroke(scallop(369.2), '#92512d', .8);
  stroke(scallop(368.1), milk, 1.2);
  stroke(scallop(366.3, .91), ink, 1.65);
  stroke(scallop(364.3, .82), lapis, .68);
  ring(338, ink, 1.8);
  ring(339.9, gold, 1);
  around(20, 352.5, 0, i => {
    spray(-1);
    spray(1);
    cartouche(i);
  });
  around(20, 351, tau / 40, () => {
    star(0, 0, 5.7, ink);
    star(0, 0, 3.55, gilt);
    dot(0, -7, 1.45, spice);
    dot(0, 7, 1.25, blue);
  });
  around(100, 368, 0, i => {
    const y = -flute(i * tau / 100);
    dot(0, y, .94, i % 5 ? blue : gilt);
  });
  // Diagonal graver cuts follow each flute, thinning out towards its crest.
  around(20, 371.3, tau / 40, i => {
    for (let k = -9; k <= 9; k++) {
      const x = k * 2.45 + rand() * .52;
      const angle = (i + .5) * tau / 20 + x / 371.3;
      const y = -flute(angle) + x * x / 742.6;
      const len = 1.18 - Math.abs(k) / 14 + rand() * .27;
      const p = new Path2D();
      p.moveTo(x - .83, y + len);
      p.lineTo(x + .83, y - len);
      stroke(p, k % 3 ? '#77401d9c' : '#fffbc9c2', .6);
    }
  });
  for (let j = 0; j < 170; j++) {
    const a = rand() * tau, r = 370.3 + rand() * 2.3 + flute(a);
    ring(r, j % 4 ? '#fff1abbd' : '#95492299', .35 + rand() * .85,
      a - Math.PI / 2, a - Math.PI / 2 + .003 + rand() * .028);
  }

  // Dry pigment caught in the tooth of the paper. Keep the grain fixed on redraw.
  const flecks = ['#122d523b', '#a34e213f', '#fffce694', '#fff9d764', '#3b65763c'];
  function dust(x, y) {
    const w = .28 + rand() * rand() * 1.33;
    c.fillStyle = flecks[Math.floor(rand() * flecks.length)];
    c.fillRect(x, y, w, .4 + rand() * .85);
    if (rand() < .095) c.fillRect(x + 1.9, y - .7, .72 * w, .8);
  }
  function porcelainGrain(inner, outer, count) {
    for (let j = 0; j < count; j++) {
      const a = rand() * tau, r = inner + (outer - inner) * rand();
      dust(Math.sin(a) * r, -Math.cos(a) * r);
    }
    for (let j = 0; j < count / 35; j++) {
      const a = rand() * tau, r = inner + (outer - inner) * rand();
      ring(r, j % 3 ? '#fffae15c' : '#4a505b45', .3 + rand() * .42, a,
        a + .002 + rand() * .028);
    }
  }
  porcelainGrain(336, 370, 9200);

  // The pierced handle is cast in one piece, with the feet tucked under the lip.
  const ear = new Path2D(
    'M300 -70 C316 -73 321 -89 337 -89 C346 -89 353 -81 365 -82 ' +
    'C398 -85 421 -63 427 -32 C429 -22 434 -18 434 -8 Q434 -3 431 0 ' +
    'Q434 4 434 9 C433 19 429 20 427 32 C421 63 398 85 365 82 ' +
    'C352 81 346 89 337 89 C321 89 316 73 300 70 Z ' +
    'M315 -49 C336 -47 342 -58 364 -57 C392 -56 402 -30 402 0 ' +
    'C402 30 392 56 364 57 C342 58 336 47 315 49 Z');
  const crown = new Path2D(
    'M313 -62 C331 -65 328 -79 349 -71 S375 -73 391 -62 ' +
    'C409 -50 417 -26 417 0 C417 26 409 50 391 62 ' +
    'S368 65 349 71 C328 79 331 65 313 62');
  for (let j = 7; j >= 1; j--) {
    at(3.2, 6 + j * .55, 0, () => {
      fill(ear, '#00162b13');
      stroke(ear, '#00162b0b', j * 2.25);
    });
  }
  at(1, 3.1, 0, () => {
    stroke(ear, ink, 2.6);
    fill(ear, '#98764f');
  });
  stroke(ear, '#462f24', 2.35);
  fill(ear, linear(344, -85, 399, 86, [
    [0, '#fff3cb'], [.22, '#fffae6'], [.45, '#e1ede8'], [.7, '#fff5db'], [1, '#bc9b7c']
  ]));
  c.save();
  c.clip(ear, 'evenodd');
  stroke(ear, '#1d456535', 19);
  stroke(ear, '#30506e38', 11.5);
  stroke(crown, '#fffbdf91', 14);
  stroke(crown, '#ffffefa1', 7);
  stroke(ear, '#754123', 7.7);
  stroke(ear, gold, 6.1);
  stroke(ear, '#fff1ad', 1.7);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    line('M318 79 Q331 62 321 41 M324 81 Q337 62 327 42', '#92522a', 3.5);
    line('M318 79 Q331 62 321 41 M324 81 Q337 62 327 42', gilt, 2.1);
    line('M329 84 Q341 62 332 48', ink, 1.3);
    line('M341 82 Q350 74 365 77 C404 80 423 47 425 16', '#925927a3', .95);
    line('M344 57 Q363 50 381 60 C394 66 402 53 395 50', blue, 1.25);
    line('M342 69 C354 64 365 75 381 68 S405 52 410 35 Q415 21 416 10', blue, 1.75);
    line('M410 36 Q396 49 396 40 Q397 36 401 37 Q404 39 402 41', lapis, 1.45);
    leaf(415, 14, 424, 23, 6.8, ink, lapis);
    leaf(414, 15, 408, 27, 6.7);
    leaf(412, 27, 420, 38, 7.6, blue, spice);
    leaf(410, 36, 402, 29, 5.1, ink, lapis);
    leaf(406, 46, 415, 49, 5.65);
    leaf(400, 55, 406, 63, 5.9, spice, ink);
    leaf(392, 62, 399, 68, 5.6);
    leaf(381, 68, 390, 73, 6.4, ink, lapis);
    leaf(375, 69, 366, 60, 6.1, spice, blue);
    leaf(365, 69, 355, 74, 5.6);
    leaf(359, 68, 350, 60, 6);
    dot(400.5, 40, 1.8, spice);
    dot(390, 56, 1.8, gilt);
    dot(385, 54, 1.2, ink);
    dot(421.4, 13, 1.3, gilt);
    bloom(341, 69, .76, .2);
    for (let j = 0; j < 17; j++) {
      const a = j * .068 + .09;
      at(368 + 36 * Math.sin(a), 58 * Math.cos(a), -a, () => {
        line('M-1.5 .4 L.9 5.4', '#16375c6b', .62);
        line('M-.65 .4 L1.5 4', '#fff4c989', .5);
      });
    }
    c.restore();
  }
  at(417, 0, Math.PI / 2, () => cartouche(1));
  line('M329 -82 Q335 -87 343 -83 M365 -79 Q390 -81 405 -64 M412 -56 Q422 -43 424 -28',
    '#fffcde', 2);
  line('M404 -3 Q407 27 391 48 M370 59 Q352 58 343 59', '#fffef3cf', 1.8);
  for (let j = 0; j < 1700; j++) dust(312 + rand() * 122, rand() * 178 - 89);
  c.restore();

  // The flared bowl casts a cool, softer shadow over the lower saucer.
  at(3.5, 6, 0, () => dot(0, 0, 345, radial(319, 345, [
    [0, '#051935d9'], [.38, '#0b2444ac'], [.6, '#1535526c'], [.79, '#0c2b4826'], [1, '#0b365200']
  ])));
  dot(0, 0, 337, radial(328, 337, [[0, '#062443b8'], [.4, '#08264966'], [1, '#12325800']]));
  at(0, 2, 0, () => ring(329, '#594436', 3.6));
  dot(0, 0, 330, linear(-218, -232, 210, 230, [
    [0, '#fffbdf'], [.26, '#fff2d6'], [.59, '#f4eddd'], [.81, '#f9f0da'], [1, '#ddc3a2']
  ]));
  ring(330, '#492f28', 1.7);
  ring(328.7, gold, 3.3);
  ring(326.7, '#926234', .96);
  ring(325.6, '#fffada', 1.15);
  ring(322.1, ink, 5.55);
  ring(322.2, ['#165575', '#243e7b', '#363472'][level], 4.1);
  ring(319.1, gold, .8);

  // A continuous narrow band of hand-painted rice grains and gilt stitches.
  around(112, 322, 0, i => {
    const wobble = rand() * .45 - .225;
    at(0, wobble, 0, () => {
      if (level === 0) {
        leaf(-7.3, 1.2, -.8, -.95, 2.75, '#fff0bd', '#8ccbbb');
        leaf(.8, -1.2, 7.3, 1.3, 2.75, '#b9daca', '#fff2c7');
      } else if (level === 1) {
        line('M-6 1.25 Q-3 -2 0 -.3 Q3 -2 6 1.25', '#ffecb6', 1.1);
        dot(0, .7, 1.18, '#fc8978');
      } else {
        star(0, 0, 2.4, i % 2 ? glint : milk);
        dot(-4.3, 0, .68, light);
        dot(4.3, 0, .68, light);
      }
      dot(8.9, 0, i % 4 ? .94 : 1.32, glint);
    });
  });

  // Glazed inner wall. The opening itself is reserved for the moving tea.
  dot(0, 0, 318.5, linear(-210, -215, 210, 215, [
    [0, '#7799a4'], [.24, '#c2d5ce'], [.58, '#fff0d3'], [.86, '#fffbe3'], [1, '#e1d4b8']
  ]));
  dot(0, 0, 318.5, radial(opening, 318.5, [
    [0, '#373739a8'], [.18, '#81592d30'], [.49, '#e3b57f12'], [.81, '#ffffed98'], [1, '#fffae6e6']
  ]));
  ring(317.3, '#fffce3', 1.25);
  ring(315.9, '#977e5c70', .75);
  ring(310.25, '#7f4b24', 2.9);
  ring(310.2, gold, 2.1);
  ring(308.45, '#462d26', 1.05);
  // Short, broken hatching in the shaded half of the turned porcelain.
  around(88, 313.8, 0, i => {
    const depth = Math.cos(i * tau / 88 + .7);
    if (depth < .09) return;
    c.globalAlpha *= depth * .62;
    for (let j = 0; j < 5 + rand() * 4; j++) {
      at(j * 2.12 - 8, 0, -.3, () => {
        c.scale(1, .6 + rand() * .44);
        line('M-.8 1.6 Q.1 -.2 .35 -1.6', '#1d4565a8', .63);
      });
    }
  });
  for (let j = 0; j < 148; j++) {
    const a = rand() * tau, r = j % 2 ? 328.45 : 310.1;
    ring(r + (rand() - .5) * 1.75, j % 5 ? '#fff4afbd' : '#944727a3',
      .3 + rand() * .8, a, a + .002 + rand() * .038);
  }
  porcelainGrain(309, 329, 5310);
  for (const [a, b] of [[3.31, 3.56], [3.77, 4.09], [4.13, 4.32], [4.86, 4.94], [.59, .75], [1.32, 1.46]]) {
    ring(329.1, '#fff7bcd9', 1.25, a, b);
    ring(326.1, '#ffffe6b8', 1.4, a + .045, b + .02);
    ring(313.6, '#fffce37d', 1.1, a - .05, b - .081);
    ring(310.6, '#fff7bce6', .92, a + .04, b + .042);
  }
  c.restore();
};

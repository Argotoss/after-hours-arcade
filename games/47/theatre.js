// Last Light Cinema — the painted house behind the projection and puzzle.
window.drawTheatre = function drawTheatre(ctx) {
  const c = ctx;
  c.save();
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.shadowColor = 'transparent';
  c.filter = 'none';
  c.setLineDash([]);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const stops = (g, colors) => {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  const hor = (x, w, ...colors) => stops(c.createLinearGradient(x, 0, x + w, 0), colors);
  const vert = (y, h, ...colors) => stops(c.createLinearGradient(0, y, 0, y + h), colors);
  const glow = (x, y, rx, ry, ...colors) => {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    rect(-1, -1, 2, 2, stops(c.createRadialGradient(0, 0, 0, 0, 0, 1), colors));
    c.restore();
  };
  const path = (d, fill, stroke, weight = 1) => {
    const shape = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke(shape);
    }
  };
  const oval = (x, y, rx, ry, color) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  const mirror = paint => {
    paint();
    c.save();
    c.translate(1200, 0);
    c.scale(-1, 1);
    paint();
    c.restore();
  };
  const brass = ['#251611', '#926237', '#efc887', '#79502c', '#362018'];
  const molding = (x, y, w, h) => rect(x, y, w, h,
    w > h ? vert(y, h, ...brass) : hor(x, w, ...brass));
  let seed = 4709;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Chased gold lozenge with a faceted garnet in the centre.
  function brooch(x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    path('M0 -14 L13 0 L0 14 L-13 0Z', hor(-13, 26, ...brass), '#3a1915', 1.5);
    path('M0 -11 L10 0 L0 11 L-10 0Z', '#2b1115', '#f0be68');
    path('M0 -8 L7 0 L0 8 L-7 0Z', vert(-8, 16, '#ef935c', '#7b101e', '#e23e28'));
    path('M0 -8 L2 0 L-7 0Z', '#ffbc7966');
    path('M0 8 L2 0 L7 0Z', '#270715a6');
    oval(-2, -3, 1.35, 1, '#ffe4a3');
    c.restore();
  }

  // Deep, uninterrupted pool of blue-black under the play field.
  rect(0, 0, 1200, 820, vert(0, 820, '#120b11', '#060e16', '#03070e'));
  glow(600, 507, 648, 425, '#0b2029', '#081720', '#04091000');
  rect(118, 330, 964, 435, vert(330, 435, '#01040988', '#07192308', '#01040a77'));

  function seat(x, y, size, light) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    const rim = light ? '#a64c39' : '#66312a';
    const plush = light ? ['#762233', '#4b101f', '#240a16', '#100812']
      : ['#521627', '#300e1b', '#170914', '#080711'];
    path('M-42 51 L-41 15 Q-41 3 -29 1 Q0 -4 29 1 Q41 3 41 15 L42 51Z',
      '#090710', '#02050a', 4);
    path('M-39 49 L-38 15 Q-38 5 -28 3 Q0 -2 28 3 Q38 5 38 15 L39 49Z',
      vert(1, 46, ...plush), rim, 1.15);
    path('M-34 46 L-33 16 Q-32 8 -25 7 Q0 3 25 7 Q32 8 33 16 L34 46',
      null, '#1a0812', 1.7);
    path('M-32 25 L-31 16 Q-30 10 -24 9 Q0 5 24 9 Q30 10 31 16 L32 25',
      null, light ? '#963644' : '#6a2133', 1);
    path('M-34 7 Q-23 1 5 2', null, light ? '#dc8261' : '#905044', 1.15);
    path('M-34 12 Q-31 6 -23 5 C-9 3 19 3 28 6 Q7 5 -19 7 Q-29 8 -34 12Z',
      light ? '#df694449' : '#bc553435');
    path('M-39 49 L-38 15 Q-38 5 -28 3 Q0 -2 28 3 Q38 5 38 15 L39 49Z',
      hor(-39, 78, '#100611b0', '#14061100', '#f5704209', '#14061100', '#090511ba'));
    for (const k of [-21, 21]) {
      path('M' + k + ' 11 q-2 9 0 29', null, '#13071460', 1.6);
    }
    path('M34 50 L34 32 Q34 27 41 27 Q48 27 48 32 L50 50Z', '#0b0810', '#382124');
    oval(41, 30, 6, 2.2, '#62372b');
    oval(40, 29.5, 4, 1, '#b67948');
    c.restore();
  }

  function wing() {
    rect(0, 0, 147, 770, hor(0, 147, '#090810', '#28141c', '#110d17', '#04060b'));
    for (let x = 5; x < 128; x += 12) {
      rect(x, 337, 10, 338, hor(x, 10, '#0b080f', '#331d24', '#170f18'));
      rect(x, 337, 0.8, 320, '#a4713c44');
    }
    molding(128, 317, 6, 450);
    rect(137, 320, 3, 448, '#79512e');
    rect(143, 320, 1, 448, '#3c2a22');
    for (let y = 343; y < 760; y += 52) {
      path('M136 ' + y + ' l3 5 -3 5 -3 -5Z', '#9c6a37', '#382018');
    }
    path('M11 338 H117 V500 L64 562 L11 500Z', '#100f19', '#6e472b', 1.5);
    path('M17 339 H111 V498 L64 550 L17 498Z', '#131722', '#422d25');
    for (let i = -4; i <= 4; i++) {
      path('M64 496 L' + (64 + i * 11) + ' 344', null, '#76502e77');
    }
    for (const flip of [-1, 1]) {
      c.save();
      c.translate(64, 0);
      c.scale(flip, 1);
      path('M0 345 H46 V387 H40 V372 H33 V363 H23 V354 H0Z',
        vert(345, 42, '#7b4d2a', '#2a1c1c', '#513521'), '#a47238');
      path('M0 351 H29 V358 H37 V368 H43 V380 M0 540 L42 496 V460 L31 487 L0 523',
        null, '#76512d', 1.25);
      path('M0 530 L35 489 V473 L24 494 L0 518Z', '#5e3926');
      c.restore();
    }
    brooch(64, 351, 0.72);
    brooch(64, 532, 0.6);
    glow(64, 423, 105, 150, '#ffb34e88', '#ac4a143b', '#70211000');
    path('M64 365 L101 427 L64 516 L27 427Z', '#26151a', '#a16b37', 2);
    path('M64 376 L94 427 L64 501 L34 427Z', '#4e251c', '#674423');
    for (let i = -2; i <= 2; i++) {
      const top = 391 + Math.abs(i) * 11;
      const left = 59 + 11 * i;
      rect(left, top, 10, 464 - top, vert(top, 464 - top, '#f6ac55', '#ffe8a1', '#bf5722'));
      rect(left + 1, top, 1.4, 461 - top, '#fff3bf');
      rect(left + 7, top, 1.2, 460 - top, '#a7461d66');
      molding(left - 0.5, top - 2, 11, 3);
    }
    path('M39 440 Q64 450 89 440 M39 444 Q64 454 89 444', null, '#a8662a', 1.4);
    path('M33 451 Q64 462 95 451 L86 465 L72 472 L64 491 L56 472 L42 465Z',
      vert(452, 39, ...brass), '#241216');
    path('M35 452 Q64 461 93 452', null, '#f9c778', 2);
    glow(64, 427, 62, 80, '#ffe89866', '#ff9d3200');
    for (let r = 0; r < 5; r++) {
      const y = 566 + r * 42;
      const scale = 0.67 + r * 0.063;
      rect(0, y - 10, 126, 46, vert(y - 10, 46, '#080910', '#17101a'));
      rect(0, y - 9, 126, 1, '#58311e');
      seat(80 - 4 * r, y, scale, r % 2 === 0);
      seat(80 - 4 * r - 84 * scale, y, scale, r % 2 === 0);
      glow(126, y + 11, 17, 9, '#ffa74462', '#fc6c1500');
      rect(123, y + 10, 6, 1.6, '#e59d50');
    }
  }
  mirror(wing);

  // Stepped proscenium surrounds the exact 900 by 270 projection opening.
  rect(116, 0, 968, 329, '#120c11');
  rect(125, 3, 950, 323, hor(125, 950, '#44261d', '#24151b', '#44261d'));
  molding(126, 0, 948, 6);
  molding(136, 19, 928, 7);
  molding(136, 24, 8, 288);
  molding(1056, 24, 8, 288);
  rect(144, 26, 912, 284, '#211615');
  rect(147, 31, 906, 276, '#bd874d');
  rect(149, 33, 902, 272, '#301c13');
  rect(150, 34, 900, 270, '#050508');
  mirror(() => {
    // Narrow fluted pilasters with chased, stepped capitals and bases.
    rect(121, 26, 15, 281, hor(121, 15, '#080711', '#302022', '#160f15'));
    for (let x = 123; x <= 132; x += 3) {
      rect(x, 34, 1, 268, '#895633');
      rect(x + 1, 34, 1, 268, '#0f0b11');
    }
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(0, sign === 1 ? 26 : 307);
      c.scale(1, sign);
      molding(117, 0, 29, 5);
      molding(120, 5, 23, 4);
      molding(122, 10, 20, 2);
      path('M123 14 H140 L132 44Z', hor(123, 17, ...brass), '#61341c');
      path('M127 16 H136 L132 33Z', '#2b1718');
      c.restore();
    }
    for (let i = 0; i < 7; i++) {
      const y = 70 + 32 * i;
      path('M132 ' + y + ' l3 13 -3 13 -3 -13Z', '#734529', '#bc8549', 0.75);
      oval(132, y + 13, 1.4, 2.8, '#251619');
    }
    rect(145, 33, 1, 271, vert(33, 271, '#6d4223', '#ddaa59', '#704526'));
    brooch(134, 179, 0.9);
  });
  for (let x = 150; x < 1050; x += 30) {
    c.save();
    c.translate(x, 6);
    path('M0 12 L15 1 L30 12 M7 12 L15 6 L23 12', null, '#946139', 1.2);
    oval(15, 10, 1.5, 1.5, '#d7a860');
    c.restore();
  }
  // The crown is shallow enough to leave the full film visible.
  mirror(() => {
    path('M600 -2 H495 L505 7 H517 L525 14 H543 L554 21 H570 L581 28 H600Z',
      vert(0, 29, '#704328', '#221418', '#492618'), '#bd8646', 1.25);
    path('M600 3 H507 L516 6 H565 L578 13 H600Z M600 11 H528 L537 14 H559 L580 21 H600Z',
      vert(0, 22, '#fbda8b', '#a0652d', '#edb75c'));
    for (let i = 0; i < 6; i++) {
      const x = 555 + 7 * i;
      const y = 1 + (5 - i) * 0.65;
      path('M600 27 L' + x + ' ' + y + ' l5 -2Z',
        vert(1, 27, '#e8b45f', '#895023', '#382119'), '#512b1a', 0.75);
    }
  });
  brooch(600, 14, 1.1);

  function curtain() {
    const edge = 'M-2 -3 H140 C139 80 119 165 80 211 Q70 221 77 236 C88 259 123 295 129 324 Q113 334 99 327 Q81 337 64 328 Q45 337 30 328 Q11 335 -2 329Z';
    c.save();
    c.clip(new Path2D(edge));
    rect(-2, -3, 146, 342, '#330916');
    // Pleats become narrow at the rope, then open out into a scalloped skirt.
    for (let i = 0; i < 11; i++) {
      const x = i * 15 - 9;
      const waist = 8 + i * 6.85;
      const hem = i * 14 - 8;
      for (let j = 0; j < 17; j++) {
        const t = j / 16;
        const a = x + t * 15;
        const b = waist + t * 6.85;
        const d = hem + t * 14;
        const shine = Math.pow(0.5 - 0.5 * Math.cos(t * Math.PI * 2), 1.6);
        const v = (0.78 + 0.16 * Math.sin(i * 2.6) + i * 0.025) * shine;
        const color = 'rgb(' + Math.round(44 + v * 116) + ',' + Math.round(5 + v * 18) + ',' + Math.round(17 + v * 25) + ')';
        path('M' + a + ' -5 C' + a + ' 81 ' + (b + 22) + ' 183 ' + b + ' 223 C' + (b - 3) + ' 243 ' + (d - 9) + ' 278 ' + d + ' 342',
          null, color, 1.85);
      }
    }
    rect(-2, 0, 148, 340, vert(0, 340, '#0a030cca', '#590a1300', '#1d061423', '#080311a8', '#18081129', '#0b06138f'));
    glow(122, 94, 103, 180, '#ff673520', '#e0321700');
    rect(0, 0, 64, 340, hor(0, 64, '#070510c7', '#15051000'));
    // Narrow creases and little glints where the velvet is gathered.
    for (let i = 0; i < 16; i++) {
      const x = 6 + i * 4.5;
      const reach = 20 + random() * 48;
      path('M' + x + ' 224 q' + (1 + random() * 8) + ' -14 ' + (8 + 0.22 * i) + ' -' + reach + 'Z',
        i % 3 ? '#1306125c' : '#fa55441f');
      path('M' + x + ' 227 q-3 13 ' + (i * 1.6 - 6) + ' ' + (reach * 0.86) + 'Z',
        i % 3 ? '#0c061361' : '#ff77482e');
    }
    for (let i = 0; i < 2100; i++) {
      rect(random() * 140, random() * 332, 0.65, 1 + random() * 1.8,
        i % 2 ? '#f8997010' : '#07040c29');
    }
    c.restore();
    path(edge, null, '#4d281d', 2);
    path('M137 0 C136 80 116 165 77 211 Q67 221 74 236 C85 259 120 295 126 323 Q113 330 99 323 Q81 333 64 324 Q45 333 30 324 Q11 331 0 325',
      null, '#c58a46', 1.7);
    path('M132 0 C131 80 112 165 73 211', null, '#7b3923', 1);
    path('M-4 198 Q30 223 78 214 L76 229 Q36 241 -4 213Z', vert(201, 34, ...brass), '#311914', 1.6);
    path('M-4 203 Q30 229 77 219 M-4 210 Q30 236 76 226', null, '#d4a25a', 1.8);
    for (let i = 0; i < 18; i++) {
      const t = i / 18;
      const x = 74 * t;
      const y = 205 + 41 * t - 25 * t * t;
      path('M' + x + ' ' + y + ' l3 6', null, '#4b2619', 1.1);
    }
    path('M75 224 Q102 227 91 259', null, '#b77536', 3.5);
    path('M75 223 Q99 228 90 257', null, '#f8cc77');
    oval(91, 257, 5, 6, hor(86, 10, ...brass));
    path('M88 262 Q83 275 81 285 Q90 290 101 285 Q97 269 94 262Z', hor(81, 20, ...brass), '#704421');
    molding(85, 261, 12, 4);
    brooch(72, 222, 0.8);
    // Scalloped pelmet with a fine double bullion fringe.
    path('M-3 -5 H142 V7 Q99 62 61 48 Q18 41 -3 22Z',
      vert(0, 55, '#360717', '#791427', '#280716'), '#381318');
    for (let i = 0; i < 4; i++) {
      const dy = -9 * i;
      c.save();
      c.translate(0, dy);
      path('M-2 17 Q26 40 62 42 Q98 51 142 2 Q103 58 61 47 Q25 43 -2 17Z',
        i % 2 ? '#a92a3566' : '#2c0615b3');
      c.restore();
    }
    path('M-3 22 Q18 41 61 48 Q99 62 142 7 M-3 18 Q18 37 61 44 Q99 58 142 3',
      null, '#d6a757', 1.25);
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 29; i++) {
        const t = i / 29;
        const u = 1 - t;
        const x = k ? 61*u*u + 198*u*t + 142*t*t : -3*u*u + 36*u*t + 61*t*t;
        const y = k ? 48*u*u + 124*u*t + 7*t*t : 22*u*u + 82*u*t + 48*t*t;
        rect(x, y + 0.8, 1, 3 + (i % 3 === 0 ? 2 : 0), i % 2 ? '#b77a38' : '#70411e');
      }
    }
  }
  mirror(curtain);

  rect(134, 307, 932, 22, '#170f14');
  molding(132, 307, 936, 4);
  molding(130, 324, 940, 5);
  for (let x = 165; x < 1050; x += 30) {
    path('M' + (x - 6) + ' 318 l6 -4 6 4 -6 4Z',
      vert(314, 8, '#a4713c', '#3c241c', '#7f4b24'), '#281515');
    oval(x, 318, 1.7, 1.7, '#c38745');
  }
  for (let x = 150; x <= 1050; x += 30) {
    oval(x, 317.5, 6.2, 5.2, '#64381b');
    oval(x, 317.5, 5.1, 4.1, '#271515');
    glow(x, 317, 17, 12, '#ffc258ad', '#f991231f', '#fa631000');
    oval(x, 317, 3.4, 3, '#fac16b');
    oval(x, 316.5, 2.5, 2, '#fff0bd');
    glow(x, 325, 10, 2, '#ffbe5959', '#ec862000');
  }
  rect(0, 765, 1200, 55, '#05070c');
  rect(146, 766, 908, 1, '#543323');
  for (let i = 0; i <= 15; i++) seat(12 + i * 79, 773 + 3 * Math.cos(i * 0.79), 0.92, true);
  for (let i = 0; i <= 14; i++) seat(-4 + i * 89, 799 + 4 * Math.cos(i * 0.88), 1.04, false);
  // Quiet, fixed grain. Repainting the cache never moves the texture.
  for (let i = 0; i < 26000; i++) {
    const x = Math.floor(random() * 1200);
    const y = Math.floor(random() * 820);
    if (x >= 150 && x < 1050 && y >= 34 && y < 304) continue;
    rect(x, y, 1, 1, i % 2 ? '#bed0c708' : '#00000624');
  }
  c.restore();
};

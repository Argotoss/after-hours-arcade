/* Brass Tides · animals of the midnight water */
window.AbyssDrifters = (() => {
  'use strict';

  const {sin, cos, PI} = Math;
  const sides = [-1, 1];
  const pearl = '#fffde2', ice = '#defff8', ink = '#06172d';

  // All path strings are fixed drawings. Articulation happens in local joint
  // transforms, so a second animal or a new frame can reuse the same paths.
  const plates = new Map();
  function paint(c, d, fill, edge, width = 1) {
    let path = plates.get(d);
    if (!path) {
      path = new Path2D(d);
      plates.set(d, path);
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(path);
    }
  }

  function jewel(c, x, y, radius, color, flare = 0) {
    const {ellipse} = window.Seascape;
    ellipse(c, x, y, radius * 2.45, radius * 2.45, color + '2a');
    ellipse(c, x, y, radius, radius, color);
    ellipse(c, x, y, radius * .55, radius * .55, pearl);
    if (flare > 1) {
      c.save();
      c.translate(x, y);
      c.scale(flare, flare);
      paint(c, 'M0 -1Q.055 -.07 .78 0Q.055 .07 0 1Q-.055 .07 -.78 0Q-.055 -.07 0 -1Z', pearl);
      c.restore();
    }
  }

  // A train of light following a vein or an arm, in the coordinates of the skin.
  function run(c, d, distance, color, width, length, gap) {
    c.save();
    c.setLineDash([length, gap]);
    c.lineDashOffset = -distance;
    paint(c, d, null, color, width);
    c.restore();
  }

  const bellRim = 'M-94 -33Q-89 -15 -73 -20Q-63 -4 -46 -12Q-31 6 -16 -6Q0 10 16 -6Q31 6 46 -12Q63 -4 73 -20Q89 -15 94 -33';
  const hood = bellRim + 'C90 -80 53 -116 0 -116S-90 -80 -94 -33Z';
  const silk = 'M-9 -26C-27 4 9 10 -7 33S11 65 -1 84Q-8 96 2 110C-1 86 23 79 9 58C-3 40 22 33 12 13Q1 -5 11 -26Z';
  const pleat = 'M-6 -19C-20 1 17 10 0 35S19 62 4 84Q-1 91 2 104';

  function bellflower(c, t, pulse, light, bonded) {
    const {grad, glow, ellipse} = window.Seascape;
    const breath = sin(t * 2.12);
    const spread = 1 + .044 * breath + .09 * pulse;
    const mint = '#85ffcf';
    c.rotate(-.085 + .042 * sin(t * .93));
    glow(c, 0, -49, 147, '#19e3a9', .08 + .26 * light);
    ellipse(c, 0, -26, 91 * spread, 29, '#082e49d9');
    ellipse(c, 0, -22, 79 * spread, 22, '#34deb067');

    // Hair-fine fishing threads. Each bead follows the same travelling wave
    // as its strand, with a different delay for the long central tentacles.
    const wire = grad(c, 0, -20, 0, 122, ['#6bffe8', '#57ceceae', '#9cacec95', '#83ffeeb5']);
    for (let j = -5; j <= 5; j++) {
      const root = j * 15 * spread;
      const length = 143 - Math.abs(j) * 9 + sin(j * 3.8) * 12;
      const phase = t * 1.75 + j * 1.17;
      const bead = (t * .32 + (j + 5) * .27) % 1;
      const bend = u => root * (1 + u * (.09 + .24 * pulse)) +
        (6 + u * 8) * sin(phase - 7.8 * u) * u + 7 * sin(t - u * 3) * u;
      c.beginPath();
      c.moveTo(root, -22);
      for (let n = 1; n <= 16; n++) c.lineTo(bend(n / 16), -22 + length * n / 16);
      c.strokeStyle = wire;
      c.lineWidth = j % 2 ? 1.5 : .85;
      c.stroke();
      if (j % 2 || bonded) {
        jewel(c, bend(bead), -22 + length * bead, 1 + 1.3 * light, mint);
        jewel(c, bend(1), length - 22, 1.4 + light, '#b8fff6');
      }
    }

    const veil = grad(c, -14, 0, 15, 0, ['#bbffe696', '#14b1a3b8', '#98ffe398', '#6293db66']);
    for (let j = -1; j <= 1; j++) {
      c.save();
      c.translate(j * 30 * spread, -1);
      c.transform(j === -1 ? -1 : 1, 0, .13 * sin(t * 1.5 + j * 2) + j * pulse * .18, j ? .81 : 1.1, 0, 0);
      paint(c, silk, veil, '#85fae692', 1.1);
      paint(c, 'M-8 -14C-24 8 15 13 -4 36C-14 52 15 62 5 80C22 65 -6 51 9 36C24 18 -6 5 -8 -14Z', '#c4ffe975');
      paint(c, pleat, null, '#d4fff0bf', 1.6);
      run(c, pleat, t * 43 + j * 23, bonded ? pearl : mint, 1.3 + light, 5, 37);
      c.restore();
    }

    c.save();
    c.translate(0, -23);
    c.scale(spread, 1 - .058 * breath - .055 * pulse);
    c.translate(0, 23);
    const dome = grad(c, -15, -119, 8, 1, ['#c5ffde', '#39deb3e8', '#048993d9', '#064664e6', '#1fc0a7cf']);
    const rib = grad(c, 0, -111, 0, -9, ['#f7ffe6de', '#68fff32b', '#a8ffcb9c']);
    paint(c, hood, dome, '#aaffdf', 2);
    for (const side of sides) {
      c.save();
      c.scale(side, 1);
      paint(c, 'M3 -115C51 -99 76 -57 73 -20Q63 -4 46 -12C55 -39 31 -90 3 -115ZM0 -115C22 -82 27 -41 16 -6Q9 1 0 2Z', rib);
      paint(c, 'M3 -115C51 -99 76 -57 73 -20M3 -115C31 -90 55 -39 46 -12M0 -115C22 -82 27 -41 16 -6', null, '#c2ffe5b8', 1.3);
      paint(c, 'M12 -110C64 -90 80 -59 84 -30M13 -106Q60 -61 59 -21M8 -103Q40 -53 32 -14', null, '#93fbd895');
      paint(c, 'M6 -110Q54 -107 79 -69M85 -57L86 -54', null, '#f4ffe4c7', 2);
      c.restore();
    }
    paint(c, 'M-85 -51C-77 -89 -29 -117 6 -110Q-52 -95 -63 -66Q-80 -43 -85 -51Z', '#f3ffde65');
    paint(c, 'M-68 -82Q-54 -99 -26 -106M-73 -74L-75 -70', null, ice, 3);

    // A six-petalled lantern shows through the bell. The inner whorl only
    // opens after the animal learns the reply.
    c.save();
    c.translate(0, -54);
    const bloom = .85 + .08 * sin(t * 2.12 - 1) + .27 * pulse + .12 * light;
    c.scale(bloom, bloom * .88);
    glow(c, 0, 0, 52, '#a7ffc6', light * .56);
    for (let j = 0; j < 6; j++) {
      c.rotate(PI / 3);
      paint(c, 'M0 -3C-6 -7 -16 -22 0 -36C16 -22 6 -7 0 -3Z', '#68ffc779', '#c4ffdb', 1.6);
      paint(c, 'M0 -3Q-7 -18 0 -30Q7 -18 0 -3Z', '#047c827d');
      if (bonded) {
        paint(c, 'M1 -4Q4 -21 14 -24Q16 -13 1 -4Z', '#fff8abcf');
        jewel(c, 0, -36, 2, '#fff998');
      }
    }
    glow(c, 0, 0, 24, '#ffe56e', .48 + .48 * light);
    jewel(c, 0, 0, 4 + light * 2, '#ffe974', 9 + pulse * 10);
    c.restore();

    paint(c, bellRim, null, '#043d58ab', 5);
    paint(c, bellRim, null, mint, 2.5);
    run(c, bellRim, t * 46, pearl, 2.8, 9 + pulse * 15, 33);
    for (let j = -9; j <= 9; j++) {
      const x = j * 9.5, y = -14 - j * j * .25;
      const spark = (.5 + .5 * cos(t * 3.4 - Math.abs(j) * .86)) ** 3;
      ellipse(c, x - 2, y - 7 - 5 * cos(j * 4.7), 1.1, 1.45, '#cdffe0bf');
      jewel(c, x, y, .9 + (j % 2 ? 1 : .4) + spark * light, '#fff59c',
        (bonded ? 7 : 3) * spark + pulse * 4);
    }
    c.restore();
  }

  // The glasswing's leading spar folds twice. Both sections share the
  // vertical hinge at x = 96 so the translucent membrane stays sealed.
  const fan = 'M12 -48C42 -58 70 -34 96 -39L96 9Q85 12 77 25Q55 21 43 37Q27 33 9 48Z';
  const foil = 'M96 -39C119 -43 136 -59 155 -72C141 -46 151 -23 124 -18Q107 -16 96 9Z';
  const spar = 'M14 -47C42 -57 70 -33 96 -38';
  const wingtip = 'M96 -38C119 -42 136 -58 154 -71';
  const lash = 'M0 26C-3 83 63 48 78 81Q85 96 68 101';
  const wingLights = [[28,-39],[39,-36],[50,-30],[61,-25],[73,-23],[84,-24],[94,-28],[105,-32],[116,-38],[127,-46],[137,-54]];

  function glasswing(c, t, pulse, light, bonded) {
    const {grad, glow, ellipse} = window.Seascape;
    const wave = t * 1.68;
    const blue = '#8ff9ff', lilac = '#d7bdff';
    c.rotate(-.095 + .07 * sin(t * .82));
    glow(c, 0, -16, 145, '#527dff', .1 + light * .27);
    c.save();
    c.transform(1, .12 * sin(wave - 1), .14 * sin(wave - 2), 1, 0, 0);
    paint(c, 'M-7 28C-6 87 61 48 76 81Q82 96 68 101Q88 98 80 80C64 47 7 76 7 28Z', '#5556ac', lilac, 1.2);
    paint(c, lash, null, blue, 1.35);
    run(c, lash, t * 67, ice, 2.5, 6, 32);
    jewel(c, 68, 101, 2.2 + light, lilac, 5 + pulse * 6);
    c.restore();

    for (const side of sides) {
      const angle = wave + side * .17;
      const bank = sin(angle) * .128 - .085 * pulse;
      const fold = sin(angle - 1.12);
      c.save();
      c.transform(side, bank, 0, 1, 0, 0);
      const membrane = grad(c, 32, -55, 62, 40, ['#77e4fff2', '#4c86e09c', '#5743a763', '#c783f688', '#79f6ffc9']);
      const frost = grad(c, 14, -43, 149, -40, [blue, '#aeabff', '#ffd6fb', '#83e7ff']);
      paint(c, fan, membrane);
      paint(c, 'M13 -45Q54 -55 96 -35C62 -31 65 -6 43 37Q40 -11 13 -45Z', '#73ceff37');
      paint(c, 'M96 9Q85 12 77 25Q55 21 43 37Q27 33 9 48Q24 24 42 30Q57 15 76 20Q85 9 96 9Z', '#ddb8ff81', lilac, 1);
      paint(c, 'M14 -42Q48 -43 96 9M16 -40Q53 -28 77 25M15 -38Q49 -7 43 37M17 -26Q34 1 26 35M33 -44Q69 -25 85 11M52 -42Q74 -33 96 -10', null, '#a2e8ff99', 1.3);
      paint(c, 'M16 -45Q48 -48 96 -36Q63 -33 52 -32Q32 -46 16 -45ZM24 -27Q49 -6 43 30Q37 -9 24 -27Z', '#e3f7ff6b');
      paint(c, spar, null, '#4255afa1', 7);
      paint(c, spar, null, frost, 3.7);
      run(c, spar, t * 73, ice, 2, 14, 53);

      // Opalescent eyespots and a second row of tiny lights in the web.
      c.save();
      c.translate(58, -4);
      c.rotate(-.72);
      ellipse(c, 0, 0, 8, 16, '#322f888c');
      ellipse(c, 0, 0, 6.6, 13, '#dba6ffac');
      ellipse(c, 0, 0, 5, 10.5, '#183271');
      paint(c, 'M0 -9Q1 -3 4 0Q1 3 0 9Q-1 3 -4 0Q-1 -3 0 -9Z', bonded ? pearl : blue);
      c.restore();
      for (let j = 0; j < 7; j++) {
        const x = 34 + 8.6 * j, y = 18 - j * 3.8 + 4 * sin(j * 1.4);
        ellipse(c, x, y, .95, 1.65, '#d9faffcf', -.51);
      }
      for (let j = 0; j < wingLights.length; j++) {
        if (j === 7) {
          const hinge = fold * .32 - .19 * pulse;
          const reach = 1 - .095 * (1 - cos(angle - .66)) + pulse * .06;
          c.transform(reach, hinge, 0, 1, 96 * (1 - reach), -96 * hinge);
          paint(c, foil, grad(c, 116, -69, 130, 9, ['#9dfbffda', '#9879f7a8', '#633fa068', '#f4caff9f']));
          paint(c, 'M96 -35Q120 -38 151 -67Q127 -34 124 -18Q119 -27 96 -35Z', '#b8a9ff61');
          paint(c, 'M96 -35Q116 -31 124 -18M96 -27Q103 -22 109 -11M113 -43Q132 -38 137 -26', null, '#9deaff99', 1.2);
          paint(c, 'M155 -72C141 -46 151 -23 124 -18Q107 -16 96 9', null, lilac, 1.8);
          paint(c, wingtip, null, frost, 3.7);
          run(c, wingtip, t * 73 - 84, ice, 2, 14, 53);
          jewel(c, 154, -71, 1.8 + light, blue, 4 + pulse * 8);
        }
        const [x, y] = wingLights[j];
        const flash = (.5 + .5 * cos(t * 3.3 - j * .65)) ** 5;
        jewel(c, x, y, (j % 3 ? 1.35 : 2.3) + flash * light * 1.8, j % 3 ? blue : lilac,
          flash * light * 8 + pulse * 4);
        if (bonded && j % 2 === 0) {
          ellipse(c, x + 1, y + 6, 1.3, 2.8, pearl, -.68);
        }
      }
      c.restore();
    }

    // Paired cephalic fins frame the snout, with the keel above the wings.
    const back = grad(c, -34, 0, 34, 0, ['#8eefff', '#3455aa', '#192b68', '#6153a5', '#71edff']);
    paint(c, 'M0 -58C-42 -61 -41 -23 -25 0Q-10 22 0 53Q10 22 25 0C41 -23 42 -61 0 -58Z', back, '#96cdff', 1.9);
    for (const side of sides) {
      c.save();
      c.scale(side, 1);
      paint(c, 'M7 -54C25 -62 12 -79 27 -88C23 -73 44 -62 28 -43Q17 -53 7 -54Z', back, blue, 1.7);
      paint(c, 'M18 -57Q27 -61 25 -79Q34 -60 24 -53Z', '#d2f6ffba');
      paint(c, 'M30 -35Q18 -29 14 -11L4 26M26 -22L16 -14M23 -14L13 -6M20 -6L11 1', null, '#95dbffac', 1.55);
      ellipse(c, 24, -42, 6.7, 5.2, ink, .4);
      ellipse(c, 24, -43, 4.1, 3.3, '#ffd689', .4);
      ellipse(c, 24, -44, 2.6, 2.1, ink, .4);
      ellipse(c, 23, -45, 1.15, 1.15, ice);
      c.restore();
    }
    paint(c, 'M0 -48Q-20 -26 0 15Q20 -26 0 -48Z', '#6776de', lilac, 1.4);
    paint(c, 'M0 -42L-5 -23L0 6L5 -23Z', blue);
    glow(c, 0, -22, 38 + 18 * pulse, '#77aeff', light * .82);
    jewel(c, 0, -23, 3 + light, ice, bonded ? 13 : 7);
    for (let j = 0; j < 5; j++) jewel(c, 0, 17 + j * 6, 2.1 - j * .24, lilac);
  }

  const arms = [
    // Feeding club, recurved side arm and two shorter grasping arms.
    ['M22 18C59 15 65 76 98 52C119 37 108 11 124 6C134 2 137 18 130 27C121 37 123 55 102 64C65 82 56 36 23 41Z',
     'M27 33C60 28 70 82 104 59C123 46 118 26 128 15'],
    ['M18 18C58 19 54 74 87 81C104 85 118 75 110 67Q125 72 115 83C96 102 61 91 50 68Q39 45 13 41Z',
     'M22 34C56 43 50 80 88 87Q110 91 116 77'],
    ['M5 23C42 24 64 66 44 87C31 101 48 119 71 102C59 125 23 118 29 94C36 64 41 58 2 40Z',
     'M12 32C42 40 53 60 38 88Q27 114 57 111'],
    ['M0 22C30 24 38 45 22 69C11 86 5 102 18 120C-8 107 -3 84 7 65Q17 44 -4 39Z',
     'M4 36Q30 46 13 73Q-2 99 15 117']
  ];
  const mantle = 'M0 -93C-22 -83 -49 -39 -37 -4Q-31 13 0 17Q31 13 37 -4C49 -39 22 -83 0 -93Z';
  const plume = 'M0 0C-4 -11 -17 -26 -10 -40Q-4 -48 0 -63Q4 -48 10 -40C17 -26 4 -11 0 0Z';

  function crownSquid(c, t, pulse, light, bonded) {
    const {grad, glow, ellipse} = window.Seascape;
    const amber = '#ffb452', gilt = '#ffe692';
    const beat = sin(t * 1.86);
    c.rotate(.048 * sin(t * .95));
    glow(c, 0, -35, 155, '#ff762a', .09 + .32 * light);
    const copper = grad(c, 0, 17, 0, 117, ['#733342', '#dc6635', '#f39448', '#a83d42', '#ffbd6d']);
    for (let j = 0; j < arms.length; j++) {
      for (const side of sides) {
        const phase = 1.66 * t - j * 1.28 + side * .77;
        const bend = .15 * sin(phase) + pulse * (.28 - j * .045);
        const lift = .09 * cos(phase - .8) - .11 * pulse;
        c.save();
        c.scale(side, 1);
        c.translate(0, 22);
        c.transform(1, lift, bend, 1 + .046 * cos(phase), 0, 0);
        c.translate(0, -22);
        const [shape, cord] = arms[j];
        paint(c, shape, copper, '#ffba6f', 1.65);
        paint(c, cord, null, '#762f46b8', 4.5);
        paint(c, cord, null, amber, 1.4);
        run(c, cord, 2, '#ffe9a7', 2.6, .35, 6.2);
        run(c, cord, t * 49 + j * 21, bonded ? ice : pearl, 2.4 + light, 3 + pulse * 12, 49);
        if (j === 0) {
          ellipse(c, 126, 18, 5.8, 10.6, '#953245', .4);
          ellipse(c, 126, 18, 3.4, 8, gilt, .4);
          jewel(c, 126, 16, 2 + light, amber, 3 + 8 * pulse);
        }
        c.restore();
      }
    }

    // Leaf-shaped fins rise independently behind the mantle.
    for (const side of sides) {
      c.save();
      c.scale(side, 1);
      c.transform(1 + .065 * beat + .14 * pulse, .09 * beat, 0, 1, 0, 0);
      paint(c, 'M8 -78C44 -79 92 -43 83 0Q64 -22 46 -10Q33 0 19 -8Z',
        grad(c, 40, -74, 65, 0, ['#ffda79ba', '#e057329f', '#752b4dba', '#ff9952d9']), amber, 1.8);
      paint(c, 'M28 -63Q62 -56 80 -9M31 -51Q55 -47 69 -17M32 -41Q50 -36 57 -17M33 -30L46 -14', null, '#ffd380ac', 1.4);
      paint(c, 'M28 -68Q67 -56 78 -24Q60 -49 28 -55Z', '#fff2a54d');
      c.restore();
    }

    // A fan of seven white-hot quills. Their bases disappear under the hood.
    const gilding = grad(c, 0, -61, 0, 0, [pearl, '#ffdf76', '#f68838', '#8e3142']);
    for (let j = -3; j <= 3; j++) {
      const spark = (.5 + .5 * cos(3.2 * t - j * 1.05)) ** 3;
      c.save();
      c.translate(j * 7, -55 + 2 * Math.abs(j));
      c.rotate(j * (.302 + .015 * beat + .061 * pulse) + .022 * sin(t * 2 + j));
      c.scale(.86, 1 - Math.abs(j) * .058 + .075 * pulse);
      paint(c, plume, gilding, '#fff1aa', 1.6);
      paint(c, 'M0 -6Q-2 -23 -8 -36L0 -29L8 -36Q2 -23 0 -6Z', '#ba4c2eba');
      paint(c, 'M0 -8L0 -53M-7 -41L0 -35L7 -41', null, pearl, 1.65);
      if (bonded) paint(c, 'M0 -56L-5 -43L0 -37L5 -43Z', ice);
      jewel(c, 0, -61, 2.3 + light + 1.3 * spark, gilt, 3 + light * spark * 7 + pulse * 8);
      c.restore();
    }
    const hide = grad(c, -41, 0, 41, 0, ['#8f3442', '#ef7337', '#ffb74e', '#e4692d', '#9e3040']);
    paint(c, mantle, hide, '#ffe488', 2);
    paint(c, 'M0 -90Q-31 -53 -21 -7Q-12 -22 0 -18Q12 -22 21 -7Q31 -53 0 -90Z', '#a235346d');
    paint(c, 'M0 -81L-10 -52L0 -26L10 -52Z', '#ffb852', gilt, 1.6);
    paint(c, 'M0 -72L-5 -52L0 -39L5 -52Z', '#fff4bd');
    for (const side of sides) {
      c.save();
      c.scale(side, 1);
      paint(c, 'M9 -74Q33 -48 32 -22M16 -54Q24 -47 27 -33', null, '#ffe992c9', 2.3);
      for (let j = 0; j < 6; j++) {
        const wave = (.5 + .5 * cos(t * 3.8 + j * .91)) ** 3;
        const x = 9 + 2.8 * j, y = -66 + j * 8.2;
        jewel(c, x, y, .9 + light * 2.2 * wave, gilt, pulse * 5);
        ellipse(c, x + 5, y + 1, 1.2, 2.8, '#9c3341', -.44);
      }
      c.restore();
    }
    glow(c, 0, -57, 48, '#ffd660', .23 + .51 * light);
    jewel(c, 0, -52, 3.2 + light, gilt, 7 + 7 * pulse);

    // A broad collar, ridged brows and a pair of crescent irises.
    paint(c, 'M-41 -11Q0 -29 41 -11Q51 9 32 29Q0 47 -32 29Q-51 9 -41 -11Z', hide, amber, 2);
    paint(c, 'M-39 -8Q-15 -19 0 -7Q15 -19 39 -8Q14 -11 0 7Q-14 -11 -39 -8Z', '#873046', '#ffdf83', 1.7);
    paint(c, 'M-21 25Q0 40 21 25M-11 20Q0 28 11 20', null, '#ffed9c', 1.9);
    for (const side of sides) {
      c.save();
      c.scale(side, 1);
      c.translate(29, 7);
      c.rotate(-.28);
      ellipse(c, 0, 0, 18, 16, '#70233a');
      ellipse(c, 0, 0, 15, 14, gilt);
      ellipse(c, 1, 0, 12.6, 12.2, ink);
      ellipse(c, 1, 0, 10, 10.4, bonded ? '#7bffe9' : '#fba33b');
      ellipse(c, -1, -.4, 8.6 - 1.7 * pulse, 7.6 - 2 * pulse, ink);
      ellipse(c, -4, -4.4, 3.2, 2.5, ice);
      ellipse(c, 4, 3, 1.3, 1.3, pearl);
      c.restore();
    }
  }

  const species = [bellflower, glasswing, crownSquid];
  function draw(c, {i, x, y, t = 0, still, signal = 0, found, bonded, lit}) {
    const animal = species[i];
    if (!animal) return;
    const flash = Math.max(0, Math.min(1, signal));
    const light = Math.min(1, (bonded ? 1 : found ? .65 : .16) + (lit ? .24 : 0) + flash * .94);
    c.save();
    try {
      c.translate(x, y);
      c.lineJoin = c.lineCap = 'round';
      c.setLineDash([]);
      c.globalAlpha *= .47 + .53 * light;
      animal(c, still ? 0 : t, still ? 0 : flash, light, bonded);
      if (flash) {
        const color = ['#89ffde', '#b5caff', '#ffc86b'][i];
        window.Seascape.glow(c, 0, -22, 161, color, flash * .59);
      }
    } finally {
      c.restore();
    }
  }
  return {draw};
})();

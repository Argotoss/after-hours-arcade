(() => {
  'use strict';

  const width = 180, height = 52;
  const ink = '#1b152f', cream = '#fff4cf', pink = '#ff6591', mint = '#85ffdf';
  const names = ['Pond Chat', 'Night Shift', 'Lost &amp; Found', 'Food Court'];
  const banners = new Map();
  const limit = (n, max) => Number.isInteger(n) ? Math.max(0, Math.min(n, max)) : 0;

  // A tiny marquee alphabet keeps the signs legible on the original grid.
  const letters = {
    A:'25755', D:'65556', E:'74747', F:'74744', I:'72227', L:'44447',
    N:'57775', O:'75557', P:'65744', R:'65655', S:'74717', T:'72222',
    U:'55557', '&':'25256', ' ':'00000'
  };

  function studio(circle) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', {alpha:false});
    // Each level shares the same geography and the same windows, stars and reeds.
    let seed = 23873 + circle * 147;
    function roll(n) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor(n * seed / 4294967296);
    }
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function line(x, y, u, v, color, size = 1) {
      const steps = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
      for (let i = 0; i <= steps; i++) {
        rect(x + Math.round((u - x) * i / steps), y + Math.round((v - y) * i / steps), size, size, color);
      }
    }
    function oval(x, y, a, b, color) {
      for (let dy = -b; dy <= b; dy++) {
        const r = Math.floor((a + 0.4) * Math.sqrt(1 - (dy / (b + 0.4)) ** 2));
        rect(x - r, y + dy, 2 * r + 1, 1, color);
      }
    }
    function sky(top, horizon, base = height) {
      const paint = ctx.createLinearGradient(0, 0, 0, base);
      paint.addColorStop(0, top);
      paint.addColorStop(1, horizon);
      rect(0, 0, width, height, paint);
    }
    function glow(x, y, radius, color) {
      const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
      light.addColorStop(0, color + 'b0');
      light.addColorStop(1, color + '00');
      rect(x - radius, y - radius, radius * 2, radius * 2, light);
    }
    function spark(x, y, color = cream) {
      glow(x, y, 5, color);
      rect(x - 1, y, 3, 1, color);
      rect(x, y - 2, 1, 5, color);
      rect(x, y, 1, 1, '#ffffff');
    }
    function sign(x, y, text, color) {
      for (const ch of text) {
        for (let j = 0; j < 5; j++) {
          const bits = Number(letters[ch][j]);
          for (let k = 0; k < 3; k++) if (bits & (4 >> k)) rect(x + k, y + j, 1, 1, color);
        }
        x += 4;
      }
    }
    function bubble(x, y, kind) {
      const color = [cream, '#ff798b', '#a8fff0'][kind];
      glow(x, y, 10, color);
      rect(x - 5, y - 4, 11, 10, ink);
      rect(x - 6, y - 3, 13, 8, ink);
      rect(x - 3, y + 4, 3, 4, ink);
      rect(x - 4, y - 4, 9, 8, color);
      rect(x - 5, y - 3, 11, 6, color);
      rect(x - 3, y + 4, 2, 1, color);
      rect(x - 3, y + 5, 1, 1, color);
      if (kind === 1) {
        rect(x, y - 3, 1, 3, ink);
        rect(x, y + 1, 1, 1, ink);
      } else if (kind === 2) {
        rect(x - 2, y - 1, 5, 1, ink);
        rect(x - 1, y, 3, 1, ink);
        rect(x, y + 1, 1, 1, ink);
        for (const d of [-1, 1]) rect(x + d, y - 2, 1, 1, ink);
      } else {
        for (const d of [-2, 0, 2]) rect(x + d, y, 1, 1, ink);
      }
    }
    return {canvas, roll, rect, line, oval, sky, glow, spark, sign, bubble};
  }

  function pond(g, level) {
    const {rect, line, oval, sky, glow, sign, spark, roll, bubble} = g;
    sky('#0e2651', ['#6cdbbc', '#90e8ad', '#ffe792'][level], 31);
    glow(42, 19, 24, '#86ffb1');
    for (let i = 0; i < 13; i++) {
      const x = roll(width), y = 16 + roll(11);
      rect(x, y, 8 + roll(16), 1, '#aaffcc77');
    }
    // Reflections of the far bank break into bright horizontal flecks.
    for (let x = -6; x < width + 10; x += 6) {
      const y = 18 + roll(10);
      oval(x, 31, 8, 31 - y, '#198687');
      oval(x + 2, 32, 7, 28 - y, '#145669');
    }
    rect(0, 30, width, 22, '#155575');
    rect(0, 31, width, 5, '#218b96');
    rect(0, 30, width, 1, '#69cfb3');
    rect(0, 43, width, 9, '#163a61');
    for (let i = 0; i < 120; i++) {
      const x = roll(width), y = 31 + roll(21);
      rect(x, y, 1 + roll(9), 1, ['#30eeca66', '#16183d66', '#87ffbd66'][roll(3)]);
    }
    for (const x of [44, 90, 139]) {
      glow(x, 35, 18, '#2ff2ac');
      for (let y = 31; y < 51; y += 2) rect(x - 5 + roll(7), y, 1 + roll(9), 1, '#abffb399');
    }
    // Overhanging willow fronds, cattails and the dark near bank.
    for (const side of [-1, 1]) {
      const edge = side === 1 ? 0 : width - 1;
      for (let n = 0; n < 20; n++) {
        const x = edge + side * n * 2;
        const end = Math.max(1, 15 - n + roll(7));
        rect(x, 0, 2, end, '#0f3647');
        for (let j = 0; j < end; j += 3) {
          line(x, j, x + side * 2, j + 2, n % 3 ? '#187066' : '#1c8b73');
        }
      }
      for (let j = 0; j < 17; j++) {
        const x = edge + side * roll(22), y = 13 + roll(17);
        line(x, 33, x + side * 2, y, '#123e48');
        if (j % 4 === 1) {
          oval(x + side * 2, y, 1, 4, '#794055');
          rect(x + side * 2, y - 3, 1, 4, '#ffa675');
        }
        line(x, 33, x - side * 5, y + 3, '#186752', 2);
      }
    }
    function lily(x, y, r, flower) {
      oval(x, y + 1, r, 3, '#0a263e');
      oval(x, y, r, 3, '#218761');
      oval(x, y - 1, r - 1, 2, '#63cc80');
      line(x, y - 1, x + r - 1, y, '#17605b');
      if (!flower) return;
      glow(x, y - 5, 10, '#ffa2cc');
      for (const d of [-1, 1]) {
        line(x, y - 4, x + d * 5, y - 6, '#c14392', 2);
        line(x, y - 4, x + d * 3, y - 8, '#ff89bf', 2);
      }
      oval(x, y - 6, 1, 3, '#ffdded');
      oval(x, y - 4, 4, 1, '#ffacc8');
      rect(x - 1, y - 5, 3, 2, cream);
    }
    for (const pad of [[36,34,7,0], [130,34,7,0], [156,38,10,1], [15,39,12,1],
      [46,45,12,1], [63,48,8,0], [134,47,14,1], [170,50,16,0], [13,52,19,0]]) lily(...pad);

    // A little floating newsroom with a scalloped awning and a desk microphone.
    oval(90, 44, 31, 3, '#102f50');
    for (const x of [70, 110]) {
      rect(x - 4, 44, 8, 1, '#e78d66');
      rect(x - 2, 46, 6, 1, '#a77677');
      rect(x - 3, 48, 4, 1, '#597991');
    }
    rect(78, 45, 24, 1, '#287784');
    rect(87, 47, 18, 1, '#43919a');
    rect(68, 11, 45, 32, ink);
    rect(72, 15, 37, 19, '#713552');
    glow(90, 28, 22, '#ffa255');
    for (const x of [69, 109]) {
      rect(x, 14, 3, 29, '#b06147');
      rect(x, 17, 1, 24, '#ffb25d');
    }
    rect(67, 3, 47, 11, ink);
    rect(65, 7, 51, 8, ink);
    for (let i = 0; i < 10; i++) {
      const x = 66 + i * 5;
      const c = i % 2 ? '#f77766' : '#ffcc7b';
      rect(x, 6, 5, 7, c);
      rect(x, 12, 5, 2, i % 2 ? '#c44962' : '#f99954');
      rect(x + 1, 14, 3, 1, c);
    }
    rect(68, 4, 45, 2, '#fdae65');
    // The narrowest cards crop six pixels off the top and bottom.
    rect(78, 4, 25, 11, ink);
    rect(79, 5, 23, 9, '#823347');
    sign(81, 7, 'PRESS', cream);
    oval(90, 28, 12, 8, ink);
    oval(90, 28, 11, 7, '#64ac52');
    oval(90, 26, 11, 5, '#a1e767');
    oval(90, 32, 7, 3, '#ebfba6');
    for (const x of [84, 96]) {
      oval(x, 21, 5, 5, ink);
      oval(x, 21, 4, 4, '#b4f66e');
      oval(x, 21, 3, 3, cream);
      oval(x, 21, 2, 2, ink);
      rect(x, 20, 1, 1, cream);
      rect(x - 2, 26, 4, 2, '#ff9f91');
    }
    oval(90, 28, 3, level, ink);
    if (level) rect(89, 29, 3, 1, pink);
    rect(66, 34, 49, 8, ink);
    rect(68, 36, 45, 5, '#a75443');
    for (let x = 71; x < 111; x += 6) rect(x, 36, 1, 5, '#623747');
    rect(66, 34, 49, 2, '#ffc281');
    rect(73, 31, 10, 3, '#d6a5a1');
    rect(72, 30, 11, 2, cream);
    line(107, 33, 104, 28, ink, 2);
    oval(103, 27, 2, 3, ink);
    rect(102, 25, 2, 3, '#9896bb');
    for (const x of [85, 95]) oval(x, 34, 2, 1, '#c4f786');
    for (let i = 0; i < 17; i++) {
      const x = 20 + roll(40) + (i % 2) * 100, y = 4 + roll(22);
      glow(x, y, 3, '#cbff79');
      rect(x, y, 1, 1, cream);
    }
    for (const [x, y] of [[28,18], [54,26], [121,18], [160,10]]) spark(x, y, '#d6ff96');
    if (level) {
      bubble(56, 13, 0);
      bubble(133, 15, 2);
      spark(24, 28); spark(149, 24);
    }
    if (level === 2) {
      bubble(36, 22, 1); bubble(151, 11, 1); bubble(122, 26, 0);
      for (const x of [70, 110]) spark(x, 9);
    }
  }

  function night(g, level) {
    const {sky, roll, rect, oval, glow, line, spark, sign, bubble} = g;
    sky('#1f174f', ['#ad72ca', '#e26db4', '#ff859a'][level], 36);
    for (let i = 0; i < 74; i++) rect(roll(width), roll(28), 1, 1, '#e9b9ff');
    for (const [x, y] of [[15,12], [66,6], [91,18], [158,8]]) spark(x, y, '#aedefe');
    glow(43, 15, 25, '#ffc3ec');
    oval(43, 15, 11, 11, '#f2a6df');
    oval(43, 14, 10, 10, '#ffe6d7');
    oval(41, 12, 8, 8, '#fff7de');
    for (const [x, y, r] of [[38,10,2], [40,13,1], [49,15,2], [45,20,1]]) {
      oval(x, y, r, r, '#f4c6cf');
    }
    for (const [x, y, w] of [[14,17,25], [19,19,12], [46,21,30], [55,19,10], [126,23,40]]) {
      rect(x, y, w, 1, '#f4a8cc');
      rect(x + 3, y + 1, w - 8, 1, '#c77bc4');
    }
    for (let x = -3; x < width; x += 6) {
      const top = 23 + roll(10);
      rect(x, top, 5 + roll(4), 22, '#704688');
      rect(x + 1, top - 3, 1, 4, '#704688');
    }
    for (let x = -2; x < width;) {
      const y = 26 + roll(14), w = 8 + roll(11);
      rect(x, y, w, 29, '#302359');
      rect(x, y, w, 1, '#9262ba');
      rect(x + w - 3, y + 1, 3, 28, '#241a47');
      rect(x + 2, y - 2, 4, 2, '#452f70');
      for (let j = y + 2; j < height; j += 4) {
        for (let i = x + 1; i < x + w - 3; i += 3) {
          const lit = roll(6);
          rect(i, j, 2, 2, lit <= level ? ['#ffb793', '#ff72bc', '#82d9ff'][lit] : '#544184');
        }
      }
      x += w;
    }
    // Cross-braced antenna, with a bright edge on the moonlit side.
    for (let row = 0; row < 3; row++) {
      const y = 14 + row * 8, r = 2 + row * 3;
      rect(114 - r, y, r * 2 + 3, 2, ink);
      rect(114 - r, y, r * 2 + 3, 1, '#cd6db5');
      for (const d of [-1, 1]) line(115 + d * r, y, 115 - d * (r + 3), y + 8, '#58244e', 2);
      line(115 + r, y, 112 - r, y + 8, '#ff8ac3');
    }
    for (const side of [-1, 1]) {
      line(114, 9, 114 + side * 11, 40, ink, 3);
      line(115, 10, 115 + side * 11, 39, side === -1 ? '#ffa8d5' : pink);
      for (let i = 0; i <= level; i++) {
        const x = 115 + side * (6 + i * 5), u = x + side * (2 + i);
        const color = [mint, '#ff94cc', cream][i];
        glow(u, 9, 5, '#ab65ff');
        line(x, 5 - 2 * i, u, 7 - i, color);
        line(u, 7 - i, u, 11 + i, color);
        line(u, 11 + i, x, 13 + 2 * i, color);
      }
    }
    rect(109, 20, 13, 3, ink);
    rect(109, 20, 13, 1, mint);
    rect(112, 6, 7, 7, '#c4307e');
    glow(115, 9, 8 + level * 3, pink);
    oval(115, 9, 2, 2, '#ff7393');
    spark(115, 9);

    // A roof booth and rooftop cables in front of the skyline.
    rect(61, 40, 86, 12, ink);
    rect(60, 39, 88, 2, '#734480');
    rect(60, 39, 88, 1, '#ff8ed7');
    for (let x = 66; x < 145; x += 11) rect(x, 44, 8, 3, '#4d3175');
    rect(63, 24, 37, 15, ink);
    rect(62, 23, 39, 1, '#72ddff');
    rect(67, 27, 29, 9, '#411b49');
    glow(81, 31, 16, '#eb136f');
    sign(70, 29, 'ON AIR', level ? '#ffeacf' : '#ff8daa');
    for (const x of [65, 97]) rect(x, 27, 1, 9, pink);
    rect(130, 32, 13, 7, ink);
    for (let i = 0; i < 4; i++) rect(132 + i * 3, 33, 1, 4, '#66518f');
    for (const [x, y] of [[6,17], [173,15]]) {
      rect(x, y, 2, 37, ink);
      rect(x - 3, y + 2, 8, 2, ink);
      rect(x - 3, y + 7, 8, 1, ink);
      const d = x === 6 ? 1 : -1;
      for (let i = 0; i < 3; i++) {
        const start = y + 3 + i * 3, low = y + 15 + i * 4;
        const end = d === 1 ? 64 : 142;
        line(x - 7 * d, start + 3, x, start, ink);
        line(x, start, x + 18 * d, low - 2, ink);
        line(x + 18 * d, low - 2, x + 27 * d, low, ink);
        line(x + 27 * d, low, end, (d === 1 ? 26 : 33) + i * 2, ink);
      }
    }
    if (level) {
      bubble(80, 11, 0);
      bubble(147, 16, 2);
    }
    if (level === 2) {
      bubble(19, 11, 1); bubble(164, 24, 1);
      for (const [x, y] of [[53,31], [138,29], [97,36]]) spark(x, y, mint);
      line(54, 9, 69, 1, '#e99bf5'); spark(54, 9);
    }
  }

  function station(g, level) {
    const {sky, rect, oval, line, glow, sign, spark, bubble} = g;
    const wood = '#4d2840', gold = '#ffcb69';
    sky('#51243d', '#f99148', 36);
    // Glazed tiles and afternoon light between two deep banks of shelving.
    for (let y = 1; y < 36; y += 6) {
      rect(47, y, 85, 1, '#80374066');
      for (let x = 46 + y % 4 * 3; x < 133; x += 12) rect(x, y, 1, 6, '#80374066');
    }
    glow(86, 28, 38, '#ffc24c');
    for (let x = 0; x < 20; x++) line(80 + x, 0, 54 + x, 36, '#fff48526');
    for (const x of [-3, 128]) {
      rect(x, 0, 55, 37, '#361d36');
      for (const y of [0, 17, 34]) {
        rect(x, y, 55, 3, wood);
        rect(x, y, 55, 1, '#b96041');
      }
      for (const u of [x, x + 52]) {
        rect(u, 0, 3, 37, wood);
        rect(u, 0, 1, 37, '#c16b40');
      }
    }
    function parcel(x, bottom, w, h, style) {
      const top = bottom - h;
      const [face, shade, tape] = [
        ['#ca7747', '#803c3a', '#f4c578'], ['#e8a654', '#a65344', '#fff1aa'],
        ['#438184', '#294659', '#a4e1b5'], ['#ad4d45', '#693045', '#eb9857']
      ][style];
      rect(x, top, w, h, shade);
      rect(x, top, w - 3, h - 1, face);
      rect(x, top, w - 3, 1, tape);
      rect(x, top + 2, w, 1, shade);
      if (style >= 2) {
        rect(x + 4, top - 2, w - 9, 2, shade);
        rect(x + 5, top - 1, w - 11, 1, ink);
        for (const d of [2, w - 6]) rect(x + d, top, 1, h, tape);
      } else {
        rect(x + Math.floor(w / 2) - 2, top, 3, h - 1, tape);
        rect(x + 1, bottom - 5, 6, 3, cream);
        rect(x + 2, bottom - 4, 3, 1, '#ad6c52');
      }
    }
    for (const pack of [
      [-1,17,15,12,1], [15,17,19,9,2], [35,17,12,11,0], [1,34,21,13,3],
      [23,34,13,8,1], [37,34,12,12,0], [132,17,20,10,3], [153,17,12,13,0],
      [166,17,16,9,1], [132,34,15,12,1], [148,34,18,9,2], [167,34,14,13,0]
    ]) parcel(...pack);

    // Brass station clock, illuminated sign and a row of orphan keys.
    for (const x of [66, 114]) rect(x, 0, 2, 6, ink);
    rect(62, 5, 57, 12, wood);
    rect(63, 5, 55, 11, gold);
    rect(64, 6, 53, 9, '#44243a');
    sign(67, 8, 'LOST & FOUND', cream);
    oval(51, 12, 9, 9, ink);
    oval(51, 12, 8, 8, '#d98640');
    oval(51, 12, 7, 7, '#ffedb5');
    for (const d of [-6, 6]) {
      rect(51 + d, 12, 1, 1, wood); rect(51, 12 + d, 1, 1, wood);
    }
    line(51, 12, 48, 9, wood); line(51, 12, 55, 12, wood);
    rect(51, 12, 1, 1, '#bd363e');
    rect(111, 18, 16, 3, wood);
    for (const x of [113, 118, 123]) {
      oval(x, 21, 1, 1, gold);
      rect(x, 22, 1, x === 118 ? 6 : 4, gold);
      rect(x + 1, x === 118 ? 26 : 24, 1, 1, gold);
    }

    // The clerk wakes up, then raises a striped tail behind the desk.
    if (level) {
      const length = level === 1 ? 5 : 12;
      for (let t = 0; t < length; t++) {
        const x = 100 + Math.round(7 * Math.sin(t / length * 2.4));
        oval(x, 36 - t, 2, 2, t % 5 < 2 ? '#514361' : ink);
      }
    }
    for (let j = 0; j < 11; j++) {
      for (const d of [-1, 1]) {
        const x = 90 + d * 9;
        line(x, 17 + j, x - d * j, 17 + j, ink);
        if (j >= 3 && j < 8) line(x - d, 17 + j, x - d * (j - 2), 17 + j, '#e98c80');
      }
    }
    oval(90, 30, 11, 8, ink);
    oval(90, 33, 5, 3, '#ffe3b5');
    for (const d of [-1, 1]) {
      const x = 90 + d * 5;
      if (level) {
        oval(x, 28, 2, level === 2 ? 3 : 2, gold);
        rect(x, 27, 1, 3, ink); rect(x - 1, 27, 1, 1, cream);
      } else {
        rect(x - 2, 28, 5, 1, gold); rect(x - 1, 29, 3, 1, gold);
      }
      for (const dy of [-1, 1]) line(90 + d * 7, 32, 90 + d * 13, 32 + 2 * dy, cream);
    }
    rect(89, 31, 3, 1, pink); rect(90, 32, 1, 1, '#b95861');
    if (level === 2) oval(90, 34, 1, 1, ink);

    rect(0, 36, width, 16, '#673040');
    rect(0, 36, width, 5, '#d57b45');
    rect(0, 36, width, 1, '#ffda82');
    rect(0, 41, width, 1, '#ffb556');
    rect(0, 43, width, 2, '#381f35');
    for (let x = 6; x < width; x += 29) {
      rect(x, 46, 26, 6, '#9d4b39');
      rect(x + 1, 47, 24, 5, '#743840');
      rect(x + 10, 48, 6, 2, '#d88b4a');
    }
    for (const x of [83, 97]) {
      oval(x, 37, 3, 2, ink); oval(x, 38, 2, 1, cream);
    }
    parcel(-3, 51, 29, 17, 0); parcel(22, 54, 18, 12, 1);
    parcel(148, 50, 23, 12, 3); parcel(167, 53, 20, 19, 1);
    rect(51, 35, 21, 5, '#714248');
    for (let j = 0; j < 3; j++) rect(50 + j, 33 + 2 * j, 19, 1, cream);
    line(57, 32, 66, 36, '#31656d', 2);
    // A luggage tag with a loop of twine on the nearest parcel.
    line(12, 34, 17, 38, '#723744');
    rect(15, 38, 7, 9, '#cd8056');
    rect(15, 38, 6, 8, '#ffe29a');
    rect(17, 39, 2, 1, wood);
    rect(16, 42, 4, 1, '#a85e42');
    rect(16, 44, 3, 1, '#a85e42');
    oval(117, 39, 8, 1, ink);
    oval(117, 37, 6, 4, '#af5439');
    oval(116, 36, 5, 3, gold);
    rect(110, 38, 15, 1, '#773641');
    rect(115, 31, 5, 2, '#673040');
    rect(113, 35, 3, 1, cream);
    if (level) {
      spark(112, 34); bubble(71, 23, 0); bubble(135, 12, 2);
    }
    if (level === 2) {
      bubble(30, 16, 1); bubble(154, 26, 1); bubble(106, 22, 0);
      for (const d of [-1, 1]) line(117 + d * 7, 32, 117 + d * 10, 29, cream);
      spark(45, 37); spark(127, 34);
    }
  }

  function diner(g, level) {
    const {sky, rect, oval, line, glow, sign, spark, bubble, roll} = g;
    const tube = '#ff99cf', red = '#ee276c';
    sky('#200f36', '#ba386d', 36);
    rect(0, 5, width, 26, '#261937');
    // Rain on the windows, reflected city light and chrome mullions.
    for (let x = 0; x < width; x += 7) {
      const top = 13 + roll(10);
      rect(x, top, 6, 14, '#403569');
      for (let y = top + 1; y < 28; y += 3) {
        rect(x + 1, y, 2, 1, roll(3) ? '#7561ad' : '#f78eb9');
      }
    }
    for (let i = 0; i < 37; i++) {
      const x = roll(width), y = 6 + roll(15);
      line(x, y, x - 2, y + 4, '#afabff55');
    }
    for (let x = 4; x < width; x += 19) {
      rect(x, 5, 3, 24, ink); rect(x, 6, 1, 21, '#67437c');
    }
    rect(0, 2, width, 3, '#a62862');
    rect(0, 3, width, 1, tube);
    rect(0, 25, width, 7, '#882952');
    for (let x = 0; x < width; x += 7) {
      rect(x, 25, 4, 3, '#e47891');
      rect(x + 4, 28, 3, 3, '#e47891');
    }
    rect(0, 24, width, 1, mint);
    for (const x of [12, 58, 122, 168]) {
      line(x, 0, x, 11, ink);
      glow(x, 16, 14, '#ff844e');
      oval(x, 14, 6, 3, '#e53262');
      rect(x - 1, 9, 3, 3, '#b72b5c');
      rect(x - 6, 14, 13, 2, pink);
      rect(x - 5, 16, 11, 1, cream);
      rect(x - 2, 17, 5, 1, '#ffbd7d');
    }
    rect(23, 8, 25, 13, ink);
    rect(24, 9, 23, 11, '#7ce4ea');
    rect(25, 10, 21, 9, '#412448');
    glow(35, 14, 12, '#ca166a');
    sign(28, 12, 'OPEN', '#fff2ca');
    rect(132, 7, 26, 15, '#e9678b');
    rect(133, 8, 24, 13, ink);
    for (const y of [10, 13, 16, 19]) {
      rect(135, y, y === 13 ? 9 : 12, 1, '#ffb68f');
      rect(151, y, 4, 1, y === 16 ? mint : tube);
    }

    // The diner logo is a floating cheeseburger inside twin neon rings.
    glow(90, 12, 31, red);
    oval(90, 12, 23, 12, '#ee2e88');
    oval(90, 12, 22, 11, tube);
    oval(90, 12, 21, 10, '#451846');
    oval(90, 12, 19, 9, level ? mint : '#945992');
    oval(90, 12, 18, 8, '#40173c');
    glow(90, 13, 15 + level * 2, '#f83c43');
    oval(90, 11, 11, 6, '#d95239');
    oval(90, 10, 10, 5, '#ffb551');
    rect(79, 10, 23, 2, '#ffd573');
    for (const [x, y] of [[85,8], [88,6], [91,8], [94,7], [97,9]]) {
      rect(x, y, 2, 1, cream);
    }
    rect(80, 14, 21, 5, '#cf553b');
    rect(81, 17, 19, 2, '#ffad56');
    rect(83, 19, 15, 1, '#f87c4f');
    rect(78, 13, 25, 3, ink);
    rect(80, 14, 21, 1, '#863945');
    rect(81, 12, 18, 2, '#ffe267');
    line(89, 14, 91, 16, '#ffe267');
    line(93, 14, 91, 16, '#ffe267');
    for (let x = 78; x <= 100; x += 4) {
      rect(x, 11, 4, 1, '#bfff65'); rect(x, 12, 2, 1, '#7ada5c');
    }
    spark(72, 6, cream); spark(108, 18, cream);
    // Counter, paper cups with bent straws, a pie under glass, and condiments.
    rect(0, 30, width, 22, ink);
    rect(0, 30, width, 4, '#e74d7b');
    rect(0, 30, width, 1, '#ffbfac');
    rect(0, 33, width, 1, tube);
    rect(0, 35, width, 1, mint);
    rect(0, 37, width, 8, '#592347');
    for (let x = 1; x < width; x += 4) rect(x, 37, 1, 8, '#8e3156');
    for (const x of [22, 72, 140]) {
      rect(x, 24, 5, 7, cream);
      rect(x, 26, 5, 3, pink);
      rect(x - 1, 23, 7, 1, '#acebfb');
      line(x + 3, 22, x + 5, 19, pink);
      rect(x + 5, 19, 3, 1, pink);
    }
    for (const x of [44, 49, 153, 158]) {
      rect(x, 25, 4, 6, x % 2 ? '#fbae46' : '#ed335c');
      rect(x + 1, 23, 2, 2, cream);
      rect(x + 1, 27, 2, 2, '#ffdfb4');
    }
    oval(109, 29, 8, 6, '#77b4cb');
    oval(109, 29, 7, 5, '#604581');
    rect(101, 28, 17, 3, '#ffc978'); rect(100, 31, 19, 1, cream);
    rect(103, 26, 2, 1, '#b2feef'); rect(108, 22, 3, 1, cream);
    for (let x = 13; x < width; x += 22) {
      oval(x, 50, 6, 1, '#665289');
      rect(x - 1, 43, 3, 8, '#8365ad'); rect(x - 1, 44, 1, 6, '#cebbda');
      oval(x, 43, 8, 3, '#9e2858');
      oval(x, 41, 8, 2, '#f84b7d');
      rect(x - 5, 40, 9, 1, '#ff98a3');
    }
    function patron(x, side, color, hair) {
      oval(x, 39, 6, 4, ink);
      oval(x, 38, 5, 4, color);
      rect(x - 3, 39, 7, 1, '#ffffff66');
      oval(x, 29, 6, 6, ink);
      oval(x, 29, 5, 5, hair);
      oval(x + side * 3, 31, 3, 3, '#ffb795');
      rect(x + side * 4, 30, 1, 2, ink);
      if (side > 0) {
        rect(x - 5, 25, 11, 3, color);
        rect(x + 3, 27, 5, 1, color);
        rect(x - 2, 24, 5, 1, color);
      } else {
        oval(x + 3, 24, 3, 3, ink);
        oval(x + 3, 24, 2, 2, hair);
        rect(x + 1, 26, 5, 1, color);
        rect(x, 32, 1, 2, cream);
      }
      line(x + side * 3, 37, x + side * 8, 34, color, 2);
    }
    if (level) {
      patron(35, 1, '#53d5c3', '#453455'); patron(57, -1, '#ff995c', '#9d3557');
      bubble(55, 11, 0);
    }
    if (level === 2) {
      patron(123, 1, '#ac87ff', '#4b2e55'); patron(145, -1, '#ffff92', '#c55552');
      bubble(132, 14, 1); bubble(17, 11, 2); bubble(163, 11, 0);
      spark(82, 27, mint); spark(97, 30);
    }
  }

  const scenes = [pond, night, station, diner];
  function banner(circle, level) {
    circle = limit(circle, 3);
    level = limit(level, 2);
    const key = circle * 3 + level;
    if (!banners.has(key)) {
      const g = studio(circle);
      scenes[circle](g, level);
      banners.set(key, g.canvas.toDataURL('image/png'));
    }
    return banners.get(key);
  }

  const colors = ['#65738e', '#ff857c', '#58e0b0'];
  // Twelve crowns and five profiles give each of the sixty seats its own sprite.
  // Crowns run left to right from (1,3) to (8,3). Eye holes use even-odd fill.
  const crowns = [
    'V2H2V1H7V2H8V3', 'V1H3V2H6V1H8V3', 'V2H3V0H6V2H8V3',
    'V1H2V0H4V1H7V2H8V3', 'V2H2V1H5V0H7V1H8V3', 'V0H2V1H3V2H6V1H7V0H8V3',
    'V2H2V1H4V0H5V1H7V2H8V3', 'H0V1H2V2H7V1H9V3H8', 'V2H3V1H4V0H7V2H8V3',
    'H0V2H2V0H6V2H8V3', 'V1H3V0H6V1H8V3', 'V2H2V0H3V1H5V0H6V2H8V3'
  ];
  const profiles = [
    ['V5H7V6H6', 'H2V5H1'], ['V6H6', 'H1'], ['H9V5H8V6H6', 'H1V5H0V3'],
    ['V4H7V5H6V6', 'V5H2V4H1'], ['V4H9V6H6', 'H2V4H1']
  ];
  const poses = [
    'V7H8V8H9V9H0V8H1V7H3V6',
    'V7H8V6H9V8H7V9H2V8H0V6H1V7H3V6',
    'V7H7V6H9V7H8V8H7V9H1V7H3V6'
  ];

  function crowd(circle, believers, cleared, previousBelievers, previousCleared, still, seats, previousSeats) {
    circle = limit(circle, 3);
    believers = limit(believers, 60);
    cleared = limit(cleared, 60 - believers);
    const before = limit(previousBelievers ?? believers, 60);
    const fixed = limit(previousCleared ?? cleared, 60 - before);
    function change(n) {
      return n > 0 ? ' (up ' + n + ')' : n < 0 ? ' (down ' + -n + ')' : '';
    }
    const label = names[circle] + ' audience. ' + believers + ' believers' + change(believers - before) +
      ', ' + cleared + ' cleared' + change(cleared - fixed) + ', ' + (60 - believers - cleared) + ' unexposed.';
    let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 220 34" ' +
      'role="img" aria-label="' + label + '" shape-rendering="crispEdges" fill-rule="evenodd">';
    for (let i = 0; i < 60; i++) {
      // A protected seat can skip the rumor entirely. Keep those changes
      // separate from readers who actually believed and then reconsidered.
      const state = seats ? seats[i]?.state ?? 0 : i < cleared ? 2 : i < cleared + believers ? 1 : 0;
      const old = previousSeats ? previousSeats[i]?.state ?? 0 : i < fixed ? 2 : i < fixed + before ? 1 : 0;
      const seat = (i * 37 + circle * 17) % 60;
      const [right, left] = profiles[seat % 5];
      const body = 'M1 3' + crowns[seat % 12] + right + poses[state] + left + 'ZM2 3h1v1H2ZM6 3h1v1H6Z';
      const x = 1 + i % 20 * 11, y = 2 + Math.floor(i / 20) * 11;
      svg += '<path data-seat="' + i + '" transform="translate(' + x + ' ' + y + ')" fill="' + colors[state] + '" d="' + body + '"';
      if (state === old) svg += '/>';
      else if (still) {
        svg += '/><rect x="' + (x + 2) + '" y="' + (y + 9) + '" width="5" height="1" fill="#fff4cf"/>';
      } else {
        svg += '><animate attributeName="fill" values="' + colors[old] + ';#fff4cf;' + colors[state] +
          '" dur="480ms"/><animateTransform attributeName="transform" type="translate" additive="sum" ' +
          'values="0 0;0 -2;0 0" dur="360ms"/></path>';
      }
    }
    return svg + '</svg>';
  }

  globalThis.RumorArt = {banner, crowd};
})();

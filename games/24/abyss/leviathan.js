/* Brass Tides · the blackwater nursery */
window.AbyssLeviathan = (() => {
  'use strict';

  const tau = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const ice = '#e2fff1', jade = '#82ffda', honey = '#ffdb87', pearl = '#fffbd0';
  const unit = n => Math.max(0, Math.min(1, n));
  function ease(a, b, n) {
    const u = unit((n - a) / (b - a));
    return u * u * (3 - 2 * u);
  }

  // Only immutable pen drawings go into the cache. Moving curves use fresh paths.
  const plates = new Map();
  function plate(d) {
    if (typeof d !== 'string') return d;
    if (!plates.has(d)) plates.set(d, new Path2D(d));
    return plates.get(d);
  }
  function paint(c, d, fill, edge, weight = 1) {
    const p = plate(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = weight; c.stroke(p); }
  }
  function pen(c, d, color, width) { paint(c, d, null, color, width); }
  function wash(c, x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function flecks(points) {
    const p = new Path2D();
    for (const [x, y, r] of points) {
      p.moveTo(x + r, y);
      p.arc(x, y, r, 0, tau);
    }
    return p;
  }
  const disc = flecks([[0, 0, 1]]);
  function oval(c, x, y, a, b, color) {
    c.save(); c.translate(x, y); c.scale(a, b);
    paint(c, disc, color);
    c.restore();
  }
  function bloom(c, x, y, a, b, color, opacity) {
    if (opacity <= .002) return;
    c.save(); c.translate(x, y); c.scale(a, b);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha *= unit(opacity);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color); g.addColorStop(.38, color + '64'); g.addColorStop(1, color + '00');
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function star(c, x, y, r, color) {
    c.save(); c.translate(x, y); c.scale(r, r);
    paint(c, 'M0 -1Q.07 -.08 .77 0Q.06 .09 0 1Q-.06 .09 -.77 0Q-.07 -.08 0 -1Z', color);
    c.restore();
  }

  // The flukes, sails and calves each pivot at the root of their stroke.
  const tail = 'M18 -11C-83 -21 -90 -139 -209 -152Q-245 -156 -284 -179C-252 -113 -200 -126 -189 -75Q-179 -44 -130 -27Q-147 -24 -175 -31Q-154 -6 -110 2C-156 10 -162 41 -205 52Q-245 64 -302 62C-247 91 -232 132 -142 100C-76 75 -80 25 21 16Z';
  const flukeVeins = 'M-48 -8C-130 -32 -121 -121 -243 -153M-57 -8C-141 -31 -145 -105 -232 -133M-72 -7Q-145 -29 -182 -87M-79 -4Q-130 -13 -151 -25M-47 10C-127 26 -125 100 -274 73M-56 12Q-133 41 -175 88Q-207 105 -248 88M-86 21Q-134 50 -190 59';
  const flukeStars = flecks([[-98,-40,2.1],[-114,-56,3],[-126,-73,1.3],[-146,-93,2.7],[-159,-102,1.2],[-173,-111,2],[-198,-123,1.4],[-116,48,1.8],[-142,64,3],[-163,71,1.4],[-192,78,2.5],[-205,81,1.1],[-224,82,1.9]]);
  function flukes(c, t, fire) {
    c.save(); c.translate(-608, 0); c.rotate(.087 * sin(.78 * t + .8));
    c.scale(1, .95 + .09 * cos(.78 * t));
    paint(c, tail, wash(c, -230, -141, -173, 114, '#87efd6', '#426b98', '#251e54', '#41528d', '#72c7c7'), '#72ebd1', 1.65);
    paint(c, 'M-38 -9C-118 -33 -107 -129 -214 -147Q-157 -126 -138 -87Q-112 -27 -38 -9ZM-61 16Q-132 31 -172 70Q-218 95 -294 65Q-236 118 -155 86Q-100 35 -61 16Z', '#90fff24a');
    pen(c, flukeVeins, '#101f4d75', 4.5);
    pen(c, flukeVeins, '#97eede9a', 1.3);
    pen(c, 'M-281 -176Q-249 -156 -205 -151Q-163 -144 -136 -114M-301 62Q-238 65 -203 51M-252 93Q-211 122 -156 105', ice, 2.4);
    paint(c, flukeStars, honey);
    star(c, -146, -93, 5 + 6 * fire, pearl);
    star(c, -192, 78, 4 + 5 * fire, ice);
    c.restore();
  }

  const sail = 'M54 34C-13 -87 -97 -150 -216 -138Q-296 -130 -370 -175C-337 -119 -302 -109 -246 -90Q-275 -88 -308 -97Q-279 -65 -209 -54Q-240 -46 -269 -51Q-211 -10 -137 -16Q-163 -4 -180 -2C-97 24 -57 19 3 55Z';
  const sailRays = 'M14 2Q-88 -151 -270 -134M10 5C-109 -110 -135 -91 -307 -139M1 7Q-103 -76 -247 -90M-4 9Q-117 -60 -263 -82M-8 12Q-125 -40 -209 -54M-20 14Q-122 -28 -231 -38M-33 16Q-113 -10 -168 -15';
  function farSail(c, t, fire) {
    c.save(); c.translate(-238, -76); c.rotate(.055 * sin(.69 * t + .6));
    paint(c, sail, wash(c, -200, -157, -154, 11, '#8fe8dd', '#4b98af', '#483d88', '#1b1b42'), '#74e7db', 1.5);
    paint(c, 'M-368 -173Q-296 -132 -213 -138Q-112 -146 -51 -86Q-128 -125 -200 -120Q-321 -115 -368 -173ZM-300 -94Q-221 -68 -112 -44Q-250 -57 -300 -94Z', '#87ffef59');
    pen(c, sailRays, '#1b275b77', 6);
    pen(c, sailRays, '#affff785', 1.2);
    pen(c, 'M-368 -173Q-304 -134 -235 -137M-207 -139Q-135 -147 -80 -111M-306 -96Q-274 -65 -209 -54', '#caffeb', 2);
    paint(c, flecksOnSail, honey);
    bloom(c, -178, -112, 90, 34, jade, fire * .31);
    star(c, -178, -112, 6 + 6 * fire, pearl);
    c.restore();
  }
  const flecksOnSail = flecks([[-291,-133,1.3],[-271,-126,2.1],[-252,-120,1.2],[-222,-118,2.6],[-212,-112,1.1],[-178,-112,3.8],[-146,-101,1.8],[-132,-93,1],[-117,-88,2.6],[-76,-59,1.7],[-97,-69,1.1],[-207,-94,1.2],[-162,-88,1.7],[-179,-76,1.3]]);
  const wing = 'M15 5C-19 -41 -93 -4 -155 62C-224 137 -291 185 -430 201Q-375 224 -293 210Q-194 193 -143 158Q-162 178 -203 192Q-116 186 -58 131Q-65 150 -83 163C-11 138 44 43 15 5Z';
  const wingRays = 'M3 19C-96 15 -130 167 -400 202M4 23C-97 41 -135 174 -334 205M5 26C-81 55 -98 136 -246 190M6 31Q-77 79 -143 158M7 34Q-64 122 -158 178M11 37Q-27 111 -87 146M13 41Q-4 99 -58 131M15 44Q11 87 -52 145';
  const wingPearls = flecks([[-30,29,2.4],[-42,33,1.4],[-55,44,3],[-64,46,1.2],[-87,67,3.3],[-113,92,1.6],[-126,106,2],[-149,124,3.7],[-167,137,1.4],[-185,149,2.8],[-217,164,1.7],[-227,171,1.3],[-256,180,2.6],[-282,189,1.7],[-304,194,1.4],[-327,196,2.3],[-347,202,1],[-82,83,1.5],[-115,128,1.4],[-160,153,1.6],[-211,177,1.4]]);
  function nearSail(c, t, fire, bonded) {
    c.save(); c.translate(-103, 37); c.rotate(.068 * sin(.69 * t - .8));
    paint(c, 'M17 7C-86 -47 -150 81 -263 143Q-39 121 17 7Z', '#070e2f79');
    paint(c, wing, wash(c, -171, 27, -84, 175, '#277482', '#233960', '#373272', '#756ebc', '#87dad6'), '#7bdcd0', 1.9);
    paint(c, 'M15 5C-27 -38 -90 -9 -155 62C-211 127 -299 191 -430 201C-235 213 -143 80 -89 46Q-29 1 15 5Z', wash(c, -400, 200, -9, 6, '#bfffe8', '#4bc5c8', '#6ee6cc', '#277088'));
    paint(c, 'M-412 202Q-276 228 -143 158Q-255 201 -368 198ZM-197 191Q-113 182 -58 131Q-124 169 -197 191ZM-80 161Q-17 135 9 77Q-35 132 -80 161Z', '#bbffed64');
    pen(c, wingRays, '#09194359', 6);
    pen(c, wingRays, '#b7eee48f', 1.25);
    pen(c, 'M-21 -10Q-79 -15 -157 65Q-247 169 -394 196M-430 201Q-370 225 -293 210M-277 207Q-193 192 -143 158M-199 192Q-118 185 -58 131', bonded ? pearl : ice, 2.3);
    pen(c, 'M-2 -3Q-48 -21 -102 34M-117 51Q-166 104 -212 131M-11 69Q-28 116 -73 150', '#95ffe2a6', 2);
    paint(c, wingPearls, bonded ? pearl : honey);
    bloom(c, -149, 124, 48, 34, honey, .15 + .35 * fire);
    star(c, -149, 124, 7 + fire * 7, pearl);
    star(c, -87, 67, 5 + 4 * fire, ice);
    star(c, -256, 180, 4 + 5 * fire, pearl);
    c.restore();
  }

  // Two sides of each twisting ribbon exchange places as the turn travels out.
  // Local coordinates keep the first point anchored, even on the moving tail.
  const streamers = [
    [-634,-7,622,-108,46,14,.2], [-645,4,698,38,53,8,2.5],
    [-627,8,515,141,33,12,4.7], [-650,0,571,-27,62,3,1.2],
    [-324,-91,639,-112,37,5,4.3], [-271,51,716,146,28,5,2.4]
  ];
  function ribbons(c, t, fire, bonded) {
    for (const [x,y,length,lift,amp,w,phase] of streamers) {
      const silk = new Path2D(), spine = new Path2D(), beads = new Path2D();
      const bottom = [], steps = 42;
      let end;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps, a = phase + 9 * f - .81 * t;
        const u = x - length * f;
        const v = y + lift * (1 - (1 - f) ** 2) + amp * sin(a) * f * (2 - f) + 10 * sin(1.7 * a) * f;
        const width = w * (.12 + .88 * (1 - f) ** .58) * cos(a * .87);
        if (!i) { silk.moveTo(u, v - width); spine.moveTo(u, v - width); }
        else { silk.lineTo(u, v - width); spine.lineTo(u, v - width); }
        bottom.push([u, v + width]);
        if (i % 5 === 4) {
          const r = 1 + .85 * sin(a + 1.6 * t);
          beads.moveTo(u + r, v - width); beads.arc(u, v - width, r, 0, tau);
        }
        end = v;
      }
      for (let i = steps; i >= 0; i--) silk.lineTo(...bottom[i]);
      silk.closePath();
      paint(c, silk, wash(c, x, y, x-length, end, '#45b9be99', '#796acc87', '#69ffe037'));
      pen(c, spine, wash(c, x, y, x-length, end, '#78ffeccc', '#b6a1ffc2', bonded ? honey : '#92ffe3ac'), w > 6 ? 1.9 : 1.05);
      paint(c, beads, '#ffe8a7cb');
      if (w > 6) {
        bloom(c, x-length, end, 19, 17, jade, .26 + fire * .33);
        star(c, x-length, end, 4 + 3 * fire, pearl);
      }
    }
  }

  const back = 'M-657 -16C-488 -8 -392 -107 -171 -122C-54 -131 43 -114 111 -74Q161 -42 169 10Q170 25 163 33';
  const body = back + 'C142 84 54 116 -72 110C-269 103 -428 14 -656 17Q-626 1 -657 -16Z';
  const throat = 'M166 25Q127 58 59 37Q37 27 25 33C-74 66 -148 33 -295 52Q-334 56 -402 43C-194 128 90 164 160 48Z';
  const jaw = 'M166 25Q125 56 60 36Q35 24 20 34Q8 42 -7 42';
  const pleats = 'M152 43Q130 78 53 94M134 45Q108 78 12 102M116 46Q75 86 -35 105M100 45Q38 88 -83 108M82 42Q5 90 -129 101M68 39Q-26 90 -161 96M54 36Q-59 86 -197 90M39 35Q-76 78 -247 79M15 43Q-79 70 -261 74';
  const crown = 'M-576 -14C-426 -29 -327 -108 -114 -115Q48 -113 129 -50C51 -99 -64 -104 -144 -91C-333 -61 -405 -21 -576 -14Z';
  const headMarks = flecks([[40,-58,2],[60,-52,3.8],[73,-47,1.4],[88,-40,2.4],[99,-33,1.6],[116,-23,3.7],[127,-14,2.5],[136,-6,1.5],[144,8,2.2],[132,13,1.1],[107,-12,1.4],[81,-28,1.7],[56,-40,2.3],[32,-49,1.2],[-7,-61,2.6],[-20,-64,1],[-45,-66,2],[-57,-64,1.6],[-80,-55,3.1],[-94,-46,1.5],[-58,12,2],[-69,20,3.2],[-78,23,1.5],[-90,24,1.2],[-43,7,1.2]]);
  const backJewels = flecks([[-521,-20,1.4],[-478,-28,2],[-454,-35,1.4],[-422,-44,2.5],[-387,-57,2],[-368,-66,3.3],[-354,-70,1.4],[-332,-74,1.4],[-308,-83,2.8],[-287,-86,1.7],[-262,-95,2.2],[-230,-100,1.5],[-208,-104,3.3],[-197,-105,1.2],[-177,-108,2.2],[-159,-108,1.4],[-130,-110,2.4],[-109,-110,1.8],[-91,-108,2.8],[-76,-107,1.3],[-44,-104,1.8],[-25,-102,1.2],[15,-96,2.4]]);
  const dust = [[], [], []];
  for (let i = 1; i <= 275; i++) {
    // A repeatable scatter, denser where the flank widens into the cheek.
    const u = (i * .618033989) % 1, v = (i * .754877666) % 1;
    const w = .14 + .86 * ease(0, .8, u);
    dust[i % 3].push([-621 + u * 727, (v - .58) * w * 146 - 4, .45 + 1.15 * sin(i * 83.7) ** 6]);
  }
  const sky = dust.map(flecks);
  function skin(c, t, fire, bonded) {
    paint(c, body, wash(c, -230, -123, -212, 113, '#70dac7', '#215d76', '#16254b', '#211b49', '#41386e', '#5184a0'), '#6cd8cb', 2);
    c.save(); c.clip(plate(body));
    paint(c, 'M-665 -16C-478 23 -303 -101 -80 -99Q105 -98 167 15C118 -24 42 -37 -34 -19C-323 49 -372 -16 -664 12Z', wash(c, -310, -98, -292, 34, '#3589a190', '#492f8656', '#080d2c99'));
    paint(c, crown, wash(c, -420, -90, 115, -31, '#60ffe758', '#b7fff53c', '#9cffe687'));
    paint(c, 'M-656 4C-471 22 -381 -58 -179 -70C-399 -36 -429 33 -656 4ZM-558 10Q-425 4 -361 -18Q-438 13 -558 10Z', '#8cc3ff29');
    pen(c, 'M-643 -10C-488 2 -404 -76 -201 -103M-158 -105C-49 -116 72 -94 135 -43M-529 17Q-424 20 -327 -10M-385 18Q-260 40 -196 21', '#86ffde57', 1.5);
    // Folded, opalescent cheek shield and the long ventral grooves of a baleen whale.
    paint(c, 'M-161 -89Q-69 -122 38 -89Q127 -62 165 17Q65 -64 -75 -31Q-43 -59 -161 -89Z', wash(c, 44, -102, 14, -29, '#9effeb48', '#23708343', '#17194356'));
    paint(c, 'M-103 18Q-74 -23 -40 -31Q54 -58 120 6Q60 -17 23 10Q-17 42 -103 18Z', '#090f30a6');
    paint(c, throat, wash(c, 33, 30, 42, 116, '#438b98', '#4bb0b0', '#99ddd2', '#7b8cbc'));
    pen(c, pleats, '#10254d96', 4.5);
    c.save(); c.translate(0, 2.2);
    pen(c, pleats, '#d3ffeaa8', 1.3); c.restore();
    pen(c, jaw, '#070f2c', 7);
    c.save(); c.translate(0, 3.3);
    pen(c, jaw, '#abffe4', 1.8); c.restore();
    pen(c, 'M-38 33Q-13 41 9 32M117 22Q146 25 159 14M98 -37Q134 -24 152 3M131 -6L140 0M-90 -30Q-73 -51 -47 -50M-80 -28Q-62 -45 -41 -45', '#8de8d792', 1.8);
    paint(c, headMarks, bonded ? pearl : '#9afae2');
    paint(c, backJewels, honey);
    for (let i = 0; i < sky.length; i++) {
      c.save(); c.globalAlpha *= .48 + .2 * sin(1.45 * t + 2.1 * i) + .25 * fire;
      paint(c, sky[i], [ice, '#a6b0ff', honey][i]);
      c.restore();
    }
    bloom(c, -242, -33, 224, 90, '#6d4cff', .16 + .14 * fire);
    bloom(c, -374, -15, 173, 46, jade, .09 + .08 * fire);
    c.restore();
    pen(c, back, wash(c, -640, -12, 161, -64, '#4b98aa', '#87ffdf', '#cefff5', '#71e6ce'), 2.8);
    pen(c, 'M-326 -94Q-231 -120 -146 -123M-98 -124Q-35 -124 10 -113M62 -98Q111 -80 135 -54M161 36Q145 72 77 94', '#e3fff39c', 1.9);
  }

  // A small group of lights is born by the eye, swims aft and dissolves.
  // Warp entire asterisms along the taper of the animal, retaining their branches.
  const charts = [
    [[0,-3,3.5],[28,-27,2],[52,-8,4.2],[80,-16,1.8],[111,7,3.1],[65,21,2.4,2],[36,19,1.8,5],[0,-3,0,6]],
    [[0,12,2.5],[32,5,4.4],[62,-25,2.4],[92,-17,2],[117,3,3.5],[78,12,1.7,4],[32,5,0,5],[49,29,2.3,1]],
    [[0,3,2],[26,18,3.8],[59,-9,2.1],[93,-4,4.1],[122,-27,2],[108,23,2.4,3],[76,28,1.6,5],[59,-9,0,6]]
  ];
  function constellations(c, t, fire, bonded, wave) {
    c.save(); c.clip(plate(body));
    for (let k = 0; k < 5; k++) {
      const start = ((k * 151 + t * 9 + 90) % 755) - 128;
      const chart = charts[k % charts.length], group = [];
      const links = new Path2D();
      for (let i = 0; i < chart.length; i++) {
        const [u,v,r,from = i - 1] = chart[i], d = start + u;
        const scale = 1 - .76 * ease(162, 550, d);
        const x = -67 - d;
        const y = scale * (-28 + v + 10 * sin(d / 68 + .41 * t) + 3 * sin(i + .93 * t));
        const alpha = ease(-8, 33, d) * (1 - ease(480, 563, d));
        const echo = wave < 0 ? 0 : Math.max(0, 1 - Math.abs(d + 67 - wave) / 108);
        const size = r * (.89 + .18 * sin(1.67 * t + k * 3 + i) + .29 * fire + .75 * echo);
        group.push({ x, y, size, alpha });
        if (from >= 0 && alpha > .18 && group[from].alpha > .18) {
          links.moveTo(group[from].x, group[from].y); links.lineTo(x, y);
        }
      }
      pen(c, links, bonded ? '#ffe4a798' : '#9deae270', 1.1 + .6 * fire);
      for (const {x,y,size,alpha} of group) {
        if (!size || !alpha) continue;
        c.save(); c.globalAlpha *= alpha;
        const bright = size > 3.2 || bonded;
        const color = bright ? honey : jade;
        bloom(c, x, y, size * 5, size * 5, color, .4 + .25 * fire);
        oval(c, x, y, size, size, color);
        if (bright) star(c, x, y, size * 2.75, pearl);
        else oval(c, x, y, size * .5, size * .5, ice);
        c.restore();
      }
    }
    c.restore();
  }

  const calfBody = 'M27 1Q25 -14 5 -16C-21 -23 -49 4 -75 -3Q-83 -17 -103 -17Q-95 -6 -84 0Q-94 4 -107 3Q-89 16 -75 3C-53 2 -23 20 7 14Q25 11 27 1Z';
  const calfSpots = flecks([[-14,-8,1.7],[-23,-4,1],[-30,-5,1.5],[-37,0,.8],[-46,-1,1.25],[-54,1,.75]]);
  function calf(c, x, y, size, phase, t, bonded) {
    const a = phase + t * .62;
    c.save(); c.translate(x + 24 * sin(a), y + 11 * sin(1.74 * a));
    c.rotate(.1 * cos(1.74 * a) - .055); c.scale(size, size);
    bloom(c, -15, -3, 83, 39, jade, bonded ? .27 : .13);
    pen(c, 'M-83 -4C-117 -8 -130 -27 -155 -10M-84 3Q-111 11 -131 5T-164 18', '#91e9e6ac', 1.2);
    paint(c, 'M-19 -9Q-36 -30 -68 -29Q-48 -11 -34 -4Z', '#454d91', '#86e6cf', 1.2);
    paint(c, calfBody, wash(c, 0, -18, 0, 15, '#6aded1', '#32628c', '#352557', '#758abd'), '#a6ffdf', 1.55);
    paint(c, 'M27 1Q14 8 7 6Q-3 3 -32 10Q15 25 27 1Z', '#9bdfcf');
    pen(c, 'M26 2Q17 8 8 5M-8 -10Q-21 -12 -40 -5', '#d2fff1', 1);
    c.save(); c.translate(-9, 6); c.rotate(.16 * sin(2.4 * a));
    paint(c, 'M0 0C-12 -4 -21 19 -52 23Q-15 29 0 0Z', '#466ca0', '#8ef8db', 1.2);
    pen(c, 'M-4 3Q-21 20 -45 23', '#b4f4e3', 1); c.restore();
    paint(c, calfSpots, honey); star(c, -14, -8, 4.8, pearl);
    oval(c, 4, -2, 4.1, 3.8, '#101630'); oval(c, 4, -2, 2.9, 2.9, honey);
    oval(c, 4, -2, 1.9, 2, '#0f1730'); oval(c, 4.8, -3, .87, .87, ice);
    c.restore();
  }

  const lid = 'M-32 1Q-9 -34 22 -13Q29 -8 32 0Q15 22 -6 18Q-22 16 -32 1Z';
  const irisThreads = new Path2D();
  for (let i = 0; i < 42; i++) {
    const a = i * tau / 42, r = 11 + 2 * cos(13 * a);
    irisThreads.moveTo(r * cos(a), r * sin(a));
    irisThreads.lineTo(17 * cos(a + .055), 17 * sin(a + .055));
  }
  function eye(c, t, wake, fire, bonded) {
    const blink = Math.max(0, 1 - Math.abs((t % 13.7) - 9.2) / .38);
    const open = (.15 + .85 * ease(0, .8, wake)) * (1 - .93 * ease(0, 1, blink));
    bloom(c, 0, 0, 86 + 31 * fire, 66 + 25 * fire, honey, .11 + .16 * wake + .22 * fire);
    c.save(); c.globalAlpha *= .1 + .9 * wake;
    paint(c, 'M-65 3Q-34 2 -25 -15Q6 -47 57 -3Q35 -14 28 -3Q-1 35 -37 6Z', '#0b1633bc');
    pen(c, 'M-66 3Q-41 0 -29 -14Q2 -49 48 -11M-47 10Q-31 13 -25 19Q1 40 34 12', '#68c7bd', 2.2);
    pen(c, 'M-34 -20Q-5 -44 30 -26M-31 20Q-11 38 12 30M-48 -8L-38 -14M38 7L48 5', '#afffe788', 1.4);
    c.restore();

    c.save(); c.scale(1, open);
    paint(c, lid, '#070c25', '#080e2a', 6.5);
    c.save(); c.clip(plate(lid));
    const iris = c.createRadialGradient(0, 0, 7, 0, 0, 19.5);
    iris.addColorStop(0, '#fff0aa'); iris.addColorStop(.33, '#dc8c38');
    iris.addColorStop(.67, bonded ? '#fff1be' : '#f7d27b'); iris.addColorStop(1, '#3da9a9');
    oval(c, 0, 0, 19.5, 19.5, iris);
    pen(c, irisThreads, '#fff4afaf', .85);
    oval(c, 0, 0, 10.1 + .65 * sin(t * .85), 12, '#080d28');
    oval(c, 0, 3.2, 8.6, 8, '#10213d');
    oval(c, 0, 0, 7.9, 9.6, '#050e24');
    pen(c, 'M-13 3Q-10 14 0 14Q10 14 13 3', '#fff4b1', 1.3);
    oval(c, 5, -6, 4.1, 3.7, ice);
    oval(c, 10, -1.5, 1.45, 1.45, pearl);
    oval(c, -5, 6, 1.55, 1.55, '#8ee9dc');
    if (bonded) star(c, 5, -6, 8, '#ffffff');
    c.restore();
    pen(c, 'M-32 1Q-9 -34 22 -13Q29 -8 32 0', '#0b142d', 4);
    pen(c, 'M-32 1Q-9 -34 22 -13Q29 -8 32 0', wake > .5 ? jade : '#76b4ab', 1.5);
    pen(c, 'M-30 3Q-4 35 30 3', honey, 1.45);
    c.restore();
    if (bonded) {
      bloom(c, 5, -6, 29, 22, pearl, .19);
      star(c, -42, 0, 6, pearl);
      star(c, 44, -15, 4.5, pearl);
    }
  }

  // The returning echo follows the hide back from the eye. A flash can also
  // reveal the animal for an instant before the permanent discovery catches up.
  function echo(c, wave, signal) {
    c.save(); c.clip(plate(body)); c.globalCompositeOperation = 'lighter';
    c.globalAlpha *= signal;
    const g = c.createRadialGradient(0, 0, Math.max(0, wave - 106), 0, 0, wave + 106);
    g.addColorStop(0, '#7effe000'); g.addColorStop(.38, '#7effe023');
    g.addColorStop(.5, '#abffda67'); g.addColorStop(.54, '#8dfbe837'); g.addColorStop(1, '#88fce600');
    c.fillStyle = g; c.fillRect(-660, -130, 835, 243);
    c.restore();
  }

  function draw(c, {x, y, t = 0, still = false, signal = 0, rise = 0, bonded = false}) {
    t = still ? 0 : t;
    signal = unit(signal);
    const wake = bonded ? 1 : unit(rise);
    const fire = bonded ? .94 + .06 * sin(1.7 * t) : .2 * wake + .8 * signal;
    const visible = wake + (1 - wake) * signal * .67;
    const wave = signal > .01 ? 28 + (1 - signal) * 894 : -1;
    const base = c.globalAlpha;
    c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
    c.globalCompositeOperation = 'source-over';
    bloom(c, -212, -14, 524, 277, '#5145d3', .03 + .13 * visible + .1 * fire);
    bloom(c, -85, -83, 293, 110, '#5cfed8', .12 * visible + .09 * fire);

    // Slight shear gives the whole body a long, slow stroke about the fixed eye.
    c.save(); c.transform(1, .018 * sin(t * .78), 0, 1, 0, 0);
    c.globalAlpha = base * (.012 + .988 * ease(.23, 1, visible));
    if (visible > .15) ribbons(c, t, fire, bonded);
    c.globalAlpha = base * (.012 + .988 * ease(.13, .94, visible));
    flukes(c, t, fire);
    farSail(c, t, fire);
    c.globalAlpha = base * (.018 + .982 * ease(0, .85, visible));
    skin(c, t, fire, bonded);
    c.globalAlpha = base * (.16 + .84 * ease(0, .64, visible));
    constellations(c, t, fire, bonded, wave);
    c.globalAlpha = base;
    if (wave >= 0) echo(c, wave, signal);
    c.globalAlpha = base * (.014 + .986 * ease(.09, .88, visible));
    nearSail(c, t, fire, bonded);
    c.restore();
    eye(c, t, visible, fire, bonded);

    if (visible > .3) {
      c.globalAlpha = base * ease(.3, .81, visible);
      calf(c, -83, -193, 1.04, .5, t, bonded);
      c.globalAlpha = base * ease(.44, .9, visible);
      calf(c, -224, -216, .63, 2.1, t, bonded);
      c.globalAlpha = base * ease(.57, 1, visible);
      calf(c, 22, 177, .84, 4.1, t, bonded);
    }
    c.restore();
  }

  return {draw};
})();

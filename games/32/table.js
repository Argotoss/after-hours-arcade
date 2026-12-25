// Backspin • all measurements are in the game's 1000 by 600 table space.
window.paintTable = function (ctx, level) {
  'use strict';

  const pi = Math.PI, tau = pi * 2;
  const cloth = [
    ['#178a70', '#0b745f', '#064e47', '#073e39', '#32ae8b', '#14826a', '#76dbac', '#c4f6ce'],
    ['#167e95', '#10647f', '#093c59', '#082f45', '#30a7bc', '#177994', '#80dae1', '#c5f8ee'],
    ['#67518f', '#503d79', '#322653', '#291e45', '#9279bc', '#68518f', '#ccabef', '#ffe4d1']
  ];
  const [light, mid, deep, rubber, crest, cushion, piping, print] = cloth[level] || cloth[0];

  // The same fine nap and wood figuring survive every redraw.
  let state = 0x82e570a3;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  function gradient(g, stops) {
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }
  function linear(x, y, u, v, stops) {
    return gradient(ctx.createLinearGradient(x, y, u, v), stops);
  }
  function vertical(y, v, stops) {
    return linear(0, y, 0, v, stops);
  }
  function fill(path, color, alpha = 1) {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fill(path);
    ctx.globalAlpha = 1;
  }
  function stroke(path, color, width, alpha = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.stroke(path);
    ctx.globalAlpha = 1;
  }
  function rect(x, y, w, h, color, alpha = 1) {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
  }
  function arc(x, y, r, a = 0, b = tau) {
    const p = new Path2D();
    p.arc(x, y, r, a, b);
    return p;
  }
  function polygon(...xy) {
    const p = new Path2D();
    p.moveTo(xy[0], xy[1]);
    for (let i = 2; i < xy.length; i += 2) p.lineTo(xy[i], xy[i + 1]);
    p.closePath();
    return p;
  }
  function star(x, y, size, color, alpha) {
    const p = new Path2D();
    const k = size * .14;
    p.moveTo(x, y - size);
    p.quadraticCurveTo(x + k, y - k, x + size * .8, y);
    p.quadraticCurveTo(x + k, y + k, x, y + size);
    p.quadraticCurveTo(x - k, y + k, x - size * .8, y);
    p.quadraticCurveTo(x - k, y - k, x, y - size);
    fill(p, color, alpha);
  }
  function frame(inset, dy = 0) {
    const p = new Path2D();
    const r = 60 - inset;
    p.arc(60, 60 + dy, r, pi, 1.5 * pi);
    p.arc(940, 60 + dy, r, -pi / 2, 0);
    p.arc(940, 540 + dy, r, 0, pi / 2);
    p.arc(60, 540 + dy, r, pi / 2, pi);
    p.closePath();
    return p;
  }
  function makeNap() {
    const tile = typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(256, 256) : document.createElement('canvas');
    tile.width = tile.height = 256;
    const t = tile.getContext('2d');
    const pixels = t.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const i = 4 * (y * 256 + x);
        const n = random() + random() - 1 + (((x + y * 3) & 3) - 1.5) * .065;
        const c = n > 0 ? 245 : 0;
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = c;
        pixels.data[i + 3] = Math.abs(n) * (n > 0 ? 17 : 32);
      }
    }
    t.putImageData(pixels, 0, 0);
    return ctx.createPattern(tile, 'repeat');
  }

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.setLineDash([]);
  const nap = makeNap();

  // Every rail uses a local x axis along the wood, with y pointing into play.
  function rails(draw) {
    const sides = [[60, 0, 880], [1000, 60, 480], [940, 600, 880], [0, 540, 480]];
    sides.forEach(([x, y, length], i) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(i * pi / 2);
      draw(length, i);
      ctx.restore();
    });
  }

  function sight(x) {
    const y = 22.5;
    const cut = polygon(x, y - 7, x + 5.2, y, x, y + 7, x - 5.2, y);
    stroke(cut, '#df945f', 2.7, .4);
    stroke(cut, '#250e20', 1.9);
    fill(cut, '#c48245');
    fill(polygon(x, y - 6, x, y + 5, x - 4.3, y), '#ffdf91');
    fill(polygon(x, y - 6, x + 4.3, y, x - 4.3, y), '#fff2bf');
    fill(polygon(x, y, x + 4.3, y, x, y + 5.8), '#9f552d');
  }

  function walnut(length, side) {
    const finish = vertical(7, 37, [
      [0, '#391827'], [.11, '#a46042'], [.19, '#6d3030'], [.36, '#884436'],
      [.63, '#6d2e31'], [.84, '#501d2b'], [.94, '#702f30'], [1, '#281220']
    ]);
    rect(0, 7, length, 30, finish);
    ctx.save();
    const panel = new Path2D();
    panel.rect(0, 8, length, 28);
    ctx.clip(panel);
    for (let i = 0; i < 145; ++i) {
      const y = 6 + random() * 33, phase = random() * 5, p = new Path2D();
      const offset = random() * length - 140, end = offset + 70 + random() * 440;
      for (let x = offset; x < end; x += 8) {
        const wave = 1.2 * Math.sin(x / 54 + y / 12) + .5 * Math.sin(x / 21 + phase);
        p.lineTo(x, y + wave + random() * .28);
      }
      stroke(p, i % 3 ? '#280d1a' : '#f6aa61', .32 + random() * 1.1, .06 + random() * .19);
    }
    rect(0, 7, length, 30, linear(0, 0, length, 0, [
      [0, '#210c1eaa'], [.2, '#ffb56b22'], [.48, '#250f2477'],
      [.72, '#b1544022'], [1, '#250e2399']
    ]));
    if (side === 2 || side === 1) rect(0, 7, length, 30, '#1b0c26', .15);
    rect(0, 7, length, 30, nap, .65);
    ctx.restore();
    for (const y of [10.5, 33.5]) {
      rect(0, y - 1, length, 2.2, '#270f20', .85);
      rect(0, y, length, .95, '#ecaf67', .76);
    }
    rect(0, 36, length, 3, '#1b1421');
    const divisions = length === 880 ? 8 : 4;
    for (let i = 1; i < divisions; ++i) {
      if (divisions === 8 && i === 4) continue;
      sight(length * i / divisions);
    }
  }

  // A worn two-tone ringed planet, printed underneath the cloth texture.
  function planet() {
    ctx.save();
    ctx.translate(500, 300);
    for (let i = 0; i < 4; ++i) {
      const a = i * pi / 2;
      stroke(arc(0, 0, 78, a + .12, a + pi / 2 - .12), print, 1, .095);
      stroke(arc(0, 0, 82, a + .48, a + 1.08), print, .75, .1);
    }
    for (const y of [-78, 78]) {
      star(0, y, 8, print, .2);
      fill(arc(0, y * 1.19, 1.35), print, .18);
    }
    for (const [x, y, s] of [[-54,-37,5],[55,38,5],[-31,-55,2],[32,55,2],[-97,16,3],[97,-16,3]]) {
      star(x, y, s, print, .19);
    }
    ctx.rotate(-.36);
    const disc = arc(0, 0, 42);
    ctx.save();
    // Leave negative space across the front of the sphere for the near ring.
    const mask = new Path2D();
    mask.rect(-100, -60, 200, 120);
    mask.moveTo(94, 0);
    mask.ellipse(0, 0, 94, 23, 0, 0, pi);
    mask.ellipse(0, 0, 66, 9, 0, pi, 0, true);
    mask.closePath();
    ctx.clip(mask, 'evenodd');
    fill(disc, print, .052);
    stroke(disc, print, 2.2, .19);
    ctx.clip(disc);
    for (const [y, bow, width] of [[-33,11,4],[-25,12,1.3],[-16,11,6],[-8,10,1.5],[21,8,2],[29,7,5]]) {
      const stripe = new Path2D();
      stripe.moveTo(-44, y);
      stripe.quadraticCurveTo(0, y + bow, 44, y);
      stroke(stripe, print, width, .1);
    }
    ctx.restore();
    // The far half of each orbit disappears exactly at the planet's limb.
    for (const [rx, ry, w, opacity] of [[77,13,1.3,.16],[86,17,3.8,.18],[94,20,.9,.16]]) {
      const angle = Math.acos(Math.sqrt((45 * 45 - ry * ry) / (rx * rx - ry * ry)));
      const orbit = new Path2D();
      orbit.ellipse(0, 0, rx, ry, 0, -angle, pi + angle);
      stroke(orbit, print, w, opacity);
    }
    ctx.restore();
  }

  function bed() {
    ctx.save();
    ctx.clip(frame(36));
    ctx.save();
    ctx.translate(478, 267);
    ctx.scale(1.6, 1);
    const dye = gradient(ctx.createRadialGradient(-32, -40, 4, 0, 0, 375),
      [[0, light], [.58, mid], [1, deep]]);
    rect(-340, -330, 680, 660, dye);
    ctx.restore();
    for (let i = 0; i < 195; ++i) {
      const x = 80 + random() * 840, y = 80 + random() * 440;
      if (Math.hypot(x - 500, y - 300) > 93) {
        fill(arc(x, y, .35 + random() * .65), print, .09 + random() * .18);
      }
    }
    for (const [x, y, s] of [
      [131,198,2.7],[218,123,3.7],[318,198,2.4],[398,116,2.3],
      [567,151,3],[730,119,2.4],[832,206,3.8],[884,367,2.2],
      [751,426,2.9],[656,473,3.8],[616,389,2.1],[430,449,2.9],
      [308,399,2.1],[200,479,3.4],[148,365,2.3]
    ]) star(x, y, s, print, .24);
    planet();
    rect(30, 30, 940, 540, nap);
    rails((length, side) => {
      const depth = side === 0 ? 92 : 81;
      rect(-24, 37, length + 48, depth - 37, vertical(54, depth, [
        [0, '#010e1bcd'], [.24, '#01121d69'], [.48, '#02152126'], [1, '#03152500']
      ]));
    });
    ctx.restore();
  }

  // Cast bronze pocket irons with rolled edges, engraved rays and slotted pins.
  function bronze(path, finish) {
    stroke(path, '#190d19', 4);
    fill(path, finish);
    ctx.save();
    ctx.clip(path);
    stroke(path, '#ffe19f', 7, .57);
    stroke(path, '#572a24', 5, .82);
    stroke(path, '#ffc77b', 2, .9);
    fill(path, nap, 1);
    ctx.restore();
  }
  function pin(x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    fill(arc(0, 0, 3.65), '#542b23');
    fill(arc(0, 0, 2.9), vertical(-3, 3, [[0,'#fff0b7'], [.48,'#dfaa62'], [1,'#975032']]));
    rect(-1.85, -.48, 3.7, .96, '#5d3024');
    ctx.restore();
  }
  function engraving(x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    star(0, .7, 7, '#ffe1a0', .87);
    star(0, 0, 7, '#693621', 1);
    fill(arc(0, 0, 1.35), '#ffe7ae');
    for (const dir of [-1, 1]) {
      rect(dir * 9, -.45, dir * 9, .9, '#6c3323', .8);
      fill(arc(dir * 21, 0, 1.2), '#683520', .84);
    }
    ctx.restore();
  }
  function cornerIron() {
    const iron = new Path2D();
    iron.arc(60, 60, 55, pi, 1.5 * pi);
    iron.lineTo(102, 5);
    iron.quadraticCurveTo(109, 5, 109, 11);
    iron.lineTo(109, 32);
    iron.quadraticCurveTo(109, 37, 103, 37);
    iron.lineTo(88, 37);
    iron.lineTo(37, 88);
    iron.lineTo(37, 103);
    iron.quadraticCurveTo(37, 109, 32, 109);
    iron.lineTo(11, 109);
    iron.quadraticCurveTo(5, 109, 5, 102);
    iron.closePath();
    bronze(iron, linear(7, 85, 85, 7, [
      [0, '#82452f'], [.14, '#d49954'], [.31, '#8e5032'], [.48, '#e8b76c'],
      [.57, '#ffd58b'], [.7, '#ae693c'], [.87, '#83442e'], [1, '#d59c58']
    ]));
    stroke(arc(60, 60, 49.5, pi, pi * 1.5), '#6c341e', .9, .65);
    engraving(28.5, 28.5, -pi / 4);
    pin(96, 20, .58);
    pin(20, 96, -.8);
  }
  function middleIron() {
    const iron = new Path2D();
    iron.moveTo(-48, 5);
    iron.lineTo(48, 5);
    iron.quadraticCurveTo(55, 5, 55, 12);
    iron.lineTo(55, 32);
    iron.quadraticCurveTo(55, 37, 49, 37);
    iron.lineTo(38, 37);
    iron.lineTo(30, 46);
    iron.lineTo(-30, 46);
    iron.lineTo(-38, 37);
    iron.lineTo(-49, 37);
    iron.quadraticCurveTo(-55, 37, -55, 32);
    iron.lineTo(-55, 12);
    iron.quadraticCurveTo(-55, 5, -48, 5);
    bronze(iron, linear(-55, 18, 55, 22, [
      [0, '#834229'], [.18, '#e2a861'], [.33, '#995232'], [.58, '#f2c77c'],
      [.78, '#ae683b'], [1, '#82412d']
    ]));
    engraving(0, 15.8, 0);
    pin(-43, 21, .5);
    pin(43, 21, -.66);
  }

  function pad(a, b, leftCut, rightCut) {
    const l = a + leftCut, r = b - rightCut;
    const p = new Path2D();
    p.moveTo(a, 37);
    p.lineTo(b, 37);
    p.lineTo(r + rightCut * .1, 57.7);
    p.quadraticCurveTo(r, 60, r - 2.5, 60);
    p.lineTo(l + 2.5, 60);
    p.quadraticCurveTo(l, 60, l - leftCut * .1, 57.7);
    p.closePath();
    ctx.save();
    ctx.translate(0, 3.5);
    fill(p, '#010814', .29);
    ctx.translate(0, -1.7);
    fill(p, '#010814', .38);
    ctx.restore();
    fill(p, vertical(37, 60, [
      [0, rubber], [.08, cushion], [.18, crest], [.31, crest],
      [.72, cushion], [.76, piping], [.81, cushion], [.91, rubber], [1, '#071927']
    ]));
    ctx.save();
    ctx.clip(p);
    rect(a, 38.6, b - a, 1, piping, .48);
    rect(a, 40, b - a, .65, rubber, .55);
    for (const [x, end, dir] of [[a, l, 1], [b, r, -1]]) {
      const facet = polygon(x, 37, x + 5.5 * dir, 39.5, end + 3.5 * dir, 54.5, end, 60);
      fill(facet, '#041324', .46);
      const seam = new Path2D();
      seam.moveTo(x + 5.5 * dir, 39.5);
      seam.lineTo(end + 3.5 * dir, 54.5);
      stroke(seam, piping, 1.15, .78);
    }
    fill(p, nap, .93);
    ctx.restore();
    stroke(p, '#031525', .95, .8);
  }

  // Local +y points out of the pocket into the bed. The leather is tucked
  // under the cushion returns, leaving the full thirty-unit opening exposed.
  function pockets(draw) {
    for (const y of [60, 540]) {
      for (const x of [60, 500, 940]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((y === 540 ? pi : 0) + Math.sign(x - 500) * Math.sign(300 - y) * pi / 4);
        draw(x === 500);
        ctx.restore();
      }
    }
  }
  function throat(middle) {
    const fade = gradient(ctx.createRadialGradient(0, 0, 29, 0, 0, 42), [
      [0, '#020713f2'], [.4, '#03081588'], [1, '#01061700']
    ]);
    fill(arc(0, 0, 42), fade);
    const cut = middle ? .08 : .76;
    const lip = arc(0, 0, 33, pi - cut, tau + cut);
    stroke(lip, '#160f1c', 9);
    stroke(lip, '#432632', 6.7);
    stroke(lip, '#211926', 4.3);
    ctx.setLineDash([2.4, 2.5]);
    stroke(arc(0, 0, 35, pi - cut, tau + cut), '#de9661', .85, .72);
    ctx.setLineDash([]);
  }
  function hole() {
    fill(arc(0, 0, 30), gradient(ctx.createRadialGradient(0, 5, 4, 0, 0, 30), [
      [0, '#010208'], [.73, '#03040c'], [.94, '#080913'], [1, '#10111c']
    ]));
    stroke(arc(0, 0, 28, pi + .12, tau - .12), '#412831', 2.1, .58);
    stroke(arc(0, 0, 26.4, pi + .46, tau - .46), '#895941', .8, .39);
    stroke(arc(0, 0, 30.3, .88, pi - .88), piping, 1.2, .33);
  }

  fill(frame(4, 3), '#030615', .68);
  fill(frame(4, 1.5), '#0e0a19');
  fill(frame(5), '#301527');
  stroke(frame(6.7), '#b76f43', 1.35);
  rails(walnut);
  bed();
  for (const sy of [1, -1]) {
    ctx.save();
    ctx.translate(0, sy === 1 ? 0 : 600);
    ctx.scale(1, sy);
    cornerIron();
    ctx.save();
    ctx.translate(1000, 0);
    ctx.scale(-1, 1);
    cornerIron();
    ctx.restore();
    ctx.translate(500, 0);
    middleIron();
    ctx.restore();
  }
  pockets(throat);
  rails(length => {
    if (length === 880) {
      pad(24, 409, 17, 8);
      pad(471, 856, 8, 17);
    } else {
      pad(24, 456, 17, 17);
    }
  });
  pockets(hole);
  ctx.restore();
};

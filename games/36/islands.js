// Moonpool — miniature islands, lit from the northwest.
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const steps = 120;
  const atlas = new Map();
  const { sin, cos } = Math;

  function randomSource(seed) {
    let state = seed | 0;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let n = Math.imul(state ^ (state >>> 15), state | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fill(g, color) {
    g.fillStyle = color;
    g.fill();
  }

  function line(g, color, width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }

  function oval(g, x, y, w, h, color, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, angle, 0, TAU);
    fill(g, color);
  }

  function polygon(g, points, color) {
    g.beginPath();
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    g.closePath();
    fill(g, color);
  }

  function coastline(r, bay, rand) {
    const [a, b, c, d] = Array.from({ length: 4 }, () => rand() * TAU);
    return Array.from({ length: steps }, (_, i) => {
      const t = TAU * i / steps;
      const inlet = Math.pow(Math.max(0, cos(t - bay)), 8);
      const distance = r * (.91 + .041 * sin(3*t+a) + .025 * cos(5*t+b)
        + .014 * sin(8*t+c) + .008 * cos(13*t+d) - .066 * inlet);
      const shelf = .84 + .1 * sin(4*t+b) + .055 * cos(7*t+d);
      return { x: cos(t) * distance, y: sin(t) * distance,
        u: cos(t) * shelf, v: sin(t) * shelf };
    });
  }

  function contour(g, edge, offset, dx = 0, dy = 0) {
    g.beginPath();
    for (const p of edge) g.lineTo(p.x + dx + p.u * offset, p.y + dy + p.v * offset);
    g.closePath();
  }

  function shoals(g, edge, rand) {
    // Overlapping translucent shelves let the surrounding ocean show through.
    for (let i = 15; i > 0; i--) {
      contour(g, edge, i);
      fill(g, i > 11 ? 'rgba(25,210,198,.055)' :
        i > 6 ? 'rgba(63,236,206,.12)' : 'rgba(131,250,215,.18)');
    }
    for (let i = 0; i < 72; i++) {
      const p = edge[Math.floor(rand() * steps)];
      const d = 3 + rand() * 9;
      const x = p.x + p.u * d, y = p.y + p.v * d;
      const size = .4 + 1.65 * rand();
      oval(g, x, y, size, size * .37, rand() < .32
        ? 'rgba(0,109,123,.18)' : 'rgba(200,255,231,.27)', rand() * .5 - .25);
    }
    contour(g, edge, 2.8, 1.1, 2.1);
    fill(g, 'rgba(0,93,105,.18)');
    contour(g, edge, 1.2, .7, 1.2);
    fill(g, 'rgba(0,83,86,.23)');
    contour(g, edge, .65);
    line(g, 'rgba(233,255,228,.76)', 1.2);
  }

  function sand(g, edge, r, rand) {
    const unit = r / 50;
    contour(g, edge, 0);
    fill(g, '#e9a458');
    g.clip();
    contour(g, edge, -.85 * unit, -.45 * unit, -1.1 * unit);
    fill(g, '#ffdc89');
    const beach = g.createLinearGradient(-r * .45, -r, r * .42, r);
    beach.addColorStop(0, '#fffbd8');
    beach.addColorStop(.42, '#fff1b1');
    beach.addColorStop(.81, '#ffda87');
    beach.addColorStop(1, '#f7be6d');
    contour(g, edge, -3.2 * unit, -.55 * unit, -1.25 * unit);
    fill(g, beach);
    line(g, 'rgba(255,255,222,.65)', .85 * unit);

    // The diorama uses a 50-unit radius inside the coastline clip.
    g.scale(unit, unit);
    for (let i = 0; i < 145; i++) {
      const t = rand() * TAU, d = 24 + rand() * 22;
      const size = .27 + rand() * .74;
      oval(g, cos(t) * d, sin(t) * d, size, .53 * size,
        rand() < .48 ? '#fff9cf' : 'rgba(181,88,34,.31)', t + 1.5);
    }
  }

  function rock(g, x, y, size, rand) {
    g.save();
    g.translate(x, y);
    g.scale(size, size * (.73 + rand() * .21));
    oval(g, .2, .41, 1.14, .8, 'rgba(91,58,43,.26)');
    const a = [-1, -.14], b = [-.61, -.75], c = [.18, -.95],
      d = [.78, -.55], e = [1, .2], f = [.33, .88], h = [-.64, .69];
    const mid = [.12 + rand() * .3, -.13 + rand() * .29];
    polygon(g, [a,b,c,d,e,f,h], '#375261');
    polygon(g, [a,b,c,d,mid,[-.67,.24]], '#9bafb1');
    polygon(g, [a,[-.67,.24],mid,f,h], '#65848c');
    polygon(g, [mid,d,e,f], '#496672');
    polygon(g, [a,b,c,[-.38,-.48]], '#e6e2c6');
    g.restore();
  }

  function outcrop(g, t, distance, size, rand) {
    const x = distance * cos(t), y = distance * sin(t);
    const dx = -sin(t) * size, dy = cos(t) * size;
    rock(g, x - dx * 1.18, y - dy * 1.18, size * .61, rand);
    rock(g, x + dx * 1.24, y + dy * 1.24, size * .49, rand);
    rock(g, x, y, size, rand);
    rock(g, x + dx * 2, y + dy * 2, size * .24, rand);
  }

  const greens = [
    ['#073f46', '#075c50', '#087d58', '#15a85d', '#53cb63', '#b2ec77'],
    ['#064650', '#056859', '#079475', '#22b77c', '#66d880', '#bdee85'],
    ['#104d43', '#116e49', '#28954b', '#56b844', '#91d950', '#d6f171']
  ];

  function crown(g, x, y, radius, colors, rand) {
    g.save();
    g.translate(x, y);
    g.scale(radius, radius * (.85 + .15 * rand()));
    const n = 8 + Math.floor(rand() * 4);
    const start = rand() * TAU, step = TAU / n;
    const rim = [], tips = [], top = [];
    for (let i = 0; i < n; i++) {
      const a = start + step * i, b = a + step * (.37 + .26 * rand());
      const r = .77 + rand() * .15, inner = .39 + rand() * .27;
      rim.push([cos(a) * r, sin(a) * r]);
      tips.push([cos(b) * (r + .17), sin(b) * (r + .17)]);
      top.push([cos(a) * inner - .105, sin(a) * inner - .145]);
    }

    // Let the lower skirt peek out between the sunlit facets.
    const outline = [];
    for (let i = 0; i < n; i++) outline.push(rim[i], tips[i]);
    g.translate(.09, .2);
    polygon(g, outline, colors[0]);
    g.translate(-.09, -.2);
    polygon(g, outline, colors[2]);
    polygon(g, top, colors[3]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = start + step * (i + .5);
      const light = -.57 * cos(a) - .82 * sin(a);
      const shade = Math.max(1, Math.min(4, Math.round(2.2 + light + rand() * .8)));
      polygon(g, [rim[i], tips[i], rim[j], top[j], top[i]], colors[shade]);
      polygon(g, [tips[i], rim[j], top[j]], colors[Math.max(1, shade - 1)]);
      polygon(g, [top[i], top[j], [-.16, -.19]], colors[Math.min(4, shade + 1)]);
    }
    // Small paired leaflets break up the larger planes of the treetop.
    for (let i = 0; i < 5; i++) {
      const a = start + TAU * i / 5, d = .19 + rand() * .38;
      const u = d * cos(a) - .12, v = d * sin(a) - .15;
      const color = colors[v + u < -.2 ? 5 : 3];
      g.beginPath();
      g.moveTo(u, v);
      g.quadraticCurveTo(u - .19, v - .01, u - .22, v - .21);
      g.quadraticCurveTo(u - .04, v - .18, u, v);
      g.quadraticCurveTo(u - .02, v - .22, u + .16, v - .23);
      g.quadraticCurveTo(u + .14, v - .04, u, v);
      fill(g, color);
    }
    g.restore();
  }

  function frond(g, blade, shadow) {
    const { angle, length, bend, width, tint } = blade;
    g.save();
    g.rotate(angle);
    g.scale(length, length);
    const point = (t, h) => [t, bend * t * t + width * h];
    const tip = point(1, 0);
    const half = s => [
      point(0, 0), point(.17, .095*s), point(.39, .15*s),
      point(.31, .035*s), point(.48, .135*s), point(.62, .13*s),
      point(.49, .028*s), point(.71, .103*s), point(.81, .08*s),
      point(.69, .018*s), point(.9, .052*s), tip
    ];
    const left = half(-1), right = half(1);
    polygon(g, left.concat(right.slice(1, -1).reverse()),
      shadow ? 'rgba(0,56,52,.35)' : '#064940');
    if (!shadow) {
      line(g, 'rgba(0,64,55,.75)', .055);
      const sun = cos(angle) - .68 * sin(angle) > 0;
      for (const [points, lit] of [[left, sun], [right, !sun]]) {
        g.beginPath();
        for (const [x, y] of points) g.lineTo(x, y);
        g.quadraticCurveTo(.5, 0, 0, 0);
        fill(g, lit ? tint : '#0b9863');
      }
      g.beginPath();
      g.moveTo(.04, 0);
      g.quadraticCurveTo(.43, 0, ...point(.86, 0));
      line(g, '#d4ed72', .021);
    }
    g.restore();
  }

  function palm(g, x, y, size, rand) {
    const blades = [];
    const start = rand() * TAU, count = 7 + Math.floor(rand() * 2);
    for (let i = 0; i < count; i++) {
      const angle = start + TAU * (i + rand() * .23) / count;
      blades.push({
        angle, length: size * (.73 + .33 * rand()),
        bend: (.09 + .2 * rand()) * (rand() < .5 ? 1 : -1),
        width: .87 + rand() * .37,
        tint: sin(angle) + cos(angle) < 0 ? '#99df4d' : '#54c958'
      });
    }
    g.save();
    g.translate(x, y);
    g.save();
    g.translate(size * .2, size * .29);
    for (const blade of blades) frond(g, blade, true);
    g.restore();
    g.beginPath();
    g.moveTo(-size * .32, size * .6);
    g.quadraticCurveTo(0, size * .43, 0, 0);
    line(g, '#684735', size * .14);
    line(g, '#d5914e', size * .079);
    for (const blade of blades) frond(g, blade, false);
    oval(g, 0, .35, 1.94, 1.65, '#166644');
    oval(g, -.8, -.5, .99, .87, '#f4b740');
    oval(g, .98, -.28, .83, .78, '#ffdc63');
    oval(g, .07, 1.03, .76, .68, '#d78032');
    g.restore();
  }

  function starfish(g, x, y, angle) {
    const arms = [];
    for (let i = 0; i < 10; i++) {
      const a = angle + TAU * i / 10;
      const d = i % 2 ? .77 : 2.45;
      arms.push([x + d * cos(a), y + d * sin(a)]);
    }
    polygon(g, arms, '#ed6944');
    line(g, '#ed6944', .49);
    oval(g, x - .2, y - .3, .46, .38, '#ffd79c');
  }

  function jungle(g, bay, rand) {
    // Rotate the planting plan around the cove, keeping the sunlight fixed.
    const u = cos(bay), v = sin(bay);
    const place = (across, along) => [across*u - along*v, across*v + along*u];
    outcrop(g, bay + 1.1 + .35 * rand(), 37.5, 4.5 + 2 * rand(), rand);
    outcrop(g, bay - .72 - .24 * rand(), 36, 3.2 + 1.7 * rand(), rand);
    outcrop(g, bay + 2.53 + rand(), 39, 3.7, rand);
    starfish(g, ...place(33 + 1.5 * rand(), rand() * 8 - 4), rand() * TAU);

    const trees = [];
    function plant(across, along, size, palette) {
      const [x, y] = place(across, along);
      trees.push({ x, y, size, colors: greens[palette] });
    }
    const phase = rand() * TAU;
    for (let i = 0; i < 13; i++) {
      const a = phase + TAU * (i + .4 * rand()) / 13;
      plant(-6 + 25 * cos(a), 29 * sin(a), 4.6 + rand() * 3.2, i % 3);
    }
    for (let i = 0; i < 8; i++) {
      const a = phase + TAU * (i + .26 * rand()) / 8;
      plant(-6 + (16 + 4 * rand()) * cos(a), (19 + 4 * rand()) * sin(a),
        9.2 + 4.3 * rand(), Math.floor(rand() * 3));
    }
    plant(-13, -5, 11 + 3 * rand(), 1);
    plant(2, 6, 12 + 3 * rand(), 0);
    plant(-4, -5, 8 + 4 * rand(), 2);

    for (const tree of trees) {
      const {x, y, size} = tree;
      oval(g, x + 2.7, y + 4, size * 1.14, size, 'rgba(116,71,26,.21)');
      oval(g, x + 1.6, y + 2, size * 1.05, size, 'rgba(9,65,46,.42)');
    }
    oval(g, ...place(-6, 0), 22, 26, '#06493e', bay);
    for (const tree of trees) crown(g, tree.x, tree.y, tree.size, tree.colors, rand);

    for (let i = 0; i < 6; i++) {
      const {x, y} = trees[2 * i];
      const color = i % 2 ? '#ff7854' : '#ffcc3e';
      for (let j = 0; j < 3; j++) {
        const fx = x + 2.15 * cos(j * 2.4), fy = y + 1.85 * sin(j * 2.4);
        oval(g, fx, fy + .43, 1.11, 1, '#803b2d');
        oval(g, fx, fy, 1.12, .97, color);
        oval(g, fx - .18, fy - .25, .48, .41, '#ffef90');
      }
    }
    const side = rand() < .5 ? 1 : -1;
    palm(g, ...place(-13, -(10 + 5 * rand()) * side), 13 + 3 * rand(), rand);
    palm(g, ...place(6 + 4 * rand(), (9 + 6 * rand()) * side), 18 + 4 * rand(), rand);
  }

  function makeIsland(radius, seed) {
    const rand = randomSource(seed);
    const bay = TAU * rand();
    const edge = coastline(radius, bay, rand);
    const pad = Math.ceil(radius + 16);
    const pixels = pad * 6;
    let canvas;
    if (typeof OffscreenCanvas === 'function') {
      canvas = new OffscreenCanvas(pixels, pixels);
    } else {
      canvas = document.createElement('canvas');
      canvas.width = canvas.height = pixels;
    }
    const g = canvas.getContext('2d');
    g.setTransform(3, 0, 0, 3, 3 * pad, 3 * pad);
    g.lineJoin = g.lineCap = 'round';
    shoals(g, edge, rand);
    g.save();
    sand(g, edge, radius, rand);
    jungle(g, bay, rand);
    g.restore();

    // Each wavelet has a different arrival time and breaks into shorter runs.
    const waves = Array.from({length: 15}, (_, i) => ({
      start: i * 8 + Math.floor(4 * rand()),
      count: 5 + Math.floor(9 * rand()),
      phase: rand(),
      rate: .19 + .11 * rand(),
      reach: 4.5 + 5 * rand(),
      weight: .65 + .79 * rand()
    }));
    return { canvas, pad, edge, waves };
  }

  function surf(g, island, time) {
    const {edge, waves} = island;
    const opacity = g.globalAlpha;
    g.lineCap = g.lineJoin = 'round';
    for (const wave of waves) {
      const clock = time * wave.rate + wave.phase;
      const t = clock - Math.floor(clock);
      const crest = sin(Math.PI * t);
      const distance = .5 + wave.reach * (1 - t) * (1 - t);
      const span = wave.count * (.38 + .62 * crest);
      const first = wave.start + (wave.count - span) * .5 + .75 * crest;
      g.globalAlpha = opacity * crest;
      // Path2D keeps the caller's current path intact across the draw.
      const foam = new Path2D();
      for (let i = 0; i <= 11; i++) {
        const f = i / 11;
        const index = first + f * span;
        const k = Math.floor(index), blend = index - k;
        const p = edge[k % steps], q = edge[(k + 1) % steps];
        const d = distance + .54 * sin(f * wave.count + t * TAU) + 1.4 * (2*f - 1) ** 2;
        const x = p.x + p.u*d + blend * (q.x - p.x + (q.u - p.u)*d);
        const y = p.y + p.v*d + blend * (q.y - p.y + (q.v - p.v)*d);
        if (i === 0 || i === 8) foam.moveTo(x, y);
        else foam.lineTo(x, y);
        if (i === 11) {
          const bx = x + p.u * 1.2 - p.v * 1.75;
          const by = y + p.v * 1.2 + p.u * 1.75;
          foam.moveTo(bx, by);
          foam.lineTo(bx + .24, by);
        }
      }
      g.lineWidth = wave.weight * 2.5;
      g.strokeStyle = 'rgba(210,255,247,.25)';
      g.stroke(foam);
      g.lineWidth = wave.weight;
      g.strokeStyle = 'rgba(249,255,245,.94)';
      g.stroke(foam);
    }
  }

  window.paintIslet = function paintIslet(ctx, x, y, radius, seed, time) {
    const key = radius + '/' + seed;
    let island = atlas.get(key);
    if (!island) {
      island = makeIsland(radius, seed);
      if (atlas.size >= 24) atlas.delete(atlas.keys().next().value);
      atlas.set(key, island);
    }
    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.imageSmoothingEnabled = true;
      const pad = island.pad;
      ctx.drawImage(island.canvas, -pad, -pad, pad * 2, pad * 2);
      surf(ctx, island, time || 0);
    } finally {
      ctx.restore();
    }
  };
})();

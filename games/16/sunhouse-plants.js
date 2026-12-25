// Sound Garden · Sunhouse
// A bloom is drawn in a 100-unit frame. Only the growing stem lives in screen space.
(function () {
  'use strict';

  const path = d => new Path2D(d);
  const { sin, cos, min, max, hypot, PI } = Math;
  const calls = [
    // shadow, fold, petal, sunlit petal, lip
    ['#64153c', '#ae194e', '#f53560', '#ff8169', '#ffdaa0'],
    ['#711535', '#be202b', '#fc4325', '#ff923a', '#ffe29a'],
    ['#641443', '#ad1658', '#f92177', '#ff7c91', '#ffe0ac'],
    ['#74143e', '#c32541', '#ff553e', '#ffa16d', '#fff0b1']
  ];
  const answers = [
    ['#272055', '#4b40aa', '#168fbe', '#44ebdf', '#c8ffe8'],
    ['#282055', '#6838ae', '#7365eb', '#70ddff', '#e4fff6'],
    ['#162952', '#274ca2', '#0d9fae', '#40f7d5', '#e3ffc7'],
    ['#28184a', '#65329d', '#9d62e9', '#b39bff', '#abfff9']
  ];

  function fill(c, shape, color) {
    c.fillStyle = color;
    c.fill(shape);
  }

  function ink(c, shape, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(shape);
  }

  function wash(c, x0, y0, x1, y1, dark, mid, light) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, dark);
    g.addColorStop(0.54, mid);
    g.addColorStop(1, light);
    return g;
  }

  function oval(x, y, rx, ry, angle) {
    const shape = new Path2D();
    shape.ellipse(x, y, rx, ry, angle, 0, PI * 2);
    return shape;
  }

  // All colour stops live in bloom coordinates. Reuse them across plants and
  // frames, keeping at most one set for each of the eight palettes per context.
  const paints = new WeakMap();
  function pigments(c, palette, bell) {
    let cache = paints.get(c);
    if (!cache) {
      cache = new Map();
      paints.set(c, cache);
    }
    if (cache.has(palette)) return cache.get(palette);
    const [shade, fold, body, sun, lip] = palette;
    const paint = bell ? {
      back: wash(c, 0, 10, 0, 35, shade, fold, body),
      gold: wash(c, 6, 48, -3, 40, '#ef732f', '#ffcc3b', '#fffab6'),
      edge: wash(c, 18, 19, -10, -31, fold, body, sun),
      flank: wash(c, -31, 19, -16, -24, body, sun, lip),
      shadow: wash(c, 36, 19, 13, -31, body, fold, body),
      front: wash(c, 4, 29, -7, -22, body, sun, lip),
      cap: wash(c, 9, -22, -9, -40, '#146162', '#48aa79', '#dcde77')
    } : {
      tube: wash(c, -31, 16, -25, -19, fold, body, sun),
      cup: wash(c, -44, 13, -39, -5, '#176052', '#7caf55', '#d2ce62'),
      edge: wash(c, 4, 33, -10, -43, fold, body, sun),
      right: wash(c, 14, 17, 47, 2, fold, body, sun),
      heart: c.createRadialGradient(2, 3, 1, 4, 1, 20)
    };
    if (!bell) {
      paint.heart.addColorStop(0, shade);
      paint.heart.addColorStop(0.39, '#c24321');
      paint.heart.addColorStop(0.7, '#ffb523');
      paint.heart.addColorStop(1, lip);
    }
    paint.aura = c.createRadialGradient(0, 0, 21, 0, 0, 69);
    paint.aura.addColorStop(0, lip);
    paint.aura.addColorStop(0.55, sun);
    paint.aura.addColorStop(1, bell ? 'rgba(95,246,241,0)' : 'rgba(255,154,65,0)');
    cache.set(palette, paint);
    return paint;
  }

  // Two sides of a folded leaf share a curving midrib. Leave slivers of the
  // dark lower surface visible between the broken strokes of variegation.
  const leaf = {
    edge: path('M0 0 C19 -6 22 -26 49 -26 Q61 -26 66 -21 L60 -21 C77 -19 82 -8 101 -12 C88 -6 83 7 67 11 L72 7 C35 26 19 -1 0 0Z'),
    top: path('M0 0 C19 -6 22 -26 49 -26 Q61 -26 66 -21 L60 -21 C77 -19 82 -8 101 -12 C72 -1 52 -19 0 0Z'),
    fleck: path('M14 -4 Q31 -12 32 -18 Q33 -13 29 -10 Q40 -13 49 -24 L44 -13 Q57 -16 60 -20 L55 -13 Q72 -14 86 -10 Q56 -12 43 -9 L36 -4 L38 -9Z M41 -6 Q52 -5 72 -8 Q58 -2 52 4 L55 -3 Q50 -1 46 3Z'),
    vein: path('M1 0 C51 -18 66 -2 100 -12 M24 -6 Q39 -4 48 9 M46 -10 Q61 -9 68 3 M32 -8 Q37 -12 39 -19 M62 -9 L69 -14'),
    rim: path('M9 -4 C22 -12 30 -28 54 -25 M68 -19 Q87 -9 98 -12')
  };
  const blade = {
    edge: path('M0 0 C20 0 37 -22 66 -17 C82 -15 86 -3 103 -3 C78 2 70 13 45 11 C26 10 15 1 0 0Z'),
    top: path('M0 0 C20 0 37 -22 66 -17 C82 -15 86 -3 103 -3 C73 -4 58 -12 0 0Z'),
    fleck: path('M17 -3 Q46 -10 59 -16 L53 -10 Q63 -10 72 -13 L65 -9 Q80 -9 92 -4 Q54 -10 17 -3 M29 -2 Q48 -5 69 -4 L56 1 L57 -2 L41 4 L44 -2Z'),
    vein: path('M0 0 C56 -12 69 -4 102 -3 M37 -5 Q49 -4 56 6 M52 -7 L63 -13'),
    rim: path('M12 -3 Q52 -27 76 -13')
  };

  function frond(c, x, y, length, side, tilt, narrow, cool, light) {
    const f = narrow ? blade : leaf;
    c.save();
    c.translate(x, y);
    c.scale(side * length / 100, length / 100);
    c.rotate(tilt);
    ink(c, f.edge, '#082f34', 3.2);
    fill(c, f.edge, cool ? '#0a4b51' : '#135244');
    fill(c, f.top, cool ? '#188578' : '#448353');
    fill(c, f.fleck, cool ? '#51bc94' : '#96be62');
    ink(c, f.vein, cool ? '#93dca5' : '#d1d97b', 1.65);
    if (length > 23) {
      c.globalAlpha *= 0.4 + light * 0.6;
      ink(c, f.rim, '#ffed99', 1.8);
    }
    c.restore();
  }

  function stalk(c, bx, by, cx, cy, ax, ay, size, bell, v, breeze, pulse, light, span) {
    // Bells hang from a crook, while trumpets open straight from the stalk.
    const ex = bell ? cx + size * 0.565 : ax;
    const ey = bell ? cy - size * 0.05 : ay;
    const h = max(0, by - ey);
    const reach = hypot(ex - bx, h);
    const bow = min(reach * 0.23, size * 0.68) * ((v & 2 ? -1 : 1) + breeze * 0.2);
    const x1 = bx + (ex - bx) * 0.16 + bow;
    const y1 = by - h * 0.41;
    const x2 = bell ? ex : ex - min(reach * 0.23, size * 0.27);
    const y2 = ey + min(h * 0.45, size * (bell ? 1.15 : 0.64));
    const w = max(1.35, size * 0.054);
    const stem = new Path2D();
    stem.moveTo(bx, by);
    stem.bezierCurveTo(x1, y1, x2, y2, ex, ey);
    if (bell) stem.bezierCurveTo(ex, cy - size * 0.59, ax + size * 0.095, ay - size * 0.28, ax, ay);
    ink(c, stem, '#082f33', w * 1.56);
    ink(c, stem, bell ? '#20796b' : '#52804b', w);
    c.save();
    c.globalAlpha *= 0.4 + light * 0.35 + pulse * 0.25;
    ink(c, stem, '#fff399', w * 0.36);
    c.restore();
    // Choose the leaf count from the resting span so no leaf pops during a note.
    const count = span < 0.5 ? 0 : span < 1 ? 1 : span < 2.15 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const u = 0.18 + i * 0.25 + 0.023 * (v % 4);
      const k = 1 - u;
      const x = k*k*k*bx + 3*k*u*(k*x1 + u*x2) + u*u*u*ex;
      const y = k*k*k*by + 3*k*u*(k*y1 + u*y2) + u*u*u*ey;
      const side = (i + v) % 2 ? 1 : -1;
      const length = size * min(0.97 - i * 0.17, span * 0.68) * (0.9 + (v % 3) * 0.06);
      const tilt = -0.5 - 0.13 * ((v + i) % 4) + breeze * 0.065 * side - pulse * 0.12;
      frond(c, x, y, length, side, tilt, (i + v) % 3 === 1, bell, light);
    }
  }

  // The trumpet has a long shaded tube behind an oblique, pleated corolla.
  const trumpet = {
    tube: path('M-48 5 C-29 1 -34 -29 1 -35 L16 29 C-16 42 -20 11 -46 12Z'),
    rib: path('M-43 7 C-26 0 -29 -22 -12 -30 Q-24 -6 -43 7 M-39 9 Q-20 8 -8 19 Q-29 11 -39 9'),
    cup: path('M-51 8 Q-46 -2 -47 -10 Q-40 -5 -40 2 Q-32 -6 -24 -8 Q-32 0 -37 7 Q-29 12 -23 12 Q-35 17 -49 12Z'),
    edge: path('M-23 -7 C-38 -19 -23 -40 -11 -37 C-8 -50 12 -53 20 -43 C27 -48 42 -37 39 -24 C51 -19 48 -3 42 3 C53 19 36 34 27 33 C17 52 0 46 -7 39 C-22 43 -37 23 -26 13 Q-33 0 -23 -7Z'),
    upper: path('M4 3 C-8 -17 -31 -7 -27 -26 Q-23 -37 -11 -37 Q-8 -27 -1 -26 C-9 -32 -14 -43 3 -48 Q14 -51 20 -43 Q15 -24 4 3Z'),
    lower: path('M4 2 C6 20 24 19 27 33 Q16 50 0 42 L-7 39 Q-9 29 -14 28 Q-11 34 -17 37 C-30 30 -32 21 -26 13 Q-7 17 4 2Z'),
    right: path('M6 3 Q34 -2 39 -24 C52 -16 47 -3 42 3 Q32 0 30 7 Q37 4 44 8 C49 20 38 32 27 33 Q29 18 6 3Z'),
    folds: path('M4 3 Q-7 -16 -22 -22 Q-4 -17 3 -9 L-3 -28 Q5 -8 10 -16 L23 -38 Q17 -13 8 -4 Q25 -6 33 -15 Q28 -6 17 0 Q28 1 36 11 Q23 6 13 7 Q22 17 23 25 Q10 12 6 13 Q5 20 -2 35 Q0 16 -3 12 L-19 20 Q-10 11 -16 8 L-25 -5Z'),
    vein: path('M-19 -31 Q0 -16 3 2 M5 -39 Q9 -21 5 -11 M28 -33 Q27 -21 12 -11 M41 -10 L26 -3 M33 24 Q24 12 13 10 M12 35 Q11 23 5 15 M-18 29 Q-6 23 -4 13 M-24 2 L-9 5'),
    lip: path('M-27 -22 Q-27 -38 -11 -37 C-7 -50 13 -53 20 -43 Q32 -46 38 -34 M39 -24 Q50 -19 46 -8 M42 3 Q49 12 43 21 M27 33 Q17 51 -2 42 M-22 34 Q-30 28 -28 19'),
    curl: path('M-11 -37 Q-1 -39 5 -32 Q-7 -35 -11 -37 M20 -43 Q22 -35 17 -29 Q17 -37 20 -43 M39 -24 Q34 -24 30 -20 Q35 -30 39 -24 M27 33 Q18 28 13 29 Q19 24 27 33 M-7 39 L-13 30 Q-6 33 -7 39'),
    silk: path('M-23 -29 Q-17 -36 -11 -31 L-15 -32 L-8 -24 Q-19 -33 -23 -29Z M-5 -42 Q4 -49 12 -44 L5 -43 L9 -41Z M24 -36 Q33 -39 35 -30 Q31 -35 24 -36Z M-24 19 L-19 27 L-23 25Z M4 39 Q10 42 17 36 Q13 42 4 39Z'),
    freckles: path('M-10 -22 q-3 -5 -5 -2 q1 3 5 2Z M-5 -24 q0 -5 -3 -5 q-2 2 3 5Z M9 -24 q5 -6 2 -7 q-3 1 -2 7Z M-9 20 q-5 2 -4 5 q4 0 4 -5Z M8 24 q-3 6 1 6 q2 -1 -1 -6Z M23 -11 q5 -4 6 -1 q-2 3 -6 1Z'),
    heart: path('M-13 2 Q-15 -12 0 -17 Q16 -20 22 -6 Q27 9 10 18 Q-7 21 -13 2Z'),
    filament: path('M2 4 Q17 -8 37 -7 M2 4 Q25 -3 42 3 M2 4 Q16 10 32 10 M2 4 Q13 -13 28 -14'),
    pollen: [oval(29, -14, 3.8, 2.4, -0.34), oval(37, -7, 4.2, 2.8, -0.19),
      oval(42, 3, 4, 2.7, 0.3), oval(32, 10, 3.5, 2.2, 0.07)],
    spark: [oval(36, -8, 1.9, 1, -0.2), oval(41, 2, 2, 1, 0.2)]
  };

  function call(c, palette, paint, p, light, detail, selected) {
    const f = trumpet;
    const [shade, fold, body, sun, lip] = palette;
    ink(c, f.tube, shade, 2.8);
    fill(c, f.tube, paint.tube);
    fill(c, f.rib, lip);
    ink(c, f.cup, '#133b34', 2);
    fill(c, f.cup, paint.cup);
    c.translate(5, 0);
    c.scale(0.91 + p * 0.055, 1 + p * 0.09);
    rim(c, f.edge, lip, light, selected);
    ink(c, f.edge, shade, 3.5);
    fill(c, f.edge, paint.edge);
    fill(c, f.upper, sun);
    fill(c, f.lower, body);
    fill(c, f.right, paint.right);
    fill(c, f.folds, fold);
    if (detail) {
      ink(c, f.vein, sun, 1.25);
      c.save();
      c.globalAlpha *= 0.6;
      fill(c, f.freckles, shade);
      c.restore();
      c.save();
      c.globalAlpha *= 0.34 + light * 0.46 + p * 0.2;
      fill(c, f.silk, lip);
      c.restore();
    }
    fill(c, f.curl, lip);
    ink(c, f.lip, lip, 1.7 + 0.7 * light + p);
    fill(c, f.heart, paint.heart);
    c.rotate(-0.12 * p);
    ink(c, f.filament, '#bf4a1f', 3.1);
    ink(c, f.filament, '#fff3a7', 1.65);
    fill(c, f.pollen[0], '#ffd453');
    fill(c, f.pollen[1], '#fff6a0');
    fill(c, f.pollen[2], '#ffce30');
    fill(c, f.pollen[3], '#ffed7d');
    if (detail) {
      fill(c, f.spark[0], '#fffde4');
      fill(c, f.spark[1], '#fffbe3');
    }
  }

  // The rear scallops sit behind the clapper. The three front panels hang
  // over it, so the gold thread always disappears inside the bell.
  const bellflower = {
    back: path('M-46 16 Q-30 -3 0 0 Q33 -6 46 14 Q44 24 34 25 Q28 36 16 31 Q8 38 -3 33 Q-13 39 -24 32 Q-39 33 -46 16Z'),
    inner: path('M-42 17 Q0 -7 42 14 Q38 27 26 23 Q16 34 6 26 Q-6 34 -15 25 Q-29 31 -42 17Z'),
    tassels: path('M-10 13 Q-10 24 -17 36 M10 15 Q10 26 16 33'),
    beads: [oval(-17, 36, 2.4, 3.4, 0.37), oval(16, 33, 2.4, 3.4, -0.5)],
    spark: oval(-2, 43, 1.6, 2.4, 0.42),
    thread: path('M0 10 Q-1 27 1 43'),
    drop: path('M1 34 C-1 39 -7 40 -6 45 C-5 53 6 53 8 45 C9 41 4 39 1 34Z'),
    edge: path('M-46 16 C-27 4 -39 -34 -3 -39 C31 -43 24 -1 46 14 Q42 23 32 19 C23 16 22 31 12 26 Q2 21 -4 30 C-16 32 -17 15 -28 21 Q-41 27 -46 16Z'),
    flank: path('M-45 16 C-24 0 -41 -35 -3 -39 C-19 -25 -12 -2 -28 21 Q-39 25 -45 16Z'),
    shadow: path('M-2 -38 C31 -42 24 -2 46 14 Q41 21 32 19 Q24 17 18 25 C28 8 17 -31 -2 -38Z'),
    front: path('M-3 -38 C-21 -22 -12 -1 -26 20 C-13 17 -16 32 -4 30 C3 20 9 26 14 26 C10 13 14 -33 -3 -38Z'),
    pleat: path('M-21 14 C-10 -4 -16 -22 -4 -32 C-10 -11 -6 4 -11 17 L-13 9Z M5 -29 Q21 -14 15 18 L11 4 L12 15 Q12 -13 5 -29 M27 5 Q35 14 41 15 Q33 16 29 13Z'),
    ribs: path('M-3 -36 C-23 -22 -12 1 -28 21 M-2 -36 C14 -25 6 13 14 26 M1 -36 C21 -23 15 6 32 19 M-16 -27 Q-26 -21 -29 -5'),
    crest: path('M-43 18 Q-36 24 -28 21 C-17 15 -16 32 -4 30 Q2 21 12 26 C22 31 23 16 32 19 Q42 23 46 14'),
    trim: path('M-37 14 Q-33 13 -30 15 M-21 14 Q-15 12 -10 21 M-8 22 Q-4 16 3 17 M11 17 Q15 23 20 16 M33 12 L39 13'),
    inlay: path('M0 -21 Q-1 -4 -6 10 L-3 15 L1 9 Q-1 6 0 -21Z M-29 3 L-31 10 L-27 8Z M19 0 L18 12 L22 9Z'),
    cap: path('M0 -43 C-15 -41 -21 -37 -26 -25 Q-19 -31 -12 -30 L-14 -20 Q-4 -24 0 -35 Q5 -26 15 -24 L11 -33 Q19 -33 25 -27 C19 -39 7 -41 0 -43Z'),
    capLight: path('M-24 -27 Q-15 -39 -1 -41 Q-7 -33 -12 -24 M1 -40 Q6 -39 13 -27'),
    gleam: path('M-27 -9 Q-26 -18 -21 -21 Q-24 -15 -25 -8 L-29 1Z M-6 -19 Q-3 -23 -2 -18 L-3 -3 Q-7 -5 -6 -19Z')
  };

  function answer(c, palette, paint, p, swing, light, detail, selected) {
    const f = bellflower;
    const [shade, , body, sun, lip] = palette;
    c.scale(1 + p * 0.095, 1);
    if (selected) ink(c, f.back, '#ffec9e', 6.7);
    rim(c, f.edge, lip, light, selected);
    ink(c, f.back, shade, 3.2);
    fill(c, f.back, paint.back);
    fill(c, f.inner, shade);
    if (detail) {
      ink(c, f.tassels, '#f5ae50', 1.7);
      fill(c, f.beads[0], '#ffdc6b');
      fill(c, f.beads[1], '#fff3a7');
    }
    c.save();
    c.translate(0, 12);
    c.rotate(swing);
    c.translate(0, -12);
    ink(c, f.thread, '#ffe780', 3.4);
    ink(c, f.drop, '#79375b', 2.1);
    fill(c, f.drop, paint.gold);
    fill(c, f.spark, '#fffde5');
    c.restore();
    ink(c, f.edge, shade, 3.2);
    fill(c, f.edge, paint.edge);
    fill(c, f.flank, paint.flank);
    fill(c, f.shadow, paint.shadow);
    fill(c, f.front, paint.front);
    fill(c, f.pleat, body);
    ink(c, f.ribs, sun, 1.35);
    if (detail) {
      ink(c, f.trim, lip, 1.3);
      c.save();
      c.globalAlpha *= 0.38 + light * 0.42 + p * 0.2;
      fill(c, f.inlay, '#fff6a1');
      c.restore();
    }
    ink(c, f.crest, lip, 2.1 + light * 0.65 + p);
    fill(c, f.gleam, '#f1ffdd');
    ink(c, f.cap, '#103841', 2.1);
    fill(c, f.cap, paint.cap);
    ink(c, f.capLight, '#fff1a1', 1.45);
  }

  function rim(c, edge, lip, light, selected) {
    if (selected) ink(c, edge, '#fff4af', 7.1);
    c.save();
    c.globalAlpha *= 0.17 + light * 0.53;
    ink(c, edge, lip, 4.7);
    c.restore();
  }

  // Both layers resolve the same pose without depending on draw order, elapsed
  // frames, or mutable per-plant state. The head centre remains the pick point.
  function paint(c, {
    x, y, baseX, baseY, size, type, variant = 0, pulse = 0, t = 0,
    light = 0.5, selected = false, reduced = false
  }, layer) {
    const bell = type === 'answer';
    const v = variant & 15;
    const phase = v * 2.399963;
    const breeze = reduced ? 0 : 0.68 * sin(t * 1.23 + phase) + 0.32 * sin(t * 1.87 + phase * 0.4);
    const p = reduced ? 0 : pulse;
    const sway = min(0.042 * size, max(0, baseY - y) * 0.026);
    const cx = x + sway * breeze + (bell ? -1 : 1) * size * 0.034 * p;
    const cy = y + size * ((bell ? 0.028 : -0.05) * p + 0.012 * breeze);
    const a = (bell ? 0.41 : -0.61) + ((v % 5) - 2) * 0.065
      + 0.047 * breeze + (bell ? 0.17 : 0.14) * p - (reduced ? 0 : 0.07 * (light - 0.5));
    const s = size / 100 * (1 + p * 0.073);
    const sx = s * (0.96 + 0.031 * ((v >> 1) % 4));
    const sy = s * (1.04 - 0.029 * ((v >> 1) % 4));
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    if (layer !== 'head') {
      const neckX = bell ? 0 : -46 * sx;
      const neckY = (bell ? -39 : 8) * sy;
      const ax = cx + neckX * cos(a) - neckY * sin(a);
      const ay = cy + neckX * sin(a) + neckY * cos(a);
      const span = hypot(baseX - x, baseY - y) / size;
      stalk(c, baseX, baseY, cx, cy, ax, ay, size, bell, v, breeze, p, light, span);
    }
    if (layer !== 'stem') {
      c.translate(cx, cy);
      c.rotate(a);
      c.scale(sx, sy);
      const palette = (bell ? answers : calls)[(v ^ (v >> 2)) & 3];
      const paint = pigments(c, palette, bell);
      if (selected || pulse > 0.01) {
        c.save();
        c.globalAlpha *= (selected ? 0.34 : 0) + pulse * 0.45;
        c.fillStyle = paint.aura;
        c.fillRect(-69, -69, 138, 138);
        c.restore();
      }
      if (bell) {
        const swing = reduced ? 0 : 0.08 * breeze + 0.54 * p * sin(10 * (1 - p) + 0.6);
        answer(c, palette, paint, p, swing, light, size > 29, selected);
      } else {
        if (selected) ink(c, trumpet.tube, '#ffec9e', 6.7);
        call(c, palette, paint, p, light, size > 29, selected);
      }
    }
    c.restore();
  }

  window.SunhousePlants = {
    draw(c, args) { paint(c, args, 'both'); },
    stem(c, args) { paint(c, args, 'stem'); },
    head(c, args) { paint(c, args, 'head'); }
  };
})();

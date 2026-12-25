// One turn of the flight is 64 steps. All four operations use the same curve.
(() => {
  'use strict';

  const N = 64;
  const unit = v => Math.max(0, Math.min(1, v));

  function paint(path, step, x, y) {
    if (Number.isFinite(x) && Number.isFinite(y)) {
      path[step & 63] = [unit(x), unit(y)];
    }
  }

  // Keep the knot times unwrapped so a gap through zero has its true duration.
  function neighbor(path, i, direction) {
    for (let d = 1; d <= N; d++) {
      const j = i + direction * d;
      if (path[j & 63]) return j;
    }
    return i;
  }

  // Shape-preserving Hermite tangents. Stop at extrema, including a reversal
  // between just two recorded points, without overshooting either control.
  function slope(a, b, h, k) {
    if (a * b <= 0) return 0;
    return 3 * (h + k) / ((h + 2 * k) / a + (2 * h + k) / b);
  }

  function interpolate(a, b, c, d, h, k, l, f) {
    const v = (c - b) / k;
    const start = slope((b - a) / h, v, h, k);
    const end = slope(v, (d - c) / l, k, l);
    return unit(b + (c - b) * f * f * (3 - 2 * f)
      + k * f * (1 - f) * ((1 - f) * start - f * end));
  }

  function sample(path, phase) {
    if (!path || !Number.isFinite(phase)) return null;
    const tick = Math.floor(phase);
    const i = path[tick & 63] ? tick : neighbor(path, tick, -1);
    const b = path[i & 63];
    if (!b) return null;
    if (phase === i) return { x: b[0], y: b[1] };
    const j = neighbor(path, i, 1);
    if (j - i === N) return { x: b[0], y: b[1] };
    const p = neighbor(path, i, -1);
    const q = neighbor(path, j, 1);
    const a = path[p & 63], c = path[j & 63], d = path[q & 63];
    const h = i - p, k = j - i, l = q - j, f = (phase - i) / k;
    return {
      x: interpolate(a[0], b[0], c[0], d[0], h, k, l, f),
      y: interpolate(a[1], b[1], c[1], d[1], h, k, l, f)
    };
  }

  // A quiet downbeat, then at most one answer per phrase. The answer shifts
  // between passes, leaving space when the butterfly settles on a flower.
  const answers = [8, 12, 8, 4, 8, 8, 12, 8];
  function event(path, step, pass) {
    const beat = step & 15;
    if (beat && beat !== answers[((step >> 4) + pass) & 7]) return null;
    const p = sample(path, step);
    if (!p) return null;
    const a = sample(path, step - 2), b = sample(path, step + 2);
    const rise = p.y - a.y, fall = p.y - b.y;
    const turn = rise * fall > 0 && Math.min(Math.abs(rise), Math.abs(fall)) > 0.012;
    const energy = unit(2.6 * (Math.hypot(p.x - a.x, rise) + Math.hypot(p.x - b.x, fall)));
    if (beat && !turn && energy < 0.22) return null;
    if ((step & 31) === 16 && energy < 0.05) return null;
    return {
      degree: Math.round(9 * p.y),
      velocity: (beat ? 0.19 : 0.28) + 0.29 * energy + (turn ? 0.09 : 0),
      length: turn ? 1.5 : energy > 0.65 ? 0.75 : beat ? 1 : 2,
      pan: (2 * p.x - 1) * 0.84
    };
  }

  // Drawn in dorsal view. The right pair of wings is reflected about the
  // thorax. Parse the outlines lazily so the pure operations need no canvas.
  const ink = '#182834';
  const cream = '#fff3b7';
  let art;
  function makeArt(c) {
    const shape = data => new Path2D(data);
    const gold = c.createLinearGradient(0, -30, 0, 19);
    gold.addColorStop(0, '#fff5a4');
    gold.addColorStop(0.55, '#ffc24c');
    gold.addColorStop(1, '#ed8236');
    const aura = c.createRadialGradient(0, 0, 3, 0, 0, 55);
    aura.addColorStop(0, 'rgba(255,235,144,.36)');
    aura.addColorStop(1, 'rgba(255,203,87,0)');
    return {
      gold, aura,
      hind: shape('M1 -4 Q15 -8 31 -1 Q36 5 30 9 Q31 14 26 15 Q26 20 21 20 C20 25 25 34 21 37 C18 39 18 26 15 23 Q11 26 8 22 Q3 23 2 15 Z'),
      fan: shape('M3 0 Q16 -5 30 0 Q31 5 26 7 Q24 11 20 11 Q18 15 14 14 Q9 18 5 14 Z'),
      ribs: shape('M3 1 Q15 2 28 8 M4 2 Q12 5 21 13 M4 2 Q9 9 14 16'),
      blue: shape('M26 8 Q29 6 31 5 Q29 11 26 8 M20 13 Q24 10 27 10 Q24 15 20 13 M14 16 Q18 13 22 15 Q19 19 14 16'),
      eye: shape('M6 17 Q11 14 14 19 Q9 24 6 17'),
      crescents: shape('M16 20 Q19 17 20 19 Q18 21 16 20 M22 17 Q24 14 25 15 Q24 18 22 17 M11 17 Q14 18 12 19 Q11 19 11 17'),
      fore: shape('M1 -6 C9 -17 29 -32 40 -32 C45 -32 41 -22 40 -18 Q41 -13 38 -10 Q38 -6 35 -4 Q35 1 29 3 C20 6 10 3 2 1 Z'),
      silk: shape('M3 -5 Q17 -20 36 -28 Q31 -21 33 -16 Q29 -12 30 -9 Q26 -6 27 -3 Q17 2 4 0 Z'),
      veins: shape('M3 -4 Q16 -11 33 -16 M4 -3 Q18 -7 31 -9 M4 -2 Q18 -3 28 -3 M15 -10 Q24 -17 34 -24'),
      bars: shape('M9 -14 L13 -18 Q13 -12 18 -9 Q12 -10 9 -14 M18 -21 L23 -24 L25 -15 Q20 -17 18 -21 M28 -27 L32 -29 L31 -22 Z'),
      flecks: shape('M38 -27 L40 -28 L39 -22 L36 -21 Z M35 -17 L38 -19 L37 -15 L34 -14 Z M33 -11 L36 -12 L35 -9 L32 -8 Z M30 -5 L33 -6 L32 -3 L29 -2 Z M24 1 Q27 -1 28 1 Q26 3 24 1'),
      body: shape('M0 -13 C-4 -13 -3 -9 -2 -8 C-5 -3 -2 0 -2 4 Q-2 15 0 19 Q2 15 2 4 C2 0 5 -3 2 -8 C3 -9 4 -13 0 -13'),
      antennae: shape('M-1 -11 Q-4 -20 -10 -21 M1 -11 Q4 -20 10 -21'),
      clubs: shape('M-10.5 -21.2 L-9 -20.7 M10.5 -21.2 L9 -20.7'),
      glint: shape('M0 -4 Q.5 -.6 3 0 Q.5 .6 0 4 Q-.5 .6 -3 0 Q-.5 -.6 0 -4')
    };
  }

  function fill(c, path, color) {
    c.fillStyle = color;
    c.fill(path);
  }

  function stroke(c, path, color, width) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(path);
  }

  function wings(c, side, fold, rearFold, bank) {
    c.save();
    c.transform(side * (1 - rearFold * (0.57 + side * bank)), -0.09 * rearFold, 0, 1, 0, 0);
    stroke(c, art.hind, cream, 1.35);
    fill(c, art.hind, ink);
    fill(c, art.fan, art.gold);
    stroke(c, art.ribs, ink, 1.05);
    fill(c, art.blue, '#70dbd3');
    stroke(c, art.eye, cream, 1);
    fill(c, art.eye, '#f06038');
    fill(c, art.crescents, cream);
    c.restore();

    c.save();
    c.transform(side * (1 - fold * (0.63 + side * bank)), -0.14 * fold, 0, 1, 0, 0);
    stroke(c, art.fore, cream, 1.35);
    fill(c, art.fore, ink);
    fill(c, art.silk, art.gold);
    stroke(c, art.veins, ink, 1.1);
    fill(c, art.bars, ink);
    fill(c, art.flecks, cream);
    c.restore();
  }

  function butterfly(c, size, angle, t, reduced) {
    c.rotate(angle);
    c.scale(size, size);
    c.fillStyle = art.aura;
    c.fillRect(-55, -55, 110, 110);
    // Let the tips linger open and the heavier hindwings follow the upstroke.
    const cycle = 28 * t + 1.8 * Math.sin(3.2 * t);
    const fold = reduced ? 0.08 : (0.5 + 0.5 * Math.sin(cycle)) ** 2;
    const rearFold = reduced ? 0.08 : (0.5 + 0.5 * Math.sin(cycle - 0.24)) ** 2;
    const bank = 0.11 * Math.sin(angle);
    wings(c, -1, fold, rearFold, bank);
    wings(c, 1, fold, rearFold, bank);
    stroke(c, art.antennae, ink, 1.25);
    stroke(c, art.clubs, ink, 2.25);
    stroke(c, art.body, cream, 1);
    fill(c, art.body, ink);
    c.fillStyle = '#ffcb68';
    c.fillRect(-0.75, -8, 1.5, 6);
    for (let y = 2; y < 13; y += 3) c.fillRect(-1.25, y, 2.5, 0.9);
  }

  // Short, overlapping strokes keep the gold dust tapered even at the seam.
  function trail(c, at, phase, u, t, reduced, editing) {
    c.save();
    const alpha = c.globalAlpha;
    if (editing) {
      const route = new Path2D();
      const start = at(0);
      route.moveTo(start.x, start.y);
      for (let i = 1; i < N * 2; i++) {
        const p = at(i / 2);
        route.lineTo(p.x, p.y);
      }
      route.closePath();
      c.globalAlpha = alpha * 0.38;
      stroke(c, route, cream, 1.5 * u);
    }
    let p = at(phase);
    for (let i = 0; i < 12; i++) {
      const k = 1 - i / 12;
      const mid = at(phase - i / 2 - 0.25);
      const end = at(phase - i / 2 - 0.5);
      const distance = Math.hypot(end.x - p.x, end.y - p.y);
      const start = p;
      p = end;
      if (distance < 0.1) continue;
      const line = new Path2D();
      line.moveTo(start.x, start.y);
      line.quadraticCurveTo(2 * mid.x - (start.x + end.x) / 2,
        2 * mid.y - (start.y + end.y) / 2, end.x, end.y);
      c.globalAlpha = alpha * 0.18 * k * k;
      stroke(c, line, '#ffbb47', (4 + 8 * k) * u);
      c.globalAlpha = alpha * 0.85 * k * k;
      stroke(c, line, '#fff6ba', (0.5 + 2 * k) * u);
      if (!reduced && i % 2 && distance > u) {
        c.save();
        const shimmer = Math.sin(i * 7 + t * 3);
        c.translate(p.x + u * 5 * shimmer, p.y - u * (1 - k) * 13);
        const r = u * (1 + 0.4 * shimmer);
        c.scale(r, r);
        fill(c, art.glint, cream);
        c.restore();
      }
    }
    c.restore();
  }

  function draw(c, { W, h, u = 1, small, t = 0, phase = 0, path, editing, playing, reduced }) {
    function at(s) {
      const p = sample(path, s);
      return p && { x: W * (0.06 + 0.88 * p.x), y: h * (0.68 - 0.45 * p.y) };
    }
    const pos = at(phase);
    if (!pos && !editing) return;
    if (!art) art = makeArt(c);
    const time = reduced ? 0 : t * (playing || editing ? 1 : 0.45);
    let angle = 0.16 * Math.sin(time * 2.1);
    c.save();
    c.setLineDash([]);
    c.lineCap = c.lineJoin = 'round';
    if (pos) {
      const a = at(phase - 0.65), b = at(phase + 0.65);
      angle += Math.atan2(b.x - a.x, 20 * u + Math.abs(b.y - a.y) * 0.55);
      trail(c, at, phase, u, time, reduced, editing);
      c.translate(pos.x, pos.y);
    } else {
      c.translate(W * (0.67 + 0.04 * Math.sin(time * 0.8)), h * (0.41 + 0.03 * Math.sin(time * 1.3)));
    }
    butterfly(c, u * (small ? 0.78 : 0.74) * (editing ? 1.1 : 1), angle, time, reduced);
    c.restore();
  }

  window.SunhouseFlight = { paint, sample, event, draw };
})();

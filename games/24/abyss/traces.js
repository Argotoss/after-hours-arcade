'use strict';
window.AbyssTraces = (() => {
  const tau = 2 * Math.PI, mint = '#85ffe1', gold = '#ffcb75';
  const {random, glow} = window.Seascape;
  const unit = x => Math.max(0, Math.min(1, x));
  function smooth(x) {
    x = unit(x);
    return x * x * (3 - 2 * x);
  }

  // Stagger births in world space so the tide doesn't follow the camera.
  const dx = 76, dy = 56, cols = Math.ceil(3120 / dx), rows = Math.ceil(1680 / dy);
  const rand = random(4318);
  const seeds = Array.from({length: rows * cols}, (_, i) => ({
    x: (i % cols + rand()) * dx, y: (Math.floor(i / cols) + rand()) * dy,
    phase: rand(), life: 1.12 + rand() * .54, size: .45 + rand() * .55,
    arrow: rand() < .21, pearl: rand() < .47
  }));

  function currents(c, {t, still, flow, left, top, w, h}) {
    const right = left + w, bottom = top + h, opacity = c.globalAlpha;
    // Allow half a lifetime of drift, plus the longest visible tail.
    const x0 = Math.max(0, Math.floor((left - 220) / dx));
    const x1 = Math.min(cols, Math.ceil((right + 220) / dx));
    const y0 = Math.max(0, Math.floor((top - 220) / dy));
    const y1 = Math.min(rows, Math.ceil((bottom + 220) / dy));
    c.save();
    c.beginPath(); c.rect(left, top, w, h); c.clip();
    c.globalCompositeOperation = 'lighter';
    c.lineJoin = c.lineCap = 'round';
    c.setLineDash([]);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const s = seeds[j * cols + i];
      const phase = still ? .5 : (s.phase + t / s.life) % 1;
      const fade = smooth(Math.min(phase, 1 - phase) * 4.5);
      if (fade < .01) continue;

      // Integrate from the middle of the stroke's life in either direction.
      // Even with motion reduced, the arrow must report the live tide.
      const dt = (phase - .5) * s.life, mid = t - dt * .5;
      const a = flow(s.x, s.y, mid);
      if (a.x * a.x + a.y * a.y < 100) continue;
      const b = dt ? flow(s.x + a.x * dt * .5, s.y + a.y * dt * .5, mid) : a;
      const x = s.x + b.x * dt, y = s.y + b.y * dt;
      if (x < left - 68 || x > right + 68 || y < top - 68 || y > bottom + 68) continue;
      const v = dt ? flow(x, y, t) : a, speed = Math.hypot(v.x, v.y);
      const power = smooth((speed - 18) / 94);
      if (power < .01) continue;
      const u = v.x / speed, z = v.y / speed, len = (11 + power * 49) * s.size;
      const back = flow(x - u * len, y - z * len, t);
      const curl = .5 * len * (z * back.x - u * back.y) / Math.max(24, Math.hypot(back.x, back.y));
      const tx = x - len * u - curl * z, ty = y - len * z + curl * u;
      const mx = x - len * u * .45, my = y - len * z * .45;
      const width = .55 + s.size * .72, light = opacity * fade * power;

      // A tapered filament with a bright grain caught at the leading end.
      c.globalAlpha = light * (.19 + s.size * .18);
      c.fillStyle = s.pearl ? '#9befe5' : '#70cbea';
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(mx + z * width, my - u * width, x + z * width, y - u * width);
      c.lineTo(x - z * width, y + u * width);
      c.quadraticCurveTo(mx - z * width, my + u * width, tx, ty);
      c.fill();
      if (s.arrow) {
        const reach = 6 + 4 * power, wing = reach * .48;
        c.globalAlpha = light * .57;
        c.strokeStyle = '#adffec'; c.lineWidth = 1.7;
        c.beginPath(); c.moveTo(x - u * reach - z * wing, y - z * reach + u * wing);
        c.lineTo(x, y); c.lineTo(x - u * reach + z * wing, y - z * reach - u * wing);
        c.stroke();
      } else if (s.pearl) {
        c.globalAlpha = light * .65;
        c.fillStyle = '#cbfff4';
        c.beginPath(); c.arc(x, y, width * 1.35, 0, tau); c.fill();
      }
    }
    c.restore();
  }

  function arc(c, x, y, r, color, width, start = 0, end = tau) {
    if (r <= 0) return;
    c.beginPath(); c.arc(x, y, r, start, end);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }

  function wave(c, p, r, still) {
    const x = p.x, y = p.y, opacity = c.globalAlpha;
    const mix = smooth(r / (p.radius * .76));
    const color = `rgb(${Math.round(255 - 122 * mix)},${Math.round(203 + 52 * mix)},${Math.round(117 + 108 * mix)})`;
    const band = Math.min(r, 54);
    const wash = c.createRadialGradient(x, y, r - band, x, y, r);
    wash.addColorStop(0, '#4ce3da00');
    wash.addColorStop(.72, '#5cf9df33');
    wash.addColorStop(1, color);
    c.globalAlpha = opacity * .24;
    arc(c, x, y, r - band * .5, wash, band);
    c.globalAlpha = opacity * .14;
    arc(c, x, y, r, color, 8);
    c.globalAlpha = opacity * .85;
    arc(c, x, y, r, color, 2);
    c.globalAlpha = opacity * .32;
    arc(c, x, y, r - 10, color, 1);
    c.globalAlpha = opacity * .17;
    arc(c, x, y, r - 37, mint, 1.3);
    if (r <= 50) return;

    // Fixed bearings behind the wavefront, with two glints running along its lip.
    const ink = opacity * smooth((r - 50) / 85);
    for (let group = 0; group < 2; group++) {
      c.globalAlpha = ink * (group ? .34 * smooth((r - 130) / 170) : .66);
      if (c.globalAlpha === 0) continue;
      c.beginPath();
      for (let i = 0; i < 96; i++) {
        if (group ? i % 8 === 0 : i % 8 !== 0) continue;
        const a = tau * i / 96, u = Math.cos(a), v = Math.sin(a);
        const outer = r - 4, inner = outer - (group ? (i % 2 ? 3 : 6) : 14);
        c.moveTo(x + u * outer, y + v * outer); c.lineTo(x + u * inner, y + v * inner);
      }
      c.strokeStyle = group ? color : '#ffe1a0';
      c.lineWidth = group ? 1 : 1.8; c.stroke();
    }
    const bearing = -.94 + (still ? 0 : 2.45 * p.age);
    for (let side = 0; side < 2; side++) {
      const a = bearing + side * Math.PI, span = Math.min(.72, 196 / r);
      c.globalAlpha = ink * .49;
      arc(c, x, y, r - 5, p.tuned ? gold : mint, 2.5, a - span, a);
      c.globalAlpha = ink * .88;
      arc(c, x, y, r, '#fff8d2', 3.2, a - span * .32, a);
      glow(c, x + r * Math.cos(a), y + r * Math.sin(a), 17, gold, .42);
    }
  }

  function echo(c, p, o, still) {
    const x = o.x, y = o.y, f = unit(o.flash), opacity = c.globalAlpha;
    const color = o.type === 'mine' ? '#ff8e83' :
      (o.type === 'iris' && p.tuned) || (o.type === 'star' && p.dark) ? gold : mint;
    const size = o.type === 'animal' || o.type === 'iris' ? 56 : 27;
    const angle = Math.atan2(p.y - y, p.x - x);
    // Flash decays at .72/s in dive.step. This clock stays tied to the hit,
    // including when the animal swims away from the original contact point.
    const elapsed = (1 - f) / .72;
    const r = size + (still ? 13 : 104 * (1 - f * f));
    c.globalAlpha = opacity * f * f;
    glow(c, x, y, size + 27, color, .36);
    arc(c, x, y, r, color, 1.6, angle - 1.14, angle + 1.14);
    c.globalAlpha *= .48;
    arc(c, x, y, r, color, 1, angle + 1.27, angle + tau - 1.27);
    if (still) return;
    arc(c, x, y, r - 16, color, 1.3, angle - .82, angle + .82);

    // A short reflected crest travels back to the original transmitter.
    const distance = Math.hypot(p.x - x, p.y - y);
    const progress = elapsed / Math.max(.18, Math.min(.41, distance / 1050));
    if (distance < 45 || progress >= 1) return;
    const travel = progress * distance, span = Math.min(.45, 28 / Math.max(1, travel));
    const bx = x + (p.x - x) * progress, by = y + (p.y - y) * progress;
    c.globalAlpha = opacity * Math.sin(Math.PI * progress) * .68;
    arc(c, x, y, travel, color, 2, angle - span, angle + span);
    glow(c, bx, by, 15, color, .63);
    c.globalAlpha *= .48;
    arc(c, x, y, travel - 9, color, 1.3, angle - span * .65, angle + span * .65);
  }

  function sonar(c, {still, pulse: p, objects, left, top, w, h}) {
    if (!p || p.age >= 2.05) return;
    const r = Math.min(p.radius, p.speed * p.age);
    const opacity = c.globalAlpha, right = left + w, bottom = top + h;
    c.save();
    c.beginPath(); c.rect(left, top, w, h); c.clip();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round'; c.setLineDash([]);
    if (p.age < .32) glow(c, p.x, p.y, 94, gold, .48 * (1 - p.age / .32));
    const far = Math.hypot(Math.max(right - p.x, p.x - left), Math.max(bottom - p.y, p.y - top));
    if (r > 0 && r < far + 54 && p.x + r + 17 >= left && p.x - r - 17 <= right &&
        p.y + r + 17 >= top && p.y - r - 17 <= bottom) {
      c.globalAlpha = opacity * smooth((2.05 - p.age) / .45);
      wave(c, p, r, still);
    }
    for (const o of objects) {
      if (!p.hits.has(o.id) || !o.flash) continue;
      c.globalAlpha = opacity * smooth((2.05 - p.age) / .19);
      echo(c, p, o, still);
    }
    c.restore();
  }
  return {currents, sonar};
})();

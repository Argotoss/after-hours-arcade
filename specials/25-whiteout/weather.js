(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const { sin, cos } = Math;
  const unit = n => Math.max(0, Math.min(1, n));
  const wrap = (n, span) => n - span * Math.floor(n / span);

  // Stable seeds keep the wind continuous when the frame rate changes.
  let seed = 39117;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const flakes = Array.from({ length: 192 }, () => ({
    u: random(), v: random(), phase: random() * TAU,
    speed: 0.73 + random() * 0.54, size: 0.45 + random()
  }));

  function flurries(ctx, time, strength, alpha) {
    ctx.strokeStyle = '#e3f7ff';
    ctx.lineCap = 'round';
    const breeze = 8 * sin(time * 0.8) + 4 * sin(time * 1.7);
    for (let layer = 0; layer < 3; layer++) {
      const speed = 26 + layer * 24;
      ctx.globalAlpha = alpha * (0.21 + 0.1 * layer) * (0.65 + strength * 0.65);
      ctx.lineWidth = 0.85 + layer * 0.5;
      ctx.beginPath();
      for (let i = layer; i < flakes.length; i += 3) {
        const f = flakes[i];
        const w = time * speed * f.speed;
        const sway = sin(time * 1.25 + f.phase);
        const x = wrap(1152 * f.u + w + breeze + 7 * sway, 1152) - 16;
        const y = wrap(652 * f.v + w * 0.49 + 6 * cos(time + f.phase), 652) - 16;
        const length = f.size * (0.65 + strength * (1.3 + layer));
        ctx.moveTo(x, y);
        ctx.lineTo(x + length, y + length * (0.48 + 0.23 * sway));
      }
      ctx.stroke();
    }
  }

  function mist(ctx, gradient, x, y, rx, ry, tilt, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(rx, ry);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Thin, tapered sheets of spindrift trace the same ripples as the flakes.
  function streamers(ctx, snow, flow, wind, gust, phase, veil) {
    ctx.fillStyle = snow;
    for (let i = 0; i < 7; i++) {
      const f = flakes[24 + i];
      const p = wrap(f.u + phase + flow * f.speed / 353, 1);
      const x = p * 310 - 155;
      const lane = (i - 3) * 28 + (f.v - 0.5) * 20;
      const curl = x * 0.028 + lane * 0.035 - wind * 0.72;
      const half = 23 + 15 * f.size + 10 * gust;
      const y = lane + 13 * sin(curl);
      const left = lane + 13 * sin(curl - half * 0.028);
      const right = lane + 13 * sin(curl + half * 0.028);
      const control = 2 * y - (left + right) * 0.5;
      const width = 2.5 + 2.7 * f.size;
      ctx.globalAlpha = veil * sin(p * Math.PI) * (0.08 + 0.09 * gust);
      ctx.beginPath();
      ctx.moveTo(x - half, left);
      ctx.quadraticCurveTo(x, control - width, x + half, right);
      ctx.quadraticCurveTo(x, control + width, x - half, left);
      ctx.fill();
    }
  }

  function squall(ctx, storm, time, phase, alpha, fog, snow) {
    const power = unit(storm.power);
    if (!power) return;
    const wind = time * 1.67 + phase;
    const gust = 0.5 + 0.31 * sin(wind) + 0.19 * sin(1.7 * wind);
    const flow = time * 116 - 16 * cos(wind) - 6 * cos(1.7 * wind);
    const veil = alpha * power;
    ctx.save();
    ctx.translate(storm.x, storm.y);
    ctx.rotate(0.26 + 0.105 * sin(0.48 * wind));
    const scale = 0.82 + power * 0.18;
    ctx.scale(scale, scale);

    mist(ctx, fog, 0, 0, 161, 142, 0, veil * (0.32 + gust * 0.11));
    // Broad banks of powder stretch and curl as they blow through the cell.
    for (let i = 0; i < 13; i++) {
      const f = flakes[i];
      const x = wrap(f.u * 260 + flow * 0.53 * f.speed + phase * 25, 260) - 130;
      const bend = sin(x * 0.023 + wind * 0.52 + f.phase);
      const y = (f.v - 0.5) * 172 + bend * 16;
      const edge = unit(1 - (x * x + y * y) / 16641);
      if (edge > 0) {
        mist(ctx, fog, x, y, 52 + 27 * f.size, 10 + 16 * f.size,
          0.27 * bend, veil * edge * (0.18 + gust * 0.11));
      }
    }

    streamers(ctx, snow, flow, wind, gust, phase, veil);

    // One feathered brush per layer fades every trail before it wraps.
    ctx.strokeStyle = snow;
    ctx.lineCap = 'round';
    for (let layer = 0; layer < 3; layer++) {
      ctx.lineWidth = 0.78 + 0.46 * layer;
      ctx.globalAlpha = veil * (0.45 + layer * 0.14);
      ctx.beginPath();
      for (let i = layer; i < flakes.length; i += 3) {
        const f = flakes[i];
        const x = wrap(f.u * 338 + flow * f.speed * (0.77 + layer * 0.4) + phase * 34, 338) - 184;
        const lane = (f.v - 0.5) * 272;
        const curl = x * 0.028 + lane * 0.035 - wind * 0.72;
        const y = lane + 13 * sin(curl) + 5 * sin(wind + f.phase);
        const len = f.size * (layer === 1 ? 12 + 11 * gust : 2 + layer + gust * 3);
        if (x > 150 || x + len < -150) continue;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + len * 0.5, y + 0.182 * len * cos(curl),
          x + len, y + 13 * (sin(curl + len * 0.028) - sin(curl)));
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  window.WJWeather = function (ctx, t, storms, intensity, dawn, reduced) {
    const alpha = ctx.globalAlpha * (1 - unit(dawn));
    if (!alpha) return;
    const time = reduced ? 0 : t;
    ctx.save();
    flurries(ctx, time, unit(intensity), alpha);
    if (storms && storms.length) {
      const fog = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      fog.addColorStop(0, '#f2fbff');
      fog.addColorStop(0.47, 'rgba(204,236,255,0.65)');
      fog.addColorStop(1, 'rgba(149,211,247,0)');
      const snow = ctx.createRadialGradient(0, 0, 0, 0, 0, 148);
      snow.addColorStop(0, '#ffffff');
      snow.addColorStop(0.55, 'rgba(241,252,255,0.9)');
      snow.addColorStop(1, 'rgba(218,245,255,0)');
      for (let i = 0; i < storms.length; i++) {
        squall(ctx, storms[i], time, i * 2.4, alpha, fog, snow);
      }
    }
    ctx.restore();
  };

  window.WJDrift = function (ctx, x, y, angle, amount, t) {
    const a = unit(amount);
    if (!a) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Catch on the first rail, then spread across the 12 px gauge.
    ctx.translate(0, -6 * (1 - a));
    ctx.scale(0.3 + 0.7 * Math.sqrt(a), 0.16 + 0.84 * a);
    ctx.globalAlpha *= Math.min(1, a * 5);
    ctx.fillStyle = 'rgba(8,38,69,0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 8, 0, 0, TAU);
    ctx.fill();

    const ice = ctx.createLinearGradient(0, -9, 0, 11);
    ice.addColorStop(0, '#ffffff');
    ice.addColorStop(0.48, '#d7effc');
    ice.addColorStop(1, '#74a6c8');
    ctx.fillStyle = ice;
    ctx.beginPath();
    ctx.moveTo(-22, 4);
    ctx.bezierCurveTo(-15, 1, -17, -8, -8, -7);
    ctx.bezierCurveTo(-4, -14, 6, -13, 9, -6);
    ctx.bezierCurveTo(16, -7, 14, 1, 22, 3);
    ctx.bezierCurveTo(16, 5, 15, 10, 7, 8);
    ctx.bezierCurveTo(1, 13, -7, 10, -11, 7);
    ctx.quadraticCurveTo(-17, 8, -22, 4);
    ctx.fill();

    ctx.fillStyle = 'rgba(95,154,193,0.38)';
    ctx.beginPath();
    ctx.moveTo(-14, 1);
    ctx.bezierCurveTo(-3, -6, 3, 5, 14, -1);
    ctx.quadraticCurveTo(8, 5, 0, 3);
    ctx.quadraticCurveTo(-6, 0, -14, 1);
    ctx.fill();

    ctx.fillStyle = '#f9fdff';
    ctx.beginPath();
    ctx.moveTo(-20, 3);
    ctx.quadraticCurveTo(-12, -9, -6, -5);
    ctx.quadraticCurveTo(2, -15, 9, -4);
    ctx.quadraticCurveTo(13, -5, 18, 1);
    ctx.bezierCurveTo(10, -3, 5, 5, -2, 1);
    ctx.quadraticCurveTo(-8, -2, -20, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(7, 5, 4.5, 0.9, -0.21, 0, TAU);
    ctx.moveTo(-10, 4);
    ctx.ellipse(-12, 4, 2, 0.75, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha *= 0.72 + 0.25 * sin(t * 1.8 + x);
    ctx.fillRect(15, -7, 2, 1.5);
    ctx.fillRect(-18, -5, 1.5, 1.5);
    ctx.restore();
  };
})();

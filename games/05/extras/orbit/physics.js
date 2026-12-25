/* A fixed sun, massless planets, and a clock measured in seconds. Screen y points down. */
(function (scope) {
  'use strict';
  const TAU = Math.PI * 2;
  const MU = (TAU / 8) ** 2 * 320 ** 3;
  const STEP = 1 / 240;
  const INNER = 63;
  const OUTER = 355;
  const GATE = -Math.PI / 2;
  const axis = period => Math.cbrt(MU * (period / TAU) ** 2);
  const wrap = angle => (angle % TAU + TAU) % TAU;

  function initial({radius, angle, speed, direction}) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const v = direction * speed * Math.sqrt(MU / radius);
    return { x: radius * c, y: radius * s, vx: -v * s, vy: v * c };
  }

  // At launch the velocity is perpendicular to the radius, so the launch point
  // is an apsis. The vis-viva equation gives the entire prospective orbit.
  function orbit(aim) {
    const a = aim.radius / (2 - aim.speed ** 2);
    const e = Math.abs(aim.speed ** 2 - 1);
    const near = a * (1 - e), far = a * (1 + e);
    const period = TAU * Math.sqrt(a ** 3 / MU);
    const safe = a > 0 && near >= INNER - 1e-8 && far <= OUTER + 1e-8;
    const omega = aim.angle + (aim.speed >= 1 ? 0 : Math.PI);
    return {a, e, near, far, period, safe, omega};
  }

  function point(o, anomaly) {
    const r = o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(anomaly));
    return { x: r * Math.cos(anomaly + o.omega), y: r * Math.sin(anomaly + o.omega) };
  }

  // Compose three velocity Verlet steps into a reversible fourth-order step.
  // This keeps the fastest, most eccentric rhythms from audibly drifting.
  const W1 = 1 / (2 - Math.cbrt(2));
  const W0 = 1 - 2*W1;
  function verlet(b, dt) {
    let rr = b.x * b.x + b.y * b.y;
    const half = -0.5 * dt * MU;
    let k = half / (rr * Math.sqrt(rr));
    b.vx += k * b.x;
    b.vy += k * b.y;
    b.x += dt * b.vx;
    b.y += dt * b.vy;
    rr = b.x * b.x + b.y * b.y;
    k = half / (rr * Math.sqrt(rr));
    b.vx += k * b.x;
    b.vy += k * b.y;
  }

  function step(b, dt = STEP) {
    verlet(b, W1*dt);
    verlet(b, W0*dt);
    verlet(b, W1*dt);
  }

  // A near match gets a small launch correction. Prefer to keep the launch
  // point fixed, shifting it only for safety or a required orbit shape.
  function lock(aim, goal) {
    const a = axis(goal.period);
    const min = goal.minE || 0;
    const max = Math.min(goal.maxE ?? 1, 1-INNER/a, OUTER/a-1);
    const raw = 1 - aim.radius / a;
    const sign = raw < 0 ? -1 : 1;
    const e = Math.max(min, Math.min(max, Math.abs(raw)));
    return fit(goal.period, sign*e, aim.direction, aim.angle);
  }

  function makeBody(aim, voice, tail = false) {
    const b = Object.assign(initial(aim), {
      aim: {...aim}, voice, shape: orbit(aim), trail: [], pulse: 0, age: 0, ticks: 0, laps: 0
    });
    if (tail) {
      // Reconstruct a real trail, including changing speed along eccentric arcs.
      const copy = {x:b.x, y:b.y, vx:b.vx, vy:b.vy};
      for (let n = 0; n < 4 * trailLength(b); n++) {
        step(copy, -STEP);
        if (n % 4 === 3) b.trail.push({x:copy.x, y:copy.y});
      }
      b.trail.reverse();
    }
    return b;
  }

  const trailLength = b => Math.ceil(Math.min(3.8, b.shape.period * .6) * 60);
  function advance(b) {
    const x = b.x;
    step(b);
    b.ticks++;
    b.age += STEP;
    b.pulse = Math.max(0, b.pulse - STEP * 1.9);
    if (b.ticks % 4 === 0) {
      b.trail.push({x:b.x, y:b.y});
      if (b.trail.length > trailLength(b)) b.trail.shift();
    }
    const atGate = b.y < 0 && (b.aim.direction > 0 ? x < 0 && b.x >= 0 : x > 0 && b.x <= 0);
    if (atGate) { b.laps++; b.pulse = 1; }
    return atGate;
  }

  function fit(period, eccentricity = 0, direction = 1, angle = 0) {
    return {radius:axis(period) * (1 - eccentricity), angle, speed:Math.sqrt(1 + eccentricity), direction};
  }

  const api = {TAU, MU, STEP, INNER, OUTER, GATE, axis, wrap, initial, orbit, point, step, makeBody, advance, fit, lock};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else scope.Gravity = api;
})(globalThis);

/* All course geometry and motion use the same 840 × 800 chart, in logical pixels. */
(() => {
  'use strict';
  const X = 390, Y = 400, R = 308, TAU = Math.PI * 2;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const distance = (boat, point) => Math.hypot(boat.x - point[0], boat.y - point[1]);
  const cups = [
    {
      name: 'Jade Oolong', rival: 74,
      intro: 'Steer the ivory boat through the gold rings in order. Beat the red boat and dodge the sugar cubes.',
      hint: 'Follow the pale arrows for a lift. Each ring refills your sail.',
      points: [[183, 288], [363, 181], [584, 300], [550, 546], [311, 612]],
      sugar: [[296, 344], [474, 285], [512, 419], [367, 520]],
      water: ['#39b7a3', '#158c87', '#0b5963', '#073845'],
      foam: '#a2f6d2', accent: '#87de9b'
    }, {
      name: 'Hibiscus Twist', rival: 86,
      intro: 'The sugar drifts, and the inner current runs backwards. Cut across the pink tea to catch all six rings.',
      hint: 'Watch the floating sugar. Slow down for the tight turns.',
      points: [[195, 278], [457, 191], [591, 422], [327, 360], [300, 594], [552, 548]],
      sugar: [[260, 231], [375, 285], [510, 336], [425, 456], [220, 449], [427, 572]],
      water: ['#e36070', '#ad3855', '#78294e', '#481d36'],
      foam: '#ffd0aa', accent: '#ffc0ba'
    }, {
      name: 'Midnight Chai', rival: 93,
      intro: 'Sugar moons orbit the cup. The tide turns every six seconds. Trace the stars to win the regatta.',
      hint: 'Ride the changing tide. Save full sail for clear stretches.',
      points: [[198, 260], [555, 541], [451, 180], [242, 547], [573, 307], [370, 620]],
      sugar: [[0, 0], [1, 123], [2, 123], [3, 123], [4, 123]],
      water: ['#8a71c4', '#56489e', '#332968', '#1d194c'],
      foam: '#c6e4ff', accent: '#f9ccf9'
    }
  ];
  function makeBoat(ai) {
    return {
      x: ai ? 242 : 191, y: ai ? 482 : 478, a: ai ? -1.84 : -1.66,
      v: 0, i: 0, charge: 1, hit: 0, trim: 0, sail: 1, fast: false, exhausted: false,
      driftX: 0, driftY: 0, turn: 0, ride: 0, wake: [], wakeTime: 0, side: 0, obstacle: -1
    };
  }
  class Race {
    constructor(level, notify) {
      this.level = level;
      this.course = cups[level];
      this.player = makeBoat(false);
      this.rival = makeBoat(true);
      this.time = 0;
      this.notify = notify;
      this.done = false;
      this.sugar = this.course.sugar.map(s => s.slice());
      this.updateSugar();
    }
    updateSugar() {
      const t = this.time;
      this.course.sugar.forEach(([x, y], i) => {
        const s = this.sugar[i];
        if (this.level === 1) {
          s[0] = x + 23 * Math.sin(t * .86 + i * 2.3);
          s[1] = y + 15 * Math.cos(t * .98 + i * 1.7);
        } else if (this.level === 2) {
          const a = i * Math.PI / 2 + t * .30 + .46;
          s[0] = X + Math.cos(a) * y;
          s[1] = Y + Math.sin(a) * y;
        }
      });
    }
    // Speed around a circle of radius r. Positive means clockwise on the chart.
    tide(r) {
      const band = (center, width) => Math.max(0, 1 - ((r - center) / width) ** 2);
      if (this.level === 0) return 7 * Math.min(1, r / 95) + 31 * band(209, 62);
      if (this.level === 1) return 40 * band(211, 71) - 46 * band(95, 78);
      return (51 * band(201, 111) + 24 * band(70, 63)) * Math.tanh(3.2 * Math.cos((this.time - 3) * Math.PI / 6));
    }
    // Lead the turn into a moving tide and take a tangent past sugar in the way.
    helm(b, goal, flowX, flowY) {
      const dx = goal[0] - b.x, dy = goal[1] - b.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const desired = Math.atan2(dy, dx);
      let heading = desired - Math.asin(clamp((flowY * ux - flowX * uy) / this.course.rival, -.66, .66)) * .82;
      let nearest = 119, avoid = -1, bend = 0;
      this.sugar.forEach(([x, y], i) => {
        const ox = x - b.x, oy = y - b.y;
        const along = ox * ux + oy * uy;
        const cross = oy * ux - ox * uy;
        if (along <= 0 || along > len - 12 || along >= nearest || Math.abs(cross) > 46) return;
        nearest = along;
        avoid = i;
        const side = i === b.obstacle ? b.side : (cross >= 0 ? -1 : 1);
        const angle = Math.atan2(cross, along);
        bend = angle + side * Math.asin(Math.min(.99, 46 / Math.max(1, Math.hypot(ox, oy))));
        b.side = side;
      });
      b.obstacle = avoid;
      if (avoid !== -1) heading = desired + bend;
      return clamp(wrap(heading - b.a) * 2.75, -1, 1);
    }
    move(b, dt, controls, ai) {
      const next = this.course.points[b.i];
      const rx = b.x - X, ry = b.y - Y, radius = Math.max(1, Math.hypot(rx, ry));
      const tide = this.tide(radius);
      const flowX = -ry / radius * tide, flowY = rx / radius * tide;
      let steer = controls.steer;
      if (ai) {
        steer = this.helm(b, next, flowX, flowY);
      } else if (controls.aim && !steer) {
        const [x,y] = controls.aim;
        const angle = Math.atan2(y - b.y, x - b.x);
        const side = flowY * Math.cos(angle) - flowX * Math.sin(angle);
        const correction = Math.asin(clamp(side / Math.max(95, b.v), -.6, .6));
        steer = clamp(wrap(angle - correction - b.a) * 2.4, -1, 1);
      }
      if (b.charge > .32 || !controls.boost) b.exhausted = false;
      b.fast = !ai && controls.boost && !b.exhausted && b.charge > 0 && !controls.brake;
      const canvasArea = !ai && controls.brake ? .56 : b.fast ? 1.24 : 1;
      b.sail += (canvasArea - b.sail) * (1 - Math.exp(-10 * dt));
      b.charge = clamp(b.charge + dt * (b.fast ? -.37 : .088), 0, 1);
      if (b.charge === 0) b.exhausted = true;
      b.hit = Math.max(0, b.hit - dt);
      const speed = ai ? this.course.rival : controls.brake ? 42 : b.fast ? 171 : 108;
      const rate = ai ? 3.78 : controls.brake ? 5.3 : b.fast ? 3.17 : 4.12;
      b.turn += (steer * rate - b.turn) * (1 - Math.exp(-19 * dt));
      b.a = wrap(b.a + b.turn * dt);
      b.trim += (clamp(steer + Math.sin(b.a - .65) * .28, -1, 1) - b.trim) * (1 - Math.exp(-8 * dt));
      const acceleration = b.hit > .21 ? 1.42 : 3.4;
      b.v += (speed * (1 - .13 * Math.abs(steer)) - b.v) * (1 - Math.exp(-dt * acceleration));
      b.ride = Math.cos(b.a) * flowX + Math.sin(b.a) * flowY;
      b.x += (Math.cos(b.a) * b.v + flowX + b.driftX) * dt;
      b.y += (Math.sin(b.a) * b.v + flowY + b.driftY) * dt;
      b.driftX *= Math.exp(-dt * 5);
      b.driftY *= Math.exp(-dt * 5);
      const impact = (nx, ny, rim) => {
        if (b.hit > 0) return;
        b.hit = rim ? .33 : .5;
        b.v *= rim ? .52 : .28;
        const force = rim ? 76 : 94;
        b.driftX = force * nx;
        b.driftY = force * ny;
        if (rim) {
          // A glancing scrape turns the bow into the cup, so it cannot pin to the rim.
          const incidence = Math.cos(b.a) * nx + Math.sin(b.a) * ny;
          if (incidence < 0) b.a = Math.atan2(Math.sin(b.a) - 1.55 * incidence * ny, Math.cos(b.a) - 1.55 * incidence * nx);
        } else {
          const side = Math.cos(b.a) * ny - Math.sin(b.a) * nx;
          b.a += .45 * (side >= 0 ? 1 : -1);
        }
        this.notify('hit', b, ai, rim);
      };
      this.sugar.forEach(s => {
        const d = distance(b, s);
        if (d >= 34) return;
        const nx = d ? (b.x - s[0]) / d : 1, ny = d ? (b.y - s[1]) / d : 0;
        b.x = s[0] + nx * 34;
        b.y = s[1] + ny * 34;
        impact(nx, ny, false);
      });
      const d = Math.hypot(b.x - X, b.y - Y);
      if (d > R - 17) {
        const nx = (X - b.x) / d, ny = (Y - b.y) / d;
        b.x = X - nx * (R - 17);
        b.y = Y - ny * (R - 17);
        impact(nx, ny, true);
      }
      b.wakeTime -= dt;
      if (b.wakeTime <= 0) {
        b.wakeTime = .031;
        b.wake.unshift({x:b.x - Math.cos(b.a) * 18, y:b.y - Math.sin(b.a) * 18, a:b.a, speed:b.v});
        if (b.wake.length > 27) b.wake.pop();
      }
      if (distance(b, next) < 38) {
        b.i++;
        b.obstacle = -1;
        b.charge = Math.min(1, b.charge + .3);
        this.notify('mark', b, ai, next);
        if (b.i === this.course.points.length) {
          this.done = true;
          this.notify('finish', b, ai);
        }
      }
    }
    step(dt, controls) {
      if (this.done) return;
      this.time += dt;
      this.updateSugar();
      this.move(this.player, dt, controls, false);
      if (!this.done) this.move(this.rival, dt, controls, true);
    }
  }
  window.Regatta = { Race, cups, distance, X, Y, R, TAU, clamp, wrap };
})();

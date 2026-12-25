'use strict';

// World units are independent of the screen and the orientation of the gallery.
// A plinth is [x, y, initial bearing, radians per second, sculpture, has diamond].
const GALLERIES = [
  {
    name: 'The Orrery', door: [1010, 216], gates: [],
    plinths: [
      [185, 382, -.53, .14, 'moon', false],
      [505, 225, -.20, .19, 'sun', true],
      [795, 410, 2.98, -.21, 'bird', true]
    ]
  },
  {
    name: 'The Sun Gate', door: [1000, 203], gates: [525],
    plinths: [
      [148, 230, .80, -.21, 'bird', false],
      [369, 433, -.47, .20, 'moon', true],
      [663, 213, 2.48, -.21, 'sun', false],
      [860, 435, Math.PI-.42, .16, 'saturn', true]
    ]
  },
  {
    name: 'The Eclipse', door: [1009, 183], gates: [454, 855],
    plinths: [
      [139, 415, -.27, -.25, 'sun', false],
      [339, 213, 2.20, .28, 'saturn', true],
      [570, 427, -1.02, .26, 'moon', false],
      [752, 202, -.56, -.31, 'bird', true],
      [946, 430, -2.37, .25, 'sun', true]
    ]
  }
];
const RADIUS = 67, EXIT_RADIUS = 49, RANGE = 391, SPEED = 179, TURN = 1.66;
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const bearing = (a,b) => Math.atan2(b.y-a.y, b.x-a.x);
const clamp = (n,low,high) => Math.max(low,Math.min(n,high));
const between = (a,b,f) => ({x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f});

// Shared by lighting, collisions, and the gate apertures. The final 26 units
// fold into a point like the corner of a cut gemstone.
function shadowHalf(d) {
  return Math.min(27 + .184*d, (RANGE-d)*3.63);
}
function inShadow(p,s) {
  const x = p.x-s.x, y = p.y-s.y;
  const c = Math.cos(s.angle), t = Math.sin(s.angle);
  const d = x*c+y*t;
  return d >= 0 && d <= RANGE && Math.abs(y*c-x*t) <= shadowHalf(d);
}
function shadowPath(s) {
  const c = Math.cos(s.angle), t = Math.sin(s.angle);
  const side = (3.63*RANGE-27)/(3.63+.184), w = shadowHalf(side);
  return [[0,27],[side,w],[RANGE,0],[side,-w],[0,-27]]
    .map(([u,v]) => ({x:s.x+c*u-t*v, y:s.y+t*u+c*v}));
}

class Heist {
  constructor(index = 0) {
    this.index = index;
    this.room = GALLERIES[index];
    this.pads = this.room.plinths.map(([x,y,angle,speed,type,gem]) =>
      ({x,y,angle,speed,type,gem,still:0}));
    this.door = {x:this.room.door[0], y:this.room.door[1]};
    this.total = this.pads.filter(s => s.gem).length;
    this.taken = 0;
    this.checkpoint = 0;
    this.player = {x:this.active.x, y:this.active.y};
    this.target = null;
    this.elapsed = 0;
    this.exposure = 0;
    this.alarms = 0;
    this.slips = 0;
    this.started = false;
    this.complete = false;
    this.moving = false;
    this.facing = 1;
    this.travel = null;
    this.notice = '';
    this.noticeTime = 0;
    this.events = [];
  }
  get active() { return this.pads[this.checkpoint]; }
  get unlocked() { return this.taken === this.total; }
  covered(p) {
    return this.pads.some(s => distance(s,p) <= RADIUS || inShadow(p,s)) ||
      distance(p,this.door) <= EXIT_RADIUS;
  }
  get sheltered() { return this.covered(this.player); }
  get atPad() { return distance(this.player,this.active) <= RADIUS; }
  // Opposing projections can link across an entire light barrier.
  get link() {
    if (!this.atPad || this.complete || this.travel) return null;
    const a = this.active;
    return this.pads.find(b => {
      if (a === b) return false;
      const mid = between(a,b,.5);
      return inShadow(mid,a) && inShadow(mid,b);
    }) || null;
  }
  say(text, duration=2.5) {
    this.notice = text;
    this.noticeTime = duration;
  }
  moveTo(point) {
    if (this.complete || this.travel) return;
    this.started = true;
    const pad = this.pads.find(a => distance(a,point) < RADIUS);
    const dest = pad || (distance(this.door,point) < 70 ? this.door : point);
    this.target = {x:clamp(dest.x,77,1043),y:clamp(dest.y,119,535)};
    if (distance(this.target,this.player)<5) this.target = null;
  }
  aim(angle) {
    if (this.complete || this.travel) return;
    this.started = true;
    this.active.angle = angle;
    this.active.still = 3.8;
  }
  slip() {
    const to = this.link;
    if (!to) {
      this.say('Face two shadows toward each other to slip.');
      return;
    }
    this.started = true;
    this.slips++;
    this.fly(to,'slip',.38);
    this.say('Shadow slip',1);
  }
  fly(to,kind,duration) {
    this.travel = {from:{...this.player},to,kind,duration,time:0};
    this.target = null;
    this.exposure = 0;
    this.moving = false;
    this.events.push({kind,point:{...this.player}});
  }
  enter(s) {
    this.checkpoint = this.pads.indexOf(s);
    if (s.gem) {
      s.gem = false;
      this.taken++;
      this.events.push({kind:'gem',point:s});
      this.say(this.unlocked ? 'Diamonds secured. Reach the open door.' :
        'Diamond secured. Turn your new shadow.');
    }
  }
  tick(dt,dx=0,dy=0,turn=0) {
    if (this.complete) return;
    this.noticeTime = Math.max(0,this.noticeTime-dt);
    this.moving = false;
    if (!this.travel && turn) this.aim(this.active.angle + TURN*turn*dt);
    if (dx || dy) this.started = true;
    if (!this.started) return;
    this.elapsed += dt;
    for (const s of this.pads) {
      if (s.still > 0) s.still = Math.max(0,s.still-dt);
      else s.angle += s.speed * dt;
    }
    if (this.travel) {
      const t = this.travel;
      t.time += dt;
      const f = clamp(t.time / t.duration,0,1);
      this.player = between(t.from,t.to, .5 - .5*Math.cos(Math.PI*f));
      if (f === 1) {
        this.travel = null;
        this.enter(t.to);
        this.events.push({kind:'land',point:t.to});
      }
      return;
    }
    const p = this.player;
    if (dx || dy) this.target = null;
    else if (this.target) {
      dx = this.target.x-p.x;
      dy = this.target.y-p.y;
    }
    if (dx || dy) {
      const d = Math.hypot(dx,dy);
      const step = this.target ? Math.min(d,dt*SPEED) : dt*SPEED;
      const next = {x:clamp(p.x+dx/d*step,77,1043), y:clamp(p.y+dy/d*step,119,535)};
      // A point along a sun gate only opens where a shadow cuts through it.
      for (const g of this.room.gates) {
        if ((p.x < g) !== (next.x < g) && !this.covered({x:g,y:next.y})) {
          next.x = p.x;
          this.target = null;
          this.say('Cast a shadow across the gold fence.');
        }
      }
      this.moving = distance(p,next) > .001;
      if (Math.abs(dx) > .02) this.facing = Math.sign(dx);
      this.player = next;
      if (this.target && distance(next,this.target)<.01) this.target = null;
      const pad = this.pads.find(s => distance(s,next) <= RADIUS);
      if (pad && pad !== this.active) this.enter(pad);
      if (distance(next,this.door) <= EXIT_RADIUS) {
        if (this.unlocked) {
          this.complete = true;
          this.events.push({kind:'finish',point:this.door});
          this.target = null;
          return;
        }
        this.say('Collect every diamond to open the door.');
      }
    }
    this.exposure = clamp(this.exposure + (this.sheltered ? -1.85 : 1.28)*dt,0,1);
    if (this.exposure >= 1) {
      this.alarms++;
      this.fly(this.active,'alarm',.48);
      this.say('Spotted! Back at the last plinth. Loot kept.');
    }
  }
}

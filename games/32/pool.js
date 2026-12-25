(() => {
  'use strict';
  const R = 16, DRAG = .036, MAX = 12, RESTITUTION = .89;
  const pockets = [[60,60],[500,60],[940,60],[60,540],[500,540],[940,540]];
  const layouts = [
    { name:'First Light', shots:7, cue:[262,352], comets:[[630,193.5],[365,152],[712,393]] },
    { name:'Twin Moons', shots:8, cue:[264,366], comets:[[414,198],[638,344],[776,170],[293,188]] },
    { name:'Solar Flare', shots:9, cue:[500,400], comets:[[255,187],[745,187],[298,423],[702,423],[500,200]] }
  ];
  const clamp = (n,low,high) => Math.min(high,Math.max(low,n));
  const dist = Math.hypot;
  const speedOf = b => dist(b.vx,b.vy);
  const position = b => ({ x:b.x, y:b.y });
  const normalize = a => Math.atan2(Math.sin(a),Math.cos(a));

  // Paint and physics share the same center lines for the six pockets.
  function capture(x,y) {
    return pockets.find(([px,py]) => dist(px-x,py-y) < 33);
  }

  function rayCircle(p,dx,dy,x,y,r) {
    const rx = x-p.x, ry = y-p.y;
    const along = rx*dx+ry*dy, cross = rx*dy-ry*dx;
    if (along <= 0 || Math.abs(cross) > r) return Infinity;
    return Math.max(0,along-Math.sqrt(Math.max(0,r*r-cross*cross)));
  }

  // A geometric guide, calculated against stationary objects. The returning
  // shot can change the outcome after the cue has left the player's hand.
  function trace(p,angle,range,balls,ignore,limit) {
    let dx = Math.cos(angle), dy = Math.sin(angle), from = position(p);
    const points = [from];
    for (let bank=0; bank<=limit; bank++) {
      const wallX = Math.abs(dx)<1e-8 ? Infinity : ((dx>0?924:76)-from.x)/dx;
      const wallY = Math.abs(dy)<1e-8 ? Infinity : ((dy>0?524:76)-from.y)/dy;
      const edge = Math.max(0,Math.min(wallX,wallY));
      let travel = Math.min(range,edge), hit=null, pocket=null;
      for (const b of balls) {
        if (b.out || b===ignore || b===p) continue;
        const t = rayCircle(from,dx,dy,b.x,b.y,2*R);
        if (t <= travel) { travel=t; hit=b; }
      }
      for (const h of pockets) {
        const t = rayCircle(from,dx,dy,h[0],h[1],33);
        if (t <= travel) { travel=t; hit=null; pocket=h; }
      }
      from = { x:from.x+travel*dx, y:from.y+travel*dy };
      points.push(from);
      range -= travel;
      if (hit || pocket || range<.001 || bank===limit) {
        return {points, hit, pocket, end:from, dx, dy, range};
      }
      if (wallX <= wallY) dx *= -1;
      else dy *= -1;
      range *= RESTITUTION*RESTITUTION;
    }
  }

  class BackspinGame {
    constructor(event) {
      this.event = event;
      this.reset(0,0);
    }
    reset(level=this.level,checkpoint=this.checkpoint) {
      this.level = level;
      this.layout = layouts[level];
      this.score = this.checkpoint = checkpoint;
      this.left = this.layout.shots;
      this.balls = [this.layout.cue,...this.layout.comets].map(([x,y],id) => ({
        id,x,y,vx:0,vy:0,out:false,trail:[],angle:0,bank:false,ghost:false
      }));
      this.cue = this.balls[0];
      this.remaining = this.balls.length-1;
      this.previous = [];
      this.record = [];
      this.tick = 0;
      this.running = false;
      this.result = '';
      this.angle = Math.atan2(this.balls[1].y-this.cue.y,this.balls[1].x-this.cue.x);
      this.power = .78;
      this.combo = this.bonus = this.banks = this.ghostPots = 0;
      this.scratch = false;
    }
    advance() {
      if (this.result==='win') this.reset(0,0);
      else if (this.result==='clear') this.reset(this.level+1,this.score);
      else this.reset();
    }
    get echo() {
      return this.previous[this.running?this.tick:0];
    }
    guide() {
      const v = MAX*this.power;
      const path = trace(this.cue,this.angle,v*v/(2*DRAG),this.balls,null,2);
      if (path.hit) {
        const a = Math.atan2(path.hit.y-path.end.y,path.hit.x-path.end.x);
        const transfer = Math.max(0,Math.cos(a)*path.dx+Math.sin(a)*path.dy);
        const range = Math.min(path.range*transfer*transfer,550);
        if (range>4) path.object = trace(path.hit,a,range,this.balls,this.cue,1);
      }
      return path;
    }
    // A small angular tolerance helps line up a cut on a touch screen.
    // It only applies to clear routes that aim straight at a pocket.
    assist(raw,tolerance) {
      let best = raw, deviation = tolerance;
      for (const target of this.balls.slice(1)) {
        if (target.out) continue;
        for (const [x,y] of pockets) {
          const exit = Math.atan2(y-target.y,x-target.x);
          const cx = target.x-2*R*Math.cos(exit), cy = target.y-2*R*Math.sin(exit);
          const aim = Math.atan2(cy-this.cue.y,cx-this.cue.x);
          const diff = Math.abs(normalize(aim-raw));
          if (diff>=deviation || Math.cos(exit-aim)<.48) continue;
          const path = trace(this.cue,aim,1100,this.balls,null,0);
          if (path.hit!==target) continue;
          const route = trace(target,exit,1100,this.balls,this.cue,0);
          if (!route.pocket) continue;
          best=aim; deviation=diff;
        }
      }
      return best;
    }
    fire() {
      if (this.running || this.result || this.power<.04) return false;
      const speed = this.power*MAX;
      this.cue.vx = speed*Math.cos(this.angle);
      this.cue.vy = speed*Math.sin(this.angle);
      this.left--;
      this.tick = this.combo = this.bonus = 0;
      this.scratch = false;
      this.record = [];
      this.running = true;
      for (const b of this.balls) {
        b.bank = b.ghost = false;
        b.trail = [];
        const start = this.previous[0];
        b.overlap = !!start && dist(start.x-b.x,start.y-b.y)<2*R;
      }
      this.event('cue',this.cue,this.power);
      return true;
    }
    collide(a,b,echo=false) {
      const dx = b.x-a.x, dy = b.y-a.y, d = dist(dx,dy);
      if (d>=2*R) {
        if (echo) b.overlap=false;
        return;
      }
      if (echo && b.overlap) return;
      // Rewind the remainder of this half-step to first contact. On thin
      // cuts, using the normal at the end of the step can miss by a pocket.
      const rx=a.vx-b.vx, ry=a.vy-b.vy;
      const approach=rx*dx+ry*dy, relativeSpeed2=rx*rx+ry*ry;
      let rewind=0;
      if(!echo && approach>0 && relativeSpeed2>1e-9) {
        const disc=approach*approach+relativeSpeed2*(4*R*R-d*d);
        rewind=Math.min(.5,(Math.sqrt(disc)-approach)/relativeSpeed2);
        a.x-=a.vx*rewind; a.y-=a.vy*rewind;
        b.x-=b.vx*rewind; b.y-=b.vy*rewind;
      }
      const separation=dist(b.x-a.x,b.y-a.y);
      const nx=separation>1e-6?(b.x-a.x)/separation:1;
      const ny=separation>1e-6?(b.y-a.y)/separation:0;
      const overlap = Math.max(0,2*R-separation)*(echo?1:.5);
      b.x += nx*overlap; b.y += ny*overlap;
      if (!echo) { a.x -= nx*overlap; a.y -= ny*overlap; }
      const closing = (a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
      if (closing<=0) return;
      // The replay keeps its recorded position. It pushes live balls but
      // does not change direction itself when it hits them.
      const impulse = closing*(echo?1.27:.984);
      b.vx += nx*impulse; b.vy += ny*impulse;
      if (!echo) { a.vx -= nx*impulse; a.vy -= ny*impulse; }
      if(rewind) {
        a.x+=a.vx*rewind; a.y+=a.vy*rewind;
        b.x+=b.vx*rewind; b.y+=b.vy*rewind;
      }
      if (closing>.22) {
        if (echo) b.ghost = true;
        else {
          const aLeads = a.vx*nx+a.vy*ny+b.vx*nx+b.vy*ny>0;
          const source = aLeads?a:b, target = aLeads?b:a;
          target.bank ||= source.bank;
          target.ghost ||= source.ghost;
        }
        this.event(echo?'ghost':'hit',{x:b.x-nx*R,y:b.y-ny*R},Math.min(1,closing/10));
      }
    }
    cushion(b) {
      const wallX = b.x<76 && b.vx<0 || b.x>924 && b.vx>0;
      const wallY = b.y<76 && b.vy<0 || b.y>524 && b.vy>0;
      const force = Math.max(wallX?Math.abs(b.vx):0,wallY?Math.abs(b.vy):0);
      b.x = clamp(b.x,76,924); b.y = clamp(b.y,76,524);
      if (wallX) b.vx *= -RESTITUTION;
      if (wallY) b.vy *= -RESTITUTION;
      if (force>.25) {
        b.bank = true;
        this.event('rail',b,Math.min(1,force/11));
      }
    }
    sink(b,pocket) {
      b.out = true;
      b.vx = b.vy = 0;
      const pos = { ...position(b), toX:pocket[0], toY:pocket[1], id:b.id, angle:b.angle };
      if (!b.id) {
        this.scratch=true;
        this.event('scratch',pos,1);
        return;
      }
      this.remaining--;
      this.combo++;
      const points = (100 + 50*Number(b.bank) + 100*Number(b.ghost))*this.combo;
      this.score += points;
      if (b.bank) this.banks++;
      if (b.ghost) this.ghostPots++;
      const extra = b.bank || b.ghost;
      if (extra) { this.left++; this.bonus++; }
      const kind = b.ghost?'GHOST':b.bank?'BANK':this.combo>1?'COMBO':'';
      this.event('pocket',{...pos,points,kind,extra,combo:this.combo},1);
    }
    respot() {
      for (let j=0; j<12; j++) {
        const x = this.layout.cue[0]+(j%2?-1:1)*Math.ceil(j/2)*38;
        const y = this.layout.cue[1];
        if (x<88 || x>912 || this.balls.some(b=>!b.out&&dist(x-b.x,y-b.y)<35)) continue;
        Object.assign(this.cue,{x,y,out:false,vx:0,vy:0,trail:[]});
        return;
      }
    }
    step() {
      if (!this.running) return;
      if (!this.cue.out) {
        const {x,y,vx,vy} = this.cue;
        this.record.push({x,y,vx,vy});
      }
      const echo = this.previous[this.tick++];
      const next = this.previous[this.tick] || echo;
      const live = this.balls;
      for (const b of live) {
        if (b.out) continue;
        b.trail.push(position(b));
        if (b.trail.length>14) b.trail.shift();
      }
      // Two half-steps keep the swiftest head-on impact well below a radius.
      for (let phase=0; phase<2; phase++) {
        const phantom = echo && {
          x:echo.x+(next.x-echo.x)*(phase+1)/2, y:echo.y+(next.y-echo.y)*(phase+1)/2,
          vx:echo.vx,vy:echo.vy
        };
        for (const b of live) {
          if (b.out) continue;
          b.x+=b.vx*.5; b.y+=b.vy*.5;
          b.angle+=(b.vx*.6+b.vy*.35)/R*.5;
          const hole = capture(b.x,b.y);
          if (hole) this.sink(b,hole);
          else this.cushion(b);
        }
        for (const b of live) {
          if (b.out) continue;
          if (phantom) this.collide(phantom,b,true);
          for (let j=0; j<b.id; j++) {
            if (!live[j].out) this.collide(live[j],b);
          }
        }
        for (const b of live) {
          if (b.out) continue;
          const hole = capture(b.x,b.y);
          if (hole) this.sink(b,hole);
          else this.cushion(b);
        }
      }
      for (const b of live) {
        if (b.out) continue;
        const v = speedOf(b), factor = v>DRAG ? Math.min(14,v-DRAG)/v : 0;
        b.vx*=factor; b.vy*=factor;
      }
      if (this.tick < this.previous.length || live.some(b=>!b.out && (b.vx || b.vy))) return;
      this.finish();
    }
    finish() {
      this.running = false;
      // A cue can stop long before the other balls. Only replay its motion.
      while (this.record.length>1 && speedOf(this.record[this.record.length-1])<.015) this.record.pop();
      this.previous = this.record;
      if (this.cue.out) this.respot();
      if (this.remaining===0) {
        this.score += 25*this.left;
        this.result = this.level===layouts.length-1 ? 'win' : 'clear';
      } else if (this.left<=0) this.result = 'fail';
      else {
        const nearest = this.balls.slice(1).filter(b=>!b.out).sort((a,b)=>
          dist(a.x-this.cue.x,a.y-this.cue.y)-dist(b.x-this.cue.x,b.y-this.cue.y))[0];
        this.angle = Math.atan2(nearest.y-this.cue.y,nearest.x-this.cue.x);
        this.power = .74;
      }
      this.event(this.result||'ready',this.cue,1);
    }
  }
  window.BackspinGame = BackspinGame;
})();

/* The museum clock. Nothing in this file reads wall time or draws. */
(function (root) {
  'use strict';
  const W = 21, H = 10, HZ = 20, STEP = 5;
  const DIRS = { U:[0,-1], R:[1,0], D:[0,1], L:[-1,0] };
  const id = (x,y) => y * W + x;
  const at = (p,x,y) => p[0] === x && p[1] === y;
  const inside = (x,y) => x>=0 && y>=0 && x<W && y<H;
  const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
  const pos = (a,f=0) => {
    const k = a.left ? Math.min(1,1-(a.left-f)/a.span) : 0;
    return [a.x+(a.tx-a.x)*k,a.y+(a.ty-a.y)*k];
  };
  function prepare(l) {
    const walls = Object.create(null), gates = {}, plates = {}, beams = {}, glass = {};
    for (const [x,y,w=1,h=1,type='wall'] of l.walls) {
      for (let j=y;j<y+h;j++) for (let i=x;i<x+w;i++) walls[id(i,j)] = type;
    }
    for (const g of l.doors) for (const c of g.cells) gates[id(...c)] = g;
    for (const p of l.plates) plates[id(...p.at)] = p;
    for (const b of l.beams) for (const c of b.cells) beams[id(...c)] = b;
    for (const p of l.glass) glass[id(...p)] = true;
    return {...l, wallsAt:walls, gateAt:gates, plateAt:plates, beamAt:beams, glassAt:glass};
  }
  function body(p,d) {
    return {x:p[0],y:p[1],tx:p[0],ty:p[1],left:0,span:STEP,d,alert:0};
  }
  function create(l, ids) {
    const world={
      l,t:0,team:ids.slice().sort((a,b)=>a-b).map(i=>({...body(l.start,'D'), i,trail:[],blocked:''})),
      guards:l.guards.map((g,i)=>({
        ...body(g.route[0],g.route[0][2]),i,way:0,rest:g.route[0][3]*HZ,
        investigate:null,until:0
      })),
      down:{},carrier:-1,seal:false,collector:-1,wedge:null,broken:{},sounds:[],events:[],end:null
    };
    if(l.mechanism)l.mechanism.init(world);
    return world;
  }
  function enter(w,x,y,ignore=false) {
    if (!inside(x,y)) return false;
    const k=id(x,y), g=w.l.gateAt[k];
    return !w.l.wallsAt[k] && (ignore || !g || g.keys.every(n=>w.down[n]));
  }
  // Prefer paths around unbroken glass and across a minimum number of beams.
  // Click routes become ordinary directional inputs once executed.
  function path(w,from,to,ignore=false,safe=false) {
    if (!enter(w,...to,ignore)) return null;
    const costs=[], before=[], moves=[], open=[];
    let k=id(...from);
    costs[k]=0;
    open.push(k);
    while(open.length) {
      let low=0;
      for(let j=1;j<open.length;j++) if(costs[open[j]]<costs[open[low]]) low=j;
      k=open.splice(low,1)[0];
      if(k===id(...to)) {
        const dirs=[];
        while(moves[k]) { dirs.push(moves[k]); k=before[k]; }
        return dirs.reverse();
      }
      const x=k%W, y=Math.floor(k/W);
      for(const d in DIRS) {
        const [dx,dy]=DIRS[d], nx=x+dx,ny=y+dy, nk=id(nx,ny);
        if (!enter(w,nx,ny,ignore)) continue;
        let c=costs[k]+1;
        if(safe) {
          if(w.l.glassAt[nk] && !w.broken[nk]) c+=10;
          const b=w.l.beamAt[nk];
          if(b && !(b.switch && w.down[b.switch])) c+=2;
          if(w.l.gateAt[nk] && !enter(w,nx,ny)) c+=4;
        }
        if(costs[nk]===undefined || costs[nk]>c) {
          costs[nk]=c; before[nk]=k; moves[nk]=d;
          if(!open.includes(nk)) open.push(nk);
        }
      }
    }
    return null;
  }
  // Each beam cycle is specified in seconds, converted to integer clock ticks.
  function beam(w,b,t=w.t) {
    if (b.switch && w.down[b.switch]) return {on:false,off:true,left:Infinity};
    if (!b.period) return {on:true,left:Infinity};
    const cycle = b.period*HZ, local=(t+(b.offset||0)*HZ)%cycle;
    const on=local<b.on*HZ;
    return {on, left: (on?b.on*HZ:cycle)-local};
  }
  // Walk the exact tile boundaries of a sight line. A graze on a vertex
  // has zero area. Crossing even a sliver of masonry stops both light and sight.
  function visibleFraction(w,a,dx,dy) {
    let x=Math.round(a[0]),y=Math.round(a[1]);
    const ux=Math.sign(dx),uy=Math.sign(dy);
    const stepX=dx?1/Math.abs(dx):Infinity,stepY=dy?1/Math.abs(dy):Infinity;
    let u=dx?(x+.5*ux-a[0])/dx:Infinity;
    let v=dy?(y+.5*uy-a[1])/dy:Infinity;
    while(Math.min(u,v)<1) {
      const t=Math.min(u,v);
      if(u<=t+1e-10) {x+=ux;u+=stepX;}
      if(v<=t+1e-10) {y+=uy;v+=stepY;}
      if(!enter(w,x,y))return t;
    }
    return 1;
  }
  function canSee(w,g,p) {
    const a=pos(g),dx=p[0]-a[0],dy=p[1]-a[1], r=Math.hypot(dx,dy);
    if (r>(w.l.guards[g.i].range||5.5)) return false;
    const [vx,vy]=DIRS[g.d];
    if (r>.67 && (dx*vx+dy*vy)<r*.825) return false;
    return visibleFraction(w,a,dx,dy)===1;
  }
  function move(w,a,d,span) {
    const delta=DIRS[d];
    if (!delta || a.left) return;
    a.d=d;
    const x=a.x+delta[0],y=a.y+delta[1];
    if(enter(w,x,y)) { a.tx=x; a.ty=y; a.left=a.span=span; }
  }
  function advance(a) {
    if (a.left && --a.left===0) {
      a.x=a.tx; a.y=a.ty;
      return true;
    }
    return false;
  }
  function mark(w,type,a,detail='') {
    w.events.push({t:w.t,type,i:a.i,x:a.x,y:a.y,detail});
  }
  function ring(w,a,type) {
    const p=[a.x,a.y], radius=type==='Bell'?30:6;
    w.sounds.push({p,t:w.t,type});
    let heard=0;
    w.guards.forEach(g=>{
      if(dist(pos(g),p)>radius) return;
      g.investigate=p; g.until=w.t+(type==='Bell'?8:5)*HZ;
      if(w.net)g.source=type;
      g.rest=0;
      heard++;
    });
    mark(w,'noise',a,type+(heard?' · guard alerted':' · unheard'));
  }
  function patrol(w,g) {
    const spec=w.l.guards[g.i], route=spec.route;
    if(g.investigate && w.t>=g.until) {
      g.investigate=null;
      if(w.net)g.source='';
    }
    if(g.left) {
      if(advance(g) && !g.investigate && at(route[g.way],g.x,g.y)) {
        g.d=route[g.way][2]; g.rest=route[g.way][3]*HZ;
      }
      return;
    }
    if(!g.investigate && g.rest>0) { g.rest--; return; }
    const target=g.investigate || route[g.way];
    if(at(target,g.x,g.y)) {
      if(g.investigate) return;
      g.way=(g.way+1)%route.length;
    }
    const next=g.investigate || route[g.way];
    let dirs=path(w,[g.x,g.y],next.slice(0,2));
    // A noise on the other side of a locked door draws a guard up to the bars.
    if(!dirs) dirs=path(w,[g.x,g.y],next.slice(0,2),true);
    if(dirs && dirs.length) {
      move(w,g,dirs[0],g.hurry||spec.speed||11);
      advance(g);
    }
    if(!g.investigate && at(next,g.x,g.y)) { g.d=next[2]; g.rest=next[3]*HZ; }
  }
  function fail(w,a,reason,detail) {
    w.end={type:'fail',t:w.t,i:a.i,reason,detail};
    mark(w,'fail',a,reason);
  }
  function step(w,commands) {
    if(w.end) return;
    // A move commits against the previous tick's doors. Resolve arrivals and
    // switches together, then exposure, then escape, then the deadline.
    w.t++;
    const l=w.l, landed=[],actions=[];
    for (const a of w.team) {
      const d=commands[a.i];
      const plate=l.plateAt[id(a.x,a.y)];
      if(!a.left && d==='X' && plate && w.seal && w.collector===a.i) {
        w.wedge=plate.key; w.seal=false;
        mark(w,'wedge',a,plate.key);
      } else if(!a.left && d==='X' && l.mechanism?.control(a))actions.push(a);
      else if(!a.left && d==='X' && l.guards.length) ring(w,a,l.bells.some(p=>at(p,a.x,a.y))?'Bell':'Whistle');
      else if(!a.left && DIRS[d]) {
        move(w,a,d,STEP);
        const [dx,dy]=DIRS[d];
        const gate=l.gateAt[id(a.x+dx,a.y+dy)];
        const stopped=!a.left && gate ? gate.keys.join('+') : '';
        if(stopped && stopped!==a.blocked)mark(w,'blocked',a,stopped);
        a.blocked=stopped;
      }
      if(a.left===1) {
        a.trail.push([a.x,a.y,w.t]);
        if(a.trail.length>5)a.trail.shift();
      }
      if(advance(a)) landed.push(a);
    }
    const down=w.wedge?{[w.wedge]:true}:{};
    for (const a of w.team) {
      const p=l.plateAt[id(a.x,a.y)];
      if(p) {
        down[p.key]=true;
        if(!w.down[p.key] && landed.includes(a)) mark(w,'plate',a,p.key);
      }
    }
    w.down=down;
    for(const a of landed) {
      const k=id(a.x,a.y);
      if(l.glassAt[k] && !w.broken[k]) {
        w.broken[k]=true;
        ring(w,a,'Glass');
      }
      if(l.bells.some(p=>at(p,a.x,a.y))) ring(w,a,'Bell');
      if(w.collector<0 && at(l.seal,a.x,a.y)) { w.seal=true; w.collector=a.i; mark(w,'seal',a); }
      if(w.carrier<0 && at(l.loot,a.x,a.y)) { w.carrier=a.i; mark(w,'loot',a); }
    }
    if(l.mechanism)l.mechanism.update(w,landed,actions,mark);
    w.sounds=w.sounds.filter(s=>w.t-s.t<30);
    for(const g of w.guards) patrol(w,g);
    for(const a of w.team) {
      const p=pos(a), k=id(Math.round(p[0]),Math.round(p[1])), b=l.beamAt[k];
      if(b && b.period) {
        const st=beam(w,b);
        const open=(b.period-b.on)*HZ;
        if(!st.on && !st.off && Math.min(st.left,open-st.left)<=9)w.closeCall=true;
      }
      if(b && beam(w,b).on) {
        const detail=l.mechanism?.explain?.(w,'laser');
        fail(w,a,'Laser tripped',detail||(b.period?'Cross on the dark beat. The number beside the beam counts down to the switch.':'Leave a thief on the lightning console to cut power to the red beams.'));
        return;
      }
      let g;
      for(const watcher of w.guards) {
        if(!canSee(w,watcher,p))continue;
        g=watcher;
        if(dist(pos(g),p)<.6)break;
      }
      a.alert=g?a.alert+1:0;
      if(a.alert>=7 || (g && dist(pos(g),p)<.6)) {
        const detail=l.mechanism?.explain?.(w,'guard',g);
        fail(w,a,'Spotted by a guard',detail||(g.investigate?'The guard followed a sound. Check the amber rings, then change the timing of the lure.':'Stay clear of the amber cone. A bell or a whistle can turn the guard away.'));
        return;
      }
    }
    const out=w.team.find(a=>a.i===w.carrier && at(l.exit,a.x,a.y));
    if(out) {
      w.end={type:'win',t:w.t,i:out.i};
      mark(w,'win',out);
    } else if (w.t>=l.time*HZ && w.team.length) {
      fail(w,w.team.find(a=>a.i===w.carrier)||w.team[0],'Out of time','Only the thief carrying the exhibit has to reach the exit. Let the rest hold their posts.');
    }
  }
  function play(l,tapes,ticks=l.time*HZ,observe=null) {
    const ids=Object.keys(tapes).filter(k=>tapes[k]!=null).map(Number);
    const w=create(l,ids);
    if(observe)observe(w);
    while(!w.end && w.t<Math.min(ticks,l.time*HZ)) {
      const cmds={};
      for(const i of ids) cmds[i]=tapes[i][w.t];
      step(w,cmds);
      if(observe)observe(w);
    }
    return w;
  }
  const api={W,H,HZ,STEP,DIRS,id,at,dist,pos,inside,prepare,create,enter,path,beam,visibleFraction,canSee,step,play};
  if(typeof module!=='undefined') module.exports=api;
  else root.Clockwork=api;
})(globalThis);

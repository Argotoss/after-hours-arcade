/* Deterministic reconstruction. All tapes replay their commands in the same room.
   Each frame is independent. Scrubbing film never changes any live state. */
(() => {
  'use strict';
  const {key,at,same,turns} = window.TrialWorld;
  const limit = 48;
  const patrol = [
    [6,3],[7,3],[8,3],[8,2],[8,1],[9,1],[10,1],[10,2],
    [10,3],[9,3],[8,3],[7,3],[6,3],[6,4],[6,5],[6,4]
  ];
  function start(count) {
    return {
      t:0, crew:Array.from({length:count}, (_,id)=>({...at('e'),id,seal:true})),
      carrier:null, lift:null, stashAt:null, swap:false, seal:false, ledger:false,
      bell:0, freeze:0, negative:0, finish:null, gate:false, heat:0, events:[],
      guard:{x:6,y:3,dx:1,dy:0}, eyes:[], beam:false
    };
  }
  function watched(state) {
    const {guard} = state;
    const eyes = [{x:guard.x,y:guard.y}];
    for(let i=1;i<=3;i++) {
      const x=guard.x+i*guard.dx, y=guard.y+i*guard.dy;
      if(key(x,y)==='#'||key(x,y)==='g'&&!state.gate) break;
      eyes.push({x,y});
    }
    state.eyes=eyes;
    state.beam=state.t%6<3;
    return state;
  }
  function walkable(state,x,y) {
    const square = key(x,y);
    return square!=='#' && (square!=='g'||state.gate);
  }
  // Breadth-first walking allows a destination across a corridor without
  // guessing which of the four adjacent keys the player intended.
  function path(state,from,to,throughGate=false) {
    const queue=[{...from,moves:[]}], visited=new Set([from.x+','+from.y]);
    for(let i=0;i<queue.length;i++) {
      const p=queue[i];
      if(same(p,to)) return p.moves;
      for(const [cmd,[dx,dy]] of Object.entries(turns)) {
        const x=p.x+dx,y=p.y+dy,k=x+','+y;
        if(visited.has(k)||!(walkable(state,x,y)||throughGate&&key(x,y)==='g')) continue;
        visited.add(k); queue.push({x,y,moves:[...p.moves,cmd]});
      }
    }
    return null;
  }
  function step(prev,tapes,cmd) {
    const s = {...prev, t:prev.t+1, crew:prev.crew.map(p=>({...p})), events:[]};
    const last = s.crew.length-1;
    const event = (kind,id,detail='')=>s.events.push({kind,id,detail});
    const acts = s.crew.map((p,id)=>id===last ? cmd : tapes[id][prev.t]||'.');
    for(const p of s.crew) {
      const action=acts[p.id];
      if(!turns[action]) continue;
      const [dx,dy]=turns[action], x=p.x+dx,y=p.y+dy;
      if(walkable(prev,x,y)) {
        p.x=x; p.y=y;
        const k=key(x,y);
        if(k==='g') event('cross',p.id,prev.seal?'weight':'foot');
        if(k==='p') event('plate',p.id);
      } else event('block',p.id,key(x,y));
    }
    for(const p of s.crew) {
      const action=acts[p.id];
      const isLead=p.id===last;
      if(action==='V'&&isLead&&s.carrier===p.id&&window.TrialWorld.besideUrn(p)) {
        s.stashAt=s.t; s.carrier=null; event('stash',p.id);continue;
      }
      if(action!=='E'&&action!=='S') continue;
      const k=key(p.x,p.y);
      if(k==='m'||k==='u') {
        Object.assign(p,at(k==='m'?'u':'m'));
        event('portrait',p.id,k);
      } else if(k==='b') {
        s.bell=s.t+6; event('bell',p.id);
      } else if(k==='c') {
        s.freeze=s.t+9; event('loop',p.id);
      } else if(isLead&&k==='l'&&!s.ledger) {
        s.ledger=true; event('deed',p.id);
      } else if(isLead&&k==='p'&&p.seal) {
        p.seal=false; s.seal=true; event('wedge',p.id);
      } else if(isLead&&k==='j'&&s.lift===null) {
        s.carrier=p.id; s.lift=s.t;
        s.swap=action==='S'&&p.seal;
        if(s.swap) p.seal=false;
        event('lift',p.id,s.swap?'swap':'bare');
      } else if(isLead&&k==='e'&&s.stashAt!==null) {
        s.finish='v'; event('leave',p.id,'v');
      } else if(isLead&&(k==='e'||k==='d')&&s.carrier===p.id) {
        s.finish=k;
        if(k==='d')s.carrier=null;
        event('leave',p.id,k);
      } else if(!isLead) event('echo',p.id);
    }
    s.gate=s.seal||s.crew.some(p=>key(p.x,p.y)==='p');
    if(prev.gate!==s.gate) event(s.gate?'open':'shut',-1);
    // The guard physically walks to the bell and back. The camera, in contrast,
    // just repeats the exposure that was on the reel when the switch was pulled.
    let index=prev.guard.index||0;
    const called=s.bell>s.t;
    const [tx,ty]=patrol[(index+1)%patrol.length];
    const goal=called?at('b'):{x:tx,y:ty};
    const route=path(s,prev.guard,goal);
    const [dx,dy]=turns[route?.[0]]||[0,0];
    const x=prev.guard.x+dx,y=prev.guard.y+dy;
    if(!called&&same({x,y},goal)) index=(index+1)%patrol.length;
    let [fx,fy]=patrol[(index+1)%patrol.length];
    if(called) { fx=10; fy=3; }
    const looking=path(s,{x,y},{x:fx,y:fy});
    const [vx,vy]=turns[looking?.[0]]||[1,0];
    s.guard={x,y,dx:vx,dy:vy,index};
    watched(s);
    if(s.freeze<=s.t)s.negative=s.t;
    for(const p of s.crew) {
      if(s.eyes.some(z=>same(z,p))) event('seen',p.id);
      if(s.beam&&p.x===6&&p.y===3) event('trip',p.id);
      if(p.x>=8&&p.x<=10&&p.y<=2&&s.freeze<=s.t) event('film',p.id);
    }
    const trace=s.events.some(e=>e.id===last&&['seen','film','trip'].includes(e.kind));
    if(trace) s.heat++;
    return s;
  }
  function reconstruct(tapes,actions) {
    let s=watched(start(tapes.length+1));
    const frames=[s];
    for(const action of actions) {
      if(s.finish||s.t===limit) break;
      s=step(s,tapes,action);
      frames.push(s);
    }
    return frames;
  }
  // Simulate the remaining tapes to see when the live coat can pass.
  // Waiting costs the same seconds as pressing the wait button.
  function gateDelay(frame,tapes) {
    if(frame.gate) return 0;
    const until=Math.max(0,...tapes.map(a=>a.length));
    let f=frame;
    while(f.t<until&&f.t<limit-1) {
      f=step(f,tapes,'.');
      if(f.gate) return f.t-frame.t;
    }
    return -1;
  }
  window.TrialEngine={limit,path,walkable,step,reconstruct,gateDelay};
})();

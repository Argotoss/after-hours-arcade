/* One tick per step. The forecast, live run and film all use the same trace. */
const Wing = (() => {
  'use strict';
  const w = 13, h = 7;
  const cell = (x,y) => y*w+x, x = i => i%w, y = i => Math.floor(i/w);
  const inside = (a,b) => a>=0 && a<w && b>=0 && b<h;
  const at = p => cell(...p);
  const move = (a,b) => inside(a,b) ? cell(a,b) : -1;
  const dirs = [[1,0],[0,-1],[-1,0],[0,1],[0,0]];
  const step = (i,d) => move(x(i)+dirs[d][0],y(i)+dirs[d][1]);
  // Mirrors store a face (/ or \), followed by their brass rail's stops.
  const rooms = [
    {
      name:'First Light', stone:'Rose Star', tint:'#ff5398', par:12,
      start:[1,5], prize:[11,3], eye:[9,3], source:[-1,3,0],
      mirrors:[[0,[3,3]],[0,[3,1]],[0,[9,1]]],
      lights:[[5,7,1]], gates:[],
      blocks:[[0,0,'fern'],[12,0,'fern'],[1,1,'vase'],[11,1,'vase'],
              [5,3,'bust'],[7,3,'bust'],[3,6,'fern'],[9,6,'fern']],
      rugs:[[0,4,5,3],[8,2,5,4],[4,0,5,2]],
      tips:['Follow the red beam to its last mirror. Turn it so the light travels down to the eye.',
            'Turn mirror 3 once. Tap the pink gem to draw a path. If the gold light crosses your path, use Wait.']
    },
    {
      name:'The Long Shadow', stone:'Sea Opal', tint:'#52ecff', par:4,
      start:[1,5], prize:[11,2], eye:[5,3], source:[13,4,2],
      mirrors:[[1,[10,4]],[1,[10,1]],[1,[3,1],[5,1]]],
      lights:[[2,5,1],[7,9,2]], gates:[[3,4],[11,3]],
      blocks:[[0,0,'fern'],[12,0,'fern'],[1,2,'bust'],[7,2,'bust'],[4,5,'vase'],
              [8,4,'vase'],[9,6,'fern'],[0,6,'fern']],
      rugs:[[0,3,4,3],[9,1,4,5],[5,0,3,4]],
      tips:['Mirrors can travel on brass rails. Tap the empty brass ring to move a mirror. Violet arches are linked.',
            'Slide mirror 3 to the right and turn it once. Step into the lower violet arch and out by the opal.']
    },
    {
      name:'The Glass Garden', stone:'Sun Pear', tint:'#ffb834', par:17,
      start:[1,1], prize:[11,5], eye:[10,4], source:[-1,5,0],
      mirrors:[[0,[2,5]],[1,[2,0],[2,2]],[1,[9,2],[7,2]],[0,[7,4]]],
      lights:[[4,6,1],[8,10,0]], gates:[],
      blocks:[[0,0,'fern'],[12,0,'fern'],[0,6,'fern'],[12,6,'fern'],
              [4,0,'vase'],[4,3,'bust'],[6,4,'fern'],[5,5,'fern'],[8,1,'bust'],
              [9,3,'fern'],[11,1,'fern'],[3,6,'vase'],[9,6,'vase']],
      rugs:[[0,0,4,4],[4,2,5,2],[9,4,4,3]],
      tips:['The laser needs four bends. A statue, mirror or fern stops the searchlight and shelters every tile below it.',
            'Slide 2 down and turn it. Slide 3 left and turn 4. Go along the upper aisle, passing above the right-hand bust.']
    },
    {
      name:'False Passage', stone:'Violet Heart', tint:'#c981ff', par:10,
      start:[1,5], prize:[11,5], eye:[8,1], source:[6,-1,3],
      mirrors:[[0,[6,4],[6,1]],[1,[10,4],[10,2]],[0,[10,1]],[1,[3,4],[3,1]]],
      lights:[[2,5,3],[7,9,0]], gates:[[4,3],[9,5]],
      blocks:[[0,0,'fern'],[12,0,'fern'],[0,6,'fern'],[12,6,'fern'],[1,2,'bust'],
              [5,5,'bust'],[7,5,'bust'],[6,6,'vase'],[11,2,'fern'],[11,3,'vase'],[8,3,'vase']],
      rugs:[[0,4,5,3],[8,4,5,3],[4,0,5,3]],
      tips:['There is more than one way to light the eye. Try a short reflection directly from the ceiling. The paired arches cut through the wall.',
            'Slide 1 up and turn it. Walk right twice, wait, step left, then up twice. Walk right through the arch and on to the gem.']
    },
    {
      name:'The Midnight Crown', stone:'Night Diamond', tint:'#85ffbe', par:16,
      start:[1,3], prize:[10,4], eye:[11,3], source:[13,1,2],
      mirrors:[[1,[5,1],[3,1]],[0,[1,5],[3,5]],[1,[10,5],[8,5]],[1,[8,4],[8,3]]],
      lights:[[4,6,2],[9,11,0]], gates:[[2,5],[5,2]],
      blocks:[[0,0,'fern'],[12,0,'fern'],[0,6,'fern'],[12,6,'fern'],
              [1,1,'bust'],[5,4,'bust'],[6,6,'vase'],[7,3,'fern'],[9,6,'fern'],[10,0,'vase']],
      rugs:[[0,1,4,5],[9,2,4,4],[4,0,5,2]],
      tips:['Trace backwards from the eye. The beam must rise at the third mirror, and the first pair needs to line up. Look for an entrance inside the loop.',
            'Move every mirror to its other stop and turn all four. Slip through the left arch and follow the narrow aisle above the eye. Go around its right edge.']
    }
  ];
  for (const r of rooms) {
    for (const key of ['start','prize','eye']) r[key]=at(r[key]);
    r.gates=r.gates.map(at);
    r.solid=new Set([r.eye,...r.blocks.map(at)]);
    r.mirrors=r.mirrors.map(([face,...stops])=>({face,stops:stops.map(at)}));
  }
  const initial = r => r.mirrors.map(m=>m.face);
  const position = (r,config,k) => r.mirrors[k].stops[config[k]>>1];
  function optics(r,config) {
    const mirrors=config.map((_,k)=>position(r,config,k));
    const solid=new Set([...r.solid,...mirrors]);
    const hot=new Set(), seen=new Set(), points=[r.source];
    let [a,b,d]=r.source, open=false;
    for (;;) {
      a+=dirs[d][0]; b+=dirs[d][1];
      const i=move(a,b), k=mirrors.indexOf(i);
      if (i<0 || r.solid.has(i) || seen.has(i*4+d)) {
        points.push([a,b]);
        open=i===r.eye;
        break;
      }
      seen.add(i*4+d);
      if(k<0) hot.add(i);
      else {
        points.push([a,b]);
        d=d^((config[k]&1) ? 3 : 1);
      }
    }
    return {mirrors,solid,hot,points,open};
  }
  function sweep(r,opt,t) {
    return r.lights.map(([left,right,offset])=>{
      const n=right-left,u=(t+offset)%(2*n),col=left+Math.min(u,2*n-u);
      let stop=0;
      while(stop<h&&!opt.solid.has(cell(col,stop))) stop++;
      return {col,stop,left,right,dir:u<n?1:-1};
    });
  }
  const lit=(lights,i)=>lights.some(s=>s.col===x(i)&&s.stop>y(i));
  function through(r,i,d) {
    return d!==4 && r.gates.includes(i) ? r.gates[1-r.gates.indexOf(i)] : i;
  }
  function trace(r,opt,path) {
    let i=r.start, fault=null, win=false;
    const frames=[{i,entry:i}];
    for(let n=0;n<path.length;n++) {
      const t=n+1,d=path[n],entry=step(i,d);
      if (entry<0||opt.solid.has(entry)) {
        if(!fault) fault={t,reason:'block',at:entry};
        break;
      }
      i=through(r,entry,d);
      const lights=sweep(r,opt,t);
      for (const p of [entry,i]) {
        if(!fault&&opt.hot.has(p)) fault={t,reason:'laser',at:p};
        if(!fault&&lit(lights,p)) fault={t,reason:'light',at:p};
      }
      frames.push({i,entry,d});
      if(i===r.prize&&opt.open&&!fault) {win=true;break;}
    }
    return {frames,fault,win,end:i};
  }
  // Waypoint planning respects the mirror positions and red rays. The player
  // controls the timing of the moving lamps and can place intermediate stops.
  function find(r,opt,start,target) {
    if(target===start) return [4];
    const queue=[[start,[]]], visited=new Set([start]);
    for (let n=0;n<queue.length;n++) {
      const [i,route]=queue[n];
      for(let d=0;d<4;d++) {
        const entry=step(i,d);
        if(entry<0||opt.solid.has(entry)||opt.hot.has(entry)) continue;
        const dest=through(r,entry,d);
        if(opt.hot.has(dest) || (entry!==dest && entry!==target)) continue;
        const next=route.concat(d);
        if(entry===target||dest===target) return next;
        if(!visited.has(dest)) {visited.add(dest);queue.push([dest,next]);}
      }
    }
    return null;
  }
  return {w,h,x,y,inside,cell,rooms,step,initial,position,optics,sweep,trace,find,through,lit};
})();

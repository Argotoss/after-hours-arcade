/* Each of the four low bits is a stem pointing north, east, south or west.
   Pots keep their identity when moved. A hint can always restore the nursery's
   original route, even after the player has rearranged every single pot. */
window.nursery = (() => {
  const edges = [1,2,4,8];
  const delta = [-5,1,5,-1];
  const random = n => Math.floor(Math.random()*n);
  const rotate = m => ((m << 1) & 15) | (m >> 3);
  const turn = (m,n) => {
    for(let i=0;i<n;++i) m=rotate(m);
    return m;
  };
  function neighbor(i,d) {
    const j=i+delta[d];
    return j<0 || j>=25 || (d===1 && i%5===4) || (d===3 && i%5===0) ? -1 : j;
  }
  function flow(pots,source) {
    const queue=[source], distances=Array(25).fill(-1);
    distances[source]=0;
    for(const i of queue) {
      edges.forEach((bit,d) => {
        if(!(pots[i].mask & bit)) return;
        const j=neighbor(i,d);
        if(j>=0 && distances[j]<0 && (pots[j].mask & edges[(d+2)%4])) {
          distances[j]=distances[i]+1;
          queue.push(j);
        }
      });
    }
    return distances;
  }
  function link(route,i,j) {
    const d=delta.indexOf(j-i);
    route[i] |= edges[d];
    route[j] |= edges[(d+2)%4];
  }
  function firstLight() {
    const route=Array(25).fill(0);
    route[10]=8;
    for(const path of [
      [10,11,6,5,0,1], [11,12,13,8,3,4,9,14], [3,2,7],
      [12,17,16,21,20,15], [17,18,19,24,23,22]
    ]) for(let n=1;n<path.length;n++) link(route,path[n-1],path[n]);
    const species={1:0,7:2,14:1,15:1,22:0};
    const turns={3:3,9:1,12:3,16:2,24:3};
    const pots=route.map((mask,id)=>({id,mask:turn(mask,turns[id]||0),type:species[id]??-1}));
    return {source:10,route,pots,par:8,chain:7};
  }
  function tree(source) {
    const route=Array(25).fill(0);
    route[source]=8;
    link(route,source,source+1);
    const frontier=[];
    function extend(i) {
      for(let d=0;d<4;++d) {
        const j=neighbor(i,d);
        if(j>=0 && !route[j]) frontier.push([i,j]);
      }
    }
    extend(source+1);
    while(frontier.length) {
      const [i,j]=frontier.splice(random(frontier.length),1)[0];
      if(route[j]) continue;
      link(route,i,j);
      extend(j);
    }
    return route;
  }
  function make(level,remix) {
    if(!level&&!remix) return firstLight();
    const source=[10,5,15,0,20,10][level];
    const targetFlowers=[5,6,6,7,8,9][level];
    let route,leaves,best=Infinity;
    for(let attempt=0;attempt<80;attempt++) {
      const candidate=tree(source);
      const ends=candidate.map((m,i)=>edges.includes(m)?i:-1).filter(i=>i>=0);
      const distance=Math.abs(ends.length-targetFlowers);
      if(distance<best) {
        route=candidate;leaves=ends;best=distance;
        if(!best) break;
      }
    }
    const pots=route.map((mask,id)=>({mask,id,type:-1}));
    let type=random(3);
    while(leaves.length) pots[leaves.splice(random(leaves.length),1)[0]].type=type++%3;
    const distance=flow(pots,source);
    const options=pots.filter(p=>p.id!==source && p.mask!==15);
    let par=0;
    function twist(p) {
      const m=p.mask;
      const n=random(3)+1;
      p.mask=turn(m,n);
      if(p.mask===m) p.mask=rotate(m);
      let k=0;
      while(turn(p.mask,k)!==m) ++k;
      return k;
    }
    // Keep an inviting length of live stem near the inlet. Scramble a gate
    // early along the route, so the first blackout always strands flowers.
    options.sort((a,b)=>distance[a.id]-distance[b.id]);
    const gate=options.find(p=>distance[p.id]>=3 && p.type<0) || options[0];
    options.splice(options.indexOf(gate),1);
    par+=twist(gate);
    const budget=[5,8,10,12,15,18][level];
    for(let moved=1;moved<budget && options.length;) {
      const p=options.splice(random(options.length),1)[0];
      if(distance[p.id]<3)continue;
      par+=twist(p);moved++;
    }
    // Make sure an incidental alternate circuit cannot complete the order
    // on arrival. A terminal facing a wall or an absent stem stays unpowered.
    let live=flow(pots,source);
    if(pots.every(p=>p.type<0||live[p.id]>=0)){
      const terminal=pots.find(p=>p.type>=0 && edges.some((bit,d)=>{
        const j=neighbor(p.id,d);
        return j<0 || !(pots[j].mask & edges[(d+2)%4]);
      }));
      if(terminal){
        const d=edges.findIndex((bit,k)=>{
          const j=neighbor(terminal.id,k);
          return j<0 || !(pots[j].mask & edges[(k+2)%4]);
        });
        terminal.mask=edges[d];par+=3;
      } else {
        const bud=pots.find(p=>p.type>=0);
        const d=edges.indexOf(route[bud.id]);
        bud.mask=edges[(d+1)%4];
        const beside=neighbor(bud.id,(d+1)%4);
        if(beside>=0)pots[beside].mask=route[beside];
        par+=3;
      }
    }
    return {source,route,pots,par:par+2,chain:[6,7,8,9,10,12][level]};
  }
  function hint(pots,plan) {
    const misplaced=pots.findIndex((p,i)=>p.id!==i);
    if(misplaced>=0) return {from:pots.findIndex(p=>p.id===misplaced),to:misplaced};
    const distances=flow(pots,plan.source);
    const wrong=pots.filter(p=>p.mask!==plan.route[p.id]);
    const next=wrong.find(p=>edges.some((edge,d)=>{
      const j=neighbor(p.id,d);
      return (plan.route[p.id]&edge) && j>=0 && distances[j]>=0 &&
        (pots[j].mask & edges[(d+2)%4]);
    })) || wrong[0];
    if(!next) return null;
    let times=1;
    while(turn(next.mask,times)!==plan.route[next.id]) times++;
    return {from:next.id,times};
  }
  return {make,flow,hint,turn,neighbor};
})();

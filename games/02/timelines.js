/* A second, quiet copy of the world follows the exact same annual rules, with
   no further player input. Only its present state and sampled totals survive. */
(function(root){
  "use strict";
  const {Sim}=root;
  function compact(w) {
    // Let promises sealed before the split mature in both histories. Retire
    // this household as soon as its last obligation has run its course.
    const pending=w.watch?.legacy;
    if(!pending || (!pending.pledges.length && !pending.heirGift))w.watch=null;
    w.events.length=0; w.annals.length=0; w.milestones.length=0;
    delete w.familyBooks;
    for(const p of Object.values(w.people)) if(p.died) delete w.people[p.id];
    return w;
  }
  function fork(w) {
    if(w.cube) return null;
    return {
      start:w.year, silent:compact(JSON.parse(JSON.stringify(w))), interventions:w.interventions,
      wars:w.wars, movement:w.migration, lastPerson:w.lastPerson, stride:1, samples:[]
    };
  }
  function metrics(w) {
    return {
      population:Sim.population(w),towns:Sim.living(w).length,
      nations:w.nations.filter(n=>!n.fallen).length,era:w.era,wars:w.wars,migration:w.migration,
      routes:w.routes.filter(r=>r.open).length
    };
  }
  function point(w,b){
    return {year:w.year,here:metrics(w),there:metrics(b.silent)};
  }
  function capture(w,b) {
    if(!b) return;
    if(w.year!==b.silent.year) throw new Error('Branches have different years');
    if((w.year-b.start)%b.stride!==0) return;
    if(b.samples.at(-1)?.year===w.year) b.samples.pop();
    b.samples.push(point(w,b));
    if(b.samples.length>128) {
      b.samples=b.samples.filter((_,i)=>!(i%2));
      b.stride*=2;
    }
  }
  function advance(w,b) {
    if(!b) return;
    Sim.step(b.silent);
    if((w.year-b.start)%8===0) compact(b.silent);
    capture(w,b);
  }
  function series(w,b) {
    const data=b.samples.slice();
    if(data.at(-1)?.year===w.year) data.pop();
    data.push(point(w,b));
    return data;
  }
  function heads(w,b) {
    const id=w.watch?.line;
    if(!id || id>b.lastPerson) return null;
    const find=world=>{
      const p=Object.values(world.people).find(a=>a.line===id && !a.died && a.role!=='Heir');
      if(!p) return null;
      const t=world.towns[p.site], n=world.nations[t.nation];
      const rank=t.speaker===p.id && n.capital===t.id?'Ruler':p.role;
      return {p,t,n,rank};
    };
    const here=find(w),there=find(b.silent);
    return here && there?{here,there}:null;
  }
  root.Timelines={fork,capture,advance,series,heads};
})(globalThis);

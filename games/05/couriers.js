/* Each completed correspondence leaves a traveling facsimile. It has no
   engine after arrival and can catch at most one pulse from the observer.
   These artifacts do not rewrite the original civilization census. */
(function(root){
  'use strict';
  const U=typeof module==='undefined'?root.Universe:require('./universe.js');
  const C=typeof module==='undefined'?root.Chorus:require('./chorus.js');
  const designs={
    reef:{type:0,speed:2,title:'A shell full of rain',cargo:'five flasks of seawater'},
    unlit:{type:1,speed:7,title:'A coin of missing light',cargo:'a black stencil around a lamp'},
    tides:{type:2,speed:4,title:'The last bell',cargo:'a bubble frozen at the top of its rise'},
    kites:{type:4,speed:9,title:'A folded horizon',cargo:'the empty skin of a wind animal'},
    glass:{type:3,speed:6,title:'The uncounted vote',cargo:'two panes that never quite agree'},
    salt:{type:5,speed:3,title:'A mouthful of weather',cargo:'a seed sealed in a salt tooth'}
  };
  const schedules=new WeakMap();
  let reference;
  const packet=(item)=>C.packet({stars:U.landmarks},item);
  function clean(items,log){
    if(items===undefined)return [];
    if(!Array.isArray(items)||items.length>6)throw Error('Invalid courier archive');
    const seen=new Set();
    let last=C.start;
    return items.map(({key,queued,sent})=>{
      const choices=log.filter(e=>e.key===key);
      if(choices.length!==3||!C.keys.includes(key)||seen.has(key)||
        !Number.isInteger(queued)||queued<last||queued<packet(choices[2]).arrived||
        !Number.isInteger(sent)||sent<queued||sent>U.END)throw Error('Invalid pulse');
      // Reconstruct only the stellar catalogue, once, to check that an
      // imported pulse really fits the destination's listening interval.
      if(!reference)reference={stars:U.catalogue(C.config.seed,C.config.params)};
      const plan=calculate(reference,choices);
      if(!plan||sent+2*plan.lag>U.END||!catchAt(plan,sent))throw Error('Pulse outside listening window');
      last=queued;seen.add(key);return {key,queued,sent};
    });
  }
  function calculate(model,series){
    const e=C.packet(model,series[2]),key=e.key,design=designs[key];
    const origin=e.peer||e.from;
    // The six craft require six different terrains. Their destination sets
    // are disjoint, even as the filing order and peer assignments change.
    const options=model.stars.slice(10).filter(s=>s.type===design.type).map(s=>({s,d:U.distance(origin,s)}))
      .sort((a,b)=>a.d-b.d||a.s.id-b.s.id);
    if(!options.length)return null;
    const rank={shelter:0,link:1,voice:2,fracture:3}[e.kind];
    const {s:target,d}=options[Math.min(rank,options.length-1)];
    const count=k=>series.filter(x=>x.kind===k).length;
    const launch=(e.joined||e.act)+200000+20000*count('shelter');
    const travel=Math.ceil(d*100/design.speed), landing=launch+travel;
    const lag=target.delay,small=Math.max(360,Math.round(lag*.13)),span=small*(1+count('shelter'));
    const opening=e.kind==='voice'?2*lag+span:e.kind==='shelter'?span:small*2;
    const windows=[{open:landing,close:landing+opening,mode:e.kind==='shelter'?'keep':'speak'}];
    if(e.kind==='link'||e.kind==='fracture'){
      const second=landing+opening+(e.kind==='link'?lag:3*small);
      windows.push({open:second,close:second+span,mode:e.kind==='link'?'keep':'divide'});
    }
    const finish=windows.at(-1).close;
    const lifetime=(1+count('voice')*3+count('link')*2+count('shelter')*5)*U.MY;
    return {key,design,from:e.from,origin,target,kind:e.kind,announced:e.arrived,decision:e.act,
      distance:d,launch,travel,landing,lag,windows,finish,lifetime};
  }
  function all(model,v){
    let cache=schedules.get(model);
    if(!cache)schedules.set(model,cache=new WeakMap());
    const previous=cache.get(v.log);
    if(previous&&previous.count===v.log.length)return previous.list;
    const list=[];
    for(const k of C.keys){
      const series=v.log.filter(e=>e.key===k);
      if(series.length===3){
        const plan=calculate(model,series);
        if(plan)list.push(plan);
      }
    }
    list.sort((a,b)=>a.landing-b.landing);
    cache.set(v.log,{count:v.log.length,list});
    return list;
  }
  function deadline(c){
    // If the survey ends in a gap, only the earlier window can answer.
    const windows=c.windows.filter(w=>w.open+c.lag<=U.END);
    if(!windows.length)return -Infinity;
    return Math.min(windows.at(-1).close-c.lag-1,U.END-2*c.lag);
  }
  const catchAt=(plan,sent)=>plan.windows.find(w=>sent+plan.lag>=w.open&&sent+plan.lag<w.close);
  function observe(model,v,received=v.received){
    return all(model,v).filter(c=>v.now>=(received?c.announced:c.decision)).map(c=>{
      const order=v.pulses.find(x=>x.key===c.key&&x.queued<=v.now);
      const slot=order&&catchAt(c,order.sent),contact=order?order.sent+c.lag:Infinity;
      const at=v.now-(received?c.lag:0);
      const accepted=!!slot&&at>=contact,expired=accepted&&at>=contact+c.lifetime;
      const phase=expired?'relic':accepted?slot.mode:at>=c.finish?'lost':at>=c.landing?'landed':
        v.now>=c.launch+(received?c.origin.delay:0)?'crossing':'building';
      return {...c,phase,order,contact,accepted,expired,slot,at};
    });
  }
  function queue(model,v,key,sent){
    const c=observe(model,v,true).find(plan=>plan.key===key);
    if(!c||!Number.isInteger(sent)||v.now<C.lastSent(v)||sent<v.now||sent+2*c.lag>U.END||
      (c.order&&c.order.sent<=v.now)||!catchAt(c,sent))return false;
    v.pulses=v.pulses.filter(x=>x.key!==key).concat({key,queued:v.now,sent});
    return true;
  }
  const api={designs,clean,all,catchAt,deadline,observe,queue};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.Couriers=api;
})(globalThis);

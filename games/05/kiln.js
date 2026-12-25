/* The seventh listener. A packet is routed on the knowledge available
   when it left. Confirmations learned later cannot improve an old route. */
(function(root){
  'use strict';
  const U=typeof module==='undefined'?root.Universe:require('./universe.js');
  const C=typeof module==='undefined'?root.Chorus:require('./chorus.js');
  const life=225000,latest=U.END-2000000;
  function channels(model,log,now){
    const {nodes}=C.observe(model,{log,now},true);
    return C.keys.map(key=>{
      const s=model.stars[C.sites[key]], heard=nodes[key].visible;
      return {key,s,heard:heard.length,open:heard.some(e=>e.kind==='voice'),
        refuge:heard.some(e=>e.kind==='shelter'),links:heard.filter(e=>e.connected).map(e=>e.peerKey),
        divisions:heard.filter(e=>e.kind==='fracture').length};
    });
  }
  function plan(model,log,order,listed=new Set()){
    const {route,quiet,sent}=order;
    const all=channels(model,log,sent), roster=all.filter(n=>n.heard);
    if(!Array.isArray(route)||route.length>6||new Set(route).size!==route.length||
      route.some(k=>!roster.some(n=>n.key===k)))return null;
    const desk={key:'home',s:{...U.OBSERVER,name:'Observer'}}, kiln={key:'kiln',s:model.stars[1]};
    const contacts=route.map(k=>roster.find(n=>n.key===k)),legs=[],stops=[],exposed=new Set(),disclosures=[];
    let time=sent,openNames=[],last=desk,signers=0;
    function sail(from,to,way){
      const start=time;
      time+=U.distance(from.s,to.s);
      legs.push({from:from.s,to:to.s,start,end:time,way});
    }
    for(const to of [...contacts,kiln]){
      let method;
      if(last===desk){
        method='Launch';sail(desk,to,'Launch');
      }else if(last.links.includes(to.key)){
        method='Private link';sail(last,to,method);
      }else if(listed.has(to.key)){
        // A prior public address permits a private directional transmission
        // without negotiating another route through the observer.
        method='Known address';sail(last,to,method);
      }else if(!quiet&&last.open){
        method='Open beacon';
        for(const key of openNames){
          if(!exposed.has(key))disclosures.push({key,via:last.key,at:time,heard:time+last.s.delay});
          exposed.add(key);
        }
        sail(last,to,method);
      }else{
        method='Via observer';sail(last,desk,method);sail(desk,to,method);
      }
      const at=time;
      if(to!==kiln){
        time+=1500+6500*to.divisions;
        signers+=1+to.divisions;
        if(!listed.has(to.key))openNames.push(to.key);
        if(to.refuge)openNames=[];
      }
      stops.push({key:to.key,s:to.s,method,at,leave:time,exposed:exposed.size});
      last=to;
    }
    const delivered=time,elapsed=delivered-sent;
    sail(kiln,desk,'Receipt');
    return {sent,quiet,route,roster,legs,stops,delivered,elapsed,received:time,signers,
      exposed:Array.from(exposed),disclosures,onTime:elapsed<=life};
  }
  function clean(orders,log){
    if(orders===undefined)return [];
    if(!Array.isArray(orders)||orders.length>4)throw Error('Invalid kiln archive');
    if(!orders.length)return [];
    const model={stars:U.landmarks};
    let next=C.start;
    const listed=new Set();
    return orders.map(({sent,route,quiet},i)=>{
      if(!Number.isInteger(sent)||sent<next||sent>latest||typeof quiet!=='boolean')throw Error('Invalid firing date');
      const delivery=plan(model,log,{sent,route,quiet},listed);
      if(!delivery||route.length<3||i>=delivery.roster.length-2)throw Error('Invalid firing route');
      next=delivery.received;
      for(const key of delivery.exposed)listed.add(key);
      return {sent,route:route.slice(),quiet};
    });
  }
  // Orders and confirmed past choices are immutable. Rebuilding the sky
  // creates a new model, so cached trajectories can never cross saves.
  const paths=new WeakMap();
  function visible(model,v){
    const orders=v.letters||[];
    let cache=paths.get(model);
    if(!cache){cache=new WeakMap();paths.set(model,cache);}
    const prior=[];
    for(const order of orders){
      if(order.sent>v.now)break;
      if(!cache.has(order)){
        const listed=new Set(prior.flatMap(r=>r.exposed));
        cache.set(order,plan(model,v.log,order,listed));
      }
      prior.push(cache.get(order));
    }
    return prior;
  }
  function publicNames(archive,now,received){
    const result=new Set();
    for(const run of archive)for(const e of run.disclosures){
      if(now>=(received?e.heard:e.at))result.add(e.key);
    }
    return result;
  }
  function windowAt(model,v){
    const roster=channels(model,v.log,v.now),count=roster.filter(n=>n.heard).length;
    const archive=visible(model,v),latestRun=archive.at(-1),remaining=Math.max(0,count-2-archive.length);
    const flight=latestRun&&latestRun.received>v.now?latestRun:null;
    const future=v.now<C.lastSent(v);
    const listed=publicNames(archive,v.now,true);
    return {roster,count,archive,listed,flight,future,remaining,canSend:!flight&&!future&&remaining>0&&v.now<=latest};
  }
  const api={life,latest,channels,plan,clean,visible,publicNames,windowAt};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.Kiln=api;
})(globalThis);

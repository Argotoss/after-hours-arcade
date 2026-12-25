/* A relay experiment in a separate survey. All times are galactic years.
   A returned thought and the later observation of a peer accepting it are
   different light cones. Rewinding never changes a packet already sent. */
(function(root){
  'use strict';
  const U=typeof module==='undefined'?root.Universe:require('./universe.js');
  const sites={reef:0,unlit:6,tides:2,kites:3,glass:4,salt:5};
  const names={voice:'Beacon',link:'Peer link',shelter:'Refuge',fracture:'Division'};
  const channels={voice:'voices',link:'links',shelter:'shelters',fracture:'fractures'};
  const keys=Object.keys(sites),start=U.EPOCH+50000,latest=U.END-500000;
  const config={seed:'AFTERLIGHT',params:{emergence:100,hazard:0,window:400,travel:6,trust:72}};
  const keyAt=id=>keys.find(key=>sites[key]===id);
  function fresh(){return {now:start,received:true,selected:0,speed:2,pins:[],previous:'case',muted:[],log:[],letters:[],pulses:[],witnesses:[],seen:0,localTime:true,autoPause:true};}
  function lastSent(v){return Math.max(start,v.log.at(-1)?.sent||0,v.letters?.at(-1)?.sent||0,v.pulses?.at(-1)?.queued||0);}
  function packet(model,x){
    const from=model.stars[sites[x.key]], peer=model.stars[sites[x.peer]];
    const landed=x.sent+from.delay, act=landed+x.wait, arrived=act+from.delay;
    const joined=peer?act+U.distance(from,peer):null;
    return {...x,from,peer,peerKey:x.peer,landed,act,arrived,joined,confirmed:peer?joined+peer.delay:null};
  }
  function cleanLog(log){
    if(!Array.isArray(log)||log.length>3*keys.length)throw Error('Invalid relay log');
    if(!log.length)return [];
    const model={stars:U.landmarks}, next={}, counts={},spent=new Set();
    let date=start;
    return log.map((x,index)=>{
      const {key,kind,choice,message,sent,wait,peer,state,echo}=x;
      const title=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
      if(!keys.includes(key)||!Object.hasOwn(names,kind)||!title(choice,160)||!title(message,900)||
        !Number.isInteger(sent)||sent<date||sent>latest||sent<(next[key]||0)||
        !Number.isInteger(wait)||wait<0||wait>50000||(counts[key]||0)>=3||
        (kind==='link'?(!keys.includes(peer)||peer===key):peer!==null)||
        !state||typeof state!=='object'||Array.isArray(state)||JSON.stringify(state).length>1400)throw Error('Invalid exchange');
      date=sent;counts[key]=(counts[key]||0)+1;
      const item={key,kind,choice,message,sent,wait,peer,state};
      if(echo!==undefined){
        if(!Number.isInteger(echo)||echo<0||echo>=index||spent.has(echo)||
           log[echo].peer!==key||packet(model,log[echo]).confirmed>sent)throw Error('Invalid borrowed echo');
        spent.add(echo);item.echo=echo;
      }
      next[key]=packet(model,item).arrived;
      return item;
    });
  }
  // One annual flash until the next thought replaces it or the material
  // runs out. These fictional service lives use the last instrument state.
  function beaconYears(e){
    if(e.kind!=='voice')return 0;
    const s=e.state;
    const n=(v,limit)=>Number.isInteger(v)&&v>=0&&v<=limit?v:0;
    switch(e.key){
      case 'reef':return 5000*Math.max(1,Array.isArray(s.pools)?s.pools.slice(0,5).filter(x=>n(x,10)>0).length:0);
      case 'unlit':return 4000*(9-n(s.reach,8));
      case 'tides':return s.shared===true?54000:s.high===true?27000:13500;
      case 'kites':return 6000*(1+n(s.dawn,3)+n(s.dusk,3)+n(s.extraRain,2));
      case 'glass':return 18000*(1+n(s.lone,2));
      case 'salt':return 40000*(4-(Array.isArray(s.lost)?Math.min(s.lost.length,3):0));
    }
    return 0;
  }
  function spans(visible,received){
    const at=e=>received?e.arrived:e.act;
    return visible.map((e,i)=>{
      const start=at(e),next=visible[i+1];
      return {e,start,end:Math.min(start+beaconYears(e),next?at(next):Infinity)};
    }).filter(row=>row.end>row.start);
  }
  function observe(model,v,received=v.received){
    const now=v.now;
    const events=v.log.filter(x=>x.sent<=now).map((x,i)=>({...packet(model,x),index:i,seen:!!(v.seen&(1<<i))}));
    const network={voices:0,links:0,shelters:0,fractures:0};
    const nodes=Object.fromEntries(keys.map(key=>[key,{key,visible:[],inbound:[],sent:[],waiting:false}]));
    for(const e of events){
      e.visible=now>=(received?e.arrived:e.act);
      e.home=now>=e.arrived;
      e.connected=!!e.peer&&now>=(received?e.confirmed:e.joined);
      // An echo is a single use of a previously confirmed inbound link.
      // It can grant the receiver a private way back to that sender.
      e.donor=e.echo===undefined?null:events[e.echo].from;
      const node=nodes[e.key];
      node.sent.push(e);
      if(!e.home)node.waiting=true;
      if(e.visible)node.visible.push(e);
      if(e.connected)nodes[e.peerKey].inbound.push(e);
      if(e.kind==='link'?e.connected:e.visible)network[channels[e.kind]]++;
    }
    let shining=0;
    for(const node of Object.values(nodes)){
      node.inbound.sort((a,b)=>(received?a.confirmed-b.confirmed:a.joined-b.joined));
      const last=node.visible.at(-1);
      node.beacon=!!last&&last.kind==='voice'&&now<(received?last.arrived:last.act)+beaconYears(last);
      if(node.beacon)shining++;
    }
    const waiting=events.filter(e=>!e.home).sort((a,b)=>a.arrived-b.arrived);
    const returned=events.length-waiting.length,unread=events.filter(e=>e.home&&!e.seen);
    return {now,events,network,nodes,waiting,returned,unread,shining,future:v.log.length-events.length+(v.letters||[]).filter(item=>item.sent>now).length+(v.pulses||[]).filter(item=>item.queued>now).length,
      stamp:[events.length,returned,unread.length,shining,events.filter(e=>e.visible).length,network.links,now<start,now>latest].join('/')};
  }
  function witnessPairs(events){
    // Each world donates its first received trace once. A later arrival can
    // only extend the list, never change the pair a player has identified.
    const first=[],known=new Set(),pairs=[];
    for(const e of [...events].sort((a,b)=>a.arrived-b.arrived||a.index-b.index)){
      if(known.has(e.key))continue;
      first.push(e);known.add(e.key);
    }
    for(let i=1;i<first.length;i+=2){
      const samples=[first[i-1],first[i]].sort((a,b)=>a.act-b.act||a.index-b.index);
      pairs.push({samples,id:samples.map(e=>e.key).join('/')});
    }
    return pairs;
  }
  function certificates(log,ids=[]){
    if(!Array.isArray(ids)||ids.length===0||ids.length>3)return [];
    const events=log.map((e,index)=>({...packet({stars:U.landmarks},e),index}));
    return witnessPairs(events).map(pair=>pair.id).filter(id=>ids.includes(id));
  }
  function fork(v,index,group='log'){
    // Keep earlier choices of the same kind in this year. Different kinds
    // can coexist at the same instant, because each depends only on light
    // already received from an earlier year.
    const here=index===null;
    const time=(name,x)=>name==='pulses'?x.queued:x.sent;
    const now=here?v.now:time(group,v[group][index]);
    const before=name=>!here&&group===name?v[name].slice(0,index):v[name].filter(x=>time(name,x)<=now);
    const log=before('log'),letters=before('letters'),pulses=before('pulses');
    return {...v,pulses,witnesses:certificates(log,v.witnesses),muted:[...v.muted],pins:[...v.pins],log,letters,now,received:true,seen:v.seen&((1<<log.length)-1)};
  }
  function available(state,key){
    const used=new Set(state.events.map(e=>e.echo));
    return state.nodes[key].inbound.filter(e=>e.confirmed<=state.now&&!used.has(e.index));
  }
  function prepare(model,v,key,payload,partner,echo){
    if(!keys.includes(key)||v.now<lastSent(v)||v.now>latest)return null;
    const previous=v.log.filter(e=>e.key===key);
    if(previous.length>=3||previous.some(e=>packet(model,e).arrived>v.now))return null;
    const {kind,choice,message,wait,state}=payload;
    const peer=kind==='link'?partner:null;
    const record={key,kind,choice,message,sent:v.now,wait,peer,state:JSON.parse(JSON.stringify(state||{}))};
    if(echo!==undefined)record.echo=echo;
    // The short log can be checked in full before a new decision reaches
    // persistent storage, including payloads from each instrument.
    try{return cleanLog([...v.log,record]).at(-1);}catch{return null;}
  }
  const api={sites,names,keys,config,keyAt,start,latest,lastSent,fresh,packet,cleanLog,beaconYears,spans,observe,prepare,available,fork,witnessPairs,certificates};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else{root.Chorus=api;root.MindPorts=Object.create(null);}
})(globalThis);

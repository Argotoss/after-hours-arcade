'use strict';
// Each entry in a shoreline profile gives the natural capacity after a tide.
const Voyage = (() => {
  const cultures = [
    { name:"Ember", ink:"#9c3e2d", cloth:"#c45438", light:"#f6a05d", emblem:"sun" },
    { name:"Grove", ink:"#206354", cloth:"#238572", light:"#9bd6a2", emblem:"leaf" },
    { name:"Dusk", ink:"#564774", cloth:"#766197", light:"#c9b0df", emblem:"moon" }
  ];
  const names = [
    ["Saltmere","Daybreak","Gullhook","Reed Cay"],
    ["Pinewatch","High Tor","Greenhelm","Farhold"],
    ["Bellwater","Mistfall","Moonrock","Thistle"],
    ["Sunspire","Goldcrest","Asterhall","Kingsail"],
    ["Windward","Loam Key","Bracken","Foxbay"],
    ["Duskhaven","Vesper","Tall Crag","Westfall"],
    ["Cinder Bay","Pearl Key","Dawnreef","Red Shoal"]
  ];
  const high = [1,3,5];
  const profiles = [
    [8,5,4,2,0,0,0,0,0],
    [8,8,8,7,7,6,6,5,5],
    [7,7,6,6,5,4,2,1,0],
    [8,8,7,7,6,6,6,6,5],
    [6,6,4,3,2,0,0,0,0],
    [8,8,8,8,7,7,6,6,5],
    [6,6,6,5,4,3,1,0,0]
  ];
  const target = 30, tides = 8, maxBuild = 4;
  function random(seed) {
    let n=seed|0;
    return () => {
      n=(n+0x6d2b79f5)|0;
      let v=Math.imul(n^(n>>>15),1|n);
      v=(v+Math.imul(v^(v>>>7),61|v))^v;
      return ((v^(v>>>14))>>>0)/4294967296;
    };
  }
  function shuffled(list,rand) {
    const out=list.slice();
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(rand()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function start(seed) {
    const rng=random(seed);
    const peaks=shuffled(high,rng), shores=shuffled([2,4,6],rng);
    const flags=shuffled([0,1,2],rng);
    const count=[7,4,5,5,5,5,5];
    const islands=names.map((pool,id)=>{
      const rock=high.includes(id);
      const profile=rock?peaks[high.indexOf(id)]:(id===0?0:shores[[2,4,6].indexOf(id)]);
      return {id, name:pool[Math.floor(rng()*pool.length)], culture:flags[[0,1,2,0,1,2,0][id]], rock,
        profile:profiles[profile], residents:count[profile], refuges:0, extra:0};
    });
    return {seed,islands,links:[],turn:0,orders:2,rescue:2,ferry:4,log:[],saved:0};
  }
  const cap=(i,t)=>i.profile[t]===0?0:i.profile[t]+i.refuges*2+i.extra;
  const room=(i,t)=>cap(i,t)-i.residents;
  const total=s=>s.islands.reduce((a,i)=>a+i.residents,0);
  const linked=(s,a,b)=>s.links.some(pair=>pair.includes(a)&&pair.includes(b));
  function unity(s) {
    const alive=s.islands.filter(i=>i.residents>0);
    const unseen=new Set(alive.map(i=>i.id));
    let best=0;
    for (const {id} of alive) {
      if(!unseen.delete(id)) continue;
      const seen=new Set(), queue=[id];
      while(queue.length) {
        const a=queue.pop();
        seen.add(s.islands[a].culture);
        for(const b of unseen) if(linked(s,a,b)) {unseen.delete(b);queue.push(b);}
      }
      if(seen.size>1) best=Math.max(best,seen.size);
    }
    return best;
  }
  function allowed(s,mode,a,b) {
    const dest=s.islands[b];
    if(!dest||a===b||!s.orders||!cap(s.islands[a],s.turn)||!cap(dest,s.turn)) return false;
    return mode==='ferry'?s.islands[a].residents>0&&room(dest,s.turn)>0:mode==='link'&&!linked(s,a,b);
  }
  function order(s,mode,a,b,amount) {
    const source=s.islands[a], dest=s.islands[b];
    if(!s.orders||s.turn>=tides) return;
    let message;
    if(mode==='build') {
      if(!source.rock||source.refuges>=maxBuild) return;
      source.refuges++;
      const buildings=['The old watchtower','A slate-roofed lodge','The converted mill','A hall on the ridge'];
      message=buildings[source.refuges-1]+' at '+source.name+' adds 2 homes.';
    } else {
      if(!allowed(s,mode,a,b)) return;
      if(mode==='ferry') {
        const moved=Math.min(amount,room(dest,s.turn),source.residents,s.ferry);
        if(!Number.isInteger(moved)||moved<1) return;
        source.residents-=moved;
        dest.residents+=moved;
        message='Ferried '+moved+' from '+source.name+' to '+dest.name+'.';
      } else {
        s.links.push([a,b]);
        message=source.name+' and '+dest.name+' opened a passage.';
      }
    }
    s.orders--;
    s.log.push(message);
    return message;
  }
  // Forecast and resolution run the same evacuation. The oldest routes get first use.
  function project(s) {
    const t=Math.min(tides,s.turn+1);
    const space=s.islands.map(i=>cap(i,t));
    const people=s.islands.map(i=>i.residents);
    const rescued=people.map(()=>0), journeys=[];
    for(const [a,b] of s.links){
      for(const [from,to] of [[a,b],[b,a]]) {
        const n=Math.min(s.rescue,people[from]-space[from],space[to]-people[to]);
        if(n>0) {
          people[from]-=n;
          people[to]+=n;
          rescued[from]+=n;
          journeys.push({from,to,n});
        }
      }
    }
    const losses=people.map((p,i)=>Math.max(0,p-space[i]));
    const joined=unity({links:s.links,islands:s.islands.map((i,j)=>({...i,residents:people[j]-losses[j]}))});
    return {t,space,people,rescued,journeys,joined,losses,lost:losses.reduce((a,b)=>a+b,0),
      safe:rescued.reduce((a,b)=>a+b,0),sunk:s.islands.filter(i=>cap(i,s.turn)&&!space[i.id])};
  }
  function rise(s) {
    if(s.turn>=tides) return;
    const p=project(s);
    s.islands.forEach((i,j)=>{i.residents=p.people[j]-p.losses[j];});
    s.links=s.links.filter(([a,b])=>p.space[a]&&p.space[b]);
    s.turn=p.t;
    s.orders=s.turn===tides?0:2+(s.turn===3&&s.tailwind?1:0);
    s.saved+=p.safe;
    const report=['Tide '+p.t];
    if(p.sunk.length) report.push(p.sunk.map(i=>i.name).join(' and ')+' submerged');
    if(p.safe) report.push(p.safe+' rescued');
    report.push(p.lost?p.lost+' lost':'No lives lost');
    for(const j of p.journeys) {
      s.log.push('Rescue boats carried '+j.n+' from '+s.islands[j.from].name+' to '+s.islands[j.to].name+'.');
    }
    s.log.push(report.join(' · '));
    return p;
  }
  // The council reads the present map. A gift always names the places it will affect.
  function meeting(s) {
    const crowded=high.map(id=>s.islands[id]).sort((a,b)=>room(a,s.turn)-room(b,s.turn));
    const [first,second]=crowded;
    if(s.turn===2) {
      if(s.seed%2) return {
        title:"The bell founders", body:"The foundry has one last pour of bronze. A great bell could call the night crews to work. A dozen small ones could guide ferries through fog.",
        choices:[
          {title:"The shift bell",text:"Gain one extra order on each of tides 3 and 4.",icon:"star",apply:()=>{s.orders++;s.tailwind=true;}},
          {title:"Buoys in the mist",text:"Ferries carry 6. Add 2 homes at "+first.name+" for the bell keepers.",icon:"ferry",apply:()=>{s.ferry=6;first.extra+=2;}}
        ]};
      return {
        title:"Timber on the tide", body:"Empty barges have washed up keel to keel. The carpenters want the oak for floors. The pilots want it for oars.",
        choices:[
          {title:"Stilt houses",text:"Each high island gains 1 permanent home.",icon:"build",apply:()=>crowded.forEach(i=>i.extra++)},
          {title:"Rescue cutters",text:"Each passage can rescue 3 per tide. Gain 1 extra order for tide 3.",icon:"ferry",apply:()=>{s.rescue=3;s.orders++;}}
        ]};
    }
    if(s.turn===5) {
      if(s.seed%4===0){
        const route=[[first,second],[first,crowded[2]],[second,crowded[2]]].find(([a,b])=>!linked(s,a.id,b.id));
        return {
          title:"The silk chart",body:"A map stitched into a wedding sail shows a deep channel and the ruins of two stone inns. The divers have time for one expedition.",
          choices:[
            {title:"Sound the channel",text:(route?"Open a passage from "+route[0].name+" to "+route[1].name+". ":"Gain 1 order for tide 6. ")+"Every passage rescues up to "+(s.rescue+1)+".",icon:"link",apply:()=>{if(route)s.links.push(route.map(i=>i.id));else s.orders++;s.rescue++;}},
            {title:"Salvage the stone",text:"Add 2 permanent homes each at "+first.name+" and "+second.name+".",icon:"build",apply:()=>{first.extra+=2;second.extra+=2;}}
          ]};
      }
      return {
        title:"The lantern council",body:"A shoal of silverfish has filled the oil jars. There is enough to keep the yards working all night or light a beacon on every headland.",
        choices:[
          {title:"Night shift",text:"Gain 2 extra orders for tide 6.",icon:"star",apply:()=>{s.orders+=2;}},
          {title:"Beacon towers",text:"Add 1 home on each high island. Ferries now carry "+(s.ferry+2)+".",icon:"home",apply:()=>{crowded.forEach(i=>i.extra++);s.ferry+=2;}}
        ]};
    }
  }
  function choose(s,k) {
    const choice=meeting(s).choices[k];
    choice.apply();
    s.log.push('The council chose '+choice.title.toLowerCase()+'. '+choice.text);
    return choice.text;
  }
  const won=s=>s.turn===tides&&total(s)>=target&&unity(s)===3;
  return {cultures,high,target,maxBuild,tides,start,random,cap,room,total,linked,unity,allowed,order,project,rise,meeting,choose,won};
})();

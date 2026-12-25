/* GODSIM — one deterministic tick per year. No clock or DOM in this file. */
(function (root) {
  "use strict";
  const {create:terrain, distance, clamp, hash, random} = root.Geography;
  const VERSION = 1, DEFAULT_SEED = 'Aurelia';
  const COLORS = ['#197453','#395eac','#b54732','#bc7318','#157d88','#7f4596','#ba475d','#58632e','#8b5831','#5d6596'];
  const FLAGS = ['tree','star','sun','moon','wave','gem','bird','leaf','mountain','eye'];
  const BELIEFS = [
    {name:'The Elder Bough', color:'#297445', text:'The dead return in the first green of spring. Every cradle is made from the same wood as a coffin.'},
    {name:'The Lantern Rite', color:'#ba6525', text:'Fire remembers names. On the longest night a lamp burns at every empty seat.'},
    {name:'Tidekeepers', color:'#22759c', text:'Every gift must return like the tide. Even a borrowed cup of salt is recorded in a family song.'},
    {name:'The High Winds', color:'#9c5362', text:'The wind carries promises. Vows are tied to the highest branches in strips of white cloth.'},
    {name:'The Six Faces', color:'#7b40ba', text:'The Cube is a law that cannot bend. Six witnesses attend each oath and six sides enclose each sanctuary.'},
    {name:'The Open Hand', color:'#b82c8e', text:'The Cube belongs to no throne. Devotees take its measure in public, sharing numbers that priests once kept secret.'}
  ];
  const ERAS = [
    ['Age of Hearths',0,'Farmers count time in harvests. A family can carry all its history in a song.'],
    ['Age of Bronze',3,'Sickles and spearheads leave the same molds. Roads bring distant markets within reach.'],
    ['Age of Sails',6,'The horizon opens. Merchants return with new words for old gods.'],
    ['Age of Letters',9,'Books cross borders faster than rulers can close them.'],
    ['Age of Steam',12,'The mill whistles now divide the day into shifts. Iron roads follow the old cattle paths.'],
    ['Age of Light',15,'Electric lamps chase night from the plazas. On distant shores, strangers hear the same music.'],
    ['Age of Stars',18,'The first lights of human making move among the stars. Their builders look down on a world without borders.']
  ];
  // name, enabling resource, effect, narrative
  const TECH = [
    ['Field rotation','Grain','More food','A field left fallow feeds two the following year. Three colors of grain appear on the slopes.'],
    ['Kiln-fired jars','Clay','Larger reserves','Clay sealed with wax keeps the weevils out. Grain now lasts through a second winter.'],
    ['Bronze casting','Ore','Stronger defenses','A broken plowshare becomes six knives. Smiths stamp each casting with a maker’s mark.'],
    ['Canal locks','Timber','More food','A chain of wooden gates brings water uphill, one small basin at a time.'],
    ['Written ledgers','Clay','Faster discovery','The marks on the storehouse wall have become a script. Children learn to sign for a ration.'],
    ['Keelboats','Timber','Longer trade routes','A deeper keel lets the fishing boats cross open water. Porters begin to learn foreign weights.'],
    ['Steel tools','Ore','Stronger defenses','Fine blades and finer plows leave the forge. Apprentices can name the temper by its color.'],
    ['Windmills','Grain','More food','The grinding stones turn on a wind that costs no grain to feed.'],
    ['Block printing','Timber','Faster discovery','A single wooden page makes a hundred identical maps. Old errors travel with new ideas.'],
    ['Lens grinding','Salt','Faster discovery','Sand, ash and patience reveal a second sky between the stars.'],
    ['Coke furnaces','Ore','Stronger defenses','The new furnace stays hot through the winter. Its chimney becomes a landmark.'],
    ['Steam engines','Ore','Longer trade routes','A piston lifts a flooded mine dry. Engineers are already laying track to the next valley.'],
    ['Harvest machines','Grain','More food','One harvester cuts a field in a morning. The children who bound the sheaves go to school.'],
    ['Sanitation','Clay','Lower losses','Clean pipes run beneath the lanes. For once the summer fever passes by.'],
    ['Electric grids','Ore','Faster discovery','Market lanterns go out together, then a hundred glass bulbs shine at once.'],
    ['Radio','Salt','Longer trade routes','The first broadcast is the price of grain. The second is a lullaby.'],
    ['Computing','Salt','Faster discovery','A room full of switches predicts the next eclipse before the ink dries on the question.'],
    ['Orbital flight','Ore','More food','From orbit the surveyors can see the thirst of a field before a single leaf turns brown.']
  ];
  const POWERS = {
    inspect:['Inspect','Explore a settlement, its people and their history.'],
    cube:['The Cube','Leave one indestructible object beside a village. Its teachings travel with traders and refugees.'],
    rain:['Rain','End a drought and water the fields for 8 harvests.'],
    bounty:['Bounty','Fill the granaries and send a wave of growth through the village.'],
    inspire:['Inspire','Give this nation its next invention immediately.'],
    peace:['Peace','End the nation’s wars and protect its borders by treaty for 30 years.'],
    meteor:['Meteor','Strike the fields. Survivors flee, stores burn and the soil takes 12 years to heal.']
  };
  const names = ['Pinewatch','Alderwick','Frostmere','Rivenhall','Emberfall','Sunspire','Dunemar','Tidehaven','Vesper','Roseport',
    'Barrow','Wrenford','Mirrow','Cindervale','Orris','Hightide','Reedbank','Linden','Amberwick','Sundrift','Halewood','Cloudrest','Silverfen','Stillwater'];
  const realms = ['Orwyn','Velden','Cindrel','Solari','Maris','Ilyra','Roskan','Bracken','Keth','Elowen'];
  const given = ['Ari','Eris','Lio','Rune','Enna','Neris','Orin','Maren','Irin','Sella','Tali','Aven','Nim','Renn','Sael','Eira','Ivo','Nola','Kiri','Jori','Eska','Tove','Oren','Lumi','Bryn','Evra','Fenn','Nair','Milo','Arda','Orla','Cato','Leif','Asha','Noor','Aster','Osa','Amal','Yara','Nyx','Olin','Flori','Yva','Kian','Rian','Syl','Alva','Idra'];
  const families = ['Thorn','Vey','Lark','Senn','Moss','Alder','Holt','Vale','Sable','Grey','Flint','Frost','Ash','Rill','Glass','Ember','Reed','Quill','Clay','Pike','Skye','Bluff','Fen','Finch','Tern','Brook','Birch','Stone','Rowan','Bell','North','Lake','Silk','Dawn','Hazel','Vale','Starling','Firth','Hail','Wren','Amber','Wood','Crane','Teal','Gale','Cairn','Bloom','Wilde'];
  const traits = ['Inventive','Restless','Devout','Generous','Resolute','Diplomatic'];
  const trades = ['Weaver','Potter','Healer','Carver','Miller','Boatwright','Herder','Singer','Gardener','Smith','Courier','Surveyor'];
  const resources = ['Timber','Grain','Ore','Clay','Grain','Salt','Clay','Timber','Ore','Salt'];
  const initialOwners = [0,0,1,1,2,3,3,4,5,6];
  const typeNames = {founding:'Founding',trade:'Trade',faith:'Belief',war:'Conflict',peace:'Diplomacy',move:'Migration',
    power:'Intervention',life:'Lineage',cube:'The Cube',harvest:'Harvest',era:'Era',tech:'Discovery',fall:'Collapse'};
  const pick = (w,list) => list[Math.floor(roll(w)*list.length)];
  function roll(w) {
    let n = w.rng = (w.rng + 0x6d2b79f5) >>> 0;
    n = Math.imul(n ^ n >>> 15, n | 1);
    n ^= n + Math.imul(n ^ n >>> 7, n | 61);
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  }
  function shuffled(list, rnd) {
    const a = list.slice();
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(rnd()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const town = (w,id) => w.towns[id];
  const living = w => w.towns.filter(t=>t && t.pop>0);
  const domain = (w,n) => living(w).filter(t=>t.nation===n);
  const population = w => living(w).reduce((s,t)=>s+t.pop,0);
  const person = (w,id) => w.people[id];
  const level = (w,t) => w.nations[t.nation].tech;
  const polity = (w,t) => w.nations[t.nation];
  const label = (w,id) => w.sites[id].name;
  const T = id => '{t'+id+'}', N = id => '{n'+id+'}', P = id => '{p'+id+'}';
  function relation(w,a,b) {
    return w.relations.find(r=>(r.a===a && r.b===b)||(r.b===a && r.a===b));
  }
  const adjacent = (w,id) => w.routes.filter(r=>r.a===id || r.b===id);
  const other = (w,r,id) => town(w,r.a===id ? r.b : r.a);
  const nextCost = n => 75 + n.tech*5;
  const publicRecord = (w,id) => w.events.find(e=>e.id===id) || w.milestones.find(e=>e.id===id);
  const recordById = (w,id) => publicRecord(w,id) || w.watch?.records.find(e=>e.id===id);
  // The lens is observational. Changing the family you follow never consumes
  // randomness or changes the historical record of the world.
  function remember(w,e) {
    const lens=w.watch;
    if (!lens) return;
    const head=person(w,lens.current), home=town(w,head.site);
    if (!e.sites.includes(head.site) && !e.text.includes(P(head.id)) &&
        !(e.nations.includes(home.nation) && ['war','fall','peace'].includes(e.type))) return;
    lens.records.unshift(e);
    if (lens.records.length>60) {lens.records.pop(); lens.earlier++;}
  }
  function familyMoment(w,title,text) {
    const v=w.watch, p=person(w,v.current);
    remember(w,{id:--v.personal,year:w.year,type:'life',title,text,sites:[p.site],nations:[town(w,p.site).nation],cause:0});
  }
  function follow(w,id) {
    if (id==null) {root.Household?.leave(w);w.watch=null;return;}
    const found=person(w,id);
    if (!found) return;
    const line=found.line;
    const p=Object.values(w.people).find(m=>m.line===line && !m.died && m.role!=='Heir');
    if (!p || w.watch?.line===line) return w.watch;
    root.Household?.leave(w,line);
    const t=town(w,p.site), n=polity(w,t);
    w.watch={line,current:p.id,family:p.family,since:w.year,records:[],earlier:0,personal:0,
      site:t.id,gov:n.id,governments:[n.id],changes:0,crowns:0,hunger:0,wars:0,flights:0,
      generation:p.generation,standing:standing(w,p),chronology:[]};
    for (const e of w.events.slice(0,40).reverse()) if (e.text.includes(P(p.id))) remember(w,e);
    root.Household?.begin(w);
    return w.watch;
  }
  function standing(w,p) {
    const t=town(w,p.site), n=polity(w,t);
    if (p.seat!==p.site) return 'In exile';
    if (p.id===t.speaker) return t.id===n.capital?'Ruling house':'Village council';
    return 'Skilled household';
  }
  function watchYear(w,annual=true) {
    const v=w.watch;
    if (!v) return;
    const p=person(w,v.current), t=town(w,p.site), n=polity(w,t), rank=standing(w,p);
    if (annual) {
      if (t.stress>0) v.hunger++;
      if (rank==='Ruling house') v.crowns++;
      if (w.relations.some(r=>r.war && (r.a===n.id||r.b===n.id))) v.wars++;
    }
    if (v.site!==t.id || v.gov!==n.id || v.standing!==rank) {
      const old=w.nations[v.gov];
      let phrase;
      if (rank==='In exile' && v.site!==t.id) {
        v.flights++;
        phrase=P(p.id)+' brings the family out of '+T(v.site)+' and finds shelter in '+T(t.id)+'.';
      } else if (v.standing==='In exile' && rank!=='In exile') {
        phrase=P(p.id)+' returns from '+T(v.site)+' to the family’s old home in '+T(t.id)+'.';
      } else if (rank==='Ruling house') {
        phrase=P(p.id)+' now speaks for '+N(n.id)+' from the council seat of '+T(t.id)+'.';
      } else if (v.gov!==n.id) {
        phrase='The banners change from '+N(old.id)+' to '+N(n.id)+'. '+P(p.id)+' remains in '+T(t.id)+'.';
      } else {
        phrase=P(p.id)+' stays in '+T(t.id)+' as the seat of power moves on.';
      }
      if (v.gov!==n.id) v.changes++;
      if (!v.governments.includes(n.id)) v.governments.push(n.id);
      const title=rank===v.standing?'Under another banner':rank;
      familyMoment(w,title,phrase);
      v.chronology.unshift({year:w.year,title,text:phrase,id:v.personal,person:p.id});
      if(v.chronology.length>12) v.chronology.pop();
      v.standing=rank; v.site=t.id; v.gov=n.id;
    }
    root.Household?.observe(w);
  }
  function log(w,type,title,text,sites=[],nations=[],cause=0,keep=false) {
    const ids = [...new Set(nations.concat(sites.map(i=>town(w,i)?.nation).filter(i=>i!=null)))];
    const previous = cause && publicRecord(w,cause);
    const e = {id:++w.serial,year:w.year,type,title,text,sites,nations:ids,cause:cause||0};
    if (previous) e.origin = previous.year+' · '+previous.title;
    w.events.unshift(e);
    remember(w,e);
    if (keep) {
      if (w.milestones.length>=60 && type!=='fall') {
        const index=w.milestones.findIndex(m=>m.type==='fall');
        if(index!==-1) w.milestones.splice(index,1);
      }
      if (w.milestones.length<60) w.milestones.push(e);
    }
    w.counts[type] = (w.counts[type]||0)+1;
    if (w.events.length>320) {
      const old=w.events.pop(), index=Math.floor((old.year-1)/100);
      let c=w.annals[0];
      if (!c || c.index!==index) {
        c={index,counts:{},total:0,headline:old.title};
        w.annals.unshift(c);
        if (w.annals.length>32) {
          const ancient=w.annals.pop();
          w.ancient+=ancient.total;
        }
      }
      c.total++;
      c.counts[old.type]=(c.counts[old.type]||0)+1;
      if (['fall','era','cube'].includes(old.type)) c.headline=old.title;
    }
    return e.id;
  }
  function newPerson(w,t,role,age,parent) {
    const id = ++w.lastPerson;
    const family = parent ? parent.family : families[(id-1+w.familyOffset)%families.length];
    let first = pick(w,given);
    if (parent && first === parent.first) first = given[(given.indexOf(first)+3)%given.length];
    const p = {id,first,family,name:first+' '+family,site:t.id,born:w.year-age,died:0,role,
      line:parent?.line||id,origin:t.id,seat:parent?.seat??t.id,
      trait:pick(w,traits), parent:parent?.id||0, child:0, generation:(parent?.generation||0)+1,
      career:parent?.career || role, lifespan:57+Math.floor(roll(w)*26),
      nextBirth:26+Math.floor(roll(w)*9), faith:t.faith, deeds:[]};
    if (parent) parent.child=id;
    w.people[id]=p;
    return p;
  }
  function household(w,t) {
    const displaced=Object.values(w.people).filter(p=>!p.died && p.seat===t.id);
    if (displaced.length) {
      for (const p of displaced) {
        p.site=t.id;
        if (p.role==='Heir') continue;
        p.role=p.career;
        t[p.career==='Speaker'?'speaker':'artisan']=p.id;
      }
      return;
    }
    t.speaker=newPerson(w,t,'Speaker',24+Math.floor(roll(w)*22)).id;
    t.artisan=newPerson(w,t,pick(w,trades),19+Math.floor(roll(w)*28)).id;
    for (const id of [t.speaker,t.artisan]) {
      const p=person(w,id), age=w.year-p.born;
      if (age>=p.nextBirth) newPerson(w,t,'Heir',age-p.nextBirth,p);
    }
  }
  function deed(w,id,record) {
    const p=person(w,id);
    if (p) { p.deeds.unshift(record); p.deeds.length=Math.min(5,p.deeds.length); }
  }
  function createTown(w,id,nation,pop,faith) {
    const s = w.sites[id];
    const t = {id,nation,pop,faith,founded:w.year,fallen:0,food:Math.round(pop*.65),echo:0,
      stress:0, drought:0, rain:0, scar:0, lastCause:0, echoCause:0, harvest:0,
      balance:0, trade:0, change:0, unrest:0, losses:0, migrants:0, prosperity:0,
      base:Math.round(222+s.wet*1.65+(s.water==='River'?77:s.water==='Coast'?46:12)+(s.biome==='Highlands'?-17:0))};
    w.towns[id]=t;
    household(w,t);
    return t;
  }
  function addNation(w,id,capital,faith,tech=0) {
    const n = {id, name:w.realmNames[id], color:COLORS[id],flag:FLAGS[id],capital,faith,tech,
      know:0,truce:0,fallen:0,founded:w.year,lastTech:0,doctrine:0,stock:[],lastWar:0,reigns:[],former:0};
    w.nations.push(n);
    for (const a of w.nations.slice(0,-1)) {
      const rival = [[0,1],[2,3],[4,5]].some(pair=>pair[0]===a.id && pair[1]===id);
      w.relations.push({a:a.id,b:id,value:rival?-37:Math.floor(roll(w)*49)-12,war:0,
        until:0,cause:0,reason:rival?'Old border rivalry':'First contact',rival});
    }
    return n;
  }
  // An office follows its capital, even if a different house inherits the seal.
  function recordSeats(w) {
    for (const n of w.nations) {
      const entries=n.reigns??=[], previous=entries[0];
      const p=n.fallen?null:leader(w,n);
      if (previous && !previous.end && p?.id===previous.person) continue;
      if (previous && !previous.end) {
        previous.end=w.year;
        const elder=person(w,previous.person);
        previous.reason=n.fallen?'Council dissolved':elder?.died?'Died in office':
          previous.capital!==n.capital?'Court relocated':'Succession';
      }
      if (!p) continue;
      entries.unshift({person:p.id,name:p.name,line:p.line,capital:n.capital,begin:w.year,end:0});
      if (entries.length>16) { entries.pop(); n.former=(n.former||0)+1; }
    }
  }
  function route(w,a,b,initial=false) {
    if (a===b || w.routes.some(r=>(r.a===a && r.b===b)||(r.a===b && r.b===a))) return;
    const from = town(w,a), to = town(w,b);
    const rel = relation(w,from.nation,to.nation);
    const s=w.sites[a], t=w.sites[b];
    w.routes.push({a,b,d:Math.round(distance(s,t)),open:initial && !rel?.rival,
      traded:0,cause:0,prior:0});
  }
  function linkNew(w,t) {
    const all=living(w).filter(u=>u.id!==t.id).sort((a,b)=>distance(w.sites[t.id],w.sites[a.id])-distance(w.sites[t.id],w.sites[b.id]));
    for (const u of all.slice(0,3)) route(w,t.id,u.id);
  }
  function create(seed=DEFAULT_SEED, geography=terrain(seed)) {
    const rnd = random(seed+':names'), base=seed===DEFAULT_SEED;
    const townNames=base?names:shuffled(names,rnd), realmNames=base?realms:shuffled(realms,rnd);
    const w={version:VERSION,seed,year:1,era:0,rng:hash(seed+':time'),serial:0,lastPerson:0,realmNames,
      familyOffset:Math.floor(rnd()*families.length),sites:geography.sites.map((s,i)=>({...s,
        name:townNames[i],resource:resources[i] || (s.wet>66?'Timber':s.wet<27?'Salt':resources[Math.floor(rnd()*10)])})),
      towns:[],nations:[],people:{},routes:[],relations:[],events:[],milestones:[],counts:{},
      annals:[],ancient:0,cube:null,watch:null,interventions:0,peak:0,wars:0,nextColony:16,migration:0};
    const capitals=[1,2,4,5,7,8,9], faiths=[0,3,1,1,2,3,2];
    capitals.forEach((s,i)=>addNation(w,i,s,faiths[i]));
    initialOwners.forEach((n,id)=>{
      const pop = (capitals.includes(id)?247:141)+Math.floor(roll(w)*81);
      createTown(w,id,n,pop,faiths[n]);
    });
    for (const [a,b] of [[0,1],[1,2],[2,3],[3,4],[1,4],[1,5],[4,6],[4,7],[5,6],[6,7],[7,9],[7,8],[8,9],[3,8]]) route(w,a,b,true);
    for (const n of w.nations) n.know=Math.round(roll(w)*45);
    refreshStock(w);
    for (const t of living(w)) {
      t.harvest=capacity(w,t);
      t.balance=t.harvest-t.pop;
    }
    w.peak=population(w);
    const first=log(w,'founding','The first hearths','Ten villages kindle their fires. Seven peoples begin to keep a common count of years.',[],[],0,true);
    const pact=log(w,'peace','A promise under the pines',P(w.towns[1].speaker)+' unites '+T(0)+' and '+T(1)+' under the green banner of '+N(0)+'.',[0,1],[0],first,true);
    const road=log(w,'trade','The grain road opens','Traders from '+T(1)+' reach '+T(4)+'. They bring seed grain home in painted jars.',[1,4],[],pact,true);
    w.routes.find(r=>r.a===1 && r.b===4).cause=road;
    recordSeats(w);
    return w;
  }
  function leader(w,n) { return person(w,town(w,n.capital)?.speaker); }
  function refreshStock(w) {
    for (const n of w.nations) n.stock=[];
    function give(n,id) {
      const r=w.sites[id].resource;
      if (!n.stock.includes(r)) n.stock.push(r);
    }
    for (const t of living(w)) give(polity(w,t),t.id);
    for (const r of w.routes) if (r.open && town(w,r.a).pop && town(w,r.b).pop) {
      give(polity(w,town(w,r.a)),r.b);
      give(polity(w,town(w,r.b)),r.a);
    }
  }
  function capacity(w,t) {
    const n=polity(w,t), k=n.tech;
    const agri = 1 + .21*(k>=1) + .28*(k>=4) + .36*(k>=8) + .46*(k>=13) + .65*(k>=18);
    const stock = 1 + .11*n.stock.includes('Grain') + .08*n.stock.includes('Salt') + .06*n.stock.includes('Timber');
    const weather = t.rain>=w.year ? 1.46 : t.drought>=w.year ? .43 : 1;
    const survey=w.cube?.law==='temple' && t.faith===4 ? 1.16 : 1;
    return Math.round(t.base*agri*stock*weather*survey*(t.scar>=w.year?.38:1));
  }
  function maxFood(w,t) { return Math.ceil(t.pop*(level(w,t)>=2?1.65:.85)); }
  // Only a deliberate act at the household table reaches this boundary.
  // Use the nearest foreign settlement on a route, including a closed border.
  function familyImpact(w,changes,title,origin) {
    if (!w.watch) return {};
    const p=person(w,w.watch.current),t=town(w,p.site),n=polity(w,t);
    const foreign=adjacent(w,t.id).sort((a,b)=>a.d-b.d).map(r=>other(w,r,t.id))
      .find(u=>u?.pop && u.nation!==t.nation);
    const r=foreign && relation(w,n.id,foreign.nation);
    const grain=clamp(changes.grain||0,-t.food,Math.max(0,maxFood(w,t)-t.food));
    const research=n.tech<TECH.length?clamp(changes.research||0,-Math.floor(n.know),Math.max(0,Math.floor(nextCost(n)-n.know))):0;
    const standing=r?clamp(changes.standing||0,Math.ceil(-100-r.value),Math.floor(95-r.value)):0;
    const effects={grain,research,standing},neighbor=foreign?.nation;
    if(!title || !(grain||research||standing))return {effects,neighbor};
    const lines=[];
    if(grain){
      t.food+=grain;
      lines.push((grain>0?'adds '+grain+' measures to':'draws '+(-grain)+' measures from')+' the stores of '+T(t.id));
    }
    if(research){
      n.know+=research;
      lines.push((research>0?'advances':'delays')+' work on '+TECH[n.tech][0]+' in '+N(n.id));
    }
    if(standing){
      r.value+=standing;r.reason='House '+p.family;
      lines.push((standing>0?'warms':'strains')+' relations with '+N(neighbor));
    }
    const event=log(w,'life',title,P(p.id)+' '+lines.join(' and ')+'.',standing?[t.id,foreign.id]:[t.id],[],origin);
    if(grain)t.lastCause=event;
    if(standing)r.cause=event;
    if(research)n.patron=event;
    deed(w,p.id,event);
    return {effects,event,neighbor};
  }
  function invent(w,n,cause=0,inspired=false,site=n.capital) {
    if (n.tech>=TECH.length) return;
    const [name,,,story]=TECH[n.tech];
    const p=town(w,site).artisan;
    n.tech++; n.know=0;
    const record=log(w,'tech',name+' in '+n.name,P(p)+(inspired?' wakes from a vision in ':' demonstrates the discovery in ')+T(site)+'. '+story,
      [site],[n.id],cause || (!inspired && n.patron) || n.lastTech);
    delete n.patron;
    n.lastTech=record;
    deed(w,p,record);
    if (w.era<ERAS.length-1 && n.tech>=ERAS[w.era+1][1]) {
      w.era++;
      log(w,'era',ERAS[w.era][0],N(n.id)+' leads the world into a new age. '+ERAS[w.era][2],[site],[n.id],record,true);
    }
    return record;
  }
  function research(w) {
    for (const n of w.nations) {
      if (n.fallen || n.tech>=TECH.length) continue;
      const cities=domain(w,n.id), people=cities.reduce((s,t)=>s+t.pop,0);
      const material=n.stock.includes(TECH[n.tech][1]);
      let k=2.7 + Math.min(1.7,people/630) + (material?1.65:0) + (leader(w,n)?.trait==='Inventive'?1.5:0);
      k+=.44*[5,9,10,15,17].filter(v=>n.tech>=v).length;
      const echo=cities.reduce((s,t)=>s+t.echo,0)/cities.length;
      k+=(echo/45) + .42*Math.max(0,n.stock.length-1);
      if(w.cube?.law==='school' && echo>=8) k+=1.8;
      const war=w.relations.some(r=>(r.a===n.id||r.b===n.id)&&r.war);
      n.know+=k*(war?.69:1)*(cities.some(t=>t.stress>1)?.76:1);
      if (n.know>=nextCost(n)) invent(w,n,echo>=35?(w.cube?.edict || w.cube?.id):0);
    }
  }
  function births(w) {
    for (const p of Object.values(w.people)) {
      if (p.died) continue;
      const t=town(w,p.site), age=w.year-p.born;
      if (!t.pop) { p.died=w.year; continue; }
      if (!p.child && age>=p.nextBirth) {
        const baby=newPerson(w,t,'Heir',0,p);
        if(w.watch?.line===p.line)root.Household?.birth(w,p,baby);
      }
      if (age<p.lifespan) continue;
      p.died=w.year;
      const child=person(w,p.child);
      child.role=p.role;
      if (w.watch?.current===p.id) {
        w.watch.current=child.id;
        if (p.id!==t.speaker || polity(w,t).capital!==t.id) {
          familyMoment(w,'A new generation',P(child.id)+' takes the place of '+P(p.id)+' in the '+p.family+' household at '+T(p.site)+'.');
        }
      }
      if (p.id!==t.speaker && p.id!==t.artisan) continue;
      if (p.id===t.artisan) { t.artisan=child.id; continue; }
      t.speaker=child.id;
      const n=polity(w,t);
      if (n.capital===t.id) {
        const tales={
          Inventive:'The first decree opens the workshops to apprentices.',
          Devout:'The bells ring until the last lamp goes out.',
          Restless:'A map of the frontier hangs above the new council seat.',
          Generous:'No one pays for bread on the day of the oath.',
          Resolute:'The first walk is along the outer wall.',
          Diplomatic:'A seat is kept empty at the table for a stranger.'
        };
        const event=log(w,'life','A new voice in '+n.name,'After '+P(p.id)+' dies at '+age+', '+P(child.id)+' takes the seal of '+N(n.id)+'. '+tales[child.trait],
          [t.id],[n.id],p.deeds[0]);
        deed(w,child.id,event); deed(w,p.id,event);
      }
    }
    // Preserve the most recent family generations, founders and historically
    // cited people. A fully archived person can be rendered by name in a record.
    if (w.year%25===0) {
      const refs = new Set();
      for (const e of [...w.events,...w.milestones,...(w.watch?.records||[]),...(w.watch?.chronology||[])]) {
        for (const m of e.text.matchAll(/\{p(\d+)\}/g)) refs.add(+m[1]);
      }
      for (const p of Object.values(w.people)) {
        const keepYears=p.line===w.watch?.line?950:175;
        if (p.generation>1 && p.died && w.year-p.died>keepYears && !refs.has(p.id)) delete w.people[p.id];
      }
    }
  }
  function temporary(w,t) {
    return t.pop>0 && (t.scar>=w.year ? 'Scorched' : t.drought>=w.year ? 'Drought' :
      t.rain>=w.year ? 'Blessed rains' : t.stress ? 'Hungry' : t.pop<t.harvest*.96 ? 'Growing' : 'Steady');
  }
  function move(w,from,to,amount,cause=0,force=false) {
    amount=Math.min(from.pop-1,Math.floor(amount));
    if (amount<=0) return;
    from.pop-=amount; to.pop+=amount;
    from.migrants-=amount; to.migrants+=amount;
    w.migration+=amount;
    if (from.echo>to.echo) {
      to.echo=clamp(to.echo+(from.echo-to.echo)*amount/to.pop*1.6,0,100);
      to.echoCause=from.echoCause || w.cube?.id || 0;
    }
    if (force || (amount>=13 && w.year-(from.lastMove||-20)>=14)) {
      from.lastMove=w.year;
      const id=log(w,'move','The road to '+label(w,to.id),amount+' people leave '+T(from.id)+' for '+T(to.id)+
        (force?', carrying what they can tie to their backs.':'. There is room in the granaries across the border.'),[from.id,to.id],[],cause||from.lastCause);
      to.lastCause=id;
      return id;
    }
  }
  function harvests(w) {
    const towns=living(w);
    for (const t of towns) {
      t.migrants=0; t.losses=0; t.trade=0;
      if (t.drought<w.year && t.rain<w.year && t.scar<w.year && roll(w)<.009+(100-w.sites[t.id].wet)*.00014) {
        t.drought=w.year+2+Math.floor(roll(w)*5);
        const detail={
          River:'Children cross a riverbed at '+T(t.id)+' without wetting their feet.',
          Coast:'The gardens at '+T(t.id)+' now taste of salt. No fresh water reaches the roots.',
          Inland:'At '+T(t.id)+' two lengths of rope are knotted together to lower a bucket into the well.'
        }[w.sites[t.id].water];
        t.lastCause=log(w,'harvest','The wells run low',detail+' The harvest is cut by more than half.',[t.id]);
      }
      const weather=.94+roll(w)*.12;
      t.harvest=Math.round(capacity(w,t)*weather);
      t.balance=t.harvest-t.pop;
      t.food+=t.balance;
    }
    for (const r of w.routes) {
      r.traded=0;
      const a=town(w,r.a), b=town(w,r.b);
      if (!r.open || !a.pop || !b.pop) continue;
      const [from,to]=a.food/a.pop>b.food/b.pop?[a,b]:[b,a];
      const need=Math.ceil(to.pop*.33-to.food);
      const offer=Math.floor(from.food-from.pop*.48);
      const amount=Math.max(0,Math.min(offer,need,Math.ceil(from.pop*(level(w,from)>=6?.15:.1))));
      if (amount) {
        from.trade-=amount; to.trade+=amount;
        from.food-=amount; to.food+=amount;
        r.traded=(from===a?1:-1)*amount;
      }
    }
    for (const t of towns) {
      const deficit=Math.max(0,-t.food);
      if (deficit>0) {
        t.stress=Math.min(12,t.stress+1);
        t.losses=Math.min(t.pop-1,Math.ceil(deficit*(level(w,t)>=14?.155:.215)));
        t.pop-=t.losses;
        if (t.stress===2 && t.losses>3) {
          t.lastCause=log(w,'harvest','Empty bowls at '+label(w,t.id),T(t.id)+' has spent its last grain. '+t.losses+' people are lost to hunger this year.',[t.id],[],t.lastCause);
        }
        if (t.stress>=2 && t.pop>18) {
          const options=adjacent(w,t.id).filter(r=>r.open).map(r=>other(w,r,t.id))
            .filter(u=>u.pop && u.food>u.pop*.18).sort((a,b)=>b.food/b.pop-a.food/a.pop);
          if (options[0]) move(w,t,options[0],Math.min(t.pop*.1,deficit*.16+2));
        }
      } else {
        t.stress=Math.max(0,t.stress-1);
        const growth=clamp((t.harvest*1.08-t.pop)/t.pop,0,1)*.025+.005;
        t.pop+=Math.floor(growth*t.pop+roll(w));
      }
      t.food=clamp(t.food,0,maxFood(w,t));
      t.prosperity=t.food>t.pop*.7 ? Math.min(20,t.prosperity+1):0;
    }
  }
  function settle(w) {
    if (w.year<w.nextColony) return;
    w.nextColony=w.year+11+Math.floor(roll(w)*15);
    const candidates=living(w).filter(t=>t.prosperity>=3 && t.pop>285)
      .sort((a,b)=>b.pop/b.harvest-a.pop/a.harvest);
    let from, dest, value=-Infinity;
    for (const t of candidates) {
      const n=polity(w,t), range=n.tech>=6?475:285;
      for (let i=0;i<w.sites.length;i++) {
        const s=w.sites[i],old=town(w,i);
        if (old && (old.pop || w.year-old.fallen<18)) continue;
        const d=distance(w.sites[t.id],s);
        if (d>range) continue;
        const score=100 - d*.45 + (n.stock.includes(s.resource)?0:47) + s.wet*.2 + roll(w)*52 +
          (leader(w,n)?.trait==='Restless'?34:0)+(old?25:0);
        if (score>value) { value=score; from=t; dest=i; }
      }
    }
    if (!from) return;
    establish(w,from,dest,Math.ceil(from.pop*.24));
  }
  // Both a natural settlement and an expedition move real residents. The
  // household can return early, but the burned fields still have to recover.
  function establish(w,from,dest,migrants,expedition) {
    const old=town(w,dest);
    from.pop-=migrants; from.food=Math.min(maxFood(w,from),Math.max(0,from.food-migrants));
    const t=createTown(w,dest,from.nation,migrants,from.faith);
    t.echo=from.echo*.68; t.echoCause=from.echoCause;
    if (w.cube?.site===dest) { t.echo=100; t.echoCause=w.cube.id; }
    if(expedition){
      t.scar=old.scar;
      t.food=Math.min(maxFood(w,t),Math.round(migrants*.65));
      t.change=migrants;from.change-=migrants;
      from.balance=from.harvest-from.pop;
    }
    t.harvest=capacity(w,t); t.balance=t.harvest-t.pop;
    linkNew(w,t);
    const text=expedition?P(w.watch.current)+' leads '+migrants+' settlers from '+T(from.id)+' back to '+T(dest)+'. Both families of the old village come home.':
      migrants+' settlers from '+T(from.id)+(old?' raise new walls among the ruins of ':' follow the promise of '+w.sites[dest].resource.toLowerCase()+' to ')+T(dest)+'.';
    t.lastCause=log(w,'founding',(old?'Return to ':'New roofs at ')+label(w,dest),text,[from.id,dest],[],old?.lastCause||from.lastCause);
    t.charter=t.lastCause;
    w.migration+=migrants;
    return t;
  }
  function homecoming(w,commit=false){
    const l=w.watch?.legacy;
    if(!l) return;
    const p=person(w,w.watch.current),old=town(w,p.seat),from=town(w,p.site);
    if(p.seat===p.site || !old || old.pop || !from.pop)return;
    const migrants=clamp(Math.floor(from.pop*.16),36,160);
    const d=distance(w.sites[old.id],w.sites[from.id]);
    const coin=8+Math.ceil(d/110),ties=14;
    const reason=from.pop<migrants+90?'The host village needs at least '+(migrants+90)+' residents.':
      from.stress?'Wait for food shortages in the host village to end.':
      from.food<migrants?'The host needs at least '+migrants+' grain for the journey.':
      l.coin<coin || l.ties<ties?'The family needs '+coin+' coins and '+ties+' ties to equip the party.':'';
    const plan={from:from.id,dest:old.id,coin,ties,migrants,reason,scar:old.scar};
    if(!commit || reason)return plan;
    l.coin-=coin;l.ties-=ties;
    const t=establish(w,from,old.id,migrants,true);
    w.interventions++;
    deed(w,p.id,t.lastCause);
    trade(w);watchYear(w,false);recordSeats(w);
    t.harvest=capacity(w,t); t.balance=t.harvest-t.pop;
    from.harvest=capacity(w,from);from.balance=from.harvest-from.pop;
    return {...plan,event:t.lastCause};
  }
  function trade(w) {
    for (const r of w.routes) {
      const a=town(w,r.a), b=town(w,r.b), rel=relation(w,a.nation,b.nation);
      const standard=w.cube?.chapters?.measure && a.echo>=36 && b.echo>=36;
      const reach=236+(standard?70:0)+([6,12,16].filter(k=>Math.max(level(w,a),level(w,b))>=k).length*100);
      const isOpen=!!(a.pop && b.pop && (!rel || (!rel.war && rel.value> -32 && r.d<=reach)));
      if (isOpen!==r.open) {
        r.open=isOpen;
        if (isOpen && w.year-r.prior>6) {
          const x=w.sites[r.a].resource,y=w.sites[r.b].resource;
          const first=r.prior===0;
          const cargo=x===y?'Both markets have '+x.toLowerCase()+'. Either can send grain when the other harvest fails.':
            x+' travels one way, '+y.toLowerCase()+' the other.';
          const routeName=level(w,a)>=12&&level(w,b)>=12?'Freight for ':first?'A new road to ':'The road reopens at ';
          r.cause=log(w,'trade',routeName+label(w,r.b),'Traders can cross from '+T(r.a)+' to '+T(r.b)+'. '+cargo,[r.a,r.b],[],rel?.cause||polity(w,a).lastTech);
          r.prior=w.year;
        } else if (!isOpen && rel?.war) r.cause=rel.cause;
      }
    }
    refreshStock(w);
  }
  function retire(w,n,cause) {
    const cities=domain(w,n.id).sort((a,b)=>b.pop-a.pop);
    if (cities.length) {
      if (!cities.some(t=>t.id===n.capital)) {
        n.capital=cities[0].id;
        log(w,'move','A court in exile','The surviving council of '+N(n.id)+' carries its seal to '+T(n.capital)+'.',[n.capital],[n.id],cause);
      }
      return;
    }
    n.fallen=w.year;
    for (const r of w.relations) if (r.a===n.id||r.b===n.id) r.war=0;
    log(w,'fall','The fall of '+n.name,'Without a settlement to govern, the last council of '+N(n.id)+' dissolves. Its banner survives in family chests.',[],[n.id],cause,true);
  }
  function abandon(w,t) {
    if (living(w).length<=1) return;
    const n=polity(w,t);
    const neighbor=living(w).filter(a=>a!==t).sort((a,b)=>distance(w.sites[t.id],w.sites[a.id])-distance(w.sites[t.id],w.sites[b.id]))[0];
    const left=t.pop;
    neighbor.pop+=left; w.migration+=left;
    if (t.echo>neighbor.echo) {
      neighbor.echo+=Math.min(8,(t.echo-neighbor.echo)*.1);
      neighbor.echoCause=t.echoCause;
    }
    t.pop=0; t.food=0; t.fallen=w.year;
    t.lastCause=log(w,'fall','Silence in '+label(w,t.id),'The last '+left+' residents of '+T(t.id)+' walk to '+T(neighbor.id)+'. Grass takes the square.'+
      (w.cube?.site===t.id?' The Cube is still there.':''),[t.id,neighbor.id],[],t.lastCause);
    for (const p of Object.values(w.people)) if (!p.died && p.site===t.id) {
      p.site=neighbor.id;
      if (p.role!=='Heir') p.role='Exile';
    }
    retire(w,n,t.lastCause);
  }
  function borders(w,r) {
    return w.routes.filter(edge=>{
      const a=town(w,edge.a), b=town(w,edge.b);
      return a.pop && b.pop && ((a.nation===r.a && b.nation===r.b)||(a.nation===r.b && b.nation===r.a));
    });
  }
  function reconcile(w,r,cause=0) {
    const length=w.year-r.war;
    r.war=0; r.value=22; r.until=w.year+28;
    r.reason='Peace treaty';
    r.cause=log(w,'peace','The weapons are buried',N(r.a)+' and '+N(r.b)+' end '+(length===0?'their brief war':length+' year'+(length===1?'':'s')+' of fighting')+
      '. The border markets can open again.',[],[r.a,r.b],cause||r.cause);
  }
  function diplomacy(w) {
    for (const r of w.relations) {
      const a=w.nations[r.a], b=w.nations[r.b];
      if (a.fallen || b.fallen) continue;
      const edges=borders(w,r);
      if (!edges.length) { if (r.war) reconcile(w,r); continue; }
      const border=pick(w,edges), left=town(w,border.a), right=town(w,border.b);
      const x=left.nation===a.id?left:right, y=x===left?right:left;
      if (r.war) {
        const years=w.year-r.war;
        const strength=(n,t)=>(Math.sqrt(t.pop)+Math.sqrt(domain(w,n.id).reduce((s,z)=>s+z.pop,0))*.34)*
          (1+.14*(n.tech>=3)+.19*(n.tech>=7)+.21*(n.tech>=11)+(leader(w,n)?.trait==='Resolute'?.18:0))*
          (.81+roll(w)*.36)*(t.stress?.68:1);
        const ratio=strength(a,x)/strength(b,y);
        const [win,lose]=ratio>=1?[x,y]:[y,x];
        const former=polity(w,lose);
        const losses=Math.min(lose.pop-1,Math.ceil(lose.pop*.044));
        lose.pop-=losses; lose.losses+=losses;
        win.pop-=Math.min(win.pop-1,Math.floor(win.pop*.013));
        lose.food=Math.max(0,lose.food-Math.round(lose.pop*.2));
        if (years===2) {
          const haven=adjacent(w,lose.id).filter(e=>e.open).map(e=>other(w,e,lose.id)).find(t=>t.pop);
          if (haven) move(w,lose,haven,lose.pop*.16,r.cause,true);
        }
        if (years>=4 && (Math.max(ratio,1/ratio)>1.47 || years>=9)) {
          if (Math.max(ratio,1/ratio)>1.47 && (domain(w,former.id).length>1 || lose.pop<win.pop*.54 || lose.stress>=2)) {
            lose.nation=win.nation;
            lose.unrest=18;
            const fall=log(w,'war','A new banner over '+label(w,lose.id),T(lose.id)+' surrenders to '+N(win.nation)+
              '. The council of '+N(former.id)+' yields the keys to '+P(town(w,polity(w,win).capital).speaker)+'.',
              [lose.id,win.id],[former.id],r.cause);
            lose.lastCause=fall;
            deed(w,town(w,polity(w,win).capital).speaker,fall);
            retire(w,former,fall);
            if (!former.fallen) reconcile(w,r,fall);
          } else reconcile(w,r);
        }
        continue;
      }
      if (Math.max(a.truce,b.truce,r.until)>=w.year) { r.value=Math.max(r.value,18); continue; }
      const hunger=x.stress+y.stress>=1;
      const zeal=a.faith!==b.faith && (a.faith>=4 || b.faith>=4);
      const clash=a.faith!==b.faith && [leader(w,a)?.trait,leader(w,b)?.trait].includes('Devout');
      const soft=[leader(w,a)?.trait,leader(w,b)?.trait].includes('Diplomatic');
      const pressure=domain(w,a.id).length+domain(w,b.id).length>=6;
      const benefit=w.sites[x.id].resource!==w.sites[y.id].resource && border.open;
      const shift=(roll(w)-.55)*6 + (r.rival?-1.35:0) + (hunger?-6:0) + (zeal?-1.44:0) +
        (clash?-.94:0)+(soft?1.13:0)+(pressure?-.89:0)+(benefit?.74:0)+(a.faith===b.faith?.41:0);
      r.value=clamp(r.value+shift,-100,95);
      r.reason=hunger?'Food shortage':zeal?'Rival teachings':clash?'Religious tension':r.rival?'Old border rivalry':
        pressure?'Crowded frontier':soft?'Diplomatic leadership':benefit?'Shared trade':'Border pressure';
      if (r.value<=-53) {
        r.war=w.year; w.wars++;
        r.cause=log(w,'war','War on the frontier',N(a.id)+' and '+N(b.id)+' take up arms near '+T(x.id)+
          (hunger?' over a dwindling grain supply.':zeal?' over the meaning of the Cube.':clash?' over a disputed shrine.':' after years of border disputes.'),
          [x.id,y.id],[],hunger?(x.stress?x:y).lastCause:zeal?(a.doctrine||b.doctrine):r.cause);
        a.lastWar=b.lastWar=r.cause;
        deed(w,leader(w,a).id,r.cause); deed(w,leader(w,b).id,r.cause);
      }
    }
  }
  function beliefs(w) {
    if (!w.cube) return;
    const before=w.towns.map(t=>t?.echo || 0);
    for (const t of living(w)) {
      const n=polity(w,t);
      let incoming=0, source=null;
      for (const r of adjacent(w,t.id)) {
        const u=other(w,r,t.id);
        if (!u.pop || !r.open) continue;
        const teachings=w.cube.law==='school'?1.65:w.cube.law==='temple'?.62:1;
        const amount=before[u.id]*(r.traded?.065:.038)*(level(w,t)>=9?1.4:1)*teachings;
        if (amount>incoming) { incoming=amount; source=u; }
      }
      const here=w.cube.site===t.id;
      // Pilgrims also find unoccupied ruins. Isolated islands get reports by radio.
      const near=distance(w.sites[t.id],w.sites[w.cube.site])<275;
      const oral=near?.92:level(w,t)>=16?.68:0;
      const prior=t.echo;
      t.echo=here?100:clamp(prior+(incoming+oral+(prior>7?1.05:0))*(1-prior/112),0,100);
      if (!here && prior<8 && t.echo>=8 && !t.heard) {
        t.heard=true;
        const words=source && incoming>=oral?'Merchants from '+T(source.id)+' draw a perfect square in the dust at '+T(t.id)+'.':
          'News of the unbreakable object reaches '+T(t.id)+'.';
        t.echoCause=log(w,'cube','A rumor in '+label(w,t.id),words+' Children copy it onto the doors.',source?[t.id,source.id]:[t.id],[],source?.echoCause||w.cube.id);
      }
      const old=t.faith;
      if (t.echo>=36 && old<4) {
        const disposition=person(w,t.speaker).trait;
        const dissent=!here && (w.cube.law==='school'?disposition!=='Devout':
          w.cube.law==='temple'?disposition==='Inventive':
          disposition==='Inventive'||n.tech>=6||n.id%3===2);
        t.faith=dissent?5:4;
        const story=dissent?'The faithful of '+T(t.id)+' reject the keepers of the Six Faces. Anyone, they say, may measure the Cube.':
          'In '+T(t.id)+', the last prayers to '+BELIEFS[old].name+' give way to a liturgy of six equal verses.';
        const firstSect=dissent && !w.cube.chapters?.schism;
        t.echoCause=log(w,'faith',dissent?(firstSect?'A schism in the square':'An open school in '+label(w,t.id)):'Six faces, one prayer',story,[t.id],[],t.echoCause||w.cube.id,!w.counts.faith||firstSect);
        if (firstSect) (w.cube.chapters??={}).schism=t.echoCause;
        for (const p of Object.values(w.people)) if (!p.died && p.site===t.id) p.faith=t.faith;
      }
      if (t.faith>=4 && n.faith!==t.faith && n.capital===t.id && t.echo>=64) {
        n.faith=t.faith;
        n.doctrine=log(w,'faith','A creed for '+n.name,P(t.speaker)+' adopts '+BELIEFS[t.faith].name+' as the state faith of '+N(n.id)+'. Foreign envoys weigh the change.',[t.id],[],t.echoCause);
        deed(w,t.speaker,n.doctrine);
      }
    }
  }
  function dedicate(w,law) {
    const cube=w.cube;
    if (!cube || cube.law || !['school','temple'].includes(law)) return {error:'The decree cannot be made.'};
    const host=town(w,cube.site);
    if (!host.pop) return {error:'A council must return to the shrine before it can accept a decree.'};
    cube.law=law;
    const title=law==='school'?'The public measure':'The keepers of the corner';
    const story=law==='school'?
      P(host.artisan)+' hands every child in '+T(host.id)+' a length of cord exactly one edge long. No priest can own a number now.':
      P(host.speaker)+' entrusts the Cube to six surveyors at '+T(host.id)+'. The fields of the faithful are divided into equal plots, each with a measured share of water.';
    cube.edict=log(w,'cube',title,story,[host.id],[],cube.id,true);
    deed(w,law==='school'?host.artisan:host.speaker,cube.edict);
    w.interventions++;
    root.Household?.observe(w);
    return {event:cube.edict};
  }
  function cubeHistory(w) {
    const z=w.cube;
    if (!z) return;
    const chapter=z.chapters??={}, age=w.year-z.year;
    const believers=living(w).filter(t=>t.faith>=4);
    const host=town(w,z.site), at=T(z.site);
    const mark=(key,title,text,site=z.site,cause=z.id)=>{
      chapter[key]=log(w,'cube',title,text,[...new Set([z.site,site])],[],cause,true);
    };
    if (!chapter.song && age>=4 && believers.length>=2) {
      const u=believers.find(t=>t.id!==z.site);
      mark('song','A song without a seventh line','In '+T(u.id)+', '+P(u.artisan)+' teaches a new skipping song. The sixth line ends in silence. Children hold their breath until the first line comes back.',u.id,u.echoCause);
    } else if (!chapter.measure && believers.length>=4 && w.era>=2) {
      const u=believers.find(t=>level(w,t)>=6);
      if (u) mark('measure','A yardstick for the sea','Shipwrights in '+T(u.id)+' cut a keel in multiples of the Cube’s edge. Pilgrim ports adopt a common measure. Traders can now reach farther between converted settlements.',u.id,z.edict||chapter.song||z.id);
    } else if (!chapter.print && w.era>=3 && chapter.schism) {
      const s=believers.find(t=>level(w,t)>=9);
      if (s) mark('print','The page with two beginnings','A printer at '+T(s.id)+' binds both accounts of the Cube in one volume, back to back. Each congregation swears that the other reads it upside down.',s.id,chapter.schism);
    } else if (!chapter.century && age>=100) {
      mark('century','One hundred years without rust',(host.pop?'A hundred fingerprints are pressed into wax at '+at+'.':'Pilgrims lay a wreath on the empty road to '+at+'.')+' The original chisel marks survive on a broken tool. There are none on the Cube.');
    } else if (!chapter.engine && w.era>=4 && believers.some(t=>level(w,t)>=12)) {
      const s=believers.find(t=>level(w,t)>=12);
      mark('engine','The engine that blinked','Engineers from '+T(s.id)+' set a steam hammer against the stone at '+at+'. The handle curls back like a fern. The Cube is still exactly one edge wide.',s.id,chapter.measure||z.id);
    } else if (!chapter.radio && believers.some(t=>level(w,t)>=16)) {
      const s=believers.find(t=>level(w,t)>=16);
      mark('radio','Six seconds of quiet','The radio towers at '+T(s.id)+' fall silent for six seconds at noon. Even on the far islands, listeners learn to picture the stone.',s.id,chapter.print||z.id);
    } else if (!chapter.orbit && believers.some(t=>level(w,t)>=18)) {
      const s=believers.find(t=>level(w,t)>=18);
      mark('orbit','A seventh face','The observatory in '+T(s.id)+' brings back the first photograph taken from directly above the Cube. In place of a reflection there is a small, perfect square of night.',s.id,chapter.radio||z.id);
    } else if (!chapter.five && age>=500) {
      mark('five','The floor wears away','Five centuries of footsteps have worn a shallow basin around the Cube at '+at+'. The stone itself has lost nothing. On the old maps the path to it still begins at the same door.');
    }
  }
  function secession(w) {
    for (const t of living(w)) {
      const n=polity(w,t);
      if (n.capital===t.id) { t.unrest=0; continue; }
      const distanceHome=distance(w.sites[n.capital],w.sites[t.id]);
      t.unrest=clamp(t.unrest+(t.faith!==n.faith?1.07:-1.6)+(t.stress?2:0)+(distanceHome>360?1.35:0),0,100);
      if (t.unrest<55) continue;
      const available=w.nations.find(x=>x.fallen && w.year-x.fallen>28);
      if (w.nations.length>=COLORS.length && !available) continue;
      let rebel;
      if (available) {
        rebel=available;
        delete rebel.patron;
        Object.assign(rebel,{capital:t.id,faith:t.faith,fallen:0,founded:w.year,tech:n.tech,know:0,truce:w.year+10,doctrine:0,lastTech:0,lastWar:0});
        for (const r of w.relations) if (r.a===rebel.id||r.b===rebel.id) {
          Object.assign(r,{war:0,value:0,until:w.year+10,reason:'Restored council',cause:0,rival:false});
        }
      } else rebel=addNation(w,w.nations.length,t.id,t.faith,n.tech);
      t.nation=rebel.id; t.unrest=0;
      const dispute=t.faith!==n.faith;
      const id=log(w,'fall',rebel.name+' breaks away',P(t.speaker)+' refuses '+(dispute?'to pray by decree':'another distant levy')+'. '+T(t.id)+
        ' leaves '+N(n.id)+' and raises the banner of '+N(rebel.id)+'.',[t.id],[n.id],dispute?t.echoCause:t.lastCause);
      const r=relation(w,n.id,rebel.id);
      r.rival=true; r.cause=id; r.value=-27;
      t.lastCause=id; deed(w,t.speaker,id);
    }
  }
  function step(w) {
    const prior=w.towns.map(t=>t?.pop||0);
    w.year++;
    births(w);
    trade(w); harvests(w);
    diplomacy(w); beliefs(w); secession(w);
    for (const t of living(w)) if (t.pop<28) abandon(w,t);
    settle(w); trade(w); research(w); cubeHistory(w);
    watchYear(w); recordSeats(w);
    for (const t of living(w)) {
      t.change=t.pop-(prior[t.id]||0);
      t.food=clamp(t.food,0,maxFood(w,t));
    }
    w.peak=Math.max(w.peak,population(w));
    return w;
  }
  function intervene(w,power,id) {
    const t=town(w,id);
    if (!t?.pop || !Object.hasOwn(POWERS,power) || power==='inspect') return {error:'Choose an inhabited settlement.'};
    const n=polity(w,t);
    let e;
    if (power==='cube') {
      if (w.cube) return {error:'There is only one Cube. It stands at '+label(w,w.cube.site)+'.'};
      e=log(w,'cube','The impossible visitor','An unmarked black cube appears beside '+T(id)+'. '+P(t.artisan)+
        ' ruins three chisels on a corner. By dusk the whole village has come to look.',[id],[],0,true);
      w.cube={site:id,year:w.year,id:e,law:null,chapters:{}};
      t.echo=100; t.echoCause=e; t.heard=true;
      deed(w,t.artisan,e);
    } else if (power==='rain') {
      const was=t.drought>=w.year;
      t.drought=0; t.rain=w.year+8;
      e=log(w,'power','Rain on demand','A cloud follows the boundary stones of '+T(id)+'. '+
        (was?'The drought breaks. ':'')+'Eight wet harvests lie ahead.',[id],[],was?t.lastCause:0);
      t.lastCause=e;
    } else if (power==='bounty') {
      const amount=Math.max(1,Math.ceil((Math.max(t.pop,capacity(w,t)*1.25)-t.pop)*.42));
      t.pop+=amount; t.change+=amount;
      t.food=maxFood(w,t); t.stress=0;
      e=log(w,'power','A harvest without sowing','Grain spills from every doorway in '+T(id)+'. The settlement grows by '+amount+' people.',[id]);
      t.lastCause=e;
    } else if (power==='inspire') {
      if (n.tech>=TECH.length) return {error:n.name+' already knows every invention.'};
      e=invent(w,n,0,true,id);
    } else if (power==='peace') {
      e=log(w,'peace','The thirty-year oath','Every weapon laid at the gates of '+T(id)+' turns to olive wood. '+N(n.id)+' gains thirty years of peace.',[id]);
      n.truce=w.year+30;
      for (const r of w.relations) if (r.a===n.id||r.b===n.id) {
        if (r.war) reconcile(w,r,e);
        r.until=n.truce; r.value=Math.max(r.value,36); r.reason='Protected by oath';
      }
      trade(w);
    } else if (power==='meteor') {
      const before=t.pop, losses=Math.floor(t.pop*.43);
      t.pop-=losses; t.food=0; t.scar=w.year+12; t.rain=t.drought=0;
      e=log(w,'power','Fire from the heavens','A stone falls into the fields of '+T(id)+'. '+losses+' lives are lost. The soil will take twelve years to heal.'+
        (w.cube?.site===id?' The Cube is neither warm nor scratched.':''),[id]);
      t.lastCause=e;
      const refuge=adjacent(w,id).filter(r=>r.open).map(r=>other(w,r,id)).sort((a,b)=>b.food-a.food)[0];
      if (refuge) move(w,t,refuge,t.pop*.24,e,true);
      t.change-=before-t.pop;
      if (t.pop<28) abandon(w,t);
      trade(w);
    }
    w.interventions++;
    watchYear(w,false); recordSeats(w);
    w.peak=Math.max(w.peak,population(w));
    if (t.pop) { t.harvest=capacity(w,t); t.balance=t.harvest-t.pop; }
    return {event:e};
  }
  root.Sim = {create,step,follow,dedicate,intervene,familyImpact,homecoming,living,population,domain,relation,adjacent,other,town,label,leader,person,recordById,
    capacity,maxFood,nextCost,temporary,borders,level,VERSION,DEFAULT_SEED,COLORS,FLAGS,BELIEFS,ERAS,TECH,POWERS,typeNames};
})(globalThis);

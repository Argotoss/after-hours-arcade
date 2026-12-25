'use strict';

// All outcomes are deterministic for a given founding line and sequence of decisions.
const Dynasty = (() => {
  const START = 842, REIGNS = 12, ORIGINAL = 63019;
  const pillars = ['Unity', 'Treasury', 'Guard'];
  const houses = [
    {name:'Morn', color:'#953e30', mark:'tower', seat:'the Iron Pass', gift:'lancers', boon:2, pact:'Mountain lancers guard the border.'},
    {name:'Sorel', color:'#255f85', mark:'ship', seat:'the Salt Isles', gift:'trade ships', boon:1, pact:'The fleet opens the salt trade.'},
    {name:'Leth', color:'#376851', mark:'leaf', seat:'the Elmwood', gift:'grain', boon:0, pact:'Grain rights win the villages.'},
    {name:'Oria', color:'#76517b', mark:'star', seat:'the Star Court', gift:'envoys', boon:0, pact:'Court envoys settle old feuds.'},
    {name:'Veyr', color:'#912f2d', mark:'bird', seat:'Ashkeep'}
  ];
  const traits = [
    {name:'Peacemaker', icon:'leaf', plan:'Unite the feuding earls.', delta:[14,-9,-5], cloak:'#24756b', look:'circlet'},
    {name:'Marshal', icon:'sword', plan:'Put the marches under arms.', delta:[-5,-8,17], cloak:'#ae3829', look:'mail'},
    {name:'Merchant', icon:'ship', plan:'Sell charters to the guilds.', delta:[-6,18,-4], cloak:'#315d8a', look:'cap'},
    {name:'Sage', icon:'star', plan:'Open free schools in the abbeys.', delta:[12,-12,4], cloak:'#755078', look:'veil'},
    {name:'Steward', icon:'coin', plan:'Collect dues in place of service.', delta:[4,12,-12], cloak:'#9c572c', look:'cap'},
    {name:'Justiciar', icon:'scale', plan:'Seize the barons’ private mills.', delta:[-12,9,7], cloak:'#3d5768', look:'circlet'},
    {name:'Guardian', icon:'tower', plan:'House the poor in border keeps.', delta:[7,-15,12], cloak:'#52653a', look:'mail'},
    {name:'Corsair', icon:'ship', plan:'Send privateers across the gulf.', delta:[-11,13,3], cloak:'#983c4d', look:'band'},
    {name:'Oracle', icon:'sun', plan:'Declare a year of sanctuary.', delta:[18,-6,-10], cloak:'#905077', look:'veil'}
  ];
  const voices = [
    '“Give the earls a long table and short swords. I can do the rest.”',
    '“I have stood a winter watch. No one should hold the pass alone.”',
    '“Every cart that crosses the river leaves a little silver behind.”',
    '“Our grandmothers signed with a thumbprint. Our children will write the law.”',
    '“A day in the fields is worth more than a day marching in circles.”',
    '“Even the highest lord can learn to wait in line at the mill.”',
    '“A wall can keep out the wind as well as a spear.”',
    '“Let the admirals keep their medals. Give me six fast ships.”',
    '“For one year let every gate stand open, even to our enemies.”'
  ];
  const names = [
    'Alva Selka Ines Mira Helia Taline Etta Sanna Mara Nesra Odelle Velia Ione Lyra Cerys Yara Eris Renna Idra Seren Livia Lune Isolde Una Eira Aurea Sera Calia Neris Rhea Alba Lys Aline Nesta'.split(' '),
    'Arno Edric Ewan Talon Leofric Dain Elric Rowan Toren Ivar Rain Oran Aldric Cael Bren Corin Silas Tor Valen Tavin Arden Ellis Gale Meric Taren Rurik Orrin Ari Einar Leif Finn Evren Soren Emrys'.split(' ')
  ];
  const incidents = [
    {title:'The river toll', hook:'has chained the great bridge. Caravans stand idle on both banks.', acts:[
      ['Share the tolls','gives the bridge towns a voice.',[14,-15,-3]],['Hire ferrymen','buys passage around the blockade.',[-8,16,-7]],['Break the chain','storms the gatehouse at dawn.',[-10,-6,15]]]},
    {title:'The winter levy',hook:'hoards seed grain as the first snows reach Ashkeep.',acts:[
      ['Open the granaries','feeds the valley from royal stores.',[17,-14,-6]],['Trade in wool','barters uniforms for seed.',[2,11,-16]],['Escort the wagons','takes the grain under armed guard.',[-9,-9,16]]]},
    {title:'A banner at sea',hook:'has given safe harbour to the raiders of the strait.',acts:[
      ['Offer an amnesty','settles the raiders on idle land.',[16,-8,-10]],['Charter the fleet','makes the raiders pay for safe haven.',[-14,15,-3]],['Fortify the sound','raises a chain of sea forts.',[-2,-16,15]]]},
    {title:'The broken seal',hook:'presents an older will bearing the royal seal. The court divides.',acts:[
      ['Call a great council','wins the boroughs a vote.',[17,-17,-2]],['Buy the old will','sells a duchy to pay the price.',[-6,13,-10]],['Arrest the forgers','makes the palace guard supreme.',[-14,-4,17]]]},
    {title:'The miners’ bells',hook:'backs a strike at the silver pits. The mint falls silent.',acts:[
      ['Grant a charter','grants the miners a share of the ore.',[13,-14,-2]],['Lease the mines','invites foreign coin into the pits.',[-14,17,-6]],['Send engineers','turns the idle forges to armour.',[-4,-13,15]]]},
    {title:'The border oath',hook:'claims the disputed watchtowers and rallies the hill clans.',acts:[
      ['Return the hills','makes the clans governors.',[17,-4,-15]],['Auction the forts','trades stone walls for silver.',[-3,18,-18]],['Hold the ridge','plants the royal banner on the pass.',[-9,-11,19]]]},
    {title:'The silent choir',hook:'has persuaded the abbeys to strike your name from their prayers.',acts:[
      ['Endow the abbeys','restores the choir and its schools.',[15,-17,-2]],['Tax the pilgrims','fills the vaults with pilgrim silver.',[-15,18,-6]],['Back the wardens','turns the cloisters into hospitals.',[-5,-12,15]]]},
    {title:'The red orchard',hook:'claims the only orchard to survive the blight. The next harvest hangs by a thread.',acts:[
      ['Share the cuttings','gives a sapling to every parish.',[16,-12,-6]],['Sell the cider rights','strikes a deal with the vintners.',[-11,15,-8]],['Build a stockade','puts the orchard under royal guard.',[-9,-10,17]]]},
    {title:'The vanished mint',hook:'has spirited the royal dies across the border. Two kinds of coin now circulate.',acts:[
      ['Honour both coins','takes both coins for taxes.',[17,-16,-4]],['Recall the silver','melts down the old currency.',[-14,19,-9]],['Hunt the forgers','tracks the dies to a hill fort.',[-7,-10,14]]]},
    {title:'The drowned road',hook:'controls the only dry path to the coast. Pilgrims sleep on the causeway.',acts:[
      ['Raise the road','organises a hundred work crews.',[13,-13,-3]],['Bargain for passage','buys a stake in the tollhouse.',[-11,17,-10]],['March at low tide','seizes the road before dawn.',[-5,-15,17]]]},
    {title:'The glassmakers',hook:'offers sanctuary to the glassmakers fleeing the palace workshops.',acts:[
      ['Free the apprentices','tears up their contracts.',[16,-15,-5]],['Strike a trade pact','opens the kilns to foreign buyers.',[-8,14,-9]],['Signal from the hills','fits the watchtowers with mirrors.',[-6,-13,15]]]},
    {title:'The ash festival',hook:'has called a second coronation in the market square.',acts:[
      ['Invite both courts','seats both branches at one feast.',[17,-15,-6]],['Sell royal pardons','makes the pretenders pay for peace.',[-8,14,-9]],['Call the watch','arms a new city watch.',[-14,-4,15]]]}
  ];
  const clamp = (n,low=0,high=100) => Math.min(high, Math.max(low,n));
  function roll(s,n) {
    s.seed = (Math.imul(s.seed,1664525) + 1013904223) >>> 0;
    return Math.floor((s.seed / 4294967296) * n);
  }
  function draw(s,list) { return list.splice(roll(s,list.length),1)[0]; }
  function person(s,sex,age,trait,house=4,extra={}) {
    let list = names[sex].filter(x=>!s.used.includes(x));
    if(!list.length) list = names[sex].filter(x=>!s.used.slice(-20).includes(x));
    const name=draw(s,list);
    s.used.push(extra.name || name);
    return {name, id:++s.count, sex, age, house, trait, skin:roll(s,5), hair:roll(s,6), cut:roll(s,4), ...extra};
  }
  function heirs(s,a,b) {
    const pool=traits.map((_,i)=>i);
    const inherited = roll(s,3);
    const familyTrait=roll(s,2)? a.trait:b.trait;
    pool.splice(pool.indexOf(familyTrait),1);
    return [27,24,21].map((age,i)=>{
      const trait = i===inherited ? familyTrait : draw(s,pool);
      return person(s,roll(s,2),age,trait,4,{
        skin:roll(s,2)?a.skin:b.skin,hair:roll(s,3)?(roll(s,2)?a.hair:b.hair):roll(s,6),
        claim:[79,64,53][i]+roll(s,i===0?7:13), rank:i
      });
    });
  }
  function create(seed=ORIGINAL) {
    const s={initial:seed, seed, used:[], count:0, turn:0, phase:0, meters:[64,57,61], relations:[0,0,0,0],
      logs:[], appointed:null, houses:[], policies:[0,0,0], usurpations:0, ending:null};
    const canon=seed===ORIGINAL;
    s.parents=[person(s,1,63,5,4,canon?{name:'Orven',hair:4,skin:0,cut:2}:{}),
      person(s,0,58,8,2,canon?{name:'Senna',hair:5,skin:2,cut:1}:{})];
    s.children=canon?[
      person(s,0,28,0,4,{name:'Aveline',claim:86,rank:0,hair:1,skin:0,cut:0}),
      person(s,1,25,1,4,{name:'Cassian',claim:72,rank:1,hair:0,skin:2,cut:1}),
      person(s,0,21,2,4,{name:'Ysra',claim:59,rank:2,hair:2,skin:2,cut:2})
    ]:heirs(s,...s.parents);
    s.incidentBag=[];
    return s;
  }
  function year(s) { return START + 30*s.turn + [0,1,29][s.phase]; }
  const monarch = p=>(p.sex?'King ':'Queen ')+p.name;
  const partner = p=>(p.sex?'Prince ':'Lady ')+p.name;
  const relationship = score=>['Feud','Wary','Neutral','Friendly','Allied'][score+2];
  const strongest = people=>[...people].sort((a,b)=>b.claim-a.claim)[0];
  const rivalHouse = (s,spouse)=>s.suitors.filter(x=>x.id!==spouse.id)
    .sort((a,b)=>s.relations[a.house]-s.relations[b.house])[0].house;
  const actNames = ['Succession','Marriage','Diplomacy'];
  const floors = [
    {title:'The crown in pieces',mark:'unity',story:'The last council snaps the crown into twelve rings. Every valley takes a ring and declares itself free.'},
    {title:'The merchants’ republic',mark:'coin',story:'The vault is empty. The trading guilds buy the palace keys and elect a first consul on the palace steps.'},
    {title:'The fall of Ashkeep',mark:'tower',story:'The watch leaves its posts. A foreign banner flies over the keep, and the royal line slips away by river.'}
  ];
  function fate(s) {
    const weak=s.meters.indexOf(0);
    if(weak!==-1) return {...floors[weak],failed:true};
    if(s.turn!==REIGNS) return null;
    const fav=s.policies.indexOf(Math.max(...s.policies));
    if(s.relations.filter(n=>n>0).length>=3 && s.meters[0]>=45)
      return {title:'The fourfold peace',mark:'leaf',story:'Four houses bind themselves to one law. Their children will settle disputes across a table for a hundred years.'};
    if(Math.min(...s.meters)>=40)
      return {title:'The gilded age',mark:'sun',story:'Bridges, libraries and orchards carry your name. The last sovereign sets the crown upon a ploughshare in a city at peace.'};
    if(s.usurpations>=9) return {title:'A throne by election',mark:'scale',story:'The youngest branches have worn the crown so often that the court abolishes birthright. Every heir must now win a vote.'};
    return [
      {title:'A common crown',mark:'unity',story:'Every district sends a voice to Ashkeep. The royal line endures as the keeper of a charter shared by all.'},
      {title:'The salt empire',mark:'ship',story:'A silver road runs from Ashkeep to a thousand ports. Across the strait, the royal seal is worth its weight in gold.'},
      {title:'The iron dynasty',mark:'tower',story:'A hundred keeps blaze with beacon fires. Your descendants rule from the saddle and carry the border to the sea.'}
    ][fav];
  }
  function choices(s) {
    if(s.ending) return [];
    if(s.phase===0) return s.children.map((p,i)=>{
      const trait=traits[p.trait];
      const delta=[...trait.delta];
      const valid=s.appointed===p.id;
      const rival=strongest(s.children.filter(c=>c!==p));
      const mandate=valid?6:(s.appointed?-4:0);
      const support=Math.round((p.claim-70)/5);
      delta[0]+=support+mandate;
      return {p,title:`Crown ${p.name}`,text:trait.plan,delta,
        detail:`${rival.name} will contest the crown with a claim of ${rival.claim}. ${p.name}’s claim ${support===0?'leaves Unity unchanged':support>0?'adds '+support+' Unity':'costs '+Math.abs(support)+' Unity'}.${valid?' The council’s pledge adds 6 more Unity.':s.appointed?' Breaking the council’s pledge costs 4 Unity.':''}`};
    });
    if(s.phase===1) return s.suitors.map(p=>{
      const h=houses[p.house], favor=s.relations[p.house];
      const delta=[[ -5,-8,14 ],[-7,15,-7],[14,-7,-6],[8,6,-11]][p.house].slice();
      delta[h.boon]+=favor*3;
      const foe=houses[rivalHouse(s,p)];
      return {p,title:`Wed ${p.name}`,text:h.pact,delta,
        detail:`House ${h.name} will become ${relationship(clamp(favor+2,-2,2)).toLowerCase()} and send ${h.gift} worth 4 ${pillars[h.boon]} in the next dispute. House ${foe.name} will back ${s.rival.name}.`};
    });
    const ally=houses[s.spouse.house];
    return incidents[s.event].acts.map(([title,text,effects],i)=>{
      const delta=[...effects];
      // The household of the spouse supplies aid. A strong pretender taxes the court.
      delta[ally.boon]+=4;
      delta[(i+1)%3]-=s.pressure;
      const p=s.offspring[i];
      const h=houses[s.backer];
      const outcome=['makes peace with','buys time with','defeats'][i];
      return {p,title,text:`${p.name} ${text}`,delta,
        detail:`${p.name} ${outcome} ${s.rival.name}. House ${h.name} will be ${relationship(clamp(s.relations[s.backer]+1-i,-2,2)).toLowerCase()}. ${ally.name} sends 4 ${pillars[ally.boon]}. The rebellion costs ${s.pressure} ${pillars[(i+1)%3]}. ${s.turn===REIGNS-1?'This last decree will shape your legacy.':`${p.name} gains 15 claim and the council’s pledge.`}`};
    });
  }
  function shift(s,h,by) { s.relations[h]=clamp(s.relations[h]+by,-2,2); }
  function apply(s,index) {
    const choice=choices(s)[index];
    if(!choice) return;
    const p=choice.p, date=year(s);
    const previous=s.meters.slice();
    s.meters=s.meters.map((x,i)=>clamp(x+choice.delta[i]));
    const entry={year:date,phase:s.phase,title:choice.title,
      delta:s.meters.map((x,i)=>x-previous[i]),before:previous,after:s.meters.slice()};
    if(s.phase===0) {
      s.ruler=p;
      s.rival=strongest(s.children.filter(c=>c.id!==p.id));
      if(p.rank!==0) s.usurpations++;
      entry.story=`${monarch(p)} takes the crown. ${s.rival.name} presses a rival claim of ${s.rival.claim}.`;
      entry.parents=s.parents;
      entry.children=s.children;
      entry.chosen=p;
      const eligible=[0,1,2,3].filter(h=>h!==s.parents[1].house);
      s.suitors=eligible.map(h=>person(s,1-p.sex,20+roll(s,10),[1,2,0,3][h],h));
      s.appointed=null;
    } else if(s.phase===1) {
      s.spouse=p;
      s.houses.push(p.house);
      shift(s,p.house,2);
      s.backer=rivalHouse(s,p);
      shift(s,s.backer,-1);
      const ally=houses[p.house], foe=houses[s.backer];
      s.offspring=heirs(s,s.ruler,p);
      if(!s.incidentBag.length) s.incidentBag=incidents.map((_,i)=>i);
      s.event=draw(s,s.incidentBag);
      s.pressure=clamp(Math.round((s.rival.claim-56)/6)-s.relations[s.backer]+Math.floor(s.turn/4),1,11);
      entry.story=`${s.ruler.name} weds ${p.name} of ${ally.name}. House ${foe.name} turns to ${s.rival.name}.`;
      entry.spouse=p;
    } else {
      s.policies[index]++;
      s.appointed=p.id;
      const h=houses[s.backer];
      shift(s,s.backer,[1,0,-1][index]);
      entry.story=`${p.name} ${incidents[s.event].acts[index][1]} House ${h.name} is ${relationship(s.relations[s.backer]).toLowerCase()}.`;
      entry.deed=`${p.name} ${incidents[s.event].acts[index][1]}`;
      entry.event=incidents[s.event].title;
      entry.heir=p.name;
    }
    s.logs.push(entry);
    if(!s.meters.includes(0)) {
      if(s.phase===2) {
        s.turn++;
        s.parents=[{...s.ruler,age:s.ruler.age+30},{...s.spouse,age:s.spouse.age+29}];
        s.children=s.offspring.map(c=>c===p?{...c,claim:c.claim+15}:c);
      }
      s.phase=(s.phase+1)%3;
    }
    s.ending=fate(s);
    return entry;
  }
  return {create,apply,choices,year,REIGNS,START,ORIGINAL,houses,traits,voices,pillars,incidents,monarch,partner,relationship,actNames};
})();

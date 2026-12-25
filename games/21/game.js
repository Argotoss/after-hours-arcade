/* Salt & Silk. The simulation owns the campaign, including the state of its dice. */
(() => {
  'use strict';
  const ports = {
    bell:   {name:'Bellhaven',   x:394,y:371, dx:92,dy:37, export:'fruit', need:'silk', note:'The republic counts its votes in the bell tower. Its embassy buys silk for every new flag.'},
    salt:   {name:'Saltmere',    x:195,y:174, dx:95,dy:24, export:'salt', need:'iron', note:'Mills comb white salt from the tidal pans. Their gears eat iron.'},
    jade:   {name:'Jade Reach',  x:558,y:123, dx:91,dy:14, export:'silk', need:'pearl', note:'The weavers sew real pearls into the eyes of their ceremonial birds.'},
    cinder: {name:'Cinder Quay', x:829,y:288, dx:-96,dy:23,export:'iron', need:'fruit', note:'Beneath the smoking peak, the foundry pays handsomely for fresh citrus.'},
    rose:   {name:'Rosethorn',   x:183,y:571, dx:94,dy:9, export:'spice',need:'salt', note:'Garden terraces spill into the sea. The pepper guild packs its harvest in salt.'},
    veil:   {name:'Port Veil',   x:693,y:586, dx:100,dy:2,export:'pearl',need:'spice', note:'By day the divers gather pearls. By night the lighthouse auctions letters without seals.'}
  };
  const ids = Object.keys(ports);
  const goods = {
    fruit:{name:'Sun oranges',base:26}, salt:{name:'Sea salt',base:30},
    silk:{name:'Jade silk',base:58}, iron:{name:'Iron bars',base:43},
    spice:{name:'Red spice',base:49}, pearl:{name:'Pearls',base:66}
  };
  const captains = {
    ada:{name:'Ada Flint',ship:'Kestrel',type:'cutter',cap:4,cost:0,trait:'Envoy',desc:'+1 extra renown for each sealed letter delivered.',line:'Give me a headwind. Anyone can sail with the tide.'},
    orin:{name:'Orin Bale',ship:'Resolute',type:'galleon',cap:7,cost:550,trait:'Shipwright',desc:'Half damage at sea. Carries seven lots of cargo.',line:'The sea gets her share. I only bargain over how much.'},
    lin:{name:'Lin Yue',ship:'Petrel',type:'brig',cap:5,cost:395,trait:'Navigator',desc:'Press sail without the extra storm risk.',line:'Stars are the only map nobody has forged.'},
    noor:{name:'Noor Saye',ship:'Jackdaw',type:'cutter',cap:4,cost:330,trait:'Smuggler',desc:'+35 ducats on secrets. Keeps them dry in a storm.',line:'There are two manifests. Which one would you like?'}
  };
  const works = {
    charts:{name:'Signal towers',cost:190,icon:'eye',desc:'Gain 1 intel every third turn. See the next market in advance.'},
    ice:{name:'Ice houses',cost:140,icon:'box',desc:'Oranges keep for five turns. Delayed fresh charters retain full value.'},
    yards:{name:'Dry docks',cost:215,icon:'hammer',desc:'Restore 12 hull each time one of your ships reaches port.'},
    posts:{name:'Packet office',cost:235,icon:'mail',desc:'Sealed letters earn 25 extra ducats and a second point of port favor.'}
  };
  // Each leg takes a fortnight. Bend is the offset of a quadratic control point.
  const lanes = [
    ['salt','jade',-48],['jade','cinder',-66],['cinder','veil',-70],['veil','rose',-92],['rose','salt',-107],
    ['bell','salt',-47],['bell','jade',-43],['bell','cinder',38],['bell','veil',-38],['bell','rose',-25]
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function point(index,t){
    const [a,b,bend]=lanes[index], p=ports[a], q=ports[b];
    const x=q.x-p.x,y=q.y-p.y,k=2*t*(1-t)*bend/Math.hypot(x,y);
    return [p.x+t*x-k*y,p.y+t*y+k*x];
  }
  const lane=(a,b)=>lanes.findIndex(l=>l.includes(a)&&l.includes(b));
  const links=id=>ids.filter(p=>p!==id && lane(id,p)>=0);
  function number(seed,...keys){
    let h=seed>>>0;
    for(const c of keys.join(':')) h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
    h=Math.imul(h^(h>>>16),0x7feb352d); h=Math.imul(h^(h>>>15),0x846ca68b);
    return ((h^(h>>>16))>>>0)/4294967296;
  }
  function random(s){ s.dice=(Math.imul(s.dice,1664525)+1013904223)>>>0;return s.dice/4294967296; }
  const maxTurn=18;
  const season=t=>['Spring','Summer','Autumn','Winter'][Math.min(3,Math.floor((t-1)/5))];
  const createShip=(id,port='bell')=>({id,port,hull:100,cargo:[],voyage:null,jobs:0});
  function create(seed=Math.floor(Math.random()*4294967296)){
    return {version:1,seed,dice:seed,turn:1,gold:480,renown:12,intel:2,favor:Object.fromEntries(ids.map(id=>[id,id==='bell'?1:0])),
      flags:{},seen:[],delivered:0,secrets:0,traded:0,earned:0,storms:0,ships:[createShip('ada')],works:{},taken:[],boughtIntel:false,patron:false,
      rival:'cinder',lastRival:'jade',news:null,letters:[],log:[{turn:1,title:'The sea is open',text:'Four port seals, 70 renown, a fortune of 2,400 ducats or a network of secrets can carry the election. You have 18 turns.'}],
      found:[],discovery:null,pending:null,reply:null,done:false,ending:null};
  }
  function entry(s,title,text){
    s.log.unshift({turn:s.turn,title,text});
    if(s.log.length>130)s.log.length=130;
  }
  function effects(s,e){
    s.gold=Math.max(0,s.gold+(e.gold||0));
    s.earned+=Math.max(0,e.gold||0);
    s.renown=clamp(s.renown+(e.renown||0),0,100);
    s.intel=clamp(s.intel+(e.intel||0),0,9);
    for(const [id,n] of Object.entries(e.favor||{}))s.favor[id]=clamp(s.favor[id]+n,-5,5);
    Object.assign(s.flags,e.flags||{});
  }
  const costOK=(s,e)=>s.gold+(e.gold||0)>=0 && s.intel+(e.intel||0)>=0;
  function winds(s,t=s.turn){
    if(t===1)return [2,4];
    const sorted=lanes.map((l,i)=>i).sort((a,b)=>number(s.seed,t,a,'rain')-number(s.seed,t,b,'rain'));
    return sorted.slice(0,t>14?4:t>9?3:2);
  }
  function prices(s,id,g,t=s.turn){
    const p=ports[id],base=goods[g].base;
    const demand=p.export===g?0.59:p.need===g?1.52:1;
    const change=0.85+number(s.seed,t,id,g)*0.30;
    const rival=t===s.turn && id===s.rival && g===p.need;
    const {percent,reason}=window.Monsoon.market(s,id,g,t);
    const market=Math.round(base*demand*change*(rival?0.75:1)*(1+percent/100));
    const spread=clamp(4-s.favor[id],1,9);
    return {buy:market+spread,sell:Math.max(1,market-spread),percent,reason};
  }
  function trade(s,v,g,buy){
    if(!goods[g]||v.voyage||s.done)return;
    const price=prices(s,v.port,g);
    if(buy){
      if(v.cargo.length>=captains[v.id].cap || s.gold<price.buy)return;
      s.gold-=price.buy;v.cargo.push({g,paid:price.buy,turn:s.turn});
    }else{
      const i=v.cargo.findIndex(c=>c.g===g);
      if(i<0)return;
      const lot=v.cargo.splice(i,1)[0];s.gold+=price.sell;s.traded+=price.sell-lot.paid;
    }
  }
  const consignments={
    letter:[
      ['Sealed letters','A roll of court appointments, each tied with the same blue thread. A public delivery wins friends.'],
      ['The tide tables','The pilots need these corrections before the moon turns. Their guild remembers a kindness.'],
      ['Ballot papers','Blank ballots for the quay workers. The old families hoped the paper would run out.'],
      ['A royal pardon','The ink on the pardon has barely set. A hundred stevedores wait at the rail.'],
      ['Letters of credit','The merchant widows have opened a bank. Their first notes travel under your flag.']
    ],
    fruit:[
      ['Sun oranges','Thin-skinned fruit for the winter gardens. A storm delay halves the fee.'],
      ['Orchard crates','The fruit was picked by lantern light. A storm delay halves the fee.'],
      ['Bitter oranges','A distiller needs the peel before it turns. A storm delay halves the fee.'],
      ['Citrus blossoms','A perfumer wants these flowers while they still hold the sun. A storm delay halves the fee.']
    ],
    secret:[
      ['Stolen ledger','A second set of customs books. Bring it through unseen to gain intelligence.'],
      ['The black cipher','A key to the private signals of the red fleet. Water will lift the ink.'],
      ['A false manifest','The master lists twelve bells. The ship carried thirteen. Keep the evidence dry.'],
      ['Whisper book','A book of names sewn into a coat. The courier swears half the names are dead.']
    ]
  };
  function contracts(s,id){
    const first=id==='bell'&&s.turn===1;
    const shuffled=ids.filter(k=>k!==id).sort((a,b)=>number(s.seed,s.turn,id,a)-number(s.seed,s.turn,id,b));
    if(!first && lane(id,shuffled[0])<0){
      const i=shuffled.findIndex(a=>lane(id,a)>=0);
      [shuffled[i],shuffled[0]]=[shuffled[0],shuffled[i]];
    }
    return ['letter','fruit','secret'].map((type,i)=>{
      const to=first?['salt','rose','jade'][i]:shuffled[i];
      const deck=consignments[type],slot=first?0:Math.floor(number(s.seed,s.turn,id,i,'job')*deck.length);
      const [name,desc]=deck[slot];
      const far=lane(id,to)<0;
      const pay=[62,98,86][i]+(far?55:0)+(first?0:Math.floor(number(s.seed,s.turn,id,type)*23))+(to===s.rival?18:0);
      return {id:s.turn+'-'+id+'-'+i,type,name,to,desc,pay,size:[1,2,1][i]};
    }).filter(j=>!s.taken.includes(j.id));
  }
  function reward(s,v,job){
    if(!job)return {};
    const letter=job.type==='letter',secret=job.type==='secret';
    return {gold:job.pay+(secret&&v.id==='noor'?35:0)+(letter&&s.works.posts?25:0),
      renown:letter?(v.id==='ada'?3:2):secret?0:1,intel:secret?1:0,favor:{[job.to]:letter&&s.works.posts?2:1}};
  }
  function route(s,v,to,mode='steady'){
    const from=v.port,weather=winds(s);
    if(from===to||!ports[to])return null;
    const options=lane(from,to)>=0?[[from,to]]:links(from).filter(k=>lane(k,to)>=0).map(k=>[from,k,to]);
    const danger=path=>path.slice(1).map((b,i)=>lane(path[i],b)).filter(k=>weather.includes(k)).length;
    options.sort((a,b)=>danger(a)-danger(b));
    const path=options[0],gales=danger(path),fast=mode==='fast',safe=mode==='safe';
    const risk=safe?0:clamp(7+gales*33+(path.length-2)*5+(fast&&v.id!=='lin'?22:0)+(v.hull<45?14:0),0,90);
    return {from,to,path,mode,risk,gales,duration:fast?1:path.length-1};
  }
  function blocker(s,v,r,job){
    if(s.done||s.pending||v.voyage||!r)return 'Choose a destination';
    if(v.hull<25)return 'Repair hull to 25%';
    if(job && v.cargo.length+job.size>captains[v.id].cap)return 'Make room in the hold';
    if(r.mode==='safe'&&s.intel<1)return 'Requires 1 intel';
    if(s.turn+r.duration-1>maxTurn)return 'Too late for the election';
    return '';
  }
  function depart(s,v,to,mode,jobId){
    const job=contracts(s,v.port).find(j=>j.id===jobId && j.to===to);
    const r=route(s,v,to,mode);
    if(blocker(s,v,r,job)|| (jobId && !job))return false;
    if(job)s.taken.push(job.id);
    if(mode==='safe')s.intel--;
    v.voyage={...r,job:job||null,left:r.duration,hit:false,started:s.turn};
    entry(s,captains[v.id].ship+' set sail',ports[r.from].name+' to '+ports[to].name+' · '+(job?job.name:'Independent passage')+' · '+r.duration+' turn'+(r.duration===1?'':'s')+'.');
    return true;
  }
  function sail(s,v){
    const a=v.voyage,name=captains[v.id].ship;
    if(!a)return;
    if(a.current&&!a.hit)window.Monsoon.intercept(s,v);
    if(a.left===a.duration && !a.hit && random(s)*100<a.risk){
      a.hit=true;s.storms++;
      const damage=Math.ceil((20+Math.floor(random(s)*16))*(v.id==='orin'?0.5:1));
      v.hull=Math.max(1,v.hull-damage);
      entry(s,name+' in a squall','Lost '+damage+' hull and one turn sheltering under a headland. '+(a.job?.type==='fruit'&&!s.works.ice?'The fruit is bruised.':'The crew is safe.'));
      return;
    }
    a.left--;
    v.hull=Math.max(1,v.hull-(v.id==='orin'?2:4));
    if(a.left>0){entry(s,name+' passed '+ports[a.path[1]].name,'One more turn to '+ports[a.to].name+'.');return;}
    v.port=a.to;v.voyage=null;
    if(s.works.yards)v.hull=Math.min(100,v.hull+12);
    let note='Ready to trade.';
    if(a.job){
      const e=reward(s,v,a.job),wet=a.hit&&a.job.type==='secret'&&v.id!=='noor';
      if(a.hit&&a.job.type==='fruit'&&!s.works.ice)e.gold=Math.floor(e.gold/2);
      if(wet){e.intel=0;e.renown=-2;}
      if(a.job.type==='secret'&&!wet)s.secrets++;
      effects(s,e);s.delivered++;v.jobs++;
      note=a.job.name+' · +'+e.gold+' ducats'+(e.renown?' · '+(e.renown>0?'+':'')+e.renown+' renown':'')+(e.intel?' · +1 intel':'')+' · +'+e.favor[a.to]+' favor.'+(wet?' Rain revealed the secret.':'');
    }
    entry(s,name+' reached '+ports[a.to].name,note);
    if(a.current)window.Monsoon.settle(s,v,a);
  }
  function repair(s,v,free=false){
    if(v.voyage||v.hull===100)return;
    if(free&&v.hull<25){v.hull=35;effects(s,{renown:-3});entry(s,'A public rescue','Guild carpenters patched the hull to 35% for 3 renown.');}
    else if(!free&&s.gold>=100-v.hull){s.gold-=100-v.hull;v.hull=100;}
  }
  function invest(s,key,v){
    if(works[key]&&!s.works[key]&&s.gold>=works[key].cost){
      s.works[key]=true;s.gold-=works[key].cost;entry(s,works[key].name+' opened',works[key].desc);
    }else if(key==='intel'&&!s.boughtIntel&&s.gold>=40&&s.intel<9){
      s.boughtIntel=true;effects(s,{intel:2,gold:-40});
    }else if(key==='patron'&&!v.voyage&&!s.patron&&s.gold>=85&&s.favor[v.port]<5){
      s.patron=true;effects(s,{gold:-85,favor:{[v.port]:1},renown:1});entry(s,'The quay fund',ports[v.port].name+' gained a public pier. +1 favor and +1 renown.');
    }
  }
  function hire(s,id){
    const c=captains[id];
    if(!c||s.ships.length>=3||s.gold<c.cost||s.ships.some(v=>v.id===id))return false;
    s.gold-=c.cost;s.ships.push(createShip(id));
    entry(s,'A new flag over Bellhaven',c.name+' joins your house aboard the '+c.ship+'.');return true;
  }
  function next(s){
    if(s.pending||s.reply||s.done)return;
    s.discovery=null;
    s.ships.forEach(v=>sail(s,v));
    if(s.turn===maxTurn){
      for(const v of s.ships)if(v.voyage?.current)window.Monsoon.settle(s,v,v.voyage,true);
      s.done=true;entry(s,'The bells ring','The Assembly closes the docks. Ships still at sea miss the count.');return;
    }
    s.turn++; s.taken=[];s.boughtIntel=false;s.patron=false;
    for(const v of s.ships){
      const before=v.cargo.length;
      v.cargo=v.cargo.filter(c=>c.g!=='fruit'||s.turn-c.turn<(s.works.ice?5:3));
      const lost=before-v.cargo.length;
      if(lost)entry(s,'Oranges spoiled',captains[v.id].ship+' lost '+lost+' lot'+(lost===1?'':'s')+' of oranges.');
    }
    if(s.works.charts&&s.turn%3===0)effects(s,{intel:1});
    s.lastRival=s.rival;
    const nears=links(s.rival);s.rival=nears[Math.floor(random(s)*nears.length)];
    if(s.turn%4===0&&s.favor[s.rival]>0){
      effects(s,{favor:{[s.rival]:-1}});entry(s,'A rival calls in a debt','The red fleet drew one supporter away in '+ports[s.rival].name+'. −1 favor.');
    }
    if([3,7,11,15,17].includes(s.turn)&&window.SilkDiscoveries){
      const event=window.SilkDiscoveries.draw(s,()=>random(s));
      if(event){s.discovery={...event,discovery:true};s.found.push(event.id);}
    }
    if(s.turn%2===0&&window.SilkLetters){
      const letter=window.SilkLetters.draw(s,()=>random(s));
      if(letter){s.pending=letter;s.seen.push(letter.id);}
    }
  }
  function answer(s,index,discovery=false){
    const msg=discovery?s.discovery:s.pending,c=msg?.choices[index];
    if(!c||!costOK(s,c.effects||{}))return;
    effects(s,c.effects||{});s.letters.unshift({...msg,choice:index,turn:s.turn});
    entry(s,msg.title,c.label+' — '+c.reply);
    s.reply={title:msg.title,from:msg.from,reply:c.reply,effects:c.effects||{},discovery:!!msg.discovery};
    if(discovery)s.discovery=null;else s.pending=null;
  }
  const seals=s=>ids.filter(k=>s.favor[k]>=3).length;
  function charters(s){
    return [
      {id:'league',name:'League of Free Ports',icon:'anchor',value:seals(s),target:4,unit:'port seals',desc:'Gain 3 favor in each of four ports.',ending:'At noon the six chains across the harbours drop together. No lord can tax the open water again. Your house keeps one key to the council chamber. The others belong to the quays.'},
      {id:'commons',name:'The Commons',icon:'seal',value:s.renown,target:70,unit:'renown',desc:'Win the public through letters and civic gifts.',ending:'Every worker who can tie a bowline now has a vote. On the first morning of open council the hall fills so quickly that the debate moves down to the beach.'},
      {id:'bank',name:'The Golden Exchange',icon:'coin',value:s.gold,target:2400,unit:'ducats',desc:'Hold the treasury in cash when the bells ring.',ending:'Your ducats buy out the city debt. In return, the republic strikes a single coin for all six ports. Even a fisher with one boat may buy a share in next year’s fleet.'},
      {id:'night',name:'The Night Cabinet',icon:'eye',value:s.secrets,target:6,unit:'dry secrets',desc:'Deliver six secrets intact and retain 6 intel.',extra:s.intel>=6,ending:'At sunset the delegates turn over their ballots. Each finds a private indiscretion in a familiar hand. By moonrise your pilots govern the straits from a room behind the chandlery.'}
    ].map(c=>({...c,open:c.value>=c.target&&c.extra!==false}));
  }
  const defeat={id:'defeat',name:'The Red Fleet Prevails',ending:'The rival house rings the bell first. Your ledger is returned with its ribbon cut. In the back, someone has slipped a tide table for next spring.'};
  function elect(s,id){
    const choices=charters(s).filter(c=>c.open);
    const pick=choices.length?choices.find(c=>c.id===id):defeat;
    if(s.done&&pick&&!s.ending)s.ending=pick.id;
  }
  window.Sea={ports,ids,goods,captains,works,lanes,point,lane,links,clamp,number,season,maxTurn,create,entry,winds,prices,trade,
    contracts,reward,route,blocker,depart,repair,invest,hire,next,answer,seals,charters,defeat,elect,costOK};
})();

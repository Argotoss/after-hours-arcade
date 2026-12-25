// The Away End — the league, the club and the people around it.
const Football = (() => {
  'use strict';
  const clubs = [
    ['Rookfield FC','efac25','142338'], ['Millbrook AFC','5fceee','163f60'],
    ['Ashford Vale','f46654','831f35'], ['Briar Athletic','8cd899','16544c'],
    ['Eastmere','cbb0ff','573a89'], ['Foundry Town','ff9755','63314a'],
    ['Kingswell','f9f0cf','416dae'], ['Port Albion','67d7c8','184865'],
    ['Thornbury','e95974','561f39'], ['Saltwick City','ffe072','21616c'],
    ['Heather Rovers','cd8fd6','502761'], ['Crosshill','fb7052','312438'],
    ['West Docks','a4cdec','2a5089'], ['Dale County','fbdfb3','985947'],
    ['Canal Athletic','5ae3ac','184049'], ['Redwick','ff7568','911d2f'],
    ['Brasshaven','ffcf71','873a2d'], ['Linton Park','68b1fb','133467'],
    ['Fleet Wanderers','b5e0dc','156b78'], ['Saltgate','ffc7ac','a53935'],
    ['High Tor','e4c6ff','65498a'], ['Castle North','97c779','324d35'],
    ['Beacon United','ede6d9','c53644'], ['Glasshouse FC','69c8d3','344571']
  ];
  const leagues = ['County League','Regional League','National League'];
  const grounds = ['Rookery Lane','Lock End','Vale Park','The Thicket','Mere Road','The Furnace','Crown Fields','Anchor Lane','Bramble Bank','Salt Flats','Heather Hill','Cross Street','Crane Yard','Dale Green','Towpath Park','Red Mill','The Pans','Linton Green','Ferry Road','Gate End','High Field','The Keep','Beacon Street','Mint Road'];
  const shapes = ['4-4-2','4-3-3','3-5-2','5-3-2'];
  const tactics = ['Defend','Balanced','Attack'];
  const roles = {G:'Goalkeeper',D:'Defender',M:'Midfielder',F:'Forward'};
  const positions = shape => ['G', ...shape.split('-').flatMap((n,i)=>Array(+n).fill('DMF'[i]))];
  const upgrades = [
    ['Terraces','100 more seats per level. Bigger crowds, bigger gates.',850],
    ['Training pitch','Extra development for players after every fixture.',1100],
    ['Drainage','Protects the pitch in a flood. Better recovery after rain.',650],
    ['Clubhouse','Matchday tea and pies bring in £100 more per home game.',750]
  ];
  const names = ['Ted','Jonny','Isa','Mack','Jules','Rafi','Luca','Alf','Kofi','Dev','Cruz','Idris','Noel','Ivo','Marlo','Ash','Felix','Lou','Ned','Ren','Dani','Vic','Remy','Leon','Theo','Toby','Max','Finn','Ari','Sunny','Yuri','Sam','Albie','Ellis','Billy','Bo','Coby','Jamie','Neo','Santi'];
  const surnames = ['Sykes','Dove','Tanner','Clarke','Baird','Nouri','Marsh','Holt','Knox','Silva','Gray','Wyatt','Aziz','Vale','Burke','King','Moss','Costa','Heath','Green','Finch','Sloan','Hart','Vega','Khan','Reed','Bell','Hughes','Singh','Dunn','Pike','Ishii','Kerr','Stone','Rocha','Law','Bellamy','Rowe','Reyes','Webb'];
  const roster = [
    ['G','Sid Mercer',30,54],['D','Leon Webb',24,51],['D','Eli Shaw',32,55],['D','Tariq Dean',28,54],['D','Rory Page',19,48],
    ['M','Kai Birch',21,50],['M','Nico Reed',26,57],['M','Otis Cole',31,52],['M','Luis Vega',22,51],
    ['F','Danny Moss',25,62],['F','Ellis Khan',20,54],['G','Jay Lake',18,45],['D','Beau Field',23,46],
    ['M','Sam Park',27,48],['F','Pip Bell',17,46],['D','Len Rose',20,47],['M','Kit Brown',22,46]
  ];
  const clamp = (x,lo=0,hi=100) => Math.min(hi,Math.max(lo,x));
  function rand(s){
    s.seed = (1664525*s.seed + 1013904223) >>> 0;
    return s.seed/4294967296;
  }
  const int = (s,n)=>Math.floor(rand(s)*n);
  const pick = (s,a)=>a[int(s,a.length)];
  const capacity = s=>350+s.ground[0]*100;
  const price = (s,id)=>upgrades[id][2]*(1+s.ground[id]);
  const power = (s,id)=>id===0 ? strength(s) : s.ratings[id];
  const wage = r=>Math.max(14,Math.round((r-35)*1.8));
  const value = p=>Math.max(160,(p.rating-36)*38 + (26-p.age)*12);
  function player(s,role,name,age,rating){
    const id=++s.uid;
    return {id,role,name,age,rating,wage:wage(rating),potential:clamp(rating+Math.max(0,30-age)+int(s,6),rating,94),xp:0,fit:100,face:id,apps:0,goals:0,out:0};
  }
  function recruit(s,role,bonus=0){
    let name;
    do {name=pick(s,names)+' '+pick(s,surnames)} while (s.players.some(p=>p.name===name) || s.market.some(p=>p.name===name));
    const p=player(s,role||pick(s,'DDMMFFG'),name,17+int(s,14),46+s.div*9+int(s,14)+bonus);
    p.fee=value(p)+120;
    return p;
  }
  function refreshMarket(s){
    s.market=[];
    for (const role of 'DMFG') s.market.push(recruit(s,role));
  }
  function newGame(seed=81294){
    const s={version:1,seed,uid:0,season:1,week:0,div:0,money:3200,fans:268,morale:74,ticket:5,ground:[0,0,0,0],shape:'4-4-2',tactic:1,
      players:[],market:[],scouted:false,groups:[0,1,2].map(d=>Array.from({length:8},(_,i)=>d*8+i)),
      ratings:clubs.map((_,i)=>49+Math.floor(i/8)*9+(i*5%9)),log:[],history:[],records:[],ledger:[],match:null,summary:null,
      rain:false,boost:0,decision:false,story:null,results:[],fanName:'Pip',fanPath:0,career:{w:0,d:0,l:0,gf:0,ga:0,crowd:0,champions:0}};
    s.players=roster.map(a=>player(s,...a));
    refreshMarket(s); startSeason(s); return s;
  }
  function record(s,title,text){
    s.log.unshift({season:s.season,week:s.week+1,title,text});
    s.log.length=Math.min(120,s.log.length);
  }
  function cash(s,amount,why){
    s.money+=amount;
    s.ledger.unshift({season:s.season,week:s.week+1,amount,why});
    if (s.ledger.length>56) s.ledger.pop();
  }
  function startSeason(s){
    s.week=0;s.scorers={};
    s.table=clubs.map((c,id)=>({id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,form:[]}));
    s.results=[];s.summary=null;s.match=null;
    s.scouted=false;s.decision=false;s.rain=false;
    record(s,'The gates swing open',leagues[s.div]+' · Season '+s.season+'. '+(s.div===2?'Go for the title.':'Finish in the top two to go up.'));
    prepare(s);
  }
  function standings(s,d=s.div){
    return s.groups[d].map(id=>s.table[id]).sort((a,b)=>b.pts-a.pts || (b.gf-b.ga)-(a.gf-a.ga) || b.gf-a.gf || a.id-b.id);
  }
  const rank = s=>standings(s).findIndex(t=>t.id===0)+1;
  function fixtures(s,week=s.week,d=s.div){
    const ids=[...s.groups[d]]; [ids[1],ids[7]]=[ids[7],ids[1]];
    for(let i=0;i<week%7;i++) ids.splice(1,0,ids.pop());
    const games=[];
    for(let i=0;i<4;i++){
      const pair=[ids[i],ids[7-i]];
      if ((i+week%7+Math.floor(week/7))%2) pair.reverse();
      games.push(pair);
    }
    return games;
  }
  function fixture(s,w=s.week){
    const [home,away]=fixtures(s,w).find(p=>p.includes(0));
    return {home,away,opp:home||away,atHome:home===0};
  }
  const wages = s=>s.players.reduce((n,p)=>n+p.wage,0);
  const effectiveness = (p,role)=>p.out ? 0 : (p.rating - (role===p.role?0:role==='G'||p.role==='G'?31:9))*(.55+.45*p.fit/100);
  function strength(s){
    return Math.round(positions(s.shape).reduce((sum,r,i)=>sum+effectiveness(s.players[i],r),0)/11);
  }
  function swap(s,i,j){[s.players[i],s.players[j]]=[s.players[j],s.players[i]];}
  function arrange(players,shape){
    const pool=[...players], slots=positions(shape);
    const xi=slots.map(r=>{
      const best=pool.filter(p=>p.role===r&&!p.out).sort((a,b)=>effectiveness(b,r)-effectiveness(a,r))[0];
      if(best) pool.splice(pool.indexOf(best),1);
      return best;
    });
    xi.forEach((p,i)=>{
      if(!p){
        pool.sort((a,b)=>effectiveness(b,slots[i])-effectiveness(a,slots[i]));
        xi[i]=pool.shift();
      }
    });
    return xi.concat(pool);
  }
  function bestXI(s){
    if(!s.match)s.players=arrange(s.players,s.shape);
  }
  function reshape(s,shape){
    const m=s.match;
    if(!m||m.step>=8||!shapes.includes(shape)||shape===s.shape)return false;
    s.shape=shape;
    // Keep every player on the pitch. The bench and substitute count do not move.
    s.players=arrange(s.players.slice(0,11),shape).concat(s.players.slice(11));
    return true;
  }
  function transfer(s,id,buy){
    const list=buy?s.market:s.players;
    const i=list.findIndex(p=>p.id===id),p=list[i];
    if(!p||s.match||s.summary) return false;
    if(buy){
      if(s.money<p.fee||s.players.length>=23) return false;
      cash(s,-p.fee,'Signed '+p.name);
      s.players.push(p);
    }else{
      if(!canSell(s,p)) return false;
      if(typeof Bonds!=='undefined')Bonds.leave(s,p);
      cash(s,Math.round(value(p)*.65),'Sold '+p.name);
    }
    list.splice(i,1);
    record(s,buy?'A new face':'A last lap',p.name+(buy?' signs for Rookfield.':' leaves after '+p.apps+' appearances and '+p.goals+' goals.'));
    if(!buy) bestXI(s);
    return true;
  }
  function canSell(s,p){
    return !(s.bonds?.plan==='promise'&&s.bonds.pair.includes(p.id)) && s.players.length>14 && s.players.filter(q=>q.role===p.role&&!q.out).length>({G:1,D:3,M:3,F:2})[p.role] && !p.out && !(s.story?.key==='shift' && p.id===s.story.player);
  }
  function scout(s,role){
    if(s.scouted||s.money<150||!roles[role]||s.match||s.summary) return false;
    s.scouted=true;cash(s,-150,'Scouting trip');
    s.market.unshift(recruit(s,role,4));
    return true;
  }
  function build(s,id){
    if(s.ground[id]>=3||s.money<price(s,id)||s.match||s.summary)return false;
    cash(s,-price(s,id),upgrades[id][0]);
    s.ground[id]++;
    record(s,upgrades[id][0]+' · Level '+s.ground[id],['Another hundred places on the concrete steps.','The cones are out before breakfast.','The ground crew take their first dry lunch.','Someone’s already burnt the first pie.'][id]);
    return true;
  }
  function prepare(s){
    s.boost=0;s.scouted=false;s.decision=false;
    s.rain=s.week===4||int(s,6)===0;
    if(s.week%3===0 && s.week) refreshMarket(s);
    s.story=story(s);if(typeof Press!=='undefined')Press.prepare(s);
    if(s.players.slice(0,11).some(p=>p.out)) bestXI(s);
  }
  function story(s){
    const f=s.players.filter(p=>p.role==='F'&&!p.out).sort((a,b)=>b.rating-a.rating)[0]||s.players[9];
    const shift={key:'shift',player:f.id,face:f.face,who:f.name+' · '+roles[f.role],title:'The Saturday shift',text:'“Boss, the bakery’s short again. They’ve put me on the early shift. If I can find cover I’ll make kick-off.”',a:['Pay for cover','−£120 · available to play'],b:['Let him work','Misses Saturday · +5 morale']};
    const age=s.season+7;
    const fan={key:'fan',face:73,who:'Pip · Age '+age,title:age<12?'A better view':age<16?'A voice on the terraces':age<18?'Behind the turnstile':'All grown up',
      text:age<12?'“I stand on two milk crates next to Dad. Could we put a step in so the little ones can see over the wall?”':age<16?'“I kept every programme since I was eight. Can I have the back page for my drawings of the away grounds?”':age<18?'“I’m too tall for the step now. Could I help with the gate after school? I know everyone by scarf.”':'“My first match was on two milk crates. Now I’ve got my coaching badge. Can I run a kids’ session at the Lane?”',
      a:[age<12?'Build the step':age<16?'Print the drawings':age<18?'Offer a job':'Start a youth session','−£180 · +32 fans'],
      b:['Invite Pip to training','+5 morale · +8 fans']};
    const growing = {
      9:['On the step','“Everyone can see the game now, except my friend in the chair. Can we take the two old doors off the shed and build a ramp?”','Build a ramp'],
      10:['The shirt that shrank','“My shirt’s too small. Dad says it’s me that got big. Can we start a box for swapping old shirts?”','Set up the swap'],
      11:['Eleven names','“I can say the whole team without looking. Could we put their names above the pegs in the dressing room?”','Paint the names'],
      13:['Ink on my elbows','“I sold all forty copies of my fanzine. The machine at school broke on the last one. Any chance of a little printer?”','Buy the printer'],
      14:['The away end','“I’ve drawn a map for every bus stop between here and the far grounds. Could we print it on the backs of the tickets?”','Print the routes'],
      15:['On the air','“I can do commentary for the fans who can’t make the stairs. The hospital has a radio link they’ll let us borrow.”','Wire up the press box'],
      17:['The first badge','“The juniors have asked me to help on Sundays. A coaching course costs nearly a year of pocket money.”','Fund the course'],
      19:['Small boots','“The youngest group made a goal out of jumpers, just like we did. I want to get them a pair of real nets.”','Buy the nets'],
      20:['A first away day','“Twelve youngsters, two parents, one van. My first trip as a coach. The kids have packed scarves for everyone.”','Fund the trip']
    };
    if(growing[age]) [fan.title,fan.text,fan.a[0]]=growing[age];
    if(age>20){
      [fan.title,fan.text,fan.a[0]]=[
        ['A seat by the wall','“My dad used to stand for the full ninety minutes. Now he needs a rest at half-time. Could we fit a bench by the step?”','Fit a bench'],
        ['A coach for every street','“We’ve got more kids than coaches now. I’ve lined up three parents willing to learn on their lunch breaks.”','Train volunteers'],
        ['Next in line','“The kids want to run the gate for charity. They’ve already made rosettes with our bird on them.”','Sponsor the day']
      ][age%3];
      fan.b[0]='Run an open session';
    }
    const flood={key:'flood',face:52,who:'Mo · Groundskeeper',title:'Water over the touchline',text:'“The beck’s come through the gate. There’s a duck in the six-yard box. We can hire a pump or get everyone down here with buckets.”',a:['Hire the pump','−£350 · +4 morale'],b:['Call the volunteers','+20 fans · XI lose 14 fitness']};
    const community=[
      ['supper',47,'June · Supporters’ trust','Pie money','“We sold every pie before half-time. The tin’s got £240 in it. Put it towards wages, or shall we lay on the coach to the next away game?”','Bank it','+£240','Book the coach','+22 fans · +4 morale'],
      ['paint',21,'Sol · Mural artist','A wall for the Rooks','“The old mill’s coming down. I can save the sign and paint a mural by the gate. Or we could sell the iron letters to the pub.”','Save the sign','−£150 · +26 fans','Sell the letters','+£180 · −3 morale'],
      ['training',7,'Nico · Club captain','Under the lights','“Five of the lads worked nights. Do we stay for corners or let them get some sleep before Saturday?”','One more drill','+5 match strength · XI lose 9 fitness','Early finish','Squad gains 14 fitness'],
      ['radio',67,'Jo · Lane FM','Live from the tea hut','“We can put the game on local radio. The wiring’s a bit dodgy so we’d need to run an extension from the social club.”','Go on air','−£100 · +24 fans','Run a raffle instead','+£140'],
      ['loan',43,'Bea · Treasurer','A local sponsor','“The chippy will pay to put their name on the shirts for a week. Or we can keep the front free for the food bank.”','Take the deal','+£310','Back the food bank','+18 fans · +6 morale'],
      ['derby',6,'Rafi · Supporters’ trust','The long way round','“The bridge is shut, but the old ferry will take a hundred of us across singing. Can the club chip in?”','Pay the fare','−£140 · +4 match strength','Walk with the fans','+12 fans · XI lose 5 fitness'],
      ['boots',15,'Pip Bell · Academy','Worn through','“The kids have outgrown their boots again. Could we set up a swap shop, or get everyone a new pair?”','New boots','−£220 · U23 players gain 1 rating','Swap shop','+14 fans'],
      ['picnic',23,'Mo · Groundskeeper','Last of the summer','“They want a bring-your-own picnic in the centre circle. Could sell tickets or open it up to the whole street.”','Sell tickets','+£230','Open the gates','+22 fans · +3 morale']
    ];
    if(s.week===0 && s.season===1) return shift;
    if(s.week===1) return fan;
    if(s.week===4 && !s.ground[2]) return flood;
    if(s.week===7 && s.season>1 && s.div===0) return shift;
    if(![0,2,4,6,8,10,12,13].includes(s.week)) return null;
    const [key,face,who,title,text,a,ae,b,be]=community[([0,2,4,6,8,10,12,13].indexOf(s.week)+s.season+5)%community.length];
    return {key,face,who,title,text,a:[a,ae],b:[b,be]};
  }
  function choose(s,a){
    const e=s.story;
    if(!e) return false;
    const delta=amount=>cash(s,amount,e.title);
    const fit=(n,all=false)=>s.players.slice(0,all?s.players.length:11).forEach(p=>p.fit=clamp(p.fit+n,30));
    const cost=(a?e.a:e.b)[1].match(/−£(\d+)/);
    if(cost&&s.money<+cost[1])return false;
    if(e.key.startsWith('press-')) Press.choose(s,a);
    switch(e.key){
      case 'shift': if(a)delta(-120);else{s.players.find(p=>p.id===e.player).out=1;s.saturdayShift=e.player;s.morale+=5;bestXI(s)}break;
      case 'fan': if(a){delta(-180);s.fans+=32;s.fanPath++}else{s.fans+=8;s.morale+=5}break;
      case 'flood': if(a){delta(-350);s.morale+=4}else{s.fans+=20;fit(-14)}break;
      case 'supper': if(a)delta(240);else{s.fans+=22;s.morale+=4}break;
      case 'paint': if(a){delta(-150);s.fans+=26}else{delta(180);s.morale-=3}break;
      case 'training': if(a){s.boost=5;fit(-9)}else fit(14,true);break;
      case 'radio': if(a){delta(-100);s.fans+=24}else delta(140);break;
      case 'loan': if(a)delta(310);else{s.fans+=18;s.morale+=6}break;
      case 'derby': if(a){delta(-140);s.boost=4}else{fit(-5);s.fans+=12}break;
      case 'boots': if(a){delta(-220);s.players.filter(p=>p.age<23).forEach(p=>p.rating=Math.min(p.potential,p.rating+1))}else s.fans+=14;break;
      case 'picnic': if(a)delta(230);else{s.fans+=22;s.morale+=3}break;
    }
    s.morale=clamp(s.morale,15);
    record(s,e.title,e.who+' · '+(a?e.a:e.b).join(' · '));
    s.story=null;s.decision=true;return true;
  }
  function kickoff(s,midweek=null){
    if(s.match||s.summary||(!midweek&&s.story)||s.players.slice(0,11).some(p=>p.out))return false;
    const fx=midweek||fixture(s);
    const crowd=midweek?0:fx.atHome?Math.min(capacity(s),Math.round(s.fans*(.95+rand(s)*.18-(s.ticket-5)*.11-(s.rain&&!s.ground[2]?.13:0)))):190+int(s,145)+s.div*215;
    s.match={...fx,crowd,initialShape:s.shape,changes:[],step:0,minute:0,us:0,them:0,shots:[0,0],events:[],subs:[],played:s.players.slice(0,11).map(p=>p.id),talk:null,bonus:0};
    if(typeof Rival!=='undefined') Rival.kickoff(s,s.match);
    if(typeof Bonds!=='undefined') Bonds.kickoff(s,s.match);
    return true;
  }
  function substitute(s,i,j){
    const m=s.match;
    if(!m||m.step>=8||m.subs.length>=3||i<0||i>10||j<11||!s.players[j]||s.players[j].out||m.played.includes(s.players[j].id))return false;
    m.changes??=[];
    m.changes.push({off:s.players[i].id,on:s.players[j].id,min:m.step===4?45:m.minute});
    m.subs.push(s.players[i].id);m.played.push(s.players[j].id);
    swap(s,i,j);
    if(typeof Bonds!=='undefined') Bonds.strength(s);
    return true;
  }
  function talk(s,n){
    const m=s.match;
    if(!m||m.step!==4||m.talk!==null)return false;
    m.talk=n;
    if(n===0){s.players.slice(0,11).forEach(p=>p.fit=clamp(p.fit+12));}
    if(n===1){m.bonus=m.us<=m.them?6:2;s.morale=clamp(s.morale+2);}
    if(n===2){m.bonus=9;s.players.slice(0,11).forEach(p=>p.fit=clamp(p.fit-8,20));}
    return true;
  }
  function cupEdge(m){
    if(!m.cup||m.step===8)return 0;
    if(m.plan===1&&m.step<3)return 7;
    if(m.plan===2)return m.step>=5?9:-3;
    return 0;
  }
  function finishMove(s,m){
    if(typeof Bonds!=='undefined'){
      Bonds.settle(s,m);
      m.partnership=s.bonds.last;
    }
    if(typeof Rival!=='undefined') Rival.settle(s,m);
  }
  function finishText(s,goal,route){
    const choices=goal?{
      short:[['low',' sweeps the cut-back home!'],['drive',' rolls it beyond the keeper!'],['low',' finds the corner with a first touch!']],
      wide:[['head',' climbs above the full-back and heads in!'],['volley',' volleys home at the far post!'],['low',' slides in on the end of the cross!']],
      direct:[['chip',' lobs the onrushing keeper!'],['low',' runs through and scores!'],['drive',' hammers it just inside the post!']]
    }[route]:[
      ['wide',' bends it just wide.'],['save',' forces a two-handed save.'],
      ['bar',' hits the bar!'],['block',' is denied by a sliding tackle.'],
      ['save',' can’t beat the keeper down low.'],['wide',' finds the side netting.']
    ];
    return pick(s,choices);
  }
  function provider(shape,route,lane,shooter){
    const [backs,mids]=shape.split('-').map(Number);
    const slot=route==='wide'?(lane===0?backs+1:backs+mids)
      :route==='short'?backs+Math.ceil(mids/2):Math.ceil(backs/2);
    return slot===shooter?(slot===backs+1?backs+mids:backs+1):slot;
  }
  function highlight(s){
    const m=s.match;
    if(!m||m.step>=8||m.step===4&&m.talk===null)return false;
    const dice=m.cup?s.cup:s;
    const corner=typeof Corners!=='undefined'&&Corners.due(m)?Corners.resolve(s,m):null;
    const call=corner||(typeof Rival!=='undefined'?Rival.resolve(s,m):null);
    const link=typeof Bonds!=='undefined'?Bonds.strength(s):0;
    const signal=typeof Bonds!=='undefined'?Bonds.signal(s,m):null;
    const pair=signal?.active?signal:null;
    m.pairCall=false;
    if(pair)m.pairUsed=true;
    const edge=m.cup?cupEdge(m):s.boost;
    const flag=typeof CupTown!=='undefined'?CupTown.boost(s,m):0;
    const diff=strength(s)+edge+m.bonus+link+flag+(pair?5:0)+(call?.bonus||0)
      -s.ratings[m.opp]+(m.atHome?3:-2)+(s.morale-65)/6;
    const lean=s.tactic-1;
    const us=corner?!corner.counter:rand(dice)<clamp(.5+diff*.012+(s.shape==='3-5-2'?.035:0),.2,.82);
    const open=(m.cup&&m.plan===0?-.035:0)+(s.shape==='4-3-3'?.04:s.shape==='5-3-2'?-.05:0)+lean*.075;
    const finishChance=clamp(.31+(us?diff:-diff)*.005+open+(us?lean*.02:0),.1,.68);
    const extra=pair&&us!==pair.wall?(us?1:-1)*pair.percentage/100:0;
    const goal=corner&&us?corner.goal:rand(dice)<clamp(finishChance+extra,.025,.86);
    const linkAttack=!!(pair&&us&&!pair.wall);

    // Keep an immutable description of the move so replays outlive transfers and substitutions.
    const route=us?(call?.route||'short'):({'High press':'short','Wing trap':'wide','Low block':'direct'}[call?.rival]||'direct');
    const lane=route==='wide'?(us?call.lane:(m.step%2)*2):route==='short'?1:call?.lane??1;
    const shooter=linkAttack?pair.shooter:corner&&us?corner.shooter:pick(dice,route==='short'?[10,10,9,9,8,7,6,5,4,3]:[10,10,10,9,9,9,8,7,6,2]);
    const feeder=linkAttack?pair.feeder:corner&&us?corner.feeder:provider(us?s.shape:'4-4-2',route,lane,shooter);
    const p=s.players[shooter],by=us?p.name:pick(dice,surnames);
    const [kind,description]=pair?.wall&&!us&&!goal?['block',' is stopped by '+pair.names+'!']:corner&&us&&goal?[
      ['head',' glances the corner past the keeper!'],
      ['volley',' volleys in at the back post!'],
      ['drive',' buries the short corner from the edge of the box!']
    ][corner.index]:finishText(dice,goal,route);
    m.minute=corner?29:[7,18,29,42,51,63,76,88][m.step]+int(dice,3);
    m.shots[us?0:1]++;
    if(goal){
      if(us){
        m.us++;p.goals++;
        if(!m.cup){
          s.scorers??={};
          s.scorers[p.name]=(s.scorers[p.name]||0)+1;
        }
      }else m.them++;
    }
    m.step++;
    const e={us,by,goal,text:(corner?.counter?'On the break, ':'')+by+description,min:m.minute,lane:corner?.lane??lane,route,kind,shooter,feeder,
      corner:corner&&us?corner.index:null,counter:!!corner?.counter,combo:!!(corner?.combo&&us),
      pair:pair?.slots||null,pairTitle:pair?pair.names+' · '+pair.label:'',
      faces:s.players.slice(0,11).map(player=>player.face),plan:m.cup?m.plan:null,
      assist:us?s.players[feeder].name:null,shape:s.shape,tactic:s.tactic,ours:m.us,theirs:m.them,
      rival:call?.rival||'Wing trap',call:call?.route||'short',read:call?.text||'',edge,link,flag,bonus:call?.bonus||0};
    m.events.unshift(e);
    s.players.slice(0,11).forEach((p,i)=>{
      const effort=pair?.slots.includes(i)?6:0;
      const exertion=effort+(p.role==='G'?1:3)+lean*.6+int(dice,2)-(m.cup&&m.plan===0?.55:0);
      p.fit=clamp(p.fit-exertion,20);
    });
    return e;
  }
  function develop(p,points){
    p.xp+=points;
    if(p.xp<100||p.rating>=p.potential)return false;
    p.rating++;p.xp-=100;
    return true;
  }
  function post(s,a,b,x,y){
    for(const [id,g,h] of [[a,x,y],[b,y,x]]){
      const t=s.table[id];t.p++;t.gf+=g;t.ga+=h;
      const result=g>h?'w':g<h?'l':'d';
      t[result]++;t.pts+=result==='w'?3:result==='d'?1:0;
      t.form.push(result);
    }
    return {home:a,away:b,x,y};
  }
  function settle(s){
    const m=s.match;
    if(!m||m.cup||m.step!==8)return false;
    finishMove(s,m);
    const results=[];
    for(let d=0;d<3;d++) for(const [h,a] of fixtures(s,s.week,d)){
      if(!h||!a)results.push(post(s,h,a,h?m.them:m.us,h?m.us:m.them));
      else{
        const chance=clamp(.5+(s.ratings[h]-s.ratings[a])*.015+.04,.25,.75);
        let x=0,y=0;
        for(let j=0;j<8;j++)if(rand(s)<.33){if(rand(s)<chance)x++;else y++}
        results.push(post(s,h,a,x,y));
      }
    }
    s.results.push(results);
    const win=m.us>m.them, draw=m.us===m.them, diff=win?1:draw?0:-1;
    const before=s.money;
    const income=m.atHome?m.crowd*s.ticket+s.ground[3]*100:120+80*s.div;
    cash(s,income,m.atHome?'Gate & concessions':'Away travel grant');
    cash(s,-wages(s),'Squad wages');
    const fans=Math.round((diff*10+5)+int(s,6)-(s.ticket-5)*2);
    s.fans=Math.max(95,s.fans+fans);
    s.morale=clamp(s.morale+diff*6+(draw?1:0),20);
    const growth=[];
    for(const p of s.players){
      const played=m.played.includes(p.id);
      if(played) p.apps++;
      if(p.out)p.out--;
      p.fit=clamp(p.fit+(played?22:35)+(s.rain?s.ground[2]*2:0));
      if(develop(p,(played?15:4)+s.ground[1]*5+(p.age<23?8:0)))growth.push(p.name);
    }
    delete s.saturdayShift;
    const c=s.career;c[win?'w':draw?'d':'l']++;c.gf+=m.us;c.ga+=m.them;
    if(m.atHome)c.crowd=Math.max(c.crowd,m.crowd);
    const title=(m.atHome?'Rookfield FC':clubs[m.opp][0])+' '+(m.atHome?m.us:m.them)+'–'+(m.atHome?m.them:m.us)+' '+(m.atHome?clubs[m.opp][0]:'Rookfield FC');
    record(s,title,m.events.filter(e=>e.goal&&e.us).reverse().map(e=>e.by+' '+e.min+'′').join(', ')||'The Rooks couldn’t find a way through.');
    s.summary={...m,title,growth,change:s.money-before,income,fans,place:rank(s),outcome:win?'Victory':draw?'Draw':'Defeat'};
    s.match=null;return true;
  }
  function finishSeason(s){
    if(!s.summary||s.summary.cup||s.week!==13||s.summary.final)return false;
    const place=rank(s),up=place<=2&&s.div<2,down=place>=7&&s.div>0;
    const prize=(9-place)*200+500*(s.div+1);
    cash(s,prize,'League prize');
    const [best,goals]=Object.entries(s.scorers||{}).sort((a,b)=>b[1]-a[1])[0]||['',0];
    const final={season:s.season,div:s.div,place,prize,up,down,table:standings(s),best,goals,
      title:up?'Promoted!':down?'Relegated':place===1?'National champions!':'Season complete'};
    if(typeof Cup!=='undefined'&&s.cup?.season===s.season)final.cup=Cup.review(s);
    s.history.unshift(final);
    s.summary.final=final;
    if(place===1)s.career.champions++;
    record(s,final.title,leagues[s.div]+' · '+s.table[0].pts+' points · '+place+' of 8');
    return true;
  }
  function advance(s){
    if(!s.summary||s.summary.cup)return false;
    if(s.week<13){s.week++;s.summary=null;prepare(s);return true}
    if(!s.summary.final) return finishSeason(s);
    const tables=s.groups.map((g,d)=>standings(s,d).map(t=>t.id));
    s.groups=tables.map((ids,d)=>[...(d<2?tables[d+1].slice(-2):[]),...ids.slice(d<2?2:0,d>0?6:8),...(d>0?tables[d-1].slice(0,2):[])]);
    s.div=s.groups.findIndex(g=>g.includes(0));
    const at=s.groups[s.div].indexOf(0);
    [s.groups[s.div][0],s.groups[s.div][at]]=[0,s.groups[s.div][0]];
    s.season++;s.week=0;s.morale=clamp(Math.round((s.morale+70)/2));s.fans+=10;
    for(let i=0;i<s.players.length;i++){
      const p=s.players[i];
      p.age++;p.fit=100;p.out=0;
      if(p.age>=32)p.rating=Math.max(35,p.rating-2);
      p.wage=wage(p.rating);
      if(p.age>36){
        const youth=recruit(s,p.role);
        youth.age=17;youth.potential=Math.min(94,youth.rating+15);youth.rating-=4;youth.wage=wage(youth.rating);
        if(typeof Bonds!=='undefined')Bonds.leave(s,p,true);
        s.players[i]=youth;
        record(s,'Hanging up the boots',p.name+' retires after '+p.apps+' games. '+youth.name+' steps up from the academy.');
      }
    }
    bestXI(s);refreshMarket(s);startSeason(s);return true;
  }
  return {newGame,roll:rand,develop,clubs,leagues,grounds,roles,shapes,tactics,positions,upgrades,capacity,price,clamp,rank,fixtures,fixture,standings,wages,strength,power,value,effectiveness,swap,bestXI,reshape,transfer,canSell,scout,build,choose,kickoff,substitute,talk,cupEdge,provider,highlight,finishMove,settle,finishSeason,advance,record,cash};
})();
if(typeof module!=='undefined')module.exports=Football;

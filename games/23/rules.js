/* The auction is turn based. A roll is made once, when a new sale is
   drawn up, so looking in the journal and reloading never change a bid. */
(() => {
  'use strict';
  const story = window.AUCTION_STORIES;
  const items = story.items;
  const lots = [
    {no:12, row:'North Quay', size:'10 × 12 ft', keys:['camera','watch','tin'], values:[175,140,60], rivals:['gus','vera'], asks:[60,140,160]},
    {no:28, row:'Orchard Street', size:'8 × 12 ft', keys:['violin','brooch','postcard'], values:[205,115,55], rivals:['vera','kit'], asks:[80,160,120]},
    {no:47, row:'Dry Dock', size:'12 × 15 ft', keys:['compass','lantern','ship'], values:[165,110,135], rivals:['gus','kit'], asks:[80,220,140]},
    {no:16, row:'Customs House', size:'8 × 10 ft', keys:['typewriter','key','book'], values:[190,65,125], rivals:['kit','vera'], asks:[60,160,120]},
    {no:35, row:'Saltworks', size:'10 × 15 ft', keys:['radio','vase','medal'], values:[180,215,100], rivals:['vera','gus'], asks:[100,240,180]},
    {no:63, row:'Pier Theatre', size:'12 × 18 ft', keys:['projector','ring','bear'], values:[230,205,85], rivals:['kit','gus'], asks:[100,240,180]},
    ...window.MidwayLots
  ];
  const people = {
    gus: {name:'Gus Pike', trade:'The shipwright', short:'Gus', jump:40,
      bio:'Repairs the ferry for half the year. Spends the other half buying back the tools he sold to get through winter. He thinks a big raise means you spotted something he missed.',
      trick:'A jump cuts his ceiling by $40. Watch for his cap. When it comes off, he has at most one more raise.',
      tells:['Rolls a coin over his knuckles.','The coin goes still.','Takes off his cap.','Pockets his coin.']},
    vera:{name:'Vera Bell', trade:'The dealer', short:'Vera', jump:-20,
      bio:'Runs a narrow shop with a window full of mourning jewelry. Keeps her reserve in a second purse. Give her an audience and she will reach for it.',
      trick:'A jump adds $20 to her ceiling. Let her set the pace. When her glasses come off, she has at most one more raise.',
      tells:['Studies the hinges.','Opens her second purse.','Folds her glasses shut.','Closes both purses.']},
    kit:{name:'Kit Finch', trade:'The projectionist', short:'Kit', jump:60,
      bio:'Plays the late show to a house of nine. Buys anything he can mend with a soldering iron. A steep raise in front of the old hands makes him wary.',
      trick:'A jump cuts his ceiling by $60. When he checks the bus fare in his pocket, he has at most one more raise.',
      tells:['Whistles through his teeth.','Tugs at a loose thread.','Counts out his bus fare.','Turns to the exit.']}
  };
  const keys = lots.flatMap(l=>l.keys);
  const five = n=>Math.max(5,Math.round(n/5)*5);
  const links = s => story.links.filter(l=>l.pair.every(k=>s.records[k]));
  const clues = s => story.mystery.clues.filter(k=>s.records[k]);
  const returns = s=>Object.values(s.records).filter(r=>r.fate==='home').length;
  const verified = s=>Object.values(s.records).filter(r=>r.tested).length;
  const current = s=>lots[s.order[s.day]];
  const round = s=>s.rounds[s.order[s.day]];
  const midway = s=>s.order.length>6;
  const last = s=>s.day===s.order.length-1;
  const intermission = s=> (midway(s)?[2,5]:[1,3]).indexOf(s.day)+1;
  const machines=lots.filter(l=>l.plate!=null);
  const machineIndex=plate=>lots.indexOf(machines[plate]);
  const plateCount=s=>s.rounds.filter(r=>r.machine?.solved).length;
  const eyeScore=s=>s.rounds.filter(r=>r.eye?.right).length;
  const repaired=s=>Object.values(s.records).filter(r=>r.restored).length;
  const steppedBack=(s,id)=>s.show?.choice==='private'&&id==='gus';
  const contracts={
    regular:{name:'Saturday sale',funds:480,detail:'Start with $480 and one free appraisal. The usual auction rules.'},
    lean:{name:'Last hundred',funds:100,detail:'Start with $100 and no tickets. Copy marks, move boxes and finish with $500.'},
    trust:{name:'Museum commission',funds:540,detail:'Start with $540. Rivals spend $40 more. Return six finds and record all four mystery marks.'}
  };
  const achieved=s=>s.terms==='lean'?s.cash>=500:s.terms==='trust'?returns(s)>=6&&clues(s).length===story.mystery.clues.length:false;
  const fresh = (terms='regular',previous=null) => {
    const pick = a=>a[Math.floor(Math.random()*a.length)];
    const order=[1,2,3,4];
    for(let i=3;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [order[i], order[j]]=[order[j],order[i]];
    }
    const rounds = lots.map((l,i)=>{
      const prices = {};
      l.keys.forEach((k,j)=>{
        const cond=pick([0,1,1,2]);
        const face=five(l.values[j]*[.85,1,1.15][cond]);
        const good=items[k].authentic;
        const suspicious = good ? Math.random()<.14 : Math.random()<.8;
        prices[k]={
          cond, suspicious, face,
          low:five(face*(suspicious?.22:.62)), high:five(face*(suspicious?1:1.16)),
          trade:five(face*(suspicious?.49:.66)),
          tested:five(face*(good ? pick([.96,1.04,1.12]):pick([.18,.27,.39])))
        };
      });
      const competition=terms==='trust'?40:0;
      return {prices, bid:l.asks[0], leader:0, seen:[], jump:false, turn:0, limit:l.asks.slice(1).map(n=>n+competition+(i===6?0:pick([-40,-20,0,20,40]))), bids:[], result:'', paid:0, sales:0};
    });
    // Keep the original six indices stable for in-progress v1 sales. Each
    // act of a new sale opens with one of the three fairground machines.
    const route=[6,0,order[0],7,order[1],order[2],8,order[3],5];
    const s={v:1, terms, cash:contracts[terms].funds, vouchers:terms==='lean'?0:1, day:0, order:route, phase:'floor', rounds, records:{}, selected:0, bonus:0, deduction:0, outcome:'', event:0,previous};
    openRound(s);
    return s;
  };
  function openRound(s) {
    const r=round(s), l=current(s);
    if(r.memories)return;
    r.memories=l.rivals.map(id=>window.AuctionRegulars.recall(s,lots,id));
    r.limit=r.limit.map((limit,i)=>{
      const memory=r.memories[i];
      if(!memory)return limit;
      const adjusted=Math.max(r.bid,limit+memory.effect);
      memory.effect=adjusted-limit;
      return adjusted;
    });
    r.opener=r.leader=l.rivals.findIndex(id=>!steppedBack(s,id));
  }
  function winding(s,k) {
    return current(s).plate!=null && current(s).keys[0]===k && round(s).machine?.solved ? 25 : 0;
  }
  function appraisal(s,k) {
    const r=round(s), p=r.prices[k], extra=winding(s,k);
    if(r.eye?.key===k && r.eye.right) {
      const trade=offer(s,k,false), certified=offer(s,k,true);
      return [Math.min(trade,certified),Math.max(trade,certified)];
    }
    return r.seen.includes(k) ? [p.low+extra,p.high+extra] : [five(p.face*.33)+extra,five(p.face*1.35)+extra];
  }
  function judge(s,k,original) {
    const r=round(s);
    if(s.phase!=='floor'||r.eye||!r.seen.includes(k)||!current(s).keys.includes(k))return;
    r.eye={key:k,original,right:items[k].authentic===original};
    if(r.eye.right)s.vouchers++;
    return r.eye;
  }
  function estimate(s) {
    let lo=0, hi=0;
    for(const k of current(s).keys) {
      const [a,b]=appraisal(s,k);
      lo+=a;
      hi+=b;
    }
    return [lo,hi];
  }
  function tell(s,index) {
    if(steppedBack(s,current(s).rivals[index]))return 3;
    const r=round(s), room=r.limit[index]-r.bid;
    return room<20 && index!==r.leader ? 3 : room<=40 ? 2 : room<=80 ? 1 : 0;
  }
  function bid(s,step) {
    const r=round(s), l=current(s), amount=r.bid+step;
    if(s.phase!=='floor'||![20,60].includes(step)||amount>s.cash||(step===60&&r.jump)) return;
    if(step===60) {
      r.jump=true;
      r.jumped=l.rivals.filter((id,i)=>!steppedBack(s,id)&&r.limit[i]>=r.bid+20);
      r.limit=r.limit.map((n,i)=>r.jumped.includes(l.rivals[i])?n-people[l.rivals[i]].jump:n);
    }
    r.bids.push(['You',amount]);
    const challenger=[1-r.leader,r.leader].find(i=>!steppedBack(s,l.rivals[i])&&r.limit[i]>=amount+20);
    r.turn++;
    if(challenger!==undefined){
      r.leader=challenger;
      r.bid=amount+20;
      r.bids.push([people[l.rivals[challenger]].short,r.bid]);
      return;
    }
    r.bid=amount;
    r.paid=Math.max(0,amount-s.deduction);
    s.cash-=r.paid;
    s.deduction=0;
    r.result='won';
    s.phase='sold';
    s.selected=0;
  }
  function record(s,k,copy=false) {
    if(s.records[k]) return 0;
    const before=links(s).length;
    s.records[k]={fate:copy?'copy':'',tested:false,price:0,lot:s.order[s.day]};
    const count=links(s).length-before;
    s.cash+=count*20;
    if(count)round(s).linksPaid=(round(s).linksPaid||0)+count*20;
    return count;
  }
  function pass(s,k) {
    if(s.phase!=='floor')return;
    if(k && !current(s).keys.includes(k))return;
    const r=round(s);
    r.result='passed';
    if(k){record(s,k,true);r.copy=k;}
    else {s.cash+=40;r.fee=40;}
    s.phase='receipt';
  }
  function authenticate(s,k) {
    const rec=s.records[k];
    if(!rec||rec.tested||rec.fate||s.phase!=='work')return;
    if(s.vouchers>0) s.vouchers--;
    else if(s.cash>=20){s.cash-=20;rec.cost=20;}
    else return;
    rec.tested=true;
  }
  const repairValue=(s,k)=>[45,30,15][round(s).prices[k].cond];
  function restore(s,k) {
    const rec=s.records[k], r=round(s);
    if(s.phase!=='work'||!current(s).keys.includes(k)||r.repaired||!rec?.repair?.solved||rec.fate)return;
    r.repaired=k;
    rec.restored=repairValue(s,k);
  }
  function offer(s,k,tested=s.records[k]?.tested) {
    const p=round(s).prices[k];
    const price=tested?p.tested+(items[k].authentic ? s.bonus : 0):p.trade;
    return price+(s.records[k]?.restored||0)+winding(s,k);
  }
  function resolve(s,k,fate) {
    const rec=s.records[k];
    if(s.phase!=='work'||!rec||rec.fate||!['home','sold'].includes(fate))return;
    rec.fate=fate;
    if(fate==='home') {
      if(returns(s)%2===0) s.vouchers++;
    } else {
      rec.price=offer(s,k);
      s.cash+=rec.price;
      round(s).sales+=rec.price;
    }
  }
  function nextFind(s) {
    const keys=current(s).keys;
    for(let i=1;i<=3;i++){
      const n=(s.selected+i)%3;
      if(!s.records[keys[n]]?.fate){s.selected=n;return;}
    }
    s.phase='receipt';
  }
  function dedicate(s,choice) {
    if(!s.show?.lit||s.show.choice||plateCount(s)!==3||!['private','benefit'].includes(choice))return;
    s.show.choice=choice;
    // A keepsake can be discovered after closing. A signed balance stays final.
    if(choice==='benefit'&&s.phase!=='ending'){
      s.show.fee=120;
      round(s).projection=s.show.fee;
      s.cash+=s.show.fee;
    }
  }
  function advance(s) {
    if(last(s)){
      if(clues(s).length===story.mystery.clues.length) s.phase='decision';
      else finish(s,'');
      return;
    }
    if(intermission(s)&&s.phase!=='event'){
      s.phase='event';
      s.event=intermission(s);
      return;
    }
    s.day++;
    s.phase='floor';s.selected=0;
    openRound(s);
  }
  const endings={
    home:['The reading room','A trestle table turns up outside the library. By tea it is covered with shoeboxes, brought down from attics all over Port Alder. Someone has left a chair for you.'],
    sale:['Private collection','The courier slips a cheque under the door. By morning the only public trace of the collection is a single line of type in the shipping news.'],
    patron:['An extra place at supper','You find the front door unlocked and the good plates laid out. There are people at this table who have not shared a meal in thirty years. They move along to make you room.'],
    dealer:['Your name in gold leaf','The empty shop opposite the pier has a new tenant. You keep the bell over the door and paint a little gold hammer on the glass. When the ferry comes in, there is a queue.'],
    scholar:['The keeper of marks','A parcel arrives from the maritime museum. Inside, a magnifier and six blank accession cards. A curator has pencilled your initials in the corner of each.'],
    quiet:['A day on the rail','The last door rolls down. You carry the sound of the room away with you, the slap of a palm on a wallet, the hush before a bid. Next time you know which hand to watch.'],
    broke:['Low tide','You are short of the rent on the workshop. The landlord takes the old signboard in part payment. You carry your tools home along the beach, looking for bits of blue glass.'],
    trader:['The Saturday table','You put up a striped awning at the fish market. For a while, people come for the bargains. Later they come to ask what became of the things they used to own.']
  };
  function finish(s,choice) {
    if(choice==='sale')s.cash+=250;
    const won=s.rounds.filter(r=>r.result==='won').length;
    s.outcome=choice||(returns(s)>=5?'patron':s.cash>=1050?'dealer':verified(s)>=6?'scholar':!won?'quiet':s.cash<250?'broke':'trader');
    s.phase='ending';
  }
  window.AuctionRules={
    fresh,contracts,achieved,items,lots,keys,people,links,clues,returns,verified,current,round,
    midway,last,intermission,machines,machineIndex,plateCount,winding,appraisal,judge,eyeScore,
    repairValue,restore,repaired,estimate,tell,bid,record,pass,authenticate,offer,resolve,steppedBack,dedicate,
    nextFind,advance,finish,endings
  };
})();

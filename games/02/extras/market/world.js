/* Each caravan gets a single reproducible year. Time passes only on departure. */
const Caravan = (() => {
  'use strict';
  const towns = [
    {name:'Bellora', x:237, y:382, color:'#a8462a', sigil:'grape', trade:'The wine port', prices:[13,9,26,28,30]},
    {name:'Orsina', x:356, y:171, color:'#335e78', sigil:'peak', trade:'The mountain citadel', prices:[19,21,30,12,23]},
    {name:'Selene', x:637, y:143, color:'#824565', sigil:'star', trade:'The city of looms', prices:[16,23,14,25,29]},
    {name:'Safra', x:864, y:314, color:'#ac5c20', sigil:'sun', trade:'The spice souk', prices:[19,20,27,19,15]},
    {name:'Qamar', x:782, y:552, color:'#23675e', sigil:'moon', trade:'The pearl harbor', prices:[18,24,17,28,20]},
    {name:'Talis', x:463, y:540, color:'#87642c', sigil:'wheat', trade:'The breadbasket', prices:[7,15,26,20,31]},
    {name:'Meridia', x:547, y:331, color:'#924332', sigil:'castle', trade:'The free city', prices:[10,24,22,17,25]}
  ];
  // Two control points give each road its own winding path on the chart.
  const roads = [
    [0,1, 287,298, 233,237, 7,25], [1,2, 452,202, 510,94, 10,35],
    [2,3, 759,137, 757,287, 8,30], [3,4, 824,427, 898,441, 9,30],
    [4,5, 644,564, 589,482, 7,25], [5,0, 396,443, 285,524, 6,20],
    [0,6, 341,315, 428,391, 8,25], [1,6, 454,217, 424,276, 9,35],
    [2,6, 666,220, 520,225, 7,20], [3,6, 729,277, 694,399, 10,35],
    [4,6, 719,448, 600,511, 9,30], [5,6, 489,475, 568,449, 6,20]
  ];
  const goods = ['Grain','Wine','Silk','Glass','Spices'];
  const specialties = [1,3,2,4,2,0,0];
  const seasons = ['Spring','Summer','Autumn','Winter'];
  const climate = [
    {text:'Spring planting raises grain prices by 3 gold.', good:0, change:3},
    {text:'Summer feasts raise wine prices by 4 gold.', good:1, change:4},
    {text:'The harvest lowers grain prices by 3 gold.', good:0, change:-3},
    {text:'Winter kitchens raise spice prices by 5 gold.', good:4, change:5}
  ];
  const fairs = [
    ['First bloom', 5,0,-3], ['The rose banquet',6,1,9], ['Guild wedding',1,2,11],
    ['Glassmakers’ week',2,3,-8], ['The fleet returns',4,4,-7], ['Midsummer feast',3,0,10],
    ['New vintages',0,1,-5], ['Festival of lamps',5,3,12], ['Coronation',3,2,11],
    ['The winter court',2,4,12], ['The wool convoy',6,2,-7], ['The last ball',4,1,13]
  ];
  const orders = [
    {city:1, good:2, qty:3, pay:65, why:'The mountain court needs silk for three wedding canopies.'},
    {city:4, good:0, qty:5, pay:80, why:'The pearl fleet needs bread before the tide turns.'},
    {city:0, good:3, qty:4, pay:90, why:'The vintners have more wine than bottles this year.'},
    {city:2, good:4, qty:4, pay:105, why:'The dyers want a last batch of saffron before the snow.'}
  ];
  const goal = 1200, capacity = 8, months = fairs.length;
  const sum = a => a.reduce((s,n) => s+n,0);
  const gold = n => n.toLocaleString('en-US');
  const season = turn => Math.floor(turn / 3);
  const links = id => roads.filter(r=>r[0]===id || r[1]===id).map(r=>r[0]===id ? r[1] : r[0]);
  const road = (from,to) => roads.find(r => (r[0]===from && r[1]===to) || (r[0]===to && r[1]===from));
  function random(seed) {
    return function() {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function create(seed=1) {
    const rng = random(seed*1123);
    const events = fairs.map(event=>event.slice());
    if (seed!==1) {
      // Keep the first fair close to the wine port for a welcoming opening route.
      for(let i=months-1;i>2;i--) {
        const j = 2+Math.floor(rng()*(i-1));
        [events[i],events[j]] = [events[j],events[i]];
      }
      for(const event of events.slice(2)) event[1]=Math.floor(rng()*towns.length);
    }
    const quotes = events.map(([,city,good,delta],turn) => {
      const weather = climate[season(turn)];
      return towns.map(({prices},i)=>prices.map((base,g) => Math.max(3,base+
        Math.floor(rng()*5)-2+(weather.good===g?weather.change:0)+(i===city&&g===good?delta:0))));
    });
    const stock = events.map(([,city,good,delta]) => towns.map((_,id)=>goods.map((_,i)=>{
      if(specialties[id]===i || (city===id&&good===i&&delta<0))return capacity;
      return 3+Math.floor(rng()*3);
    })));
    const contracts=orders.map(o=>({...o}));
    if(seed!==1) {
      // A fresh charter changes both the fair circuit and the cargo requested.
      for(let i=1;i<contracts.length;i++) {
        const c=contracts[i],event=events[2+i*3];
        c.city=event[1];
        c.good=(event[2]+2)%goods.length;
        c.qty=3+Math.floor(rng()*3);
        c.why=['A bakers’ guild is feeding the work crews.','The hostels want to fill their cellars.','The tailors have a royal commission.','A storm broke the windows of the council hall.','Apothecaries are stocking their winter chests.'][c.good];
      }
    }
    return {seed, events, quotes, stock, contracts, fulfilled:[], turn:0, here:0, to:6, money:120, held:goods.map(()=>0),
      escorted:true, losses:0, fees:0, log:[], settled:false, planned:null};
  }
  function value(s,city=s.here,turn=s.turn) {
    return s.money + sum(s.held.map((n,i)=>n*s.quotes[turn][city][i]));
  }
  function fare(s) {
    const route = road(s.here,s.to);
    return {fee:route[6]+(season(s.turn)===3?2:0), risk:route[7]+(season(s.turn)===3?10:0)};
  }
  function trade(s,i,amount) {
    if (s.settled || !Number.isInteger(i) || i<0 || i>=goods.length || Math.abs(amount)!==1) return false;
    const available=s.stock[s.turn][s.here];
    if(amount>0 && (s.turn===months-1 || available[i]===0)) return false;
    const cost=s.quotes[s.turn][s.here][i]*amount;
    if(s.money<cost || s.held[i]+amount<0 || sum(s.held)+amount>capacity) return false;
    s.held[i]+=amount;
    available[i]-=amount;
    s.money-=cost;
    return true;
  }
  function choose(s,id,planned=null) {
    if(s.turn>=months-1 || s.settled || !links(s.here).includes(id)) return false;
    s.to=id;
    s.planned=planned;
    return true;
  }
  function suggestedRoad(s) {
    const adjacent=links(s.here),k=season(s.turn+1);
    const order=s.contracts[k],fair=s.events[s.turn+1];
    if(!s.fulfilled.includes(k)&&adjacent.includes(order.city))return order.city;
    if(adjacent.includes(fair[1]))return fair[1];
    const previous=s.log.at(-1).from;
    return adjacent.find(id=>id!==previous);
  }
  function orderDue(s,to=s.to) {
    if(s.turn>=months-1) return null;
    const k=season(s.turn+1), order=s.contracts[k];
    return !s.fulfilled.includes(k) && order.city===to ? order : null;
  }
  function travel(s) {
    if(s.turn>=months-1 || s.settled || !road(s.here,s.to)) return false;
    const before = value(s),order=orderDue(s);
    const {fee,risk} = fare(s);
    const paid=s.escorted ? fee : 0;
    if(s.money<paid) return false;
    const record = {from:s.here,to:s.to,fee:paid,lost:null,turn:s.turn+1,bonus:0,load:sum(s.held)};
    s.money-=paid;
    s.fees+=paid;
    if(!s.escorted && sum(s.held)>0) {
      const rng=random(s.seed*313+s.turn*1017+s.here*59+s.to*7);
      if(rng()*100 < risk) {
        const cargo=s.held.flatMap((n,i)=>Array(n).fill(i));
        record.lost=cargo[Math.floor(rng()*cargo.length)];
        s.held[record.lost]--;
        s.losses++;
      }
    }
    s.turn++;
    s.here=s.to;
    if(order && s.held[order.good]>=order.qty) {
      s.held[order.good]-=order.qty;
      s.money+=order.qty*s.quotes[s.turn][s.here][order.good]+order.pay;
      s.fulfilled.push(season(s.turn));
      record.bonus=order.pay;
      record.delivered=order.qty+' '+goods[order.good].toLowerCase();
    }
    record.change=value(s)-before;
    s.log.push(record);
    if(s.turn<months-1) {
      s.to=s.planned!==null && links(s.here).includes(s.planned) ? s.planned : suggestedRoad(s);
    } else s.to=null;
    s.planned=null;
    if(s.to!==null && s.money<fare(s).fee) s.escorted=false;
    return record;
  }
  function settle(s) {
    if(s.turn!==months-1 || s.settled) return false;
    s.money=value(s);
    s.held.fill(0);
    s.settled=true;
    return true;
  }
  return {towns,roads,goods,seasons,climate,goal,capacity,months,sum,gold,season,links,road,
    random,create,value,fare,trade,choose,orderDue,travel,settle};
})();

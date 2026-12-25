/* A rescue watch is a transaction. The journal and portable saves replay the same orders. */
(() => {
  'use strict';
  const {ports, lanes} = window.ConvoyWaters;
  const port = id => ports.find(p => p.id === id);
  const limit = 18;
  const crews = {
    lark:  {count: 5, due: 6,  cargo: 'Letters lashed into a sail', food: 3, coal: 0, parts: 1},
    moth:  {count: 7, due: 11, cargo: 'A hold of smoked haddock', food: 6, coal: 2, parts: 0},
    mercy: {count: 6, due: 14, cargo: 'The surgeon’s medicine chest', food: 0, coal: 5, parts: 2}
  };
  const maxHull = 8, maxSpirit = 8;
  const headcount = ids => ids.reduce((n,id) => n + crews[id].count, 0);
  const aboard = s => headcount(s.tow);
  const delivered = s => headcount(s.home);
  const found = (s,id) => s.tow.includes(id) || s.home.includes(id);
  const tide = s => s.turn % 3;
  const watch = s => ['Dawn','Noon','Night'][tide(s)] + ' · Day ' + (1 + Math.floor(s.turn / 3));
  function start(seed = Math.floor(Math.random() * 100000)) {
    return {seed, turn:0, at:'home', hull:8, spirit:6, coal:11, food:12, parts:5,
      tow:[], home:[], lost:[], used:[], fitted:[], calls:[], wake:[], trail:['home'], log:[], orders:[], ending:''};
  }
  // A connected set of deep channels can roughen but never locks completely.
  const channels = new Set([0,1,2,3,5,8,11,13,16]);
  function weather(s) {
    const pattern = ['calm','drift','fog','drift','calm','gale','fog','calm','drift','gale','drift','calm'];
    return s.turn === 0 ? 'calm' : pattern[(s.turn + s.seed % pattern.length) % pattern.length];
  }
  function chart(s) {
    const sky = weather(s);
    return lanes.map(lane => {
      const {a,b,index} = lane;
      const phase = (s.seed % 17 + 5 * index + Math.floor(index / 3) + 2 * s.turn) % 9;
      const lock = !channels.has(index) && phase < (sky === 'gale' ? 4 : 2);
      const heavy = phase >= (sky === 'gale' ? 5 : sky === 'drift' ? 6 : 7);
      const cut = s.wake.some(w=>w.lane===index && w.until>=s.turn);
      const ice = cut ? 'open' : lock ? 'sealed' : heavy ? 'pack' : 'open';
      const to = s.at === a ? b : s.at === b ? a : null;
      return {...lane, ice, to, cut};
    });
  }
  function meal(s, ration) {
    const portions = 1 + Math.ceil(aboard(s) / 6);
    const regular = Math.max(1,portions-Number(fitted(s,'stove')));
    const need = ration === 'stretch' ? Math.floor(regular / 2) : ration === 'hot' ? regular + 1 : regular;
    const cost = Math.min(need, s.food);
    const morale = cost < need ? -2 : ration === 'stretch' ? -1 : ration === 'hot' ? 1 : 0;
    return {need, cost, morale};
  }
  const refits = {
    bow:   {name:'Ice ram', parts:3, note:'Break sealed lanes for 3 coal and 1 hull. Ignore pack damage. Your wake stays clear for two watches.'},
    pump:  {name:'Steam condenser', parts:3, note:'Recover the extra coal spent in pack ice and fog. A sealed lane still costs 3 coal.'},
    davit: {name:'Rescue davits', parts:2, note:'Lift a crew on arrival without spending a second watch alongside.'},
    stove: {name:'Galley range', parts:2, note:'Reduce the regular pot by one food, down to one. Half and hot portions use this smaller pot.'}
  };
  const stockNames = ['coal','food','parts','hull','spirit'];
  const fitted = (s,key) => s.fitted.includes(key);
  function crossing(s,lane) {
    const seal = lane.ice === 'sealed', pack = lane.ice === 'pack';
    const blocked = seal && !fitted(s,'bow');
    const coal = seal ? 3 : 1 + (fitted(s,'pump') ? 0 : Number(pack) + Number(weather(s)==='fog'));
    const damage = seal || (pack && !fitted(s,'bow')) ? 1 : 0;
    return {blocked,coal,damage};
  }
  // Explore the tide at each successive watch, including a wait for a lane to thaw.
  // This is a sailing estimate. It assumes the current equipment and sufficient stores.
  function bearing(s,destination) {
    const origin = {steps:[], coal:0, damage:0};
    if (s.at===destination) return origin;
    let front = new Map([[s.at,origin]]);
    for (let turn=s.turn; turn<limit; turn++) {
      const sea = {...s,turn};
      const next = new Map();
      function offer(id,prior,step,coal,damage) {
        const old = next.get(id);
        const burn = prior.coal+coal, wear = prior.damage+damage;
        if (old && (old.damage<wear || (old.damage===wear && old.coal<=burn))) return;
        next.set(id,{steps:[...prior.steps,step], coal:burn,damage:wear});
      }
      for (const [at,prior] of front) offer(at,prior,'hold',0,0);
      for (const lane of chart(sea)) {
        const {blocked,coal,damage} = crossing(sea,lane);
        if (blocked) continue;
        const {a,b} = lane;
        if (front.has(a)) offer(b,front.get(a),b,coal,damage);
        if (front.has(b)) offer(a,front.get(b),a,coal,damage);
      }
      if (next.has(destination)) return next.get(destination);
      front=next;
    }
    return null;
  }
  const depots = {
    kiln: {coal:7, food:4, parts:3},
    relay: {coal:4, food:8, parts:3},
    home: {coal:6, food:10, parts:2}
  };
  const unit = (key,num) => key==='parts' && Math.abs(num)===1 ? 'part' : key;
  const payload = cargo => stockNames.filter(k=>cargo[k]).map(k=>'+'+cargo[k]+' '+unit(k,cargo[k])).join(' · ');
  function waiting(s,id = s.at) {
    return Object.hasOwn(crews,id) && !found(s,id) && !s.lost.includes(id);
  }
  function options(s) {
    if (s.ending) return [];
    const moves = chart(s).filter(lane => lane.to).map(lane => {
      const {blocked,coal,damage} = crossing(s,lane);
      return {
        id:'sail/'+lane.to, name:'Sail to '+port(lane.to).name,
        note:(blocked ? 'Sealed · fit an ice ram' : coal+' coal' + (damage ? ' · −1 hull' : '') + ' · '+(lane.cut?'clear wake':lane.ice))
          + (!blocked && waiting(s,lane.to) && fitted(s,'davit') ? ' · lift crew on arrival' : ''),
        disabled:blocked || s.coal < coal, blocked, coal, damage, lane:lane.index
      };
    });
    const jobs = [];
    if (waiting(s)) jobs.push({id:'rescue',name:'Take off '+crews[s.at].count+' people',note:payload(crews[s.at])+' · +1 spirit'});
    if (depots[s.at] && !s.used.includes(s.at)) jobs.push({id:'load',name:'Load the reserve',note:payload(depots[s.at])+' · once per port'});
    if (s.hull < maxHull) jobs.push({id:'patch', name:'Caulk the hull', note:'1 part · restore up to 3 hull', disabled:s.parts<1});
    for (const [id,r] of Object.entries(refits)) {
      if (!fitted(s,id)) jobs.push({id:'fit/'+id,name:r.name,note:r.parts+' parts · '+r.note,disabled:s.parts<r.parts});
    }
    jobs.push({id:'hold',name:'Work the floe',note:'Drift one watch · +2 coal from deck timber · +2 food from the nets'});
    return [...moves,...jobs];
  }
  function closeWatch(s) {
    if (s.hull <= 0) return 'wreck';
    if (s.spirit <= 0) return 'mutiny';
    if (s.home.length === 3) return 'all';
    if (s.home.length + s.lost.length === 3 || s.turn === limit) return s.home.length ? 'some' : 'none';
    return '';
  }
  function signal(s,reply) {
    if (!reply) return null;
    const call = window.ConvoyRadio.current(s);
    const choice = call?.choices.find(c=>c.id === reply);
    if (!choice) throw Error('Unknown signal');
    return {call,choice};
  }
  class Shortage extends Error {}
  function transmit(next,transmission,notes) {
    const {call,choice} = transmission;
    next.calls = [...next.calls,{id:call.id,reply:choice.id}];
    const broken = next.hull<=0;
    for (const [stock,delta] of Object.entries(choice.effect)) {
      next[stock]+=delta;
      if (['food','coal','parts'].includes(stock) && next[stock]<0) {
        throw new Shortage('The reply needs '+(-next[stock])+' more '+unit(stock,next[stock])+'.');
      }
    }
    // A reply arrives too late to rescue a cutter lost mid-passage.
    if (broken) next.hull=0;
    notes.push(call.title+' · '+choice.label+'. '+choice.result);
  }
  function record(s,next,row) {
    next.hull = Math.min(maxHull, Math.max(0,next.hull));
    next.spirit = Math.min(maxSpirit, Math.max(0,next.spirit));
    const changes=stockNames.map(k=>[k,next[k]-s[k]]).filter(([,n])=>n);
    next.log=[...s.log,{...row,changes}];
    return next;
  }
  // An early return leaves the remaining calls on the harbour set. The rescue
  // time is fixed. Each optional message advances just the operator’s calendar.
  function shore(s) {
    if (s.ending!=='all') return null;
    const radio={...s,turn:s.berth ?? s.turn,ending:'',ashore:true};
    if (!window.ConvoyRadio.current(radio)) radio.turn+=3-radio.turn%3;
    return radio.turn<limit ? radio : null;
  }
  function listen(s,reply) {
    const radio=shore(s);
    if (!radio) throw Error('Station closed');
    const transmission=signal(radio,reply);
    const next={...s,berth:radio.turn+3-radio.turn%3,orders:[...s.orders,{action:'listen',reply}]};
    const notes=[];
    if (transmission) {
      transmit(next,transmission,notes);
      if (next.hull<=0 || next.spirit<=0) throw new Shortage('The harbour master refuses to spend the last point of hull or spirit.');
    } else notes.push('We let the call fade into the hiss of the tide.');
    return record(s,next,{watch:'Day '+(Math.floor(radio.turn/3)+1)+' · Harbour wireless',title:transmission?'Reply sent':'Silence',notes});
  }
  function settle(s,order) {
    const {action, ration, reply = ''} = order;
    if (typeof reply !== 'string') throw Error('Unknown reply');
    if (action==='listen') return listen(s,reply);
    const transmission = signal(s,reply);
    const job = options(s).find(o => o.id === action);
    if (!job || job.disabled || !['regular','hot','stretch'].includes(ration)) throw Error('Invalid watch');
    const next = {...s,turn:s.turn+1,orders:[...s.orders,{action,ration,reply}]};
    const notes = [];
    const supper = meal(s,ration);
    next.food -= supper.cost;
    next.spirit += supper.morale;
    if (supper.cost < supper.need) notes.push('The pot ran dry. Two spirit lost.');
    else if (!supper.need) notes.push('The cook puts the empty pot back on its hook. One spirit lost.');
    function load(cargo) {
      for (const k of stockNames) next[k] += cargo[k] || 0;
    }
    function rescue(id) {
      next.tow = [...s.tow,id];
      load(crews[id]);
      next.spirit++;
      notes.push(port(id).name+' comes alongside. '+crews[id].count+' aboard. '+crews[id].cargo+' · '+payload(crews[id])+'.');
    }
    const [verb,id] = action.split('/');
    switch (verb) {
      case 'sail': {
        next.at = id;
        next.trail = [...s.trail,id];
        const until = s.turn + (fitted(s,'bow') ? 2 : 1);
        next.wake = [...s.wake.filter(w=>w.until>=next.turn && w.lane!==job.lane),{lane:job.lane,until}];
        next.coal -= job.coal;
        next.hull -= job.damage;
        if (next.hull <= 0) {
          notes.push('The bow splits before the mooring line can reach shore.');
          break;
        }
        if (id === 'home' && aboard(s)) {
          next.home = [...s.home,...s.tow];
          next.tow = [];
          next.spirit++;
          notes.push(aboard(s)+' people step ashore at Greywake. The chapel rings them in.');
        } else if (waiting(s,id) && fitted(s,'davit')) rescue(id);
        else if (found(s,id)) notes.push('We tie up beside the empty hull of '+port(id).name+'.');
        else if (s.lost.includes(id)) notes.push('We find only broken planks where '+port(id).name+' lay.');
        else notes.push(port(id).description);
        break;
      }
      case 'rescue': rescue(s.at); break;
      case 'load':
        load(depots[s.at]);
        next.used = [...s.used,s.at];
        notes.push('The last crates are aboard. '+payload(depots[s.at])+'.');
        break;
      case 'patch':
        next.parts--;
        next.hull += 3;
        notes.push('Oakum swells in the seams. The bilge water falls another inch.');
        break;
      case 'fit':
        next.fitted = [...s.fitted,id];
        next.parts -= refits[id].parts;
        notes.push(refits[id].name+' fitted. '+refits[id].note);
        break;
      case 'hold':
        next.coal += 2;
        next.food += 2;
        notes.push('Two boards go through the firebox. Two silver fish come up in the net.');
        break;
    }
    if (transmission) transmit(next,transmission,notes);
    for (const [ship,crew] of Object.entries(crews)) {
      if (next.turn >= crew.due && waiting(next,ship)) {
        next.lost = [...next.lost,ship];
        next.spirit--;
        notes.push('The light on '+port(ship).name+' disappears. One spirit lost.');
      }
    }
    record(s,next,{watch:watch(s),title:job.name,notes,ration,meal:supper.cost,answer:transmission?.choice.result});
    next.ending = closeWatch(next);
    return next;
  }
  function pack(s) {
    return JSON.stringify({voyage:1,seed:s.seed,orders:s.orders});
  }
  function unpack(raw) {
    const data = JSON.parse(raw);
    if (data?.voyage!==1 || !Number.isInteger(data.seed) || data.seed<0 || data.seed>=100000 ||
        !Array.isArray(data.orders) || data.orders.length>limit) throw Error('Unknown crossing');
    return data.orders.reduce(settle,start(data.seed));
  }
  window.Convoy = {ports,port,limit,crews,aboard,delivered,headcount,found,waiting,watch,weather,chart,
    meal,refits,crossing,bearing,options,shore,Shortage,depots,payload,unit,start,settle,pack,unpack,maxHull,maxSpirit,stockNames};
})();

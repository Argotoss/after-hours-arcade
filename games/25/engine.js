/* The interlocking uses simulated seconds. Motion, forecasts and replay all
   share the same event boundaries, even when the frame rate changes. */
(() => {
  'use strict';
  const ports = {
    A: { name: 'Pinewood', straight: 'C', across: 'D', x: 329, y: 259, dir: 1, turn: 1 },
    B: { name: 'Millbrook', straight: 'D', across: 'C', x: 329, y: 501, dir: 1, turn: -1 },
    C: { name: 'Seaford', straight: 'A', across: 'B', x: 871, y: 259, dir: -1, turn: 1 },
    D: { name: 'Quarry', straight: 'B', across: 'A', x: 871, y: 501, dir: -1, turn: -1 }
  };
  const names = {local:'Local', express:'Express', freight:'Goods', mail:'Mail', steam:'Steam'};
  const chars = Object.keys(ports);
  const route = (s, from) => ports[from][s.switches[from] ? 'across' : 'straight'];
  const crossing = (from, to) => ports[from].across === to;
  const duration = (from, to) => crossing(from, to) ? 12 : 10;
  const lineFor = (from,to) => ports[from].dir===1 ? from+to : to+from;
  // A closure protects both directions of one track, or both diagonals (X).
  // Entry locks the route. Trains already past the signal finish their run.
  function closure(s,from,to,at=s.now) {
    return s.closures?.find(c=>c.start<=at && at<c.end &&
      (c.line===lineFor(from,to) || (c.line==='X' && crossing(from,to))));
  }
  function conflict(f, t, g, u) {
    return f === g || f === u || t === g || t === u ||
      (crossing(f,t) && crossing(g,u));
  }
  function create(sheet) {
    const s = {
      now: 0, switches: {A:false,B:false,C:false,D:false},
      closures: sheet.closures || [],
      score: 0, onTime: 0, delivered: 0, finished: 0, streak: 0, bestStreak: 0,
      trains: sheet.trains.map(t => ({
        ...t, hold:false, actual:null, entered:null, cleared:null, end:null,
        result:null, gain:0, firstBlock:null
      }))
    };
    return s;
  }
  function phase(s, t) {
    if (t.result) return 'done';
    if (t.actual) return s.now >= t.cleared ? 'exit' : 'running';
    if (s.now < t.at) return 'queued';
    if (s.now < t.at + 6) return 'approach';
    return t.hold ? 'held' : 'waiting';
  }
  function blocker(s, train, to) {
    const closed=closure(s,train.from,to);
    if(closed)return {id:closed.line==='X'?'crossovers':closed.line+' closure',closure:closed};
    return s.trains.find(other => other !== train &&
      ((other.actual && other.cleared > s.now && conflict(train.from,to,other.from,other.actual)) ||
       (!other.actual && other.from === train.from && other.at < train.at)));
  }
  function advance(s, dt, onEvent) {
    // At a tie, clear all occupied paths before considering a new admission.
    // The earlier service owns its platform until it has entered the junction.
    const until = s.now + dt;
    for (;;) {
      for (const t of s.trains) {
        if (!t.actual || t.result || t.end > s.now) continue;
        t.result = t.actual !== t.to ? 'wrong' : s.now <= t.due ? 'clean' : 'late';
        s.finished++;
        if (t.result !== 'wrong') s.delivered++;
        if (t.result === 'clean') {
          s.onTime++;
          s.streak++;
          s.bestStreak = Math.max(s.streak, s.bestStreak);
          t.gain = (t.kind==='rescue'?250:150) + Math.min(5, s.streak - 1) * 10;
        } else {
          s.streak = 0;
          t.gain = t.result === 'late' ? 50 : 0;
        }
        s.score += t.gain;
        if (onEvent) onEvent('finish',t);
      }
      if (s.finished === s.trains.length) break;
      for (const t of s.trains) {
        if (t.actual || t.hold || t.at + 6 > s.now) continue;
        const to = route(s,t.from);
        const busy = blocker(s,t,to);
        if (busy) {
          if (!t.firstBlock) t.firstBlock = busy.id;
          continue;
        }
        t.entered = s.now;
        t.actual = to;
        t.cleared = s.now + duration(t.from,to);
        t.end = t.cleared + 6;
        if (onEvent) onEvent('enter',t);
      }
      if (s.now >= until) break;
      let next = until;
      for (const c of s.closures || []) {
        if(c.start>s.now && c.start<next)next=c.start;
        if(c.end>s.now && c.end<next)next=c.end;
      }
      for (const t of s.trains) {
        const boundary = !t.actual ? t.at + 6 : t.cleared > s.now ? t.cleared : t.end;
        if (boundary > s.now && boundary < next) next = boundary;
      }
      s.now = next;
    }
  }
  function forecast(s) {
    // Freeze current lever positions and holds. Use the same interlocking,
    // including priority at a simultaneous arrival, as the live shift.
    const shadow = {...s, trains:s.trains.map(t=>({...t,firstBlock:null}))};
    advance(shadow, Math.max(0, ...s.trains.map(t=>t.at), ...(s.closures||[]).map(c=>c.end)) + 30*s.trains.length + 20);
    return shadow.trains;
  }
  function stars(s, sheet) {
    if (s.onTime < sheet.target || s.trains.some(t=>t.kind==='rescue' && t.result!=='clean')) return 0;
    if (s.onTime === s.trains.length) return 3;
    return s.delivered === s.trains.length ? 2 : 1;
  }
  function freeSheet(seed, wave, density) {
    let n = (seed + wave*131071) >>> 0;
    const random = () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
    const pick = arr => arr[Math.floor(random()*arr.length)];
    const modes = ['Scenic','Commuter','Rush hour'];
    const trains = [];
    let at = 0;
    for (let i=0; i < 6 + 2*density + Math.min(4, wave-1); i++) {
      const from = pick(chars.filter(k=>trains.every(t=>t.from!==k || at-t.at>=14)));
      const to = random() < 0.48 ? ports[from].across : ports[from].straight;
      const kind = pick(Object.keys(names));
      // Reserve a feasible window first, then add a small amount of slack.
      let slot = at + 6;
      for (const t of trains) {
        if (conflict(from,to,t.from,t.to)) slot = Math.max(slot, t.clear);
      }
      const clear = slot + duration(from,to);
      const due = clear + 6 + [14,7,3][density] + Math.floor(4*random());
      trains.push({id:kind[0].toUpperCase()+String(i+1).padStart(2,'0'),kind,from,to,at,due,clear});
      at += [14,9,6][density] + Math.floor(5*random());
    }
    const hour = [7,11,17,21][(wave-1)%4];
    return {title:modes[density], subtitle:'Free play', start:String(hour).padStart(2,'0')+':00',
      target:0, theme:['morning','day','dusk','night'][(wave-1)%4],
      briefing:'Play as many rounds as you like. Each new round brings a fresh timetable and a change of light.',
      tip:'Try for a streak. Each consecutive on-time arrival adds 10 points, up to 50 extra per train.',
      trains, plans:[]};
  }
  window.Yard = {ports,names,chars,route,crossing,duration,conflict,create,phase,closure,blocker,advance,forecast,stars,freeSheet};
})();

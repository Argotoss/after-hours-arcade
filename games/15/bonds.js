// The Away End — two names on the same team sheet.
const Bonds = (() => {
  'use strict';
  const surname = p => p.name.split(' ').pop();
  const signed = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
  const key = ids => [...ids].sort((a,b) => a-b).join('-');
  const players = (s,b) => b.pair.map(id => s.players.find(p => p.id === id));
  const together = (s,b) => b.pair.length === 2 && b.pair.every(id =>
    s.players.slice(0,11).some(p => p.id === id && !p.out));
  const trainee = pair => [...pair].sort((a,b) => a.age-b.age || a.rating-b.rating || a.id-b.id)[0];
  const record = b => b.pairs[key(b.pair)];
  function remember(b) {
    const k = key(b.pair);
    if (!b.pairs[k] || typeof b.pairs[k] !== 'object') b.pairs[k] = {};
    const r = b.pairs[k];
    if (!Number.isInteger(r.trust) || r.trust < 0 || r.trust > 6) r.trust = 2;
    for (const field of ['minutes','kept','broken','goals','cleanSheets']) {
      if (!Number.isInteger(r[field]) || r[field] < 0) r[field] = 0;
    }
  }

  function initialPair(s,remaining) {
    // Start with an experienced regular and a youngster in the same position.
    const xi = s.players.slice(0,11).filter(p => !p.out && Number.isInteger(p.id));
    const pool = xi.length >= 2 ? xi : s.players.filter(p => Number.isInteger(p.id));
    const first = remaining || [...pool].sort((a,b) => b.age-a.age)[0];
    if (!first) return [];
    const second = pool.filter(p => p.id !== first.id).sort((a,b) =>
      Number(b.role === first.role)-Number(a.role === first.role) ||
      Math.abs(b.age-first.age)-Math.abs(a.age-first.age))[0];
    return second ? [first.id,second.id] : [first.id];
  }

  function ensure(s) {
    if (!s.bonds || typeof s.bonds !== 'object' || Array.isArray(s.bonds)) s.bonds = {};
    const b = s.bonds;
    if (!b.pairs || typeof b.pairs !== 'object' || Array.isArray(b.pairs)) b.pairs = {};
    if (!['play','mentor','promise'].includes(b.plan)) b.plan = 'play';
    if (b.picking !== 0 && b.picking !== 1) b.picking = null;
    if (typeof b.last !== 'string') b.last = '';
    b.rest ??= false;
    const ids = new Set(s.players.map(p => p.id).filter(Number.isInteger));
    const pair = Array.isArray(b.pair) ? b.pair : [];
    if (pair.length !== 2 || pair[0] === pair[1] || !pair.every(id => ids.has(id))) {
      if (pair.length) {
        b.last = 'A partner left the club. The new pair start without a promise.';
        b.plan = 'play';
        b.picking = null;
        b.live = null;
      }
      b.pair = initialPair(s,s.players.find(p => ids.has(p.id) && pair.includes(p.id)));
    }
    // Remember rotated pairs, but let departed players and retirees go.
    for (const k of Object.keys(b.pairs)) {
      if (k.split('-').some(id => !ids.has(Number(id)))) delete b.pairs[k];
    }
    if (b.pair.length === 2) {
      remember(b);
      if (b.plan === 'mentor') {
        const pupil = trainee(players(s,b));
        if (pupil.rating >= pupil.potential) b.plan = 'play';
      }
    }
    // An older save can first gain a partnership in the middle of a match.
    if (b.live !== null && (!Number.isFinite(b.live?.at) || !Number.isFinite(b.live?.minutes))) {
      b.live = s.match ? start(s,b,s.match) : null;
    }
    return b;
  }

  function act(s,action) {
    if(action==='pair-call'){
      const spec=signal(s,s.match);
      if(spec?.ready)s.match.pairCall=!s.match.pairCall;
      return true;
    }
    if (!/^bond-(edit-[01]|pick-\d+|cancel|play|mentor|promise)$/.test(action)) return false;
    const b = ensure(s);
    if (s.match || s.summary || b.plan === 'promise' || b.pair.length !== 2) return true;
    const [,op,value] = action.split('-');
    if (op === 'edit') b.picking = b.picking === +value ? null : +value;
    else if (op === 'cancel') b.picking = null;
    else if (op === 'pick') {
      const p = s.players.find(q => q.id === +value);
      if (b.picking === null || !p || p.out || b.pair.includes(p.id)) return true;
      b.pair[b.picking] = p.id;
      b.picking = null;
      b.plan = 'play';
      remember(b);
    } else {
      const pupil = trainee(players(s,b));
      if (op === 'mentor' && pupil.rating >= pupil.potential) return true;
      if (op === 'promise' && (b.rest || !together(s,b))) return true;
      b.plan = op;
      b.picking = null;
    }
    return true;
  }

  // The engine plays eight highlights. A change at the break counts at 45′,
  // and a player who finishes the eighth highlight gets the full 90′.
  const clock = m => m.step === 8 ? 90 : m.step === 4 ? 45 : m.minute || 0;
  function start(s,b,m) {
    const on = together(s,b);
    const starters = m.played?.slice(0,11);
    const started = starters ? b.pair.every(id => starters.includes(id)) : on;
    const excused = b.plan === 'promise' && players(s,b).some(p => p.out);
    return {on, started, excused, at:clock(m), minutes:started && on ? clock(m) : 0};
  }
  function kickoff(s,m) {
    const b = ensure(s);
    b.picking = null;
    b.live = start(s,b,m);
  }
  function shared(live,m) {
    return live.minutes + (live.on ? Math.max(0,clock(m)-live.at) : 0);
  }
  function terms(s,b,on,minutes) {
    const excused = b.plan === 'promise' && (b.live?.excused ?? players(s,b).some(p => p.out));
    const pledged = b.plan === 'promise' && !excused;
    const broken = pledged && (b.live?.started === false || (!on && minutes < 45));
    const base = Math.floor(record(b).trust/2);
    const bonus = base + (pledged ? 2 : b.plan === 'mentor' ? -1 : 0);
    return {broken,excused,now:broken ? -4 : on ? bonus : 0};
  }
  function strength(s) {
    const b = ensure(s), on = together(s,b), live = b.live;
    if (b.pair.length !== 2) return 0;
    if (s.match && live) {
      // Credit the preceding interval before sampling the XI for the next one.
      // Re-reading at the same minute (including after a sub) costs no time.
      live.minutes = shared(live,s.match);
      live.at = clock(s.match);
      live.on = on;
    }
    return terms(s,b,on,live?.minutes || 0).now;
  }
  function line(s,m) {
    const b = ensure(s);
    if (b.pair.length !== 2) return '';
    const on = together(s,b), live = b.live;
    const mins = live && m ? shared(live,m) : 0;
    const {now,broken,excused} = terms(s,b,on,mins);
    const names = players(s,b).map(surname).join(' & ');
    const status = excused ? 'Promise waived' : broken ? 'Promise broken' :
      b.plan === 'promise' ? (mins >= 45 ? 'Promise kept' : mins + '/45′ promised') :
      !on ? 'Apart' : b.plan === 'mentor' ? (mins >= 45 ? '+20 XP earned' : mins + '/45′ mentoring') : mins + '′ together';
    return `${names} · ${status} · ${signed(now)} strength`;
  }

  function settle(s,m) {
    const b = ensure(s), live = b.live;
    if (!live || b.pair.length !== 2) return;
    const pair = players(s,b), r = record(b);
    const mins = shared(live,m), pledged = b.plan === 'promise' && !live.excused;
    const broken = pledged && (!live.started || mins < 45);
    const before = r.trust;
    r.minutes += mins;
    r.trust = Football.clamp(before + (broken ? -2 : mins >= 45 ? (m.cup ? 2 : 1) : 0),0,6);
    const notes = [m.cup ? 'Cup' : 'League', pair.map(surname).join(' & ') + ' · ' + mins + '′ together'];
    if (live.excused) notes.push('Absence excused');
    if (pledged) {
      r[broken ? 'broken' : 'kept']++;
      const morale = s.morale;
      s.morale = Football.clamp(morale + (broken ? -3 : 2),15);
      notes.push(broken ? 'Promise broken' : 'Promise kept');
      if (s.morale !== morale) notes.push(signed(s.morale-morale) + ' morale');
    }
    if (b.plan === 'mentor' && mins >= 45) {
      const p = trainee(pair);
      if (p.rating < p.potential) {
        p.xp = (p.xp || 0) + 20;
        notes.push(surname(p) + ' +20 XP');
      }
    }
    // The match log captures the names at the time of the move. Shirt numbers
    // can belong to different players by the final whistle.
    const [first,second] = pair;
    const goals = (m.events || []).filter(e => e.us && e.goal &&
      ((e.assist === first.name && e.by === second.name) || (e.assist === second.name && e.by === first.name)));
    if (goals.length) {
      r.goals += goals.length;
      const [provider,scorer] = goals[0].assist === first.name ? pair : [second,first];
      notes.push(surname(provider) + ' set up ' + surname(scorer));
    }
    if (mins === 90 && m.them === 0 && pair.every(p => p.role === 'G' || p.role === 'D')) {
      r.cleanSheets++;
      notes.push('Clean sheet');
    }
    if (r.trust !== before) notes.push(signed(r.trust-before) + ' trust');
    b.last = notes.join(' · ');
    if (pledged || (before < 6 && r.trust === 6)) {
      Football.record(s,broken ? 'A word broken' : pledged ? 'As good as our word' : 'A pair to reckon with',b.last);
    }
    b.rest = pledged;
    b.plan = 'play';
    b.live = null;
  }

  // A pair's special move is earned on the pitch. It can be held back for
  // a big moment, and is only spent when the next passage of play resolves.
  function signal(s,m){
    const b=s.bonds;
    if(!m||m.step>=8||!b||b.pair?.length!==2||m.pairUsed)return null;
    const r=record(b);
    if(!r||r.trust<4||!together(s,b))return null;
    const duo=players(s,b);
    const slots=duo.map(p=>s.players.indexOf(p));
    const wall=slots.includes(0)||duo.every(p=>p.role==='G'||p.role==='D');
    const ready=!duo.some(p=>p.fit<45)&&!(m.cup&&m.step===2);
    const percentage=wall?10+r.trust*2:6+r.trust;
    const label=wall?'Cover the line':'Send the pair';
    const effect=wall?'Cut their scoring chance by up to '+percentage+' percentage points':
      'Raise our scoring chance by '+percentage+' percentage points';
    const finish=duo[0].role==='F'&&duo[1].role!=='F'?0:1;
    return {slots,wall,ready,percentage,effect,label,active:ready&&!!m.pairCall,
      names:duo.map(surname).join(' & '),shooter:slots[finish],feeder:slots[1-finish]};
  }
  function button(s,m){
    const spec=signal(s,m);
    if(!spec)return '';
    const hint=!spec.ready?(m.cup&&m.step===2?'Available after this corner':'Both players need 45 fitness'):
       spec.effect+' if that side shoots. +5 strength. One use, −6 fitness each.';
    return `<button class="pair-call" data-act="pair-call" aria-pressed="${spec.active}" ${spec.ready?'':'disabled'}>
      <b>${spec.active?'✓ Called · ':''}${spec.label}</b><span>${hint}</span></button>`;
  }
  function departure(s,p){
    const b=s.bonds;
    if(!b?.pairs)return null;
    // Changing the selected pair cannot erase an established friendship.
    // Charge once for the closest teammate, even on a long-serving squad.
    const options=[];
    for(const [ids,r] of Object.entries(b.pairs)){
      const members=ids.split('-').map(Number);
      if(!members.includes(p.id)||r.trust<4)continue;
      const other=s.players.find(q=>q.id!==p.id&&members.includes(q.id));
      if(other)options.push({other,r});
    }
    const best=options.sort((a,b)=>b.r.trust-a.r.trust||b.r.minutes-a.r.minutes)[0];
    if(!best)return null;
    return {name:best.other.name,cost:Math.min(Math.max(0,s.morale-15),best.r.trust-1),minutes:best.r.minutes};
  }
  function leave(s,p,retired=false){
    const b=s.bonds;
    if(!b?.pairs)return;
    const part=departure(s,p);
    if(part&&!retired){
      s.morale-=part.cost;
      Football.record(s,'A gap on the team sheet',part.name+' loses a partner after '+part.minutes+' minutes together. −'+part.cost+' morale.');
    }
    // Preserve the best shared seasons even after the active squad changes.
    for(const [ids,r] of Object.entries(b.pairs)){
      const members=ids.split('-').map(Number);
      if(!members.includes(p.id)||r.minutes<90)continue;
      const pair=members.map(id=>s.players.find(q=>q.id===id));
      if(!pair.every(Boolean))continue;
      const past=b.past??=[];
      past.push({season:s.season,faces:pair.map(q=>q.face),names:pair.map(q=>q.name),minutes:r.minutes,goals:r.goals,sheets:r.cleanSheets,kept:r.kept});
      past.sort((a,b)=>b.minutes-a.minutes);
      if(past.length>8)past.length=8;
    }
  }
  function archive(s){
    const past=s.bonds?.past;
    if(!past?.length)return '';
    return `<section class="card bond-past">${heading('Familiar faces','Former partnerships')}
      ${past.map(p=>`<div class="row">${face(p.faces[0])}${face(p.faces[1])}<div>
        <b>${p.names.join(' & ')}</b><span>${p.minutes}′ together · ${p.goals} assisted goals · ${p.sheets} clean sheets</span>
      </div></div>`).join('')}</section>`;
  }
  function playerButton(s,p,i,b,locked) {
    const state = p.out ? 'Out' : s.players.indexOf(p) < 11 ? 'XI' : 'Bench';
    const pos = {G:'GK',D:'DF',M:'MF',F:'FW'}[p.role];
    const attrs = i === null ? `data-act="bond-pick-${p.id}"` :
      `data-act="bond-edit-${i}" aria-expanded="${b.picking === i}"`;
    const former = i === null && b.pairs[key([b.pair[1-b.picking],p.id])];
    const memory = former && (former.minutes || former.broken) ? `<span class="bond-memory">Trust ${former.trust}/6</span>` : '';
    return `<button type="button" class="bond-player" ${attrs} ${locked ? 'disabled' : ''}>
      ${face(p.face,p.age)}<span><b>${p.name}</b>
      <span>${pos} · ${p.age} · <em class="${state === 'XI' ? 'good' : 'bad'}">${state}</em></span>${memory}</span>
      ${i !== null && !locked ? icon('right',15) : ''}</button>`;
  }
  function picker(s,b,pair) {
    return `<div class="bond-pick"><div class="bond-row"><b>Replace ${pair[b.picking].name}</b>
      ${btn('bond-cancel','Cancel','link')}</div><div class="bond-options">
      ${s.players.filter(p => Number.isInteger(p.id) && !b.pair.includes(p.id)).map(p => playerButton(s,p,null,b,!!p.out)).join('')}
      </div></div>`;
  }
  function plans(b,pair,on) {
    const pupil = trainee(pair), full = pupil.rating >= pupil.potential;
    const base = Math.floor(record(b).trust/2);
    const choice = (id,name,detail,disabled=false) =>
      `<button type="button" data-act="bond-${id}" aria-pressed="${b.plan === id}" ${disabled ? 'disabled' : ''}>
        <b>${name}</b><span>${detail}</span></button>`;
    if (b.plan === 'promise') {
      const absent = pair.some(p => p.out);
      const warning = absent ? 'Absence excused if still out at kick-off.' :
        !on ? 'Restore both starters before kick-off.' : 'Both must start and stay on until half-time.';
      return `<div class="bond-vow" role="status"><b class="${on || absent ? 'gold' : 'bad'}">Promise locked · ${warning}</b>
        <p>Keep it for +2 morale. Break it for −4 strength, −3 morale and −2 trust.</p></div>`;
    }
    return `<div class="bond-plans" role="group" aria-label="Plan for the next match">
      ${choice('play','Link up',signed(base) + ' strength together')}
      ${choice('mentor','Mentor ' + surname(pupil),full ? 'At full potential' : signed(base-1) + ' strength · +20 XP after 45′ together',full)}
      ${choice('promise','Promise a half',b.rest ? 'Rest this match' : !on ? 'Start both first' : signed(base+2) + ' strength · +2 morale',b.rest || !on)}
      </div><p class="bond-terms">${b.rest ? 'Promises return next match.' :
        'A promise locks the pair for the next match. Start both and play to half-time or lose 4 strength, 3 morale and 2 trust. Allow one game between promises.'}</p>`;
  }
  function voice(pair,b,r) {
    const pupil = trainee(pair), senior = pair.find(p => p !== pupil);
    const instructions = {
      G:'If you hear me shout, duck. I’m coming for it.',
      D:'Watch my boots. When I step up, you step up.',
      M:'Give it back first time. I’ll already be running.',
      F:'You go near post. I’ll take whatever gets through.'
    };
    const speaker = b.plan === 'mentor' ? pupil : senior;
    const words = b.plan === 'promise' ? 'Both of us on that sheet, then. You’ve given us your word.' :
      b.plan === 'mentor' ? 'Keep talking me through it, even when it gets loud.' :
      r.broken && r.trust < 2 ? 'We were both ready to play, boss. What happened?' :
      r.trust === 6 ? 'I can pick that run out with my eyes shut.' : instructions[senior.role];
    return `<div class="bond-voice"><b>${surname(speaker)}</b> “${words}”</div>`;
  }
  function render(s) {
    const b = ensure(s);
    if (b.pair.length !== 2) return '';
    const pair = players(s,b), r = record(b), on = together(s,b);
    const locked = !!(s.match || s.summary || b.plan === 'promise');
    const mins = b.live && s.match ? shared(b.live,s.match) : 0;
    const {now} = terms(s,b,on,mins);
    const meter = Array.from({length:6},(_,i) => `<i class="${i < r.trust ? 'filled' : ''}"></i>`).join('');
    const history = [
      r.minutes + '′ together',
      r.kept + r.broken && `${r.kept}/${r.kept+r.broken} promises kept`,
      r.goals && `${r.goals} assisted goal${r.goals === 1 ? '' : 's'}`,
      r.cleanSheets && `${r.cleanSheets} clean sheet${r.cleanSheets === 1 ? '' : 's'}`
    ].filter(Boolean).join(' · ');
    const detail = b.picking !== null && !locked ? picker(s,b,pair) :
      s.match || s.summary ? '' : plans(b,pair,on);
    return `<section class="card bonds">
      <h2><span>${icon('fans',20)} Partnerships</span><small class="${now > 0 ? 'good' : now < 0 ? 'bad' : ''}">${signed(now)} strength</small></h2>
      <div class="bond-body">
        <div class="bond-duo">${playerButton(s,pair[0],0,b,locked)}
          <span class="bond-link" aria-hidden="true">${icon('heart',21)}</span>${playerButton(s,pair[1],1,b,locked)}</div>
        ${b.picking === null ? voice(pair,b,r) : ''}
        <div class="bond-row"><b>Trust ${r.trust}/6</b><span class="bond-meter" aria-hidden="true">${meter}</span>
          <span>${history}</span></div>
        <p class="bond-help">${!locked ? 'Select a player to change partners. ' : ''}Share 45′ for +1 trust in the league or +2 in the cup. Every 2 trust adds 1 strength together. At 4 trust, unlock a special move once per game. Selling either player in a trusted pair costs morale.</p>
        ${detail}
      </div>
      ${b.last ? `<div class="bond-last"><small>Last time</small> ${b.last}</div>` : ''}
    </section>`;
  }
  return {ensure,render,act,kickoff,settle,strength,line,signal,button,departure,leave,archive};
})();

/* The Long Winter — the keeper's ledger. One plan, settled atomically at dusk. */
(() => {
  'use strict';
  const DAYS = 14;
  const stocks = ['food', 'wood', 'oil', 'hope'];
  const jobs = {food: 'Fish', wood: 'Chop wood', oil: 'Render oil', hope: 'Keep company'};
  const skies = {
    clear: {name: 'Clear skies', temp: '−4°', note: 'Open water. Good weather for work.'},
    snow: {name: 'Snowfall', temp: '−10°', note: 'Wet snow slows the woodcutters. The houses burn extra fuel.'},
    fog: {name: 'Sea fog', temp: '−3°', note: 'The lamp needs an extra measure of oil to cut through the fog.'},
    frost: {name: 'Hard frost', temp: '−19°', note: 'Ice closes the shallows. Fishing is slow and the stoves burn twice as much.'},
    storm: {name: 'Whiteout', temp: '−14°', note: 'Difficult fishing and woodcutting. Both the stoves and the lamp need extra fuel.'}
  };
  const projects = {
    nets: {name: 'Under-ice nets', hours: 2, wood: 3, desc: 'Catch one extra food in every hour of fishing, even in a whiteout.'},
    stove: {name: 'Tile stoves', hours: 2, wood: 4, desc: 'Save one wood every night by lining the stoves with firebrick.'},
    lens: {name: 'Prism lens', hours: 2, wood: 2, oil: 1, desc: 'Light the beacon with a single oil, even in storms and fog.'},
    shelter: {name: 'Harbour kitchen', hours: 3, wood: 3, desc: 'Share one great pot of stew. Feed the island with one fewer food each night.'}
  };
  const blank = () => ({food: 0, wood: 0, oil: 0, hope: 0});
  const clamp = n => Math.min(10, Math.max(0, n));
  const has = (s, id) => s.improvements.includes(id);
  function season() {
    // Every run has the same number of harsh nights, in different weather windows.
    const shuffle = a => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    return ['clear', ...shuffle(['snow','clear','fog']), ...shuffle(['snow','storm','frost','clear']),
      ...shuffle(['storm','fog','snow','frost']), 'storm','clear'];
  }

  function dawn(s) {
    s.phase = 'day';
    s.weather = s.forecast[s.day - 1];
    s.hours = 6;
    s.choice = null;
    s.plan = blank();
    s.build = null;
    s.beacon = true;
    s.warm = true;
    s.letter = window.WINTER_STORY.letter(s);
    return s;
  }

  const modes = {
    sheltered: {title:'Sheltered bay', food:9, wood:9, oil:5, hope:8, note:'A full pantry and a few bright days to spare.'},
    normal: {title:'Greywake', food:5, wood:5, oil:2, hope:6, note:'The original winter. Fourteen nights, one small skiff.'},
    exposed: {title:'The north face', food:3, wood:2, oil:1, hope:4, note:'Thin stores. Two clear days turn to frost and fog.'}
  };
  function start(mode = 'normal') {
    const {food, wood, oil, hope} = modes[mode];
    const forecast = season();
    if (mode === 'exposed') {
      forecast[forecast.indexOf('clear',1)] = 'fog';
      forecast[forecast.indexOf('clear',1)] = 'frost';
    } else if (mode === 'sheltered') {
      forecast[forecast.indexOf('frost')] = 'clear';
      forecast[forecast.indexOf('storm')] = 'clear';
    }
    return dawn({
      version: 1, day: 1, mode, forecast, people: [...window.WINTER_STORY.initial],
      food, wood, oil, hope, lit: 0, dark: 0, unlit: 0, hungry: 0, cold: 0,
      improvements: [], flags: {}, records: [], won: false, reason: ''
    });
  }

  function rates(s) {
    const w = s.weather;
    return {
      food: (w === 'frost' || w === 'storm' ? 1 : 2) + Number(has(s, 'nets')),
      wood: w === 'snow' || w === 'storm' ? 1 : 2, oil: 1, hope: 1
    };
  }

  function plan(s) {
    const reply = s.letter.choices[s.choice];
    const effect = reply?.effect || {};
    const build = projects[s.build] || {};
    const people = s.people.filter(id => id !== effect.leave);
    if (effect.join && !people.includes(effect.join)) people.push(effect.join);
    const improvements = s.build ? [...s.improvements, s.build] : [...s.improvements];
    const hours = 6 + (effect.hours || 0) - (build.hours || 0) - Object.values(s.plan).reduce((a,b) => a+b, 0);
    const rate = rates(s);
    const amount = blank();
    const problems = [];
    if (hours < 0) problems.push(-hours + ' h');
    for (const id of stocks) {
      amount[id] = s[id] + rate[id] * s.plan[id] + (effect[id] || 0) - (build[id] || 0);
      if (id !== 'hope' && amount[id] < 0) problems.push(-amount[id] + ' ' + id);
    }
    const hopeBeforeCap = amount.hope;
    amount.hope = clamp(amount.hope);
    const w = s.weather;
    const cost = {
      food: Math.ceil((people.length + 1) / 2) - Number(improvements.includes('shelter')),
      wood: (w === 'frost' ? 4 : w === 'storm' || w === 'snow' ? 3 : 2) - Number(improvements.includes('stove')),
      oil: (w === 'fog' || w === 'storm') && !improvements.includes('lens') ? 2 : 1
    };
    const hungry = amount.food < cost.food;
    const cold = amount.wood < cost.wood;
    const light = s.beacon && amount.oil >= cost.oil;
    const loss = 2 * Number(hungry) + 2 * Number(cold) + Number(!light);
    const left = {
      food: Math.max(0, amount.food - cost.food),
      wood: Math.max(0, amount.wood - cost.wood),
      oil: amount.oil - (light ? cost.oil : 0),
      hope: clamp(amount.hope - loss)
    };
    return {hours, rate, people, improvements, amount, cost, hungry, cold, light, left, loss,
      reply, effect, problems, hopeBeforeCap};
  }

  function commit(s) {
    const p = plan(s);
    if (s.phase !== 'day' || !p.reply || p.problems.length) return s;
    const record = {
      day: s.day, weather: s.weather, from: s.letter.from, title: s.letter.title,
      body: s.letter.body, answer: p.reply.label, result: p.reply.result,
      light: p.light, hungry: p.hungry, cold: p.cold, loss: p.loss, build: s.build,
      people: p.people, join: p.effect.join, leave: p.effect.leave, left: p.left, plan: s.plan
    };
    const next = {
      ...s, ...p.left, phase: 'night', hours: p.hours, beacon: p.light, warm: !p.cold,
      people: p.people, flags: {...s.flags, ...p.effect.flags}, improvements: p.improvements,
      records: [...s.records, record], lit: s.lit + Number(p.light), dark: s.dark + Number(!p.light),
      unlit: p.light ? 0 : s.unlit + 1, hungry: s.hungry + Number(p.hungry), cold: s.cold + Number(p.cold)
    };
    if (!next.hope) next.reason = 'No hope remains. By dawn the houses will be empty.';
    else if (next.unlit >= 3) next.reason = 'Three dark nights in a row. The supply pilot strikes Greywake from the route.';
    else if (s.day === DAYS && next.lit < 9) next.reason = 'The pilot needed nine nights of light to chart the shifting ice. The channel is lost.';
    next.won = !next.reason && s.day === DAYS;
    return next;
  }

  function advance(s) {
    if (s.phase !== 'night') return s;
    if (s.reason || s.won) return {...s, phase: 'end'};
    return dawn({...s, day: s.day + 1});
  }

  // A save only needs the weather and player inputs. Reconstruct the ledger from those inputs.
  function pack(s) {
    return JSON.stringify({v: 1, mode:s.mode, forecast: s.forecast, phase: s.phase, days: [
      ...s.records.map(r => [r.plan, r.build, r.answer, r.light]),
      ...(s.phase === 'day' ? [[s.plan, s.build, s.letter.choices[s.choice]?.label ?? null, s.beacon]] : [])
    ]});
  }

  function unpack(raw) {
    const data = JSON.parse(raw);
    const valid = ok => { if (!ok) throw new Error('Unrecognised winter log'); };
    valid(data?.v === 1 && Array.isArray(data.days) && data.days.length >= 1 && data.days.length <= DAYS);
    valid(Array.isArray(data.forecast) && data.forecast.length === DAYS && data.forecast.every(w => Object.hasOwn(skies,w)));
    valid(['day','night','end'].includes(data.phase));
    const mode = data.mode ?? 'normal';
    valid(typeof mode === 'string' && Object.hasOwn(modes,mode));
    let s = dawn({...start(mode), forecast: data.forecast});
    data.days.forEach(([work, build, label, beacon], index) => {
      const current = index === data.days.length - 1;
      valid(s.phase === 'day' && typeof beacon === 'boolean');
      valid(build === null || (Object.hasOwn(projects,build) && !has(s,build)));
      for (const key of stocks) {
        valid(Number.isInteger(work[key]) && work[key] >= 0 && work[key] <= 24);
        s.plan[key] = work[key];
      }
      s.build = build;
      s.beacon = beacon;
      s.choice = label === null ? null : s.letter.choices.findIndex(c => c.label === label);
      valid(s.choice !== -1 && !plan(s).problems.length);
      if (current && data.phase === 'day') return;
      valid(s.choice !== null);
      s = commit(s);
      if (!current || data.phase === 'end') s = advance(s);
    });
    valid(s.phase === data.phase);
    return s;
  }

  window.Winter = {DAYS, stocks, jobs, skies, projects, modes, start, plan, commit, advance, pack, unpack, blank};
})();

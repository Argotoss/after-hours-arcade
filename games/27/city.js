// The workshop owns the board and the save. City jobs have stable string keys,
// so their drafts, seals and times cannot shift the original contract numbers.
(() => {
  'use strict';
  const E = window.FoundryEngine;
  const RUSH_TICKS = 60;
  const districts = {
    mill:   {name:'Lockside Mill', client:'Canal keepers', life:'The wheel lifts water into the high canal.'},
    garden: {name:'The Glasshouse', client:'Orchid gardeners', life:'A clockwork sunflower turns towards the light.'},
    bells:  {name:'Belfry Square', client:'Guild of bellringers', life:'A brass ringer marks the hour.'},
    bridge: {name:'Tramway Bridge', client:'The last conductor', life:'The great span lifts and the tram runs again.'},
    stars:  {name:'Star Hill', client:'Roof astronomers', life:'The observatory follows the evening stars.'},
    whale:  {name:'Cloud Docks', client:'Whale pilots', life:'The sky whale takes to the air.'}
  };
  // Four stops on each giant's winding key double as the delivery chimes.
  const chimes = {
    mill:[196,294,392,494], garden:[392,494,587,784], bells:[523,659,784,1047],
    bridge:[262,392,330,523], stars:[659,784,988,1175], whale:[147,220,294,440]
  };
  const shifts = [
    {id:'start', name:'First light', orders:window.FOUNDRY_CITY_START},
    {id:'works', name:'Grand works', orders:window.FOUNDRY_CITY_WORKS},
    {id:'night', name:'Night shift', orders:window.FOUNDRY_CITY_NIGHT}
  ].filter(shift => shift.orders);
  const jobs = new Map();
  const key = (id, shift) => 'city-' + id + '-' + shifts[shift].id;
  for (const [shift, book] of shifts.entries()) {
    for (const id of Object.keys(districts)) {
      const job = book.orders[id];
      jobs.set(key(id, shift), {...job, district:id, shift, key:key(id, shift),
        customer:districts[id].client, pick:job.pick || 'belt'});
    }
  }
  function available(job, records) {
    return job && (job.shift === 0 || !!records[key(job.district, job.shift - 1)]);
  }
  function stages(records) {
    return Object.fromEntries(Object.keys(districts).map(id => [id,
      shifts.slice(0,2).filter((_,shift) => records[key(id,shift)]).length]));
  }
  function progress(job, state) {
    let count = 0, need = 0;
    for (const [x,y,,qty] of job.goals) {
      count += Math.min(qty, state?.counts?.[E.index(x,y)] || 0);
      need += qty;
    }
    // Reserve the final movement for the last required parcel. Extra freight
    // cannot power the whole machine while one of its crates is still short.
    const power = count === need ? 4 : count ? 1 + Math.floor(3 * (count-1) / (need-1)) : 0;
    return {count, need, power};
  }
  // A set requires every crate. Surplus from a faster lane carries forward.
  function sets(job,state) {
    return Math.min(...job.goals.map(([x,y,,qty]) => Math.floor(state.counts[E.index(x,y)] / qty)));
  }
  function rushStatus(job,state) {
    const n = sets(job,state);
    return n + (n===1?' set':' sets') + ' · ' + (RUSH_TICKS-state.t) + ' ticks left';
  }
  function nextJob(job, records) {
    const list = [...jobs.values()];
    return list.find(j => j.district === job.district && j.shift === job.shift+1 && !records[j.key])
        || list.find(j => !records[j.key] && available(j,records));
  }
  function giant(job, power, live = false) {
    const label = districts[job.district].name;
    const drawing = window.FoundryGiant?.(job.district) || window.FoundryArt.product(job.goals[0][2]);
    return `<span class="city-giant" ${live?'id="city-live"':''} data-power="${power}"
      style="--power:${power/4}" role="img" aria-label="${label} · ${power} of 4 power">${drawing}</span>`;
  }
  function setPower(node, id, power) {
    if (node.dataset.power !== String(power)) {
      node.dataset.power = power;
      node.style.setProperty('--power', power/4);
      node.setAttribute('aria-label', districts[id].name + ' · ' + power + ' of 4 power');
    }
  }
  function updateLive(job, state) {
    const {power, count, need} = progress(job,state);
    const scene = document.getElementById('city-live');
    setPower(scene,job.district,power);
    const fraction = state.rush ? 1 - state.t/RUSH_TICKS : count/need;
    document.getElementById('city-gauge').style.setProperty('--delivered', fraction*100 + '%');
    const report = state.rush ? rushStatus(job,state) : count + ' of ' + need + ' supplied';
    const label = 'Inspect ' + districts[job.district].name + ' · ' + report;
    if (scene.parentElement.getAttribute('aria-label')!==label) scene.parentElement.setAttribute('aria-label',label);
    if (state.rush) document.getElementById('city-clock').textContent = report;
  }
  function ticket(job, state) {
    const district = districts[job.district];
    return `<div class="paper-top"><button class="ink city-back" data-action="city">${icon('city')}${district.name}</button>
      <button class="ink" data-action="hint">${icon('hint')} Hint</button></div>
      <button class="city-window" data-action="client" aria-label="Inspect ${district.name} and its delivery schedule">
        ${giant(job,progress(job,state).power,true)}<span id="city-gauge"></span>
      </button>
      ${state.rush ? '<h2 id="city-clock"></h2><p class="request">Rush hour · Refill every crate to send another set.</p>' :
      `<h2>${job.title}</h2><p class="request">“${job.request}”</p>`}`;
  }
  function skyline(records, visit = false) {
    const lights = stages(records);
    const awake = Object.keys(districts).filter(id => lights[id]).map(id => districts[id].name);
    const label = awake.length ? 'Awake districts · ' + awake.join(', ') : 'Six sleeping districts';
    const vista = window.FoundryPanorama(lights);
    return visit ? `<button class="city-view" data-action="tour" aria-label="Visit the giants · ${label}">
      ${vista}<span>Visit the giants ${icon('arrow')}</span></button>` :
      `<div class="city-view" role="img" aria-label="${label}">${vista}</div>`;
  }
  function visit(save, id) {
    const local = [...jobs.values()].filter(j => j.district===id);
    const first = local[0];
    const done = local.filter(j => save.records[j.key]);
    const next = local[done.length] || local.at(-1);
    const power = done.length ? 4 : progress(first,save.drafts[first.key]?.state).power;
    const district = districts[id];
    const tabs = Object.entries(districts).map(([k,d]) =>
      `<button data-visit="${k}" aria-pressed="${k===id}">${d.name}${save.records[key(k,0)]?icon('check'):''}</button>`
    ).join('');
    const stops = [0,1,2,3,4].map(n =>
      `<button class="key" data-wind="${n}" aria-pressed="${n===power}" ${n>power?'disabled':''}>${n || 'Off'}</button>`
    ).join('');
    const line = done.length ? done.at(-1).reply : first.request;
    return `<div class="city-tours" role="group" aria-label="Visit a district">${tabs}</div>
      <div id="city-visit" data-district="${id}">${giant(first,power)}</div>
      <div class="city-wind" role="group" aria-label="Winding key"><b>Winding key</b>${stops}</div>
      <p class="fine">${power===4?'Turn the key to replay each stage of the mechanism.': 'Each delivery opens more of the mechanism. Finish the first job to unlock all four stops.'}</p>
      <blockquote>“${line}”<cite>${district.client}</cite></blockquote>
      <div class="actions"><button class="key" data-action="city">City map</button>
      <button class="primary" data-city-job="${next.key}">${done.length===local.length?'Replay · ':''}${next.title} ${icon('arrow')}</button></div>`;
  }
  function board(save, level, shift, part) {
    const {records, drafts} = save;
    const complete = [...jobs.keys()].filter(k => records[k]);
    const gold = complete.filter(k => records[k].gold).length;
    const jobCards = Object.entries(districts).map(([id,district]) => {
      const job = jobs.get(key(id, shift));
      const record = records[job.key], locked = !available(job,records);
      const state = drafts[job.key]?.state;
      const {count, need} = progress(job,state);
      const info = locked ? 'Finish ' + shifts[shift-1].name + ' here' :
        state?.rush && state.t<RUSH_TICKS ? 'Rush · ' + rushStatus(job,state) :
        record ? record.best + ' parts · ' + record.time + ' ticks' + (record.rush!=null?' · Rush ×'+record.rush:'') :
        count ? count + ' / ' + need + ' delivered' :
        job.goals.map(g => E.GOODS[g[2]] + ' ×' + g[3]).join(' · ');
      return `<button class="city-job ${job.key===level?'active':''} ${record?'done':''}" data-city-job="${job.key}" ${locked?'disabled':''}>
        ${part(job.goals.at(-1)[2])}
        <span><small>${district.name}</small><b>${job.title}</b><span>${info}</span></span>
        ${icon(locked?'lock':record?.gold?'star':record?'check':'arrow')}
      </button>`;
    }).join('');
    const tabs = shifts.map((s,i) => {
      const n = Object.keys(districts).filter(id => records[key(id,i)]).length;
      return `<button data-city-shift="${i}" aria-pressed="${i===shift}">${s.name}<small>${n} / 6</small></button>`;
    }).join('');
    const note = [
      'Pick any district. Each delivery powers its giant. Finish a job to open the next shift there.',
      'Build the six great mechanisms. Each one brings a district to full power.',
      'The city never sleeps. Tackle a new freight puzzle at each working landmark.'
    ][shift];
    return {
      eyebrow:`${complete.length} / ${jobs.size} jobs · ${gold} gold seals`,
      content:`${skyline(records,true)}<div class="city-tabs" role="group" aria-label="Shift">${tabs}</div>
        <p class="city-note">${note}</p><div class="city-jobs">${jobCards}</div>`
    };
  }
  function manifest(job, state, part) {
    const streams = job.sources.filter(s => Array.isArray(s[2]));
    if (!streams.length) return '';
    return `<div class="city-manifest"><p>Mixed IN hoppers repeat the sequence below. A jam holds the next item.</p>
      ${streams.map(([x,y,items]) => {
        const pos = state.counts[E.index(x,y)] % items.length;
        return `<div><b>${String.fromCharCode(65+x)}${y+1}</b>${items.map((item,k) =>
          `<span ${k===pos?'class="up-next"':''}>${part(item)}<small>${k===pos?'Next · ':''}${E.GOODS[item]}</small></span>`
        ).join('')}</div>`;
      }).join('')}</div>`;
  }
  window.FoundryCity = {jobs, shifts, districts, chimes, RUSH_TICKS, sets, rushStatus, available, progress, nextJob, giant, updateLive,
    ticket, board, manifest, skyline, visit, setPower};
})();

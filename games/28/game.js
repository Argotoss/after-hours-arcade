(function game() {
  'use strict';
  const W = window.Winter, story = window.WINTER_STORY, art = window.WINTER_ART;
  const $ = id => document.getElementById(id);
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const prose = text => String(text || '').split('\n\n').map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const key = 'greywake.long-winter.1';
  const pastimes = [
    ['fieldbook','Island almanac','Seasonal customs and forgotten crafts'],
    ['lab1','Ice Pilot','Rescue stranded sailors in six frozen bays'],
    ['lab2','Tide Market','Trade supplies across three island harbours'],
    ['lab3','Fog Signals','Remember the flags before the fog rolls in'],
    ['lab4','Chart Maker','Mark reefs and buoys, then sail your own route'],
    ['prisms','The Prism Room','Turn mirrored lenses to light a passage home']
  ];
  function companions() {
    return '<h3>From the chart room</h3>' + pastimes.map(([slug,title,subtitle]) =>
      `<a class="field-link" href="extras/${slug}/index.html" target="_blank" rel="noopener">${icon(slug==='fieldbook'?'book':'wave')}<span>${esc(title)}<small>${esc(subtitle)}</small></span>${icon('right')}</a>`
    ).join('');
  }
  const dialog = $('sheet'), page = $('page');
  let s, saveOkay = true, sceneKey, openPage, previousFocus, toastTimer, imported;
  const weatherIcon = w => icon(({clear:'sun',frost:'snow'})[w] || w);
  const signed = n => (n > 0 ? '+' : '') + n;
  const sky = w => W.skies[w];
  const btn = (act, label, cls = 'secondary', id = '') => `<button class="${cls}" data-act="${act}" data-id="${id}">${label}</button>`;
  const heading = (over, title) => `<div class="over">${esc(over)}</div><h2 id="modal-title" tabindex="-1">${esc(title)}</h2>`;
  const saved = () => {
    try { localStorage.setItem(key, W.pack(s)); saveOkay = true; }
    catch { saveOkay = false; }
    saveLabel();
  };
  function saveLabel() {
    $('save-status').innerHTML = icon(saveOkay ? 'check' : 'warning') + (saveOkay ? 'Auto-saved' : 'Save to file');
  }
  function say(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3200);
  }
  function actScene(p) {
    const light = p ? p.light : s.beacon;
    const warm = p ? !p.cold : s.warm;
    const people = p ? p.people : s.people;
    const phase = s.phase === 'end' ? (s.won ? 'day' : 'night') : s.phase;
    const improvements = p ? p.improvements : s.improvements;
    const hope = p ? p.left.hope : s.hope;
    // The illustration uses three morale states. Keep the existing SVG for unchanged views.
    const tag = [phase, s.day, s.weather, warm, light, people, improvements, hope<3, hope>=5].join('/');
    if (tag !== sceneKey) {
      $('landscape').innerHTML = art.scene({...s, phase, beacon:light, warm, people, improvements, hope});
      $('landscape').setAttribute('aria-label',`Greywake Island by ${phase}. ${sky(s.weather).name}. The beacon is ${light?'lit':'dark'}. The cottages are ${warm?'warm':'cold'}.`);
      sceneKey = tag;
    }
    const w = sky(s.weather);
    $('date').innerHTML = `<span class="weather-icon">${phase === 'night' ? icon('moon') : weatherIcon(s.weather)}</span>
      <span class="date-copy"><strong>${s.phase === 'night'?'Night':'Day'} ${s.day} <small>of 14</small></strong><span>${w.name} <i>·</i> ${w.temp}C</span></span>${icon('right')}`;
    $('villagers').innerHTML = `${icon('people')} ${people.length + 1} islanders ${icon('right')}`;
    $('mail').hidden = !p;
    if (p) {
      $('mail').classList.toggle('answered', !!p.reply);
      $('mail').innerHTML = `${envelope}<span><span class="over">${p.reply ? 'Reply ready' : 'New letter'}</span><b>${esc(s.letter.from)}</b></span>${icon(p.reply ? 'check' : 'right')}`;
    }
  }

  function workCard(id, p) {
    const n = s.plan[id];
    const max = !p.hours || (id === 'hope' && p.hopeBeforeCap >= 10);
    const minus = W.plan({...s, plan:{...s.plan,[id]:n-1}});
    return `<article class="job ${n ? 'active' : ''}">
      <button class="job-art" data-act="plus" data-id="${id}" tabindex="-1" ${max?'disabled':''}>
        ${tradeArt(id)}<strong>${W.jobs[id]}</strong><span>+${p.rate[id]} ${id} <i>/ h</i></span>
      </button>
      <div class="stepper">
        <button data-act="minus" data-id="${id}" aria-label="Remove one hour from ${W.jobs[id]}" ${!n?'disabled':''} ${minus.problems.length && n ? 'title="Reserved by a project or letter"' : ''}>${icon('minus')}</button>
        <span aria-label="${n} hours assigned">${n} <small>h</small></span>
        <button data-act="plus" data-id="${id}" aria-label="Add one hour to ${W.jobs[id]}" ${max?'disabled':''}>${icon('plus')}</button>
      </div>
    </article>`;
  }
  function duskRow(p, id) {
    const short = p.amount[id] < p.cost[id];
    const label = {food:'Food', wood:'Firewood',oil:'Oil'}[id];
    return `<span class="need ${short?'low':''}" title="${label} needed tonight">${stockArt(id)}<b>${p.cost[id]}</b> ${id} ${icon(short?'warning':'check')}</span>`;
  }
  function daylight(p) {
    const hours = p.hours;
    const marks = Array.from({length:6}, (_, i) => `<i class="${i<hours?'full':''}"></i>`).join('');
    const building = W.projects[s.build];
    return `<div class="day-board">
      <section class="work">
        <div class="section-title"><h2>Today’s work</h2><i class="rule"></i>
          <div class="daylight" title="Six hours of daylight each day">${icon('sun')} <span class="segments">${marks}</span><b>${hours} ${hours===1?'hour':'hours'} left</b></div>
          <button class="undo" data-act="undo" aria-label="Clear today's plan" title="Clear today's plan" ${s.choice===null && hours===6 && !s.build && s.beacon?'disabled':''}>${icon('reset')}</button>
        </div>
        <div class="jobs">${W.stocks.map(id=>workCard(id,p)).join('')}
          <article class="job project ${s.build?'active':''}"><button data-act="workshop" class="job-art">${tradeArt('workshop')}<strong>Workshop</strong><span>${building ? esc(building.name) : `${s.improvements.length} of 4 built`}</span></button>
            ${btn('workshop', `${building?'Change':'Build'} ${icon('right')}`, 'build-button')}</article>
        </div>
      </section>
      <section class="tonight">
        <div class="tonight-head">${icon('moon')}<h2>Tonight</h2>${btn('stores',icon('help'),'info')}</div>
        <div class="needs">${duskRow(p,'food')}${duskRow(p,'wood')}</div>
        <button class="beacon" role="switch" aria-checked="${s.beacon}" data-act="beacon">
          <span class="switch"></span><b>Light the beacon</b><span class="need ${s.beacon && !p.light?'low':''}">${stockArt('oil')}${p.cost.oil} oil</span>
        </button>
        ${p.loss ? `<button class="risk" data-act="stores">${icon('warning')} ${p.left.hope===0 || (!p.light && s.unlit>=2) ? 'Last night at this rate' : 'Tonight costs '+p.loss+' hope'}</button>` : ''}
        <button class="end-day" data-act="endday">End day ${icon('arrow')}</button>
      </section>
    </div>`;
  }
  function nightView() {
    const r = s.records.at(-1), done = s.reason || s.won;
    const summary = [
      r.light ? 'The lamp held' : 'A dark watch',
      r.hungry ? 'Empty bowls' : 'All fed',
      r.cold ? 'Cold hearths' : 'Warm homes'
    ];
    return `<section class="aftermath">
        <article><div class="over">Night ${s.day} &nbsp;·&nbsp; ${esc(r.from)}</div>
        <h2>${esc(r.answer)}</h2>${prose(r.result)}
        ${r.build ? `<p class="built">${icon('check')} ${W.projects[r.build].name} completed.</p>`:''}</article>
        <aside><div class="outcomes">${summary.map((t,i)=>`<span>${icon([!r.light,r.hungry,r.cold][i]?'warning':'check')} ${t}</span>`).join('')}</div>
        ${r.loss?`<b class="red">−${r.loss} hope overnight</b>`:''}
        ${btn('advance',`${done?'Read the ending':'Begin day '+(s.day+1)} ${icon('arrow')}`,'primary')}</aside></section>`;
  }
  function endView() {
    const ending = story.ending(s);
    return `<section class="aftermath ending"><article><div class="over">${s.won?'First thaw':'The last watch'} · ${s.lit} of ${s.day} nights lit</div>
      <h2>${esc(ending.title)}</h2>${s.reason?`<p class="red">${esc(s.reason)}</p>`:''}${prose(ending.body)}</article>
      <aside><h3>The winter ledger</h3>${tally()}${btn('journal','Read the journal','secondary')}${btn('reset','Another winter '+icon('arrow'),'primary')}</aside></section>`;
  }
  function render() {
    const p = s.phase === 'day' ? W.plan(s) : null;
    document.body.dataset.phase = s.phase;
    $('stores').innerHTML = W.stocks.map(id => {
      const diff = p ? p.amount[id] - s[id] : 0;
      return `<span class="stock">${stockArt(id)}<span><small>${id}</small><strong>${s[id]}${diff ? `<em class="${diff<0?'negative':''}">${signed(diff)}</em>`:''}</strong></span></span>`;
    }).join('');
    actScene(p);
    $('board').innerHTML = p ? daylight(p) : s.phase === 'night' ? nightView() : endView();
    if (p) $('announce').textContent = `${p.hours} hours left. Tonight costs ${p.cost.food} food, ${p.cost.wood} wood and ${p.cost.oil} oil to light the beacon. ${p.loss} hope lost.`;
    saveLabel();
  }
  function update(next, announce, cue='tap') {
    const active = document.activeElement;
    const focusAct = active?.dataset.act, focusId = active?.dataset.id;
    s = next;
    saved();
    render();
    if (focusAct && !active.isConnected) {
      const targets = document.querySelectorAll('#board [data-act]');
      const target = Array.from(targets).find(t=>t.dataset.act===focusAct && t.dataset.id===focusId);
      if (target && !target.disabled) target.focus({preventScroll:true});
      else if (target?.closest('.stepper')) target.closest('.stepper').querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    }
    if (announce) say(announce);
    WinterSound.play(cue);
  }
  function tally() {
    const needed = Math.max(0,9-s.lit);
    const remaining = W.DAYS-s.records.length;
    const pilot = !needed ? 'The pilot has enough bearings.' :
      needed > remaining ? 'Too few nights remain to guide the pilot home.' :
      `Light ${needed} of the next ${remaining} ${remaining===1?'night':'nights'} to guide the pilot home.`;
    return `<div class="tally"><span>Beacon lit <b>${s.lit} / 14</b></span><span>Dark nights in a row <b>${s.unlit} / 3</b></span><span>Hungry nights <b>${s.hungry}</b></span><span>Cold nights <b>${s.cold}</b></span>
      ${s.phase==='end'||s.reason?'':'<small>'+pilot+'</small>'}</div>`;
  }

  function effectText(e = {}) {
    return ['hours', ...W.stocks].filter(k=>e[k]).map(k=>`<span class="${e[k]<0?'cost':'gain'}">${signed(e[k])} ${k==='hours'?'h':k}</span>`).join('');
  }
  function letterPage() {
    const l = s.letter;
    const clear = W.plan({...s,choice:null});
    const choices = l.choices.map((c,i)=>{
      const p = W.plan({...s,choice:i});
      return `<button class="choice ${i === s.choice?'chosen':''}" data-act="choose" data-id="${i}" ${p.problems.length?'disabled':''}>
        <strong>${esc(c.label)} ${i === s.choice ? icon('check'):''}</strong>
        <span>${esc(c.hint)}</span><span class="prices">${effectText(c.effect)}</span>
        ${p.problems.length?`<span class="cost">Need ${p.problems.join(' and ')} more. Adjust today’s work.</span>`:''}
      </button>`;
    }).join('');
    return `<div class="mail-heading">${envelope}${heading('Day '+s.day+'  ·  '+l.from,l.title)}</div>
      <div class="letter-copy">${prose(l.body)}</div><div class="options">${choices}</div>
      <div class="modal-foot">${s.choice!==null && !clear.problems.length
        ?btn('unreply','Withdraw reply','text-action')
        :'<small>Replies can change until dusk.</small>'}${btn('close','Back to work','text-action')}</div>`;
  }
  function workshopPage() {
    return heading('The boat shed','Workshop') + '<p>Plan one project per day. Stoves, kitchen and lens work tonight. New nets go out tomorrow.</p><div class="options">' +
      Object.entries(W.projects).map(([id,b])=>{
        const built = s.improvements.includes(id), selected = s.build===id;
        const p = W.plan({...s,build:selected?null:id});
        return `<button class="choice ${selected?'chosen':''}" data-act="build" data-id="${id}" ${built||p.problems.length?'disabled':''}>
         <strong>${b.name} ${built?'· Built':selected?'· Remove from plan':''}</strong>
         <span>${b.desc}</span>${built?'':`<span class="prices">${effectText({hours:-b.hours,wood:-b.wood,oil:-(b.oil||0)})}</span>`}
         ${!built && p.problems.length?`<span class="cost">Need ${p.problems.join(' and ')} more.</span>`:''}</button>`;
      }).join('') + '</div>';
  }
  function peoplePage() {
    const p = s.phase === 'day' ? W.plan(s) : null;
    const list = p ? p.people : s.people;
    const pic = art.cottage?.({...s,people:list, improvements:p?p.improvements:s.improvements,
      warm:p?!p.cold:s.warm, beacon:p?p.light:s.beacon, phase:s.phase==='day'||s.won?'day':'night'});
    return heading('Greywake Island',`${list.length+1} at the table`) +
      (pic?`<div class="cutaway">${pic}</div>`:'') +
      `<p>You keep the light. Each pair of islanders shares one food each night, with a portion for anyone left over.</p>` +
      list.map(id=>{const c=story.people[id];return `<div class="entry"><h3>${esc(c.name)} <small>${esc(c.role)}</small></h3>${prose(c.bio)}</div>`;}).join('') +
      (p?.effect.leave ? `<p>${esc(story.people[p.effect.leave].name)} will take the boat at dusk.</p>`:'');
  }
  function promises() {
    const items = story.promises?.(s) || [];
    return items.length?`<h3>Promises</h3>${items.map(t=>`<div class="promise">${esc(t)}</div>`).join('')}`:'';
  }
  function journalPage() {
    return heading('Greywake light station · '+W.modes[s.mode].title,'Keeper’s journal') +
      `<div class="journal-tabs">${btn('forecast','Weather')}${btn('people','Islanders')}${btn('help','How to play')}</div>` +
      `<div class="track">${Array.from({length:14},(_,i)=>`<span title="Night ${i+1}" class="${s.records[i] ? s.records[i].light?'lit':'dark' : ''}">${i+1}</span>`).join('')}</div>` +
      `<p>Keep the lamp burning for at least nine nights. Three dark nights in a row or no hope ends the watch.</p>${promises()}${tally()}` +
      `<h3>Letters &amp; decisions</h3>${s.phase==='day'?btn('letter',`Day ${s.day} · ${esc(s.letter.title)} ${icon('right')}`,'today-entry'):''}` +
      [...s.records].reverse().map(r=>`<details class="entry"><summary>Day ${r.day} · ${esc(r.title)}</summary>
        <div class="over">${esc(r.from)} · ${sky(r.weather).name}</div>${prose(r.body)}
        <h3>${esc(r.answer)}</h3>${prose(r.result)}
        <small>${r.light?'Lit':'Dark'} · ${r.cold?'Cold':'Warm'} · ${r.hungry?'Hungry':'Fed'}${r.build?' · Built '+W.projects[r.build].name:''}</small></details>`).join('') + companions();
  }
  function storesPage() {
    const p = s.phase==='day'?W.plan(s):null;
    return heading('The lighthouse pantry','Stores') +
      (p?`<p>The top bar shows morning supplies and planned changes. Here’s what will be left after supper.</p><table><thead><tr><th>Stores</th><th>Now</th><th>Plan</th><th>Night</th><th>Left</th></tr></thead><tbody>${W.stocks.map(id=>`<tr><th>${stockArt(id)} ${id}</th><td>${s[id]}</td><td>${signed(p.amount[id]-s[id])}</td><td>${signed(p.left[id]-p.amount[id])}</td><td>${p.left[id]}</td></tr>`).join('')}</tbody></table>
        ${riskText(p)}<p>${sky(s.weather).note}</p>`:'') +
      `<p>Each hungry or cold night costs two hope. An unlit beacon costs one. If the lamp runs short, the oil stays in the can.</p>${tally()}${btn('help','How to play','text-action')}`;
  }
  function forecastPage() {
    return heading('Weather glass','The next tides') +
      s.forecast.slice(s.day-1,s.day+2).map((w,i)=>`<div class="entry forecast">${weatherIcon(w)}<div><div class="over">${['Today','Tomorrow','Day '+(s.day+2)][i]}</div><h3>${sky(w).name} · ${sky(w).temp}C</h3><p>${sky(w).note}</p></div></div>`).join('') +
      '<p>Beyond two days the needle spins. The first thaw is due after night fourteen.</p>';
  }
  function helpPage() {
    return heading('A keeper’s duties','How to play') +
      `<p>Keep Greywake alive through fourteen nights. Give the supply pilot at least <b>nine lit nights</b>. Three dark nights in a row or zero hope ends your watch.</p>
       <h3>Spend the daylight</h3><p>Each day brings six hours. Use + and − to plan work. Fish for food, chop wood for warmth, render oil for the lamp or sit with someone to raise hope. It can reach ten. Unused hours expire.</p>
       <h3>Read the letter</h3><p>Choose an answer before dusk. A reply may need stock or daylight. You can revise work and replies until you end the day. The curved arrow clears the whole plan.</p>
       <h3>Watch the weather</h3><p>Select the day to see the forecast, or the stores to see projected supplies. Yellow checks mean there’s enough. Hunger and cold each cost two hope. Darkness costs one. Nights consume available food and wood, even when short.</p>
       <h3>Leave something behind</h3><p>Build in the workshop to ease the harder nights. Open the journal to read old letters, track promises and visit the island almanac.</p>
       <p class="keys">L · Letter &nbsp; J · Journal &nbsp; W · Workshop &nbsp; M · Sound &nbsp; ? · Help &nbsp; Esc · Close</p>`;
  }
  function riskText(p) {
    const issues = [];
    if (p.hungry) issues.push('Food runs out. −2 hope.');
    if (p.cold) issues.push('The cottages go cold. −2 hope.');
    if (!p.light) issues.push('The beacon stays dark. −1 hope.');
    if (!p.left.hope || (!p.light && s.unlit===2)) issues.push('This will end your watch.');
    if (s.day === 14 && s.lit + Number(p.light)<9) issues.push('The pilot will have fewer than nine lit nights.');
    return issues.map(t=>`<p class="red">${t}</p>`).join('');
  }
  function settingsPage() {
    return heading('The Long Winter','Keeper’s desk') +
      `<div class="settings-grid">${btn('help',icon('help')+' How to play')}${btn('sound',icon(WinterSound.on?'sound':'mute')+(WinterSound.on?' Turn sound off':' Turn sound on'))}
      ${btn('export',icon('down')+' Save to file')}${btn('import',icon('book')+' Load file')}</div>
      <p>${saveOkay?'This winter saves automatically in this browser on this device.':'Browser saving is unavailable. Use Save to file before leaving.'} A file lets you carry your winter to another browser or return to an earlier watch.</p>
      ${btn('reset',icon('reset')+' Start a new winter','secondary danger')}`;
  }
  function open(name) {
    openPage = name;
    const pages = {
      letter:letterPage, workshop:workshopPage, people:peoplePage, journal:journalPage,
      stores:storesPage, forecast:forecastPage, help:helpPage, settings:settingsPage,
      reset:() => heading('Start over','Another winter?')+
        '<p>Choosing a winter replaces your current game and journal. Save a copy first to keep them.</p><div class="options">'+
        Object.entries(W.modes).map(([id,m])=>btn('new',
          `<strong>${m.title}</strong><span>${m.note}</span><span>${m.food} food · ${m.wood} wood · ${m.oil} oil · ${m.hope} hope</span>`,'choice',id)).join('')+
        '</div><div class="actions">'+btn('close','Cancel')+btn('export','Save copy')+'</div>',
      load:() => heading('Restore a winter','Return to day '+imported.day+'?') + '<p>This replaces the winter in this browser with your saved file.</p><div class="actions">'+btn('close','Cancel')+btn('restore','Load winter','primary')+'</div>',
      risk:() => {
        const p = W.plan(s);
        return heading('Dusk on day '+s.day, p.loss?'Before the light goes':'Leave daylight unused?')+
          riskText(p)+(p.hours?`<p>${p.hours} ${p.hours===1?'hour remains':'hours remain'} unused. Daylight does not carry over.</p>`:'')+
          '<div class="actions">'+btn('close','Back to work')+btn('settle','End day','primary')+'</div>';
      }
    };
    if (!dialog.open) previousFocus = document.activeElement;
    page.innerHTML = pages[name]();
    dialog.dataset.page = name;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('modal-title').focus({preventScroll:true});
  }
  function close() {
    dialog.close();
    openPage = null;
    if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
  }
  function move(next, cue) {
    close();
    update(next, '', cue);
    window.scrollTo({top:0, behavior:'instant'});
    const target = document.querySelector('#board h2');
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
  function soundLabel() {
    $('sound').innerHTML = icon(WinterSound.on?'sound':'mute');
    $('sound').setAttribute('aria-pressed',String(WinterSound.on));
    $('sound').title = 'Turn sound '+(WinterSound.on?'off':'on')+' (M)';
    $('sound').setAttribute('aria-label',$('sound').title);
  }
  document.addEventListener('winter-sound',soundLabel);
  function toggleSound() {
    WinterSound.toggle();
    soundLabel();
    if (openPage==='settings') open('settings');
  }
  function handle(act,id) {
    const day = s.phase==='day';
    if (['workshop','letter','plus','minus','undo','choose','build','beacon','endday','settle'].includes(act) && !day) return;
    if (['letter','workshop','people','forecast','stores','journal','help','settings','reset'].includes(act)) {
      WinterSound.play('paper');
      return open(act);
    }
    switch(act) {
      case 'close': return close();
      case 'plus':
      case 'minus': {
        const n = s.plan[id] + (act==='plus'?1:-1);
        const next = {...s,plan:{...s.plan,[id]:n}};
        if (n<0) return;
        const p = W.plan(next);
        if (p.problems.length) return say('These supplies are reserved. Change the letter or project first.');
        update(next);
        break;
      }
      case 'undo': return update({...s,plan:W.blank(),build:null,choice:null,beacon:true},'Day plan cleared');
      case 'beacon': return update({...s,beacon:!s.beacon});
      case 'unreply':
        if (day && !W.plan({...s,choice:null}).problems.length) {
          close();
          update({...s,choice:null},'Reply withdrawn','paper');
        }
        break;
      case 'choose': {
        const next = {...s,choice:Number(id)};
        if (W.plan(next).problems.length) return;
        close();
        return update(next,'Reply ready for dusk','paper');
      }
      case 'build': {
        const next = {...s,build:s.build===id?null:id};
        if (W.plan(next).problems.length) return;
        close();
        return update(next,next.build?'Project planned':'Project removed');
      }
      case 'endday': {
        const p = W.plan(s);
        if (!p.reply) return open('letter');
        if (p.loss || p.hours || p.left.hope===0 || (s.day===14 && s.lit+Number(p.light)<9)) return open('risk');
        return move(W.commit(s),'bell');
      }
      case 'settle': return move(W.commit(s),'bell');
      case 'advance': return move(W.advance(s),'dawn');
      case 'sound': return toggleSound();
      case 'new': return move(W.start(id),'dawn');
      case 'export': {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([W.pack(s)],{type:'application/json'}));
        a.download = `greywake-day-${s.day}-${s.phase}.json`;
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),10000);
        break;
      }
      case 'import': return $('import').click();
      case 'restore': return move(imported,'dawn');
    }
  }
  $('import').addEventListener('change',async e=>{
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      if (f.size>100000) throw Error();
      imported = W.unpack(await f.text());
      open('load');
    } catch {
      close();
      say('Could not read that winter. Please choose a Greywake save file.');
    }
  });
  document.addEventListener('click',e=>{
    const b = e.target.closest('button[data-act]');
    if (b && !b.disabled) handle(b.dataset.act,b.dataset.id);
    else if (e.target===dialog) {
      const r=dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) close();
    }
  });
  dialog.addEventListener('cancel',e=>{ e.preventDefault(); close(); });
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || dialog.open || !$('convoy').hidden) return;
    const act = ({l:'letter',j:'journal',w:'workshop',m:'sound','?':'help'})[e.key.toLowerCase()];
    if (act) { e.preventDefault(); handle(act); }
  });
  document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=icon(node.dataset.icon));
  try {
    const old = localStorage.getItem(key);
    s = old ? W.unpack(old) : W.start();
    if (!old) saved();
  } catch {
    s = W.start();
    saveOkay = false;
  }
  render();
})();

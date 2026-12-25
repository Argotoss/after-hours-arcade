'use strict';
(() => {
  const moods = {
    easy: ['Slow Tide', 'Relax & create', '#a8d7b4'],
    puzzle: ['Mind Bend', 'Solve puzzles', '#ffcd67'],
    rush: ['Full Tilt', 'Chase the action', '#ff744f']
  };
  const main = document.querySelector('main');
  const drawer = document.querySelector('#collection');
  const status = document.querySelector('[role=status]');
  const savedLabel = document.querySelector('#save');
  const byId = new Map(games.map(game => [game.id, game]));
  const key = 'after-hours:runs:1';
  const pad = n => String(n).padStart(2,'0');
  const pick = items => items[Math.floor(Math.random() * items.length)];
  const validLength = n => [3,4,5].includes(n);
  const validTicket = r => r && typeof r.mood === 'string' && Object.hasOwn(moods, r.mood)
    && typeof r.serial === 'string' && /^\d{6}$/.test(r.serial);
  const validId = (mood,id) => byId.has(id) && Object.hasOwn(runGoals[mood],id);
  const validRun = r => validTicket(r) && Array.isArray(r.ids) && validLength(r.ids.length)
    && r.ids.every(id => validId(r.mood,id)) && new Set(r.ids).size === r.ids.length
    && Number.isInteger(r.index) && r.index >= 0 && r.index < r.ids.length;
  const validStub = s => validTicket(s) && Array.isArray(s.titles) && validLength(s.titles.length)
    && s.titles.every(title => typeof title === 'string') && typeof s.date === 'string';
  let view = 'desk';
  let memoryOnly = false;
  let state = restore();
  let visibleStubs = 6;

  // A file opened directly may have no persistent storage. The current history
  // entry still travels with the player when they use Back from a game.
  function restore() {
    let saved = history.state?.[key];
    if (!saved) {
      try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    }
    return {
      run:validRun(saved?.run) ? saved.run : null,
      stubs:Array.isArray(saved?.stubs) ? saved.stubs.filter(validStub) : [],
      length:validLength(saved?.length) ? saved.length : 3
    };
  }
  function save() {
    memoryOnly = false;
    try {
      localStorage.setItem(key,JSON.stringify(state));
      if (history.state?.[key]) history.replaceState(null,'');
      savedLabel.textContent = 'Saved on this device';
    } catch {
      try {
        history.replaceState({[key]:state},'');
        savedLabel.textContent = 'Tab only · Use Back to keep your progress';
      } catch {
        memoryOnly = true;
        savedLabel.textContent = 'Storage unavailable · Games open in a new tab';
      }
    }
  }

  function options(mood, used) {
    return Object.keys(runGoals[mood]).filter(id => byId.has(id) && !used.includes(id));
  }
  function draw(mood, used, skipped=[]) {
    const pool = options(mood,used);
    const fresh = pool.filter(id => !skipped.includes(id));
    const choices = fresh.length ? fresh : pool;
    const families = new Set(used.map(id => byId.get(id).number));
    const varied = choices.filter(id => !families.has(byId.get(id).number));
    return pick(varied.length ? varied : choices);
  }
  function start(mood) {
    const ids = [];
    const recent = state.stubs.find(stub => stub.mood === mood)?.titles || [];
    const last = options(mood,[]).filter(id => recent.includes(byId.get(id).title));
    while (ids.length < state.length) {
      const id = draw(mood,ids,last);
      if (!id) {
        const intro = main.querySelector('.intro p');
        intro.textContent = 'This mood has too few games installed. Choose another mood or a shorter run.';
        status.textContent = intro.textContent;
        return;
      }
      ids.push(id);
    }
    const serial = String(Math.floor(Math.random()*900000)+100000);
    state.run = {mood, ids, index:0, played:false, serial, skipped:[]};
    save();
    show('route');
  }
  const prints = new Map(Object.keys(moods).map(mood => [mood, runMotif(mood)]));
  function desk() {
    return `<div class="intro"><h1 class="title">Challenge <em>Runs</em></h1>
      <p>Choose a mood and play through your ticket to earn a keepsake.</p>
      <div class="length" role="group" aria-label="Run length">Games ${[3,4,5].map(n=>`<button data-size="${n}" aria-pressed="${n===state.length}">${n}</button>`).join('')}</div></div>
      <div class="tickets">${Object.entries(moods).map(([mood,[name,tag,color]],i)=>`
        <button class="ticket" aria-label="${name} · ${tag} · Draw ticket · ${state.length} games" style="--accent:${color}" data-start="${mood}">
          <span class="issue">Route ${pad(i+1)} <span>★ &nbsp; ${state.length} games</span></span>
          <span class="art">${prints.get(mood)}</span>
          <strong>${name}</strong><span class="tag">${tag}</span>
          <span class="tear">Draw ticket <i aria-hidden="true"></i><span>↗</span></span>
        </button>`).join('')}</div>`;
  }
  function cover(game,mood) {
    const image = game.image ? `<img alt="" src="../../${game.image}">` : '';
    return `<div class="coverbox">${(!game.family && printCover(game.number)) || prints.get(mood)}${image}</div>`;
  }
  function actions(r,i) {
    if (i < r.index) return '<b class="stamp">Cleared ✓</b>';
    if (i > r.index) return i === r.index+1 ? 'Up next' : i === r.ids.length-1 ? 'Final stop' : 'On deck';
    const game = byId.get(r.ids[i]);
    return `
      ${r.played ? '<button class="primary" data-act="stamp">Mark complete ✓</button>' : ''}
      <a ${memoryOnly?'target="_blank" rel="noopener"':''} class="${r.played?'':'primary'}" href="../../${game.href}" data-act="play">${r.played?'Play again':'Play game →'}</a>
      ${options(r.mood,r.ids).length ? '<button data-act="roll">Reroll</button>' : ''}`;
  }
  function route(r) {
    return `<div class="intro"><div class="eyebrow">Ticket № ${r.serial} &nbsp; · &nbsp; ${r.index} / ${r.ids.length} stamped</div>
      <h1>${moods[r.mood][0]}</h1>
      <p>${r.played ? 'Met the goal? Mark it complete on your honor, try again or reroll.' : memoryOnly ? 'Play in the new tab, then come back here to stamp your ticket.' : 'Play the highlighted game. Use your browser’s <b>Back</b> button to return and stamp it.'}</p></div>
      <ol class="route">${r.ids.map((id,i)=>{
        const game = byId.get(id);
        const current = i === r.index;
        return `<li ${current?'aria-current="step"':''} class="${current?'current':i<r.index?'done':'later'}">
          <span class="number">${pad(i+1)}</span>${cover(game,r.mood)}
          <div class="goal"><h2>${game.title}</h2><p>${runGoals[r.mood][id]}</p></div>
          <div class="actions">${actions(r,i)}</div></li>`;
      }).join('')}</ol>
      <div class="buttons">
        <button class="plain" data-act="change">Change run</button>
        ${r.index && !r.played ? '<button class="plain" data-act="undo">Undo last stamp</button>' : ''}
      </div>`;
  }
  function stub(s) {
    const art = runSouvenir(s);
    return `<article class="souvenir">${art}<a class="primary" href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(art)}" download="after-hours-${s.serial}.svg">Save ticket ↓</a> <button class="plain" data-act="print">Print</button></article>`;
  }
  function show(next, focus=true) {
    view = next;
    const r = state.run;
    drawer.setAttribute('aria-pressed',String(view==='drawer'));
    document.title = (view==='route' ? moods[r.mood][0]+' · '+(r.index+1)+'/'+r.ids.length :
      view==='win' ? 'Run complete' : view==='drawer' ? 'Keepsakes' : 'Challenge Runs') + ' · After Hours';
    drawer.querySelector('b').textContent = state.stubs.length;
    main.style.setProperty('--accent', r ? moods[r.mood][2] : '#ffcd67');
    if (view === 'route') main.innerHTML = route(r);
    else if (view === 'desk') main.innerHTML = desk();
    else if (view === 'change') main.innerHTML = '<div class="intro"><h1>Change run?</h1><p>This retires your current ticket and its stamps. Your keepsakes stay safe.</p><button class="primary" data-act="back">Keep playing</button> <button class="plain" data-act="reset">Retire ticket</button></div>';
    else main.innerHTML = `<div class="intro"><h1>${view==='win'?'Run complete!':'Keepsakes'}</h1>
      <p>${view==='win'?'Your keepsake is ready to save or print.':state.stubs.length?'Your stamped tickets, newest first.':'Finish a run to earn your first ticket.'}</p>
      <button class="plain" data-act="back">${r?'Resume run':'Choose a run'} →</button></div>
      ${state.stubs.slice(0,view==='win'?1:visibleStubs).map(stub).join('')}
      ${view==='drawer' && state.stubs.length>visibleStubs ? '<div class="buttons"><button class="plain" data-act="more">Show more tickets</button></div>' : ''}`;
    main.querySelectorAll('img').forEach(img => {
      img.onerror = () => img.remove();
      if (img.complete && !img.naturalWidth) img.remove();
    });
    if (focus) {main.focus({preventScroll:true}); window.scrollTo(0,0);}
  }
  function resume() {
    show(state.run ? 'route' : 'desk');
    if (state.run) centerStop();
  }
  function centerStop() {
    const current = main.querySelector('.current');
    if (!current) return;
    const rect = current.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight - 15) current.scrollIntoView({block:'center'});
    current.querySelector('.primary').focus({preventScroll:true});
  }
  function updateStop(message) {
    save();
    show('route',false);
    centerStop();
    const r = state.run;
    const id = r.ids[r.index];
    status.textContent = message+' '+byId.get(id).title+'. '+runGoals[r.mood][id];
  }
  function complete(r) {
    r.played = false;
    r.index++;
    if (r.index < r.ids.length) return updateStop('Stamped! Next stop.');
    state.stubs.unshift({
      mood:r.mood, name:moods[r.mood][0], serial:r.serial,
      titles:r.ids.map(id=>byId.get(id).title),
      date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
    });
    state.run = null;
    save();
    show('win');
  }
  function play(r) {
    r.played = true;
    save();
    // Update the existing row without replacing its link during navigation.
    // This also leaves a working stamp button when a game opens in another tab.
    const row = main.querySelector('.current .actions');
    if (!row.querySelector('[data-act=stamp]')) {
      const link = row.querySelector('a');
      link.className = '';
      link.textContent = 'Play again';
      row.insertAdjacentHTML('afterbegin','<button class="primary" data-act="stamp">Mark complete ✓</button>');
    }
    try {
      const recentKey = 'after-hours:recent:1';
      const recent = JSON.parse(localStorage.getItem(recentKey) || '[]');
      const id = r.ids[r.index];
      localStorage.setItem(recentKey,JSON.stringify([id,...recent.filter(item=>item!==id)].slice(0,24)));
    } catch {}
  }

  drawer.onclick = () => {
    visibleStubs = 6;
    if (view === 'drawer') resume();
    else show('drawer');
  };
  main.addEventListener('auxclick',event => {
    if (event.button===1 && event.target.closest('[data-act=play]')) play(state.run);
  });
  main.onclick = event => {
    const el = event.target.closest('button,a');
    if (!el) return;
    const {size,start:mood,act} = el.dataset;
    const r = state.run;
    if (size) {
      state.length = Number(size);
      save();
      show('desk',false);
      main.querySelector('[data-size="'+size+'"]').focus({preventScroll:true});
      return;
    }
    if (mood) {
      start(mood);
      return;
    }
    switch (act) {
      case 'back': return resume();
      case 'change': return show('change');
      case 'reset':
        state.run = null;
        save();
        return show('desk');
      case 'more':
        visibleStubs += 6;
        show('drawer',false);
        main.querySelectorAll('.souvenir a')[visibleStubs-6]?.focus();
        return;
      case 'print':
        main.querySelector('.printing')?.classList.remove('printing');
        el.closest('article').classList.add('printing');
        window.print();
        return;
      case 'play': return play(r);
      case 'roll': {
        if (!Array.isArray(r.skipped) || !options(r.mood,[...r.ids,...r.skipped]).length) r.skipped = [];
        const id = draw(r.mood,r.ids,r.skipped);
        if (!id) return;
        r.skipped.push(r.ids[r.index]);
        r.ids[r.index] = id;
        r.played = false;
        return updateStop('New challenge.');
      }
      case 'undo':
        if (r.index && !r.played) {
          r.index--;
          r.played = true;
          updateStop('Stamp removed.');
        }
        return;
      case 'stamp':
        if (r.played) complete(r);
    }
  };
  window.addEventListener('afterprint',()=>main.querySelector('.printing')?.classList.remove('printing'));
  window.addEventListener('storage',event=>{
    if (event.key !== key) return;
    state = restore();
    show(state.run?'route':'desk',false);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !memoryOnly) {
      state = restore();
      show(state.run?'route':'desk',false);
    }
    if (view === 'route' && (state.run?.played || state.run?.index)) requestAnimationFrame(centerStop);
  });
  save();
  show(state.run?'route':'desk',false);
})();

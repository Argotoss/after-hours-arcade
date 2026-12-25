(() => {
  'use strict';
  const E = window.FoundryEngine, A = window.FoundryArt, City = window.FoundryCity, orders = window.FOUNDRY_CONTRACTS;
  const {W, H, SIZE, GOODS, TOOLS, turn, xy, index, next} = E;
  const $ = id => document.getElementById(id);
  const el = (tag, cls) => Object.assign(document.createElement(tag), {className: cls});
  const pad = x => String(x).padStart(2, '0');
  const copy = o => JSON.parse(JSON.stringify(o));
  const names = {belt: 'Conveyor', turn: 'Turntable', press: 'Press', combiner: 'Combiner',
    dye: 'Dye bath', divider: 'Divider', lathe: 'Lathe', jumper: 'Jumper', sorter: 'Sorter',
    source: 'Supply', goal: 'Dispatch', block: 'Pillar', erase: 'Eraser'};
  const directions = {E:'right', S:'down', W:'left', N:'up'};
  const arrows = {E:'→',S:'↓',W:'←',N:'↑'};
  const notes = {
    belt: 'Carries goods straight ahead. Drag a path to lay belts and corners.',
    turn: 'Takes goods from either side and sends them out along the arrow.',
    press: 'Stamps raw material into a gear, spring or lens. Feed any side except the exit.',
    combiner: 'Holds the first part until its partner arrives. Feed any side except the exit.',
    dye: 'Turns a gear, spring or lens into a sun, ribbon or moon. The arrow marks the exit.',
    divider: 'Feed the back. Alternates straight ahead and a clockwise turn, waiting if blocked.',
    lathe: 'Cuts a gear into a rotor, a spring into a bell or a lens into a prism. Feed any side except the exit.',
    jumper: 'Feed the back. Vaults one square, even over a wall or another line. The landing must accept the piece.',
    sorter: 'Feed the back. Goes straight if the next tile accepts the piece. Otherwise turns clockwise, even in a jam.',
    source: 'Releases one piece every three ticks. Aim the arrow at your first machine.',
    goal: 'Accepts its pictured item from any side. Extra deliveries are always welcome.',
    block: 'Fixed foundation. Route the line around it.',
    erase: 'Click or drag over parts to remove them. Right-click also erases.'
  };
  const sandbox = {title:'Free build', sources:[], goals:[], blocks:[], starter:[], tools:[...TOOLS,'source','goal']};
  const STORE = 'tiny-foundry.workshop.v1';
  const defaults = () => ({current:0, last:0, drafts:{}, records:{}, discovered:{}, speed:1, still:false});
  let save = defaults(), storageOK = true;
  try {
    const read = JSON.parse(localStorage.getItem(STORE));
    if (read && read.drafts && read.records && read.discovered) save = {...save, ...read};
  } catch { storageOK = false; }
  let level, contract, free, city, tiles, state, selected, dir, supply = 'brass', goal = 'gear';
  let mixDraft = [];
  let running = false, timer, over = false, resume = false, showingPlan = false, issues = [];
  let hover = -1, focus = 0, stroke, past = [], future = [], toastTimer, saveTimer;
  let speed = [1,2,4].includes(save.speed) ? save.speed : 1;
  let sound = false, audio, lastTool = 'belt', finishTimer;
  const modal = $('modal'), grid = $('grid'), cells = [];
  const reduced = () => save.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const period = () => 570 / speed;
  const trayTools = () => free || city ? TOOLS : E.WORKSHOP_TOOLS;
  const rushFinished = () => !!state.rush && state.t >= City.RUSH_TICKS;
  const part = item => `<span class="product" role="img" aria-label="${GOODS[item]}">${A.product(item)}</span>`;
  const image = (name, d='E', item) => `<span class="machine-art" aria-hidden="true">${A.machine(name, d, item)}</span>`;
  const toolItem = type => type === 'source' ? (Array.isArray(supply) ? supply[0] : supply) : type === 'goal' ? goal : undefined;
  const coord = i => String.fromCharCode(65 + i % W) + (1 + Math.floor(i / W));
  const sameStock = (a,b) => a?.item === b?.item && a?.cycle?.join() === b?.cycle?.join();
  const isSame = (a,b) => a?.type === b?.type && a?.dir === b?.dir && sameStock(a,b);
  function fitting(type) {
    const item = toolItem(type);
    if (type==='source' && Array.isArray(supply)) return {type,dir,item,cycle:supply.slice()};
    return item ? {type,dir,item} : {type,dir};
  }
  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 2850);
  }
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!tiles) return;
    save.drafts[level] = {parts:E.pack(tiles), state};
    save.speed = speed;
    try {
      localStorage.setItem(STORE, JSON.stringify(save));
      storageOK = true;
    } catch {
      if (storageOK) toast('Storage unavailable. Progress lasts until you close this page.');
      storageOK = false;
    }
  }
  function queueSave() {
    if (!saveTimer) saveTimer = setTimeout(() => { saveTimer = null; persist(); }, 1200);
  }
  function tone(freq, length=.09, volume=.035, delay=0, type='sine') {
    if (!sound || !audio) return;
    const time = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * .94, time + length);
    gain.gain.setValueAtTime(.0001,time);
    gain.gain.exponentialRampToValueAtTime(volume, time + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, time + length);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(time); osc.stop(time + length + .01);
  }
  function toggleSound() {
    if (!sound) {
      try {
        audio ||= new (window.AudioContext || window.webkitAudioContext)();
        audio.resume();
      } catch { toast('Sound is unavailable in this browser.'); return; }
    }
    sound = !sound;
    $('sound').innerHTML = icon(sound ? 'sound' : 'muted');
    $('sound').title = 'Turn sound ' + (sound ? 'off' : 'on');
    $('sound').setAttribute('aria-label', $('sound').title);
    tone(740,.2); tone(990,.25,.03,.095);
  }
  function chime(id,power) {
    if (!power) {tone(155,.08,.02,0,'triangle'); return;}
    const note = City.chimes[id][power-1];
    tone(note,.26,.038,0,id==='mill' || id==='bridge'?'triangle':'sine');
    tone(note*1.5,.36,.016,.045);
  }
  function snapshot() { return {tiles:copy(tiles), state:copy(state)}; }
  function remember(before) {
    past.push(before);
    if (past.length > 75) past.shift();
    future = [];
  }
  function history(from, to) {
    if (!from.length) return;
    setRunning(false);
    to.push(snapshot());
    ({tiles, state} = from.pop());
    over = rushFinished(); issues = [];
    repaint(); persist(); tone(270,.11);
  }
  function loadLevel(id) {
    if (tiles) persist();
    if (typeof id==='string' && /^\d+$/.test(id)) id=Number(id);
    if (id !== 'free' && !City.jobs.has(id) && !(Number.isInteger(id) && orders[id])) id = 0;
    setRunning(false); clearTimeout(finishTimer);
    level = save.current = id;
    free = level === 'free';
    city = City.jobs.has(level);
    if (!free) save.last = level;
    if (city) save.lastCity = level;
    contract = free ? sandbox : city ? City.jobs.get(level) : orders[level];
    const draft = save.drafts[level];
    try {
      tiles = E.layout(contract, draft?.parts ?? contract.starter, free);
      state = draft?.state?.slots?.length === SIZE && draft.state.held?.length === SIZE ? copy(draft.state) : E.fresh();
    } catch { tiles = E.layout(contract); state = E.fresh(); }
    if (state.rush ? !city || !save.records[level] || rushFinished() : E.finished(tiles,state)) state = E.fresh();
    selected = lastTool = free && !tiles.some(Boolean) ? 'source' : contract.pick || 'belt';
    dir = contract.sources[0]?.[3] || 'E';
    past = []; future = []; issues = []; showingPlan = false; over = false;
    hover = -1; focus = level === 0 ? index(2,4) : 0;
    if (city && contract.guideGaps) {
      const gap = contract.solution.find(([x,y])=>!tiles[index(x,y)]);
      if (gap) focus = index(gap[0],gap[1]);
    }
    document.body.classList.toggle('still', !!save.still);
    document.body.classList.toggle('city-mode', city);
    document.body.classList.toggle('full-tray', city || free);
    $('orders').setAttribute('aria-pressed', !free && !city);
    $('city').setAttribute('aria-pressed', city);
    $('sandbox').setAttribute('aria-pressed', free);
    $('reset-label').textContent = free ? 'Clear floor' : 'Reset layout';
    document.title = contract.title + ' · Tiny Foundry';
    repaint(); persist();
  }
  function reset(which) {
    setRunning(false);
    clearTimeout(finishTimer);
    remember(snapshot());
    if (which === 'starter') tiles = E.layout(contract);
    if (which === 'solution') tiles = E.layout(contract, contract.solution);
    if (which === 'empty') tiles = tiles.map(t => t?.fixed ? t : null);
    const rushing = which==='rush' || (state.rush && which!=='normal');
    state = E.fresh(); over = false; issues = []; showingPlan = false;
    if (rushing) state.rush=true;
    repaint(); persist();
    if (which!=='rush') toast(which==='rewind' || which==='normal' ? 'Line rewound. Your layout is intact.' : 'Layout updated. Undo to restore.');
  }
  function cellLabel(i) {
    const t = tiles[i], item = state.slots[i] || state.held[i];
    if (!t) return coord(i) + ' · Empty';
    const stock = t.cycle ? 'Next ' + GOODS[E.feedItem(t,state,i)] + ' · Repeats ' + t.cycle.map(k=>GOODS[k]).join(', ') : GOODS[t.item];
    return [coord(i), names[t.type], stock, !['goal','block'].includes(t.type) && arrows[t.dir],
      item && GOODS[item], t.type === 'goal' && state.counts[i] + ' delivered', t.fixed && 'fixed'].filter(Boolean).join(' · ');
  }
  function makeGrid() {
    for (let y=0;y<H;y++) {
      const row = el('div','grid-row');
      row.setAttribute('role','row');
      grid.append(row);
      for (let x=0;x<W;x++) {
        const c = el('button','cell');
        c.dataset.i = cells.length;
        c.setAttribute('role','gridcell');
        c.tabIndex = -1;
        row.append(c); cells.push(c);
      }
    }
    // Keep coordinates on the frame, clear of the pieces and the hit targets.
    const ruler=el('div','city-ruler');
    ruler.setAttribute('aria-hidden','true');
    ruler.innerHTML=Array.from({length:W},(_,x)=>
      `<span style="left:${(x+.5)*100/W}%">${String.fromCharCode(65+x)}</span>`).join('') +
      Array.from({length:H},(_,y)=>`<span style="top:${(y+.5)*100/H}%">${y+1}</span>`).join('');
    grid.parentElement.append(ruler);
  }
  function drawCell(i) {
    const c = cells[i], t = tiles[i];
    c.className = 'cell' + (t ? ' occupied ' + t.type : '') + (t?.fixed ? ' fixed' : '');
    c.innerHTML = t ? image(t.type,t.dir,E.feedItem(t,state,i)) : '';
    c.tabIndex = i === focus ? 0 : -1;
    c.setAttribute('aria-label', cellLabel(i));
    if (t?.type === 'goal' || t?.type === 'source') {
      const label = t.cycle ? 'IN ' + (1+state.counts[i]%t.cycle.length) + '/' + t.cycle.length : t.type === 'goal' ? 'OUT' : 'IN';
      c.classList.toggle('mixed',!!t.cycle);
      c.insertAdjacentHTML('beforeend',`<span class="port-tag">${label}</span>`);
    }
    if (t?.type === 'divider' || t?.type === 'sorter') c.insertAdjacentHTML('beforeend','<small class="branch"></small>');
  }
  function drawFloor() {
    tiles.forEach((t,i) => drawCell(i));
    showHints(); drawParcels(); drawGhost();
  }
  function position(node,i) {
    const [x,y] = xy(i);
    node.style.left = (x*100/W) + '%';
    node.style.top = (y*100/H) + '%';
  }
  function showHints() {
    const layer = $('overlay');
    layer.replaceChildren();
    if (free || (!showingPlan && level !== 0 && !contract.guideGaps)) return;
    for (const [x,y,type,d] of contract.solution) {
      const i = index(x,y);
      if (isSame(tiles[i],{type,dir:d}) || (!showingPlan && tiles[i])) continue;
      const hint = el('span','spot ' + (showingPlan ? 'plan-part' : 'gap'));
      position(hint,i);
      hint.innerHTML = showingPlan ? image(type,d) : '<span>+</span>';
      layer.append(hint);
    }
  }
  function drawGhost() {
    const layer = $('ghost');
    layer.replaceChildren();
    if (hover < 0 || tiles[hover]?.fixed || stroke || modal.open) return;
    const box = el('span','spot ghost');
    position(box,hover);
    if (selected === 'erase') { box.classList.add('removing'); box.innerHTML = icon('erase'); }
    else if (!tiles[hover]) box.innerHTML = image(selected,dir,toolItem(selected));
    layer.append(box);
    const aim = tiles[hover] || {type:selected,dir};
    if (selected !== 'erase' && (aim.type === 'jumper' || aim.type === 'sorter')) {
      const targets = [E.landing(hover,aim)];
      if (aim.type === 'sorter') targets.push(next(hover,turn(aim.dir)));
      targets.forEach((i,k) => {
        if (i < 0) return;
        const valid = !tiles[i] || E.accepts(tiles[i],k?turn(aim.dir):aim.dir);
        const ring = el('span','spot city-landing' + (k?' alternate':'') + (valid?'':' invalid'));
        position(ring,i); layer.append(ring);
      });
    }
  }
  function drawParcels(moves = []) {
    const layer = $('parcels'), animate = !reduced();
    const targetSet = state.rush ? City.sets(contract,state)+1 : 1;
    const arrivals = new Map(moves.filter(m => !m.delivered).map(m => [m.to,m]));
    const work = new Set(moves.map(m=>m.to));
    layer.replaceChildren();
    function parcel(i,item,move,kind) {
      const node = el('span','spot parcel ' + kind);
      position(node,i);
      node.innerHTML = part(item);
      layer.append(node);
      if (move && animate && node.animate) {
        const [fx,fy] = xy(move.from), [tx,ty] = xy(i);
        const start = `translate(${(fx-tx)*100}%, ${(fy-ty)*100}%)`;
        const path = [{transform:start},{transform:'translate(0,0)'}];
        if (tiles[move.from].type === 'jumper') {
          node.classList.add('airborne');
          path.splice(1,0,{transform:`translate(${(fx-tx)*50}%, ${(fy-ty)*50-24}%) scale(1.4)`});
        }
        node.animate(path,{duration:period()*.86,easing:'linear'});
        if (move.result && move.item !== item) {
          const output = node.firstElementChild;
          node.insertAdjacentHTML('beforeend',part(move.item));
          const input = node.lastElementChild;
          input.style.gridArea = output.style.gridArea = '1 / 1';
          const timing = {duration:period()*.92,fill:'forwards'};
          input.animate([{opacity:1},{opacity:1,offset:.71},{opacity:0}],timing);
          output.animate([{opacity:0},{opacity:0,offset:.68},{opacity:1}],timing);
        }
        if (kind === 'delivered' || kind === 'joining') {
          node.animate([{opacity:1,offset:0},{opacity:1,offset:.6},{opacity:0}],{duration:period()*.94,fill:'forwards'});
        }
      }
      return node;
    }
    tiles.forEach((t,i) => {
      if (!t) return;
      const cell = cells[i];
      if (t.cycle && moves.some(m=>m.from===i)) drawCell(i);
      cell.classList.toggle('is-working', work.has(i));
      cell.classList.toggle('trouble',issues.some(q=>q.from===i && q.problem !== 'pair'));
      cell.classList.toggle('waiting',!!(city || free) && issues.some(q=>q.to===i && q.problem==='pair'));
      cell.setAttribute('aria-label',cellLabel(i));
      if (t.type === 'divider') cell.querySelector('.branch').textContent = arrows[E.outputDir(t,state,i)];
      if (t.type === 'sorter') cell.querySelector('.branch').textContent = arrows[state.flips[i]?turn(t.dir):t.dir];
      if (t.type === 'goal') cell.classList.toggle('filled',!!t.qty && state.counts[i]>=t.qty*targetSet);
      if (state.slots[i]) parcel(i,state.slots[i],arrivals.get(i),'');
      if (state.held[i]) parcel(i,state.held[i],arrivals.get(i),'held');
    });
    if (animate) for (const m of moves) {
      if (m.delivered || (m.stored && !state.held[m.to])) parcel(m.to,m.item,m,m.delivered ? 'delivered' : 'joining');
    }
  }
  function renderOrder() {
    const paper = $('order');
    paper.classList.toggle('free',free);
    paper.classList.toggle('many',contract.goals.length>1);
    if (free) {
      paper.innerHTML = `<div class="paper-top"><span>Sandbox</span><button class="ink" data-action="orders">Contracts ${icon('arrow')}</button></div>
        <h2>Free build</h2><p class="request">Choose a material and a destination. Build a little clockwork of your own.</p>
        <div class="ports">${['source','goal'].map(k => `<button data-choose="${k}" class="port ${selected===k?'active':''}">${part(toolItem(k))}<span><small>${names[k]}</small>${k==='source' && Array.isArray(supply)?supply.length+'-item mix':GOODS[toolItem(k)]}</span></button>`).join('')}</div>
        <div class="paper-bottom"><b id="sent"></b><button class="ink" data-action="plans">Layouts ${icon('ledger')}</button></div>`;
      return;
    }
    const header = city ? City.ticket(contract,state) : `<div class="paper-top"><span>Contract № ${pad(level+1)}</span>
      <button class="ink" data-action="hint">${icon('hint')} Hint</button></div>
      <h2>${contract.title}</h2><p class="request">“${contract.request}”</p>
      <p class="client">${contract.customer}</p>`;
    paper.innerHTML = `${header}
      <div class="goals">${contract.goals.map(([x,y,item,qty])=>`<button data-recipe="${item}" class="target" title="How to make ${GOODS[item].toLowerCase()}">
      ${part(item)}<span class="target-name">${GOODS[item]}<span class="progress" id="progress-${index(x,y)}">${'<b></b>'.repeat(qty)}</span></span><strong id="count-${index(x,y)}"></strong></button>`).join('')}</div>
      <div class="paper-bottom"><span id="par" title="${state.rush?'Most complete sets sent in one rush':'Earn a gold seal by using at most '+contract.par+' parts during a run'}">${icon('star')}<span id="parts"></span></span>
      <button class="ink" data-action="${showingPlan ? 'plan' : 'recipe-order'}">${showingPlan ? 'Hide plan' : 'Recipe'} ${icon('arrow')}</button></div>`;
  }
  function updateOrder() {
    if (free) {
      $('sent').textContent = state.counts.reduce((n,value,i)=>n+(tiles[i]?.type==='goal'?value:0),0) + ' delivered';
      return;
    }
    if (city) City.updateLive(contract,state);
    const sentSets = state.rush ? City.sets(contract,state) : 0;
    for (const [x,y,,qty] of contract.goals) {
      const i=index(x,y), done = Math.min(state.counts[i]-sentSets*qty,qty);
      $('count-'+i).textContent = done + ' / ' + qty;
      Array.from($('progress-'+i).children).forEach((p,k)=>p.classList.toggle('lit',k<done));
    }
    $('parts').textContent = state.rush ? 'Best ×' + (save.records[level].rush ?? 0) : E.count(tiles) + ' / ' + contract.par + ' parts';
    $('par').classList.toggle('over',!state.rush && Math.max(E.count(tiles),state.peak)>contract.par);
  }
  function renderTools() {
    $('machines').innerHTML = trayTools().map((k,i)=>{
      const locked = !contract.tools.includes(k);
      return `<button class="tool ${locked?'locked':''}" data-tool="${k}" aria-pressed="${selected === k}" title="${names[k]} · ${locked?'Unavailable for this order':notes[k]}">
        <small>${i+1}</small>${locked?icon('lock'):''}${image(k,selected===k?dir:'E')}<span>${names[k]}</span></button>`;
    }).join('');
    $('erase').setAttribute('aria-pressed',selected==='erase');
    $('rotate').disabled = ['erase','goal'].includes(selected);
    grid.classList.toggle('erasing',selected==='erase');
    if (free) document.querySelectorAll('.port').forEach(p => p.classList.toggle('active',p.dataset.choose===selected));
    drawGhost(); status();
  }
  function status() {
    const activeIssues = city || free ? issues : issues.filter(q=>q.problem!=='pair');
    const issue = activeIssues.find(q=>hover>=0 && (q.to===hover || q.from===hover)) ||
      activeIssues.find(q=>q.problem!=='pair') || activeIssues[0];
    const t = tiles[hover];
    let message;
    if (over) message = state.rush?'Rush hour complete. Run again or tap the giant to return to the order.':'Order delivered. Rewind to play this layout again.';
    else if (issue && (hover===issue.to || hover===issue.from || !t || stroke)) {
      if (issue.problem==='pair') {
        message = coord(issue.to) + ' holds ' + GOODS[state.held[issue.to]] + '. It can’t pair with ' + GOODS[issue.item] + '. Check Recipes.';
      } else if (issue.to<0) message = coord(issue.from) + ' points off the floor. Turn it or move it back.';
      else {
        const target = coord(issue.to);
        const messageMap = {gap:'Connect '+target,direction:'Check the inlet at '+target,order:'Wrong item for '+target,recipe:'Check the recipe at '+target};
        message = coord(issue.from) + ' · ' + messageMap[issue.problem] + ' · ' + GOODS[issue.item];
      }
    } else if (t && !stroke) message = cellLabel(hover) + '  ·  ' + (t.cycle && city ? 'Tap for schedule' : t.fixed ? notes[t.type] : 'Tap to rotate. Right-click to erase.');
    else if (showingPlan) message = 'Blueprint visible. Match the translucent parts or use your own route.';
    else if (level===0 && !running && !state.t && selected==='belt' && dir==='E') {
      const gaps = contract.solution.filter(([x,y,type,d])=>!isSame(tiles[index(x,y)],{type,dir:d}));
      message = gaps.length === 0 ? 'Ready to go. Run the line to fill the order.' :
        gaps.every(([x,y,type,d])=>!tiles[index(x,y)] && type==='belt' && d==='E')
          ? 'Fill the glowing gaps with right-facing conveyors, then run the line.'
          : 'Tap a part to rotate it. Hint shows a working route.';
    } else if (city && contract.guideGaps && !running && !state.t && contract.solution.every(([x,y,type,d])=>isSame(tiles[index(x,y)],{type,dir:d}))) {
      message = 'Ready. Run the line and watch ' + City.districts[contract.district].name + ' wake up.';
    } else if (running && state.rush) message = 'Rush hour · Edit freely. Tap the giant to leave the rush.';
    else if (running) message = 'Line running. You can edit the floor while goods move.';
    else message = names[selected] + (['erase','goal'].includes(selected)?'':' '+arrows[dir]) + '  ·  ' + notes[selected];
    $('status').textContent = message;
    $('line-status').classList.toggle('warning',!!issue);
  }
  function updateControls() {
    $('ticks').textContent = String(state.t).padStart(4,'0');
    $('undo').disabled = !past.length;
    $('redo').disabled = !future.length;
    for (const b of document.querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed',Number(b.dataset.speed)===speed);
    status();
  }
  function repaint() {
    renderOrder(); updateOrder(); drawFloor(); renderTools(); updateControls();
  }

  function setRunning(value) {
    clearInterval(timer);
    running = !!value;
    document.body.classList.toggle('is-running',running);
    $('run').innerHTML = icon(running?'pause':'play') + (running?'Pause':'Run line');
    $('run').setAttribute('aria-pressed',running);
    if (running) timer = setInterval(advance,period());
    if (state) status();
  }
  function toggle() {
    if (over) { clearTimeout(finishTimer); reset('rewind'); }
    setRunning(!running);
    if (running) advance();
    else persist();
  }
  function advance() {
    if (modal.open || stroke || over) return;
    const event = E.tick(tiles,state);
    issues = event.issues;
    for (const id of event.made) save.discovered[id]=true;
    if (event.sent.length && city) {
      chime(contract.district,City.progress(contract,state).power);
    } else if (event.sent.length) {
      tone(830,.17); tone(1245,.25,.02,.08);
    } else if (event.made.length) tone(475,.105,.023,0,'triangle');
    else if (event.moves.length) tone(120,.055,.018,0,'triangle');
    drawParcels(event.moves); updateOrder(); updateControls();
    if (state.rush ? rushFinished() : event.finished) {
      over=true;
      setRunning(false);
      const old = save.records[level];
      save.records[level] = state.rush ? {...old, rush:Math.max(old.rush ?? 0,City.sets(contract,state))} : {
        ...old,
        best: Math.min(old?.best ?? Infinity,state.peak),
        time: Math.min(old?.time ?? Infinity,state.t),
        gold: !!old?.gold || state.peak<=contract.par
      };
      if (city && !state.rush && (!old?.line || state.peak<=old.best)) {
        save.records[level].line = E.pack(tiles);
      }
      if (state.rush) updateOrder();
      persist();
      finishTimer = setTimeout(()=>{ if (over && !modal.open) victory(); },period()*.96);
    } else queueSave();
  }
  function selectTool(type) {
    if (type !== 'erase' && !contract.tools.includes(type)) {
      toast(names[type] + ' is unavailable on this order. Try it in Sandbox.');
      return;
    }
    selected = type;
    if (type !== 'erase') lastTool=type;
    tone(370,.08,.026,0,'triangle');
    renderTools();
  }
  function rotate() {
    if (selected === 'erase' || selected === 'goal') return;
    dir = turn(dir);
    renderTools(); tone(500,.06,.02);
    toast(names[selected] + '  ' + arrows[dir] + '  ' + directions[dir]);
  }
  function edit(i, tile) {
    if (i<0 || tiles[i]?.fixed || isSame(tiles[i],tile)) return false;
    E.discard(state,i);
    tiles[i] = tile;
    drawCell(i);
    return true;
  }
  function previewStroke() {
    issues = []; over = rushFinished(); clearTimeout(finishTimer);
    drawParcels(); showHints(); updateOrder(); status();
  }
  function startStroke(i,erase=false) {
    if (i<0 || stroke) return;
    const type = erase ? 'erase' : selected;
    const inspect = city && tiles[i]?.cycle && type!=='erase';
    if (tiles[i]?.fixed && type !== 'belt' && !inspect) { toast(cellLabel(i)); return; }
    stroke={before:snapshot(), type, last:i, moved:false, changed:false, entry:null};
    const old = tiles[i];
    if (type === 'erase') stroke.changed = edit(i,null);
    else if (old && !old.fixed) {
      const replacement = (type === 'source' || type === 'goal') && (type !== old.type || !sameStock(old,fitting(type)));
      if (replacement) stroke.changed = edit(i,fitting(type));
      else if (old.type!=='goal') stroke.changed = edit(i,{...old,dir:turn(old.dir)});
    } else if (!old) {
      stroke.changed=edit(i,fitting(type));
    }
    drawGhost();
    if (stroke.changed) previewStroke();
  }
  function continueStroke(i) {
    if (!stroke || i<0 || i===stroke.last || !['erase','belt'].includes(stroke.type)) return;
    // Fill skipped cells when the pointer crosses several squares between events.
    for (let k=0;k<W+H && stroke.last!==i;k++) {
      const last=stroke.last, [ax,ay]=xy(last), [bx,by]=xy(i);
      const d = Math.abs(bx-ax)>=Math.abs(by-ay) ? (bx>ax?'E':'W') : (by>ay?'S':'N');
      const j=next(last,d);
      if (j<0) break;
      if (stroke.type==='erase') stroke.changed=edit(j,null) || stroke.changed;
      else {
        const original=stroke.before.tiles[last];
        if (!stroke.moved && original && !original.fixed) {
          tiles[last]=copy(original);
          state.slots[last]=stroke.before.state.slots[last];
          state.held[last]=stroke.before.state.held[last];
          state.flips[last]=stroke.before.state.flips[last];
          state.counts[last]=stroke.before.state.counts[last];
          drawCell(last);
        }
        if (!tiles[last] || ['belt','turn'].includes(tiles[last].type)) {
          const corner = stroke.entry && stroke.entry!==d && stroke.entry!==turn(d,2);
          const type = corner && contract.tools.includes('turn') ? 'turn' : 'belt';
          stroke.changed=edit(last,{type,dir:d}) || stroke.changed;
        }
        if (!tiles[j]) stroke.changed=edit(j,{type:'belt',dir:d}) || stroke.changed;
        stroke.entry=d;
      }
      stroke.last=j; stroke.moved=true;
    }
    if (stroke.changed) previewStroke();
  }
  function endStroke(cancel=false) {
    if (!stroke) return;
    const {before,changed,type,last,moved}=stroke;
    stroke=null;
    if (cancel) {
      ({tiles,state}=before); drawFloor(); updateOrder();
    } else if (changed) {
      remember(before); persist(); tone(type==='erase'?165:305,.095,.04,0,'triangle'); tone(660,.05,.016,.018);
    } else if (!moved && city && tiles[last]?.cycle) client();
    updateControls(); drawGhost();
  }
  function cellAt(event) {
    const rect=grid.getBoundingClientRect();
    const x=Math.floor((event.clientX-rect.left)*W/rect.width), y=Math.floor((event.clientY-rect.top)*H/rect.height);
    return E.valid(x,y) ? index(x,y) : -1;
  }
  function setFocus(i,keyboard=false) {
    if (i<0) return;
    cells[focus].tabIndex=-1; focus=i; cells[focus].tabIndex=0;
    if (keyboard) {cells[focus].focus({preventScroll:true}); hover=focus; drawGhost(); status();}
  }
  grid.addEventListener('contextmenu',ev=>ev.preventDefault());
  grid.addEventListener('pointerdown',ev=>{
    if (!ev.isPrimary || (ev.button!==0 && ev.button!==2)) return;
    const i=cellAt(ev); if (i<0) return;
    ev.preventDefault(); grid.setPointerCapture(ev.pointerId);
    setFocus(i); hover=ev.pointerType==='touch' ? -1 : i;
    startStroke(i,ev.button===2 || ev.shiftKey);
  });
  grid.addEventListener('pointermove',ev=>{
    if (!ev.isPrimary) return;
    const i=cellAt(ev);
    if (stroke) continueStroke(i);
    if (ev.pointerType!=='touch' && i!==hover) { hover=i; drawGhost(); status(); }
  });
  grid.addEventListener('pointerup',ev=>{ if (ev.isPrimary) endStroke(); });
  grid.addEventListener('pointercancel',()=>endStroke(true));
  grid.addEventListener('lostpointercapture',()=>endStroke());
  grid.addEventListener('pointerleave',()=>{hover=-1;drawGhost();status();});
  grid.addEventListener('click',ev=>{
    if (ev.detail===0 && ev.target.closest('.cell')) {
      startStroke(Number(ev.target.closest('.cell').dataset.i)); endStroke();
    }
  });
  grid.addEventListener('focusout',()=>{hover=-1;drawGhost();status();});
  document.addEventListener('keydown',ev=>{
    if (modal.open || ev.altKey) return;
    const key=ev.key.toLowerCase(), ctrl=ev.ctrlKey || ev.metaKey;
    if (ctrl && !['z','y'].includes(key)) return;
    if (stroke) { if (key==='escape') endStroke(true); return; }
    if (key===' ' && ev.target.matches('button:focus-visible:not(.cell)') && !ev.target.matches('#run')) return;
    if (key===' ') {ev.preventDefault(); if (!ev.repeat) toggle(); return;}
    if (key==='z' || key==='y') {
      ev.preventDefault();
      if (key==='y' || ev.shiftKey) history(future,past); else history(past,future);
    } else if (key==='r') rotate();
    else if (key==='x') selectTool(selected==='erase'?lastTool:'erase');
    else if (key==='escape') selectTool('belt');
    else if (key==='?') guide();
    else if (key==='.') { setRunning(false); advance(); }
    else if (key==='c') cityBoard();
    else if (/^[1-9]$/.test(key) && trayTools()[Number(key)-1]) selectTool(trayTools()[Number(key)-1]);
    else if (key.startsWith('arrow')) {
      ev.preventDefault();
      const direction={arrowup:'N',arrowdown:'S',arrowleft:'W',arrowright:'E'}[key];
      setFocus(grid.contains(document.activeElement)?next(focus,direction):focus,true);
    } else if (grid.contains(document.activeElement) && ['delete','backspace'].includes(key)) {
      ev.preventDefault(); startStroke(focus,true); endStroke();
    }
  });

  // Dialogs pause the clock and restore it only when the player returns to the same run.
  function show(eyebrow,title,content,wide=false) {
    if (!modal.open) {resume=running; setRunning(false);}
    modal.classList.remove('city-map');
    modal.classList.toggle('wide',wide);
    $('modal-body').innerHTML=`<div class="eyebrow">${eyebrow}</div><h2 id="modal-heading">${title}</h2>${content}`;
    if (!modal.open) modal.showModal();
    modal.scrollTop=0;
    modal.querySelector('.close').focus({preventScroll:true});
  }
  function close(play=resume) {
    resume=false;
    if (modal.open) modal.close();
    if (play && !over) setRunning(true);
    drawGhost();
  }
  const action = (id,text,main=false)=>`<button data-action="${id}" class="${main?'primary':'key'}">${text}</button>`;
  const actions = (...buttons)=>`<div class="actions">${buttons.join('')}</div>`;
  const fieldbookLink = '<a class="key" href="extras/fieldbook/index.html">Toy fieldbook ↗</a>';
  function cityBoard(shift = City.jobs.get(save.lastCity)?.shift ?? 0) {
    const board = City.board(save,level,shift,part);
    show(board.eyebrow,'Clockwork City',board.content,true);
    modal.classList.add('city-map');
  }
  function tour(id = City.jobs.get(save.lastCity)?.district || 'mill') {
    show('Clockwork City · The six giants',City.districts[id].name,City.visit(save,id),true);
  }
  function client() {
    const {count,need,power} = City.progress(contract,state);
    const district = City.districts[contract.district];
    const report = state.rush ? City.rushStatus(contract,state) : count+' / '+need+' supplied · '+(count===need?'At full power':count?'Waking up':'Waiting for freight');
    show(City.shifts[contract.shift].name + ' · ' + contract.customer,district.name,
      `${City.giant(contract,power)}
      <div class="scoreline">${report}</div>
      <blockquote>“${contract.request}”<cite>${contract.customer}</cite></blockquote>
      ${City.manifest(contract,state,part)}
      ${actions(action('city','City map'),action('recipe-order','Recipe'),
        state.rush?action('end-rush','Leave rush'):save.records[level]?action('rush','Rush hour'):'',
        action('close','Back to work',true))}`,true);
  }
  function rushBrief() {
    show('Clockwork City · '+contract.title,'Rush hour',
      `<p>How many full sets can this layout ship in <b>${City.RUSH_TICKS} ticks</b>? Each set needs all of these goods.</p>
      <div class="city-load">${contract.goals.map(([,,item,qty])=>`<span>${part(item)}${GOODS[item]} ×${qty}</span>`).join('')}</div>
      <p>The clock starts with empty belts. Spare goods carry over to the next set. Pause, edit or step through the run at any speed. Your seal and regular times stay intact.</p>
      ${actions(action('close','Cancel'),action('start-rush','Start rush '+icon('play'),true))}`);
  }
  function rushResult() {
    const n=City.sets(contract,state), best=save.records[level].rush;
    show('Rush hour · '+contract.title,n + (n===1?' set shipped':' sets shipped'),
      `${City.giant(contract,City.progress(contract,state).power)}
      <div class="scoreline">Best ×${best} · ${City.RUSH_TICKS} ticks · ${state.peak} parts</div>
      <div class="city-load">${contract.goals.map(([x,y,item])=>`<span>${part(item)}${GOODS[item]} ×${state.counts[index(x,y)]}</span>`).join('')}</div>
      <p>${n?'Shorten the longest lane or share its load to squeeze in another set.':'Fill each crate at least once. Try stepping through the line to spot the delay.'}</p>
      ${actions(action('city','City map'),action('normal','Regular order'),action('start-rush','Try again',true))}`);
  }
  function cityVictory(gold) {
    const district = City.districts[contract.district];
    const next = City.nextJob(contract,save.records);
    const allAwake = [...City.jobs.values()].every(j=>j.shift>1 || save.records[j.key]);
    show(City.shifts[contract.shift].name + ' · ' + district.name,
      !next ? 'The whole city sings!' : ['First light!','At full power!','Night freight delivered!'][contract.shift],
      `${City.giant(contract,4)}
      <blockquote>“${contract.reply}”<cite>${contract.customer}</cite></blockquote>
      <div class="scoreline">${gold?icon('star'):'✓'} ${gold?'Gold seal':'Order filled'} · ${state.peak} parts · ${state.t} ticks</div>
      ${!next || allAwake && contract.shift===1 ? City.skyline(save.records) : ''}
      <p>${!next ? 'All districts are awake and every night run is complete. Your workshops stay open for new routes and gold seals.' : district.life}
        Find your most compact city designs in Sandbox → Layouts.</p>
      ${actions(action('retry','Run again'),action('rush','Rush hour'),action('city','City map',!next),
        next?`<button class="primary" data-city-job="${next.key}">${next.title} ${icon('arrow')}</button>`:'')}`,true);
  }
  function victory() {
    const last=level===orders.length-1, gold=state.peak<=contract.par;
    [523,659,784,1047].forEach((f,i)=>tone(f,.45,.04,i*.09));
    if (state.rush) return rushResult();
    if (city) return cityVictory(gold);
    show(last?'The final dispatch':`Contract ${pad(level+1)} · Delivered`,last?'The oven is warm!':'Order complete!',
      `<div class="rewards">${contract.goals.map(g=>part(g[2])).join('')}</div>
      <blockquote>“${contract.reply}”<cite>${contract.customer}</cite></blockquote>
      <div class="scoreline">${gold?icon('star'):'✓'} ${gold?'Gold seal':'Order filled'} · ${state.peak} parts · ${state.t} ticks</div>
      ${last?`<p>All ${orders.length} contracts delivered. The night shift is yours now. Find the missing seals, or keep the machines humming in Sandbox.</p>`:''}
      ${actions(action('retry','Run again'),last?fieldbookLink:'',action(last?'orders':'next',last?'Your seals':'Next contract '+icon('arrow'),true))}`);
  }
  function ledger() {
    const delivered=orders.map((_,i)=>save.records[i]).filter(Boolean);
    const wins=delivered.length, gold=delivered.filter(r=>r.gold).length;
    show(`${wins} / ${orders.length} delivered · ${gold} gold seals`,'Contract ledger',
      `<div class="ledger">${orders.map((order,i)=>{
        const record=save.records[i], locked=i>0 && !save.records[i-1];
        return `<button data-level="${i}" class="entry ${i===level?'active':''}" ${locked?'disabled':''}>
          <small>${pad(i+1)}</small>${part(order.goals.at(-1)[2])}
          <span>${order.title}<small>${record ? record.best+' parts · '+record.time+' ticks' : order.customer}</small></span>
          ${icon(locked?'lock':record?.gold?'star':record?'check':'arrow')}</button>`;
      }).join('')}</div><p class="fine">Fill an order to open the next one. Earn a gold seal when your busiest tick uses at most the listed number of parts.</p>
      ${actions(action('city',icon('city')+' Clockwork City'))}`,true);
  }
  function hint() {
    const label = city ? City.districts[contract.district].name : 'Contract ' + pad(level+1);
    show(label+' · Workshop tip',contract.title,
      `<blockquote>${contract.hint}</blockquote>${city ? City.manifest(contract,state,part) : ''}<p>Follow the arrows from supply to dispatch. Click an installed machine to rotate it. Rewind clears stuck pieces.</p>
      ${actions(action('plan',showingPlan?'Hide blueprint':'Show blueprint'),action('fit','Fit example'),action('close','Back to work',true))}`);
  }
  function recipeFor(id) { return E.CRAFT.find(r=>r[0]===id); }
  function recipeLine([out,machine,a,b],fromHopper=false) {
    const ingredient = id => `<span class="ingredient">${part(id)}<small>${GOODS[id]}</small></span>`;
    const name = E.PAIRS.some(r=>r[2]===out) ? `<a href="extras/fieldbook/index.html#${out}">${GOODS[out]} ↗</a>` : GOODS[out];
    return `<div class="recipe-line"><div>${ingredient(a)}${b?icon('plus')+ingredient(b):''}</div><span class="processor">${image(machine)}<small>${names[machine]}</small></span>${icon('arrow')}<div>${part(out)}<b>${name}${fromHopper?'<small class="made">Also in supply</small>':''}${save.discovered[out]?'<small class="made">✓ Made</small>':''}</b></div></div>`;
  }
  function recipes(ids) {
    const all=!ids, list=[];
    const stock = new Set(!all && city ? contract.sources.flatMap(s=>s[2]) : []);
    const supplied = new Set();
    // A mixed hopper can supply a component AND stock to make more of it.
    // Show that alternate route only when this job has all of its tools.
    function canCraft(id) {
      const row=recipeFor(id);
      return row && contract.tools.includes(row[1]) && row.slice(2).every(k=>stock.has(k) || canCraft(k));
    }
    function add(id) {
      if (stock.has(id)) {
        supplied.add(id);
        if (!canCraft(id)) return;
      }
      const row=recipeFor(id);
      if (!row || list.includes(row)) return;
      row.slice(2).forEach(add); list.push(row);
    }
    if (all) E.CRAFT.forEach(r=>add(r[0])); else ids.forEach(add);
    show(all?'Workshop handbook':'Order recipe',all?'Recipe book':ids.map(i=>GOODS[i]).join(' & '),
      `<p class="fine">${all?'Press raw stock, then use a dye bath or lathe. The combiner accepts matching ingredients in either order.':list.length?'Work from top to bottom. Each row makes the piece on the right.':'The hoppers already supply these goods. Route them straight to the matching crates.'}</p>
      ${supplied.size ? '<p class="made">Already supplied · '+[...supplied].map(id=>GOODS[id]).join(' · ')+'</p>' : ''}
      ${all?'<span class="made">'+E.CRAFT.filter(r=>save.discovered[r[0]]).length+' / '+E.CRAFT.length+' designs made</span>':''}
      <div class="recipes">${list.map(row=>recipeLine(row,supplied.has(row[0]))).join('')}</div>
      ${actions(all?action('guide','Handbook'):action('recipes','All recipes'),action('close','Back to work',true))}`,true);
  }
  function guide() {
    show('Workshop handbook','How to play',
      `<div class="guide"><p>Guide stock from an <b>IN</b> hopper to an <b>OUT</b> crate. Make the pictured goods before they reach the crate. Each tick moves them one machine along the line.</p>
      <p><b>Fit a part</b> by selecting a machine, then tapping an empty square. Tap an installed part to turn it clockwise. Use Erase or right-click to remove it. Drag a conveyor through empty squares to lay a path with corners.</p>
      <p><b>Clockwork City</b> is open immediately. Choose any district. Tap its giant to see which goods are coming next. Finish a job to unlock <b>Rush hour</b>, then try to ship as many full sets as possible in ${City.RUSH_TICKS} ticks. Tap the skyline to wind up the giants you’ve powered.</p>
      <p><b>Mixed hoppers</b> repeat an exact sequence. In Sandbox, choose Supply and build a mix of up to ${E.MIX_LIMIT} items. Put a Sorter just before a picky machine or crate to separate two kinds of cargo.</p>
      <div class="machine-list">${TOOLS.map(k=>`<div>${image(k)}<span><b>${names[k]}</b>${notes[k]}</span></div>`).join('')}</div>
      <p><b>Run line</b> starts the clock. Step advances one tick. Rewind keeps the layout and clears deliveries. Undo restores the whole floor before your last edit. Red marks blocked output. In City and Sandbox an amber question mark shows a combiner that cannot pair its next two parts.</p>
      <p><b>Keyboard</b> · 1–6 choose parts. City and Sandbox add 7–9. C opens the city. R turns the selected part, X erases, arrows move, Enter fits or rotates, Delete removes. Space runs or pauses, period steps, Z undoes, Y redoes.</p></div>
      ${actions(action('city','Clockwork City'),action('extras','Workshop extras'),action('recipes','Recipe book'),action('close','Got it',true))}`,true);
  }
  function settings() {
    show('Workshop','Settings',
      `<div class="settings">
        <button data-action="sound-settings">Sound effects <b>${sound?'On':'Off'}</b></button>
        <button data-action="motion">Reduced motion <b>${reduced()?'On':'Off'}</b></button>
        <button data-action="reset">${free?'Clear sandbox':'Reset current layout'} ${icon('reset')}</button>
        <button data-action="wipe" class="danger">Erase all progress ${icon('clear')}</button>
      </div><p class="fine">${storageOK?'Layouts and seals save in this browser on this device. Sound starts off each time.':'This browser blocked storage. Keep this page open to retain your progress.'}</p>
      ${actions(fieldbookLink,action('close','Done',true))}`);
  }
  function choosePort(type) {
    show('Free build',type==='source'?'Supply stock':'Dispatch goods',
      `<p>Choose an item, then tap the floor to install a ${type==='source'?'supply hopper':'dispatch crate'}.</p>
      ${type==='source'?actions(action('mix','Build a repeating mix '+icon('arrow'),true)):''}
      <div class="goods">${Object.keys(GOODS).map(id=>`<button data-port="${type}" data-good="${id}">${part(id)}${GOODS[id]}</button>`).join('')}</div>`,true);
  }
  function chooseStock(type,item) {
    if (type==='source') supply=item; else goal=item;
    close(); selectTool(type); renderOrder(); updateOrder();
  }
  function mixSupply() {
    mixDraft = Array.isArray(supply) ? supply.slice() : [];
    show('Sandbox · Supply','Mixed hopper',
      `<p>Add two to ${E.MIX_LIMIT} items in order. Pick the same item twice for a double batch. The hopper loops back to the start after the last item.</p>
      <div class="mix-editor">
        <div id="mix-queue" aria-label="Hopper sequence"></div>
        <div class="actions"><span id="mix-count" role="status"></span>${action('mix-clear','Clear')}
        <button id="mix-fit" class="primary" data-action="mix-fit">Use mix</button></div>
      </div>
      <div class="goods">${Object.keys(GOODS).map(id=>`<button data-mix-add="${id}">${part(id)}${GOODS[id]}</button>`).join('')}</div>`,true);
    drawMix();
  }
  function drawMix() {
    $('mix-queue').innerHTML = Array.from({length:E.MIX_LIMIT},(_,i) => {
      const item=mixDraft[i];
      return item ? `<button data-mix-remove="${i}" aria-label="Remove item ${i+1}, ${GOODS[item]}">${part(item)}${icon('close')}</button>`
        : `<span>${i+1}</span>`;
    }).join('');
    $('mix-count').textContent = mixDraft.length + ' / ' + E.MIX_LIMIT;
    $('mix-fit').disabled = mixDraft.length < 2;
    for (const b of modal.querySelectorAll('[data-mix-add]')) b.disabled = mixDraft.length===E.MIX_LIMIT;
  }
  function layouts() {
    const canBorrow = [...City.jobs.keys()].some(k=>save.records[k]?.line);
    show('Sandbox · Three local slots','Saved layouts',
      `<p>Keep a copy of the current floor or load a previous design. Undo restores the floor after loading.</p>
      <div class="slots">${[0,1,2].map(n=>`<div><span>${pad(n+1)} · ${save.plans?.[n]?save.plans[n].length+' parts':'Empty'}</span><button class="key" data-store="${n}">Save</button><button class="key" data-load="${n}" ${save.plans?.[n]?'':'disabled'}>Load</button></div>`).join('')}</div>
      ${actions(action('example','Songbird line'),action('mixed-example','Sorting line'),
        canBorrow?action('city-lines','Copy a city line'):'',action('close','Done',true))}`,canBorrow);
  }
  function cityLines() {
    const designs = [...City.jobs.values()].filter(job=>save.records[job.key]?.line);
    show('Sandbox · City lines','Copy a city line',
      `<p>Pick one of your smallest dispatch layouts to replace the Sandbox floor. The walls disappear, and you can move every port. Undo restores the previous floor. Your city and saved slots stay intact.</p>
      <div class="ledger">${designs.map(job=>`<button class="entry" data-copy-line="${job.key}">
        ${part(job.goals.at(-1)[2])}<span>${job.title}<small>${City.districts[job.district].name} · ${City.shifts[job.shift].name}</small></span>${icon('arrow')}</button>`).join('')}</div>
      ${actions(action('plans','Back to layouts'))}`,true);
  }
  function copyLine(job,parts=job.solution) {
    useLayout([...parts,...job.sources.map(([x,y,item,d])=>[x,y,'source',d,item]),
      ...job.goals.map(([x,y,item])=>[x,y,'goal','E',item])]);
  }
  function useLayout(parts) {
    close(false); remember(snapshot()); clearTimeout(finishTimer);
    tiles=E.layout(sandbox,parts,true); state=E.fresh(); over=false; issues=[];
    selected=lastTool='belt'; dir='E';
    repaint(); persist();
  }
  function confirmDialog(title,message,id,label) {
    show('Workshop',title,`<p>${message}</p>${actions(action('close','Cancel'),action(id,label,true))}`);
  }

  function storePlan(n) {
    save.plans ||= {};
    save.plans[n]=E.pack(tiles);
    persist(); layouts(); toast('Layout saved in slot ' + (Number(n)+1));
  }
  function extras() {
    const list = [
      ['fieldbook','Toy fieldbook','Explore moving cutaways of the workshop’s mechanical toys.'],
      ['lab1','Resonance Bench','Arrange pins on a music drum. Solve eight rhythm puzzles or compose a tune.'],
      ...(window.FoundryLabs || [])
    ];
    show('Beyond the assembly floor','Workshop extras', '<div class="extra-list">' + list.map(([path,title,description]) =>
      '<a href="extras/'+path+'/index.html"><b>'+title+' ↗</b><span>'+description+'</span></a>').join('') +
       '</div>' + actions(action('close','Back to work',true)),true);
  }
  const commands = {
    extras, city:cityBoard, client, tour, mix:mixSupply, rush:rushBrief,
    'start-rush':()=>{close(false);reset('rush');toggle();},
    'end-rush':()=>confirmDialog('Leave rush hour?','This rewinds the line for the regular order and keeps your layout.','normal','Leave rush'),
    normal:()=>{close(false);reset('normal');},
    'mix-clear':()=>{mixDraft=[];drawMix();},
    'mix-fit':()=>chooseStock('source',mixDraft.slice()),
    run:toggle, step:()=>{setRunning(false);advance();}, undo:()=>history(past,future), redo:()=>history(future,past),
    rewind:()=>reset('rewind'), rotate, erase:()=>selectTool(selected==='erase'?lastTool:'erase'),
    orders:ledger, sandbox:()=>loadLevel(free?save.last:'free'), guide, settings, recipes:()=>recipes(),
    'recipe-order':()=>recipes(contract.goals.map(g=>g[2])), sound:toggleSound, hint, close:()=>close(),
    'sound-settings':()=>{toggleSound(); settings();},
    motion:()=>{save.still=!save.still;document.body.classList.toggle('still',save.still); persist();settings();},
    plan:()=>{showingPlan=!showingPlan;close();renderOrder();updateOrder();showHints();status();},
    fit:()=>confirmDialog('Fit the example?','This will replace the current layout with a working line. You can undo it.','fit-now','Fit example'),
    'fit-now':()=>{close(false);reset('solution');},
    reset:()=>confirmDialog(free?'Clear the floor?':'Restore the starter?',
      free?'Remove all machinery and start again. Your saved slots stay intact.':'Restore this order’s original parts and empty the line. Your seals stay intact.',
      'reset-now',free?'Clear floor':'Restore'),
    'reset-now':()=>{close(false);reset('starter');},
    wipe:()=>confirmDialog('Erase all progress?','This permanently clears contracts, city progress, workshop layouts and sandbox slots on this device.','wipe-now','Erase all'),
    'wipe-now':()=>{
      close(false); save=defaults(); speed=1; tiles=null; state=null; supply='brass'; goal='gear';
      loadLevel(0); toast('A fresh ledger and a clean bench.');
    },
    next:()=>{close(false);loadLevel(level+1);},
    retry:()=>{close(false);reset('rewind');},
    plans:layouts, 'city-lines':cityLines,
    example:()=>copyLine(orders.find(o=>o.goals[0][2]==='bird')),
    'mixed-example':()=>copyLine(City.jobs.get('city-bridge-start'))
  };
  document.addEventListener('click',ev=>{
    const button=ev.target.closest('button');
    if (!button || button.disabled || stroke) return;
    const d=button.dataset;
    if (d.action?.startsWith('overwrite-')) {storePlan(d.action.slice(10));return;}
    if (d.action && commands[d.action]) commands[d.action]();
    else if (d.tool) selectTool(d.tool);
    else if (d.speed) {speed=Number(d.speed); if (running) setRunning(true); updateControls();persist();}
    else if (d.level!==undefined) {close(false);loadLevel(Number(d.level));}
    else if (d.visit) {
      tour(d.visit);
      modal.querySelector('[data-visit][aria-pressed=true]').focus({preventScroll:true});
    }
    else if (d.wind!==undefined) {
      const id=$('city-visit').dataset.district, power=Number(d.wind);
      City.setPower($('city-visit').firstElementChild,id,power);
      for (const stop of modal.querySelectorAll('[data-wind]')) stop.setAttribute('aria-pressed',stop===button);
      chime(id,power);
    }
    else if (d.cityShift!==undefined) {
      cityBoard(Number(d.cityShift));
      modal.querySelector('[data-city-shift][aria-pressed=true]').focus({preventScroll:true});
    }
    else if (d.cityJob && City.available(City.jobs.get(d.cityJob),save.records)) {
      if (d.cityJob===level && !over) close();
      else {close(false);loadLevel(d.cityJob);}
    }
    else if (d.recipe) recipes([d.recipe]);
    else if (d.copyLine && free) copyLine(City.jobs.get(d.copyLine),save.records[d.copyLine].line);
    else if (d.choose) choosePort(d.choose);
    else if (d.port) chooseStock(d.port,d.good);
    else if (d.mixAdd && mixDraft.length<E.MIX_LIMIT) {mixDraft.push(d.mixAdd);drawMix();}
    else if (d.mixRemove!==undefined) {mixDraft.splice(Number(d.mixRemove),1);drawMix();}
    else if (d.store!==undefined) {
      if (save.plans?.[d.store]) confirmDialog('Replace this layout?','Your current floor will replace the copy in this slot.','overwrite-'+d.store,'Replace');
      else storePlan(d.store);
    } else if (d.load!==undefined) useLayout(save.plans[d.load]);
  });
  modal.addEventListener('cancel',ev=>{ev.preventDefault();close();});
  modal.addEventListener('click',ev=>{if (ev.target===modal) close();});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { if (stroke) endStroke(); setRunning(false);resume=false;persist(); }
  });
  window.addEventListener('pagehide',persist);
  makeGrid(); loadLevel(save.current);
  if (!storageOK) toast('Storage unavailable. Progress lasts until you close this page.');
})();

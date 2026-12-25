(() => {
  'use strict';

  const guests = window.MOON_STORY;
  const $ = id => document.getElementById(id);
  const dialog = $('dialog');
  const storageKey = 'moonlight-hotel.desk.v1';
  const times = ['11:40 PM', '12:15 AM', '1:08 AM', '2:23 AM', '3:17 AM', '4:42 AM', '5:36 AM'];
  const timesInMinutes = [700, 15, 68, 143, 197, 282, 336];
  const evidence = ['key', 'receipt', 'room', 'message'];
  const labels = ['Key', 'Receipt', 'Room', 'Message'];
  const items = ['Room key', 'House receipt', 'Through the door', 'Telephone message'];
  const hiddenAt = [1, 0, 3, 2, 1, 3];
  const folds = ['Unwind the tag', 'Turn the slip over', 'Look behind the door', 'Play the last second'];
  const places = ['Under the string', 'On the back', 'Behind the door', 'After the click'];
  const directory = [
    ['lab1', 'Switchboard After Midnight', 'Trace sixteen calls through two brass cords.'],
    ['lab2', 'Floodline Lift', 'Bring stranded guests up before the water rises.'],
    ['lab3', 'The Mirror Ballroom', 'Turn the mirrors to lead moonbeams across the dance floor.'],
    ['lab4', 'Impossible Corridor Workshop', 'Build a floor of the hotel, then find your way out.'],
    ['luggage', 'Lost Luggage', 'Fit the unruly contents of six trunks into place.'],
    ['orchestra', 'Blue Hour Orchestra', 'Repair three missing scores or compose a new one.'],
    ['corridor', 'The Floor Between', 'Find the details that changed since the old photograph.'],
    ['boiler', 'Boiler Watch', 'Keep three brass gauges steady through a night of surges.'],
    ['safe', 'The Midnight Vault', 'Use three clues to set the brass dials and unlock the vault.'],
    ['echo', 'Bell Echo', 'Watch five brass bells light up and repeat the sequence.']
  ];
  const afterHours = [
    'The band plays one last bar. Somewhere below, a woman pulls a chain and the kitchen lamps go out.',
    'The lift descends past the lobby. A pair of wet shoes waits on the mat, neatly side by side.',
    'Something white drifts down the stairs. It is a menu, folded into the shape of a boat.',
    'The night printer starts on its own. Every line ends at the same white space.',
    'Water climbs the marble one step at a time. From the other side of a locked door comes the sound of cups being stacked.',
    'The bolt slides back. Someone downstairs has been keeping a hand on it all night.'
  ];
  const endings = {
    keeper: {
      title: 'The other side of the door',
      text: 'All six entries settle into place. Ada Vale steps out in a damp blue dress and asks how long you have been on your feet. Together you carry two chairs to the pavement. For the first time in years, dawn comes in through the front.'
    },
    byline: {
      title: 'A name in the morning paper',
      text: 'You ink in the missing line. The paper boy brings a correction, years late, with the names of the people Ada saved. Upstairs, the empty beds give a small, relieved sigh. One or two of the clocks still run a little slow.'
    },
    witness: {
      title: 'The woman at the landing',
      text: 'The hotel fights your pen. By the time the ink dries, the people in the hall are repeating her name to one another. The water stops at your ankles. Ada takes your elbow and the two of you start again, one door at a time.'
    },
    sunrise: {
      title: 'The last ferry',
      text: 'You throw the service door wide. The people you let in walk down to a ferry that has waited at the kerb for years. A woman in a blue dress holds the door until the last of them is through. In the space where she stood, you find a warm cup of tea.'
    },
    highwater: {
      title: 'The tide comes in',
      text: 'The people in the mirrors go first. They take the morning train and sit down at other people’s breakfast tables. A hand reaches back for yours. You stay to help the ones still knocking from the street.'
    },
    night: {
      title: 'Your room is ready',
      text: 'You draw a clean line under the night’s business. The water recedes. A small brass key appears on the counter with your initials on it. The bell rings at 11:40, and on the far side of the desk someone is wearing your coat.'
    }
  };

  function deal(previous) {
    // Choose uniformly among the 50 shifts with at least two of each identity.
    const shifts = [];
    for (let bits = 0; bits < 1 << guests.length; bits++) {
      const masks = guests.map((_, i) => Boolean(bits & (1 << i)));
      const count = masks.filter(Boolean).length;
      if (count < 2 || count > 4) continue;
      if (previous && masks.every((value, i) => value === previous[i])) continue;
      shifts.push(masks);
    }
    return shifts[Math.floor(Math.random() * shifts.length)];
  }
  function fresh(previous) {
    return {
      shift: previous ? previous.shift + 1 : 1,
      masks: deal(previous?.masks), // true means the person is a double
      seen: guests.map(() => 0),
      asked: guests.map(() => false),
      traces: guests.map(() => false),
      decisions: [], phase: 'desk', carbon: null, ending: null,
      discovered: previous?.discovered || []
    };
  }
  const six = (a, test) => Array.isArray(a) && a.length === guests.length && a.every(test);
  const bool = x => typeof x === 'boolean';
  const validEnding = key => Object.prototype.hasOwnProperty.call(endings, key);
  function valid(s) {
    return s && Number.isSafeInteger(s.shift) && s.shift > 0 &&
      six(s.masks, bool) && six(s.asked, bool) && six(s.traces, bool) &&
      six(s.seen, v => Number.isInteger(v) && v >= 0 && v <= 15) &&
      (s.carbon === null || (Number.isInteger(s.carbon) && s.carbon >= 0 && s.carbon < guests.length)) &&
      Array.isArray(s.discovered) && s.discovered.every(validEnding) &&
      Array.isArray(s.decisions) && s.decisions.length <= guests.length && s.decisions.every(bool) &&
      ((s.phase === 'desk' && s.decisions.length < guests.length) ||
       (s.phase === 'result' && s.decisions.length > 0) ||
       (s.phase === 'dawn' && s.decisions.length === guests.length) ||
       (s.phase === 'end' && s.decisions.length === guests.length && validEnding(s.ending)));
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(storageKey));
      if (valid(s)) return s;
    } catch { /* Local files may lack persistent storage. */ }
    return fresh();
  }
  let canSave = true;
  let state = load();
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      canSave = true;
    } catch { canSave = false; }
  }
  const index = () => Math.min(5, state.decisions.length - Number(state.phase === 'result'));
  const detail = i => guests[i][state.masks[i] ? 'double' : 'real'];
  const inspected = (i, j) => !!(state.seen[i] & (1 << j));
  const traceCount = () => state.traces.filter(Boolean).length;
  const correct = i => state.decisions[i] !== state.masks[i];
  const score = () => state.decisions.filter((_, i) => correct(i)).length;
  const tally = (mask, admit) => state.decisions.filter((d, i) => state.masks[i] === mask && d === admit).length;
  const pad = x => String(x).padStart(2, '0');
  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const ornament = '<div class="ornament" aria-hidden="true"><b></b>✦<b></b></div>';
  const quoted = s => /^[“‘"]/.test(s) ? escape(s) : '“' + escape(s) + '”';
  const action = (act, text, cls = 'primary', extra = '') =>
    `<button class="btn ${cls}" data-do="${act}" ${extra}>${text}</button>`;
  const image = (path, alt = '') => `<img src="${path}.svg" alt="${escape(alt)}" draggable="false">`;

  // A small original music box. No audio context exists until the sound button is pressed.
  let audio, master, soundOn = false, musicTimer, phrase = 0;
  function tone(hz, offset, length, gain, type = 'sine') {
    if (!soundOn || document.hidden) return;
    const oscillator = audio.createOscillator();
    const env = audio.createGain();
    const start = audio.currentTime + offset;
    oscillator.type = type;
    oscillator.frequency.value = hz;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(gain, start + Math.min(.035, length / 5));
    env.gain.exponentialRampToValueAtTime(.0001, start + length);
    oscillator.connect(env).connect(master);
    oscillator.start(start);
    oscillator.stop(start + length + .05);
  }
  function play(effect) {
    if (!soundOn) return;
    const chime = {
      paper: [330, 440], bell: [740, 1108.7, 1479.98], trace: [554.37, 659.25, 830.61],
      key: [293.66, 440, 554.37], refuse: [220, 164.81], dawn: [146.83, 293.66, 369.99, 440, 659.25]
    }[effect];
    chime.forEach((f, j) => tone(f, j * (effect === 'bell' ? .008 : .105),
      effect === 'paper' ? .22 : 2.8, (effect === 'paper' ? .025 : .12) / (j + 1)));
  }
  function music() {
    const chords = [[146.83, 220, 329.63, 369.99], [123.47, 185, 293.66, 440],
      [98, 196, 293.66, 369.99], [110, 220, 277.18, 329.63]];
    const notes = chords[phrase++ % chords.length];
    notes.forEach((f, j) => tone(f, j * .58, 8, .036));
    tone(notes[3] * 1.5, 3.25, 4, .014);
    tone(notes[2] * 2, 4.8, 3.5, .012);
  }
  async function toggleSound() {
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        master = audio.createGain();
        master.gain.value = .55;
        master.connect(audio.destination);
      }
      if (!soundOn) {
        await audio.resume();
        soundOn = true;
        play('bell');
        music();
        musicTimer = setInterval(music, 9500);
      } else {
        soundOn = false;
        clearInterval(musicTimer);
        await audio.suspend();
      }
      const node = $('sound');
      node.innerHTML = icon(soundOn ? 'sound' : 'muted');
      node.title = soundOn ? 'Mute sound' : 'Enable sound';
      node.setAttribute('aria-label', node.title);
      node.setAttribute('aria-pressed', String(soundOn));
    } catch { notice('Sound is unavailable in this browser.'); }
  }
  document.addEventListener('visibilitychange', () => {
    if (soundOn) (document.hidden ? audio.suspend() : audio.resume()).catch(() => {});
  });

  let toastTimer;
  function notice(text) {
    $('toast').textContent = text;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3500);
  }
  function clock(i) {
    const t = timesInMinutes[i];
    $('clock').innerHTML = `<svg viewBox="0 0 42 42" class="dial" aria-hidden="true">
      <circle cx="21" cy="21" r="20" fill="#192d2d" stroke="#ad8c52"/>
      <circle cx="21" cy="21" r="16.5" stroke="#e4bf79" stroke-width="2.6" stroke-dasharray="1.2 7.44" fill="none"/>
      <path d="M21 21V10" transform="rotate(${t / 2} 21 21)" stroke="#ffdc98" stroke-width="2.4"/>
      <path d="M21 24V6" transform="rotate(${t * 6} 21 21)" stroke="#ffdc98" stroke-width="1.6"/>
      <circle cx="21" cy="21" r="1.8" fill="#f3be75"/></svg>
      <div><time>${times[i]}</time><div class="progress" aria-label="${i === 6 ? 'Dawn' : 'Guest ' + (i + 1) + ' of 6'}">${guests.map((_, n) =>
        `<i class="${n < state.decisions.length ? 'done' : i === n ? 'now' : ''}"></i>`).join('')}</div></div>`;
  }
  function portrait(id, alt) {
    const holder = $('portrait');
    if (holder.dataset.src === id) return;
    holder.dataset.src = id;
    holder.innerHTML = id ? image('art/' + id, alt) : '';
  }
  function deskGuest(i) {
    const g = guests[i];
    const isResult = state.phase === 'result';
    portrait(g.id, g.name);
    $('guest').innerHTML = `
      <button class="service-bell" data-do="bell" title="Ring for assistance" aria-label="Ring the bell for assistance">
        ${image('props/bell')}<span>Ring for help</span></button>
      <div class="speech">
        <div class="speaker"><b></b>${isResult ? 'In the lobby' : escape(g.name)}<b></b></div>
        <p>${isResult ? escape(afterHours[i]) : quoted(state.asked[i] ? detail(i).answer : g.opening)}</p>
        ${isResult ? '' : `<button data-do="ask" class="question">${icon('dialogue')} ${state.asked[i] ? 'Read reply' : 'Ask a question'} ${icon('arrow')}</button>`}
      </div>`;
  }
  function registerTop(i) {
    const g = guests[i];
    return `<div class="folio-heading"><span class="star">✦</span><h2>Guest register</h2><span class="star">✦</span></div>
      <div class="identity">
        <div><div class="eyebrow">Guest ${pad(i + 1)} <span class="light">/ 06</span></div>
          <h3>${escape(g.name)}</h3><span class="role">${escape(g.role)}</span>
        </div>
        <div class="room-stamp"><span class="eyebrow">Room</span><strong>${escape(g.room)}</strong></div>
      </div>`;
  }
  function dossier(i) {
    const g = guests[i];
    const n = evidence.filter((_, j) => inspected(i, j)).length;
    return registerTop(i) + `
      <div class="ledger-note"><div class="eyebrow">Ledger entry</div><p>${escape(g.ledger)}</p></div>
      <div class="evidence-heading"><span class="eyebrow">Inspect evidence</span><span>${n} of 4</span></div>
      <div class="evidence">${evidence.map((type, j) =>
        `<button data-do="inspect" data-index="${j}" aria-label="Inspect ${labels[j]}${inspected(i, j) ? ', examined' : ''}" class="item ${inspected(i, j) ? 'seen' : ''}">
          ${image('props/' + type)}<span>${labels[j]}</span>
          ${inspected(i, j) ? '<i>' + icon('check') + '</i>' : ''}
        </button>`).join('')}</div>
      <div class="verdict">
        <p>${state.carbon === i
          ? icon('eye') + (state.masks[i] ? ' The carbon copy is blank. An imitation.' : ' The signatures match. A real guest.')
          : state.asked[i] ? 'If the story matches, admit the guest. Refuse an imitation.'
          : 'Question the guest. Admit only if the evidence agrees.'}</p>
        <div class="row">
          ${action('refuse', icon('refuse') + 'Refuse', 'refuse')}
          ${action('admit', icon('key') + 'Admit')}
        </div>
      </div>`;
  }
  function result(i) {
    const admitted = state.decisions[i];
    return registerTop(i) + `
      <div class="consequence">
        <strong class="stamp ${admitted ? '' : 'red'}">${admitted ? 'Admitted' : 'Refused'}</strong>
        <h3>${escape(guests[i].title)}</h3>
        <p>${escape(detail(i)[admitted ? 'admit' : 'refuse'])}</p>
        ${ornament}
        <p class="small">${state.traces[i] ? 'A fragment of the lost page is safe in your night book.' : 'The carbon beneath the entry is still warm.'}</p>
      </div>
      ${action('next', (i === 5 ? 'Open the last page' : 'Next guest') + icon('arrow'), 'primary wide')}`;
  }
  function draw() {
    const atDawn = state.phase === 'dawn' || state.phase === 'end';
    const i = atDawn ? 6 : index();
    $('night').classList.toggle('daybreak', atDawn);
    $('night').classList.toggle('departing', state.phase === 'result');
    $('night').style.setProperty('--hour', i);
    clock(i);
    if (atDawn) dawn();
    else {
      deskGuest(i);
      $('register').innerHTML = wrap(state.phase === 'result' ? result(i) : dossier(i));
    }
  }
  function wrap(content) {
    return `<div class="cover"><article class="paper"><i class="corner tl"></i><i class="corner tr"></i>
      <i class="corner bl"></i><i class="corner br"></i>${content}</article></div>`;
  }
  function advance() {
    dismiss();
    save();
    draw();
    window.scrollTo(0, 0);
    $('register').tabIndex = -1;
    $('register').focus({preventScroll:true});
  }

  let panel = '', item = 0, returnFocus;
  function show(view, heading, content, wide = false) {
    if (!dialog.open) returnFocus = document.activeElement;
    panel = view;
    dialog.className = wide ? 'broad' : '';
    $('sheet').innerHTML = `<button class="close" data-do="close" aria-label="Close">${icon('close')}</button>
      <div class="modal-body"><h2 id="modal-heading" tabindex="-1">${heading}</h2>${content}</div>`;
    if (!dialog.open) dialog.showModal();
    $('modal-heading').focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  function dismiss() {
    if (!dialog.open) return;
    dialog.close();
    panel = '';
    if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    else if (returnFocus?.dataset?.do) {
      const match = [...document.querySelectorAll('main button')].find(el =>
        el.dataset.do === returnFocus.dataset.do && el.dataset.index === returnFocus.dataset.index);
      match?.focus({preventScroll:true});
    }
  }
  function refreshDesk() {
    if (state.phase !== 'desk') return;
    const i = index();
    $('register').innerHTML = wrap(dossier(i));
    deskGuest(i);
  }
  function ledger(i) {
    return `<aside class="comparison"><span class="eyebrow">Ledger · ${escape(guests[i].name)}</span>
      <p>${escape(guests[i].ledger)}</p></aside>`;
  }
  function testimony(i) {
    return state.asked[i]
      ? `<aside class="evidence-reply"><strong>${escape(detail(i).question)}</strong>
          <p>${quoted(detail(i).answer)}</p></aside>`
      : action('ask', icon('dialogue') + 'Ask a question', 'outline wide');
  }
  function peek(j) {
    if (state.phase !== 'desk' || j < 0 || j > 3) return;
    const i = index(), g = guests[i], clue = detail(i)[evidence[j]];
    item = j;
    state.seen[i] |= (1 << j);
    save();
    play('paper');
    let picture;
    if (j === 0) picture = `<div class="key-still">${image('art/key', 'Brass key and fob')}</div>`;
    if (j === 1) picture = `<div class="ticket"><small>Moonlight Hotel</small><span>House account</span>
      <b>Nº ${pad(i + 1)}4${i + 2}</b><span>Room ${escape(g.room)}</span><i>Received</i></div>`;
    if (j === 2) picture = image('art/' + g.id + '-room', 'A view of room ' + g.room);
    if (j === 3) picture = image('props/message', 'The desk telephone');
    const trace = hiddenAt[i] !== j ? '' : state.traces[i]
      ? `<div class="memory"><span class="eyebrow">${icon('moon')}${places[j]} · saved</span><p>${escape(g.history)}</p></div>`
      : action('trace', icon('moon') + folds[j], 'secret');
    show('inspect', items[j], `
      <div class="specimen ${evidence[j]}">${picture}</div>
      <div class="object-copy"><div class="eyebrow">${escape(g.name)} · Room ${escape(g.room)}</div>
        <p>${escape(clue)}</p>${trace}</div>
      ${ledger(i)}${testimony(i)}
      <div class="carousel">
        ${action('prev-item', icon('back'), 'outline square', 'aria-label="Previous item"')}
        <div class="object-tabs">${evidence.map((_, n) =>
          `<button class="${j === n ? 'active' : ''}" data-do="inspect" data-index="${n}" aria-label="Inspect ${labels[n]}">${n + 1}</button>`).join('')}</div>
        ${action('next-item', icon('arrow'), 'outline square', 'aria-label="Next item"')}
      </div>
      ${action('close', 'Back to the desk', 'primary wide')}`);
    refreshDesk();
  }
  function ask() {
    if (state.phase !== 'desk') return;
    const i = index(), g = guests[i], d = detail(i);
    state.asked[i] = true;
    save();
    show('ask', 'A word in private', `
      <div class="conversation">
        <span class="eyebrow">You</span><p>${quoted(d.question)}</p>
        <span class="eyebrow">${escape(g.name)}</span><p>${quoted(d.answer)}</p>
        ${i && state.decisions[i - 1] ? '<p class="echo">' + escape(g.echo) + '</p>' : ''}
      </div>
      ${ledger(i)}${action('close', 'Back to the desk', 'primary wide')}`);
    refreshDesk();
  }
  function bell() {
    const i = index();
    play('bell');
    const expert = state.carbon === null
      ? `<p>You have one sheet of carbon paper. Ask for a signature and the paper will tell you if this is a real guest.</p>
         ${action('carbon', 'Check this signature · 1 left', 'primary wide')}`
      : `<p>You used your carbon sheet on ${escape(guests[state.carbon].name)}. The impression is in the night book.</p>`;
    show('bell', 'The service bell', `
      <div class="bell-photo">${image('props/bell')}</div>
      <p class="prose">A voice comes up the brass tube. “The ledger is true. They can copy a face, but they always get one thing wrong.”</p>
      ${state.phase === 'desk' ? `<div class="memory"><span class="eyebrow">${icon('moon')} A whisper</span>
        <p>${state.traces[i] ? '“Keep that fragment. Three are enough to put a name back in the book.”'
          : '“There’s a little moon on the ' + ['key tag', 'receipt', 'other side of the door', 'telephone'][hiddenAt[i]] + '. Follow it. Someone’s writing to you.”'}</p></div>
        <div class="carbon">${expert}</div>` : '<p class="prose">Someone at the other end puts the tube down very gently.</p>'}
      ${action('close', 'Return to the desk', 'outline wide')}`);
  }
  function useCarbon() {
    if (state.carbon !== null || state.phase !== 'desk') return;
    const i = index();
    state.carbon = i;
    save();
    play('trace');
    show('carbon', 'The second signature', `<div class="signed">
      ${state.masks[i] ? '—' : escape(guests[i].name)}</div>
      <p class="prose">${state.masks[i]
        ? 'The pen scratches. The sheet under the register stays blank. This is an imitation.'
        : 'A second name flowers in blue on the carbon. Every loop matches the first. This guest is real.'}</p>
      ${action('close', 'Back to the desk', 'primary wide')}`);
    refreshDesk();
  }
  function decide(admit) {
    const i = index(), g = guests[i];
    const n = evidence.filter((_, j) => inspected(i, j)).length;
    show('verdict', admit ? 'Hand over the key?' : 'Refuse this guest?', `
      <div class="tag">${image('art/tag')}<div><small>Room</small>${escape(g.room)}</div></div>
      <p class="prose center">${escape(g.name)} ${admit ? 'will be allowed upstairs.' : 'will be turned away.'}
         Once stamped, this entry is final.</p>
      <p class="small center">${n} of 4 items checked · ${state.asked[i] ? 'Question asked' : 'No question asked'}</p>
      ${!state.asked[i] && state.carbon !== i
        ? '<p class="warning">Their answer is part of the evidence. You can still go back to ask.</p>' : ''}
      <div class="row">
        ${action('close', 'Go back', 'outline')}
        ${action(admit ? 'stamp-in' : 'stamp-out', admit ? 'Admit' : 'Refuse', admit ? 'primary' : 'refuse')}
      </div>`);
  }
  function stamp(admit) {
    if (state.phase !== 'desk' || panel !== 'verdict') return;
    state.decisions.push(admit);
    state.phase = 'result';
    play(admit ? 'key' : 'refuse');
    advance();
  }
  function reviewEntry(i, reveal) {
    const g = guests[i], d = detail(i), decided = state.decisions[i] !== undefined;
    const log = evidence.map((name, j) => inspected(i, j) || reveal
      ? `<p><strong>${labels[j]}</strong> · ${escape(d[name])}</p>` : '').join('');
    return `<details class="entry" ${!decided || (reveal && !correct(i)) ? 'open' : ''}>
      <summary><span>${pad(i + 1)} &nbsp; ${escape(g.name)}</span>
        <small>${decided ? state.decisions[i] ? 'Admitted' : 'Refused' : 'At desk'}${reveal ? (correct(i) ? ' ✓' : ' ×') : ''}</small>
      </summary>
      <div class="entry-copy"><h3>${escape(g.title)}</h3>
        ${reveal ? `<div class="proof ${correct(i) ? '' : 'error'}"><strong>${state.masks[i] ? 'Imitation' : 'Real guest'}</strong>
          <p>${escape(d.proof)}</p></div>` : ''}
        <p><strong>Ledger</strong> · ${escape(g.ledger)}</p>${log}
        ${state.asked[i] || reveal ? '<p><strong>' + escape(d.question) + '</strong> ' + quoted(d.answer) + '</p>' : ''}
        ${state.carbon === i ? '<p><strong>Carbon copy</strong> · ' + (state.masks[i] ? 'Blank. An imitation.' : 'Signed twice. A real guest.') + '</p>' : ''}
        ${decided ? '<p><em>' + escape(d[state.decisions[i] ? 'admit' : 'refuse']) + '</em></p>' : ''}
      </div></details>`;
  }
  function book(page = 'entries') {
    $('new-note').hidden = true;
    const reveal = state.phase === 'end';
    let body;
    if (page === 'lost') {
      body = `<p class="small">Each guest carries a memory. Look for a crescent while inspecting evidence. Three fragments can restore a missing name at dawn.</p>
        <div class="scraps">${guests.map((g, i) => `<div class="scrap ${state.traces[i] ? 'found' : ''}">
          <span class="eyebrow">${icon(state.traces[i] ? 'moon' : 'lock')}${pad(i + 1)} · ${state.traces[i] ? escape(g.title) : 'Missing fragment'}</span>
          ${state.traces[i] ? '<p>' + escape(g.history) + '</p>' : ''}</div>`).join('')}</div>`;
    } else {
      body = `<p class="small">${reveal ? 'Open any entry to read the evidence and the truth behind it.' : 'The night book keeps what you have examined. Identities are revealed after dawn.'}</p>
        ${guests.slice(0, state.decisions.length + Number(state.phase === 'desk')).map((_, i) => reviewEntry(i, reveal)).join('')}`;
    }
    show('book', 'Night book', `
      <div class="tabs">
        <button data-do="book" class="${page === 'entries' ? 'active' : ''}">Entries</button>
        <button data-do="lost" class="${page === 'lost' ? 'active' : ''}">Lost page · ${traceCount()}/6</button>
      </div>
      ${body}${action('close', 'Close the book', 'primary wide')}`, true);
  }
  function menu() {
    show('menu', 'Night desk', `
      <div class="howto">
        <p>Six people will come to the desk before dawn. Some are imitations made by the hotel. You have as long as you need.</p>
        <ol>
          <li><b>Read the ledger.</b> Its record is reliable. Compare it with the key, receipt, room and message. Ask the guest a question.</li>
          <li><b>Make a decision.</b> Admit a guest whose story holds up. Refuse an imitation. Ring the bell if you need help.</li>
          <li><b>Look for a crescent.</b> Each caller carries one lost memory. Find at least three to change what you can do at dawn.</li>
        </ol>
        <div class="shortcuts"><kbd>1–4</kbd> Inspect &nbsp; <kbd>Q</kbd> Question &nbsp; <kbd>N</kbd> Book &nbsp; <kbd>Esc</kbd> Close</div>
      </div>
      <div class="save-status">Shift ${state.shift} · ${canSave ? 'Saved on this browser' : 'Storage unavailable. Keep this tab open.'}</div>
      ${action('close', 'Return to the hotel', 'primary wide')}
      ${action('audit', icon('moon') + 'Night II · The Returning Tide', 'outline wide')}
      ${action('directory', 'Explore other rooms · ' + directory.length + ' games ' + icon('arrow'), 'outline wide')}
      ${state.discovered.length ? action('album', icon('moon') + 'Collected endings · ' + state.discovered.length + '/6', 'outline wide') : ''}
      ${action('reset', icon('reset') + 'Reset Night I', 'outline wide')}`);
  }
  function otherRooms() {
    show('directory', 'Hotel directory', `
      <p class="small">Each room holds a separate game. It opens in a new tab so the night desk can stay open.</p>
      <div class="rooms">${directory.map(([path, title, caption], i) =>
        `<a href="extras/${path}/index.html" target="_blank" rel="noopener">
          <span>${pad(i + 1)}</span><div><h3>${escape(title)}</h3><p>${escape(caption)}</p></div>${icon('arrow')}</a>`).join('')}
      </div>${action('close', 'Back to the desk', 'primary wide')}`, true);
  }
  function album() {
    const hints = {
      keeper: 'Collect every fragment, make six correct calls and restore the missing name.',
      byline: 'Restore the name after at least four correct calls, with something still unresolved.',
      witness: 'Restore the name after three or fewer correct calls.',
      sunrise: 'Open the service door with fewer than two imitations inside.',
      highwater: 'Open the service door with at least two imitations inside.',
      night: 'Let the register stand as it is.'
    };
    show('album', 'Collected endings', `
      <p class="small">Each dawn leaves a postcard. Open a sealed one for a hint.</p>
      ${Object.keys(endings).map((id, i) => {
        const found = state.discovered.includes(id);
        return `<details class="entry"><summary>${pad(i + 1)} &nbsp; ${found ? endings[id].title : 'Sealed postcard'}</summary>
          <div class="entry-copy"><p>${found ? endings[id].text : hints[id]}</p></div></details>`;
      }).join('')}
      ${action('close', 'Return to the hotel', 'primary wide')}`, true);
  }
  function confirmReset() {
    show('reset', 'Start over?', `
      <p class="prose">This erases the current Night I shift, its night book and its collected endings on this browser. Your Night II ledger and postcards stay safe.</p>
      <div class="row">${action('close', 'Keep playing', 'outline')}${action('erase', 'Erase & restart', 'refuse')}</div>`);
  }

  function dawn() {
    const n = traceCount(), done = state.phase === 'end';
    portrait('', '');
    $('guest').innerHTML = `<div class="dawn-scene">
      <figure>${image('props/dawn', 'The service passage in the first light of dawn')}</figure>
      <div class="speech">
        <div class="speaker"><b></b>${done ? 'The morning ledger' : 'Downstairs'}<b></b></div>
        <p>${done ? morningReport() : '“Nobody ever counted the ones who held the door.”'}</p>
        <button class="question" data-do="${done ? 'book' : 'lost'}">${icon('book')}
          ${done ? 'Review all six cases' : 'Read the lost page'}${icon('arrow')}</button>
      </div>
    </div>`;
    if (done) {
      const ending = endings[state.ending];
      $('register').innerHTML = wrap(`
        <div class="outcome"><div class="eyebrow">Dawn · Shift ${state.shift}</div>
          <h2>${ending.title}</h2>${ornament}<p>${ending.text}</p>
          <div class="numbers">
            <div><b>${score()} / 6</b>Correct calls</div><div><b>${n} / 6</b>Memories</div>
            <div><b>${state.discovered.length} / 6</b>Endings</div>
          </div>
          ${action('book', icon('book') + 'See the evidence', 'outline wide')}
          ${action('audit', icon('moon') + 'Night II · The Returning Tide', 'primary wide')}
          ${action('replay', 'Play Night I again' + icon('arrow'), 'primary wide')}
          <p class="small center">A new shift changes who is real. Your endings stay.</p>
        </div>`);
      return;
    }
    $('register').innerHTML = wrap(`
      <div class="outcome">
        <div class="eyebrow">The seventh entry · 5:36 AM</div>
        <h2>The missing line</h2>${ornament}
        <p>Years ago, when the river came in, a night maid opened the service exit. People lived because she stayed behind. The manager struck her from the register. The hotel has been waiting for her to clock out ever since.</p>
        <p>${n >= 3
          ? 'You lay the fragments together. The letters rise through the paper in blue. <b>Ada Vale.</b>'
          : 'The name is gone. You can still hear someone holding the bolt on the far side of the door.'}</p>
        ${n >= 3 ? action('restore', icon('moon') + 'Write Ada back in', 'primary wide')
          : '<div class="locked">' + icon('lock') + 'Restore her name · ' + n + ' of 3 memories</div>'}
        ${action('release', 'Open the service door', 'outline wide')}
        ${action('seal', 'Close the register', 'outline wide')}
      </div>`);
  }
  function morningReport() {
    const guestsIn = tally(false, true), copiesIn = tally(true, true), left = tally(false, false);
    return `${guestsIn === 1 ? 'One real guest made' : guestsIn + ' real guests made'} it inside.
      ${copiesIn === 0 ? 'No imitations got through.' : copiesIn === 1 ? 'One imitation slipped past.' : copiesIn + ' imitations slipped past.'}
      ${left ? (left === 1 ? 'One person is' : left + ' people are') + ' still out in the rain.' : 'No one is left in the rain.'}`;
  }
  function finish(choice) {
    if (state.phase !== 'dawn') return;
    if (choice === 'restore' && traceCount() < 3) return;
    if (choice === 'restore') {
      state.ending = score() === 6 && traceCount() === 6 ? 'keeper' : score() >= 4 ? 'byline' : 'witness';
    } else if (choice === 'release') {
      state.ending = tally(true, true) >= 2 ? 'highwater' : 'sunrise';
    } else state.ending = 'night';
    state.phase = 'end';
    if (!state.discovered.includes(state.ending)) state.discovered.push(state.ending);
    play('dawn');
    advance();
  }
  function activate(act, button) {
    switch (act) {
      case 'close': dismiss(); break;
      case 'book': book(); break;
      case 'lost': book('lost'); break;
      case 'menu': menu(); break;
      case 'audit':
        dismiss();
        window.ReturningTide.open({ play, toggleSound, soundOn: () => soundOn });
        break;
      case 'directory': otherRooms(); break;
      case 'album': album(); break;
      case 'reset': confirmReset(); break;
      case 'erase':
        if (panel === 'reset') {
          const last = state;
          state = fresh();
          state.masks = deal(last.masks);
          $('new-note').hidden = true;
          advance();
        }
        break;
      case 'sound': toggleSound(); break;
      case 'inspect': peek(Number(button.dataset.index)); break;
      case 'prev-item': peek((item + 3) % 4); break;
      case 'next-item': peek((item + 1) % 4); break;
      case 'trace':
        if (state.phase === 'desk' && item === hiddenAt[index()] && panel === 'inspect') {
          state.traces[index()] = true;
          $('new-note').hidden = false;
          peek(item);
          play('trace');
          dialog.querySelector('.memory')?.scrollIntoView({block:'nearest'});
        }
        break;
      case 'ask': ask(); break;
      case 'bell': bell(); break;
      case 'carbon': useCarbon(); break;
      case 'admit': decide(true); break;
      case 'refuse': decide(false); break;
      case 'stamp-in': stamp(true); break;
      case 'stamp-out': stamp(false); break;
      case 'next':
        if (state.phase !== 'result') return;
        state.phase = state.decisions.length === guests.length ? 'dawn' : 'desk';
        play(state.phase === 'dawn' ? 'dawn' : 'bell');
        advance();
        break;
      case 'seal':
      case 'release':
      case 'restore': finish(act); break;
      case 'replay':
        if (state.phase !== 'end') return;
        state = fresh(state);
        $('new-note').hidden = true;
        advance();
        break;
    }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-do]');
    if (button && !button.disabled) activate(button.dataset.do, button);
  });
  document.addEventListener('keydown', event => {
    if ($('night-audit').open || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
    const k = event.key.toLowerCase();
    if (dialog.open) {
      if (panel === 'inspect') {
        if (k === 'arrowright' || k === 'arrowleft') {
          event.preventDefault();
          peek((item + (k === 'arrowright' ? 1 : 3)) % 4);
        } else if (/^[1-4]$/.test(k)) peek(Number(k) - 1);
      }
      return;
    }
    if (k === 'n') book();
    else if (k === '?' || k === 'escape') menu();
    else if (state.phase === 'desk') {
      if (k === 'q') ask();
      else if (/^[1-4]$/.test(k)) peek(Number(k) - 1);
    }
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismiss();
  });
  save();
  draw();
  if (!canSave) notice('Storage is unavailable. This shift will last until you close the tab.');
})();

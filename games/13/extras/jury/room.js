(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = (id, cls = 'icon') => {
    const size = id.startsWith('ev-') ? '220 116' : id.startsWith('juror-') ? '120 120' : id === 'seal' ? '64 64' : '24 24';
    return `<svg class="${cls}" viewBox="0 0 ${size}" aria-hidden="true"><use href="#${id}" width="100%" height="100%"></use></svg>`;
  };
  const portrait = i => icon('juror-' + i, 'portrait');
  const exhibit = id => icon('ev-' + id, 'artifact');
  const docs = {
    A: {
      title: 'The folded note', source: 'Pier', minute: 8, label: 'Runner’s ledger',
      text: '“Nera, give me one minute of dark at twelve past nine by the tower clock. Just us two, like old times. Burn this. — Sella”',
      note: 'Sella is Nera’s sister and captain of the Petrel. A pier runner slid the note under the tower door at the time shown. Nobody saw Nera open it.'
    },
    B: {
      title: 'Shutter drum', source: 'Tower', minute: 12, label: 'Brass recorder',
      text: 'A deep, square dip in the red line. The shutter closed at twelve past nine and opened exactly sixty seconds later.',
      note: 'The second pen records a steady flame throughout. The drum records the movement of the shutter, but cannot tell us why it moved.'
    },
    C: {
      title: 'Twin flares', source: 'Tower', minute: 10, label: 'Reef watch report',
      text: '“Two green stars over the reef. A diver lost the light-thread to her boat. I sent the double green myself.”',
      note: 'A double green asks the keeper for one dark minute, two minutes after the signal. In darkness the glowing thread is easy to see. The keeper may refuse if a ship is near.'
    },
    D: {
      title: 'Stamped fare', source: 'Pier', minute: 10, label: 'Tollhouse copy',
      text: '“Petrel · Sella Vale · One hull, one hand. Passage paid in full.” A red stamp crosses the paper. The cargo box is empty.',
      note: 'Gullwick takes a second toll on goods for sale. Ballast, tools and personal cargo travel free. A blank box means no trade goods were declared.'
    },
    E: {
      title: 'Pier sketch', source: 'Pier', minute: 17, label: 'Lookout’s slate',
      text: '“The Petrel cleared the arch just as the light returned. Three great humps under oilcloth. The little hull rode low.”',
      note: 'With the beacon dark, the lookout could not signal the tollhouse before the boat cleared the arch. The oilcloth never lifted. Nobody inspected the hold.'
    },
    F: {
      title: 'Keeper’s log', source: 'Tower', minute: 14, label: 'Entry in Nera’s hand',
      text: '“Saw the double green. Waited my two minutes, hauled down the shutter and counted sixty. Heard my sister’s engine only as I lifted it.”',
      note: 'Nera made this entry after the beam returned. She admits operating the shutter and says she was protecting the diver. She makes no mention of a note.'
    }
  };
  const people = [
    { name: 'Ivo', trade: 'Net maker', first: '“Two sisters and a secret. I want to know what they planned.”' },
    { name: 'Etta', trade: 'Night diver', first: '“I’ve been lost below the surface. Look for a call from the reef.”' },
    { name: 'Ro', trade: 'Ledger clerk', first: '“A boat can pay one toll and still owe another.”' }
  ];
  const debates = [
    {
      topic: 'The pact', title: 'Did the sisters agree?',
      claims: ['“Sella asked for a minute. She got one. I’d call that a bargain.”', '“Did anyone see Nera read the note, let alone agree?”'],
      pair: ['A', 'B'], clue: 'Compare the request delivered to the tower with a machine’s record of what actually happened.',
      observation: 'Sella’s request and the dip on the recorder match to the minute. The runner saw no reply. A perfect match can support an agreement, but it cannot say who read a note.',
      choices: [
        ['A pact looks likely', 'The timing is too precise to dismiss. Sella could count on the darkness.', 'I still hear a bargain in that minute.'],
        ['A request is all we have', 'The paper tells us what Sella wanted. It gives us no answer from Nera.', 'I can’t put a promise in her mouth.']
      ]
    },
    {
      topic: 'The rescue', title: 'What did the keeper see?',
      claims: ['“Below those rocks, your only way home is a thread that glows in the dark.”', '“A rescue would make a fine cover. Did she really see the flares?”'],
      pair: ['C', 'F'], clue: 'Read the reef watch’s signal alongside the keeper’s own account of her next two minutes.',
      observation: 'The reef watch independently confirms two greens at 21:10. Nera’s account follows the custom exactly. She could still have chosen to help two people with one pull.',
      choices: [
        ['She could serve both ends', 'A real alarm gave Nera a chance to help Sella under cover of a rescue.', 'That dive explains the chance. It needn’t explain the whole choice.'],
        ['The rescue explains the pull', 'The signal alone accounts for the time, the action and the length of the blackout.', 'The reef gave her every reason to pull.']
      ]
    },
    {
      topic: 'The toll', title: 'Was a toll left unpaid?',
      claims: ['“Three covered loads and a hull low in the water. Where’s the cargo stamp?”', '“Show me what was under that cloth. A net weighs plenty when it’s wet.”'],
      pair: ['D', 'E'], clue: 'Find the list of charges already paid and the only drawing of what crossed the arch.',
      observation: 'The stamped fare covers the boat and its captain. Trade goods would cost extra. The lookout saw three heavy shapes but never saw what lay underneath.',
      choices: [
        ['Trade goods look likely', 'A low hull, a covered load and an empty declaration together suggest a concealed debt.', 'I’d have called her back for a cargo stamp.'],
        ['The cargo remains unknown', 'Weight tells us nothing about a sale. The only certain toll was paid.', 'We can’t charge a toll on a silhouette.']
      ]
    }
  ];
  const cards = ['E', 'A', 'C', 'F', 'B', 'D'];
  const trueMinute = id => docs[id].minute - (docs[id].source === 'Pier' ? 4 : 0);
  const chronology = [...cards].sort((a,b) => trueMinute(a) - trueMinute(b));
  const time = minute => '21:' + String(minute).padStart(2, '0');
  const fresh = () => ({ phase: 0, order: [], fixed: false, topic: 0, pair: [], findings: [null,null,null], ballot: null });
  const sessionKey = 'gullwick-07-v1:' + location.pathname;
  let state = fresh();
  let notice = '';
  let hintLevel = 0;
  let sound = null;
  let locationBeforeModal = null;
  const modal = $('modal');
  const ready = () => state.findings.every(x => x !== null);
  const complete = () => state.ballot !== null;
  const count = () => state.findings.filter(x => x !== null).length;
  function save() {
    try { sessionStorage.setItem(sessionKey, JSON.stringify(state)); } catch (_) { /* file:// may disable storage */ }
  }
  function restore() {
    try {
      const s = JSON.parse(sessionStorage.getItem(sessionKey));
      const validCards = (arr,n) => Array.isArray(arr) && arr.length <= n && new Set(arr).size === arr.length && arr.every(x => cards.includes(x));
      if (!s || ![0,1,2].includes(s.phase) || ![0,1,2].includes(s.topic) ||
          !validCards(s.order,6) || !validCards(s.pair,2) ||
          !Array.isArray(s.findings) || s.findings.length !== 3 || !s.findings.every(v => [0,1,null].includes(v)) ||
          ![null,0,1].includes(s.ballot) || typeof s.fixed !== 'boolean' ||
          (s.fixed && s.order.join('') !== chronology.join('')) || (s.phase > 0 && !s.fixed) ||
          (s.phase === 2 && s.findings.includes(null)) || (s.ballot !== null && s.phase !== 2)) return;
      state = s;
    } catch (_) { /* Keep the table usable in a private window. */ }
  }

  /* Optional harbor ambience made entirely on this device. */
  async function toggleSound() {
    if (sound) {
      const c = sound;
      sound = null;
      c.close().catch(() => {});
    } else {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        const c = new Audio();
        await c.resume();
        if (sound) { c.close(); return; }
        sound = c;
        const waves = c.createBuffer(1, c.sampleRate * 5, c.sampleRate);
        const samples = waves.getChannelData(0);
        for (let i=0; i<samples.length; i++) samples[i] = Math.random() * 2 - 1;
        const sea = c.createBufferSource(), tone = c.createBiquadFilter(), volume = c.createGain();
        sea.buffer = waves;
        sea.loop = true;
        tone.type = 'lowpass';
        tone.frequency.value = 620;
        volume.gain.value = .039;
        const swell = c.createOscillator(), swellLevel = c.createGain();
        swell.frequency.value = .117;
        swellLevel.gain.value = .017;
        swell.connect(swellLevel).connect(volume.gain);
        sea.connect(tone).connect(volume).connect(c.destination);
        sea.start();
        swell.start();
        chime(440,1.3);
      } catch (_) {
        sound = null;
        show('Harbor sound', '<p>This browser has no available audio output. The entire case can be played silently.</p>');
      }
    }
    $('audio').setAttribute('aria-pressed',String(!!sound));
    $('audio').innerHTML = icon(sound ? 'sound' : 'quiet') + `<span>Sound ${sound ? 'on' : 'off'}</span>`;
  }
  function chime(pitch = 500, duration = .21) {
    if (!sound) return;
    const c = sound, now = c.currentTime;
    [1,2.01,2.98].forEach((multiple,i) => {
      const oscillator = c.createOscillator(), amp = c.createGain();
      oscillator.frequency.value = pitch * multiple;
      amp.gain.setValueAtTime(.0001,now);
      amp.gain.exponentialRampToValueAtTime(.052/(i+1),now+.012);
      amp.gain.exponentialRampToValueAtTime(.0001,now+duration);
      oscillator.connect(amp).connect(c.destination);
      oscillator.start(now);
      oscillator.stop(now+duration+.01);
    });
  }
  const action = (id, label, cls='primary', extra='') =>
    `<button type="button" class="${cls}" data-act="${id}" ${extra}>${label}</button>`;
  function show(title, content, tag = 'Gullwick Assembly') {
    if (!modal.open) locationBeforeModal = document.activeElement;
    $('paper').innerHTML = `<div class="topline"><span class="kicker">${tag}</span>
      ${action('close',icon('close'),'plain exit','aria-label="Close"')}</div>
      <h2 id="modal-title">${title}</h2>${content}`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal.querySelector('.exit').focus({preventScroll:true});
  }
  function close() {
    if (modal.open) modal.close();
    if (locationBeforeModal && locationBeforeModal.isConnected) locationBeforeModal.focus({preventScroll:true});
    locationBeforeModal = null;
  }
  function guide() {
    show('You hold the fourth vote', `
      <p>For one night you chair Gullwick’s jury. Three locals and you must decide whether Nera deliberately darkened the beacon to spare her sister a toll.</p>
      <ol class="guide-list">
        <li><b>Put six events in order.</b> Use the magnifier to read an exhibit. Tap the card itself to add it to your timeline. Subtract four minutes from every pier time. Tower clocks are correct.</li>
        <li><b>Hear both sides.</b> Each dispute has two key exhibits. Select them and test the doubt. Your reading persuades the first speaker to vote one way or the other. You can reopen any finding.</li>
        <li><b>Cast your own vote.</b> Three of the four votes decide the case. A two–two split sends it back to the assembly. Gullwick’s custom is to set the charge aside if you remain in doubt.</li>
      </ol>
      <p class="fine">A fictional story with invented customs. No legal advice. There’s no timer and no penalty for asking for a clue.</p>
      ${action('close','Back to the table ' + icon('next'))}`, 'How to play');
  }
  function inspect(id) {
    const doc = docs[id], list = state.phase === 0 ? state.order : state.pair;
    const placed = list.includes(id);
    const editable = (state.phase === 0 && !state.fixed) || (state.phase === 1 && state.findings[state.topic] === null);
    const control = editable ? (placed ? 'Remove from ' + (state.phase ? 'pair' : 'timeline') :
      state.phase ? 'Select for comparison' : 'Place next · ' + (list.length+1) + ' of 6') : 'Back to the table';
    show(doc.title, `<div class="reading">${exhibit(id)}</div>
      <div class="source"><span>${doc.label}</span><b>${doc.source} · ${time(doc.minute)}</b></div>
      <p class="transcript">${doc.text}</p><p>${doc.note}</p>
      <div class="folio-foot"><div class="fine">${state.fixed ? 'Harbor time · ' + time(trueMinute(id)) :
        doc.source === 'Pier' ? 'Pier clock · 4 min fast' : 'Tower clock · correct'}</div>
        ${action(editable ? 'take-' + id : 'close', control, placed && editable ? 'secondary' : 'primary')}</div>`, 'Exhibit ' + id);
  }
  function taskTabs() {
    const labels = ['Timeline','Deliberation','Ballot'];
    $('stages').innerHTML = labels.map((label,i) => {
      const locked = i === 1 ? !state.fixed : i === 2 && !ready();
      const done = i === 0 ? state.fixed : i === 1 ? ready() : complete();
      const selected = i === state.phase;
      const badge = done ? icon('tick') : locked ? icon('lock') : i+1;
      return action('phase-' + i, `<span>${badge}</span>${label}`, 'step' + (done ? ' done' : '') + (selected ? ' current' : ''),
        (selected ? 'aria-current="step" ' : '') + (locked || (complete() && i !== 2) ? 'disabled' : ''));
    }).join('<i aria-hidden="true"></i>');
  }
  function evidenceCard(id) {
    const doc = docs[id], timeline = state.phase === 0;
    const index = (timeline ? state.order : state.pair).indexOf(id);
    const active = index >= 0;
    const readOnly = timeline ? state.fixed : state.findings[state.topic] !== null;
    const mark = active ? (timeline ? index+1 : icon('tick')) : '';
    const clock = state.fixed ? time(trueMinute(id)) : time(doc.minute);
    const source = state.fixed ? 'Harbor' : doc.source;
    const label = (readOnly ? 'Read ' : active ? 'Remove ' : 'Select ') + 'exhibit ' + id + ', ' + doc.title + ', ' + source + ' ' + clock;
    return `<article class="card ${active ? 'chosen' : ''}">
      <button class="pick" type="button" data-act="${readOnly ? 'view' : 'card'}-${id}" aria-label="${label}" ${readOnly ? '' : 'aria-pressed="' + active + '"'}>
        <span class="tab">${id}</span>${mark ? `<span class="pin">${mark}</span>` : ''}
        ${exhibit(id)}
        <strong>${doc.title}</strong>
        <span class="stamp ${source === 'Pier' ? 'pier' : ''}">${source}<b>${clock}</b></span>
      </button>${action('view-'+id,icon('eye'),'lens',`aria-label="Inspect ${doc.title}" title="Inspect exhibit ${id}"`)}
    </article>`;
  }
  function status(placeholder='') {
    return `<div class="status ${notice ? 'has-notice' : ''}">${notice || placeholder}</div>`;
  }
  function timeline() {
    const n = state.order.length;
    return `<div class="board">
      <div class="board-heading"><h2 tabindex="-1" id="heading">${state.fixed ? 'The night in order' : 'Rebuild the night'}</h2>
      ${state.fixed ? '' : action('hint', 'A clue', 'text-btn')}</div>
      <p class="instructions">${state.fixed ? 'All six entries now show harbor time. Open any exhibit to read it again.' :
        'Select the exhibits from earliest to latest. Use the magnifier to read a record.'}</p>
      <div class="timeline" aria-label="Current order">${cards.map((_,i) => {
        const id = state.order[i];
        return id ? action('slot-'+id, `<small>${i+1}</small><b>${id}</b> <span>${time(trueMinute(id))}</span>`, 'placed',
          `aria-label="${state.fixed ? 'Read' : 'Remove'} ${id}, position ${i+1}, harbor time ${time(trueMinute(id))}"`) :
          `<div class="empty ${i === n ? 'waiting' : ''}">${i+1}</div>`;
      }).join('')}</div>
      ${notice ? status() : ''}
      <div class="grid">${(state.fixed ? chronology : cards).map(evidenceCard).join('')}</div>
      <div class="tools">${state.fixed ? action('phase-1', 'Return to deliberation ' + icon('next')) :
        action('undo', icon('undo')+' Undo','secondary', n ? '' : 'disabled') +
        action('check', n === 6 ? 'Check order ' + icon('next') : 'Check order · ' + n + '/6', 'primary', n === 6 ? '' : 'disabled')}</div>
    </div>
    <aside class="rail jury">
      <div class="clocks"><div class="kicker">${icon('clock')} Clock correction</div>
      <p>The pier runs <strong>4 minutes fast.</strong> Subtract four from its times. The tower keeps harbor time.</p></div>
      <h3>At the table</h3>
      ${people.map((p,i) => `<div class="person">${portrait(i)}<div>
        <b>${p.name}</b> <span class="trade">${p.trade}</span>
        <p>${p.first}</p></div></div>`).join('')}
      <p class="foreperson">You chair the jury and cast the fourth vote.</p>
    </aside>`;
  }
  function pairPanel() {
    const t = state.topic, issue = debates[t], resolved = state.findings[t] !== null;
    const next = state.findings.findIndex(v => v === null);
    return `<div class="topic-tabs" aria-label="Disputes">${debates.map((item,i) =>
       action('topic-'+i, (state.findings[i] !== null ? icon('tick') : '<span>'+(i+1)+'</span>') + item.topic, 'topic' + (t === i ? ' active' : ''), `aria-pressed="${t === i}"`)
      ).join('')}</div>
    <div class="board${resolved ? ' resolved' : ''}">
      <div class="board-heading"><h2 tabindex="-1" id="heading">${issue.title}</h2>
       ${resolved ? '' : action('hint','A clue','text-btn')}</div>
      <p class="instructions">${resolved ? 'The two marked records support this discussion. Inspect any exhibit or reopen your finding.' :
        'Select the two records that test this dispute. All times now use the harbor clock.'}</p>
      ${notice ? status() : ''}
      <div class="grid">${chronology.map(evidenceCard).join('')}</div>
      <div class="tools">${resolved ?
        action('reopen','Reopen finding','secondary') + (ready() ? action('phase-2','To the ballot '+icon('next')) : action('topic-'+next,'Next dispute '+icon('next'))) :
        `<span class="pair-count">${state.pair.length ? 'Exhibit' + (state.pair.length > 1 ? 's ' : ' ') + state.pair.join(' + ') : 'No records selected'}</span>` +
        action('compare','Test the doubt '+icon('next'),'primary',state.pair.length === 2 ? '' : 'disabled')}</div>
    </div>
    <aside class="rail argument">
      <div class="kicker">Dispute ${t+1} of 3</div>
      ${issue.claims.map((claim,i) => {
        const speaker = (t + i) % 3;
        return `<div class="person">${portrait(speaker)}<div>
          <b>${people[speaker].name}</b> <span class="trade">${people[speaker].trade}</span><p>${claim}</p></div></div>`;
      }).join('')}
      ${resolved ? `<div class="finding"><div class="kicker">Your finding</div>
        <h3>${issue.choices[state.findings[t]][0]}</h3><p>${people[t].name} will vote to <b>${vote(state.findings[t]).toLowerCase()}</b>.</p></div>` :
        `<div class="finding"><div class="kicker">As chair</div><p>Weigh both arguments. Your finding will guide <strong>${people[t].name}’s vote.</strong></p></div>`}
      <p class="foreperson">${count()} of 3 findings recorded</p>
    </aside>`;
  }
  function vote(v) { return v === 0 ? 'Uphold the charge' : 'Set it aside'; }
  function tally() {
    return [...state.findings,state.ballot].filter(v => v === 0).length;
  }
  function ballots() {
    const sealed = complete(), yes = tally();
    const outcome = yes === 2 ? 'The room is split' : yes >= 3 ? 'The charge stands' : 'The charge is set aside';
    const ally = state.findings.findIndex(v => v === state.ballot);
    const minority = state.findings.findIndex(v => v === (yes > 2 ? 1 : 0));
    const moment = !sealed ? '' : yes === 2
      ? people[ally].name + ' slides a paper next to yours. Across the table, the two remaining hands stay down.'
      : yes === 4 || yes === 0
        ? 'All four papers bear the same mark. Ro puts the spare ink away.'
        : minority === -1
          ? 'Your mark stands alone. Before the papers are bound, Ivo waits for you to finish speaking.'
          : ['Ivo ties the papers with a net knot and asks that the note be kept.',
             'Etta asks for her dissent to be read aloud at the next change of watch.',
             'Ro draws a fine line under the count and initials the lone dissent.'][minority];
    const story = yes === 2 ?
      'At dawn the four of you walk out together, carrying an unsigned paper. The assembly calls for a search of the Petrel’s next cargo. Until then, a second keeper shares Nera’s night watch.' :
      yes >= 3 ? 'By morning Nera has handed over her brass key. The assembly puts her on daylight duty for one season. At the reef a diver still ties a green ribbon to her door in thanks.' :
      'Nera keeps the brass key. When the Petrel comes home, the sisters pass each other on the pier without a word. That night, two greens rise over the reef and the harbor gives the divers their minute.';
    return `<div class="board ballot">
      <div class="kicker">${sealed ? 'Finding of the assembly' : 'Your ballot paper'}</div>
      <h2 id="heading" tabindex="-1">${sealed ? outcome : 'What do you believe?'}</h2>
      ${sealed ? `<div class="score">${icon('seal','stamp-seal')}<div><b>${yes} to uphold · ${4-yes} to set aside</b>
        <p>You voted to ${vote(state.ballot).toLowerCase()}.</p></div></div>
        <p class="moment">${moment}</p>
        <p class="ending">${story}</p>
        <p class="afterword">A month later, Gullwick threads a second line through the shutter wheel. Whenever a keeper lowers it, a bell now rings at the tollhouse.</p>
        <div class="tools">${action('revise','Revisit the findings','secondary') + action('reset','Play again '+icon('restart'))}</div>` :
       `<p class="question">Did Nera lower the shutter to help her sister avoid a toll?</p>
        <p>You have an equal vote. Under Gullwick’s custom, set the charge aside if you still doubt Nera’s intent. Three votes decide the case. A tie returns it to the assembly.</p>
        <div class="ballot-choices">
          ${action('cast-0','<b>Uphold the charge</b><span>I believe Nera meant to help Sella evade a toll.</span>'+icon('next'),'choice')}
          ${action('cast-1','<b>Set it aside</b><span>I’m unconvinced that Nera intended to help Sella evade a toll.</span>'+icon('next'),'choice')}
        </div><p class="fine">You can review any finding before sealing your paper.</p>`}
    </div>
    <aside class="rail vote-list"><h3>${sealed ? 'The jury’s record' : 'Where they stand'}</h3>
      ${people.map((p,i) => `<div class="person">${portrait(i)}<div><b>${p.name}</b>
        <span class="vote v${state.findings[i]}">${vote(state.findings[i])}</span>
        <p>“${debates[i].choices[state.findings[i]][2]}”</p>
        ${sealed ? '' : action('topic-'+i,'Review finding','text-btn')}</div></div>`).join('')}
    </aside>`;
  }
  function paint(move=false, focus='') {
    save();
    taskTabs();
    $('work').className = 'work phase-' + state.phase;
    $('work').innerHTML = state.phase === 0 ? timeline() : state.phase === 1 ? pairPanel() : ballots();
    $('announcer').textContent = notice || (state.phase === 0 ? state.order.length + ' of six exhibits placed.' :
      state.phase === 1 ? state.pair.length + ' of two exhibits selected.' : $('heading').textContent);
    if (move) {
      $('heading').focus({preventScroll:true});
      const top = $('stages').getBoundingClientRect().top;
      if (top < 0 || window.innerHeight < 850) $('stages').scrollIntoView({block:'start'});
    } else if (focus) {
      const target = document.querySelector('#work [data-act="' + focus + '"]');
      if (target) target.focus({preventScroll:true});
    }
  }
  function setTopic(i) {
    if (!state.fixed || complete()) return;
    if (i !== state.topic || state.findings[i] !== null) {
      state.pair = state.findings[i] === null ? [] : [...debates[i].pair];
    }
    state.phase = 1;
    state.topic = i;
    notice = '';
    hintLevel = 0;
    paint(true);
  }
  function changePhase(i) {
    if (complete() || (i === 1 && !state.fixed) || (i === 2 && !ready())) return;
    if (i === 1) { setTopic(state.topic); return; }
    state.phase = i;
    hintLevel = 0;
    notice = '';
    paint(true);
  }
  function toggleCard(id) {
    if ((state.phase === 0 && state.fixed) || (state.phase === 1 && state.findings[state.topic] !== null)) return inspect(id);
    const list = state.phase ? state.pair : state.order;
    const i = list.indexOf(id);
    notice = '';
    if (i === -1) {
      if (state.phase === 1 && list.length === 2) list.shift();
      list.push(id);
      chime(298+list.length*41);
    } else {
      list.splice(i,1);
      chime(265);
    }
    paint(false,'card-'+id);
  }
  function check() {
    if (state.order.length !== 6) return;
    const bad = state.order.findIndex((id,i) => id !== chronology[i]);
    if (bad >= 0) {
      const id = state.order[bad];
      state.order = state.order.slice(0,bad);
      notice = `${bad ? 'Kept the first '+bad+'. ' : ''}Exhibit ${id} at ${time(trueMinute(id))} is too late for slot ${bad+1}. Look for an earlier event.`;
      chime(196,.36);
      paint(false,'card-'+id);
      $('work').scrollIntoView({block:'start'});
      return;
    }
    state.fixed = true;
    chime(660,1.1);
    setTopic(0);
  }
  function hint() {
    hintLevel++;
    if (state.phase === 0) {
      const bad = state.order.findIndex((id,i) => id !== chronology[i]);
      const at = bad < 0 ? state.order.length : bad;
      const id = chronology[at];
      notice = id ? (bad >= 0 ? 'Revisit position '+(at+1)+'. ' : '') +
        (hintLevel > 1 ? `Place ${id}, ${docs[id].title.toLowerCase()}, in slot ${at+1}.` :
          `Look for ${time(trueMinute(id))} in harbor time. ${docs[id].source === 'Pier' ? 'Add four minutes to find its pier stamp.' : 'The tower shows this time exactly.'}`) :
        'All six events line up. Check the order to open deliberation.';
    } else {
      const issue = debates[state.topic];
      notice = hintLevel > 1 ? 'Bring exhibits ' + issue.pair.join(' and ') + ' together.' : issue.clue;
    }
    paint(false,'hint');
  }
  function compare() {
    const t = state.topic, issue = debates[t];
    if (state.pair.length !== 2) return;
    const match = state.pair.filter(id => issue.pair.includes(id));
    if (match.length < 2) {
      state.pair = match;
      notice = (match.length ? 'Keep '+match[0]+'. ' : 'Those records belong to other disputes. ') + issue.clue;
      hintLevel = 1;
      chime(220,.34);
      paint();
      $('work').scrollIntoView({block:'start'});
      return;
    }
    chime(575,.54);
    show(issue.title, `<div class="compare">${issue.pair.map(id => `<div>${exhibit(id)}<b>${id} · ${docs[id].title}</b><p>${docs[id].text}</p></div>`).join('')}</div>
      <p>${issue.observation}</p>
      <p class="fine">Which reading will you put to ${people[t].name}?</p>
      ${issue.choices.map((choice,i) => action('find-'+i, `<b>${choice[0]}</b><span>${choice[1]}</span><small>${people[t].name} will vote to ${vote(i).toLowerCase()}.</small>`,'choice')).join('')}`, 'Doubt tested · ' + issue.topic);
  }
  function reset() {
    close();
    state = fresh();
    hintLevel = 0;
    notice = '';
    paint();
    $('guide').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function handle(code) {
    const [cmd,arg] = code.split('-');
    const i = Number(arg);
    switch (cmd) {
      case 'phase': changePhase(i); break;
      case 'topic': setTopic(i); break;
      case 'take': close(); toggleCard(arg); break;
      case 'view': inspect(arg); break;
      case 'card': case 'slot': toggleCard(arg); break;
      case 'hint': hint(); break;
      case 'close': close(); break;
      case 'undo': if (state.order.length && !state.fixed) toggleCard(state.order[state.order.length-1]); break;
      case 'check': check(); break;
      case 'compare': compare(); break;
      case 'find':
        close();
        state.findings[state.topic] = i;
        notice = '';
        chime(610,.75);
        paint(true);
        break;
      case 'reopen':
        state.findings[state.topic] = null;
        notice = 'The records are still paired. Test the doubt again to change your finding.';
        paint(true);
        break;
      case 'cast':
        show('Seal your vote?', `<p class="question">${vote(i)}</p>
          <p>Gullwick will count all four votes. You can explore another reading after the decision.</p>
          <div class="tools">${action('close','Go back','secondary') + action('seal-'+i,'Seal my vote '+icon('seal'))}</div>`, 'Your ballot');
        break;
      case 'seal':
        close();
        state.ballot = i;
        chime(392,1.9);
        paint(true);
        break;
      case 'revise': state.ballot = null; setTopic(0); break;
      case 'reset': reset(); break;
    }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-act]');
    if (button && !button.disabled) handle(button.dataset.act);
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
  });
  $('guide').addEventListener('click',guide);
  $('audio').addEventListener('click',toggleSound);
  $('restart-game').addEventListener('click',() => {
    show('Start the case again?',`<p>This clears your timeline, findings and ballot in this tab.</p>
      <div class="tools">${action('close','Keep playing','secondary') + action('reset','Start over '+icon('restart'))}</div>`);
  });
  restore();
  paint();
})();

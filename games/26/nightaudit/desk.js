(() => {
  'use strict';
  const night = window.ReturningTide;
  const { rooms, guests, result, tally, archive, panels } = night;
  const { escape, button, actionRow } = panels;
  const { book } = archive;
  const { receipt: consequence, pair, dawns } = window.TideOutcomes;
  const desk = document.getElementById('night-audit');
  const panel = document.createElement('dialog');
  panel.setAttribute('aria-labelledby', 'tide-heading');
  const active = () => book.stamps.length - Number(book.stage === 'ink');
  const leaf = () => active() >= 3 ? 1 : 0;
  const readingLeaf = () => book.stage === 'arrivals' ? 0 : leaf();
  let audio, chosen = null, view = '';

  function status() {
    return ({
      new: 'Night II has its own ledger · Night I is unchanged',
      saved: 'Night II saved on this browser',
      unreadable: 'Previous Night II save unreadable and preserved. Keep this tab open.',
      conflict: 'Night II changed in another tab. This copy stays here until closed.',
      temporary: 'Local storage unavailable. Keep this tab open.'
    })[archive.status];
  }
  function show(name, { title, html, wide }) {
    view = name;
    panel.className = 'tide-panel' + (wide ? ' binding' : '');
    panel.innerHTML = `<div class="tide-panel-head">
      <h2 tabindex="-1" id="tide-heading">${escape(title)}</h2>
      <button type="button" class="tide-dismiss" data-audit="back" aria-label="Close">×</button></div>${html}`;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    panel.querySelector('h2').focus({ preventScroll: true });
  }
  function closePanel() {
    chosen = null;
    view = '';
    if (panel.open) panel.close();
  }
  function ledger(side) {
    show('ledger', panels.showLedger(side, chosen));
    audio.play('paper');
  }
  function examine(mode) {
    if (book.stage !== 'arrivals') return;
    const i = active();
    const flags = { ask: 1, inspect: 2, hint: 4 };
    book.examined[i] |= flags[mode];
    archive.save();
    const target = desk.querySelector(`[data-audit="${mode}"]`);
    target?.classList.add('seen');
    updateSaveNotice();
    audio.play(mode === 'hint' ? 'bell' : 'paper');
    show(mode, panels.showEvidence(i, mode));
  }

  function houseRules() {
    show('rules', {
      title: 'The returning tide',
      html: `<p>When the river came in, three guests saved something the water tried to take. Three more are trying to find them before the ferry leaves.</p>
        <ol class="tide-rules">
          <li><b>Lines 1–3.</b> Ask a question and inspect the object. Book what is trapped inside. Room 0 takes sound, 12½ takes light and ∞ takes written words.</li>
          <li><b>Lines 4–6.</b> Find the earlier guest in the story. Copy their room if they are safe. If they were lost, book the waiting boat at the Quay.</li>
          <li><b>Check the ledger.</b> Pick a key, or select an earlier guest to copy their line. Read the pencil mark before you stamp.</li>
          <li><b>One carbon sheet.</b> After a mistake, line up the torn strips to rescue the guest. The ink dries as soon as you move on.</li>
          <li><b>At dawn.</b> The last bell will send the ferry across. You can also stay and keep watch.</li>
        </ol>
        <p class="tide-help">Q · Ask &nbsp; E · Inspect &nbsp; N · Ledger &nbsp; 1–4 · Rooms &nbsp; Esc · Close</p>
        ${actionRow(button('back', 'Return to the desk', '', 'solid'))}`
    });
  }

  function arrival(i) {
    const g = guests[i], clue = night.voice(book, i), flags = book.examined[i];
    const action = (name, label, flag) => button(name, label, '', flags & flag ? 'seen' : '');
    const rule = i < 3
      ? 'Book what the object holds. The lift takes sound, the glasshouse takes light and the post room takes written words.'
      : 'Find their partner in the ledger. Copy a safe partner’s room. If the partner was lost, send this guest to the Quay.';
    return `<h2 tabindex="-1">${escape(g.name)}</h2>
      <p class="tide-voice">“${escape(clue.opening)}”</p>
      <div class="tide-tools">${action('ask', 'Ask a question', 1)}${action('inspect', 'Inspect · ' + escape(clue.object), 2)}</div>
      <p class="tide-rule">${rule}</p>
      <div class="tide-caption"><span class="tide-label">Choose a booking</span>
      ${button('ledger', 'Read ledger ↗', 0, 'tide-text')}</div>
      <div class="tide-keys">${rooms.map((r, n) =>
        button('room', `<b>${r.number}</b><span>${r.title}</span>`, n)).join('')}</div>
      <div class="tide-call">${action('hint', 'Ring for a hint', 4)}</div>`;
  }
  function receipt(i) {
    const { safe, reunited } = result(book, i);
    const stamp = reunited ? 'Reunited' : safe ? 'Safe' : 'Lost';
    const corrected = book.repair?.index === i;
    const words = consequence(book, i);
    const option = night.canRepair(book) ?
      button('repair', 'Mend this line · 1 carbon left', '', 'tide-mend') : '';
    return `<h2 tabindex="-1">${escape(guests[i].name)}</h2>
      <p class="tide-seal ${safe ? '' : 'lost'}">${stamp} · ${rooms[book.stamps[i]].number}</p>
      <p>${escape(words)}</p><p class="tide-rule">${corrected ? 'The carbon took. ' : ''}${escape(night.reason(book, i))}</p>
      ${option}${actionRow(button('record', 'Review line', i), button('next', i < 5 ? 'Next arrival →' : 'To dawn →', '', 'solid'))}`;
  }
  function pairReport() {
    show('pairs', {
      title: 'The passenger list',
      html: guests.slice(0, 3).map((g, i) => {
        const second = guests[g.partner];
        const together = result(book, g.partner).reunited;
        const names = escape(g.name + ' & ' + second.name);
        return `<article class="tide-coda">
          <h3>${names}</h3>
          <div class="tide-line">${together ? 'Reunited' : [i, g.partner].map(k =>
            guests[k].name.split(' ')[0] + (result(book, k).safe ? ' safe' : ' lost')).join(' · ')}</div>
          <p>${escape(pair(book, i))}</p>
        </article>`;
      }).join('') + actionRow(button('back', 'Back to dawn', '', 'solid'))
    });
  }
  function collection() {
    show('collection', {
      title: 'Dawn postcards',
      html: `<p>Open a sealed postcard for a hint. Found cards stay in this book when you play another tide.</p>` +
        night.endings.map((id, i) => {
          const card = dawns[id], found = book.found.includes(id);
          return `<details class="tide-postcard"><summary>0${i + 1} · ${found ? escape(card.title) : 'Sealed postcard'}</summary>
            <p>${escape(found ? card.text : card.hint)}</p></details>`;
        }).join('') + actionRow(button('back', 'Close the album', '', 'solid'))
    });
  }
  function dawn() {
    const { safe, pairs } = tally(book);
    const isEnd = book.stage === 'ending';
    const { title, text } = isEnd ? dawns[book.ending] : {
      title: 'The last crossing',
      text: 'The ferry sounds its whistle. Ring the bell to send everyone you saved across the river, or hold the boat and keep the desk open.'
    };
    const stats = `<div class="tide-totals"><span><b>${safe}/6</b>Safe</span>
      <span><b>${pairs}/3</b>Reunited</span><span><b>${book.found.length}/4</b>Postcards</span></div>`;
    const actions = isEnd ? actionRow(button('again', 'Play Night II again', '', 'solid'), button('exit', 'Return to Night I'))
      : actionRow(button('finish', 'Ring the bell', 'sail', 'solid'), button('finish', 'Keep watch', 'stay'));
    return `<h2 tabindex="-1">${escape(title)}</h2><p>${escape(text)}</p>${stats}
      ${actionRow(button('pairs', 'Read all three fates'), button('collection', 'Dawn postcards'))}
      ${actions}${isEnd ? '<p class="tide-help">A new tide changes the lost objects. Both nights keep their endings.</p>' : ''}`;
  }
  function updateSaveNotice() {
    const message = desk.querySelector('.tide-status');
    const warning = !['saved', 'new'].includes(archive.status);
    message.textContent = status();
    message.classList.toggle('tide-warning', warning);
    const anchor = desk.querySelector(warning ? '.tide-head' : '.tide-stage');
    if (anchor.nextElementSibling !== message) anchor.after(message);
  }
  function draw() {
    const i = active();
    const atDawn = i >= guests.length;
    const person = !atDawn ? guests[i] : null;
    const state = atDawn ? 'Dawn · 5:41 AM' : `${person.time} · ${escape(person.role)} · ${i + 1} / 6`;
    desk.innerHTML = `<header class="tide-head">
      ${button('exit', '← Night I')}<h1>Night II · The Returning Tide</h1>
      <nav aria-label="Night II tools">${button('ledger', 'Ledger', readingLeaf())}${button('rules', 'Rules')}${button('sound', audio.soundOn() ? 'Mute' : 'Sound')}</nav>
      </header>
      <div class="tide-stage ${atDawn ? 'tide-dawn' : ''}">
        <div class="tide-guest"><img alt="" src="${atDawn ? 'nightaudit/quay' : 'art/' + person.id}.svg"></div>
        <section class="tide-card">
          <div class="tide-label">${state}</div>
          ${atDawn ? dawn() : book.stage === 'ink' ? receipt(i) : arrival(i)}
        </section>
      </div>
      <footer class="tide-status" role="status"></footer>`;
    updateSaveNotice();
    desk.append(panel);
    desk.scrollTop = 0;
    desk.querySelector('.tide-card h2').focus({ preventScroll: true });
  }
  function advance(effect) {
    closePanel();
    archive.save();
    audio.play(effect);
    draw();
  }
  function mend() {
    if (!night.canRepair(book)) return;
    show('carbon', {
      title: 'The last carbon sheet',
      html: '<p>Match the pins to save this guest. You can mend one line per shift. The ink dries when you move on.</p><div id="tide-repair"></div>'
    });
    const mount = panel.querySelector('#tide-repair');
    window.mountTideCarbon(mount, {
      seed: book.tide * 6 + active(), play: audio.play,
      onSolve() {
        if (!mount.isConnected || view !== 'carbon' || !night.canRepair(book)) return;
        night.repair(book);
        advance('trace');
      }
    });
  }
  async function handle(action, value) {
    const n = Number(value);
    const i = active();
    switch (action) {
      case 'exit': closePanel(); desk.close(); break;
      case 'back': closePanel(); break;
      case 'rules': houseRules(); break;
      case 'sound':
        await audio.toggleSound();
        desk.querySelector('[data-audit="sound"]').textContent = audio.soundOn() ? 'Mute' : 'Sound';
        break;
      case 'ask':
      case 'inspect':
      case 'hint': examine(action); break;
      case 'room':
        if (book.stage !== 'arrivals' || !rooms[n]) return;
        audio.play('key');
        show('room', panels.showRoom(n));
        break;
      case 'pencil':
        if (book.stage !== 'arrivals' || view !== 'room' || !rooms[n]) return;
        chosen = n;
        ledger(leaf());
        break;
      case 'ledger': ledger(n); break;
      case 'leaf':
        if (view !== 'ledger') return;
        ledger(n);
        panel.querySelector(`[data-audit="leaf"][data-value="${n}"]`)?.focus({ preventScroll: true });
        break;
      case 'record':
        if (!guests[n] || (n >= book.stamps.length && !(n === i && book.stage === 'arrivals'))) return;
        show('record', panels.showRecord(n));
        audio.play('paper');
        break;
      case 'copy':
        if (view !== 'record' || book.stage !== 'arrivals' || i < 3 || n < 0 || n >= 3) return;
        chosen = result(book, n).safe ? book.stamps[n] : 3;
        ledger(leaf());
        break;
      case 'stamp':
        if (view !== 'ledger' || book.stage !== 'arrivals' || chosen !== n || !rooms[n]) return;
        book.stamps.push(n);
        book.stage = 'ink';
        advance(result(book, i).safe ? 'key' : 'refuse');
        break;
      case 'repair': mend(); break;
      case 'next':
        if (book.stage !== 'ink') return;
        book.stage = book.stamps.length === guests.length ? 'dawn' : 'arrivals';
        advance('bell');
        break;
      case 'pairs':
        if (i === guests.length) pairReport();
        break;
      case 'collection': collection(); break;
      case 'finish':
        if (book.stage !== 'dawn') return;
        book.ending = night.endingFor(book, value);
        if (!book.found.includes(book.ending)) book.found.push(book.ending);
        book.stage = 'ending';
        advance('dawn');
        break;
      case 'again':
        if (book.stage !== 'ending') return;
        archive.replay();
        night.open(audio);
        break;
    }
  }

  desk.addEventListener('click', event => {
    const control = event.target.closest('button[data-audit]');
    if (control && !control.disabled) handle(control.dataset.audit, control.dataset.value);
  });
  panel.addEventListener('cancel', event => { event.preventDefault(); closePanel(); });
  desk.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.repeat || panel.open) return;
    const key = event.key.toLowerCase();
    if (key === 'n') ledger(readingLeaf());
    else if (key === '?') houseRules();
    else if (book.stage === 'arrivals') {
      if (key === 'q') examine('ask');
      else if (key === 'e') examine('inspect');
      else if (/^[1-4]$/.test(key)) handle('room', Number(key) - 1);
    }
  });
  night.open = bridge => {
    audio = bridge;
    closePanel();
    if (!desk.open) {
      archive.refresh();
      desk.showModal();
    }
    audio.play('paper');
    draw();
  };
})();

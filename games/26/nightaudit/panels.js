(() => {
  'use strict';
  const night = window.ReturningTide;
  const { guests, rooms, sights, archive } = night;
  const { book } = archive;
  const escape = text => String(text).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function button(action, label, value = '', cls = '') {
    return `<button type="button" class="tide-btn ${cls}" data-audit="${action}" data-value="${value}">${label}</button>`;
  }
  const actionRow = (...actions) => `<div class="tide-actions">${actions.join('')}</div>`;
  const roomPicture = n => `<img class="tide-scene" src="nightaudit/${rooms[n].key}.svg" alt="${rooms[n].title}">`;
  function showEvidence(i, mode) {
    const voice = night.voice(book, i);
    const isHint = mode === 'hint';
    const isQuestion = mode === 'ask';
    const title = isQuestion ? 'A word in private' : isHint ? 'The service bell' : voice.object;
    let body;
    if (isQuestion) {
      body = `<p class="tide-line">You</p><p>“${escape(voice.question)}”</p>
        <p class="tide-line">${escape(guests[i].name)}</p><p>“${escape(voice.reply)}”</p>
        ${voice.after ? `<p class="tide-echo">${escape(voice.after)}</p>` : ''}`;
    } else {
      body = `${isHint ? '' : night.exhibit(book, i)}
        <p class="tide-line">${isHint ? 'A voice from below' : 'On the counter'}</p>
        <p>${escape(isHint ? voice.hint : voice.evidence)}</p>`;
    }
    const actions = [button('back', 'To the desk', '', 'solid')];
    if (isHint && i >= 3) actions.unshift(button('ledger', 'Check the ledger', '0'));
    else if (!isHint) actions.unshift(isQuestion ? button('inspect', 'Inspect the item') : button('ask', 'Ask a question'));
    return { title, html: body + actionRow(...actions) };
  }

  function showRoom(n) {
    const r = rooms[n];
    const label = n === 3 ? 'Send to the Quay' : 'Take key ' + r.number;
    return {
      title: r.number + ' · ' + r.title,
      html: `${roomPicture(n)}<p>${sights[n]}</p>
        <div class="tide-rule">${n === 3 ? 'For an unpaired second arrival only.' : 'First booking · ' + r.takes + '. Second booking · their partner.'}</div>
        ${actionRow(button('back', 'Other keys'), button('pencil', label + ' →', n, 'solid'))}`
    };
  }

  function showRecord(i) {
    const row = night.record(book, i);
    const v = night.voice(book, i);
    const flags = book.examined[i];
    const canCopy = i < 3 && book.stage === 'arrivals' && book.stamps.length >= 3;
    const destination = row.status === 'safe' ? book.stamps[i] : 3;
    const copy = canCopy ? button('copy', 'Use this line · ' + rooms[destination].number + ' →', i, 'tide-copy') : '';
    const detail = `<p class="tide-line">Line ${i + 1} · ${row.time} · ${escape(row.role)}</p>
      <p class="tide-voice">“${escape(v.opening)}”</p>
      ${(row.signed || flags & 1) ? `<p><b>${escape(v.question)}</b><br>“${escape(v.reply)}”</p>` : ''}
      ${v.after && (row.signed || flags & 1) ? `<p class="tide-echo">${escape(v.after)}</p>` : ''}
      ${(row.signed || flags & 2) ? `<p><b>${escape(v.object)}</b> · ${escape(v.evidence)}</p>` : ''}
      ${row.signed ? `<div class="tide-rule"><b>${row.room} · ${row.status}</b><p>${escape(row.explanation)}</p></div>
        <p class="tide-voice">${escape(window.TideOutcomes.receipt(book, i))}</p>` : ''}
      ${copy}
      ${row.other !== null ? button('record', 'See ' + escape(row.link), row.other, 'tide-text') : ''}
      ${actionRow(button('ledger', 'Back to ledger', Math.floor(i / 3)), button('back', 'To the desk', '', 'solid'))}`;
    return { title: row.name, html: detail };
  }

  function showLedger(page, chosen) {
    const preview = chosen !== null && book.stage === 'arrivals';
    const i = book.stamps.length;
    const label = preview ? guests[i].name + ' · ' + rooms[chosen].number : 'Guest ledger';
    const help = i === 0 ? 'Open the highlighted line for notes. Choose a room at the desk to pencil it in.' :
      book.stage === 'arrivals' && i >= 3 ?
      'Select an earlier guest to copy their room or claim a seat at the Quay.' :
      'Select a signed line to read the case and trace its partner.';
    const warning = preview && !(book.examined[i] & 3) ? 'No question or item checked. ' : '';
    const actions = preview ? actionRow(button('back', 'Change booking'), button('stamp', 'Stamp · ' + rooms[chosen].number, chosen, 'solid'))
      : actionRow(button('back', 'Back to the desk', '', 'solid'));
    return {
      title: label, wide: true,
      html: `<p class="tide-summary">${preview ? warning + 'Pencilled in. Stamp this line to make it official.' : help}</p>
        ${night.ledger(book, page, chosen)}<div class="tide-ledge">${actions}</div>`
    };
  }

  night.panels = { escape, button, actionRow, showEvidence, showRoom, showRecord, showLedger };
})();

/* Weekly politics desk. The game owns the filings and grades each review. */
window.EvidenceTable = (() => {
  'use strict';

  const folders = [
    ['Supports', 'Evidence for the claim'],
    ['Challenges', 'Contradicts or limits the claim'],
    ['Set aside', 'Hearsay or unrelated material']
  ];
  const number = i => String(i + 1).padStart(2, '0');

  function element(tag, name, text) {
    const node = document.createElement(tag);
    node.className = 'ev-' + name;
    if (text !== undefined) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }

  function mount(container, {week, file, sorting, verified, onSort, onVerify, onEdit}) {
    const table = element('section', 'table');
    table.setAttribute('aria-label', 'Week ' + week + ' evidence');
    table.setAttribute('aria-description', 'Claim to test. ' + file.claim);
    const claim = element('div', 'claim');
    claim.append(element('strong', 'label', 'Claim to test'), element('p', 'statement', file.claim));
    table.append(claim);
    container.replaceChildren(table);

    const board = element('div', 'board');
    const slips = element('div', 'slips');
    board.append(slips);

    function slip(card, i, locked) {
      const node = element(locked ? 'article' : 'button', 'slip');
      const head = element('span', 'head');
      if (!locked) {
        const grip = element('span', 'grip');
        grip.setAttribute('aria-hidden', 'true');
        head.append(grip);
      }
      head.append(element('strong', 'source', card.source), element('span', 'serial', '№ ' + number(i)));
      const foot = element('span', 'foot');
      const stamp = element('span', 'stamp');
      const mark = element('strong', 'mark');
      foot.append(stamp, mark);
      node.append(head, element('span', 'text', card.text), foot);
      if (locked) node.append(element('p', 'reason', card.why));
      slips.append(node);
      return {node, stamp, mark};
    }

    function showReport() {
      verified = true;
      const report = element('section', 'report');
      const copy = element('div', 'copy');
      copy.append(element('strong', 'label', 'Verified · Exclusive report'),
        element('h3', 'headline', file.report.title), element('p', 'deck', file.report.deck));
      const edit = element('button', 'action', 'Place report →');
      edit.setAttribute('aria-description', 'Verified. ' + file.report.title + '. ' + file.report.deck);
      edit.addEventListener('click', () => onEdit());
      report.append(copy, edit);
      board.classList.add('ev-verified');
      board.replaceChildren(slips);
      slips.replaceChildren();
      file.cards.forEach((card, i) => {
        const {stamp} = slip(card, i, true);
        stamp.textContent = folders[sorting[i]][0];
        stamp.dataset.bin = sorting[i];
      });
      table.replaceChildren(claim, report, board);
      return edit;
    }

    if (verified) {
      showReport().focus({preventScroll:true});
      return;
    }

    let selected = -1;
    let review = [];
    const guide = element('div', 'guide');
    const tally = element('strong', 'tally');
    guide.append(element('span', 'hint', 'Drag by the grip, or select a slip and then a folder.'), tally);
    const rack = element('div', 'rack');
    rack.setAttribute('role', 'group');
    rack.setAttribute('aria-label', 'Evidence folders');
    const proof = element('div','working');
    const headline = element('span','line');
    headline.setAttribute('aria-live','polite');
    proof.append(element('strong','proof-label','Working headline · Unverified'),headline);
    rack.append(proof);
    board.append(rack);
    const tools = element('div', 'tools');
    const status = element('div', 'status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    const verify = element('button', 'action', 'Verify evidence');
    tools.append(status, verify);
    table.append(guide, board, tools);

    const cards = file.cards.map((card, i) => {
      const item = slip(card, i, false);
      item.node.setAttribute('aria-keyshortcuts', '1 2 3');
      item.node.addEventListener('click', e => {
        if (e.detail && dragged) return;
        if (e.detail) item.node.focus({preventScroll:true});
        select(selected === i ? -1 : i);
        if (!e.detail && selected >= 0) targets[0].node.focus();
      });
      return item;
    });

    const targets = folders.map(([name, description], bin) => {
      const node = element('button', 'folder');
      node.dataset.bin = bin;
      node.setAttribute('aria-keyshortcuts', String(bin + 1));
      const key = element('kbd', 'key', bin + 1);
      key.setAttribute('aria-hidden', 'true');
      const receipt = element('span', 'receipt');
      node.append(key, element('strong', 'name', name), element('span', 'description', description), receipt);
      node.addEventListener('click', e => {
        if (selected >= 0) fileSlip(selected, bin, !e.detail);
        else status.textContent = 'Select the slip you want to file first.';
      });
      rack.append(node);
      return {node, receipt};
    });

    function update(message) {
      const count = sorting.filter(bin => bin >= 0).length;
      const complete = count === cards.length;
      // Copy responds only to the editor’s filing. No answer is disclosed
      // until the fact checker reviews all four slips.
      const backing = sorting.filter(bin => bin === 0).length;
      const challenge = sorting.filter(bin => bin === 1).length;
      const working = backing + challenge === 0
        ? (count ? 'No usable source in type' : 'Awaiting the first source')
        : file.drafts[backing === challenge ? 2 : backing > challenge ? 0 : 1];
      if(headline.textContent!==working)headline.textContent=working;
      tally.textContent = count + ' of ' + cards.length + ' filed';
      verify.disabled = !complete;
      verify.textContent = review.length ? 'Check again' : 'Verify evidence';
      board.classList.toggle('ev-picking', selected >= 0);
      cards.forEach(({node, stamp, mark}, i) => {
        const bin = sorting[i];
        node.setAttribute('aria-pressed', String(selected === i));
        node.classList.toggle('ev-wrong', review[i] === false);
        stamp.dataset.bin = bin;
        stamp.textContent = bin < 0 ? 'Unfiled' : folders[bin][0];
        mark.textContent = selected === i ? 'Selected' : review[i] === false ? 'Recheck' : review[i] ? '✓ Correct' : '';
      });
      targets.forEach(({node, receipt}, bin) => {
        const ids = sorting.flatMap((n, i) => n === bin ? [number(i)] : []);
        receipt.textContent = ids.length ? '№ ' + ids.join(' · ') : 'Empty';
        node.tabIndex = selected >= 0 ? 0 : -1;
      });
      const wrong = review.filter(answer => answer === false).length;
      status.classList.toggle('ev-alert', wrong > 0 && selected < 0);
      if (message) status.textContent = message;
      else if (selected >= 0) status.textContent = 'Slip ' + number(selected) + ' selected. Choose a folder or press 1, 2 or 3.';
      else if (wrong) status.textContent = (wrong === 1 ? 'One slip needs' : wrong + ' slips need') + ' another look. Refile anything marked “Recheck”.';
      else if (complete) status.textContent = 'All slips filed. Verify the evidence to unlock the exclusive.';
      else status.textContent = 'File all four slips to unlock the exclusive. Use keys 1–3 on a focused slip.';
    }

    function select(i) {
      selected = i;
      update();
    }

    function fileSlip(i, bin, keyboard) {
      if (verified || i < 0) return;
      if (sorting[i] !== bin) {
        if (!onSort(i, bin)) return update('Couldn’t file that slip. Try again.');
        if (review.length) review[i] = null;
      }
      selected = -1;
      const remaining = sorting.filter(value => value < 0).length;
      const filed = 'Slip ' + number(i) + ' filed under “' + folders[bin][0] + '”. ';
      update(remaining ? filed + remaining + ' left to file.' : undefined);
      if (keyboard) {
        const next = sorting.findIndex((value, j) => value < 0 || review[j] === false);
        (next < 0 ? verify : cards[next].node).focus();
      } else if (!remaining && !review.includes(false)) {
        tools.scrollIntoView({block:'nearest'});
      }
    }

    verify.addEventListener('click', () => {
      if (verified || sorting.includes(-1)) return;
      const matches = onVerify();
      if (!matches) return update('File each slip before verifying the evidence.');
      if (matches.every(Boolean)) {
        const edit = showReport();
        edit.focus();
        edit.closest('.ev-report').scrollIntoView({block:'nearest'});
      } else {
        review = matches.slice();
        select(-1);
        cards[review.indexOf(false)].node.focus();
      }
    });

    table.addEventListener('keydown', e => {
      if (verified || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const focused = cards.findIndex(({node}) => node === e.target);
      const i = focused < 0 ? selected : focused;
      if (i >= 0 && /^[123]$/.test(e.key)) {
        e.preventDefault();
        fileSlip(i, Number(e.key) - 1, true);
      } else if (selected >= 0 && e.key === 'Escape') {
        e.preventDefault();
        cards[selected].node.focus();
        select(-1);
      } else if (selected >= 0 && rack.contains(e.target) && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
        e.preventDefault();
        const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
        targets[(Number(e.target.dataset.bin) + step + targets.length) % targets.length].node.focus();
      }
    });

    // Keep pointer capture on the slip so releases outside the dialog also
    // clean up. Touching the copy itself still scrolls the newspaper.
    let drag = null;
    let dragged = false;
    cards.forEach(({node}, i) => {
      node.addEventListener('pointerdown', e => {
        if (verified || !e.isPrimary || e.button !== 0 || drag) return;
        dragged = false;
        if (e.pointerType === 'touch' && !e.target.closest('.ev-grip')) return;
        node.setPointerCapture(e.pointerId);
        drag = {i, id:e.pointerId, x:e.clientX, y:e.clientY};
      });
    });

    function overFolder(e) {
      const hit = table.ownerDocument.elementFromPoint(e.clientX, e.clientY);
      return targets.findIndex(({node}) => node.contains(hit));
    }

    board.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!dragged) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
        dragged = true;
        drag.note = element('div', 'floating', '№ ' + number(drag.i) + ' · ' + file.cards[drag.i].source);
        drag.note.setAttribute('aria-hidden', 'true');
        table.append(drag.note);
        board.classList.add('ev-dragging');
        cards[drag.i].node.classList.add('ev-held');
      }
      drag.note.style.left = e.clientX + 'px';
      drag.note.style.top = e.clientY + 'px';
      const over = overFolder(e);
      targets.forEach(({node}, bin) => node.classList.toggle('ev-over', bin === over));
    });

    function endDrag(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const {i, note} = drag;
      drag = null;
      if (!note) return;
      note.remove();
      cards[i].node.classList.remove('ev-held');
      board.classList.remove('ev-dragging');
      targets.forEach(({node}) => node.classList.remove('ev-over'));
      if (e.type === 'pointerup') {
        const bin = overFolder(e);
        if (bin >= 0) fileSlip(i, bin, false);
      }
    }
    board.addEventListener('pointerup', endDrag);
    board.addEventListener('pointercancel', endDrag);
    board.addEventListener('lostpointercapture', endDrag);

    update();
    const first = sorting.indexOf(-1);
    (first < 0 ? verify : cards[first].node).focus({preventScroll:true});
  }
  return {mount};
})();

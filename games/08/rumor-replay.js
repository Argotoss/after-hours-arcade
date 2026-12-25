(() => {
  'use strict';

  const actionNames = {
    start: 'First sighting', watch: 'Watched', quote: 'Quoted and corrected',
    context: 'Pinned source', slow: 'Paused reposts', hold: 'Held route'
  };
  const totals = (frame, circle) => {
    if (circle !== -1) return frame.groups[circle];
    const sum = {believers: 0, cleared: 0, gained: 0, lost: 0, quoted: 0};
    for (const group of frame.groups) {
      for (const key of Object.keys(sum)) sum[key] += group[key];
    }
    return sum;
  };
  const count = (n, singular, plural = singular + 's') => n + ' ' + (n === 1 ? singular : plural);
  const turnName = n => 'Round ' + n;
  function effects(group,turn) {
    const active = [];
    const remaining = Math.max(0, RumorEngine.LIMIT - turn);
    if (group.pinned) {
      const n = Math.min(group.pinned - 1, remaining);
      active.push(n ? 'Source pinned · ' + count(n, 'more round') : 'Last round of source pin');
    }
    if (group.slowed) active.push(group.slowed === 1 || !remaining ? 'Last round of repost pause' : 'Reposts paused · 1 more round');
    return active;
  }

  function mount(container, {frames, passive, caseData, onRewind, onExplain, againstBranch = false}) {
    const names = Cast.circles;
    const baseline = againstBranch ? 'Other path' : 'Watch only';
    const goal = globalThis.RumorEngine?.GOAL ?? 24;
    const last = frames.length - 1;
    let position = last, circle = -1, metric = 'believers', timer = null;
    const root = document.createElement('section');
    root.className = 'rr-replay';
    root.setAttribute('aria-label', 'Rumor replay');
    root.innerHTML = `
      <div class="rr-case">${icon('misquote', 16)}<bdi></bdi></div>
      <div class="rr-board">
        <div class="rr-top">
          <div class="rr-headline">
            <strong class="rr-gap"></strong>
            <span class="rr-scope"></span>
          </div>
          <div class="rr-metrics" role="group" aria-label="Chart metric">
            <button type="button" class="rr-believers">Believers</button>
            <button type="button" class="rr-cleared">Cleared</button>
          </div>
        </div>
        <div class="rr-hint">Play a round to compare your moves with simply watching.</div>
        <div class="rr-key">
          <span class="rr-you">Your run <b></b></span>
          <span class="rr-ghost" title="${againstBranch ? 'Your other sequence of moves' : 'If you had chosen Watch every round'}">${baseline} <b></b></span>
          <span class="rr-goal">Goal ≤ ${goal}</span>
        </div>
        <div class="rr-plot">
          <div class="rr-graph" aria-hidden="true"></div>
          <div class="rr-cursor" aria-hidden="true"></div>
          <div class="rr-ticks" aria-hidden="true"></div>
          <div class="rr-peek" aria-hidden="true" hidden>
            <div class="rr-tooltip"><strong></strong><span></span></div>
          </div>
          <input class="rr-scrub" type="range" min="0" max="${last}" step="1" value="${last}" aria-label="Replay round">
        </div>
        <div class="rr-transport">
          <div class="rr-buttons">
            <button type="button" class="rr-prev" aria-label="Previous round">${icon('back')}</button>
            <button type="button" class="rr-play" aria-label="Play replay"></button>
            <button type="button" class="rr-next" aria-label="Next round">${icon('arrow')}</button>
          </div>
          <div class="rr-turn"><strong></strong><span></span></div>
          <button type="button" class="rr-rewind">${icon('redo', 16)}<span></span></button>
        </div>
      </div>
      <div class="rr-bottom">
        <div class="rr-circles">
          <div class="rr-columns"><strong>Filter by circle</strong><span>Believe</span><span>Cleared</span></div>
          <div class="rr-rows" role="group" aria-label="Filter the chart and round details by circle"></div>
        </div>
        <div class="rr-facts">
          <div class="rr-facts-title">${icon('pulse', 18)}<strong></strong></div>
          <div class="rr-finding"></div>
          <div class="rr-other-move" hidden></div>
          <div class="rr-quote"></div>
          <div class="rr-effects"></div>
          <div class="rr-event"></div>
          <div class="rr-route"></div>
          <button type="button" class="rr-explain" hidden>Explain this round ${icon('arrow', 14)}</button>
        </div>
      </div>
      <div class="rr-reader" role="status" aria-atomic="true"></div>`;
    const get = selector => root.querySelector('.rr-' + selector);
    const scrub = get('scrub'), play = get('play'), rewind = get('rewind'), peek = get('peek');
    const x = index => last ? 100 * index / last : 50;
    const action = frame => {
      const target = frame.action === 'start' ? caseData.circle : frame.target;
      return actionNames[frame.action] + (target >= 0 ? ' · ' + names[target] : '') +
        (frame.action === 'hold' ? ' → ' + names[frame.destination] : '');
    };
    get('case bdi').textContent = caseData.claim;
    get('case').hidden = !caseData.claim;
    get('hint').hidden = last !== 0;
    if (againstBranch) get('hint').textContent = 'Only the opening is shared so far. Make a move on both paths to compare rounds.';
    get('transport').hidden = get('plot').hidden = get('key').hidden = last === 0;
    scrub.setAttribute('aria-description', 'Use the arrow keys to preview a round. Rewind is a separate button.');
    scrub.disabled = play.disabled = last === 0;
    rewind.hidden = typeof onRewind !== 'function' || last === 0;
    const ticks = frames.map((frame, i) => {
      const tick = document.createElement('span');
      tick.textContent = frame.turn;
      tick.style.left = x(i) + '%';
      get('ticks').append(tick);
      return tick;
    });

    // Center each plateau on its round so the final values have visible width.
    // HTML markers stay square when the SVG stretches to fit the dialog.
    function chart() {
      const series = runs => runs.map(frame => totals(frame, circle)[metric]);
      const yours = series(frames), idle = series(passive);
      const showGoal = circle === -1 && metric === 'believers';
      get('goal').hidden = !showGoal;
      const peak = Math.max(...yours, ...idle, showGoal ? goal : 0);
      const scale = [4, 10, 20, 40, 60, 80, 120, 160, 200, 240].find(n => n >= peak);
      const y = value => 100 - 100 * value / scale;
      const line = values => values.map((value, i) => i
        ? 'H' + (x(i - 1) + x(i)) / 2 + 'V' + y(value) + 'H' + x(i)
        : 'M' + x(i) + ' ' + y(value)).join('');
      const guides = [scale, scale / 2, 0].map(value =>
        `<div class="rr-guide" style="top:${y(value)}%"><span>${value}</span></div>`).join('');
      const marks = yours.map((value, i) =>
        `<i class="rr-mark" style="left:${x(i)}%;top:${y(value)}%"></i>`).join('');
      const target = showGoal ? `<div class="rr-target" style="top:${y(goal)}%"></div>` : '';
      get('graph').innerHTML = guides + target + `
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path class="rr-area" d="${line(yours)}V100H${x(0)}Z"/>
          <path class="rr-run" d="${line(yours)}"/>
          <path class="rr-idle" d="${line(idle)}"/>
        </svg>` + marks;
      get('cursor').innerHTML = '<i class="rr-dot"></i><i class="rr-diamond"></i>';
      root.classList.toggle('rr-is-cleared', metric === 'cleared');
      for (const key of ['believers', 'cleared']) get(key).setAttribute('aria-pressed', key === metric);
      return i => {
        get('cursor').style.left = x(i) + '%';
        get('dot').style.top = y(yours[i]) + '%';
        get('diamond').style.top = y(idle[i]) + '%';
        get('cursor').classList.toggle('rr-tied', idle[i] === yours[i]);
      };
    }

    const rows = [-1, 0, 1, 2, 3].map(id => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'rr-row';
      const name = id === -1 ? 'All circles' : names[id];
      row.innerHTML = `
        <span class="rr-avatar">${id === -1 ? icon('graph', 19) : '<img alt="" width="28" height="28">'}</span>
        <span class="rr-name"><span></span><i class="rr-bar" aria-hidden="true"><i></i><i></i></i></span>
        <b class="rr-red"></b><b class="rr-mint"></b>`;
      const face = row.querySelector('img');
      row.querySelector('.rr-name span').textContent = name;
      get('rows').append(row);
      row.addEventListener('click', () => {
        circle = circle === id ? -1 : id;
        moveCursor = chart();
        show(position);
      });
      return frame => {
        const group = totals(frame, id), capacity = id === -1 ? 240 : 60;
        if (face) face.src = Art.avatar(group.actor);
        const bars = row.querySelector('.rr-bar').children;
        bars[0].style.width = 100 * group.believers / capacity + '%';
        bars[1].style.width = 100 * group.cleared / capacity + '%';
        row.querySelector('.rr-red').textContent = group.believers;
        row.querySelector('.rr-mint').textContent = group.cleared;
        row.setAttribute('aria-pressed', circle === id);
        row.setAttribute('aria-label', [name, count(group.believers, 'believer'), group.cleared + ' cleared', ...effects(group, frame.turn)].join(', '));
      };
    });

    function findings(frame, group) {
      const scope = circle === -1 ? 'All circles' : names[circle];
      get('facts-title strong').textContent = scope + ' · ' + (frame.turn ? turnName(frame.turn) : 'Opening');
      const finding = get('finding');
      if (!position) {
        finding.textContent = `${count(group.believers, 'believer')} and ${group.cleared} cleared before your first move.`;
      } else if (metric === 'cleared') {
        const change = group.cleared - totals(frames[position - 1], circle).cleared;
        const changeText = change > 0 ? count(change, 'reader') + ' newly cleared.'
          : change < 0 ? 'The number cleared fell by ' + Math.abs(change) + '.' : 'No new readers cleared.';
        finding.textContent = changeText + (group.lost ? ` ${group.lost} stopped believing the rumor.` : '');
      } else if (group.gained && group.lost) {
        finding.textContent = `${group.gained} started believing the rumor and ${group.lost} stopped.`;
      } else if (group.gained) {
        finding.textContent = `${count(group.gained, 'new believer')}. Nobody stopped believing.`;
      } else if (group.lost) {
        finding.textContent = `${group.lost} stopped believing the rumor. No new believers.`;
      } else {
        finding.textContent = 'Nobody started or stopped believing the rumor.';
      }
      const quote = get('quote');
      quote.hidden = !group.quoted;
      quote.textContent = group.gained === 1
        ? 'The new believer picked up the rumor from the correction itself.'
        : `${group.quoted} of the ${group.gained} new believers picked up the rumor from the correction itself.`;
      const active = get('effects');
      const labels = effects(group, frame.turn);
      if (circle === -1) {
        const pins = frame.groups.filter(g => g.pinned).length;
        const pauses = frame.groups.filter(g => g.slowed).length;
        if (pins) labels.push('Source pinned in ' + count(pins, 'circle'));
        if (pauses) labels.push('Reposts paused in ' + count(pauses, 'circle'));
      }
      for (const x of frame.holds) {
        if (circle === -1 || circle === x.from || circle === x.to)
          labels.push(names[x.from] + ' → ' + names[x.to] + ' · ' + x.stopped + ' held');
      }
      active.hidden = !labels.length;
      active.textContent = labels.join('\n');
      const event = get('event');
      event.hidden = !frame.event || (circle !== -1 && frame.event.circle !== circle);
      if (!event.hidden) event.textContent = frame.event.name + ' · ' + names[frame.event.circle];
      const hops = frame.hops.filter(h => h.count && (circle === -1 || h.to === circle || h.from === circle));
      const biggest = hops.sort((a, b) => b.count - a.count)[0];
      const route = get('route');
      route.replaceChildren();
      if (biggest) {
        const label = document.createElement('strong');
        label.textContent = `${names[biggest.from]} → ${names[biggest.to]}`;
        route.append(label, 'Top path · ' + count(biggest.count, 'new believer') + (biggest.via === 'quote' ? ' via a quote' : ' via sharing'));
      } else if (!frame.turn) {
        route.textContent = 'First seen in ' + names[caseData.circle] + '.';
      } else route.textContent = circle === -1 ? 'No spread between circles.' : 'No spread into or out of this circle.';
    }

    let moveCursor = chart();
    function show(i) {
      peek.hidden = true;
      position = i;
      const frame = frames[i], group = totals(frame, circle);
      const actual = group[metric], watched = totals(passive[i], circle)[metric];
      const delta = actual - watched;
      const noun = metric === 'believers' ? (Math.abs(delta) === 1 ? 'believer' : 'believers') : 'cleared';
      const gap = get('gap');
      if (!last) gap.textContent = metric === 'believers' ? count(actual, 'believer') : actual + ' cleared';
      else gap.textContent = delta ? `${Math.abs(delta)} ${delta < 0 ? 'fewer' : 'more'} ${noun}` : (againstBranch ? 'Same on both paths' : 'Same as watching');
      gap.classList.toggle('rr-good', !!delta && (metric === 'believers' ? delta < 0 : delta > 0));
      gap.classList.toggle('rr-bad', !!delta && (metric === 'believers' ? delta > 0 : delta < 0));
      get('scope').textContent = circle === -1 ? 'All circles · 240 readers' : names[circle] + ' · 60 readers';
      get('you b').textContent = actual;
      get('ghost b').textContent = watched;
      get('turn strong').textContent = turnName(frame.turn) + ' of ' + frames[last].turn;
      get('turn span').textContent = action(frame);
      get('other-move').hidden = !againstBranch;
      if (againstBranch) get('other-move').textContent = 'Other path · ' + action(passive[i]);
      get('explain').hidden = !i || !onExplain;
      get('prev').disabled = i === 0;
      get('next').disabled = rewind.disabled = i === last;
      get('rewind span').textContent = i === last ? 'Rewind' : 'Rewind to round ' + frame.turn;
      rewind.title = i === last ? 'Choose an earlier round on the chart to rewind.' : 'Review your choice before rewinding.';
      scrub.value = i;
      scrub.setAttribute('aria-valuetext', turnName(frame.turn) + ', ' + action(frame));
      ticks.forEach((tick, index) => tick.classList.toggle('rr-current', i === index));
      moveCursor(i);
      rows.forEach(update => update(frame));
      findings(frame, group);
      const outcome = metric === 'believers' ? count(actual, 'believer') : actual + ' cleared';
      get('reader').textContent = `${get('scope').textContent}. ${turnName(frame.turn)}. ${action(frame)}. ${outcome} in your run, ${watched} ${againstBranch ? 'on the other path' : 'if you only watched'}. ${get('finding').textContent}${group.quoted ? ' ' + get('quote').textContent : ''}`;
    }

    function playback(playing) {
      clearTimeout(timer);
      timer = null;
      play.innerHTML = icon(playing ? 'pause' : 'play', 16);
      play.setAttribute('aria-label', playing ? 'Pause replay' : 'Play replay');
      if (!playing) return;
      timer = setTimeout(() => {
        const dialog = root.closest('dialog');
        if (document.hidden || !root.isConnected || (dialog && !dialog.open)) return playback(false);
        show(position + 1);
        playback(position < last);
      }, 1600);
    }
    function seek(i) {
      playback(false);
      show(i);
    }
    // Hover previews leave both the selected round and rewind destination alone.
    scrub.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || event.buttons || timer !== null) return;
      const bounds = get('plot').getBoundingClientRect();
      if (!bounds.width) return;
      const nearest = Math.round(last * (event.clientX - bounds.left) / bounds.width);
      const i = Math.max(0, Math.min(last, nearest));
      peek.hidden = i === position;
      if (peek.hidden) return;
      peek.style.setProperty('--rr-at', x(i) + '%');
      get('tooltip strong').textContent = turnName(frames[i].turn) + ' · ' + action(frames[i]);
      get('tooltip span').textContent = `Your run ${totals(frames[i], circle)[metric]} · ${baseline} ${totals(passive[i], circle)[metric]}`;
    });
    scrub.addEventListener('pointerleave', () => { peek.hidden = true; });
    scrub.addEventListener('pointerdown', () => {
      peek.hidden = true;
      if (timer !== null) playback(false);
    });
    scrub.addEventListener('input', () => seek(scrub.valueAsNumber));
    get('prev').addEventListener('click', () => seek(position - 1));
    get('next').addEventListener('click', () => seek(position + 1));
    play.addEventListener('click', () => {
      if (timer !== null) return playback(false);
      if (position === last) show(0);
      playback(true);
    });
    for (const key of ['believers', 'cleared']) {
      get(key).addEventListener('click', () => {
        metric = key;
        moveCursor = chart();
        show(position);
      });
    }
    // Keep the destination stable between pressing and releasing the button.
    const explain = get('explain');
    explain.addEventListener('pointerdown', () => playback(false));
    explain.addEventListener('focus', () => playback(false));
    explain.addEventListener('click', () => {
      playback(false);
      if (position && onExplain) onExplain(frames[position].turn);
    });
    rewind.addEventListener('pointerdown', () => playback(false));
    rewind.addEventListener('focus', () => playback(false));
    rewind.addEventListener('click', () => {
      if (position >= last || typeof onRewind !== 'function') return;
      playback(false);
      onRewind(frames[position].turn);
    });
    playback(false);
    show(position);
    container.replaceChildren(root);
  }

  globalThis.RumorReplay = {mount};
})();

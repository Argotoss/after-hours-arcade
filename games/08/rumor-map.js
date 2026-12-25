(() => {
  'use strict';

  // Percent coordinates keep the HTML controls aligned with the SVG at any width.
  const points = [[21, 25], [79, 25], [79, 75], [21, 75]];
  const arrow = (angle = 0) => `<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"
    style="transform:rotate(${angle}deg)" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h12m-5-5 5 5-5 5"/></svg>`;
  const count = n => n + (n === 1 ? ' new believer' : ' new believers');
  const position = (x, y) => `left:${x}%;top:${y}%`;

  function route(hop, hops) {
    const {from, to, via} = hop;
    const [x, y] = points[from], [u, v] = points[to];
    let mx = (x + u) / 2, my = (y + v) / 2;
    // Opposing diagonals bow away from each other. A broadcast can use the
    // straight lane between them. Parallel reposts and quotes get separate arcs.
    if (x !== u && y !== v) {
      if (via !== 'quote') {
        mx += Math.sign(v - y) * 11;
        my -= Math.sign(u - x) * 11;
      }
    } else {
      // Lunch rush can add a reverse repost alongside a repost and a quote.
      // Keep that pair outside the crossing diagonals on every third turn.
      const parallel = hops.filter(h => (h.from === from && h.to === to) ||
        (h.from === to && h.to === from)).sort((a, b) => Number(a.via === 'quote') - Number(b.via === 'quote'));
      const crossing = hops.some(h => h.via === 'share' && Math.abs(h.from - h.to) === 2);
      const bends = parallel.length === 3 ? [12.5, 0, -12.5] : crossing && y === v ? [12.5, 0] : [8, -8];
      const bend = bends[parallel.indexOf(hop)];
      if (x === u) mx += Math.sign(x - 50) * bend;
      else my += Math.sign(y - 50) * bend;
    }
    return {
      d: `M${x} ${y}Q${2 * mx - (x + u) / 2} ${2 * my - (y + v) / 2} ${u} ${v}`,
      mx, my, angle: Math.atan2(Math.sign(v - y), Math.sign(u - x)) * 180 / Math.PI
    };
  }

  function mount(container, {frames, caseData, onSelect, still, selected, forecast, onHold, onReaders, focusRoute}) {
    const {circles, people} = Cast;
    const {names, SIZE} = RumorEngine;
    let index = focusRoute?.turn ?? frames.length - 1, trace = focusRoute?.hop ?? -1;
    let circle = frames[index].hops[trace]?.to ?? selected ?? caseData.circle;
    let scope = 'all';
    const root = document.createElement('section');
    root.className = 'rm-map' + (still ? ' rm-still' : '');
    root.setAttribute('aria-label', 'Rumor routes by turn');
    const get = name => root.querySelector('.rm-' + name);
    const action = f => {
      const target = f.turn ? f.target : caseData.circle;
      return names[f.action] + (target >= 0 ? ' · ' + circles[target] : '') +
        (f.action === 'hold' ? ' → ' + circles[f.destination] : '');
    };
    root.innerHTML = `
      <div class="rm-toolbar">
        <div class="rm-heading"><strong></strong><span></span></div>
        <div class="rm-turns" role="group" aria-label="Inspect a turn" ${frames.length === 1 ? 'hidden' : ''}>${frames.map((f, i) =>
          `<button type="button" data-rm-turn="${i}" aria-label="Turn ${f.turn}, ${action(f)}"
            title="Turn ${f.turn} · ${action(f)}">${f.turn}</button>`).join('')}</div>
      </div>
      <div class="rm-layout">
        <div class="rm-chart">
          <div class="rm-stage" role="group" aria-label="Select a circle or a route"></div>
          <div class="rm-key" role="group" aria-label="Highlight routes by source">
            <button type="button" class="rm-share" data-rm-lane="share" title="Highlight ordinary reposts">Reposts</button>
            <button type="button" class="rm-quote" data-rm-lane="quote" title="Highlight the headline shared by a correction">Quoted headline</button>
            <b>+ New believers</b>
          </div>
          <div class="rm-note" role="status" aria-atomic="true"></div>
          <button type="button" class="rm-follow" hidden></button>
        </div>
        <div class="rm-inspector" role="group" aria-label="Circle details"></div>
      </div>
      <div class="rm-plan"></div>`;
    const turns = [...get('turns').children];
    const lanes = [...root.querySelectorAll('[data-rm-lane]')];

    function portrait(g, i) {
      const [x, y] = points[i];
      const frame = frames[index], hop = frame.hops[trace];
      const source = hop ? hop.from === i : !index ? i === caseData.circle :
        frame.action === 'quote' && i === frame.target && scope !== 'share';
      const start = source ? 'rm-source ' + (hop?.via === 'share' ? 'rm-share' : 'rm-quote') : '';
      return `<button type="button" class="rm-circle ${i < 2 ? 'rm-top' : 'rm-bottom'} ${start}"
        data-rm-circle="${i}" aria-pressed="${circle === i}" style="${position(x, y)}"
        title="${people[g.actor].name} · ${g.believers} believers · ${g.cleared} cleared"
        aria-label="${circles[i]}, ${people[g.actor].name}, ${g.believers} believers, ${g.cleared} cleared${source ? ', source' : ''}">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="30"/>
          <circle cx="32" cy="32" r="30" class="rm-red" pathLength="${SIZE}" stroke-dasharray="${g.believers} ${SIZE}"/>
          <circle cx="32" cy="32" r="30" class="rm-mint" pathLength="${SIZE}" stroke-dashoffset="-${g.believers}"
            stroke-dasharray="${g.cleared} ${SIZE}"/>
        </svg>
        <img alt="" src="${Art.avatar(g.actor)}" draggable="false">
        <span>${circles[i]} <b>${g.believers}</b></span>
      </button>`;
    }

    function label(hop) {
      return `${circles[hop.from]} to ${circles[hop.to]}, ${count(hop.count)} from ${hop.via === 'quote' ? 'a quoted headline' : 'a repost'}`;
    }

    function draw(frame) {
      const lines = [], badges = [];
      get('key').hidden = !frame.hops.length;
      lanes.forEach(button => {
        const lane = button.dataset.rmLane;
        button.disabled = !frame.hops.some(h => h.via === lane);
        button.setAttribute('aria-pressed', scope === lane);
      });
      frame.hops.forEach((hop, i) => {
        const {d, mx, my, angle} = route(hop, frame.hops);
        const type = hop.via === 'quote' ? 'rm-quote' : 'rm-share';
        const related = scope === 'all' || scope === hop.via ||
          (scope === 'circle' && (hop.from === circle || hop.to === circle));
        const state = trace === i ? 'rm-active' : related && trace < 0 ? '' : 'rm-dim';
        lines.push(`<g class="${type} ${state}" data-rm-hop="${i}">
          <path class="rm-wire" d="${d}"/>
          <path class="rm-spark" d="${d}" pathLength="100" style="animation-delay:-${i * .27}s"/>
          <path class="rm-hit" d="${d}"/>
        </g>`);
        badges.push(`<button type="button" class="rm-badge ${type} ${state}" data-rm-hop="${i}"
          aria-pressed="${trace === i}" style="${position(mx, my)}" aria-label="${label(hop)}" title="${label(hop)}">
          <span>+${hop.count} ${arrow(angle)}</span>
        </button>`);
      });
      get('stage').innerHTML = `
        <svg class="rm-web" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path class="rm-guide" d="M21 25H79V75H21ZM21 25L79 75M21 75L79 25"/>
          ${lines.join('')}
        </svg>
        ${frame.groups.map(portrait).join('')}${badges.join('')}
        ${frame.hops.length ? '' : `<span class="rm-empty">${frame.turn ? 'No transfers' : 'First sighting'}</span>`}`;
    }

    function inspect(frame) {
      const g = frame.groups[circle], prev = frames[Math.max(0, index - 1)].groups[circle];
      const metric = (key, title, color) => `<div><span>${title}</span>
        <strong>${index ? prev[key] + '<span class="rm-reader"> to </span>' + arrow() : ''}<b class="${color}">${g[key]}</b></strong></div>`;
      const rows = [];
      const status = [g.pinned && 'Source pinned', g.slowed && 'Reposts paused'].filter(Boolean);
      if (g.checked) status.push(`${g.checked} reconsidered after a records check`);
      const before = !index && (circle === caseData.circle ?
        'The first copy surfaced here. The other three circles had already seen it when you arrived.' :
        `The first copy surfaced in ${circles[caseData.circle]}. It reached this circle before you could intervene.`);
      frame.hops.forEach((hop, i) => {
        if (hop.to !== circle && hop.from !== circle) return;
        const incoming = hop.to === circle;
        const other = incoming ? hop.from : hop.to;
        rows.push(`<button type="button" data-rm-link="${i}" aria-pressed="${trace === i}"
          class="rm-link ${hop.via === 'quote' ? 'rm-quote' : 'rm-share'}" aria-label="${label(hop)}" title="${label(hop)}">
          <img alt="" src="${Art.avatar(frame.groups[other].actor)}" width="23" height="23">
          <span>${incoming ? 'From' : 'To'} <strong>${circles[other]}</strong></span>
          <i aria-hidden="true"></i><b>+${hop.count}</b>
        </button>`);
      });
      get('inspector').innerHTML = `
        <div class="rm-who"><img alt="" width="42" height="42" src="${Art.avatar(g.actor)}">
          <div><strong>${circles[circle]}</strong><span>${people[g.actor].name} · @${people[g.actor].handle}</span></div>
        </div>
        <div>
          <div class="rm-stats">${metric('believers', 'Believers', 'rm-red')}${metric('cleared', 'Cleared', 'rm-mint')}</div>
          <div class="rm-meter" aria-hidden="true">
            <i style="width:${100 * g.believers / SIZE}%"></i><i style="width:${100 * g.cleared / SIZE}%"></i>
          </div>
        </div>
        <div class="rm-change">${index ? `<b class="rm-red">+${g.gained}</b> started believing · <b class="rm-mint">${g.lost}</b> stopped` :
          `${g.believers} of ${SIZE} believe it before your first move.`}</div>
        ${status.length ? `<div class="rm-status">${status.join(' · ')}${g.protected ? `<span>${g.protected} saw the source before the rumor.</span>` : ''}</div>` : ''}
        <div class="rm-list">
          ${rows.join('') || `<div class="rm-muted">${before || 'No routes to or from this circle.'}</div>`}
        </div>
        ${index ? `<div class="rm-local">Local reposts <b>+${g.local}</b>${frame.target === circle && frame.action === 'quote' ?
          ` · Local quote <b>+${g.quoted}</b>` : ''}</div>` : ''}
        ${typeof onSelect === 'function' ? `<button type="button" class="rm-select">Select ${circles[circle]} ${arrow()}</button>` : ''}`;
    }

    function describe(frame) {
      const note = get('note'), hop = frame.hops[trace];
      const actor = i => people[frame.groups[i].actor].name;
      const total = filter => frame.hops.reduce((sum, h) => filter(h) ? sum + h.count : sum, 0);
      if (hop) {
        const via = hop.via === 'quote' ? 'Only the headline of the correction reached them.' : 'They saw a repost of the rumor.';
        note.innerHTML = `<div class="rm-pair">
          <img alt="" width="24" height="24" src="${Art.avatar(frame.groups[hop.from].actor)}">
          ${actor(hop.from)} ${arrow()} <img alt="" width="24" height="24" src="${Art.avatar(frame.groups[hop.to].actor)}">
          ${actor(hop.to)}</div>${count(hop.count)} in ${circles[hop.to]}. ${via}`;
      } else if (!frame.turn) {
        note.textContent = `First seen in ${circles[caseData.circle]} · “${caseData.claim}”`;
      } else if (scope === 'circle') {
        const incoming = total(h => h.to === circle), outgoing = total(h => h.from === circle);
        note.textContent = `${circles[circle]} · Posts from other circles led to ${count(incoming)} here. This circle's posts led to ${count(outgoing)} elsewhere.`;
      } else if (scope === 'share') {
        note.textContent = `${count(total(h => h.via === 'share'))} from reposts between circles. Local reposts are counted separately.`;
      } else if (scope === 'quote') {
        note.textContent = `${count(total(h => h.via === 'quote'))} outside ${circles[frame.target]} saw the headline without the correction.`;
      } else if (frame.action === 'quote') {
        const quoted = frame.groups.reduce((sum, g) => sum + g.quoted, 0);
        note.textContent = `${frame.groups[frame.target].lost} stopped believing in ${circles[frame.target]}. ${quoted} started believing after seeing only the headline of the correction.`;
      } else {
        const moved = total(() => true);
        note.textContent = moved ? `${count(moved)} from reposts between circles. Select a route to see who shared it.` :
          'Nobody started believing because of a post from another circle.';
      }
    }

    function plan(frame) {
      const area = get('plan');
      const held = frame.holds.map(x => `<div class="rm-held">
        <b>${circles[x.from]} → ${circles[x.to]}</b> · ${x.stopped} copies held${x.quoted ? ' (' + x.quoted + ' quoted)' : ''}
        · ${x.left > 1 && frame.turn < RumorEngine.LIMIT ? Math.min(x.left-1, RumorEngine.LIMIT-frame.turn) + ' more rounds' : 'ended'}
      </div>`).join('');
      if (!forecast || !onHold) {
        area.hidden = !held;
        area.innerHTML = held;
        return;
      }
      const selectedHop = frame.hops[trace];
      // Clicking an old path schedules a hold in the next unplayed round.
      // Keep that future decision visually distinct from the inspected turn.
      const options = selectedHop ? [selectedHop] : forecast.hops;
      const label = selectedHop ? 'Selected direction' : 'If you watch round ' + forecast.turn;
      const item = ({from, to, count}) => {
        const predicted = selectedHop ? forecast.hops.find(h => h.from === from && h.to === to)?.count || 0 : count;
        return `<button type="button" class="rm-hold" data-rm-from="${from}" data-rm-to="${to}">
          <span>${circles[from]} ${arrow()} ${circles[to]}</span>
          <b>+${predicted} <span>· Hold</span></b>
        </button>`;
      };
      area.innerHTML = held + `<div class="rm-forecast">
        <div><strong>${label}</strong><small>Projected new believers · Hold a direction from round ${forecast.turn} for up to three rounds.</small></div>
        <div class="rm-options">${options.map(item).join('') || '<span>No new reposts expected between feeds. Select a past route to hold it.</span>'}</div>
      </div>`;
    }

    function show() {
      const frame = frames[index];
      get('heading strong').textContent = 'Turn ' + frame.turn;
      get('heading span').textContent = action(frame);
      turns.forEach((btn, i) => {
        btn.tabIndex = i === index ? 0 : -1;
        btn.setAttribute('aria-pressed', i === index);
      });
      draw(frame);
      inspect(frame);
      describe(frame);
      const follow = get('follow'), route = frame.hops[trace];
      follow.hidden = !route || !onReaders;
      if (!follow.hidden) {
        follow.innerHTML = 'Follow ' + route.count + (route.count === 1 ? ' reader ' : ' readers ') + arrow();
        follow.onclick = () => onReaders(index, trace);
      }
      plan(frame);
    }

    // The path, its numbered badge and the detail row all represent one hop.
    function highlight(event) {
      if (event.pointerType === 'touch') return;
      const part = event.target.closest('[data-rm-hop], [data-rm-link]');
      if (!part || part.contains(event.relatedTarget)) return;
      if (event.type === 'focusin' && !part.matches(':focus-visible')) return;
      const i = part.dataset.rmHop ?? part.dataset.rmLink;
      const active = event.type === 'pointerover' || event.type === 'focusin';
      root.querySelectorAll(`[data-rm-hop="${i}"], [data-rm-link="${i}"]`).forEach(node => {
        node.classList.toggle('rm-over', active);
      });
    }
    for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
      root.addEventListener(type, highlight);
    }

    get('turns').addEventListener('keydown', event => {
      const next = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: turns.length - 1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      if (turns[next]) {
        turns[next].click();
        turns[next].focus();
      }
    });

    root.addEventListener('click', event => {
      const button = event.target.closest('button, [data-rm-hop]');
      if (!button) return;
      const {rmTurn, rmCircle, rmHop, rmLink, rmLane} = button.dataset;
      let focus;
      if (button.dataset.rmFrom !== undefined) {
        onHold(Number(button.dataset.rmFrom), Number(button.dataset.rmTo));
        return;
      } else if (button.classList.contains('rm-select')) {
        onSelect(circle);
        return;
      } else if (rmTurn !== undefined) {
        index = Number(rmTurn);
        trace = -1;
        scope = 'all';
      } else if (rmLane !== undefined) {
        scope = scope === rmLane ? 'all' : rmLane;
        trace = -1;
      } else if (rmCircle !== undefined) {
        const next = Number(rmCircle);
        scope = scope === 'circle' && circle === next ? 'all' : 'circle';
        circle = next;
        trace = -1;
        focus = '[data-rm-circle="' + circle + '"]';
      } else if (rmHop !== undefined || rmLink !== undefined) {
        const i = Number(rmHop ?? rmLink);
        trace = trace === i ? -1 : i;
        scope = 'all';
        if (trace >= 0) circle = frames[index].hops[i].to;
        focus = (rmLink !== undefined ? '[data-rm-link="' : 'button[data-rm-hop="') + i + '"]';
      } else return;
      show();
      if (focus) root.querySelector(focus).focus({preventScroll: true});
    });
    show();
    container.replaceChildren(root);
  }

  globalThis.RumorMap = {mount};
})();

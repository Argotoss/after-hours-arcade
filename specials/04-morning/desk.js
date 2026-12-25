(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { districts, start, approval, votes, diff, project, ending } = window.Cabinet;
  const { emblem, sound } = window.MorningCraft;
  const days = window.MorningCopy;
  const mast = $('mast'), desk = $('desk'), foot = $('foot'), folio = $('folio');
  const storageKey = 'morning-cabinet.veyra.1';
  const valid = n => Number.isInteger(n) && n >= 0 && n < 3;
  const fresh = () => ({ lead: 1, second: 0, printed: false, decision: null });
  const initial = () => ({ turns: [fresh()], finished: false, audio: false });
  let saved = true, state = initial(), choice = null, district = -1;
  let day, phase, turn, copy, reports, current, previous, preview;
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data && typeof data.audio === 'boolean' && typeof data.finished === 'boolean' &&
      Array.isArray(data.turns) && data.turns.length > 0 && data.turns.length <= 5 &&
      data.turns.every((t, i) => t && valid(t.lead) && valid(t.second) && t.lead !== t.second &&
        typeof t.printed === 'boolean' && (t.decision === null ? i === data.turns.length - 1 : valid(t.decision) && t.printed)) &&
      (!data.finished || (data.turns.length === 5 && valid(data.turns[4].decision)))) {
      state = data;
    }
  } catch (_) { saved = false; }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      saved = true;
    } catch (_) { saved = false; }
  }
  function calculate() {
    let score = start;
    reports = state.turns.map((t, i) => {
      const row = project(score, i, t);
      score = row.after;
      return row;
    });
    day = reports.length - 1;
    current = reports[day];
    previous = reports[day - 1];
    turn = state.turns[day];
    copy = days[day];
    phase = state.finished ? 'end' : !turn.printed ? 'night' : turn.decision === null ? 'morning' : 'signed';
    preview = choice === null ? current : project(current.before, day, { ...turn, decision: choice });
  }
  const pos = n => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0';
  const change = n => `<span class="delta ${n < 0 ? 'minus' : n > 0 ? 'plus' : ''}">${pos(n)}</span>`;
  const ordinal = n => String(n).padStart(2, '0');
  const date = i => ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][i] + ',  ' + (12 + i) + ' October 1936';
  const kind = ['Official', 'Witness', 'Exclusive'];
  const where = ['Government quarter', 'Industrial waterfront', 'Flooded lowlands', 'Farming district'];
  const cues = {
    volume: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
    mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 3-3 2-3 5M12 17v.1"/>',
    book: '<path d="M3 4c3-1 6-1 9 1 3-2 6-2 9-1v15c-3-1-6-1-9 1-3-2-6-2-9-1zm9 1v15"/>',
    arrow: '<path d="M3 12h17M14 5l7 7-7 7"/>',
    close: '<path d="M5 5l14 14m0-14L5 19"/>',
    night: '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/><path d="M17 3v6m-3-3h6"/>',
    morning: '<path d="M2 16h20M6 20h12M12 3v4M3 8l3 3M21 8l-3 3M6 16a6 6 0 0 1 12 0"/>',
    tick: '<path d="M4 12l5 5L20 6"/>',
    pen: '<path d="M3 21l3-10 8-4 3 3-4 8-10 3Zm0 0 7-7M14 7l4-4 3 3-4 4"/><circle cx="10.5" cy="13.5" r="1"/>'
  };
  const icon = key => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${cues[key]}</svg>`;
  const mark = key => `<span class="emblem ${key}">${emblem(key)}</span>`;
  const play = cue => { if (state.audio) sound(cue); };
  const announce = words => { $('announce').textContent = words; };
  const gauge = (label, value, goal, unit = '') => `<span class="gauge"><small>${label}</small><b>${value}${unit}</b><span class="target">${unit ? ' / 160k' : ' · 50 min'}</span><i><u style="width:${Math.min(100, 100 * value / goal)}%"></u></i></span>`;
  function gauges(s) {
    return `<button type="button" class="meters" data-do="goals" aria-label="View goals and scores. ${s.sales} thousand sold, trust ${s.trust}, relief ${s.aid}, charter ${s.charter}.">
      ${gauge('Copies', s.sales, 160, 'k')}${gauge('Trust', s.trust, 100)}${gauge('Relief', s.aid, 100)}${gauge('Charter', s.charter, 100)}</button>`;
  }
  function top() {
    const control = (action, graphic, label) => `<button type="button" data-do="${action}" title="${label}" aria-label="${label}" ${action === 'audio' ? 'aria-pressed="' + state.audio + '"' : ''}>${icon(graphic)}<span>${label}</span></button>`;
    mast.innerHTML = `<div class="topline">
      <h1>${mark('state')}<span>The Morning Cabinet</span></h1>
      <div class="clock"><span>${phase === 'end' ? 'Final edition' : 'Day ' + (day + 1) + ' of 5'}</span><div aria-hidden="true">${days.map((_, i) => `<i class="${i < day || phase === 'end' ? 'done' : i === day ? 'now' : ''}"></i>`).join('')}</div></div>
      <nav aria-label="Game controls">${control('record','book','Record')}${control('help','help','How to play')}${control('audio',state.audio ? 'volume' : 'mute',state.audio ? 'Sound on' : 'Sound off')}</nav>
    </div>`;
  }

  function edition(r, final = false) {
    const { lead, front, below, day: n } = r;
    const headline = final ? final.verdict[0] : front.head;
    const text = final ? final.verdict[1] : front.deck;
    const size = headline.length >= 29 ? 6.55 : headline.length >= 25 ? 7.45 : headline.length >= 21 ? 8.1 : 8.9;
    return `<article class="sheet news" aria-label="The Veyra Herald front page">
      <div class="nameplate"><div class="edition-id"><b>Est. 1871</b><span>Independent</span></div>
      <div class="paper-name">The Veyra Herald</div>${mark('paper')}</div>
      <div class="dateline"><span>Vol. LXVI &nbsp; № ${8411 + n + !!final}</span><b>${date(n + !!final)}</b><span>Two pence</span></div>
      <div class="lead-slot" data-slot="lead">
        <h2 style="--size:${size}cqw">${headline}</h2>
        <p class="deck">${text}</p>
        <figure><div class="engraving">${window.MorningArt(n, lead)}</div>
          <figcaption><b>${final ? 'Special edition' : front.tag}</b><i>${final ? 'The last ferry home' : front.caption}</i><span>Fig. ${ordinal(n + 1)}</span></figcaption>
        </figure>
      </div>
      <div class="fold" data-slot="second">
        <div class="below"><small>${final ? 'From the editor' : below.tag}</small>
        <h3>${final ? final.paper[0] : below.head}</h3><p>${final ? final.paper[1] : below.deck}</p></div>
        <aside class="notice">${mark('state')}<div><b>Article IX</b><i>${final ? 'The sixth dawn' : 'Emergency powers'}</i><span>${final ? 'THE RECORD' : (5 - n) + (n === 4 ? ' DAY' : ' DAYS') + ' LEFT'}</span></div></aside>
      </div></article>`;
  }

  function role(eyebrow, title, words, night) {
    return `<div class="roleline">${icon(night ? 'night' : 'morning')}${eyebrow}<i></i><span>${night ? '11:40 PM' : phase === 'signed' ? '05:40 PM' : '07:15 AM'}</span></div>
      <h2 id="prompt" tabindex="-1">${title}</h2><p class="wire">${words}</p>`;
  }
  function action(cmd, title, graphic, detail = '', disabled = false) {
    return `<button type="button" class="action" data-do="${cmd}" ${disabled ? 'disabled' : ''}>
      ${graphic === 'press' ? mark('press') : icon(graphic)}<strong>${title}</strong><span>${detail}</span>${icon('arrow')}</button>`;
  }
  function editor() {
    const { front, printed, before, lead, second, copies, mainRegion } = current;
    const rows = copy.stories.map((story,i) => {
      const slot = type => {
        const on = turn[type] === i;
        return `<button type="button" class="assign ${on ? 'on' : ''}" data-do="${type}" data-n="${i}" aria-label="${type === 'lead' ? 'Lead with' : 'Place below the fold'} ${story.head}" aria-pressed="${on}"><i>${on ? icon('tick') : ''}</i></button>`;
      };
      return `<div class="story ${i === lead ? 'first' : i === second ? 'next' : 'cut'}" draggable="true" data-story="${i}">
        <button type="button" class="choose" data-do="lead" data-n="${i}" title="Make this the lead"><small>${kind[i]} &nbsp;·&nbsp; ${story.tag}${before.interest === i ? '<b class="bonus">+4k as lead</b>' : ''}</small><strong>${story.head}</strong></button>
        ${slot('lead')}${slot('second')}</div>`;
    }).join('');
    return `<div class="artifact">${edition(current)}</div>
    <section class="console">${role('Night · The editor', 'Set the front page', copy.wire, true)}
      ${previous ? `<p class="echo"><b>From your order</b> ${previous.order.echo}</p>` : ''}
      <div class="assignments"><div class="legend"><span>Pick two stories</span><span>Lead</span><span>Below</span></div>${rows}</div>
      <div class="pressure"><span>${districts[mainRegion]} readers will demand</span><b>${front.demand}</b></div>
      ${action('print', 'Print edition', 'press', `${copies},000 copies &nbsp;·&nbsp; Trust ${pos(printed.trust - before.trust)}`)}
      <p class="hint">${previous ? 'Yesterday’s order put ' + kind[before.interest].toLowerCase() + ' stories in demand.' : 'At dawn you’ll answer this edition as President.'}</p>
      ${gauges(before)}
    </section>`;
  }

  function districtReadout(r, i) {
    const { before, printed, after } = r;
    const shift = (a,b) => change(b.poll[i] - a.poll[i]);
    return `<div class="local"><div><strong>${districts[i]}</strong> <span>${where[i]}</span></div>
      <div class="math">${before.poll[i]}% &nbsp; Press ${shift(before,printed)}
      ${r.order ? ` &nbsp; Order ${change(r.policyPoll[i])} &nbsp; Readers ${change(r.response[i])}` : ''}
      &nbsp;→&nbsp; <b>${after.poll[i]}%</b></div></div>`;
  }
  function dossier(r) {
    const { front, after, before, day: n, mainRegion, lead } = r;
    const selected = district < 0 ? mainRegion : district;
    return `<article class="sheet dossier">
      <div class="ministry">${mark('state')}<div><small>Republic of Veyra</small><h2>Office of the President</h2></div>
      <span>${phase === 'signed' ? 'Signed' : 'Cabinet'}<b>№ ${ordinal(n + 1)}</b></span></div>
      <div class="clipping"><div class="thumb">${window.MorningArt(n, lead)}</div>
        <div><small>The Veyra Herald &nbsp;·&nbsp; ${r.copies},000 sold</small><h3>${front.head}</h3>
        <p>${front.reaction}</p></div></div>
      <div class="maphead"><h3>${day === 4 && phase === 'signed' && turn.decision !== 0 ? 'Ratification vote' : 'Public opinion'}</h3>
        <span>${choice !== null ? 'Forecast' : phase === 'morning' ? 'After print' : 'After order'} &nbsp;·&nbsp; <b>${approval(after)}% approval</b></span></div>
      <div class="map">${window.MorningMap(after.poll, diff(before, after), selected)}</div>
      <div class="key"><span><i></i>Under 45</span><span><i></i>45–54</span><span><i></i>55+</span><span>Choose a district</span></div>
      ${districtReadout(r, selected)}
    </article>`;
  }

  function president() {
    const { front, below, printed, mainRegion } = current;
    const orders = copy.orders.map((o, i) => {
      const row = project(current.before, day, { ...turn, decision: i });
      return `<button type="button" class="order ${choice === i ? 'selected' : ''}" data-do="choose" data-n="${i}" aria-pressed="${choice === i}">
        <span class="order-title"><strong>${o.label}</strong><i>${choice === i ? icon('tick') : ''}</i></span>
        <span class="body">${o.body}</span><span class="effects">Relief ${change(row.after.aid - printed.aid)} <em></em> Charter ${change(row.after.charter - printed.charter)}
          <b>${front.wants === i ? 'Answers lead' : below.wants === i ? 'Answers below' : 'Off page'}</b></span>
      </button>`;
    }).join('');
    return `<div class="artifact">${dossier(preview)}</div>
      <section class="console">${role('Morning · The president', 'Choose your order', copy.brief, false)}
      <div class="pressure"><span>${districts[mainRegion]} readers demand</span><b>${front.demand}</b></div>
      <div class="orders">${orders}</div>
      ${action('sign', 'Sign order', 'pen', choice === null ? 'Select an order' : 'Approval ' + pos(approval(preview.after) - approval(printed)) + ' pts', choice === null)}
      <p class="hint">${day === 4 ? 'Three districts at 50% or more ratify your decrees.' : 'The map previews your choice. Sign to make it final.'}</p>
      ${gauges(printed)}</section>`;
  }
  function signed() {
    const { after, front, below, mainRegion, answer, order, printed, before, response } = current;
    const why = answer === 'lead' ? 'You met the demand on the front page.' :
      answer === 'second' ? 'You backed the smaller story. Readers of the lead felt ignored.' :
      'You chose the one course the paper left out.';
    return `<div class="artifact">${dossier(current)}</div>
      <section class="console result">${role('Dusk · Order signed', order.label, order.after, false)}
      <div class="receipt">
        <small>From the press</small><h3>${front.head}</h3>
        <p>${districts[mainRegion]} wanted you to act on this. The edition moved national approval from ${approval(before)}% to ${approval(printed)}%.</p>
        <small>From the cabinet</small><h3>${answer === 'lead' ? 'Lead answered' : answer === 'second' ? below.head : 'A different course'}</h3>
        <p>${why} Reader reaction in ${districts[mainRegion]} was ${pos(response[mainRegion])} points.</p>
        <div class="effects">Relief ${change(after.aid - printed.aid)}<em></em> Charter ${change(after.charter - printed.charter)}<em></em> Approval ${change(approval(after) - approval(printed))}</div>
      </div>
      ${action('next', day === 4 ? 'Read the verdict' : 'Return to the press', day === 4 ? 'book' : 'night', day === 4 && turn.decision === 0 ? 'Vote sealed' : votes(after) + ' of 4 districts')}
      <p class="hint">${day === 4 ? 'The fifth dusk has come.' : 'Three districts at 50% approval will ratify your orders.'}</p>
      ${gauges(after)}</section>`;
  }
  function finish() {
    const { after, order } = current;
    const end = ending(after, current);
    const sealed = turn.decision === 0;
    return `<div class="artifact">${edition(current, end)}</div>
      <section class="console result">${role('Epilogue · Day six', end.verdict[0], order.echo, false)}
      <div class="receipt"><small>${sealed ? 'Boxes sealed · last opinion poll' : 'Ratification · three districts needed'}</small>
        <h3>${sealed ? 'Count set aside' : end.count >= 3 ? 'Orders ratified' : 'Orders rejected'}</h3>
        <div class="districts">${districts.map((name,i) => `<span>${name} <b class="${after.poll[i] >= 50 ? 'plus' : 'minus'}">${after.poll[i]}%</b></span>`).join('')}</div>
        <p>${end.verdict[1]}</p><small>The Veyra Herald · ${after.sales},000 sold</small>
        <h3>${end.paper[0]}</h3><p>${end.paper[1]}</p>
      </div>
      ${action('again','Play again','night','New edition')}
      <button type="button" class="text-btn" data-do="record">Review all five editions ${icon('book')}</button>
      ${gauges(after)}</section>`;
  }
  function render(focus, move = false) {
    desk.classList.remove('arrive');
    calculate();
    top();
    document.body.dataset.phase = phase;
    desk.innerHTML = ({ night: editor, morning: president, signed, end: finish })[phase]();
    foot.innerHTML = `<span>The President &nbsp;×&nbsp; Paper Empire</span><span>${saved ? 'Saved on this device' : 'Session only · storage unavailable'}</span><button type="button" data-do="reset">Start over</button>`;
    if (move) {
      window.scrollTo(0, 0);
      $('prompt').focus({ preventScroll: true });
    } else if (focus) {
      const el = document.querySelector(focus);
      if (el) el.focus({ preventScroll: true });
    }
  }

  function slot(type, n, keyboard = true) {
    if (phase !== 'night' || !valid(n) || turn[type] === n) return;
    const other = type === 'lead' ? 'second' : 'lead';
    if (turn[other] === n) turn[other] = turn[type];
    turn[type] = n;
    play('type');
    save();
    render(keyboard ? '.assign[data-do="' + type + '"][data-n="' + n + '"]' : '');
    announce('Lead, ' + current.front.head + '. Below, ' + current.below.head + '. ' + current.copies + ' thousand copies.');
  }
  function advance(cue) {
    play(cue);
    district = -1;
    choice = null;
    save();
    render('', true);
    void desk.offsetWidth;
    desk.classList.add('arrive');
    announce($('prompt').textContent + '. ' + (phase === 'end' ? 'Final edition' : 'Day ' + (day + 1)));
  }
  function chooseRegion(i, focus) {
    if (phase !== 'morning' && phase !== 'signed') return;
    district = i;
    const r = phase === 'morning' ? preview : current;
    const map = desk.querySelector('.map');
    map.innerHTML = window.MorningMap(r.after.poll, diff(r.before, r.after), i);
    desk.querySelector('.local').outerHTML = districtReadout(r, i);
    if (focus) map.querySelector('[data-region="' + i + '"]').focus({ preventScroll:true });
    announce(desk.querySelector('.local').textContent);
  }

  function show(title, content, wide = false) {
    folio.className = wide ? 'wide' : '';
    folio.innerHTML = `<div class="foliohead"><h2 id="folio-title">${title}</h2><button type="button" class="close" data-do="close" aria-label="Close">${icon('close')}</button></div><div class="folioinner">${content}</div>`;
    if (!folio.open) folio.showModal();
    folio.scrollTop = 0;
    folio.querySelector('.close').focus({ preventScroll:true });
  }
  function guide() {
    show('Five days in Veyra', `<p>A storm has flooded Parliament. Article Nine gives the elected President five days to rule by decree. You play both sides of the morning paper.</p>
      <h3>At night, edit the Herald</h3>
      <p>Pick a lead and a story for below the fold. Use the circles or drag a story onto the page. Assigning a story already in print swaps the two. The third stays out.</p>
      <p>Official reports tend to buoy the government. Eyewitnesses earn trust. Exclusives sell more copies at a cost to trust and public approval.</p>
      <h3>At dawn, take office</h3>
      <p>Pick an order to preview the map, then sign. Meeting the lead’s demand wins approval. Ignoring it costs support, especially where the story broke. Answering the smaller story wins some back.</p>
      <p>Decrees create an appetite for exclusives, hearings for witnesses, and deals for official terms. Put the marked story first the next night to sell 4,000 extra copies.</p>
      <p>On the fifth day, three of four districts must give you at least 50% to ratify your orders. You can also set aside the vote and break the charter.</p>
      <div class="dialog-actions"><button data-do="goals">View goals</button><button data-do="close">Back to the desk</button></div>`);
  }
  function goals() {
    const s = phase === 'night' ? current.before : current.after;
    show('The two mandates', `<h3>Keep the Herald independent</h3>
      <p><b>Circulation · ${(s.sales * 1000).toLocaleString('en-US')} of 160,000</b><br>Sell enough copies across all five issues to keep a daily press.</p>
      <p><b>Trust · ${s.trust} of 100</b><br>Finish at 50 or more to keep your reputation. Higher trust grows sales and makes readers’ demands more powerful.</p>
      <h3>Return a working republic</h3>
      <p><b>Relief · ${s.aid} of 100</b><br>Keep the rescue effort at 50 or higher by the final count. Swift action saves time but spends legal protections.</p>
      <p><b>Charter · ${s.charter} of 100</b><br>Keep at least 50 and let emergency powers expire. A public hearing can restore safeguards.</p>
      <p><b>Ratification · ${votes(s)} of 4 districts</b><br>Win 50% approval in at least three. Every result in the map is a change since the night before.</p>
      <div class="dialog-actions"><button data-do="record">Read record</button><button data-do="close">Back to the desk</button></div>`);
  }
  function record(index) {
    const last = turn.printed ? day : day - 1;
    if (last < 0) {
      show('The public record', '<h3>No copies printed yet</h3><p>Your first front page, its impact on each district and the order you sign will appear here. Print the first edition to begin.</p><div class="dialog-actions"><button data-do="close">Back to the desk</button></div>');
      return;
    }
    const n = index == null ? last : index;
    const r = reports[n], s = r.after;
    const rows = districts.map((name,i) => `<tr><th>${name}</th><td>${r.before.poll[i]}</td><td>${pos(r.leadPoll[i])}</td><td>${pos(r.subPoll[i])}</td><td>${r.order ? pos(r.policyPoll[i]) : '–'}</td><td>${r.order ? pos(r.response[i]) : '–'}</td><td><b>${s.poll[i]}</b></td></tr>`).join('');
    show('The public record', `<div class="days">${reports.slice(0, last + 1).map((_, i) => `<button type="button" data-do="archive" data-n="${i}" aria-pressed="${i === n}">Day ${i+1}</button>`).join('')}</div>
      <div class="archive">${edition(r)}<div><small>${date(n)}</small><h3>${days[n].title}</h3>
      <p><b>${r.copies},000 sold · Trust ${pos(r.printed.trust - r.before.trust)}</b><br>${r.followUp ? 'A follow-up on yesterday’s order sold 4,000 of those copies. ' : ''}${r.front.reaction}</p>
      <p><b>Lead demand</b> · ${r.front.demand}<br><b>Below</b> · ${r.below.demand}</p>
      ${r.order ? `<p><b>${r.order.label}</b><br>${r.order.after}</p><p><b>Relief ${pos(s.aid - r.before.aid)} · Charter ${pos(s.charter - r.before.charter)}</b><br>${r.order.echo}</p>` : '<p>The order awaits your signature.</p>'}
      <h3>Approval by district</h3>
      <table><thead><tr><th>District</th><th>Start</th><th>Lead</th><th>Below</th><th>Order</th><th>Readers</th><th>End</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="tiny">All changes in percentage points. Readers react to whether the order answers the stories in print. Approval stays between 0 and 100.</p></div></div>`, true);
  }
  function handle(button) {
    const cmd = button.dataset.do, n = Number(button.dataset.n);
    switch (cmd) {
      case 'lead': case 'second': slot(cmd, n); break;
      case 'print':
        if (phase !== 'night') break;
        turn.printed = true;
        advance('press');
        break;
      case 'choose':
        if (phase !== 'morning' || !valid(n)) break;
        choice = n;
        play('type');
        render('.order[data-n="' + n + '"]');
        announce('Forecast. ' + approval(preview.after) + '% approval. Relief ' + preview.after.aid + '. Charter ' + preview.after.charter + '.');
        break;
      case 'sign':
        if (phase !== 'morning' || !valid(choice)) break;
        turn.decision = choice;
        advance('stamp');
        break;
      case 'next':
        if (phase !== 'signed') break;
        if (day === 4) state.finished = true;
        else state.turns.push(fresh());
        advance(state.finished ? 'dawn' : 'paper');
        break;
      case 'audio':
        state.audio = !state.audio;
        sound(state.audio ? 'type' : 'mute');
        save();
        top();
        mast.querySelector('[data-do="audio"]').focus({ preventScroll: true });
        break;
      case 'record': record(); break;
      case 'archive': record(n); break;
      case 'help': guide(); break;
      case 'goals': goals(); break;
      case 'close': folio.close(); break;
      case 'reset': show('Start over?', '<p>A fresh run will replace the current five-day record on this device.</p><div class="dialog-actions"><button data-do="close">Keep playing</button><button data-do="again">Start over</button></div>'); break;
      case 'again':
        if (folio.open) folio.close();
        state = { ...initial(), audio: state.audio };
        advance('paper');
        break;
    }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-do]');
    const region = event.target.closest('[data-region]');
    if (button && !button.disabled) handle(button);
    else if (region) chooseRegion(Number(region.dataset.region), false);
    else if (event.target === folio) {
      const box = folio.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) folio.close();
    }
  });
  document.addEventListener('keydown', event => {
    const region = event.target.closest('[data-region]');
    if (!region || !['Enter',' '].includes(event.key)) return;
    event.preventDefault();
    chooseRegion(Number(region.dataset.region), true);
  });
  let dragging = -1;
  function cleanDrag() {
    dragging = -1;
    desk.querySelectorAll('.drop').forEach(el => el.classList.remove('drop'));
  }
  desk.addEventListener('dragstart', event => {
    const story = event.target.closest('[data-story]');
    if (!story || phase !== 'night') return;
    dragging = Number(story.dataset.story);
    event.dataTransfer.setData('text/plain', copy.stories[dragging].head);
    event.dataTransfer.effectAllowed = 'move';
  });
  desk.addEventListener('dragover', event => {
    if (dragging < 0) return;
    const target = event.target.closest('[data-slot]');
    desk.querySelectorAll('[data-slot]').forEach(el => el.classList.toggle('drop', el === target));
    if (target) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; }
  });
  desk.addEventListener('drop', event => {
    const target = event.target.closest('[data-slot]');
    if (target && dragging >= 0) {
      event.preventDefault();
      slot(target.dataset.slot, dragging, false);
    }
    cleanDrag();
  });
  desk.addEventListener('dragend', cleanDrag);
  render();
}());

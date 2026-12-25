'use strict';

const FarAnswer = (() => {
  const other = bit => bit === '0' ? '1' : '0';
  const answer = line => [...line].map(other).join('');
  const name = bit => bit === '0' ? 'short' : 'long';
  const words = line => [...line].map(name).join(', ');
  const bits = (value, n) => typeof value === 'string' && value.length === n && !/[^01]/.test(value);
  const titles = ['Under the ferry bell', 'Before your hand moves', 'Sable goes first', 'One tap for the lamp'];
  const fields = ['first', 'second', 'reply', 'lamp'];
  const sizes = [3, 3, 5, 1];

  // Sable bets on a repeat, then on the player turning the pattern inside
  // out. Each new tap can change her bet for all the untouched positions.
  // Keep the bet she actually made at each past position for the display.
  function predict(first, heard) {
    return [...first].map((bit, i) => {
      const last = Math.min(i, heard.length) - 1;
      return last >= 0 && heard[last] !== first[last] ? other(bit) : bit;
    }).join('');
  }

  // Only accept a position reachable at this particular receiver. Never use a
  // supplied object as live state, even for the two little strips of timing.
  function restore(saved, channel, code) {
    const blank = {v:1, channel, stage:0, first:'', second:'', reply:'', lamp:'', gaps:[], later:[], hint:0};
    if (!saved || typeof saved !== 'object' || Array.isArray(saved) ||
        saved.v !== 1 || saved.channel !== channel) return blank;
    const {stage, first, second, reply, lamp, gaps, later, hint} = saved;
    if (!Number.isInteger(stage) || stage < 0 || stage > 3 ||
        !Number.isInteger(hint) || hint < 0 || hint > (stage === 3 ? 0 : 3)) return blank;
    for (const [i, line] of [first, second, reply, lamp].entries()) {
      if (typeof line !== 'string' || line.length > sizes[i] || !bits(line, line.length) ||
          (i < stage && line.length !== sizes[i]) || (i > stage && line !== '')) return blank;
    }
    if ((stage > 1 && first === second) || (stage === 3 && reply !== answer(code))) return blank;
    const validGaps = (times, line) => Array.isArray(times) && times.length === Math.max(0, line.length - 1)
      && [...times].every(t => Number.isInteger(t) && t >= 0 && t <= 60000);
    if (!validGaps(gaps, first) || !validGaps(later, second)) return blank;
    return {v:1, channel, stage, first, second, reply, lamp, gaps:[...gaps], later:[...later], hint};
  }

  const style = `
    .fa-unit {--fa-far:var(--aqua,#85ecd7);--fa-near:var(--gold,#ffc171);--fa-type:var(--mono,monospace);
      container-type:inline-size;min-width:0;color:#e3e8e4;font:15px/1.43 var(--sans,sans-serif)}
    .fa-unit [hidden] {display:none!important}
    .fa-unit .fa-heading,.fa-unit .fa-label,.fa-unit .fa-controls,.fa-unit .fa-buttons {
      display:flex;align-items:center;justify-content:space-between;gap:8px}
    .fa-unit .fa-heading {margin-bottom:5px}
    .fa-heading h3 {margin:0;color:#fff0d6;font:normal 21px/1.2 Georgia,serif}
    .fa-step,.fa-label,.fa-track>span:first-child,.fa-memory {font:500 11px/1.4 var(--fa-type);letter-spacing:.07em;text-transform:uppercase}
    .fa-step {flex:none;color:#b8caca}
    .fa-unit p {margin:0;text-wrap:pretty}
    .fa-screen {margin:14px 0 12px;border:1px solid #020a0b;border-radius:8px;padding:12px 14px;
      background:repeating-linear-gradient(#03101020 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 40%,#113437,#061718 90%);
      box-shadow:inset 0 2px 9px #0009,0 1px 0 #79949385}
    .fa-label {color:#b4d7cc}
    .fa-label strong {color:var(--fa-far);font-weight:600;letter-spacing:.16em}
    .fa-bank {height:29px;width:100%;display:block;margin:3px 0 6px}
    .fa-track {display:grid;grid-template-columns:52px minmax(0,1fr);align-items:center;color:var(--fa-far)}
    .fa-track.fa-near {color:var(--fa-near)}
    .fa-rail {display:flex;position:relative;min-width:0;border-left:1px solid #6f9e975e;
      background:linear-gradient(transparent calc(50% - .5px),#62847d59 50%,transparent calc(50% + 1px))}
    .fa-slot {flex:1;min-width:0;min-height:36px;display:grid;place-items:center;position:relative;
      border-right:1px solid #749d9859;background:linear-gradient(90deg,transparent 49%,#74b9a712 49% 51%,transparent 51%)}
    .fa-slot.fa-wait {background:#ffe3a810;box-shadow:inset 0 -2px #ffc171c4}
    .fa-slot.fa-wait:empty::after {content:'?';font:15px var(--fa-type);color:var(--fa-near)}
    .fa-pulse {display:inline-block;vertical-align:middle;border-radius:8px;width:9px;height:9px;flex:none;
      background:currentColor;box-shadow:0 0 8px currentColor}
    .fa-pulse.fa-long {width:min(60%,38px);height:7px}
    .fa-ghost .fa-pulse {background:#0e2728;border:1.5px dashed currentColor;box-shadow:none}
    .fa-slot.fa-adjusted {background:#80f8d512}
    .fa-slot.fa-adjusted::after {content:'↺';position:absolute;right:6%;top:3px;font:12px var(--fa-type)}
    .fa-memory {display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;color:#b3cbc7;
      margin-top:9px;padding-top:10px;border-top:1px dashed #6490887a}
    .fa-strip {display:inline-flex;align-items:center;gap:6px;color:var(--fa-far)}
    .fa-strip.fa-near {color:var(--fa-near)}
    .fa-strip .fa-pulse {width:6px;height:6px;box-shadow:0 0 4px #aafae447}
    .fa-strip .fa-long {width:16px;height:4px}
    .fa-unit .fa-instruction {color:#ffe1ad;font-weight:550;margin-bottom:10px}
    .fa-unit button {font:600 14px/1.2 var(--sans,sans-serif);cursor:pointer;min-height:44px;padding:8px 13px;
      color:#e7efec;border:1px solid #647580;border-radius:5px;background:#303e48;touch-action:manipulation}
    .fa-unit button:focus-visible {outline:2px solid #ffd397;outline-offset:3px}
    .fa-unit button:disabled {opacity:.48;cursor:default}
    .fa-unit button:not(:disabled):active {transform:translateY(1px)}
    .fa-unit .fa-buttons {gap:9px;margin-bottom:13px}
    .fa-buttons button {flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:9px;min-width:0;
      padding:7px 3px;border:1px solid #10161b;background:var(--grain,none),linear-gradient(#4c5c67,#34414b);
      box-shadow:inset 0 1px #cfdbdf70,0 3px #0e171c,0 4px #59667180}
    .fa-buttons button[aria-pressed=true] {border-color:var(--fa-near);color:#ffe3af;background:#473722}
    .fa-buttons .fa-pulse {color:var(--fa-near);box-shadow:none}
    .fa-buttons .fa-long {width:23px}
    .fa-buttons small {font:12px var(--fa-type);color:#c3d0d4}
    .fa-unit .fa-status {font:13px/1.45 var(--fa-type);color:#b8d5d0;margin:0 0 10px;min-height:1.45em}
    .fa-unit .fa-go {color:#251e14;background:linear-gradient(#ffce89,#eaa556);border-color:#ffcf8b;min-width:42%;margin-left:auto}
    .fa-unit .fa-help,.fa-unit .fa-again {background:#26353e;font-weight:500}
    .fa-unit .fa-clue {background:#101b22;border:1px solid #49606a;border-radius:5px;color:#dcebe6;
      font-size:14px;margin-top:12px;padding:10px 12px}
    @container (max-width:390px) {
      .fa-heading h3 {font-size:19px}
      .fa-unit .fa-screen {padding:10px 9px}
      .fa-unit .fa-track {grid-template-columns:45px minmax(0,1fr)}
      .fa-unit .fa-buttons {gap:6px}
      .fa-unit .fa-buttons button {gap:6px;font-size:13px}
      .fa-unit .fa-buttons small {display:none}
      .fa-unit .fa-controls button {font-size:13px;padding:7px 9px}
      .fa-unit .fa-memory {letter-spacing:.02em;gap:6px}
    }
    @media (prefers-reduced-motion:reduce) {
      .fa-unit button:not(:disabled):active {transform:none}
    }`;

  const pulse = bit => '<i class="fa-pulse fa-' + name(bit) + '" aria-hidden="true"></i>';
  const strip = (line, near = false) => '<span class="fa-strip' + (near ? ' fa-near' : '') +
    '" role="img" aria-label="' + words(line) + '">' + [...line].map(pulse).join('') + '</span>';

  // The beacon sits in a different hollow of the far bank on each receiver.
  function shore(seed) {
    const x = 292 + seed % 121;
    return `<svg class="fa-bank" aria-hidden="true" viewBox="0 0 460 32" preserveAspectRatio="none" fill="none">
      <path d="M0 22L37 19L62 13L88 16L126 11L143 17L158 18L174 24H240L258 20L293 18L322 12L341 16L365 14L395 9L414 12L460 4V25H0Z" fill="#32605a" opacity=".38"/>
      <path d="M0 24H460M8 28H98M128 27H185M283 30H354M366 27H450" stroke="#648f88" opacity=".6"/>
      <path d="M0 17H20V6H58V17H83V6H94V17H119V6H130V17H155" stroke="#bbd9cc" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
      <path d="M186 19H225L220 24H192ZM199 19V12H213V19M205 12V6" stroke="#8eb6ad"/>
      <g transform="translate(${x} 0)"><path d="M0 9V24M-10 21H10M-5 27H5M-2 30H3" stroke="#87dcc5"/>
        <circle class="fa-glow" cy="8" r="7.5" fill="#91ffcc" opacity=".14"/><circle cy="8" r="2.6" fill="#c6ffdd"/></g>
    </svg>`;
  }

  function mount(root, {call, seed, code, saved, onChange, onSolved, onTone}) {
    if (!bits(call, 4)) call = '0000';
    if (!bits(code, 5)) code = '00101';
    if (!Number.isInteger(seed) || seed < 0 || seed > 65535) seed = 0;
    const s = restore(saved, call + '-' + seed + '-' + code, code);
    const solution = answer(code);
    const unit = document.createElement('section');
    unit.className = 'fa-unit';
    unit.setAttribute('aria-label', 'Sable on the far bank');
    unit.innerHTML = `<style>${style}</style>
      <div class="fa-heading"><h3></h3><span class="fa-step"></span></div>
      <p class="fa-story"></p>
      <div class="fa-screen">
        <div class="fa-label"><strong>Sable</strong><span class="fa-timing"></span></div>
        ${shore(seed)}
        <div class="fa-lines"></div><div class="fa-memory"></div>
      </div>
      <p class="fa-instruction" aria-live="polite"></p>
      <div class="fa-buttons">
        <button type="button" class="fa-short-key" aria-keyshortcuts="0 .">${pulse('0')}Short<small aria-hidden="true">0</small></button>
        <button type="button" class="fa-long-key" aria-keyshortcuts="1 -">${pulse('1')}Long<small aria-hidden="true">1</small></button>
        <button type="button" class="fa-undo" aria-keyshortcuts="Backspace">Undo</button>
      </div>
      <p class="fa-status" role="status" aria-atomic="true"></p>
      <div class="fa-controls">
        <button type="button" class="fa-help" aria-keyshortcuts="H">Hint</button>
        <button type="button" class="fa-again" hidden>Watch again</button>
        <button type="button" class="fa-go"></button>
      </div>
      <p class="fa-clue" aria-live="polite"></p>`;
    root.replaceChildren(unit);
    const find = cls => unit.querySelector('.fa-' + cls);
    const keys = [find('short-key'), find('long-key')];
    const undo = find('undo'), help = find('help'), again = find('again'), go = find('go');
    const dialog = root.closest('dialog');
    const keyboard = dialog || unit;
    const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)') || {matches:true};
    let active = true, sent = false, previous = null, animations = [];

    function track(label, line, count, near, forecast = '') {
      const spoken = [];
      let cells = '';
      for (let i = 0; i < count; i++) {
        const bit = line[i] || forecast[i];
        const changed = line[i] && forecast[i] && line[i] !== forecast[i];
        const ghost = !line[i] && forecast[i] && near;
        const current = near && i === line.length;
        spoken.push((ghost ? 'predicted ' : changed ? 'revised ' : '') + (bit ? name(bit) : 'blank'));
        cells += '<span class="fa-slot' + (current ? ' fa-wait' : '') + (ghost ? ' fa-ghost' : '') +
          (changed ? ' fa-adjusted' : '') + '">' + (bit ? pulse(bit) : '') + '</span>';
      }
      return '<div class="fa-track' + (near ? ' fa-near' : '') + '"><span>' + label +
        '</span><span class="fa-rail" role="img" aria-label="' + spoken.join(', ') + '">' + cells + '</span></div>';
    }

    function stopTrace() {
      for (const a of animations) a.cancel();
      animations = [];
    }
    function trace(nodes, waits) {
      stopTrace();
      if (!active || quiet.matches || document.hidden) return;
      // Preserve the relative spacing when a whole phrase needs slowing down
      // or speeding up. A zero is a gap interrupted by closing or undoing.
      const gaps = waits.map(t => t || 420);
      const pace = Math.min(1100 / Math.max(1, ...gaps), 280 / Math.min(280, ...gaps));
      let delay = 0;
      nodes.forEach((node, i) => {
        if (typeof node.animate !== 'function') return;
        const long = node.classList.contains('fa-long') || node.querySelector('.fa-long');
        const timing = {delay, duration:long ? 265 : 150};
        const frames = node.classList.contains('fa-pulse') ? [
          {boxShadow:'0 0 0 3px #d4ffed,0 0 12px #80f5d4'}, {boxShadow:'0 0 4px #aafae447'}
        ] : [
          {backgroundColor:'#90ffde4d', boxShadow:'inset 0 0 12px #80f5d477'},
          {backgroundColor:'#90ffde00', boxShadow:'inset 0 0 0 #80f5d400'}
        ];
        animations.push(node.animate(frames, timing));
        animations.push(find('glow').animate([{opacity:.95}, {opacity:.14}], timing));
        if (i < gaps.length) delay += Math.max(280, Math.round(gaps[i] * pace));
      });
    }
    function recall() {
      trace(unit.querySelectorAll('.fa-track:first-child .fa-slot'), s.gaps);
    }

    function clue() {
      if (!s.hint) return '';
      if (s.stage === 0) return [
        'Each tap gets its own answer. Time between taps is yours to choose.',
        'Try both keys. Compare the length of your tap with the one directly below.',
        'Any three work. Try short, long, short. Then choose “Wait for Sable”.'
      ][s.hint - 1];
      if (s.stage === 1) return [
        'The outlines show her guesses. Change a tap and watch her reconsider the next one.',
        'Change just one length. If you played all three the same way again, undo the last one.',
        'One way to surprise Sable is to play ' + words(s.first.slice(0, 2) + other(s.first[2])) + '.'
      ][s.hint - 1];
      return [
        'Compare the little strips marked You and Sable. What did she put under each of your taps?',
        'Each pair needs one short and one long. Keep the order, changing the length of each pulse.',
        'Play ' + words(solution) + ' and choose “Answer Sable”.'
      ][s.hint - 1];
    }

    function render(message = '', entering = false) {
      const stage = s.stage, line = s[fields[stage]], full = line.length === sizes[stage];
      const repeated = stage === 1 && line === s.first;
      if (entering) {
        unit.querySelector('h3').textContent = titles[stage];
        find('step').textContent = '0' + (stage + 1) + ' / 04';
        find('story').textContent = [
          'One long, two short. Under the ferry bell, a third voice. Sable has only the gaps between pulses to speak in.',
          'You lift your hand. Three answers light up anyway. The outlines show what Sable thinks you’ll play.',
          'Sable tries your new rhythm once. Then she slips ahead and sends the five pulses you intercepted.',
          (s.reply.startsWith(call) ? 'Your call is back, with one extra tap. ' : '') +
          'The ferry rings to leave. Sable keeps it waiting. Her lamp blinks your first three taps again' +
          (s.gaps.includes(0) ? '.' : ', pauses and all.')
        ][stage];
        find('instruction').textContent = [
          'Tap any three pulses. Watch what fits under each.',
          'Play three again. Change at least one length.',
          'Take Sable’s part. Fill all five gaps, left to right.',
          'Choose freely. Send one short or long tap for the lamp.'
        ][stage];
      }
      const revised = stage === 2 || (stage === 1 && s.later.length > 0);
      const gaps = revised ? s.later : s.gaps;
      find('timing').textContent = gaps.length ? (revised ? 'New' : 'First') + (gaps.length === 1 ? ' gap · ' : ' gaps · ') +
        gaps.map(t => t || '–').join(' / ') + ' ms' : 'Far bank · III';
      let rows, memory;
      if (stage < 2) {
        const guess = stage === 1 ? predict(s.first, line) : '';
        rows = track('You', line, 3, true, guess) + track('Sable', answer(line), 3, false, answer(guess));
        memory = stage === 0 ? 'Your call ' + strip(call, true) : 'First ' + strip(s.first, true) + ' → Sable ' + strip(answer(s.first));
      } else if (stage === 2) {
        rows = track('Sable', code, 5, false) + track('You', line, 5, true);
        memory = 'You ' + strip(s.second, true) + ' → Sable ' + strip(answer(s.second));
      } else {
        rows = track('Sable', s.first, 3, false) + track('Lamp', line, 1, true);
        memory = 'First ' + strip(s.first, true) + ' · Later ' + strip(s.second, true);
      }
      find('lines').innerHTML = rows;
      find('memory').innerHTML = memory;
      keys.forEach((key, index) => {
        key.disabled = sent || (stage < 3 && full);
        if (stage === 3) key.setAttribute('aria-pressed', String(line === String(index)));
        else key.removeAttribute('aria-pressed');
      });
      undo.disabled = sent || !line;
      help.hidden = stage === 3;
      again.hidden = stage !== 3 || quiet.matches || sent;
      help.textContent = ['Hint', 'More help', 'Show me', 'Hide hint'][s.hint];
      go.disabled = sent || !full || repeated;
      go.textContent = ['Wait for Sable', 'Give Sable the lead', 'Answer Sable',
        sent ? 'Sent' : line ? 'Send ' + name(line) + ' tap' : 'Light the lamp'][stage];
      const hint = find('clue'), text = clue();
      hint.hidden = !s.hint;
      if (hint.textContent !== text) hint.textContent = text;
      const progress = line.length + ' / ' + sizes[stage] + ' · ';
      let feedback = [
        'The far bank is listening.',
        'Sable is ready for ' + words(s.first) + '.',
        'Sable plays ' + words(code) + '.',
        line ? 'You chose ' + name(line) + '. You can still change it.' : 'The key is free. No pattern to match.'
      ][stage];
      if (repeated) feedback = 'Exactly as expected. Undo once and try ' + name(other(s.first[2])) + '.';
      else if (message) feedback = message;
      else if (line && stage < 3) feedback = 'You played ' + words(line) + '.';
      find('status').textContent = (stage < 3 ? progress : '') + feedback;
      if (entering && stage === 1) trace(unit.querySelectorAll('.fa-track:last-child .fa-slot'), s.gaps);
      if (entering && stage === 2) trace(unit.querySelectorAll('.fa-memory .fa-strip:last-child .fa-pulse'), s.later);
      if (entering && stage === 3) recall();
    }

    function update(message, entering = false) {
      render(message, entering);
      onChange?.({...s, gaps:[...s.gaps], later:[...s.later]});
    }
    function edit(bit) {
      const stage = s.stage, field = fields[stage], line = s[field];
      if (bit === 'undo' ? !line : stage < 3 && line.length >= sizes[stage]) return;
      stopTrace();
      const waits = stage === 0 ? s.gaps : s.later;
      if (bit === 'undo') {
        s[field] = line.slice(0, -1);
        if (stage < 2) waits.pop();
        previous = null;
        update('Lifted the last tap.' + (s[field] ? ' You kept ' + words(s[field]) + '.' : ''));
        return;
      }
      onTone?.(bit,stage<2?other(bit):undefined);
      if (stage === 3 && bit === line) return;
      if (stage < 2) {
        const now = performance.now();
        if (line) waits.push(previous === null ? 0 : Math.max(1, Math.min(60000, Math.round(now - previous))));
        previous = now;
      }
      s[field] = stage === 3 ? bit : line + bit;
      let note = '';
      if (stage === 0) note = 'You tap ' + name(bit) + '. Sable answers ' + name(other(bit)) + '.';
      if (stage === 1) {
        const guess = predict(s.first, line)[line.length];
        const next = predict(s.first, s.second)[s.second.length];
        if (bit === guess) note = 'She knew you’d tap ' + name(bit) + '.';
        else note = 'She expected ' + name(guess) + '. ' + (next ?
          'Her next guess changes to ' + name(next) + '.' : 'She changes her answer to ' + name(other(bit)) + '.');
      }
      update(note);
      if (stage < 2) trace([find('lines').lastElementChild.querySelectorAll('.fa-slot')[line.length]], []);
    }
    function advance() {
      if (go.disabled) return;
      if (s.stage === 3) {
        sent = true;
        stopTrace();
        render('One ' + name(s.lamp) + ' tap sent.');
        onSolved?.(s.lamp);
        return;
      }
      if (s.stage === 2 && s.reply !== solution) {
        const at = [...s.reply].findIndex((bit, i) => bit !== solution[i]);
        const cause = code[at] === '0' ? 'Two shorts leave a space.' : 'Two longs overlap.';
        s.reply = s.reply.slice(0, at);
        update(cause + ' Try again from pulse ' + (at + 1) + '.');
        return;
      }
      s.stage++;
      s.hint = 0;
      previous = null;
      update('', true);
    }
    function act(command) {
      if (!active || sent || document.hidden || !unit.isConnected || (dialog && !dialog.open)) return;
      const focused = document.activeElement;
      if (command === 'go') advance();
      else if (command === 'again') recall();
      else if (command === 'help') {
        if (s.stage === 3) return;
        s.hint = (s.hint + 1) % 4;
        update();
      } else edit(command);
      if (!active || sent || !unit.isConnected) return;
      if (focused && unit.contains(focused) && (focused.disabled || focused.hidden)) {
        const next = keys[0].disabled ? (go.disabled ? undo : go) : keys[0];
        next.focus();
      }
    }
    function keydown(event) {
      if (!active || sent || !unit.isConnected || document.hidden || event.defaultPrevented ||
          event.ctrlKey || event.metaKey || event.altKey || event.isComposing ||
          event.target.closest('input,textarea,select,[contenteditable]')) return;
      const key = event.key.toLowerCase();
      if (event.repeat && (key === 'enter' || key === ' ') && unit.contains(event.target)) {
        event.preventDefault();
        return;
      }
      const command = key === '.' || key === '0' ? '0' : key === '-' || key === '1' ? '1' :
        key === 'backspace' ? 'undo' : key === 'h' ? 'help' : '';
      if (!command || (command === 'help' && help.hidden)) return;
      event.preventDefault();
      if (event.repeat) return;
      const [button] = buttons.find(([, action]) => action === command);
      if (button.disabled) return;
      button.focus();
      act(command);
    }
    function visibility() {
      previous = null;
      for (const a of animations) {
        if (document.hidden && a.playState === 'running') a.pause();
        else if (!document.hidden && a.playState === 'paused') a.play();
      }
    }
    function motion() {
      stopTrace();
      again.hidden = s.stage !== 3 || quiet.matches || sent;
    }
    const buttons = [[keys[0], '0'], [keys[1], '1'], [undo, 'undo'], [help, 'help'], [again, 'again'], [go, 'go']];
    for (const [button, command] of buttons) button.onclick = () => act(command);
    keyboard.addEventListener('keydown', keydown);
    document.addEventListener('visibilitychange', visibility);
    quiet.addEventListener?.('change', motion);
    render('', true);
    return () => {
      if (!active) return;
      active = false;
      stopTrace();
      keyboard.removeEventListener('keydown', keydown);
      document.removeEventListener('visibilitychange', visibility);
      quiet.removeEventListener?.('change', motion);
      for (const [button] of buttons) button.onclick = null;
      unit.remove();
    };
  }
  return {mount};
})();

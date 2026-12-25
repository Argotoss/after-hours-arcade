'use strict';

const FarPatch = (() => {
  const beats = [0, 1, 2, 3];
  const slots = [1, 2, 3, 4, 5, 6, 7, 8];
  const wind = (slot, n) => 1 + (slot - 1 + n) % 8;
  const opposite = slot => wind(slot, 4);
  const voice = bit => bit === '0' ? 'Visitor' : 'Sable';
  const sound = bit => bit === '0' ? 'short' : 'long';

  function cutTape(seed, call, mark) {
    // The two pickups share one axle. Modulo four, each of these cam
    // patterns visits all four pairs once, even when the pilot flips the axle.
    const cams = [[1, 2, 3], [2, 3, 2], [2, 1, 2], [3, 2, 1]];
    const home = 1 + (seed & 7);
    const throws = [1 + (seed >> 3) % 3, ...cams[((seed >> 7) ^ (seed >> 13)) & 3]];
    const from = (i, previous) => call[i] === '0' ? previous : opposite(previous);
    const visitor = '010' + mark;
    const sable = '100' + (mark === '0' ? '1' : '0');
    const tape = [];
    let last = home;
    for (const i of beats) {
      last = wind(from(i, last), throws[i]);
      tape[last] = visitor[i];
      tape[opposite(last)] = sable[i];
    }
    return {home, throws, from, tape};
  }

  // A frame holds four Visitor jack numbers (0 = open), active beat and hint.
  // Never deserialize a completion flag, tape data or any markup.
  const blank = '000000';
  function validFrame(frame) {
    if (typeof frame !== 'string' || frame.length !== 6 || !/^[0-8]{4}[0-3]{2}$/.test(frame)) return false;
    const used = [...frame.slice(0, 4)].filter(n => n !== '0').map(n => Number(n) % 4);
    return new Set(used).size === used.length;
  }

  function mount(root, {call, seed, mark, saved, onChange, onSolved, onTone}) {
    if (typeof call !== 'string' || call.length !== 4 || !/^[01]{4}$/.test(call)) call = '0000';
    if (!Number.isInteger(seed) || seed < 0 || seed > 65535) seed = 0;
    mark = mark === '1' ? '1' : '0';
    const {home, throws, from, tape} = cutTape(seed, call, mark);
    const key = '1/' + seed + '/' + call + '/' + mark;
    const resume = saved && typeof saved === 'object' && !Array.isArray(saved) &&
      saved.key === key && validFrame(saved.frame);
    const history = resume && Array.isArray(saved.undo) ? saved.undo.slice(-24).filter(validFrame) : [];
    let route, active, hint;
    let closed = false, sealed = false;
    const frame = () => route.join('') + active + hint;
    function restore(value) {
      route = [...value.slice(0, 4)].map(Number);
      active = Number(value[4]);
      hint = Number(value[5]);
    }
    restore(resume ? saved.frame : blank);

    const start = i => {
      const previous = i ? route[i - 1] : home;
      return previous ? from(i, previous) : 0;
    };
    const inTime = i => !!start(i) && route[i] === wind(start(i), throws[i]);
    const gap = () => beats.find(i => !inTime(i));
    const owner = n => route.findIndex(slot => slot && slot % 4 === n % 4);
    // Keep an accidental tap on the starting head from unthreading earlier beats.
    // A speculative connection farther down the chain can always be reclaimed.
    const reserved = (i, next = gap()) => i >= 0 && i !== active && i < (next ?? beats.length);
    const pulse = bit => '<i aria-hidden="true" class="fx-pulse" data-bit="' + bit + '"></i>';
    const port = () => '<i aria-hidden="true" class="fx-port"></i>';
    const line = name => '<div class="fx-line" role="group"><span aria-hidden="true">' + name + '</span>' +
      beats.map(() => '<span class="fx-reading" aria-hidden="true"></span>').join('') + '</div>';

    const board = root.ownerDocument.createElement('section');
    board.className = 'fx-patch';
    board.setAttribute('aria-label', 'Twin pickup patch bay');
    board.innerHTML = `
      <style>${css}</style>
      <div class="fx-guide">
        <div class="fx-legend">
          <b>Your call</b>
          <span class="fx-v">${pulse('0')}<span class="fx-sr">Dot</span> from Visitor</span>
          <span class="fx-s">${pulse('1')}<span class="fx-sr">Bar</span> from Sable</span>
        </div>
        Start at <b>Home</b>, then use the previous pair. Your call picks which head to count from.
        Count right by the lead’s <b>+</b> number, wrapping from 8 to 1.
        Tap where you land for <b class="fx-v">Visitor</b>. <b class="fx-s">Sable</b> plugs in four slots ahead.
      </div>
      <div class="fx-case">
        <div class="fx-plate">
          <span>Home <b class="fx-v"><span class="fx-sr">Visitor</span><span aria-hidden="true">V</span> ${home}</b> <b class="fx-s"><span class="fx-sr">Sable</span><span aria-hidden="true">S</span> ${opposite(home)}</b></span>
          <i class="fx-grille" aria-hidden="true"></i>
          <span class="fx-count"></span>
        </div>
        <div class="fx-bank">
          <div class="fx-strip" role="group" aria-label="Tape loop. Pick the Visitor slot for the selected lead.">
            ${slots.map(n => `<button type="button" class="fx-slot" data-slot="${n}">
              <span class="fx-film">${pulse(tape[n])}<b>${n}</b></span>${port()}
            </button>`).join('')}
          </div>
          <div class="fx-well" aria-hidden="true">
            <span class="fx-stamp">
              <svg viewBox="0 0 54 28" width="48" height="25" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="14" cy="14" r="12"/><circle cx="40" cy="14" r="12"/>
                <path d="M14 2h26M14 26h26M14 9v-4m-4 12-4 2m12-2 4 2M40 19v4m-4-12-4-2m12 2 4-2" stroke-linecap="round"/>
                <circle cx="14" cy="14" r="2"/><circle cx="40" cy="14" r="2"/>
              </svg>
              Twin pickup
            </span>
            <svg class="fx-cords" viewBox="0 0 800 100" preserveAspectRatio="none"></svg>
          </div>
          <div class="fx-beats" role="group" aria-label="Four leads in the rhythm of your call. Select a beat to rewire it.">
            ${beats.map(i => `<button class="fx-beat" type="button" data-beat="${i}">
              <span class="fx-pair">${port()}${port()}</span>
              <span class="fx-tag"><span class="fx-index"><b>${i + 1}</b><i></i></span>
              <span class="fx-cam"><span class="${call[i] === '0' ? 'fx-v' : 'fx-s'}">${pulse(call[i])}</span><b>+${throws[i]}</b></span></span>
            </button>`).join('')}
          </div>
        </div>
        <div class="fx-scope">${line('Visitor')}${line('Sable')}</div>
      </div>
      <div class="fx-notice" role="status" aria-atomic="true">
        <div class="fx-status"></div><div class="fx-advice"></div><span class="fx-sr fx-announce"></span>
      </div>
      <div class="fx-tools">
        <button type="button" data-fx="hint">Hint</button>
        <button type="button" data-fx="undo">Undo</button>
        <button type="button" data-fx="reset">Reset</button>
        <button type="button" class="fx-lock" data-fx="lock">Lock heads</button>
      </div>`;
    root.replaceChildren(board);

    const one = selector => board.querySelector(selector);
    const all = selector => [...board.querySelectorAll(selector)];
    const jacks = all('.fx-slot'), leads = all('.fx-beat'), lines = all('.fx-line');
    const message = one('.fx-status'), advice = one('.fx-advice');
    const tool = name => one('[data-fx="' + name + '"]');

    function clue(i) {
      const n = start(i), count = throws[i], landing = wind(n, count);
      const path = Array.from({length:count}, (_, k) => wind(n, k + 1));
      const other = owner(landing);
      if (hint === 1) return 'Beat ' + (i + 1) + ' has a ' + (call[i] === '0' ? 'dot' : 'bar') +
        '. Look at ' + voice(call[i]) + ' on ' + (i ? 'beat ' + i : 'the Home plate') + '. Count the next slot as one.';
      if (hint === 2) return 'Start at ' + voice(call[i]) + ' ' + n + '. Take ' + count +
        (count === 1 ? ' step' : ' steps') + ' to the right. After slot 8, the next step lands on 1.';
      return (other >= 0 && other !== i ? 'Lead ' + (other + 1) + ' will let go of this pair. ' : '') +
        'Beat ' + (i + 1) + ' winds ' + n + ' → ' + path.join(' → ') +
        '. Tap slot ' + landing + ' for Visitor. Sable gets ' + opposite(landing) + '.';
    }

    function guidance(i) {
      if (!start(i)) return 'Patch beat ' + i + ' first to give this lead a starting slot.';
      const label = 'Beat ' + (i + 1) + ' · ';
      if (!route[i]) {
        if (!i) return label + 'Count +' + throws[i] + ' from ' + voice(call[i]) + ' at ' + start(i) + '. Tap a tape slot.';
        return label + (call[i] === '0' ? 'Dot' : 'Bar') + ' pilot. Count +' + throws[i] + ' from the matching head on beat ' + i + '.';
      }
      if (inTime(i)) return label + 'In time. Tap another slot to rewire, or this Visitor slot to unplug.';
      const actual = (route[i] - start(i) + 8) % 8;
      if (actual === throws[i] + 4) return label + 'The heads are reversed. Tap the other end of this pair.';
      return label + 'This lead winds +' + actual + ' from ' + voice(call[i]) + ' at ' + start(i) +
        '. It needs +' + throws[i] + '. Try another slot.';
    }

    function paint(note = '', announcement = '') {
      const next = gap();
      const ready = next === undefined;
      one('.fx-count').textContent = beats.filter(inTime).length + ' / 4 in time';
      board.classList.toggle('fx-ready', ready);
      const cords = [];
      jacks.forEach((jack, k) => {
        const n = k + 1, at = owner(n);
        const side = at < 0 ? '' : route[at] === n ? 'V' : 'S';
        const plug = jack.querySelector('.fx-port');
        plug.dataset.side = side;
        plug.textContent = side;
        const origin = !ready && (active === 0 || hint > 0) && n === start(active);
        const taken = reserved(at, next);
        jack.classList.toggle('fx-free', !taken && route[active] !== n);
        jack.classList.toggle('fx-origin', origin);
        jack.classList.toggle('fx-target', !ready && hint === 3 && n === wind(start(next), throws[next]));
        jack.classList.toggle('fx-hot', at === active);
        jack.setAttribute('aria-label', 'Slot ' + n + ', ' + sound(tape[n]) +
          (origin ? ', count from here' : '') +
          (side ? ', ' + (side === 'V' ? 'Visitor' : 'Sable') + ' on beat ' + (at + 1) : ', open') +
          (taken ? '. Select beat ' + (at + 1) + ' to rewire' :
            route[active] === n ? '. Unplug this pair' : '. Patch with slot ' + opposite(n) + ' to beat ' + (active + 1)));
      });
      leads.forEach((lead, i) => {
        const n = route[i];
        const state = !n ? 'open' : !start(i) ? 'waiting' : inTime(i) ? 'in time' : 'off time';
        lead.dataset.timing = state;
        lead.setAttribute('aria-pressed', String(i === active));
        lead.setAttribute('aria-label', 'Beat ' + (i + 1) + ', ' + sound(call[i]) + ' pilot. Wind ' +
          throws[i] + ' from ' + voice(call[i]) + (n ? '. Visitor ' + n + ', Sable ' + opposite(n) : '') + '. ' + state);
        lead.querySelector('.fx-index i').textContent = state === 'in time' ? '✓' : state === 'off time' ? '!' : '·';
        lead.querySelectorAll('.fx-port').forEach((port, side) => {
          port.dataset.side = n ? side ? 'S' : 'V' : '';
          if (n) {
            const cord = wire(side ? opposite(n) : n, i, side, i === active);
            if (i === active) cords.push(cord);
            else cords.unshift(cord);
          }
        });
      });
      one('.fx-stamp').hidden = !!cords.length;
      one('.fx-cords').innerHTML = cords.join('');
      lines.forEach((row, side) => {
        const readings = route.map(n => n && side ? opposite(n) : n);
        row.setAttribute('aria-label', (side ? 'Sable' : 'Visitor') + ', ' +
          readings.map(n => n ? 'slot ' + n + ' ' + sound(tape[n]) : 'blank').join(', '));
        row.querySelectorAll('.fx-reading').forEach((cell, i) => {
          const n = readings[i];
          cell.classList.toggle('fx-empty', !n);
          cell.innerHTML = n ? '<b>#' + n + '</b>' + pulse(tape[n]) : '·';
          cell.classList.toggle('fx-hot', i === active);
        });
      });
      message.textContent = sealed ? 'Heads locked.' : ready ? 'All four leads are in time. Lock heads to recover both lines.' :
        note + guidance(active);
      advice.textContent = !ready && hint ? clue(next) : '';
      one('.fx-announce').textContent = announcement;
      tool('hint').textContent = ['Hint', 'More help', 'Show step', 'Hide hint'][hint];
      tool('hint').disabled = ready;
      tool('undo').disabled = !history.length;
      tool('reset').disabled = frame() === blank;
      tool('lock').disabled = !ready;
      if (sealed) all('button').forEach(b => b.disabled = true);
    }

    function click(event) {
      const b = event.target.closest('button');
      if (closed || sealed || !b || b.disabled || board.ownerDocument.hidden) return;
      const before = frame();
      let note = '', tone, announcement;
      if (b.dataset.slot) {
        const n = Number(b.dataset.slot);
        const other = owner(n);
        if (reserved(other)) {
          message.textContent = n === start(active) ?
            'Count from slot ' + n + ' without lifting it. The next slot is step one.' :
            'That pair is in time on beat ' + (other + 1) + '. Pick another pair or select that beat to rewire it.';
          one('.fx-announce').textContent = '';
          return;
        }
        if (route[active] === n) {
          route[active] = 0;
          note = 'Pair lifted. ';
        } else {
          if (other >= 0 && other !== active) {
            route[other] = 0;
            note = 'Moved the pair from beat ' + (other + 1) + '. ';
          }
          route[active] = n;
          tone = tape[n];
          announcement = 'Visitor ' + n + ', ' + sound(tone) + '. Sable ' + opposite(n) +
            ', ' + sound(tape[opposite(n)]) + '.';
          if (inTime(active)) {
            note += 'Beat ' + (active + 1) + ' in time. ';
            active = gap() ?? active;
          }
        }
        hint = 0;
      } else if (b.dataset.beat !== undefined) {
        active = Number(b.dataset.beat);
        hint = 0;
        tone = call[active];
      } else if (b.dataset.fx === 'undo') {
        if (!history.length) return;
        restore(history.pop());
      } else if (b.dataset.fx === 'reset') {
        restore(blank);
      } else if (b.dataset.fx === 'hint') {
        if (gap() === undefined) return;
        active = gap();
        hint = (hint + 1) % 4;
      } else if (b.dataset.fx === 'lock') {
        if (gap() !== undefined) return;
        sealed = true;
        paint();
        onSolved?.();
        return;
      }
      if (tone !== undefined) onTone?.(tone);
      if (frame() === before && b.dataset.fx !== 'undo') {
        paint();
        return;
      }
      if (b.dataset.slot || b.dataset.fx === 'reset') {
        history.push(before);
        if (history.length > 24) history.shift();
      }
      paint(note, announcement);
      if (b.disabled && event.detail === 0) leads[active].focus();
      onChange?.({key, frame:frame(), undo:history.slice()});
    }

    function keys(event) {
      if (closed || sealed || board.ownerDocument.hidden || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        return;
      }
      const row = jacks.includes(event.target) ? jacks : leads.includes(event.target) ? leads : null;
      if (!row) return;
      const index = row.indexOf(event.target);
      let target;
      if (event.key === 'ArrowLeft') target = (index + row.length - 1) % row.length;
      else if (event.key === 'ArrowRight') target = (index + 1) % row.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = row.length - 1;
      else return;
      event.preventDefault();
      row[target].focus();
    }
    board.addEventListener('keydown', keys);
    board.addEventListener('click', click);
    paint();
    return () => {
      closed = true;
      board.removeEventListener('click', click);
      board.removeEventListener('keydown', keys);
      board.remove();
    };
  }

  function wire(slot, beat, side, hot) {
    const x = (slot - .5) * 100, end = (beat * 2 + side + .5) * 100;
    const sag = ((beat * 5 + side * 4) % 8 - 3.5) * 6;
    const bow = x === end ? (side ? 14 : -14) : 0;
    const path = 'M' + x + ' 0V13 C' + (x + bow) + ' ' + (49 + sag) +
      ' ' + (end + bow) + ' ' + (51 + sag) + ' ' + end + ' 87V100';
    return `<g class="fx-wire${hot ? ' fx-hot' : ''}" data-side="${side ? 'S' : 'V'}">
      <path d="${path}"/><path d="${path}"/><path d="${path}"/><path d="${path}"/></g>`;
  }

  // Light the return jack before committing a plug. Touch uses the same
  // paired connection in a single press, with no drag or hover requirement.
  const twins = state => slots.map(n =>
    `.fx-strip:has(.fx-free[data-slot="${n}"]:${state}) [data-slot="${opposite(n)}"] .fx-port`
  ).join(',');

  const css = `
    .fx-patch {
      --fx-mono:var(--mono,ui-monospace,monospace);
      --fx-v:#8fead6;--fx-s:#ffc47d;--fx-ink:#e7e8df;
      font:14px/1.45 var(--sans,Arial,sans-serif);color:var(--fx-ink);
      max-width:590px;margin:auto;container-type:inline-size;text-align:left;
    }
    .fx-patch *,.fx-patch *::before,.fx-patch *::after {box-sizing:border-box}
    .fx-patch button {
      font:inherit;color:inherit;cursor:pointer;min-width:0;margin:0;padding:0;
      border:0;background:transparent;touch-action:manipulation;user-select:none;
      -webkit-tap-highlight-color:transparent;position:relative;
    }
    .fx-patch button:disabled {opacity:.55;cursor:default}
    .fx-patch button:not(:disabled):hover {filter:none}
    .fx-patch button:focus-visible {outline:2px solid #fff3bd;outline-offset:2px;border-radius:4px;z-index:4}
    .fx-patch [hidden] {display:none!important}
    .fx-sr {position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
    .fx-v,.fx-port[data-side="V"],.fx-wire[data-side="V"],.fx-line:first-child {--fx-wire:var(--fx-v);color:var(--fx-wire)}
    .fx-s,.fx-port[data-side="S"],.fx-wire[data-side="S"],.fx-line:last-child {--fx-wire:var(--fx-s);color:var(--fx-wire)}
    .fx-guide {text-wrap:pretty;color:#dce4e3}
    .fx-guide b {font-weight:600}
    .fx-legend,.fx-legend span,.fx-plate,.fx-plate>span,.fx-stamp,.fx-index,.fx-cam,.fx-cam span,.fx-reading {
      display:flex;align-items:center;
    }
    .fx-legend {gap:clamp(8px,3cqi,16px);flex-wrap:wrap;margin-bottom:6px;line-height:1.35}
    .fx-legend b {font:600 11px var(--fx-mono);text-transform:uppercase;letter-spacing:.08em;color:#e5e2ce}
    .fx-legend>span {gap:6px;font-size:13px;font-weight:500;white-space:nowrap}
    .fx-pulse {width:8px;height:8px;border-radius:9px;display:inline-block;background:currentColor;flex:none}
    .fx-pulse[data-bit="1"] {width:18px;height:6px}
    .fx-case {
      padding:0 clamp(8px,2.4cqi,15px) clamp(10px,2.6cqi,15px);border:1px solid #0c151b;
      border-radius:10px;margin:12px 0 10px;isolation:isolate;
      background:var(--grain,none),linear-gradient(112deg,#eef8ff09,#05101d0d 61%,#bbd4dc08),
        linear-gradient(#43535f,#26353f 20%,#1d2932 62%,#34424c 86%,#25333c);
      box-shadow:inset 0 2px 1px #dae6eb53,inset 0 -2px 2px #081016,
        inset 2px 0 1px #afc4cf28,inset -2px 0 1px #050b134d,
        0 2px 4px #03080bbb,0 0 0 1px #65758044;
    }
    .fx-plate {
      height:38px;justify-content:space-between;font:600 11px/1 var(--fx-mono);
      letter-spacing:.06em;text-transform:uppercase;text-shadow:0 1px 2px #0f1721;
      color:#e7e7de;gap:7px;white-space:nowrap;
    }
    .fx-plate::before,.fx-plate::after {
      content:"";width:9px;height:9px;flex-shrink:0;border-radius:50%;
      background:linear-gradient(132deg,transparent 37%,#101924 41% 55%,#c9cabe 56%,transparent 64%),
        radial-gradient(circle at 34% 24%,#afbabd,#48535a 54%,#12191f 90%);
      box-shadow:0 1px 1px #b4c6cf88,0 -1px 2px #080f16,0 0 0 1px #162029;
    }
    .fx-plate::after {transform:rotate(80deg)}
    .fx-plate>span {gap:8px}
    .fx-plate b {letter-spacing:.02em}
    .fx-grille {flex:1;max-width:65px;height:11px;opacity:.85;transform:skew(-14deg);background:repeating-linear-gradient(90deg,#121c23 0 3px,#657381 3px 4px,transparent 4px 6px)}
    .fx-ready .fx-count {color:var(--fx-v);text-shadow:0 0 9px #88ffdd70}
    .fx-bank {position:relative}
    .fx-strip,.fx-beats,.fx-pair,.fx-line {display:grid;grid-template-columns:repeat(8,minmax(0,1fr))}
    .fx-strip {
      border-radius:4px;
      background:linear-gradient(#121a21 0 47px,#65737c 48px,#26333b 49px,transparent 51px);
      box-shadow:0 -1px 2px #0b1118;
    }
    .fx-strip .fx-slot,.fx-beats .fx-beat {
      display:grid;grid-template-columns:minmax(0,1fr);
      justify-items:center;align-items:center;gap:0;line-height:1;
    }
    .fx-film {
      width:100%;height:47px;position:relative;color:#302d24;
      display:grid;grid-template-rows:15px 17px;align-content:center;place-items:center;
      font:700 14px/1 var(--fx-mono);text-shadow:0 1px #fff5;
      background:var(--grain,none),linear-gradient(90deg,#3a261c33,transparent 6%,transparent 96%,#3e2d2452),
        linear-gradient(#9c896a,#e7d8b8 16%,#eee2c9 52%,#e0ceaa 85%,#a59170);
      box-shadow:inset 0 1px 2px #392b2280,inset 0 -1px 2px #200f0855;
    }
    .fx-film::before,.fx-film::after {
      position:absolute;content:"";height:4px;left:2px;right:2px;top:3px;
      background:radial-gradient(ellipse 2.2px 1.8px,#332c21 40%,#695a47 80%,transparent) center/25% 100% repeat-x;
    }
    .fx-film::after {top:auto;bottom:3px}
    .fx-slot:first-child .fx-film {border-radius:4px 0 0 4px}
    .fx-slot:last-child .fx-film {border-radius:0 4px 4px 0}
    .fx-slot .fx-pulse {box-shadow:0 1px #fff4}
    .fx-origin::before {
      position:absolute;content:"";z-index:1;top:-6px;left:50%;transform:translateX(-50%);width:13px;height:11px;
      background:#ffb65f;clip-path:polygon(0 0,100% 0,100% 37%,50% 100%,0 37%);
    }
    .fx-origin .fx-film {box-shadow:inset 0 0 0 2px #ae6124,inset 0 2px 4px #6425026b}
    .fx-target .fx-film {background:#9df2d9;color:#093b37;box-shadow:inset 0 0 0 2px #267e71,0 0 10px #85f1ce7a}
    .fx-target .fx-film b {text-decoration:underline;text-underline-offset:2px}
    .fx-port {
      --fx-core:radial-gradient(circle closest-side,#020609 0 34%,#141c20 42%,#6e746d 49%,#1c2429 53% 59%,transparent 65%);
      height:24px;width:24px;position:relative;z-index:2;place-self:center;
      display:grid;place-items:center;border-radius:50%;font:700 10px/1 var(--fx-mono);
      background:var(--fx-core),conic-gradient(from 25deg,#f3deb3,#997449 14%,#d1b070 30%,#715d43 49%,#ad996f 61%,#eddfb4 79%,#8c704a 91%,#dfc99e);
      box-shadow:0 0 0 1px #0e1418,0 2px 2px #070d11,0 -1px 2px #04090d,0 3px 1px #71818b73;
    }
    .fx-slot .fx-port {margin-top:7px}
    .fx-port[data-side]:not([data-side=""]) {
      --fx-core:radial-gradient(circle closest-side,#0c2026 0 47%,#091014 49%,var(--fx-wire) 53% 66%,#16242b 71% 75%,transparent 79%);
      text-shadow:0 0 5px currentColor;
    }
    .fx-hot .fx-port,.fx-beat[aria-pressed=true] .fx-port {
      box-shadow:0 0 0 1px #101a21,0 1px 0 2px #e6dba450,0 2px 2px #04080e;
    }
    .fx-well {height:clamp(53px,14cqi,79px);position:relative;display:grid;place-items:center}
    .fx-well::before {
      position:absolute;content:"";inset:5px 0;border-radius:4px;
      background:linear-gradient(90deg,#0e181e66,transparent 15% 85%,#0e181e66),
        repeating-linear-gradient(90deg,#ffffff06 0 1px,transparent 1px 8px),
        linear-gradient(#15212855,#34454c22);
      box-shadow:inset 0 1px 2px #0f15195e,0 1px #74899023;
    }
    .fx-stamp {
      justify-content:center;gap:9px;position:relative;color:#9eaaa5;
      font:500 10px/1 var(--fx-mono);text-transform:uppercase;letter-spacing:.19em;
      text-shadow:0 1px 1px #05090b;
    }
    .fx-stamp::before,.fx-stamp::after {content:"";height:1px;width:clamp(22px,11cqi,65px);background:#8c9f994c;box-shadow:0 1px #0c1318}
    .fx-cords {width:100%;height:calc(100% + 24px);position:absolute;top:-12px;left:0;pointer-events:none;z-index:1}
    .fx-wire path {stroke:#05090c8f;stroke-width:9;vector-effect:non-scaling-stroke;fill:none;stroke-linecap:round}
    .fx-wire path:first-child {transform:translateY(2.5px)}
    .fx-wire path:nth-child(2) {stroke:#10171d;stroke-width:7.5}
    .fx-wire path:nth-child(3) {stroke:var(--fx-wire);stroke-width:5.5;stroke-opacity:.75}
    .fx-wire path:nth-child(4) {stroke:#fffcdf99;stroke-width:1.25;transform:translate(-1px,-1px)}
    .fx-wire[data-side="S"] path:nth-child(4) {stroke-dasharray:3 5}
    .fx-wire.fx-hot path:nth-child(3),.fx-ready .fx-wire path:nth-child(3) {stroke-opacity:1}
    .fx-beats {grid-template-columns:repeat(4,minmax(0,1fr))}
    .fx-pair {width:100%;grid-template-columns:1fr 1fr}
    .fx-tag {
      display:grid;gap:3px;width:calc(100% - 5px);margin-top:8px;padding:5px clamp(4px,1.8cqi,10px) 7px;
      font:600 11px/1 var(--fx-mono);background:var(--grain,none),linear-gradient(#42515b,#2e3c46);
      border-radius:5px;border:1px solid #0d171e;
      box-shadow:inset 0 1px #9ca8af70,0 2px #101820,0 3px 2px #070e15,0 4px #78898d66;
      text-shadow:0 1px 2px #050b0f;
    }
    .fx-index {justify-content:space-between;gap:3px;color:#cbd5da}
    .fx-index b {font-weight:600;letter-spacing:.07em}
    .fx-index i {
      display:grid;place-items:center;font:700 12px/1 Arial,sans-serif;
      height:14px;width:14px;border-radius:50%;background:#172229;color:#a6b0ae;
      box-shadow:inset 0 1px 1px #020508,0 1px 1px #adbcbd66,0 0 0 1px #0c1218;
    }
    .fx-beat[data-timing="in time"] .fx-index i {background:var(--fx-v);color:#08241a;text-shadow:none;box-shadow:0 0 0 1px #0c171c,0 0 8px #7ffad468,inset 0 1px 1px #f4fff9}
    .fx-beat[data-timing="off time"] .fx-index i {background:#ff9875;color:#3b1406;text-shadow:none;box-shadow:0 0 0 1px #251208,0 0 8px #ff813b72,inset 0 1px 1px #ffe0af}
    .fx-cam {justify-content:center;gap:clamp(4px,1.5cqi,9px);font-size:16px;min-height:18px}
    .fx-cam span {justify-content:center;min-width:17px}
    .fx-cam .fx-pulse {box-shadow:0 0 7px #c5f6df44}
    .fx-beat[aria-pressed=true] .fx-tag {
      border-color:#ffce81;background:var(--grain,none),linear-gradient(#524738,#312e26);
      box-shadow:inset 0 2px 3px #0b1014c7,0 1px #d39e547a,0 0 10px #ffb15c38;
    }
    .fx-beat[aria-pressed=true] .fx-index {color:#ffd693}
    .fx-beat[aria-pressed=true] .fx-index b::before {content:"▸";margin-right:1px}
    .fx-scope {
      position:relative;display:grid;gap:5px;margin-top:12px;border-radius:6px;border:1px solid #020a10;
      background:linear-gradient(140deg,#d9ffff08,transparent 37%),repeating-linear-gradient(#06191c 0 2px,#081c1d 2px 4px);
      box-shadow:inset 0 2px 5px #01060baa,0 1px 1px #92a7a772,0 -1px 1px #0e1319;
      padding:8px;
    }
    .fx-line {
      grid-template-columns:53px repeat(4,minmax(0,1fr));align-items:center;gap:4px;
      font:500 11px/1 var(--fx-mono);letter-spacing:.03em;
    }
    .fx-line>span:first-child {text-transform:uppercase}
    .fx-reading {
      height:29px;gap:clamp(3px,1.5cqi,9px);justify-content:center;
      border-radius:3px;border:1px solid #498075;background:#13332f;font-size:13px;
    }
    .fx-line:last-child .fx-reading {background:#322a1d;border-color:#795c3b}
    .fx-line .fx-reading.fx-empty {background:#0d2025;border:1px dashed #38525a;color:#789393}
    .fx-reading b {font-size:11px;letter-spacing:0;font-weight:500}
    .fx-reading .fx-pulse {box-shadow:0 0 7px currentColor}
    .fx-line .fx-reading.fx-hot {border-style:solid;border-color:var(--fx-wire)}
    .fx-notice {font:500 13px/1.45 var(--fx-mono);text-wrap:pretty;color:#d0dedd;letter-spacing:-.02em}
    .fx-status {min-height:2.9em}
    .fx-ready .fx-status {color:var(--fx-v)}
    .fx-advice:not(:empty) {
      margin-top:7px;border-left:2px solid #d5ab70;padding:7px 10px;background:#1a2429;
      font:14px/1.45 var(--sans,Arial,sans-serif);color:#ffdcaa;letter-spacing:0;
    }
    .fx-tools {display:grid;grid-template-columns:1.2fr 1fr 1fr 1.7fr;gap:clamp(5px,1.7cqi,10px);margin:10px 0 4px}
    .fx-tools button {
      background:var(--grain,none),linear-gradient(#475962,#31404a);
      border:1px solid #17232c;border-radius:5px;padding:6px 3px;
      box-shadow:inset 0 1px #bdced658,0 2px #0a141c,0 3px 1px #85939963;
      font:600 13px/1.18 var(--sans,Arial,sans-serif);min-height:42px;text-shadow:0 1px 1px #060e15;
    }
    .fx-tools .fx-lock {
      background:var(--grain,none),linear-gradient(#ffce86,#e8a352);color:#292114;
      text-shadow:0 1px #ffedc488;box-shadow:inset 0 1px #ffe9bf,0 2px #854c24,0 3px 2px #060f15;
    }
    .fx-tools .fx-lock:disabled {background:linear-gradient(#433f36,#34342d);color:#ebc58e;text-shadow:none;box-shadow:inset 0 1px 3px #101a20;opacity:.8}
    .fx-tools button:active:not(:disabled),.fx-beat:active:not(:disabled) .fx-tag {transform:translateY(2px);box-shadow:inset 0 1px 3px #0d141b99}
    .fx-slot:active:not(:disabled) .fx-film {filter:brightness(.91)}
    .fx-slot.fx-free:focus-visible .fx-port {box-shadow:0 0 0 2px var(--fx-v),0 0 9px #88f8d999}
    ${twins('focus-visible')} {box-shadow:0 0 0 2px var(--fx-s),0 0 9px #ffbd7199}
    @media (hover:hover) {
      .fx-patch .fx-tools button:not(:disabled):hover,.fx-beat:not(:disabled):hover .fx-tag {filter:brightness(1.17)}
      .fx-slot:not(:disabled):hover .fx-film {filter:brightness(1.12);color:#703b17}
      .fx-slot.fx-free:not(:disabled):hover .fx-port {box-shadow:0 0 0 2px var(--fx-v),0 0 9px #88f8d999}
      ${twins('hover')} {box-shadow:0 0 0 2px var(--fx-s),0 0 9px #ffbd7199}
    }
    @media (prefers-reduced-motion:no-preference) {
      .fx-tag,.fx-film,.fx-port,.fx-reading {transition:box-shadow .12s,border-color .12s,background-color .12s}
    }
    @container (min-width:375px) {
      .fx-guide {font-size:15px}
      .fx-legend>span {font-size:14px}
      .fx-plate {height:42px;font-size:12px;letter-spacing:.08em}
      .fx-film {font-size:15px}
      .fx-index b::before {content:"BEAT ";font-size:10px}
      .fx-beat[aria-pressed=true] .fx-index b::before {content:"▸BEAT "}
      .fx-tag {gap:5px}
      .fx-cam {font-size:17px}
      .fx-scope {padding:10px 12px;gap:6px}
      .fx-line {grid-template-columns:62px repeat(4,minmax(0,1fr));font-size:12px;gap:6px}
      .fx-reading {height:32px}
      .fx-reading .fx-pulse[data-bit="1"] {width:clamp(20px,5cqi,28px)}
      .fx-tools button {font-size:14px}
    }
    @container (max-width:330px) {
      .fx-legend {gap:7px}
      .fx-legend b {font-size:10px;letter-spacing:.04em}
      .fx-legend>span {font-size:12px;gap:4px}
      .fx-plate {font-size:10px;gap:6px}
      .fx-plate>span {gap:5px}
      .fx-pulse[data-bit="1"] {width:15px}
      .fx-cam {font-size:15px}
      .fx-tools button {font-size:12px}
      .fx-reading b {font-size:10px}
    }
    @media (forced-colors:active) {
      .fx-pulse {forced-color-adjust:none;background:ButtonText;box-shadow:none}
      .fx-plate,.fx-guide,.fx-legend,.fx-line {color:CanvasText}
      .fx-film,.fx-tag,.fx-port,.fx-tools button {border:1px solid ButtonText}
      .fx-beat[aria-pressed=true] .fx-tag,.fx-origin .fx-film {outline:2px solid Highlight;outline-offset:-3px}
      .fx-wire path {stroke:CanvasText}
      .fx-wire[data-side="S"] path {stroke-dasharray:4 4}
    }
  `;
  // The actual eight tape slots also drive the front-panel trace and archive.
  function loop(seed, call, mark) {
    return cutTape(seed, call, mark).tape.slice(1).join('');
  }
  return {mount, loop};
})();

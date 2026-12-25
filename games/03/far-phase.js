// Far Bank · two-channel cancellation desk
const FarPhase = (() => {
  'use strict';

  const samples = 768; // One sample per millisecond.
  const turn = 2 * Math.PI;
  const knocks = [144, 384, 624];
  const delayDial = { name: 'Delay', min: -64, max: 64, step: 8, unit: ' ms' };
  const phaseDial = { name: 'Phase', min: -165, max: 180, step: 15, unit: '°' };

  function windowAt(x, width, edge) {
    const inside = width / 2 - Math.abs(x);
    if (inside <= 0) return 0;
    return inside >= edge ? 1 : (1 - Math.cos(Math.PI * inside / edge)) / 2;
  }

  // Delay moves the entire packet. Phase rotates only the carrier inside it.
  function visitor(delay, phase) {
    const wave = new Float64Array(samples);
    for (const center of knocks) {
      const width = center === knocks[1] ? 224 : 112;
      for (let x = -width / 2; x < width / 2; x++) {
        wave[center + delay + x] = windowAt(x, width, 28) * Math.sin(turn * (x / 32 + phase / 360));
      }
    }
    return wave;
  }

  // The second transmitter runs on its own clock, independent of the three knocks.
  function slots(count) {
    const span = (samples - 64) / count;
    return Array.from({ length: count }, (_, i) => ({
      start: Math.round(32 + i * span), end: Math.round(32 + (i + 1) * span)
    }));
  }

  function mix(tape, code, clock) {
    const result = tape.slice();
    clock.forEach(({ start, end }, i) => {
      const width = (end - start) * (code[i] === '1' ? 0.76 : 0.34);
      for (let t = start; t < end; t++) {
        const x = t - (start + end) / 2;
        result[t] += 0.22 * windowAt(x, width, 6) * Math.sin(turn * x / 14);
      }
    });
    return result;
  }

  // Measure each burst in the difference channel itself. Even the shortest
  // slot has 100 samples, leaving ample room between 34% and 76% duty cycles.
  function readBursts(wave, clock) {
    return clock.map(({ start, end }) => {
      let first = end, last = start;
      for (let t = start; t < end; t++) {
        if (Math.abs(wave[t]) < 0.07) continue;
        first = Math.min(first, t);
        last = t;
      }
      const fraction = (last - first + 1) / (end - start);
      return fraction < 0.12 ? '?' : fraction < 0.5 ? '0' : '1';
    }).join('');
  }

  function difference(incoming, common, reference) {
    const wave = new Float64Array(samples);
    let leak = 0, power = 0, peak = 0.22;
    for (let t = 0; t < samples; t++) {
      wave[t] = incoming[t] - reference[t];
      peak = Math.max(peak, Math.abs(wave[t]));
      // Meter the visitor alone, so the faint remaining voice never counts as spill.
      leak += (common[t] - reference[t]) ** 2;
      power += common[t] ** 2;
    }
    // At full scale an inverted reference doubles the visitor's amplitude.
    return { wave, peak, spill: Math.sqrt(leak / power) / 2 };
  }

  function trace(wave, axis, gain) {
    let path = 'M';
    for (let t = 0; t < wave.length; t++) path += t + ' ' + (axis - gain * wave[t]).toFixed(2) + ' ';
    return path;
  }

  const styles = `
    .fp-unit {
      --fp-mint:#8cf6dc;--fp-brass:#ffbe72;--fp-text:#e5ebe8;
      --fp-type:var(--mono,ui-monospace,monospace);
      container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);gap:12px;min-width:0;color:var(--fp-text);
      font:14px/1.4 var(--sans,Arial,sans-serif);text-align:left;
    }
    .fp-unit * {box-sizing:border-box}
    .fp-unit [hidden] {display:none!important}
    .fp-unit button,.fp-unit input {font:inherit;margin:0;cursor:pointer;touch-action:manipulation}
    .fp-unit button:focus-visible,.fp-unit input:focus-visible {outline:2px solid #ffdc98;outline-offset:3px}
    .fp-unit button:disabled,.fp-unit input:disabled {opacity:.55;cursor:default}
    .fp-unit p {margin:0;color:#d9e3e3}
    .fp-unit b {font-weight:600}
    .fp-a {color:var(--fp-mint)}
    .fp-b {color:var(--fp-brass)}
    .fp-rim {
      padding:5px;border:1px solid #060b10;border-radius:12px;
      background:linear-gradient(164deg,#080d12,#132027 69%,#405059 97%,#182028);
      box-shadow:inset 1px 3px 4px #010409,0 1px 1px #86919396;
    }
    .fp-glass {
      position:relative;overflow:hidden;padding:10px 10px 9px;border-radius:8px;
      color:var(--fp-mint);background:radial-gradient(ellipse at 48% 40%,#0b292a,#041216 90%);
      font:600 11px/1.3 var(--fp-type);text-transform:uppercase;letter-spacing:.065em;
      box-shadow:0 0 0 1px #000,inset 0 0 20px #0007;
    }
    .fp-glass::after {
      content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
      background:linear-gradient(140deg,#d9ffff0b,transparent 42%),repeating-linear-gradient(0deg,#00111624 0 1px,transparent 1px 3px);
      box-shadow:inset 0 0 7px #0009;
    }
    .fp-legend,.fp-meter,.fp-footer,.fp-row,.fp-strip {display:flex;align-items:center;gap:8px}
    .fp-legend,.fp-meter {justify-content:space-between}
    .fp-legend span,.fp-meter span {white-space:nowrap}
    .fp-legend .fp-b {display:flex;align-items:center;gap:7px}
    .fp-knocks {width:32px;height:6px;fill:currentColor}
    .fp-scope {
      display:block;width:100%;height:110px;height:clamp(104px,24cqi,136px);margin:5px 0;
      background-image:linear-gradient(#67ccc515 1px,transparent 1px),linear-gradient(90deg,#67ccc515 1px,transparent 1px);
      background-size:100% 12.5%,6.25% 100%;border-block:1px solid #69b4a924;
    }
    .fp-scope path {fill:none;stroke:currentColor;vector-effect:non-scaling-stroke;stroke-width:1.55;stroke-linejoin:round;stroke-linecap:round}
    .fp-scope .fp-graticule {stroke-width:1;stroke:#9dd6cc44}
    .fp-scope .fp-guide {stroke-width:1;stroke-dasharray:2 4;opacity:.65}
    .fp-scope .fp-halo {stroke-width:4.5;opacity:.13}
    .fp-scope .fp-ghost {stroke-width:1;opacity:.32}
    .fp-meter {padding:3px 0;color:#b8d7ce}
    .fp-meter span:first-child::before {
      content:"";display:inline-block;width:6px;height:6px;margin:0 6px 1px 1px;border-radius:50%;
      color:var(--fp-brass);background:currentColor;box-shadow:0 0 7px currentColor;
    }
    .fp-clear .fp-meter span:first-child::before {color:var(--fp-mint)}
    .fp-meter span:last-child {color:var(--fp-brass);text-align:right;min-width:9ch}
    .fp-bar {height:7px;flex:1;background:#1a3b3a;position:relative}
    .fp-bar i {display:block;height:100%;background:var(--fp-brass);box-shadow:0 0 7px #ffaf5466}
    .fp-bar::after {content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(5% - 2px),#07191b calc(5% - 2px) 5%)}
    .fp-residual {height:48px;height:clamp(44px,10cqi,58px);background-size:100% 25%,6.25% 100%;color:#e4e6cc;margin-bottom:0}
    .fp-clear .fp-residual,.fp-clear .fp-meter span:last-child {color:var(--fp-mint)}
    .fp-strip {gap:4px;color:var(--fp-mint)}
    .fp-strip span {display:grid;place-items:center;flex:1;height:24px;border:1px solid #295652;background:#0d3031;border-radius:3px}
    .fp-strip i {background:currentColor;width:8px;height:8px;border-radius:6px;box-shadow:0 0 8px #8cf6dca3}
    .fp-strip .fp-long {width:min(65%,36px);height:6px}
    .fp-controls {
      display:grid;grid-template-columns:minmax(0,1fr);gap:6px;background:var(--grain,none),linear-gradient(#313e47,#223039);
      border:1px solid #0e171c;box-shadow:inset 0 1px #83959d61,0 1px 2px #060e15;border-radius:7px;padding:8px 10px;
    }
    .fp-row+.fp-row {border-top:1px solid #131f27;padding-top:6px;box-shadow:inset 0 1px #6b828e40}
    .fp-label {width:68px;flex:none;text-transform:uppercase;letter-spacing:.07em;color:#c5d2d6;font:600 11px/1.3 var(--fp-type)}
    .fp-label b {display:block;margin-top:3px;letter-spacing:0;font:600 14px/1.2 var(--fp-type);color:var(--fp-brass);text-transform:none}
    .fp-row input {
      min-width:0;flex:1;width:100%;height:40px;appearance:none;-webkit-appearance:none;touch-action:pan-y;
      background:repeating-linear-gradient(90deg,#a8bcc47a 0 1px,transparent 1px var(--fp-tick)) center 4px/calc(100% - 20px) 5px no-repeat,
        linear-gradient(#060d12,#132129) center/100% 8px no-repeat,
        linear-gradient(#617179,#617179) center calc(50% + 1px)/100% 9px no-repeat;accent-color:var(--fp-brass);
    }
    .fp-row input::-webkit-slider-thumb {
      -webkit-appearance:none;width:20px;height:28px;border:1px solid #11191d;border-radius:4px;
      background:linear-gradient(90deg,transparent 43%,#633b18 43% 57%,transparent 57%),linear-gradient(#ffe5a7,#e69e51 58%,#bc7436);
      box-shadow:inset 0 1px 1px #fff9,0 2px 3px #000b;
    }
    .fp-row input::-moz-range-thumb {
      width:18px;height:26px;border:1px solid #11191d;border-radius:4px;
      background:linear-gradient(90deg,transparent 43%,#633b18 43% 57%,transparent 57%),linear-gradient(#ffe5a7,#e69e51 58%,#bc7436);
      box-shadow:inset 0 1px 1px #fff9,0 2px 3px #000b;
    }
    .fp-unit button {
      min-height:40px;min-width:40px;padding:7px 12px;color:#e5eeed;border-radius:5px;
      background:linear-gradient(#40515e,#2c3a45);border:1px solid #637984;
      box-shadow:inset 0 1px #ebfbfd20,0 2px 2px #091116;font-weight:600;
    }
    .fp-row button {width:38px;min-width:38px;padding:0;font:500 22px/1 var(--fp-type);border-color:#121d24;box-shadow:inset 0 1px #8b9ba8,0 2px #0e1920,0 3px #53636b}
    .fp-unit button:enabled:active {box-shadow:inset 0 1px 4px #0007}
    .fp-unit .fp-status {color:#bcd3d2;font:13px/1.4 var(--fp-type)}
    .fp-clear .fp-status {color:var(--fp-mint)}
    .fp-unit .fp-note {background:#0d1d23;border-left:3px solid var(--fp-brass);padding:9px 11px;color:#e6dfcd}
    .fp-footer {flex-wrap:wrap}
    .fp-unit .fp-capture {margin-left:auto;background:linear-gradient(#ffce89,#e8a355);color:#251b12;border-color:#ffc77f}
    @container (max-width:365px) {
      .fp-unit .fp-row {gap:5px}
      .fp-controls {padding-inline:6px}
      .fp-label {width:58px}
      .fp-label b {font-size:13px}
      .fp-glass {padding-inline:7px;letter-spacing:.025em}
      .fp-footer {gap:6px}
      .fp-footer button {font-size:13px;padding-inline:9px}
    }
    @media (forced-colors:active) {
      .fp-row input {appearance:auto}
      .fp-strip i,.fp-bar i {background:CanvasText}
      .fp-scope path {stroke:CanvasText}
    }`;

  function dialMarkup(dial) {
    return `<div class="fp-row" style="--fp-tick:${100 * dial.step / (dial.max - dial.min)}%">
      <span class="fp-label">${dial.name}<b></b></span>
      <button type="button" aria-label="Decrease ${dial.name.toLowerCase()}">−</button>
      <input type="range" min="${dial.min}" max="${dial.max}" step="${dial.step}" aria-label="${dial.name}">
      <button type="button" aria-label="Increase ${dial.name.toLowerCase()}">+</button>
    </div>`;
  }

  function mount(root, options = {}) {
    const own = (obj, key) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
      Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
    const opt = key => own(options, key);
    const validBits = (value, fallback, min, max) => typeof value === 'string' &&
      value.length >= min && value.length <= max && !/[^01]/.test(value) ? value : fallback;
    const call = validBits(opt('call'), '0110', 4, 4);
    const code = validBits(opt('code'), '10010', 4, 7);
    const seed = opt('seed');
    const onChange = opt('onChange'), onSolved = opt('onSolved');
    const saved = opt('saved');
    function restored(key, { min, max, step }) {
      const n = own(saved, key);
      return Number.isInteger(n) && n >= min && n <= max && (n - min) % step === 0 ? n : 0;
    }
    let delay = restored('delay', delayDial), phase = restored('phase', phaseDial);
    let hint = restored('hint', { min: 0, max: 3, step: 1 });
    let captured = false, locked = false;

    // Keep the solution off both zero detents and away from the travel limits.
    const station = Number.isInteger(seed) && seed >= 0 && seed <= 65535 ? seed : 0;
    const pattern = Math.imul((station << 4) + parseInt(call, 2) + 1, 0x9e3779b1) >>> 0;
    const arrival = (pattern & 128 ? -1 : 1) * (3 + (pattern >>> 8) % 5) * delayDial.step;
    const angle = (pattern & 65536 ? -1 : 1) * (4 + (pattern >>> 17) % 7) * phaseDial.step;
    const clock = slots(code.length), common = visitor(arrival, angle);
    const tape = mix(common, code, clock);
    const desk = document.createElement('section');
    desk.className = 'fp-unit';
    desk.setAttribute('aria-label', 'Phase cancellation');
    desk.innerHTML = `<style>${styles}</style>
      <p>Line up the three knocks with <b>Delay</b>. Match their peaks with <b>Phase</b> to cancel the visitor.</p>
      <div class="fp-rim"><div class="fp-glass">
        <div class="fp-legend">
          <span class="fp-a">A · Incoming</span>
          <span class="fp-b">B · Visitor
            <svg class="fp-knocks" viewBox="0 0 32 6" role="img" aria-label="Short, long, short">
              <circle cx="3" cy="3" r="3"/><rect x="9" y="1" width="14" height="4" rx="2"/><circle cx="29" cy="3" r="3"/>
            </svg>
          </span>
        </div>
        <svg class="fp-scope" viewBox="0 0 768 120" preserveAspectRatio="none" aria-hidden="true">
          <path class="fp-graticule" d="M0 30H768M0 60H768M0 90H768"/>
          <path class="fp-a fp-guide"/><path class="fp-b fp-guide"/>
          <path class="fp-a fp-halo"/><path class="fp-a fp-incoming"/>
          <path class="fp-ghost"/><path class="fp-b fp-halo"/><path class="fp-b fp-reference"/>
        </svg>
        <div class="fp-meter">
          <span>A − B</span><div class="fp-bar" aria-hidden="true"><i></i></div><span class="fp-spill"></span>
        </div>
        <svg class="fp-scope fp-residual" viewBox="0 0 768 52" preserveAspectRatio="none" aria-hidden="true">
          <path class="fp-graticule" d="M0 26H768"/>
          <path class="fp-halo"/><path class="fp-output"/>
        </svg>
      </div></div>
      <div class="fp-controls">${dialMarkup(delayDial)}${dialMarkup(phaseDial)}</div>
      <div class="fp-strip" role="img" hidden></div>
      <p class="fp-status" role="status" aria-atomic="true"></p>
      <p class="fp-note" role="status" hidden></p>
      <div class="fp-footer">
        <button type="button" class="fp-hint">Hint</button>
        <button type="button" class="fp-reset">Reset</button>
        <button type="button" class="fp-capture" disabled>Capture signal</button>
      </div>`;
    root.replaceChildren(desk);
    const get = selector => desk.querySelector(selector);
    const status = get('.fp-status'), strip = get('.fp-strip'), note = get('.fp-note');
    const capture = get('.fp-capture'), hintButton = get('.fp-hint');
    const events = new AbortController();
    const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: events.signal });
    const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
    const setPath = (selector, d) => get(selector).setAttribute('d', d);
    const marks = (shift, start, end) => knocks.map(c => 'M' + (c + shift) + ' ' + start + 'V' + end).join('');
    const incomingPath = trace(tape, 30, 21);
    setPath('.fp-incoming', incomingPath);
    setPath('.fp-a.fp-halo', incomingPath);
    setPath('.fp-a.fp-guide', marks(arrival, 0, 120));
    setPath('.fp-ghost', trace(tape, 90, 21));

    function save() {
      if (typeof onChange === 'function') onChange({ delay, phase, hint });
    }

    function attachDial(row, dial, set) {
      const input = row.querySelector('input'), value = row.querySelector('b');
      const [less, more] = row.querySelectorAll('button');
      function move(next) {
        if (captured || !Number.isInteger(next) || next < dial.min || next > dial.max ||
            (next - dial.min) % dial.step !== 0) return;
        set(next);
        refresh();
        save();
      }
      listen(input, 'input', () => move(input.valueAsNumber));
      listen(less, 'click', () => move(input.valueAsNumber - dial.step));
      listen(more, 'click', () => move(input.valueAsNumber + dial.step));
      return n => {
        input.value = n;
        value.textContent = signed(n) + dial.unit;
        input.setAttribute('aria-valuetext', n + (dial.unit === '°' ? ' degrees' : ' milliseconds'));
        less.disabled = n <= dial.min;
        more.disabled = n >= dial.max;
      };
    }
    const rows = desk.querySelectorAll('.fp-row');
    const showDelay = attachDial(rows[0], delayDial, n => { delay = n; });
    const showPhase = attachDial(rows[1], phaseDial, n => { phase = n; });

    function refresh() {
      showDelay(delay);
      showPhase(phase);
      const ref = visitor(delay, phase);
      const { wave, peak, spill } = difference(tape, common, ref);
      const decoded = spill < 1e-8 ? readBursts(wave, clock) : '';
      locked = decoded === code;
      const referencePath = trace(ref, 90, 21);
      setPath('.fp-b.fp-guide', marks(delay, 60, 120));
      setPath('.fp-reference', referencePath);
      setPath('.fp-b.fp-halo', referencePath);
      // Let the trace recede with the spill, then boost the isolated channel.
      const residual = trace(wave, 26, 22 / (locked ? peak : Math.max(1.25, peak)));
      setPath('.fp-output', residual);
      setPath('.fp-residual .fp-halo', residual);
      const percent = Math.min(100, Math.round(spill * 100));
      get('.fp-bar i').style.width = percent + '%';
      get('.fp-spill').textContent = locked ? 'Zero leak' : 'Leak ' + percent + '%';
      desk.classList.toggle('fp-clear', locked);
      capture.disabled = !locked;
      strip.hidden = !locked;
      strip.replaceChildren();
      strip.removeAttribute('aria-label');
      if (locked) {
        const words = [...decoded].map(bit => bit === '1' ? 'long' : 'short').join(', ');
        for (const bit of decoded) {
          const cell = document.createElement('span'), pulse = document.createElement('i');
          if (bit === '1') pulse.className = 'fp-long';
          cell.append(pulse);
          strip.append(cell);
        }
        strip.setAttribute('aria-label', words);
        status.textContent = 'Visitor cancelled. Second signal — ' + words + '.';
      } else {
        const timing = delay < arrival ? 'B arrives early.' : 'B arrives late.';
        const phaseCue = phase < angle ? 'Raise phase.' : 'Lower phase.';
        status.textContent = (delay !== arrival ? timing + ' Adjust delay.' : 'Knocks aligned. ' + phaseCue) +
          ' Leak ' + percent + '%.';
      }
    }

    function showHint() {
      note.hidden = !hint;
      note.textContent = [
        '',
        'The dotted lines mark the middle of each knock. Move amber B onto the turquoise lines first.',
        'A faint copy of A lies under B. Once the knocks line up, turn Phase until the amber peaks cover that copy. The bottom trace keeps only the difference.',
        'Set Delay to ' + signed(arrival) + ' ms and Phase to ' + signed(angle) + '°. Then capture the remaining pulses.'
      ][hint];
      hintButton.textContent = ['Hint', 'More help', 'Solution', 'Hide help'][hint];
    }
    listen(hintButton, 'click', () => { hint = (hint + 1) % 4; showHint(); save(); });
    listen(get('.fp-reset'), 'click', () => { delay = phase = hint = 0; showHint(); refresh(); save(); });
    listen(capture, 'click', () => {
      if (!locked || captured) return;
      captured = true;
      events.abort();
      capture.textContent = 'Captured';
      for (const control of desk.querySelectorAll('input, button')) control.disabled = true;
      if (typeof onSolved === 'function') onSolved();
    });
    // No animation clock or polling. A stationary or hidden desk does no work.
    showHint();
    refresh();
    return () => { events.abort(); desk.remove(); };
  }

  return { mount };
})();

(() => {
  'use strict';
  let serial = 0;

  (window.RelayParts ||= {}).helix = function (host, api) {
    const id = 'lhel-' + ++serial;
    const width = 2, bundle = 5, rowSize = 50, rows = 7, capacity = rowSize * rows;
    const sizes = [rowSize, rowSize / 2, bundle];
    const goal = api.nm / width;
    const colorName = {460:'blue', 550:'green', 650:'red'}[api.nm];
    const colors = ['#b8a0ff', '#8cc8ff', api.color, '#7ce5e7', api.color, '#ffdc9c'];
    const root = document.createElement('div');
    root.className = 'lhel-root';
    root.style.setProperty('--lhel-light', api.color);
    root.style.setProperty('--lhel-film', `linear-gradient(90deg,${colors.join(',')})`);
    root.style.setProperty('--lhel-goal', goal / capacity * 100 + '%');
    const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');

    // Each run of five teeth is a 10 nm piece. Mirror alternate rows to
    // keep the ribbon continuous as it rounds the ends of the folding tray.
    function teeth(index) {
      const start = index * bundle;
      const stop = Math.round((start + bundle / 2) / goal * (colors.length - 1));
      const tint = start < goal ? colors[stop] : '#ff9077';
      return `<use class="lhel-teeth" href="#${id}-strip" x="${start % rowSize * 6}" fill="${tint}"/>`;
    }

    const tray = `
      <svg class="lhel-tray" viewBox="0 0 324 66" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${id}-silk" x2="0" y2="1">
            <stop stop-color="#fffae5" stop-opacity=".85"/>
            <stop offset=".27" stop-color="#fafaff" stop-opacity="0"/>
            <stop offset=".68" stop-color="#111e46" stop-opacity="0"/>
            <stop offset="1" stop-color="#0d1435" stop-opacity=".6"/>
          </linearGradient>
          <g id="${id}-five">
            ${repeat(bundle, i => `<rect x="${i * 6 + .6}" y="-3.3" width="${i === bundle - 1 ? 4 : 4.9}" height="6.6" rx="1.1"/>`)}
          </g>
          <g id="${id}-strip">
            <use href="#${id}-five"/>
            <use href="#${id}-five" fill="url(#${id}-silk)"/>
          </g>
          <g id="${id}-row">
            ${repeat(rowSize / bundle, i => `<use href="#${id}-five" x="${i * bundle * 6}"/>`)}
          </g>
        </defs>
        ${repeat(rows, i => `
          <g transform="translate(${i % 2 ? 312 : 12} ${6 + i * 9}) scale(${i % 2 ? -1 : 1} 1)">
            <use href="#${id}-row" fill="#acc6e7" opacity=".18"/>
            ${repeat(rowSize / bundle, n => teeth(i * rowSize / bundle + n))}
            ${i < rows - 1 ? '<path class="lhel-turn" d="M300 0c9 0 9 9 0 9" stroke-width="2.7" fill="none"/>' : ''}
            ${i === Math.floor(goal / rowSize) ? `<path d="M${(goal % rowSize) * 6 - 3} -3.7h3v7.4h-3" stroke="#f7ce8c" stroke-width="1.7" fill="none"/>` : ''}
          </g>`)}
      </svg>`;

    root.innerHTML = `
      <style>
        .lhel-root {color:#fffaf0;font:14px/1.3 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif}
        .lhel-root [hidden] {display:none!important}
        .lhel-prompt {margin:0 0 7px;text-wrap:pretty}
        .lhel-bed {padding:8px 5px 6px;border-radius:13px;background:radial-gradient(ellipse at 30% 0%,#1d334a7a,transparent 76%),#050d19;box-shadow:inset 0 0 0 1px #cee4ff21}
        .lhel-count {display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 8px;font:12px/16px var(--mono,monospace);font-variant-numeric:tabular-nums}
        .lhel-icon {width:27px;height:16px;stroke-width:1.75;fill:none}
        .lhel-widths {margin-right:auto}
        .lhel-count b {font-weight:500;color:#f7ce8c}
        .lhel-widths,.lhel-length {color:var(--lhel-light)}
        .lhel-track {position:relative;height:34px;margin:0 1px;direction:ltr}
        .lhel-rule {position:absolute;inset:13px 11px;border-radius:3px;background:#a5c5ee23}
        .lhel-silk {position:absolute;inset:0 calc(100% - var(--lhel-goal)) 0 0;border-radius:3px;background:var(--lhel-film);box-shadow:inset 0 1px 1px #fff8}
        .lhel-rule::before {content:"";position:absolute;z-index:1;inset:0 calc(100% - var(--lhel-used)) 0 0;background:#07101bd1}
        .lhel-rule::after {content:"";position:absolute;z-index:1;inset:0;background:repeating-linear-gradient(90deg,#04112077 0 1px,transparent 1px 1.42857%)}
        .lhel-stop {position:absolute;left:var(--lhel-goal);width:2px;inset-block:-4px;background:#f7ce8c;z-index:2}
        .lhel-range {position:absolute;z-index:3;inset:0;width:100%;height:34px;padding:0;margin:0;border:0;background:none;appearance:none;-webkit-appearance:none;cursor:grab;touch-action:none}
        .lhel-range::-webkit-slider-thumb {appearance:none;-webkit-appearance:none;width:22px;height:22px;border-radius:50%;border:2px solid #fff3d4;background:var(--lhel-light);box-shadow:0 0 0 2px #07111c,inset 0 0 0 4px #0e1929,0 0 13px var(--lhel-light)}
        .lhel-range::-moz-range-thumb {box-sizing:border-box;width:22px;height:22px;border-radius:50%;border:2px solid #fff3d4;background:var(--lhel-light);box-shadow:0 0 0 2px #07111c,inset 0 0 0 4px #0e1929}
        .lhel-range:active {cursor:grabbing}
        .lhel-tray {display:block;width:100%;height:55px;stroke:none;fill:none}
        .lhel-teeth {opacity:0}
        .lhel-teeth.lhel-lit {opacity:1}
        .lhel-turn {stroke:#acc6e72e}
        .lhel-turn.lhel-lit {stroke:var(--lhel-light)}
        .lhel-pieces,.lhel-actions {display:flex;gap:6px;margin-top:6px}
        .lhel-piece,.lhel-undo {flex:1;min-height:44px;background:#bedfff0c;border:1px solid #cee4ff38;border-radius:11px;font-size:15px;font-weight:550}
        .lhel-piece small {display:block;font:11px/14px var(--mono,monospace);color:#bfccdc}
        .lhel-undo {color:#f7ce8c;font-size:13px}
        .lhel-note {min-height:32px;display:grid;align-content:center;margin-top:4px;color:#cad7e6;font-size:13px;line-height:16px;text-align:center;text-wrap:balance}
        .lhel-actions {margin-top:4px;gap:10px}
        .lhel-help {min-width:28%;padding:0 12px;color:#f7ce8c;font-size:14px;border:1px solid #d7ecff45;border-radius:24px}
        .lhel-main {display:flex;align-items:center;justify-content:center;gap:10px;flex:1;min-height:44px;border-radius:24px;color:#131821;font-size:15px;font-weight:600;background:linear-gradient(#ffdfaa,#f7ce8c);box-shadow:inset 0 1px #fff4d5,0 3px 14px #0003}
        .lhel-main svg {width:18px;height:18px;stroke:currentColor;stroke-width:1.9;fill:none}
        .lhel-root button:enabled:active {transform:translateY(1px)}
        .lhel-root button:focus-visible,.lhel-range:focus-visible {outline:2px solid #f7ce8c;outline-offset:2px}
        .lhel-solved .lhel-note {min-height:76px;color:#fff4db;font:21px/1.2 var(--serif,serif)}
        .lhel-solved .lhel-prompt {text-align:center;font:14px/24px var(--mono,monospace);color:#f7ce8c}
        .lhel-solved .lhel-range {opacity:1;cursor:default}
        @media(prefers-reduced-motion:no-preference) {
          .lhel-teeth {transform:scaleY(.5);transition:opacity .1s,transform .15s ease-out;transition-delay:var(--lhel-delay,0ms)}
          .lhel-teeth.lhel-lit {transform:scaleY(1)}
          .lhel-turn {transition:stroke .12s}
          .lhel-solved .lhel-bed {box-shadow:inset 0 0 0 1px #f7ce8c88;transition:box-shadow .3s ease-out}
        }
        @media(hover:hover) {
          .lhel-piece:enabled:hover,.lhel-undo:enabled:hover {border-color:#f7ce8c99;background:#f7ce8c12}
          .lhel-help:hover {color:#fffaf0}
          .lhel-main:enabled:hover {background:#ffe5b6}
        }
      </style>
      <p class="lhel-prompt" id="${id}-prompt">Fit 2 nm DNA widths into the original ${api.nm} nm vacuum wavelength.</p>
      <div class="lhel-bed">
        <div class="lhel-count" aria-hidden="true">
          <svg class="lhel-icon" viewBox="0 0 28 16">
            <path d="M3 4v8m4-5v2m4-4v6m4-8v10m4-7v4m5-5v6" stroke="#b1aacb" stroke-width="1.2"/>
            <path d="M1 3C7 3 8 13 14 13S21 3 27 3" stroke="#f7ce8c"/>
            <path d="M1 13C7 13 8 3 14 3S21 13 27 13" stroke="#79e3fd"/>
          </svg>
          <span class="lhel-widths"></span>
          <span><span class="lhel-length"></span> / <b>${api.nm} nm</b></span>
        </div>
        <div class="lhel-track">
          <div class="lhel-rule"><div class="lhel-silk"></div><div class="lhel-stop"></div></div>
          <input class="lhel-range" type="range" min="0" max="${capacity}" step="${bundle}" value="0"
            aria-label="DNA widths packed" aria-describedby="${id}-prompt"
            aria-description="Use the arrow keys to adjust by five widths. Press Enter to check the fit.">
        </div>
        ${tray}
      </div>
      <div class="lhel-pieces" role="group" aria-label="Pack DNA widths">
        ${sizes.map(n => `<button class="lhel-piece" type="button" data-size="${n}" aria-label="Add ${n} DNA widths, ${n * width} nanometers">+${n}<small>${n * width} nm</small></button>`).join('')}
        <button class="lhel-undo" type="button">Undo</button>
      </div>
      <div class="lhel-note" role="status" aria-atomic="true"></div>
      <div class="lhel-actions">
        <button class="lhel-help" type="button">Clue</button>
        <button class="lhel-main" type="button">Check fit<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg></button>
      </div>`;

    const get = name => root.querySelector('.lhel-' + name);
    const range = get('range'), undo = get('undo'), note = get('note');
    const help = get('help'), main = get('main');
    const strips = root.querySelectorAll('.lhel-teeth');
    const turns = root.querySelectorAll('.lhel-turn');
    const pieces = root.querySelectorAll('.lhel-piece');
    const controller = new AbortController();
    const on = (el, event, fn) => el.addEventListener(event, fn, {signal: controller.signal});
    const history = [];
    let count = 0, committed = 0, attempts = 0;
    let clue = false, assisted = false, solved = false, sent = false;

    function update(value, dragging = false) {
      if (solved) return;
      const before = count;
      count = value;
      range.value = count;
      range.setAttribute('aria-valuetext', `${count} widths, ${count * width} of ${api.nm} nanometers`);
      root.style.setProperty('--lhel-used', count / capacity * 100 + '%');
      get('widths').textContent = count + ' widths';
      get('length').textContent = count * width;
      // Stagger a button press in winding order, following the thumb directly on drag.
      const steps = Math.abs(count - before) / bundle;
      const wait = dragging ? 0 : Math.min(12, 240 / Math.max(steps, 1));
      for (let step = 0; step < steps; step++) {
        const i = before / bundle + (count > before ? step : -step - 1);
        strips[i].style.setProperty('--lhel-delay', step * wait + 'ms');
        strips[i].classList.toggle('lhel-lit', count > before);
      }
      turns.forEach((turn, i) => turn.classList.toggle('lhel-lit', count > (i + 1) * rowSize));
      pieces.forEach(button => button.disabled = count + Number(button.dataset.size) > capacity);
      undo.disabled = !history.length;
      main.disabled = count === 0;
      const gap = api.nm - count * width;
      note.textContent = !count ? 'Drag the bead or add a row of 50 widths.' :
        gap > 0 ? `${gap} nm left to fold.` :
        gap < 0 ? `${-gap} nm over. Undo or slide left.` : 'The ends line up. Check the fit.';
      api.preview(count);
    }

    function pack(value) {
      if (value !== committed) history.push(committed);
      committed = value;
      if (count !== value) update(value);
      undo.disabled = !history.length;
    }

    function solve() {
      solved = true;
      api.lock();
      root.classList.add('lhel-solved');
      get('pieces').hidden = help.hidden = range.disabled = true;
      get('prompt').textContent = `${count} DNA widths × 2 nm = ${api.nm} nm`;
      note.textContent = `Between two crests of ${colorName} light, ${count} double helices fit side by side.`;
      main.innerHTML = 'Continue <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H21M14 5L21 12L14 19"/></svg>';
      main.focus({preventScroll: true});
    }

    on(range, 'input', () => update(range.valueAsNumber, true));
    on(range, 'change', () => pack(range.valueAsNumber));
    on(range, 'keydown', event => {
      if (/^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown|Enter)$/.test(event.key)) event.stopPropagation();
      if (event.key === 'Enter' && !event.repeat) {
        event.preventDefault();
        main.click();
      }
    });
    pieces.forEach(button => on(button, 'click', () => {
      const focused = document.activeElement === button;
      pack(count + Number(button.dataset.size));
      if (focused && button.disabled) range.focus({preventScroll: true});
    }));
    on(undo, 'click', () => {
      if (!history.length) return;
      const focused = document.activeElement === undo;
      committed = history.pop();
      update(committed);
      if (focused && undo.disabled) range.focus({preventScroll: true});
    });
    on(help, 'click', () => {
      if (solved) return;
      if (!clue) {
        clue = assisted = true;
        note.textContent = `A row of 50 spans 100 nm. Start with ${Math.floor(goal / rowSize)} full rows, then fill the gap.`;
        help.textContent = 'Show answer';
      } else {
        assisted = true;
        attempts++;
        pack(goal);
        solve();
      }
    });
    on(main, 'click', () => {
      if (solved) {
        if (sent) return;
        sent = true;
        main.disabled = true;
        api.complete({assisted, attempts});
      } else {
        attempts++;
        if (count === goal) solve();
        else {
          const gap = Math.abs(goal - count);
          const next = sizes.find(size => size <= gap);
          note.textContent = count < goal ? `Short by ${gap * width} nm. Try a group of ${next} widths.` :
            `Too long by ${gap * width} nm. Slide back ${gap} widths.`;
        }
      }
    });
    host.append(root);
    api.dial(range, pack, main, 'fold DNA widths');
    api.remember(() => ({setting:count,attempts,assisted,solved}));
    attempts = api.saved.attempts || 0;
    if (api.saved.assisted) {
      clue = assisted = true;
      help.textContent = 'Show answer';
    }
    committed = Math.max(0, Math.min(capacity, Math.round((api.saved.setting||0)/bundle)*bundle));
    update(committed, true);
    if (api.saved.solved && committed===goal) solve();
    return () => {
      controller.abort();
      root.remove();
    };
  };
})();

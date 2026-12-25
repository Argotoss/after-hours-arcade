(() => {
  'use strict';

  // Rounded preferred numbers give the fine drum forty distinct stops per decade.
  const stops = [1,1.06,1.12,1.18,1.25,1.32,1.4,1.5,1.6,1.7,1.8,1.9,2,2.12,2.24,2.36,2.5,2.65,2.8,3,
    3.15,3.35,3.55,3.75,4,4.25,4.5,4.75,5,5.3,5.6,6,6.3,6.7,7.1,7.5,8,8.5,9,9.5];
  const step = stops.length;
  const pitch = 10;
  let serial = 0;
  const format = n => n.toLocaleString('en-US', {maximumSignificantDigits: 4});
  const short = n => n >= 1e6 ? +(n / 1e6).toPrecision(3) + 'M' :
    n >= 1e3 ? +(n / 1e3).toPrecision(3) + 'k' : String(n);
  const css = `
    .lrule-body {
      --lrule-gold:#f7ce8c; --lrule-ink:#fffaf0;
      container-type:inline-size; width:100%; min-width:0; color:var(--lrule-ink);
      font:14px/1.35 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;
      user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent;
    }
    .lrule-prompt {font-size:15px; line-height:1.32; text-wrap:pretty; margin-bottom:6px}
    .lrule-compare {display:grid; grid-template-columns:25% 50% 25%; align-items:start; margin-bottom:7px}
    .lrule-target {display:grid; justify-items:center; gap:2px; min-width:0; color:var(--lrule-gold)}
    .lrule-target:last-child {color:var(--lrule-light)}
    .lrule-glyph {display:grid; place-items:center; position:relative; width:50px; height:50px;
      background:radial-gradient(closest-side,#16293c,#091321 77%,transparent 80%)}
    .lrule-glyph svg {width:23px; height:23px; stroke:currentColor; stroke-width:1.4; fill:none}
    .lrule-glyph .lrule-ring {position:absolute; inset:0; width:100%; height:100%; stroke-width:1}
    .lrule-caption {width:100%; font-size:12px; line-height:1.2; color:#f0f3f6; text-align:center; text-wrap:balance}
    .lrule-caption small {display:block; font-size:11px; line-height:1.2; color:#b8c8dd; white-space:nowrap; margin:1px -12px 0}
    .lrule-readout {align-self:center; text-align:center; min-width:0; font-variant-numeric:tabular-nums; padding-bottom:6px}
    .lrule-value {font-size:28px; font-size:min(38px,var(--lrule-size)); line-height:1.1;
      letter-spacing:-.045em; font-weight:500; white-space:nowrap; text-shadow:0 0 18px #f7ce8c25}
    .lrule-unit {font:500 11px/1.4 var(--mono,monospace); color:var(--lrule-gold);
      letter-spacing:.09em; text-transform:uppercase; margin-top:3px}
    .lrule-meter {position:relative; height:88px; border-radius:12px;
      background:linear-gradient(180deg,#0d1828,#132237 28%,#07111f 49%,#081321);
      box-shadow:inset 0 0 0 1px #b1cce62b,inset 0 3px 6px #0005,0 1px 0 #ffffff0f;
      touch-action:none; isolation:isolate}
    .lrule-meter .lrule-svg {width:100%; height:100%; display:block; stroke:none; stroke-width:1;
      fill:none; pointer-events:none}
    .lrule-svg text {fill:#d1dceb; font:11px var(--mono,monospace); text-anchor:middle}
    .lrule-svg .lrule-graduation {font:10px var(--mono,monospace); fill:#c6d3e2}
    .lrule-meter:has(.lrule-slider:active) .lrule-halo,
    .lrule-meter:has(.lrule-drum:active) .lrule-halo {opacity:.38}
    .lrule-drum,.lrule-coarse,.lrule-nudge {position:absolute; height:44px; margin:0; padding:0; touch-action:none}
    .lrule-drum {inset:0 44px auto; cursor:grab}
    .lrule-drum:active {cursor:grabbing}
    .lrule-coarse {inset:auto 0 0; direction:ltr}
    .lrule-slider {display:block; width:100%; height:44px; border:0; margin:0; padding:0; opacity:0;
      -webkit-appearance:none; appearance:none; cursor:ew-resize; touch-action:none}
    .lrule-slider::-webkit-slider-thumb {-webkit-appearance:none; width:32px; height:44px}
    .lrule-slider::-moz-range-thumb {width:32px; height:44px; border:none}
    .lrule-meter:has(.lrule-slider:focus-visible),.lrule-body button:focus-visible {
      outline:2px solid var(--lrule-gold); outline-offset:3px}
    .lrule-meter .lrule-nudge {top:0; width:44px; display:grid; place-items:center; color:var(--lrule-gold);
      border:none; border-radius:10px; background:none}
    .lrule-nudge:after {content:""; position:absolute; top:10px; height:22px; width:1px; background:#b3cae329}
    .lrule-down:after {right:5px}
    .lrule-up:after {left:5px}
    .lrule-nudge svg {width:17px; height:17px; stroke-width:1.8}
    .lrule-down {left:0}
    .lrule-up {right:0}
    .lrule-body .lrule-nudge:enabled:active {background:#ffc6701c; transform:scale(.9)}
    .lrule-status {display:flex; align-items:center; justify-content:center; gap:8px;
      min-height:44px; padding:4px 0; color:#c7d5e5; text-align:center; font-size:12.5px; line-height:1.3}
    .lrule-status strong {font-weight:550; color:var(--lrule-gold)}
    .lrule-body .lrule-solve {min-height:44px; margin:-4px 0; color:var(--lrule-gold); text-decoration:underline;
      text-underline-offset:3px; white-space:nowrap; font:inherit}
    .lrule-body .lrule-action {display:flex; align-items:center; justify-content:center; gap:10px;
      height:44px; width:100%; padding:0 12px; border-radius:24px;
      color:#111825; background:var(--lrule-gold); font-size:15px; font-weight:600;
      box-shadow:inset 0 1px #fff5,0 3px 10px #0002}
    .lrule-action svg {height:17px; width:17px; stroke-width:1.9}
    .lrule-action:enabled:active {transform:translateY(1px)}
    .lrule-body[data-matched] .lrule-meter {box-shadow:inset 0 0 0 1px #f7ce8c70}
    .lrule-body[data-matched] .lrule-value {color:var(--lrule-gold)}
    .lrule-body[data-matched] .lrule-status {text-align:left; line-height:16px; padding:3px 0}
    .lrule-body[data-matched] .lrule-status strong {white-space:nowrap}
    .lrule-body[data-matched] .lrule-drum,.lrule-slider:disabled {cursor:default}
    @media (prefers-reduced-motion:no-preference) {
      .lrule-body[data-matched] .lrule-orbit {transition:transform .28s ease-out}
      .lrule-body[data-matched] .lrule-value {animation:lrule-lock .28s ease-out}
      @keyframes lrule-lock {50% {transform:scale(1.05); text-shadow:0 0 15px #f7ce8c70}}
    }
    @media (hover:hover) {
      .lrule-body .lrule-action:enabled:hover {background:#ffe0ad}
      .lrule-body .lrule-nudge:enabled:hover,.lrule-body .lrule-solve:hover {color:#fffaf0}
    }`;

  function ring() {
    let teeth = '';
    for (let i=0; i<36; i++) {
      teeth += `<path transform="rotate(${i*10} 25 25)" d="M25 1v${i%9===0?4:i%3===0?2.5:1}"/>`;
    }
    return `<svg class="lrule-ring" viewBox="0 0 50 50" aria-hidden="true">
      <circle cx="25" cy="25" r="18" opacity=".48"/>
      <circle cx="25" cy="25" r="21" opacity=".17"/>
      <g opacity=".63">${teeth}</g>
      <g class="lrule-orbit"><path d="M18 5.2A21 21 0 0 1 32 5.2" stroke-width="1.5"/>
        <circle cx="25" cy="4" r="2" fill="currentColor" stroke="#0a1422"/></g></svg>`;
  }

  (window.RelayParts ||= {}).ruler = function (host, api) {
    const id = 'lrule-' + ++serial;
    const {prompt,left,right,answer,unit,fact,iconA,iconB} = api.problem;
    const decades = Math.max(2, Math.ceil(Math.log10(answer * 3)));
    const max = decades * step;
    const clamp = n => Math.max(0,Math.min(max,Math.round(n)));
    const ratio = n => Number((stops[n % step] * 10 ** Math.floor(n / step)).toPrecision(4));
    let index = Math.floor(decades/2) * step;
    if (ratio(index) / answer > .5 && ratio(index) / answer < 2) index -= step - 12;
    if (Number.isFinite(api.saved.setting)) index = clamp(api.saved.setting);
    let guess = ratio(index), attempts = api.saved.attempts||0, matched = false, assisted = false, done = false;
    let drag = null, lastMiss = null, hint = null, width = 310;
    const events = new AbortController();
    const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:events.signal});
    const root = document.createElement('div');
    root.className = 'lrule-body';
    root.style.setProperty('--lrule-light',api.color);
    const wave = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1 12H23" opacity=".35"/><path d="M1 12Q4 -1 7 12T13 12T19 12Q21 21 23 12"/></svg>';
    const reference = (icon,side) => `<div class="lrule-target">
      <div class="lrule-glyph" aria-hidden="true">${ring()}${icon==='light'?wave:api.glyph(icon)}</div>
      <div class="lrule-caption lrule-${side}"></div></div>`;
    const arrow = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    root.innerHTML = `<style>${css}</style>
      <div class="lrule-prompt"></div>
      <div class="lrule-compare">
        ${reference(iconA,'left')}
        <div class="lrule-readout"><div class="lrule-value"></div><div class="lrule-unit"></div></div>
        ${reference(iconB,'right')}
      </div>
      <div class="lrule-meter">
        <svg class="lrule-svg" aria-hidden="true">
          <g class="lrule-scale"></g>
          <g mask="url(#${id}-mask)"><g class="lrule-fine"></g></g>
          <g class="lrule-lens"></g>
        </svg>
        <div class="lrule-drum" aria-hidden="true"></div>
        <button type="button" class="lrule-nudge lrule-down" aria-label="Decrease estimate">${arrow('M15 5l-7 7 7 7')}</button>
        <div class="lrule-coarse"><input class="lrule-slider" type="range" min="0" max="${max}" step="1"></div>
        <button type="button" class="lrule-nudge lrule-up" aria-label="Increase estimate">${arrow('M9 5l7 7-7 7')}</button>
      </div>
      <div class="lrule-status">
        <div class="lrule-message" role="status" aria-atomic="true"></div>
        <button type="button" class="lrule-solve" hidden>Show answer</button>
      </div>
      <button type="button" class="lrule-action"><span>Check estimate</span>${arrow('M5 12l4 4L19 6')}</button>`;
    const get = name => root.querySelector('.lrule-' + name);
    const slider = get('slider'), drum = get('drum'), value = get('value');
    const down = get('down'), up = get('up'), check = get('action'), solve = get('solve');
    const message = get('message'), meter = get('meter'), lens = get('lens'), fine = get('fine');
    const orbits = root.querySelectorAll('.lrule-orbit');
    get('prompt').textContent = prompt;
    for (const [side, text] of [['left',left],['right',right]]) {
      const [name, ...measure] = text.split(' · ');
      get(side).textContent = name;
      if (measure.length) {
        const detail = document.createElement('small');
        detail.textContent = measure.join(' · ');
        get(side).append(detail);
      }
    }
    get('unit').textContent = unit;
    slider.setAttribute('aria-label',prompt);
    slider.setAttribute('aria-description','Use arrow keys for fine steps, Page Up or Page Down for factors of ten. Enter checks the estimate.');
    message.textContent = 'Drag the bottom scale. Fine-tune on top.';
    host.append(root);

    const at = exponent => 16 + (width-32) * exponent / decades;
    // The upper scale is a long, sliding strip. Its engraving stays fixed while
    // the lower scale shows which part of the full range is under the lens.
    let labels = '';
    const lines = ['','','',''];
    for (let i=0; i<=max; i++) {
      const x = i*pitch;
      if (i%4===0) labels += `<text class="lrule-graduation" x="${x}" y="13">${short(ratio(i))}</text>`;
      const rank = i%4===0 ? 0 : i%2===0 ? 1 : 2;
      lines[rank] += `M${x} 32V${[17,21,24][rank]}`;
      if (i<max) lines[3] += `M${x+pitch/2} 32v-4`;
    }
    fine.innerHTML = labels + lines.map((d,i) =>
      `<path d="${d}" stroke="${['#f5dab1','#acbfd4','#859bb2','#576f8a'][i]}"/>`).join('');
    function engrave() {
      width = meter.clientWidth || 310;
      get('svg').setAttribute('viewBox',`0 0 ${width} 88`);
      let paths = `<defs>
        <linearGradient id="${id}-fade">
          <stop stop-color="white" stop-opacity="0"/><stop offset=".1" stop-color="white"/>
          <stop offset=".9" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
        </linearGradient>
        <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="41" y="0" width="${width-82}" height="34">
          <rect x="41" width="${width-82}" height="34" fill="url(#${id}-fade)"/>
        </mask>
      </defs><path d="M16 51H${width-16}" stroke="#54647a"/>`;
      for (let d=0; d<=decades; d++) {
        const x = at(d);
        paths += `<path d="M${x} 51v13" stroke="#e1e9f4"/>
          <text x="${x}" y="79">${short(10**d)}</text>`;
        if (d===decades) break;
        const divisions = (width-32)/decades;
        for (let k=2; k<10; k++) {
          if (divisions<52 && k>5 && k%2===1) continue;
          const major = k===2 || k===5;
          paths += `<path d="M${at(d+Math.log10(k))} 51v${major?8:4}" stroke="${major?'#94a9c2':'#53667e'}"/>`;
        }
      }
      get('scale').innerHTML = paths;
    }

    function draw() {
      const mid = width/2, cursor = at(Math.log10(guess));
      const spread = (mid-42) / pitch;
      const focus = assisted ? Math.log10(guess)*step : index;
      const lo = Math.max(0,focus-spread), hi = Math.min(max,focus+spread);
      const a = mid+(lo-focus)*pitch, b = mid+(hi-focus)*pitch;
      fine.setAttribute('transform',`translate(${mid-focus*pitch} 0)`);
      const guide = hint ? `
        <path d="M${at(Math.log10(lastMiss))} 43l-4-6h8z" fill="#d0dfef"/>
        <path d="M${at(Math.log10(hint[0]))} 62v4H${at(Math.log10(hint[1]))}v-4"
          stroke="#f7ce8c" stroke-width="1.6"/>` : '';
      lens.innerHTML = `
        <path d="M${a} 33H${b}L${at(hi/step)} 51H${at(lo/step)}Z" fill="var(--lrule-light)" opacity=".10"/>
        <path d="M${a} 33L${at(lo/step)} 51M${b} 33L${at(hi/step)} 51" stroke="var(--lrule-light)" opacity=".32"/>
        <path d="M${a} 32H${b}" stroke="#899bb0" opacity=".45"/>
        <path d="M${mid-5} 16h10l-5 5zM${mid-5} 38h10l-5-6z" fill="#f7ce8c"/>
        <path d="M${mid} 19V33" stroke="#f7ce8c" stroke-width="2"/>
        <path d="M16 51H${cursor}" stroke="var(--lrule-light)" stroke-width="2"/>${guide}
        <circle class="lrule-halo" cx="${cursor}" cy="51" r="10" fill="var(--lrule-light)" opacity=".17"/>
        <circle cx="${cursor}" cy="51" r="6.5" fill="#0b1626" stroke="#f7ce8c" stroke-width="1.5"/>
        <circle cx="${cursor}" cy="51" r="3.3" fill="var(--lrule-light)"/>`;
      orbits[0].setAttribute('transform',`rotate(${matched?90:focus/max*300-150} 25 25)`);
      orbits[1].setAttribute('transform',`rotate(${matched?-90:focus*360/step} 25 25)`);
    }

    function display() {
      const number = format(guess);
      value.textContent = number;
      value.style.setProperty('--lrule-size', (92/Math.max(6,number.replace(/,/g,'').length+0.9))+'cqi');
      slider.value = index;
      slider.setAttribute('aria-valuetext', number + ' ' + unit);
      down.disabled = matched || index===0;
      up.disabled = matched || index===max;
      draw();
      api.preview(guess);
    }
    function move(next) {
      if (matched || done || index===clamp(next)) return;
      index = clamp(next);
      guess = ratio(index);
      if (hint) {
        const note = 'Gold marks ' + format(hint[0]) + ' to ' + format(hint[1]) + '.';
        if (message.textContent!==note) message.textContent = note;
      }
      display();
    }
    function match() {
      matched = true;
      api.lock();
      hint = null;
      root.dataset.matched = '';
      slider.disabled = down.disabled = up.disabled = true;
      solve.hidden = true;
      check.innerHTML = `<span>Continue</span>${arrow('M3 12h18M14 5l7 7-7 7')}`;
      const result = document.createElement('strong');
      result.textContent = (assisted ? 'Answer' : 'Matched') + ' ≈ ' + format(answer) + ' ' + unit + '. ';
      message.replaceChildren(result, document.createTextNode(fact));
      draw();
      check.focus({preventScroll:true});
    }
    function submit() {
      if (done) return;
      if (matched) {
        done = true;
        check.disabled = true;
        api.complete({guess,attempts,assisted});
        return;
      }
      attempts++;
      if (guess >= .8*answer && guess <= 1.2*answer) {
        match();
        return;
      }
      markMiss(guess);
    }
    function markMiss(previous) {
      lastMiss = previous;
      // First identify the decade, then narrow it to a 1–2, 2–5 or 5–10 interval.
      const base = 10 ** Math.floor(Math.log10(answer));
      const low = previous < answer;
      hint = attempts===1 ? [base,base*10] : answer<2*base ? [base,base*2] :
        answer<5*base ? [base*2,base*5] : [base*5,base*10];
      const inBand = previous>=hint[0] && previous<=hint[1];
      message.textContent = guess!==previous ? 'Gold marks ' + format(hint[0]) + ' to ' + format(hint[1]) + '.' :
        (low?'Too low. ':'Too high. ') + (inBand ?
        (low?'Nudge right.':'Nudge left.') : 'Try ' + short(hint[0]) + ' to ' + short(hint[1]) + '.');
      solve.hidden = attempts<2;
      draw();
    }
    listen(slider,'input',() => move(slider.valueAsNumber));
    listen(root,'keydown',e => {
      if (e.altKey || e.ctrlKey || e.metaKey || done) return;
      if (e.key==='Enter') {
        if (e.repeat || e.target===slider) e.preventDefault();
        if (!e.repeat && e.target===slider) submit();
        return;
      }
      if (matched) return;
      const delta = {ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1,PageUp:step,PageDown:-step,Home:-max,End:max}[e.key];
      if (typeof delta!=='number') return;
      e.stopPropagation();
      e.preventDefault();
      slider.focus({preventScroll:true});
      move(index+delta);
    });
    listen(down,'click',() => move(index-1));
    listen(up,'click',() => move(index+1));
    listen(check,'click',submit);
    listen(solve,'click',() => {
      if (done || matched || attempts<2) return;
      assisted = true;
      index = clamp(Math.log10(answer)*step);
      guess = answer;
      display();
      match();
    });
    listen(drum,'pointerdown',e => {
      if (matched || done || drag || e.button!==0) return;
      drum.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY,index,moved:false};
      slider.focus({preventScroll:true});
    });
    listen(drum,'pointermove',e => {
      if (!drag || drag.id!==e.pointerId) return;
      if (Math.hypot(drag.x-e.clientX, drag.y-e.clientY)>4) drag.moved = true;
      move(drag.index+(drag.x-e.clientX)/pitch);
    });
    listen(drum,'pointerup',e => {
      if (!drag || drag.id!==e.pointerId || drag.moved) return;
      const rect = drum.getBoundingClientRect();
      move(drag.index+(e.clientX-rect.left-rect.width/2)/pitch);
    });
    listen(drum,'lostpointercapture',() => {drag=null;});
    const resize = new ResizeObserver(() => {
      if (!done && meter.clientWidth && meter.clientWidth!==width) {engrave(); draw();}
    });
    resize.observe(meter);
    api.dial(slider, move, check, 'set your estimate');
    api.remember(() => ({setting:index,attempts,assisted,solved:matched,lastMiss}));
    if (api.saved.solved && api.saved.assisted) {
      assisted = true;
      index = clamp(Math.log10(answer)*step);
      guess = answer;
    }
    engrave();
    display();
    if (api.saved.solved && guess>=.8*answer && guess<=1.2*answer) match();
    else if (attempts && api.saved.lastMiss>=1) markMiss(Math.min(ratio(max),api.saved.lastMiss));
    return () => {
      done = true;
      resize.disconnect();
      events.abort();
      if (drag && drum.hasPointerCapture(drag.id)) drum.releasePointerCapture(drag.id);
      root.remove();
    };
  };
})();

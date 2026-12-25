(() => {
  'use strict';

  const target = 2000 / 140; // Helix width / carbon width, both in picometers.
  const min = 1, max = 21;
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const angle = value => -135 + (value - min) * 270 / (max - min);
  const clamp = value => Math.max(min, Math.min(max, value));
  let serial = 0;

  (window.RelayParts ||= {}).atom = function (host, api) {
    const id = 'latm-' + ++serial;
    const root = document.createElement('div');
    root.className = 'latm-root';
    root.style.setProperty('--latm-wave', api.color);
    const widths = Math.round(api.nm * 1000 / 140).toLocaleString('en-US');
    const radius = 37;
    const strand = y => (radius - 2) * Math.cos(y * Math.PI / 41);
    const backbone = sign => repeat(119, i => {
      const y = i - 59;
      return (i ? 'L' : 'M') + (sign * strand(y)).toFixed(2) + ' ' + y;
    });

    root.innerHTML = `
      <style>
        .latm-root {
          color:#fffaf0; font:14px/1.3 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;
          -webkit-user-select:none; user-select:none; text-align:center;
        }
        .latm-optics {
          background:radial-gradient(ellipse at 50% 50%,#162d49,transparent 73%),#050c17;
          border-radius:14px; box-shadow:inset 0 0 0 1px #cee4ff23; overflow:hidden;
        }
        .latm-view {position:relative}
        .latm-dial {
          position:absolute; top:0; left:50%; transform:translateX(-50%); height:100%; aspect-ratio:1;
          border-radius:50%; touch-action:none; cursor:grab;
        }
        .latm-dial:active {cursor:grabbing}
        .latm-plate {display:block; width:100%; height:auto; max-height:140px; fill:none; stroke:none}
        .latm-label {fill:#fffaf0; font:500 13px -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif}
        .latm-size {fill:#bdd0e7; font:12px var(--mono,monospace)}
        .latm-value {fill:#ffe0a6; font:600 15px var(--mono,monospace)}
        .latm-controls {display:flex; align-items:center; gap:9px; padding:0 10px 4px; direction:ltr}
        .latm-step {
          width:38px; height:38px; flex:none; border-radius:50%; color:#ffe3b2; background:#172538;
          border:1px solid #d5eaff40; font:400 22px/1 var(--mono,monospace);
        }
        .latm-range {
          min-width:0; flex:1; height:38px; margin:0; padding:0; border:0; cursor:pointer;
          -webkit-appearance:none; appearance:none; background:transparent; touch-action:none;
          --latm-track:linear-gradient(to right,#f7ce8c var(--latm-pos),#3b4e66 var(--latm-pos));
          --latm-shadow:0 0 0 2px #071323,0 0 10px #f7ce8c55,inset 0 0 0 4px #102033;
        }
        .latm-range::-webkit-slider-runnable-track {height:4px; background:var(--latm-track); border-radius:4px}
        .latm-range::-moz-range-track {height:4px; background:var(--latm-track); border-radius:4px}
        .latm-range::-webkit-slider-thumb {
          -webkit-appearance:none; margin-top:-9px; width:22px; height:22px; border-radius:50%;
          background:#f7ce8c; border:2px solid #fff3da; box-shadow:var(--latm-shadow);
        }
        .latm-range::-moz-range-thumb {
          box-sizing:border-box; width:22px; height:22px; border-radius:50%;
          background:#f7ce8c; border:2px solid #fff3da; box-shadow:var(--latm-shadow);
        }
        .latm-tip {display:grid; place-items:center; min-height:36px; margin:4px 0; font-size:14px; line-height:18px; text-wrap:balance}
        .latm-actions {display:flex; gap:10px}
        .latm-hint,.latm-check {min-height:44px; border-radius:24px; font-size:15px; font-weight:550}
        .latm-hint {padding:0 18px; border:1px solid #f7ce8c66; color:#f7ce8c}
        .latm-check {
          flex:1; color:#141921; background:linear-gradient(#ffdfaa,#f7ce8c);
          box-shadow:inset 0 1px #fff3d4,0 3px 14px #0003;
        }
        .latm-reference {margin:7px 0 0; color:#c2d0e0; font-size:13px; line-height:17px; text-wrap:balance}
        .latm-wave {color:var(--latm-wave); font-weight:550; white-space:nowrap}
        .latm-math {padding:2px 0 6px; color:#ffe0a6; font:13px/17px var(--mono,monospace)}
        .latm-model {display:block; color:#d5e0ed; font:13px/17px -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif}
        .latm-done .latm-dial,.latm-done .latm-controls {display:none}
        .latm-reveal,.latm-done .latm-example {opacity:0}
        .latm-done .latm-reveal {opacity:1}
        .latm-root button:enabled:active {transform:translateY(1px)}
        @media(prefers-reduced-motion:no-preference) {
          .latm-example {transition:opacity .15s}
          .latm-reveal {transition:opacity .35s .12s}
          .latm-proton {transform-origin:260px 53px; transform:scale(.3); transition:transform .4s .1s cubic-bezier(.18,.8,.2,1.3)}
          .latm-done .latm-proton {transform:scale(1)}
        }
        .latm-step:focus-visible,.latm-range:focus-visible,.latm-hint:focus-visible,.latm-check:focus-visible {
          outline:2px solid #f7ce8c; outline-offset:2px;
        }
        @media(hover:hover) {
          .latm-step:enabled:hover,.latm-hint:hover {background:#fff2}
          .latm-check:hover {background:#ffe5b6}
        }
      </style>
      <div class="latm-optics">
        <div class="latm-view" aria-hidden="true">
          <svg class="latm-plate" viewBox="0 0 300 140">
            <defs>
              <radialGradient id="${id}-glass">
                <stop stop-color="#213b61"/><stop offset=".8" stop-color="#0b1c32"/><stop offset="1" stop-color="#030812"/>
              </radialGradient>
              <radialGradient id="${id}-cloud">
                <stop stop-color="#f6e5ff"/><stop offset=".33" stop-color="#b497ff" stop-opacity=".63"/>
                <stop offset=".73" stop-color="#5caeff" stop-opacity=".3"/><stop offset="1" stop-color="#65baff" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="${id}-gold" cx=".35" cy=".29" r=".75">
                <stop stop-color="#fffdec"/><stop offset=".48" stop-color="#ffc16b"/><stop offset="1" stop-color="#a6352c"/>
              </radialGradient>
              <linearGradient id="${id}-rim" x2="0" y2="1">
                <stop stop-color="#b9cddd"/><stop offset=".2" stop-color="#476380"/>
                <stop offset=".67" stop-color="#1b3047"/><stop offset="1" stop-color="#7391a9"/>
              </linearGradient>
              <linearGradient id="${id}-pair" gradientUnits="userSpaceOnUse" x1="-35" x2="35">
                <stop stop-color="#73e8ff"/><stop offset=".49" stop-color="#3c99ec"/>
                <stop offset=".51" stop-color="#e07078"/><stop offset="1" stop-color="#ffce88"/>
              </linearGradient>
              <clipPath id="${id}-lens"><circle r="50" fill="#fff"/></clipPath>
              <filter id="${id}-focus" filterUnits="userSpaceOnUse" x="-54" y="-54" width="108" height="108">
                <feGaussianBlur class="latm-blur" stdDeviation="0"/>
              </filter>
              <g id="${id}-helix" stroke-linecap="round">
                ${repeat(19, i => {
                  const y = 6 * (i - 9), x = Math.abs(strand(y)).toFixed(2);
                  return `<path d="M-${x} ${y}H${x}" stroke="url(#${id}-pair)" stroke-width="2.1"/>`;
                })}
                ${[1, -1].map((sign, i) => `
                  <path d="${backbone(sign)}" stroke="${i ? '#54dafe' : '#ffae67'}" stroke-width="4.3"/>
                  <path d="${backbone(sign)}" stroke="${i ? '#c1f7ff' : '#fff3d0'}" stroke-width="1.25" stroke-dasharray=".8 3.2"/>
                `).join('')}
              </g>
              <g id="${id}-carbon">
                <circle r="41" fill="url(#${id}-cloud)"/>
                ${repeat(4, i => `<ellipse rx="23" ry="13" cx="16" transform="rotate(${i * 90 + 32})" fill="url(#${id}-cloud)" opacity=".72"/>`)}
                ${repeat(190, i => {
                  const a = i * 2.4, r = 35 * Math.sqrt((i * 73 % 191) / 191);
                  return `<circle cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="${i % 7 ? .48 : .88}" fill="${i % 3 ? '#95e3ff' : '#ebc6ff'}" opacity="${.28 + i % 6 * .1}"/>`;
                })}
                ${repeat(12, i => {
                  const a = i * 2.4, r = 2.3 * Math.sqrt(11 - i);
                  return `<circle cx="${(r * Math.cos(a)).toFixed(2)}" cy="${(r * Math.sin(a)).toFixed(2)}" r="2.75" fill="${i % 2 ? 'url(#' + id + '-gold)' : '#d7e8ff'}" stroke="#382349" stroke-width=".45"/>`;
                })}
              </g>
            </defs>
            <g text-anchor="middle">
              <path d="M49 51L108 29M49 56L108 92" stroke="#90cfff" opacity=".3" stroke-width=".8"/>
              <g transform="translate(40 53) rotate(24) scale(.46)">
                <use href="#${id}-helix"/>
                <circle r="10" stroke="#ffe0a7" stroke-width="3"/>
              </g>
              <text class="latm-label" x="40" y="103">DNA</text>
              <text class="latm-size" x="40" y="120">2 nm</text>
              <g class="latm-example">
                <use href="#${id}-carbon" transform="translate(260 53) scale(.69)"/>
                <circle cx="260" cy="53" r="26" stroke="#c1dfff" stroke-dasharray="2 3" stroke-width="1"/>
                <text class="latm-label" x="260" y="103">Carbon</text>
                <text class="latm-size" x="260" y="120">140 pm</text>
              </g>
              <g transform="translate(150 70)">
                <circle r="61" fill="#060d18" stroke="url(#${id}-rim)" stroke-width="2.3"/>
                <circle r="53" stroke="url(#${id}-rim)" stroke-width="2"/>
                <circle r="50" fill="url(#${id}-glass)"/>
                <g clip-path="url(#${id}-lens)">
                  ${repeat(15, i => `<path d="M-50 ${i * 7 - 49}h100M${i * 7 - 49} -50v100" stroke="#a3d8ff" stroke-width=".4" opacity=".14"/>`)}
                  <g filter="url(#${id}-focus)">
                    <g class="latm-zoom">
                      <use class="latm-strand" href="#${id}-helix"/>
                      <use href="#${id}-carbon" transform="scale(${1 / target})"/>
                    </g>
                  </g>
                  <circle class="latm-edge" stroke="#bceaff" stroke-width="1.25"/>
                  <circle class="latm-ring" r="${radius}" stroke="#f7ce8c" stroke-dasharray="19 10.06" stroke-width="1.7" transform="rotate(-15)"/>
                  ${repeat(4, i => `<path d="M0 -46V-39" stroke="#ffe0a7" stroke-width="1.3" transform="rotate(${i * 90})"/>`)}
                  <path d="M-46 -10A47 47 0 0 1 -7 -46" stroke="#bbe2ff" stroke-width="1.7" opacity=".45"/>
                </g>
                ${repeat(41, i => `<path d="M0 -61V${i % 4 ? -58 : -55}" transform="rotate(${i * 6.75 - 135})" stroke="${i % 4 ? '#7490af' : '#d2e8ff'}" stroke-width="1"/>`)}
                <path class="latm-progress" d="M-45.25 45.25A64 64 0 1 1 45.25 45.25" pathLength="100" stroke="#f7ce8c" stroke-width="2"/>
                <g class="latm-needle">
                  <circle cy="-61" r="7" fill="#f7ce8c" opacity=".22"/>
                  <circle cy="-61" r="4.5" fill="#f7ce8c" stroke="#fff4d8" stroke-width="1.25"/>
                  <path d="M-3 -54H3L0 -49Z" fill="#f7ce8c"/>
                </g>
                <rect x="-32" y="48" width="64" height="22" rx="8" fill="#07101e"/>
                <text class="latm-value" y="64"></text>
              </g>
              <g class="latm-reveal">
                <path d="M154 68L218 42H235" stroke="#ffe8b7" stroke-width="1.2"/>
                <circle cx="150" cy="70" r="4.2" stroke="#fff1ce" stroke-width="1.3"/>
                <g class="latm-proton">
                  <circle cx="260" cy="53" r="27" stroke="#f7ce8c" stroke-width=".8"/>
                  <circle cx="260" cy="53" r="21" fill="url(#${id}-gold)"/>
                  <path d="M252 53H268M260 45V61" stroke="#7c3023" stroke-width="3"/>
                </g>
                <text class="latm-label" x="260" y="103">Proton</text>
                <text class="latm-size" x="260" y="120">enlarged</text>
              </g>
            </g>
          </svg>
          <div class="latm-dial"></div>
        </div>
        <div class="latm-controls">
          <button type="button" class="latm-step latm-less" aria-label="Zoom out by one step">−</button>
          <input class="latm-range" type="range" min="${min}" max="${max}" step="0.1" value="${min}"
            aria-label="Width ratio, 2 nanometer double helix to 140 picometer carbon atom" aria-describedby="${id}-tip">
          <button type="button" class="latm-step latm-more" aria-label="Zoom in by one step">+</button>
        </div>
        <div class="latm-math" hidden>
          <span class="latm-model">DNA width ÷ carbon atom width</span>
          2,000 pm ÷ 140 pm ≈ 14.3×
        </div>
      </div>
      <div class="latm-tip" id="${id}-tip" role="status" aria-atomic="true"></div>
      <div class="latm-actions">
        <button type="button" class="latm-hint">Hint</button>
        <button type="button" class="latm-check">Check focus</button>
      </div>
      <div class="latm-reference"><span class="latm-wave">${api.nm} nm</span> wave in vacuum ≈ ${widths} carbon widths</div>`;

    const get = name => root.querySelector('.latm-' + name);
    const dial = get('dial'), range = get('range'), less = get('less'), more = get('more');
    const tip = get('tip'), hint = get('hint'), check = get('check');
    const zoom = get('zoom'), edge = get('edge'), ring = get('ring'), blur = get('blur');
    const needle = get('needle'), progress = get('progress'), strandImage = get('strand'), readout = get('value');
    const controller = new AbortController();
    const on = (el, event, fn) => el.addEventListener(event, fn, {signal: controller.signal});
    let value, attempts = 0, assisted = false, solved = false, finished = false, drag = null;
    const near = () => Math.abs(value - target) <= .55;
    function setValue(next) {
      if (solved) return;
      const ratio = next === target ? target : Math.round(clamp(next) * 10) / 10;
      if (value === ratio) return;
      value = ratio;
      range.value = value.toFixed(1);
      const focus = near();
      range.setAttribute('aria-valuetext', value.toFixed(1) + ' times, ' +
        (focus ? 'in focus' : value < target ? 'too small' : 'too large'));
      less.disabled = value <= min;
      more.disabled = value >= max;
      const percent = (value - min) * 100 / (max - min);
      range.style.setProperty('--latm-pos', percent + '%');
      readout.textContent = value.toFixed(1) + '×';
      needle.setAttribute('transform', 'rotate(' + angle(value) + ')');
      progress.setAttribute('stroke-dasharray', percent + ' 100');
      zoom.setAttribute('transform', 'scale(' + value + ')');
      strandImage.setAttribute('opacity', Math.max(0, 1 - (value - 1) / 7));
      // Keep the measuring circles crisp as the specimen comes into focus.
      edge.setAttribute('r', radius * value / target);
      ring.setAttribute('stroke-dasharray', focus ? 'none' : '19 10.06');
      blur.setAttribute('stdDeviation', focus ? 0 : Math.min(1.6, (value - 1) / 2, Math.abs(value - target) / 3));
      const guidance = focus ? 'The rings line up. Check your focus.' :
        value > target ? 'Too large. Zoom out to match the gold ring.' :
        'Turn the dial until the model atom fills the gold ring.';
      if (tip.textContent !== guidance) tip.textContent = guidance;
      api.preview(value);
    }

    function point(event) {
      const x = event.clientX - drag.x, y = event.clientY - drag.y;
      if (drag.scrub) return drag.start + (event.clientX - drag.from) / 8;
      // Unwrap the angle across six o’clock so the knob stays at its stop.
      const degrees = Math.atan2(x, -y) * 180 / Math.PI;
      if (drag.previous == null) drag.turn = degrees;
      else drag.turn += (degrees - drag.previous + 540) % 360 - 180;
      drag.previous = degrees;
      return min + (drag.turn + 135) * (max - min) / 270;
    }
    on(dial, 'pointerdown', event => {
      if (solved || drag || event.button !== 0 || !event.isPrimary) return;
      const box = dial.getBoundingClientRect();
      const x = box.left + box.width / 2, y = box.top + box.height / 2;
      const distance = Math.hypot(event.clientX - x, event.clientY - y) * 140 / box.height;
      drag = {x, y, start:value, from:event.clientX, scrub:distance < 45};
      dial.setPointerCapture(event.pointerId);
      range.focus({preventScroll:true});
      if (!drag.scrub) setValue(point(event));
    });
    on(dial, 'pointermove', event => {
      if (drag && dial.hasPointerCapture(event.pointerId) && !solved) setValue(point(event));
    });
    on(dial, 'lostpointercapture', () => { drag = null; });
    on(range, 'input', () => setValue(range.valueAsNumber));
    on(range, 'keydown', event => {
      if (/^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown)$/.test(event.key)) event.stopPropagation();
    });
    on(less, 'click', () => setValue(value - 1));
    on(more, 'click', () => setValue(value + 1));
    function showHint() {
      assisted = true;
      tip.textContent = '2 nm is 2,000 pm. Divide by 140 pm to get about 14.3×.';
      hint.textContent = 'Set 14.3×';
    }
    on(hint, 'click', () => {
      if (assisted) {
        setValue(target);
        check.focus({preventScroll:true});
        return;
      }
      showHint();
    });
    on(check, 'click', () => {
      if (finished) return;
      if (solved) {
        finished = true;
        check.disabled = true;
        api.complete({assisted, attempts});
        return;
      }
      attempts++;
      if (!near()) {
        tip.textContent = value < target ? 'Carbon is too small. Zoom in and try again.' : 'Carbon is too large. Zoom out and try again.';
        range.focus({preventScroll:true});
        return;
      }
      reveal();
    });
    function reveal() {
      setValue(target);
      solved = true;
      api.lock();
      range.disabled = true;
      root.classList.add('latm-done');
      get('math').hidden = false;
      hint.hidden = true;
      check.innerHTML = 'Continue <span aria-hidden="true">→</span>';
      tip.textContent = 'One of carbon’s six protons is marked in the enlarged nucleus.';
      check.focus({preventScroll:true});
    }
    host.append(root);
    api.dial(range, setValue, check, 'magnify the atom');
    api.remember(() => ({setting:value,attempts,assisted,solved}));
    attempts = api.saved.attempts || 0;
    setValue(api.saved.setting ?? min);
    if (api.saved.assisted) showHint();
    if (api.saved.solved && near()) reveal();
    return () => {
      controller.abort();
      root.remove();
    };
  };
})();

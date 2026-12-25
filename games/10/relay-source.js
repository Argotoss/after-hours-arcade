(() => {
  'use strict';

  const wavelengths = [460, 550, 650];
  const names = ['Blue', 'Green', 'Red'];
  const notes = [
    'Blue has the shortest wavelength here. More of it scatters on the way down to the harbor.',
    'Send a single color from the Sun to a waiting hand in Port Aurora.',
    'Red travels in longer waves. Fewer of them will fit across a cell.'
  ];
  let serial = 0;

  (window.RelayParts ||= {}).source = function (host, api) {
    const id = 'lsrc-' + ++serial;
    const colors = wavelengths.map(nm => api.tint(nm));
    const root = document.createElement('div');
    root.className = 'lsrc-root';
    const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
    // Fit more cycles of the shorter wavelengths along the same optical path.
    function wave(index) {
      const halves = [14, 12, 10][index];
      const dx = 169 / halves;
      const dy = 25 * (index - 1) / halves;
      return `M134 43q${dx / 2} ${dy / 2 + 8} ${dx} ${dy}` + `t${dx} ${dy}`.repeat(halves - 1);
    }

    root.innerHTML = `
      <style>
        .lsrc-root {
          color:#fffaf0; font:14px/1.3 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;
          -webkit-user-select:none; user-select:none;
        }
        .lsrc-optics {
          display:block; width:100%; height:auto; max-height:86px; stroke:none; fill:none;
          background:radial-gradient(ellipse at 29% 50%,#182b4266,transparent 71%),#040b16;
          box-shadow:inset 0 0 0 1px #cee4ff21; border-radius:13px;
        }
        .lsrc-ray {opacity:.28}
        .lsrc-ray.lsrc-on {opacity:1}
        .lsrc-ray:not(.lsrc-on) .lsrc-focus {opacity:0}
        .lsrc-dial {position:relative; height:44px; direction:ltr; cursor:pointer; touch-action:none}
        .lsrc-band {
          position:absolute; inset:18px 0; border-radius:6px; pointer-events:none;
          background:linear-gradient(90deg,#6f52cb,var(--lsrc-blue) 16.667%,#64dbed 32%,var(--lsrc-green) 50%,#f7d969 66%,var(--lsrc-red) 83.333%,#9f3444);
          box-shadow:inset 0 1px 1px #fff5,0 1px 3px #010613;
        }
        .lsrc-band::before {
          content:""; position:absolute; inset:-8px 0 auto; height:5px;
          background:repeating-linear-gradient(90deg,#deecff57 0 1px,transparent 1px 3.33333%);
        }
        .lsrc-band::after {
          content:""; position:absolute; inset:0; opacity:.34;
          background:linear-gradient(90deg,transparent 8%,#06142a 8% calc(8% + 1px),transparent calc(8% + 1px) 25%,
            #06142a 25% calc(25% + 2px),transparent calc(25% + 2px) 44%,#06142a 44% calc(44% + 1px),
            transparent calc(44% + 1px) 67%,#06142a 67% calc(67% + 1px),transparent calc(67% + 1px));
        }
        .lsrc-range {
          position:absolute; inset:0 auto 0 calc(16.66667% - 13px); width:calc(66.66667% + 26px);
          height:44px; padding:0; margin:0; background:transparent; border:none;
          -webkit-appearance:none; appearance:none; cursor:grab; touch-action:none;
          --lsrc-shadow:0 0 0 2px #07101f,0 0 16px var(--lsrc-light),inset 0 0 0 4px #0e1929;
        }
        .lsrc-range::-webkit-slider-thumb {
          -webkit-appearance:none; width:26px; height:26px; border-radius:50%;
          border:2px solid #fff9ec; background:var(--lsrc-light); box-shadow:var(--lsrc-shadow);
        }
        .lsrc-range::-moz-range-thumb {
          box-sizing:border-box; width:26px; height:26px; border-radius:50%;
          border:2px solid #fff9ec; background:var(--lsrc-light); box-shadow:var(--lsrc-shadow);
        }
        .lsrc-range:active {cursor:grabbing; --lsrc-shadow:0 0 0 2px #07101f,0 0 23px var(--lsrc-light),inset 0 0 0 2px #0e1929}
        .lsrc-choices {display:grid; grid-template-columns:repeat(3,1fr)}
        .lsrc-choice {
          display:grid; justify-items:center; align-content:center; gap:2px; min-height:46px;
          border:1px solid transparent; margin:0 2px; border-radius:11px; font-size:14px; font-weight:550;
        }
        .lsrc-name {display:flex; align-items:center; gap:7px}
        .lsrc-dot {background:var(--lsrc-hue); width:8px; height:8px; border-radius:50%}
        .lsrc-unit {font:12px/1.3 var(--mono,monospace); color:#bfccdc}
        .lsrc-route {font:11px/1.4 var(--mono,monospace); color:#d5e4f6; margin-bottom:4px}
        .lsrc-choice[aria-pressed=true] {border-color:#f7ce8caa; background:#f7ce8c0e}
        .lsrc-choice[aria-pressed=true] .lsrc-dot {box-shadow:0 0 9px var(--lsrc-hue)}
        .lsrc-choice[aria-pressed=true] .lsrc-unit {color:#f7ce8c}
        .lsrc-note {font-size:13px; line-height:17px; color:#c6d3e2; text-align:center; text-wrap:balance; margin:8px 0 10px}
        .lsrc-send {
          display:flex; align-items:center; justify-content:center; gap:12px; width:100%;
          min-height:44px; border-radius:24px; color:#131821; font-size:15px; font-weight:600;
          background:linear-gradient(#ffdfaa,#f7ce8c); box-shadow:inset 0 1px #fff4d5,0 3px 14px #0003;
        }
        .lsrc-arrow {width:19px; height:19px; stroke:currentColor; stroke-width:1.75; fill:none}
        .lsrc-send:active {transform:translateY(1px)}
        .lsrc-choices .lsrc-choice:focus-visible,.lsrc-range:focus-visible,.lsrc-send:focus-visible {
          outline:2px solid #f7ce8c; outline-offset:2px;
        }
        @media(hover:hover) {
          .lsrc-choice:hover {background-color:#e4efff12}
          .lsrc-send:hover {background:#ffe5b6}
        }
      </style>
      <svg class="lsrc-optics" viewBox="0 0 340 86" aria-hidden="true">
        <defs>
          <radialGradient id="${id}-sun" cx="38%" cy="37%" r="67%">
            <stop stop-color="#fff"/><stop offset=".58" stop-color="#fff8d8"/>
            <stop offset=".86" stop-color="#ffce72"/><stop offset="1" stop-color="#ff9850"/>
          </radialGradient>
          <radialGradient id="${id}-halo">
            <stop stop-color="#fff0b0"/><stop offset=".32" stop-color="#ffba59" stop-opacity=".75"/>
            <stop offset=".58" stop-color="#ff9047" stop-opacity=".2"/><stop offset="1" stop-color="#ff7c37" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${id}-glass">
            <stop stop-color="#7695b9"/><stop offset=".25" stop-color="#e6f4ff"/>
            <stop offset=".48" stop-color="#6a86a3"/><stop offset="1" stop-color="#233851"/>
          </linearGradient>
        </defs>
        ${repeat(48, i => `<circle cx="${(i * 193) % 320 + 10}" cy="${(i * i * 41 + i * 23) % 73 + 6}" r="${i % 5 ? .52 : .86}" fill="#bddcff" opacity="${.12 + (i % 6) * .09}"/>`)}
        <path d="M47 43L131 37V49Z" fill="#ffdb8d" opacity=".14"/>
        <path d="M47 43H131" stroke="#ffe8b6" stroke-width="1.5"/>
        <g transform="translate(47 43)">
          <circle r="43" fill="url(#${id}-halo)"/>
          ${repeat(54, i => `<path d="M-1 13L0 ${15 + (i * 17) % 13}L.8 13" fill="#ffe59e" opacity="${.13 + (i % 5) * .05}" transform="rotate(${i * 360 / 54})"/>`)}
          <path d="M-37 0L-4 -2L0 -38L3 -2L39 0L3 2L0 38L-3 2Z" fill="#fff1cd" opacity=".55"/>
          <path d="M-14 -1C-27 -12 -9 -20 -10 -10M3 -13C12 -24 20 -14 12 -7M-9 10Q-6 22 3 12"
            stroke="#ffce72" stroke-width=".95" opacity=".85"/>
          <circle r="14" fill="url(#${id}-sun)"/>
        </g>
        ${colors.map((color, i) => `
          <g class="lsrc-ray" style="color:${color}">
            <path d="M134 43L303 ${12 + 25 * i}V${24 + 25 * i}Z" fill="currentColor" opacity=".18"/>
            <path d="M134 43L303 ${18 + 25 * i}" stroke="currentColor" stroke-width="1.2" opacity=".75"/>
            <path class="lsrc-focus" d="${wave(i)}" stroke="currentColor" stroke-width="1.6"/>
            <g transform="translate(303 ${18 + 25 * i})">
              <circle r="4" fill="currentColor"/>
              <g class="lsrc-focus">
                <circle r="12" fill="currentColor" opacity=".16"/>
                <circle r="8" fill="none" stroke="currentColor" stroke-width="1"/>
                <path d="M-13 0H-7M7 0H13M0 -12V-7M0 7V12" stroke="#fff4d9" stroke-width="1"/>
                <circle r="2" fill="#fff"/>
              </g>
            </g>
          </g>`).join('')}
        <g transform="translate(132 43) rotate(9)">
          <rect x="-6" y="-25" width="12" height="50" rx="2" fill="url(#${id}-glass)" stroke="#bed4e7" stroke-width=".8"/>
          <path d="${repeat(17, i => `M-5 ${i * 2.6 - 20.8}h10`)}" stroke="#132b47" stroke-width="1"/>
          <path d="M-7 -26H7M-7 26H7" stroke="#f7ce8c" stroke-width="2.5"/>
        </g>
        <circle cx="132" cy="43" r="13" fill="url(#${id}-halo)" opacity=".75"/>
      </svg>
      <div class="lsrc-dial">
        <div class="lsrc-band"></div>
        <input type="range" min="0" max="2" step="1" class="lsrc-range" aria-label="Wavelength" aria-describedby="${id}-note">
      </div>
      <div class="lsrc-choices" role="group" aria-label="Light colors">
        ${wavelengths.map((nm, i) => `
          <button type="button" class="lsrc-choice" style="--lsrc-hue:${colors[i]}">
            <span class="lsrc-name"><span class="lsrc-dot"></span>${names[i]}</span>
            <span class="lsrc-unit">${nm} nm</span>
            ${api.route ? '<span class="lsrc-route">'+api.route(nm).badge+'</span>' : ''}
          </button>`).join('')}
      </div>
      <div class="lsrc-note" id="${id}-note" role="status"></div>
      <button class="lsrc-send" type="button"><span>Send the light</span>
        <svg class="lsrc-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H21M14 5L21 12L14 19"/></svg>
      </button>`;

    const dial = root.querySelector('.lsrc-dial');
    const range = root.querySelector('.lsrc-range');
    const choices = root.querySelectorAll('.lsrc-choice');
    const rays = root.querySelectorAll('.lsrc-ray');
    const send = root.querySelector('.lsrc-send');
    const note = root.querySelector('.lsrc-note');
    const controller = new AbortController();
    const options = {signal: controller.signal};
    let selected;

    function choose(index, preview = true) {
      selected = index;
      note.textContent = notes[index];
      if (api.route) send.querySelector('span').textContent = api.route(wavelengths[index]).action;
      range.value = index;
      range.setAttribute('aria-valuetext', `${names[index]}, ${wavelengths[index]} nanometers`);
      root.style.setProperty('--lsrc-light', preview ? colors[index] : api.color || colors[index]);
      choices.forEach((choice, i) => {
        choice.setAttribute('aria-pressed', String(i === index));
        rays[i].classList.toggle('lsrc-on', i === index);
      });
      if (preview) api.preview(wavelengths[index]);
    }

    choices.forEach((choice, i) => {
      root.style.setProperty('--lsrc-' + names[i].toLowerCase(), colors[i]);
      choice.addEventListener('click', () => choose(i), options);
      choice.addEventListener('keydown', event => {
        const next = {ArrowLeft: i - 1, ArrowRight: i + 1, ArrowDown: i - 1, ArrowUp: i + 1, Home: 0, End: 2}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        const index = Math.max(0, Math.min(2, next));
        choose(index);
        choices[index].focus({preventScroll: true});
      }, options);
    });
    // The visible spectrum extends beyond the two outer thumb positions.
    // A drag starting in either margin should work just like a native range drag.
    function dragMargin(event) {
      const rect = dial.getBoundingClientRect();
      const index = Math.floor(3 * (event.clientX - rect.left) / rect.width);
      const next = Math.max(0, Math.min(2, index));
      if (next !== selected) choose(next);
    }
    dial.addEventListener('pointerdown', event => {
      if (event.target !== dial || !event.isPrimary || event.button !== 0) return;
      range.focus({preventScroll: true});
      dial.setPointerCapture(event.pointerId);
      dragMargin(event);
    }, options);
    dial.addEventListener('pointermove', event => {
      if (dial.hasPointerCapture(event.pointerId)) dragMargin(event);
    }, options);
    dial.addEventListener('touchstart', event => event.stopPropagation(), {...options, passive: true});
    range.addEventListener('input', () => choose(range.valueAsNumber), options);
    range.addEventListener('keydown', event => {
      if (/^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown)$/.test(event.key)) event.stopPropagation();
    }, options);
    send.addEventListener('click', () => api.complete({nm: wavelengths[selected]}), options);
    api.dial(range, choose, send, 'choose a wavelength');
    choose(wavelengths.includes(api.nm) ? wavelengths.indexOf(api.nm) : 1, false);
    host.append(root);
    return () => {
      controller.abort();
      root.remove();
    };
  };
})();

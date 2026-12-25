(() => {
  'use strict';
  let serial = 0;

  (window.RelayParts ||= {}).harbor = function (host, api) {
    const id = 'lhar-' + ++serial;
    // The three settings belong to this fictional instrument.
    const nm = Number(api.nm);
    const target = api.signal.target;
    const risePerDegree = 1.25;
    const root = document.createElement('div');
    root.className = 'lhar-game';
    root.style.setProperty('--lhar-ray', api.color);
    root.style.setProperty('--lhar-goal', target / 60 * 100 + '%');
    const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
    let seed = 854;
    const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
    const stars = repeat(93, () => {
      const x = Math.floor(random() * 360), y = Math.floor(random() * 77);
      return `<circle cx="${x}" cy="${y}" r="${.28 + random() ** 3 * .68}" opacity="${.2 + random() * .65}"/>`;
    });
    const skyline = repeat(40, i => {
      const h = Math.round(6 + random() ** 2 * 25);
      return `<g transform="translate(${9 * i} ${115 - h})">
        <rect width="10" height="${h}" fill="${i % 3 ? '#1d2b4a' : '#2d3454'}"/>
        <path d="M1 0v${h}" stroke="#ffa172" opacity=".27"/>
        ${i % 4 === 1 ? '<path d="M2 0v-3h4v3M5 -3v-4" stroke="#1d2b4a"/>' : ''}
        ${repeat(Math.floor(h / 5), j => `<path d="M3 ${3 + 5 * j}h1${random() < .4 ? 'm2 0h1' : ''}"
          stroke="${i % 5 ? '#ffd99e' : '#96d4fb'}" stroke-width="1.5" opacity="${.18 + random() * .62}"/>`)}
      </g>`;
    });
    const wakes = repeat(94, i => {
      const x = Math.floor(i < 65 ? 105 + random() * 150 : 165 + random() * 18);
      const y = Math.floor(116 + random() * 38);
      return `<path d="M${x} ${y}h${Math.round(random() * 9 + 1)}"
        stroke="${i < 65 ? '#90b5d4' : '#ffcc8f'}" opacity="${.1 + random() * .45}"/>`;
    });
    const cables = repeat(15, i => {
      const t = (i + 1) / 16;
      return `M${137 + 94 * t} ${96 + 74 * t * (1 - t)}V123`;
    });
    root.innerHTML = `
      <style>
        .lhar-game {color:#fffaf0;font:14px/1.35 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;user-select:none;-webkit-user-select:none}
        .lhar-scene {position:relative;overflow:hidden;border-radius:14px;cursor:grab;touch-action:none}
        .lhar-scene:active {cursor:grabbing}
        .lhar-scene::after {content:"";position:absolute;inset:0;border:1px solid #d7ecff36;border-radius:inherit;pointer-events:none}
        .lhar-scene .lhar-art {display:block;width:100%;height:auto;stroke:none;fill:none;stroke-width:1}
        .lhar-nm,.lhar-cue {position:absolute;top:10px;text-shadow:0 1px 5px #030c1d}
        .lhar-nm {left:12px;font:11px/1.2 var(--mono,monospace);letter-spacing:.04em}
        .lhar-nm::before {content:"";display:inline-block;width:7px;height:7px;margin-right:7px;border-radius:50%;background:var(--lhar-ray);box-shadow:0 0 8px var(--lhar-ray)}
        .lhar-cue {right:12px;display:flex;align-items:center;gap:4px;font-size:12px;line-height:14px}
        .lhar-cue svg {width:14px;height:14px;stroke:#f7ce8c;stroke-width:2}
        .lhar-meter,.lhar-buttons {display:flex;align-items:center;justify-content:space-between;gap:8px}
        .lhar-meter {margin-top:11px;line-height:20px;font-size:13px}
        .lhar-angle {margin-left:6px;color:#f7ce8c;font:14px var(--mono,monospace)}
        .lhar-message {color:#d7e4f1}
        .lhar-rail {position:relative;height:44px;margin:0 1px}
        .lhar-track {position:absolute;inset:20px 12px auto;height:4px;border-radius:4px;background:linear-gradient(to right,#f7ce8c var(--lhar-pos),#506075 var(--lhar-pos))}
        .lhar-track::before,.lhar-track::after {content:"";position:absolute;inset:-3px 0;background:repeating-linear-gradient(90deg,#d9e8ff59 0 1px,transparent 1px 5%)}
        .lhar-track::after {inset:-6px 0;background:repeating-linear-gradient(90deg,#ffdfa877 0 1px,transparent 1px 25%);border-right:1px solid #ffdfa877}
        .lhar-guide {opacity:0}
        .lhar-assisted:not(.lhar-hit) .lhar-guide {opacity:1}
        .lhar-track .lhar-guide {position:absolute;left:var(--lhar-goal);top:-10px;width:2px;height:24px;background:var(--lhar-ray);box-shadow:0 0 6px var(--lhar-ray)}
        .lhar-slider {
          position:relative;display:block;-webkit-appearance:none;appearance:none;width:100%;height:100%;padding:0;margin:0;
          border:0;background:transparent;cursor:ew-resize;touch-action:none;direction:ltr;
          --lhar-ring:0 0 0 3px #0e1626,0 0 12px #f7ce8c40,inset 0 0 0 6px #172a3e;
        }
        .lhar-slider:active {--lhar-ring:0 0 0 3px #0e1626,0 0 15px var(--lhar-ray),inset 0 0 0 4px #172a3e}
        .lhar-slider::-webkit-slider-thumb {
          -webkit-appearance:none;box-sizing:border-box;width:24px;height:24px;border-radius:50%;
          border:2px solid #ffdfa8;background:var(--lhar-ray);box-shadow:var(--lhar-ring)
        }
        .lhar-slider::-moz-range-thumb {
          box-sizing:border-box;width:24px;height:24px;border-radius:50%;
          border:2px solid #ffdfa8;background:var(--lhar-ray);box-shadow:var(--lhar-ring)
        }
        .lhar-slider:focus-visible {outline:2px solid #f7ce8c;outline-offset:1px;border-radius:8px}
        .lhar-buttons {margin-top:4px}
        .lhar-buttons button {min-height:44px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:24px;padding:0 15px;white-space:nowrap}
        .lhar-buttons button:enabled:active {transform:translateY(1px)}
        .lhar-buttons button:focus-visible {outline:2px solid #f7ce8c;outline-offset:2px}
        .lhar-buttons svg {width:17px;height:17px}
        .lhar-hint {border:1px solid #d7ecff45;color:#f7ce8c}
        .lhar-hint[aria-pressed=true] {border-color:#f7ce8c99;background:#f7ce8c12}
        .lhar-next {flex:1;background:linear-gradient(#ffdfaa,#f7ce8c);color:#15151b;font-size:15px;font-weight:600}
        .lhar-next:disabled {background:#d7ecff12;border:1px solid #d7ecff30;color:#a6b1c2;opacity:1}
        .lhar-hit .lhar-message {color:#f7ce8c}
        .lhar-flash {opacity:0;transition:opacity .15s}
        .lhar-tip {transform:scale(.62)}
        .lhar-hit .lhar-tip {transform:scale(1.25)}
        .lhar-hit .lhar-flash {opacity:1}
        @media (hover:hover) {
          .lhar-hint:enabled:hover {background:#233044bd;border-color:#ffdea087}
          .lhar-next:enabled:hover {background:#ffe5b6}
        }
      </style>
      <div class="lhar-scene" aria-hidden="true">
        <svg class="lhar-art" viewBox="0 0 360 154">
          <defs>
            <linearGradient id="${id}-sky" x2="0" y2="1">
              <stop stop-color="#06152b"/><stop offset=".31" stop-color="#213f70"/>
              <stop offset=".54" stop-color="#825377"/><stop offset=".69" stop-color="#ffa572"/>
            </linearGradient>
            <linearGradient id="${id}-bay" x2="0" y2="1">
              <stop stop-color="#486084"/><stop offset=".36" stop-color="#203d61"/><stop offset="1" stop-color="#08162c"/>
            </linearGradient>
            <linearGradient id="${id}-glass" x2=".95" y2=".6">
              <stop stop-color="#efffff"/><stop offset=".35" stop-color="#77eaff" stop-opacity=".85"/>
              <stop offset=".66" stop-color="#3278a4" stop-opacity=".48"/><stop offset="1" stop-color="#bc94f9"/>
            </linearGradient>
            <radialGradient id="${id}-glow">
              <stop stop-color="#fffadf"/><stop offset=".18" stop-color="var(--lhar-ray)" stop-opacity=".85"/>
              <stop offset="1" stop-color="var(--lhar-ray)" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${id}-haze">
              <stop stop-color="#ffe4af" stop-opacity=".6"/><stop offset="1" stop-color="#ffb170" stop-opacity="0"/>
            </radialGradient>
            <path id="${id}-ray" class="lhar-ray"/>
          </defs>
          <rect width="360" height="154" fill="url(#${id}-sky)"/>
          <ellipse cx="176" cy="106" rx="146" ry="48" fill="url(#${id}-haze)"/>
          <g fill="#e1efff">${stars}</g>
          <path fill="#fff5d5" d="M111 23l1 4 3 1-3 1-1 4-1-4-3-1 3-1ZM221 11l.8 3 2.2 1-2.2 1-.8 3-.8-3-2.2-1 2.2-1Z"/>
          <circle cx="171" cy="32" r="36" fill="url(#${id}-haze)" opacity=".6"/>
          <path fill="#ffe1ae" d="M168 21a12 12 0 1 0 15 14 13 13 0 0 1-15-14Z"/>
          <path fill="#ffcaa3" opacity=".23" d="M119 47q23-5 38-1l38 1ZM181 42q22-3 30 0l17 1ZM8 69l56-3 20 2ZM221 70l27-4 19 3Z"/>
          <path fill="#704e71" opacity=".79" d="M0 81L37 70 49 79 61 76 88 93 131 82 167 96 212 76 236 84 279 72 312 85 360 64V116H0Z"/>
          <path fill="#3c3b60" d="M0 89L41 95 92 83 126 95 144 92 193 105 232 89 258 94 320 79 360 88V115H0Z"/>
          <g fill="#202c4c">${skyline}</g>
          <path fill="url(#${id}-bay)" d="M0 115H360V154H0Z"/>
          <path stroke="#fdd3a0" stroke-dasharray="2 5 1 6" d="M0 115H360"/>
          <g stroke-width=".85">${wakes}</g>
          <g stroke="#0a172c">
            <path d="M103 123H263M137 93V133M231 93V133M133 133H141M227 133H235" stroke-width="3"/>
            <path d="M103 119Q127 113 137 96Q184 133 231 96Q243 114 263 119" stroke-width="1.4"/>
            <path d="${cables}"/>
            <path d="M107 121H262" stroke="#f9ce8a" stroke-dasharray="1 6"/>
            <path d="M137 92v1M231 92v1" stroke="#ffb07b" stroke-width="2.2"/>
          </g>
          <path d="M197 143H215L210 146H201Z" fill="#060f21"/>
          <path d="M205 132V142H199Z" fill="#efc693" opacity=".84"/>
          <path d="M207 134L212 142H207Z" fill="#ad826d"/>
          <path fill="#081526" d="M0 132H43V122H62L73 100H91L100 122H119V154H0ZM255 104H360V154H259V110H255Z"/>
          <path stroke="#b48b69" stroke-width="2" d="M42 122H119M255 104H360"/>
          <path stroke="#182d46" stroke-width="4" d="M42 125H119M257 107H360"/>
          <path stroke="#dfae75" stroke-linecap="butt" stroke-width="5" stroke-dasharray="4 5 4 8" d="M48 134H113M269 117H359M269 128H327"/>
          <path stroke="#35516a" stroke-linecap="butt" stroke-width="5" stroke-dasharray="4 5 4 8" d="M48 146H113M332 128H359M269 139H353"/>
          <g stroke="#071021" stroke-width="2.4" fill="#121e37">
            <path d="M301 62L286 103M301 62L310 103M300 70V102"/>
            <path d="M285 54L309 53 310 59 288 66Z" fill="#bd945c"/>
            <path d="M297 55L307 54M302 54L303 60" stroke="#ffdfaa" stroke-width="1.1"/>
            <path d="M308 56L319 54" stroke-width="4"/>
            <path d="M322 77L318 102M325 77L333 102" stroke-width="5"/>
            <path d="M318 63Q330 58 332 82L316 83Z" fill="#25395c"/>
            <circle cx="323" cy="55" r="6" fill="#fac39c"/>
            <path d="M316 52Q318 42 326 46Q332 48 330 58L325 56V52Z"/>
            <path d="M319 47Q328 42 330 53" stroke="#a27e6d" stroke-width="1.1"/>
            <path d="M323 66L314 71 308 62" fill="none" stroke-width="5"/>
            <path d="M319 62Q330 58 336 63T349 60" fill="none" stroke="#df865b" stroke-width="3"/>
            <path d="M319 61Q326 59 333 62" stroke="#ffd093" stroke-width="1.1"/>
            <path d="M315 102H319M330 102H334" stroke-width="3"/>
          </g>
          <g transform="translate(82 84)">
            <circle r="33" fill="#081a32" stroke="#94aec8" stroke-opacity=".7"/>
            <path d="M-32 0A32 32 0 0 1 32 0" stroke="#edd2a6" stroke-width="1.3"/>
            ${repeat(36, i => `<path d="M0 -30v${i % 3 ? 2 : 4}" transform="rotate(${i * 10})" stroke="#ffd89a" opacity="${i % 3 ? .5 : .96}"/>`)}
            <circle r="24" fill="#314e6b" fill-opacity=".4" stroke="#557b9b"/>
          </g>
          <circle cx="286" cy="60" r="9" fill="#0c1b2b"/>
          <path class="lhar-guide" d="M82 84L286 60" stroke="#ffedbd" stroke-width="1.45" stroke-dasharray="4 5"/>
          <g stroke="var(--lhar-ray)">
            <use href="#${id}-ray" stroke-width="14" opacity=".12"/>
            <use href="#${id}-ray" stroke-width="7" opacity=".35"/>
            <use href="#${id}-ray" stroke-width="3.3"/>
            <use href="#${id}-ray" stroke="#fffaf0" stroke-width="1"/>
          </g>
          <g transform="translate(82 84)">
            <g class="lhar-prism">
              <path d="M0 -25L23 14H-23Z" stroke="#e1faff" stroke-width="1.5" fill="url(#${id}-glass)"/>
              <path fill="#d5fbff" fill-opacity=".53" d="M0 -25L-5 5 -23 14Z"/>
              <path fill="var(--lhar-ray)" fill-opacity=".42" d="M-5 5L-23 14H23Z"/>
              <path d="M0 -25L-5 5 -23 14M-5 5L23 14" stroke="#f3ffff" stroke-opacity=".8"/>
              <path d="M-15 6L-4 -13M-10 2L-6 -5" stroke="#fff" opacity=".78"/>
              <path d="M-5 -36L0 -31 5 -36Z" fill="#f7ce8c"/>
            </g>
            <circle r="12" fill="url(#${id}-glow)"/>
          </g>
          <g transform="translate(286 60)" stroke="#ffe0a2">
            <circle r="14" stroke-dasharray="2 4.28" opacity=".8"/>
            <circle r="9" stroke-width="1.8"/>
            <circle r="4.5" stroke-opacity=".78"/>
            <path d="M-18 0h6M12 0h6M0 -18v6M0 12v6"/>
            <g class="lhar-flash">
              <circle r="29" stroke="none" fill="url(#${id}-glow)"/>
              <path d="M-11 -11l-5 -5M11 -11l4 -4M-11 11l-4 4M11 11l5 5" stroke="#fff6c8" stroke-width="1.6"/>
            </g>
          </g>
          <g class="lhar-endpoint"><g class="lhar-tip">
            <circle r="10" fill="url(#${id}-glow)"/>
            <path d="M0 -7Q0 0 7 0Q0 0 0 7Q0 0 -7 0Q0 0 0 -7" fill="#fffbed"/>
          </g></g>
        </svg>
        <span class="lhar-nm">${api.signal.percent}% received</span>
        <span class="lhar-cue">
          <svg viewBox="0 0 20 20"><path d="M10 1V19M6 5L10 1L14 5M6 15L10 19L14 15"/></svg>
          Drag to the ring
        </span>
      </div>
      <div class="lhar-meter">
        <label for="${id}-tilt">Prism tilt <span class="lhar-angle" aria-hidden="true"></span></label>
        <span class="lhar-message" id="${id}-status" role="status" aria-atomic="true"></span>
      </div>
      <div class="lhar-rail">
        <div class="lhar-track"><i class="lhar-guide"></i></div>
        <input id="${id}-tilt" class="lhar-slider" type="range" min="0" max="60" step="1" value="6"
          aria-describedby="${id}-help ${id}-status">
        <span id="${id}-help" hidden>Aim the ${nm} nanometer beam at the stargazer’s rooftop receiver in Port Aurora. Use the up or right arrow to raise it, down or left to lower it.</span>
      </div>
      <div class="lhar-buttons">
        <button type="button" class="lhar-hint" aria-pressed="false">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2V8M16 5H22"/></svg>
          Hint
        </button>
        <button type="button" class="lhar-next" disabled>Continue
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12H21M14 5L21 12L14 19"/></svg>
        </button>
      </div>`;
    host.append(root);

    const find = name => root.querySelector('.lhar-' + name);
    const scene = find('scene'), slider = find('slider'), hint = find('hint'), next = find('next');
    const ray = find('ray'), track = find('track');
    const tip = find('endpoint'), prism = find('prism'), angleText = find('angle'), message = find('message');
    const cue = find('cue');
    let angle, aligned, drag, assisted = false, guiding = false, done = false;
    function report() {
      const direction = aligned ? '✓ Aligned' : angle < target ? '↑ Aim higher' : '↓ Aim lower';
      const status = guiding && !aligned ? direction + ' · ' + target + '°' : direction;
      if (message.textContent !== status) message.textContent = status;
    }

    function aim(value) {
      const tilt = Math.max(0, Math.min(60, Math.round(value)));
      if (done || angle === tilt) return;
      if (angle !== undefined) cue.hidden = true;
      angle = tilt;
      slider.value = tilt;
      slider.setAttribute('aria-valuetext', tilt + (tilt === 1 ? ' degree' : ' degrees'));
      angleText.textContent = tilt + '°';
      track.style.setProperty('--lhar-pos', tilt / 60 * 100 + '%');
      const delta = target - tilt;
      aligned = Math.abs(delta) <= 3;
      const y = aligned ? 60 : 60 + delta * risePerDegree;
      ray.setAttribute('d', `M0 36L82 84L286 ${y}`);
      tip.setAttribute('transform', `translate(286 ${y})`);
      prism.setAttribute('transform', `rotate(${30 - tilt})`);
      root.classList.toggle('lhar-hit', aligned);
      hint.disabled = aligned;
      next.disabled = !aligned;
      report();
      // Share a single error scale across colors, just like the drawing.
      api.preview(aligned ? 0 : delta / 42);
    }

    slider.oninput = () => aim(slider.valueAsNumber);
    slider.onkeydown = event => {
      if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(event.key)) event.stopPropagation();
    };
    root.ontouchstart = root.ontouchmove = event => event.stopPropagation();
    scene.onpointerdown = event => {
      if (done || drag || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      scene.setPointerCapture(event.pointerId);
      const {width, height} = scene.getBoundingClientRect();
      drag = {pointer: event.pointerId, x: event.clientX, y: event.clientY, angle, width, height};
      slider.focus({preventScroll: true});
    };
    scene.onpointermove = event => {
      if (drag?.pointer !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = drag.y - event.clientY;
      if (!drag.axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return;
        drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      // Vertical drags follow the end of the ray. Horizontal drags mirror the dial.
      aim(drag.angle + (drag.axis === 'y' ? dy * 154 / (drag.height * risePerDegree) : dx * 60 / drag.width));
    };
    scene.onpointerup = scene.onpointercancel = scene.onlostpointercapture = event => {
      if (drag?.pointer === event.pointerId) drag = null;
    };
    hint.onclick = () => {
      if (done || aligned) return;
      guiding = !guiding;
      assisted = true;
      hint.setAttribute('aria-pressed', String(guiding));
      root.classList.toggle('lhar-assisted', guiding);
      report();
      slider.focus({preventScroll: true});
    };
    next.onclick = () => {
      if (done || !aligned) return;
      done = true;
      next.disabled = true;
      api.complete({angle, assisted});
    };
    api.dial(slider, aim, next, 'tilt the prism');
    api.remember(() => ({setting:angle,assisted,guiding}));
    assisted = !!api.saved.assisted;
    guiding = assisted && !!api.saved.guiding;
    hint.setAttribute('aria-pressed',String(guiding));
    root.classList.toggle('lhar-assisted',guiding);
    aim(api.saved.setting ?? slider.valueAsNumber);
    cue.hidden = aligned || guiding;
    return () => {
      done = true;
      if (drag && scene.hasPointerCapture(drag.pointer)) scene.releasePointerCapture(drag.pointer);
      drag = null;
      root.ontouchstart = root.ontouchmove = null;
      slider.oninput = slider.onkeydown = hint.onclick = next.onclick = null;
      scene.onpointerdown = scene.onpointermove = scene.onpointerup = scene.onpointercancel = scene.onlostpointercapture = null;
      root.remove();
    };
  };
})();

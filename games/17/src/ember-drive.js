"use strict";

const EmberDrive = (() => {
  const stopped = 112;
  const degrees = value => Math.max(0, Math.min(180, Math.round(Number(value) || 0)));
  const shaftAngle = state => state.spare ? degrees(state.angle) : stopped;
  const turn = angle => `rotate(${angle})`;
  const bearing = (x, y) => Math.atan2(x, -y) * 180 / Math.PI;
  const stripe = angle => `translate(0 ${-12 * Math.cos(angle * Math.PI / 180)})`;
  const valueText = state => `${degrees(state.angle)} degrees. Camera shaft ${shaftAngle(state)} degrees.`;
  const swapLabel = state => state.spare ? 'Refit original coupling' : 'Fit spare coupling';
  const fitted = state => state.spare ? 'Spare coupling' : 'Original coupling';
  const bindings = new WeakMap();
  let serial = 0;

  function repeat(count, draw) {
    return Array.from({length:count}, (_, index) => draw(index)).join('');
  }

  function plate(id, angle, output) {
    return `<svg class="ed-plate" viewBox="0 0 640 244" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}-steel" x1="0" x2=".28" y2="1">
          <stop stop-color="#f8eaca"/><stop offset=".18" stop-color="#849d9d"/>
          <stop offset=".44" stop-color="#425969"/><stop offset=".72" stop-color="#22313e"/>
          <stop offset=".94" stop-color="#65787c"/><stop offset="1" stop-color="#a4ac99"/>
        </linearGradient>
        <linearGradient id="${id}-copper" x1=".2" x2=".73" y2="1">
          <stop stop-color="#fff1ba"/><stop offset=".24" stop-color="#edaa6b"/>
          <stop offset=".48" stop-color="#b35b34"/><stop offset=".77" stop-color="#743b2a"/>
          <stop offset="1" stop-color="#cd8247"/>
        </linearGradient>
        <linearGradient id="${id}-axle" x2="0" y2="1">
          <stop stop-color="#253847"/><stop offset=".14" stop-color="#91aea9"/>
          <stop offset=".25" stop-color="#e4e6cc"/><stop offset=".45" stop-color="#657e86"/>
          <stop offset=".75" stop-color="#334959"/><stop offset=".95" stop-color="#657983"/>
          <stop offset="1" stop-color="#182935"/>
        </linearGradient>
        <linearGradient id="${id}-sleeve" x2="0" y2="1">
          <stop stop-color="#855139"/><stop offset=".08" stop-color="#e3a165"/>
          <stop offset=".22" stop-color="#ffdc97"/><stop offset=".44" stop-color="#c57340"/>
          <stop offset=".77" stop-color="#824128"/><stop offset=".92" stop-color="#b36b3e"/>
          <stop offset="1" stop-color="#6f3b2b"/>
        </linearGradient>
        <pattern id="${id}-hatch" width="4.3" height="4.3" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M1 0v4.3" stroke="#0a1823" stroke-width="1.25"/>
        </pattern>
        <pattern id="${id}-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#7899a4" stroke-width=".65"/>
          <path d="M0 2v-2h2" fill="none" stroke="#b6cecd" stroke-width="1.5"/>
        </pattern>
        <g id="${id}-screw">
          <circle r="5.6" fill="#09131d" stroke="#778886" stroke-width=".8"/>
          <circle r="4.1" fill="url(#${id}-steel)"/>
          <path d="M-3.1 1.5 3.1-1.5" stroke="#111e2a" stroke-width="1.8"/>
        </g>
      </defs>
      <rect width="640" height="244" fill="url(#${id}-grid)" opacity=".28"/>
      <path d="M9 34V10h24m574 0h24v24M9 210v24h24m574 0h24v-24" fill="none" stroke="#69818b" opacity=".66"/>
      ${coupling(id, angle, output)}
      ${wheel(id, angle, output)}
      ${viewfinder(id, output)}
    </svg>`;
  }

  function coupling(id, angle, output) {
    return `<g transform="translate(299 122)">
      <path d="M-104-32H85V43H-104Z" fill="#050c14" opacity=".55"/>
      <path d="M-100-19H87V19H-100Z" fill="url(#${id}-axle)" stroke="#07131c" stroke-width="3"/>
      <path d="M-52-18v36m5-36v36m92-36v36m5-36v36" stroke="#24333b" stroke-width="2"/>
      <path d="M-48-18v36m95-36v36" stroke="#bccbc1" stroke-width="1.3"/>
      <g fill="url(#${id}-axle)" stroke="#0b1821" stroke-width="2">
        <path d="M-88-28h21l5 4v48l-5 4h-21zM86-28H65l-5 4v48l5 4h21z"/>
        <path d="M-92-31h16v62h-16zM90-31H74v62h16z"/>
      </g>
      <path d="M-76-28h8v56h-8zM67-28h7v56h-7z" fill="url(#${id}-hatch)" opacity=".7"/>
      <path d="M-4-17H4V17H-4Z" fill="#0b1621"/>
      <g stroke="#172532" stroke-width="1.2">
        <path class="ed-in-stripe" transform="${stripe(angle)}" d="M-60-3H-2V3H-60Z" fill="#fff9dc"/>
        <path class="ed-out-stripe" transform="${stripe(output)}" d="M2-3H58V3H2Z" fill="#fff9dc"/>
      </g>
      <path d="M-40-34l7-7h66l7 7V34l-7 7h-66l-7-7ZM-40-16v32h80v-32Z" fill="url(#${id}-sleeve)" fill-rule="evenodd" stroke="#291f1d" stroke-width="2.5"/>
      <path d="M-40-16h80l-6-6h-68ZM-40 16h80l-6 7h-68Z" fill="#64432e" stroke="#31251e" stroke-width="1.4"/>
      <path d="M-40 16h80l-6 7h-68ZM-39-16h78l-6-6h-66Z" fill="url(#${id}-hatch)"/>
      <path d="M-37-35l5-4h63m-62 62h62M-39-16h78M-33 38h65" stroke="#ffcd84" fill="none" stroke-width="1.8"/>
      <path d="M-32-37v14m4-15v15m56-15v15m4-15v15M-32 24v13m4-13v13m56-13v13m4-13v13" stroke="#75422c" stroke-width="1.6"/>
      <g class="ed-original" stroke-linejoin="round" fill="none">
        <path d="m6-41-6 7 5 5-9 5 3 8M0 16l-5 7 7 5-6 5 4 8" stroke="#ffdb96" stroke-width="6"/>
        <path d="m4-41-6 7 5 5-9 5 3 8M-2 16l-5 7 7 5-6 5 4 8" stroke="#291e1a" stroke-width="4"/>
        <path d="m-2-34-7-1-5 3m7 55-7 2-3 5" stroke="#492719" stroke-width="2"/>
      </g>
      <g class="ed-spare">
        <path d="M-20-35h40v9h-40zM-20 27h40v8h-40z" fill="#17453f" stroke="#ffda91" stroke-width="1.4"/>
        <path d="M-14-31h28M-14 31h28" stroke="#80e9c9" stroke-width="2.5"/>
      </g>
      <g fill="none" stroke="#8fa9ac" stroke-width="1.35">
        <path d="M-37-48v-9h74v9M0-57v-11M-37 48v9h74v-9M0 57v11"/>
        <path d="M-23 81H23m-6-6 6 6-6 6" stroke-dasharray="4 2"/>
      </g>
      <text x="0" y="-75" text-anchor="middle" fill="#c6d6d4" font-size="12" font-weight="600" letter-spacing="1.2">COLLAR</text>
    </g>`;
  }

  function wheel(id, angle, output) {
    return `<g transform="translate(127 122)">
      <circle cy="5" r="112" fill="#070e17"/>
      <circle r="110" fill="url(#${id}-steel)" stroke="#111f2a" stroke-width="3"/>
      <circle r="106" fill="#162634" stroke="#091521" stroke-width="2"/>
      <path d="M-104 0a104 104 0 0 1 208 0" fill="#0b1823" stroke="#69808a" stroke-width="1"/>
      <g stroke="#c3d1c9">
        ${repeat(37, i => `<path transform="rotate(${i * 5})" d="M-101 0h${i % 3 || i === 36 ? 5 : 10}" stroke-width="${i % 3 ? 1.1 : 2.3}"/>`)}
      </g>
      <g text-anchor="middle" fill="#dbe4d9" font-size="12" font-weight="600">
        <text x="-84" y="4">0</text><text x="0" y="-79">90</text><text x="85" y="4">180</text>
      </g>
      <path d="M-100 11A101 101 0 0 0 100 11M-93 12A94 94 0 0 0 93 12" fill="none" stroke="#47606e" stroke-width="1.4"/>
      ${[-58, 58].map(x => `<use href="#${id}-screw" x="${x}" y="67"/>`).join('')}
      <path d="M-82 24l8 3m-12 1 10 5m-6 1 9 4m155-14-8 3m12 1-10 5m6 1-9 4" stroke="#667b7c" stroke-width="1.2"/>
      <path d="M-26 83h52m-7-6 7 6-7 6m-38-12-7 6 7 6" fill="none" stroke="#f6ba7b" stroke-width="2" stroke-linejoin="round"/>
      <circle r="73" fill="url(#${id}-steel)" stroke="#0a131a" stroke-width="3.5"/>
      <circle r="68" fill="#204b50" stroke="#123039" stroke-width="1.6"/>
      <circle r="64" fill="none" stroke="#57888a" stroke-width="4" stroke-dasharray="1 3.02"/>
      <circle r="59" fill="url(#${id}-sleeve)" stroke="#0c202a" stroke-width="2"/>
      <circle r="55" fill="none" stroke="#693b25" stroke-width="1.3"/>
      <circle r="50" fill="#07131c" stroke="#ffbe72" stroke-width="1.8"/>
      <g class="ed-original" fill="none" stroke-linejoin="round">
        <path d="M-42 42l8-1-1-8 6 7 4 3" stroke="#ffdf96" stroke-width="5"/>
        <path d="M-43 42l7-2 1-7 4 7 5 3" stroke="#1b1519" stroke-width="3.4"/>
      </g>
      <circle class="ed-spare" r="48" stroke="#97e5c4" stroke-width="5" fill="#132f31"/>
      <g class="ed-shaft" transform="${turn(output)}">
        <path d="M-74 0-61-8H-50V8H-61Z" fill="#82eed4" stroke="#092e32" stroke-width="1.9"/>
        <path d="M-66 0h12" stroke="#174c50" stroke-width="2"/>
      </g>
      <circle r="45" fill="url(#${id}-copper)" stroke="#060e17" stroke-width="2.2"/>
      <circle r="41.5" stroke="#613826" fill="none" stroke-width="4" stroke-dasharray="1.5 2.57"/>
      <circle r="37.5" stroke="#f3bd83" fill="url(#${id}-copper)" stroke-width="1.5"/>
      <g class="ed-motor" transform="${turn(angle)}">
        <path d="M-46 0-37-7H-15V7H-37Z" fill="#ff9a4a" stroke="#582e20" stroke-width="2.3"/>
        <path d="M-41 0h24" stroke="#ffefc0" stroke-width="3.4"/>
        <g fill="#713927" stroke="#eca875" stroke-width="1.2">
          ${repeat(5, i => `<circle transform="rotate(${60 + i * 60})" cx="-29" r="3.6"/>`)}
        </g>
        <circle r="21" fill="#603525" stroke="#f5b578" stroke-width="1.8"/>
        <path d="M-17 0-8.5-15h17L17 0 8.5 15h-17Z" fill="url(#${id}-steel)" stroke="#261d19" stroke-width="2"/>
        <circle r="10" fill="#172733" stroke="#d7ccaa" stroke-width="1.5"/>
        <path d="M-6 0H6" stroke="#90a5a3" stroke-width="3.5"/>
      </g>
      <circle class="ed-dial" r="110" fill="transparent"/>
    </g>`;
  }

  function burst(x, y, radius, count, color) {
    return `<g transform="translate(${x} ${y}) scale(${radius / 30})">
      ${repeat(count, i => {
        const theta = i * 2 * Math.PI / count;
        const r = 27 + 3 * Math.cos(i * 5);
        const a = r * Math.cos(theta), b = r * Math.sin(theta);
        return `<path d="M${a * .08} ${b * .08}Q${a * .65} ${b * .72} ${a} ${b + 6}" fill="none" stroke="${i % 3 ? color : '#fff3ba'}" stroke-width="1.25"/>
          <circle cx="${a}" cy="${b + 8}" r="1" fill="#fff4b8"/>`;
      })}
      <path d="M0-8 1.5-2 7 0 1.5 2 0 8-1.5 2-7 0-1.5-2Z" fill="#ffecc0"/>
    </g>`;
  }

  // The gate and level reference stay on the bench. As in the case film,
  // a clockwise turn of the camera rolls the picture counterclockwise.
  function viewfinder(id, output) {
    return `<g transform="translate(489 122)">
      <defs>
        <clipPath id="${id}-gate"><rect x="-111" y="-75" width="222" height="150" rx="4"/></clipPath>
        <linearGradient id="${id}-sky" x2="0" y2="1">
          <stop stop-color="#061028"/><stop offset=".46" stop-color="#0e254a"/>
          <stop offset=".77" stop-color="#23547c"/><stop offset=".92" stop-color="#53919b"/>
          <stop offset="1" stop-color="#ffb687"/>
        </linearGradient>
        <linearGradient id="${id}-water" x2="0" y2="1">
          <stop stop-color="#5ca6a8"/><stop offset=".12" stop-color="#256788"/>
          <stop offset=".41" stop-color="#123750"/><stop offset="1" stop-color="#06142c"/>
        </linearGradient>
        <radialGradient id="${id}-glow">
          <stop stop-color="#ffed96" stop-opacity=".9"/><stop offset=".22" stop-color="#ffb463" stop-opacity=".42"/>
          <stop offset="1" stop-color="#ff7850" stop-opacity="0"/>
        </radialGradient>
        <pattern id="${id}-ripples" width="53" height="27" patternUnits="userSpaceOnUse">
          <path d="M0 5h14m14 4h23M7 15h20m-7 8h13M43 2h7M3 19h8m25-5h6" stroke="#9cd8c9" stroke-width=".85"/>
          <path d="M2 9h15m17-4h7M26 18h16M6 24h7m30-2h10" stroke="#06162d" stroke-width="1.7"/>
        </pattern>
        <pattern id="${id}-stars" width="81" height="57" patternUnits="userSpaceOnUse">
          <path d="M11 7h1m48 4h1M33 18h1m-28 9h1m68 16h1M34 52h1M44 32h1" stroke="#fbf4d0" stroke-width="1.2"/>
          <path d="M49 40h5m-2.5-3v6" stroke="#caf5ee" stroke-width=".9"/>
        </pattern>
      </defs>
      <rect x="-132" y="-97" width="268" height="207" rx="15" fill="#060f18"/>
      <rect x="-133" y="-103" width="266" height="206" rx="15" fill="url(#${id}-steel)" stroke="#07131e" stroke-width="3"/>
      <rect x="-128" y="-98" width="256" height="196" rx="11" fill="#162635" stroke="#243842" stroke-width="2"/>
      <rect x="-116" y="-80" width="232" height="160" rx="6" fill="#070e18" stroke="#76888c" stroke-width="1.6"/>
      ${[-88, 88].map(y => `<g transform="translate(0 ${y})">
        <use href="#${id}-screw" x="-117"/><use href="#${id}-screw" x="117"/>
        ${repeat(15, i => `<rect x="${i * 14 - 102}" y="-3.5" width="8" height="7" rx="1.4" fill="#07121d" stroke="#506472" stroke-width=".8"/>`)}
      </g>`).join('')}
      <g clip-path="url(#${id}-gate)">
        <g class="ed-picture" transform="${turn(-output)}">
          <path d="M-145-145h290V0h-290Z" fill="url(#${id}-sky)"/>
          <path d="M-145-145h290v124h-290Z" fill="url(#${id}-stars)" opacity=".8"/>
          <path d="m-143-36 25-2 16-6 28 3 21 5 35 1-27 4-68-3ZM1-19l31-5 17 2 22-4 30 3 37 4Z" fill="#ffd7b3" opacity=".29"/>
          <circle cx="40" cy="-37" r="44" fill="url(#${id}-glow)"/>
          <path d="M13-1Q38-22 40-37M84-4Q78-18 83-24M-30-13Q-18-32-14-55" stroke="#ffc37e" stroke-width="1" stroke-dasharray="1.5 2.3" fill="none"/>
          ${burst(40, -37, 29, 22, '#ffb054')}
          ${burst(-14, -55, 14, 14, '#ff9261')}
          ${burst(83, -24, 16, 15, '#ff7963')}
          <path d="M-145-6l27-5 13 3 15-6 22 5 17 2 30-7 21 9 16-4 17 2 10-5 17 6 22-5 9 1 32-7 15 13 9 1V2h-292Z" fill="#214361"/>
          <path d="M-145 0h290v145h-290Z" fill="url(#${id}-water)"/>
          <path d="M-145 0h290v145h-290Z" fill="url(#${id}-ripples)" opacity=".38"/>
          <path d="M145-24 112-27 90-18 70-12 44 2 97 8 145 22Z" fill="#0b1c34"/>
          <path d="M85-15v-8a9 9 0 0 1 18 0v9ZM82-23h24v3H82Z" fill="#10223a" stroke="#ffbf78" stroke-width="1"/>
          <path d="M86-19h16m-29 9h15m-26 7h21m18-6h13" stroke="#ffcb7a" stroke-dasharray="3 2" stroke-width="2.4"/>
          <path d="M-145-10-88-5-45-4-25 3H-145Z" fill="#0b1d34"/>
          <path d="M-123-4h39l37 3M-34 0H51" stroke="#ffe0a2" stroke-width="1.4"/>
          <g transform="translate(-48 -12)" fill="none" stroke="#ffbf74">
            <path d="M-24 25 0-3 19 23M-73 33 23 23" stroke="#0a1525" stroke-width="4"/>
            <path d="M-73 31 23 21" stroke-width="2" stroke-dasharray="3 2"/>
            <circle r="26" stroke-width="2"/><circle r="22.5" stroke="#ffc7a6" stroke-width="1"/>
            ${repeat(12, i => `<g transform="rotate(${i * 30})">
              <path d="M0 0V-26" stroke-width=".95"/><circle cy="-26" r="2" fill="#fff3ba"/>
            </g>`)}
            <circle r="4" fill="#ff8447" stroke="#fff3bf"/>
          </g>
          ${repeat(18, i => `<path d="M${30 + 7 * Math.sin(i * 8)} ${4 + i * 3.65}h${9 + 12 * Math.cos(i * 2)}" stroke="${i % 3 ? '#ffb663' : '#ffeb9e'}" stroke-width="1.65" opacity="${.95 - i * .036}"/>`)}
          <g transform="translate(24 27)" stroke-linejoin="round">
            <path d="M-27 0h54l-6 6h-40zM-16-6h32v6h-32ZM-9-11H9v5H-9Z" fill="#101932" stroke="#ef9a5c" stroke-width="1.1"/>
            <path d="M0-11v-13l9 2-9 2M-22-2Q-8-4 0-20 8-4 22-2" fill="none" stroke="#ffc36d" stroke-width="1.2"/>
            <path d="M-13-3h26M-7-8H7" stroke="#ffea91" stroke-dasharray="3 2" stroke-width="2.4"/>
            <path d="M-19 8H17M-9 11H7m-20 4H4m-9 4H7m-13 6H2" stroke="#f59b54" stroke-width="1.4"/>
          </g>
        </g>
        <path d="M-111 0H111" stroke="#041022" stroke-opacity=".68" stroke-width="3"/>
        <path d="M-111 0H111" stroke="#fffae5" stroke-dasharray="8 5" stroke-width="1.6"/>
        <path d="M-111-6l12 6-12 6M111-6 99 0l12 6" fill="#fff5d5" stroke="#19314a" stroke-width="1"/>
        <path d="M-99-52v-11h14m170 0h14v11M-99 52v11h14m170 0h14V52M0-8V8" stroke="#fffbea" stroke-width="1.7" fill="none" opacity=".89"/>
      </g>
    </g>`;
  }

  function observation(state) {
    if (state.tried === 3)
      return 'Only the spare keeps the marks together. With the split collar the camera stays at 112° even with the wings level. Check the pod angle when the picture comes back on air.';
    if (state.spare) {
      if (state.tried & 2) return 'The camera turns with the motor. Refit the original coupling and try the same turn.';
      return 'The spare coupling is fitted on the bench. Turn the motor and watch the two white marks on the shaft.';
    }
    if (state.tried & 1) return 'The motor slips inside the split collar. The shaft stays at 112°. Fit the spare coupling and try another turn.';
    if (state.tried & 2) return 'The original coupling is back on the bench. Turn the motor again and compare the two white marks.';
    return 'Drag the copper dial or move the slider. Watch the white marks on the shaft and the horizon in the camera. Try both couplings.';
  }

  function render(state) {
    const angle = degrees(state.angle);
    const id = 'ember-drive-' + (++serial);
    return `<section class="ember-drive" aria-label="Camera drive bench test" data-spare="${!!state.spare}">
      <div class="ed-board">
        <div class="ed-meters">
          <div><span>Motor</span><b class="ed-input">${angle}°</b></div>
          <div><span>Camera shaft</span><b class="ed-output">${shaftAngle(state)}°</b></div>
        </div>
        ${plate(id, angle, shaftAngle(state))}
        <div class="ed-key">
          <span><svg viewBox="0 0 22 16" aria-hidden="true">
            <path d="M1 6h20v4H1zM6 3h10v10H6z" fill="#121d28" stroke="currentColor" stroke-width="1.5"/>
            <path class="ed-original" d="m12 3-2 4 2 2-2 4" fill="none" stroke="currentColor" stroke-width="1.5"/>
          </svg><span class="ed-fitted">${fitted(state)}</span></span>
          <span><svg viewBox="0 0 24 16" aria-hidden="true"><path d="M0 8h9l3 3 3-3h9M12 4v2" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>Wings level · 0°</span>
        </div>
      </div>
      <div class="ed-tools">
        <div class="ed-control" role="group" aria-label="Turn motor">
          <button type="button" class="ed-back" aria-label="Turn motor back 15 degrees" ${!angle ? 'disabled' : ''}>−15°</button>
          <input type="range" aria-label="Motor angle" aria-describedby="${id}-note" min="0" max="180" step="1" value="${angle}"
            aria-valuetext="${valueText(state)}" style="--ed-fill:${angle / 1.8}%">
          <button type="button" class="ed-forward" aria-label="Turn motor forward 15 degrees" ${angle === 180 ? 'disabled' : ''}>+15°</button>
        </div>
        <button type="button" class="ed-swap">
          <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
            <path d="M3 7h15l-4-4M19 15H4l4 4"/>
          </svg><span>${swapLabel(state)}</span>
        </button>
      </div>
      <p class="ed-note" id="${id}-note">${observation(state)}</p>
      <span class="ed-announcement" role="status" aria-atomic="true"></span>
    </section>`;
  }

  function bind(root, state, save) {
    const widget = root.matches('.ember-drive') ? root : root.querySelector('.ember-drive');
    if (!widget) return;
    bindings.get(widget)?.abort();
    const controller = new AbortController();
    bindings.set(widget, controller);
    const find = selector => widget.querySelector(selector);
    const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:controller.signal});
    const slider = find('input');
    const dial = find('.ed-dial');
    const motor = find('.ed-motor');
    const shaft = find('.ed-shaft');
    const inputStripe = find('.ed-in-stripe');
    const outputStripe = find('.ed-out-stripe');
    const picture = find('.ed-picture');
    const back = find('.ed-back');
    const forward = find('.ed-forward');
    const inputLabel = find('.ed-input');
    const outputLabel = find('.ed-output');
    const partLabel = find('.ed-fitted');
    const swap = find('.ed-swap');
    const swapText = swap.querySelector('span');
    const note = find('.ed-note');
    const announcement = find('.ed-announcement');
    let dirty = false;

    // Keep the native slider, focus and captured pointer intact while the parts move.
    function sync(announceReading = false) {
      const angle = degrees(state.angle), output = shaftAngle(state);
      motor.setAttribute('transform', turn(angle));
      shaft.setAttribute('transform', turn(output));
      inputStripe.setAttribute('transform', stripe(angle));
      outputStripe.setAttribute('transform', stripe(output));
      picture.setAttribute('transform', turn(-output));
      inputLabel.textContent = angle + '°';
      outputLabel.textContent = output + '°';
      slider.value = angle;
      slider.style.setProperty('--ed-fill', angle / 1.8 + '%');
      slider.setAttribute('aria-valuetext', valueText(state));
      back.disabled = angle === 0;
      forward.disabled = angle === 180;
      if (widget.dataset.spare !== String(!!state.spare)) {
        widget.dataset.spare = String(!!state.spare);
        partLabel.textContent = fitted(state);
        swapText.textContent = swapLabel(state);
      }
      // The slider announces its own value. Button turns need an explicit reading.
      const message = observation(state);
      const changed = note.textContent !== message;
      if (changed) note.textContent = message;
      if (announceReading || changed) {
        const reading = announceReading ? fitted(state) + '. Motor ' + valueText(state) : '';
        announcement.textContent = [reading, changed ? message : ''].filter(Boolean).join(' ');
      }
    }

    function commit() {
      if (!dirty) return;
      dirty = false;
      save();
    }

    function adjust(value, finish = false) {
      const angle = degrees(value);
      if (angle !== state.angle) {
        const bit = state.spare ? 2 : 1;
        const firstTurn = !(state.tried & bit);
        state.angle = angle;
        state.tried |= bit;
        dirty = true;
        sync(finish);
        // Record the discovery immediately, then save the final position on release.
        if (firstTurn) commit();
      }
      if (finish) commit();
    }

    listen(slider, 'input', () => adjust(slider.valueAsNumber));
    listen(slider, 'change', () => adjust(slider.valueAsNumber, true));
    listen(slider, 'blur', commit);
    function step(button, delta) {
      const focused = widget.ownerDocument.activeElement === button;
      adjust(state.angle + delta, true);
      if (focused && button.disabled) slider.focus({preventScroll:true});
    }
    listen(back, 'click', () => step(back, -15));
    listen(forward, 'click', () => step(forward, 15));
    listen(swap, 'click', () => {
      state.spare = !state.spare;
      dirty = true;
      sync(true);
      commit();
    });

    // Tap the upper scale, turn the pointer along its arc, or slide across
    // the centre screw. Ignore the tiny drift of a finger resting on the hub.
    let drag = null;
    function move(event) {
      if (drag?.id !== event.pointerId) return;
      const travel = event.clientX - drag.startX;
      if (!drag.moved && Math.hypot(travel, event.clientY - drag.startY) < 3) return;
      drag.moved = true;
      if (drag.linear) {
        adjust(drag.angle + travel * 180 / drag.radius);
        return;
      }
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.hypot(dx, dy) < drag.radius * .14) {
        drag.last = null;
        return;
      }
      const next = bearing(dx, dy);
      if (drag.last !== null) {
        const delta = (next - drag.last + 540) % 360 - 180;
        drag.angle = Math.max(0, Math.min(180, drag.angle + delta));
        adjust(drag.angle);
      }
      drag.last = next;
    }
    listen(dial, 'pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      const rect = dial.getBoundingClientRect();
      if (!rect.width) return;
      const radius = rect.width / 2, x = rect.left + radius, y = rect.top + rect.height / 2;
      const dx = event.clientX - x, dy = event.clientY - y;
      const distance = Math.hypot(dx, dy) / radius;
      // Include the lower edge of the printed 0 and 180 digits in the scale.
      const rim = dy <= radius * .09 && distance > .72;
      const last = bearing(dx, dy);
      drag = {id:event.pointerId, x, y, radius, last, startX:event.clientX, startY:event.clientY,
        linear:distance < .22 || (!rim && distance > .72), angle:rim ? degrees(90 + last) : state.angle, moved:false};
      dial.setPointerCapture(event.pointerId);
      slider.focus({preventScroll:true});
      if (rim) adjust(drag.angle);
    });
    listen(dial, 'pointermove', move);
    function release(event) {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      commit();
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(dial, type, release);
    sync();
  }

  return {render, bind};
})();

/* Small workshop mechanisms. The page owns the modal, save and plate reveal.
   Rendering reads a snapshot. Only a button action changes the saved state. */
(() => {
  'use strict';

  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const wrap = (n, length) => (n + length) % length;
  const setting = (n, min, max, initial) => Number.isInteger(n) && n >= min && n <= max ? n : initial;
  const button = (action, label, cls, attrs = '') =>
    `<button type="button" class="mm-${cls}" data-do="machine:${action}" ${attrs}>${label}</button>`;
  const readout = text => `<div class="mm-readout" role="status" aria-atomic="true">${text}</div>`;
  const drawing = (height, content) =>
    `<svg class="mm-art" viewBox="0 0 560 ${height}" aria-hidden="true" focusable="false"
      xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;

  function panel(state, instruction, art, controls, hint) {
    return `<div class="mm-panel">
      <p class="mm-task">${instruction}</p>${art}
      ${state.solved ? readout('The catch springs open.') : `${controls}
        <div class="mm-help">
          ${button('hint', state.hint ? 'Hide hint' : 'Show hint', 'link', `aria-expanded="${!!state.hint}"`)}
          ${button('reset', 'Start over', 'link')}
        </div>
        ${state.hint ? `<p class="mm-hint">${hint}</p>` : ''}`}
    </div>`;
  }

  function ramp(id, colours, direction = 'down') {
    const tag = direction === 'spot' ? 'radialGradient' : 'linearGradient';
    const axis = direction === 'spot' ? 'cx=".32" cy=".24" r=".82"' :
      direction === 'across' ? 'x2="1" y2="0"' : 'x2="0" y2="1"';
    const stops = colours.split(' ').map((colour, i, all) =>
      `<stop offset="${i / (all.length - 1)}" stop-color="#${colour}"/>`).join('');
    return `<${tag} id="mm-${id}" ${axis}>${stops}</${tag}>`;
  }
  const screw = (x, y, angle) => `<g transform="translate(${x} ${y}) rotate(${angle})">
    <circle r="5" fill="#d89e4a" stroke="#351c16" stroke-width="1.5"/>
    <path d="M-3.5 0h7" stroke="#563521" stroke-width="1.6"/>
    <path d="M-2-2Q0-4 2-2" stroke="#fff0b0" fill="none"/></g>`;
  const star = (x, y, size, colour) => `<path transform="translate(${x} ${y}) scale(${size})"
    d="M0-10L2.7-3.6L10-3L4 1.8L6 9L0 5L-6 9L-4 1.8L-10-3L-2.7-3.6Z" fill="${colour}"/>`;

  // The barrel has eight teeth. Pins wrap around the back of each moving band.
  const bandNames = ['High', 'Mid', 'Low'];
  const slots = (pins, shift) => pins.map(pin => wrap(pin + shift, 8)).sort((a, b) => a - b);
  const beats = pins => pins.map(pin => pin + 1).join(', ');
  function barrel(state) {
    const high = setting(state.high, 0, 7, 3);
    const mid = setting(state.mid, 0, 7, 6);
    const bands = [slots([1, 6], high), slots([2, 4, 7], mid), [0, 3, 5]];
    const count = Array.from({length: 8}, (_, i) => bands.filter(row => row.includes(i)).length);
    return {high, mid, bands, count, ready: count.every(n => n === 1)};
  }

  function organArt({bands, count}, state) {
    const pipes = repeat(23, i => {
      const height = 13 + Math.min(i, 22 - i) * 1.8;
      return `<g transform="translate(${102 + i * 16.2} ${41 - height})">
        <rect width="14" height="${height + 5}" rx="3" fill="url(#mm-reed)" stroke="#422519"/>
        <path d="M2 3H12M3 9H11" stroke="#fff1a7"/><path d="M3 6H11" stroke="#412320" stroke-width="3"/></g>`;
    });
    const roll = bands.map((pins, row) => {
      const band = bandNames[row];
      const motion = state.nudge === band.toLowerCase() + '-left' ? 'mm-scroll-left' :
        state.nudge === band.toLowerCase() + '-right' ? 'mm-scroll-right' : '';
      // One extra tooth at each edge keeps the wrap continuous during a turn.
      const studs = repeat(10, i => {
        const col = wrap(i - 1, 8);
        const pin = pins.includes(col);
        return `<g transform="translate(${55 + 50 * i} 0)">
          <path d="M-25-20V20" stroke="#301e1780"/><path d="M-24-20V20" stroke="#ffedaa55"/>
          <circle r="5" fill="#391e15" stroke="#f8d287"/>
          ${pin ? `<g class="mm-stud" style="--mm-beat:${col}">
            <ellipse cx="2" cy="3" rx="14" ry="13" fill="#2b1615" opacity=".58"/>
            <circle r="13" fill="url(#mm-pin)" stroke="#5c2c14" stroke-width="1.7"/>
            <circle r="9" fill="none" stroke="#9c5e28"/>
            ${star(0, 0, .68, '#763f1f')}<path d="M-10-4Q-7-11-1-11" fill="none" stroke="#fff7bf" stroke-width="2"/>
          </g>` : ''}</g>`;
      });
      return `<g transform="translate(0 ${66 + row * 45})">
        <rect x="11" y="-16" width="62" height="32" rx="8" fill="#163b37" stroke="#e9b65f" stroke-width="1.6"/>
        <text x="42" y="6" text-anchor="middle" fill="#fff1c8" font-size="19" font-family="Georgia,serif" font-weight="bold">${band}</text>
        <rect x="78" y="-22" width="404" height="44" rx="7" fill="url(#mm-${row === 2 ? 'fixed' : 'roll'})" stroke="#2d1915" stroke-width="2"/>
        <path d="M83-16H477M83 16H477" stroke="#f4c16a" opacity=".7"/>
        <g clip-path="url(#mm-teeth)"><g class="${motion}">${studs}</g></g>
      </g>`;
    }).join('');
    const keys = count.map((n, i) => `<g transform="translate(${105 + i * 50} 199)">
      <rect x="-24" y="-17" width="48" height="34" rx="4" fill="url(#mm-${n > 1 ? 'clash' : 'key'})" stroke="#2e1612" stroke-width="2"/>
      ${!n ? '<rect x="-19" y="-13" width="38" height="26" rx="3" fill="none" stroke="#69331f" stroke-dasharray="3 3" stroke-width="2"/>' : ''}
      <text x="0" y="7" text-anchor="middle" fill="${n > 1 ? '#fff1c8' : '#382317'}" font-size="21" font-family="Georgia,serif" font-weight="bold">${i + 1}</text>
    </g>`).join('');
    return drawing(230, `<defs>
      ${ramp('case', 'd67e39 8c321f 672019 903822 451916')}
      ${ramp('reed', '673014 d6963e fff4ad eeaf48 793615 d19239 693318', 'across')}
      ${ramp('roll', '643216 b76b2f e9aa59 bd7534 784420 3b1b16')}
      ${ramp('fixed', '301f20 774126 a35c2e 764127 4c241c 241918')}
      ${ramp('pin', 'fffed5 fce18c d79535 844218 ffc369', 'spot')}
      ${ramp('key', 'b48c59 f5ddae fff2cf dca66d')}
      ${ramp('clash', '5c2115 aa3723 8a2019 561b16')}
      <clipPath id="mm-teeth"><rect x="80" y="-21" width="400" height="42" rx="4"/></clipPath>
    </defs>
    <rect width="560" height="230" rx="8" fill="url(#mm-case)"/>
    <rect x="5" y="5" width="550" height="220" rx="6" stroke="#eab566" fill="none" stroke-width="1.6"/>
    <path d="M79 43V26Q174 20 229 9H331Q386 20 481 26V43Z" fill="#341816"/>
    ${pipes}
    <rect x="74" y="39" width="412" height="181" rx="8" fill="#2c1e19" stroke="#e9ae56" stroke-width="3"/>
    <path d="M24 33C40 40 56 13 70 27M490 27C504 13 520 40 536 33" fill="none" stroke="#eab566" stroke-width="2"/>
    ${star(46, 25, .92, '#ffdb87')}${star(514, 25, .92, '#ffdb87')}
    <circle cx="280" cy="23" r="19" fill="#712519" stroke="#e9b75a" stroke-width="3"/>
    <g transform="rotate(-12 280 23)">${star(280, 23, 1.46, '#ffdc7f')}</g>
    <g class="${state.nudge === 'crank' ? 'mm-playing' : ''}">${roll}${keys}
      <circle cx="520" cy="112" r="29" fill="#3c2019" stroke="#eabd67" stroke-width="2"/>
      <circle cx="520" cy="112" r="24" fill="url(#mm-pin)" stroke="#351c16" stroke-width="2"/>
      <g transform="translate(520 112)"><g class="mm-handle">
        <path d="M0 0L13 43" stroke="#311612" stroke-width="16"/><path d="M0 0L13 43" stroke="#d39941" stroke-width="11"/>
        <path d="M-2 0L11 43" stroke="#fff09f" stroke-width="2"/>
        <circle cx="13" cy="43" r="13" fill="url(#mm-clash)" stroke="#321916" stroke-width="2"/>
        <path d="M5 41Q7 34 14 35" fill="none" stroke="#ffba78" stroke-width="3"/>
        ${screw(0, 0, 30)}
      </g></g>
    </g>
    ${screw(17, 17, -30)}${screw(543, 17, 30)}${screw(17, 213, 30)}${screw(543, 213, -30)}
    <path d="M35 192V186a7 7 0 0 1 14 0V192" fill="none" stroke="#f1c673" stroke-width="4"/>
    <rect x="31" y="191" width="22" height="17" rx="3" fill="url(#mm-pin)" stroke="#392019"/>
    <path d="M42 197v5" stroke="#53291a" stroke-width="4"/>`);
  }

  function organ(state) {
    const roll = barrel(state);
    const missing = [], doubled = [];
    roll.count.forEach((n, i) => {
      if (!n) missing.push(i + 1);
      if (n > 1) doubled.push(i + 1);
    });
    const status = roll.ready ? 'One pin on every beat. Turn the crank!' :
      `${state.nudge === 'crank' ? 'The tune stumbles. ' : ''}Silent on ${missing.join(', ')}. Clashes on ${doubled.join(', ')}.`;
    const bands = ['high', 'mid'].map((name, i) => `<div class="mm-band">
      ${button(name + '-left', '←', 'arrow', `aria-label="Shift ${name} pins left"`)}
      <b>${bandNames[i]}</b>
      ${button(name + '-right', '→', 'arrow', `aria-label="Shift ${name} pins right"`)}
    </div>`).join('');
    const locations = roll.bands.map((pins, i) => `${bandNames[i]} ${beats(pins)}`).join(' · ');
    const hint = roll.ready ? 'All eight beats are clear. Give the crank a turn.' :
      roll.high ? 'Slide the high band until its two pins sit on beats 2 and 7. Pins loop round at the ends.' :
        'Leave the high band there. Put the middle pins on beats 3, 5 and 8.';
    return panel(state, 'Slide the two loose bands to put one pin on each beat. The low band stays put.',
      organArt(roll, state), `${readout(`<span class="mm-notes">${locations} </span>${status}`)}
      <div class="mm-pair">${bands}</div>${button('crank', 'Turn the crank', 'crank')}`, hint);
  }

  function moveOrgan(state, action) {
    const roll = barrel(state);
    if (action === 'crank') {
      state.nudge = action;
      if (roll.ready) state.solved = true;
    } else if (/^(high|mid)-(left|right)$/.test(action)) {
      const [band, direction] = action.split('-');
      state[band] = wrap(roll[band] + (direction === 'left' ? -1 : 1), 8);
      state.nudge = action;
    }
  }

  // The two reels have just one photograph in common.
  const leftViews = [['Cutter', 'noon'], ['Steamer', 'night'], ['Steamer', 'sunset']];
  const rightViews = [['Cutter', 'night'], ['Steamer', 'sunset'], ['Cutter', 'sunset']];
  function slides(state) {
    const left = setting(state.left, 0, leftViews.length - 1, 0);
    const right = setting(state.right, 0, rightViews.length - 1, 0);
    const tilt = setting(state.tilt, -2, 2, 2);
    const a = leftViews[left], b = rightViews[right];
    return {left, right, tilt, a, b, pair: a[0] === b[0] && a[1] === b[1]};
  }

  function postcard(ship, sky, eye) {
    const night = sky === 'night', dusk = sky === 'sunset';
    const light = night ? '#f5e9bb' : dusk ? '#ffdd91' : '#fffbe2';
    const shore = night ? '#192d40' : dusk ? '#704546' : '#49757a';
    const glints = repeat(23, i => {
      const x = ((i * 43) % 177) - 93, y = 17 + (i * 29) % 80;
      return `<path d="M${x} ${y}h${7 + (i * 13) % 23}" stroke="${light}" stroke-width="2" opacity=".46"/>`;
    });
    const stars = repeat(16, i => star((i * 61) % 164 - 85, (i * 31) % 65 - 85, .12 + i % 3 * .06, light));
    const skyRamp = night ? '0f1b3d 374778 758aa3' : dusk ? '743d5c f18b56 ffd47a' : '3684a8 89cad3 f8eed1';
    const waterRamp = night ? '516d85 173951 0f2239' : dusk ? 'f4a16a b9624f 52364b' : '7dbfb9 328997 1a475c';
    const boat = ship === 'Cutter' ? `
      <path d="M12-49V24M-36 20H68" stroke="#432c26" stroke-width="3"/>
      <path d="M9-42Q-11-8-35 14Q-14 8 9 16Z" fill="#ffefc7" stroke="#53382b" stroke-width="1.5"/>
      <path d="M16-38Q38-5 60 14Q36 11 16 15Z" fill="#fff5da" stroke="#53382b" stroke-width="1.5"/>
      <path d="M4-24L-13 9M24-21L42 11" fill="none" stroke="#b48b5e" opacity=".8"/>
      <path d="M12-48L-11-44L12-39" fill="#be3924"/>` : `
      <path d="M-25 20V-24M52 17V-21M-40 19L-25-24L1 8M34 10L52-21L65 19" fill="none" stroke="#312931" stroke-width="1.6"/>
      <path d="M52-21L33-19L52-14" fill="#bc4024"/>
      <path d="M11-17C8-22-3-15-8-24S-29-26-33-36Q-12-33-6-33C6-29 20-30 20-15Z" fill="#4a4750" opacity=".72"/>
      <path d="M7 6L5-17H20L22 6Z" fill="#ab3c26" stroke="#3b2727" stroke-width="1.8"/>
      <path d="M4-17H20V-11H5Z" fill="#292730"/>
      <path d="M-28 18V7H-8V0H39V8H51V18Z" fill="#f3e4c4" stroke="#463135" stroke-width="1.5"/>
      <path d="M-12 0H43M-31 8H54" stroke="#473234" stroke-width="2"/>
      ${repeat(7, i => `<rect x="${-22 + i * 10}" y="10" width="6" height="6" fill="#284459"/>`)}`;
    return `<defs>${ramp('sky-' + eye, skyRamp)}${ramp('sea-' + eye, waterRamp)}</defs>
      <rect x="-104" y="-104" width="208" height="120" fill="url(#mm-sky-${eye})"/>
      ${night ? stars : ''}
      <circle cx="40" cy="${dusk ? -14 : -52}" r="${dusk ? 21 : 16}" fill="${light}"/>
      ${night ? '<circle cx="47" cy="-57" r="14" fill="#334573"/>' :
        `<path d="M-98-53Q-86-66-72-60Q-59-75-45-59Q-27-61-24-53ZM16-31Q29-42 45-36Q55-45 75-31Z" fill="${light}" opacity=".59"/>
        <path d="M-23-40q6-5 11 1q5-7 11-4M7-60q4-3 8 1q3-5 8-3" stroke="${shore}" fill="none" stroke-width="2"/>`}
      <path d="M-100-8Q-84-5-69-11Q-54-16-30-1L-14 8L25 3L52 7L77-4L110-10V21H-100Z" fill="${shore}"/>
      <path d="M-86 10H-7M-73 9V23M-60 9V25M-47 9V22M-34 9V21" fill="none" stroke="#292536" stroke-width="3"/>
      <rect x="-104" y="12" width="208" height="94" fill="url(#mm-sea-${eye})"/>
      <path d="M-102 12H102" stroke="${light}" stroke-width="1.5"/>
      ${glints}
      <path d="M-104 15L-75 1L-48 5L-28 17Z" fill="#292b37"/>
      <path d="M-68 5L-64-31H-52L-48 5Z" fill="#fff0cc" stroke="#3b3030" stroke-width="1.6"/>
      <path d="M-66-15L-51-21L-50-12L-67-6Z" fill="#b53f29"/>
      <path d="M-65-31V-41H-51V-31Z" fill="#ffcb5c" stroke="#302731" stroke-width="2"/>
      <path d="M-69-31H-47M-58-40V-32" stroke="#302731" stroke-width="2"/>
      <path d="M-69-41L-58-50L-47-41Z" fill="#782d29"/>
      ${night ? '<path d="M-52-38L98-72V-20L-52-34Z" fill="#fff5c3" opacity=".18"/>' : ''}
      <path d="M-32 40Q9 48 59 39L33 47H-18Z" opacity=".46" fill="${shore}"/>
      ${boat}
      <path d="M-43 18H69L52 36H-25Z" fill="#222532" stroke="#201e27" stroke-width="1.6"/>
      <path d="M-36 24H62L58 28H-33Z" fill="#b6452c"/>
      <path d="M-49 37Q-15 33 12 37T73 34M-12 49H25M18 57H57M4 67H29" fill="none" stroke="${light}" stroke-width="2.4"/>`;
  }

  function viewerArt({a, b, tilt}, state) {
    const lenses = [a, b].map(([ship, sky], i) => {
      const side = i ? 'right' : 'left';
      const advance = state.nudge === 'next-' + side;
      const turn = !i ? '' : state.nudge === 'tilt-left' ? 'mm-tip-left' :
        state.nudge === 'tilt-right' ? 'mm-tip-right' : '';
      return `<g transform="translate(${i ? 416 : 144} 121)">
        <circle cy="3" r="115" fill="#170f12"/>
        <circle r="114" fill="url(#mm-rim)" stroke="#25191b" stroke-width="2"/>
        <circle r="109" fill="#332328" stroke="#794923" stroke-width="2"/>
        ${repeat(48, j => `<path transform="rotate(${j * 7.5})" d="M0-107V-${j % 4 ? 104 : 100}" stroke="#e6b965" stroke-width="${j % 4 ? 1.1 : 2.5}"/>`)}
        <circle r="98" fill="#17292d" stroke="#d7a75d" stroke-width="4"/>
        <g clip-path="url(#mm-pupil)">
          <g transform="rotate(${i ? tilt * 9 : 0})"><g class="${advance ? 'mm-film' : turn}">${postcard(ship, sky, side)}</g></g>
          <circle r="96" fill="url(#mm-glare)"/>
          <path d="M-78-30Q-56-87 5-84Q-50-75-73-28Z" fill="#fffddd" opacity=".29"/>
          <path d="M-96 6L-77 12L-96 18ZM96 6L77 12L96 18Z" fill="#f1c575" stroke="#52361d" stroke-width="1.5"/>
        </g>
      </g>`;
    }).join('');
    return drawing(242, `<defs>
      ${ramp('leather', '9c5330 64351e 3d2421 6e3522 321b1c')}
      ${ramp('rim', 'ffe89e d8943e 854624 f0bb62 5b3020')}
      <radialGradient id="mm-glare">
        <stop offset=".62" stop-color="#161420" stop-opacity="0"/>
        <stop offset="1" stop-color="#171a28" stop-opacity=".52"/>
      </radialGradient>
      <clipPath id="mm-pupil"><circle r="96"/></clipPath>
    </defs>
    <rect width="560" height="242" rx="8" fill="url(#mm-leather)"/>
    <rect x="7" y="7" width="546" height="228" rx="6" fill="none" stroke="#d09965" stroke-width="1.5" stroke-dasharray="4 5"/>
    <path d="M229 20Q280 51 331 20L314 205Q280 169 246 205Z" fill="#24191b" stroke="#b57e46" stroke-width="2"/>
    <path d="M280 50V168" stroke="#754929" stroke-width="12"/><path d="M278 50V168" stroke="#fbd686" stroke-width="3"/>
    ${lenses}
    <circle cx="280" cy="121" r="20" fill="url(#mm-rim)" stroke="#281817" stroke-width="2"/>
    <g transform="translate(280 121) rotate(${tilt * 18})">
      <circle r="15" fill="#51261f" stroke="#efbf6d"/><path d="M0 10V-11" stroke="#f0c775" stroke-width="4"/>
    </g>
    ${star(280, 24, .9, '#e9b360')}
    ${screw(19, 19, -35)}${screw(541, 19, 35)}${screw(19, 223, 35)}${screw(541, 223, -35)}`);
  }

  function viewer(state) {
    const view = slides(state);
    const {a, b, tilt, pair} = view;
    const lean = tilt ? `Right lens leans ${Math.abs(tilt)} ${Math.abs(tilt) === 1 ? 'tick' : 'ticks'} ${tilt > 0 ? 'right' : 'left'}.` :
      'Both lenses are level.';
    const hint = !pair ? 'Find the steamer at sunset on both reels. The cutter has sails, the steamer a funnel.' :
      `Keep both cards. Turn the right lens ${tilt > 0 ? 'left' : 'right'} ${Math.abs(tilt) === 2 ? 'twice' : 'once'}.`;
    const cards = [a, b].map(([ship, sky], i) => {
      const side = i ? 'right' : 'left';
      return `<div class="mm-card"><b>${ship} at ${sky}</b>
        ${button('next-' + side, `Change ${side}`, 'key', `aria-label="Change ${side} view, now ${ship} at ${sky}"`)}</div>`;
    }).join('');
    return panel(state, 'Find the same boat at the same time of day in both eyes. Level the right lens to bring the pictures together.',
      viewerArt(view, state), `<div class="mm-pair">${cards}</div>
      ${readout(`${pair ? 'A matching pair! ' : ''}${lean}`)}
      <div class="mm-pair">
        ${button('tilt-left', '↶ Turn left', 'key', tilt === -2 ? 'disabled' : '')}
        ${button('tilt-right', 'Turn right ↷', 'key', tilt === 2 ? 'disabled' : '')}
      </div>`, hint);
  }

  function moveViewer(state, action) {
    const view = slides(state);
    if (action === 'next-left') state.left = wrap(view.left + 1, leftViews.length);
    else if (action === 'next-right') state.right = wrap(view.right + 1, rightViews.length);
    else if (action === 'tilt-left') state.tilt = Math.max(-2, view.tilt - 1);
    else if (action === 'tilt-right') state.tilt = Math.min(2, view.tilt + 1);
    else return;
    state.nudge = action;
    const after = slides(state);
    if (after.pair && !after.tilt) state.solved = true;
  }

  // Give each bird a stable action so keyboard focus follows it after a redraw.
  // The route finder only needs the materials, not the individual identities.
  const start = 'ab.cd', finish = 'ss.bb';
  const birds = {b: 'Brass', s: 'Silver', '.': 'Gap'};
  const materials = row => row.replace(/[ab]/g, 'b').replace(/[cd]/g, 's');
  function rail(state) {
    const row = state.rail;
    return typeof row === 'string' && row.length === 5 && row.split('').sort().join('') === '.abcd' ? row : start;
  }

  function hop(row, slot) {
    const gap = row.indexOf('.');
    if (Math.abs(gap - slot) > 2 || slot === gap) return row;
    const next = row.split('');
    [next[slot], next[gap]] = [next[gap], next[slot]];
    return next.join('');
  }

  // Find a shortest continuation from any position, including after backtracking.
  function nextHop(row) {
    const queue = [{row}], seen = new Set([row]);
    for (const step of queue) {
      for (let i = 0; i < row.length; i++) {
        const next = hop(step.row, i);
        if (seen.has(next)) continue;
        const first = step.first ?? i;
        if (next === finish) return first;
        seen.add(next);
        queue.push({row: next, first});
      }
    }
  }

  function cog(x, angle, rewind) {
    return `<g transform="translate(${x} 145) rotate(${angle})">
      <g class="mm-gear" style="--mm-rewind:${rewind}deg">
        ${repeat(10, i => `<path transform="rotate(${i * 36})" d="M-3-17V-21H3V-17Z" fill="#d89c49" stroke="#573321"/>`)}
        <circle r="16.5" fill="#392f28" stroke="url(#mm-clock)" stroke-width="4"/>
        ${repeat(5, i => `<path transform="rotate(${i * 72})" d="M0-15V-3" stroke="#dea94f" stroke-width="4"/>`)}
        ${screw(0, 0, 30)}
      </g></g>`;
  }

  function bank(silver) {
    const metal = silver ? 'url(#mm-feather)' : 'url(#mm-clock)';
    return `<g ${silver ? '' : 'transform="translate(560 0) scale(-1 1)"'}>
      <circle cx="58" cy="48" r="32" fill="#113335" stroke="#ac8951" stroke-width="1.5"/>
      ${silver ? '<path d="M67 28A22 22 0 1 0 79 58A23 23 0 0 1 67 28Z" fill="url(#mm-feather)"/>' + star(70, 40, .65, '#ffe6ad') :
        `${repeat(12, i => `<path transform="rotate(${i * 30} 58 48)" d="M58 23V29" stroke="#f4c769" stroke-width="3"/>`)}
         <circle cx="58" cy="48" r="15" fill="${metal}"/>`}
      <path d="M5 110Q38 114 34 162Q32 109 40 95Q37 131 44 144Q46 118 68 108Q52 127 49 160Z" fill="#487b69" stroke="#133334"/>
      <path d="M35 158Q24 119 23 99M39 158Q44 117 54 102" fill="none" stroke="#ba9754" stroke-width="2"/>
      <path d="M23 104L21 89M52 108L57 95" stroke="#b87738" stroke-width="7"/>
      <ellipse cx="93" cy="151" rx="39" ry="7" fill="#144c47" stroke="#75a88b"/>
      <path d="M94 150Q71 149 67 132Q79 132 88 140Q82 129 92 117Q104 129 99 140Q107 132 118 132Q116 150 94 150Z" fill="${metal}" stroke="#414439" stroke-width="1.4"/>
      <path d="M86 147L92 138L99 147" fill="#c47d39"/>
    </g>`;
  }

  function swanArt(row, landing) {
    const position = row.indexOf('.');
    const previous = setting(landing, 0, 4, position);
    // Meshed neighbours turn in opposite directions, half a tooth out of phase.
    const gears = repeat(4, i => {
      const turn = i % 2 ? -49 : 49;
      return cog(216 + 38 * i, position * turn + (i % 2) * 18, (previous - position) * turn);
    });
    const ripples = repeat(24, i =>
      `<path d="M${11 + i * 139 % 493} ${97 + i * 23 % 79}q14-3 27 0t22 0" fill="none" stroke="#a4d3be" opacity=".39" stroke-width="1.6"/>`);
    return drawing(186, `<defs>
      ${ramp('lake', '112631 23565b 478480 1b555a 122d37')}
      ${ramp('feather', 'fff9da e7ebe1 9cb6b7 687e89 39525c')}
      ${ramp('wing', 'fdf6cf e8ead8 b3c9c4 839ea3 4d6870', 'spot')}
      ${ramp('clock', 'fff1a2 efb453 a35e2c e8a540 6e371d')}
    </defs>
    <rect width="560" height="186" rx="8" fill="url(#mm-lake)"/>
    <path d="M0 74Q75 100 149 71T279 77T417 65T560 70V95H0Z" fill="#214a50" opacity=".7"/>
    ${ripples}${bank(true)}${bank(false)}
    ${repeat(9, i => star(112 + i * 42, 19 + (i * 13) % 46, i % 2 ? .26 : .4, '#dfc886'))}
    <rect x="5" y="5" width="550" height="176" rx="6" fill="none" stroke="#e9c574" opacity=".64"/>
    <ellipse cx="269" cy="162" rx="144" ry="11" fill="#0c2530" opacity=".58"/>
    <g class="${previous !== position ? 'mm-wound' : ''}">
      <path d="M248 77V41" stroke="#512e1a" stroke-width="12"/><path d="M248 77V41" stroke="#d89d40" stroke-width="8"/>
      <g transform="translate(248 39) rotate(${(position - 2) * 13})">
        <g class="mm-winder" style="--mm-rewind:${(previous - position) * 13}deg">
          <path d="M0 0C-37-48-40 45 0 0C37-48 40 45 0 0Z" fill="none" stroke="#502f1e" stroke-width="10"/>
          <path d="M0 0C-37-48-40 45 0 0C37-48 40 45 0 0Z" fill="none" stroke="url(#mm-clock)" stroke-width="7"/>
          ${screw(0, 0, 45)}
        </g>
      </g>
      <rect x="180" y="117" width="177" height="33" rx="15" fill="#172c2c" stroke="#bc934d" stroke-width="3"/>
      ${gears}
      <path d="M138 77C179 98 204 63 254 70Q292 71 314 93C331 108 349 103 338 83C326 62 311 43 335 22C345 13 367 9 383 19Q404 25 392 41Q378 49 360 36C332 35 358 67 370 84C394 118 357 148 331 145Q275 116 213 143Q169 135 138 77Z"
        fill="url(#mm-feather)" stroke="#213637" stroke-width="2.6"/>
      <path d="M348 25Q318 38 344 74T347 119M365 18Q344 16 333 33" fill="none" stroke="#fff9df" stroke-width="3"/>
      <path d="M323 45Q335 52 347 44M325 56Q336 62 350 54M330 67Q343 73 357 65M337 79Q349 84 365 76M341 92Q358 97 374 88M337 103Q358 111 377 101" fill="none" stroke="#6b8586" stroke-width="1.8"/>
      <path d="M391 26Q402 27 406 36L425 50Q416 55 388 40Z" fill="#e28c36" stroke="#15272b" stroke-width="2"/>
      <path d="M380 28Q391 19 399 27L390 41L382 35Z" fill="#202c2e"/>
      <path d="M396 39L422 50" stroke="#772f1f" stroke-width="1.5"/>
      <circle cx="377" cy="28" r="5" fill="#1a272b" stroke="#cd9444" stroke-width="2"/>
      <circle cx="376" cy="27" r="1.7" fill="#fffae2"/>
      <g class="mm-plume">
        <path d="M322 105C300 72 249 60 214 63Q174 64 149 41Q148 56 166 75L148 69Q152 83 180 96L162 94Q189 125 255 125Q300 125 322 105Z"
          fill="url(#mm-wing)" stroke="#354d53" stroke-width="2.4"/>
        <path d="M164 60Q208 89 254 78Q299 75 318 105M166 75Q223 106 273 87M179 95Q230 120 272 103M198 110Q249 130 285 112"
          fill="none" stroke="#637f83" stroke-width="2.4"/>
        <path d="M165 58Q214 86 256 75M191 85Q235 100 266 86M209 103Q239 113 266 102"
          fill="none" stroke="#fffce1" stroke-width="2"/>
        <ellipse cx="290" cy="101" rx="20" ry="14" fill="url(#mm-clock)" stroke="#61402a" stroke-width="1.5"/>
        <ellipse cx="290" cy="101" rx="15" ry="10" fill="#245350"/>
        ${star(290, 101, .8, '#f7cd70')}
      </g>
      <path d="M204 140Q262 113 333 142" fill="none" stroke="#f4ce79" stroke-width="3"/>
      ${screw(344, 126, -25)}${screw(195, 122, 42)}
    </g>
    <path d="M136 164Q171 161 207 165T291 165T385 165M212 173H297" fill="none" stroke="#bbd9bd" stroke-width="2"/>`);
  }

  function cygnet(type, place) {
    if (type === '.') return '<span class="mm-gap" aria-hidden="true"></span>';
    const brass = type === 'b';
    const id = 'chick-' + place;
    const colours = brass ? 'fff2b0 f8c565 d99234 935120 f1af40' : 'fffdeb f0eeda b8ced1 758e9b c5d1cc';
    return `<svg viewBox="0 0 84 60" aria-hidden="true" focusable="false">
      <defs>${ramp(id, colours)}</defs>
      <g transform="${brass ? 'translate(0 0)' : 'translate(84 0) scale(-1 1)'}" stroke-linejoin="round">
        <ellipse cx="41" cy="53" rx="33" ry="3" fill="#0c2928" opacity=".8"/>
        <path d="M66 14L81 23L61 25Z" fill="#e18435" stroke="#38231b" stroke-width="2"/>
        <path d="M4 23Q19 27 30 23Q42 22 48 28C36 7 58-2 67 11Q76 22 61 26Q74 53 39 52Q10 51 4 23Z" fill="url(#mm-${id})" stroke="#251f1c" stroke-width="2"/>
        <path d="M57 7Q42 10 52 27M17 29Q27 24 37 25" stroke="#fffae2" fill="none" stroke-width="2"/>
        <path d="M61 14Q67 11 71 16L66 22Z" fill="#212625"/>
        <circle cx="59" cy="16" r="3" fill="#142321"/><circle cx="58" cy="15" r="1" fill="#fff3cd"/>
        <path d="M14 26Q39 30 52 36Q35 53 14 26Z" fill="url(#mm-${id})" stroke="${brass ? '#85501e' : '#546973'}" stroke-width="1.5"/>
        <path d="M23 32L40 37" stroke="#ffebbc" stroke-width="1.6"/>
        <circle cx="48" cy="37" r="3" fill="#674122" stroke="#ffe597"/>
      </g></svg>`;
  }

  function swan(state) {
    const ids = rail(state), row = materials(ids), gap = row.indexOf('.');
    const suggestion = state.hint && row !== finish ? nextHop(row) : null;
    const slots = [...row].map((type, i) => {
      const distance = Math.abs(i - gap);
      const label = `${i + 1} ${birds[type]}`;
      const action = distance > 2 ? 'out of reach' : distance === 2 ? 'hop' : 'slide';
      const travel = state.landing === i ? `data-travel="${distance}" style="--mm-hop:${gap - i}"` : '';
      return button(distance ? 'bird-' + ids[i] : 'gap',
        `<span class="mm-runner">${cygnet(type, i)}</span><b>${label}</b>`, 'bird',
        `aria-label="${label}${distance ? ', ' + action : ''}" ${distance === 0 || distance > 2 ? 'disabled' : ''}
        ${travel} ${suggestion === i ? 'data-hint="true"' : ''}`);
    }).join('');
    const hint = suggestion == null ? '' :
      `${Math.abs(suggestion - gap) === 2 ? 'Hop' : 'Slide'} the ${birds[row[suggestion]].toLowerCase()} bird from place ${suggestion + 1} to ${gap + 1}.`;
    const home = [...row].filter((type, i) => type !== '.' && type === finish[i]).length;
    return panel(state, 'Swap the two broods to wind the swan. A bird can slide into the gap or hop over one neighbour in either direction.',
      swanArt(row, state.landing), `<div class="mm-banks"><span>← Silver pair</span><span>Brass pair →</span></div>
      <div class="mm-rail" role="group" aria-label="Silver birds go in places 1 and 2, brass in 4 and 5.">${slots}</div>
      ${readout(`${home} of 4 birds home. Gap in place ${gap + 1}.`)}`, hint);
  }

  function moveSwan(state, action) {
    if (!/^bird-[abcd]$/.test(action)) return;
    const row = rail(state), slot = row.indexOf(action.slice(-1));
    const next = hop(row, slot);
    if (row === next) return;
    state.landing = row.indexOf('.');
    state.rail = next;
    if (materials(next) === finish) state.solved = true;
  }

  const machines = {organ: [organ, moveOrgan], viewer: [viewer, moveViewer], swan: [swan, moveSwan]};
  window.MidwayMachines = {
    render(key, state = {}) {
      return Object.hasOwn(machines, key) ? machines[key][0](state) : '';
    },
    move(key, state, action) {
      if (!Object.hasOwn(machines, key) || state.solved || typeof action !== 'string') return;
      if (action === 'hint') {
        state.hint = !state.hint;
        delete state.nudge;
        delete state.landing;
      } else if (action === 'reset') {
        for (const property of Object.keys(state)) delete state[property];
      } else machines[key][1](state, action);
    }
  };
})();

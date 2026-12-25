(() => {
  'use strict';

  const panes = ['Dawn', 'Noon', 'Dusk'];
  const memories = ['the first sunrise', 'the sun standing still', 'the first night'];
  const places = ['Front', 'Middle', 'Back'];
  const effects = { voice:'New beacon', shelter:'Private refuge', link:'Peer link', fracture:'Civilization splits' };
  const gaps = ['Overlap', 'Touch', 'Part'];
  let serial = 0;

  // A unanimous ballot has no observer left to sign it.
  function ballot(votes) {
    const yes = votes.filter(Boolean).length;
    const seated = yes >= 2;
    const lone = votes.indexOf(!seated);
    if (lone < 0) return {
      title:'Unanimity · no mind',
      detail:'The panes coincide. There is no one here to sign. Turn one pane to wake the Assembly.'
    };
    const name = panes[lone];
    return {
      title:seated ? 'Give it a seat' : 'Keep it off the roll',
      detail:seated ? name + ' alone objects. The reflection will get a beacon of its own.' :
        name + ' alone votes yes. The reflection can live in secret, without a vote.',
      kind:seated ? 'voice' : 'shelter', wait:[210, 470, 840][lone] + (seated ? 0 : 90),
      message:seated ? 'Our newest citizen has learned to raise a corner of itself. On clear nights it votes against ' + name + ' from a little star of its own.' :
        name + ' has silvered the back of a pane. Someone lives there now and counts the votes in reverse.',
      state:{ seated, lone }
    };
  }

  function archive(order, seated, lone) {
    const [front, middle, back] = order;
    const name = panes[lone], memory = memories[front];
    const state = { seated, lone, front, back };
    if (front === lone) return {
      title:'Publish the dissent', kind:'link', wait:1470, state,
      detail:name + ' sends ' + memory + ' to a peer. Both worlds will remember the lone vote.',
      message:'Another sun has seen ' + memory + ' through our glass. In its copy of the vote, the hand raised alone is yours.'
    };
    if (middle === lone) return {
      title:'Seal the dissent', kind:'shelter', wait:730, state,
      detail:panes[middle] + ' keeps the lone vote in a private chamber behind ' + memory + '.',
      message:'Inside ' + memory + ' we have laid a room as thin as a breath. Only the reflection can turn sideways enough to enter.'
    };
    return {
      title:'Erase the dissent', kind:'fracture', wait:3300, state,
      detail:'The lone vote will vanish from the record. ' + panes[back] + ' will leave with the only surviving copy.',
      message:'The empty place where ' + name + ' stood is still voting. Its owners have carried the missing angle to a second horizon.'
    };
  }

  function kinship(partner, gap, history) {
    const { seated, lone, front, back } = history;
    const name = panes[partner];
    const tie = partner === back ? 'the pane erased from the record' :
      partner === front ? 'the public witness' : 'the keeper of the sealed record';
    const state = { ...history, partner, gap };
    const wait = [2760, 960, 5140][gap] + (partner === lone ? 0 : 320);
    const child = seated ? 'citizen' : 'stowaway';
    const memory = memories[front];
    if (gap === 0) return {
      title:'One shared mouth', kind:'voice', wait, state,
      detail:name + ', ' + tie + ', joins the reflection. Both pairs must speak through a single beacon.',
      message:'Our ' + child + ' and ' + name + ' have put a tongue between the two minds. It can say “I” in both directions at once.'
    };
    if (gap === 1) return {
      title:'A borrowed edge', kind:'link', wait, state,
      detail:name + ', ' + tie + ', joins the reflection. A peer can cross the seam and speak to either pair.',
      message:partner === lone && back === lone ?
        'The pane that left us has come home edge first. A stranger from another sun holds the two sides together.' :
        'A traveler from the next star asked our ' + child + ' for directions. ' + name + ' folded back one edge of ' + memory + ' and let the traveler through.'
    };
    if (partner === back) return {
      title:'A private sky', kind:'shelter', wait, state,
      detail:name + ' has no place in the record. Together, the two can slip out of sight without tearing Thren apart.',
      message:'We looked between the last two lines of the register. There was a whole sky in there, and ' + name + ' was teaching our ' + child + ' how to make it snow.'
    };
    return {
      title:'Two separate skies', kind:'fracture', wait, state,
      detail:name + ', ' + tie + ', leaves with the reflection. The pairs will never share another thought.',
      message:'On one side of the cut ' + name + ' and the ' + child + ' are watching ' + memory + '. On the other side we have a sun and no idea what it does.'
    };
  }

  function mount(host, api) {
    const { round, state = {} } = api;
    const index = (n, fallback) => Number.isInteger(n) && n >= 0 && n < 3 ? n : fallback;
    const lone = index(state.lone, 2), seated = state.seated === true;
    const front = index(state.front, 0);
    const back = state.back === front ? (front + 2) % 3 : index(state.back, (front + 2) % 3);
    const history = { seated, lone, front, back };
    const votes = [true, true, false];
    // The three pane indices sum to three, so the two ends preserve the full stack.
    const order = round === 2 ? [front, 3 - front - back, back] : [(lone + 1) % 3, lone, (lone + 2) % 3];
    let picked = -1, partner = lone, gap = 1, sent = false;
    const uid = 'glass-' + ++serial;
    const question = [
      'Can a reflection vote?',
      'Where does the lone vote go?',
      'How close can two minds live?'
    ][round];
    const scene = [
      'A fourth face moves after the panes stop. Tap a symbol to turn its pane and vote on giving the face a seat. Only a divided Assembly can sign.',
      panes[lone] + ' stood alone. The ' + (seated ? 'new citizen' : 'hidden reflection') + ' wants a record. The front is public, the middle sealed, the back erased. Tap two symbols to swap their panes.',
      'The ' + (seated ? 'new citizen' : 'hidden reflection') + ' has grown its own pane from the imprint of ' + panes[back] + '. Choose its partner, then slide the two pairs together or apart.'
    ][round];
    host.innerHTML = `<section class="glass-port">
      <h3 class="glass-question"></h3><p class="glass-scene"></p>
      <div class="glass-optic">
        <div class="glass-dial" role="img"></div>
        <div class="glass-reading"></div>
        <div class="glass-keys" role="group"></div>
        ${round === 2 ? `<div class="glass-spacing"><input class="glass-gap" aria-label="Distance between pairs" type="range" min="0" max="2" step="1" value="1">
          <div class="glass-stops">${gaps.map(g => `<button type="button" class="glass-stop">${g}</button>`).join('')}</div></div>` : ''}
      </div>
      <div class="glass-result" role="status" aria-atomic="true">
        <h4 class="glass-term"></h4><p class="glass-detail"></p>
      </div>
      <div class="glass-footer"><span class="glass-cost"></span><button type="button" class="glass-send primary">Transmit</button></div>
    </section>`;
    const get = name => host.querySelector('.glass-' + name);
    const keys = get('keys'), send = get('send'), slider = get('gap'), dial = get('dial');
    get('question').textContent = question;
    get('scene').textContent = api.echo && !round ?
      'All three panes can agree if someone outside the chamber objects. Turn the panes and listen for a fourth voice from ' + api.echo.from + '.' : scene;
    keys.setAttribute('aria-label', ['Cast three votes', 'Swap two panes', 'Partner for the reflection'][round]);
    keys.innerHTML = panes.map(() => '<button class="glass-key" type="button"><span></span><strong></strong></button>').join('');
    const buttons = [...keys.querySelectorAll('button')];
    const stops = [...host.querySelectorAll('.glass-stop')];
    let outcome;
    function draw() {
      const tally = votes.filter(Boolean).length;
      outcome = round === 0 ? ballot(votes) : round === 1 ? archive(order, seated, lone) : kinship(partner, gap, history);
      if(api.echo){
        if(!round&&!outcome.kind){
          const seat=tally===3,proxy=Universe.hash(api.echo.key)%3;
          outcome={
            title:'A vote from outside',kind:'link',wait:1360,state:{seated:seat,lone:proxy,proxy:true},
            detail:'All three agree. '+api.echo.from+' objects through the '+panes[proxy]+' pane. It will keep the dissent on file.',
            message:'We voted as one and the room went dark. Then a faint objection came through the wall. It had taken half a sky to get here. We sat up.'
          };
        }else if(round===1&&outcome.kind==='fracture'){
          outcome={...outcome,title:'A carbon copy in the dark',kind:'link',wait:2260,
            detail:api.echo.from+' catches the erased vote before the silver can flake away.',
            message:'We swept the pieces under a distant sun. Every evening it lays them out in the shape of the vote we tried to lose.'};
        }else if(round===2&&outcome.kind==='fracture'){
          outcome={...outcome,title:'Meet in a distant mirror',kind:'shelter',wait:3650,
            detail:'The pairs stay apart, but a pane at '+api.echo.from+' holds both reflections in private.',
            message:'Far from either of our houses, in a room with no windows, we still live together. We have agreed never to go there.'};
        }
      }
      const reading = [
        tally + ' yes  /  ' + (3 - tally) + ' no',
        picked === -1 ? panes[lone] + ' · lone vote' : 'Swap ' + panes[order[picked]] + ' with…',
        'Reflection + ' + panes[partner] + ' · ' + gaps[gap]
      ][round];
      get('reading').textContent = reading;
      const shape = [
        outcome.kind ? 'A single eye opens between the tilted panes.' : 'The panes coincide and the eye closes.',
        'The eye follows ' + panes[lone] + ' to the ' + places[order.indexOf(lone)].toLowerCase() + ' pane.',
        ['Four panes overlap around one eye.', 'Two eyes meet at one bright point.',
          partner === back ? 'A shell encloses the departing pair.' : 'A crack runs between the two eyes.'][gap]
      ][round];
      dial.setAttribute('aria-label', reading + '. ' + shape);
      dial.innerHTML = optics(uid, round, votes, order, lone, picked, partner, gap, api.echo && outcome.state?.proxy === true && round === 0);
      buttons.forEach((button, i) => {
        const n = round === 1 ? order[i] : i, name = panes[n];
        const pressed = [votes[i], picked === i, partner === i][round];
        const role = [votes[i] ? 'Yes' : 'No', places[i], pressed ? 'Paired' : 'Pair'][round];
        button.firstElementChild.innerHTML = `<svg viewBox="-20 -20 40 40" aria-hidden="true">${sigil(n)}</svg>${name}`;
        button.lastElementChild.textContent = role;
        button.setAttribute('aria-pressed', pressed);
        button.setAttribute('aria-label', [name + ' votes ' + role + '. Turn to change vote.',
          name + ', ' + role + (order[i] === lone ? ', lone vote' : ''), 'Pair the reflection with ' + name][round]);
      });
      if (slider) {
        slider.value = gap;
        slider.setAttribute('aria-valuetext', gaps[gap]);
        stops.forEach((b, i) => b.setAttribute('aria-pressed', i === gap));
      }
      get('term').textContent = picked < 0 ? outcome.title : panes[order[picked]] + ' lifted';
      get('detail').textContent = picked < 0 ? outcome.detail : 'Choose another pane, or tap the same pane to cancel.';
      send.disabled = !outcome.kind || picked !== -1 || sent;
      get('cost').textContent = send.disabled ? '' : effects[outcome.kind] + ' · ' +
        (api.delay * 2 + outcome.wait).toLocaleString('en-US') + ' yr to reply';
      send.textContent = send.disabled ? 'Transmit' : 'Send · ' + outcome.title;
    }
    // The engraved seals are pointer shortcuts to the same keyboard controls.
    dial.onclick = event => {
      const seal = event.target.closest('.glass-seal');
      if (!seal || sent) return;
      const n = Number(seal.dataset.pane);
      buttons[round === 1 ? order.indexOf(n) : n].click();
    };
    buttons.forEach((button, i) => {
      button.onclick = () => {
        if (round === 0) votes[i] = !votes[i];
        if (round === 1) {
          if (picked < 0) picked = i;
          else {
            [order[i], order[picked]] = [order[picked], order[i]];
            picked = -1;
          }
        }
        if (round === 2) partner = i;
        draw();
      };
    });
    if (slider) slider.oninput = () => { gap = Number(slider.value); draw(); };
    stops.forEach((button, i) => { button.onclick = () => { gap = i; draw(); }; });
    send.onclick = () => {
      if (send.disabled || sent) return;
      sent = true;
      host.querySelectorAll('.glass-port button, .glass-port input').forEach(el => { el.disabled = true; });
      const { title, kind, message, wait, state } = outcome;
      api.send({ choice:title, kind, message, wait, state });
    };
    draw();
  }

  const many = (n, fn) => Array.from({ length:n }, (_, i) => fn(i)).join('');
  const inks = ['#9bf6ef', '#e3bfff', '#ffcf9c', '#d2eaff'];
  const body = 'M-104 0 -38 -76 38 -76 104 0 38 76 -38 76Z';

  function sigil(n) {
    const signs = [
      'M-16 7H16M-11 7a11 11 0 0 1 22 0M-8 13H8M0-10v-6M-11-6l-4-4M11-6l4-4',
      'M-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M0-13v-4M0 13v4M-13 0h-4M13 0h4M-9-9l-3-3M9 9l3 3M-9 9l-3 3M9-9l3-3',
      'M6-14A15 15 0 1 0 14 8 15 15 0 0 1 6-14ZM9-7v7M5.5-3.5h7',
      'M0-16 13 0 0 16 -13 0ZM0-7 5 0 0 7 -5 0Z'
    ];
    return `<path d="${signs[n]}" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  function definitions(uid) {
    return `<defs>
      <radialGradient id="${uid}-aura">
        <stop stop-color="#fffdd5" stop-opacity=".96"/><stop offset=".18" stop-color="#fff0b0" stop-opacity=".6"/>
        <stop offset=".54" stop-color="#90caf9" stop-opacity=".22"/><stop offset="1" stop-color="#9576ff" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}-ray">
        <stop stop-color="#9bf8ee" stop-opacity="0"/><stop offset=".15" stop-color="#9bf8ee"/>
        <stop offset=".5" stop-color="#f8d9ff"/><stop offset=".86" stop-color="#ffce96"/>
        <stop offset="1" stop-color="#ffce96" stop-opacity="0"/>
      </linearGradient>
      ${inks.map((color, n) => `<linearGradient id="${uid}-face${n}" x1=".2" y1="0" x2=".7" y2="1">
        <stop stop-color="${color}" stop-opacity=".72"/><stop offset=".09" stop-color="${color}" stop-opacity=".25"/>
        <stop offset=".42" stop-color="${color}" stop-opacity=".09"/><stop offset=".46" stop-color="#fff" stop-opacity=".22"/>
        <stop offset=".53" stop-color="${color}" stop-opacity=".14"/><stop offset=".93" stop-color="${color}" stop-opacity=".32"/>
        <stop offset="1" stop-color="${color}" stop-opacity=".7"/>
      </linearGradient>`).join('')}
      <clipPath id="${uid}-cut"><path d="${body}"/></clipPath>
    </defs>`;
  }

  function lightbox(uid, open) {
    return `<g stroke="none" fill="#d2e8ff">
      ${many(74, i => `<circle cx="${(81*i+11)%559}" cy="${(47*i+5*i*i+7)%185+8}" r="${i%4*.2+.35}" opacity=".${2+i%5}"/>`)}
    </g>
    <g stroke="#c1d9ff" opacity=".22" stroke-width=".75">
      <ellipse cx="280" cy="100" rx="241" ry="64" stroke-dasharray="2 5"/>
      <ellipse cx="280" cy="100" rx="235" ry="59"/>
      ${many(2, n => `<g transform="translate(${n ? 526 : 34} 100) scale(${n ? -1 : 1} 1)">
        <path d="M-12-66V66M-15-51H-9M-15 51H-9M-12 0H43M0-41V41"/>
        ${many(11, i => `<path d="M-12 ${i*8-40}h${i%5 ? 5 : 10}"/>`)}
        <circle r="12"/><circle r="17" stroke-dasharray="2 3"/>
      </g>`)}
    </g>
    <g stroke="url(#${uid}-ray)" stroke-width=".85">
      ${many(open ? 12 : 1, i => {
        const y = open ? 46+i*10 : 100;
        return `<path opacity="${i%3 === 0 ? '.56' : '.22'}" d="M9 100H35L180 ${y} 380 ${200-y} 525 100H551"/>`;
      })}
    </g>
    ${many(2, n => `<g transform="translate(${n ? 525 : 35} 100)">
      <circle r="27" fill="url(#${uid}-aura)"/>
      <path d="M0-13 2-2 16 0 2 2 0 13 -2 2 -16 0 -2-2Z" fill="#fffae7"/>
    </g>`)}`;
  }

  // The cut, ruling and bevel all share the same local coordinates. When two
  // rulings cross, the alternating line spacing makes a second, coarser figure.
  function pane(uid, n, x, angle, scale, style = '', picked = false) {
    const broken = style === 'erased';
    const color = inks[n];
    return `<g transform="translate(${x} 100) rotate(${angle}) scale(${scale})" color="${color}" opacity="${broken ? '.67' : '1'}">
      <path d="${body}" stroke="currentColor" stroke-opacity=".48" transform="translate(-2 3)" stroke-width="1.25"/>
      <path d="${body}" fill="url(#${uid}-face${n})" stroke="currentColor" stroke-width="1.25" ${broken ? 'stroke-dasharray="8 5"' : ''}/>
      <g clip-path="url(#${uid}-cut)">
        <path d="M-104 0-38-76-49-46 38-76 104 0 25-53Z" fill="currentColor" opacity=".23"/>
        <path d="M-104 0-38 76-32 64 36 76 104 0 27 66-21 56Z" fill="currentColor" opacity=".25"/>
        <path d="M-91 74 9-76H26L-70 76ZM44-80H48L-47 76H-52Z" fill="#fff" opacity=".13"/>
        <g transform="rotate(${n*7-10})" stroke="currentColor" stroke-width=".75" opacity=".42">
          ${many(29, i => `<path d="M-120 ${i*6-84} Q0 ${i*5-96} 120 ${i*6-84}"/>`)}
        </g>
        <path d="M-104 0-32-66 32-66 104 0 32 66-32 66Z M-38-76-32-66 32 66 38 76M38-76 32-66-32 66-38 76"
          stroke="currentColor" stroke-opacity=".45" stroke-width=".8"/>
        <ellipse rx="74" ry="53" stroke="currentColor" stroke-opacity=".57" stroke-dasharray="1 3"/>
        <path d="M-95 0-32-67 32-67 95 0 32 67-32 67Z" stroke="currentColor" stroke-opacity=".58" stroke-width=".75"/>
      </g>
      <path d="M-104 0-38-76H38L62-48M104 0 38 76H6" stroke="#f8ffff" stroke-width="1.35" opacity=".85"/>
      ${broken ? '<path d="M21-76 2-46 13-38 -8 3 19 24 11 48 28 76M-8 3-37-4-66 30M19 24 51 9 67-29" stroke="#f7fcff" stroke-width="2"/>' : ''}
      ${style === 'sealed' ? '<path d="M-49-54 49 54M-49 54 49-54" stroke="#e0eaff" stroke-width="3" stroke-opacity=".52"/>' : ''}
      ${picked ? `<path d="${body}" transform="scale(1.055)" stroke="#fff9cf" stroke-width="2.5" stroke-dasharray="9 3"/>` : ''}
    </g>`;
  }

  function medallion(n, x, y, marked = false) {
    return `<g transform="translate(${x} ${y})" color="${inks[n]}" ${n < 3 ? `class="glass-seal" data-pane="${n}"` : ''}>
      <circle r="29" fill="transparent"/>
      <circle r="19" fill="#091428" stroke="currentColor" stroke-width="1.2"/>
      ${marked ? '<circle r="23" stroke="#fff8d5" stroke-width="1.7" stroke-dasharray="3 3"/>' : ''}
      <g transform="scale(.78)">${sigil(n)}</g>
    </g>`;
  }

  function iris(uid, x, width, phase = 0) {
    return `<g transform="translate(${x} 100) scale(${width})">
      <ellipse rx="109" ry="78" fill="url(#${uid}-aura)"/>
      <g stroke="#fff6d5" stroke-width=".85">
        ${many(10, i => `<ellipse rx="${61-i*2.7}" ry="${13+i*2.1}" transform="rotate(${(i-4.5)*(phase ? -6 : 6)})" opacity="${.2+i*.055}"/>`)}
      </g>
      <path d="M-49 0Q0-47 49 0Q0 47-49 0Z" fill="#0b1c33" stroke="#fffada" stroke-width="1.7"/>
      <circle r="20" stroke="#aecffe" stroke-width="2" fill="#172539"/>
      <g stroke="#fffbd7" stroke-width="1.6">
        ${many(32, i => `<path d="M0-18V${i%3 ? '-12' : '-8'}" transform="rotate(${i*11.25})"/>`)}
      </g>
      <circle r="9" stroke="#fff7c0" fill="#091122"/>
      <path d="M0-9 2-2 7 0 2 2 0 9-2 2-7 0-2-2Z" fill="#fffde7"/>
    </g>`;
  }

  function optics(uid, round, votes, order, lone, picked, partner, gap, proxy) {
    let layers = '', awake = true;
    if (round === 0) {
      const count = votes.filter(Boolean).length;
      const minority = votes.indexOf(count === 1);
      awake = proxy || (count > 0 && count < 3);
      const x = i => 280 + (i-1)*(awake ? 78 : 4);
      layers = votes.map((vote, i) => pane(uid, i, x(i), vote ? 19 : -19, 1)).join('');
      layers += proxy ? iris(uid, 280, .93)+medallion(3,410,100,true) : awake ? iris(uid, 280 + (minority-1)*32, 1.05, count === 1) :
        '<path d="M211 100Q280 127 349 100" stroke="#081128" stroke-width="5"/><path d="M211 97Q280 124 349 97" stroke="#fffae0" stroke-width="2"/>';
      layers += votes.map((vote, i) => medallion(i, 280+(i-1)*107, vote ? 49 : 151, awake && i === minority)).join('');
    } else if (round === 1) {
      const positions = [181, 286, 382];
      layers = [2,1,0].map(i => pane(uid, order[i], positions[i], [9,-7,14][i],
        [1.06, .95, .84][i], ['', 'sealed', 'erased'][i], picked === i)).join('');
      layers += iris(uid, positions[order.indexOf(lone)], .83);
      layers += order.map((n, i) => medallion(n, positions[i], 47, n === lone)).join('');
      layers += many(12, i => `<path d="M-2-5 5 0-4 4Z" transform="translate(${457+i*4} ${55+i*11%94}) rotate(${i*56})" fill="${inks[order[2]]}" opacity=".${8-Math.floor(i/2)}"/>`);
    } else {
      const offset = [0, 105, 148][gap];
      const left = 280-offset, right = 280+offset;
      const other = order.filter(n => n !== partner);
      layers = pane(uid, other[1], right+13, 19, .94) + pane(uid, other[0], right-13, -19, .94) +
        pane(uid, partner, left-13, gap ? -19 : -41, .94) + pane(uid, 3, left+13, gap ? 19 : 41, .94);
      layers += gap ? iris(uid, left, .86) + iris(uid, right, .86, 1) : iris(uid, 280, 1.2);
      if (gap === 1) layers += `<path d="M217 100 280 132 343 100" stroke="#fff4cc" stroke-width="1.25"/>
        <g transform="translate(280 132)"><circle r="44" fill="url(#${uid}-aura)"/>
        <path d="M0-29 4-4 24 0 4 4 0 29-4 4-24 0-4-4Z" fill="#ffffec"/></g>`;
      if (gap === 2) layers += partner === order[2] ?
        `<g stroke="#cffff5">${many(3, i => `<ellipse cx="${left}" cy="100" rx="${111+5*i}" ry="${86+i*4}" opacity="${.8-.2*i}" stroke-dasharray="${i === 0 ? '3 2' : 'none'}"/>`)}</g>` :
        '<path d="M284 15 273 68 288 98 273 121 283 186" stroke="#ffe0bf" stroke-dasharray="3 4" stroke-width="1.6"/>';
      const d = gap ? 29 : 46;
      layers += medallion(partner, left-d, 45, true) + medallion(3, left+d, 45) +
        medallion(other[0], right-d, gap ? 45 : 155) + medallion(other[1], right+d, gap ? 45 : 155);
    }
    return `<svg viewBox="0 0 560 200" fill="none" aria-hidden="true">${definitions(uid)}${lightbox(uid, awake)}${layers}</svg>`;
  }

  globalThis.MindPorts.glass = {
    title:'The Glass Assembly',
    intro:'On Thren a mind lives in the disagreement between three panes of glass. When they agree, it vanishes.',
    mount
  };
})();

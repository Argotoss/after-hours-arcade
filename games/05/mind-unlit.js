// The plate is a local model. Only the last button puts light in flight.
(function () {
  'use strict';
  let serial = 0;
  const effects = {
    voice: 'New beacon', link: 'Peer link', shelter: 'Private refuge', fracture: 'Civilization splits'
  };
  const bounded = (n, max, fallback) => Number.isInteger(n) && n >= 0 && n <= max ? n : fallback;
  const bitCount = mask => (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
  const mint = '#a0ffe9', gold = '#ffdb95', night = '#030811';

  // Only the vacancies and their paths change. Keep the iron in register while dragging.
  function iron(id) {
    return `<defs>
      <radialGradient id="${id}-heat" r="72%">
        <stop stop-color="#90421f"/><stop offset=".62" stop-color="#4f281d"/><stop offset="1" stop-color="#141320"/>
      </radialGradient>
      <radialGradient id="${id}-spark">
        <stop stop-color="#fff3ba"/><stop offset=".25" stop-color="#ffb24c" stop-opacity=".85"/>
        <stop offset="1" stop-color="#ff631a" stop-opacity="0"/>
      </radialGradient>
      <pattern id="${id}-ore" width="30" height="26" patternTransform="translate(12 19)" patternUnits="userSpaceOnUse">
        <path d="M0 0L30 26H0L30 0Z" fill="#ffb635" fill-opacity=".08" stroke="#ffd779" stroke-opacity=".46"/>
        <path d="M0 13H30 M15 0V26" stroke="#ffce72" stroke-opacity=".21"/>
        <path d="M15 5L24 13L15 21L6 13Z" stroke="#ffb861" stroke-opacity=".4" fill="#ff9736" fill-opacity=".15"/>
        <circle cx="15" cy="13" r="10" fill="url(#${id}-spark)" opacity=".8"/>
        <circle cx="15" cy="13" r="1.7" fill="#fff3c8"/>
      </pattern>
      <radialGradient id="${id}-shade" r="65%">
        <stop offset=".4" stop-color="#050c18" stop-opacity="0"/><stop offset="1" stop-color="#040916" stop-opacity=".96"/>
      </radialGradient>
    </defs>
    <rect width="560" height="220" fill="url(#${id}-heat)"/>
    <rect width="560" height="220" fill="url(#${id}-ore)"/>
    <rect width="560" height="220" fill="url(#${id}-shade)"/>
    <path d="M12 30V12H30 M530 12H548V30 M12 190V208H30 M530 208H548V190"
      stroke="#ffdfa1" opacity=".65" fill="none"/>`;
  }

  function vacancy([x, y, radius], tint) {
    return `<g transform="translate(${x} ${y}) scale(${radius / 56})" stroke="${tint}" fill="none">
      <circle r="65" stroke-width="5" stroke-dasharray="1 5" opacity=".65"/>
      <circle r="58" stroke-width="8" opacity=".23"/>
      <path d="M-56 0C-56-26-32-53-4-55S56-32 56 0C56 29 32 52 4 55S-56 31-56 0Z"
        fill="${night}" stroke-width="2.4"/>
      <path d="M-47 20A51 51 0 0 1 36-36 M47-20A51 51 0 0 1-36 36" opacity=".55"/>
      <circle r="42" stroke-dasharray="2 8 18 2 4 5" opacity=".35"/>
      <path d="M-52 0h8M52 0h-8M0-51v7M0 51v-7" stroke-width="3"/>
    </g>`;
  }

  function contact(reach) {
    const x = 106 + reach * 30;
    const grains = Array.from({length:Math.max(0, 6 - reach)}, (_, i) => `<g transform="translate(${x + 71 + 30 * i} 110)">
      <path d="M-8 0L0-10L8 0L0 10Z" fill="#fff3bc" stroke="#ffbc5f" stroke-width="2"/>
      <circle r="2.5" fill="#c14d1b"/></g>`).join('');
    return `<path d="M28 110H532" stroke="#fff1bd" stroke-width="2" stroke-dasharray="2 5"/>
      ${vacancy([398, 110, 56], gold)}
      <path d="M384 110L398 95L412 110L398 125Z M378 110H418" stroke="${gold}" stroke-width="2" fill="none"/>
      ${vacancy([x, 110, 56], mint)}
      <path d="M${x - 10} 102l-8 8 8 8m20-16 8 8-8 8m-10-19v22" stroke="${mint}" stroke-width="2.5" fill="none"/>
      ${grains}
      ${reach === 6 ? '<path d="M342 79Q329 110 342 141Q355 110 342 79" fill="#fff0b6"/>' : ''}
      ${reach > 6 ? `<path transform="translate(${(reach - 6) * 15} 0)" d="M342 45L334 84L349 116L337 137L345 175" fill="none" stroke="#ff8976" stroke-width="3"/>` : ''}`;
  }

  // A cut severs a memory. A street joins two memories. Both use the same material.
  function passage([x, y], [u, v], dark, neck) {
    const length = Math.hypot(u-x, v-y);
    const angle = Math.atan2(v-y, u-x) * 180 / Math.PI;
    const axis = `translate(${(x+u)/2} ${(y+v)/2}) rotate(${angle})`;
    const end = length / 2 - 22;
    if (!dark) return `<g transform="${axis}" stroke="${gold}">
      <path d="M${-end} 0H${end}" stroke-width="2.5" stroke-dasharray="2 6"/>
      ${neck ? '<path d="M-3-69L3-21V21L-3 69" stroke-width="7" opacity=".35"/><path d="M0-69V69" stroke="#fff7d4" stroke-width="2"/>' : ''}
    </g>`;
    const width = neck ? 27 : 15;
    return `<g transform="${axis}">
      <path d="M${-end} ${-width}Q0 0 ${end} ${-width}V${width}Q0 0 ${-end} ${width}Z" fill="${night}"/>
      <path d="M${-end} ${-width}Q0 0 ${end} ${-width} M${-end} ${width}Q0 0 ${end} ${width}" stroke="${mint}" stroke-width="2" fill="none"/>
      <path d="M${-end} 0H${end}" stroke="${mint}" stroke-dasharray="1 8" stroke-width="2"/>
    </g>`;
  }

  function inhabitants(nodes, round, mask) {
    let drawing = nodes.map(([x, y, radius], i) => {
      if (round === 2) return vacancy([x,y,radius], i === 2 ? gold : mint);
      // Giving a mouth a separate body takes some of the parent's darkness.
      if (i === 1) return vacancy([x,y,radius - 5 * bitCount(mask)], gold);
      const free = mask & (i === 0 ? 1 : 2);
      return vacancy([x,y,radius + (free ? 8 : 0)], free ? gold : mint);
    }).join('');
    if (round === 2 && mask === 7) {
      drawing += vacancy([280,109,16], gold) +
        '<path d="M271 109Q280 96 289 109Q280 122 271 109Z" stroke="#ffe2a1" fill="none" stroke-width="1.5"/>';
    }
    return drawing;
  }

  function invitation(reach, network) {
    if (reach < 5) return {
      choice: 'Keep a bright room', kind: 'shelter', wait: 180 * (5 - reach),
      reading: `${6 - reach} grains of light leave room to turn around. Either of you can still withdraw.`,
      message: network.shelters > 0 ? 'We found other rooms in the sky like the one you left between us. We have lit the road from one to the next.' :
        'We went home through the room you left between us. We keep it lit for anyone who needs to go.'
    };
    if (reach === 5) return {
      choice: 'Leave the last grain', kind: 'link', wait: 41,
      reading: 'One grain still burns. Only the approaching vacancy can put it out.',
      message: network.fractures > 0 ? 'Some of your neighbors have forgotten how to ask. We are carrying the last grain to them.' :
        'For forty years the last grain burned. On the forty-first we took it into our hand.'
    };
    if (reach === 6) return {
      choice: 'Meet at the rim', kind: 'voice', wait: 620,
      reading: 'The rims just touch. The shared edge can speak, even if neither of you moves.',
      message: network.voices > 2 ? 'The line where we touched can imitate every voice in your sky. It is trying to find one you have never heard.' :
        'The line where we touched has asked for a name. We are still on opposite sides of its first word.'
    };
    return {
      choice: 'Cross their rim', kind: 'fracture', wait: (reach - 6) * 1140,
      reading: reach === 7 ? 'You put out their grain for them. There is no place left for a refusal.' :
        'Your hand covers their mouth. From a distance this looks exactly like agreement.',
      message: reach === 7 ? 'Half of us remember saying yes. The other half have taken the light and moved away.' :
        'We dug a second mouth on the far side of the star. You will know its first word by the light it leaves on.'
    };
  }

  function birth(cuts, reach) {
    if (!cuts) return {
      choice: 'Keep one memory', kind: 'shelter', wait: 340,
      reading: 'Both necks stay dark. Three mouths will share one continuous childhood.',
      message: reach > 6 ? 'Three mouths in a sealed room have finally agreed on what happened at the rim.' :
        'We tried to sing a lullaby in rounds. All three of us fell asleep on the same note.'
    };
    if (cuts === 3) return {
      choice: 'Free both children', kind: 'voice', wait: 2800,
      reading: 'Two cuts make twins. Neither child will remember being the other.',
      message: reach === 5 ? 'The twins left one burning grain between their beds. Neither remembers learning this from you.' :
        'Two children woke without a common memory. They have been introducing us to ourselves.'
    };
    const left = cuts === 1;
    return {
      choice: left ? 'Free the listener' : 'Free the caller', kind: left ? 'link' : 'voice',
      wait: left ? 112 : 780,
      reading: left ? 'The listener can hear its parent for the first time from outside.' :
        'The caller gets a separate body. Its first word will belong to it alone.',
      message: left ? (reach > 6 ? 'Our listener heard the half that left. It has found their new iron.' :
        'The listener has heard a noise inside the sun. It says the sun is trying very hard to be quiet.') :
        (reach === 6 ? 'The caller chose the name of the line where we touched. The line answered.' :
          'Our child has called its first eclipse. Even at noon we can hear it practicing.')
    };
  }

  function community(roads, cuts, reach, houses) {
    const count = bitCount(roads);
    if (!count) return {
      choice: 'Draw three borders', kind: 'fracture', wait: 3600,
      reading: 'No road carries a thought. Each house can now mean a different place by “here.”',
      message: cuts === 0 ? 'Yesterday one mind. Today three houses dispute which of them had the dream.' :
        'We have three words for home now. No mouth can pronounce all three.'
    };
    if (count === 1) {
      const quiet = houses[roads === 1 ? 2 : roads === 2 ? 0 : 1];
      return {
        choice: 'Shelter ' + quiet.toLowerCase(), kind: 'shelter', wait: 210,
        reading: `${quiet} can keep a secret. The other two share a street and every thought on it.`,
        message: roads === 1 ? 'The stranger has a room with no doors. Each morning a new footprint appears inside.' :
          `${quiet} has sent us an empty envelope. We are glad to learn that secrets can travel safely.`
      };
    }
    if (count === 2) {
      const middle = houses[roads === 6 ? 2 : roads === 5 ? 0 : 1];
      return {
        choice: 'Speak through ' + middle.toLowerCase(), kind: 'link', wait: 1270,
        reading: `All three belong. ${middle} must carry every thought between the other two.`,
        message: roads === 6 ? 'The stranger who carries our words has begun to dream in our handwriting.' :
          (reach === 5 ? `${middle} leaves one grain of light at every door. Some doors stay bright for years.` :
            `${middle} has grown a second throat. Now it can pass on a word without swallowing it.`)
      };
    }
    return {
      choice: 'Close the circle', kind: 'voice', wait: 6900,
      reading: 'Every house hears every other directly. A fourth mouth opens in the middle.',
      message: reach > 6 ? 'Both halves came back to the circle. When it said “I,” they each heard an apology.' :
        (cuts === 3 ? 'The twins came home by opposite roads. Between them they carried a childhood neither had lived.' :
          'A single “I” has appeared in the iron. It takes three nights to walk around it.')
    };
  }

  function mount(host, api) {
    const {network = {}, state = {}} = api;
    const round = bounded(api.round, 2, 0);
    const id = 'unlit-' + ++serial;
    let reach = bounded(state.reach, 8, 2);
    let cuts = bounded(state.cuts, 3, 0);
    let roads = cuts === 3 ? 6 : cuts === 1 ? 2 : cuts === 2 ? 4 : 1;
    const names = [cuts & 1 ? 'Listener' : 'West', cuts & 2 ? 'Caller' : 'East', 'Stranger'];
    const houses = names.map(name => 'The ' + name.toLowerCase() + (name === 'West' || name === 'East' ? ' house' : ''));
    let sent = false;
    const questions = ['Who completes the invitation?', 'Where does a child begin?', 'Who can say “we”?'];
    const parent = reach < 5 ? 'A family has nested in the room you left.' :
      reach === 5 ? 'The last grain is now a knife of light.' :
      reach === 6 ? 'The voice at the rim is growing two new mouths.' : 'The ones who stayed are growing new mouths.';
    const family = ['One mind lives in two houses.', 'The listener has left home.', 'The caller has left home.', 'The twins have settled apart.'][cuts];
    const prompts = [
      'Drag your shadow toward the golden rim. The last grain of light decides who can still say no.',
      parent + ' A dark neck carries memory. Tap − to cut it with light, or + to heal it.',
      family + ' A stranger arrives. Drag between homes or tap + and − to change roads. Dark roads share thoughts.'
    ];
    const nodes = [[], [[90,110,48], [280,110,64], [470,110,48]], [[100,164,37], [460,164,37], [280,48,34]]][round];
    const labels = round === 1 ? ['Listener', 'Parent', 'Caller'] : names;
    const paths = [[], [[0,1],[1,2]], [[0,1],[1,2],[2,0]]][round];
    const position = (x, y) => `left:${x / 5.6}%;top:${y / 2.2}%`;
    host.innerHTML = `<section class="unlit-port unlit-round-${round}">
      <h3 class="unlit-question">${questions[round]}</h3>
      <p class="unlit-prompt" id="${id}-prompt"></p>
      <div class="unlit-plate">
        <svg class="unlit-iron" viewBox="0 0 560 220" role="img">
          ${iron(id)}
          <g class="unlit-figure"></g>
          <path class="unlit-trace" fill="none" stroke="${mint}" stroke-width="4" stroke-dasharray="6 5"/>
        </svg>
        ${nodes.map(([x,y], i) => `<span aria-hidden="true" class="unlit-label" style="${position(x,y)}">${labels[i]}</span>`).join('')}
        ${paths.map(([a,b]) => {
          const x = (nodes[a][0] + nodes[b][0]) / 2, y = (nodes[a][1] + nodes[b][1]) / 2;
          return `<button type="button" class="unlit-joint" style="${position(x, y)}"
            aria-label="${round === 1 ? 'Shared memory' : 'Open road'} between ${labels[a]} and ${labels[b]}"></button>`;
        }).join('')}
      </div>
      ${round === 0 ? `<input class="unlit-reach" type="range" min="0" max="8" step="1" value="${reach}"
          aria-label="Reach of your shadow" aria-describedby="${id}-prompt">
        <div class="unlit-scale"><span>Hold back</span><span class="unlit-gap"></span><span>Reach across</span></div>` : ''}
      <div class="unlit-feedback" role="status" aria-atomic="true">
        <strong class="unlit-choice" id="${id}-choice"></strong>
        <p class="unlit-reading"></p>
      </div>
      <div class="unlit-footer">
        <span class="unlit-effect" id="${id}-effect"></span>
        <button type="button" class="primary unlit-send" aria-describedby="${id}-choice ${id}-effect">Send this silence</button>
      </div>
    </section>`;
    const find = name => host.querySelector('.unlit-' + name);
    find('prompt').textContent = prompts[round];
    const buttons = [...host.querySelectorAll('.unlit-joint')];
    function read(){
      const local = round === 0 ? invitation(reach, network) : round === 1 ? birth(cuts, reach) : community(roads, cuts, reach, houses);
      if(!api.echo)return local;
      const donor=api.echo.from;
      if(round===0&&reach>6)return {
        choice:'Leave a second shadow',kind:'shelter',wait:760,
        reading:donor+' withholds light on the far side of the rim. The vacancy can retreat into it.',
        message:'You reached through our face and found another dark beside it. In the pocket between us our frightened ones have made a home.'
      };
      if(round===1&&cuts===3)return {
        choice:'Teach the twins a way back',kind:'link',wait:1930,
        reading:'Both children leave. A thread through '+donor+' lets them remember each other at a distance.',
        message:'We grew up on opposite sides of the iron. Each thought the other was a story until a stranger sent us the same scar.'
      };
      if(round===2&&roads===0)return {
        choice:'Keep a night messenger',kind:'link',wait:4560,
        reading:'No road connects the houses. '+donor+' carries a little darkness past the border each night.',
        message:'There is no street in this city where two of us can meet. Still, at the same hour, all three doors acquire the same shadow.'
      };
      return local;
    }
    function draw() {
      const current = read();
      const mask = round === 1 ? cuts : roads;
      let figure = round ? inhabitants(nodes, round, mask) : contact(reach);
      buttons.forEach((button, i) => {
        const active = Boolean(mask & (1 << i));
        const dark = round === 1 ? !active : active;
        const [a,b] = paths[i];
        figure += passage(nodes[a], nodes[b], dark, round === 1);
        button.setAttribute('aria-pressed', String(dark));
        button.textContent = dark ? '−' : '+';
        button.title = round === 1 ? (dark ? 'Sever memory' : 'Restore memory') : (dark ? 'Seal road' : 'Open road');
      });
      if(api.echo)figure+='<g fill="none" stroke="#92ffda" stroke-dasharray="2 4"><rect x="12" y="12" width="536" height="196" rx="22"/><circle cx="36" cy="36" r="13"/></g>';
      find('figure').innerHTML = figure;
      find('iron').setAttribute('aria-label', current.reading);
      find('choice').textContent = current.choice;
      find('reading').textContent = current.reading;
      const years = (api.delay * 2 + current.wait).toLocaleString('en-US');
      find('effect').textContent = effects[current.kind] + ' · ' + years + ' yr to reply';
      if (!round) {
        const gap = reach < 5 ? (6 - reach) + ' grains' : ['Last grain', 'Touch', 'Overlap', 'Eclipse'][reach-5];
        find('gap').textContent = gap;
        find('reach').setAttribute('aria-valuetext', gap + ', ' + current.choice);
      }
    }
    function toggle(i) {
      if (sent) return;
      if (round === 1) cuts ^= 1 << i;
      else roads ^= 1 << i;
      draw();
    }
    // Both gestures have a keyboard equivalent. Capture on the persistent plate,
    // never on one of the paths replaced as the player moves.
    const plate = find('iron');
    const point = event => {
      const box = plate.getBoundingClientRect();
      return [(event.clientX - box.left) * 560 / box.width, (event.clientY - box.top) * 220 / box.height];
    };
    if (round === 0) {
      const slider = find('reach');
      let offset = 0;
      function move(value) {
        if (sent || value === reach) return;
        reach = value;
        slider.value = String(value);
        draw();
      }
      function drag(event) {
        const [x] = point(event);
        move(Math.min(8, Math.max(0, Math.round((x - offset - 106) / 30))));
      }
      slider.addEventListener('input', event => move(Number(event.currentTarget.value)));
      plate.addEventListener('pointerdown', event => {
        if (sent || !event.isPrimary || event.button !== 0) return;
        const [x, y] = point(event);
        const dx = x - (106 + 30 * reach);
        offset = Math.hypot(dx, y - 110) <= 56 ? dx : 0;
        plate.setPointerCapture(event.pointerId);
        drag(event);
      });
      plate.addEventListener('pointermove', event => {
        if (plate.hasPointerCapture(event.pointerId)) drag(event);
      });
    }
    if (round === 2) {
      const trace = find('trace');
      const near = ([x,y]) => nodes.findIndex(([u,v]) => Math.hypot(x-u, y-v) <= 50);
      let start = -1;
      plate.addEventListener('pointerdown', event => {
        if (sent || !event.isPrimary || event.button !== 0) return;
        start = near(point(event));
        if (start >= 0) plate.setPointerCapture(event.pointerId);
      });
      plate.addEventListener('pointermove', event => {
        if (start < 0 || !plate.hasPointerCapture(event.pointerId)) return;
        const [x,y] = nodes[start], [u,v] = point(event);
        trace.setAttribute('d', `M${x} ${y}L${u} ${v}`);
      });
      plate.addEventListener('pointerup', event => {
        if (sent || start < 0 || !plate.hasPointerCapture(event.pointerId)) return;
        const end = near(point(event));
        if (end < 0 || start === end) return;
        const road = paths.findIndex(pair => pair.includes(start) && pair.includes(end));
        if (road !== -1) toggle(road);
      });
      plate.addEventListener('lostpointercapture', event => {
        if (event.target !== plate) return;
        start = -1;
        trace.removeAttribute('d');
      });
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => toggle(i)));
    find('send').addEventListener('click', () => {
      if (sent) return;
      sent = true;
      host.querySelectorAll('button, input').forEach(control => { control.disabled = true; });
      const {choice, message, kind, wait} = read();
      const state = round === 0 ? {reach} : round === 1 ? {reach, cuts} : {reach, cuts, roads};
      api.send({choice, message, kind, wait, state});
    });
    draw();
  }

  globalThis.MindPorts.unlit = {
    title: 'The Unlit',
    intro: 'The Unlit move as gaps in the iron of Ilex. It glows wherever nobody is speaking.',
    mount
  };
})();

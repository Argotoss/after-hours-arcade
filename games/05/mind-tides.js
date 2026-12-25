(() => {
  'use strict';

  // These are possible endings the shoal rehearses, in the order it hears
  // them (last sound first). Only the player's transmission can enact one.
  const echoes = ['Bell rings', 'Young leave', 'Ice breaks'];
  const endings = {
    '012': ['a roll call', 'The survivors ring once for every fin that reached the far side.', 'link', 320,
      'A second sea has learned to count us. When it counts one too few, it keeps a place warm.'],
    '021': ['a decoy', 'The bell keeps singing under the wreckage, far from the escaping young.', 'shelter', 670,
      'The hunters have spent six generations listening to an empty room. Our children have never heard a hunter.'],
    '102': ['a guide rope', 'The young follow the ringing through a crack too dark to see.', 'link', 180,
      'Two seas now share a single sense of direction. To turn left we borrow a fin from the other sea.'],
    '120': ['a weapon', 'The stroke cracks the roof. The young flee the sound that raised them.', 'fracture', 1240,
      'One half of us still sings the note that broke the roof. In the other half it is the name for a wound.'],
    '201': ['a farewell', 'The empty nursery sings once to the sky before the roof gives way.', 'voice', 470,
      'The last note has grown a throat of its own. It calls from an address where the sea is solid.'],
    '210': ['a warning', 'The last small fin clears the nursery just before the ice comes down.', 'voice', 90,
      'Every nursery now keeps a bell one heartbeat ahead of the falling ice. We have given the sky one too.']
  };
  const inheritances = [
    ['One memory', 31, 'link', 810, 'All five pools share your version with a neighboring sea.'],
    ['Five secrets', 0, 'shelter', 2700, 'Each pool keeps its own childhood beyond the reach of the shoal.'],
    ['Two shoals', 3, 'fracture', 5400, 'Two pools teach your account. Three leave to found a people without it.']
  ];
  const effects = { voice:'Beacons', shelter:'Private refuges', link:'Peer links', fracture:'Civilization splits' };
  const loop = (n, fn) => Array.from({ length:n }, (_, i) => fn(i)).join('');
  const key = (name, label) => `<button type="button" class="tides-key tides-${name}">${label}</button>`;
  const format = n => n.toLocaleString('en-US');
  let serial = 0;

  function mount(host, api) {
    const {round, state = {}} = api;
    const uid = 'tides-' + ++serial;
    const shared = state.shared === true, high = !shared && state.high === true;
    const past = shared ? 'hung the bell between two nurseries' : high ? 'raised the bell to the shaft' :
      state.high === false ? 'hid the bell at the vent' : 'moored a bell for the nursery';
    const lastOrder = typeof state.order === 'string' && Object.hasOwn(endings, state.order) ? state.order : '';
    const meaning = state.rescued === true ? 'a rescue' : endings[lastOrder]?.[0] || 'the sound of home';
    const title = ['The loose end', 'The last sound first', 'Who inherits the bell?'][round];
    const scene = [
      'A diver has cut the nursery wire. One bell of air clings to the loose end. Where you moor it decides who hears the young sleeping.',
      `You ${past}. The Aftershoal fills the bell with a possible future. Strike all three sounds, starting with the one that happens last.`,
      `You ${past}. In the story you sent, it became ${meaning}. Five pools of eggs are about to hatch. Who will inherit your memory?`
    ][round];
    host.innerHTML = `<section class="tides-port">
      <h3 class="tides-title">${title}</h3><p class="tides-scene"></p>
      <div class="tides-panel"></div>
      <div class="tides-verdict" role="status" aria-atomic="true">
        <strong class="tides-term"></strong><p class="tides-detail"></p>
      </div>
      <div class="tides-footer"><div id="${uid}-forecast" class="tides-forecast">
        <strong class="tides-change"></strong><span class="tides-cost"></span></div>
        <button type="button" class="primary tides-send" aria-describedby="${uid}-forecast" disabled>Transmit</button>
      </div></section>`;
    const get = name => host.querySelector('.tides-' + name);
    const panel = get('panel'), send = get('send');
    get('scene').textContent = scene;
    let packet = null, sent = false;
    function preview(term, detail, next, forecast = next) {
      packet = next;
      get('term').textContent = term;
      get('detail').textContent = detail;
      const {kind, wait} = forecast || {};
      const count = forecast && api.network?.[kind + 's'];
      const gain = Number.isInteger(count) ? `${format(count)} → ${format(count+1)}` : '+1';
      get('change').textContent = forecast ? `${effects[kind]}  ${gain}` : 'Light travel';
      get('change').classList.toggle('tides-split', kind === 'fracture');
      get('cost').textContent = forecast ? `Reply in ${format(2 * api.delay + wait)} yr` : `${format(api.delay)} yr each way`;
      send.disabled = !next || sent;
      send.classList.toggle('tides-hazard', next?.kind === 'fracture');
      send.textContent = next ? 'Send · ' + next.choice : 'Transmit';
    }
    send.onclick = () => {
      if (!packet || sent) return;
      sent = true;
      host.querySelectorAll('.tides-port button, .tides-port input').forEach(el => { el.disabled = true; });
      api.send(packet);
    };

    if (round === 0) {
      // Both extremes leave a standing wave in the local model. There is no
      // need to send (or receive) a message to discover the midpoint.
      let sounded = api.echo ? 3 : 0;
      panel.innerHTML = `<div class="tides-field">${ocean(uid)}
        <input type="range" min="0" max="12" value="6" step="1" class="tides-depth" aria-label="Tow the air bell left to the shaft or right to the vent"></div>
        <div class="tides-pair">${key('raise','Shaft · broadcast')}${key('share','Midwater · share')}${key('sink','Vent · conceal')}</div>`;
      const slider = get('depth');
      function tow() {
        const pos = Number(slider.value), up = pos === 0;
        if (up) sounded |= 1;
        if (pos === 12) sounded |= 2;
        const found = sounded === 3, mid = found && pos === 6;
        const [x,y] = course(pos);
        get('bell').setAttribute('transform', `translate(${x} ${y})`);
        get('wire').setAttribute('d', `M300 10 Q${(300+x)/2} ${y+42} ${x} ${y}`);
        get('field').classList.toggle('tides-aired', up);
        get('field').classList.toggle('tides-buried', pos === 12);
        get('field').classList.toggle('tides-found', found);
        get('field').classList.toggle('tides-linked', mid);
        get('pair').classList.toggle('tides-three', found);
        get('share').hidden = !found;
        slider.setAttribute('aria-valuetext', up ? 'At the shaft' : mid ? 'Between two nurseries' : pos === 12 ? 'At the vent' : pos + (pos === 1 ? ' fathom down' : ' fathoms down'));
        get('raise').setAttribute('aria-pressed', up);
        get('share').setAttribute('aria-pressed', mid);
        get('sink').setAttribute('aria-pressed', pos === 12);
        const echo = api.echo ? ' A distant bell has already found the middle.' : found ? ' Both ends rang. Try the new mooring at six fathoms.' : ' Try both ends to feel for another mooring.';
        if (mid) {
          preview('A shared lullaby', 'Two echoes meet at six fathoms. A nursery across the sea can sing the other half.', {
            choice:'Share the bell', kind:'link', wait:460, state:{shared:true},
            message:'When our youngest breathes out, the youngest in the other sea breathes in. The bell between them has forgotten how to be still.'
          });
        } else if (!up && pos !== 12) {
          preview(`${pos} fathom${pos === 1 ? '' : 's'} down`, found ?
            'The wire remembers both ends. Try the new mooring at six fathoms.' : pos < 4 ?
            'The wire picks up starlight. Tow the bell all the way left to broadcast.' : pos > 8 ?
            'Hot water muffles the sleepers. Tow the bell all the way right to hide them.' :
            'Drag the bright bubble to either end or choose a mooring.');
        } else if (up) {
          preview('A public lullaby', 'Give the nursery a beacon that any listener can find.' + echo, {
            choice:'Raise the bell', kind:'voice', wait:72, state:{high:true},
            message:'We hung the song of a sleeping child in the sky. When it turned over, a thousand receivers turned with it.'
          });
        } else {
          preview('A private lullaby', 'Let the hot water hide the nursery’s song.' + echo, {
            choice:'Hide the bell', kind:'shelter', wait:215, state:{high:false},
            message:'The bell is warm enough to grow skin. We close it over the nursery each night like an eyelid.'
          });
        }
      }
      slider.oninput = tow;
      get('raise').onclick = () => { slider.value = 0; tow(); };
      get('share').onclick = () => { slider.value = 6; tow(); };
      get('sink').onclick = () => { slider.value = 12; tow(); };
      tow();
    } else if (round === 1) {
      let order = '';
      const art = chimes();
      panel.innerHTML = `<div class="tides-keys" role="group" aria-label="Strike the sounds in reverse order">${echoes.map((label,i) => key('note', art[i] + label)).join('')}</div>
        <ol class="tides-time" aria-label="Events in chronological order">${['First','Then','Last'].map(
          when => `<li><small>${when}</small><span class="tides-slot"></span></li>`
        ).join('')}</ol>
        <div class="tides-strip"><span>Time runs forward →</span>
          ${key('reverse','Reverse')}${key('undo','Undo')}</div>`;
      const notes = [...panel.querySelectorAll('.tides-note')];
      const slots = [...panel.querySelectorAll('.tides-slot')];
      function recall() {
        notes.forEach((note,i) => {
          note.disabled = order.includes(i);
          note.setAttribute('aria-pressed', note.disabled);
        });
        get('undo').disabled = !order;
        get('reverse').disabled = order.length !== 3;
        slots.forEach((slot, i) => {
          slot.textContent = echoes[order[2-i]] || '—';
          slot.parentElement.classList.toggle('tides-empty', !echoes[order[2-i]]);
          slot.parentElement.classList.toggle('tides-now', i === 2-order.length);
        });
        if (order.length < 3) {
          preview(['What happens last?', 'What happens just before that?', 'How does it begin?'][order.length],
            ['The shoal will hear this ending before it learns what you meant.',
              'The ending is in place. Strike a second sound to give it a cause.',
              'Strike the remaining sound to learn what your first gift meant.'][order.length]);
          return;
        }
        if(api.echo && order === '120'){
          preview('A rescue', 'A second bell takes the force of the blow. The young can follow the echo into another sea.', {
            choice:'Open a water door', kind:'link', wait:1550, state:{high,shared,order,rescued:true},
            message:'It should have been the sound that cut the nursery in half. Under it we heard the knock of '+api.echo.from+'. The ice opened like a door.'
          });
          return;
        }
        const [reading, detail, kind, wait, message] = endings[order];
        const choice = reading.replace(/^a (.)/, (_, initial) => initial.toUpperCase());
        const lullaby = shared ? 'A shared' : high ? 'A public' : state.high === false ? 'A private' : 'Your';
        preview(`${lullaby} lullaby becomes ${reading}`, detail,
          {choice, kind, wait, message, state:{high, shared, order}});
      }
      notes.forEach((note,i) => { note.onclick = () => { order += i; recall(); }; });
      get('undo').onclick = () => { order = order.slice(0,-1); recall(); };
      get('reverse').onclick = () => { order = [...order].reverse().join(''); recall(); };
      recall();
    } else {
      let mask = shared ? 4 : high ? 1 : 2, target = 0, guided = false;
      panel.innerHTML = `<div class="tides-keys" role="group" aria-label="Choose who inherits the memory">${inheritances.map(([name,pattern]) =>
        key('goal', name + '<span aria-hidden="true">' + loop(5,i => pattern & 1<<i ? '●' : '○') + '</span>')).join('')}</div>
        <div class="tides-pools" role="group" aria-label="The five pools in a ring">
          ${eddy()}
          ${loop(5, i => key('pool', pearl(i) + '<span>' + (i+1) + '</span>'))}
        </div>
        <div class="tides-strip"><span>Choose a pattern. ${api.echo?'A foreign bell holds the neighbors still. Each tap flips one pool.':'Tap a pool to flip it and both neighbors. Pools 1 and 5 touch.'}</span>${key('hint','Hint')}</div>`;
      const pools = [...panel.querySelectorAll('.tides-pool')], goals = [...panel.querySelectorAll('.tides-goal')];
      const flip = i => api.echo ? (1 << i) : (1 << i) | (1 << ((i+1)%5)) | (1 << ((i+4)%5));
      function nextRipple(difference) {
        if(api.echo)return pools.findIndex((_, i) => difference & (1<<i));
        // On this five-pool ring, a tap and the two opposite taps invert one bit.
        let moves = 0;
        for (let i=0; i<5; i++) if (difference & (1<<i)) {
          moves ^= (1<<i) | (1<<((i+2)%5)) | (1<<((i+3)%5));
        }
        return pools.findIndex((_, i) => moves & (1<<i));
      }
      function ripple() {
        const [name, pattern, kind, wait, detail] = inheritances[target];
        goals.forEach((goal, i) => goal.setAttribute('aria-pressed', i === target));
        let matches = 0;
        pools.forEach((pool, i) => {
          const current = !!(mask & (1<<i)), desired = !!(pattern & (1<<i));
          if (current === desired) matches++;
          pool.setAttribute('aria-pressed', current);
          pool.setAttribute('aria-label', `Pool ${i+1}, ${current ? 'full' : 'empty'}, goal ${desired ? 'full' : 'empty'}`);
          pool.classList.toggle('tides-match', current === desired);
          pool.classList.remove('tides-next');
        });
        if (mask === pattern) guided = false;
        get('hint').disabled = mask === pattern;
        get('hint').setAttribute('aria-pressed', guided);
        if (pattern !== mask) {
          const next = guided ? nextRipple(mask ^ pattern) : -1;
          if (next >= 0) pools[next].classList.add('tides-next');
          const instruction = next >= 0 ? 'Tap pool ' + (next+1) : 'Match the pattern';
          preview(`${instruction} · ${matches} of 5`, detail, null, {kind, wait});
          return;
        }
        const message = [
          `At hatching, five mouths remembered your bell as ${meaning}. A sixth mouth opened in a sea we had never touched.`,
          'Five children have invented five different ways to end your song. For the first time in our life we cannot tell you what we are thinking.',
          `Two pools remember ${meaning}. The other three have cut the wire again, and this time we feel the knife from both sides.`
        ][target];
        preview(name, detail, {choice:name, kind, wait, message, state:{high, shared, order:lastOrder, target}});
      }
      pools.forEach((pool,i) => { pool.onclick = () => { mask ^= flip(i); ripple(); }; });
      goals.forEach((goal,i) => { goal.onclick = () => { target = i; ripple(); }; });
      get('hint').onclick = () => { guided = !guided; ripple(); };
      ripple();
    }
  }

  function eddy() {
    return `<svg class="tides-eddy" aria-hidden="true" viewBox="0 0 500 142" preserveAspectRatio="none" fill="none" stroke="#8fdde1">
      ${loop(11,i => `<path opacity="${.1+i*.012}" d="M50 71C${10+i*4} ${i*1.1} ${490-i*4} ${i*1.1} 450 71C480 ${131-i*2} 20 ${131-i*2} 50 71Z"/>`)}
      ${loop(9,i => `<path opacity=".3" d="M50 71q50 ${(i-4)*5} 100 0t100 0t100 0t100 0"/>`)}
    </svg>`;
  }

  function pearl(i) {
    return `<svg aria-hidden="true" viewBox="0 0 90 90" fill="none" stroke="currentColor">
      <circle cx="45" cy="45" r="37" fill="#061a2a" stroke-opacity=".68" stroke-dasharray="2 4"/>
      ${loop(11,j => `<ellipse cx="45" cy="45" rx="${32-j*.9}" ry="${19+j*1.1}" transform="rotate(${i*34+j*14} 45 45)" opacity="${.23+j*.045}"/>`)}
      <circle class="tides-pupil" cx="45" cy="45" r="12" stroke-width="2.5"/>
      <circle cx="45" cy="9" r="2" fill="currentColor"/>
    </svg>`;
  }

  // The range's active width is the projection of this tow line onto the ice.
  function course(pos) {
    return [48 + pos * 42, Math.round(54 + pos * 8 + 14 * Math.sin(pos * Math.PI / 6))];
  }

  function ocean(id) {
    const points = loop(13, i => course(i).join(',') + ' ');
    const reef = loop(26, i => {
      const x = i * 24 - 12, h = 9 + (i*37)%17, drop = 3 + (i*53)%15;
      return `<path fill="${i%2 ? '#579eb9' : '#3a7b9b'}" opacity=".52" d="M${x} 0h32l-7 ${h} -17 ${drop}z"/>
        <path stroke="#baf8ff" stroke-opacity=".38" fill="#a8eaff" fill-opacity=".09" d="M${x-4} 0l12 ${h+drop} 17 -${drop} 12 -${h}"/>`;
    });
    const steam = loop(14, i => {
      const dx = (i-7)*3;
      return `<path d="M${552+dx} 185 C${555+dx} 134 ${593+dx} 128 ${538+dx} 98 S${530+dx*3} 21 ${466+dx*3} 6" stroke="#ffc98a" opacity=".${i%4+1}"/>`;
    });
    const current = loop(22, i => {
      const y = 61+i*5, bend = 55*Math.sin(i/7);
      return `<path stroke="#7ee1fc" opacity="0.${10+i%6*3}" d="M-5 ${y} C131 ${y+bend+36} 167 ${y-bend} 286 ${y-15} S449 ${y+52} 608 ${y-18}"/>`;
    });
    return `<svg aria-hidden="true" viewBox="0 0 600 204" fill="none">
      <defs>
        <linearGradient id="${id}-deep" x2="0" y2="1">
          <stop stop-color="#285777"/><stop offset=".47" stop-color="#0b2940"/><stop offset="1" stop-color="#050f1d"/>
        </linearGradient>
        <radialGradient id="${id}-heat"><stop stop-color="#ff9957" stop-opacity=".48"/><stop offset="1" stop-color="#b35c34" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-halo"><stop stop-color="#88f7ec" stop-opacity=".7"/><stop offset="1" stop-color="#4de5ed" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-air" cx=".35" cy=".27" r=".75">
          <stop stop-color="#91f7ef"/><stop offset=".27" stop-color="#32869b"/><stop offset=".73" stop-color="#0a354e"/><stop offset="1" stop-color="#85efde"/>
        </radialGradient>
      </defs>
      <path fill="url(#${id}-deep)" d="M0 0H600V204H0Z"/>
      ${loop(10,i => `<path fill="#8deffe" opacity=".07" d="M${18+i*9} 0h${7+i%3*3}L${87+i*21} 204h-26z"/>`)}
      <ellipse cx="46" cy="24" rx="145" ry="113" fill="url(#${id}-halo)"/>
      <ellipse cx="552" cy="173" rx="134" ry="118" fill="url(#${id}-heat)"/>
      ${current}${steam}
      ${loop(96,i=>`<circle cx="${(i*131+43)%600}" cy="${(i*i*23+i*7)%182+14}" r="${i%5*.25+.36}" fill="#bafcf8" opacity=".${2+i%6}"/>`)}
      ${reef}
      <path d="M39 0H57L55 31L48 39L39 26Z" fill="#bdffff" opacity=".7"/>
      <path fill="#081826" d="M0 180L32 167L44 171L61 161L79 178L140 195L200 204H0Z"/>
      <path fill="#0d1d2b" stroke="#d89160" stroke-opacity=".64" d="M367 210L449 189L500 194L512 162L519 161L529 180L544 160L559 163L569 180L582 155L593 148L605 170V210Z"/>
      <g class="tides-transmit" stroke="#beffef" stroke-width="1.7">${loop(5, i=>`<path d="M${82+i*13} ${30-i*3}q21 ${21+i*4} 0 ${45+i*7}" opacity="${.95-i*.15}"/>`)}</g>
      <g class="tides-nest" stroke="#ffd99b">${loop(6,i=>`<ellipse cx="552" cy="150" rx="${33+i*7}" ry="${31+i*3}" opacity="${.9-i*.12}"/>`)}</g>
      <polyline points="${points}" stroke="#dbf7ff" stroke-opacity=".72" stroke-dasharray="2 5"/>
      <g class="tides-bridge" stroke="#f4d0ff">
        ${loop(9,i=>`<path opacity="${.22+.065*i}" d="M48 54C148 ${20+i*15} 203 ${180-i*16} 300 102S466 ${210-i*13} 552 150"/>`)}
        <path d="M300 71L331 102L300 133L269 102Z" stroke-width="2" fill="#192645" fill-opacity=".72"/>
        <circle cx="300" cy="102" r="13" stroke-width="2"/><circle cx="300" cy="102" r="19" stroke-dasharray="2 3"/>
      </g>
      ${loop(13,i=> {
        const [x,y] = course(i);
        const color = i === 12 ? '#ffce8b' : '#a9fbee';
        return (i===0 || i===12) ?
          `<circle cx="${x}" cy="${y}" r="28" fill="#031e2e" fill-opacity=".45" stroke="${color}" stroke-width="1.7" stroke-dasharray="6 4"/>
          <path d="M${x-9} ${y}h18m-9 -9v18" stroke="${color}" stroke-width="2"/>` :
          `<circle cx="${x}" cy="${y}" r="2" fill="#08203c" stroke="#bddced"/>`;
      })}
      <path class="tides-wire" stroke="#cff9fb" stroke-width="1.5"/>
      <g class="tides-bell">
        <circle r="63" fill="url(#${id}-halo)"/>
        <circle r="30" stroke="#c3ffff" stroke-width="1.2" stroke-opacity=".56"/>
        <path fill="url(#${id}-air)" stroke="#cefff4" stroke-width="1.8" d="M0 -25C32 -25 36 21 3 24C-32 28 -36 -25 0 -25Z"/>
        <path d="M-18 -9Q-14 -19 0 -20M9 19Q20 14 21 4" stroke="#ecffff" stroke-width="3" stroke-linecap="round"/>
        ${loop(7, i=>`<path transform="rotate(${i*360/7})" d="M-3 -11Q4 -14 7 -9Q3 -10 -3 -11L-6 -9L-6 -14Z" fill="#c6ffef"/>`)}
        <circle r="3" fill="#fff3cd"/>
      </g>
    </svg>`;
  }

  function chimes() {
    const pictures = [
      `<path d="M80 0V30" stroke-width="1.5"/>
        ${loop(9, j => `<ellipse cx="80" cy="${62+j*1.6}" rx="${26+j*5.2}" ry="${18-j*1.2}" opacity="${.82-j*.08}"/>`)}
        <path d="M52 56C52 17 108 17 108 56 Q80 79 52 56Z" stroke-width="1.8" fill="currentColor" fill-opacity=".09"/>
        <path d="M59 49Q62 36 76 34M99 48Q103 51 101 56" stroke-width="3" stroke-linecap="round"/>
        <circle cx="80" cy="57" r="5" fill="currentColor"/>
        <path d="M43 32Q28 44 31 55M117 32Q132 44 129 55M36 22Q14 39 20 57M124 22Q146 39 140 57" opacity=".8"/>`,
      `${loop(15,j=>`<path d="M-1 ${47+j*3}C47 ${4+j*4} 93 ${113-j*6} 163 ${27+j*2}" opacity="${.09+j*.014}"/>`)}
        ${loop(13,j=> {
          const x = 25+j*9, y = 52+Math.round(13*Math.sin(.071*x))+(j%3-1)*15;
          return `<g transform="translate(${x} ${y}) rotate(${Math.round(20*Math.cos(x*.071))}) scale(${.55+(j%5)*.11})">
            <path d="M11 0Q5 -8 -7 -1L-14 -5L-11 0L-14 5L-7 1Q4 7 11 0Z" fill="currentColor" stroke="none"/>
            <circle cx="6" cy="-.5" r="1.45" stroke="none" fill="#072434"/>
          </g>`;
        })}`,
      `<g stroke-linejoin="round">${loop(6,j=>`<path d="M${65-j*9} 6l12 23 -19 20 28 8 -22 27 -3 13M${91+j*9} 6l-4 25 -10 14 26 10 -16 25 -7 17" opacity="${.58-j*.09}"/>`)}</g>
        <path d="M78 4L83 31L69 47L95 56L75 84L70 99L84 71L101 54L76 45L88 29Z" fill="currentColor" stroke-width="1.5"/>
        <path d="M74 43L46 37L24 42M90 62L113 72L139 64M51 37L37 19M113 72L119 86"/>
        <path d="M32 22L57 25L47 33ZM112 34L140 19L127 39ZM30 65L56 61L61 83ZM115 60L130 47L148 57Z" fill="currentColor" fill-opacity=".21" opacity=".7"/>`
    ];
    return pictures.map(art => `<svg aria-hidden="true" viewBox="0 0 160 104" fill="none" stroke="currentColor">${art}</svg>`);
  }

  globalThis.MindPorts.tides = {
    title:'The Aftershoal',
    intro:'Under Orra’s ice, a collective remembers the ending first.',
    mount
  };
})();

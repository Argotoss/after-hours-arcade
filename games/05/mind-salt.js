/* Pelion. The same four inclusions pass through all three exchanges. */
(function () {
  'use strict';
  let serial = 0;
  const grains = [
    {label:'Name', noun:'her name', color:'#ff9c97', flavor:'A hot copper curl under the tongue. The taste that made her turn.',
      trace:'a curl of copper', absence:'The new grain turns whenever anyone is called.'},
    {label:'Nest', noun:'her nest', color:'#76e6d5', flavor:'Cool clay, then a soft dent exactly the size of her sleeping body.',
      trace:'a hollow in cool clay', absence:'The new grain keeps trying to sleep in the open.'},
    {label:'Laugh', noun:'her laugh', color:'#ffd17f', flavor:'Three little pops of sour gas. The fourth always came late.',
      trace:'three sour bubbles', absence:'A fourth bubble rises in the brine. No one knows why.'},
    {label:'Farewell', noun:'her farewell', color:'#c4adff', flavor:'The clean sting of two edges sliding apart. She wanted to taste rain.',
      trace:'the sting of a parting edge', absence:'The parent still holds one edge out for a daughter to take.'}
  ];
  const effects = {voice:'New beacon', link:'Peer link', shelter:'Private refuge', fracture:'Civilization splits'};
  const questions = ['Who did you lose?', 'Can you grow her back?', 'What belongs to the new child?'];
  // Each row describes the cost before dispatch, then the reply heard after the crossing.
  const exchanges = [
    [
      ['voice',840,'The parent must call for her in every name it knows.',
        'We lost the one we used to call, the one we used to call, the one we used to call. Have you heard us trying?'],
      ['shelter',3500,'The bed closes over a hollow nobody can find again.',
        'One daughter went out into the rain and came back the full width of the sea. Somewhere in our sleep we still make room for her.'],
      ['link',1600,'The gap in the rhythm leaves room for another world to answer.',
        'The rain took the smallest of us. Something a long way off has been finishing our sentences, always one beat late.'],
      ['fracture',200,'Half the bed will wait for her return. Half will go into the rain.',
        'A daughter went missing at the edge of us. We disagree so deeply about which way she went that we now have two shores.']
    ],
    [
      ['link',4100,'Another world gets to name the bud. It will turn toward that world first.',
        core => `A stranger named the bud and ${core} turned inside it. We had forgotten that a name could pull.`],
      ['fracture',920,'Two colonies will each grow a cradle and claim the child.',
        core => `We each grew a bed around ${core}. When one of us rocks the child, the other gets sleepy.`],
      ['voice',760,'The bud will have a voice of its own before it has a skin.',
        core => `A mouth opened around ${core} and popped three times. Half the sky answered before we felt the fourth.`],
      ['shelter',8900,'The parent seals the bud inside a chamber where rain cannot follow.',
        core => `We grew a roof over ${core} so thick that the child thinks the weather is a story. Already she is asking for it again.`]
    ],
    [
      ['link',680,'She can give one other world the power to call her.',
        'I gave my name to a mouth on another world. When it turns in its sleep, so do I.',
        'I wore her name on the outside until a stranger called it. Their tongue touched the place where my heart had been.'],
      ['shelter',17000,'She can close the old nest around a private sea.',
        'I fit the hollow as long as I hold very still. Today I made it a little wider.',
        'Inside me is a sea exactly the shape of the child who slept here. Nothing that swims in it has ever seen the sky.'],
      ['voice',300,'Her first joke can travel farther than the rain.',
        'I waited until the whole sky had given up on me. Then I let out the fourth bubble.',
        'I turned my skin inside out and the bubbles went up among the stars. You are licking the third one now.'],
      ['fracture',1200,'She can leave. The salt bed must split to let her go.',
        'I opened along the seam where she once said goodbye. On one side is a country of parents, on the other a country of me.',
        'I left my insides in their care and took the outside for a walk. Our two countries touch only when it rains.']
    ]
  ];

  function mount(host, api) {
    const round = api.round;
    const past = [];
    // Saved indices are the only input to the archive. Never render saved strings.
    const all = [0,1,2,3];
    for (let n = 0; n < round; n++) {
      const index = api.state?.lost?.[n];
      past.push(all.includes(index) && !past.includes(index) ? index : all.find(i => !past.includes(i)));
    }
    const dry = all.filter(i => !past.includes(i));
    const seed = dry.includes(api.state?.seed) ? api.state.seed : dry[0];
    const id = 'salt-' + (++serial);
    const veins = Number.isInteger(api.network?.links) ? Math.min(18, Math.max(0, api.network.links)) : 0;
    const scene = [
      'The whole salt flat is one parent. Its daughter walked into the rain. It offers you four memories of her.',
      'A bud stirs where ' + grains[past[0] ?? 0].noun + ' used to be. Choose its seed, then wet a different grain. The third will form a shell.',
      'The new daughter opens a mouth of her own. Give her the seed or the shell. She must dissolve the other to taste your last question.'
    ][round];
    host.innerHTML = `<section class="salt-port">
      <h3 class="salt-question">“${questions[round]}”</h3>
      <p class="salt-scene">${scene}</p>
      <div class="salt-tray">
        <div class="salt-scale"><span class="salt-stage"></span><span>${dry.length} / 4 intact</span></div>
        <div class="salt-bed" role="group" aria-label="Memories in the salt bed"></div>
        <div class="salt-taste" aria-live="polite"></div>
      </div>
      <div class="salt-reading" role="status" aria-atomic="true"></div>
      <button type="button" class="salt-send primary" disabled>Dissolve &amp; ask</button>
    </section>`;
    const get = name => host.querySelector('.salt-' + name);
    const bed = get('bed'), send = get('send');
    let pick = null, bath = null, payload = null, sent = false;
    const buttons = all.map(i => {
      const g = grains[i];
      const button = host.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = 'salt-grain';
      button.style.setProperty('--salt-facet', g.color);
      button.disabled = past.includes(i);
      if (!button.disabled) button.setAttribute('aria-description', g.flavor);
      button.innerHTML = crystal(i, id + '-' + i, round, past.indexOf(i)) +
        `<span class="salt-name">${g.label}</span><span class="salt-mark"></span>`;
      if (!button.disabled) button.addEventListener('click', () => {
        if (sent) return;
        if (round === 0) bath = i;
        if (round === 1) {
          if (pick === null || pick === i) {pick = pick === i ? null : i; bath = null;}
          else bath = i;
        }
        if (round === 2) {pick = i; bath = dry.find(j => j !== pick);}
        render();
      });
      bed.append(button);
      return button;
    });
    function render() {
      const ready = bath !== null;
      const core = round === 2 ? seed : pick;
      const shell = round === 2 ? dry.find(i => i !== seed) :
        round === 1 && ready ? dry.find(i => i !== pick && i !== bath) : null;
      bed.style.setProperty('--salt-core', grains[core]?.color || '#f7dec5');
      bed.style.setProperty('--salt-shell', grains[shell]?.color || '#b0a7c7');
      bed.classList.toggle('salt-hollow', round === 2 && bath === seed);
      bed.classList.toggle('salt-bare', round === 2 && pick === seed);
      get('stage').textContent = round === 0 ? 'Wet one grain' : round === 2 ? 'Choose her inheritance' :
        pick === null ? '1 · Choose a seed' : ready ? 'Tap seed to release' : '2 · Wet another grain';
      buttons.forEach((button, i) => {
        const gone = past.includes(i), wet = i === bath, held = i === pick;
        const mark = gone ? 'Lost' : wet ? 'Dissolve' : held ? (round === 2 ? 'Inherit' : 'Seed') :
          round === 2 ? (i === seed ? 'Seed' : 'Shell') : round === 1 && ready ? 'Shell' : 'Dry';
        button.querySelector('.salt-mark').textContent = mark;
        button.classList.toggle('salt-wet', wet);
        button.classList.toggle('salt-held', held);
        if (!gone) button.setAttribute('aria-pressed', String(round === 2 ? held : held || wet));
      });
      const tasting = round === 2 ? pick : bath ?? pick;
      get('taste').textContent = tasting === null ? (round ? grains[past[round-1]].absence :
        'Touch a crystal to sample its taste. Nothing is lost until you ask.') : grains[tasting].flavor;
      send.disabled = !ready;
      send.textContent = ready ? 'Dissolve ' + grains[bath].noun + ' & ask' : 'Dissolve & ask';
      if (!ready) {
        payload = null;
        get('reading').textContent = round === 1 && pick !== null ?
          'Keep ' + grains[pick].noun + ' at the core. Touch the seed again to release it.' :
          ['Choose what the parent will forget.', 'A seed grows deep inside the bud. It will be harder to dissolve later.',
            'At her core, ' + grains[seed].trace + '. Keeping the shell means hollowing her out.'][round];
        return;
      }
      let [kind, years, forecast, reply, inverted] = exchanges[round][round === 2 ? pick : bath];
      const hollow = round === 2 && bath === seed;
      // Etching down to a buried seed takes six millennia in a single channel.
      const wait = Math.ceil((years + (hollow ? 6000 : 0)) / (1 + veins));
      const choice = round === 0 ? 'Dissolve ' + grains[bath].noun :
        round === 1 ? 'Seed with ' + grains[pick].noun + ' · dissolve ' + grains[bath].noun :
        (hollow ? 'Keep the shell' : 'Keep the seed') + ' · ' + grains[pick].label;
      let message = round === 1 ? reply(grains[pick].trace) : hollow ? inverted : reply;
      if(api.echo){
        const quiet = kind==='voice'||kind==='link';
        kind = quiet ? 'shelter' : 'link';
        forecast = quiet ? 'A second tongue catches the taste before it leaves the bed. The question stays private.' :
          'A second tongue carries the taste to a neighboring world. The lost grain becomes a bridge.';
        const memory=grains[round===2?pick:bath].trace;
        const place=api.echo.from;
        message = quiet ? [
          'We asked after her without opening a mouth. Somewhere in the salt of '+place+' there is a small room with '+memory+' inside.',
          'The bud has no ears for the sky. When we knock with '+memory+' it opens one white door.',
          'I have a tongue that only '+place+' can hear. I keep '+memory+' on the quiet side.'
        ][round] : [
          'Something under another sea has learned to taste '+memory+'. We spit into the rain and it knows to answer.',
          'The first thing the bud tasted was '+memory+'. The second was a stranger tasting it back.',
          'I lift '+memory+' to the roof of my mouth. At the other end of the sky a grain turns over in its sleep.'
        ][round];
      }
      get('reading').innerHTML = `<strong>${choice}</strong> · ${forecast}
        <small>${effects[kind]} · ${wait.toLocaleString('en-US')} yr to taste${veins ? ' · ' + (veins + 1) + '× faster via links' : ''}</small>`;
      payload = {choice,kind,wait,message,state:{lost:[...past,bath],seed:round === 2 ? seed : pick}};
    }
    send.addEventListener('click', () => {
      if (!payload || sent || send.disabled) return;
      sent = send.disabled = true;
      api.send(payload);
    });
    render();
  }

  const repeat = (count, draw) => Array.from({length:count}, (_, k) => draw(k)).join('');

  // The three square growth planes of a hopper crystal, projected onto the tray.
  function halite(id, color, index) {
    const planes = ['1 .5 -1 .5 0 0','1 .5 0 1.1 -50 25','1 -.5 0 1.1 0 50'];
    const colors = [
      ['#fffef3',color,'#fff9e6',color],
      [color,'#fff4e7',color,'#493951'],
      ['#473d5d',color,'#352640',color]
    ];
    const cuts = [
      'M2 32H12V39H43V46M28 0V12H46V37', 'M0 19H6V7H35V3M11 50V43H26V37H47',
      'M43 0V6H38V16H47V27H50M6 38H23V47H38'
    ];
    const facets = planes.map((matrix, n) => {
      const gradient = id + '-plane' + n;
      const steps = n ? 3 + (index + n) % 3 : 7;
      return `<linearGradient id="${gradient}" x1=".2" y1="0" x2="${n === 2 ? '.4' : '.95'}" y2="1">
        ${colors[n].map((c,k) => `<stop offset="${[0,.21,.6,1][k]}" stop-color="${c}"/>`).join('')}
        </linearGradient>
        <g transform="matrix(${matrix})" stroke-linejoin="round">
          <rect width="50" height="50" fill="url(#${gradient})" stroke="#fff9ee" stroke-width=".8"/>
          <path fill="#150e2c" opacity="${[.13,.14,.33][n]}" d="M0 0H50V50H0Z"/>
          <path fill="#fff7ec" opacity=".19" d="M0 0H50L0 19ZM0 42L50 21V27L0 47Z"/>
          ${repeat(steps, k => {
            const d = 2 + k * (n ? 2 : 2.85), side = 50 - 2*d;
            return `<path d="M${d} ${d+side}v-${side}h${side}" stroke="#21162d" stroke-width="${n ? .55 : 1.65}" opacity=".36" fill="none"/>
              <path d="M${d} ${d+side}h${side}v-${side}" stroke="#fffdea" stroke-width="${n ? .72 : 1.4}" opacity=".72" fill="none"/>`;
          })}
          <path d="${cuts[(n+index)%3]}" fill="none" stroke="#fffada" stroke-width=".7" opacity=".7"/>
          ${repeat(9,k => `<rect x="${(k*23+n*15+index*7)%46+1}" y="${(k*13+n*8+index*13)%45+1}" width="${k%3+1}" height="${k%3+1}" fill="${k%3 ? '#fffaeb' : '#261832'}" opacity=".52"/>`)}
        </g>`;
    });
    return `<g id="${id}-block">${facets.join('')}
      <path fill="none" stroke="#fffbe9" stroke-width="1.4" d="M-50 25L0 50L50 25M0 50V105M-50 68V25L0 0L42 21"/>
      <path fill="none" stroke="#fff" stroke-width="2.8" d="M-50 39V25L-32 16M-12 44L0 50V62"/>
    </g>`;
  }

  // Each inclusion has a different crystal habit. Positions are back to front.
  const clusters = [
    [[42,35,.54,-12],[108,27,.56,10],[74,17,1.02,-4],[118,83,.41,9],[39,92,.38,-8],[88,115,.23,5]],
    [[47,27,.68,-3],[107,31,.54,4],[76,43,.88,0],[24,84,.34,-7],[122,82,.35,4],[55,104,.3,0]],
    [[56,19,.58,-9],[109,12,.31,12],[93,49,.8,4],[45,72,.55,-9],[76,112,.25,0],[25,43,.19,-7]],
    [[49,14,.71,12],[111,52,.57,9],[85,36,.87,-12],[35,80,.51,-9],[105,108,.29,-2],[67,114,.2,6]]
  ];

  function crystal(i, id, round, lost) {
    const color = grains[i].color;
    const block = (x,y,size,tilt) => `<use href="#${id}-block" transform="translate(${x} ${y}) rotate(${tilt}) scale(${size})"/>`;
    const crystalBed = clusters[i].map(parts => block(...parts)).join('');
    const dust = repeat(35,k => {
      const x = 7 + (k*53+i*17)%134, y = 116 + (k*k*7+i*k*11)%26;
      return `<rect x="${x}" y="${y}" width="${1+k%4}" height="${1+k%4}" fill="${k%3 ? color : '#fffbe3'}" opacity=".${2+k%7}" transform="rotate(${(k*17)%90} ${x} ${y})"/>`;
    });
    const brine = `<g class="salt-liquid">
      <ellipse cx="75" cy="118" rx="69" ry="22" fill="url(#${id}-aura)"/>
      ${repeat(4,k => `<ellipse cx="75" cy="119" rx="${33+k*10}" ry="${7+k*3}" fill="none" stroke="${k%2 ? color : '#fffbf3'}" opacity="${.9-k*.19}"/>`)}
      <path d="M75 18C73 44 38 62 38 86A37 35 0 0 0 112 86C112 63 77 44 75 18Z"
        fill="url(#${id}-water)" stroke="#fffae6" stroke-width="1.35"/>
      <path d="M47 87Q47 75 61 60M87 113Q101 108 105 93" stroke="#fff8e6" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      ${repeat(13,k => {
        const x = 55 + (k*29+i*13)%37, y = 64 + k*3;
        return `<rect x="${x}" y="${y}" width="${2+k%5}" height="${2+k%5}" transform="rotate(${k*27} ${x} ${y})" fill="#ffffec" opacity=".${2+k%7}"/>`;
      })}
      ${block(74,76,.22,14)}
      <circle cx="60" cy="48" r="3" fill="#fff9ed"/><circle cx="100" cy="58" r="4" fill="none" stroke="#fff9ed"/>
    </g>`;
    // The daughter grows in the socket of the first loss. Her inner and outer
    // growth bands take their colors from the two memories still in play.
    const bud = lost === 0 ? `<g transform="translate(75 ${round === 1 ? 93 : 78}) scale(${round === 1 ? .65 : 1})">
      <ellipse cx="0" cy="0" rx="65" ry="61" fill="url(#${id}-aura)"/>
      <g class="salt-shell" stroke="var(--salt-shell)" fill="none">
        ${repeat(6, n => `<path d="M0 -48L42 -24V24L0 48L-42 24V-24Z" transform="scale(${1-n*.082})"
          fill="var(--salt-shell)" fill-opacity=".08" stroke-width="${n === 0 ? 2 : 1}" opacity="${1-n*.085}"/>`)}
        ${repeat(6, n => `<path d="M0 -51V-58M-4 -46L0 -53L4 -46" transform="rotate(${n*60})" stroke-width="2"/>`)}
      </g>
      <g class="salt-core">
        <path d="M0 -33L28 -16V16L0 33L-28 16V-16Z" fill="var(--salt-core)" stroke="#fff9ee" stroke-width="1.5"/>
        <path d="M0 0L28 -16V16L0 33Z" fill="#261031" opacity=".58"/>
        <path d="M0 -33L28 -16L0 0L-28 -16Z" fill="#fff9e7" opacity=".52"/>
        <path d="M-23 4Q0 -22 23 4Q0 24 -23 4Z" fill="#1e1533" stroke="#fff5df" stroke-width="1.6"/>
        <path d="M0 -5L8 3L0 11L-8 3Z" fill="var(--salt-core)"/>
        <path d="M0 -2L3 3L0 8L-3 3Z" fill="#fff"/>
      </g>
    </g>` : '';
    return `<svg viewBox="0 0 150 155" aria-hidden="true" focusable="false">
      <defs>
        ${halite(id, color, i)}
        <radialGradient id="${id}-aura">
          <stop stop-color="${color}" stop-opacity=".85"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${id}-water" cx=".59" cy=".59" r=".61">
          <stop stop-color="#1d1429"/><stop offset=".48" stop-color="#40334b"/><stop offset=".81" stop-color="${color}"/><stop offset="1" stop-color="#fff5db"/>
        </radialGradient>
      </defs>
      <ellipse cx="75" cy="88" rx="75" ry="73" fill="url(#${id}-aura)" opacity="${lost < 0 ? .4 : .12}"/>
      <ellipse cx="75" cy="124" rx="63" ry="17" fill="#070613" opacity=".8"/>
      <path d="M6 122L74 96L144 122L75 147Z" fill="${color}" fill-opacity=".08" stroke="${color}" stroke-opacity=".42"/>
      ${dust}
      ${lost < 0 ? `<g class="salt-solid">${crystalBed}</g>
        <g class="salt-wax" fill="none" stroke="#ffefd1" stroke-width="1.6">
          <path d="M75 6L142 41V113L75 148L8 113V41Z" fill="${color}" fill-opacity=".11"/>
          <path d="M75 2L146 39V115L75 152L4 115V39Z" stroke-dasharray="2 4"/>
        </g>${brine}` :
        `<g fill="none" stroke="${color}" opacity=".42" stroke-dasharray="4 4">
          <path d="M75 22L124 47V101L75 126L26 101V47ZM26 47L75 72L124 47M75 72V126"/>
        </g>
        ${bud}`}
    </svg>`;
  }

  globalThis.MindPorts.salt = {
    title:'The last grain',
    intro:'The salt folk of Pelion can taste a question only by dissolving a memory.',
    mount
  };
})();

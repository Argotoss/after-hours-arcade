(function () {
  'use strict';
  let serial = 0;
  const effects = {
    shelter: 'Private refuge', link: 'Peer link', voice: 'New beacon', fracture: 'Civilization splits'
  };
  const names = ['Dawn', 'Dusk'];
  const colors = ['#ffbd79', '#88f1ea', '#eed0ff'];
  const count = (value, max, fallback) =>
    Number.isInteger(value) && value >= 0 && value <= max ? value : fallback;
  const drops = load => load < 2 ? 5 : load < 5 ? 4 : 3;

  function firstFlight(a, b) {
    const load = a + b;
    if (load < 2) return {
      choice: 'Fold into the mist', kind: 'shelter', wait: 85,
      forecast: 'The nerve goes slack. Both flocks can feed below the clouds, out of sight.',
      message: 'We folded the horizon over our eyes. Under it there was just enough sky for one long animal.'
    };
    if (load >= 5) return {
      choice: 'Tear the nerve', kind: 'fracture', wait: 4100 + (load - 5) * 900,
      forecast: 'The opposing winds tear their nerve. Each flock keeps the whole childhood.',
      message: 'I remember the exact shape of the mouth that bore me. Across the storm another mouth is making the same claim.'
    };
    if (a === b) return {
      choice: 'Raise a third throat', kind: 'voice', wait: 600 * a,
      forecast: 'Equal pulls set the braid singing. A third voice can grow between the two.',
      message: 'Neither of us knew we were singing until the note laid an egg. It calls us both by the name of the wind.'
    };
    const high = a > b ? 'Dawn' : 'Dusk';
    const low = a > b ? 'Dusk' : 'Dawn';
    return {
      choice: 'Give ' + high + ' the wind', kind: 'link', wait: 140 * Math.abs(a - b),
      forecast: high + ' rides the jet. ' + low + ' tastes rain for both through the taut nerve.',
      message: high + ' swallowed a drop of rain that fell a hemisphere away. The tongue of ' + low + ' tasted a star.'
    };
  }

  function feeding(a, b, reserve, torn) {
    if (reserve >= 2) return {
      choice: 'Hatch the rain', kind: 'voice', wait: 2400 - reserve * 270,
      forecast: a >= 2 || b >= 2 ? 'A mouth hatches in midair. Only ' + (a >= 2 ? 'Dawn' : 'Dusk') + ' can grow a skin to carry it.' :
        'A new mouth opens between the flocks. Both adults must wait another season to moult.',
      message: torn ? 'Something hatched in the gap where we tore. It thinks the two ends of the scar are its parents.' :
        'A drop opened its eyelids. Now there is a small wet word between the words for dawn and dusk.'
    };
    if (a >= 2 && b >= 2) return {
      choice: 'Grow a shared skin', kind: 'link', wait: 740,
      forecast: 'Both flocks moult. Their new skins meet and grow a single nerve.',
      message: 'We pulled off the sky in one piece and turned it inside out. Now I can feel the underside of your weather.'
    };
    if (a < 2 && b < 2) return {
      choice: 'Sleep through the drought', kind: 'shelter', wait: 8600,
      forecast: 'Neither flock can moult. They seal their mouths and coast through a dry age.',
      message: 'When we woke we had circled the world so often that our sleep had worn a groove in it.'
    };
    const awake = a > b ? 'Dawn' : 'Dusk';
    const asleep = a > b ? 'Dusk' : 'Dawn';
    return {
      choice: 'Feed ' + awake + ' alone', kind: 'fracture', wait: 1800 + 300 * Math.min(a, b),
      forecast: awake + ' can migrate. ' + asleep + ' must sleep until the next rain, alone in the old skin.',
      message: awake + ' grew another sky and left. The dreaming half at ' + asleep + ' still rolls over to make room.'
    };
  }

  function departure(mask, weight, lift, torn, hatched) {
    if (weight > lift) return {
      choice: 'Let the sail split', kind: 'fracture', wait: 9200 + (weight - lift) * 600,
      forecast: 'The load tears the sail. Two descendants will each remember being the one who left.',
      message: torn ? 'The old wound was a pattern for making more of us. From opposite poles we watched our other body rise.' :
        'We each saw the other fall away beneath us. For the first time, down is a matter of opinion.'
    };
    if (!mask) return {
      choice: 'Fly an empty skin', kind: 'shelter', wait: 330,
      forecast: 'An empty skin drifts into orbit. The living flocks can hide in its shadow.',
      message: 'Out there the wind is so thin it cannot carry a name. Our shadow still comes home to feed.'
    };
    if (mask === 7) return {
      choice: 'Lift the whole sky', kind: 'voice', wait: 12400,
      forecast: 'All three memories fit on one spine. An entire sky can speak in the singular.',
      message: 'From up here the whole blue animal fits behind one eye. When I blink it is night everywhere.'
    };
    if (mask === 3 || mask === 5 || mask === 6) return {
      choice: mask === 5 ? 'Braid both horizons' : 'Bind rain to ' + (mask === 3 ? 'Dawn' : 'Dusk'),
      kind: 'link', wait: weight * 530,
      forecast: 'Two memories ride one current. They can trade places without losing their edges.',
      message: mask === 5 ? 'We have put sunset in one eye and sunrise in the other. Between them there is always room for a visitor.' :
        'We carried the rain beyond the last cloud. It falls upward now, one cold drop at a time, into your sky.'
    };
    return {
      choice: 'Lift ' + (mask === 1 ? 'Dawn' : mask === 2 ? 'the rain' : 'Dusk'), kind: 'voice',
      wait: 1100 * weight,
      forecast: 'One memory gets a body of its own. It will call back to the flocks below.',
      message: mask === 2 ? (hatched ? 'The child of the rain has gone where no drop can follow. When it calls, every mouth opens.' :
        'In the dry dark I grew a taste for falling. I have been telling the stars what it is like to land.') :
        (mask === 1 ? 'I took the first light with me. Below, they have learned to wake by the sound of my wings.' :
          'I stole the last minute of the day. The flocks know where to find me by the long red sound it makes.')
    };
  }

  function sky(id, round) {
    const horizon = ['#d57c6c', '#568db3', '#67508e'][round];
    const skyTop = ['#101f42', '#102f45', '#0b102b'][round];
    return `<defs>
      <linearGradient id="${id}-sky" x2="0" y2="1">
        <stop stop-color="${skyTop}"/><stop offset=".61" stop-color="${round === 2 ? '#202950' : '#335276'}"/>
        <stop offset="1" stop-color="${horizon}"/>
      </linearGradient>
      <linearGradient id="${id}-haze" x2="0" y2="1">
        <stop stop-color="#dfecff" stop-opacity=".18"/><stop offset=".5" stop-color="#819bc0" stop-opacity=".11"/>
        <stop offset="1" stop-color="#203350" stop-opacity=".21"/>
      </linearGradient>
      <radialGradient id="${id}-sun"><stop stop-color="#ffdea1" stop-opacity=".58"/>
        <stop offset="1" stop-color="#fb9185" stop-opacity="0"/></radialGradient>
      <g id="${id}-shoal">
        <path d="M-19 0Q-7 -4 0 -9Q8 -4 19 0Q6 0 0 9Q-6 0 -19 0" fill="currentColor"/>
        <path d="M0 -6Q4 5 0 13T3 29M-3 -3Q-7 11 -16 15" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <circle r="2" fill="#222f4e"/>
      </g>
      ${colors.map((c,i) => `<linearGradient id="${id}-skin${i}" x2=".28" y2="1">
        <stop stop-color="#fffadf"/><stop offset=".36" stop-color="${c}"/>
        <stop offset="1" stop-color="${['#a73552','#167590','#894591'][i]}"/></linearGradient>`).join('')}
    </defs>
    <rect width="560" height="220" fill="url(#${id}-sky)"/>
    <g transform="translate(356 32) rotate(-23)">
      <circle r="98" fill="url(#${id}-sun)"/>
      <circle r="16" fill="#ffe2b7" opacity=".82"/>
      <path d="M-39 1Q11 7 46 -1Q6 13 -39 1" fill="#fff1d2" opacity=".85"/>
      <ellipse cx="0" cy="2" rx="33" ry="3" fill="none" stroke="#ffe0bf" opacity=".57"/>
    </g>
    <g fill="#e1ffff">${Array.from({length: 48}, (_, i) =>
      `<circle cx="${(i * 197 + 61) % 560}" cy="${(i * i * 19 + 7) % 148}" r="${i % 6 === 0 ? 1.25 : .55}" opacity=".64"/>`).join('')}</g>
    <g fill="none" stroke="#bce9f7" stroke-width="1">${Array.from({length: 9}, (_, i) =>
      `<path opacity="${.1 + (i % 3) * .05}" d="M-5 ${36 + i * 19}q99 -33 197 -10t192 -3t205 0"/>`).join('')}</g>
    ${round === 2 ? `<path d="M-20 197Q280 52 580 197V230H-20" fill="#588cbb" stroke="#aff7fa" stroke-width="4" opacity=".5"/>
      <path d="M-20 196Q280 60 580 196V230H-20" fill="#142d52" stroke="#94b7da" stroke-width="2"/>
      <path d="M-20 189Q280 41 580 189" fill="none" stroke="#90d5ed" opacity=".22" stroke-width="9"/>` : ''}
    ${[0,1,2].map(n => `<path transform="translate(${-n*76} ${n*17})"
      d="M0 163Q44 164 84 150T150 159Q171 164 213 155T321 155Q374 168 461 145T611 143L732 150V229H0Z"
      fill="url(#${id}-haze)" stroke="#d7f0ff" stroke-opacity=".15"/>`).join('')}
    <path d="M0 202Q152 149 291 187T560 174V220H0Z" fill="#16293e" opacity=".49"/>
    <g fill="none" stroke="#c2eaff" stroke-opacity=".29" stroke-linecap="round">
      <path d="M-5 209q53 -22 112 -24m-75 21q44 -15 64 -14m92 -9q68 2 108 14m11 1q43 11 109 4m34 -11q65 -3 122 -27"/>
    </g>
    <g class="kites-flight"></g>`;
  }

  function animal(id, x, y, i, size, angle, spread = 1, sleeping = false) {
    const c = colors[i];
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
      <g stroke="${c}" stroke-linecap="round" fill="none">
        <path d="M-17 1Q-9 44 -34 53T-48 83M17 1Q10 42 39 61T53 82" opacity=".65"/>
        <path d="M0 8C-13 51 19 46 1 77M-4 9C-18 49 14 46 -3 75" stroke-width="2"/>
      </g>
      <g transform="scale(${spread} 1)">
        <path d="M0 -34Q-26 -21 -72 -5Q-46 -2 -37 18Q-19 10 0 34Q18 9 37 18Q47 -2 72 -5Q25 -21 0 -34Z"
          fill="url(#${id}-skin${i})" stroke="#fff9dc" stroke-width="1.25"/>
        ${[-1,1].map(side => `<g transform="scale(${side} 1)">
          <path d="M2 -30Q22 -10 63 -6Q24 -10 4 8L0 -29" fill="#fff7d1" opacity=".34"/>
          <path d="M0 -32Q11 -2 36 17M0 -31Q28 -10 54 -4M1 -24Q10 5 18 15M0 -22Q-2 12 0 30"
            fill="none" stroke="#172443" stroke-opacity=".46" stroke-linecap="round"/>
          <path d="M9 -17Q21 5 39 8L34 11Q18 2 9 -17" fill="#132841" opacity=".37"/>
          <g fill="#fffae0"><circle cx="32" cy="-2" r="2.1"/><circle cx="39" cy="-4" r="1.6"/>
            <circle cx="46" cy="-5" r="1.1"/><circle cx="23" cy="6" r="1.6"/></g>
        </g>`).join('')}
      </g>
      ${sleeping ? '<path d="M-12 1Q0 8 12 1" fill="none" stroke="#192849" stroke-width="3"/>' :
        `<path d="M-13 0Q0 -17 13 0Q0 15 -13 0" fill="#102741" stroke="#fff5c3"/>
         <circle r="4.3" fill="${c}"/><circle cy="-1" r="1.8" fill="#fffbe4"/>`}
    </g>`;
  }

  function thread(x, y, u, v, color, sag) {
    // Two strands cross at regular intervals along the sagging nerve.
    const dx = u - x, dy = v - y;
    const length = Math.hypot(dx, dy);
    const twists = Math.ceil(length / 22);
    const curve = t => y + dy * t + 2 * sag * t * (1 - t);
    function strand(sign) {
      let path = 'M' + x + ' ' + y;
      for (let k = 1; k <= twists; k++) {
        const mid = (k - .5) / twists;
        const offset = (k % 2 ? sign : -sign) * 7 / length;
        path += `Q${x + dx * mid - dy * offset} ${curve(mid) + dx * offset} ${x + dx * k / twists} ${curve(k / twists)}`;
      }
      return path;
    }
    return `<g fill="none" stroke-linecap="round">
      <path d="M${x} ${y}Q${(x + u) / 2} ${(y + v) / 2 + sag} ${u} ${v}" stroke="#0a1e35" stroke-width="9" opacity=".42"/>
      <path d="${strand(1)}" stroke="${color}" stroke-width="3.3"/>
      <path d="${strand(-1)}" stroke="#fff0d6" stroke-width="1.65"/></g>`;
  }

  function droplet(x, y, scale = 1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M0 -14C-5 -7 -10 -3 -9 2A9 9 0 0 0 9 2C10 -3 4 -8 0 -14"
        fill="#96edff" stroke="#132e53" stroke-width="2"/>
      <path d="M-5 2Q-6 -1 -2 -5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    </g>`;
  }

  function flock(id, x, y, i, value, round) {
    const dir = i ? 1 : -1;
    const size = round === 2 ? .74 : .72 + value * .105;
    const asleep = round === 1 && value < 2;
    const angle = dir * (6 + value * 5);
    const spread = round === 0 ? .7 + value * .1 : 1;
    const shoal = [[-53,-41,.62],[-82,-31,.4],[-76,-58,.28],[-29,-56,.36],
      [46,36,.48],[63,27,.29],[28,49,.33]];
    let art = shoal.map(([dx,dy,s],j) =>
      `<use href="#${id}-shoal" color="${colors[i]}" opacity="${.85 - (j % 3) * .15}"
        transform="translate(${x + dir * dx} ${Math.max(14,y + dy * size)}) rotate(${angle - 7 + j*2}) scale(${s})"/>`).join('');
    if (round === 1 && !asleep) {
      art += `<g transform="translate(${x} ${y}) rotate(${angle})" fill="none" stroke="${colors[i]}">
        <path d="M-62 13Q-40 18 -34 33Q-18 25 0 55Q13 23 34 32Q39 18 62 13" opacity=".8" stroke-width="2"/>
        <path d="M-57 23Q-42 26 -38 42Q-14 37 0 62Q20 36 38 41Q43 25 57 23" opacity=".6"/>
      </g>`;
    }
    art += animal(id,x,y,i,size,angle,spread,asleep);
    if (round === 1) {
      for (let k = 0; k < value; k++) art += droplet(x + (k-(value-1)/2)*21,y+49,.79);
    }
    return art;
  }

  function illustration(id, round, values, reserve, mask, result, lift, weight) {
    const split = result.kind === 'fracture';
    const voice = result.kind === 'voice';
    const load = values[0] + values[1];
    const knot = round === 2 ? 55 + Math.min(1, weight / lift) * 28 :
      round === 1 ? 115 : 171 - load * 20;
    let art = '';
    if (round === 1) {
      art += '<g stroke="#c2fbff" stroke-width="1.2" stroke-linecap="round" opacity=".55">' +
        Array.from({length: 50}, (_,i) => `<path d="M${(79*i)%560} ${(i*53)%180}l-4 10"/>`).join('') + '</g>';
    }
    const bodies = [];
    values.forEach((value,i) => {
      const dir = i ? 1 : -1;
      const x = 280 + dir * (round === 0 ? 122 + value * 20 : 152);
      const y = round === 2 ? 150 : round === 1 ? 141 - value * 20 : 149 - value * 32;
      const active = round !== 2 || (mask & (i ? 4 : 1));
      if (round === 0) {
        const axis = 280 + dir * 263;
        art += `<path d="M${axis} 53V149" stroke="#ccedff" opacity=".52" stroke-dasharray="2 4"/>`;
        for (let k = 0; k <= 3; k++) art += `<circle cx="${axis}" cy="${149 - k * 32}" r="${value === k ? 6 : 3}"
          fill="${value === k ? colors[i] : '#192d47'}" stroke="${colors[i]}" stroke-width="1.5"/>`;
      }
      if (active) art += thread(x, y, 280 + (split ? dir * 34 : 0), knot, colors[i],
        round === 0 ? 48 - 9 * load : 21);
      bodies.push(`<g opacity="${active ? 1 : .4}">${flock(id, x, y, i, value, round)}</g>`);
    });
    if (round === 2 && (mask & 2)) art += thread(280, 180, split ? 246 : 280, knot, colors[2], 0);
    if (round === 2) {
      art += `<g opacity="${mask & 2 ? 1 : .45}">
        <circle cx="280" cy="181" r="21" stroke="${colors[2]}" stroke-width="1.5" fill="#342754"/>
        ${droplet(280,181,1.08)}</g>`;
      if (!mask) art += '<ellipse cx="280" cy="149" rx="104" ry="15" fill="#100f29" opacity=".56"/>';
    }
    if (split) {
      art += `<g transform="translate(280 ${knot})" fill="none" stroke="#ffab98" stroke-width="2">
        <path d="M-33 0l17 -12M-33 0l16 8M33 0l-20 -6M33 0l-14 10M5 -26L-8 0L6 -3L-2 24"/>
        <path d="M-16 -23l-5 -11M20 19l7 10M-22 18l-7 8M17 -19l7 -8" stroke-width="3"/>
      </g>`;
      if (round === 2) art += animal(id,233,knot,0,.51,-22) + animal(id,327,knot,1,.51,22);
    } else if (voice || round === 2) {
      if (voice) art += `<g transform="translate(280 ${knot})" stroke="#ffdeff" fill="none">
        <circle r="34" opacity=".7"/><circle r="41" opacity=".42"/><circle r="50" opacity=".22"/>
      </g>`;
      art += animal(id,280,knot,2,round === 2 ? 1.1 : .58,0,1,round === 2 && !mask);
      if (round === 2) {
        [0,2,1].forEach((index,k) => {
          if (mask & (1 << k)) art += `<circle cx="${280 + (k-1)*21}" cy="${knot - 15}" r="5"
            fill="${colors[index]}" stroke="#1b2c4a" stroke-width="2"/>`;
        });
      }
    } else {
      art += `<circle cx="280" cy="${knot}" r="8" fill="#192642" stroke="#ffe8be" stroke-width="2"/>
        <circle cx="280" cy="${knot}" r="3" fill="#ffefdb"/>`;
    }
    if (round === 1) {
      for (let i = 0; i < reserve; i++) art += droplet(280 + (i - (reserve-1)/2) * 25, 38);
    }
    return art + bodies.join('');
  }

  function mount(host, api) {
    const {round, state} = api;
    const id = 'kites-' + ++serial;
    const wings = [count(state.dawn, 3, 1), count(state.dusk, 3, 2)];
    const pull = wings[0] + wings[1];
    const extraRain = count(state.extraRain, 2, 0) + (api.echo && round < 2 ? 1 : 0);
    const rain = drops(pull) + extraRain;
    const food = [count(state.gold, 3, 1), count(state.blue, 3, 1)];
    if (food[0] + food[1] > rain) food[1] = rain - food[0];
    const values = round === 0 ? wings : food;
    const hatched = rain - food[0] - food[1] >= 2;
    const weights = [food[0] === 3 ? 1 : 2, 1, food[1] === 3 ? 1 : 2];
    const skins = () => food.filter(n => n >= 2).length;
    const lift = 2 + skins() + (api.echo && round === 2 ? 1 : 0);
    let mask = hatched ? 2 : food[0] >= 2 ? 3 : food[1] >= 2 ? 6 : 2;
    let sent = false;
    const title = ['Can one self ride two winds?', 'Whose mouth tastes the rain?', 'What can a sky take with it?'][round];
    const history = pull >= 5 ? 'The torn ends trapped' : pull < 2 ? 'The folded wings caught' :
      wings[0] === wings[1] ? 'The singing braid caught' : (wings[0] < wings[1] ? 'Dawn' : 'Dusk') + ' caught';
    const prompt = [
      'Dawn and Dusk share one nerve. Drag the flocks or use + and − to change their height. Above four units of pull the nerve tears.',
      history + ' ' + rain + ' drops. Drag rain between the flocks and the middle. Two drops grow a skin for extra lift. A third lightens a memory. Two left in the middle hatch.',
      (hatched ? 'The hatchling offers its wings.' : 'The flocks unfurl a sail for the last updraft.') +
        ' Hook memories aboard for the climb into orbit. Their numbers show the weight. Too much will tear the sail.'
    ][round];
    const controls = round === 2 ?
      ['Dawn', 'Rain', 'Dusk'].map((name,i) => `<button type="button" class="kites-hook" aria-pressed="false" aria-label="${name} memory, weight ${weights[i]}">
        <span class="kites-check" aria-hidden="true"></span>${name} <span class="kites-number">${weights[i]}</span></button>`).join('') :
      names.map((name,i) => `<div class="kites-side" role="group" aria-label="${name}">
        <button type="button" class="kites-step" aria-label="${round ? 'Take a drop from' : 'Lower'} ${name}">−</button>
        <span class="kites-name" id="${id}-count${i}">${name} <span class="kites-number"></span></span>
        <button type="button" class="kites-step" aria-label="${round ? 'Give a drop to' : 'Raise'} ${name}">+</button>
      </div>`).join('');
    host.innerHTML = `<section class="kites-port">
      <h3 class="kites-title">${title}</h3>
      <p class="kites-prompt">${prompt}</p>
      <div class="kites-instrument">
        <svg class="kites-sky" viewBox="0 0 560 220" role="img">${sky(id,round)}
          ${round === 1 ? `<g class="kites-drop" visibility="hidden">${droplet(0,0,1.35)}</g>` : ''}
        </svg>
        <div class="kites-controls">${controls}</div>
        <div class="kites-panel" role="status" aria-atomic="true">
          <span class="kites-counts"></span>
          <div class="kites-gauge"></div>
          <strong class="kites-choice"></strong>
          <p class="kites-forecast"></p>
          <span class="kites-effect"></span>
        </div>
      </div>
      <button type="button" class="primary kites-send">${['Send the flight', 'Send the feeding pattern', 'Launch the sail'][round]}</button>
    </section>`;
    const el = key => host.querySelector('.kites-' + key);
    const all = key => [...host.querySelectorAll('.kites-' + key)];
    const skyView = el('sky');
    const steps = all('step'), hooks = all('hook'), numbers = all('number');
    const reserve = () => rain - food[0] - food[1];
    const weight = () => weights.reduce((sum, w, i) => sum + (mask & (1 << i) ? w : 0), 0);
    const read = () => round === 0 ? firstFlight(...wings) : round === 1 ? feeding(...food, reserve(), pull >= 5) :
      departure(mask, weight(), lift, pull >= 5, hatched);

    function draw() {
      const current = read();
      const load = wings[0] + wings[1];
      const gauge = [
        'Pull ' + load + ' / 4  ·  Rain caught ' + (drops(load) + extraRain),
        'Rain left ' + reserve() + ' / ' + rain + '  ·  Next lift ' + (2 + skins()),
        'Weight ' + weight() + '  ·  Lift ' + lift + '  ·  ' +
          (weight() > lift ? 'Over by ' + (weight() - lift) : (lift - weight()) + ' spare')
      ][round];
      if (round !== 2) values.forEach((v, i) => {
        numbers[i].textContent = v;
        // Keep focus on the same stepper when it reaches its limit.
        steps[2*i].setAttribute('aria-disabled',String(v === 0));
        steps[2*i+1].setAttribute('aria-disabled',String(v === 3 || (round === 1 && reserve() === 0)));
      });
      hooks.forEach((button,i) => button.setAttribute('aria-pressed',String(Boolean(mask & (1 << i)))));
      el('flight').innerHTML = illustration(id, round, values, reserve(), mask, current, lift, weight());
      skyView.setAttribute('aria-label', gauge + '. ' + current.forecast);
      if (round !== 2) el('counts').textContent = 'Dawn ' + values[0] + ', Dusk ' + values[1] + '. ';
      el('panel').classList.toggle('kites-torn',current.kind === 'fracture');
      el('gauge').textContent = gauge;
      el('choice').textContent = current.choice;
      const light = round === 1 ? food.indexOf(3) : -1;
      el('forecast').textContent = current.forecast + (light < 0 ? '' : ' ' + names[light] + '’s memory now weighs half as much.');
      el('effect').textContent = effects[current.kind] + ' · ' + current.wait.toLocaleString('en-US') + ' yr at Veyra';
    }
    function adjust(i, next) {
      if (sent || next < 0 || next > 3 || next === values[i]) return;
      if (round === 1 && next - values[i] > reserve()) return;
      values[i] = next;
      draw();
    }
    steps.forEach((button, i) => {
      const side = Math.floor(i / 2);
      button.setAttribute('aria-describedby', id + '-count' + side);
      button.addEventListener('click', () => adjust(side, values[side] + (i % 2 ? 1 : -1)));
    });
    hooks.forEach((button,i) => button.addEventListener('click', () => {
      if (sent) return;
      mask ^= 1 << i;
      draw();
    }));
    function point(event) {
      const rect = skyView.getBoundingClientRect();
      return {
        x: 560 * (event.clientX - rect.left) / rect.width,
        y: 220 * (event.clientY - rect.top) / rect.height
      };
    }
    if (round === 0) {
      skyView.classList.add('kites-drag');
      let side, pointer;
      function drag(event) {
        const altitude = 149 - point(event).y;
        adjust(side, Math.min(3, Math.max(0, Math.round(altitude / 32))));
      }
      skyView.addEventListener('pointerdown', event => {
        if (sent || !event.isPrimary || event.button !== 0) return;
        side = point(event).x < 280 ? 0 : 1;
        pointer = event.pointerId;
        skyView.setPointerCapture(pointer);
        drag(event);
      });
      skyView.addEventListener('pointermove', event => {
        if (pointer === event.pointerId && skyView.hasPointerCapture(pointer)) drag(event);
      });
    } else if (round === 1) {
      // The centre is the unspent pool. Commit a transfer only on release.
      skyView.classList.add('kites-rain');
      const bead = el('drop');
      const zone = x => x < 198 ? 0 : x > 362 ? 1 : 2;
      let source, pointer;
      function carry(event) {
        if (pointer !== event.pointerId) return;
        const {x,y} = point(event);
        bead.setAttribute('transform',`translate(${x} ${y})`);
      }
      skyView.addEventListener('pointerdown', event => {
        if (sent || !event.isPrimary || event.button !== 0 || pointer !== undefined) return;
        source = zone(point(event).x);
        if ((source === 2 ? reserve() : food[source]) === 0) return;
        pointer = event.pointerId;
        skyView.setPointerCapture(pointer);
        bead.setAttribute('visibility','visible');
        carry(event);
      });
      skyView.addEventListener('pointermove', carry);
      function release(event) {
        if (event.pointerId !== pointer) return;
        pointer = undefined;
        bead.setAttribute('visibility','hidden');
      }
      skyView.addEventListener('lostpointercapture', release);
      skyView.addEventListener('pointercancel', release);
      skyView.addEventListener('pointerup', event => {
        if (sent || event.pointerId !== pointer) return;
        release(event);
        const {x,y} = point(event);
        const target = zone(x);
        if (x < 0 || x > 560 || y < 0 || y > 220 || target === source) return;
        if ((source === 2 ? reserve() : food[source]) === 0 || (target !== 2 && food[target] === 3)) return;
        if (source !== 2) food[source]--;
        if (target !== 2) food[target]++;
        draw();
      });
    } else {
      skyView.classList.add('kites-orbit');
      skyView.addEventListener('click', event => {
        const {x} = point(event);
        hooks[x < 198 ? 0 : x > 362 ? 2 : 1].click();
      });
    }
    el('send').addEventListener('click', () => {
      if (sent) return;
      sent = true;
      host.querySelectorAll('.kites-port button').forEach(button => { button.disabled = true; });
      const {choice,kind,wait,message} = read();
      const next = {dawn: wings[0], dusk: wings[1]};
      if(extraRain)next.extraRain=extraRain;
      if (round >= 1) Object.assign(next, {gold: food[0], blue: food[1]});
      if (round === 2) next.cargo = mask;
      const tail = !api.echo ? '' : round === 2 ?
        ' There is one knot in the wind we did not tie. We call it ' + api.echo.from + '.' :
        ' One drop fell from the wrong sky. In it the little sun of ' + api.echo.from + ' was still shining.';
      api.send({choice, kind, wait, message:message+tail, state: next});
    });
    draw();
  }

  globalThis.MindPorts.kites = {
    title: 'The Sky Braid',
    intro: 'On Veyra, living kites braid their nerves across the planet. A change of wind can turn one person into a crowd.',
    mount
  };
})();

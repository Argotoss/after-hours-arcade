/* The Paper Giant — a removable, self-contained exhibit for the trial. */
(function () {
  'use strict';

  const figures = {
    actor: { name: 'Actor in a hat', height: 180, start: 3.75 },
    puppet: { name: 'Card puppet', height: 40, start: 2.5 }
  };
  const names = Object.keys(figures);
  const target = 240;
  const span = 6;
  const step = 0.25;
  const min = step;
  const max = span - step;
  const lamp = 96;
  const floor = 344;
  const unit = 92;
  const screen = lamp + span * unit;
  const mark = floor - target * unit / 100;
  const fmt = n => String(Number(n.toFixed(2)));
  const cm = n => String(Number(n.toFixed(1)));
  const match = (key, distance) => figures[key].height * span === target * distance;
  const snap = n => Math.max(min, Math.min(max, Math.round(n / step) * step));
  let instance = 0;
  let active = null;

  function restore(value) {
    const v = value || {};
    const state = {
      subject: names.includes(v.subject) ? v.subject : 'actor',
      distances: {}, stamps: {}, choice: null, result: null, proved: v.proved === true
    };
    for (const key of names) {
      const d = v.distances && v.distances[key];
      const stamp = v.stamps && v.stamps[key];
      state.distances[key] = Number.isFinite(d) ? snap(d) : figures[key].start;
      state.stamps[key] = Number.isFinite(stamp) && match(key, stamp) ? stamp : null;
    }
    if (state.stamps.actor && state.stamps.puppet && v.choice === state.subject &&
        state.distances[state.subject] === state.stamps[state.subject]) {
      state.choice = v.choice;
      if (state.choice === 'actor' && v.result === 'rejected') state.result = 'rejected';
      if (state.choice === 'puppet' && state.proved && v.result === 'accepted') state.result = 'accepted';
    }
    return state;
  }

  // One profile is used for both specimens and the shadow. Its crown is at y=0,
  // both soles are at y=240, and the placement origin lies under the crown.
  const profile = [
    // Bent stovepipe, brim and profile.
    'M-29 7 Q-16 0 0 0 L15 1 18 15 14 17 19 25 32 23 Q41 24 34 29 L19 33 19 38',
    '25 45 19 47 20 50 16 51 18 54 15 55 15 59 Q13 62 5 61 L4 66 11 65 15 72',
    // Forward sleeve, gloved fist and the prop knife, always below the crown.
    'Q29 73 35 88 L42 100 53 80 51 74 52 68 56 65 58 61 63 60 65 57 59 54',
    '61 50 68 53 90 18 Q94 38 75 57 L81 60 79 64 72 61 69 65 71 69 69 75 65 78',
    '68 82 59 111 Q56 125 43 127 L35 124 22 109 19 126 26 145 20 147',
    // Trousers, shoes, split coat tails and the far arm.
    '18 169 19 187 15 220 18 227 34 232 Q39 233 38 239 L35 240 0 240 -1 230 1 225 -5 176',
    '-13 195 -24 220 -22 227 -12 233 -12 239 -15 240 -46 240 -44 231 -40 225 -33 185',
    '-30 166 -43 173 -56 172 -39 146 -28 121 -40 132 -52 127 -61 118 -61 111 -42 87',
    'Q-35 78 -22 76 L-16 71 -16 63 -11 62 -13 55 Q-20 52 -20 37 L-34 38 Q-44 36 -36 32',
    'L-19 28 -21 17 -26 16Z'
  ].join(' ');
  const details = `
    <path d="M-28 8Q-15 2 1 2L-15 6 -12 15 -18 16ZM-32 33L26 26 12 30 -16 35Z" fill="#75888a"/>
    <path d="M-20 22L15 18 18 24 -18 28Z" fill="#b4492b"/>
    <path d="M-13 22L-7 21 -6 25 -12 26Z" fill="#ebbb6a"/>
    <path d="M-7 37L15 34 16 39 21 44 17 45 17 48 12 51 15 52 13 57 6 58 -3 50 -2 43Z" fill="#cc8651"/>
    <path d="M4 39L16 36 14 40 10 40 6 43ZM-14 38L0 35 -5 47 -10 44Z" fill="#182329"/>
    <path d="M-14 64L4 69 10 67 6 82 10 91 3 121 -15 77ZM49 85L53 79 65 83 63 90Z" fill="#fff1cd"/>
    <path d="M-20 76L-14 96 -20 97 0 126ZM12 75L16 97 12 96 4 120ZM24 77L44 106 54 91 46 117Z" fill="#4a696e"/>
    <path d="M-10 71L5 76 9 71 9 80 3 78 -9 81ZM-33 144L-49 169 -30 159 -11 138Z" fill="#bc472a"/>
    <path d="M-30 85L-48 111 -39 120 -22 109 -30 123 -40 129M-6 169L-1 135M-39 221L-24 221M1 221L15 220M18 127L5 132 -22 130" fill="none" stroke="#6b8584" stroke-width="2"/>
    <path d="M-42 228L-24 225 -22 230 -39 232ZM2 228L16 225 19 230 2 232ZM-17 93L-8 91 -10 96Z" fill="#e2c697"/>
    <path d="M69 54L89 22Q89 37 74 56Z" fill="#f1e8c5"/><path d="M61 52L80 62" stroke="#e1ae55" stroke-width="3"/>
    <g fill="#e7b461"><circle cx="1" cy="127" r="2"/><circle cx="0" cy="139" r="2"/><circle cx="11" cy="40" r="1"/></g>`;
  const hinges = `<g fill="#f1bc64" stroke="#653419" stroke-width="2.5">
    <circle cx="-30" cy="90" r="7"/><circle cx="25" cy="87" r="7"/><circle cx="46" cy="115" r="6"/>
    <circle cx="-22" cy="188" r="7"/><circle cx="8" cy="188" r="7"/>
    <path d="M-33 93l6-6M22 90l6-6M43 118l6-6M-25 191l6-6M5 191l6-6"/></g>`;
  const icons = {
    back: '<path d="M20 12H4M11 5l-7 7 7 7"/>',
    stamp: '<path d="M5 18h14m-15 3h16M8 14c2-3 2-4 1-6C6 1 18 1 15 8c-1 2-1 3 1 6m-13 3v-1a2 2 0 012-2h14a2 2 0 012 2v1z"/>',
    tick: '<path d="M4 12l5 5L20 6"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    again: '<path d="M4 4v6h6M4 10a8.3 8.3 0 118 10"/>'
  };
  const icon = key => '<svg class="gb-icon" viewBox="0 0 24 24" aria-hidden="true">' + icons[key] + '</svg>';
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

  function specimen(key) {
    const f = figures[key];
    return `<button class="gb-figure" type="button" data-gb-figure="${key}" aria-pressed="false">
      <svg class="gb-portrait" viewBox="-56 -6 119 121" aria-hidden="true">
        <path d="${profile}" fill="${key === 'actor' ? '#18292e' : '#864126'}"/>${details}
        ${key === 'puppet' ? hinges : ''}
      </svg>
      <span class="gb-identity"><strong>${f.name}</strong><span>${f.height} cm tall</span></span>
      <span class="gb-seal"></span>
    </button>`;
  }

  // Painted flats from the river panorama, receding behind the optical section.
  function scenery(id) {
    const skyline = repeat(24, i => {
      const x = 25 * i + 55;
      const y = 204 + (i * 43) % 65 - (i % 5 === 0 ? 23 : 0);
      return `<path d="M${x} 308V${y}h5v-6h10v6h9V308Z" fill="#192e36"/>
        <path d="M${x + 4} ${y + 6}v24m6-24v34m6-34v15" fill="none" stroke="#71918b" stroke-dasharray="4 5" stroke-width="2.8" opacity=".28"/>`;
    });
    const stars = repeat(34, i => {
      const x = 106 + (i * 193) % 522;
      const y = 58 + (i * 47) % 144;
      return i % 8 ? `<circle cx="${x}" cy="${y}" r="${.6 + i % 3 * .35}" fill="#f3dc9d" opacity=".54"/>`
        : `<path d="M${x} ${y - 6}l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z" fill="#f9de9d" opacity=".8"/>`;
    });
    return `<g clip-path="url(#${id}-flats)">
      ${stars}
      <circle cx="210" cy="142" r="95" fill="url(#${id}-haze)"/>
      <circle cx="210" cy="142" r="51" fill="none" stroke="#ecd191" stroke-width="1" opacity=".27"/>
      <path d="M222 101A43 43 0 1 0 251 154A38 38 0 0 1 222 101Z" fill="#e1c98b" opacity=".67"/>
      <path d="M64 158H243L112 164M146 171H293L198 176M263 124H405L347 128M378 146H543L445 151"
        fill="#93bcb1" opacity=".2"/>
      <path d="M43 280L157 214 197 236 300 181 356 229 495 169 528 205 591 176 654 208V336H44Z" fill="#34575b" opacity=".65"/>
      ${skyline}
      <g fill="#0f222c" stroke="#75928a" stroke-width="1.3">
        <path d="M80 298H650V316Q583 257 523 317H507Q446 245 375 318H362Q285 246 217 318H203Q137 260 77 316Z"/>
        <path d="M110 276V251H124V276H275V252H288V276H443V251H456V276H606V251H619V276H652V282H91V276Z"/>
        <path d="M117 253Q197 295 281 253Q362 295 449 253Q531 295 613 253" fill="none"/>
      </g>
      <path d="M0 308Q127 295 286 309T650 303V344H0Z" fill="#132c35"/>
      <path d="M129 316H238M181 323H264M227 332H304M334 316H447M405 324H507M514 315H609" stroke="#afaa77" stroke-width="2" opacity=".32"/>
    </g>`;
  }

  function drapery(id) {
    const swags = repeat(3, i => `<g transform="translate(${i * 320})">
      <path d="M0 0H320V19Q160 81 0 19Z" fill="url(#${id}-swag)" stroke="#531d1b" stroke-width="4"/>
      <path d="M0 18Q160 80 320 18M0 14Q160 67 320 14" stroke="#e8aa58" stroke-width="2" fill="none"/>
      <path d="M13 8Q161 60 308 8M25 5Q160 48 295 5" stroke="#ff9762" stroke-width="2" fill="none" opacity=".35"/>
      ${repeat(29, j => {
        const x = (j + 1) * 320 / 30;
        const y = 18 + 124 * x / 320 * (1 - x / 320);
        return `<path d="M${x} ${y}v${4 + j % 3}" stroke="#dd9c47" stroke-width="2"/>`;
      })}
    </g>`);
    return `<use href="#${id}-curtain"/><use href="#${id}-curtain" transform="translate(960) scale(-.71 1)"/>
      ${swags}
      ${[62, 320, 640, 903].map(x => `<g transform="translate(${x} 22)">
        <path d="M-23-15H23L13 7 0 18-13 7Z" fill="url(#${id}-brass)" stroke="#5d2f19" stroke-width="2"/>
        <path d="M-15-9H15L0 11Z" fill="#8f2722"/><circle r="5" fill="#ffe5a0"/>
      </g>`).join('')}`;
  }

  function lantern(id) {
    return `<g pointer-events="none">
      <circle cx="96" cy="344" r="95" fill="url(#${id}-flare)"/>
      <g transform="translate(95 344) rotate(21)">
        <path d="M-76-17H-46L-40-23H-16V17H-69Z" fill="#11222b" stroke="#402217" stroke-width="3"/>
        <path d="M-65-16H-49V13H-65Z" fill="url(#${id}-brass)" stroke="#472815" stroke-width="2"/>
        <path d="M-53-19H-15V18H-53Z" fill="url(#${id}-metal)" stroke="#191d20" stroke-width="2"/>
        ${repeat(5, i => `<path d="M${-49 + 6 * i}-15v28" stroke="#102029" stroke-width="3" stroke-linecap="round"/>`)}
        <path d="M-19-19L-5-25V24L-19 18Z" fill="url(#${id}-brass)" stroke="#56371d" stroke-width="2"/>
        <ellipse cx="-5" rx="6" ry="23" fill="#f1a13d" stroke="#f8d880" stroke-width="2"/>
        <ellipse cx="-2" rx="4" ry="16" fill="#fff5bf"/>
      </g>
      <path d="M24 344H70L64 336H54L54 322H46V336H32Z" fill="url(#${id}-brass)" stroke="#4d291b" stroke-width="2"/>
      <circle cx="50" cy="326" r="8" fill="#14222a" stroke="#deb977" stroke-width="2"/>
      <circle cx="50" cy="326" r="3" fill="#ebbb6a"/>
      <circle cx="96" cy="344" r="34" fill="url(#${id}-flare)"/>
      <path d="M96 312L99 340 133 344 99 347 96 361 93 347 77 344 93 341Z" fill="#fff7c0"/>
      <circle cx="96" cy="344" r="7" fill="#ffffdd"/>
    </g>`;
  }

  function theatre(id) {
    const ticks = repeat(25, i => {
      const x = lamp + unit * i * step;
      return `<path d="M${x} 370v${i % 4 === 0 ? 14 : i % 2 ? 6 : 9}" stroke="#e0b374" stroke-width="${i % 4 ? 1.4 : 2.5}"/>
       ${i % 4 ? '' : `<text x="${x}" y="404">${i / 4}${i === 24 ? ' m' : ''}</text>`}`;
    });
    return `<svg class="gb-stage" viewBox="0 0 960 434" role="img" aria-labelledby="${id}-scene">
      <title id="${id}-scene"></title>
      <defs>
        <linearGradient id="${id}-back" x2="0" y2="1"><stop stop-color="#071620"/><stop offset=".62" stop-color="#224651"/><stop offset="1" stop-color="#567266"/></linearGradient>
        <radialGradient id="${id}-haze"><stop stop-color="#95b9a2" stop-opacity=".33"/><stop offset="1" stop-color="#b6bc9d" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-paper"><stop stop-color="#fffad5"/><stop offset=".76" stop-color="#f8dfa3"/><stop offset="1" stop-color="#ddac6a"/></radialGradient>
        <linearGradient id="${id}-light"><stop stop-color="#fff7a4" stop-opacity=".85"/><stop offset="1" stop-color="#eeb461" stop-opacity=".15"/></linearGradient>
        <radialGradient id="${id}-flare"><stop stop-color="#fffdca"/><stop offset=".23" stop-color="#ffbf54" stop-opacity=".55"/><stop offset="1" stop-color="#f4882b" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}-brass" x2="0" y2="1"><stop stop-color="#ffe2a1"/><stop offset=".22" stop-color="#d49a4b"/><stop offset=".33" stop-color="#ffe5a0"/><stop offset=".72" stop-color="#855128"/><stop offset="1" stop-color="#e2ad58"/></linearGradient>
        <linearGradient id="${id}-metal" x2="0" y2="1"><stop stop-color="#183138"/><stop offset=".3" stop-color="#78948b"/><stop offset=".46" stop-color="#3d5a5a"/><stop offset="1" stop-color="#122026"/></linearGradient>
        <linearGradient id="${id}-red"><stop stop-color="#511820"/><stop offset=".22" stop-color="#ab3127"/><stop offset=".46" stop-color="#e25336"/><stop offset=".72" stop-color="#a42f26"/><stop offset="1" stop-color="#561823"/></linearGradient>
        <linearGradient id="${id}-swag" x2="0" y2="1"><stop stop-color="#6e1922"/><stop offset=".51" stop-color="#ca402e"/><stop offset="1" stop-color="#821d21"/></linearGradient>
        <linearGradient id="${id}-finish" x2="0" y2="1"><stop stop-color="#e18840"/><stop offset=".3" stop-color="#ba5129"/><stop offset="1" stop-color="#722d1c"/></linearGradient>
        <linearGradient id="${id}-oak" x2="0" y2="1"><stop stop-color="#724529"/><stop offset=".2" stop-color="#47251b"/><stop offset=".25" stop-color="#2c2223"/><stop offset="1" stop-color="#131a1f"/></linearGradient>
        <pattern id="${id}-weave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0V5M0 2H5" stroke="#7f481e" stroke-width=".75" opacity=".36"/><path d="M2 0V5M0 4H5" stroke="#ffeeba" stroke-width=".6"/></pattern>
        <pattern id="${id}-grain" width="71" height="9" patternUnits="userSpaceOnUse"><path d="M0 2C21 2 38 7 71 2M0 6C19 7 33 11 71 6" fill="none" stroke="#ffca78" stroke-width=".7" opacity=".12"/></pattern>
        <clipPath id="${id}-flats"><rect x="17" y="12" width="631" height="332"/></clipPath>
        <clipPath id="${id}-cloth"><rect x="${screen}" y="56" width="250" height="${floor - 56}"/></clipPath>
        <clipPath id="${id}-optics"><rect x="${lamp}" y="49" width="${screen - lamp}" height="${floor - 49}"/></clipPath>
        <path id="${id}-shape" d="${profile}"/>
        <g id="${id}-curtain">
          <path d="M0 0H137Q116 150 43 219Q64 251 78 344H0Z" fill="#070e16" opacity=".55"/>
          <path d="M0 0H127Q112 136 37 215Q62 260 65 344H0Z" fill="url(#${id}-red)"/>
          <path d="M16 0Q33 115 18 215Q50 143 43 0ZM49 0Q64 122 24 215Q78 115 81 0ZM90 0Q83 136 29 215Q106 115 114 0ZM26 220L41 344H20ZM31 220Q42 258 60 344H49Z" fill="#521824" opacity=".9"/>
          <path d="M10 0Q28 153 13 209M48 4Q51 138 23 207M86 10Q72 157 27 211M107 48Q94 128 48 183M28 247L30 344" fill="none" stroke="#fc7c4c" stroke-width="3" opacity=".63"/>
          <path d="M124 0Q108 132 34 214Q58 270 61 344M0 209L41 215 39 224 0 221" fill="none" stroke="#efb95d" stroke-width="4"/>
          <path d="M6 214L38 219Q66 245 73 216L79 203" fill="none" stroke="#c38a42" stroke-width="3"/>
          <path d="M78 207L68 239Q77 244 89 239L82 207Z" fill="url(#${id}-brass)" stroke="#874f25" stroke-width="1.5"/>
          <circle cx="80" cy="204" r="6" fill="url(#${id}-brass)"/>
        </g>
      </defs>
      <rect width="960" height="434" fill="url(#${id}-back)"/>
      ${scenery(id)}
      <g stroke="#e0e6b7" opacity=".22">${repeat(7, i => `<path d="M${lamp + unit * i} 56V344" stroke-dasharray="3 7"/>`)}</g>
      <g clip-path="url(#${id}-optics)">
        <path d="M96 344L648 56V344Z" fill="url(#${id}-light)"/>
        <path d="M96 344L648 93V110ZM96 344L648 95V65ZM96 344L648 146V210ZM96 344L648 266V279ZM96 344L648 308V334Z" fill="#ffdd86" opacity=".1"/>
        <g fill="#fff3ba" opacity=".62">${repeat(42, i => {
          const x = 132 + (i * 193) % 491;
          const y = floor - (x - lamp) * (.04 + .45 * ((i * 79) % 90) / 90);
          return `<circle cx="${x}" cy="${fmt(y)}" r="${.55 + (i % 3) * .42}"/>`;
        })}</g>
        <path class="gb-umbra" fill="#131c24" opacity=".48"/>
        <path d="M96 344L648 56" stroke="#fde19c" opacity=".42"/>
        <path class="gb-ray" fill="none" stroke="#ffe494" stroke-width="2"/>
      </g>
      <rect x="638" y="45" width="270" height="307" fill="#342019" stroke="#171415" stroke-width="5"/>
      <rect x="641" y="49" width="264" height="301" fill="url(#${id}-brass)" stroke="#714b2d" stroke-width="2"/>
      <g clip-path="url(#${id}-cloth)">
        <rect x="648" y="56" width="250" height="288" fill="url(#${id}-paper)"/>
        <use href="#${id}-shape" class="gb-shadow" fill="#171c24"/>
        <rect x="648" y="56" width="250" height="288" fill="url(#${id}-weave)" opacity=".32"/>
        <path d="M654 344V62H892V344" fill="none" stroke="#8a5129" stroke-width="1.2" stroke-dasharray="4 3" opacity=".7"/>
        ${repeat(16, i => `<path d="M648 ${fmt(floor - .2 * i * unit)}h${i % 3 ? 9 : 16}" stroke="#724530" stroke-width="2"/>`)}
        <path class="gb-level" stroke="#906438" stroke-dasharray="3 4" stroke-width="2" fill="none"/>
        <path d="M648 ${mark}H898" stroke="#884722" stroke-width="5"/>
        <path class="gb-witness" d="M648 ${mark}H898" stroke="#ffda76" stroke-width="2.4"/>
        <g class="gb-overflow" fill="#48291b" display="none">
          <path d="M710 63H836V89H710Z" fill="#48291b"/>
          <path d="M723 83V69M717 75L723 69 729 75" stroke="#fff1d2" stroke-width="2.5" fill="none"/>
          <text x="781" y="81" text-anchor="middle" fill="#fff1d2" font-size="16" font-family="Arial,sans-serif">Above frame</text>
        </g>
      </g>
      <g fill="#845229" stroke="#f4cf90">${repeat(9, i => `<circle cx="${661 + 28 * i}" cy="60" r="3.1"/>`)}</g>
      ${drapery(id)}
      <rect y="344" width="960" height="90" fill="url(#${id}-oak)"/>
      <rect y="344" width="960" height="22" fill="#724327"/>
      <rect x="${lamp + 2 * unit}" y="344" width="${unit * 4}" height="22" fill="url(#${id}-finish)"/>
      <path d="M281 349H645M282 362H647M299 353H350M448 353H540M568 353H595M371 357H395M418 357H451M522 357H612" stroke="#ffcb82" stroke-width="2" opacity=".58"/>
      <rect y="344" width="960" height="80" fill="url(#${id}-grain)"/>
      <g class="gb-signs" text-anchor="middle" fill="#f3dfae">
        <path class="gb-witness-tab" d="M648 ${mark}v-31h90l11 15-11 16Z" fill="#9d3525"/>
        <text class="gb-target" x="695" y="${mark - 9}" fill="#fff2cd">240 cm</text>
        <path d="M695 374H851L862 386 851 406H695L684 386Z" fill="#172930" stroke="#c69d60" stroke-width="2"/>
        <text x="773" y="396">CLOTH · 6 m</text>
      </g>
      <path d="M0 344H960M0 366H960M0 419H960" stroke="#d7a359" stroke-width="2"/>
      <g class="gb-signs" fill="#f5d399" text-anchor="middle">${ticks}</g>
      <g class="gb-floor-tags" fill="#fff2ca" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="16" letter-spacing="1.5">
        <path d="M108 344H173V366H108ZM280 344H479V366H280Z" fill="#552419" opacity=".92"/>
        <text x="140" y="361">RAIL</text><text x="379" y="361">WET VARNISH</text>
      </g>
      <path d="M174 359V344H202V359ZM180 344V339H196V344Z" fill="url(#${id}-brass)" stroke="#54321e" stroke-width="2"/>
      <rect class="gb-travel" x="${lamp - 8}" y="48" width="${screen - lamp + 16}" height="371" fill="transparent"/>
      <g class="gb-model">
        <use href="#${id}-shape" class="gb-body" stroke="#f5c780" stroke-width="2.7"/>
        ${details}<g class="gb-joints">${hinges}</g>
      </g>
      <circle class="gb-crown" r="4" fill="#fff6bb" stroke="#804618" stroke-width="1.5"/>
      <g class="gb-carriage"><path d="M-16 361V350L0 344 16 350V361Z" fill="url(#${id}-brass)" stroke="#482719" stroke-width="2"/>
      <path d="M-10 368H10L0 380Z" fill="#fff0b6" stroke="#4b2a1a" stroke-width="2"/></g>
      ${lantern(id)}
      <path d="M13 8H947V426H13Z" stroke="url(#${id}-brass)" stroke-width="4" fill="none"/>
      <path d="M5 3H955V431H5Z" stroke="#916039" stroke-width="2" fill="none"/>
      ${[31, 929].map(x => `<g transform="translate(${x} 393)"><circle r="13" fill="#161922"/><circle r="10" fill="url(#${id}-brass)"/><path d="M-5 5L5-5" stroke="#55381f" stroke-width="3"/></g>`).join('')}
    </svg>`;
  }

  function layout(id) {
    return `<div class="gb-head">
      <button type="button" class="gb-exit">${icon('back')}Back</button>
      <h2>Match the 240 cm shadow</h2>
      <span class="gb-progress" id="${id}-progress"></span>
    </div>
    <div class="gb-work">
      <div class="gb-apparatus">
        <div class="gb-theatre">${theatre(id)}</div>
        <div class="gb-console">
          <div class="gb-distance"><label for="${id}-move">From lamp</label><strong></strong></div>
          <div class="gb-drive">
            <button type="button" class="gb-less" aria-label="Move 25 centimetres closer to the lamp">${icon('minus')}</button>
            <input id="${id}-move" class="gb-range" type="range" min="${min}" max="${max}" step="${step}" aria-label="Distance from lamp in metres" aria-describedby="${id}-guide ${id}-progress">
            <button type="button" class="gb-more" aria-label="Move 25 centimetres farther from the lamp">${icon('plus')}</button>
          </div>
          <div class="gb-height"><span>Shadow</span><strong></strong></div>
        </div>
        <div class="gb-guide">
          <span class="gb-formula"></span>
          <span id="${id}-guide">Floor lamp at 0 m · Cloth at 6 m · 0.25 m steps</span>
        </div>
      </div>
      <section class="gb-sheet" aria-labelledby="${id}-task">
        <h3 id="${id}-task"></h3>
        <p class="gb-instructions" id="${id}-brief"></p>
        <div class="gb-figures" role="group" aria-labelledby="${id}-task" aria-describedby="${id}-brief">${names.map(specimen).join('')}</div>
        <div class="gb-result">
          <p class="gb-feedback" role="status" aria-atomic="true"></p>
          <button type="button" class="gb-action"><span class="gb-action-icon" aria-hidden="true"></span><span class="gb-action-label"></span></button>
          <button type="button" class="gb-again" hidden>${icon('again')}Run again</button>
        </div>
      </section>
    </div>`;
  }

  function mount(container, { value, onChange, onProve, onExit } = {}) {
    unmount();
    const id = 'gb-' + (++instance);
    const state = restore(value);
    const root = document.createElement('section');
    root.className = 'gb-bench';
    root.tabIndex = -1;
    root.setAttribute('aria-label', 'Shadow theatre reconstruction');
    root.setAttribute('aria-describedby', id + '-brief');
    root.innerHTML = layout(id);
    container.appendChild(root);
    const listeners = new AbortController();
    const listen = (element, event, handler) => element.addEventListener(event, handler, { signal: listeners.signal });
    active = { root, listeners };
    const find = selector => root.querySelector(selector);
    const stage = find('.gb-stage');
    const range = find('.gb-range');
    const action = find('.gb-action');
    const feedback = find('.gb-feedback');
    const again = find('.gb-again');
    const figureButtons = Array.from(root.querySelectorAll('.gb-figure'));
    const ready = () => !!(state.stamps.actor && state.stamps.puppet);
    const snapshot = () => ({ ...state, distances: { ...state.distances }, stamps: { ...state.stamps } });
    let drag = null;

    function write(element, text) {
      if (element.textContent !== text) element.textContent = text;
    }

    function showAction(label, glyph, disabled = false) {
      const art = find('.gb-action-icon');
      if (art.dataset.glyph !== glyph) {
        art.dataset.glyph = glyph;
        art.innerHTML = glyph ? icon(glyph) : '';
        art.hidden = !glyph;
      }
      write(find('.gb-action-label'), label);
      action.disabled = disabled;
    }

    function draw() {
      const key = state.subject;
      const figure = figures[key];
      const d = state.distances[key];
      const height = figure.height * span / d;
      const exact = match(key, d);
      const x = lamp + unit * d;
      const top = floor - height * unit / 100;
      const scale = figure.height * unit / 100 / 240;
      const both = ready();
      const count = names.filter(k => state.stamps[k]).length;
      const distance = fmt(d) + ' m';
      const reading = cm(height) + ' cm';
      const pos = (x, factor) => `translate(${x} ${floor}) scale(${factor}) translate(0 -240)`;
      find('.gb-model').setAttribute('transform', pos(x, scale));
      find('.gb-shadow').setAttribute('transform', pos(773, scale * span / d));
      find('.gb-body').setAttribute('fill', key === 'actor' ? '#102029' : '#913c22');
      find('.gb-joints').setAttribute('display', key === 'puppet' ? 'inline' : 'none');
      find('.gb-carriage').setAttribute('transform', 'translate(' + x + ')');
      find('.gb-ray').setAttribute('d', `M${lamp} ${floor}L${screen} ${top}`);
      find('.gb-umbra').setAttribute('d', `M${x} ${floor}v${-240 * scale}L${screen} ${top}V${floor}Z`);
      find('.gb-crown').setAttribute('transform', `translate(${x} ${floor - 240 * scale})`);
      find('.gb-level').setAttribute('d', `M${screen} ${top}H773`);
      find('.gb-overflow').setAttribute('display', top < 56 ? 'inline' : 'none');
      write(find('.gb-stage title'), `${figure.name}, ${distance} from the lamp. The shadow is ${reading} high at the cloth, 6 m away. The witness mark is 240 cm.`);
      root.classList.toggle('gb-exact', exact);
      root.classList.toggle('gb-both', both);
      range.value = String(d);
      range.setAttribute('aria-valuetext', `${figure.name}, ${distance} from lamp, ${reading} shadow`);
      find('.gb-less').disabled = d === min;
      find('.gb-more').disabled = d === max;
      write(find('.gb-distance strong'), distance);
      write(find('.gb-height strong'), reading);
      write(find('.gb-formula'), `${figure.height} cm × 6 m ÷ ${distance} ${Number(cm(height)) === height ? '=' : '≈'} ${reading}`);
      write(find('.gb-progress'), count + ' of 2 stamped');
      write(find('h2'), both ? 'Check the unmarked floor' : 'Match the 240 cm shadow');
      write(find('h3'), both ? 'Which one was possible?' : 'Test both figures');
      write(find('.gb-instructions'), both
        ? 'Wet varnish covered the stage from 2 m to 6 m, wing to wing. Even a shoe at rest would leave a mark. Both doors stayed sealed and the finish was spotless. The brass puppet rail stood at 1 m.'
        : 'Same outline, different heights. The actor’s shoes and the puppet’s base rest at floor level. Slide each until its hat shadow touches the gilt stripe, then stamp it.');
      for (const button of figureButtons) {
        const k = button.dataset.gbFigure;
        const recorded = state.stamps[k];
        button.setAttribute('aria-pressed', String((both ? state.choice : key) === k));
        if (button.classList.contains('gb-stamped') !== !!recorded) {
          button.classList.toggle('gb-stamped', !!recorded);
          button.querySelector('.gb-seal').innerHTML = recorded
            ? icon('tick') + '<span>' + fmt(recorded) + ' m</span>' : '';
        }
        const label = `${figures[k].name}, ${figures[k].height} cm tall`;
        button.setAttribute('aria-label', label + (recorded ? `, stamped at ${fmt(recorded)} m from lamp` : ''));
      }
      again.hidden = !both;
      if (both) {
        if (state.result === 'accepted') {
          write(feedback, 'The puppet fits. At 1 m it casts a 240 cm shadow from the dry rail. The actor would leave shoe marks in the varnish at 4.5 m.');
          showAction('Leave study', 'back');
        } else {
          const rejected = state.result === 'rejected';
          write(feedback, rejected
            ? 'The actor’s shoes would press into wet varnish at 4.5 m. The finish was spotless. Try the other reading.'
            : state.choice ? 'Does this position account for the unmarked floor?' : 'Both match 240 cm. Choose a stamped reading that also fits the floor inspection.');
          showAction('Present finding', 'stamp', !state.choice || rejected);
        }
      } else if (state.stamps[key]) {
        write(feedback, `This match is stamped at ${fmt(state.stamps[key])} m. Test the other figure to complete the pair.`);
        showAction('Test the ' + (key === 'actor' ? 'puppet' : 'actor'), '');
      } else {
        const difference = cm(Math.abs(height - target));
        const high = height > target;
        write(feedback, exact
          ? 'Exactly 240 cm. Stamp this position to keep the reading.'
          : `${difference} cm too ${high ? 'tall' : 'short'}. Move the ${key} ${high ? 'away from' : 'closer to'} the lamp.`);
        showAction('Stamp ' + key + ' match', 'stamp', !exact);
      }
    }

    function changed() {
      draw();
      if (onChange) onChange(snapshot());
    }
    function move(distance) {
      const next = snap(distance);
      if (!Number.isFinite(next) || state.distances[state.subject] === next) return;
      state.distances[state.subject] = next;
      state.choice = null;
      state.result = null;
      changed();
    }
    function select(key) {
      state.subject = key;
      state.choice = ready() ? key : null;
      if (state.stamps[key]) state.distances[key] = state.stamps[key];
      state.result = null;
      changed();
    }
    function exit() { if (onExit) onExit(); }

    function nudge(direction) {
      const focused = document.activeElement;
      move(state.distances[state.subject] + direction * step);
      if (!listeners.signal.aborted && focused && root.contains(focused) && focused.disabled) range.focus();
    }

    listen(find('.gb-exit'), 'click', exit);
    for (const button of figureButtons) listen(button, 'click', () => select(button.dataset.gbFigure));
    listen(range, 'input', () => move(range.valueAsNumber));
    listen(find('.gb-less'), 'click', () => nudge(-1));
    listen(find('.gb-more'), 'click', () => nudge(1));
    listen(action, 'click', () => {
      const key = state.subject;
      if (state.result === 'accepted') return exit();
      if (!ready()) {
        const other = key === 'actor' ? 'puppet' : 'actor';
        if (state.stamps[key]) return select(other);
        if (!match(key, state.distances[key])) return;
        state.stamps[key] = state.distances[key];
        if (!ready()) state.subject = other;
        changed();
        if (!listeners.signal.aborted) (ready() ? figureButtons[0] : range).focus();
        return;
      }
      if (!state.choice || state.choice !== key || state.distances[key] !== state.stamps[key]) return;
      if (key === 'actor') {
        state.result = 'rejected';
        changed();
        if (!listeners.signal.aborted) figureButtons[0].focus();
        return;
      }
      state.proved = true;
      state.result = 'accepted';
      const proof = snapshot();
      changed();
      if (onProve) onProve(proof);
    });
    listen(again, 'click', () => {
      Object.assign(state, restore({ proved: state.proved }));
      changed();
      if (!listeners.signal.aborted) range.focus();
    });

    function locate(event) {
      const matrix = stage.getScreenCTM();
      if (!matrix) return null;
      const point = stage.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      return point.matrixTransform(matrix.inverse());
    }
    listen(stage, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || drag !== null) return;
      const grip = event.target.closest('.gb-model, .gb-carriage, .gb-crown');
      if (!grip && !event.target.matches('.gb-travel')) return;
      const point = locate(event);
      if (!point) return;
      const currentX = lamp + state.distances[state.subject] * unit;
      drag = {
        id: event.pointerId,
        offset: grip ? point.x - currentX : 0,
        startX: event.clientX,
        startY: event.clientY,
        moving: event.pointerType !== 'touch'
      };
      stage.setPointerCapture(drag.id);
      // On a phone, let a vertical swipe scroll the page without moving a piece.
      if (drag.moving) move((point.x - drag.offset - lamp) / unit);
    });
    listen(stage, 'pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.moving) {
        const dx = Math.abs(event.clientX - drag.startX);
        const dy = Math.abs(event.clientY - drag.startY);
        if (dx < 5 || dy > dx) return;
        drag.moving = true;
      }
      const point = locate(event);
      if (point) move((point.x - drag.offset - lamp) / unit);
    });
    function release(event) {
      if (!drag || drag.id !== event.pointerId) return;
      if (event.type === 'pointerup' && (drag.moving || Math.abs(event.clientY - drag.startY) < 6)) {
        const point = locate(event);
        if (point) move((point.x - drag.offset - lamp) / unit);
      }
      drag = null;
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(stage, event, release);
    listen(root, 'keydown', event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        exit();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.stopPropagation();
        if (event.target !== range) {
          event.preventDefault();
          range.focus();
          nudge(event.key === 'ArrowRight' ? 1 : -1);
        }
      } else if (['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', ' '].includes(event.key)) {
        event.stopPropagation();
      }
    });
    draw();
    root.focus({ preventScroll: true });
  }

  function unmount() {
    if (!active) return;
    active.listeners.abort();
    active.root.remove();
    active = null;
  }

  window.GiantBench = { mount, unmount };
})();

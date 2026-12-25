(() => {
  'use strict';

  const seasons = [
    {
      label: 'Morning calm. A red-sailed junk drifts past a palm shore in the sunrise.',
      sky: ['#69afa9', '#f9d79c', '#ffe8ad'], sea: ['#89c7ac', '#419c96', '#1d6971'],
      cloud: '#fff2c9', shadow: '#dca978', ridge: '#779e8f', rock: '#316663',
      sun: [216, 79], roll: 0, swell: .32
    },
    {
      label: 'Rising wind. The junk heels under full sail as a cloud bank sweeps over the islands.',
      sky: ['#447581', '#acc2af', '#ffd18a'], sea: ['#6fb3a7', '#307e83', '#174c5a'],
      cloud: '#c2d1bd', shadow: '#557d80', ridge: '#648887', rock: '#26525a',
      sun: [257, 53], roll: -4, swell: .82
    },
    {
      label: 'Black rain. Lightning forks above a steep sea and the junk rides the squall under reefed sails.',
      sky: ['#15283d', '#385666', '#97b5a6'], sea: ['#4e8584', '#1b5261', '#102f43'],
      cloud: '#3b5764', shadow: '#172e42', ridge: '#405f66', rock: '#1d3c4b',
      sun: [222, 66], roll: -9, swell: 1.48
    },
    {
      label: 'Clearing skies. Shafts of sunlight reach the sails as birds return above the headland.',
      sky: ['#4c919e', '#addcca', '#ffe4a0'], sea: ['#81cab7', '#389e9d', '#155967'],
      cloud: '#fff1c8', shadow: '#668d90', ridge: '#639691', rock: '#285e61',
      sun: [521, 42], roll: 2, swell: .52
    }
  ];

  window.MonsoonSky = function (phase, uid) {
    const s = seasons[phase] || seasons[0];
    const storm = phase === 2, wind = phase === 1, clear = phase === 3;
    const [sx, sy] = s.sun;
    const id = name => `${uid}-ms-${name}`;
    const paint = name => `url(#${id(name)})`;
    const use = (name, transform, opacity = 1) =>
      `<use href="#${id(name)}" transform="${transform}" opacity="${opacity}"/>`;
    const gradient = (name, colors, x = 0, y = 1) =>
      `<linearGradient id="${id(name)}" x2="${x}" y2="${y}">${colors.map((c, i) =>
        `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const ink = '#102f39', foam = storm ? '#c1e2d7' : '#fdf1c9';
    const defs = `
      ${gradient('sky', s.sky)}
      ${gradient('sea', s.sea)}
      ${gradient('silk', storm ? ['#d58247', '#a44430', '#692b2a'] : ['#ffc66b', '#d65730', '#862d25'], .9, .35)}
      ${gradient('linen', storm ? ['#e9c986', '#af8454'] : ['#fff8d5', '#efb65c'], .9, .3)}
      <radialGradient id="${id('halo')}"><stop stop-color="#fff5bb" stop-opacity=".85"/><stop offset="1" stop-color="#ffe4a2" stop-opacity="0"/></radialGradient>
      <pattern id="${id('cut')}" width="5" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M1 0v9m2-6v4" stroke="${ink}" stroke-width=".7" opacity=".52"/>
      </pattern>
      <pattern id="${id('paper')}" width="43" height="31" patternUnits="userSpaceOnUse">
        <path d="M1 8h1m8-5h2m5 17h1m6-11h.5m7 11h2m-5 8h1m9-26h1M5 26h.5m6-11h1" stroke="${ink}" opacity=".28"/>
        <path d="M5 12h1m3 8h.4m12 6h1m3-22h1m9 8h1m4 10h1" stroke="#fff9d6" opacity=".52"/>
      </pattern>
      <pattern id="${id('rain')}" width="79" height="61" patternUnits="userSpaceOnUse">
        <path d="M9-2 0 12m79 0-5 8M23 7 11 26m-3 9-5 8m28-27L15 41m31-37-4 6m14 4L29 56m38-32-8 13m13 4-10 16M38 52l-7 11M21 51l-4 6M66 3l-5 8" stroke="#daf1dc" stroke-width=".85"/>
      </pattern>
      <g id="${id('bank')}">
        <path d="M0 39Q13 32 37 31Q46 18 67 22Q77 6 96 10Q123-12 145 12Q169 4 182 25Q197 20 206 30L261 38 183 40 170 44 87 41 74 38Z" fill="${s.cloud}"/>
        <path d="M24 37Q64 32 80 34Q90 21 112 26Q124 14 146 20Q169 15 181 30L204 32 194 35 246 38 163 41 109 37 65 39Z" fill="${s.shadow}" opacity=".66"/>
        <path d="M41 45h63m11 1h17m31-2h49M81 22q7-11 20-9 19-16 37-1" fill="none" stroke="${foam}" opacity=".66"/>
      </g>
      <g id="${id('birds')}" stroke="${ink}" stroke-width="1.7" fill="none">
        <path d="M0 0q7-1 11 5 1-7 10-9M25-9q5-1 8 3 2-5 8-5M38 7q4-1 7 3 3-5 8-5"/>
      </g>
      <g id="${id('palm')}" fill="${ink}">
        <path d="M-3 1Q3-20-5-42L-3-43Q6-21 2 1ZM-4-41Q-17-52-26-38L-15-41-17-38ZM-5-42Q-8-56-24-51L-15-47-15-49ZM-5-42Q1-59 13-54L5-49 5-51ZM-5-41Q11-53 20-38L10-42 9-40ZM-5-42Q11-41 10-27L5-33 4-32ZM-4-43Q-20-43-19-28L-14-35-14-33Z"/>
        <path d="M-1-30l3-1m-2 8 3-1m-2 8 2-1M0-9l2-1" stroke="#c7ac70" stroke-width=".8"/>
      </g>
      <g id="${id('crest')}" fill="none">
        <path d="M0 3Q13 7 29-3Q37-8 44-5Q39-5 36-2Q53 6 69 1L83-3Q92 2 107 1L120 0V15H0Z" fill="${s.sea[2]}" opacity=".63"/>
        <path d="M1 3Q16 6 29-3Q38-8 44-5L37-3Q48 4 64 2M75-1l8-2 8 3 11 1" stroke="${foam}" stroke-width="1.6"/>
        <path d="M11 8Q25 6 31 1M45 6l12 2m4 0h8M78 4l5-3 10 3M108 5h8" stroke="${s.sea[0]}" stroke-width="1.35"/>
      </g>`;

    const sunlight = storm ? `
      <path d="M224 28 199 62 216 59 183 105 232 51 214 55 241 27Z" fill="#ffffdb"/>
      <path d="m219 53 24 11-2 8 24 13M203 78l-12-1-15 12" fill="none" stroke="#fffbd0" stroke-width="1.5"/>` : `
      <circle cx="${sx}" cy="${sy}" r="107" fill="${paint('halo')}"/>
      ${clear ? '<path d="M513 34 323 138 403 128 522 37 455 123 492 122 531 37 554 123 614 123 539 36Z" fill="#fff5bf" opacity=".42"/>' : ''}
      <circle cx="${sx}" cy="${sy}" r="26" fill="#fff8d0" stroke="#ffe8a6" stroke-width="2"/>
      <circle cx="${sx}" cy="${sy}" r="31" fill="none" stroke="#fff4c4" opacity=".7"/>`;
    const weather = storm || wind ? `
      ${use('bank', 'translate(66 14) scale(1.3 .91)')}
      ${use('bank', 'translate(416 2) scale(1.7 1.2)')}
      <path fill="${s.shadow}" d="M0 0H720V${storm ? 68 : 31}Q670 55 636 46Q598 61 550 39Q502 46 460 33Q427 40 400 30Q359 48 322 34Q287 46 265 31Q229 44 195 33Q150 57 115 38Q48 56 0 45Z"/>
      <path fill="${ink}" opacity=".38" d="M0 0H720V24Q656 35 626 20Q582 38 546 17Q488 37 426 12L365 20Q322 12 292 21L218 16Q132 38 102 21Q76 38 0 34Z"/>
      ${storm ? '<path d="M0 41H163L105 119H0ZM528 41H720V118H467Z" fill="#132f40" opacity=".31"/>' :
        '<path d="M18 61h119q21 0 16-8-6-8-15 0M79 67h99m-25 6h46m255-4h104q23 0 16-9-5-5-13 0m-65 15h39m11 0h23" fill="none" stroke="#fff2c9" stroke-width="1.5" opacity=".74"/>'}` :
      use('bank', clear ? 'translate(-58 -30) scale(1.86 1.86)' : 'translate(-63 17) scale(1.05 .72)') +
      use('bank', clear ? 'translate(548 -10) scale(1.1 1.16)' : 'translate(441 14) scale(1.27 .95)') +
      use('bank', 'translate(231 61) scale(.5 .35)', .8);
    const coast = `
      <path fill="${s.ridge}" d="M0 67 47 76 74 72 105 89 139 93 164 106 192 109 217 116H0ZM435 117 469 108 489 110 526 91 545 95 569 77 581 79 626 53 660 72 693 51 720 50V118Z"/>
      <path fill="${s.rock}" d="M508 117 545 108 561 99 583 96 602 80 614 82 640 67 650 70 674 62 691 69 720 56V119Z"/>
      <path fill="${paint('cut')}" d="M546 114 588 101 603 84 615 86 635 74 618 102 649 78 693 73 720 62V117Z"/>
      <g transform="translate(650 72)" fill="${ink}">
        <path d="M-13 0v-12h26V0ZM-10-15v-10h20v10ZM-6-26v-9H6v9ZM0-49l2 11Q9-32 14-34l-4 5h-21l-4-5q6 2 13-4ZM-2-29q-9 8-16 6l6 5h24l6-5q-7 2-16-6ZM-3-19q-11 9-20 6l7 6h32l7-6q-9 3-20-6Z"/>
        <path d="M-8-3v-4m8 4v-4m8 4v-4M-5-13v-4m10 4v-4M0-24v-4" stroke="#ffda86" stroke-width="2.8"/>
      </g>
      <path fill="${ink}" d="M591 118l28-7 7-11 15-2 8-13 19-1 12-9 12 3 16-10 12 3v49Z"/>
      <path d="M621 111l11-3 6-7 15-5 3-6 10-1m22-4 17-8 8 2m-65 32 12-7 9-1 7-8" fill="none" stroke="${s.ridge}" stroke-width="1.7"/>
      <path fill="${s.rock}" d="M0 79 23 84 38 82 62 96 76 95 91 106 126 111 146 117H0Z"/>
      <path d="M0 116H720" stroke="${foam}" stroke-width="1.5" opacity=".85"/>`;

    // Each batten is attached to the mast, even with the canvas reefed.
    function sail(x, y, scale, canvas, edge) {
      return `<g transform="translate(${x} ${y}) scale(${scale} ${scale * (storm ? .55 : 1)})">
        <path d="M-10-2Q-8-37-10-78L27-88Q52-62 50-17Q18-13-10-2Z" fill="${paint(canvas)}" stroke="${ink}" stroke-width="1.9"/>
        <path d="M-10-78 3-81Q-4-47 4-7L-10-2Q-8-43-10-78ZM27-88Q52-62 50-17L37-15Q44-57 27-88Z" fill="${paint('cut')}"/>
        <path d="M-8-75 26-84Q45-65 47-21Q15-16-7-6Z" stroke="#ffde8d" fill="none" stroke-width="1.35" opacity=".84"/>
        <path d="M-12-78 29-89M-10-65Q11-72 38-73M-10-51Q13-58 45-59M-10-36Q17-45 49-46M-10-20Q19-30 51-32M-12-1Q18-13 53-17" stroke="${edge}" stroke-width="2" fill="none"/>
        <path d="M7-82Q18-53 12-11M18-85Q35-57 27-14" stroke="${edge}" stroke-width=".85" fill="none" opacity=".65"/>
      </g>`;
    }
    const ship = `
      <g transform="rotate(${s.roll} 386 137)" stroke="${ink}" stroke-width="1.6" fill="none">
        <path d="M310 121 364 24 475 114M331 116 364 24 406 122M373 124 425 56 483 113M304 116 321 70 351 122" stroke-width="1.1"/>
        <path d="M364 123V18M425 123V51M321 123V67M442 121l46-12" stroke-width="3.3"/>
        <path d="M365 19Q354 15 344 20T${wind || storm ? '319 19L331 25 316 28' : '334 28L340 29 335 35'}Q349 24 365 27ZM425 52l-25 5 8 2-4 4 21-5Z" fill="#b13d24" stroke-width="1.2"/>
        <circle cx="364" cy="17" r="2.6" fill="#ffda77"/>
        ${sail(321, 112, .45, 'linen', '#795032')}
        ${sail(364, 117, 1, 'silk', '#642d24')}
        ${sail(425, 116, .64, 'linen', '#805030')}
        <path d="M302 116v-10h39v14M298 105l7-7h30l10 8Z" fill="#82432d"/>
        <path d="M305 109h33m-31 4h31" stroke="#efb95d" stroke-width="2"/>
        <path d="M310 106v9m8-9v9m8-9v9m8-9v9M342 113q49 13 113-2M350 115v7m11-5v7m14-6v7m15-7v7m14-7v6m13-7v6m13-8v7m13-9v6"/>
        <path d="M294 111Q378 135 474 110L452 135Q438 145 342 143L315 137Z" fill="#843c2c" stroke-width="2.6"/>
        <path d="M303 119Q389 143 465 117L449 136Q423 146 340 142L315 135Z" fill="${ink}"/>
        <path d="M300 115Q384 138 469 114M316 128Q380 146 451 129" stroke="#f4b859" stroke-width="2"/>
        <path d="M325 126q56 14 121-1" stroke="#ffe0a2" stroke-width="3.6" stroke-dasharray=".6 12"/>
        <path d="M451 122q7-7 11-2-7 7-11 2Z" fill="#fff0b8" stroke-width="1"/>
        <circle cx="457" cy="121" r="1.6" fill="${ink}" stroke="none"/>
      </g>
      <path d="M278 141q29 1 43-3 24 9 58 5 22 4 58-2 16-1 28-12l-4 9 29 2-25 4-14-2-23 6-77 1-29-6Z" fill="${foam}"/>
      <path d="M290 148h32m8 3h31m26 2h45m-26 5h16m25-10 21-4m-102 5h18" stroke="${ink}" stroke-width="1.5" opacity=".62"/>`;

    const waves = (xs, y, width, height) => xs.map((x, i) =>
      use('crest', `translate(${x} ${y + [0, 3, -2, 1][i % 4]}) scale(${width} ${height * s.swell})`)).join('');
    const lightPath = `<g transform="translate(${sx} 0)" fill="none" stroke="${foam}" opacity="${storm ? .36 : .85}">
      <path d="M-42 118h69m6 0h8m-67 4h48m-77 2h21m20 2h42m-70 3h49m-38 4h9m11 0h44m-53 4h29m-65 4h29m9-1h43m-60 6h19m11 0h37m-70 6h43m8 1h14m-36 6h44m-76 6h38m13 6h20" stroke-width="2"/>
      <path d="M-5 124v13m-7-6H2M22 140v9m-5-5h10M-27 150v7m-3-4h6" stroke-width="1.6"/>
    </g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 720 184" role="img" aria-label="${s.label}" focusable="false" style="display:block" stroke-linecap="round" stroke-linejoin="round">
      <defs>${defs}</defs>
      <path fill="${paint('sky')}" d="M0 0H720V119H0Z"/>
      ${sunlight}${weather}
      <path d="M19 72h77m13 0h32m-10 9h52m-9 7h85m10 0h24m169-8h57m23-9h42m-90 17h49" fill="none" stroke="${foam}" opacity=".57"/>
      ${coast}
      ${storm ? '' : use('birds', clear ? 'translate(230 50) scale(1.04)' : 'translate(485 69) scale(.88)') + use('birds', 'translate(153 64) scale(.45)', .73)}
      <path fill="${paint('sea')}" d="M0 117H720V184H0Z"/>
      ${waves([-15, 65, 144, 227, 309, 387, 469, 550, 629, 708], 124, .7, .4)}
      ${lightPath}
      ${waves([-38, 63, 168, 266, 367, 468, 569, 669], 137, .87, .59)}
      <path d="M0 96 18 101 36 99 51 111 71 114 81 121 108 127 125 135 0 139Z" fill="${ink}"/>
      ${use('palm', `translate(39 111) rotate(${storm ? -27 : -9}) scale(1.25)`)}
      ${use('palm', `translate(66 119) rotate(${storm ? -17 : 19}) scale(.83)`)}
      <path d="M0 136q45-7 85-3l29 2 21 2-62 3-44-2-29 5Z" fill="${foam}"/>
      ${ship}
      ${waves([-65, 56, 175, 297, 418, 537, 657], 157, 1.04, .85)}
      ${waves([-7, 147, 300, 455, 610], 177, 1.32, 1.25)}
      ${storm ? `<path d="M0 0H720V184H0Z" fill="${paint('rain')}" opacity=".52"/>` : ''}
      <path d="M0 0H720V184H0Z" fill="${paint('paper')}" opacity=".57"/>
    </svg>`;
  };
})();

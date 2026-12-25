/* The museum stays still while the film plays. All coordinates are in board units. */
(() => {
  'use strict';
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const use = (id, x, y, transform = '') =>
    `<use href="#gal-${id}" transform="translate(${x} ${y}) ${transform}"/>`;

  const palette = `
    <linearGradient id="gal-jade" x2=".8" y2="1">
      <stop stop-color="#19374a"/><stop offset=".48" stop-color="#245562"/>
      <stop offset="1" stop-color="#142d43"/>
    </linearGradient>
    <linearGradient id="gal-lapis" x2=".35" y2="1">
      <stop stop-color="#203657"/><stop offset=".44" stop-color="#304a70"/>
      <stop offset="1" stop-color="#172842"/>
    </linearGradient>
    <linearGradient id="gal-brass" x2=".85" y2=".45">
      <stop stop-color="#80582f"/><stop offset=".32" stop-color="#f6db94"/>
      <stop offset=".6" stop-color="#bd8846"/><stop offset=".8" stop-color="#e4b66a"/>
      <stop offset="1" stop-color="#815333"/>
    </linearGradient>
    <linearGradient id="gal-skylight" x2="0" y2="1">
      <stop stop-color="#8cdadb" stop-opacity=".21"/>
      <stop offset="1" stop-color="#86c8eb" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="gal-flute">
      <stop stop-color="#52737c"/><stop offset=".18" stop-color="#27495c"/>
      <stop offset=".55" stop-color="#1b344a"/><stop offset="1" stop-color="#102336"/>
    </linearGradient>
    <linearGradient id="gal-step" x2=".24" y2="1">
      <stop stop-color="#63818a"/><stop offset=".42" stop-color="#335369"/>
      <stop offset="1" stop-color="#21374a"/>
    </linearGradient>
    <linearGradient id="gal-silk" x2=".6" y2="1">
      <stop stop-color="#481e39"/><stop offset=".5" stop-color="#78354b"/>
      <stop offset="1" stop-color="#452440"/>
    </linearGradient>
    <radialGradient id="gal-shadow">
      <stop stop-color="#051327" stop-opacity=".85"/>
      <stop offset=".65" stop-color="#06152b" stop-opacity=".62"/>
      <stop offset="1" stop-color="#071831" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gal-halo">
      <stop stop-color="#ffdc8c" stop-opacity=".65"/>
      <stop offset=".39" stop-color="#ffbe64" stop-opacity=".23"/>
      <stop offset="1" stop-color="#ffa44d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gal-vignette" r=".72">
      <stop offset=".45" stop-color="#091a34" stop-opacity="0"/>
      <stop offset="1" stop-color="#091a34" stop-opacity=".76"/>
    </radialGradient>`;

  const floor = `
    <pattern id="gal-tiles" width="160" height="160" patternUnits="userSpaceOnUse">
      <path d="M0 0h80v80H0zM80 80h80v80H80z" fill="#a2c2bf" opacity=".048"/>
      <path d="M0 0h160L0 160z" fill="#91d3d5" opacity=".025"/>
      <path d="M80 0V160M0 80H160M0 0H160V160H0Z" fill="none" stroke="#071a33" stroke-opacity=".67" stroke-width="1.6"/>
      <path d="M1.5 160V1.5H160M81.5 160V0M0 81.5H160" fill="none" stroke="#bce6e3" stroke-opacity=".16"/>
      ${repeat(4, i => `<g transform="translate(${(i%2)*80} ${i<2?0:80})">
        <path d="M10 4H70L76 10V70L70 76H10L4 70V10Z" fill="none" stroke="#a9dadb" stroke-opacity=".085"/>
        <path d="M0 8L8 0H0ZM72 0L80 8V0ZM80 72L72 80H80ZM8 80L0 72V80Z" fill="#0f243b" opacity=".7"/>
        <path d="M0 4L4 0H0ZM76 0L80 4V0ZM80 76L76 80H80ZM4 80L0 76V80Z" fill="#c59f67" opacity=".54"/>
      </g>`)}
    </pattern>`;

  // Dawn and dusk are cut into the stone, on opposite sides of the partition.
  const marquetry = `
    <g transform="translate(160 213)" opacity=".37">
      <path d="M-145 0A145 145 0 0 1 145 0M-140 0A140 140 0 0 1 140 0M-84 0A84 84 0 0 1 84 0"
        fill="none" stroke="#c7aa72" stroke-width="1.25"/>
      <path d="M-134 0A134 134 0 0 1 134 0" fill="none" stroke="#c7b584" stroke-dasharray="1 5" stroke-width="4"/>
      ${repeat(17, i => `<path transform="rotate(${(i-8)*10})"
        d="M-4 -87L0 -${i%2?117:130}L4 -87L0 -66Z" fill="#caaf79" opacity=".58"/>`)}
      <path d="M-74 0A74 74 0 0 1 74 0Z" fill="#d39a55" opacity=".18"/>
      <path d="M-75 0A75 75 0 0 1 75 0M-71 0A71 71 0 0 1 71 0" fill="none" stroke="#d4b87b" stroke-width="2"/>
      <path d="M0 -155L5 -143L0 -131L-5 -143Z" fill="#d7bb75"/>
    </g>
    <g transform="translate(640 400)" opacity=".38">
      <g fill="none" stroke="#9ebed1">
        <circle r="131"/><circle r="127"/><circle r="114"/>
        <circle r="120" stroke-width="6" stroke-dasharray="1 6.854"/>
        <circle r="76" stroke-width="2"/><circle r="71"/>
        <circle r="26"/>
      </g>
      ${repeat(8, i => `<g transform="rotate(${i*45})">
        <path d="M0 -127L7 -117L0 -107L-7 -117Z" fill="#d4b877"/>
        <path d="M0 -103L13 -31L0 -16L-13 -31Z" fill="#7f9fbc" opacity=".48"/>
        <path d="M0 -103L13 -31L0 -16Z" fill="#111e46"/>
        <path d="M-13 -31L0 -103L13 -31" fill="none" stroke="#d7bb85"/>
        <path d="M27 -89L29 -69L44 -82L32 -63L15 -70Z" fill="#a9beca" opacity=".5"/>
      </g>`)}
      <path d="M0 -22L5 -5L22 0L5 5L0 22L-5 5L-22 0L-5 -5Z" fill="#e1c280"/>
    </g>
    <g fill="none" stroke="#dcb477" opacity=".42">
      <path d="M20 20H378V540H20ZM502 20H860V540H502Z"/>
      <path d="M24 24H374V536H24ZM506 24H856V536H506Z" opacity=".6"/>
    </g>`;

  function runner(length, cloth, seams) {
    const end = length / 2;
    const edge = inset => {
      const w = end - inset, h = 32 - inset;
      return `M${-w+9} ${-h}H${w-9}l9 9V${h-9}l-9 9H${-w+9}l-9 -9V${-h+9}Z`;
    };
    return `
      <path d="${edge(0)}" transform="translate(2 3)" fill="#081729" opacity=".55"/>
      <path d="M-${end} -23v46M${end} -23v46" fill="none" stroke="#c49b67" stroke-width="9" stroke-dasharray="1.5 3.5"/>
      <path d="${edge(0)}" fill="${cloth}" stroke="#42263a" stroke-width="2"/>
      <g fill="none" stroke="#d3a86d">
        <path d="${edge(2)}" stroke-width="1.4"/>
        <path d="${edge(6)}" stroke-width="3" stroke-dasharray="1 3" opacity=".73"/>
        <path d="${edge(9)}" opacity=".78"/>
      </g>
      ${seams.map(x => `<g transform="translate(${x} 0)">
        <path d="M-36 0L0 -23L36 0L0 23Z" fill="none" stroke="#cd9b72" opacity=".31"/>
        <path d="M0 -32V32" stroke="#111a2b" stroke-opacity=".6" stroke-width="1.5"/>
        <path d="M-16 0L-6 -6V-12H6V-6L16 0L6 6V12H-6V6Z" fill="#182438" stroke="#be9763" stroke-width="1.25"/>
        <path d="M-7 0L0 -9L7 0L0 9Z" fill="#ac604a"/>
        <path d="M0 -6L2 0L0 6L-2 0Z" fill="#f3c080"/>
        <path d="M-6 -22L0 -16L6 -22ZM-6 22L0 16L6 22Z" fill="#d3a16b"/>
      </g>`).join('')}`;
  }

  const textiles = `
    <g transform="translate(240 280)">${runner(304, '#13404c', [-80,0,80])}</g>
    <g transform="translate(760 120) rotate(90)">${runner(188, 'url(#gal-silk)', [-40,40])}</g>`;

  const lighting = `
    <g fill="url(#gal-skylight)">
      <path d="M41 0H107L306 476H164ZM119 0H144L379 476H330Z"/>
      <path d="M727 0H809L675 438H490ZM690 0H714L461 438H402Z" opacity=".75"/>
    </g>
    <g fill="url(#gal-halo)">
      <ellipse cx="153" cy="181" rx="131" ry="99" opacity=".49"/>
      <ellipse cx="273" cy="344" rx="90" ry="100" opacity=".5"/>
      <ellipse cx="593" cy="186" rx="83" ry="96" opacity=".45"/>
      <ellipse cx="759" cy="104" rx="112" ry="112" opacity=".72"/>
      <ellipse cx="752" cy="352" rx="84" ry="102" opacity=".58"/>
    </g>`;

  const architecture = `
    <g id="gal-light">
      <ellipse cx="0" cy="8" rx="59" ry="62" fill="url(#gal-halo)" opacity=".72"/>
      <path d="M-17 1H17L13 12H8L5 16H-5L-8 12H-13Z" fill="#112639" stroke="#ad8053"/>
      <path d="M-13 3H13L9 10L0 14L-9 10Z" fill="url(#gal-brass)"/>
      <path d="M-8 5H8L5 10L0 12L-5 10Z" fill="#fff3bc"/>
      <path d="M-5 4L-3 11M5 4L3 11M0 4V12" stroke="#9e6538" fill="none"/>
      <ellipse cy="9" rx="25" ry="19" fill="url(#gal-halo)"/>
    </g>
    <g id="gal-frieze">
      <rect x="-47" y="1" width="94" height="13" fill="#0b1c31" stroke="#775239"/>
      <rect x="-43" y="3" width="86" height="9" fill="#623246" stroke="url(#gal-brass)"/>
      <path d="M-41 11V4H41V11Z" fill="#284c62"/>
      <circle cx="7" cy="8" r="3.5" fill="#edb665"/>
      <path d="M-41 11L-26 5L-18 10L-6 7L4 11L16 6L23 10L32 5L41 11Z" fill="#529099"/>
      <path d="M-41 11L-16 7L-10 10L-2 8L10 11L29 7L41 11Z" fill="#15293e"/>
      <path d="M-34 2V13M34 2V13" stroke="#bc9354" stroke-width="2"/>
    </g>
    <g id="gal-bench">
      <rect x="-49" y="1" width="98" height="19" rx="6" fill="#09192d" opacity=".8"/>
      <rect x="-45" y="2" width="90" height="15" rx="4" fill="url(#gal-silk)" stroke="#b28855" stroke-width="1.5"/>
      <path d="M-39 6H39M-39 14H39" stroke="#d98472" opacity=".65"/>
      <path d="M-38 10H38" stroke="#e1ae76" stroke-dasharray="2 9" stroke-width="2"/>
      <path d="M-45 3H-39V16H-45ZM39 3H45V16H39Z" fill="url(#gal-brass)" stroke="#5d4838"/>
      <path d="M-42 3V16M42 3V16" stroke="#f8dca0" stroke-width="1.25"/>
    </g>
    <g id="gal-rail">
      <path d="M0 0H400V17H0Z" fill="#0b1b2e"/>
      <path d="M0 2H400V11H0Z" fill="#204051"/>
      <path d="M0 4H400M0 13H400" stroke="#b48b50"/>
      <path d="M0 11H400M0 16H400" stroke="#789396" stroke-opacity=".62"/>
      <path d="M0 18H400" stroke="#09192c" stroke-opacity=".42" stroke-width="4"/>
      ${use('light', 80, 0)}
      ${use('light', 320, 0)}
    </g>
    <g id="gal-side">
      <path d="M0 0H14V560H0Z" fill="url(#gal-flute)"/>
      <path d="M3 0V560M11 0V560" stroke="#9d7647"/>
      <path d="M15 0V560" stroke="#091930" stroke-width="3" opacity=".71"/>
      ${use('frieze', 0, 157, 'rotate(-90)')}
      ${use('frieze', 0, 403, 'rotate(-90)')}
      ${use('light', 0, 80, 'rotate(-90)')}
      ${use('light', 0, 480, 'rotate(-90)')}
    </g>
    <g id="gal-corner">
      <path d="M0 0H31V10H24V17H17V24H10V31H0Z" fill="#16293a" stroke="#b58a54" stroke-width="1.5"/>
      <path d="M3 3H23V7H16V12H12V16H7V23H3Z" fill="url(#gal-brass)"/>
      <path d="M4 4L17 5L11 7L8 10L5 17Z" fill="#7e3e39"/>
    </g>
    <g id="gal-pier">
      <path d="M-43 0H48V220L41 239H-39L-43 210Z" fill="#061a2e" opacity=".62"/>
      <path d="M-39 0H39V209L33 222H-33L-39 209Z" fill="#14273b" stroke="#0a1a2e" stroke-width="2"/>
      <path d="M-37 0H37V209H-37Z" fill="url(#gal-step)"/>
      <path d="M-32 0H32V206H-32Z" fill="url(#gal-flute)" stroke="#ae8952"/>
      <path d="M-26 3H26V193L0 208L-26 193Z" fill="#112940" stroke="#142030" stroke-width="4"/>
      ${repeat(2, n => `<g transform="scale(${n?-1:1} 1)">
        <path d="M19 4H29V204H19Z" fill="url(#gal-flute)"/>
        <path d="M20 6V197M24 6V201M34 0V209" fill="none" stroke="#90a5a0" opacity=".56"/>
        <path d="M22 6V198M27 6V201" stroke="#0c1a31" opacity=".85"/>
        <path d="M30 1V205" stroke="#e1ae67" stroke-width="1.25"/>
        <path d="M15 8V57L0 76M15 189V140L0 121" stroke="#bd9158" fill="none"/>
        <path d="M10 5V54L0 66M10 195V144L0 132" fill="none" stroke="#538187" stroke-width="2.5"/>
      </g>`)}
      <path d="M0 20L5 52L0 61L-5 52ZM0 180L5 148L0 139L-5 148Z" fill="url(#gal-brass)"/>
      <path d="M-37 0H37V15H30V20H-30V15H-37Z" fill="url(#gal-step)" stroke="#0d1e2e" stroke-width="2"/>
      <path d="M-36 6H36M-36 12H36M-30 17H30" stroke="#cda565" stroke-width="1.5"/>
      <g transform="translate(0 100)">
        <ellipse rx="78" ry="92" fill="url(#gal-halo)" opacity=".75"/>
        <path d="M0 -43L21 -19V19L0 43L-21 19V-19Z" fill="#142233" stroke="url(#gal-brass)" stroke-width="2"/>
        <path d="M0 -36L15 -18V18L0 36L-15 18V-18Z" fill="#874f30" stroke="#e1b572"/>
        <path d="M-11 -16H11V16H-11Z" fill="#ffca72"/>
        <path d="M-6 -23H6V23H-6Z" fill="#ffe395"/>
        <path d="M-2 -28H2V28H-2Z" fill="#fff9cd"/>
        <path d="M-8 -19V19M8 -19V19M-4 -24V24M4 -24V24" stroke="#976137" stroke-width="1.4"/>
        <path d="M-15 -13H15M-15 13H15" stroke="#694736" stroke-width="2"/>
        <ellipse rx="35" ry="62" fill="url(#gal-halo)" opacity=".68"/>
      </g>
      <path d="M-38 196H38V213H-38Z" fill="#102037"/>
      <path d="M-36 196H36L40 201V207H-40V201Z" fill="url(#gal-step)" stroke="#c6a066"/>
      <path d="M-32 211H32L39 219V236H-39V219Z" fill="#102337" stroke="#09182e" stroke-width="2"/>
      <path d="M-32 209H32L39 216H-39ZM-34 219H34L39 225H-39ZM-34 228H34L39 233H-39Z" fill="url(#gal-step)"/>
      <path d="M-38 216H38M-38 225H38M-38 233H38" stroke="#cfa465" stroke-width="1.5"/>
      <path d="M-14 197L0 207L14 197L0 191Z" fill="#12293c" stroke="#bf9559"/>
      <path d="M-6 198L0 202L6 198L0 195Z" fill="#ca8757"/>
    </g>`;

  const walls = `
    ${use('side', 0, 0)}
    ${use('side', 880, 0, 'scale(-1 1)')}
    ${[0,480].map(x => use('rail', x, 0) + use('frieze', x+200, 0)
      + use('rail', x, 560, 'scale(1 -1)') + use('bench', x+200, 560, 'scale(1 -1)')).join('')}
    ${use('corner', 0, 0)}
    ${use('corner', 880, 0, 'scale(-1 1)')}
    ${use('corner', 0, 560, 'scale(1 -1)')}
    ${use('corner', 880, 560, 'scale(-1 -1)')}
    ${use('pier', 440, 0)}
    ${use('pier', 440, 560, 'scale(1 -1)')}`;

  const exhibits = `
    <linearGradient id="gal-bronze" x2=".95" y2=".25">
      <stop stop-color="#f8d385"/><stop offset=".18" stop-color="#a69160"/>
      <stop offset=".4" stop-color="#50817a"/><stop offset=".73" stop-color="#25505a"/>
      <stop offset="1" stop-color="#132f43"/>
    </linearGradient>
    <linearGradient id="gal-enamel" x2="1" y2=".2">
      <stop stop-color="#1b374f"/><stop offset=".23" stop-color="#80b7bb"/>
      <stop offset=".39" stop-color="#367390"/><stop offset=".75" stop-color="#203859"/>
      <stop offset="1" stop-color="#101e38"/>
    </linearGradient>
    <g id="gal-plinth">
      <ellipse cx="9" cy="24" rx="50" ry="25" fill="url(#gal-shadow)"/>
      <path d="M-35 21L-20 41L32 44L45 33L33 -3Z" fill="#05172c" opacity=".39"/>
      <path d="M-35 -19L-24 -29H24L35 -19V26L25 36H-25L-35 26Z" fill="#102037" stroke="#0a182e" stroke-width="2.5"/>
      <path d="M-35 -19L-24 -29H24L35 -19V19L25 29H-25L-35 19Z" fill="url(#gal-step)" stroke="#c3a269" stroke-width="1.25"/>
      <path d="M-34 21L-25 30V35L-34 26Z" fill="#527177"/>
      <path d="M-24 30H24V34H-24Z" fill="#24354a"/>
      <path d="M-30 -16L-22 -24H22L30 -16V17L22 25H-22L-30 17Z" fill="#122638" stroke="#132031" stroke-width="2"/>
      <path d="M-27 -17L-20 -23H20L27 -17V11L20 18H-20L-27 11Z" fill="#2a4856" stroke="#65818a"/>
      <path d="M-27 11L-20 18H20L27 11V16L20 23H-20L-27 16Z" fill="url(#gal-flute)"/>
      <path d="M-26 13L-20 19H20L26 13" fill="none" stroke="#b48b56"/>
      <path d="M-12 22H12V28H-12Z" fill="#132336" stroke="#081c30" stroke-width="2"/>
      <path d="M-10 23H10V27H-10Z" fill="url(#gal-brass)"/>
      <path d="M-7 25H-2M-1 25H7" stroke="#825738" stroke-width="1"/>
      <ellipse cx="3" cy="11" rx="31" ry="9" fill="url(#gal-shadow)"/>
    </g>
    <g id="gal-sphinx" stroke-linejoin="round">
      <path d="M-13 13C-31 16 -34 4 -29 -3Q-26 -7 -23 -5Q-29 -2 -27 4Q-24 11 -13 8"
        fill="none" stroke="#102333" stroke-width="5"/>
      <path d="M-14 12C-32 14 -33 1 -25 -5" fill="none" stroke="#af9766" stroke-width="2.5"/>
      <path d="M-22 8Q-26 -6 -14 -12L-1 -16L3 -21L0 -36L10 -29L15 -36L16 -28L21 -24L21 -21L28 -17L24 -13L16 -12L13 -3L16 9L22 11L22 14H-20Z"
        fill="url(#gal-bronze)" stroke="#0b1f30" stroke-width="2.2"/>
      <path d="M-22 4Q-22 -10 -10 -11L-2 -15L7 -7L2 8L-11 13H-21Z" fill="#326468"/>
      <path d="M-21 8Q-21 -5 -11 -4Q-5 -3 -7 6L-12 10L-5 11L-3 14H-20Z" fill="url(#gal-bronze)" stroke="#13323d"/>
      <path d="M8 -7L11 10L16 12H20M0 -7L2 10L7 12V14" fill="none" stroke="#a9ac79" stroke-width="1.6"/>
      <path d="M7 -15L-6 -23L-28 -29Q-23 -7 0 0L6 -3Z" fill="#193949" stroke="#d7ae6e" stroke-width="1.25"/>
      <path d="M4 -13L-24 -25L-19 -19L2 -10L-17 -16L-13 -11L3 -7L-10 -9L-4 -5L4 -4Z" fill="url(#gal-brass)"/>
      <path d="M0 -18L14 -10L11 -5L1 -10Z" fill="url(#gal-brass)" stroke="#3b3f38"/>
      <path d="M1 -15L12 -8" stroke="#734639" stroke-width="1.5"/>
      <path d="M2 -33L5 -23L9 -28ZM14 -33L11 -28L14 -27Z" fill="#aa8050"/>
      <path d="M6 -23L16 -27L20 -23L16 -17L24 -16L19 -14L10 -15Z" fill="#32545a"/>
      <path d="M11 -23L19 -24L16 -21Z" fill="#ffe5a0"/>
      <path d="M20 -21L27 -17L24 -16L18 -17Z" fill="#b9a375"/>
      <path d="M24 -18L28 -17L25 -15Z" fill="#102434"/>
      <path d="M-27 -27L-4 -20L4 -14M1 -35L9 -28" fill="none" stroke="#f1cd86" stroke-width="1.4"/>
    </g>
    <g id="gal-bust" stroke-linejoin="round">
      <path d="M-23 13L-19 6L-8 1V-12H8V1L20 7L23 13Z" fill="url(#gal-bronze)" stroke="#0a2033" stroke-width="2"/>
      <path d="M-18 6L-1 11L13 5L18 8L-1 14H-20Z" fill="url(#gal-brass)"/>
      <path d="M-10 -1L0 6L9 -1L6 -7L-10 -10Z" fill="#1d424c"/>
      <path d="M-17 -16L-16 -27Q-7 -40 11 -32L25 -19L12 -20L27 -10L12 -12L24 -1L9 -5L3 -11Z" fill="url(#gal-bronze)" stroke="#102435" stroke-width="2"/>
      <path d="M-14 -24L2 -26L8 -14L3 -6L-6 -2L-15 -3L-16 -10L-21 -11L-16 -18Z" fill="url(#gal-brass)" stroke="#443b31" stroke-width="1.25"/>
      <path d="M-4 -23L1 -17L-3 -10L-10 -4L-4 -3L4 -7L8 -17Z" fill="#805938"/>
      <path d="M-16 -19L-6 -18L-12 -16L-15 -17ZM-17 -8L-11 -8L-15 -7Z" fill="#352e32"/>
      <path d="M-18 -24L-1 -31L15 -23L6 -22L11 -14L0 -18L-2 -24Z" fill="#1c424b"/>
      <path d="M-17 -24L-2 -28L7 -24M4 -29L21 -20M9 -21L23 -12M8 -14L20 -4" fill="none" stroke="#e0b56d" stroke-width="1.7"/>
      <circle cx="4" cy="-16" r="3.7" fill="#853f3d" stroke="#e5b472" stroke-width="1.5"/>
      <path d="M4 -13L6 -6L3 -3L2 -7Z" fill="#f3cf86"/>
    </g>
    <g id="gal-sphere" stroke-linejoin="round">
      <path d="M-17 13L-12 8L-5 6L-3 -6H4L6 6L12 8L17 13Z" fill="url(#gal-brass)" stroke="#152334" stroke-width="2"/>
      <path d="M-12 10H12M-8 6H8" stroke="#624e3f" stroke-width="2"/>
      <g transform="translate(0 -14) rotate(-23)">
        <circle r="21" fill="url(#gal-enamel)" stroke="#102235" stroke-width="2"/>
        <ellipse rx="10" ry="21" fill="none" stroke="#90bbc5"/>
        <ellipse rx="20" ry="9" fill="none" stroke="#9bbdc5"/>
        <path d="M0 -27V26M-20 0H20" stroke="#dbc17b" stroke-width="1.5"/>
        <path d="M0 -20Q-11 -17 -16 -12L-17 -6L-12 -7L-7 -3L1 -4L6 -14ZM2 0L-3 6L0 16L4 13L8 4L15 0L8 -5Z" fill="#6ba19a" opacity=".85"/>
        <circle r="22.5" fill="none" stroke="url(#gal-brass)" stroke-width="3"/>
        <ellipse rx="29" ry="8" fill="none" stroke="#132c3d" stroke-width="4.5"/>
        <ellipse rx="29" ry="8" fill="none" stroke="url(#gal-brass)" stroke-width="2.6"/>
        <path d="M-19 -13C-7 -25 6 -21 13 -15" fill="none" stroke="#ffdf91" stroke-width="1.8"/>
        <circle cy="-26" r="2.8" fill="#ffd987"/>
        <circle cx="-8" cy="-12" r="3" fill="#e1eee0" opacity=".7"/>
      </g>
    </g>
    <g id="gal-amphora" stroke-linejoin="round">
      <g fill="none" stroke="url(#gal-brass)" stroke-width="3.5">
        <path d="M-7 -23C-30 -38 -28 -9 -13 -6M7 -23C30 -38 28 -9 13 -6"/>
        <path d="M-18 -18Q-22 -27 -12 -22M18 -18Q22 -27 12 -22" stroke-width="1.8"/>
      </g>
      <path d="M-10 -33H10L7 -23Q23 -17 15 -4L7 7L13 11V14H-13V11L-7 7L-15 -4Q-23 -17 -7 -23Z" fill="url(#gal-enamel)" stroke="#112239" stroke-width="2"/>
      <path d="M-13 -33L-10 -30H10L13 -33V-36H-13ZM-9 -25H9V-22H-9ZM-8 6H8L12 12H-12Z" fill="url(#gal-brass)" stroke="#735638"/>
      <path d="M-11 -34H11" stroke="#132338" stroke-width="1.8"/>
      <path d="M-16 -16Q0 -11 16 -16M-14 -4Q0 0 14 -4" fill="none" stroke="#e7bc6c" stroke-width="1.6"/>
      <path d="M-16 -14L-10 -6L-7 -11L0 -4L7 -11L10 -6L16 -14" fill="none" stroke="#d7a961" stroke-width="1.5"/>
      <path d="M0 -13L4 -9L0 -6L-4 -9Z" fill="#edb65f"/>
      <path d="M-9 -21Q-17 -16 -13 -10" fill="none" stroke="#dae1bf" stroke-width="2.1"/>
    </g>`;

  // Only permanent obstacles carry plinths. Event tiles belong to the play layer.
  const statues = [
    [120,200,'sphinx'], [200,200,'sphinx','scale(-1 1)'], [280,360,'bust'],
    [600,200,'sphere'], [760,360,'amphora']
  ].map(([x,y,id,pose]) => use('plinth', x, y) + use(id, x, y, pose)).join('');

  let markup;
  window.TrialGallery = function () {
    if (markup) return markup;
    markup = `
      <defs>${palette}${floor}${architecture}${exhibits}</defs>
      <g aria-hidden="true" pointer-events="none">
        <path d="M0 0H440V560H0Z" fill="url(#gal-jade)"/>
        <path d="M440 0H880V560H440Z" fill="url(#gal-lapis)"/>
        ${marquetry}
        <path d="M0 0H880V560H0Z" fill="url(#gal-tiles)"/>
        ${textiles}
        ${lighting}
        <path d="M0 0H880V560H0Z" fill="url(#gal-vignette)"/>
        ${walls}
        ${statues}
      </g>`;
    return markup;
  };
})();

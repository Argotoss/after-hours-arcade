/* Enamel miniatures for the museum floor. One 80-unit square per piece. */
(() => {
  'use strict';
  const ink = '#091327', cream = '#fff1c8', mint = '#85ffda';
  const brass = 'url(#piece-brass)', steel = 'url(#piece-steel)';
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const use = (id, transform = '') =>
    `<use href="#piece-${id}"${transform ? ` transform="${transform}"` : ''}/>`;
  const glow = (id, x, y, rx, ry = rx) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#piece-${id})"/>`;
  const shadow = (rx = 26, y = 55) => glow('shade', 42, y, rx, 8);
  const sparkle = (x, y, size) => use('spark', `translate(${x} ${y}) scale(${size})`);
  const weight = (x, y) => use('seal', `translate(${x} ${y})`);

  function defs() {
    return `<defs>
      <linearGradient id="piece-brass" x2="1" y2=".16">
        <stop stop-color="#aa5427"/><stop offset=".18" stop-color="#efac49"/>
        <stop offset=".33" stop-color="#fff5bf"/><stop offset=".57" stop-color="#f8be5c"/>
        <stop offset=".84" stop-color="#a44d29"/><stop offset="1" stop-color="#ffd47a"/>
      </linearGradient>
      <linearGradient id="piece-steel">
        <stop stop-color="#59849b"/><stop offset=".26" stop-color="#ebfff7"/>
        <stop offset=".53" stop-color="#94bcca"/><stop offset=".85" stop-color="#45617d"/>
        <stop offset="1" stop-color="#bad4de"/>
      </linearGradient>
      <linearGradient id="piece-amber" x2=".28" y2="1">
        <stop stop-color="#ffffe1"/><stop offset=".4" stop-color="#ffdf32"/>
        <stop offset=".8" stop-color="#fa8117"/><stop offset="1" stop-color="#d94b1e"/>
      </linearGradient>
      <linearGradient id="piece-dawn" x2="0" y2="1">
        <stop stop-color="#db5350"/><stop offset=".41" stop-color="#ffae56"/><stop offset=".68" stop-color="#fff5a2"/>
      </linearGradient>
      <linearGradient id="piece-dusk" x2="0" y2="1">
        <stop stop-color="#262469"/><stop offset=".38" stop-color="#5956bd"/><stop offset=".68" stop-color="#ef97c3"/>
      </linearGradient>
      <radialGradient id="piece-shade">
        <stop stop-color="#020718" stop-opacity=".96"/><stop offset=".62" stop-color="#040d22" stop-opacity=".72"/>
        <stop offset="1" stop-color="#040917" stop-opacity="0"/>
      </radialGradient>
      ${Object.entries({sun:'#ffb32c', aura:'#39ffbe', alarm:'#ff3033'}).map(([id,color]) => `<radialGradient id="piece-${id}">
        <stop stop-color="${color}" stop-opacity=".94"/><stop offset=".52" stop-color="${color}" stop-opacity=".4"/>
        <stop offset="1" stop-color="${color}" stop-opacity="0"/>
      </radialGradient>`).join('')}
      <path id="piece-spark" d="M0 -7L1.3 -1.5 6 0 1.3 1.3 0 7 -1.3 1.3 -6 0 -1.3 -1.5Z" fill="#ffffed"/>
      <g id="piece-iris">
        <circle r="19" fill="#542d36" stroke="#79452e" stroke-width="1.5"/>
        ${repeat(8, i => `<path d="M-7 -16L5 -17 8 -6 4 -4Z" transform="rotate(${45*i})" fill="${brass}"/>`)}
        <circle r="7" stroke="${ink}" stroke-width="2"/>
        <circle cx="-2" cy="-2" r="2" fill="#fff3c3"/>
      </g>
      <g id="piece-seal">
        <path d="M-8 3V-2L-5 -5H5L8 -2V3L5 5H-5Z" fill="${brass}" stroke="${ink}" stroke-width="1.5"/>
        <ellipse cy="-2" rx="7" ry="3.5" fill="#ffda76" stroke="#984c26"/>
        <path d="M-4 -2L0 -4 4 -2 0 0Z" fill="#ac5827"/>
      </g>
      <g id="piece-bird" stroke-linejoin="round">
        <path d="M34 26L14 40 22 39 18 44 37 34Z" fill="url(#piece-amber)" stroke="#ffed8b" stroke-width="1.4"/>
        <path d="M16 40L30 33 22 39Z" fill="#fffba2"/>
        <path fill="url(#piece-amber)" stroke="#fff5b4" stroke-width="1.6"
          d="M27 31Q31 24 39 22Q44 20 45 15C49 6 60 10 59 18L56 22C59 37 43 45 27 31Z"/>
        <path d="M28 31L42 29 51 24 47 35 38 37Z" fill="#eb7117"/>
        <path d="M23 33Q35 18 47 22L43 30Q35 34 23 33Z" fill="#ffce21" stroke="#b65a1c" stroke-width="1.2"/>
        <path d="M25 32L43 23 35 30Z" fill="#fff9bd"/>
        <path d="M41 23L46 22 43 30 32 32Z" fill="#ff9221"/>
        <path d="M47 22L56 21 53 29 47 35Z" fill="#fff883"/>
        <path d="M46 18L50 11 56 12 49 15Z" fill="white"/>
        <path d="M58 14L66 11 59 17ZM59 18H66L57 21Z" fill="#ffb222" stroke="#fff297" stroke-width="1"/>
        <circle cx="54" cy="15.5" r="2.2" fill="#421932"/><circle cx="54.7" cy="14.8" r=".7" fill="white"/>
      </g>
    </defs>`;
  }

  function canary(s) {
    const here = s.lift === null;
    return `${shadow(25)}${here ? `${glow('sun',41,29,37,29)}
      <g transform="translate(40 28) scale(1 .8)" fill="#ffdb72" opacity=".8">
        ${repeat(18, i => `<path transform="rotate(${i * 20})" d="M-1.6 -16L0 -${i%2 ? 28 : 34} 1.6 -16Z"/>`)}
      </g>` : ''}
      <path d="M19 59V54L24 51H56L61 54V59Z" fill="${steel}" stroke="${ink}" stroke-width="2"/>
      <path d="M27 52V45H53V52M22 45V41H58V45Z" fill="${brass}" stroke="${ink}" stroke-width="1.6"/>
      <path d="M29 48H51M22 55H58" stroke="#fff1d2" stroke-width="1.6"/>
      <path d="M34 47H46V51H34Z" fill="#28374d"/><path d="M37 49H43" stroke="#ffe597"/>
      <path d="M36 41L37 36M44 41L46 36" stroke="#e1fffc" stroke-width="1.5"/>
      ${here ? use('bird') + sparkle(32,24,1.1) + sparkle(57,30,.85) + sparkle(48,10,.65) : s.swap ? weight(40,36) : ''}`;
  }

  function painting(dusk) {
    return `${shadow(32,56)}
      <path d="M11 12H69V56H11Z" fill="${brass}" stroke="${ink}" stroke-width="2.6"/>
      <path d="M12 13H68L63 18H17ZM12 55L17 50H63L68 55Z" fill="#ffe19c" opacity=".62"/>
      <path d="M14 15H66V53H14Z" stroke="#83482d" fill="none" stroke-width="1.5"/>
      <path d="M17 18H63V50H17Z" fill="url(#piece-${dusk ? 'dusk' : 'dawn'})" stroke="${ink}" stroke-width="2"/>
      <g transform="${dusk ? 'translate(80 0) scale(-1 1)' : 'translate(0 0)'}">
        ${dusk ? `<path d="M50 21A8 8 0 1 0 57 32A8 8 0 0 1 50 21Z" fill="#eaffff"/>
          ${sparkle(33,24,.47)}${sparkle(58,23,.32)}${sparkle(22,28,.32)}` : `
          <circle cx="48" cy="32" r="9" fill="#fff8b6"/>
          <path d="M20 24H36M24 27H30M54 26H61" stroke="#ffdb90" stroke-width="1.6"/>`}
        <path d="M18 37L30 28 43 38 56 32 62 36V41H18Z" fill="${dusk ? '#2c326c' : '#bf5050'}"/>
        <path d="M18 39L30 28 27 36 37 39Z" fill="${dusk ? '#607fb3' : '#ff9960'}"/>
        <path d="M18 39H62V49H18Z" fill="${dusk ? '#4384bd' : '#ffb058'}"/>
        <path d="M41 40H55M43 43H52M45 46H49" stroke="${dusk ? '#cbf6fb' : '#ffefac'}" stroke-width="1.6"/>
        <path d="M18 39L22 38 24 29 27 40 39 44 29 45 37 49H18ZM62 41L54 45 47 49H62Z" fill="#122338"/>
      </g>
      <path d="M25 12L32 6H48L55 12 48 18H32Z" fill="#133650" stroke="${brass}" stroke-width="2"/>
      <path d="M30 12L37 8 44 12 37 16ZM36 12L43 8 50 12 43 16Z" fill="none" stroke="${mint}" stroke-width="1.6"/>
      <path d="M24 55L31 59H49L56 55Z" fill="${brass}" stroke="${ink}" stroke-width="1.3"/>
      <path d="M32 57H48" stroke="${mint}" stroke-width="1.6"/>`;
  }

  function gate(open) {
    return `${open ? glow('aura',40,32,22,32) : `
      <path d="M29 4H51V60H29Z" fill="${ink}" stroke="#a88651" stroke-width="2"/>
      <path d="M33 5V59M47 5V59M40 5V59" stroke="${brass}" stroke-width="3"/>
      <circle cx="40" cy="32" r="18" fill="${brass}" stroke="${ink}" stroke-width="2"/>
      <g fill="#ff5234">${use('iris','translate(40 32) scale(.8)')}</g>`}
      ${[0,180].map(a => `<g transform="rotate(${a} 40 32)">
        <path d="M23 1H57V8L51 13H29L23 8Z" fill="${brass}" stroke="${ink}" stroke-width="2"/>
        <path d="M28 6H52" stroke="${open ? mint : '#723639'}" stroke-width="4"/>
      </g>`).join('')}`;
  }

  function plate(s) {
    return `${shadow(32,50)}${s.gate ? glow('aura',40,39,34,25) : ''}
      <ellipse cx="40" cy="41" rx="29" ry="17" fill="#8d4a2d" stroke="${ink}" stroke-width="2"/>
      <g transform="translate(40 ${s.gate ? 41 : 35}) scale(1 .64)">
        <circle r="27" fill="${brass}" stroke="${s.gate ? mint : cream}" stroke-width="2"/>
        <circle r="23" stroke="#733f36" stroke-width="2" stroke-dasharray="2 7" fill="none"/>
        <g fill="${s.gate ? mint : '#ffb34e'}">${use('iris')}</g>
      </g>${s.seal ? weight(40,37) : ''}`;
  }

  function door() {
    return `${shadow(31,56)}${glow('aura',39,34,36,31)}
      <path d="M17 56V15H23V10H57V15H63V56Z" fill="#186665" stroke="${ink}" stroke-width="2.5"/>
      <path d="M19 54V17H25V12H55V17H61V54" stroke="#ffdb80" stroke-width="1.5" fill="none"/>
      <path d="M29 14L33 8H47L51 14Z" fill="${brass}" stroke="${ink}"/>
      <path d="M35 11H45" stroke="${mint}" stroke-width="2"/>
      <path d="M23 55V17H57V55Z" fill="#092b35" stroke="${mint}" stroke-width="3"/>
      <path d="M56 18L44 24V52L56 55Z" fill="#20a882" stroke="#6dffd3"/>
      <path d="M53 24L47 27V33L53 32ZM53 38L47 39V48L53 50Z" fill="#136b60"/>
      <path d="M16 56H64L68 60H12Z" fill="${steel}" stroke="${ink}" stroke-width="1.4"/>
      <path d="M25 51H43L54 60H17Z" fill="${mint}" opacity=".72"/>
      <path d="M13 35L29 23V30H48V40H29V47Z" fill="#acffbd" stroke="#064e45" stroke-width="1.7"/>`;
  }

  function ledger(read) {
    return `${shadow(33,54)}
      <path d="M11 18L40 22 69 18V54L40 59 11 54Z" fill="#a02a3b" stroke="${ink}" stroke-width="2.5"/>
      <path d="M14 16Q27 11 40 19Q53 11 66 16V50Q52 47 40 54Q27 47 14 50Z" fill="${cream}" stroke="#b87741" stroke-width="2"/>
      <path d="M33 16L40 19 45 17 42 51 40 54 36 51Z" fill="#e1ae68"/>
      <path d="M40 19V54" stroke="#b36e44" stroke-width="1.5"/>
      <path d="M26 40L30 41V59L27 56 24 59Z" fill="#da3d34" stroke="#87342c"/>
      <path d="M18 22L35 24M45 24L61 21" stroke="#a43d3c" stroke-width="2.5"/>
      ${repeat(3, i => `<path d="M19 ${28+5*i}l${i===2?10:16} 2M45 ${30+5*i}l${i===2?8:16} -2" stroke="#745349" stroke-width="1.5"/>`)}
      <path d="M17 45Q19 40 21 43T26 42L29 46 34 44" fill="none" stroke="#18284e" stroke-width="1.4"/>
      <path d="M46 35L47 29 62 8Q66 6 67 11L52 32Z" fill="#263752" stroke="#5b362a" stroke-width="1.4"/>
      <path d="M46 35L47 29 52 32ZM57 15L61 9 65 12 61 18Z" fill="${brass}"/>
      <circle cx="55" cy="42" r="6.5" fill="${read ? '#149486' : '#cc3d31'}" stroke="#9e592d" stroke-width="1.2"/>
      <path d="${read ? 'M51 42L54 45 60 39' : 'M52 42L55 39 58 42 55 45Z'}" stroke="${cream}" fill="none" stroke-width="1.8"/>`;
  }

  function bell(active) {
    return `${shadow(32)}${active ? glow('sun',40,32,36,29) : ''}
      <path d="M12 54V49L17 46H63L68 49V54L63 57H17Z" fill="#7d2939" stroke="${ink}" stroke-width="2.5"/>
      <path d="M15 50H65M40 24V14M34 14H46" stroke="${brass}" stroke-width="4"/>
      <path d="M15 54H65" stroke="#de8053" stroke-width="1.4"/>
      <ellipse cx="40" cy="14" rx="7" ry="3.5" fill="${brass}" stroke="#542f25" stroke-width="1.4"/>
      <path d="M15 45L19 41Q20 21 40 21Q60 21 61 41L65 45Z" fill="${brass}" stroke="${ink}" stroke-width="2"/>
      <path d="M46 24Q56 28 54 40H59Q59 28 46 24Z" fill="#9b4c29"/>
      <path d="M25 36Q27 28 36 26" fill="none" stroke="#fffee6" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 40H60M18 44H62" stroke="#854122" stroke-width="1.2"/>
      <path d="M20 42H60" stroke="${cream}" stroke-width="1.6"/>
      ${sparkle(30,28,.62)}
      ${active ? '<path d="M12 35Q8 23 20 15M68 35Q72 23 60 15" fill="none" stroke="#fff3ac" stroke-width="3"/>' : ''}`;
  }

  function consoleArt(active) {
    return `${shadow(31)}${active ? glow('aura',40,33,36,31) : ''}
      <path d="M20 52H26V57H45V52H51V57H56V60H15V57H20Z" fill="${brass}" stroke="${ink}" stroke-width="1.6"/>
      <path d="M12 26H54V55H12Z" fill="#152436" stroke="${brass}" stroke-width="3"/>
      <path d="M16 33H50V51H16Z" fill="${active ? '#0c625d' : '#233b53'}" stroke="${active ? mint : '#678ca1'}" stroke-width="1.2"/>
      <path d="M54 36L69 29V51L54 45Z" fill="${brass}" stroke="${ink}" stroke-width="2"/>
      <path d="M54 36H59V46H54Z" fill="${steel}" stroke="${ink}"/>
      <ellipse cx="68" cy="40" rx="2.8" ry="10" fill="${active ? '#0b394a' : '#a9eff5'}" stroke="${ink}" stroke-width="1.6"/>
      <circle cx="21" cy="42" r="2.6" fill="${active ? mint : '#fb6552'}"/>
      <path d="M46 38V46M49 38V46" stroke="${steel}" stroke-width="1.6"/>
      ${[25,47].map(x => `<g transform="translate(${x} 20)">
        <circle r="11.5" fill="${steel}" stroke="${ink}" stroke-width="2"/>
        ${repeat(5,i => `<circle transform="rotate(${72*i})" cy="-6" r="2.7" fill="${ink}"/>`)}
        <circle r="2.2" fill="#825536"/>
      </g>`).join('')}
      <path d="${active ? 'M27 36H32V49H27ZM36 36H41V49H36Z' : 'M29 35L42 42 29 49Z'}" fill="${active ? mint : cream}"/>`;
  }

  function chute() {
    return `${shadow()}
      <path d="M19 24H61V50Q60 60 40 60Q20 60 19 50Z" fill="${brass}" stroke="${ink}" stroke-width="2"/>
      <path d="M20 47Q40 59 60 47V53Q40 65 20 53Z" fill="${brass}" stroke="#793b2d" stroke-width="1.4"/>
      <path d="M16 25Q40 40 64 25V31Q40 47 16 31Z" fill="${brass}" stroke="${ink}" stroke-width="1.5"/>
      <ellipse cx="40" cy="24" rx="24" ry="12" fill="${ink}" stroke="${brass}" stroke-width="4.5"/>
      <path d="M26 14L43 7 55 14V27Q44 33 26 27Z" fill="#c77139" stroke="${ink}" stroke-width="2"/>
      <path d="M26 14L43 7 55 14 39 20Z" fill="#ffda91"/>
      <path d="M39 20L55 14V27L39 30Z" fill="#994730"/>
      <path d="M33 28V17L49 11M47 29V17L35 10" fill="none" stroke="${cream}" stroke-width="2"/>
      <path d="M37 40H43V46H49L40 54 31 46H37Z" fill="${ink}" stroke="#ffda84"/>`;
  }

  const props = {
    e: door, p: plate, g: s => gate(s.gate), m: () => painting(false), u: () => painting(true),
    j: canary, l: s => ledger(s.ledger), b: s => bell(s.bell > s.t),
    c: s => consoleArt(s.freeze > s.t), d: chute
  };
  function prop(k, state) {
    return props[k] ? `<g stroke-linejoin="round">${props[k](state)}</g>` : '';
  }

  // The porter shares his ivory whiskers and blue peaked cap with his court portrait.
  function porter() {
    return `
      <path d="M27 48L26 56Q21 56 21 62H36L39 54 42 62H57Q57 57 51 56L50 48Z"
        fill="${ink}" stroke="#ffdaa3" stroke-width="1.8"/>
      <path d="M26 58H32M48 58H52" stroke="#7b94b0" stroke-width="2"/>
      <path d="M28 31L20 35 17 46 21 51H26V54H52V47L59 45 56 35 48 31Z"
        fill="#253e6c" stroke="#ffdaa3" stroke-width="2"/>
      <path d="M24 36L24 45 20 47 21 39ZM28 35L33 48H28ZM46 35L41 49H50L52 39Z" fill="#48638b"/>
      <path d="M31 35L39 45 46 35Z" fill="${cream}"/>
      <path d="M37 36H41L40 42H38Z" fill="#b53a37"/>
      <path d="M26 49H51" stroke="${ink}" stroke-width="4"/>
      <path d="M35 47H43V51H35ZM21 34L28 32 29 35 21 37Z" fill="${brass}"/>
      <path d="M19 44L25 46 24 51 21 52 18 49Z" fill="${cream}" stroke="${ink}" stroke-width="1.4"/>
      <circle cx="31" cy="43" r="1.5" fill="#ffcb64"/><circle cx="46" cy="43" r="1.5" fill="#ffcb64"/>
      <path d="M24 17L54 15 55 27 50 34 44 38H34L25 32 22 24Z" fill="#f5ac68" stroke="${ink}" stroke-width="2"/>
      <path d="M43 18H55L53 30 46 36 38 37 45 30Z" fill="#b65b42"/>
      <path d="M23 22L17 14Q14 5 38 4Q65 3 60 14L55 20Z" fill="#243f6a" stroke="${cream}" stroke-width="1.9"/>
      <path d="M20 13Q19 7 40 6L53 8 35 9Z" fill="#597ba4"/>
      <path d="M22 17Q39 12 56 16" stroke="${brass}" stroke-width="3" fill="none"/>
      <path d="M22 19Q37 15 57 18Q47 23 23 22Z" fill="${ink}"/>
      <path d="M35 10L40 8 45 10 44 15 40 18 36 15Z" fill="${brass}" stroke="${ink}" stroke-width="1.1"/>
      <path d="M38 12H42L40 15Z" fill="#8f4427"/>
      <path d="M27 24L36 23 34 27H30ZM43 23H52L49 27H45Z" fill="${cream}"/>
      <path d="M33 24V26M48 24V26" stroke="${ink}" stroke-width="3"/>
      <path d="M39 29C48 25 51 37 58 26Q57 39 39 34Q22 40 20 27C27 36 30 25 39 29Z"
        fill="${cream}" stroke="${ink}" stroke-width="1.7"/>
      <path d="M35 28Q39 23 43 28Q40 32 35 28Z" fill="#e98754"/>
      <path d="M47 48L55 38 61 44 52 52Z" fill="${steel}" stroke="${ink}" stroke-width="2"/>
      <path d="M45 47Q47 43 50 45L54 49Q54 54 48 53Z" fill="${cream}" stroke="${ink}" stroke-width="1.5"/>
      ${glow('alarm',58,40,17)}
      <circle cx="58" cy="40" r="6.8" fill="#941f36" stroke="${brass}" stroke-width="1.8"/>
      <circle cx="58" cy="40" r="5" fill="#ff3733"/><circle cx="57" cy="39" r="2.7" fill="#fff5c3"/>`;
  }

  function burglar(echo) {
    const edge = echo ? '#a2ffeb' : cream, dark = echo ? '#07586a' : '#090e20';
    const light = echo ? '#38ddce' : '#354360', scarf = echo ? mint : '#f03932';
    return `
      <path d="M34 46L26 55 22 55Q19 58 22 61L32 62 39 54 46 62H59Q59 58 53 56L48 46Z"
        fill="${dark}" stroke="${edge}" stroke-width="2"/>
      <path d="M28 55L35 48 39 49 32 56ZM44 52L48 51 51 57H48Z" fill="${light}"/>
      <path d="M24 58L29 59M52 59H56" stroke="${edge}" stroke-width="1.5"/>
      <path d="M35 32L26 36 20 46 24 51 32 45 29 51 40 49 51 52 50 44 58 49 62 44 54 34Z"
        fill="${dark}" stroke="${edge}" stroke-width="2"/>
      <path d="M30 37L24 45 29 43 36 38 34 46 41 46 39 37ZM51 37L56 44 59 44 54 38Z" fill="${light}"/>
      <path d="M23 44L28 47M33 46L49 47M54 46L58 42" stroke="${edge}" stroke-width="2.5"/>
      <path d="M38 44H45V49H38Z" fill="${echo ? edge : brass}" stroke="${dark}"/>
      <path d="M32 36Q24 35 16 44L24 43 23 48Q26 40 36 39Z"
        fill="${echo ? '#169ba4' : '#bd2141'}" stroke="${edge}" stroke-width="1.3"/>
      <path d="M39 34C31 33 29 24 16 25L21 31 16 36Q23 33 31 39L39 38Z"
        fill="${scarf}" stroke="${edge}" stroke-width="1.6"/>
      <path d="M20 28Q27 27 32 35L25 31Z" fill="${echo ? '#fff' : '#ff9554'}"/>
      <path d="M17 35Q24 31 34 37L31 40Z" fill="${echo ? '#169ba4' : '#a51f40'}"/>
      <g transform="translate(-4 0)">
        <path d="M25 22L26 6 36 12Q43 9 48 12L54 5 58 23Q59 35 43 37Q25 36 25 22Z"
          fill="${dark}" stroke="${edge}" stroke-width="2.2"/>
        <path d="M28 10L34 15 29 17ZM50 14L53 10 55 17ZM28 22Q32 10 50 14L54 17 38 17Z" fill="${light}"/>
        <path d="M28 25L35 29 42 30 56 27 51 33 42 35 33 32Z" fill="${light}"/>
        <path d="M29 20Q36 20 41 24Q36 31 31 26ZM45 24Q50 20 56 20L55 26Q49 30 45 24Z" fill="${edge}"/>
        <path d="M36 23V26M52 23V26" stroke="${dark}" stroke-width="2.7"/>
        <path d="M41 30Q45 32 48 29L45 33Z" fill="${edge}"/>
      </g>
      <path d="M31 33Q43 38 54 33L52 39Q39 43 31 38Z" fill="${scarf}" stroke="${dark}" stroke-width="1.3"/>
      <path d="M31 33L38 35 35 40 30 38Z" fill="${scarf}" stroke="${echo ? edge : '#ff9960'}"/>
      <path d="M38 37Q45 39 52 35" fill="none" stroke="${echo ? edge : '#ff9561'}" stroke-width="1.5"/>`;
  }

  function actor(kind, carry) {
    const echo = kind === 'echo';
    return `<g transform="translate(0 -1)" stroke-linejoin="round" stroke-linecap="round" opacity="${echo ? .76 : 1}">
      ${shadow(26,59)}
      ${echo ? glow('aura',40,35,31,34) : ''}
      ${kind === 'guard' ? porter() : burglar(echo)}
      ${carry ? `${glow('sun',51,44,17)}${use('bird','translate(27 28) scale(.56)')}
        <path d="M43 48Q50 53 56 46L60 48Q56 56 44 53Z" fill="${ink}" stroke="${cream}" stroke-width="1.6"/>
        ${sparkle(58,35,.6)}` : ''}
    </g>`;
  }
  window.TrialPieces = {defs, prop, actor};
})();

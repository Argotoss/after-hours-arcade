(function () {
  'use strict';

  // All paint servers belong to this particular vessel. The miniature and
  // the fleet portrait can therefore share a document at different scales.
  function ship(type, prefix) {
    const id = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '_') + '-fleet-';
    const cutter = type !== 'brig' && type !== 'galleon' && type !== 'rival';
    const gold = type === 'galleon';
    const rival = type === 'rival';
    const ink = '#163f40';
    const trim = gold ? '#efb743' : rival ? '#d99c50' : cutter ? '#e15b2e' : '#18827e';
    const banner = rival ? '#aa2830' : gold ? '#d68b19' : cutter ? '#f05228' : '#087775';
    const cloth = rival ? ['#ec7550', '#be3831', '#861f2b'] : ['#fffdf0', '#fff1c9', '#dab681'];
    const timber = gold ? ['#ca7932', '#904723', '#4c3021'] : rival ? ['#664643', '#302e37', '#182f36'] : ['#aa6039', '#7a452a', '#402d26'];
    const paint = name => 'url(#' + id + name + ')';
    const gradient = (name, colors, direction) =>
      `<linearGradient id="${id + name}" ${direction || 'x1="0%" y1="0%" x2="95%" y2="45%"'}>
        ${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}
      </linearGradient>`;

    function mast(x, y, base) {
      return `<path d="M${x} ${y}L${x + 2.4} ${base}" stroke-width="3.9"/>
        <path d="M${x - .35} ${y}L${x + 2} ${base}" stroke="#c57e42" stroke-width="1.7"/>
        <circle cx="${x}" cy="${y}" r="1.65" fill="#f3bd56" stroke-width="1"/>`;
    }
    function pennant(x, y, length) {
      return `<g transform="translate(${x} ${y}) scale(${length / 50} 1)">
        <path d="M0 0C-13-3-18 6-29 3Q-43 0-51 8L-39 6 -44 11C-27 4-24 16-11 9Q-5 6 0 7Z" fill="${banner}" stroke-width="1.25"/>
        <path d="M-2 2Q-8 1-15 5T-30 5" fill="none" stroke="#ffda88" stroke-width="1.15"/>
      </g>`;
    }
    function shrouds(x, y, base, spread) {
      let rope = '';
      for (let i = 0; i <= 4; i++) {
        rope += `M${x} ${y}L${x - spread + (spread + 3) * i / 4} ${base}`;
      }
      for (let i = 1; i < 10; i++) {
        const t = i / 10;
        rope += `M${x - spread * t} ${y + (base - y) * t}h${(spread + 3) * t}`;
      }
      return `<path d="${rope}" stroke-width=".76" opacity=".86"/>`;
    }
    function square(x, y, w, h, accented) {
      const left = -w * .5;
      const right = w * .5;
      const bottom = h - .8;
      return `<g transform="translate(${x} ${y}) rotate(-5)">
        <path d="M${left - 3} 0H${right + 3}" stroke-width="3.4"/>
        <path d="M${left - 3} -.4H${right + 3}" stroke="#d38b4e" stroke-width="1.35"/>
        <path d="M${left} 0Q0 1.8 ${right} 0 Q${right + 7} ${h * .52} ${right + 2} ${bottom}
          Q1 ${h - 5.3} ${left - 3} ${h + 1}Q${left + 3.2} ${h * .5} ${left} 0Z" fill="${paint('cloth')}" stroke-width="1.5"/>
        <path d="M${left + 1} 1.1 Q${left + 4} ${h * .64} ${left - 1} ${h - .45}
          Q2 ${h - 6.2} ${right + 1} ${h - 2}Q1 ${h - 11} ${left + 3} ${h - 4.5} Q${left + 6} ${h * .45} ${left + 1} 1.1Z"
          stroke="none" fill="${rival ? '#621f27' : '#ad794e'}" opacity=".36"/>
        <path d="${[-.28,-.06,.16,.35].map(f => `M${f * w} 1.1q4.8 ${h * .44} ${f * 5 + .5} ${h - 4}`).join('')}"
          stroke="${rival ? '#ffb56f' : '#916443'}" opacity=".48" stroke-width=".65"/>
        ${accented ? `<path d="M${left + 1} 1 Q0 3 ${right - .2} .9l1.2 3.4Q1 5.8 ${left + 1.5} 4Z" fill="${trim}" stroke="none"/>` : ''}
      </g>`;
    }
    function jib(x, y, end, bottom) {
      const w = end - x;
      const h = bottom - y;
      return `<g transform="translate(${x} ${y})">
        <path d="M0 0Q${w * .54} ${h * .63} ${w} ${h - 4}Q${w * .61} ${h - 7} 3 ${h + 1}Q10 ${h * .52} 0 0Z" fill="${paint('cloth')}" stroke-width="1.5"/>
        <path d="M3 9Q${w * .43} ${h * .71} ${w - 8} ${h - 7}M6 ${h - 2}Q${w * .54} ${h - 9} ${w - 5} ${h - 5}"
          stroke="${rival ? '#fdb56a' : '#b17d54'}" stroke-width=".87"/>
      </g>`;
    }

    const masts = cutter ? [[72,10,95]] : gold ? [[40,27,90],[78,7,92],[114,23,89]] : [[60,10,92],[106,25,92]];
    const rig = masts.map(([x, y, base]) => mast(x, y, base) + shrouds(x + 1, y + 22, base, gold ? 14 : 18)).join('');
    const stays = cutter ? 'M15 88L72 15 150 74M30 90L72 24 126 86M73 40L135 88' :
      gold ? 'M13 78L40 30 78 11 114 28 152 77M18 82L78 15 127 89M48 88L114 31 139 83M50 90L78 22' :
        'M12 86L60 15 106 29 151 76M25 87L60 24 119 92M63 93L106 31 138 84';
    const canvas = cutter ? `
        <path d="M20 42L72 21M11 83L75 86" stroke-width="3.3"/>
        <path d="M20 42L72 21M11 83L75 86" stroke="#cd8246" stroke-width="1.35"/>
        <path d="M22 42L70 22Q78 48 71 85Q42 77 13 83Q28 64 22 42Z" fill="${paint('cloth')}" stroke-width="1.9"/>
        <path d="M23 43Q29 62 16 81Q38 76 69 83 Q49 74 23 77Q32 61 23 43Z" fill="#d0a471" opacity=".6" stroke="none"/>
        <path d="M33 39Q38 57 30 77M45 34Q50 55 44 77M56 29Q63 52 57 79M66 26Q71 50 68 81M18 79Q37 74 69 81" stroke="#a57c50" stroke-width=".85" opacity=".7"/>
        <path d="M24 43L69 25" stroke="#fef9dd" stroke-width="2.1"/>
        <path d="M51 46l2.4 8.3 7.6 2.1-7.5 2-2.5 8.4-2.4-8.4-7.7-2 7.6-2.1Z" fill="${trim}" stroke="none"/>
        ${jib(78, 24, 126, 84)}${jib(103, 42, 145, 78)}
      ` : gold ? `
        <path d="M10 56L42 37 40 77 18 68Z" fill="${paint('cloth')}" stroke-width="1.5"/>
        <path d="M9 55L45 35" stroke-width="2.3"/>
        ${jib(116,34,150,80)}
        ${square(111,36,26,18,true)}${square(110,55,34,24,false)}
        ${square(76,17,27,14,false)}${square(75,32,39,20,true)}${square(73,53,48,29,false)}
        <path d="M72 56l3 7 8 2-8 3-3 8-3-8-8-3 8-2Z" fill="#ca8732" stroke="#925124" stroke-width=".9"/>
        <circle cx="72" cy="65" r="3" fill="#ffda6d" stroke="#a16220" stroke-width=".7"/>
        ${square(34,48,26,21,true)}
      ` : `
        ${jib(109, 34, 148, 80)}
        ${square(102,36,29,18,true)}${square(102,55,38,25,false)}
        <path d="M14 50L55 29 54 81Q33 74 10 79Q21 64 14 50Z" fill="${paint('cloth')}" stroke-width="1.7"/>
        <path d="M12 50L57 27" stroke-width="2.6"/>
        <path d="M18 50L50 34M21 47Q28 64 21 75M34 41Q38 56 34 74" stroke="${rival ? '#ed8057' : '#ac8059'}" stroke-width=".8"/>
        ${square(61,22,32,22,true)}${square(60,46,46,34,false)}
        ${rival ? '<path d="M60 52l4 7 9 2-8 5-2 8-5-7-10-1 7-6-1-8 6 4Z" fill="#ffe0a2" stroke="#882933" stroke-width=".8"/>' :
          '<path d="M61 52v19m-4-14h8m-14 6q8 17 20 0l-4 1m-16-1l4 1" stroke="#197974" stroke-width="2.1"/><circle cx="61" cy="53" r="2" fill="#fff5d5" stroke="#197974" stroke-width="1.6"/>'}
      `;

    const cabin = gold
      ? 'M15 89L12 67H39L42 77H52L54 89Z'
      : cutter ? 'M24 93L23 84H43L50 92Z' : 'M17 91L14 76H40L46 88Z';
    const hull = gold ? 'M10 80Q71 97 119 85L143 79Q131 102 114 111Q78 118 36 109L19 99Z' :
      cutter ? 'M16 86Q69 99 118 86L143 79Q127 102 109 109Q76 115 38 107Q27 103 16 86Z' :
        'M12 82Q74 97 120 86L144 79Q131 102 111 110Q77 117 35 108Q20 100 12 82Z';
    const cabinWindows = Array.from({length: cutter ? 3 : 4}, (_, i) =>
      `<rect x="${(cutter ? 27 : 18) + 5.1 * i}" y="${gold ? 70 : cutter ? 86 : 79}" width="3.5" height="${gold ? 6 : 4}" rx=".7" fill="#ffdc82" stroke-width="1.1"/>`).join('');
    const ports = Array.from({length: cutter ? 5 : 8}, (_, i) => {
      const x = 40 + i * (cutter ? 16 : 10.4);
      const y = 100.5 - (x - 76) * (x - 76) / 355;
      return `<circle cx="${x}" cy="${y}" r="${cutter ? 1.45 : 1.95}" fill="#193635" stroke="#dfa759" stroke-width=".84"/>`;
    }).join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 128" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        ${gradient('cloth', cloth)}
        ${gradient('wood', timber, 'x1="0%" y1="0%" x2="0%" y2="100%"')}
      </defs>
      <ellipse cx="76" cy="112" rx="60" ry="6.8" fill="#175756" stroke="none" opacity=".3"/>
      <path d="M7 111q16-5 28 0t21 1m-28 6q13-2 24-.7t23-.2m9 2q20-4 33-2m4-7 26-4" stroke="#174f50" opacity=".8" stroke-width="1.5"/>
      <path d="${stays}" stroke-width="1.15"/>
      ${rig}
      <path d="M109 91L153 74" stroke-width="4"/><path d="M109 90L153 73.5" stroke="#b37a48" stroke-width="1.8"/>
      <path d="M152 75L126 95" stroke-width="1.1"/>
      ${canvas}
      ${masts.map(([x,y]) => pennant(x,y+1,cutter ? 55 : y < 15 ? 40 : 22)).join('')}
      <path d="${cabin}" fill="${paint('wood')}" stroke-width="1.8"/>
      ${cabinWindows}
      ${gold ? '<path d="M11 67H40M14 79H50M16 82H43M124 85V77H135L137 82" stroke="#f4b740" stroke-width="2.5"/><path d="M17 66V59H33V66M23 60V66M29 60V66" stroke-width="1.5"/>' : ''}
      <path d="${hull}" fill="${paint('wood')}" stroke-width="2.3"/>
      <path d="M${gold ? '15 84' : cutter ? '21 89' : '16 85'}Q75 101 137 84L132 90Q78 104 25 95Z" fill="${trim}" stroke-width="1.3"/>
      <path d="M${gold ? '12 81' : cutter ? '17 86' : '13 82'}Q78 100 143 79" stroke="#ffd681" stroke-width="2.1"/>
      <path d="M31 101Q79 115 123 99M40 106Q77 114 107 108" stroke="#d5914e" opacity=".83" stroke-width="1"/>
      ${ports}
      <path d="M111 106q12-7 17-11l7-1-2 6 6 1-4 6q-8-2-12 3l-10 2-18-1 12-1Z" stroke="#246967" fill="#fff8d8" stroke-width="1.2"/>
      <path d="M8 107q15-2 22 2t20 2q13 4 25 2m4 1q14-3 21-1t22-1m16-9 10-3m-127 15 13-1m20 6 27-1m12-2 12 .2" stroke="#f7f4d5" stroke-width="1.85"/>
    </svg>`;
  }

  window.SilkFleet = { ship };
}());

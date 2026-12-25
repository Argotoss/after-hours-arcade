'use strict';

const Art = (() => {
  const icons = {
    eye: `<g transform="translate(24 24)">${Array.from({length:24},(_,i) => `<path transform="rotate(${i*15})" d="M0 -15 0 -${i%3 ? i%2 ? 18 : 20 : 23}"/>`).join('')}
      <circle r="13.8" stroke-width=".8"/><path d="M-19 0Q0 -18 19 0Q0 18 -19 0Z" fill="#16383a"/>
      <path d="M-17 0Q0 -15 17 0Q0 15 -17 0Z" fill="currentColor"/><circle r="7" fill="#1c4241" stroke="#1c4241"/><circle r="4.3" stroke-width="1"/><circle r="1.7" fill="currentColor"/><circle cx="2.8" cy="-2.5" r="1.3" stroke="none" fill="#fff5c3"/></g>`,
    book:'<path d="M12 6C9 3 6 3.5 2 3.5v15q6-1 10 2 4-3 10-2v-15C18 3.5 15 3 12 6Zm0 0v14M5 8l4 1M5 11l4 1M19 8l-4 1M19 11l-4 1"/>',
    restart:'<path d="M4.6 8a8.6 8.6 0 1 1-1 7M4.6 2.8v5.5H10" stroke-width="1.9"/>',
    quill:'<path d="M4 20C7 16 13 8 19 4M6.5 16C5 9 10 4 22 2c-2 7-3 8-7 9h2q-2 4-10.5 5ZM2 22h17"/>',
    temple:'<path d="m1 9 11-7 11 7H1Zm1 2h20M4 12v7m5-7v7m6-7v7m5-7v7M2 19h20M1 22h22"/><circle cx="12" cy="6.1" r=".75" fill="currentColor"/>',
    spark:'<path d="M12 1c1 9 2 10 11 11-9 1-10 2-11 11C11 14 10 13 1 12 10 11 11 10 12 1Z" fill="currentColor" stroke="none"/><path d="M6 6l12 12M6 18 18 6" stroke-width="1"/>',
    union:'<circle cx="8.5" cy="12" r="6.9"/><circle cx="15.5" cy="12" r="6.9"/><path d="M12 6q6 6 0 12-6-6 0-12Z" fill="currentColor" stroke="none"/>',
    myth:'<path d="m12 1 2 7 6-4-4 6 7 2-7 2 4 6-6-4-2 7-2-7-6 4 4-6-7-2 7-2-4-6 6 4Z"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    right:'<path d="m9 5 7 7-7 7" stroke-width="2"/>',
    down:'<path d="m5 9 7 7 7-7" stroke-width="2"/>',
    close:'<path d="M5 5l14 14m0-14L5 19" stroke-width="2"/>',
    tick:'<path d="m4 12 5 5L20 6" stroke-width="2.8"/>'
  };
  function icon(id) {
    const n = id === 'eye' ? 48 : 24;
    return `<svg viewBox="0 0 ${n} ${n}" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
  }
  const twin = body => body + '<g transform="translate(100 0) scale(-1 1)">' + body + '</g>';
  const star = (x,y,r,color='#b98434') => `<path transform="translate(${x} ${y}) scale(${r/5})" stroke="none" fill="${color}" d="M0-6Q.6-.6 5 0Q.6.6 0 6Q-.6.6-5 0Q-.6-.6 0-6"/>`;
  const rays = (n,body) => Array.from({length:n},(_,i) => `<g transform="rotate(${i*360/n} 50 50)">${body}</g>`).join('');
  const art = [
    // Solar disc and alternating etched tongues of fire.
    `<g stroke="#793b21">
      ${rays(12,'<path d="M44 26Q50 19 50 4Q51 19 56 26" fill="#eaa134"/><path d="M52 24Q52 19 50 9" stroke-width=".8"/><path d="M53 26C63 20 53 15 61 10 58 16 68 20 61 29Z" fill="#d6702c" stroke-width="1.3"/>')}
      <circle cx="50" cy="50" r="26.8" fill="#e19129"/>
      <circle cx="50" cy="50" r="24" fill="#ffcf54" stroke-width="1"/>
      <path d="M54 26Q74 37 69 55 64 74 40 71A24 24 0 0 0 54 26" stroke="none" fill="#e7a036"/>
      ${twin('<path d="M31 44Q37 37 46 43M32 46Q39 42 45 47Q39 53 32 46" fill="#fff0b3" stroke-width="1.5"/><circle cx="39" cy="47" r="2.3" fill="#60311f" stroke="none"/><ellipse cx="36" cy="54" rx="4" ry="3" fill="#df752f" stroke="none"/><path d="M29 52l2 5m0-6 2 5m1-24-2 3" stroke-width=".8"/>')}
      <path d="M48 44l-2 11q4 2 7 0M43 60q7 4 14 0m-9 4h4" stroke-width="1.6"/>
    </g>`,
    // Breaking wave.
    `<g stroke="#193e4b">
      ${star(20,29,6)}${star(33,16,3)}${star(79,20,4)}
      <path d="M5 69C27 61 23 25 52 22 69 19 83 28 81 43 70 30 55 43 58 54Q61 71 94 68L83 79Q61 95 36 85L15 79Z" fill="#267485"/>
      <path d="M4 73C35 62 22 31 51 24Q32 37 36 58Q41 81 75 82C50 94 23 82 4 73Z" fill="#49a49e"/>
      <path d="M18 77C45 70 25 41 55 30 44 38 42 54 51 65 61 78 81 80 94 71Q77 93 47 80L29 78Z" fill="#175369"/>
      <path d="M5 69C29 55 24 20 51 19 72 14 86 31 82 42Q79 47 76 41Q73 35 71 40Q69 44 66 40Q62 37 63 44 61 47 56 45 54 49 57 54 49 54 48 48 48 39 61 31 54 29 45 34L47 28Q36 30 35 39L31 37 25 50 22 48Q16 68 5 69Z" fill="#ffedc1" stroke-width="1.5"/>
      <path d="M4 69q7 2 14-4l-2 8q18-2 25 3 12 5 26 3l-5-4q21 1 31-10l-1 8q-8 9-25 12l5-4q-5 5-23 4Q14 79 4 69Z" fill="#faeac4"/>
      <g stroke="#d6e8cd" stroke-width="1.3"><path d="M15 66Q25 57 33 42M26 66Q32 61 33 52M36 67Q37 63 36 57M43 57Q45 67 55 72M52 54Q57 69 76 70M57 64l6 5"/></g>
      <g fill="#ffedc1" stroke-width="1.3"><circle cx="72" cy="50" r="3"/><circle cx="84" cy="54" r="2"/><circle cx="89" cy="38" r="2.7"/><circle cx="36" cy="21" r="2.4"/><circle cx="65" cy="13" r="1.7"/></g>
    </g>`,
    // An emperor moth.
    `<g stroke="#352d27">
      ${star(50,14,5)}${star(15,67,4)}${star(85,67,4)}
      ${twin(`
      <path d="M48 38Q46 21 32 14M45 29 40 27M42 25 37 23M45 24 43 19M39 20 36 15" stroke-width="1.6"/>
      <path d="M49 49Q17 44 20 69Q18 79 28 81L27 90Q34 89 37 79 47 76 49 49" fill="#c78336"/>
      <path d="M45 53Q22 48 23 66Q26 77 34 74Q44 70 45 53" fill="#204b4a"/>
      <path d="M43 53Q29 62 30 80M28 52Q15 59 23 76" stroke="#fae0a2" stroke-width="1.5"/>
      <circle cx="34" cy="63" r="5.6" fill="#daaa58"/><circle cx="34" cy="63" r="2.4" fill="#273c3c" stroke="none"/>
      <path d="M48 44C37 31 16 21 4 23Q5 40 13 46L9 48Q20 64 46 53Z" fill="#255458"/>
      <path d="M46 45Q23 27 9 27Q17 51 44 51Z" fill="#68a399"/>
      <path d="M7 25Q18 32 23 41L18 42Q20 51 32 56Q16 55 12 48L16 46Q7 38 7 25Z" fill="#dfa956" stroke-width="1.5"/>
      <path d="M23 32 43 48 17 36M14 48 39 54" stroke-width="1.1"/>
      <path d="M39 45Q36 36 26 38Q28 48 39 45Z" fill="#ffe5a0"/><circle cx="32.5" cy="42" r="2.2" fill="#303530" stroke="none"/>`)}
      <path d="M50 76Q43 69 45 42 42 33 50 32 58 33 55 42 57 69 50 76" fill="#473529"/>
      <path d="M46 44h8m-8 6h8m-8 6h8m-7 6h6m-5 6h4" stroke="#eaba69" stroke-width="1.7"/>
    </g>`,
    // A moon in profile.
    `<g stroke="#263846">
      <circle cx="50" cy="50" r="37" fill="#344b64"/>
      <path d="M62 15C40 20 42 38 55 49Q56 52 49 53L53 57 49 59C51 71 71 73 83 64A37 37 0 1 1 62 15Z" fill="#f3ce78"/>
      <path d="M42 15Q13 30 21 56 30 81 57 82L69 81A37 37 0 0 1 42 15Z" fill="#d69e4d" stroke-width="1"/>
      <path d="M30 38Q36 32 43 36M33 40Q38 46 45 40M30 43l4-2m0 4 3-2M45 57l7 1M31 27l-5 6m5-1-3 5M24 50q0 12 8 20M28 53l2 7M36 69l6 5" stroke-width="1.4"/>
      <circle cx="37" cy="50" r="4" fill="#dc8b50" stroke="none"/>
      ${star(66,36,9,'#ffde8a')}${star(76,51,4,'#fff0c1')}${star(62,59,3,'#fff0c1')}${star(12,21,5)}${star(87,74,5)}
      <g stroke="#e8c588" stroke-width="2.7"><path d="M56 30h.1M72 26h.1M78 40h.1M64 49h.1M70 62h.1"/></g>
    </g>`,
    // Stag with oak-brown tines.
    `<g stroke="#522f22">
      ${star(50,19,7)}${star(11,38,3)}${star(89,38,3)}
      ${twin(`<path d="M42 48C29 28 8 45 11 14Q13 32 28 31 18 22 23 6Q23 27 39 33 33 25 37 17Q37 32 47 41Z" fill="#bb7d39"/>
        <path d="M27 29Q15 23 17 17M39 32Q28 23 31 11M44 35Q40 30 43 25" stroke-width="1.4"/>
        <path d="M38 52Q29 39 12 44Q17 58 34 59" fill="#ab582e"/>
        <path d="M17 47Q26 47 34 54Q22 54 17 47" fill="#f2bc7c" stroke-width="1.1"/>`)}
      <path d="M31 53Q34 40 50 39Q66 40 69 53L63 70 58 77 56 87Q50 94 44 87L42 77 37 70Z" fill="#bd6634"/>
      ${twin(`<path d="M32 55Q43 52 46 67L45 80 37 68Z" fill="#e8ac63" stroke-width="1.3"/><path d="M34 57Q40 55 43 64Q37 64 34 57" fill="#341e15" stroke-width="1.3"/><path d="M39 47Q43 47 46 53M42 49l3 1M42 65l3 9" stroke-width="1.3"/>`)}
      <path d="M50 44 53 49 50 64 47 49Z" fill="#ffe2a1" stroke-width="1"/>
      <path d="M44 76Q50 72 56 76Q61 89 50 90Q39 89 44 76Z" fill="#f6ce8e"/>
      <path d="M44 78Q50 75 56 78L50 84Z" fill="#442c24"/><path d="M50 83v5"/>
    </g>`,
    // Votive fire.
    `<g stroke="#873820">
      ${star(21,29,6)}${star(84,46,5)}${star(70,13,4)}
      <path d="M53 90C30 90 12 74 22 52L29 36Q30 46 35 47C31 23 59 25 46 5Q74 21 60 43Q71 39 72 26C74 44 90 54 78 75Q69 90 53 90" fill="#cf4e24"/>
      <path d="M51 88Q27 85 28 59L35 65C39 52 53 47 51 29Q61 43 54 60Q64 56 69 46C82 72 65 88 51 88" fill="#ee9227"/>
      <path d="M49 87Q35 83 40 68L45 72Q53 67 51 55Q61 62 58 73L65 67Q66 85 49 87Z" fill="#ffd65d" stroke-width="1.4"/>
      <path d="M50 86Q44 81 51 74Q56 83 50 86Z" fill="#fff5c4" stroke="none"/>
      <path d="M16 62Q9 55 16 46Q15 55 16 62ZM37 24Q30 20 37 11Q36 17 37 24ZM84 75Q90 70 89 61Q94 69 84 75Z" fill="#d95529" stroke-width="1.4"/>
      <path d="M23 58q-3 12 7 20M26 63l2 9M68 76q5-6 4-13M41 39l7-9" stroke-width="1.2"/>
    </g>`
  ];
  function motif(n) {
    return `<svg class="motif" viewBox="0 0 100 100" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[n]}</svg>`;
  }
  function seal(key) {
    if (!key) return '<span class="seal silent">' + icon('temple') + '</span>';
    return '<span class="seal">' + Pantheon.members(key).map(motif).join('') + '</span>';
  }
  return {icon, motif, seal};
})();

/* A little cut-paper theatre, built once. All movement is driven by the roll. */
(() => {
  'use strict';
  const stage = document.getElementById('theatre');
  let seed = 8917;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repeat = (size, fn) => Array.from({length: size}, (_, i) => fn(i)).join('');
  const stars = repeat(102, i => {
    const x = Math.round(random() * 1200);
    const y = Math.round(random() * 129);
    const r = random() * .96 + .46;
    return i % 9
      ? '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" opacity="' + (.3 + random() * .68) + '"/>'
      : '<use href="#star" transform="translate(' + x + ' ' + y + ') scale(' + r + ')"/>';
  });

  function forest(count, offset, width, base, size) {
    return repeat(count, i => {
      const x = offset + i / count * width;
      const y = base + Math.sin(x / 52) * 9 + random() * 13;
      const s = size * (.43 + random() * .78);
      return '<use href="#fir" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"/>';
    });
  }

  function homes(offset, count, rise, height) {
    return repeat(count, i => {
      const x = offset + i * 27;
      const y = height + i * rise + Math.floor(random() * 14);
      const s = .62 + random() * .53;
      return '<use href="#house" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"/>';
    });
  }

  const lamps = repeat(16, i => {
    const x = 340 + i * (520 / 15);
    const y = 163 + 37 * (1 - Math.pow((i - 7.5) / 7.5, 2));
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 -1V6" stroke="#141e2e" stroke-width="1.7"/>' +
      '<g class="lamp"><circle cy="8" r="13" fill="url(#glow)"/><path d="M-3 6 0 4 3 6 2 11H-2Z" fill="#ffda88"/>' +
      '<path d="M-4 6 0 3 4 6ZM-3 11H3L0 13Z" fill="#7a3d2c"/></g></g>';
  });

  stage.innerHTML = `
  <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop class="zenith" stop-color="#213552"/>
        <stop offset=".45" class="middle" stop-color="#876788"/>
        <stop offset=".78" class="horizon" stop-color="#efa278"/>
        <stop offset="1" stop-color="#ffd38d"/>
      </linearGradient>
      <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#ffdc96" stop-opacity="0"/>
        <stop offset=".8" stop-color="#efa077" stop-opacity=".45"/><stop offset="1" stop-color="#fac78e" stop-opacity=".8"/></linearGradient>
      <linearGradient id="ridge" x2=".2" y2="1"><stop stop-color="#453857"/><stop offset="1" stop-color="#846171"/></linearGradient>
      <linearGradient id="valley" x2="0" y2="1"><stop stop-color="#284852"/><stop offset="1" stop-color="#142b38"/></linearGradient>
      <linearGradient id="moon" x2=".25" y2="1"><stop stop-color="#fff5c3"/><stop offset=".73" stop-color="#ffdfa1"/><stop offset="1" stop-color="#eea273"/></linearGradient>
      <linearGradient id="velvet" x2=".5" y2="1"><stop stop-color="#397a76"/><stop offset=".53" stop-color="#245151"/><stop offset="1" stop-color="#102633"/></linearGradient>
      <linearGradient id="amber" x2=".25" y2="1"><stop stop-color="#fff2b0"/><stop offset=".48" stop-color="#faca72"/><stop offset="1" stop-color="#c16436"/></linearGradient>
      <linearGradient id="tower" x2="1" y2="0"><stop stop-color="#33414c"/><stop offset=".62" stop-color="#653d43"/><stop offset=".65" stop-color="#a7644f"/><stop offset="1" stop-color="#d08253"/></linearGradient>
      <radialGradient id="halo"><stop stop-color="#ffdd91" stop-opacity=".8"/><stop offset=".5" stop-color="#ffbf7c" stop-opacity=".27"/><stop offset="1" stop-color="#f4a173" stop-opacity="0"/></radialGradient>
      <radialGradient id="glow"><stop stop-color="#fff4b0"/><stop offset=".2" stop-color="#ffbd58" stop-opacity=".7"/><stop offset=".65" stop-color="#ff7a28" stop-opacity=".23"/><stop offset="1" stop-color="#ff6239" stop-opacity="0"/></radialGradient>
      <radialGradient id="vignette" r=".65"><stop offset=".4" stop-color="#1b1833" stop-opacity="0"/><stop offset="1" stop-color="#101525" stop-opacity=".48"/></radialGradient>
      <g id="star"><path fill="#fff1b7" d="M0-5Q.65-.8 4 0 .65.6 0 5-.6.7-4 0-.6-.6 0-5"/></g>
      <g id="fir">
        <path d="M0-66-6-44-2-45-11-31-5-33-15-17-8-20-19-3-3-7-2 2H2L3-6 18-3 9-17 14-16 5-33 10-30 3-46 6-43Z"/>
        <path d="M0-64 4-45 2-47 8-33 3-36 11-20 5-22 14-8 1-13Z" fill="#89b09a" opacity=".1"/>
      </g>
      <g id="house">
        <path fill="#623f44" d="M-15 0V-21L-3-37 12-24V0Z"/>
        <path fill="#995449" d="M-3-36 11-22V0H-3Z"/>
        <path fill="#263741" d="M-20-22-6-40H4L18-20 11-22-3-35-14-20Z"/>
        <path fill="#2c3441" d="M7-31V-42H11V-26M-15-4H13V0H-15"/>
        <path fill="#ffc16c" d="M-10-19h4v6h-4zM1-19h5v6H1zm0 10h4v5H1zM-5-27h4v4h-4z"/>
        <path fill="#e3935b" d="M-18-22-6-38 4-39-5-40Z"/>
      </g>
      <g id="belfry">
        <path d="M-21 0-15-67 0-76 16-67 22 0Z" fill="url(#tower)"/>
        <path fill="#232d3b" d="M-18-67H17V-74H-18ZM-13-72V-94H-17V-72M13-72V-94H17V-72"/>
        <path d="M-11-75V-91Q0-102 11-91V-75Z" fill="#ffca70"/>
        <circle cy="-85" r="22" fill="url(#glow)"/>
        <path fill="#432f3c" d="M-1-96H1V-74H-1ZM-17-85H17V-83H-17Z"/>
        <path d="M-24-93Q-7-102 0-128 8-102 24-93Z" fill="#192d3a"/>
        <path d="M0-126Q7-103 22-94H8Z" fill="#517978"/>
        <path d="M0-124V-144M-22-92H24M-23-73H23" fill="none" stroke="#df9256" stroke-width="2"/>
        <path d="M1-144Q12-149 26-141 16-141 20-135 12-141 1-137Z" fill="#e5774f"/>
        <circle cy="-128" r="3" fill="#e8aa66"/>
        <path fill="#1b2b37" d="M-13-51Q-9-59-5-51V-39H-13ZM1-50Q5-58 9-50V-39H1Z"/>
        <path fill="#ffc569" d="M-12-47H-7V-40H-12M3-46H8V-40H3"/>
        <path d="M-23-33H23L18-29H-19Z" fill="#2c3941"/>
      </g>
      <g id="wing" stroke-linejoin="round" stroke-linecap="round">
        <!-- Upper quill, scalloped hindwing and their fine brass veins. -->
        <path d="M-5 2C-34-4-70 13-84 34Q-73 34-65 32L-72 49Q-58 41-53 40L-58 55Q-46 53-36 41L-35 47Q-18 44-5 21Z" fill="#112930" stroke="#412835" stroke-width="4"/>
        <path d="M-6 6Q-53 5-77 31L-60 28-66 44-48 35-52 50Q-43 46-32 31L-32 42Q-14 40-6 19Z" fill="url(#amber)" stroke="#ffed9f" stroke-width="1.6"/>
        <path d="M-7 11Q-30 11-67 29L-50 26-55 35-41 30-45 40-26 26-27 35Q-8 25-7 11" fill="url(#velvet)"/>
        <path d="M-4-3C-26-35-73-67-116-60Q-125-59-118-50L-104-32Q-108-28-102-24L-92-18Q-96-13-87-9L-76-5Q-78 2-63 7C-39 17-17 14-4 7Z" fill="#153041" stroke="#432e35" stroke-width="4"/>
        <path d="M-7-2Q-53-57-114-57L-99-31-91-28-95-25-81-18-86-15-66-8-69-5Q-47 12-5 7Z" fill="url(#amber)" stroke="#ffe0a2" stroke-width="1.5"/>
        <path d="M-8 1Q-61-48-104-53L-91-35-83-33-85-27-70-21-71-17-54-11-54-6Q-28 8-7 6Z" fill="url(#velvet)"/>
        <path d="M-9 4Q-64-17-105-53M-64-26Q-49-25-29-12M-54-8Q-45-7-44-15M-38-1Q-32-3-31-9M-34 7Q-18 5-10 4M-16 12-54 32M-16 12-31 34" stroke="#fac478" stroke-width="1.25" fill="none"/>
        <ellipse cx="-63" cy="-27" rx="14" ry="10" transform="rotate(32 -63 -27)" fill="#f3a955" stroke="#fcdf97" stroke-width="2"/>
        <ellipse cx="-63" cy="-27" rx="9" ry="7" transform="rotate(32 -63 -27)" fill="#3c3540"/>
        <path d="M-63-35-60-29-54-27-60-25-63-19-65-25-72-27-65-29Z" fill="#ffdf95"/>
        <path d="M-107-55Q-56-53-10-4M-102-47Q-79-35-74-26" fill="none" stroke="#fff1b1" stroke-width="1.6"/>
        <circle cx="-37" cy="21" r="4" fill="#ffa652" stroke="#ffe7a0" stroke-width="1.5"/>
        <g fill="#ffdda0"><circle cx="-101" cy="-33" r="2"/><circle cx="-89" cy="-22" r="2"/><circle cx="-76" cy="-11" r="2"/><circle cx="-63" cy="-2" r="2"/><circle cx="-48" cy="6" r="2"/><circle cx="-32" cy="9" r="1.5"/></g>
      </g>
    </defs>

    <path d="M0 0H1200V240H0Z" fill="url(#sky)"/>
    <g fill="#fff3c6">${stars}</g>
    <g stroke="#ffe0b6" stroke-width=".8" opacity=".42" fill="none">
      <path d="m76 67 32-32 49 14 18-17 35 12m-53 5 31 16 22-21m772-8 40-18 23 25 38-9 25 23"/>
      <circle cx="157" cy="49" r="5"/><circle cx="1045" cy="43" r="5"/>
    </g>
    <g fill="#ffefb9"><use href="#star" x="76" y="67"/><use href="#star" x="108" y="35"/><use href="#star" x="157" y="49"/><use href="#star" x="175" y="32"/><use href="#star" x="210" y="44"/><use href="#star" x="982" y="36"/><use href="#star" x="1022" y="18"/><use href="#star" x="1045" y="43"/><use href="#star" x="1083" y="34"/><use href="#star" x="1108" y="57"/></g>

    <circle cx="600" cy="100" r="245" fill="url(#halo)"/>
    <g fill="none" stroke="#ffdc96" opacity=".55">
      <circle cx="600" cy="100" r="90"/><circle cx="600" cy="100" r="94" stroke-dasharray="1 9" stroke-width="3"/>
      <path d="M415 100H785M600 0V199" stroke-width=".7"/>
    </g>
    <circle cx="600" cy="100" r="79" fill="url(#moon)"/>
    <g opacity=".24" fill="#edb46f"><circle cx="572" cy="52" r="9"/><circle cx="558" cy="58" r="5"/><circle cx="641" cy="135" r="13"/><circle cx="652" cy="118" r="4"/></g>
    <g class="clouds" fill="#ffd7a3" opacity=".34">
      <path d="M-60 94Q31 87 90 90 121 70 147 84 163 75 182 85L367 96ZM307 74Q331 72 352 67 381 46 411 68L518 74ZM697 92Q746 88 785 86 805 65 833 79 843 67 869 82L1008 93ZM898 62 1006 54Q1031 38 1066 48 1105 29 1141 52L1250 61Z"/>
      <path d="M331 82H468L397 85ZM810 100H972L889 103ZM1014 68H1155L1080 70Z"/>
    </g>
    <path fill="#915f72" opacity=".66" d="M0 71 82 106 188 63 226 91 261 78 318 109 373 91 442 124 491 117 542 142 615 152 731 104 748 111 802 86 899 126 962 72 995 96 1074 64 1150 92 1200 77V240H0Z"/>
    <path fill="#ffc08d" opacity=".52" d="m188 63 38 28-23-12 8 10-28-18-32 7 15-7zm614 23 28 12-14-1 16 11-35-15-20 8zm272-22 42 17-22-3 11 8-39-14-28 7Z"/>
    <path fill="url(#ridge)" d="m0 71 68 18 42 29 48-15 65 29 38-12 63 22 38-23 40 14 40-31 78 46 80 28 63-17 44-31 20 7 54-22 56 33 32-1 89-47 26 6 70-22 46 26 100-26V240H0Z"/>
    <path fill="#ffbe92" opacity=".44" d="m442 102 78 46-39-16 6 8-45-29-40 22zm339 11 56 33-60-24-27 5zm263-31 24 13-22-6-43 9Z"/>
    <path d="M0 96H1200V240H0Z" fill="url(#mist)"/>
    <path fill="#f7cf9f" opacity=".46" d="m423 163 311 1-102 4 64 3-145 5 90 4-104 18 36-19-63-1 52-7Z"/>
    <g fill="#324352">${forest(50, 0, 410, 168, .66)}${forest(49, 789, 418, 163, .62)}</g>
    <path d="M0 137 191 152 344 162 481 192 519 207 545 240H0ZM1200 99 1008 146 879 153 746 195 688 206 655 240H1200Z" fill="url(#valley)"/>
    <g fill="#223742">${forest(24, 31, 159, 152, 1.06)}${forest(16, 1040, 175, 151, 1.13)}</g>
    <g fill="none" stroke="#2b2838" stroke-linecap="round">
      <path d="M0 57Q141 139 253 83Q297 135 351 130M851 133Q904 129 950 80 1090 130 1200 54" stroke-width="1.8"/>
      <path d="M0 65Q140 140 252 96M950 89Q1101 136 1200 66"/>
    </g>
    ${homes(122, 8, 3.2, 158)}${homes(873, 9, -2.7, 169)}
    <use href="#belfry" transform="translate(249 162) scale(.88)"/>
    <use href="#belfry" transform="translate(948 161) scale(-.84 .84)"/>
    <path d="M0 148Q165 134 305 165 368 165 486 209L557 240H0ZM1200 136Q1020 131 888 161 814 169 738 198L664 240H1200Z" fill="#192f39"/>
    <g fill="#142834">${forest(22, 234, 172, 190, .53)}${forest(30, 800, 186, 186, .53)}</g>
    <g class="near-post">
      ${homes(367, 3, 5, 173)}${homes(777, 3, -5, 180)}
      <use href="#belfry" transform="translate(408 179) scale(.61)"/>
      <use href="#belfry" transform="translate(792 179) scale(-.61 .61)"/>
      <path d="M398 128Q380 155 323 147M802 128Q830 153 872 148" stroke="#1b2c37" stroke-width="1.5" fill="none"/>
    </g>
    <g stroke="#172937" fill="none">
      <path d="M340 163Q600 237 860 163" stroke-width="2"/>
      <path d="M340 163V138M860 163V138M287 169Q321 158 340 142 364 164 390 176M806 177Q842 165 860 142 882 157 914 161" stroke-width="2.7"/>
    </g>
    ${lamps}
    <path fill="#12242d" d="M0 119Q108 147 194 171 356 191 488 218L600 226 717 214Q1034 167 1200 122V240H0Z"/>
    <g fill="#101e29">${forest(26, -20, 198, 208, 1.68)}${forest(27, 986, 245, 204, 1.72)}</g>
    <g fill="#10202a">${forest(22, 74, 284, 237, 1.18)}${forest(23, 846, 280, 241, 1.15)}</g>
    <path fill="#101f2a" d="M0 202Q296 185 494 220L584 218Q854 224 998 177L1200 203V240H0Z"/>
    <path fill="url(#vignette)" d="M0 0H1200V240H0Z"/>
    <g class="dust" fill="#ffdb92">
      ${repeat(37, i => '<use href="#star" transform="translate(' + (356 + random() * 490) + ' ' + (45 + random() * 142) + ') scale(' + (.25 + random() * .5) + ')" opacity="' + (.34 + random() * .63) + '"/>')}
    </g>
    <g transform="translate(600 99)">
      <g id="courier">
        <g class="flight">
          <g class="flap"><use href="#wing"/><use href="#wing" transform="scale(-1 1)"/></g>
          <g stroke="#452d34" stroke-width="2" fill="none" stroke-linecap="round">
            <path d="M-6-8C-12-37-35-39-30-28Q-27-23-24-29M6-8C12-37 35-39 30-28Q27-23 24-29"/>
            <path d="m-4 9-15 17-3 12M4 9 19 26 22 38M-6 20-15 35M6 20 15 35"/>
          </g>
          <path d="M-8-3Q-14 13 0 36 14 13 8-3Z" fill="#703733" stroke="#3b2932" stroke-width="3"/>
          <path d="M-8 7Q0 12 8 7M-7 14Q0 19 7 14M-5 21Q0 25 5 21" stroke="#ffcd73" stroke-width="3.3" fill="none"/>
          <ellipse cy="-5" rx="10" ry="12" fill="url(#amber)" stroke="#482f32" stroke-width="2"/>
          <circle cx="-7" cy="-9" r="3.5" fill="#152b33"/><circle cx="7" cy="-9" r="3.5" fill="#152b33"/>
          <path d="M-10-1 0 5 10-1" stroke="#8a4930" stroke-width="2" fill="none"/>
          <g class="letter">
            <rect x="-24" y="34" width="48" height="27" rx="3" fill="#ffdd9c" stroke="#4d3031" stroke-width="2.2"/>
            <path d="m-23 59 19-14h8l19 14" stroke="#ab6844" fill="#f4be77" stroke-width="1.5"/>
            <path d="m-23 35 23 15 23-15Z" fill="#ffedae" stroke="#986144" stroke-width="1.5"/>
            <circle cy="49" r="5.8" fill="#b53f2d" stroke="#783529" stroke-width="1.3"/>
            <use href="#star" transform="translate(0 49) scale(.62)"/>
          </g>
        </g>
      </g>
    </g>
  </svg>`;

  const lights = stage.querySelectorAll('.lamp');
  const courier = document.getElementById('courier');
  const palettes = [
    ['#23344f', '#926987', '#f4ab79'],
    ['#4c334f', '#c8706c', '#ffc071'],
    ['#10283e', '#366470', '#e4a775'],
    ['#202245', '#6f6895', '#efa99d']
  ];
  const stops = ['.zenith', '.middle', '.horizon'].map(s => stage.querySelector(s));
  let last = -1;
  let previousPalette = -1;
  window.dustTheatre = {
    cue(step, pitches, palette) {
      if (palette !== previousPalette) {
        stops.forEach((s, i) => { s.style.stopColor = palettes[palette][i]; });
        previousPalette = palette;
      }
      if (last !== step) {
        if (last >= 0) lights[last].classList.remove('lit');
        if (step >= 0) lights[step].classList.add('lit');
        last = step;
      }
      const top = pitches.find(row => row < 8);
      const lift = top === undefined ? 1 : (top - 4) * 2.4;
      const sway = step < 0 ? 0 : Math.sin(step * Math.PI / 8) * 20;
      courier.style.transform = 'translate(' + sway + 'px, ' + lift + 'px) rotate(' + (sway * .13) + 'deg)';
    }
  };
})();

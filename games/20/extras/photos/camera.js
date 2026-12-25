// The Wren's body, strap and lens are drawn in the same 760 × 460 space.
function cameraArt(angle, repaired) {
  const ring = (r, fill, extra = '') => '<circle r="' + r + '" fill="' + fill + '" ' + extra + '/>';
  const ridges = (n, r, depth, width, color) => Array.from({length:n}, (_,i) =>
    `<path d="M0 -${r}v${depth}" transform="rotate(${i * 360/n})" stroke="${color}" stroke-width="${width}"/>`).join('');
  const screw = (x,y,a) => `<g transform="translate(${x} ${y}) rotate(${a})">${ring(7,'#67533d')}${ring(5,'url(#chrome)')}<path d="M-4 0h8" stroke="#483c31" stroke-width="1.8"/></g>`;
  const wheel = (x) => `<g transform="translate(${x} 59)">
    <rect x="-43" y="-19" width="86" height="38" rx="8" fill="url(#chrome)" stroke="#44382c" stroke-width="3"/>
    <rect x="-39" y="-15" width="78" height="28" fill="url(#flute)" opacity=".8"/>
    <path d="M-39-15H39" stroke="#fff4cc" stroke-width="2"/></g>`;
  return `<svg class="camera" viewBox="0 0 760 460" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="chrome"><stop stop-color="#85735f"/><stop offset=".12" stop-color="#dcc9a4"/><stop offset=".25" stop-color="#fff5db"/><stop offset=".54" stop-color="#b8a98e"/><stop offset=".78" stop-color="#eadcc0"/><stop offset="1" stop-color="#70604e"/></linearGradient>
      <linearGradient id="enamel" x2=".24" y2="1"><stop stop-color="#9acfbb"/><stop offset=".15" stop-color="#67ab9f"/><stop offset=".62" stop-color="#398078"/><stop offset="1" stop-color="#19554e"/></linearGradient>
      <linearGradient id="ivory" x2="0" y2="1"><stop stop-color="#fff5d5"/><stop offset=".15" stop-color="#efdfb9"/><stop offset=".85" stop-color="#d5bd90"/><stop offset="1" stop-color="#91734c"/></linearGradient>
      <linearGradient id="brass" x2=".8" y2="1"><stop stop-color="#ffe2a1"/><stop offset=".25" stop-color="#f2bc60"/><stop offset=".52" stop-color="#98632e"/><stop offset=".75" stop-color="#ffd48d"/><stop offset="1" stop-color="#885026"/></linearGradient>
      <linearGradient id="bakelite" x2=".45" y2="1"><stop stop-color="#625f4e"/><stop offset=".37" stop-color="#242b2a"/><stop offset="1" stop-color="#101819"/></linearGradient>
      <radialGradient id="glass" cx=".31" cy=".2" r=".97"><stop stop-color="#67908e"/><stop offset=".36" stop-color="#223e47"/><stop offset=".68" stop-color="#0b1c2a"/><stop offset=".85" stop-color="#342939"/><stop offset="1" stop-color="#6b4d51"/></radialGradient>
      <pattern id="flute" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0V5" stroke="#473c33" stroke-width="2.3"/><path d="M2 0V5" stroke="#fffae1"/></pattern>
      <pattern id="grainy" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 3L3.5 0 7 3 3.5 6Z" fill="none" stroke="#173b36" stroke-opacity=".24" stroke-width="1"/><path d="M1 3L3.5 1" stroke="#f6ffe9" stroke-opacity=".35"/></pattern>
    </defs>
    <path id="strap" d="M157 175C41 126 36 261 82 349S278 429 486 407 722 390 708 268Q697 159 600 177" fill="none" stroke="#321e16" stroke-width="35"/>
    <use href="#strap" stroke="#915031" style="stroke:#8f482b;stroke-width:29"/>
    <path d="M157 175C41 126 36 261 82 349S278 429 486 407 722 390 708 268Q697 159 600 177" fill="none" stroke="#aa6038" stroke-width="27"/>
    <path d="M157 175C41 126 36 261 82 349S278 429 486 407 722 390 708 268Q697 159 600 177" fill="none" stroke="#edb577" stroke-dasharray="6 5" stroke-width="22"/>
    <path d="M157 175C41 126 36 261 82 349S278 429 486 407 722 390 708 268Q697 159 600 177" fill="none" stroke="#894329" stroke-width="19"/>
    <path d="M109 164h-12a15 15 0 0 0 0 30h25m519-30h16a15 15 0 0 1 0 30h-25" stroke="url(#chrome)" stroke-width="10" fill="none"/>
    <rect x="108" y="77" width="544" height="310" rx="44" fill="#121918" stroke="#101c19" stroke-width="6"/>
    ${wheel(195)}${wheel(566)}
    <g id="shutterCap"><rect x="471" y="38" width="52" height="36" rx="10" fill="#883d2a" stroke="#4e2c22" stroke-width="3"/><rect x="475" y="40" width="44" height="21" rx="7" fill="#e36138"/><path d="M482 44h22" stroke="#ffb787" stroke-width="3" stroke-linecap="round"/></g>
    <rect x="455" y="59" width="83" height="15" rx="5" fill="url(#chrome)" stroke="#5b422e" stroke-width="2"/>
    <path d="M278 81l25-48q4-8 17-8h120q13 0 17 8l25 48" fill="url(#ivory)" stroke="#544735" stroke-width="4"/>
    <rect x="106" y="65" width="548" height="313" rx="43" fill="url(#ivory)" stroke="#4c4031" stroke-width="4"/>
    <path d="M116 146v-34Q116 76 150 76h126m206 0h130q31 0 31 34v35" fill="none" stroke="#fffbdf" stroke-width="4" opacity=".72"/>
    <rect x="101" y="150" width="558" height="206" rx="22" fill="url(#enamel)" stroke="#173e39" stroke-width="4"/>
    <rect x="111" y="160" width="538" height="186" rx="16" stroke="#baddbc" stroke-width="2" fill="url(#grainy)" opacity=".82"/>
    <path d="M122 354h512M122 151h514" stroke="#e8cd90" stroke-width="4"/>
    ${screw(136,114,37)}${screw(623,114,110)}${screw(133,327,-34)}${screw(627,327,68)}
    <g transform="translate(380 87)">
      <rect x="-59" y="-43" width="118" height="85" rx="21" fill="url(#bakelite)" stroke="#755e42" stroke-width="4"/>
      <rect x="-52" y="-36" width="104" height="72" rx="16" fill="url(#chrome)"/>
      <rect x="-45" y="-30" width="90" height="60" rx="12" fill="#192020"/>
      <rect x="-37" y="-23" width="74" height="46" rx="7" fill="url(#glass)" stroke="#658c82"/>
      <path d="M-34-4v-11q0-5 5-5h40l-27 21zM-6 2l27-22h8L1 3Z" fill="#fffde7" opacity=".45"/>
    </g>
    <text x="169" y="122" font-family="Georgia,serif" font-size="37" font-weight="bold" font-style="italic" fill="#234e4b" letter-spacing="-2">Wren</text>
    <text x="260" y="120" font-family="Georgia,serif" font-size="23" font-weight="bold" fill="#9e412b">44</text>
    <path d="M488 100h106m-106 10h106m-106 10h106" stroke="#987d55" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(184 243)">
      ${ring(43,'#204b45')}${ring(40,'url(#brass)')}${ring(35,'#f8e6b9')}
      <path d="M-14 3Q-6-4-15-23Q1-18 7-5Q17-11 21-4L29-3L20 0Q15 16-6 13L-23 23L-18 12L-30 6Z" fill="#b94c31"/>
      <path d="M-10 4Q-4 4 3 0" fill="none" stroke="#f5c581" stroke-width="2"/><circle cx="15" cy="-3" r="2" fill="#422e27"/>
    </g>
    <g transform="translate(573 235)">
      <rect x="-34" y="-48" width="68" height="97" rx="13" fill="#19403a" stroke="#79ab99" stroke-width="3"/>
      <rect x="-28" y="-42" width="56" height="84" rx="9" fill="url(#brass)"/>
      <rect x="-21" y="-35" width="42" height="46" rx="5" fill="#252922"/>
      <text x="0" y="-1" text-anchor="middle" fill="#fff0b5" font-size="28" font-family="monospace">04</text>
      <path d="M-15 24h30m-30 6h30" fill="none" stroke="#70502c" stroke-width="3"/>
    </g>
    <g transform="translate(380 259)">
      ${ring(143,'#10231f','opacity=".6" cy="9"')}${ring(141,'url(#chrome)','stroke="#433c2e" stroke-width="3"')}${ring(135,'url(#bakelite)')}
      ${ring(131,'none','stroke="#83765d" stroke-width="1.5"')}
      <path d="M-10-136H10L0-121Z" fill="#ffc15e" stroke="#613419" stroke-width="1.5"/>
      <g id="collar" transform="rotate(${angle})">
        ${ring(119,'url(#brass)')}${ring(115,'url(#bakelite)')}${ridges(100,114,10,3,'#9b8a66')}
        ${ring(101,'#1d2927','stroke="#5c6251" stroke-width="2"')}
        <path d="M-10-99H10L0-118Z" fill="#ffc15e" stroke="#ffc15e" stroke-linejoin="round" stroke-width="2"/>
        ${[2.8,4,5.6,8,11,16,22].map((n,i)=>`<text transform="rotate(${(i+1)*45})" y="-86" text-anchor="middle" font-family="monospace" font-size="15" font-weight="bold" fill="#e7d2a0">${n}</text>`).join('')}
        ${ring(81,'url(#brass)')}${ring(76,'#15231e')}${ridges(60,73,4,1.3,'#7a7963')}
      </g>
      ${ring(66,'url(#glass)','stroke="#090f10" stroke-width="4"')}
      <g fill="#183039" stroke="#5a7876" stroke-width=".7" opacity=".78">
        ${Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i})" d="M0-57A57 57 0 0 1 40-40L-5-14L-16-18Z"/>`).join('')}
      </g>
      ${ring(repaired?35:18,'#071318','id="aperture"')}
      <path d="M-52-16Q-34-66 16-52L6-32Q-21-35-32-11Z" fill="#e7fcef" opacity=".42"/>
      <circle cx="30" cy="27" r="12" fill="#ecac8c" opacity=".21"/><circle cx="-24" cy="-38" r="6" fill="#fff1d2" opacity=".76"/>
      <path d="M-43 37Q-4 77 41 41" fill="none" stroke="#c7a2a3" stroke-width="3" opacity=".51"/>
    </g>
  </svg>`;
}

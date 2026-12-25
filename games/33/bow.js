// The final bow
(() => {
  let exposure = 0;
  window.drawBow = function(frame, brokenAt=1) {
    // A longer hold before the fall changes the missing moment on replay.
    const i = brokenAt===2 ? [0,0,1,3,4][frame] : frame;
    const tag = `bow33-${i}-${++exposure}-`;
    const paint = name => `url(#${tag}${name})`;
    const repeat = (count, draw) => Array.from({length: count}, (_, n) => draw(n)).join("");
    const ink = "#181e20", paper = "#efd9a5", ivory = "#fff1c8";
    const gold = "#cb9249", red = "#bc3928", teal = "#365956";
    const hem = [358, 305, 252, 199, 146][frame];
    const drop = [132, 132, 172, 238, 294][i];
    const actorX = [309, 309, 295, 269, 265][i];
    const bow = [23, 23, 5, -12, -6][i];
    const rig = i === 4 ? "translate(566 313) rotate(-26)" :
      `translate(610 ${drop}) rotate(${[0,0,-3,5][i]})`;
    const star = (x, y, r, color = paper) =>
      `<path fill="${color}" d="M${x} ${y-r}q0 ${r} ${r*.65} ${r}q${-r*.65} 0 ${-r*.65} ${r}q0 ${-r} ${-r*.65} ${-r}q${r*.65} 0 ${r*.65} ${-r}Z"/>`;
    const arch = `<g>
      <path fill="${ink}" d="M0 0H147Q150 129 94 260L129 500H0Z"/>
      <path fill="#612529" d="M4 0H162Q157 137 85 252Q124 322 134 475H9Z"/>
      <path fill="${red}" d="M40 0H126Q131 139 76 254Q105 331 112 466H52Z"/>
      <path fill="#392424" d="M65 253Q139 122 131 0H149Q145 148 65 253M62 258Q110 340 104 471H88Q98 369 62 258M44 0H70Q75 141 56 232Z"/>
      <path fill="#d55c36" d="M88 0H101Q109 124 69 211Q91 127 88 0M69 284Q87 364 75 429L69 446Z"/>
      <path fill="none" stroke="${gold}" stroke-width="5" d="M160 0Q151 155 82 252Q126 357 129 472"/>
      <path fill="none" stroke="${ink}" stroke-width="5" d="M168 0Q150 160 87 252Q131 347 136 470"/>
      <path fill="${gold}" stroke="${ink}" stroke-width="4" d="M12 222Q41 250 89 238L93 259Q57 275 14 255Z"/>
      <path fill="none" stroke="${paper}" stroke-width="3" d="M23 235Q49 254 85 246"/>
      <path fill="${gold}" stroke="${ink}" stroke-width="3" d="M86 236L104 252 92 267 74 250ZM100 280L112 317 95 322Z"/>
      <path stroke="${gold}" stroke-width="4" d="M94 259L100 284"/>
      <path fill="${ink}" d="M0 0H46V500H0Z"/>
      <path fill="${gold}" d="M12 0H26V500H12ZM36 0H41V500H36Z"/>
      <path fill="#604133" d="M13 63H18V428H13ZM29 68H33V426H29Z"/>
      <path fill="none" stroke="${paper}" stroke-width="2" d="M22 65V429M38 61V431"/>
      <path fill="${ink}" stroke="${gold}" stroke-width="3" d="M-5 72H60L46 95H-5ZM-4 414H46L59 435H-4ZM-4 437H61L73 473H-4Z"/>
      <path fill="${gold}" d="M0 80H53L49 86H0ZM0 425H46L51 430H0ZM0 445H55L61 464H0Z"/>
      ${repeat(4,n => `<path fill="${ink}" d="M${3+n*14} 448l5 7 -5 7 -5 -7Z"/>`)}
      <path fill="none" stroke="#e29b56" stroke-width="2" d="M119 66Q109 168 75 228M126 85Q111 175 78 231M91 288Q110 335 115 412M79 297Q86 319 85 386"/>
      <path fill="none" stroke="#2d2322" stroke-width="2" d="M54 111L52 215M59 161L58 204M51 272Q66 324 57 392M56 272Q71 331 65 412"/>
      <path fill="none" stroke="${gold}" stroke-width="3" d="M44 255Q57 304 88 261M44 257Q61 328 91 265"/>
      <path fill="${ink}" d="M84 244L95 253L90 259L82 249Z"/>
      <circle cx="100" cy="279" r="6" fill="${paper}" stroke="${ink}" stroke-width="3"/>
      <path fill="none" stroke="${ink}" stroke-width="2" d="M101 299L101 317M105 305L106 315"/>
    </g>`;
    const swag = `<g>
      <path fill="#401f21" stroke="${ink}" stroke-width="6" d="M55 0H422Q253 151 105 94Q54 86 55 0Z"/>
      <path fill="${red}" d="M86 0H322Q184 133 86 40ZM108 75Q216 139 381 11Q244 149 108 75Z"/>
      <path fill="#721f22" d="M114 24Q183 80 300 18Q174 108 114 24ZM169 93Q277 81 336 17Q266 94 169 93Z"/>
      <path fill="#de673d" d="M146 54Q196 81 277 42Q209 90 146 54ZM211 95Q272 86 315 62Q268 94 211 95Z"/>
      <path fill="none" stroke="${gold}" stroke-width="5" d="M96 86Q236 158 389 19"/>
      <path fill="none" stroke="${paper}" stroke-width="2" d="M106 84Q231 150 377 22"/>
      ${repeat(16, n => {
        const t=(n+.5)/16, x=96+280*t+13*t*t, y=86+144*t-211*t*t;
        return `<path fill="${gold}" stroke="${ink}" stroke-width="1.5" d="M${x} ${y+2}l4 7 -4 6 -4 -6Z"/>`;
      })}
      <path fill="${gold}" stroke="${ink}" stroke-width="4" d="M50 49L79 32L115 54L81 94Z"/>
      <circle cx="82" cy="63" r="17" stroke="${ink}" stroke-width="4" fill="${red}"/>
      ${star(82,63,14,ivory)}
      <path fill="${ink}" stroke="${gold}" stroke-width="3" d="M-8 6H69V60H-8Z"/>
      ${repeat(5, n => `<path fill="${gold}" d="M${2+n*13} 17l5 8 -5 22 -5 -22Z"/>`)}
      <path stroke="${paper}" stroke-width="3" d="M0 53H67"/>
    </g>`;
    const crown = `<g>
      <g transform="scale(.8 1)">${swag}</g>
      <g transform="translate(960 0) scale(-.8 1)">${swag}</g>
      <path fill="${ink}" d="M0 0H960V64Q480 -12 0 64Z"/>
      <path fill="none" stroke="${gold}" stroke-width="6" d="M0 53Q480 -21 960 53"/>
      <path fill="none" stroke="${paper}" stroke-width="2" d="M0 60Q480 -15 960 60"/>
      ${repeat(37,n => `<circle cx="${12+n*26}" cy="${6+36*((n-18)/18)**2}" r="3.3" fill="${paper}"/>`)}
      <g transform="translate(480 0)">
        <path fill="${ink}" stroke="${gold}" stroke-width="4" d="M-87 -4Q-85 28 -45 34L0 58L45 34Q85 28 87 -4Z"/>
        ${repeat(9,n => `<path transform="rotate(${(n-4)*14} 0 47)" d="M0 46L-5 8L0 -2L5 8Z" fill="${n%2?gold:paper}"/>`)}
        <path fill="${red}" stroke="${ink}" stroke-width="3" d="M0 20L13 34L0 50L-13 34Z"/>
        ${star(0,34,10)}
      </g>
    </g>`;
    const curtain = `<g transform="translate(0 ${hem})">
      <path fill="${paper}" d="M58 -402H902V-12H58Z"/>
      ${repeat(10, n => `<g transform="translate(${70+n*84} 0)">
        <path fill="${gold}" d="M0 -402H37L28 -20H1Z"/>
        <path fill="#966137" d="M7 -402H19L15 -22L0 -16Z"/>
        <path fill="#e1af65" d="M33 -402H51L43 -26L28 -13Z"/>
        <path fill="${ivory}" d="M60 -402H74L63 -15H53Z"/>
        <path fill="#6c432b" d="M6 -361L3 -58L10 -168Z"/>
        <path fill="none" stroke="#b37c3f" stroke-width="1.6" d="M24 -300L20 -47M48 -205L44 -41M44 -133L41 -63"/>
        <path fill="none" stroke="${ivory}" stroke-width="2" d="M29 -245L24 -38M77 -376L67 -65"/>
        <path fill="none" stroke="#794d33" stroke-width="1.3" d="${repeat(8,m => `M1 ${-42-m*7}l16 -10`)}"/>
      </g>`)}
      <path fill="${paint('silk')}" d="M58 -402H902V-33H58Z"/>
      <path fill="none" stroke="${ink}" stroke-width="2" d="M62 -41H898"/>
      <path fill="none" stroke="${paper}" stroke-width="4" d="M62 -37H898"/>
      <path fill="${ink}" d="M62 -33H898V-5H62Z"/>
      <path fill="${red}" d="M62 -29H898V-12H62Z"/>
      ${repeat(20, n => `<g transform="translate(${70+n*42} 0)">
        <path fill="${gold}" stroke="${ink}" stroke-width="2" d="M0 -10Q21 13 42 -10Z"/>
        <path fill="${paper}" d="M3 -21L21 -27L39 -21L21 -15Z"/>
        <path fill="${ink}" d="M14 -21L21 -24L28 -21L21 -18Z"/>
        <path stroke="${ink}" stroke-width="2" d="M21 -4V7"/>
        <path fill="${gold}" stroke="${ink}" stroke-width="1.5" d="M21 4L25 10L21 16L17 10Z"/>
      </g>`)}
    </g>`;
    const sky = `<path fill="${paint('sky')}" d="M0 0H960V402H0Z"/>
      ${repeat(38, n => star(129+(n*127)%702, 145+(n*43)%182, 2+n%6))}
      <path fill="${paper}" d="M437 189A51 51 0 1 0 498 260A58 58 0 0 1 437 189Z"/>
      <path fill="#8aa18b" opacity=".8" d="M117 237H165Q185 221 204 232Q236 211 260 231L319 235L231 239ZM679 243L730 239Q744 224 769 236Q818 206 835 232L867 243Z"/>
      <path fill="none" stroke="#adad89" stroke-width="2" d="M149 246H216M247 243H269M337 267H437M393 273H476M694 248H740M805 252H846"/>
      <path fill="#56746a" d="M76 347L209 293L278 328L373 291L484 341L565 316L640 346L727 272L795 314L880 289V400H76Z"/>
      <g transform="translate(765 218)">
        <path fill="#203332" d="M-39 167V73H-29V57H-22V30L-11 21L0 -16L11 21L22 30V57H29V73H39V167Z"/>
        <path fill="#47706a" d="M0 -12L8 22L17 31V123H0ZM-35 77H-31V151H-35ZM-27 61H-24V113H-27Z"/>
        <path fill="${gold}" d="M-18 33L0 22L18 33L0 27ZM-13 40H-9V68H-13ZM-2 34H2V70H-2ZM9 40H13V68H9Z"/>
        <path fill="none" stroke="#203332" stroke-width="3" d="M0 -30V0"/>
        ${star(0,-29,7,ivory)}
      </g>
      ${repeat(21, n => {
        const h = 33+(n*47)%66;
        return `<g transform="translate(${82+39*n} ${394-h})">
          <path fill="${ink}" d="M0 0H44V${h}H0ZM8 -9H35V0H8Z"/>
          ${repeat(3, j => `<path fill="${j===n%3 ? gold : teal}" d="M${6+j*11} 7h5v11h-5ZM${6+j*11} 23h5v6h-5Z"/>`)}
        </g>`;
      })}
      <path fill="#ffe5ab" opacity=".14" d="M459 0L516 0L428 390H144Z"/>
      <path fill="#ffe5ab" opacity=".13" d="M695 0H759L788 390H446Z"/>
      <path fill="${paint('shine')}" d="M350 78H870V390H350Z"/>`;
    const floor = `<path fill="${paint('boards')}" d="M0 389H960V500H0Z"/>
      <path fill="none" stroke="#674530" stroke-width="2" d="M0 401H960M0 421H960M0 453H960${repeat(22, n => `M${124+n*34} 389L${-150+60*n} 483`)}"/>
      <path fill="none" stroke="${paper}" stroke-width="2" d="M0 390H960M0 403H960M0 423H960M0 455H960"/>
      <path fill="none" stroke="#714b30" opacity=".52" stroke-width="1.4" d="${repeat(68, n => `M${95+(n*127)%748} ${395+(n*29)%72}q${6+n%15} -2 ${9+n%31} 0`)}"/>
      <ellipse cx="288" cy="427" rx="162" ry="27" fill="${ivory}" opacity=".28"/>
      <ellipse cx="611" cy="426" rx="175" ry="26" fill="${ivory}" opacity=".22"/>
      <ellipse cx="607" cy="433" rx="${67+i*16}" ry="${7+i*2}" fill="${ink}" opacity="${.19+i*.12}"/>
      <path fill="${ink}" d="M0 469H960V500H0Z"/>
      <path stroke="${gold}" stroke-width="4" d="M0 476H960"/>
      <path stroke="#98603b" stroke-width="2" d="M0 486H960"/>
      ${repeat(13, n => `<g transform="translate(${60+70*n} 475)">
        <path fill="${ink}" d="M-25 16A25 26 0 0 1 25 16Z"/>
        <path fill="${gold}" d="M-17 8A17 17 0 0 1 17 8Z"/>
        <path fill="${ivory}" d="M-12 5A12 12 0 0 1 12 5Z"/>
        <path fill="#81502f" d="M-18 13H18L10 19H-10Z"/>
        <path fill="none" stroke="${gold}" stroke-width="2" d="M-24 13L-18 22H18L24 13"/>
      </g>`)}`;
    const rope = `<g transform="translate(610 0)">
      <path stroke="${ink}" stroke-width="14" d="M0 0V${i ? 62 : 137}"/>
      <path stroke="#bd894c" stroke-width="4" d="${repeat(i ? 7 : 15, n => `M-4 ${9*n}l8 5`)}"/>
      ${i ? `<path stroke="${ink}" fill="none" stroke-width="4.5" d="M-4 60Q-4 67 -15 73M-2 60L-5 77M1 59L5 75M4 61L15 69"/>` : ""}
      ${i===1 ? `<path fill="${red}" d="M-19 92L-49 83L-45 95ZM19 91L49 80L46 92ZM-20 83L-36 66L-40 73ZM21 100L42 106L38 114Z"/>` : ""}
    </g>
    ${i ? `<g transform="${rig}" stroke="${ink}" fill="none">
      <path stroke-width="4" d="M-4 -10L-13 -21M-3 -10L-5 -18M3 -11L13 -20M0 -12L2 -24"/>
      <path stroke-width="11" d="M0 -10V4"/>
      <path stroke="#bd894c" stroke-width="3" d="M-3 -9L3 -5M-3 -3L3 1"/>
    </g>` : ""}`;
    const crystal = (x,y,h) => `<g transform="translate(${x} ${y})">
      <path fill="none" stroke="${ink}" stroke-width="3" d="M0 -2V9"/>
      <path fill="${ivory}" stroke="${ink}" stroke-width="3" d="M0 5L8 ${h*.62}L0 ${h}L-8 ${h*.62}Z"/>
      <path fill="#87a197" d="M0 10L5 ${h*.62}L0 ${h-5}Z"/>
    </g>`;
    const arm = side => `<g transform="scale(${side} 1)">
      <path fill="none" stroke="${ink}" stroke-width="6" d="M5 24Q49 83 105 74M4 36Q30 72 56 53"/>
      <path fill="none" stroke="${paper}" stroke-width="2.7" stroke-dasharray=".1 7" d="M5 24Q49 83 105 74M4 36Q30 72 56 53"/>
      <path fill="none" stroke="${ink}" stroke-width="6" d="M15 97C34 70 42 110 75 94C111 77 63 58 77 85"/>
      <path fill="none" stroke="${gold}" stroke-width="2.4" d="M15 97C34 70 42 110 75 94C111 77 63 58 77 85"/>
      <path fill="none" stroke="${ink}" stroke-width="13" d="M0 97C53 117 112 122 109 71M0 83Q58 92 57 52"/>
      <path fill="none" stroke="${gold}" stroke-width="5" d="M0 95C53 115 110 120 108 71M0 81Q58 88 56 52"/>
      <path fill="none" stroke="${ink}" stroke-width="4" d="M23 99Q62 151 104 95"/>
      <path fill="none" stroke="${paper}" stroke-width="2.2" stroke-dasharray=".1 6" d="M23 99Q62 151 104 95"/>
      ${i<4 ? crystal(57,78,27)+crystal(93,106,32)+crystal(44,119,24) :
        side===1 ? `<g transform="translate(93 106) rotate(26)">${crystal(0,0,31)}</g>
        <g transform="translate(45 120) rotate(26)">${crystal(0,0,23)}</g>` :
        `<path fill="none" stroke="${ink}" stroke-width="4" d="M56 77l4 14 -6 11M94 105l14 9"/>`}
      ${[[57,54],[109,75]].map(([x,y]) => `<g transform="translate(${x} ${y})">
        ${i<4 ? `<circle cy="-38" r="36" fill="${paint('glow')}"/>
        <path fill="${ivory}" stroke="${ink}" stroke-width="3" d="M0 -26C-16 -31 1 -47 1 -52C1 -40 18 -34 0 -26Z"/>
        <path fill="${red}" d="M0 -28Q-7 -29 1 -40Q7 -30 0 -28Z"/>` :
        `<path fill="none" stroke="${ink}" stroke-width="3" d="M0 -26L-2 -32"/>`}
        <path fill="${paper}" stroke="${ink}" stroke-width="4" d="M-7 -26H7V0H-7Z"/>
        <path fill="${gold}" stroke="${ink}" stroke-width="5" d="M-18 -4H18Q15 10 0 10Q-15 10 -18 -4Z"/>
      </g>`).join("")}
    </g>`;
    const chandelier = `<g transform="${rig}">
      ${arm(1)}${arm(-1)}
      <g fill="${gold}" stroke="${ink}" stroke-width="5">
        <circle cy="8" r="10" fill="none"/>
        <path d="M-21 26L0 15L21 26L11 37H-11Z"/>
        <path d="M-9 37H9C4 70 32 67 17 92L0 107L-17 92C-32 67 -4 70 -9 37Z"/>
        <path d="M-33 92H33Q26 120 0 121Q-26 120 -33 92Z"/>
      </g>
      <path fill="${ivory}" d="M-13 27L0 21L9 27ZM-6 44Q-6 62 -13 74L-4 85L0 65ZM-23 98L-14 109L-8 113L-13 98Z"/>
      <path fill="none" stroke="${ink}" stroke-width="3" d="M-10 48H10M-19 82H19M-28 103Q0 112 28 103"/>
      <path fill="${red}" stroke="${ink}" stroke-width="3" d="M1 54L10 68L1 81L-6 68Z"/>
      <path fill="${ivory}" d="M1 58L2 68L-3 69Z"/>
      ${crystal(0,120,37)}
    </g>`;
    const motion = i===2 || i===3 ? `<g transform="translate(610 ${drop})">
      <path fill="${ink}" d="M-130 -52L-128 36L-134 19ZM-111 -18L-108 4L-113 10ZM-40 -59L-37 -2L-43 -17ZM39 -46L41 -4L35 -11ZM131 -61L137 38L131 21ZM111 -34L110 0L106 -4Z"/>
      <path fill="${ivory}" d="M-145 -9L-144 56L-148 45ZM146 -21L151 67L145 47Z"/>
    </g>` : i===4 ? `<g>
      <ellipse cx="605" cy="444" rx="144" ry="12" fill="${ink}" opacity=".57"/>
      <path fill="${paper}" d="M545 438L418 374L508 403L484 350L549 411L561 397L597 419L687 363L670 407L766 375L700 429L802 425L721 447L453 446L408 425Z"/>
      <path fill="${red}" d="M457 414L394 393L402 407ZM470 388L437 345L435 363ZM722 390L773 346L752 351ZM759 408L807 392L802 406Z"/>
      <path fill="none" stroke="${paper}" stroke-width="4" d="M682 309C663 286 712 277 686 252C661 229 705 223 689 202M610 287C587 274 620 266 607 247M487 401C463 374 510 371 493 343"/>
      ${star(423,367,12)}${star(785,366,16)}${star(757,330,7)}
    </g>` : "";
    const shards = i===4 ? `<g fill="${ivory}" stroke="${ink}" stroke-width="3">
      <path d="M474 446L448 432L451 445ZM487 449L497 439L509 448ZM546 451L531 432L526 449ZM678 443L701 427L713 443ZM736 444L765 429L749 448ZM597 459L609 447L625 455Z"/>
      <path d="M730 400L723 414L743 410ZM428 423L421 413L438 420ZM659 454L675 446L687 452ZM477 459L493 454L487 461Z"/>
      <path fill="${gold}" d="M542 450Q564 434 572 455L558 459Z"/>
      <path stroke-width="5" fill="none" d="M688 453Q731 437 733 451T756 456"/>
      <path fill="none" stroke="${paper}" stroke-dasharray=".1 7" d="M688 453Q731 437 733 451T756 456"/>
    </g>` : "";
    const gesture = i<2 ? "" : `<g transform="rotate(${i===2 ? 18 : i===3 ? -12 : 7} 17 -71)">
      <path fill="${ink}" stroke="${paper}" stroke-width="3" d="M7 -85Q21 -96 45 -68L60 -51L85 -89L104 -72Q71 -4 48 -19L13 -47Z"/>
      <path fill="${teal}" d="M22 -78L48 -61L59 -43L49 -48L53 -32L31 -55ZM68 -47L86 -80L91 -76Z"/>
      <path fill="${ivory}" stroke="${ink}" stroke-width="3" d="M80 -85L89 -94L87 -106Q83 -118 91 -117L98 -105L106 -127Q113 -134 114 -123L111 -107L125 -120Q135 -123 130 -113L119 -99L134 -103Q142 -99 132 -93L113 -84L101 -71Z"/>
      <path fill="none" stroke="#996533" stroke-width="2" d="M99 -104Q107 -97 100 -88M87 -92L106 -79"/>
    </g>`;
    const hat = `<g transform="${i<2 ? "translate(-116 -66) rotate(-35)" : "translate(-76 17) rotate(-139)"}">
      <path fill="${ink}" stroke="${paper}" stroke-width="3" d="M-26 -63Q0 -72 26 -63L23 -16Q61 -15 45 -6Q0 4 -45 -6Q-61 -15 -23 -16Z"/>
      <path fill="${teal}" d="M-19 -58L-7 -60L-7 -25H-17ZM-21 -23H21V-14H-21Z"/>
      <path fill="#92744b" d="M-19 -57L-15 -59V-30H-18Z"/>
      <path fill="none" stroke="${paper}" stroke-width="2" d="M-36 -10Q-6 -5 22 -9"/>
      <path fill="${ivory}" stroke="${ink}" stroke-width="3" d="M-15 2Q-22 -13 -10 -10Q0 -18 13 -7L9 8Z"/>
      <path fill="none" stroke="${ink}" stroke-width="2" d="M-10 -10L-7 -4M-4 -12L-1 -5M3 -12L5 -6"/>
    </g>`;
    const actor = `<g transform="translate(${actorX} 333)">
      <ellipse cx="0" cy="106" rx="98" ry="11" fill="${ink}" opacity=".58"/>
      <path fill="${ink}" stroke="${paper}" stroke-width="2" d="M-34 -11L31 -9L32 80L55 93Q69 108 16 104L7 89L-1 35L-30 93L-17 101Q-8 110 -54 108L-62 98L-42 44Z"/>
      <path fill="${teal}" d="M-28 4L-29 40L-50 91L-42 87L-13 21ZM22 8L24 74L29 85L29 23Z"/>
      <path fill="${paper}" d="M-59 98L-52 96L-42 100L-54 99ZM28 89Q43 89 53 99Q42 95 35 96Z"/>
      <path stroke="${gold}" stroke-width="2" d="M-16 13L-27 53M16 24L21 80"/>
      <g transform="rotate(${bow})">
        ${gesture}
        ${i<2 ? `<path fill="${ink}" stroke="${paper}" stroke-width="3" d="M-12 -89Q-56 -97 -72 -53L-108 -80L-122 -60Q-60 12 -30 -48L-11 -52Z"/>
          <path fill="${teal}" d="M-93 -62L-73 -43L-60 -55L-66 -38L-54 -38L-71 -33Z"/>` :
          `<path fill="${ink}" stroke="${paper}" stroke-width="3" d="M-13 -86Q-66 -92 -75 -45L-89 10L-66 23L-41 -33L-14 -39Z"/>
          <path fill="${teal}" d="M-80 5Q-69 -52 -49 -61L-61 -35L-59 -30Z"/>`}
        ${hat}
        <path fill="${ink}" stroke="${paper}" stroke-width="3" d="M-10 -98L28 -83Q44 -57 26 -14L32 20L3 6L-28 22L-51 64L-49 -27Q-52 -81 -10 -98Z"/>
        <path fill="${ivory}" d="M-13 -86L28 -83L21 -20Z"/>
        <path fill="${teal}" d="M-17 -88L-33 -67L-23 -61L-31 -55L13 -12L-11 -54ZM24 -83L34 -64L30 -58L34 -51L21 -26Z"/>
        <path fill="none" stroke="${gold}" stroke-width="2" d="M-26 -13Q-9 12 14 -9M-34 -12L-18 -14"/>
        <path fill="${gold}" d="M10 -15h6v6h-6ZM11 -4h6v6h-6Z"/>
        <circle cx="10" cy="-64" r="2.5" fill="${ink}"/>
        <circle cx="14" cy="-54" r="2.5" fill="${ink}"/>
        <circle cx="17" cy="-44" r="2.5" fill="${ink}"/>
        <g transform="rotate(${[0,0,-12,0,20][i]} 4 -91)">
        <path fill="${paper}" stroke="${ink}" stroke-width="4" d="M-14 -87L-14 -106Q-39 -144 -7 -158Q31 -170 36 -136L47 -119L39 -116Q40 -88 14 -95L13 -84Z"/>
        <path fill="${ink}" stroke="${paper}" stroke-width="2" d="M-13 -100Q-44 -129 -21 -155Q-8 -171 22 -166Q44 -160 42 -142Q31 -150 20 -145Q10 -132 -4 -132L-5 -114Z"/>
        <path fill="${teal}" d="M-26 -130Q-22 -165 20 -161Q-16 -155 -26 -130"/>
        <path fill="#b6834d" d="M-10 -114L0 -107L12 -96L-11 -99ZM13 -94L2 -98L-7 -95L11 -89ZM33 -127L30 -116L41 -119Z"/>
        <path fill="${paper}" stroke="${ink}" stroke-width="3" d="M-1 -126C-19 -139 -17 -110 -3 -113"/>
        <path fill="${ink}" d="M-8 -123Q-2 -125 -4 -116ZM21 -148Q29 -134 38 -146Q30 -141 29 -151ZM31 -113Q21 -121 8 -109Q20 -107 31 -113Q42 -106 46 -112L39 -115Z"/>
        ${i<2 ? `<path fill="${ink}" d="M10 -132Q20 -143 33 -132L28 -131Q21 -135 10 -132M14 -125Q25 -119 32 -127Q29 -116 14 -125M19 -106Q25 -100 34 -105Q24 -96 19 -106"/>` :
          `<path fill="${ink}" d="M10 -134Q20 -151 32 -136Q21 -141 10 -134"/>
          <ellipse cx="24" cy="-126" rx="8" ry="9" fill="${ivory}" stroke="${ink}" stroke-width="2"/>
          <circle cx="28" cy="${i===4 ? -124 : -128}" r="4" fill="${ink}"/>
          <ellipse cx="29" cy="-103" rx="5" ry="4" fill="${ink}"/>`}
        </g>
        <path fill="${red}" stroke="${ink}" stroke-width="3" d="M6 -82L-9 -91L-10 -73L6 -79L23 -71L22 -88Z"/>
        <path fill="${red}" stroke="${ink}" stroke-width="2" d="M-28 -65Q-38 -78 -26 -76Q-22 -88 -15 -76Q-4 -74 -15 -64Q-19 -57 -28 -65Z"/>
        <path stroke="${gold}" stroke-width="2" fill="none" d="M-25 -70q-1 -7 5 -4q6 4 -2 6"/>
        ${i<2 ? `<path fill="${ink}" stroke="${paper}" stroke-width="3" d="M-35 -77Q-63 -56 -44 -17Q-30 4 19 -38L5 -54L-27 -43L-22 -64Z"/>
        <path fill="${teal}" d="M-42 -61L-42 -34L-24 -38L-35 -29L-27 -26L-41 -24Q-53 -43 -42 -61"/>
        <path fill="${ivory}" stroke="${ink}" stroke-width="3" d="M-6 -51L8 -59L11 -73Q17 -79 20 -63L37 -70Q45 -69 36 -61Q46 -57 33 -49L12 -38Z"/>
        <path stroke="#745438" stroke-width="2" fill="none" d="M36 -61L25 -56M36 -54L26 -50M3 -55L14 -42"/>` : ""}
      </g>
    </g>`;
    return `<defs>
      <linearGradient id="${tag}silk">
        <stop stop-color="#4a2921" stop-opacity=".85"/>
        <stop offset=".23" stop-color="${paper}" stop-opacity=".11"/>
        <stop offset=".34" stop-color="${ivory}" stop-opacity=".62"/>
        <stop offset=".49" stop-color="${paper}" stop-opacity=".15"/>
        <stop offset=".60" stop-color="${ivory}" stop-opacity=".65"/>
        <stop offset=".655" stop-color="${ivory}" stop-opacity=".9"/>
        <stop offset=".73" stop-color="${ivory}" stop-opacity=".59"/>
        <stop offset=".91" stop-color="#8f4e2f" stop-opacity=".39"/>
        <stop offset="1" stop-color="#4a2921" stop-opacity=".89"/>
      </linearGradient>
      <radialGradient id="${tag}shine">
        <stop stop-color="${paper}" stop-opacity=".55"/>
        <stop offset="1" stop-color="${paper}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${tag}glow">
        <stop stop-color="#fff8d0"/><stop offset="1" stop-color="#ffe394" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${tag}sky" x2="0" y2="1">
        <stop stop-color="${ink}"/><stop offset=".65" stop-color="${teal}"/><stop offset="1" stop-color="#88a188"/>
      </linearGradient>
      <linearGradient id="${tag}boards" x2="0" y2="1">
        <stop stop-color="#925c38"/><stop offset=".52" stop-color="${paper}"/><stop offset="1" stop-color="#925c38"/>
      </linearGradient>
    </defs>
    <g stroke-linejoin="round" stroke-linecap="round">
      ${sky}${curtain}${floor}${arch}<g transform="translate(960 0) scale(-1 1)">${arch}</g>
      ${motion}${rope}${chandelier}${shards}${actor}
      ${crown}
    </g>`;
  };
})();

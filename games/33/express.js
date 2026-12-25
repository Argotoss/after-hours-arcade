// The night express. All coordinates are local to the film frame.
(() => {
  const ink = '#181e20', paper = '#efd9a5', teal = '#376060', brass = '#bd8645';
  const repeat = (count, draw) => Array.from({length: count}, (_, k) => draw(k)).join('');

  function stationClock() {
    return `
      <g transform="translate(735 56)">
        <path d="M-5-62H5v22H-5ZM-16-43v-7H16v7L0-33Z"/>
        <path d="M-13 43H13L5 49 0 55-5 49Z"/>
        <circle r="48"/>
        <circle r="44" fill="${brass}"/>
        <circle r="40" stroke="${ink}" stroke-width="4" fill="${paper}"/>
        <path d="M-35-9A36 36 0 0 1 32-16Q0-40-35-9Z" fill="#c59b5c"/>
        ${repeat(60, k => `<path d="M0-36v${k % 5 ? 2 : 7}" transform="rotate(${k*6})" stroke="${ink}" stroke-width="${k % 5 ? 1 : 3.4}"/>`)}
        <circle r="25" fill="none" stroke="${brass}" stroke-width="1.25"/>
        <path d="M-21-13L-13-5-1 3 2-2-9-11ZM-5 7L4 0 14-29 1-7Z"/>
        <circle r="4.5"/><circle r="1.7" fill="${brass}"/>
        <path d="M-42-9Q-36-36-10-42M38 20l-7 9" stroke="${paper}" fill="none" stroke-width="2"/>
      </g>`;
  }

  function station() {
    return `
      <rect width="960" height="500" fill="#d4b377"/>
      <path fill="${paper}" d="M40 316L702 0H816L263 325ZM413 342L883 0H933L536 337ZM639 323L960 52V322Z"/>
      <path fill="#f9e6b5" d="M514 273L827 16H860L603 276ZM685 293L960 84V195L811 297Z"/>
      <g fill="#96865c">
        <path d="M407 170L532 168V181L621 134 674 165V150H684V171L728 191V203L797 209V193L880 157 960 179V312H401Z"/>
        <path d="M550 166v-49h14v47ZM545 120v-8h24v8ZM857 183v-57h10v57ZM853 127v-7h18v7Z"/>
      </g>
      <path d="M525 186L621 134 722 191M802 194L881 157 960 178" stroke="#766949" fill="none" stroke-width="4"/>
      <path fill="#d9bd84" d="M580 174L621 147 665 174Z"/>
      ${repeat(15, n => `<path fill="#debf83" d="M${540 + 27*n} 218v-20a9 9 0 0 1 18 0v20Z"/>`)}
      <path fill="#68725d" d="M418 224H960V234H418ZM423 244H960V311H423Z"/>
      <path fill="${ink}" d="M0 0H960V14L657 84 272 12 0 75Z"/>
      <path d="M0 98L255 19 658 92 960 14M0 140L257 51 660 126 960 50" fill="none" stroke="${ink}" stroke-width="7"/>
      <path d="M255 19l43 39 37-24 43 39 37-24 43 39 37-24 43 39 37-24 43 39 40-26 35 27 34-44 35 26 34-43 35 26 34-44 35 26 34-42 26 26" fill="none" stroke="${ink}" stroke-width="4"/>
      <path d="M386 60L642 108M818 70L976 31" fill="none" stroke="#fff0bf" stroke-width="2.5"/>
      <path d="M653 86h12v145h-12ZM638 126h43v9l-12 8h-18l-13-8Z" fill="#7c7555"/>
      <path d="M960 23H939V307H960ZM927 61L835 83 824 78 923 49ZM944 58C884 69 866 97 853 127 879 90 907 78 944 84Z"/>
      <path d="M941 184Q924 123 864 120Q898 93 940 94ZM932 122a17 17 0 1 0-34 0 17 17 0 1 0 34 0Z" fill="none" stroke="${ink}" stroke-width="5"/>
      <path d="M933 88h13v212h-13ZM920 89h40v17h-36ZM929 199h31v13h-31ZM923 264h37v45h-37Z"/>
      <path d="M938 110v82M935 219v38M929 274v26" stroke="${brass}" stroke-width="3"/>
      ${stationClock()}`;
  }

  function wheel(x, y, radius) {
    return `
      <g transform="translate(${x} ${y}) scale(${radius / 60})">
        <circle r="60"/><circle r="53" fill="${teal}"/><circle r="47"/>
        ${repeat(12, n => `<path d="M-5-7L-3-49H3L5-7Z" transform="rotate(${n*30})" fill="${teal}"/>`)}
        <circle r="19"/><circle r="12" fill="${brass}"/>
        <circle r="7"/>
        <path d="M-54-4A54 54 0 0 1 43-34M33 40L14 49" stroke="${paper}" fill="none" stroke-width="3"/>
      </g>`;
  }

  function boiler() {
    return `
      <path d="M107 76L383 142Q424 172 421 219L403 275 79 302Z"/>
      <path d="M137 88L381 148 401 174 194 140Z" fill="${teal}"/>
      <path d="M177 110L383 156M206 136L396 168M210 242L410 237" stroke="#719186" stroke-width="2.5"/>
      <path d="M153 89L382 144" stroke="${paper}" stroke-width="3"/>
      ${repeat(4, n => `<g transform="translate(${211 + n*45} ${102 + n*11}) scale(${1-n*.055} ${1-n*.065})">
        <path d="M-7 0Q46 41 28 148L41 150Q58 54 7 3Z" stroke="${ink}" stroke-width="4" fill="${teal}"/>
        <path d="M-4 3Q39 35 33 122" fill="none" stroke="${brass}" stroke-width="4"/>
        <circle cx="31" cy="69" r="3" fill="${paper}"/>
      </g>`)}
      <path d="M210 186L418 198M210 213L415 217" stroke="${ink}" stroke-width="12"/>
      <path d="M210 183L418 195M210 210L415 214" stroke="${brass}" stroke-width="3.5"/>
      <path d="M188 258L440 243 457 260 219 281ZM209 274H441L437 282 218 290Z"/>
      <path d="M189 260L440 245" fill="none" stroke="${paper}" stroke-width="3"/>
      ${repeat(14, n => `<circle cx="${224+n*15}" cy="${268-n*.8}" r="2" fill="${brass}"/>`)}
      <g transform="translate(114 198)">
        <ellipse rx="119" ry="122"/>
        <ellipse rx="110" ry="111" fill="${teal}" stroke="${brass}" stroke-width="5"/>
        <ellipse rx="94" ry="96" stroke="${ink}" stroke-width="9"/>
        <path d="M-82-11A84 84 0 0 1 77-30Q9-102-82-11Z" fill="#466a65"/>
        <path d="M-110-28A111 111 0 0 1 54-97M65-90l9 8M-73-48Q-37-98 31-81" fill="none" stroke="${paper}" stroke-width="3"/>
        <path d="M84 12A85 85 0 0 1-56 67Q32 109 84 12Z" fill="${teal}"/>
        <g fill="none" stroke="#52736c" stroke-width="1.7">
          <path d="M-78 3l12 15M-77-7l19 28M-71-9l19 30M-64-9l13 22M-56-8l9 15"/>
          <path d="M-62 52l9 9M-56 50l16 17M-49 49l18 19M-43 47l17 18M-37 47l13 12"/>
          <path d="M60-20l15 19M55-17l19 24M53-10l20 24M52-2l14 18M51 5l8 10"/>
        </g>
        ${repeat(28, k => `<g transform="rotate(${k * 360 / 28})">
          <circle cy="-102" r="4.3"/><circle cy="-103" r="2.7" fill="${paper}"/>
        </g>`)}
        <path d="M-98-44H-58L0-17 63-44H102V-31H66L0-6-61-32H-99ZM-101 35H-56L-14 16H11L63 35H98V45H62L1 26-55 45H-101Z" stroke="${ink}" fill="${teal}" stroke-width="5"/>
        <path d="M-84-41H-58L-27-28M32-27L65-40H78M33 28L64 38H80" fill="none" stroke="${paper}" stroke-width="2.6"/>
        <path d="M-86-52H-74V-27H-86ZM-86 27H-74V52H-86ZM83-49H97V-27H83ZM83 27H97V50H83Z" stroke="${ink}" stroke-width="4" fill="${brass}"/>
        <circle r="46"/><circle r="39" fill="${brass}"/><circle r="33"/>
        <circle r="26" fill="${paper}"/><circle r="18" fill="#fff1cb"/>
        <path d="M-101-2L-21-5 4-68 5-6 69-2 6 3 2 47-3 5Z" fill="#fff1cb" opacity=".8"/>
        <path d="M-37-6Q-30-38 0-37M-8 39A40 40 0 0 0 34 19" fill="none" stroke="${paper}" stroke-width="3"/>
        <path d="M-18 68L0 60 18 68 0 76Z" fill="${brass}"/>
      </g>`;
  }

  function engine() {
    return `
      <path d="M-10 300L519 265V327L0 360Z" fill="#84613b"/>
      ${wheel(385, 292, 46)}${wheel(282, 293, 56)}
      <path d="M184 297L397 283 403 299 179 315Z" stroke="${ink}" stroke-width="5" fill="${brass}"/>
      <path d="M207 298L390 286" stroke="${paper}" stroke-width="3"/>
      <circle cx="282" cy="299" r="9"/><circle cx="282" cy="299" r="4" fill="${paper}"/>
      <path fill="#f3dfaf" d="M154 65Q104 28 161 7Q186-13 221 9Q257-3 279 17Q317-1 343 33Q386 13 423 48Q496 33 511 72Q544 64 560 93Q521 82 511 110L286 109 214 69Z"/>
      <path fill="#b59763" d="M184 42Q174 12 218 15Q197 20 203 32Q216 23 237 29Q267 11 288 37Q326 14 356 54Q301 37 276 59L201 62Z"/>
      <path d="M329 76L473 110 480 256 354 262Z"/>
      <path d="M343 88L464 121V251L351 255Z" fill="${teal}"/>
      <path d="M309 68L326 60 490 103 493 119 314 77Z"/>
      <path d="M324 65L484 107M365 93L466 121" stroke="${brass}" stroke-width="3"/>
      ${[361, 417].map((x, k) => `<g transform="translate(${x} ${104+k*15})">
        <path d="M0 1L43 12V75L0 67Z" fill="${paper}" stroke="${ink}" stroke-width="7"/>
        <path d="M3 7L39 16V35L2 50Z" fill="#d2a463"/>
        <path d="M15 5V68M0 22L42 32" stroke="${ink}" stroke-width="4"/>
      </g>`).join('')}
      <path d="M238 119L250 106V92Q250 65 278 67Q304 70 304 96V120L319 139Z"/>
      <path d="M255 94Q259 67 287 76L293 83Q269 76 265 96V109L255 107Z" fill="${brass}"/>
      <path d="M243 109L302 122M254 94L300 105" stroke="${paper}" stroke-width="3"/>
      <path d="M312 138V98L308 92V77L328 80V98L324 99V138Z"/>
      <path d="M132 31L231 43 229 58 211 81 211 118 145 100 151 73 133 50Z"/>
      <path d="M145 55L163 76 157 93 178 98 181 76 171 58Z" fill="${teal}"/>
      <path d="M137 43L225 55M152 72L209 80" fill="none" stroke="${brass}" stroke-width="6"/>
      <path d="M138 38L191 44M155 69L178 72" fill="none" stroke="${paper}" stroke-width="3"/>
      ${boiler()}
      <path d="M0 296L223 286 254 316 0 350Z"/>
      <path d="M0 312L217 299 234 311 0 331Z" fill="${teal}"/>
      <path d="M0 307L216 295M0 336L216 318" stroke="${brass}" stroke-width="4"/>
      <path d="M8 312L46 310V340H8ZM177 300L210 298V328H177Z" stroke="${ink}" stroke-width="8"/>
      ${steam()}`;
  }

  function steam() {
    return `
      <path fill="#e1c38a" d="M361 325Q317 296 367 274Q367 223 420 233Q407 190 466 179Q448 153 485 128Q512 88 557 115Q623 103 630 158Q675 145 684 193Q703 160 755 175Q809 143 845 194Q881 166 895 223Q948 211 936 278L960 275V322Z"/>
      <path fill="${paper}" d="M423 334Q370 311 410 282Q365 248 445 232Q415 199 463 196Q441 138 502 138Q498 103 537 112Q581 87 621 140Q655 125 663 179Q695 145 721 171Q731 125 785 147Q821 110 872 146Q913 150 900 203Q937 205 919 244Q948 244 960 261V321Z"/>
      <path fill="#f9e6b5" d="M369 328Q331 305 398 291Q394 247 466 251Q456 225 483 212Q502 196 536 229Q529 189 579 186Q577 148 608 158Q647 169 630 200Q705 183 713 248Q731 208 781 215Q797 179 835 206Q873 193 884 241Q909 233 917 267Q953 257 960 296V323Z"/>
      <path fill="#d6b273" d="M322 336Q303 315 351 312Q360 283 388 302Q405 278 434 289Q432 262 480 272Q488 246 517 257Q470 258 491 290Q402 278 441 308Q400 290 382 319ZM571 323Q528 283 593 278Q597 246 632 251Q662 217 692 252Q661 231 641 266Q594 252 609 293Q564 282 571 323ZM749 314Q723 290 759 279Q761 243 788 254Q807 215 837 242Q810 234 798 267Q761 262 779 291Q749 286 749 314ZM881 315Q857 285 899 283Q911 263 926 287Q944 280 960 290V317Z"/>
      <path d="M344 281Q320 300 348 304M400 271Q374 238 419 238M445 231Q419 212 454 206M476 186Q464 156 489 155M895 170Q887 135 844 150" fill="none" stroke="#f9e6b5" stroke-width="5"/>`;
  }

  function platform() {
    return `
      <path d="M0 353L960 305V500H0Z" fill="#d7b373"/>
      <path d="M0 340L960 304V316L0 376Z"/>
      <path d="M0 351L960 307" stroke="${paper}" stroke-width="4"/>
      <path d="M0 386L960 319V333L349 405ZM0 477L960 352V382L430 476 300 500H0ZM661 500L960 433V448L811 500Z" fill="${paper}"/>
      <path d="M0 500L632 333 457 421 827 342 587 425 960 360V386L339 500Z" fill="#f3d9a1" opacity=".8"/>
      <path d="M0 398L960 327M0 471L960 362M380 500L960 412M968 476L871 315M672 500L759 323M318 500L656 328M0 490L531 335" fill="none" stroke="#a27e48" stroke-width="2.5"/>
      <path d="M960 331L483 367M960 366L259 445M432 497L960 418M680 499L764 326" fill="none" stroke="#f8e6b5" stroke-width="3"/>
      <path d="M329 499L435 441 412 460ZM883 339L929 422 903 367ZM745 353L722 398 739 379ZM792 437L940 417 898 426Z" fill="#8a693b"/>
      <path d="M0 402L149 385 24 390 0 389ZM15 495L240 472 95 500H0ZM173 500L356 462 212 500ZM811 500L960 461V500Z" fill="#ac8246"/>
      <g fill="#916c39">
        ${repeat(27, k => `<path transform="translate(${(k*199+15)%948} ${354+(k*43)%146}) skewY(-8)" d="M0 0h${12+k%8*6}l-9 ${k%3+1}Z"/>`)}
      </g>
      <path d="M0 453L98 430 449 428 456 445 407 457 282 469 219 466 48 489 0 485Z"/>
      <path d="M5 493L229 468 86 489ZM200 485L422 456 345 473 318 470Z"/>
      <path d="M0 467L82 458 36 468 0 471ZM242 459L293 456 255 463Z" fill="${teal}"/>`;
  }

  function label(x, y) {
    return `<g transform="translate(${x} ${y}) rotate(-9)">
      <path d="M0 11Q-14-27 4-28Q19-25 0 11" fill="none" stroke="${ink}" stroke-width="7"/>
      <path d="M0 11Q-14-27 4-28Q19-25 0 11" fill="none" stroke="${paper}" stroke-width="3"/>
      <path d="M-13 6H21L39 26V87H-28L-31 22Z" opacity=".7"/>
      <path d="M-14 0H14L32 18V79H-32V18Z" fill="#bc3928" stroke="${ink}" stroke-width="5"/>
      <path d="M-30 75V19L-13 2H13L30 19V76" fill="none" stroke="#ffd99b" stroke-width="2"/>
      <path d="M28 34V75H-27L-20 71 22 70Z" fill="#912b20"/>
      <path d="M-25 61V21L-13 9M-21 65H8" stroke="#e9633a" stroke-width="2.5" fill="none"/>
      <circle cy="15" r="8" fill="${paper}" stroke="${ink}" stroke-width="2"/><circle cy="15" r="3.5"/>
      <path d="M-4-7Q-4 9 0 14" stroke="${paper}" stroke-width="3" fill="none"/>
    </g>`;
  }

  function strap(x, dark) {
    const hide = dark ? '#b88443' : '#412e20';
    return `
      <g transform="translate(${x} 0)">
        <path d="M-10 115V10L7-5H24L10 10V115Z" fill="${hide}" stroke="${ink}" stroke-width="3"/>
        <path d="M-6 112V12L10-3M6 110V13" fill="none" stroke="${dark ? paper : brass}" stroke-width="1.6" stroke-dasharray="3 4"/>
        <path d="M-6 9L7-3H17L5 9Z" fill="${dark ? '#e2bb72' : '#765033'}"/>
        <path d="M-8 39H8V65L0 73-8 65Z" fill="${hide}" stroke="${ink}" stroke-width="2"/>
        <rect x="-13" y="24" width="26" height="27" rx="4" fill="${brass}" stroke="${ink}" stroke-width="3"/>
        <path d="M-8 30H8V43H-8Z" stroke="${paper}" stroke-width="3"/>
        <path d="M0 29V38" stroke="${brass}" stroke-width="3"/>
        <circle cy="59" r="2" fill="${paper}"/>
        ${repeat(3, k => `<circle cy="${83+k*10}" r="2" fill="${dark ? ink : brass}"/>`)}
      </g>`;
  }

  function corner(x, y, dx, dy, dark) {
    return `
      <g transform="translate(${x} ${y}) scale(${dx} ${dy})">
        <path d="M0 22V6Q0 0 6 0H22Q23 19 0 22Z" fill="${dark ? brass : '#443829'}" stroke="${ink}" stroke-width="3"/>
        <path d="M3 15V7Q3 3 12 3H17" fill="none" stroke="${dark ? paper : brass}" stroke-width="2"/>
        <circle cx="10" cy="10" r="2.8" fill="${dark ? ink : paper}"/>
      </g>`;
  }

  function suitcase(x, y, dark, tagged) {
    const body = dark ? teal : '#cc904c';
    const side = dark ? '#253d3d' : '#905a30';
    return `
      <g transform="translate(${x} ${y})">
        <path d="M0 10L22-6H190Q200-6 200 4V102L179 116H0Z" stroke="${ink}" stroke-width="6" fill="${side}"/>
        <path d="M0 11L24-4H190L174 11Z" fill="${dark ? '#74988a' : '#f1c97e'}"/>
        <path d="M178 37L199 24M185 31V9L197 0M186 39V101L195 96" fill="none" stroke="${ink}" stroke-width="4"/>
        <path d="M191 35V91M182 38L197 29" stroke="${dark ? teal : brass}" stroke-width="3"/>
        <rect width="177" height="106" y="10" rx="8" fill="${body}" stroke="${ink}" stroke-width="6"/>
        <path d="M4 35V18L167 14 99 23 37 25ZM8 69V43H95Z" fill="${dark ? '#55796f' : '#dbaa60'}"/>
        <path d="M4 111V99L41 95 54 90 40 101 105 93 173 62V111Z" fill="${side}"/>
        <path d="M8 106H169V42M5 30H171" fill="none" stroke="${dark ? '#80968a' : '#e8b769'}" stroke-width="1.7" stroke-dasharray="4 4"/>
        <path d="M112 103l15-12M120 103l10-8M127 103l6-5M55 103l10-7M63 103l18-11M73 103l14-9M82 103l11-8" fill="none" stroke="${dark ? teal : brass}" stroke-width="1.5"/>
        <path d="M6 37H175" stroke="${ink}" stroke-width="5"/>
        <path d="M5 15H170M6 42H170" stroke="${paper}" stroke-width="2" opacity=".75"/>
        <path d="M9 85l9-10-4 9 7-5-7 12ZM48 54l15-6-10 8ZM119 25l12-5-6 6ZM94 101l28-9-11 7ZM163 60l9-11-3 10ZM47 85l21-7-10 6Z" fill="${dark ? '#78907e' : '#e9b46b'}"/>
        <path d="M12 69L18 60M58 93L75 86M95 63L114 54M122 87L132 75M165 87L171 68" stroke="${side}" stroke-width="2.4"/>
        ${strap(34, dark)}${strap(143, dark)}
        ${corner(0, 10, 1, 1, dark)}${corner(177, 10, -1, 1, dark)}
        ${corner(0, 116, 1, -1, dark)}${corner(177, 116, -1, -1, dark)}
        <path d="M56 5V-10Q56-22 68-22H110Q122-22 122-10V5" stroke="${ink}" stroke-width="13" fill="none"/>
        <path d="M53-7Q53-25 68-25H109Q119-25 121-18" fill="none" stroke="${dark ? '#88988a' : brass}" stroke-width="2.5"/>
        <path d="M47 6L51-3H62L67 6ZM111 6L116-3H127L131 6Z" fill="${brass}" stroke="${ink}" stroke-width="3"/>
        <rect x="74" y="24" width="29" height="28" rx="4" fill="${brass}" stroke="${ink}" stroke-width="3"/>
        <path d="M78 47V29H99" stroke="${paper}" stroke-width="2.5" fill="none"/>
        <circle cx="88" cy="36" r="4.5"/><path d="M87 36H89L92 45H84Z"/>
        ${tagged ? label(87, 5) : ''}
      </g>`;
  }

  // Knee position, ankle position, boot pitch, clearance above the paving.
  const strides = [
    [[25, 55, -9, 0], [-32, -78, 23, 0]],
    [[-4, -4, 0, 0], [20, -32, 24, 9]],
    [[-32, -73, 21, 0], [24, 54, -10, 0]],
    [[19, -23, 22, 11], [3, 5, 0, 0]],
    [[27, 58, -7, 0], [-34, -72, 17, 0]]
  ];

  function trouser([knee, ankle, pitch, lift], far) {
    const angle = pitch * Math.PI / 180;
    const y = 442 - lift - 16 * Math.cos(angle) - (pitch < 0 ? -15 : 36) * Math.sin(angle);
    return `
      <path d="M-34 310L8 306 ${knee+19} 351 ${knee+17} 361 ${ankle+14} ${y-11}
          l-3 7 6 7 -32 3 -2-12 L${knee-15} 368 ${knee-21} 359Z"
        fill="${far ? '#314b4a' : ink}" stroke="${ink}" stroke-width="5"/>
      <path d="M${knee+12} 364L${ankle+9} ${y-14} ${knee+4} 371 ${knee-3} 368Z" fill="${far ? '#648177' : teal}"/>
      <path d="M${knee-13} 368l22 4-17 3ZM${ankle-11} ${y-10}l22 4-22 2Z" fill="${far ? ink : teal}"/>
      <g transform="translate(${ankle} ${y}) rotate(${pitch})">
        <path d="M-15-6L10-9 19 1Q25 3 35 6L39 11 37 16H7L-1 13-2 16H-15L-17 11Z"/>
        <path d="M-14 9L32 12M10 1L18 3" fill="none" stroke="${teal}" stroke-width="2.5"/>
        <path d="M21 5l10 3-9-1Z" fill="${paper}"/>
      </g>`;
  }

  function fedora() {
    return `
      <path d="M-28 146L23 141 35 157 33 165 44 179 34 181 35 186 31 187 33 192 28 199 11 198 7 211-24 194Z" fill="${paper}" stroke="${ink}" stroke-width="4"/>
      <path d="M-34 141L36 153 34 167 15 165 9 176 8 185 0 174-5 190-19 195-28 184-34 161Z"/>
      <path d="M-4 178Q-16 171-9 163Q-4 160 0 170" fill="${brass}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M12 164L26 170 20 173 21 181 10 174ZM14 190L28 197 8 197Z" fill="${brass}"/>
      <path d="M22 164L34 168 29 172 25 171ZM22 185Q30 178 39 186L42 189 33 188ZM11 195L25 203 10 206Z"/>
      <path d="M-39 140L-32 119Q-29 109-19 111L0 115 24 114Q33 115 39 145L75 158Q63 167 15 159L-53 148Q-76 143-75 132Z"/>
      <path d="M-36 130Q-15 136 33 137L37 146Q-6 145-39 139Z" fill="${brass}"/>
      <path d="M-28 130L-24 116 5 119 22 117 29 126 11 120-6 125Z" fill="${teal}"/>
      <path d="M-68 139Q-32 150 1 152M24 153L48 157" stroke="#68887e" stroke-width="2.4" fill="none"/>
      <path d="M-27 133L-14 135-11 142-30 139Z"/>
      <path d="M-25 135L-17 136" stroke="${paper}" stroke-width="2"/>
    `;
  }

  function scarf(i) {
    const flutter = [4, -4, 1, 7, 0][i];
    return `
      <g transform="rotate(${flutter} -25 197)">
        <path d="M-26 187Q-54 188-86 176Q-118 166-147 185L-129 202Q-109 184-83 194Q-53 213-19 211Z" fill="${teal}" stroke="${ink}" stroke-width="5"/>
        <path d="M-147 181Q-117 162-86 172L-61 180" fill="none" stroke="${paper}" stroke-width="2.5"/>
        <path d="M-40 193Q-65 191-89 181Q-113 174-136 185L-114 182Q-92 182-82 189Z" fill="#80a095"/>
        <path d="M-131 179l12 15M-120 176l12 13M-92 178l8 14M-85 181l8 14" stroke="${paper}" stroke-width="2" fill="none"/>
        ${repeat(5, n => `<path d="M${-146+n*4} ${185+n*4}l-9 5" stroke="${ink}" stroke-width="2.9"/>`)}
      </g>
      <path d="M-44 186Q-22 178 18 201L13 218-21 217Z" stroke="${ink}" stroke-width="5" fill="${teal}"/>
      <path d="M-24 190L10 203-3 203ZM-8 209L15 205 14 210Z" fill="#86a699"/>`;
  }

  function overcoat() {
    return `
      <path d="M-49 193L-65 218-58 268-86 316-119 342-62 355-57 349-58 358-6 365 23 350 59 342 27 271 35 224 18 202-10 213Z"/>
      <path d="M-30 207L-54 215-48 257-61 289-87 325-109 339-71 344-51 334-20 276Z" fill="${teal}"/>
      <path d="M-27 260L-11 274-35 333-64 351-48 318Z"/>
      <path d="M-19 285L-42 345-13 305 1 287ZM16 281L42 336 26 340 9 289ZM-7 316L-29 355-12 354Z" fill="${teal}"/>
      <path d="M-41 304L-80 340M-48 288L-67 318M-9 324L-20 343M10 309L18 332" fill="none" stroke="#638176" stroke-width="2"/>
      <path d="M-82 335l-2 7M-76 330l-3 12M-70 325l-4 17M-64 321l-4 17M-58 318l-5 18M-53 315l-4 14M-47 309l-4 15" fill="none" stroke="${ink}" stroke-width="2"/>
      <path d="M-51 266L-14 272 27 263 28 276-18 284-52 278Z" fill="#233838" stroke="${ink}" stroke-width="4"/>
      <path d="M-44 271L-107 274-99 263-44 265Z" stroke="${ink}" stroke-width="4" fill="${teal}"/>
      <path d="M-55 277L-28 280M-96 268h27" stroke="#779187" stroke-width="2"/>
      <path d="M-18 213L12 211 19 244Z" fill="${paper}"/>
      <path d="M-6 211L7 213 6 219 17 234 12 230Z"/>
      <path d="M-28 215L-55 183-20 189 15 245-27 221-15 217ZM15 198L38 219 27 223 35 231 17 246 23 220Z" fill="${teal}" stroke="${ink}" stroke-width="4"/>
      <path d="M-46 190L-25 196-5 220-29 200Z" fill="#8da093"/>
      <path d="M-53 204L-63 226-60 244-58 226-46 216ZM-65 294L-93 324-74 309Z" fill="#53756d"/>
      <path d="M-7 289L8 343M5 281L20 318M-63 348L-93 343" fill="none" stroke="#526f68" stroke-width="2"/>
      ${[[3,292],[20,288],[8,312],[26,307]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${brass}"/>`).join('')}`;
  }

  function armAndUmbrella() {
    return `
      <path d="M44 265C34 235 62 237 66 256L97 430" stroke="${ink}" stroke-width="7" fill="none"/>
      <path d="M43 248Q55 232 64 253" fill="none" stroke="${brass}" stroke-width="4"/>
      <path d="M71 287Q84 285 87 296L96 398 97 412 91 413 57 303Q55 296 62 292L63 283Z"/>
      <path d="M63 296L67 301 78 296 82 300 91 388ZM66 302L87 390 70 336Z" fill="${teal}"/>
      <path d="M73 292L88 370M80 296L84 316" stroke="#85978a" stroke-width="2"/>
      <path d="M65 327L88 323M91 408L97 407" stroke="${brass}" stroke-width="4"/>
      <path d="M-53 215Q-34 201-20 228L-8 250 35 246 47 276 2 290Q-22 295-38 285L-59 244Z" fill="${teal}" stroke="${ink}" stroke-width="6"/>
      <path d="M-46 219Q-24 218-19 247L-35 232-44 236ZM-41 269L-19 279 28 263 38 274 3 285-28 286Z"/>
      <path d="M-43 247L-12 256-19 261ZM-47 254L-26 261-21 269ZM-13 255L27 251 30 255-12 260Z" fill="#789789"/>
      <path d="M21 249L33 277 46 272 36 246Z" stroke="${ink}" stroke-width="5"/>
      <path d="M34 249L43 247 52 267 44 271Z" fill="${paper}"/>
      <path d="M43 247L52 243 64 248 71 258 66 267 53 270 48 267Z" fill="${paper}" stroke="${ink}" stroke-width="4"/>
      <path d="M53 248L63 253 67 262M52 255L60 258 62 265M51 261L57 266" stroke="#9e7039" stroke-width="2" fill="none"/>
      <circle cx="31" cy="266" r="3.5" fill="${brass}"/>
    `;
  }

  function traveller(i) {
    const x = 525 + i * 80;
    const [far, near] = strides[i];
    return `<g transform="translate(${x} 0)">
      <path d="M-77 434L76 430 94 435-168 468-233 461Z" opacity=".85"/>
      <path d="M-167 469L-35 456-101 467-248 479ZM-220 456L-68 437-180 454Z"/>
      ${trouser(far, true)}${trouser(near, false)}
      <g transform="translate(0 ${i % 2 ? -4 : 0})">
        ${fedora()}${scarf(i)}${overcoat()}${armAndUmbrella()}
      </g>
    </g>`;
  }

  window.drawExpress = function (i, switchAt=3) {
    return `<g fill="${ink}" stroke-linecap="round" stroke-linejoin="round">
      ${station()}${engine()}${platform()}${traveller(i)}
      ${suitcase(32, 346, false, i < switchAt)}
      ${suitcase(251, 337, true, i >= switchAt)}
    </g>`;
  };
})();

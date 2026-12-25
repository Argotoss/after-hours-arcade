'use strict';

const Postcards = (() => {
  let edition = 0;
  const repeat = (n, mark) => Array.from({length:n}, (_, i) => mark(i)).join('');
  const oval = (x,y,rx,ry,fill,opacity=1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="none" opacity="${opacity}"/>`;

  // A fresh set of inks for every print, including when two copies share a page.
  function palette() {
    const prefix = 'gs-postcard-' + (++edition) + '-';
    const defs = [];
    function ink(shape, attributes, contents) {
      const id = prefix + defs.length;
      defs.push(`<${shape} id="${id}" ${attributes}>${contents}</${shape}>`);
      return 'url(#' + id + ')';
    }
    function linear(colors, across=false) {
      const stops = colors.split(' ');
      return ink('linearGradient', across?'x2="100%" y2="0%"':'x2="0%" y2="100%"',
        stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join(''));
    }
    const halo = color => ink('radialGradient','',
      `<stop stop-color="${color}"/><stop offset=".45" stop-color="${color}" stop-opacity=".36"/>
       <stop offset="1" stop-color="${color}" stop-opacity="0"/>`);
    const hatch = ink('pattern','width="5" height="6" patternUnits="userSpaceOnUse"',
      '<path d="M-1 7L6-1M4 7L11-1M-6 7L1-1" stroke="#031225" stroke-width="1.1"/>');
    const tooth = ink('pattern','width="53" height="39" patternUnits="userSpaceOnUse"',
      `<path d="M3 9h2m4 8h1m8-14h3m12 29h2m3-23h1m6 11h4m-47 8h4m9 7h1m6-11h3m6-10h1m15 19h2" stroke="#ffedbd"/>
       <path d="M6 4h3m-7 15h1m12-8h2m9 5h4m-8 15h1m15-7h4m-9-21h1m13 9h3M9 33h3m32 3h1" stroke="#041027" stroke-width="1.4"/>`);
    return {defs,linear,hatch,tooth,gold:halo('#ffb34e'),ice:halo('#71eeff')};
  }

  const spark = (x,y,r,color='#fff7d6') =>
    `<path transform="translate(${x} ${y}) scale(${r})" fill="${color}" d="M0-1L.13-.14 .85 0 .13 .14 0 1 -.13 .14 -.85 0 -.13-.14Z"/>`;

  function stars(x,y,w,h,n) {
    return `<g transform="translate(${x} ${y})" stroke-linecap="round" stroke="#dcfaff">
      ${repeat(3, j=>`<path opacity="${.4+j*.22}" stroke-width="${.8+j*.55}" d="${repeat(n>>j,i=>
        'M'+((i*71+i*i*3+j*41)%w)+' '+((i*29+Math.floor(i*i/7)+j*13)%h)+'h.1')}" />`)}
    </g>`;
  }

  function fir(x,y,h,color='#051325') {
    return `<path fill="${color}" transform="translate(${x} ${y}) scale(${h/100})"
      d="M-2 0L-1-17-21-12-13-22-17-21-7-34-18-29-8-44-13-42-5-55-11-52-4-67-8-65-3-78-5-77 0-100 5-79 3-81 9-64 4-66 12-51 6-54 15-38 8-42 17-28 7-33 20-16 13-20 18-13 2-17 2 0Z"/>`;
  }

  // The same trussed mount survives at the far end of the crossing.
  function dish(x,y,size,p) {
    return `<g transform="translate(${x} ${y}) scale(${size})" fill="#071729" stroke="#071729">
      <path d="M-21 34L-16 27H16L21 34ZM-16 27L-5-2H5L17 27H11L0 6-10 27Z"/>
      <path d="M-13 26L9 7M14 26L-8 7M-19 25H19M-16 21H16M-6 6V25" fill="none" stroke-width="1.7"/>
      <path d="M-18 25H-4M-12 21L-4 0M-8 10H8" stroke="#5191a6" fill="none"/>
      <g transform="rotate(-27)">
        <path d="M-56-24Q-2 33 56-24Z" fill="#102c43" stroke-width="2"/>
        <path d="M-56-24Q-2 33 56-24Z" fill="${p.hatch}"/>
        <path d="M-48-18L-6 4H7L49-18M-23-18L-6 3M23-18L6 3M-36-15Q0 5 36-15" stroke-width="2" fill="none"/>
        <ellipse cy="-24" rx="56" ry="7" fill="#28536b" stroke-width="2.2"/>
        <path d="M-55-25Q-2-36 55-25M-42-24L0-19 38-25" stroke="#9cd5d7" stroke-width=".9" fill="none"/>
        <path d="M-44-25L-2-60 44-25M-33-20L-2-59 32-20M-7-19L-2-60 6-19" fill="none" stroke-width="1.65"/>
        <path d="M-8-63H5L2-55H-5ZM-2-67V-62" stroke-width="1.6"/>
        ${oval(-2,-67,7,7,p.gold)}${oval(-2,-67,1.55,1.55,'#ffb071')}
        <circle cy="3" r="5" fill="#376075" stroke-width="2.3"/>
      </g>
      <path d="M-21 32H20" stroke="#345169" stroke-width="1.4"/>
    </g>`;
  }

  function flask(x,y,k,p) {
    const red = p.linear('#691d2c #c2342c #f15b37 #b62d29 #511528',true);
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M8-41Q19-44 18-36L17-21Q16-18 10-18" fill="none" stroke="#09152a" stroke-width="3.8"/>
      <path d="M9-42Q19-44 18-36" fill="none" stroke="#d87d46"/>
      <path d="M-8-50H8L12-46V-4Q12 0 7 0H-7Q-12 0-12-4V-46Z" fill="${red}" stroke="#161b29"/>
      <path d="M-11-43L-11-46-7-49H7L10-47-6-46-8-42V-8L-11-6Z" fill="#ff9560"/>
      <path d="M-9-44Q0-42 11-44M-8-8Q2-7 11-9" fill="none" stroke="#791a25" stroke-width=".8"/>
      <g transform="rotate(-6 0 -33)">
        <rect x="-7" y="-38" width="14" height="8" rx="1" fill="#f3c782"/>
        <path d="M-5-32L-2-36 0-34 2-37 5-32Z" fill="#763b33"/>
      </g>
      <path d="M2-27Q6-30 11-27L8-24 5-21 3-24Z" fill="#761f2d"/>
      <path d="M3-24L5-21 8-24" stroke="#ff8951" fill="none"/>
      <path d="M-12-5Q0-3 12-5V-2Q0 1-12-2ZM-9-51H9V-48H-9Z" fill="#334453"/>
      <path d="M-10-60Q0-62 10-60V-51Q0-49-10-51Z" fill="#193445" stroke="#0a1828"/>
      <path d="M-9-59H8V-54H-9Z" fill="#829998"/>
      <path d="M-5-59H-1V-54H-5Z" fill="#ebdbac"/>
      <path d="M-10-59H8M-10-51H2M-11-5L0-4M-7-58V-53" fill="none" stroke="#ffd795" stroke-width="1.4"/>
    </g>`;
  }

  function ledger(x,y,k,tilt) {
    return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${k})">
      <path d="M-36-10L-24-21H37V-10L27 0H-35Z" fill="#122638" stroke="#081427" stroke-width="2"/>
      <path d="M-33-10H26L36-19V-11L26-3H-33Z" fill="#e1ae6d"/>
      <path d="M-30-8H24V-6H-30ZM26-10L36-19V-11L26-3Z" fill="#fff1bc"/>
      <path d="M-36-11L-26-22H37L26-11Z" fill="#38727a"/>
      <path d="M-18-15L-14-19H11L7-15Z" fill="#e7c475"/>
      <path d="M-35-10H26L37-21M-28-11L-18-22" fill="none" stroke="#7ab9b1"/>
      <path d="M9-8H15L12 5 9 2 5 5Z" fill="#dc4734"/>
    </g>`;
  }

  function keep(s,p) {
    const outside = p.linear('#0e284c #3987a2 #a6e2d4 #facb90');
    const inside = p.linear('#813334 #e98043 #ffcf78 #fbac54');
    const wall = p.linear('#102940 #071424 #162533 #4b2d2c',true);
    const blue = p.linear('#6caeb7 #102b41');
    const amber = p.linear('#ffbe63 #663634');
    const mara = s.partner==='mara';
    return {
      label: `Two observatory doors open onto a moonlit radio dish and a town setting the table for supper. Twin ${mara?'red flasks':'ledgers'} sit between them.`,
      art: `
      <rect width="640" height="174" fill="#071324"/>
      <path d="M0 139H640V174H0Z" fill="#132030"/>
      <path d="M91 137H267L291 174H4Z" fill="${blue}"/>
      <path d="M373 137H549L636 174H349Z" fill="${amber}"/>
      <path d="M0 146H640M0 158H640M0 172H640M87 139L12 174M162 139L107 174M229 139L197 174M553 139L628 174M478 139L533 174M411 139L443 174" stroke="#071326" stroke-width="1.8" opacity=".66"/>
      <path d="M58 157H134M173 144H262M484 157H571M388 145H455M394 170H506" stroke="#ffe0a2" opacity=".53"/>
      <path d="M394 139H401L391 159 380 160ZM415 139H420L412 154 406 155ZM500 139H507L554 171H544ZM524 139H529L565 157H554Z" fill="#3a2330" opacity=".51"/>
      <rect x="88" y="13" width="181" height="126" fill="${outside}"/>
      ${stars(94,19,167,50,37)}
      ${oval(234,44,41,38,p.ice,.67)}
      <path d="M238 31A13 13 0 1 0 244 52Q224 53 238 31" fill="#fff6cd"/>
      ${spark(130,38,5)}${spark(211,29,3)}
      <path d="M90 72L164 66 138 71 158 71 90 75ZM204 63L267 55V59Z" fill="#b9ece2" opacity=".45"/>
      <path d="M88 74L111 86 135 77 179 98 218 79 238 87 270 66V133H88Z" fill="#37718a"/>
      <path d="M88 83L146 115 207 93 237 102 269 84V139H88Z" fill="#173f5c"/>
      <path d="M87 123L175 116 214 122 267 111V139H87Z" fill="#09243a"/>
      ${repeat(15,i=>fir(96+i*12,134,17+(i*17)%19,'#0d2a3f'))}
      ${dish(181,102,1,p)}
      ${fir(114,140,75)}${fir(96,144,99)}${fir(248,142,58)}${fir(257,141,71)}
      <path d="M88 134L141 129 188 132 228 128 267 131V139H88Z" fill="#061525"/>

      <rect x="371" y="13" width="181" height="126" fill="${inside}"/>
      ${oval(462,68,85,79,p.gold,.95)}
      <path d="M372 69L386 56 422 73 454 61 491 72 539 47 554 59V110H372Z" fill="#c66039"/>
      <path d="M374 85L392 68 405 78V67H412V82L419 89 445 70 477 90 500 69 516 80V58H520V48L524 40 528 48V58H533V78L550 65V116H374Z" fill="#843a34"/>
      <path d="M385 85H390V92H385ZM400 83H405V91H400ZM435 87H442V94H435ZM494 84H500V91H494ZM522 54H526V60H522ZM522 73H527V80H522Z" fill="#ffda79"/>
      <path d="M389 12V99M537 12V99M373 37H549M373 96H549" stroke="#622f31" stroke-width="4"/>
      <path d="M372 15H416Q404 55 382 74L393 132H372ZM550 15H506Q518 55 540 74L529 132H550Z" fill="#5b2431"/>
      <path d="M411 16Q398 58 379 71M511 16Q524 58 543 71" stroke="#e37740" fill="none" stroke-width="2"/>
      <path d="M461 13V38" stroke="#311c29" stroke-width="3"/>
      ${oval(461,53,43,38,p.gold)}${oval(461,53,10,7,'#fffacd')}
      <path d="M439 52Q442 42 455 38L457 34H465L467 38Q480 42 483 52Z" fill="#361c28"/>
      <path d="M440 52H482" stroke="#fff1aa" stroke-width="2"/>
      <path d="M445 56L409 102H513L477 56Z" fill="#ffea8b" opacity=".19"/>
      <path d="M374 112H550V139H374Z" fill="#592831"/>
      <path d="M406 106H516L512 116H509V139H504V116H419V139H414V116H408Z" fill="#251928"/>
      <path d="M411 100H512L520 105 524 121 508 118 492 122 430 118 405 122 402 105Z" fill="#d26d3e"/>
      <path d="M411 100H512L520 105H402ZM420 106H497L495 117 447 115 425 118Z" fill="#ffe696"/>
      <path d="M450 106H474L473 120 452 119Z" fill="#ab3933"/>
      <path d="M453 90H470L467 101H456ZM460 91Q448 78 449 75Q457 75 461 87Q460 71 470 70Q469 84 463 89L477 81Q477 89 463 92Z" fill="#39242a"/>
      <path d="M426 98H442L439 102H429ZM481 98H497L494 102H484Z" fill="#753131"/>
      <path d="M425 98H443M480 98H498" stroke="#fff8d2" stroke-width="2"/>
      <path d="M435 96Q427 93 433 88T432 79Q441 85 436 89T435 96ZM489 96Q483 92 489 87T488 78Q497 84 492 88T489 96Z" fill="#fff3bc" opacity=".82"/>
      ${[393,502].map(x=>`<path transform="translate(${x} 0)" fill="none" stroke="#251729" stroke-width="4" d="M0 139V94Q12 87 24 94V139M1 116H23M8 92V115M16 92V115"/>`).join('')}

      <path d="M0 0H640V14H0ZM265 10H375V139H265Z" fill="${wall}"/>
      <path d="M266 138V14H89V138M374 138V14H551V138" fill="none" stroke="#071727" stroke-width="8"/>
      <path d="M273 137V10H86V137M282 15V127" fill="none" stroke="#34596b" stroke-width="2"/>
      <path d="M367 137V10H554V137M358 15V127" fill="none" stroke="#aa6640" stroke-width="2"/>
      ${[false,true].map(flip=>`<g transform="${flip?'translate(640 0) scale(-1 1)':'translate(0 0)'}">
        <path d="M24 0L97 15V139L24 167Z" fill="#0d2032" stroke="#061121" stroke-width="5"/>
        <path d="M38 19L84 26V83L38 89ZM38 103L84 94V132L38 148Z" fill="#061325" stroke="${flip?'#694235':'#25425a'}" stroke-width="3"/>
        <path d="M96 16V138L25 166M53 90L82 86" stroke="${flip?'#ffbf6a':'#6aaac3'}" stroke-width="2" fill="none"/>
        <circle cx="48" cy="93" r="5" fill="${flip?'#e08a46':'#5891a0'}"/>
        <path d="M0 0H23V174H0Z" fill="${p.hatch}"/>
      </g>`).join('')}
      <path d="M288 1V123M300 1V123M340 1V123M352 1V123" fill="none" stroke="#030d1c" stroke-width="1.7" opacity=".55"/>
      <circle cx="320" cy="44" r="21" fill="#0a1422" stroke="#594d43" stroke-width="2"/>
      <circle cx="320" cy="44" r="17" fill="#d1ac76"/>
      <path d="M320 29V32M320 56V59M305 44H308M332 44H335M312 55L320 44 326 51" stroke="#132235" stroke-width="2.4" fill="none"/>
      <path d="M261 128H379V136H372V154H268V136H261Z" fill="#05101e"/>
      <path d="M261 128L275 121H365L379 128Z" fill="#725243"/>
      <path d="M262 129H318" stroke="#71b4be" stroke-width="2"/>
      <path d="M323 129H378" stroke="#ed9a56" stroke-width="2"/>
      ${mara?flask(301,126,.86,p)+flask(336,126,.86,p):ledger(318,126,.96,2)+ledger(322,108,.96,-3)}
      ${oval(318,154,76,6,'#061222',.75)}`
    };
  }

  function pass(s,p) {
    const sky = p.linear('#071129 #102a49 #15546a #0b293f');
    const planet = p.linear('#0a142d #13274b #2b637a #a1e2d5');
    const aurora = p.linear('#19445e #1da690 #5bf9ba #ddffd5');
    const ice = p.linear('#578ba4 #183855 #0a162b');
    const call = typeof s.call==='string' && /^[01]{4}$/.test(s.call)?s.call:'0100';
    const wake = 'M-14 151C132 143 257 75 380 47S552 28 664-5';
    return {
      label: `A ferry sails a green flare from a ringed planet to a distant listening post, following four pulses, ${[...call].map(bit=>bit==='1'?'long':'short').join(', ')}.`,
      art: `
      <rect width="640" height="174" fill="${sky}"/>
      ${oval(380,49,286,92,p.ice,.28)}
      ${stars(0,0,639,144,191)}
      ${spark(178,26,6)}${spark(404,14,4)}${spark(299,18,3)}${spark(560,59,4)}${spark(106,98,4)}
      ${oval(60,17,99,87,p.ice,.34)}
      <g transform="rotate(-23 60 17)">
        <ellipse cx="60" cy="17" rx="113" ry="15" fill="none" stroke="#90ced4" stroke-width="2"/>
        <ellipse cx="60" cy="17" rx="102" ry="12" fill="none" stroke="#4f8098" stroke-width="5"/>
        <circle cx="60" cy="17" r="55" fill="${planet}"/>
        <path d="M6 27A55 55 0 1 1 115 17Q90 57 56 56Q24 54 6 27Z" fill="#060f27" opacity=".64"/>
        <path d="M6 27A55 55 0 1 1 115 17Q90 57 56 56Q24 54 6 27Z" fill="${p.hatch}" opacity=".57"/>
        <path d="M7 23Q44 35 108 8M9 35Q58 51 107 27M17 49Q52 64 95 47" fill="none" stroke="#bceadb" stroke-width="2" opacity=".17"/>
        <path d="M7 32A55 55 0 0 0 114 26" stroke="#87cfd7" stroke-width="1.5" fill="none"/>
        <path d="M-53 17A113 15 0 0 0 173 17Q162 34 60 37Q-50 34-53 17" fill="#668ba2"/>
        <path d="M-53 17A113 15 0 0 0 173 17M-46 17A106 12 0 0 0 166 17" fill="none" stroke="#f9daac" stroke-width="1.4"/>
      </g>
      ${oval(143,43,6,6,'#5789a0')}${oval(141,41,5,5,'#132645')}
      <path d="M-5 119C139 117 169 16 323 48Q455 43 590-9H649V50C470 30 380 78 296 102S130 173-5 176Z" fill="#1e988d" opacity=".35"/>
      <path d="M-8 143C104 119 141 69 210 52S326 77 431 20Q523-24 633-5Q531 22 443 34C309 46 198 139-8 156Z" fill="${aurora}" opacity=".72"/>
      <path d="M-5 149C128 138 201 35 310 59Q363 65 437 25Q515-11 627-18Q491 11 433 37C327 57 142 154-5 153Z" fill="#6fffb9" opacity=".57"/>
      <path d="M-8 157C143 132 260 155 380 47Q282 134 121 152Z" fill="#57dcb4" opacity=".5"/>
      <path d="M-10 137Q58 129 139 83T274 48M127 76Q198 23 269 42M402 41Q539-14 583-12M3 166C138 153 300 108 372 53M272 119Q352 90 396 43" stroke="#8affce" stroke-width="1.3" opacity=".69" fill="none"/>
      <path d="${wake}" stroke="#69ecba" stroke-width="18" opacity=".26" fill="none"/>
      <path d="${wake}" stroke="#a8ffd0" stroke-width="6" fill="none"/>
      <path d="${wake}" stroke="#ffffc3" stroke-width="2" fill="none"/>
      <path d="M-4 157Q183 153 378 48M66 159Q289 126 391 43M395 44Q557 25 657 7M433 45Q514 29 553 31" fill="none" stroke="#47c8ae" stroke-width="1.6"/>
      <path d="M3 118L32 112M48 113L76 106M82 96L111 86M103 106L137 93M69 146L87 143M91 141L99 139M145 136L193 123M221 122L241 115M278 105L299 96M311 99L327 90M345 87L372 66M421 38L453 32M552 26L584 21" fill="none" stroke="#dbffce" opacity=".88" stroke-width="1.35"/>
      ${spark(133,128,5)}${spark(81,108,3)}${spark(289,99,4)}${spark(347,79,3)}${spark(450,31,5)}
      ${oval(384,46,74,45,p.ice,.86)}
      ${oval(385,46,36,36,p.gold,.95)}
      ${spark(385,46,27,'#70ffe0')}${spark(385,46,17,'#ffffeb')}
      <path d="M339 54L430 38" stroke="#fffacc" stroke-width="1.1"/>
      ${oval(385,46,4,4,'#fffefa')}

      <g transform="translate(224 94) rotate(-19)">
        <path d="M-22-37Q-40-57-67-49T-137-48Q-107-44-78-53T-15-39Z" fill="#80dcca" opacity=".64"/>
        <path d="M-21-38Q-33-52-52-45T-113-38Q-71-32-53-40T-21-34Z" fill="#e1ffdc" opacity=".7"/>
        <path d="M-68-15L-42-13H46L74-20 62-7 48 0H-48L-61-5Z" fill="#071328" stroke="#ddffe3" stroke-width="1.5"/>
        <path d="M-64-10L-42-7H50L65-12 60-7 49-4H-45Z" fill="#cb6142"/>
        <path d="M-49-15V-27H38V-15ZM1-27V-38H28V-27ZM-29-27L-31-42H-17L-15-27Z" fill="#0b2031" stroke="#153040" stroke-width="1.5"/>
        <path d="M-32-40H-17M-53-27H43M-2-38H31" stroke="#062033" stroke-width="3"/>
        <path d="M-29-36H-17" stroke="#d96239" stroke-width="4"/>
        <path d="M5-29V-35H12V-29ZM15-29V-35H24V-29Z" fill="#fff2b0"/>
        ${repeat(9,i=>`<rect x="${-45+i*9}" y="-24" width="6" height="6" rx=".8" fill="${i%3?'#ffc062':'#fff3b3'}"/>`)}
        <path d="M-62-14V-21H-50M42-14V-21H63V-17M-55-21V-14M50-21V-14M57-21V-15M14-38V-58M9-50H20M-9-28L14-54 48-21M-39-27L14-49" fill="none" stroke="#0b2030" stroke-width="1.4"/>
        <path d="M14-57L-4-55 14-50Z" fill="#ef713b"/>
        <path d="M-100 1Q-66-7-39 1H51L-28 4ZM-88 5L-43 4-28 6Z" fill="#fff6c1"/>
        ${oval(14,-58,9,9,p.gold)}${oval(14,-58,1.9,1.9,'#fff8c7')}
        ${oval(1,-21,56,17,p.gold,.24)}
      </g>
      <g transform="translate(304 58) rotate(-17)" stroke="#12394a" stroke-width="1.65" fill="#fff1a8">
        ${[...call].map((bit,i)=>bit==='1'?`<rect x="${i*19-7}" y="-3.3" width="14" height="6.6" rx="3"/>`:`<circle cx="${i*19}" r="3.5"/>`).join('')}
      </g>

      <path d="M0 170Q177 128 318 140L357 129 383 130 424 115 452 119 474 110 526 123 587 98 603 103 646 86V174H0Z" fill="${ice}"/>
      <path d="M0 170Q172 129 318 140L359 128 384 129 424 115 408 126 432 124 378 141 363 138 295 149 316 144Q173 136 0 173Z" fill="#82c5d2"/>
      <path d="M288 169L392 141 417 146 469 130 535 128 591 110 641 92V174H220Z" fill="#153049"/>
      <path d="M386 151L432 143 471 134 540 133 578 121 650 110V174H312Z" fill="#081827"/>
      <path d="M350 161L422 149 395 157 470 144 497 148 440 150 460 154 414 157 408 166 368 171Z" fill="#2f5469"/>
      <path d="M457 114Q459 97 474 97Q489 97 492 114V133H457Z" fill="#18374e" stroke="#06182a" stroke-width="2"/>
      <path d="M457 114H492M474 98Q458 114 474 130M474 98Q490 114 474 130M473 97V82M468 87H478" stroke="#071829" stroke-width="2" fill="none"/>
      ${dish(534,103,1.14,p)}
      <path d="M405 141V115L417 108H451L464 115V137ZM553 130V102L569 94H609V125Z" fill="#071425"/>
      <path d="M401 116L417 107H452L466 116ZM551 102L568 92H611L594 102Z" fill="#3f697d"/>
      <path d="M411 119H421V128H411ZM426 119H436V128H426ZM442 119H451V136H442ZM560 106H572V114H560ZM576 106H585V114H576Z" fill="#ffb258"/>
      <path d="M444 120H450V135H444ZM414 120H419V124H414Z" fill="#fff3ac"/>
      <path d="M442 136H451L429 142 409 144Z" fill="#fc9847"/>
      ${oval(444,130,42,21,p.gold,.56)}${oval(571,110,24,16,p.gold,.49)}
      <path d="M607 110V64M618 104V42M608 61H630M614 50H622M600 93L618 58 636 95M614 81H625L612 73 624 65" stroke="#081928" fill="none" stroke-width="2"/>
      ${oval(618,42,9,9,p.gold)}${oval(618,42,1.7,1.7,'#ffb06e')}
      <path d="M0 174L68 163 109 166 146 156 224 174ZM419 174L502 157 526 145 552 147 601 117 647 111V174Z" fill="#050e1d"/>
      <path d="M496 160L526 145 552 147 604 116 577 141 556 155 543 152 513 161 530 151Z" fill="#244357"/>`
    };
  }

  // Kitchen windows, glimpsed through several depths of water.
  function street(y,k,positions,p) {
    return positions.map((x,i)=>`<g transform="translate(${x} ${y+(x%5)-2}) scale(${i%2?k:-k} ${(k*(.86+(x%7)*.04)).toFixed(2)})">
      ${x%3?'<path d="M4-20V-29H9V-20Z" fill="#08263d"/><path d="M3-29H10" stroke="#358197" stroke-width="1.5"/>':''}
      <path d="M-16 0V-14L-8-22H9L16-14V0Z" fill="#062039"/>
      <path d="M-16-14L-8-22 0-14V0H-16Z" fill="#1d4459"/>
      <path d="M-19-13L-8-24H10L19-13H-1L-8-20Z" fill="#0b2d49"/>
      <path d="M-19-13L-8-24H10M-8-22L1-13H17" fill="none" stroke="#418292" stroke-width="1.2"/>
      <path d="M-13-11H-9V-5H-13ZM-7-11H-3V-5H-7ZM3-10H7V-6H3Z" fill="${i%3?'#ffc159':'#ffe796'}"/>
      <path d="M10-10H14V-6H10ZM-10-17H-6V-14H-10Z" fill="${x%2?'#f5913b':'#745443'}"/>
      <path d="M-13-2H-4L-8 12ZM2-3H7L5 6Z" fill="#f3a448" opacity=".23"/>
      ${oval(-6,-8,19,16,p.gold,.46)}
    </g>`).join('');
  }

  function home(_s,p) {
    const sky = p.linear('#172c52 #418aa5 #f4b77a');
    const lake = p.linear('#39798a #0e405b #092a45 #031329');
    const brass = p.linear('#502933 #d46d36 #ffe18d #d28541 #47293a',true);
    return {
      label: 'An old ferry bell hangs over the jetty. Under the ripples of the black lake, whole streets of kitchen windows shine through.',
      art: `
      <rect width="640" height="70" fill="${sky}"/>
      ${stars(0,0,638,43,50)}
      ${oval(402,38,161,67,p.gold,.74)}
      ${oval(402,35,22,22,'#fff0bb')}
      <path d="M164 14L285 12 226 16ZM296 25L384 21 395 24ZM389 38L462 33 519 34 425 40ZM356 32H383L314 35Z" fill="#ffda9d" opacity=".68"/>
      <path d="M0 44L60 15 105 27 140 17 161 28 180 25 217 40 242 30 270 42 310 33 360 46 389 41 402 48 432 35 463 43 500 26 515 30 551 18 585 29 640 14V68H0Z" fill="#386280"/>
      <path d="M139 17L158 29 142 25 127 33ZM197 41L242 30 228 38 216 42ZM270 42L310 33 294 40 279 42ZM402 48L432 35 422 44ZM464 43L500 26 479 41 491 37 471 46ZM515 30L551 18 547 26 533 27 526 34Z" fill="#84a6ac"/>
      <path d="M0 37L66 25 145 38 192 35 242 51 292 44 322 48 351 55 394 50 419 55 451 45 483 48 513 38 546 47 600 26 640 41V74H0Z" fill="#214361"/>
      <path d="M117 51L278 56 229 58 391 57 461 54 515 55 449 63H146Z" fill="#82b3bb" opacity=".52"/>
      <path d="M0 25L80 41 130 40 188 52 217 51 262 59 330 64H640V75H0ZM379 64L485 58 528 52 551 45 581 45 640 33V66Z" fill="#0d2944"/>
      <path d="M142 62H485L437 65H204Z" fill="#a5d9d4"/>
      <rect y="65" width="640" height="109" fill="${lake}"/>
      ${oval(399,67,113,49,p.gold,.5)}
      <path d="M393 66L318 174H403L411 66ZM415 66L443 174H523L420 66ZM244 66L120 174H176L252 66Z" fill="#81dece" opacity=".09"/>
      <path d="M356 67Q383 93 352 115T330 180" stroke="#538d94" stroke-width="10" opacity=".24" fill="none"/>
      <path d="M104 79Q156 80 255 68H142L93 71ZM448 70H636V95L536 83Z" fill="#0a2843"/>
      <g opacity=".84">
        ${street(83,.44,[174,196,217,239,258,283,303,321,344,381,408,429,465,487,505],p)}
        ${street(99,.69,[153,186,219,249,284,316,348,398,427,455,489,522],p)}
        ${street(121,.89,[161,201,236,307,342,391,428,476,513],p)}
      </g>
      <g transform="translate(269 123)">
        <path d="M-12 0V-34L0-54 12-34V0Z" fill="#092037"/>
        <path d="M-16-33L0-55 16-33Z" fill="#12314c"/>
        <path d="M-16-33L0-55 1-33Z" fill="#3c7286"/>
        <path d="M-13-32H13M-13-15H13" stroke="#447c86" stroke-width="2.5"/>
        <path d="M-8-20V-25A3 3 0 0 1 -2-25V-20ZM2-20V-25A3 3 0 0 1 8-25V-20ZM-4-1V-8A4 4 0 0 1 4-8V-1Z" fill="#ffe38b"/>
        ${oval(0,-21,23,20,p.gold,.55)}
      </g>
      ${street(146,1.12,[153,193,241,281,320,376,419,469,517],p)}
      ${street(178,1.46,[173,221,267,313,392,444,502,558],p)}
      ${[[362,79,1],[371,87,1.2],[369,99,1.4],[358,114,1.7],[349,133,2],[346,156,2.4]].map(([x,y,r])=>
        oval(x,y,r*6,r*7,p.gold,.8)+oval(x,y,r,r,'#fff0a5')).join('')}
      <path d="M0 74H640V174H0Z" fill="#065075" opacity=".15"/>
      <path d="M391 66L362 132 414 66 384 174 423 66ZM233 66L156 165 250 66Z" fill="#9ce3d3" opacity=".1"/>
      <path d="M105 87Q193 96 298 86L211 93ZM206 110Q280 102 337 106L287 108 235 109ZM120 126Q190 127 280 118L218 125ZM275 144Q342 137 437 140L361 142ZM307 159L373 154 445 155 380 156ZM444 93L514 87 569 88 521 90Z" fill="#6fb8c8" opacity=".45"/>
      ${['#0a1c39','#87d9d8','#fff0a5'].map((c,j)=>`<path stroke="${c}" stroke-width="${[2.2,1.25,1][j]}" opacity="${[.45,.52,.78][j]}" d="${repeat(48-j*9,i=>
        'M'+(j===2?363+((i*41)%73):81+((i*67+i*i+127*j)%473))+' '+(66+(i*29+13*j)%[107,104,57][j])+'h'+(3+(i*13)%[34,26,16][j]))}"/>`).join('')}
      <path d="M283 70H442M389 74H420M358 84H401M375 93H416M356 115H402" stroke="#ffdb8d" stroke-width="1.6" opacity=".83"/>

      <g transform="translate(470 109) rotate(-6)">
        <path d="M-72-4Q-99 4-52 8M-42 12Q18 19 75 4M-32 6Q15 11 51 4M49-10Q98-6 69-2" stroke="#7abec7" fill="none" stroke-width="1.6"/>
        <path d="M-54-12Q-15-26 56-15L34-4-45-5Z" fill="#2c5363" stroke="#92b9b8" stroke-width="1.4"/>
        <path d="M-54-13Q11-4 56-16L39-2Q-8 6-43-1Z" fill="#050f21"/>
        <path d="M-51-10Q-9-3 45-11M-21-15L-14-10M9-17L15-12" fill="none" stroke="#b57f4e" stroke-width="2"/>
        <path d="M-36 13L4-22" stroke="#b9c9b0" stroke-width="2"/>
        <path d="M-44 15L-31 6-28 9-40 19Z" fill="#87b2ae"/>
        <path d="M28-13V-22H34V-13Z" fill="#ffde88"/>
        ${oval(31,-17,18,18,p.gold,.85)}
      </g>

      ${repeat(9,i=>fir(7+i*14,94,47+i*9%48,'#0b2138'))}
      <path d="M0 82L78 80 150 92 213 96 132 102 73 117 0 115ZM504 79L570 63 640 54V111L595 92Z" fill="#091e35"/>
      ${repeat(8,i=>fir(538+i*15,86,24+(i*17)%47,'#091e35'))}
      <path d="M0 146L112 125 194 134 125 174H0Z" fill="#152a39"/>
      <path d="M0 148L112 125 194 134 163 145 79 174H0Z" fill="#754f3f"/>
      <path d="M110 126L190 135M81 132L175 141M52 139L158 148M12 146L139 155M0 157L116 165M0 169L93 173" stroke="#0a1525" stroke-width="4"/>
      <path d="M110 125L193 134M83 131L177 140M44 138L161 147M14 145L140 154M5 156L111 163" stroke="#bd8657" stroke-width="1.5"/>
      <path d="M85 174L192 134V142L125 174ZM152 161V126H163V157ZM184 150V120H192V146Z" fill="#050f20"/>
      <path d="M155 127H162M184 121H192" stroke="#f8c37a" stroke-width="2"/>
      <path d="M59 142V23H76V141ZM38 24L144 21V34H38ZM69 69L104 32H92L69 53ZM74 125L95 143H84L70 135Z" fill="#071325"/>
      <path d="M39 24L143 21M75 67V140M78 56L94 39M59 98H75M59 103H75" stroke="#99734e" stroke-width="2" fill="none"/>
      <path d="M76 78Q99 81 110 67M116 31V45M75 103Q114 150 157 128Q179 144 189 121" fill="none" stroke="#0a1421" stroke-width="2.5"/>
      <path d="M78 103Q114 147 156 128" fill="none" stroke="#ecab65" stroke-width="1"/>
      <circle cx="116" cy="74" r="5" fill="#482c2a" stroke="#faac54" stroke-width="2"/>
      <path d="M95 70Q101 66 102 55Q103 45 112 43V39H120V43Q130 45 130 55Q131 65 137 70L138 74H94Z" fill="${brass}" stroke="#111927" stroke-width="2.4"/>
      <path d="M101 67H132M98 71H135M106 51Q109 46 117 46" fill="none" stroke="#ffda83" stroke-width="1.8"/>
      ${spark(106,51,5)}
      <path d="M116 77Q116 101 109 111L116 108 119 111 123 109 118 101V77Z" fill="#201e29"/>
      ${fir(5,163,189)}${fir(27,156,102)}
      <path d="M490 174L524 165 548 147 566 153 611 123 640 129V174Z" fill="#041121"/>
      ${fir(557,171,87)}${fir(598,168,143)}${fir(626,155,192)}
      <path d="M495 174L525 165 547 147 556 150 546 151 535 164 552 158 531 174Z" fill="#143047"/>`
    };
  }

  function receiver() {
    return `
      <path d="M0 139L151 127 203 147 80 159H0Z" fill="#081528"/>
      <g transform="translate(-12 56) rotate(-2)">
        <rect width="171" height="84" rx="8" fill="#0b1c2c" stroke="#061121" stroke-width="4"/>
        <path d="M4 3H165L171 9H1Z" fill="#537581"/>
        <path d="M7 15H84V72H7Z" fill="#081525"/>
        ${repeat(10,i=>`<path d="M10 ${17+i*5.5}H81" stroke="#294254" stroke-width="2.6"/>`)}
        <rect x="91" y="16" width="69" height="29" rx="3" fill="#081421" stroke="#415562" stroke-width="2"/>
        <path d="M95 38H156M97 27H150" stroke="#50737c" stroke-width="1.5"/>
        <path d="${repeat(15,i=>'M'+(96+4*i)+' 38v-'+(i%4?4:8))}" stroke="#caa271"/>
        <path d="M114 20V40" stroke="#cd5940" stroke-width="2"/>
        <circle cx="105" cy="62" r="11" fill="#293d4d" stroke="#030d1a" stroke-width="4"/>
        <path d="M98 57L104 61M126 59H155M126 66H155" stroke="#a18260" stroke-width="2.5"/>
      </g>
      <path d="M100 101C79 15 195 3 182 114" fill="none" stroke="#091624" stroke-width="10"/>
      <path d="M96 80C92 24 179 9 185 88" fill="none" stroke="#75979f" stroke-width="2"/>
      <path d="M105 56Q130 12 171 51" fill="none" stroke="#071322" stroke-width="13" stroke-linecap="round"/>
      <path d="M109 46Q137 21 164 43" fill="none" stroke="#375569" stroke-width="2"/>
      <g transform="translate(97 114) rotate(-21)">
        <rect x="-7" y="-29" width="21" height="57" rx="10" fill="#061321" stroke="#406371" stroke-width="2"/>
        <path d="M-8-19Q-30-13-24 13L-8 22Z" fill="#152e42" stroke="#081121" stroke-width="4"/>
      </g>
      <g transform="translate(177 116) rotate(21)">
        <rect x="-18" y="-28" width="32" height="58" rx="14" fill="#060f20"/>
        ${oval(8,0,16,24,'#1f3c50')}${oval(11,0,10,19,'#091625')}
        <path d="M6-22Q21-24 23 0" fill="none" stroke="#e5b770" stroke-width="2"/>
      </g>
      <path d="M91 134C97 163 217 138 185 160S44 143-14 175" fill="none" stroke="#081120" stroke-width="5"/>
      <path d="M98 142Q108 150 148 149M82 160Q164 174 180 163" fill="none" stroke="#4b5c62" stroke-width="1.6"/>`;
  }

  function mug(x,y,size,p,{second=false,full=true,spoon=false}={}) {
    const enamel = p.linear(second?'#fff5bf #f6c880 #d78446 #8a4840 #462d36':'#102636 #1d4051 #307687 #4c9ea0 #b6d3bc',true);
    const rim = second?'#843835':'#102a40';
    return `<g transform="translate(${x} ${y}) scale(${size})">
      ${oval(0,51,53,8,'#091021',.73)}
      <g transform="scale(${second?1:-1} 1)" fill="none">
        <path d="M30 11C65-3 63 44 31 41" stroke="#11192a" stroke-width="12"/>
        <path d="M30 11C65-3 63 44 31 41" stroke="${second?'#d1844c':'#327880'}" stroke-width="7"/>
        <path d="M34 10Q54 3 54 21" stroke="#ffdb8d" stroke-width="2"/>
      </g>
      <path d="M-38 0L-33 45Q-32 54 0 54Q31 54 33 45L38 0Z" fill="${enamel}" stroke="#141b28" stroke-width="2"/>
      <path d="M-33 39Q-2 49 33 39" stroke="${rim}" stroke-width="3" fill="none"/>
      <path d="M-31 13L-28 31M-26 14L-25 22" fill="none" stroke="#fff5c3" stroke-width="2.3" opacity=".7"/>
      <path d="M-14 34L-4 21 1 26 6 18 15 34ZM-8 27L-4 29-1 26" fill="none" stroke="${second?'#8f3d37':'#e1e4bb'}" stroke-width="2.3"/>
      <path d="M19 11L23 10 24 15 21 17 18 14ZM-14 9L-8 8-9 12-12 13Z" fill="${rim}"/>
      ${oval(0,0,39,9,rim)}${oval(0,-1,35,6.6,'#eed699')}
      ${full?oval(0,.6,32,5.1,'#48262a')+'<path d="M-25 0Q-16-3-7-2M16 3L24 2" stroke="#ca7940" stroke-width="1.7" fill="none"/>':oval(0,.3,31,4.7,'#c18656')}
      <path d="M-35-4Q-9-13 25-7" stroke="#fff5c6" stroke-width="1.8" fill="none"/>
      ${spoon?`<path d="M11 3L33-47Q33-57 39-58Q46-59 43-52L38-45 15 3Z" fill="#466278" stroke="#263c4b" stroke-width="1.5"/>
        <path d="M13-1L37-51 40-55" stroke="#fff2b3" stroke-width="2"/>${spark(40,-54,5)}`:''}
      ${full?`<g transform="scale(${second?-1:1} 1)" fill="#fff3c8">
        <path d="M-6-7C-43-36 17-44-11-76C29-44-30-36-6-7Z" opacity=".84"/>
        <path d="M8-11C-15-30 30-42 9-58C37-41 0-30 8-11Z" opacity=".53"/>
        <path d="M-19-19Q-32-37-15-45T-8-70" stroke="#fffada" fill="none" stroke-width="1.4" opacity=".65"/>
      </g>`:''}
    </g>`;
  }

  function silent(s,p) {
    const sky = p.linear('#244567 #5795a3 #ffcd84 #fa8c49');
    const desk = p.linear('#a36646 #714238 #241f2b');
    const mara = s.partner==='mara';
    return {
      label: `Two enamel mugs by the silent receiver at sunrise. Steam rises from ${s.cup?'both cups':'one cup'}. ${mara?'The dented red flask stands beside them.':'A teaspoon rests in one mug beside a pile of ledgers.'}`,
      art: `
      <rect width="640" height="131" fill="${sky}"/>
      ${oval(327,64,204,120,p.gold,.8)}
      ${oval(327,54,30,30,'#fff2b1')}
      <path d="M0 40L93 32 226 39 150 40 104 44ZM166 21L283 19 246 23ZM330 17L439 10 509 13 408 14ZM352 50L391 44 480 48 416 51ZM281 57L322 55 345 58 193 64Z" fill="#ffda98" opacity=".63"/>
      <path d="M184 47H263M203 51H238M225 31H272M393 27H510M345 38H377M387 58H434" stroke="#ffdfae" stroke-width="1.5" opacity=".74"/>
      <path d="M0 38L57 43 114 29 166 62 187 53 219 68 257 48 274 64 288 59 337 84 380 59 403 70 447 41 462 48 481 42 503 54 551 27 640 55V123H0Z" fill="#4a7684"/>
      <path d="M194 82L258 48 247 61 227 68 234 68ZM336 85L380 59 363 75 366 69ZM403 70L447 41 436 59 433 52ZM473 46L481 42 489 52Z" fill="#f3bd82" opacity=".83"/>
      <path d="M0 55L108 54 180 71 214 63 243 79 267 74 317 90 356 79 379 84 429 70 446 73 507 48 554 57 640 31V122H0Z" fill="#255269"/>
      <path d="M194 86L290 89 317 94 481 78 396 99H248Z" fill="#9cbab0"/>
      <path d="M0 53L135 78 181 70 220 86 258 82 321 102 371 94 407 96 497 73 550 79 640 40V127H0Z" fill="#12364e"/>
      ${repeat(20,i=>fir(116+i*23,121,15+((i*41)%21)+Math.abs(10-i)*3,'#0e293e'))}
      ${fir(200,121,81)}${fir(458,122,66)}${fir(477,122,85)}
      ${oval(327,81,106,65,p.gold,.52)}
      <path d="M206 25Q215 23 219 29Q221 22 230 21M232 35Q238 33 241 38Q242 34 248 32M255 19Q261 18 264 22Q267 17 270 18" fill="none" stroke="#18354b" stroke-width="2" stroke-linecap="round"/>
      <path d="M73 0H120L38 120H0ZM260 0H293L212 120H189ZM418 0H437L357 120H339ZM456 0H464L426 65H415Z" fill="#ffffcd" opacity=".08"/>
      <path d="M0 0H27V120H0ZM166 0H184V120H166ZM486 0H506V120H486ZM607 0H640V120H607ZM0 115H640V128H0Z" fill="#081729"/>
      <path d="M184 0V115H486V0M27 115H167M508 115H606" stroke="#c18d59" fill="none" stroke-width="2.5"/>
      <path d="M0 126H640V174H0Z" fill="${desk}"/>
      <path d="M224 126H443L534 174H130Z" fill="#ec994e" opacity=".74"/>
      <path d="M0 128H640M0 153H640M0 169H640" fill="none" stroke="#281e28" stroke-width="2"/>
      <path d="M193 130H486M198 133H234M418 139H459M245 154H493M361 163H510M287 171H475" stroke="#ffcf70" stroke-width="1.7" opacity=".82"/>
      <path d="M311 139L295 174H173L257 139ZM352 142L374 174H479L413 133ZM501 129L554 174H640V145L580 126Z" fill="#312331" opacity=".83"/>
      ${receiver()}
      ${mara?`<g transform="translate(544 145) scale(1.33 1)">
        ${oval(0,0,47,7,'#101528',.79)}
        ${flask(0,0,2.1,p)}
      </g>`:`
        <path d="M552 124L608 78 558 29M576 125L620 77 567 26" fill="none" stroke="#09192c" stroke-width="6"/>
        <circle cx="614" cy="77" r="10" fill="#0b1b2b" stroke="#345268" stroke-width="3"/>
        <path d="M561 25L536 32 528 44 568 53 570 30Z" fill="#14293b"/>
        <g transform="translate(537 48) rotate(21)">
          ${oval(0,8,11,11,'#deb67c')}
          <path d="M-39 9Q-25-19-9-20H9Q27-18 39 9Z" fill="#0a1a2a"/>
          <path d="M-35 7Q-12 1 37 8M-31 1Q-25-7-14-14" stroke="#527985" fill="none" stroke-width="2"/>
        </g>
        ${ledger(545,151,1.9,-4)}${ledger(552,115,1.62,4)}
        <path d="M482 155L582 162 597 168 580 169 479 161Z" fill="#e69a49"/>
        <path d="M582 162L597 168 580 169Z" fill="#f4d296"/>
        <path d="M591 166L597 168 590 169Z" fill="#151c27"/>`}
      ${mug(273,98,1.06,p)}
      ${mug(391,93,.98,p,{second:true,full:!!s.cup,spoon:!mara})}`
    };
  }

  const scenes = {keep,pass,home,silent};
  function draw(s) {
    if (!Object.prototype.hasOwnProperty.call(scenes,s.ending)) return '';
    const p = palette();
    const {label,art} = scenes[s.ending](s,p);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 640 174" role="img" aria-label="${label}">
      <defs>${p.defs.join('')}</defs>
      ${art}
      <rect width="640" height="174" fill="${p.tooth}" opacity=".16"/>
    </svg>`;
  }

  return {draw};
})();

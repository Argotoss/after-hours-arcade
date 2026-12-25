/* A surveyed sheet of the lower Ilyr, drawn in local map coordinates. */
window.Delta = (() => {
  "use strict";
  const {svg, heron} = window.RuinsArt;
  const times = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join("");
  const place = (x, y, scale, shape) => `<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`;
  const line = "#67462f";

  const palm = `<path d="M-22 8Q0-8 22 5L-9 10Z" fill="#906c3c" opacity=".38"/>
    <path d="M-4 3q7-17 1-39h4Q8-13 2 3Z" fill="#98623a" stroke="${line}" stroke-width="1.5"/>
    <path d="M-2-6h5m-4-7h4m-5-7h4m-5-7h4" stroke="#e4b46a" fill="none"/>
    <path d="M0-35q-18-15-30 6 14-7 22-4-15 3-13 16 10-13 19-14-6 7-3 15 6-7 7-14 8 3 12 13 3-11-7-16 12-1 20 7-2-14-21-13 6-5 12-6-10-4-17 4-5-12-15-10 10 5 14 16Z" fill="#427367" stroke="#3b5845" stroke-width="1.4"/>
    <path d="M-26-31q12-8 24-4m-15 13 14-12m8-1 16 5m-18-8 10-5" fill="none" stroke="#95ac64" stroke-width="2"/>`;
  const rock = `<path d="m-23 4 14-11 13-1 8 6 6-1 6 6-23 4Z" fill="#9e6d44" opacity=".65"/><path d="M-17 2-9-9 2-10 7-3 1 4Z" fill="#d69c5c" stroke="#955e38"/><path d="M-17 2-9-9l9-1-8 5-2 6Z" fill="#ffe2a0"/>`;
  const house = `<path d="M-23 0 0-5 19 1 2 6Z" fill="#815332" opacity=".42"/>
    <path d="M-12-14 3-18 15-12V0L-1 4-12 0Z" fill="#b77443" stroke="#80512f" stroke-width="1.1"/>
    <path d="m-12-14 11 5v13L-12 0Z" fill="#f3c782"/><path d="m-12-14 15-4 12 6-16 4Z" fill="#ffe09b" stroke="#895433"/>
    <path d="M3 3v-8l5-1v8" fill="#5a4030"/>`;
  const range = `<path d="M-65 13-42-10-24-13 1-62 15-49 25-32 37-30 50-7 71 8 24 19-7 15-29 20Z" fill="#bb7748" stroke="#935734" stroke-width="1.4"/>
    <path d="M-65 13-42-10-24-13 1-62 4-32-3-37-15-4-10-7-21 7 11 0-3 14-29 20Z" fill="#e7ae6b"/>
    <path d="M-41-8-24-13 1-62-4-35-16-14-11-16-22-3-28-8-48 5Z" fill="#ffe1a0"/>
    <path d="M1-60 12-37 12-31 31 1 17-11 20 1 7-26 7-34 2-33Zm28 30L36-29 50-7 62 3 42-7Z" fill="#97543a"/>
    <path d="m-51 8 18-10-5 6 16-10m-9 14 8-4m21-39 6 8 10 23m-17-20 8 19m-14-5 3 7M36-11l7 10M32-9l9 15m5-9 8 9" stroke="#9c613b" stroke-width="1.3" fill="none"/>
    <path d="M-71 17q15-1 28 3t37-1m18 4 30-4 23-5" fill="none" stroke="#a36d42" stroke-width="1.4"/>`;
  const skiff = `<path d="M-34 5q16 4 55 0L42 0M-24 10l26 2m4-1h17" fill="none" stroke="#c7e5cd" stroke-width="2"/>
    <path d="m-28-8 42 3 16-9Q24 6 0 5T-28-8Z" fill="#995331" stroke="#4e402c" stroke-width="1.5"/>
    <path d="M-23-4q22 9 44 0M-3-4l-1-46m-19 18 42-20" stroke="#413526" stroke-width="2" fill="none"/>
    <path d="M-22-31 18-51Q6-29 22-14L-15-10Q-9-25-22-31Z" fill="#fff0bd" stroke="#875736" stroke-width="1.4"/>
    <path d="M-15-33-10-36Q2-17-6-12l-4 1q4-11-5-22Z" fill="#bb593d"/>
    <path d="M-4-49 14-57l-18 2Z" fill="#d75f36"/>`;
  const birds = `<path d="M-26 3q9-4 14 3 1-9 13-11M8-7q8-2 11 4 1-6 9-9M4 13q6-4 12 0 0-5 7-8" stroke="#495e52" fill="none" stroke-width="2.1" stroke-linecap="round"/>`;
  const compass = `<g stroke="#725535" fill="none">
    <circle r="39" stroke-width="1.4"/><circle r="35"/><circle r="23" stroke-dasharray="2 4"/>
    ${times(8,i=>`<path transform="rotate(${i*45})" d="M0-45V-34M-2-39h4"/>`)}
    <g transform="rotate(45)">${times(4,i=>`<path transform="rotate(${i*90})" d="M0-32 5 0-5 0Z" fill="#bc8147"/>`)}</g>
    ${times(4,i=>`<g transform="rotate(${i*90})"><path d="M0-48 7 0-7 0Z" fill="#ffdf91"/><path d="M0-48 7 0 0 0Z" fill="#36524a"/></g>`)}
    <circle r="5" fill="#aa482e"/></g>
    <text x="0" y="-52" fill="#614023" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-weight="bold">N</text>`;

  // A single coastline is echoed through the beach, foam, shallows and deep water.
  const coastline = "M484-30C537 81 345 94 360 207S495 344 417 451Q381 510 323 513C255 522 285 600 178 581S86 490-24 522L-30 780H548C552 679 435 688 409 637S388 589 454 539Q550 468 543 373C532 272 420 252 462 172S639 84 612-30Z";
  const channel = "M460 397Q533 579 732 489T946 393";
  const fork = "M345 559Q514 586 607 690T740 783";
  const canal = "M409 165Q212 169 143 270T-40 324";
  function waterway(d,width) {
    return `<g stroke-linecap="round" fill="none"><path d="${d}" stroke="#cd9650" stroke-width="${width+15}"/><path d="${d}" stroke="#ffe0a0" stroke-width="${width+10}"/><path d="${d}" stroke="#85b7a0" stroke-width="${width+4}"/><path d="${d}" stroke="#38898a" stroke-width="${width}"/><path d="${d}" stroke="#bce2be" stroke-opacity=".6" stroke-dasharray="20 8 7 42 32 19" stroke-width="1.7"/></g>`;
  }

  function sheet() {
    // Deterministic stippling keeps the same paper grain between visits.
    let seed = 629;
    const random = () => (seed = seed * 16807 % 2147483647)/2147483647;
    const sand = times(420, () => {
      const x = Math.round(random()*900), y = Math.round(random()*740);
      return `<path d="M${x} ${y}l6-2 7 1m-4 3h7" opacity="${(.12+random()*.24).toFixed(2)}"/>`;
    });
    const terrain = [
      [-20,125,1.3],[59,116,.87],[112,99,.63],[349,10,1.7],[399,47,.88],[301,51,.7],
      [645,42,.65],[704,32,1.16],[792,10,1.44],[869,42,1.33],[847,87,1.1],[901,135,.67],
      [856,277,1.06],[896,319,.74],[812,306,.63],[23,388,1.14],[99,393,.75],[60,408,.7],
      [799,578,1.2],[865,550,1.51],[895,609,1.27],[741,578,.62],[533,744,.64],[588,756,1.07]
    ];
    const fronds = [
      [106,176,.85],[81,192,.65],[269,205,.76],[315,190,.62],[325,229,.48],[388,86,.59],
      [600,104,.85],[632,98,.45],[812,168,.64],[827,178,.4],[539,209,.96],[557,193,.63],
      [732,308,.68],[764,321,1.01],[586,297,.52],[401,357,.77],[404,391,.59],[409,416,.66],
      [179,343,.89],[160,351,.52],[200,355,.43],[255,409,.7],[219,413,.53],
      [88,496,.83],[123,525,.89],[62,511,.77],[244,544,.46],[256,525,.85],
      [543,533,.55],[527,546,.83],[473,570,.56],[473,604,.77],[629,668,.67],[661,680,.86],
      [768,466,.98],[839,429,.63],[759,482,.43],[699,500,.53],[61,283,.7],[89,265,.55]
    ];
    const clusters = [[119,190],[567,250],[808,195],[319,300],[186,397],[116,461],[563,620],[710,423],[739,516]];
    const buildings = clusters.map(([x,y])=>times(6,i=>place(x+(i%3)*16+(i>2?-12:0),y+Math.floor(i/3)*14+random()*5, (.58+random()*.44).toFixed(2), house))).join("");
    const fields = [[255,104],[253,278],[615,226],[713,357],[117,376],[492,551],[656,456],[796,395]];
    const farms = fields.map(([x,y],i) =>
      `<g transform="translate(${x} ${y}) rotate(${i%2 ? 14 : -17}) skewX(-26)">
      ${times(6,j=>`<rect x="${j%3*26}" y="${Math.floor(j/3)*21}" width="23" height="19" fill="${["#a0a956","#c19c49","#7f9b59"][(j+i)%3]}" stroke="#94713e"/><path d="M${j%3*26+2} ${Math.floor(j/3)*21+4}h19m-19 5h19m-19 5h19" fill="none" stroke="#e6c876" stroke-width="1.8"/>`)}</g>`).join("");
    const art = `<defs>
      <linearGradient id="earth" x2=".82" y2="1"><stop stop-color="#f8d99a"/><stop offset=".48" stop-color="#edbf77"/><stop offset="1" stop-color="#eec583"/></linearGradient>
      <linearGradient id="deep" x2=".13" y2="1"><stop stop-color="#408d87"/><stop offset="1" stop-color="#216470"/></linearGradient>
      <pattern id="waves" width="79" height="39" patternUnits="userSpaceOnUse">
        <path d="M-8 11q9 4 19 0t22 0m18 4q6-3 11 0t16 0M17 29q9 4 20 1t17 1M-9 33H4" stroke="#afdbc2" fill="none" stroke-width="1.5" opacity=".47"/>
        <path d="M3 15h18m12 18h17m6-14h7" stroke="#235b5f" opacity=".45"/>
      </pattern>
      <pattern id="dust" width="37" height="41" patternUnits="userSpaceOnUse">
        <path d="M4 17h1m11-6 2 1m-1 24h1m12-11h1" stroke="#784b2d" opacity=".2" stroke-width="1.6"/>
        <path d="M6 22h3m8-21 3 1m4 29h3" stroke="#ffe8b3" opacity=".66" stroke-width="1.4"/>
      </pattern>
    </defs>
    <rect width="900" height="740" fill="url(#earth)"/>
    <path d="M-50 238Q105 194 188 63T480-22M716-53Q702 82 807 163T966 177M-67 449Q124 493 175 422T317 390M402 781Q510 632 783 672T958 534" fill="none" stroke="#dea35e" stroke-width="65" opacity=".5"/>
    <g fill="none" stroke="#bc803f" stroke-width="1.45" stroke-linecap="round">${sand}</g>
    <g stroke="#b57b44" stroke-width="1.3" opacity=".52" fill="none">
      ${times(7,i=>`<path d="M-32 ${150+i*9}q122 1 165-62T327 ${-20+i*6}M673 ${-16+i*10}Q749 53 780 79T941 ${86+i*12}M-30 ${428+i*8}Q97 419 127 387T295 ${321+i*8}M704 ${582+i*5}Q806 594 825 534T942 ${501+i*10}"/>`)}
    </g>
    ${farms}
    <rect width="900" height="740" fill="url(#dust)"/>
    ${waterway(canal,12)}${waterway(channel,28)}${waterway(fork,18)}
    <g fill="none" stroke-linejoin="round">
      <path d="${coastline}" stroke="#b77e45" stroke-width="23" opacity=".68"/>
      <path d="${coastline}" stroke="#ffe0a0" stroke-width="17"/>
      <path d="${coastline}" stroke="#578b68" stroke-width="5"/>
      <path d="${coastline}" fill="url(#deep)"/>
      <path d="${coastline}" fill="url(#waves)" stroke="#77b39e" stroke-width="9"/>
      <path d="${coastline}" stroke="#eef3c0" stroke-dasharray="63 3 26 6 4 7" stroke-width="2.2"/>
    </g>
    <path d="M566-9Q561 52 415 156T466 356Q493 465 391 528T347 639Q365 678 435 753" stroke="#abd3b3" stroke-width="2" fill="none" stroke-dasharray="20 10 50 30" opacity=".65"/>
    <path d="M245 708q17-40 68-28l30 16-12 26-50 8Z" fill="#dca35b" stroke="#98c49e" stroke-width="5"/>
    <path d="M258 704q19-22 55-17l19 11-36 19-30-4Z" fill="#f8d899"/>
    ${place(296,705,.98,palm)}${place(315,707,.58,palm)}${place(276,713,.53,rock)}
    <g stroke-linecap="round" fill="none">
      <path d="M199 170Q180 258 242 294T295 365Q220 447 143 448T191 565M689 134Q619 207 658 255T624 351Q621 423 568 450T616 579M286 363Q326 294 383 292L492 259Q561 249 625 355" stroke="#ffdf96" stroke-width="7" opacity=".84"/>
      <path d="M199 170Q180 258 242 294T295 365Q220 447 143 448T191 565M689 134Q619 207 658 255T624 351Q621 423 568 450T616 579M286 363Q326 294 383 292L492 259Q561 249 625 355" stroke="#934c32" stroke-width="2.5" stroke-dasharray="3 8"/>
    </g>
    <g transform="translate(440 276) rotate(-17)">
      <path d="M-72-9H71V8H-72Z" fill="#a1643d" stroke="#61432f" stroke-width="2"/>
      ${times(16,i=>`<path d="M${-67+i*9}-8v15" stroke="#e0aa66" stroke-width="6"/>`)}
      <path d="M-73-9H71M-73 7H71" stroke="#654834" stroke-width="3"/>
      ${times(4,i=>`<path d="M${-66+i*44}-11v7m0 9v8" stroke="#553929" stroke-width="5"/>`)}
    </g>
    ${terrain.map(([x,y,s])=>place(x,y,s,range)).join("")}
    ${buildings}
    ${[[53,215],[257,65],[340,102],[753,212],[813,240],[872,354],[41,448],[310,481],[354,463],[179,489],[703,618],[535,662],[750,710],[861,508],[622,92]].map(([x,y],i)=>place(x,y,.5+i%4*.2,rock)).join("")}
    ${fronds.map(([x,y,s])=>place(x,y,s,palm)).join("")}
    ${place(412,204,.68,skiff)}${place(484,450,.8,skiff)}${place(77,660,1.21,skiff)}${place(408,720,.74,skiff)}
    ${place(519,87,.79,birds)}${place(67,563,.79,birds)}${place(341,602,1,birds)}${place(733,269,.63,birds)}
    ${place(827,666,1.04,compass)}
    <g fill="#e9f1ce" opacity=".88" font-family="Georgia,serif" font-size="17" font-style="italic" text-anchor="middle" letter-spacing="4">
      <text x="167" y="696" transform="rotate(-8 167 696)">Sea of Glass</text>
      <text x="493" y="362" transform="rotate(70 493 362)">Ilyr</text>
    </g>`;
    return svg("0 0 900 740",art,"sheet").replace("<svg ", '<svg preserveAspectRatio="none" ');
  }

  function landmark(n) {
    // Local origins are on the ground, directly above the place labels.
    const pillar = `<path d="M-6 1v-37h12V1Z" fill="#efbb6b"/><path d="M2-35h4V1H2Z" fill="#af653b" stroke="none"/>
      <path d="M-8 0h16v5H-8Zm1-29h14l4-8H-11Z" fill="#f9d48a"/><path d="M-7-32H7" stroke="#3e7770" stroke-width="3"/>`;
    const kiln = `<path d="M-27 4Q-31-30-11-39l1-15h20l1 15Q30-25 27 4Q0 14-27 4Z" fill="#cb6f39"/>
      <path d="M3-51H9L10-38Q30-18 26 4l-16 4Q17-17 3-36Z" fill="#93402c" stroke="none"/>
      <path d="M-20-23q10 5 40 1M-24-14q15 4 48 1M-9-37h18" fill="none" stroke="#f8b461"/>
      <path d="M-12 7q-1-23 10-22Q9-13 8 7Z" fill="#492e27"/><ellipse cy="-54" rx="11" ry="3.5" fill="#763821"/>
      <path d="M-6 6q-3-8 4-12Q4 1 2 6Z" fill="#ffd46a" stroke="none"/>`;
    const well = `<path d="M-31-5V9Q0 25 31 9V-5Z" fill="#d09357"/>
      <ellipse cy="-5" rx="32" ry="11" fill="#ffe2a1"/><ellipse cy="-5" rx="23" ry="6.5" fill="#32797a"/>
      <path d="M-24-4v-41h5v41ZM20-4v-41h5v41Z" fill="#915235"/><path d="M-32-43h64v5h-64Z" fill="#d5a261"/>
      <circle cy="-38" r="7" fill="#c17d47"/><path d="M1-36v30M-17 6v8M-5 7v9m15-9v9m12-12v8" fill="none"/>`;
    const bell = `<path d="M-12 0q5-4 5-13 6-10 13 0 0 9 6 13Z" fill="#ffd97e"/><circle cy="3" r="2.7" fill="#e29741"/>`;
    const flags = `<path d="M0 0v-29" fill="none" stroke-width="2.5"/><path d="M1-27q12 4 27-1l-9 8 7 5q-15 4-25-1Z" fill="#b83d2d"/>`;
    const shapes = [
      `<path d="M-76-3-44-13 40-12 75-2 44 11-40 11Z" fill="#d79754"/>
      <path d="M-67-11 51-13 68-6 68 3H-67ZM-58-22H59v11H-58ZM-50-31H50v9H-50Z" fill="#f2bc6e"/>
      <path d="M20-32h30v10h9v10h9V3H31Z" fill="#ab6139"/>
      <path d="M-21-26h34L25 8h-61Z" fill="#fce0a4"/>
      ${times(6,i=>`<path d="M${-24-i*2} ${-20+i*5}h${39+i*4}"/>`)}
      <path d="M-44-68h84v36h-84Z" fill="#5c4231"/>
      ${[-40,-18,9,34].map(x=>place(x,-35,.97,pillar)).join("")}
      <path d="M-53-77H48l-4 12h-94Z" fill="#ecba69"/><path d="M-51-72h96" stroke="#2b7871" stroke-width="4"/>
      <path d="M-43-77v-7h79v7Z" fill="#ffdc8a"/><circle cx="-3" cy="-73" r="7.5" fill="#ca522d"/>${place(9,-84,.82,flags)}`,
      `<path d="M-74-3q60-37 143-2L23 10h-70Z" fill="#90512f"/>
      <g fill="none" stroke="#fff1ce" stroke-width="6" opacity=".8"><path d="M15-81q-21-12-4-22t-4-12M-34-57q11-11 0-18t-10-18"/></g>
      ${place(15,-9,1.31,kiln)}${place(-36,-1,.98,kiln)}${place(50,0,.7,kiln)}
      <path d="M-10 1h28v6h-28Zm4-7h27v6H-6Z" fill="#edb16e"/>`,
      `${place(38,-16,1.53,palm)}${place(-45,-8,1.03,palm)}<path d="M-73 2q34-30 144-12l-29 23h-90Z" fill="#91a15b"/>
      ${place(27,-14,.95,well)}${place(-29,-2,1.11,well)}
      <path d="M-52-54q21-13 51 3l-5 6q-24-11-44-1Z" fill="#bc5135"/>`,
      `<path d="M-55-1v-14h16v-10h73v11h18V4Z" fill="#e9a963"/>
      <path d="M-38-11-28-65H28L36-10Z" fill="#efb967"/>
      <path d="M17-65H28L36-11H21Z" fill="#aa6239"/>
      <path d="M-14-12v-19q10-16 20 0v19Z" fill="#553827"/>
      <path d="M-30-56h59m-61 7h62" stroke="#b3663a" stroke-width="2.5"/>
      <path d="M-24-64v-29h46v29Z" fill="#553723"/>${place(-24,-67,.73,pillar)}${place(22,-67,.73,pillar)}
      ${place(0,-71,.96,bell)}
      <path d="M-36-98H35l-5 8h-61Zm-2 33h73l-6 7h-61Z" fill="#f2cb7d"/>
      <path d="M-32-98-3-111 30-98Z" fill="#377876"/>`,
      `<path d="M-78 3 20-30 72-20-24 14Z" fill="#a86139"/>
      ${times(9,i=>`<path d="M${-68+i*11} ${1-i*3.4}l43 10" stroke="#e7aa64" stroke-width="6"/>`)}
      <path d="M-62-3V-17m49 25V-9M55-13v-17" stroke-width="6"/>
      ${place(8,-16,1.55,skiff)}${place(-43,-9,.82,house)}`,
      `<path d="M-72-2v-53h147V0Z" fill="#ca8951"/>
      <path d="M-59-48H60m-119 9H60m-119 10H60m-119 10H60" stroke="#9e5e38"/>
      <path d="M-23 0v-32q23-34 46 0V0Z" fill="#4a3930"/>
      ${[-42,42].map(x=>place(x,0,1,`<path d="M-20 0-15-74H15L20 0Z" fill="#f4be73"/>
        <path d="M-20-74v-11h9v6h7v-6h8v6h7v-6h9v11Z" fill="#fbd891"/><path d="M7-73h8L20 0H9Z" fill="#ad6136"/>
        <path d="M-15-65h30M-16-60h32" stroke="#35746a" stroke-width="3"/><path d="M-5-48h5v17h-5Z" fill="#593629"/>`)).join("")}
      <path d="M-24-56V-67H24v11Z" fill="#eaaa62"/>${place(-43,-85,.83,flags)}`
    ];
    return svg("0 0 180 140",`<g transform="translate(90 119)" stroke="#543a2b" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-88 0q40-20 105-18l71 16-41 17-75 1Z" fill="#6b422c" stroke="none" opacity=".37"/>
      ${shapes[n]}</g>`,"landmark");
  }

  function sunset() {
    const rays = times(27,i=>`<path d="M306 110 292 -220H321Z" transform="rotate(${i*360/27} 306 110)"/>`);
    return svg("0 0 620 208",`
      <rect width="620" height="208" fill="#dd8448"/>
      <g fill="#ffd987" opacity=".27">${rays}</g>
      <circle cx="306" cy="111" r="86" fill="#ffdd86"/>
      <path d="M0 113 43 90 60 95 101 69 143 87 197 84 233 108 272 108 312 123 380 106 409 87 443 109 498 79 620 88V159H0Z" fill="#ad5a3b"/>
      <path d="M0 122h620v86H0Z" fill="#32777a"/>
      ${times(64,i=>`<path d="M${(i*67)%609} ${126+(i*19)%80}h${7+(i*13)%57}" stroke="#94b7a1" opacity=".7" stroke-width="2"/>`)}
      ${times(12,i=>`<path d="M${240+(i*17)%65} ${127+i*7}h${60+(i*13)%50}" stroke="#f5c070" stroke-width="4" opacity=".75"/>`)}
      ${place(315,165,1.46,skiff)}${place(424,144,.74,skiff)}${place(547,169,.98,skiff)}
      ${place(465,60,.95,birds)}${place(156,55,.8,birds)}
      <path d="M0 114q160 11 249 100H0Z" fill="#1e4542"/>
      ${place(32,141,2.1,palm)}
      <g transform="translate(106 81)" stroke="#213e39" stroke-width="6" fill="#213e39">
        <path d="M-38 70V-12H38V91H31V-5H-31V70ZM-52-14 0-39 52-14Z"/>
        <path d="M0-6V9M-21 39q6-5 8-21Q0-3 13 18q3 19 9 21Z" fill="#f2bf63"/><circle cy="44" r="4"/>
      </g>
      ${place(188,17,1.48,heron)}
    `, "sunset");
  }
  return {sheet, landmark, sunset};
})();

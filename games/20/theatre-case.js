// The folding proscenium. The crossing itself sits behind the open aperture.
(() => {
  'use strict';
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const paint = id => 'url(#tc-' + id + ')';
  const path = (d, fill, stroke = 'none', w = 1, attrs = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${attrs}/>`;
  const line = (d, stroke, w = 1, attrs = '') => path(d, 'none', stroke, w, attrs);
  const rect = (x, y, w, h, r, fill, stroke = 'none', sw = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const dot = (x, y, r, fill, stroke = 'none', sw = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const group = (transform, body, attrs = '') => `<g transform="${transform}" ${attrs}>${body}</g>`;
  const at = (x, y, body, a = 0, attrs = '') => group(`translate(${x} ${y}) rotate(${a})`, body, attrs);
  const pair = body => body + group('translate(800 0) scale(-1 1)', body);
  const ink = '#26160e', deep = '#0a242d', gilt = '#e9bd73', ivory = '#fff1b1';
  const gold = paint('gold'), roll = paint('roll'), blue = paint('blue'), wood = paint('wood');
  const cast = 'filter="url(#tc-cast)"';
  const sparkle = (x, y, r, fill = ivory) => group(`translate(${x} ${y}) scale(${r / 10})`,
    path('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10', fill));
  const rivet = (x, y, r = 3.2) => dot(x, y+1, r+.4, '#160f0c') + dot(x, y, r, paint('stud'), '#703d19', .65);
  function gradient(id, palette, axis = 'x2="0" y2="100%"') {
    return `<linearGradient id="tc-${id}" ${axis}>` + palette.split(' ').map((color, i, all) =>
      `<stop offset="${i / (all.length-1)}" stop-color="#${color}"/>`).join('') + '</linearGradient>';
  }
  const contour = 'M148 520V114H139V92H152V80H188L196 72H269C322 72 334 42 400 42S478 72 531 72H604L612 80H648V92H661V114H652V520H661V543H638L631 560H582L575 543H225L218 560H169L162 543H139V520Z';
  const aperture = 'M178 130H622V448H178Z';
  const frameShape = contour + aperture;
  // Keep the wear fixed as the controls move. One path per tint keeps the
  // grain and the tiny pitted edges inexpensive when the bench is redrawn.
  function finish() {
    let state = 22865;
    const rand = () => (state = Math.imul(1664525,state)+1013904223 >>> 0) / 4294967296;
    const n = limit => Math.round(rand()*limit*10)/10;
    const flecks = color => line(repeat(87,()=>
      `M${n(117)} ${n(111)}l${(n(1)+.3).toFixed(1)} -.4`),color,.85,'stroke-linecap="round"');
    const grain = color => line(repeat(15,()=>{
      const y = n(59), a = n(9), b = n(7);
      return `M-8 ${y}q46 -${a} 73 0t69 0q28 ${b} 75 0t82 0`;
    }),color,.9);
    return `<pattern id="tc-wear" patternUnits="userSpaceOnUse" width="117" height="111">
      ${flecks('#160f0c4d')}${flecks('#f9dc9b42')}
      ${line('M16 48l6-3m-4 3l2-1M78 83l9-4M2 92l3-1M92 21l4-1','#cfb6875c',.7)}
    </pattern>
    <pattern id="tc-fibre" patternUnits="userSpaceOnUse" width="274" height="57">
      ${grain('#16070150')}${grain('#fba45731')}
    </pattern>`;
  }
  const definitions = `<defs>
    ${finish()}
    ${gradient('wood', '35160e a7552d 75321b 492112 8e4422 542211 31150e')}
    ${gradient('gold', '854319 f3bc60 fff2b0 d6984c a75f29 e5a84e ffe599 84451f','x2="90%" y2="100%"')}
    ${gradient('roll', '673416 e1a44e fff2b6 e9b658 a66329 562b15 bf7c35')}
    ${gradient('barrel', '75411c ffe28c f8ca6c 9c5621 673416 db9d49','x2="100%" y2="0"')}
    ${gradient('blue', '50877e 235766 17394b 0b2b3c 225865 103443','x2="92%" y2="100%"')}
    ${gradient('sky', '0a1e35 183b50 275865 599189 97ac85')}
    ${gradient('sea', '235763 123344 0d2737 1e4c54')}
    ${gradient('plate', 'ffde92 f2c777 d89947 bd7c32 e7b965')}
    ${gradient('laurel', 'fff3a7 c18c44 986133 fadd8d','x2="72%" y2="100%"')}
    <radialGradient id="tc-varnish" cx="47%" cy="47%" r="53%"><stop offset=".7" stop-color="#020e15" stop-opacity="0"/><stop offset=".94" stop-color="#020e15" stop-opacity=".23"/><stop offset="1" stop-color="#020e15" stop-opacity=".66"/></radialGradient>
    <radialGradient id="tc-stud" cx="30%" cy="24%" r="80%"><stop stop-color="#fffdd5"/><stop offset=".45" stop-color="#eec36b"/><stop offset=".8" stop-color="#ad652b"/><stop offset="1" stop-color="#674022"/></radialGradient>
    <radialGradient id="tc-light"><stop stop-color="#fff1a7" stop-opacity=".85"/><stop offset="1" stop-color="#efbb5f" stop-opacity="0"/></radialGradient>
    <filter id="tc-cast" x="-35%" y="-40%" width="180%" height="210%"><feDropShadow dx="1.5" dy="3" stdDeviation="1.6" flood-color="#100a05" flood-opacity=".82"/></filter>
    <clipPath id="tc-outside"><path d="M100 10H710V600H100Z${aperture}" clip-rule="evenodd"/></clipPath>
    <clipPath id="tc-mural"><ellipse cx="400" cy="286" rx="185" ry="139"/></clipPath>
    <style>
      @keyframes tc-flicker{0%,100%{opacity:.33}50%{opacity:.99}}
      @keyframes tc-rock{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
      @keyframes tc-click{from{transform:rotate(-90deg)}to{transform:rotate(0)}}
      @media (prefers-reduced-motion:no-preference){
        .tc-glint{animation:tc-flicker 3.4s ease-in-out infinite}
        .tc-running{animation:tc-rock 3s ease-in-out infinite}
        .tc-turn{animation:tc-click .35s cubic-bezier(.15,.83,.3,1.14)}
        body.paused .tc-glint,body.paused .tc-running,body.paused .tc-turn,.tc-still .tc-glint,.tc-still .tc-running{animation-play-state:paused}
        .tc-still .tc-turn{animation:none}
      }
    </style>
  </defs>`;

  // Two fork-tailed swallows inlaid with blue and oxblood enamel.
  const swallow = at(271, 92,
    path('M28-1L17-5Q11-13 3-7Q-5-21-33-22Q-16-15-13-3L-32 4L-55-1L-39 9L-54 21L-30 12L-17 11Q-6 10 5 5Q-4 17-17 20Q1 21 12 7L17 2Z', gold, ink, 1.6) +
    path('M18-3Q9-11 3-5L-5-4Q-9-15-26-20Q-11-11-12 0L-30 7L-42 4L-35 9L-43 15L-28 10L-11 7Q5 0 18-3', deep, '#f9da8f', .75) +
    path('M-3 5Q5 5 15 0L13 4Q6 10-3 5', '#b6432b') + dot(10,-5,1.2,ivory) +
    line('M-10-4L-18-14M-7-5L-13-13M-4-5L-9-12M-12 4L-28 8M6 8L-6 17', gilt,.8), -7, cast);
  const cartouche = 'M318 65H482Q484 75 497 77V100Q483 101 482 111H318Q317 101 303 100V77Q316 75 318 65Z';
  const plaque = at(0,0,
    path(cartouche, paint('plate'), ink,2) + line('M320 68H480Q483 77 494 79V98Q483 99 480 108H320Q317 99 306 98V79Q317 77 320 68Z','#8a511f',1.25) +
    line('M320 69H480Q484 78 493 80M307 98V80Q318 77 320 69',ivory,1.25) +
    pair(rivet(315,88,3.8)) +
    path(cartouche,paint('wear')) +
    `<text aria-hidden="true" x="402" y="97" fill="#ffdb8d" text-anchor="middle" font-family="Baskerville,Georgia,serif" font-size="24" font-weight="bold" letter-spacing="3.5">STARLING</text>
     <text x="402" y="96" fill="#47230f" text-anchor="middle" font-family="Baskerville,Georgia,serif" font-size="24" font-weight="bold" letter-spacing="3.5">STARLING</text>`,0,cast);

  function frame() {
    const side = rect(148,116,29,400,4,wood,ink,2) +
      rect(148,116,29,400,4,paint('fibre')) +
      rect(154,125,17,331,5,blue,gilt,1.4) +
      line('M159 145V433M166 145V433','#f9cf797d',1.1) +
      repeat(8,i=>at(162.5,163+i*36,path('M0-11L5 0L0 11L-5 0Z',deep,gilt,.85) +
        path('M0-8L2 0L0 8L-2 0Z',gold))) +
      repeat(9,i=>rivet(162.5,145+i*36,2.4)) +
      rect(172,117,6,340,1,paint('barrel'),ink,.8) +
      rect(141,109,42,12,2,roll,ink) + rect(142,450,42,12,2,roll,ink);
    const crown = 'M151 109V91H162V84H191L199 76H270C326 76 342 47 400 47S474 76 530 76H601L609 84H638V91H649V109L632 119H168Z';
    return `<g clip-path="url(#tc-outside)" pointer-events="none">` +
      path(contour,wood,ink,3,'filter="url(#shadow)"') +
      path(frameShape,paint('fibre'),'none',1,'fill-rule="evenodd"') +
      pair(side) + path(crown,blue,gold,3) + path(crown,paint('wear')) +
      pair(swallow + sparkle(193,99,9) + sparkle(208,92,4) + rivet(163,100,4)) +
      sparkle(400,55,8) + pair(line('M365 58L385 55',gilt,1.3)+dot(389,55,1.6,gilt)) + plaque +
      rect(139,116,522,9,2,roll,ink) + rect(169,125,462,5,1,wood,ink) +
      rect(151,448,498,85,5,wood,ink,2) + rect(151,448,498,85,5,paint('fibre')) +
      rect(161,456,478,68,6,blue,gold,2.2) + rect(161,456,478,68,6,paint('wear')) +
      line('M163 470V462L168 458H217L207 460L193 461L189 460H174L166 463Z M613 522H631L637 519V510L633 518Z','#f7c87491',1.3) +
      rect(139,448,522,8,2,roll,ink) + rect(139,524,522,10,2,roll,ink) +
      rect(139,534,522,9,2,wood,ink) + rect(139,534,522,9,2,paint('fibre')) +
      pair(rect(167,547,53,8,3,roll,ink) + rivet(176,469) + rivet(176,510)) +
      path(frameShape,'url(#patina)','none',1,'fill-rule="evenodd"') + '</g>';
  }

  function harborRelief() {
    const village = repeat(9,i=>{
      const y = [286,296,282,277,292,287,282,295,289][i];
      return at(356+i*13,y,
        path('M0 5L8-2L16 5V35H0Z','#102a38','#9b895d',.7) +
        rect(2,-1,2.4,6,0,deep) + rect(4,8,2.7,4,0,i%3 ? '#ffdd83':'#906138') +
        rect(10,8,2.7,4,0,i%2 ? '#f5bc64':'#315258'));
    });
    const lighthouse = at(508,318,
      path('M-23 0L-12-75H12L23 0Z',paint('plate'),ink,2) +
      path('M4-75L12-75L22 0H9Z','#744123') +
      path('M-16-51L14-64L16-49L-19-34ZM-20-19L19-35L21-20L-22-3Z','#953f2b',ink,.8) +
      rect(-3,-63,6,11,3,deep,gilt,.75) + rect(-4,-35,7,10,3,deep,gilt,.75) +
      path('M-18-76V-93L0-108L18-93V-76Z',deep,gilt,2) + rect(-13,-91,26,15,2,'#ffec92') +
      line('M-5-93V-75M5-93V-75M0-108V-116',ink,2) + rivet(0,-116,2.7) +
      line('M-21-76V-84H21V-76M-16-84V-77M16-84V-77',ink,1.35) +
      rect(-23,-77,46,6,2,roll,ink) + rect(-19,-96,38,5,1,roll,ink) +
      dot(0,-84,30,paint('light')) + sparkle(0,-84,13));
    const ferry = at(310,330,
      path('M-63-4L65-10Q58 6 40 9H-49Z',deep,gilt,2) +
      line('M-57 0Q-12 3 61-6','#c75632',3) +
      rect(-44,-27,80,20,1,paint('plate'),ink,1.4) + rect(-48,-31,88,5,1,roll,ink) +
      rect(10,-39,30,29,1,paint('plate'),ink) + rect(6,-43,39,5,1,deep,gilt) +
      repeat(5,i=>rect(-40+10*i,-23,7,11,2,ivory,ink,1.4)) +
      repeat(3,i=>rect(14+i*8,-35,6,13,1,ivory,ink,1.2)) +
      path('M-28-31L-33-49H-21L-17-31Z',deep,gilt) + line('M-32-44H-20','#c95b35',3) +
      line('M26-43V-64M-56-6V-18Q-1-30 26-61Q34-36 54-23V-10',gilt,1.4) +
      path('M26-62Q17-67 3-61L10-57L5-52Q16-57 26-53Z','#b7422a',gilt,.9) +
      repeat(10,i=>{
        const t = i/10;
        return dot(-56 + 110*t - 28*t*t,-18 - 24*t - 19*t*t,1.6,ivory,'#a4672c',.4);
      }) + dot(47,-15,4,'none','#d96941',2.3),0,cast);
    const oval = '<ellipse cx="400" cy="286" rx="185" ry="139"';
    return oval + ` fill="none" stroke="${ink}" stroke-width="17"/>` +
      oval + ` fill="none" stroke="${gold}" stroke-width="14"/>` +
      oval + ' fill="none" stroke="#64371c" stroke-dasharray="1.5 4" stroke-width="9"/>' +
      oval + ` fill="none" stroke="${gilt}" stroke-width="5"/>` +
      '<g clip-path="url(#tc-mural)">' + rect(211,144,378,182,0,paint('sky')) +
      repeat(45,i=>dot(218+(i*113)%361,150+(i*i*31+17*i)%133,i%4?.85:1.55,'#eed497')) +
      sparkle(344,184,9)+sparkle(444,202,7)+sparkle(274,248,5)+sparkle(533,259,5) +
      dot(321,225,53,paint('light')) +
      path('M330 198A29 29 0 1 0 346 243A32 32 0 0 1 330 198Z',paint('plate'),ivory,1.5) +
      path('M508 234L350 210L336 252Z','#ffde913a') +
      line('M493 235L351 249M493 232L366 214','#ffe49a88',.8) +
      line('M427 248q7-3 13 3q2-9 10-10M446 259q4-2 8 2q2-6 7-6M338 258q5-1 8 4q4-6 10-4','#ffedb9',1.45) +
      path('M213 277L266 303L286 295L345 313L441 304L463 291L480 295L532 286L546 272L601 252V344H210Z','#153645',gilt,1.1) +
      village + rect(211,312,380,121,0,paint('sea')) +
      lighthouse + path('M432 323L459 314L481 315L493 308L523 309L534 303L552 311L588 291V324Z',deep,gilt,1.7) +
      repeat(4,i=>line(`M216 ${334+i*20}q14 -9 28 0`+'t28 0'.repeat(13),i%2?'#75a192':'#d7ad68',1.65)) +
      line(repeat(38,i=>`M${230+i*71%330} ${327+i*13%65}l${5+i*7%14} -1`),'#acddd681',1.2) +
      line(repeat(17,i=>`M${480+i*13%30} ${329+i*3}h${5+i*7%17}`),'#f7bd61b0',1.6) +
      ferry + line('M238 339L275 342H355L368 338M247 346H292M308 346H355',ivory,1.4) +
      pair(path('M232 356Q286 385 305 365Q325 344 344 362Q322 357 324 372Q324 389 362 390L399 402V431H217Z','#245660',gilt,2) +
        line('M242 367Q290 396 317 368Q309 386 345 394M267 387Q306 392 353 409',gilt,1.5)) +
      rect(215,147,370,278,0,paint('varnish')) +
      path('M219 252Q293 165 467 159L427 131H214Z','#f4ffec15') +
      rect(210,144,380,290,0,'url(#patina)') + '</g>' + oval + ` fill="none" stroke="${ink}" stroke-width="2.4"/>`;
  }

  // Repoussé corner pieces fold around the edge of the oval picture.
  const corner = line('M205 150H312M198 204V242M216 218Q234 170 296 154M204 224Q205 196 218 182C241 155 262 181 246 189Q236 192 237 183Q238 177 243 181',gilt,1.55) +
    path('M207 157Q218 159 226 172Q212 169 207 157ZM230 169Q224 162 226 153Q238 157 230 169ZM236 168Q240 153 261 155Q254 164 236 168ZM213 188Q204 189 202 175Q214 176 213 188ZM214 212Q213 191 227 185Q226 201 214 212Z',paint('laurel'),ink,.95) +
    line('M208 157Q216 162 219 166M237 167L253 158M215 207L224 191',ivory,.9) +
    sparkle(216,168,8) + sparkle(206,232,6) + rivet(198,151);

  function hinge(y) {
    return at(171,y, path('M-15-17H10Q20-17 25-8L40 0L25 8Q20 17 10 17H-15Z',gold,ink,1.5) +
      rivet(-9,0)+rivet(19,0,3.6)+rect(0,-25,11,50,4,paint('barrel'),ink,1.4)+
      repeat(4,i=>rect(-1,-23+i*14,13,4,1,roll,ink,.65)),0,cast);
  }
  function doors(ready) {
    const handle = at(373,361,
      path('M0-16Q5-9 12-6L9 16L0 27L-9 16L-12-6Z',gold,ink,1.6) +
      dot(0,0,8,deep,gilt,2) + dot(0,18,14,'none',ink,8) + dot(0,17,14,'none',gold,5.5) +
      rect(-5,-5,10,13,3,paint('barrel'),ink),0,cast);
    return rect(178,130,444,318,0,wood) +
      pair(rect(183,135,213,308,4,blue,gold,2.5) + rect(183,135,213,308,4,paint('wear')) +
        rect(190,142,199,294,3,'none','#a8854f',1.1) + corner + group('translate(0 578) scale(1 -1)',corner)) +
      line('M185 203V223L188 211V205M599 440L569 441L564 439L547 440M265 137L283 138M614 351L613 348V336L615 330','#cfa970aa',1.7) +
      harborRelief() + rect(395,130,10,318,0,paint('barrel'),ink) +
      line('M400 130V448','#1b110d',3.3) + pair(hinge(190)+hinge(389) + handle) +
      (ready ? pair(line('M345 377H323L331 370M323 377L331 384',ivory,2.8)) : '');
  }
  function catchArt(i, open) {
    const lever = path('M-48-9H-23Q-13-16-4-13L14-7L24-1L14 7L-4 13Q-13 16-23 9H-48Q-55 0-48-9Z',roll,ink,1.8) +
      line('M-46-6H-23L-13-10',ivory,1.2) + rect(-43,-5,13,10,2,paint('barrel'),ink) +
      dot(0,0,10,gold,ink,1.4) + rivet(0,0,6) + line('M-4-3L4 3',ink,1.6);
    const body = rect(156,275,19,30,3,roll,ink,1.6) + rect(162,280,14,20,2,deep,ink) +
      dot(216,290,30,wood,ink,2) + dot(216,290,26,gold,ink,1.6) + dot(216,290,21,blue,ink,1.5) +
      at(216,290,repeat(12,k=>at(0,0,line('M0-25V-21',ink,1.15),30*k))) +
      dot(229,303,4,open?'#89ebaa':'#d4532e',gilt) + dot(228,302,1.1,ivory) +
      (open ? '' : line('M192 266A34 34 0 0 1 232 260L226 252M232 260L223 263',ivory,2.4)) +
      at(216,290,'<g id="tc-catch-'+i+'">'+lever+'</g>',open?90:0,cast);
    return i ? group('translate(800 0) scale(-1 1)',body) : body;
  }

  const compass = dot(400,490,30,wood,ink,2) + dot(400,490,26,blue,gold,2) +
    repeat(8,i=>at(400,490,path('M0-24L5-5L0 0L-5-5Z',gold,ink,.8),i*45)) + rivet(400,490,5);
  const apron = pair(line('M189 490H204Q218 490 218 477C218 465 200 466 201 478Q203 485 209 480M212 490Q224 467 252 471H337L354 490L337 509H252Q224 513 212 490M222 490H232',gilt,1.65) +
    path('M209 492Q219 506 231 506Q222 496 209 492M229 484Q240 472 257 476Q246 486 229 484',gold));
  const scroll = path('M235 490Q250 499 270 486Q290 470 305 485Q294 481 292 488Q290 500 320 490Q304 503 289 496Q282 492 282 487Q262 506 235 490',paint('laurel'),ink,.85) +
    line('M245 501Q262 505 279 496Q289 505 305 502Q325 500 330 490M258 488Q279 470 295 477M308 485Q316 485 322 481',gilt,1.3) +
    sparkle(335,490,10) + sparkle(313,481,4) + dot(323,489,1.65,ivory);
  function key(s) {
    const turns = s.turns || 0, running = s.step === 'show';
    const wings = 'M0-10C-14-10-21-24-36-17C-57-7-47 20-30 18C-17 17-13 10 0 10C14 10 21 24 36 17C57 7 47-20 30-18C17-17 13-10 0-10ZM-20 0A10 10 0 1 0-40 0A10 10 0 1 0-20 0M20 0A10 10 0 1 0 40 0A10 10 0 1 0 20 0';
    const bow = at(0,2.4,path(wings,'#8e4e25',ink,2,'fill-rule="evenodd"')) +
      path(wings,gold,ink,2,'fill-rule="evenodd"') +
      line('M-44-6Q-39-20-25-16L-12-10M11-8L26-15Q38-20 43-8',ivory,1.7) +
      line('M-40 4A11 11 0 0 0-19 1M20 5A11 11 0 0 0 41 1',ivory,1.25) +
      dot(0,0,13,roll,ink,1.8)+dot(0,0,9,deep,gilt)+rect(-5,-5,10,10,1,gold,ink) +
      dot(14,0,3.9,'#a33620',ivory,.9) + dot(13,-1,1.4,ivory);
    return dot(400,500,35,wood,ink,2) + dot(400,500,31,gold,ink,1.5) + dot(400,500,26,deep,ink) +
      repeat(24,i=>at(400,500,line('M0-30V-26',ink,1.1),i*15)) +
      line('M371 472A40 40 0 0 1 429 472L428 463M429 472L419 471',ivory,2.5) +
      at(400,500,`<g class="${turns?'tc-turn':''}"><g class="${running?'tc-running':''}"><g ${cast}>${bow}</g></g></g>`,turns*90);
  }
  function progress(s) {
    return repeat(3,i=>at(253+i*36,490,
      dot(0,0,15,deep,gilt,1.3) + (i<s.turns ? dot(0,0,20,paint('light')) : '') +
      path('M0-12L3-4L12-4L5 2L7 10L0 6L-7 10L-5 2L-12-4L-3-4Z', i<s.turns?gold:'#533d2a',i<s.turns?ivory:'#af8854',1.2) +
      (s.step==='show'?`<g class="tc-glint" style="animation-delay:-${i}s">${sparkle(-4,-5,6)}</g>`:'')));
  }
  const surround = definitions + frame() + apron + group('translate(800 0) scale(-1 1)',scroll);
  window.theatreCase = (s, hot) => {
    if (s.step === 'wind' || s.step === 'show') {
      const still = s.step === 'show' && s.running === false;
      return surround + `<g class="${still?'tc-still':'tc-live'}">` + progress(s) +
        hot('wind','Turn the winding key',key(s),400,500,118,74) + '</g>';
    }
    const ready = s.step === 'doors';
    const panels = doors(ready) + repeat(2,i=>{
      const open = ready || s.catches[i], art = catchArt(i,open);
      return open ? art : hot('catch'+i,i?'Turn right catch':'Turn left catch',art,i?584:216,290,43);
    });
    return surround + scroll + compass + (ready ? hot('doors','Unfold the doors',panels,400,300,390,360) : panels);
  };
})();

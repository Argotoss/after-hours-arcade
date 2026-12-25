/* The Paper Giant — a self-contained, offline silk examination. */
(function () {
  'use strict';

  const W = 760, H = 480, MID = W / 2;
  const rows = [120, 160, 200, 240, 280, 320, 360];
  const count = rows.length;
  const steps = ['Fit', 'Compare', 'Pull', 'Finding'];
  const conclusions = [
    ['blade', 'A knife sliced through the woven silk.'],
    ['chain', 'A distant pull on the free end undid the blue chain stitch.'],
    ['tear', 'The silk tore through the eyelets.']
  ];
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const integer = (v, min, max, initial) => Number.isFinite(v) ? clamp(Math.round(v), min, max) : initial;
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const fitted = s => !s.x && !s.y;
  const available = s => !fitted(s) ? 0 : s.seen !== 3 ? 1 : s.released !== count ? 2 : 3;
  let active = null, serial = 0;

  // Keep the entire bookmark flat. Neither callbacks nor DOM nodes belong to the save.
  function read(value) {
    const v = value && typeof value === 'object' ? value : {};
    const s = {
      step: integer(v.step, 0, 3, 0),
      x: integer(v.x, 0, 9, 5), y: integer(v.y, -7, 7, 5),
      lensX: integer(v.lensX, 92, W - 92, MID + 20),
      lensY: integer(v.lensY, 92, H - 92, 240),
      scopeX: integer(v.scopeX, 104, W - 104, MID),
      scopeY: integer(v.scopeY, 104, H - 104, 220),
      seen: integer(v.seen, 0, 3, 0),
      released: integer(v.released, 0, count, 0),
      end: ['A', 'B'].includes(v.end) ? v.end : '',
      choice: conclusions.some(([id]) => id === v.choice) ? v.choice : '',
      rejected: v.rejected === true,
      proved: v.proved === true,
      hint: integer(v.hint, 0, 2, 0)
    };
    if (!fitted(s)) s.seen = 0;
    if (s.seen !== 3) { s.end = ''; s.released = 0; }
    if (s.released !== count) s.choice = '';
    if (!s.choice || s.choice === 'chain') s.rejected = false;
    if (s.choice !== 'chain') s.proved = false;
    s.step = Math.min(s.step, available(s));
    return s;
  }

  const icons = {
    back: 'M20 12H4m7-7-7 7 7 7',
    next: 'M4 12h16m-7-7 7 7-7 7',
    left: 'M20 12H4m7-7-7 7 7 7',
    right: 'M4 12h16m-7-7 7 7-7 7',
    up: 'M12 20V4m-7 7 7-7 7 7',
    down: 'M12 4v16m-7-7 7 7 7-7',
    check: 'm4 12 5 5L20 6',
    glass: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
    hint: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm0 3h6m-5 2h4',
    reset: 'M5 5v6h6M5 11a8 8 0 1 1 2 7'
  };
  function icon(name) {
    return '<svg class="gs-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg>';
  }
  function button(action, label, cls, props) {
    return '<button type="button" class="gs-button ' + (cls || '') + '" data-gs="' + action + '" ' + (props || '') + '>' + label + '</button>';
  }

  // The lens reuses the actual specimen, including the movable half, at higher scale.
  function glass(id, radius, zoom) {
    const r = radius;
    return `<defs><clipPath id="${id}lens"><circle r="${r}"/></clipPath></defs>
      <g data-part="glass" class="gs-glass">
        <circle cy="7" cx="4" r="${r + 9}" fill="#160d0a" opacity=".38"/>
        <g data-part="grasp">
          <path d="M-16 12Q-28 4-17-1H17Q28 4 16 12H10V35H-10Z" fill="url(#${id}brass)" stroke="#4b2a17" stroke-width="2"/>
          <path d="M-13 25Q-18 37-12 61T-15 128Q-20 148 0 151Q20 148 15 128Q10 85 12 61T13 25Z" fill="url(#${id}handle)" stroke="#180f0f" stroke-width="3"/>
          <path d="M-9 37Q-4 76-10 124" fill="none" stroke="#d69854" opacity=".58" stroke-width="2.5" stroke-linecap="round"/>
          ${repeat(7, i => `<path d="M-12 ${103+i*4}q12 4 24 0" fill="none" stroke="#311912" stroke-width="1.5"/>`)}
          ${[20, 29, 132].map(y => `<rect x="-17" y="${y}" width="34" height="9" rx="3" fill="url(#${id}brass)" stroke="#512e17"/>`).join('')}
        </g>
        <circle r="${r + 10}" fill="url(#${id}brass)" stroke="#482d17" stroke-width="2"/>
        <circle r="${r + 7}" fill="none" stroke="#614024" opacity=".75" stroke-width="1.3"/>
        <circle r="${r + 3}" fill="#193436" stroke="#fff1bc" stroke-width="1.5"/>
        <g clip-path="url(#${id}lens)">
          <g transform="scale(${zoom})"><use data-part="enlarged" href="#${id}work"/></g>
          <circle r="${r}" fill="url(#${id}glass)"/>
          <path d="M${-.84*r} ${-.21*r}Q${-.71*r} ${-.74*r} ${-.09*r} ${-.86*r}" fill="none" stroke="#fffde1" opacity=".68" stroke-width="4" stroke-linecap="round"/>
          <path d="M${.82*r} ${.15*r}q${-.1*r} ${.5*r} ${-.6*r} ${.67*r}" fill="none" stroke="#f8fff8" opacity=".41" stroke-width="2.5" stroke-linecap="round"/>
        </g>
      </g>`;
  }

  function definitions(id) {
    return `<defs>
      <linearGradient id="${id}brass"><stop stop-color="#795124"/><stop offset=".18" stop-color="#d5aa5e"/><stop offset=".33" stop-color="#fff3b6"/><stop offset=".5" stop-color="#d8ae68"/><stop offset=".8" stop-color="#98632c"/><stop offset="1" stop-color="#f2d394"/></linearGradient>
      <radialGradient id="${id}glass"><stop stop-color="#defdff" stop-opacity=".04"/><stop offset=".78" stop-color="#c1ebdf" stop-opacity=".07"/><stop offset="1" stop-color="#0a302f" stop-opacity=".42"/></radialGradient>
      <linearGradient id="${id}wood" x2="0" y2="1"><stop stop-color="#43251c"/><stop offset=".32" stop-color="#834c32"/><stop offset=".6" stop-color="#623624"/><stop offset="1" stop-color="#38221c"/></linearGradient>
      <linearGradient id="${id}handle"><stop stop-color="#371811"/><stop offset=".23" stop-color="#a35b33"/><stop offset=".47" stop-color="#73311c"/><stop offset=".86" stop-color="#2f160f"/><stop offset="1" stop-color="#74402d"/></linearGradient>
      <linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="#cc8441"/><stop offset=".6" stop-color="#edbc6d"/><stop offset="1" stop-color="#f8da93"/></linearGradient>
      <linearGradient id="${id}sun" x2="0" y2="1"><stop stop-color="#b73525"/><stop offset=".53" stop-color="#da5630"/><stop offset="1" stop-color="#ed9345"/></linearGradient>
      <linearGradient id="${id}water" x2="0" y2="1"><stop stop-color="#71948a"/><stop offset=".44" stop-color="#38706d"/><stop offset="1" stop-color="#183c42"/></linearGradient>
      <linearGradient id="${id}folds">
        ${[0,.045,.089,.15,.22,.33,.41,.45,.5,.55,.63,.66,.72,.78,.87,.91,.96,1].map((v,i) =>
          `<stop offset="${v}" stop-color="${i%2 ? '#ffebc4' : '#361c16'}" stop-opacity="${[.19,.14,.08,.19,.15,.07][i%6]}"/>`).join('')}
      </linearGradient>
      <radialGradient id="${id}felt" cx=".46" cy=".35" r=".72"><stop stop-color="#365854"/><stop offset=".76" stop-color="#1b3736"/><stop offset="1" stop-color="#102426"/></radialGradient>
      <radialGradient id="${id}pin" cx=".28" cy=".23" r=".75"><stop stop-color="#fff3ba"/><stop offset=".42" stop-color="#e6af5a"/><stop offset="1" stop-color="#69401e"/></radialGradient>
      <pattern id="${id}weave" width="5" height="4" patternUnits="userSpaceOnUse">
        <path d="M1 0v4M3.5 0v4" stroke="#371d19" opacity=".16" stroke-width=".7"/>
        <path d="M0 1h5M0 3h5" stroke="#fff1bb" opacity=".22" stroke-width=".7"/>
      </pattern>
      ${[false,true].map(right => {
        const key = id + (right ? 'right' : 'left');
        return `<path id="${key}Shape" d="${outline(right)}"/><clipPath id="${key}"><use href="#${key}Shape"/></clipPath>`;
      }).join('')}
      <g id="${id}painting">${painting(id)}</g>
    </defs>`;
  }

  // The rippled lips look ragged at first. The yarn follows each bend without a break.
  function lip(right, i) {
    const phase = right ? .7 : 0;
    return Math.round(10 * (Math.sin(i*.62 + phase) + Math.cos(i*.28 + phase) + .4*Math.sin(i*2.7))) / 10;
  }
  function outline(right) {
    const edge = right ? 383 : 377;
    const dir = right ? 1 : -1;
    return `M${edge} 57` + repeat(92, i => `L${edge + dir*lip(right, i)} ${57 + Math.min(366, (i+1)*4)}`) +
      (right ? 'Q472 418 553 423T678 422Q674 311 678 228T677 58Q611 54 532 57T383 57Z' :
        'Q297 426 207 421T82 423Q86 319 82 245T83 57Q180 61 235 58T377 57Z');
  }

  function skyline() {
    // Two ink plates, stepped rooftops and irregular rectangles of evening light.
    const tower = (x, y, w, c) => `<g transform="translate(${x} ${y})">
        <path d="M0 130V0h${w*.22}v-11h${w*.2}v-8h${w*.16}v8h${w*.2}V0H${w}V130Z" fill="${c}"/>
        <path d="M${w/2}-35v23" stroke="${c}" stroke-width="2"/>
        <path d="M${w*.3}-6v87M${w*.68}-6v87" stroke="#ffe0a2" stroke-opacity=".44" stroke-width="2"/>
        ${repeat(7, j => `<path d="M5 ${j*9+5}H${w-5}" stroke="#f4be72" stroke-width="3" opacity="${j%3 ? '.78' : '.33'}" stroke-dasharray="3 4"/>`)}
      </g>`;
    return `<path d="M66 207L177 146l59 39 52-28 100 48 111-53 40 34 65-48 94 52v127H66Z" fill="#af6041" opacity=".8"/>
      ${repeat(32, i => {
        const x = 68 + i*20, y = 172 + i*37%47;
        return `<path d="M${x} 275V${y}h22v${275-y}Z" fill="${['#875038','#8d5338','#93513a','#a45a3d'][i%4]}"/>`;
      })}
      ${tower(161, 138, 30, '#294b48')}${tower(569, 142, 36, '#344c43')}
      ${tower(126, 181, 26, '#345a53')}${tower(224, 172, 26, '#274544')}${tower(504, 189, 26, '#33564f')}
      ${repeat(22, i => {
        const x = 63 + i*29, y = 195 + i*23%36;
        return `<g transform="translate(${x} ${y})">
          <path d="M0 86V0l15-9 16 9v86Z" fill="${['#2d5651','#204344','#3b6256'][i%3]}"/>
          <path d="M0 0l15-9 16 9M6 9h20M6 17h20" stroke="#f2bc71" stroke-width="3" fill="none" stroke-dasharray="4 4"/>
        </g>`;
      })}`;
  }

  function river(id) {
    const arch = i => `<g transform="translate(${83 + 66*i} 255)">
        <path d="M-1 67V0H67V67H61V55Q62 17 33 17T5 55V67Z" fill="#18383a"/>
        <path d="M2 61V53Q2 12 33 12T64 53V61" fill="none" stroke="#d7a254" stroke-width="3.5"/>
        <path d="M0 67V49m0-47v-21m-5 24h10m-8 52h6" stroke="#142c2f" stroke-width="7"/>
        <path d="M-1 6v-23m-6 68H5" stroke="#efbc66" stroke-width="2"/>
        <path d="M-4-20l4-9 4 9-4 4Z" fill="#f6c972" stroke="#1b3533" stroke-width="1.5"/>
      </g>`;
    return `<path d="M68 258H692V438H68Z" fill="url(#${id}water)"/>
      <path d="M320 260H448L420 294 481 312 439 338 482 352 448 360 529 392 435 386 542 426H230L319 391 251 389 332 368 264 352 345 335 297 327 354 292Z" fill="#e89c53" opacity=".85"/>
      ${repeat(90, i => {
        const x = 70 + (i*239)%588, y = 276 + i*37%147;
        return `<path d="M${x} ${y}q14 -3 ${9 + i*41%54} 0l-7 2Z" fill="${['#f5cb79','#f8e5ae','#264440','#113d42','#c66338'][i%5]}" opacity=".85"/>`;
      })}
      ${repeat(9, arch)}
      <path d="M70 251H690M70 239H690" stroke="#193939" stroke-width="4"/>
      <path d="M70 254H690M70 243H690" stroke="#e1b06b" stroke-width="2.5"/>
      <path d="M70 247H690" stroke="#223b37" stroke-width="8" stroke-dasharray="3 7"/>
      <path d="M68 359C209 316 211 409 344 367S538 396 703 334M68 365C209 322 211 415 344 373S538 402 703 340" fill="none" stroke="#193f43" stroke-width="3"/>
      ${[1,-1].map(dir => `<g transform="translate(${dir === 1 ? 80 : 680} 415) scale(${dir} 1)" fill="#112e34">
          <path d="M0-110Q20-57 37-41L84-31Q155-4 231 3V23H0Z"/>
          ${repeat(8, i => `<path transform="translate(${13*i} ${-38+i*5}) rotate(${-24+9*i})" d="M0 4Q-7-21 1 -58Q15-21 0 4M3 9Q14-23 39-30Q29-6 3 9"/>`)}
        </g>`).join('')}`;
  }

  function painting(id) {
    const clouds = `<path d="M74 118H167Q169 107 180 109Q192 91 209 108Q223 102 230 114H267L203 120H74ZM462 151H509Q511 133 533 139Q540 125 553 135Q574 126 590 143H683V153ZM221 162H284Q298 148 311 157H350L285 163Z" fill="#f9dda0"/>
      <path d="M96 124H213M460 156H536M550 159H660M202 168H288" stroke="#f6daa0" stroke-width="2.6"/>`;
    return `<path fill="url(#${id}sky)" d="M72 48H690V435H72Z"/>
      ${repeat(34, i => `<path transform="rotate(${i * 360 / 34} 380 205)" d="M380 205l-19-410h38Z" fill="#fae4a6" opacity=".64"/>`)}
      <circle cx="380" cy="205" r="119" fill="url(#${id}sun)" stroke="#903b26" stroke-width="4"/>
      <circle cx="380" cy="205" r="128" fill="none" stroke="#ffe5a0" stroke-width="8"/>
      <circle cx="380" cy="205" r="138" fill="none" stroke="#864329" stroke-width="2"/>
      ${clouds}
      <path d="M272 130q11-3 17 8q5-10 15-12M447 114q8-2 14 6 8-8 17-8M459 131q8 1 11 5q6-7 14-7" fill="none" stroke="#442e21" stroke-width="2.6"/>
      ${skyline()}${river(id)}
      ${[1,-1].map(dir => `<g transform="translate(${dir === 1 ? 90 : 670} 65) scale(${dir} 1)">
        <path fill="none" stroke="#efca85" stroke-width="3" d="M282 0H0V350H282M0 18H18V0M0 332H18V350"/>
        <path fill="none" stroke="#b1673e" stroke-width="1.4" d="M279 5H5V345H279M12 0l12 12-12 12L0 12ZM12 326l12 12-12 12L0 338Z"/>
      </g>`).join('')}
      <path fill="url(#${id}folds)" d="M74 48H689V435H74Z"/>
      <path fill="url(#${id}weave)" d="M74 48H689V435H74Z"/>`;
  }

  function bench(id) {
    return `<rect width="${W}" height="${H}" fill="url(#${id}wood)"/>
      ${repeat(48, i => `<path d="M-10 ${10*i}q190 ${i%7-9} 351 0T780 ${10*i-3}" fill="none" stroke="${i%3 ? '#250e09' : '#f2b77a'}" stroke-width="${i%4 + 1}" opacity=".13"/>`)}
      <rect x="14" y="14" width="732" height="452" rx="8" fill="url(#${id}felt)" stroke="#af8350" stroke-width="3"/>
      <rect x="22" y="22" width="716" height="436" rx="4" fill="none" stroke="#9c7d4a"/>
      <path d="M75 41H681M75 439H681" stroke="#e1ba76" opacity=".53"/>
      ${repeat(76, i => `<path d="M${76+8*i} 41v-${i%5 ? 4 : 9}M${76+8*i} 439v${i%5 ? 4 : 9}" stroke="#dbba7c" opacity=".66"/>`)}
      <path d="M38 52l7-7h14l6 7v375l-6 7H45l-7-7Z" fill="url(#${id}brass)" stroke="#6b492b" stroke-width="1.5"/>
      <path d="M42 54v372" stroke="#573719" stroke-width=".8"/>
      ${repeat(47, i => `<path d="M65 ${56 + i * 8}h-${i%5 ? 8 : 17}" stroke="#5d3d22" stroke-width="${i%5 ? 1 : 2}"/>`)}
      ${[29,731].map(x => [29,451].map(y => `<g transform="translate(${x} ${y}) rotate(${(x+y)%90})"><circle r="6" fill="url(#${id}brass)" stroke="#452913"/><path d="M-4 0h8" stroke="#53351d" stroke-width="2"/></g>`).join('')).join('')}`;
  }

  function eye(id, x, y) {
    return `<g transform="translate(${x} ${y})">
      <ellipse rx="7.1" ry="8.2" fill="url(#${id}pin)" stroke="#91592a" stroke-width=".8"/>
      <ellipse rx="6.4" ry="7.4" fill="#d2a567" stroke="#fff1c7" stroke-width="2.6" stroke-dasharray="1.4 1.1"/>
      <ellipse rx="4.6" ry="5.5" fill="#0b2628" stroke="#896337" stroke-width="1.2"/>
      <path d="M-3.8 2q2.7 5 7.3 1" stroke="#517b77" fill="none"/>
    </g>`;
  }

  function tack(id, x, y) {
    return `<g transform="translate(${x} ${y})">
      <circle cx="3" cy="5" r="10" fill="#2a180c" opacity=".43"/>
      <circle r="9" fill="url(#${id}pin)" stroke="#5b3c23" stroke-width="1.2"/>
      <path d="M-6 0q1-6 7-6" fill="none" stroke="#ffeeaf" stroke-width="1.6"/>
    </g>`;
  }

  function panel(id, right) {
    const dir = right ? 1 : -1;
    const edge = MID + 3 * dir;
    const key = id + (right ? 'right' : 'left');
    return `<use href="#${key}Shape" transform="translate(4 6)" fill="#050d10" opacity=".52"/>
      <g clip-path="url(#${key})">
      <use href="#${id}painting"/>
      <g transform="translate(${edge} 57) scale(${dir} 1)">
        <path d="M-4-1H20V368H-4Z" fill="#d4ae71"/>
        <path d="M17 0v366" stroke="#fce4a6" stroke-width="2"/>
        <path d="M5 0v366M19 0v366" stroke="#76562f" stroke-width="1.5"/>
        ${repeat(92, i => `<path d="M19 ${4*i}H${lip(right,i)+3}q-5 2 0 4H19" fill="none" stroke="#fff0bd" stroke-width="1.5"/>`)}
        <path d="M19 0v366" stroke="#654830" stroke-width="2.2" stroke-dasharray="3 4"/>
      </g>
      ${rows.map(y => eye(id, edge + dir * 10, y)).join('')}
      <use href="#${key}Shape" fill="none" stroke="#f5d490" stroke-width="2.8"/>
    </g>`;
  }

  function fitScene(id) {
    return `<g>${panel(id, false)}${tack(id, 107, 81)}${tack(id, 106, 399)}
      <g data-part="movable" class="gs-movable">${panel(id, true)}
        <rect x="383" y="57" width="295" height="366" fill="transparent"/>
        <g class="gs-pinned">${tack(id, 653, 81)}${tack(id, 654, 399)}</g>
        <g data-part="grip" transform="translate(630 105)">
          <circle r="26" fill="#173637" stroke="url(#${id}brass)" stroke-width="4"/>
          <path d="M-16 0H16M0-16V16M-11-5l-5 5 5 5M11-5l5 5-5 5M-5-11l5-5 5 5M-5 11l5 5 5-5" fill="none" stroke="#fee9b9" stroke-width="2.5"/>
        </g>
      </g>
    </g>`;
  }

  function samples(id) {
    // Paired wefts make one continuous return at a selvage. The reference
    // swatch has two independent, blunt-ended pieces in the same space.
    const yarn = (d, shade) => `<path d="${d}" fill="none" stroke="#402a1e" stroke-width="6.3" opacity=".8"/>
      <path d="${d}" fill="none" stroke="${shade}" stroke-width="4.8"/>
      <path d="${d}" fill="none" stroke="#fff4cc" stroke-width="1.25" stroke-dasharray="3 1" transform="translate(0 -1)"/>`;
    const weave = cut => `<path d="M-122-138H-11V138H-122Z" fill="#b78146"/>
      ${repeat(23, i => {
        const y = -135 + i*12;
        const d = cut ? [0,6].map((dy, j) => {
          const end = 17 + ((i*21 + j*37)%47);
          const deflect = (i*13 + j*7)%21 - 11;
          return `M-122 ${y+dy}H-20C-4 ${y+dy} ${end-16} ${y+dy-deflect*.6} ${end} ${y+dy+deflect}`;
        }).join('') : `M-122 ${y}H-6C2 ${y} 2 ${y+6} -6 ${y+6}H-122`;
        return yarn(d, i%3 ? '#e5c080' : '#f7d798');
      })}
      ${repeat(18, i => {
        const x = i*6-116;
        return `<path d="M${x}-138v276" stroke="#9d683d" opacity=".74" stroke-width="5.6" stroke-dasharray="6 6" stroke-dashoffset="${i%2*6}"/>
          <path d="M${x-1}-138v276" stroke="#fddc97" stroke-width="1.5" stroke-dasharray="6 6" stroke-dashoffset="${i%2*6}"/>`;
      })}
      ${cut ? '' : [-92, 0, 92].map(y => `<g transform="translate(-21 ${y}) scale(2.3)">${eye(id,0,0)}</g>`).join('')}`;
    const specimen = (x, cut) => `<g transform="translate(${x} 54)">
      <rect x="-147" y="6" width="302" height="372" rx="3" fill="#0b1c1e" opacity=".7"/>
      <rect x="-151" width="302" height="372" rx="3" fill="#edd7aa" stroke="#a88751" stroke-width="3"/>
      <rect x="-143" y="8" width="286" height="356" rx="2" fill="none" stroke="#b18c52"/>
      <rect x="-135" y="15" width="270" height="278" fill="#173134"/>
      <g transform="translate(0 154)">
        <g transform="translate(-12 0)">${weave(cut)}</g>
        ${cut ? '' : `<g transform="translate(12 0) scale(-1 1)">${weave(false)}</g>`}
        <path d="M-134-138H134V138H-134Z" fill="none" stroke="#6b4c29" stroke-width="2.5"/>
        <path d="M-134-111v-27h27ZM134 111v27h-27Z" fill="url(#${id}brass)" stroke="#634121"/>
      </g>
      <path d="M-109 305H109" stroke="#94652d"/>
      <text x="0" y="342" text-anchor="middle" fill="#3f3021" font-family="Georgia, serif" font-weight="bold" font-size="24">${cut ? 'Blade-cut sample' : 'Screen edges'}</text>
      <g data-part="${cut ? 'cutSeal' : 'silkSeal'}" transform="translate(119 25)">
        <circle r="19" fill="#1e5049" stroke="#f2d89d" stroke-width="3"/>
        <path d="M-9 0l6 7 12-15" fill="none" stroke="#f3d597" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>`;
    return specimen(211, true) + specimen(549, false);
  }

  function cord(d) {
    return `<path d="${d}" fill="none" stroke="#081e36" stroke-width="9" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#1973b7" stroke-width="6" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#85c8ed" stroke-width="2" stroke-dasharray="5 3" stroke-linecap="round"/>`;
  }

  function handle(id, tag) {
    return `<g data-part="handle${tag}" class="gs-handle">
      <circle r="46" fill="transparent"/>
      <circle cx="4" cy="6" r="36" fill="#1f180f" opacity=".55"/>
      <circle r="32" fill="#142c2f" stroke="url(#${id}brass)" stroke-width="7"/>
      <circle r="23" fill="none" stroke="#cda767" stroke-width="1.5"/>
      <g class="gs-direction" transform="scale(${tag === 'A' ? -1 : 1} 1)">
        <path d="M42-12 57 0 42 12" fill="none" stroke="#382518" stroke-width="8"/>
        <path d="M42-12 57 0 42 12" fill="none" stroke="#ffe2a6" stroke-width="4"/>
      </g>
      <text y="10" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="30" fill="#ffe9ad">${tag}</text>
    </g>`;
  }

  function recoveredThread() {
    let d = 'M474 292Q465 325 494 350';
    for (let i = 0; i < count; i++) {
      const x = 494 + i*18, y = 350 + i%3*4;
      d += `C${x+4} ${y+51} ${x+38} ${y+33} ${x+29} ${y-8}S${x-7} ${y-40} ${x+18} ${y}`;
    }
    return d + 'Q644 389 668 380';
  }

  function rig(id) {
    return `<g data-part="rig">
      <g class="gs-piece gs-piece-left">${panel(id, false)}</g>
      <g class="gs-piece gs-piece-right">${panel(id, true)}</g>
      <g data-part="threadA"></g>
      ${rows.map((y, i) => `<g data-loop="${count-i}" class="gs-loop" style="transform-origin:380px ${y}px">
        ${cord(`M380 ${y-42}C372 ${y-42} 367 ${y-12} 367 ${y}C367 ${y+11} 393 ${y+11} 393 ${y}C393 ${y-12} 388 ${y-42} 380 ${y-42}Z`)}
        ${i ? cord(`M370 ${y-35}Q374 ${y-31} 380 ${y-32}`) : ''}
      </g>`).join('')}
      <g data-part="threadB"></g>
      <g class="gs-coil">${cord(recoveredThread())}</g>
      ${handle(id, 'A')}${handle(id, 'B')}
    </g>`;
  }

  function scene(id, step) {
    const contents = step === 0 ? fitScene(id) : step === 1 ? samples(id) : rig(id);
    return `<svg class="gs-board" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      ${definitions(id)}
      <g id="${id}work">${bench(id)}${contents}</g>
      ${step === 0 ? glass(id, 82, 1.95) : step === 1 ? glass(id, 92, 1.8) : ''}
    </svg>`;
  }

  function controls(step) {
    if (step === 0) {
      return `<span class="gs-tool-name">Right silk</span>
        ${['left', 'up', 'down', 'right'].map(key =>
          button(key, icon(key), 'gs-nudge', 'aria-label="Move right silk ' + key + '" title="Move right silk ' + key + '"')).join('')}
        ${button('focus', icon('glass') + ' Centre glass', 'gs-centre',
          'title="Arrow keys move the glass when this button has focus" aria-label="Centre glass. Use the arrow keys here to move it."')}`;
    }
    if (step === 1) {
      return button('cut', icon('glass') + ' Blade sample', 'gs-specimen') +
             button('silk', icon('glass') + ' Screen edge', 'gs-specimen');
    }
    if (step === 2) {
      return button('A', icon('left') + ' Pull A', 'gs-end') +
             button('B', 'Pull B ' + icon('right'), 'gs-end') +
             button('reset', icon('reset') + ' Relace', 'gs-relace');
    }
    return '<span class="gs-caption">Reconstruction · both woven edges intact</span>';
  }

  function instructions(s) {
    switch (s.step) {
      case 0: return fitted(s)
        ? ['The edges fit', 'All seven pairs of eyelets line up. The painted sun is whole again.']
        : ['Fit the silk', 'A witness thought the actor slashed this screen with his knife. Drag the right half or use the arrows to line up the sun and the holes.'];
      case 1: return ['Under the glass', 'Compare a knife cut with the screen itself. Move the glass over each edge or use the two sample buttons.'];
      case 2: return s.released === count
        ? ['The seam opens', 'One pull ran the whole length of the stitch. Both finished edges survived.']
        : ['Try the thread', 'On this model, a blue chain stitch joins the paired holes. Drag or tap either brass ring to test the ends.'];
      default: return s.proved
        ? ['Finding entered', 'A pull from a distance could undo the blue chain stitch. Neither woven edge was cut.']
        : ['What opened the screen?', 'Choose the explanation that fits the silk and your reconstruction.'];
    }
  }

  function hintText(s) {
    if (s.step === 0) {
      if (fitted(s)) return 'The fit is secure. Compare the edges under the glass.';
      if (s.hint === 1) return 'The holes repeat at regular intervals. The rim of the sun only matches at one height.';
      const move = (n, dir) => n + (n === 1 ? ' step ' : ' steps ') + dir;
      return 'Move the right silk ' + [s.x && move(s.x, 'left'), s.y && move(Math.abs(s.y), s.y > 0 ? 'up' : 'down')].filter(Boolean).join(' and ') + '.';
    }
    if (s.step === 1) {
      if (s.seen === 3) return 'A selvage is a finished edge where the threads turn back. Try joining the two selvages on the model.';
      if (s.hint === 1) return 'Look at the very ends of the pale horizontal threads. Do they turn or stop?';
      return 'Use the ' + (s.seen === 1 ? 'Screen edge' : 'Blade sample') + ' button to place the glass directly over the threads.';
    }
    if (s.step === 2) {
      if (s.released === count) return 'Follow the released thread back to the brass ring. The pull can start away from the seam.';
      return s.hint === 1 ? 'Each new loop holds the last one shut. Work backwards from the last loop.' :
        'Pull B at the lower right. Draw the loose end all the way through.';
    }
    return s.hint === 1 ? 'A knife would leave loose ends. A tear would damage the eyelets. Compare both with what you saw.' :
      'The two selvages are intact. Only the blue chain stitch came away.';
  }

  function observation(s) {
    if (s.step === 0) {
      if (fitted(s)) return ['Seven pairs', 'Both edges have evenly spaced holes.'];
      if (s.y === 0) return ['Painting level', 'Close the gap between the two edges.'];
      if (Math.abs(s.y) === 5) return ['Six pairs in line', 'The holes seem to match, but the sun is out of place.'];
      return ['Edges offset', s.x ? 'Bring the two halves together. Match the gold border of the sun.' : 'The edges meet. Adjust the height of the right half.'];
    }
    if (s.step === 1) {
      const row = (mask, title, copy) => `<div class="gs-row ${s.seen & mask ? 'gs-marked' : ''}">
        <strong>${s.seen & mask ? icon('check') : icon('glass')}${title}</strong>
        <span>${s.seen & mask ? copy : 'Awaiting inspection'}</span>
      </div>`;
      return ['', row(1, 'Blade sample', 'The cut threads end in loose stubs.') +
        row(2, 'Screen edge', 'Threads turn back into the cloth on both sides. Two finished selvages, no severed threads.')];
    }
    if (s.step === 2) {
      const n = s.released;
      const title = n === count ? 'All seven loops free' : n + ' of ' + count + ' loops free';
      if (n === count) return [title, 'The ring was well away from the seam. The silk separated without a blade.'];
      if (s.end === 'A') return [title, 'A tightens the first loop. The other loops hold fast.'];
      if (n) return [title, 'B draws the last loop out of its neighbour. Pull B again to continue.'];
      return [title, 'Each blue loop catches the one before it. Test either end.'];
    }
    if (s.proved) return ['Physical evidence', 'Seven pairs of eyelets. Two intact selvages. One removable thread.'];
    if (s.rejected) {
      return ['Look again', s.choice === 'blade' ? 'The blade sample has loose, severed threads. The screen has none.' :
        'All seven pairs of eyelets survived. The woven edges are unbroken.'];
    }
    return ['', ''];
  }

  function nextLabel(s) {
    return ['Compare edges', 'Rebuild the seam', 'Draw a conclusion', s.proved ? 'Return to case' : 'Enter finding'][s.step];
  }

  function mount(container, options) {
    unmount();
    const opts = options || {};
    const s = read(opts.value);
    const id = 'gs-' + (++serial) + '-';
    const root = document.createElement('section');
    root.className = 'gs-lab';
    root.setAttribute('aria-label', 'Silk screen reconstruction');
    container.appendChild(root);
    let drag = null, svg, parts, buttons, previousRelease;
    const find = sel => root.querySelector(sel);
    const markup = new WeakMap();
    function updateHTML(el, html) {
      if (markup.get(el) === html) return;
      el.innerHTML = html;
      markup.set(el, html);
    }
    const emit = () => { if (typeof opts.onChange === 'function') opts.onChange({ ...s }); };
    const bounds = {
      left: () => !s.x, right: () => s.x >= 9, up: () => s.y <= -7, down: () => s.y >= 7
    };

    function stage(focus) {
      drag = null;
      previousRelease = s.released;
      const nav = steps.map((name, i) => button('step' + i,
        '<span class="gs-number">' + (i + 1) + '</span>' + name, 'gs-step')).join('');
      const choices = s.step === 3 && !s.proved ?
        '<div class="gs-choices" role="group" aria-label="Possible explanations">' +
        conclusions.map(([key, text]) => button('pick-' + key, text, 'gs-choice')).join('') + '</div>' : '';
      root.innerHTML = `<div class="gs-top">
          ${button('exit', icon('back') + ' Back', 'gs-link')}
          <div class="gs-steps" role="group" aria-label="Examination steps">${nav}</div>
          ${button('hint', icon('hint') + '<span>Hint</span>', 'gs-link', 'aria-controls="' + id + 'help"')}
        </div>
        <div id="${id}help" class="gs-help" hidden>
          <span data-part="hintText" role="status"></span>${button('more', 'More help', 'gs-more')}
        </div>
        <div class="gs-layout">
          <div class="gs-station">
            <div class="gs-scene">${scene(id, s.step)}</div>
            <div class="gs-tools" role="group" aria-label="Workbench controls" aria-describedby="${id}task">${controls(s.step)}</div>
          </div>
          <div class="gs-sheet">
            <div class="gs-kicker">Silk screen <span>◆</span> ${['I', 'II', 'III', 'IV'][s.step]}</div>
            <h2 class="gs-heading"></h2>
            <p id="${id}task" class="gs-task"></p>
            ${choices}
            <div class="gs-findings" role="status" aria-live="polite" aria-atomic="true"></div>
            ${button('next', '', 'gs-next')}
          </div>
        </div>`;
      svg = find('.gs-board');
      parts = {};
      buttons = {};
      root.querySelectorAll('[data-part]').forEach(n => { parts[n.dataset.part] = n; });
      root.querySelectorAll('[data-gs]').forEach(b => { buttons[b.dataset.gs] = b; });
      draw();
      if (focus) {
        const key = [fitted(s) ? 'focus' : s.x ? 'left' : s.y > 0 ? 'up' : 'down', 'cut', s.released < count ? 'A' : 'next',
          s.proved ? 'next' : 'pick-' + (s.choice || 'blade')][s.step];
        buttons[key].focus({ preventScroll: true });
        if (root.scrollTop) root.scrollTop = 0;
      }
    }

    function drawLens(x, y) {
      parts.glass.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      const angle = s.step === 0 ? -49 : clamp((MID - x) * .32, -57, 57);
      parts.grasp.setAttribute('transform', 'rotate(' + angle + ') translate(0 ' + (s.step ? 92 : 82) + ')');
      parts.enlarged.setAttribute('transform', 'translate(' + (-x) + ' ' + (-y) + ')');
    }

    function drawRig() {
      const n = s.released, free = n === count;
      const a = !free && s.end === 'A' ? 77 : 115;
      const b = 507 + n * 23;
      const y = rows[count - 1 - n];
      // Persistence and controls never wait on the decorative release sequence.
      const release = n > previousRelease;
      if (release || !free) {
        parts.rig.style.setProperty('--gs-split-delay', free ? (n - previousRelease) * 70 + 'ms' : '0ms');
      }
      parts.rig.classList.toggle('gs-open', free);
      parts.rig.classList.toggle('gs-taut', s.end === 'A' && !free);
      svg.querySelectorAll('[data-loop]').forEach(loop => {
        const index = Number(loop.dataset.loop);
        if (index > previousRelease || index > n) {
          const delay = index <= n ? Math.max(0, index - previousRelease - 1) * 70 : 0;
          loop.style.setProperty('--gs-loop-delay', delay + 'ms');
        }
        loop.classList.toggle('gs-loose', index <= n);
      });
      previousRelease = n;
      parts.handleA.setAttribute('transform', 'translate(' + a + ' 90)');
      parts.handleB.setAttribute('transform', 'translate(' + b + ' 380)');
      parts.handleA.setAttribute('visibility', free ? 'hidden' : 'visible');
      updateHTML(parts.threadA, free ? '' : cord(s.end === 'A' ? 'M77 90L380 78' :
        'M115 90C170 108 206 57 273 87S335 74 380 78'));
      updateHTML(parts.threadB, free ? '' : cord(`M380 ${y+8}C429 ${y+19} 423 380 ${b} 380`));
      if (s.step === 2) {
        buttons.A.disabled = buttons.B.disabled = free;
        buttons.reset.disabled = !s.end || s.proved;
        buttons.A.setAttribute('aria-pressed', String(s.end === 'A'));
        buttons.B.setAttribute('aria-pressed', String(s.end === 'B'));
        updateHTML(buttons.B, (n > 0 && !free ? 'Draw B through ' : 'Pull B ') + icon('right'));
      }
    }

    function draw() {
      const limit = available(s);
      const focused = document.activeElement;
      root.dataset.step = s.step;
      root.classList.toggle('gs-fitted', fitted(s));
      root.classList.toggle('gs-finished', s.released === count);
      root.classList.toggle('gs-proved', s.proved);
      for (let i = 0; i < steps.length; i++) {
        const b = buttons['step' + i];
        b.disabled = i > limit;
        if (s.step === i) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
        b.classList.toggle('gs-done', i < limit || s.proved);
      }
      if (s.step === 0) {
        parts.movable.setAttribute('transform', 'translate(' + s.x * 8 + ' ' + s.y * 8 + ')');
        drawLens(s.lensX, s.lensY);
        for (const key of Object.keys(bounds)) buttons[key].disabled = fitted(s) || bounds[key]();
      } else if (s.step === 1) {
        drawLens(s.scopeX, s.scopeY);
        parts.cutSeal.setAttribute('visibility', s.seen & 1 ? 'visible' : 'hidden');
        parts.silkSeal.setAttribute('visibility', s.seen & 2 ? 'visible' : 'hidden');
        buttons.cut.classList.toggle('gs-inspected', !!(s.seen & 1));
        buttons.silk.classList.toggle('gs-inspected', !!(s.seen & 2));
      } else {
        drawRig();
        if (s.step === 3 && !s.proved) {
          for (const [key] of conclusions) buttons['pick-' + key].setAttribute('aria-pressed', String(s.choice === key));
        }
      }
      const [title, task] = instructions(s);
      updateHTML(find('.gs-heading'), title);
      updateHTML(find('.gs-task'), task);
      const [tag, note] = observation(s);
      const findings = find('.gs-findings');
      findings.hidden = !note;
      findings.classList.toggle('gs-error', s.step === 3 && s.rejected);
      const position = s.step === 0 && !fitted(s) ?
        `<span class="gs-sr">Right silk is ${s.x} marks across and ${Math.abs(s.y)} marks ${s.y < 0 ? 'above' : 'below'} the left.</span>` : '';
      updateHTML(findings, (tag ? '<strong>' + tag + '</strong><span>' + note + '</span>' : note) + position);
      buttons.hint.setAttribute('aria-expanded', String(!!s.hint));
      buttons.hint.hidden = s.proved && s.step === 3;
      const help = find('.gs-help');
      help.hidden = !s.hint || buttons.hint.hidden;
      if (!help.hidden) {
        updateHTML(parts.hintText, hintText(s));
        updateHTML(buttons.more, s.hint === 1 ? 'More help' : 'Hide hint');
      }
      buttons.next.disabled = s.step < 3 ? s.step >= limit : !s.choice;
      updateHTML(buttons.next, nextLabel(s) + icon(s.step === 3 && !s.proved ? 'check' : 'next'));
      if (focused && root.contains(focused) && (focused.disabled || (focused === buttons.more && help.hidden))) {
        const fallback = s.step === 0 ? (s.x ? buttons.left : s.y > 0 ? buttons.up : buttons.down) : buttons.A;
        const next = focused === buttons.more ? buttons.hint : buttons.next.disabled ? fallback : buttons.next;
        if (next) next.focus({ preventScroll: true });
      }
    }

    function move(x, y) {
      if (fitted(s)) return;
      const oldX = s.x;
      s.x = clamp(Math.round(x), 0, 9);
      s.y = clamp(Math.round(y), -7, 7);
      if (s.lensX === MID + oldX * 4) s.lensX = MID + s.x * 4;
      if (fitted(s)) {
        s.lensX = MID;
        s.lensY = 240;
        s.hint = 0;
      }
    }

    function inspect(x, y) {
      if (s.step === 0) {
        s.lensX = clamp(Math.round(x), 92, W - 92);
        s.lensY = clamp(Math.round(y), 92, H - 92);
      } else {
        s.scopeX = clamp(Math.round(x), 104, W - 104);
        s.scopeY = clamp(Math.round(y), 104, H - 104);
        if (s.scopeY >= 105 && s.scopeY <= 325) {
          if (Math.abs(s.scopeX - 230) <= 61) s.seen |= 1;
          if (Math.abs(s.scopeX - 549) <= 61) s.seen |= 2;
        }
      }
    }

    function pull(end, amount) {
      if (s.released === count) return;
      s.end = end;
      if (end === 'B') {
        s.released = Math.max(s.released, amount || (s.released ? count : 1));
        if (s.released === count) s.hint = 0;
      }
    }

    function act(action) {
      let rerender = false;
      if (action === 'exit' || (s.step === 3 && s.proved && action === 'next')) {
        if (typeof opts.onExit === 'function') opts.onExit();
        return;
      }
      if (action === 'next' && s.step === 3) {
        if (!s.choice || s.proved || available(s) < 3) return;
        if (s.choice === 'chain') {
          s.proved = true;
          s.hint = 0;
          stage(true);
          emit();
          if (typeof opts.onProve === 'function') opts.onProve({ ...s });
          return;
        }
        s.rejected = true;
      } else if (action === 'next' || /^step[0-3]$/.test(action)) {
        const step = action === 'next' ? s.step + 1 : Number(action.slice(-1));
        if (step > available(s) || step === s.step) return;
        s.step = step;
        s.hint = 0;
        rerender = true;
      } else if (action === 'hint') s.hint = s.hint ? 0 : 1;
      else if (action === 'more') s.hint = s.hint === 1 ? 2 : 0;
      else if (action in bounds && s.step === 0) {
        move(s.x + (action === 'left' ? -1 : action === 'right' ? 1 : 0),
             s.y + (action === 'up' ? -1 : action === 'down' ? 1 : 0));
      } else if (action === 'focus') inspect(MID + s.x * 4, 240);
      else if (action === 'cut') inspect(230, 208);
      else if (action === 'silk') inspect(549, 208);
      else if (action === 'A' || action === 'B') pull(action);
      else if (action === 'reset' && !s.proved) {
        s.end = ''; s.released = 0; s.choice = ''; s.rejected = false; s.hint = 0;
      } else if (action.startsWith('pick-') && !s.proved) {
        s.choice = action.slice(5);
        s.rejected = false;
      } else return;
      if (rerender) stage(true);
      else draw();
      emit();
    }

    function click(event) {
      const b = event.target.closest('button[data-gs]');
      if (b && root.contains(b) && !b.disabled) act(b.dataset.gs);
    }

    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
      const dir = arrows[event.key];
      if (!dir) return;
      if (s.step === 0 && event.target === buttons.focus) {
        event.preventDefault();
        event.stopPropagation();
        inspect(s.lensX + (dir === 'left' ? -20 : dir === 'right' ? 20 : 0),
                s.lensY + (dir === 'up' ? -20 : dir === 'down' ? 20 : 0));
        drawLens(s.lensX, s.lensY);
        emit();
      } else if (s.step === 0 && !fitted(s)) {
        event.preventDefault();
        event.stopPropagation();
        act(dir);
      } else if (s.step === 1 && (dir === 'left' || dir === 'right')) {
        event.preventDefault();
        event.stopPropagation();
        act(dir === 'left' ? 'cut' : 'silk');
      }
    }

    function point(e) {
      const box = svg.getBoundingClientRect();
      return { x: (e.clientX - box.left) * W / box.width, y: (e.clientY - box.top) * H / box.height };
    }

    function start(e) {
      if (drag || !e.isPrimary || e.button !== 0 || !svg.contains(e.target) || s.step === 3) return;
      const p = point(e);
      const onLens = !!e.target.closest('[data-part="glass"]');
      let type;
      if (s.step === 0) {
        if (!onLens && !fitted(s) && p.x >= 375 + s.x * 8 && p.y >= 52 + s.y * 8 && p.y <= 430 + s.y * 8) type = 'move';
        else type = 'glass';
      } else if (s.step === 1) type = 'glass';
      else if (s.released < count) {
        if (Math.hypot(p.x - (s.end === 'A' ? 77 : 115), p.y - 90) < 62) type = 'A';
        if (Math.hypot(p.x - (507 + s.released * 23), p.y - 380) < 62) type = 'B';
      }
      if (!type) return;
      drag = {
        type, p, x: s.x, y: s.y, n: s.released, pointer: e.pointerId, moved: false,
        glassX: onLens ? (s.step ? s.scopeX : s.lensX) : p.x,
        glassY: onLens ? (s.step ? s.scopeY : s.lensY) : p.y
      };
      svg.setPointerCapture(e.pointerId);
      svg.classList.add('gs-dragging');
      if (type === 'glass' && !onLens) {
        inspect(p.x, p.y);
        draw();
        emit();
      }
    }

    function track(e) {
      if (!drag || e.pointerId !== drag.pointer) return;
      const p = point(e), dx = p.x - drag.p.x, dy = p.y - drag.p.y;
      if (Math.hypot(dx, dy) > 9) drag.moved = true;
      if (drag.type === 'move') {
        const x = drag.x + dx / 8, y = drag.y + dy / 8;
        const oldX = s.x, oldY = s.y;
        // A little magnetic travel keeps the last few pixels forgiving on a phone.
        const level = Math.abs(y) < 1.4 || (x < 1.4 && s.y*y < 0);
        move(x < 1.4 ? 0 : x, level ? 0 : y);
        if (s.x === oldX && s.y === oldY) return;
      } else if (drag.type === 'glass') {
        const { seen, lensX, lensY, scopeX, scopeY } = s;
        inspect(drag.glassX + dx, drag.glassY + dy);
        if (seen === s.seen) {
          if (lensX === s.lensX && lensY === s.lensY && scopeX === s.scopeX && scopeY === s.scopeY) return;
          if (s.step === 0) drawLens(s.lensX, s.lensY);
          else drawLens(s.scopeX, s.scopeY);
          emit();
          return;
        }
      } else if (drag.type === 'B' && dx > 9) {
        const target = clamp(drag.n + Math.round(dx / 23), 1, count);
        if (target <= s.released) return;
        pull('B', target);
      } else if (drag.type === 'A' && dx < -9 && s.end !== 'A') pull('A');
      else return;
      draw();
      emit();
    }

    function stop(e) {
      if (!drag || e.pointerId !== drag.pointer) return;
      const saved = drag;
      drag = null;
      svg.classList.remove('gs-dragging');
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
      if (e.type !== 'pointerup' || saved.moved) return;
      if (saved.type === 'A' || saved.type === 'B') act(saved.type);
      if (saved.type === 'glass' && s.step === 1 && saved.p.y > 347 && saved.p.y < 426) {
        if (Math.abs(saved.p.x - 211) < 151) act('cut');
        if (Math.abs(saved.p.x - 549) < 151) act('silk');
      }
    }

    stage(document.activeElement === document.body);
    root.addEventListener('click', click);
    root.addEventListener('keydown', keydown);
    root.addEventListener('pointerdown', start);
    root.addEventListener('pointermove', track);
    root.addEventListener('pointerup', stop);
    root.addEventListener('pointercancel', stop);
    root.addEventListener('lostpointercapture', stop);
    active = { root, destroy() {
      drag = null;
      root.removeEventListener('click', click);
      root.removeEventListener('keydown', keydown);
      root.removeEventListener('pointerdown', start);
      root.removeEventListener('pointermove', track);
      root.removeEventListener('pointerup', stop);
      root.removeEventListener('pointercancel', stop);
      root.removeEventListener('lostpointercapture', stop);
      root.remove();
    } };
  }

  function unmount() {
    if (active) active.destroy();
    active = null;
  }

  window.GiantSilk = { mount, unmount };
}());

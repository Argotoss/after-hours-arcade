/* Each plate is drawn at one scale, including the fine graduations.
   Repeated engravings use local SVG definitions. No animation loop. */
window.TimePlates = (() => {
  'use strict';
  const many = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
  const n = x => Math.round(x * 10) / 10;
  const point = (r, a, x = 310, y = 265) =>
    [n(x + r * Math.sin(a * Math.PI / 180)), n(y - r * Math.cos(a * Math.PI / 180))];
  const spin = (a, shape, x = 310, y = 265) =>
    '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + shape + '</g>';
  const svg = (strings, ...values) => strings.reduce((s, part, i) => s + part + (values[i] ?? ''), '');
  const ring = (r, stroke, weight = 1, opacity = 1, dash = '', x = 310, y = 265) =>
    svg`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${weight}" opacity="${opacity}" ${dash ? 'stroke-dasharray="' + dash + '"' : ''}/>`;
  const dot = (x, y, r, fill, opacity = 1) =>
    svg`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`;
  const ticks = (r, length, count, tone, weight, opacity, x = 310, y = 265) =>
    svg`<path d="${many(count, i => 'M' + point(r, 360*i/count, x, y) + 'L' + point(r+length, 360*i/count, x, y))}" stroke="${tone}" stroke-width="${weight}" opacity="${opacity}"/>`;
  const warm = '#edc58b', pearl = '#fff2cd', ink = '#16131d';
  const tones = ['#ffa780', '#c4b0ff', '#85dcc6', '#99d6ff', '#ff9caa'];
  const suns = ['#ff9755', '#74e7d2', '#d2abff'];
  const metal = 'url(#metal)', core = 'url(#core)', glow = 'url(#glow)';
  const grad = (id, stops, radial = false, direction = '') => {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return svg`<${tag} id="${id}" ${direction}>${many(stops.length, i => {
      const [color, opacity = 1] = stops[i].split(' ');
      return svg`<stop offset="${n(100*i/(stops.length-1))}%" stop-color="${color}" stop-opacity="${opacity}"/>`;
    })}</${tag}>`;
  };
  const path = (d, stroke, width = 1, alpha = 1, fill = 'none') =>
    svg`<path d="${d}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" opacity="${alpha}"/>`;
  const star = (x, y, s, c = pearl) =>
    svg`<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0-1Q.08-.1 .72 0Q.08.1 0 1Q-.08.1-.72 0Q-.08-.1 0-1Z"/>`;
  const glyphs = {
    ember: 'M12 2C11 9 4.5 10 5 16a7 7 0 0 0 14-1c0-4-3-7-3-7s0 4-2 5c1-5-2-11-2-11ZM9 20q-1-3 3-6 4 3 3 6',
    tide: 'M2 12c3-10 8 10 13 0 1-3 3-4 7-2M3 17q4-3 8 0t10 0M5 6q3-2 6 0t7 0',
    ghost: 'M12 2 5 12l7 10 7-10ZM2 12h20M12 2v20',
    root: 'M12 3v18M5 5q0 7 7 7 7-1 7-7M3 19q8 0 9-7 1 7 9 7M7 21q3-1 5-6 2 5 5 6',
    fin: 'M3 19Q3 4 21 3q-1 15-18 16Zm0 0 13-11M8 14l1-7m1 5 7 1',
    bell: 'M4 17h16q-3-2-3-7a5 5 0 0 0-10 0q0 5-3 7Zm6 2q2 4 4 0M12 2v3',
    city: 'M3 20V9l4-3v14m0-7h4V6l3-4 3 4v14m0-8 4-2v10ZM14 7v2m0 4v2',
    ice: 'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4m15 6-4-2 1-4M3 13l4 2-1 4m15-6-4 2 1 4',
    fire: 'M2 20 9 9l3 3 3-3 7 11ZM12 7V2m-5 5L4 4m13 3 3-3',
    eye: 'M2 12Q11-2 22 12 12 26 2 12ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0Z',
    shut: 'M2 10q10 12 20 0M4 16l2-2m6 2v3m6-5 2 2',
    check: 'm4 12 5 5L20 6',
    lock: 'M5 10h14v11H5Zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3',
    arrow: 'M3 12h17m-6-6 6 6-6 6',
    listen: 'M4 14V9a8 8 0 0 1 16 0c0 5-4 5-5 9s-7 6-8 0M8 11V9a4 4 0 1 1 8 0c0 3-4 3-4 6',
    pulse: 'M2 12h5l3-8 4 16 3-8h5'
  };
  const icon = key => svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${glyphs[key]}"/></svg>`;
  const marks = [
    many(8, i => spin(i * 45, '<path d="M24 19Q13 13 24 2q11 11 0 17Z"/>', 24, 24)) + '<circle cx="24" cy="24" r="5"/>',
    '<path d="M24 46V22M11 40q13-5 13-18 0 13 13 18M10 15q0 9 14 12 14-3 14-12M3 9q0 7 7 10 7-3 7-10M31 9q0 7 7 10 7-3 7-10M24 15l-4-6 4-6 4 6Z"/><circle cx="24" cy="30" r="15" stroke-dasharray="1 4"/>',
    '<path d="M2 24Q24-6 46 24 24 54 2 24ZM7 13l4 3m30-3-4 3M24 3v6M13 35l-3 4m25-4 3 4M24 39v6"/><circle cx="24" cy="24" r="10"/><ellipse cx="24" cy="24" rx="3" ry="7"/>',
    '<path d="M5 12q-8 12 0 24m38-24q8 12 0 24M10 6q14 18 0 36m28-36q-14 18 0 36M4 24h40M10 17Q24 31 38 17M10 31Q24 17 38 31"/>',
    '<circle cx="24" cy="24" r="21" stroke-dasharray="1 4"/><path d="M24 41C19 36 4 28 7 17S22 9 24 15C26 9 38 6 41 17S29 36 24 41ZM2 24h15l4-6 5 13 4-7h16"/>'
  ];
  const sigil = i => svg`<svg class="sigil" viewBox="0 0 48 48" aria-hidden="true">${marks[i]}</svg>`;
  const sunKey = ['ember', 'tide', 'ghost'];
  const axis = 'x1="0%" y1="0%" x2="0%" y2="100%"';
  function definitions(tone) {
    return svg`<defs>
      ${grad('metal', ['#98654b','#f2c583','#ffedb9','#b88258','#f7d8a1'], false, 'x2="70%" y2="90%"')}
      ${grad('body', ['#332532','#211d2b','#16141d','#241c27'], true)}
      ${grad('glow', [tone+' .85',tone+' .3',tone+' .09',tone+' 0'], true)}
      ${grad('core', [pearl,'#f8d4a0',tone,'#562e48','#1c1725'], true, 'cx="39%" cy="32%" r="75%"')}
      ${grad('velvet', ['#ffe2ac',tone,'#662e4d','#291529'], false, axis)}
      ${grad('glass', ['#ffedcb .6',tone+' .22','#3b2338 .4','#0e101c .84'], false, axis)}
      <clipPath id="window"><circle cx="310" cy="265" r="212"/></clipPath>
    </defs>`;
  }
  // Concentric brass bearing, graduated rim and four fixed sighting points.
  function frame(tone, kind) {
    const stars = many(166, i => {
      const x = (19 + i * 139 + i * i * 13) % 615;
      const y = (73 + i * 149 + i * i * 27) % 525;
      return i % 17 ? dot(x,y,.5 + i%3*.32,i%3 ? tone : warm,.25 + (i%5)*.11) : star(x,y,4+i%6);
    });
    const rim = many(12, i => spin(i*30, svg`
      <path d="M303 23 310 14 317 23 310 33Z" fill="${ink}" stroke="${metal}"/>
      ${i%3 ? dot(310,23,1.8,warm) : star(310,23,6,tone)}
      <path d="M298 26q-20 1-38 9m62-9q20 1 38 9M310 37v6" stroke="${warm}" fill="none" opacity=".6"/>
    `));
    const pointers = many(4, i => spin(i*90, svg`
      <path d="M265 20Q297 23 310 3Q323 23 355 20Q321 28 310 51Q299 28 265 20Z" fill="${ink}" stroke="${metal}" stroke-width="1.2"/>
      <path d="M288 23Q306 20 310 11Q314 20 332 23Q314 26 310 41Q306 26 288 23Z" stroke="${warm}" stroke-width=".8" fill="none"/>
      ${dot(310,23,5,core)}${dot(310,23,12,glow)}
    `));
    return svg`
      ${dot(310,265,280,glow,.19)}
      ${dot(310,265,240,'url(#body)')}
      ${stars}
      <g fill="none" stroke="${warm}" opacity=".59" stroke-width=".9">
        <path d="M8 65V42h23m558 0h23v23M8 465v23h23m558 0h23v-23"/>
        <path d="M8 265h69m466 0h69M27 259v12m566-12v12"/>
        <circle cx="46" cy="265" r="6"/><circle cx="574" cy="265" r="6"/>
      </g>
      ${star(8,42,5,warm)}${star(612,42,5,warm)}${star(8,488,5,warm)}${star(612,488,5,warm)}
      ${ring(250,warm,.75,.45,'1 6')}${ring(242,metal,1.1,.85)}
      ${ring(237,warm,.7,.5)}${ring(217,metal,1.5)}${ring(213,tone,.65,.49)}
      ${ticks(224,10,180,pearl,.8,.55)}${ticks(219,15,36,warm,1.75,.9)}
      ${rim}${pointers}
      <g class="twirl">${ring(204,tone,1,.6,'1 5 1 5 1 12')}${many(9,i=>star(...point(204,40*i+15),5,tone))}</g>
      ${kind === 3 ? '' : ring(182, warm, .65, .4, '84 12 1 12')}
    `;
  }
  const glyph = (key,x,y,scale,color) =>
    svg`<path transform="translate(${x} ${y}) scale(${scale}) translate(-12 -12)" fill="none" stroke="${color}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" d="${glyphs[key]}"/>`;

  // A whorl is a set of repeated, curved, hand-veined tepals around an eclipse.
  function bloom(s) {
    const count = s.seen.filter(Boolean).length;
    const hue = suns[s.sun] || '#ffab73';
    const forms = [
      ['#f9b374','#be503b','#542335','#26162b'],
      ['#ffd4af','#d47e6f','#863344','#361632'],
      ['#e9b9ff','#a360ad','#62305e','#221c38']
    ];
    const defs = many(3, i => {
      const c = suns[i];
      return svg`
        ${grad('petal'+i, s.seen[i] ? [pearl,c,c+' .52','#391933'] : forms[i],false,axis)}
        ${grad('sun'+i, [pearl,c,c+' .55',ink],true)}
        ${grad('aura'+i, [c+' .96',c+' .55',c+' .2',c+' 0'],true)}
        <g id="flower${i}">
          <path d="M0-167C-11-123-58-101-21-46Q-5-27 0-6Q5-27 21-46C58-101 11-123 0-167Z" fill="url(#petal${i})" stroke="url(#metal)" stroke-width="1.35"/>
          <path d="M0-166C-5-109 42-105 0-6Q5-27 21-46C58-101 11-123 0-166Z" fill="#260f31" opacity=".38"/>
          <path d="M0-159C0-115-29-90 0-18C-17-92 23-131 0-159Z" fill="#fff2cc" opacity=".15"/>
          <g stroke="#ffe0ae" fill="none" stroke-width="1" opacity=".81">
            <path d="M0-164C0-126-36-103 0-7C36-103 0-126 0-164ZM0-139V-18"/>
            ${many(6,j=>svg`<path d="M0 ${-109+j*11}q${-9-j*1.7}-14 -${10+j*3} -26M0 ${-109+j*11}q${9+j*1.7}-14 ${10+j*3} -26" stroke-width=".64"/>`)}
          </g>
          ${dot(0,-144,2.2,pearl)}${dot(0,-135,1.5,pearl)}
        </g>`;
    });
    const whorl = (i, rep, r, a) => svg`<g transform="translate(310 265) rotate(${a}) scale(${r})">
      ${many(rep, j=>svg`<use href="#flower${i}" transform="rotate(${n(j*360/rep)})"/>`)}
    </g>`;
    const lamps = many(3, i => {
      const [x,y] = point(182,i*120);
      const c = suns[i], on = s.seen[i];
      return svg`<g data-press="${i}" transform="translate(${x} ${y})">
        ${dot(0,0,45,ink,.75)}
        ${dot(0,0,on ? 75 : 52,'url(#aura'+i+')',on ? .98 : .5)}
        ${ring(35,metal,1.2,.95,'',0,0)}${ticks(29,4,36,c,1,.95,0,0)}
        ${dot(0,0,26,on ? 'url(#sun'+i+')' : ink)}
        ${ring(25,c,2,1,'',0,0)}
        ${glyph(on ? 'check' : sunKey[i],0,0,1.35,on ? ink : c)}
        ${star(0,-35,7)}${star(0,35,7)}
        <circle class="halo" r="41" fill="transparent" stroke="${c}" stroke-width="2"/>
      </g>`;
    });
    return svg`<defs>${defs}</defs>
      ${many(18, i => spin(i*20, '<ellipse cx="310" cy="164" rx="46" ry="95" stroke="#f4b77c" opacity=".49" stroke-width=".85" fill="none"/>'))}
      ${many(36, i => spin(i*10, svg`<path d="M310 81Q301 148 310 161Q319 148 310 81" fill="${metal}" opacity=".68"/>${dot(310,82,2.6,pearl)}${dot(310,72,1.3,pearl)}`))}
      ${whorl(0,16,1.01,11.25+count*5)}
      ${whorl(1,12,.78,15-count*6)}
      ${whorl(2,9,.59,count*9)}
      ${ticks(53,16,72,warm,1.1,.87)}
      ${dot(310,265,57,ink)}${ring(57,metal,3)}${ring(51,hue,1,.8,'1 4')}
      <g class="shimmer">${dot(310,265,49,'url(#aura'+(s.sun ?? 0)+')')}${dot(310,265,30,'url(#sun'+(s.sun ?? 0)+')')}</g>
      ${dot(310+count*4,265-count*2,27,ink)}
      ${ring(30,pearl,.95,.8)}${star(310,265,9+count*2,hue)}
      ${many(3,i=>spin(i*120, s.seen[i] ? svg`
        <path d="M310 232 Q275 217 310 211 Q345 217 310 232Z" fill="url(#sun${i})" stroke="${suns[i]}" stroke-width="1.5"/>
        ${path('M310 231V215M310 226l-8-7m8 7 8-7',ink,.85,.85)}
        ${star(310,213,5,pearl)}
      ` : dot(310,211,4,metal)))}
      ${lamps}`;
  }

  // The paths stay faintly visible after a choice. They are the shed years.
  function futures(s) {
    const tone = tones[1], end = s.path.length === 2;
    const lives = ['bell','city','ice','fire'];
    const living = i => (!s.path.length || s.path[0] === Math.floor(i/2)) &&
      (!end || s.path[1] === i%2);
    const seeds = [[154,173],[252,115],[368,115],[466,173]];
    const roots = [[225,254],[395,254]];
    const fruit = (x,y,k,lit,choice,large) => {
      const r = large ? 35 : 28;
      return svg`<g transform="translate(${x} ${y})" opacity="${lit ? 1 : .25}" ${choice == null ? '' : 'data-press="'+choice+'"'}>
        ${dot(0,0,r+18,glow,lit ? .9 : .2)}
        ${dot(0,0,r,ink)}${ring(r,metal,1.35,1,'',0,0)}
        ${ring(r-6,tone,.9,.95,'1 3',0,0)}
        ${glyph(k,0,0,large ? 1.6 : 1.28,lit ? pearl : tone)}
        ${star(0,-r,8,tone)}${dot(0,r,3,pearl)}
        ${choice == null ? '' : svg`<circle class="halo" r="${r+5}" fill="transparent" stroke="${tone}" stroke-width="2"/>`}
      </g>`;
    };
    const branch = (x,y,X,Y,lit) => {
      const d = 'M'+x+' '+y+' C'+x+' '+(y-64)+' '+X+' '+(Y+78)+' '+X+' '+Y;
      return svg`<g opacity="${lit ? 1 : .17}">
        ${path(d,warm,12,.64)}${path(d,ink,10)}
        ${path(d,tone,5,.55)}${path(d,pearl,1.25)}
        <path d="${d}" stroke="${pearl}" stroke-width="3" stroke-dasharray=".8 10" fill="none"/>
      </g>`;
    };
    const fern = svg`<g stroke-linecap="round">
      ${many(10,i=>path('M310 407 Q'+(152+i*13)+' '+(382-i*9)+' '+(135+i*10)+' '+(251-i*3),i%2?tone:warm,.8,.41))}
      ${many(8,i=>svg`<g transform="translate(${164+i*13} ${287+i*10}) rotate(${-46+i*3}) scale(${.55+i*.04})">
        <path d="M0 0 Q-50 -40 0 -82Q23 -31 0 0Z" fill="url(#glass)" stroke="${tone}" stroke-width="1.3"/>
        ${path('M0 0 Q-15 -41 0 -82',pearl,.9)}${dot(0,-82,2.4,pearl)}
      </g>`)}
      ${path('M310 421C221 327 96 367 145 259C117 248 91 296 137 324S245 337 310 421Z',metal,1.4,1,'url(#glass)')}
      ${path('M125 291C130 402 259 331 310 439M116 281Q146 372 243 385',warm,.8)}
    </g>`;
    return svg`
      ${ring(158,tone,.75,.48,'1 5')}
      ${path('M310 63V456M126 265H494M164 331Q310 520 456 331',tone,.7,.5)}
      ${many(13,i=>path('M119 264Q310 '+(28+i*15)+' 501 264',tone,.8,.26))}
      ${fern}<g transform="translate(620 0) scale(-1 1)">${fern}</g>
      ${many(4,i=>branch(...roots[Math.floor(i/2)],...seeds[i],living(i)))}
      ${many(2,i=>branch(310,368,...roots[i],!s.path.length || s.path[0]===i))}
      ${many(4,i=>fruit(...seeds[i],lives[i],living(i),!living(i)||end ? null : s.path.length ? i%2 : Math.floor(i/2),false))}
      ${many(2,i=>fruit(...roots[i],['root','fin'][i],!s.path.length || s.path[0]===i,s.path.length ? null : i,true))}
      <g transform="translate(310 358)">
        ${dot(0,0,93,glow,.72)}
        ${many(9,i=>svg`<ellipse cx="0" cy="0" rx="${10+i*4.3}" ry="66" transform="rotate(${(i-4)*9})" stroke="${i%2 ? warm : tone}" stroke-width=".92" opacity=".8" fill="none"/>`)}
        <path d="M0-70C-17-33-72 0 0 76C72 0 17-33 0-70Z" fill="url(#glass)" stroke="${metal}" stroke-width="2"/>
        <ellipse rx="20" ry="43" fill="url(#core)" stroke="${warm}"/>
        ${end ? svg`
          ${dot(0,0,29,ink)}${ring(29,metal,1.8,1,'',0,0)}
          ${glyph(lives[s.path[0]*2+s.path[1]],0,0,1.85,pearl)}
          ${ticks(31,9,36,tone,1.15,.84,0,0)}
        ` : dot(0,0,15,ink)+star(0,0,13,pearl)}
        ${star(0,76,15)}
      </g>
      ${many(4,i=>living(i) ? star(seeds[i][0],seeds[i][1]-45,10,pearl) : '')}`;
  }

  function witnesses(s) {
    const tone = tones[2];
    const wet = s.eyes.some(Boolean);
    const rain = wet ? svg`<g clip-path="url(#window)">
      <g class="rain" stroke="${tone}" stroke-width="1.3" stroke-dasharray="6 34">
        ${many(36,i=>svg`<path d="M${110+i*12} ${36-i*11%40}l-28 500" opacity="${.15+i%4*.09}"/>`)}
      </g>
    </g>` : '';
    const canyon = svg`<g clip-path="url(#window)">
      ${dot(310,411,58,glow,.62)}
      ${dot(310,397,19,core)}
      ${ticks(23,8,36,warm,1.2,.73,310,397)}
      ${many(2,side=>svg`<g transform="translate(310 421) scale(${side ? -1 : 1} 1)">
        <path d="M-166-55L-124-38 -100-42 -82-17 -50-18 -38-7 -4-4 -21 8 -14 13 -46 53H-164Z" fill="${ink}" stroke="${warm}" stroke-width="1.4"/>
        ${many(10,j=>svg`<path transform="translate(${-j*4} ${j*5})" d="M-147-46L-128-34 -99-38 -82-13 -50-14 -38-3 -18-1 -27 8 -22 14 -54 53" fill="none" stroke="${j%3 ? '#d2835f' : warm}" stroke-width="1.4" opacity=".8"/>`)}
      </g>`)}
      ${path('M310 417q-18 10 0 15t-2 17t-6 19',warm,1.65)}
    </g>`;
    const eye = (x,y,k,scale) => {
      const open = s.eyes[k];
      const lid = 'M-99 0Q0 -105 99 0Q0 105-99 0Z';
      const fans = many(11,i=>path('M-97 0Q'+(-39+i*7)+' '+(-98-i*7)+' 97 0',i%3 ? tone : warm,.92,.72));
      const pupil = svg`
        ${path(lid,metal,3,1,ink)}
        ${dot(0,0,51,glow,.96)}
        ${dot(0,0,42,'url(#iris)')}
        ${ring(43,tone,2,1,'',0,0)}
        ${ticks(18,23,60,ink,.97,.8,0,0)}${ticks(25,15,30,pearl,1.1,.7,0,0)}
        ${ring(24,pearl,.8,.8,'2 5',0,0)}
        <ellipse rx="13" ry="33" stroke="${pearl}" stroke-width="1" fill="${ink}"/>
        ${star(0,0,11,tone)}${dot(-12,-19,6,pearl)}${dot(-21,-10,2.5,pearl)}
        ${path('M-99 0Q0 -109 99 0',pearl,2.4)}
      `;
      const sleep = svg`
        ${path(lid,metal,1.3,.96,'url(#glass)')}
        ${many(12,i=>path('M-99 0Q0 '+(-92+i*14)+' 99 0',tone,.75,.53))}
        ${path('M-99 0Q0 86 99 0',ink,8,1)}
        ${path('M-99 0Q0 86 99 0',warm,2.8)}
        ${many(9,i=>path('M'+(-72+i*18)+' '+n(43-2.85*(i-4)**2)+'l'+((i-4)*1.5)+' 13',warm,1.7))}
      `;
      return svg`<g ${wet ? 'data-press="'+k+'"' : ''} transform="translate(${x} ${y}) scale(${scale})">
        ${dot(0,0,116,glow,open ? .73 : .13)}
        ${fans}<g transform="scale(1 -1)">${fans}</g>
        ${open ? pupil : sleep}
        ${many(2,i=>svg`<g transform="scale(${i?-1:1} 1)">
          ${dot(99,0,5,metal)}${dot(99,0,2,ink)}
          ${path('M99 0Q42 1 36 70M100 0Q65-3 49-46',warm,.9,.65)}
        </g>`)}
        ${path('M0 52V92M-5 72H5',metal,1.2)}
        ${dot(0,88,7,core)}${star(0,-79,10)}
        ${wet ? svg`<ellipse class="halo" rx="103" ry="65" stroke="${tone}" stroke-width="1.3" fill="transparent" stroke-dasharray="2 5"/>` : ''}
      </g>`;
    };
    return svg`
      <defs>${grad('iris',['#1a2636','#fbe4a8','#8bf5d7','#286b71','#172832'],true)}</defs>
      ${rain}
      ${many(8,i=>path('M310 '+(94-i*3)+'Q'+(113-i*8)+' 254 '+(175-i*5)+' 361Q310 '+(476+i*6)+' '+(445+i*5)+' 361Q'+(507+i*8)+' 254 310 '+(94-i*3),tone,1,.28))}
      ${path('M310 63V465M137 365 310 78 483 365Z',warm,1,.45)}
      ${eye(310,157,0,1.03)}${eye(202,307,1,.91)}${eye(418,307,2,.91)}
      ${wet ? svg`
        ${dot(310,343,37,glow)}
        ${path('M310 317C306 335 283 349 310 362C337 349 314 335 310 317Z',metal,1,1,core)}
        ${star(310,426,12,tone)}
      ` : canyon}
      ${star(310,265,14)}
    `;
  }

  function echo(s) {
    const tone = tones[3], dx = 60 + s.gap*.21;
    const near = 310-dx, far = 310+dx;
    const mouth = (x,flip) => svg`<g transform="translate(${x} 265) scale(${flip} 1)">
      ${dot(0,0,98,glow,.75)}
      ${many(11,i=>svg`<ellipse cx="${n(i*-4)}" cy="0" rx="${n(20-i*.85)}" ry="${106-i*7}" opacity=".79" fill="url(#glass)" stroke="${i%2?tone:warm}" stroke-width="1.05"/>`)}
      <path d="M0-109C-28-81-74-29-60 0C-74 29-28 81 0 109Q-24 0 0-109Z" stroke="${warm}" fill="url(#glass)" stroke-width="1.4"/>
      ${many(13,i=>path('M0-103Q'+(-29-i*6)+' 0 0 103',i%3 ? tone : warm,1,.78))}
      ${path('M0-109Q-13 0 0 109Q29 0 0-109Z',metal,2,1,ink)}
      <ellipse cx="6" rx="5" ry="58" fill="${tone}" opacity=".7"/>
      ${dot(0,0,18,ink)}${ring(18,warm,1.6,1,'',0,0)}${star(0,0,13,pearl)}
      ${dot(0,-109,6,core)}${dot(0,109,6,core)}
      ${path('M-63-7l-8 7 8 7M-57-7l-8 7 8 7',pearl,1.8)}
    </g>`;
    return svg`
      ${many(9,i=>svg`<ellipse cx="310" cy="265" rx="${110+i*9}" ry="${191-i*9}" fill="none" stroke="${tone}" opacity=".32" stroke-width=".8" transform="rotate(${i*10} 310 265)"/>`)}
      ${many(2,i=>svg`<g transform="translate(310 265) scale(${i?-1:1})">
        ${many(13,j=>path('M'+(-dx)+' 0 Q0 '+(-28-j*11)+' '+dx+' 0',i?warm:tone,1,.58))}
        ${path('M'+(-dx)+' 0 Q0 -187 '+dx+' 0', i?warm:tone,1.65)}
        ${path('M-8-101L8-93.5 -8-86',i?warm:tone,2)}
        ${many(7,j=>path('M'+(-dx)+' 0C'+n(-dx*.33)+' '+(-135+j*19)+' '+n(dx*.33)+' '+(135-j*19)+' '+dx+' 0',i?warm:tone,1,.74))}
      </g>`)}
      ${path('M'+near+' 265H'+far,pearl,1,.8)}
      ${mouth(near,1)}${mouth(far,-1)}
      ${dot(310,265,46,glow)}
      ${dot(310,265,17,ink)}${ring(17,metal,1.5)}
      ${s.gap === 500 ? svg`<g class="shimmer">
        ${ring(37,pearl,1.8)}${ticks(39,9,36,pearl,1.5,.9)}
        ${many(2,i=>svg`<g transform="translate(310 265) scale(${i?-1:1})">
          ${path('M-165 0 Q0 -187 165 0',pearl,2.1)}
          ${star(-82.5,-70,13)}${star(82.5,-70,13)}
        </g>`)}
      </g>` : ''}
      ${star(310,265,16,s.gap===500?pearl:tone)}
      ${many(15,i=>dot(310+(i-7)*10.5,404,i+1===s.gap/50 ? 4.5 : 1.8,i+1===s.gap/50 ? pearl : tone,.87))}
    `;
  }

  function heart(s) {
    const tone = tones[4], done = s.phase === 4;
    const orbits = [113,158,198], angles = [224,63,331];
    const chambers = many(3,i=>{
      const r = orbits[i], hit = s.phase > i;
      const [x,y] = point(r,angles[i]);
      return svg`<g opacity="${s.test && !hit ? .2 : 1}">
        ${ring(r,hit ? tone : warm,hit ? 1.8 : .94,hit ? .9 : .6)}
        ${ring(r-5,hit?pearl:tone,.92,.7,'1 6')}
        ${many(12,j=>dot(...point(r,30*j+angles[i]),1.85,warm))}
        ${spin(angles[i],svg`
          ${many(6,j=>path('M310 '+(265-r)+'C'+(327+j*7)+' '+(272-r)+' '+(331+j*3)+' 177 310 202',hit ? pearl : tone,.92,hit ? .75 : .22))}
          ${path('M310 '+(265-r)+'Q277 '+(280-r)+' 310 205',hit ? tone : warm,hit ? 2 : 1,.8)}
        `)}
        ${dot(x,y,48,glow,hit?1:.2)}${dot(x,y,22,ink)}
        ${ring(23,metal,1.4,1,'',x,y)}${ticks(18,3,24,hit ? pearl : warm,1.15,.84,x,y)}
        ${dot(x,y,13,hit ? core : '#564050')}
        ${ring(13,hit ? pearl : tone,1.1,1,'',x,y)}
        ${hit ? star(x,y,8,pearl) : dot(x,y,4,ink)}
      </g>`;
    });
    const petals = many(9,i=>spin(i*40,svg`
      <path d="M310 260C236 232 267 176 310 164C307 198 367 222 310 260Z" fill="url(#velvet)" opacity=".91" stroke="#f4b783" stroke-width="1.25"/>
      ${many(7,j=>path('M310 255Q'+(242+j*14)+' '+(195+j*6)+' 310 164',j%3 ? '#ffbea4' : warm,.83,.69))}
      ${dot(310,164,3.8,core)}
    `));
    const muscle = svg`<g transform="translate(310 265)">
      <path d="M0 61C-13 46-77 1-49-33Q-28-56 0-33Q28-56 49-33C77 1 13 46 0 61Z" fill="#260f24" stroke="url(#metal)" stroke-width="2.4"/>
      ${many(2,i=>svg`<g transform="scale(${i?-1:1} 1)">
        ${many(8,j=>path('M0 '+(53-j*3)+'C'+(-25-j*4)+' 13 '+(-60+j*3)+' '+(-60+j*6)+' 0 -24',j%2 ? tone : warm,1.25,.84))}
        ${path('M0 48C-21 26-54-29-24-31Q5-33 0 48',tone,.9,1,'url(#glass)')}
      </g>`)}
      ${dot(0,0,25,glow)}${star(0,0,17,pearl)}
    </g>`;
    return svg`
      ${dot(310,265,215,glow,.26+s.phase*.13)}
      ${many(15,i=>spin(i*24,svg`<ellipse cx="310" cy="165" rx="30" ry="89" fill="none" stroke="${tone}" opacity=".25"/>`))}
      ${chambers}
      <g class="${done || s.test ? 'beat' : ''}" ${done ? '' : 'data-press="0"'}>
        ${petals}${dot(310,265,76,glow)}${ring(72,metal,1.55)}${ring(66,pearl,.91,.85,'1 4')}
        ${muscle}
        ${done ? '' : svg`<circle class="halo" cx="310" cy="265" r="80" fill="transparent" stroke="${tone}" stroke-width="2"/>`}
      </g>
      ${done ? svg`
        <g class="shimmer">${many(9,i=>star(...point(135,40*i+12),10,pearl))}</g>
        <g transform="translate(310 455)">
          ${dot(0,-12,45,glow)}
          ${many(2,i=>svg`<g transform="scale(${i ? -1 : 1} 1)">
            <path d="M0 0Q-6-44-44-37Q-40-3 0 0Z" fill="${suns[i]}" stroke="${pearl}" stroke-width="1.25"/>
            ${path('M0 0Q-17-24-44-37M-12-15l-1-8m-7 1-10 1M-29-28l-3-7',ink,1.3,.76)}
          </g>`)}
          ${star(0,0,10,pearl)}
        </g>` : ''}`;
  }

  const plates = [bloom, futures, witnesses, echo, heart];
  const rims = tones.map((tone,i)=>definitions(tone)+frame(tone,i));
  function draw(i,state) {
    return svg`<svg viewBox="0 0 620 530" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      ${rims[i]}${plates[i](state)}
    </svg>`;
  }
  return {draw, icon, tones, suns, sigil, sunKey};
})();

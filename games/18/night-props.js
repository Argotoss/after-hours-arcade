/* After Hours — the editor owns the playhead, including cuts before the reveal. */
const NightProps = (() => {
  const ink = '#190f24', cream = '#fff2c7', blush = '#ff597e', mint = '#85ffdf'
  const serif = 'Didot, Georgia, serif', mono = 'Courier New, monospace'
  const sans = 'Helvetica Neue, Arial, sans-serif'
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('')
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`
  const path = (d, fill, stroke='none', width=0) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const pen = (d, stroke, width=2) => path(d, 'none', stroke, width)
  const rect = (x,y,w,h,fill,r=0,stroke='none',width=0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
  const label = (y, copy, size, color, width, font=sans) =>
    `<text x="0" y="${y}" font-family="${font}" font-size="${size}" font-weight="bold" fill="${color}" text-anchor="middle" textLength="${width}" lengthAdjust="spacingAndGlyphs">${copy}</text>`
  const flare = (x,y,r) => group(`translate(${x} ${y}) scale(${r})`,
    path('M0 -1.6 Q.07 -.1 1 0 Q.08 .08 0 1.6 Q-.08 .09 -1 0 Q-.08 -.1 0 -1.6', '#fffad6'))
  const mirror = art => art + group('scale(-1 1)', art)
  const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u*u*(3-2*u)
  const attrs = values => Object.entries(values).map(([k,v]) => ` ${k}="${v}"`).join('')
  let serial = 0

  // Both the still and every seek use this same absolute pose. Cut on the
  // action so the first frame after each edit already carries the clue.
  function pose(key, t) {
    const show = on => ({display:on ? 'inline' : 'none'})
    if (key === 'card') {
      const back = t >= 1.6
      const turn = back ? 1-ease((t-1.6)/.25) : ease((t-1.35)/.25)
      const tilt = back ? 3 - (t-1.6)*1.3 : -5 + t*1.6
      const width = 1 - (back ? .32 : .83)*turn*turn
      return {
        card: {transform:`translate(500 ${230-20*turn}) rotate(${tilt}) scale(${1+t*.012+turn*.04}) skewY(${(back ? 4 : -5)*turn}) scale(${width} 1)`},
        front:show(!back), reverse:show(back),
        shadow:{transform:`translate(${513+turn*18} ${251+turn*4}) rotate(${tilt}) scale(${width+t*.012} 1)`},
        shine:{transform:`translate(${-460+915*ease((t-(back ? 1.7 : .06))/1.28)} 0)`},
        spark:{transform:`translate(${back ? 238 : -238} -122) scale(${9+8*Math.sin(t*5)})`}
      }
    }
    const reveal = t >= 1.8, after = Math.max(0,t-1.8)
    if (key === 'invoice') {
      const pull = reveal ? 512-22*(1-ease(after/.21)) : 35*ease((t-1.52)/.28)
      const hit = reveal ? 1-ease(after/.17) : 0
      return {
        page:{transform:`translate(500 230) rotate(${-3+1.2*t+hit*2}) scale(${1+t*.012}) translate(0 ${-230-pull})`},
        circle:{'stroke-dashoffset':1-ease((t-.3)/.72)},
        detail:show(reveal),
        stamp:{transform:`translate(0 794) rotate(${-3-hit}) scale(${1+hit*.06})`}
      }
    }
    const snap = 1-ease(after/.24), clap = ease((after-.12)/.14)
    return {
      hall:{transform:`translate(500 ${reveal ? -178-78*(1-snap) : 222-16*ease((t-1.59)/.21)}) scale(${reveal ? 1.35 : 1+t*.035}) translate(-500 -222)`},
      colon:{opacity:.38+.62*Math.pow(Math.cos(t*Math.PI),2)},
      slate:{...show(reveal), transform:`translate(500 ${228+12*snap}) rotate(${-2.6+snap*4+after*.65}) scale(${1-.105*snap+after*.018})`},
      jaw:{transform:`rotate(${-6*(1-clap)} -265 -91)`},
      impact:{opacity:ease((after-.23)/.035)*(1-ease((after-.28)/.16))},
      scan:{transform:`translate(0 ${(t*224)%660-90})`},
      cursor:{transform:`translate(${-228+t*120} 0)`}
    }
  }

  function keycard({paint, live, clip, tiny}) {
    const gold = paint('gold'), edge = '#ffc768'
    const fabric = rect(-60,-60,1120,680,paint('wine')) +
      path('M-80 320 Q110 84 551 -44 L790 -44 Q294 41 -80 490 M224 613 Q638 303 1070 72 V183 Q696 335 597 613', '#400e2b') +
      path('M-66 269 Q94 63 430 -16 Q132 7 -66 133 M-15 399 Q177 119 420 63 Q131 183 -15 474 M596 620 Q717 295 1060 192 Q838 337 791 620', paint('fold')) +
      path('M-30 551 Q134 347 390 315 Q206 375 201 592 H-30 M846 610 Q885 380 1060 312 V620', '#2c0f27') +
      pen('M-22 236 Q93 82 302 17 M-24 429 Q58 293 156 224 M747 472 Q822 330 962 254', '#ed42665c',6) +
      rect(0,0,1000,560,paint('dots'))
    const petal = path('M0 0 C-47 -4 -55 -43 -28 -52 C-18 -59 -15 -45 -2 -48 C29 -55 35 -17 0 0Z',paint('rose'),ink,3) +
      path('M-30 -45 Q-8 -31 10 -44 Q-2 -27 0 -8 Q-9 -32 -30 -45','#ff9398')
    const petals = group('translate(139 170) rotate(-35)',petal) +
      group('translate(890 333) rotate(59) scale(1.35)',petal) +
      group('translate(773 453) rotate(122) scale(.8)',petal)
    const pearls = tiny ? '' : repeat(18,i => {
      const a=i*.102
      return group(`translate(${-26+223*Math.sin(a)} ${258+239*(1-Math.cos(a))})`,
        dot(3,5,13,'#260d24')+dot(0,0,11,paint('pearl'))+dot(-4,-5,3,'#fffada'))
    }) + flare(171,391,13)
    const rings = group('translate(896 97) rotate(26) scale(1 .82)',
      pen('M-47 7 A47 47 0 1 0 47 7 A47 47 0 1 0 -47 7 M-11 38 A42 42 0 1 0 73 38 A42 42 0 1 0 -11 38',ink,18)+
      pen('M-47 0 A47 47 0 1 0 47 0 A47 47 0 1 0 -47 0 M-11 32 A42 42 0 1 0 73 32 A42 42 0 1 0 -11 32',gold,12)+
      pen('M-39 -25 Q-18 -58 20 -42 M45 13 Q40 34 19 43',cream,4)+flare(61,1,18))
    const wings = mirror(pen('M-250 -72 V-97 Q-221 -98 -221 -124 H-181 M-245 -91 L-216 -119 M-244 -79 L-203 -120 M-232 -86 L-232 -110 H-209',edge,2.4))
    const shell = group('translate(0 -105)',repeat(9,i=>group(`rotate(${i*15-60})`,path('M0 1 L-3 -19 L0 -27 L3 -19Z',gold))))
    const front = rect(-278,-149,556,298,paint('jade'),20) +
      rect(-258,-129,516,258,'none',9,edge,2.5) + wings + group('scale(1 -1)',wings) +
      shell + label(-69,'H O T E L',27,cream,160,serif) +
      mirror(pen('M-212 -79 H-102 M-185 -73 H-113',edge,2)) +
      label(64,'409',160,'#0e1221',302,serif) + label(58,'409',160,gold,302,serif) +
      mirror(pen('M-205 97 H-32 M-166 104 H-49',edge,2)+path('M-221 97 l8 -6 8 6 -8 6Z',edge)) +
      path('M0 83 L15 99 0 115 -15 99Z',gold) + dot(0,99,5,'#be234b')
    const reverse = rect(-278,-149,556,298,paint('plum'),20) +
      rect(-278,-118,556,53,'#110e1b') +
      group('translate(-242 -111)',rect(0,0,59,39,gold,6)+pen('M0 13 H19 L25 7 H35 L41 13 H59 M0 26 H19 L25 32 H35 L41 26 H59 M19 13 V26 M41 13 V26',ink,2)) +
      pen(repeat(47,i=>`M${-134+8*i} -92 v${(i%2 ? 1 : -1)*(5+i*13%16)}`),edge,3) +
      label(-4,'PRODUCTION',51,gold,409) + label(32,'•',36,blush,18) +
      mirror(pen('M-203 20 H-22',edge,2)) + label(91,'AUDIO SUITE',63,cream,432,serif) +
      pen('M-230 112 H230',edge,2)
    return fabric + pearls + rings + petals +
      live('shadow',rect(-289,-150,578,322,'#180b20b8',26)) +
      live('card',rect(-284,-152,568,316,ink,24,ink,7) + rect(-282,-152,564,310,gold,24) +
        live('front',front) + live('reverse',reverse) +
        clip('foil',rect(-278,-149,556,298,'white',20),
          live('shine',path('M-146 160 L32 -160 H111 L-67 160Z M-42 160 L136 -160 H149 L-29 160Z','#fffad91c'))) +
        live('spark',flare(0,0,1)))
  }

  function invoice({paint, live, tiny}) {
    const gold=paint('gold'), red='#b51b39'
    const desk=rect(-60,-60,1120,680,paint('jade')) +
      path('M-60 390 L82 -10 H208 L-25 473 M653 616 L1050 86 V284 L742 616','#062032') +
      pen('M-12 252 L89 136 101 92 197 8 206 -30 M89 136 L66 139 33 177 M1014 298 L949 345 911 423 811 478 764 580 M911 423 L894 466 916 505', '#eda75991',3) +
      rect(0,0,1000,560,paint('dots')) +
      group('translate(104 82) rotate(-10)', rect(8,10,654,500,ink,9)+rect(0,0,654,500,paint('plum'),9,ink,5)+
        rect(14,14,626,472,'none',5,gold,3)+rect(21,21,612,458,'none',4,'#de8851',1.5))
    const fountain = group('translate(936 67) rotate(13)',
      rect(-17,5,52,365,'#110f20a8',23) + rect(-23,0,46,325,ink,18,ink,6) +
      rect(-20,3,40,246,paint('rose'),13) + rect(-24,17,48,13,gold,3) +
      rect(-25,225,50,24,gold,3)+rect(-24,232,48,5,ink) +
      path('M-20 305 H20 L25 349 L0 398 L-25 349Z',gold,ink,4) +
      path('M-19 309 H-2 V380 L-19 345Z',cream) + pen('M0 337 V394',ink,3)+dot(0,340,5,ink) +
      pen('M-10 42 V192','#ffb49a',5) + flare(-15,234,14))
    const teeth = repeat(39,()=> 'l8 9 8 -9')
    const paper = `M-312 0 ${teeth} V990 ${repeat(39,()=> 'l-8 -9 -8 9')}Z`
    const feed = mirror(pen('M-273 18 V971','#b04b4873',2) +
      (tiny ? '' : `<path d="M-292 31 V960" stroke="#50212e" stroke-width="11" stroke-dasharray="1 27"/>`))
    const reel = group('translate(0 64)',dot(0,0,29,ink)+dot(0,0,3,cream)+
      repeat(5,i=>group(`rotate(${i*72})`,dot(0,-17,7,cream))) +
      mirror(pen('M-132 -9 H-43 M-108 0 H-38 M-85 9 H-43',ink,4)))
    const rules = pen('M-249 158 H249 M-249 165 H249 M-249 326 H249 M-249 594 H249 M-249 888 H249',ink,2) +
      `<path d="M-273 373 H273 M-273 568 H273 M-273 918 H273" stroke="#8e594c" stroke-dasharray="9 7" stroke-width="3"/>`
    const header = reel + label(137,'STUDIO RECEIPT',41,ink,445,serif) +
      group('translate(-156 0)',label(206,'PAYEE',24,'#814444',111,mono)) +
      group('translate(155 0)',label(206,'AMOUNT',24,'#814444',125,mono)) +
      label(290,'CLEO • 5,000',76,ink,476,mono) +
      live('circle',`<path d="M208 225 C114 199 21 222 19 269 S142 330 220 301 C303 267 234 199 109 222" pathLength="1" stroke="${red}" stroke-width="6" stroke-dasharray="1 1" fill="none"/>`)
    const crease = path('M-312 395 L312 447 V513 L-312 473Z','#d08c6736') +
      path('M-312 473 L312 513 V519Z','#fffbe1') +
      pen('M-310 491 L308 531','#a559413f',3)
    const stamp = rect(-245,-47,490,94,'none',5,red,7) +
      rect(-235,-37,470,74,'none',2,red,2) +
      label(15,'PAID BY PRODUCTION',46,red,445) +
      (tiny ? '' : path(repeat(56,i=>`M${-231+i*107%462} ${-48+i*19%96}l${3+i%6} -1 -3 3Z`),'#fff3c994'))
    const detail = label(688,'STAGED ENTRANCE',55,ink,491,mono) +
      mirror(pen('M-196 714 H-21',ink,2)) + label(726,'•',39,ink,19) + live('stamp',stamp) +
      pen(repeat(52,i=>`M${-177+i*7} 931 v${18+i%3*3}`), ink, 3)
    return desk + fountain + live('page',
      group('translate(13 17)',path(paper,'#130d22a6')) + path(paper,paint('paper'),ink,4) +
      feed + rules + header + crease + live('detail',detail))
  }

  // Seven-segment glass. Combine the lit bars in one path for a crisp halo.
  function clock({paint, live, tiny}) {
    const gold=paint('gold')
    const wall = group('translate(500 0)',mirror(
      path('M-710 -540 H0 V960 H-710Z',paint('hall')) +
      path('M-650 -100 L-331 57 V382 L-650 674Z','#230e30',ink,7) +
      path('M-514 2 L-407 54 V435 L-514 524Z','#582049',ink,6) +
      pen('M-398 446 V46 L-523 -12 M-363 10 V397 L-567 584','#f9477d',5) +
      pen('M-391 440 V42 L-529 -25 M-347 24 V389 L-620 639','#ffb868',2) +
      dot(-444,202,67,'#ff496c2b') + dot(-444,202,43,'#ff785648') +
      path('M-444 119 L-419 165 L-431 246 L-444 277 L-458 246 L-470 165Z',gold,ink,5) +
      path('M-444 140 L-428 170 L-444 252 L-460 170Z',cream) +
      pen('M-468 170 H-420 M-444 117 V275','#af4453',3) +
      path('M-650 682 L-331 382 H0 V940 H-650Z',paint('rug')) +
      pen('M-189 391 L-534 861 M-176 391 L-486 861','#ed6c70',4) +
      pen('M-337 370 H0 M-337 379 H0','#140f27',5)))
    const segments = [
      'M5 0 H76 L65 12 H16Z','M79 3 V60 L72 66 L65 59 V18Z',
      'M72 71 L79 78 V135 L65 121 V78Z','M5 138 L16 126 H65 L76 138Z',
      'M0 135 V78 L7 71 L14 78 V121Z','M0 3 L14 18 V59 L7 66 L0 60Z',
      'M9 69 L17 62 H63 L71 69 L63 76 H17Z'
    ]
    const digits = ['01643','01623','12','054326'].map((bars,i) =>
      group(`translate(${[-203,-101,22,125][i]} -86)`,
        path(segments.join(''),'#422037') + path([...bars].map(b=>segments[b]).join(''), '#ff9572','#ff35536b',6))
    ).join('')
    const face = rect(-298,-125,596,258,ink,24,ink,9) +
      rect(-296,-131,592,256,gold,23,ink,6) + rect(-286,-122,572,236,'#29172f',18) +
      rect(-268,-106,536,177,'#100e20',12,'#b65164',3) +
      mirror(dot(-279,92,5,gold) + pen('M-233 94 H-161 M-223 101 H-171',gold,2)) +
      `<g aria-label="23:16"><title>23:16</title>${digits}${live('colon',dot(0,-45,10,'#ff9271')+dot(0,10,10,'#ff9271'))}</g>` +
      path('M-258 -103 H-79 L-208 68 H-262Z M-55 -103 H-20 L-149 68 H-184Z','#ffbdd70c') +
      label(108,'CORRIDOR',39,mint,270,mono)
    const stripe = dir => rect(-283,0,566,42,ink,4,ink,5) +
      path(repeat(8,i=>`M${-250+65*i} 2 h34 l${dir*23} 38 h-34Z`),cream) +
      path(`M205 2 h34 l${dir*23} 38 h-34Z`,blush)
    const board = rect(-286,-47,572,172,'#171425',7,ink,8) +
      rect(-278,-41,556,158,'#202538',4,'#83998e',3) +
      pen('M-251 96 H251 M-127 96 V116 M134 96 V116','#e4dfbe',3) +
      label(63,'TAKE 03',117,'#fff8df',485) +
      path('M45 83 Q152 61 254 76 L246 83 Q162 76 41 91Z',blush) +
      pen('M-242 110 l22 -9 -3 11 27 -10 -3 10 23 -6 M159 108 l36 -6 -13 10 54 -8',mint,3)
    const slate = board +
      group('translate(0 -90)',stripe(1)) + live('jaw',group('translate(0 -135)',stripe(-1))) +
      path('M-282 -126 H-246 L-210 -62 V-48 H-282Z','#4a4458',ink,5) +
      dot(-265,-107,8,gold)+dot(-265,-69,8,gold)+dot(-236,-69,6,gold) +
      live('impact',path('M295 -98 l29 -39 7 11Z M302 -91 l51 -14 -3 14Z M296 -83 l40 12 -8 9Z',cream))
    const ticks = pen(repeat(49,i=>`M${-240+i*10} 0 v${i%6 ? 6 : 13}`),'#beffedd4',2)
    const playback = group('translate(500 367)',rect(-253,-7,506,25,'#110f24a1',3) + ticks +
      live('cursor',path('M-8 -8 H8 L0 1Z',blush)+pen('M0 1 V17',blush,3)))
    return live('hall',wall+group('translate(500 222)',face)) + live('slate',slate) +
      (tiny ? '' : playback + rect(0,0,1000,560,paint('scanlines')) +
        live('scan',rect(0,0,1000,88,paint('sweep'))) +
        group('translate(500 0)', mirror(pen('M-466 145 V111 H-431 M-466 375 V409 H-431 M-469 259 H-441 M-455 245 V273','#aaffebad',3))))
  }

  function scene(key, tiny=false, seconds=0) {
    const prefix = 'night-prop-' + (++serial) + '-'
    const paint = name => `url(#${prefix}${name})`
    const still = pose(key,seconds)
    const live = (name, body) => `<g data-night-part="${name}"${attrs(still[name])}>${body}</g>`
    const clip = (name, mask, body) => `<defs><clipPath id="${prefix}${name}">${mask}</clipPath></defs><g clip-path="${paint(name)}">${body}</g>`
    const gradient = (name, colors, x=0, y=1) =>
      `<linearGradient id="${prefix}${name}" x2="${x}" y2="${y}">` +
      colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('') + '</linearGradient>'
    const defs = gradient('gold',['#fff5b4','#ffc355','#ffe594','#c67832','#ffdd75'],.7,1) +
      (key === 'clock' ?
        gradient('hall',['#201131','#44316a','#213f55','#126071']) +
        gradient('rug',['#872151','#301130']) +
        gradient('sweep',['#73ffe000','#73ffe017','#73ffe000']) +
        `<pattern id="${prefix}scanlines" width="4" height="5" patternUnits="userSpaceOnUse">${rect(0,0,4,1.3,'#0d081e44')}</pattern>` :
        gradient('jade',['#168881','#104354','#102338','#195757'],.86,.75) +
        gradient('rose',['#ff6179','#db1746','#6a1238'],1,.25) +
        gradient('plum',['#781a4a','#321634','#21132f'],.35,1) +
        `<pattern id="${prefix}dots" width="7" height="7" patternUnits="userSpaceOnUse">${dot(3,3,1.25,'#17092247')}</pattern>` +
        (key === 'card' ?
          gradient('wine',['#440f2c','#a81742','#510e2b','#210d24'],.72,.8) +
          gradient('fold',['#d12b4e','#841032','#330e2b'],.5,.7) +
          gradient('pearl',['#fff9d6','#ffcead','#a5496b'],.5,.8) :
          gradient('paper',['#ffdda0','#fff3ce','#ffe8b5','#ffd197'],.9,.2)))
    const draw = key === 'card' ? keycard : key === 'invoice' ? invoice : clock
    const art = draw({paint, live, clip, tiny})
    return '<svg class="scene" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">' +
      '<defs>' + defs + '</defs>' + (tiny ? group('translate(500 247) scale(1.23) translate(-500 -230)',art) : art) + '</svg>'
  }

  function frame(svg, key, seconds) {
    const state = pose(key,Math.max(0,Math.min(3.8,Number(seconds)||0)))
    for (const part of svg.querySelectorAll('[data-night-part]')) {
      const values = state[part.getAttribute('data-night-part')]
      for (const name in values) part.setAttribute(name,values[name])
    }
  }

  return {scene, frame}
})()

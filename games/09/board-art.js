// The Company • component side. Coordinates are whole pixels in a 500 × 300 view.
(() => {
  'use strict'
  const ink = '#282532', dark = '#182331', cream = '#fff8e6', orange = '#ff8144'
  const gold = '#ffbf52', glint = '#ffec9c', copper = '#b96639', mint = '#a4f0b3'
  const enamel = [
    ['#fff8d8', '#f7dfb4', '#b68a72'], ['#ffda88', '#f37741', '#9d3b36'],
    ['#d4f4cf', '#5ba5ac', '#3b5f75'], ['#faf1b5', '#a0bb82', '#527263'],
    ['#ffe2de', '#a592c0', '#66547f'], ['#b2a1a0', '#4d5061', '#343247']
  ]
  const steel = ['#fff7d9', '#b5bcc0', '#66657b'], resin = ['#82798c', '#484456', '#302e42']
  const brass = [glint, gold, copper], jade = ['#ace18c', '#51996e', '#285c54']
  const blue = ['#abebe4', '#508eac', '#3f496f'], violet = ['#edc0da','#9469a0','#523e6c']
  const substrates = [
    ['#83bb7a','#38765c','#23594e'], ['#84c699','#307461','#164f4c'],
    ['#79c4a0','#236d62','#12404b'], ['#6abbaf','#225e61','#193b4a']
  ]
  const displays = [
    ['#133b38', '#70ffad'], ['#4a2d2a', '#ffb53d'], ['#20355a', '#62ebeb'],
    ['#392866', '#ff93b9'], ['#183456', '#82ffff']
  ]
  const products = ['pc', 'console', 'phone', 'wearable', 'neural']
  const titles = ['PC', 'Console', 'Phone', 'Wearable', 'Neural link']
  const processors = ['N4', 'V8', 'A16', 'H32', 'PX']
  const powerNames = ['Compact', 'Standard', 'High output', 'Ultra efficient']
  const chassisNames = ['Open frame', 'Steel', 'Quiet', 'Finned']
  const cardNames = ['Empty slot', 'Audio synthesizer', 'Math coprocessor', 'Radio modem', 'Video accelerator', 'Accessibility controller']

  // Keep the entire scene portable, including multiple boards in the same page.
  const style = `<style>
    .company-board .ba-socket { cursor:pointer; outline:none }
    .company-board .ba-socket:hover .ba-rail { stroke:#fff8e6; stroke-width:2 }
    .company-board .ba-socket:focus .ba-rail { stroke:#89ffff; stroke-width:3 }
    .company-board .ba-socket:hover .ba-lit, .company-board .ba-socket:focus .ba-lit { opacity:1 }
    .company-board text { font-family:Menlo,Consolas,"Liberation Mono",monospace; font-weight:700; user-select:none }
  </style>`
  const index = (n, max, fallback = 0) => Number.isInteger(n) && n >= 0 && n <= max ? n : fallback
  const rect = (x,y,w,h) => `M${x} ${y}h${w}v${h}h-${w}z`
  const cut = (x,y,w,h,n) => n ? `M${x+n} ${y}h${w-2*n}l${n} ${n}v${h-2*n}l-${n} ${n}h-${w-2*n}l-${n} -${n}v-${h-2*n}z` : rect(x,y,w,h)
  // Batch repeated details into one path per color.
  function repeat(count,draw) {
    let d = ''
    for (let i=0;i<count;i++) d += draw(i)
    return d
  }

  function render({spec = {}, selected, issues = [], year, metrics = {}} = {}) {
    const type = Math.max(0, products.indexOf(spec.type))
    const date = index(year, 9999, 1975)
    const era = date < 1985 ? 0 : date < 2000 ? 1 : date < 2020 ? 2 : 3
    const paint = enamel[index(spec.color,5)]
    const cpu = index(spec.parts?.[0],4,1), ram = index(spec.parts?.[1],4), screen = index(spec.parts?.[2],4)
    const power = index(spec.board?.power,3,1), chassis = index(spec.board?.chassis,3,1), card = index(spec.board?.card,5)
    const [glass, light] = displays[screen]
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" class="company-board" viewBox="0 0 500 300" width="100%" role="group" aria-label="${titles[type]} motherboard, ${date}" shape-rendering="crispEdges">${style}`
    function fill(color,d) { svg += `<path fill="${color}" d="${d}"/>` }
    function stroke(color,width,d) { svg += `<path fill="none" stroke="${color}" stroke-width="${width}" d="${d}"/>` }
    function r(x,y,w,h,c) { fill(c,rect(x,y,w,h)) }
    function text(x,y,size,c,value) {
      svg += `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${c}">${value}</text>`
    }
    function plate(x,y,w,h,[top,face,low],n=3) {
      fill(ink,cut(x,y,w,h+2,n))
      fill(low,cut(x+2,y+2,w-4,h-2,n-1))
      fill(top,cut(x+2,y+2,w-5,h-5,n-1))
      fill(face,cut(x+4,y+4,w-7,h-8,n-2))
    }
    function pins(x,y,count,step,len) {
      fill(copper,repeat(count,i => rect(x+i*step,y,4,len)))
      fill(gold,repeat(count,i => rect(x+i*step,y,3,len-2)))
      fill(glint,repeat(count,i => rect(x+i*step,y,1,len-2)))
    }
    // Stepped contact shadows keep packages separate from the printed traces.
    function shadow(x,y,w,h) { fill('#13293699',cut(x+4,y+6,w,h,4)) }
    function meter(x,y,count,value,color,limit=100) {
      const on = Number.isFinite(value) && limit > 0 ? Math.min(count,Math.max(0,Math.ceil(count*value/limit))) : 0
      fill(dark,rect(x-2,y-2,count*5+2,7))
      fill('#505568',repeat(count,i => rect(x+i*5,y,3,3)))
      if (on) fill(color,repeat(on,i => rect(x+i*5,y,3,3)))
    }
    function capacitor(x,y,c=blue) {
      fill(ink,cut(x-7,y-7,14,18,4))
      fill(c[1],cut(x-5,y-2,10,11,3))
      fill(c[0],rect(x-4,y,2,7))
      fill(steel[2],cut(x-5,y-5,10,11,3))
      fill(steel[0],cut(x-5,y-5,10,9,3))
      stroke(steel[2],1,`M${x-3} ${y-3}l6 6m-6 0l6 -6`)
    }
    function resistors(x,y,count) {
      fill(ink,repeat(count,i => rect(x,y+i*7,15,5)))
      fill('#eadeb7',repeat(count,i => rect(x+1,y+1+i*7,13,2)))
      fill('#e99b58',repeat(count,i => rect(x+3,y+i*7,9,4)))
      fill('#794345',repeat(count,i => rect(x+5,y+i*7,2,4)+rect(x+9,y+i*7,1,4)))
    }
    function screw(x,y) {
      fill(ink,cut(x-6,y-6,13,14,3))
      fill('#8f8790',cut(x-4,y-4,9,10,2))
      fill('#e4dfc6',cut(x-4,y-4,8,7,2))
      fill(ink,rect(x-3,y-1,7,2)+rect(x-1,y-3,2,6))
    }
    function socket(id,label,x,y,detail,draw) {
      const active = selected === id, fault = issues.includes(id)
      const color = active ? orange : fault ? '#ff594e' : cream
      const width = 32 + 10*label.length
      svg += `<g class="ba-socket" transform="translate(${x} ${y})" data-socket="${id}" role="button" tabindex="0" aria-pressed="${active}" aria-label="${label}, ${detail}${fault ? ', warning' : ''}">`
      svg += `<path class="ba-rail" d="${cut(-70,-5,140,126,7)}" fill="${active ? '#ffdb7d21' : 'transparent'}" stroke="${active || fault ? color : 'none'}" stroke-width="2"/>`
      svg += `<g pointer-events="none"><path class="ba-lit" opacity="${active || fault ? 1 : 0}" d="M-70 12V-5h17M53 -5h17v17M70 104v17H53M-53 121h-17v-17" stroke="${color}" stroke-width="4" fill="none"/>`
      draw()
      fill(dark,cut(-width/2,94,width,23,4))
      fill(active ? orange : fault ? '#aa3036' : ink,cut(-width/2+2,96,width-4,18,2))
      r(-width/2+4,95,width-8,1,active ? glint : fault ? '#ff8170' : '#606174')
      if (active) fill(ink,`M${-width/2+6} 101l5 5-5 5z`)
      text(0,111,17,active ? ink : cream,label)
      if (fault) {
        fill(ink,cut(46,-6,26,26,5))
        fill('#dc342f',cut(48,-4,22,22,4))
        fill(cream,rect(57,-1,4,10)+rect(57,11,4,4))
      }
      svg += '</g></g>'
    }

    // Chassis lip, board substrate and the edge connector.
    r(0,0,500,300,ink)
    plate(1,1,498,296,paint,9)
    plate(10,9,480,278,substrates[era],7)
    if (chassis === 2) stroke(resin[1],4,cut(8,7,484,284,9))
    if (chassis === 3) fill(ink,repeat(35,i => rect(3,27+i*7,8,2)+rect(489,27+i*7,8,2)))
    for (const x of [18,482]) for (const y of [17,281]) screw(x,y)
    for (const y of [0,284]) for (const x of [58,365]) {
      plate(x,y,77,14,chassis === 2 ? resin : steel,2)
      fill(ink,rect(x+7,y+5,9,4)+rect(x+61,y+5,9,4)+rect(x+22,y+3,33,8))
      r(x+24,y+4,29,5,paint[1])
      fill(paint[2],repeat(5,i => rect(x+29+i*4,y+4,2,5)))
    }
    for (const x of [0,484]) for (const y of [70,192]) {
      plate(x,y,16,36,steel)
      r(x+5,y+5,6,24,ink)
      fill(chassis === 1 ? steel[0] : gold,repeat(3,i => rect(x+6,y+7+i*7,4,4)))
    }
    fill(ink,cut(172,0,156,17,4))
    text(250,12,10,cream,`${titles[type].toUpperCase()} / ${date}`)
    fill(orange,'M179 5h8v3h-8zM179 10h8v2h-8zM313 5h8v3h-8zM313 10h8v2h-8z')
    fill(ink,cut(155,276,190,22,4))
    r(159,278,182,17,substrates[era][2])
    const split = [12,7,16,10,20][type]
    pins(162,278,split,6,17)
    pins(172+split*6,278,28-split,6,17)
    // Parallel bus runs bend at 45 degrees. Later boards have denser routing.
    const lanes = repeat(6+era,i => `M113 ${43+i*5}h27l21 21h170l18 -18h41M107 ${203+i*5}h25l22 -22h177l22 22h42`)
      + repeat(5+era,i => `M${60+i*5} 84v25l-20 20v54M${214+i*5} 80v39l-18 18v55M${430+i*5} 78v30l16 16v75`)
    stroke('#164841',4,lanes)
    stroke(era < 2 ? '#9abe73' : '#69b995',2,lanes)
    const links = 'M16 88h13l12 12h74l15 15h40l10 -10h47M16 201h10l20 -20h53M484 90h-22l-19 -19h-35M484 208h-65'
      +'M99 62h40l15 -15V32l9 -9h54l17 17v18M273 61V33l10 -10h55l19 19h41M91 211v19l12 12h49l21 21v16'
      +'M257 77v38l26 26h31l29 -29h58M82 187h39l26 -26h52l8 8v16M300 212v46l22 22M391 221v10l-12 12h-23l-17 17v19'
    stroke('#245448',4,links)
    stroke('#debf70',2,links)
    const fanout = repeat(4,i => `M${186+i*7} 278v-19l-26 -26h-22M${270+i*6} 278v-17l19 -19v-28`)
    stroke('#7cbb82',2,fanout)
    // Annular pads have a plated rim and a dark drilled center.
    const pads = [171,329].map(x => [31,109,155,242].map(y =>
      repeat(4,i => `M${x} ${y+i*8}h1`)).join('')).join('')
    svg += '<g stroke-linecap="round">'
    stroke(ink,7,pads)
    stroke('#eac578',5,pads)
    svg += '<g transform="translate(-1 -2)">'
    stroke(glint,2,pads)
    svg += '</g>'
    stroke('#42434a',2,pads)
    svg += '</g>'

    socket('cpu','CPU',94,25,`Processor tier ${cpu+1}`,() => {
      shadow(-49,1,100,86)
      capacitor(-58,15)
      capacitor(-58,37)
      resistors(-65,57,4)
      // Zero insertion force socket, release lever, and pin-one witness.
      plate(-49,1,98,87,cpu === 0 ? enamel[0] : steel,6)
      fill(dark,cut(-45,5,90,79,4))
      pins(-35,5,12,6,79)
      fill(copper,repeat(10,i => rect(-45,16+i*6,90,4)))
      fill(glint,repeat(10,i => rect(-45,16+i*6,90,2)))
      stroke(ink,7,'M54 18v52l-10 10h-8')
      stroke(steel[0],3,'M54 18v51l-10 10h-8')
      plate(48,9,13,22,brass,2)
      plate(-37,12,74,65,[resin,resin,blue,steel,violet][cpu],4)
      if (cpu >= 3) {
        fill(ink,repeat(10,i => rect(-28+i*6,16,3,56)))
        fill(steel[0],repeat(10,i => rect(-28+i*6,16,1,54)))
      }
      plate(-26,20,52,46,[steel,brass,steel,brass,blue][cpu],cpu === 4 ? 9 : 3)
      fill(cpu === 4 ? '#392866' : ink,cut(-21,25,42,34,cpu === 4 ? 6 : 2))
      text(0,44,16,cream,processors[cpu])
      meter(-11,50,5,metrics.speed ?? 20*(cpu+1),cpu === 4 ? '#85ffff' : '#fcb951')
      fill(glint,'M-33 16h7l-7 7z')
      fill(cream,rect(28,66,4,4)+rect(22,67,3,2))
    })
    socket('ram','RAM',250,25,`Memory tier ${ram+1}`,() => {
      for (const y of [8,50]) {
        shadow(-63,y,126,31)
        plate(-64,y,128,32,steel)
        r(-57,y+6,114,21,dark)
        pins(-51,y+8,18,6,21)
        r(-10,y+7,6,23,ink)
        if (ram || y===8) {
          const count = 3+ram, step = Math.floor(84/count)
          plate(-57,y-4,114,25,[jade,jade,blue,violet,blue][ram])
          fill(ink,repeat(count,i => rect(-50+i*step,y+1,step-3,15)))
          fill(resin[1],repeat(count,i => rect(-49+i*step,y+2,step-5,10)))
          fill(ram === 4 ? '#89ffff' : resin[0],repeat(count,i => rect(-49+i*step,y+2,step-5,2)))
          fill(steel[1],repeat(count,i => rect(-48+i*step,y+10,2,2)))
          r(36,y+1,13,14,cream)
          fill(copper,repeat(3,i => rect(38+i*3,y+3,2,7)))
          r(38,y+12,9,1,ink)
        } else {
          r(-54,y+11,108,7,dark)
          r(-10,y+6,6,21,steel[1])
        }
        fill(ink,rect(-64,y+2,10,23)+rect(54,y+2,10,23))
        fill(cream,rect(-62,y+4,6,15)+rect(56,y+4,6,15))
        fill(copper,rect(-62,y+14,6,5)+rect(56,y+14,6,5))
      }
    })
    socket('display','DISPLAY',406,25,`Display tier ${screen+1}`,() => {
      const accent = screen < 2 ? light : screen === 2 ? '#ffae52' : '#fef1bc'
      if (type <= 1) {
        shadow(-57,4,114,78)
        pins(-38,75,13,6,16)
        plate(-57,4,114,77,paint,screen < 3 ? 7 : 3)
        fill(ink,cut(-49,11,98,55,5))
        fill(glass,cut(-46,14,92,49,3))
        if (type === 0) {
          // A little phosphor sunset and a terminal cursor.
          fill(accent,cut(5,22,25,24,7))
          fill(glass,repeat(3,i => rect(5,33+i*4,25,2)))
          fill(light,'M-46 54l12 -12h5l6 -6 15 15 7 -7 6 6 8 -8 6 6 10 -10h6l11 11v9h-92z')
          fill(glass,'M-45 58l12 -12h3l6 -6 15 15 8 -8 6 6 8 -8 6 6 10 -10h4l12 12v8h-90z')
          fill(light,'M-41 21h4l6 6-6 6h-4l6 -6zM-29 30h10v3h-10zM-42 57h84v2h-84z')
        } else {
          // Console test cartridge, one ship against a field of stars.
          fill(accent,'M-2 23h4v6h4v8h6v5h5v9h-6v-4h-22v4h-6v-9h5v-5h6v-8h4z')
          fill(glass,rect(-3,34,6,8))
          fill(light,'M-6 49h4v7h-4zM2 49h4v7H2zM-37 33h11v3h-11zM-33 29h3v11h-3zM27 21h4v4h-4zM34 42h5v5h-5zM-26 52h3v3h-3z')
        }
        fill('#fff8e61d',repeat(10,i => rect(-44,16+i*5,88,1)))
        fill('#fff8e630','M-43 16h31l-6 5h-25zM-7 16h7l-6 5h-7z')
        meter(-42,71,6,metrics.graphics ?? 20*(screen+1),light)
        fill(ink,rect(11,70,13,4)+rect(29,68,16,8))
        r(31,70,12,3,light)
        return
      }

      // Flexible ribbon leads and latches on compact devices.
      fill(copper,rect(-57,28,114,32))
      fill(gold,repeat(5,i => rect(-57,30+i*6,114,3)))
      for (const x of [-62,49]) plate(x,24,13,38,resin)
      if (type === 2) {
        shadow(-29,0,58,86)
        plate(-29,0,58,87,paint,7)
        fill(ink,cut(-23,9,46,65,3))
        r(-20,12,40,59,glass)
        r(-7,5,14,2,ink)
        r(-5,77,10,4,ink)
        meter(-15,16,4,metrics.connectivity ?? 50,light)
        fill(light,rect(9,16,7,3)+rect(16,17,1,1))
        fill(light,'M-15 26h25v13H-8l-5 5v-5h-2z')
        fill(accent,'M-6 46h21v13h-2v5l-5 -5H-6z')
        fill(glass,rect(-12,30,17,2)+rect(-12,34,11,2)+rect(-2,51,13,3))
        resistors(35,68,3)
        capacitor(-43,14)
      } else if (type === 3) {
        plate(-22,0,44,88,resin)
        fill(steel[2],repeat(2,i => rect(-18,5+i*5,36,2)+rect(-18,75+i*5,36,2)))
        shadow(-36,11,72,62)
        plate(33,31,11,25,brass)
        plate(-36,11,72,62,paint,12)
        fill(ink,cut(-30,17,60,49,9))
        fill(glass,cut(-27,20,54,43,8))
        fill(accent,'M-6 25h5v3h2v-3h5l3 3v5l-9 9-9 -9v-5z')
        stroke(light,2,'M-24 47h9l4 -6 5 12 6 -7h6l5 -7 3 8h10')
        meter(-9,55,4,metrics.comfort ?? 75,light)
      } else {
        shadow(-45,9,90,68)
        plate(-45,9,90,68,paint,16)
        fill(ink,cut(-39,15,78,56,13))
        fill(glass,cut(-36,18,72,50,12))
        fill(light,'M-33 42l18 -15h30l18 15v2L15 59h-30l-18 -15z')
        fill(glass,cut(-17,26,34,34,10))
        fill(accent,cut(-13,30,26,26,8))
        fill(ink,cut(-8,35,16,16,5))
        fill(cream,rect(3,34,6,6)+rect(-9,47,3,3))
        fill(gold,repeat(6,i => rect(-18+i*7,4,3,6)+rect(-18+i*7,77,3,6)))
      }
    })
    socket('power','POWER',94,154,powerNames[power],() => {
      const compact = power === 0, x = compact ? -45 : -59
      shadow(x,8,-2*x,70)
      pins(-17,71,7,6,19)
      plate(x,8,-2*x,70,[steel,steel,resin,jade][power],5)
      function winding(left,top,count,height) {
        plate(left,top,9+count*6,height,resin,2)
        fill('#a34c32',repeat(count,i => rect(left+5+i*6,top+3,6,height-6)))
        fill(orange,repeat(count,i => rect(left+6+i*6,top+3,4,height-10)))
        fill(glint,repeat(count,i => rect(left+6+i*6,top+6,3,5)))
        fill(gold,repeat(count,i => rect(left+6+i*6,top+12,1,height-21)))
      }
      if (compact) {
        capacitor(-55,21)
        capacitor(-55,45)
        winding(-38,17,6,50)
        resistors(49,16,4)
      } else if (power === 1) {
        winding(-51,16,8,52)
      } else if (power === 2) {
        winding(-53,13,9,26)
        winding(-53,43,9,26)
      } else {
        // A wound ferrite toroid replaces the laminated transformer.
        fill(ink,cut(-51,15,54,55,14))
        fill(copper,cut(-49,17,50,49,13))
        fill(gold,cut(-48,18,47,45,13))
        fill(glint,'M-45 32l11 -11h19l5 5h-21l-10 10h-4z')
        stroke(copper,3,'M-24 17v50M-49 42h50M-41 24l34 34M-41 58l34 -34')
        fill(ink,cut(-36,29,25,25,7))
        fill(jade[2],cut(-33,32,19,19,6))
        fill(mint,'M-30 45v-8l9 1 4 -3v9l-5 4h-5l6 -7z')
      }
      const badge = compact ? 11 : 15
      plate(badge,16,compact ? 28 : 36,52,resin)
      fill(power === 3 ? mint : gold,`M${badge+(compact ? 13 : 17)} 21h9l-7 12h7l-17 20 5 -15h-7z`)
      meter(badge+(compact ? 5 : 6),58,compact ? 4 : 5,metrics.watts,metrics.watts > metrics.limit ? '#ff5349' : mint,metrics.limit)
      // Paired insulated leads bend into a two-pin terminal block.
      stroke(ink,8,'M-62 57v12l12 12h21M-55 57v9l8 8h18')
      stroke('#ec6041',4,'M-62 57v12l12 12h21')
      stroke(cream,3,'M-55 57v9l8 8h18')
      plate(-32,68,16,19,steel,2)
      fill(ink,rect(-28,72,8,3)+rect(-28,78,8,3))
    })
    socket('chassis','CHASSIS',250,154,chassisNames[chassis],() => {
      if (chassis === 0) {
        // Open rails let the PCB show between the mount and the rotor.
        stroke(ink,15,'M-44 12l88 62M44 12l-88 62')
        stroke(paint[1],9,'M-44 12l88 62M44 12l-88 62')
        for (const y of [4,66]) plate(-54,y,108,16,paint)
      } else {
        shadow(-55,2,110,84)
        plate(-55,2,110,84,[paint,steel,resin,brass][chassis],7)
        if (chassis === 3) {
          fill(ink,repeat(16,i => rect(-47+6*i,7,3,72)))
          fill(glint,repeat(16,i => rect(-48+6*i,7,1,71)))
          fill(orange,rect(-50,20,100,6)+rect(-50,59,100,6))
        } else {
          fill(ink,repeat(7,i => rect(-49,23+6*i,10,3)+rect(39,23+6*i,10,3)))
        }
      }
      function fan() {
        fill(ink,cut(-37,6,74,75,21))
        fill(chassis === 2 ? '#579d99' : steel[2],cut(-35,8,70,70,20))
        fill(dark,cut(-32,11,64,64,18))
        const blades = chassis === 2 ? 8 : 6
        for (let i=0;i<blades;i++) {
          svg += `<g transform="rotate(${i*360/blades} 0 43)">`
          fill(chassis === 2 ? '#7fc7bb' : steel[1],'M-3 38l-11 -11v-6l7 -6h10l4 4v6L1 36z')
          fill(cream,'M-13 22l6 -6h9l2 2h-10l-7 7z')
          fill(chassis === 2 ? '#34707d' : '#676885','M-12 29l10 5 8 -11 -5 14h-5z')
          svg += '</g>'
        }
        if (chassis === 1) {
          stroke(ink,4,'M-27 21l54 44M27 21l-54 44')
          stroke(steel[0],2,'M-27 21l54 44M27 21l-54 44')
        }
        fill(ink,cut(-12,31,24,24,6))
        fill(metrics.heat > metrics.cooling ? '#f3443d' : orange,cut(-9,34,18,18,5))
        fill(glint,'M-6 39l3 -3h6v2h-5l-4 4z')
        fill(copper,'M-5 48h8l4 -4v3l-3 3h-7z')
      }
      if (chassis === 3) {
        for (const x of [-24,24]) {
          svg += `<g transform="translate(${x} 16) scale(.625)">`
          fan()
          svg += '</g>'
        }
      } else fan()
      for (const x of [-44,44]) for (const y of [12,74]) screw(x,y)
    })
    socket('card','CARD',406,154,cardNames[card],() => {
      shadow(-64,56,126,28)
      plate(-64,56,128,28,steel)
      r(-54,61,108,14,dark)
      pins(-50,card ? 49 : 62,17,6,card ? 24 : 11)
      r(-15,61,5,14,ink)
      if (!card) {
        r(-53,65,106,5,dark)
        fill('#162c386b',cut(-56,5,112,44,5))
        svg += `<path fill="none" stroke="${mint}" stroke-width="2" stroke-dasharray="6 4" d="${cut(-56,5,112,44,5)}"/>`
        fill(ink,rect(-5,14,10,29)+rect(-14,23,28,10))
        fill(cream,rect(-3,15,6,24)+rect(-12,24,24,6))
        fill(mint,'M-47 20h15v3h-15zM-47 27h10v3h-10zM32 20h15v3H32zM37 27h10v3H37z')
      } else {
        shadow(-57,4,114,53)
        plate(-57,4,114,53,[jade,violet,blue,jade,enamel[1],blue][card],4)
        fill(gold,rect(-54,10,3,36)+rect(51,10,3,36))
      }
      if (card === 1) {
        // Piano keys and a square wave.
        plate(-49,13,51,35,resin,2)
        fill(cream,repeat(7,i => rect(-45+6*i,17,5,25)))
        fill(ink,[-41,-35,-23,-17,-11].map(x => rect(x,16,4,15)).join(''))
        fill(dark,cut(6,13,41,23,2))
        stroke(mint,2,'M9 29h5V19h8v10h8V19h8v10h6')
        fill(gold,repeat(4,i => cut(8+10*i,40,7,7,2)))
      } else if (card === 2) {
        pins(-17,9,6,6,43)
        plate(-23,13,46,34,resin)
        fill(glint,'M-10 18h20v7H6v-3H-3l8 8-8 8h9v-3h4v7h-20v-4l9 -8-9 -8z')
        for (const x of [-47,29]) {
          fill(ink,repeat(3,i => rect(x,13+i*12,18,9)))
          fill(steel[2],repeat(3,i => rect(x+2,14+i*12,14,3)))
        }
      } else if (card === 3) {
        fill(dark,cut(-48,11,47,39,5))
        stroke(mint,3,'M-43 24l9 -8h19l9 8M-37 30l7 -6h11l7 6M-32 36l5 -4h5l5 4')
        fill(cream,cut(-28,39,7,7,2))
        plate(4,12,43,23,steel)
        fill(ink,repeat(5,i => rect(10+i*7,18,4,11)))
        meter(9,41,7,metrics.connectivity ?? 70,mint)
      } else if (card === 4) {
        // A bank of cooling fins and a tiny RGB test card.
        plate(-49,12,47,36,resin)
        fill(steel[1],repeat(7,i => rect(-45+i*6,16,3,27)))
        fill(ink,cut(3,12,44,36,3))
        fill('#fd564f','M9 18h10v22H9z')
        fill(mint,'M20 18h10v22H20z')
        fill('#70b1ff','M31 18h10v22H31z')
        fill(cream,'M14 35l8 -8 3 3 9 -9h-5v-3h10v10h-3v-4L25 35l-3 -3 -5 5z')
      } else if (card === 5) {
        fill(dark,cut(-48,12,36,36,7))
        fill(cream,rect(-35,16,10,28)+rect(-44,25,28,10))
        r(-32,28,4,4,resin[0])
        for (const [x,y,c] of [[7,23,gold],[31,34,orange]]) {
          fill(ink,cut(x-12,y-11,24,25,7))
          fill(c,cut(x-9,y-9,18,18,5))
          fill(cream,rect(x-5,y-6,7,3))
        }
        r(-1,43,14,3,glint)
      }
      for (const x of [-62,53]) {
        r(x,59,9,16,ink)
        r(x+2,60,5,10,card ? orange : cream)
      }
      fill(steel[2],rect(-47,78,29,2)+rect(-8,78,55,2))
    })
    return svg + '</svg>'
  }
  globalThis.BoardArt = {render}
})()

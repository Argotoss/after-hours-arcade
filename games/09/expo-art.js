/* The show floor. All coordinates, including the product pivot, are native pixels. */
;(() => {
  'use strict'

  const ink = '#20192e', shadow = '#35243c', plum = '#58334b', steel = '#756477'
  const milk = '#fff1be', gold = '#ffcb68', amber = '#e98245', mint = '#85daca'
  const shows = {
    demo:      ['#583247', '#a53847', '#d85343', '#ff884c', '#ffc065'],
    value:     ['#32414b', '#246160', '#368572', '#79b580', '#ffdc72'],
    technical: ['#303450', '#3c4774', '#53669a', '#7ea7cc', '#91f2d2'],
    niche:     ['#472952', '#752f61', '#af4772', '#f28282', '#ffca90']
  }
  // Shaded cheek, skin tone, edge facing the footlights.
  const complexions = [
    ['#b56350','#ed9d6a','#ffd79a'], ['#87433f','#c46b48','#f09c62'],
    ['#653346','#99503e','#db8252'], ['#c77958','#ffbf86','#ffe1a9']
  ]
  const haircuts = [
    ['#372238','#613247','#a44f46'], ['#6b393b','#ab5738','#e8934e'],
    ['#291e35','#41263d','#714359'], ['#444057','#65586a','#b28c87'],
    ['#382440','#613648','#97534a'], ['#63515a','#b09687','#f8d9a3'],
    ['#2b203d','#473256','#805075'], ['#743337','#b34a37','#f38040'],
    ['#483042','#6f464d','#a36652'], ['#875336','#d38042','#ffc26c']
  ]
  const suits = [
    ['#3b3453','#505078','#897a98'], ['#224052','#366575','#64a19c'],
    ['#632e44','#a1444c','#e0765c'], ['#664136','#a1603d','#ec9950'],
    ['#332d49','#4f4765','#776a7d'], ['#2b2845','#3e405a','#74647a'],
    ['#532747','#884062','#c16471'], ['#24424a','#317372','#61b297']
  ]
  const glyphs = {
    E:[31,16,16,30,16,16,31], X:[17,17,10,4,10,17,17],
    P:[30,17,17,30,16,16,16], O:[14,17,17,17,17,17,14],
    0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14],
    2:[14,17,1,6,8,16,31], 3:[30,1,1,14,1,1,30],
    4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8],
    8:[14,17,17,14,17,17,14], 9:[14,17,17,15,1,1,14]
  }

  // The host chooses each frame. Zero is also the still for a paused show.
  function draw(canvas, {spec = {}, year = spec.year || 1975, style = 'demo', rating = 3, frame = 0}) {
    if (canvas.width !== 480) canvas.width = 480
    if (canvas.height !== 240) canvas.height = 240
    if (spec.year == null) spec = {...spec,year}
    const ctx = canvas.getContext('2d')
    const silk = shows[style] || shows.demo
    const era = year < 1985 ? 0 : year < 1998 ? 1 : year < 2010 ? 2 : year < 2025 ? 3 : 4
    const accent = silk[4], cheer = rating >= 4
    let paint
    function r(x,y,w,h,c) {
      if (paint !== c) { ctx.fillStyle = c; paint = c }
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }
    function box(x,y,w,h,c,edge=ink) {
      r(x,y,w,h,edge)
      r(x+1,y+1,w-2,h-2,c)
    }
    function line(x,y,u,v,c,n=1) {
      const m = Math.max(1,Math.abs(u-x),Math.abs(v-y))
      for (let i=0;i<=m;i++) r(x+(u-x)*i/m,y+(v-y)*i/m,n,n,c)
    }
    function oval(x,y,w,h,c) {
      for (let j=-h;j<=h;j++) {
        const k = Math.round(w*Math.sqrt(1-j*j/((h+.2)*(h+.2))))
        r(x-k,y+j,2*k+1,1,c)
      }
    }
    function sign(x,y,text,color) {
      for (const ch of text) {
        glyphs[ch].forEach((bits,j) => {
          for (let i=0;i<5;i++) if (bits & (16>>i)) r(x+i*2,y+j*2,2,2,color || (j<4?milk:accent))
        })
        x += 12
      }
    }
    function spark(x,y,n,c) {
      r(x-n,y,n*2+1,1,c)
      r(x,y-n,1,n*2+1,c)
      if(n>3) r(x-1,y-1,3,3,c)
    }
    // A mirrored local grid lets both sides of the house look into the light.
    function sprite(x,y,d) {
      const p = (a,b,w,h,c) => r(x+d*a-(d<0?w-1:0),y+b,w,h,c)
      const l = (a,b,u,v,c,n=1) => {
        const left = d<0 ? n-1 : 0
        line(x+d*a-left,y+b,x+d*u-left,y+v,c,n)
      }
      const o = (a,b,w,h,c) => oval(x+d*a,y+b,w,h,c)
      const cut = (a,b,w,h,t,c) => {
        p(a,b+t,w,h-2*t,c)
        for(let i=0;i<t;i++) {
          p(a+t-i,b+i,w-2*(t-i),1,c)
          p(a+t-i,b+h-1-i,w-2*(t-i),1,c)
        }
      }
      return {p,l,o,cut}
    }

    function pennant(x) {
      const {p,l,o,cut} = sprite(x,51,1)
      // Stitched borders, pointed hems and gold bullion fringe.
      for (let i=-18;i<=18;i++) {
        const h = 66-Math.floor(Math.abs(i)*.63)
        const edge = Math.abs(i)
        p(i+3,-29,1,h+3,'#21152fa0')
        p(i,-30,1,h,edge===18?ink:edge===17?amber:edge===15?accent:edge>=12?silk[1]:silk[0])
        p(i,33-Math.floor(edge*.63),1,2,accent)
        if (i%2===0) p(i,35-Math.floor(edge*.63),1,3,amber)
      }
      p(-23,-32,47,5,ink)
      p(-22,-31,45,2,amber)
      p(-22,-31,45,1,gold)
      for (const i of [-20,20]) { o(i,-30,3,3,ink); o(i,-30,2,2,gold); p(i-1,-31,2,1,milk) }
      p(-16,-28,33,3,silk[2])
      p(-13,-25,27,2,silk[1])
      for (const a of [-1,1]) {
        p(a*9-1,-18,3,1,silk[3])
        p(a*9-1,18,3,1,silk[3])
        l(a*4,20,0,23,accent)
        l(a*4,-20,0,-23,accent)
      }
      if (style==='technical') {
        for (let i=-6;i<=6;i+=4) { p(i,-12,2,25,accent); p(-12,i,25,2,accent) }
        cut(-9,-9,19,19,2,silk[3])
        cut(-8,-8,17,17,2,ink)
        p(-5,-5,11,11,silk[2])
        p(-4,-4,9,9,silk[0])
        p(-3,-3,3,3,mint)
        p(0,0,3,3,milk)
        p(-7,6,2,1,milk)
      } else if (style==='value') {
        o(0,1,11,12,'#b55834')
        o(0,-1,11,11,gold)
        o(0,-1,9,9,amber)
        o(0,0,8,8,'#ffb74c')
        p(-7,-8,5,2,milk)
        p(-9,-6,2,3,milk)
        p(0,-8,1,16,silk[0])
        p(-3,-6,8,2,silk[0])
        p(-4,-5,2,5,silk[0])
        p(-3,-1,7,2,silk[0])
        p(3,0,2,5,silk[0])
        p(-4,4,8,2,silk[0])
      } else if (style==='niche') {
        const heart = ['...##...##...','..####.####..','.###########.','.###########.',
          '..#########..','...#######...','....#####....','.....###.....','......#......']
        heart.forEach((row,j) => {
          for(let i=0;i<row.length;i++) if(row[i]==='#') p(i*2-13,j*2-8,2,2,j<3?milk:j<6?silk[3]:silk[2])
        })
        p(-6,-6,2,3,'#ffaf92')
        spark(x+8,59,2,milk)
      } else {
        o(0,0,11,11,accent)
        o(0,0,9,9,silk[0])
        for (let i=-6;i<=6;i++) p(-4,i,11-Math.floor(Math.abs(i)*1.6),1,i<0?milk:accent)
        p(-3,-14,7,1,silk[3])
        p(-3,14,7,1,silk[3])
      }
    }

    function velvet(d) {
      const {p,l,o} = sprite(d===1?0:479,0,d)
      // Pleats run into a cord at the waist, then flare back out.
      for (let y=0;y<148;y++) {
        const w = Math.round(41+53*((y-89)/89)**2)
        p(0,y,w+4,1,ink)
        p(0,y,w+1,1,silk[1])
        for (let j=0;j<4;j++) {
          const x = Math.round(w*j/4)
          p(x,y,w*.08,1,silk[0])
          p(x+w*.1,y,w*.09,1,silk[2])
          p(x+w*.11,y,2,1,silk[3])
        }
        p(w-3,y,2,1,silk[3])
        p(w,y,1,1,amber)
      }
      for (let j=0;j<2;j++) {
        l(-1,83+4*j,42,90+3*j,ink,4)
        l(-1,83+4*j,42,90+3*j,amber,3)
        l(-1,83+4*j,42,90+3*j,gold)
      }
      o(42,91,5,5,ink)
      o(42,91,4,4,amber)
      p(40,88,4,2,gold)
      l(45,94,50,106,gold,2)
      p(47,104,8,10,amber)
      p(49,104,3,10,gold)
      // Scalloped pelmet with a hanging braid.
      for (let x=0;x<116;x++) {
        const u=(x-39)/67
        const y=Math.round(32-26*u*u)
        if(y<1) continue
        p(x,0,1,y+4,ink)
        p(x,0,1,y,silk[0])
        p(x,y-8,1,8,silk[1])
        p(x,y-4,1,3,silk[2])
        p(x,y,1,2,amber)
        p(x,y,1,1,gold)
        if (x%5===0) p(x,y+2,1,3,amber)
        const fold = Math.round(15-15*u*u)
        p(x,fold-6,1,6,silk[1])
        p(x,fold-2,1,2,silk[2])
      }
    }

    function cyclorama() {
      // Timber slats, striped sunsets, printed circuits, LEDs, then orbital rings.
      const base = ['#572d44','#392844','#2d354b','#28304a','#31264c'][era]
      r(0,0,480,240,ink)
      r(0,12,480,134,base)
      if (era===0) {
        for (let x=0;x<480;x+=14) {
          r(x,12,3,134,'#382039')
          r(x+3,12,2,134,'#723544')
          r(x+5,12,4,134,'#633141')
          r(x+9,12,1,134,'#803f46')
          r(x+11,12,2,134,'#48253d')
        }
      } else if (era===1) {
        oval(240,129,111,101,'#693758')
        oval(240,128,100,92,'#a34f62')
        for (let j=0;j<13;j++) r(120,49+8*j,240,1+Math.floor(j/3),'#452b50')
        for (let j=0;j<5;j++) {
          line(125,77+j*14,183,43+j*14,'#97566f')
          line(355,77+j*14,297,43+j*14,'#97566f')
        }
      } else if (era===2) {
        for (const d of [-1,1]) {
          for (let j=0;j<12;j++) {
            const x=240+d*(62+j%4*10), y=33+j*9
            line(240+115*d,y,x,y,'#48566a',2)
            line(x,y,x-13*d,y+13,'#48566a',2)
            oval(x-13*d,y+13,3,3,'#596476')
            r(x-13*d-1,y+12,3,3,'#29394d')
          }
        }
      } else if (era===3) {
        for (let i=0;i<60;i++) {
          const x=120+i*4
          const top=117-Math.round(26*Math.sin(i*.38)+17*Math.cos(i*.8))
          for (let j=0;j<20;j++) r(x,27+j*6,2,3,27+j*6<top?'#383952':'#416177')
        }
      } else {
        for (const radius of [129,124,109,91,88,67]) {
          for (let y=0;y<radius;y++) {
            const dx=Math.round(Math.sqrt(radius*radius-y*y))
            for (const d of [-1,1]) r(240+d*dx,148-y,2,1,radius%2?'#805385':'#557596')
          }
        }
        for (const [x,y] of [[145,80],[324,69],[157,128],[339,109]]) {
          oval(x,y,5,5,'#694569')
          oval(x,y,3,3,'#9190ac')
          r(x-1,y-2,2,2,mint)
        }
      }
      oval(240,137,156,117,'#f089711b')
      oval(240,141,127,99,cheer?'#ffc76934':'#ffc76918')
      r(0,12,480,3,shadow)
      r(0,15,480,1,steel)
      r(0,141,480,6,ink)
      r(0,143,480,1,era<2?amber:mint)
    }

    function gantry(d) {
      const {p,l,o,cut} = sprite(d===1?0:479,0,d)
      p(105,12,17,133,ink)
      p(107,14,13,127,shadow)
      for (let j=0;j<9;j++) {
        const y=25+13*j
        if (era===0) {
          o(113,y+3,5,5,ink)
          o(113,y+3,3,3,'#a15143')
          o(113,y+2,2,2,(j+frame)%4===0?milk:gold)
        } else {
          l(107,y,118,y+10,steel,2)
          l(118,y,107,y+10,'#4e475f',2)
          p(112,y+4,3,3,(j+frame)%4===0?milk:accent)
        }
      }
      for (const x of [105,119]) {
        p(x,20,3,123,era===0?'#87414a':steel)
        p(x+1,20,1,123,era===0?amber:'#ae99a2')
      }

      // Two barn-door spots, with cut beams and a brighter pencil of light.
      const sweep = [0,4,7,5,0,-4,-7,-5][frame]
      const light = rating<3?'#a1ceec25':style==='technical'?'#9fefdf3c':'#ffca6a44'
      for (let i=0;i<122;i++) {
        const t=i/121, x=118+t*(23+sweep), y=i+25
        p(x-6*t,y,24+t*173,1,light)
        p(x+3,y,13+t*115,1,'#ffef9c13')
        p(x+7,y,3+t*21,1,'#fff2b214')
        p(152-t*50,y,6+t*83,1,'#ffebaa15')
      }
      p(108,0,6,15,ink)
      p(109,0,2,8,steel)
      for (let j=0;j<18;j++) {
        const x=97+Math.round(j*.86)
        p(x,4+j,26,1,ink)
        p(x+3,4+j,19,1,j%5===0?shadow:'#544657')
        p(x+6,4+j,4,1,steel)
      }
      o(110,13,5,5,ink)
      o(110,13,3,3,steel)
      p(109,12,2,2,milk)
      cut(109,19,34,10,3,ink)
      p(113,21,26,2,steel)
      p(115,24,24,4,amber)
      p(117,24,20,3,accent)
      p(119,25,16,2,milk)
      l(111,22,107,30,ink,3)
      l(139,22,146,25,ink,3)
      o(127,27,16,5,'#ffda752b')
      o(127,26,10,3,'#fff7ac53')
    }

    function marquee() {
      const {cut} = sprite(0,0,1)
      for (const d of [1,-1]) {
        const {p} = sprite(d===1?0:479,0,d)
        for (let i=0;i<20;i++) {
          const j=9-Math.abs(9-i)
          p(139+j,5+i,31-j,1,ink)
          p(141+j,6+i,28-j,1,i<3?silk[3]:i>16?silk[1]:silk[2])
        }
      }
      cut(160,-4,160,39,7,ink)
      cut(162,-3,156,36,6,'#a75238')
      cut(163,-3,154,34,6,gold)
      cut(165,-3,150,32,5,ink)
      cut(167,0,146,27,4,silk[0])
      r(169,2,142,1,silk[2])
      r(169,25,142,1,silk[1])
      for (const x of [174,303]) for (let j=0;j<3;j++) {
        oval(x,8+j*7,2,2,amber)
        r(x-1,7+j*7,3,2,(j+frame)%4===1?gold:milk)
      }
      sign(185,11,'EXPO',ink)
      sign(249,11,String(year),ink)
      sign(185,9,'EXPO')
      sign(249,9,String(year))
      // The striped setting sun from the workshop's coffee mug.
      for (let i=0;i<6;i++) {
        const w = [3,5,6,6,7,7][i]
        r(240-w,9+i,w*2,1,i<3?gold:amber)
      }
      r(233,16,14,2,'#ff7b3d')
      r(235,19,10,1,'#ff6339')
      r(237,21,6,1,'#ff6339')
    }

    function stage() {
      cyclorama()
      for (const d of [-1,1]) {
        velvet(d)
        pennant(240-158*d)
        gantry(d)
      }
      marquee()
      for (let i=0;i<62;i++) {
        const x=121+(i*127+13)%238, y=33+(i*41+8)%107
        r(x,y,1,1,(i+frame)%9===3?'#ffe9b398':'#ffce7540')
      }
      for (let i=0;i<6;i++) {
        const y=147+i*9
        r(0,y,480,9,['#78404a','#994d43','#b35c43','#c57048','#995044','#683447'][i])
        r(0,y,480,1,'#e48654')
        r(0,y+8,480,1,'#5d3340')
        for(let j=0;j<20;j++) r(54+(j*83+21*i)%360,y+2+j%5,7+3*(j%6),1,'#ffb56650')
      }
      r(0,201,480,39,ink)
      for (let j=-7;j<=7;j++) line(240+j*24,147,240+j*42,200,'#582b3e')
      oval(240,150,129,8,'#ffdf9138')
      oval(240,151,108,5,'#ffdf9138')
      oval(240,184,151,23,shadow)
      for (const [y,c] of [[192,ink],[190,silk[1]],[185,accent],[183,silk[0]],[180,ink],[178,amber],[176,milk],[175,'#efaa64']]) oval(240,y,139,20,c)
      for (let i=-10;i<=10;i++) {
        const x=240+Math.round(134*Math.sin(i*.108))
        const y=188+Math.round(19*Math.cos(i*.108))
        r(x-3,y-2,7,5,ink)
        r(x-2,y-1,5,3,silk[3])
        r(x-1,y-1,3,2,(Math.abs(i)+8-frame)%4===0?milk:accent)
      }
      oval(240,175,125,17,'#ffcf7e')
      oval(240,174,121,15,'#ffbb6c')
      const w = spec.type==='wearable'?68:spec.type==='phone'?83:106
      oval(240,178,w+8,13,'#b76043')
      oval(240,179,w,10,'#693346')
      if (spec.type==='neural') {
        oval(240,181,58,8,'#b76043')
        for (const x of [161,323]) oval(x,183,25,5,shadow)
      } else if (spec.type==='console') {
        oval(spec.year<1988?185:spec.year<2000?240:288,184,52,5,shadow)
      } else if (spec.type==='pc' || !spec.type) {
        oval(219,183,87,5,shadow)
        oval(329,183,16,4,shadow)
      } else oval(240,183,w-5,5,shadow)
    }

    function spectator(x,y,id,d,role) {
      const {p,l,o,cut} = sprite(x,y,d)
      const [dark,skin,lit] = complexions[id%4]
      const [shade,hair,gloss] = haircuts[id]
      const [lapel,coat,seam] = suits[id%8]
      const judge = role==='judge', press = role==='press'
      const amused = cheer || (rating===3 && id%3===1)
      const blink = frame!==0 && (frame+id+(d<0?3:0))%8===0
      const asleep = rating===1 && id===3 && !press
      const shocked = (rating===5 && id%3===0) || (style==='value' && id===1)

      // Jackets, collars and little enamel badges.
      cut(-19,13,38,33,7,ink)
      cut(-17,15,34,29,6,lapel)
      cut(-12,15,28,28,5,coat)
      p(13,20,3,17,seam)
      l(-16,21,-11,16,seam,2)
      l(-13,26,-13,37,lapel,2)
      p(-6,11,14,9,dark)
      for (let i=0;i<8;i++) {
        p(-7+i,16+i,17-2*i,1,milk)
        p(-10+i,16+i,3,1,lapel)
        p(11-i,16+i,3,1,lapel)
      }
      p(0,20,4,3,shadow)
      p(1,21,2,9,id%2?amber:plum)
      if (press) {
        l(-8,17,0,31,gold)
        l(9,17,4,31,gold)
        cut(-4,28,13,10,1,ink)
        p(-3,29,11,8,milk)
        p(-3,29,11,2,'#d7483c')
        p(-1,32,3,4,steel)
        p(3,32,4,1,plum)
        p(3,34,3,1,plum)
      }
      if (judge) {
        p(-11,21,6,10,plum)
        p(-10,23,4,7,amber)
        o(-8,22,4,4,ink)
        o(-8,22,3,3,gold)
        p(-9,21,3,3,amber)
        p(-9,20,2,1,milk)
      }

      // Individual silhouettes are readable even behind the next row.
      if (id===6 || id===7) {
        o(-10,2,9,16,ink)
        o(-10,2,7,14,shade)
        p(-15,0,3,11,hair)
        if (id===6) {
          o(-11,-13,8,7,ink)
          o(-11,-13,6,6,hair)
          p(-15,-17,6,2,gloss)
          l(-17,-9,-9,-14,gold,2)
          p(-18,-10,3,3,milk)
        }
      }
      cut(-14,-14,27,28,7,ink)
      cut(-12,-12,24,24,6,shade)
      cut(-9,-9,23,24,6,ink)
      cut(-8,-8,21,21,5,dark)
      cut(-5,-8,18,20,4,skin)
      p(0,11,9,2,skin)
      p(12,-4,1,7,lit)
      p(12,2,3,5,ink)
      p(11,2,3,4,skin)
      p(12,2,2,2,lit)
      p(11,6,2,1,dark)
      p(9,10,2,1,lit)
      p(4,12,4,1,lit)
      cut(-12,1,7,8,2,ink)
      cut(-11,2,6,6,2,skin)
      p(-10,4,3,2,dark)
      p(-6,6,4,2,dark)
      if (id===6 || id===7) p(-10,8,3,3,gold)

      cut(-13,-14,25,11,4,shade)
      cut(-11,-14,22,9,3,hair)
      p(-7,-14,13,2,gloss)
      p(6,-12,4,2,gloss)
      p(-11,-8,5,9,shade)
      p(-11,-8,3,6,hair)
      if (id===0 || id===2 || id===7) {
        for (const [a,b,size] of [[-12,-6,5],[-10,-11,6],[-4,-14,6],[3,-14,5],[9,-11,5]]) {
          o(a,b,size,size,ink)
          o(a,b,size-1,size-1,shade)
          o(a+1,b-1,size-2,size-2,hair)
          p(a,b-size+1,3,1,gloss)
        }
        p(-7,-9,8,5,hair)
        p(1,-9,4,3,hair)
        p(-7,-7,2,7,shade)
      } else if (id===5) {
        cut(-4,-12,16,9,3,skin)
        p(0,-12,8,2,lit)
        p(-8,-10,5,6,hair)
        l(9,-10,12,-7,gloss,2)
        p(-8,-3,3,5,hair)
        p(2,-7,6,1,dark)
      } else {
        for (let j=0;j<6;j++) p(-8+j*2,-4-j,6,3,hair)
        l(-8,-5,2,-10,gloss)
        p(8,-9,5,4,shade)
        p(8,-9,4,2,hair)
      }
      if (id===8 || (id===1 && era===0)) {
        cut(-15,-20,26,12,4,ink)
        cut(-13,-18,22,9,3,'#9b694c')
        p(-13,-12,23,3,plum)
        p(1,-17,7,6,milk)
        p(3,-16,3,1,plum)
        p(3,-14,2,1,plum)
        cut(-17,-10,34,5,2,ink)
        p(-15,-9,30,2,'#d99a60')
        p(6,-9,9,1,gold)
      }

      // The panel squints, smiles and occasionally loses its composure.
      for (const a of [-3,7]) {
        const lift = rating===2 && a>0 ? 2 : shocked?1:0
        p(a-1,-3-lift,4,1,shade)
        if (rating===1) p(a<0?a+2:a-1,-2,2,1,shade)
        if (blink || asleep) p(a,2,4,1,ink)
        else if (amused && (id===2 || id===7)) {
          p(a,1,4,1,ink)
          p(a-1,2,1,1,ink)
          p(a+4,2,1,1,ink)
        } else {
          p(a,0,4,4,milk)
          p(a+1,0,3,4,ink)
          p(a+1,0,1,1,milk)
          if (rating<3) p(a,0,4,1,dark)
        }
      }
      if (id===3 || id===6 || (style==='technical' && id===0)) {
        p(-8,-1,21,1,ink)
        for (const a of [-5,5]) {
          p(a,0,1,5,ink)
          p(a+7,0,1,5,ink)
          p(a+1,5,6,1,ink)
          p(a+1,0,1,2,mint)
          p(a+2,0,1,1,milk)
        }
      }
      if (shocked || asleep) {
        cut(2,7,5,5,1,ink)
        p(3,10,3,1,'#e57964')
      } else if (amused) {
        p(0,7,10,2,ink)
        p(1,9,8,2,ink)
        p(2,11,5,1,ink)
        p(1,7,8,2,milk)
        p(3,10,4,1,'#ff8366')
      } else {
        p(2,8,7,1,ink)
        if (rating<3) { p(1,9,2,1,ink); p(8,9,2,1,ink) }
      }
      if (id===5) {
        p(-1,6,6,2,hair)
        p(6,6,5,2,hair)
        p(-3,7,4,2,gloss)
        p(9,7,3,2,gloss)
        p(2,9,6,1,ink)
      }
      if (asleep) {
        const up = frame%4
        for (const [a,b,w] of [[9,-17,4],[16,-24,6]]) {
          p(a,b-up,w,1,milk)
          l(a+w-1,b-up,a,b+w-up-1,milk)
          p(a,b+w-up-1,w,1,milk)
        }
      }
      if (rating<=2 && id===7) {
        p(-5,-4,1,3,mint)
        p(-6,-2,3,4,mint)
        p(-5,-1,1,2,milk)
      }
    }

    function flash(x,y,n) {
      oval(x,y,n+3,n+3,'#ffdea924')
      oval(x,y,n-2,n-2,'#fff3d545')
      const m = Math.floor(n*.53)
      line(x-m,y-m,x+m,y+m,milk)
      line(x+m,y-m,x-m,y+m,milk)
      spark(x,y,n,'#fffcdd')
      spark(x,y,Math.round(n/2),'#ffffff')
    }

    function tvCrew() {
      const v = era<2 ? '#796471' : '#41445a'
      // The old tube camera needs a second handle and an outboard tape pack.
      spectator(11,151,4,1,'press')
      oval(5,150,8,11,ink)
      oval(5,150,6,9,steel)
      oval(6,150,4,8,shadow)
      r(3,146,3,7,v)
      line(4,140,8,134,ink,3)
      r(7,133,10,3,ink)
      line(3,160,1,174,ink,2)
      for (const end of [17,47,76]) {
        line(46,166,end,222,ink,5)
        line(47,166,end+1,222,steel,2)
        line(48,166,end+2,222,'#b39080')
      }
      box(36,161,23,11,steel)
      r(37,167,21,3,shadow)
      oval(47,166,5,5,ink)
      oval(47,166,3,3,v)
      r(46,164,2,2,milk)
      line(45,167,11,183,ink,4)
      line(45,167,11,183,steel)
      box(18,144,14,9,steel)
      box(16,142,7,13,shadow)
      r(17,143,2,11,v)
      box(31,130,24,12,v)
      r(35,134,16,5,ink)
      box(26,137,37,27,v)
      r(28,139,32,2,'#b59789')
      r(28,157,32,5,shadow)
      for (let i=0;i<5;i++) r(30+3*i,144,2,7,ink)
      r(29,154,15,2,amber)
      box(46,143,11,12,ink)
      for (let i=0;i<3;i++) r(48,145+3*i,5+i,1,i===2?mint:steel)
      box(55,131,8,6,ink)
      r(56,132,6,3,frame===5?'#ad4241':'#ff5849')
      r(57,132,3,1,milk)
      if (era===0) {
        box(21,155,13,10,plum)
        r(22,156,10,2,steel)
        r(23,160,7,2,ink)
        for (let j=0;j<20;j++) r(21+j,163+Math.sin(j*Math.PI/19)*10,2,2,ink)
      } else {
        box(31,121,22,17,steel)
        box(33,123,18,12,'#23304c')
        r(35,125,13,1,mint)
        r(39,128,6,4,accent)
        r(37,132,10,1,amber)
        r(47,127,2,2,'#ff6251')
      }
      box(59,139,15,21,ink)
      for (let x=60;x<=70;x+=3) r(x,141,2,17,steel)
      for (const [x,w,h,c] of [[74,10,14,ink],[77,9,13,v],[79,8,12,ink],
        [79,6,10,'#46617a'],[80,5,9,'#27263f'],[81,3,6,'#35566b']]) oval(x,149,w,h,c)
      r(78,141,3,3,'#9bddd7')
      r(82,151,2,4,mint)
      r(82,144,2,1,milk)
      line(1,182,28,173,ink,10)
      line(3,183,29,174,v,6)
      box(25,172,10,11,'#cc7a57')
      r(26,173,8,3,'#ffb56e')
      r(28,179,6,1,'#9e5345')
    }

    function microphone(x,y,d,color) {
      const {p,l,o,cut} = sprite(x,y,d)
      l(-9,24,0,2,ink,5)
      l(-8,24,1,4,steel,2)
      cut(-9,6,14,10,2,ink)
      p(-8,7,12,8,color)
      p(-6,8,8,1,milk)
      p(-5,10,2,3,milk)
      p(-2,10,4,3,milk)
      o(1,0,7,7,ink)
      o(1,0,5,6,shadow)
      o(2,-2,4,3,steel)
      p(-1,-4,5,1,'#c7aaa0')
      p(-3,2,9,1,ink)
      cut(-13,19,12,9,2,ink)
      cut(-12,20,10,7,2,'#d7845e')
      p(-10,20,7,2,'#ffbb7a')
      p(-8,24,5,1,'#ad584b')
    }

    function pressCamera(x,y) {
      const chrome = era<2 ? '#c29c7b' : steel
      box(x-4,y-15,7,12,shadow)
      box(x-10,y-21,19,10,ink)
      r(x-8,y-19,15,6,chrome)
      r(x-7,y-18,13,3,milk)
      box(x-16,y-8,34,21,ink)
      r(x-15,y-7,31,4,chrome)
      r(x-15,y-3,31,14,shadow)
      r(x+9,y-9,6,2,ink)
      r(x+9,y-6,5,2,'#de5342')
      for (const [rad,c] of [[10,ink],[9,chrome],[8,ink],[6,'#486579'],[4,ink]]) oval(x-2,y+2,rad,rad,c)
      r(x-6,y-3,4,2,mint)
      r(x-6,y-3,2,2,milk)
      r(x,y+5,2,2,'#6186a0')
      for (const dx of [-16,11]) {
        box(x+dx,y+2,9,11,'#c47455')
        for(let i=0;i<3;i++) r(x+dx+1,y+3+i*3,6,2,'#efa56e')
      }
      if (cheer && (frame===0 || frame===5)) flash(x,y-16,rating===5?16:10)
    }

    function panel() {
      spectator(451,186,5,-1,'judge')
      spectator(400,187,6,-1,'judge')
      // The score paddle is held higher on a great night.
      const y = 169-(rating-3)*2-(cheer && frame===2?2:0)
      box(361,y+19,5,210-y-19,'#b06747')
      box(351,y,25,26,ink)
      box(352,y+1,23,24,cheer?gold:steel)
      box(354,y+3,19,20,milk)
      sign(359,y+6,String(rating),rating<3?'#ac3d39':ink)
      line(385,209,366,199,ink,9)
      line(385,209,366,199,'#883e5a',6)
      box(358,196,12,10,'#c47255')
      for (let i=0;i<3;i++) r(359,197+i*3,8,2,'#eea076')
      if (rating===5) spark(376,y+1,4,milk)
      // The critic scratches his chin or gives a thumbs-up.
      const {p,cut} = sprite(432,200,-1)
      cut(-9,-2,13,14,3,ink)
      cut(-8,-1,11,11,2,'#bd684a')
      for (let j=0;j<3;j++) p(-4,j*3,7,2,'#e99862')
      cut(-8,-8,6,11,2,ink)
      cut(-7,-7,4,9,1,'#e99862')
      if (!cheer) {
        p(-13,-6,9,4,ink)
        p(-12,-5,9,2,'#e99862')
      }
      box(349,208,135,31,shadow)
      r(350,209,130,6,'#c97a4e')
      r(350,209,130,1,'#ffb661')
      r(350,214,130,1,'#f29758')
      r(350,216,130,2,'#793b42')
      for (let x=354;x<480;x+=6) r(x,218,2,19,plum)
      // Table microphone, pencil, water, folded judging sheets.
      r(381,210,29,3,milk)
      r(380,212,27,1,'#cd895e')
      line(397,211,411,209,'#773d41',2)
      line(397,211,409,209,gold)
      oval(418,211,8,2,ink)
      line(416,210,419,199,ink,3)
      line(419,199,414,193,ink,3)
      line(417,209,420,199,steel)
      line(419,198,414,193,steel)
      oval(414,193,4,4,ink)
      r(412,191,4,2,steel)
      r(414,191,2,1,milk)
      box(462,200,11,13,'#738e99')
      r(463,201,9,4,'#42354e')
      r(463,205,9,1,mint)
      r(464,201,2,9,milk)
      r(463,211,9,1,'#b5cec1')
    }

    function celebration() {
      // The loops of paper pass behind the press row, away from the product.
      const colors = [gold,mint,'#ff8369',milk,'#ff9bb5']
      for (let i=0;i<(rating===5?44:19);i++) {
        const t=(frame+i*3)%8, turn=[0,2,3,2,0,-2,-3,-2][t]
        const side=5+(i*43+11)%118+turn
        const x=i%2 ? 479-side : side
        const y=(i*67+11+frame*16)%128
        if (side>69 && side<95 && y>36 && y<63) continue
        const color=colors[i%5]
        if (t===3 || t===7) r(x,y,1,4,color)
        else if (t%2) r(x,y,4,2,color)
        else {
          r(x,y,2,3,color)
          r(x+(t<4?1:-1),y+2,2,2,color)
          r(x,y,1,1,milk)
        }
      }
      if (rating===5) for (const d of [-1,1]) {
        const {p} = sprite(d===1?10:469,32,d)
        for(let i=0;i<36;i++) {
          const a=(i+frame*2)*Math.PI/8
          p(Math.sin(a)*5+i*.38,i,3,1,Math.cos(a)<0?'#d56848':gold)
        }
      }
    }

    function fan() {
      const y = 86+[0,-2,-4,-3,0,2,3,2][frame]
      const {p,l,cut} = sprite(54,y,1)
      l(-9,42,-3,12,ink,10)
      l(-8,42,-2,12,'#517586',7)
      l(-3,41,2,12,'#8eada8',2)
      cut(-6,11,13,6,2,ink)
      p(-5,12,11,3,milk)
      cut(-7,-3,14,16,3,ink)
      cut(-6,-2,12,13,2,'#d98257')
      p(-4,1,9,3,'#985049')
      if (style==='niche') {
        p(-2,-18,4,24,ink)
        p(-1,-18,2,24,amber)
        for (let i=0;i<6;i++) {
          const w=[7,9,8,6,4,2][i]
          p(-w,i*2-21,w*2,2,i<3?'#ff8b89':'#dd455f')
        }
        p(-1,-21,2,2,silk[1])
        p(-6,-19,3,2,milk)
      } else {
        for(const d of [-1,1]) {
          l(d*2-2,-2,d*6-2,-13,ink,5)
          l(d*2-1,-2,d*6-1,-12,'#ffbd7d',3)
        }
      }
      for(let j=0;j<2;j++) p(-4,1+j*4,7,3,'#f8aa68')
      p(2,2,4,6,'#ffd28d')
    }

    function pressPit() {
      for (const [x,y,id,d] of [[4,119,1,1],[36,109,0,1],[72,120,2,1],[105,108,3,1],
        [477,114,2,-1],[445,105,8,-1],[410,119,1,-1],[375,105,0,-1]]) {
        const bounce = cheer && (frame+id)%4===2 ? 2 : 0
        spectator(x,y-bounce,id,d)
      }
      if (cheer) fan()
      tvCrew()
      spectator(101,157,7,1,'press')
      line(110,191,110,178,ink,10)
      line(110,191,110,178,'#468985',7)
      microphone(120,155,1,'#b74341')
      spectator(371,146,9,-1,'press')
      spectator(406,146,3,-1,'press')
      spectator(456,145,1,-1,'press')
      microphone(358,147,-1,'#327578')
      pressCamera(443,149)
      panel()
      spectator(16,199,8,1,'press')
      box(33,195,26,31,ink)
      r(35,196,22,27,'#ebc48b')
      r(36,197,19,24,milk)
      for (let x=36;x<56;x+=4) r(x,194,2,5,steel)
      for (let i=0;i<5;i++) r(38,201+i*4,11+i%3*2,1,'#97746a')
      const tip = 44+frame%4*2
      line(tip,211,tip+16,195,ink,4)
      line(tip+1,211,tip+16,196,amber,2)
      box(54,205,10,9,'#ed9964')
      r(56,206,7,2,'#ffbb7a')
      r(55,210,5,1,'#b65b48')
    }

    // Faces give way to backlit heads and raised hands in the front row.
    function head(x,y,w,id) {
      const {p,l,o,cut} = sprite(x,y,x<240?1:-1)
      const fill = ['#38243d','#563143','#332742','#473044','#39263c'][id]
      const rim = ['#92504a','#b5634c','#725066','#9b5651','#885049'][id]
      const glint = id===2?'#aa7278':'#e98c53'
      cut(-w-1,0,w*2+3,42,Math.round(w*.55),ink)
      cut(-w+1,2,w*2-1,39,Math.round(w*.51),fill)
      cut(-w-1,18,6,9,2,ink)
      cut(w-4,17,7,10,3,ink)
      p(w,19,2,5,rim)
      p(-w+5,18,w*2-10,23,ink)
      p(-w+2,12,w*2-4,10,fill)
      p(-8,2,16,2,rim)
      l(8,3,w-2,10,rim,2)
      p(w-3,10,3,8,rim)
      p(4,2,5,1,glint)
      if (id===0) {
        o(-9,0,9,8,ink)
        o(-9,0,7,6,fill)
        p(-13,-6,8,2,rim)
        p(-12,5,11,2,'#ac4349')
        p(-8,5,3,1,amber)
      } else if (id===1) {
        for(let i=0;i<5;i++) {
          const a=-w+4+7*i, b=[8,3,2,4,8][i]
          o(a,b,6,6,ink)
          o(a,b+1,5,5,fill)
          p(a-1,b-4,5,1,rim)
        }
      } else if (id===2) {
        cut(-w-4,10,w*2+10,8,3,ink)
        p(-w-1,11,w*2+4,3,rim)
        p(0,11,w,1,glint)
        p(-w+3,6,w*2-6,4,ink)
      } else {
        for (let j=-2;j<3;j++) {
          const b=7+Math.abs(j)
          l(j*5,b,j*5-2,b+6,ink,2)
          p(j*5+1,b,2,2,rim)
        }
        if (id===3) {
          p(-w,14,w*2,4,'#203044')
          p(-w,14,w*2,1,'#61838a')
          p(4,14,7,3,'#509487')
        }
      }
    }

    function viewfinder(x,y,phone) {
      const {p,l,cut} = sprite(x,y,1)
      const w=phone?11:20, h=phone?36:24
      l(-23,37,-w,11,ink,9)
      l(-22,38,-w+1,13,plum,6)
      l(w,11,16,36,ink,11)
      l(w+1,13,17,38,plum,7)
      if (!phone) {
        cut(-10,-5,18,9,2,ink)
        p(-8,-3,14,4,steel)
        p(-4,-2,7,2,ink)
        p(11,-3,6,3,ink)
      }
      cut(-w,0,w*2+1,h,3,ink)
      cut(-w+2,2,w*2-3,h-4,2,'#574960')
      p(-w+4,2,w*2-8,1,'#b28275')
      if (era<2 && !phone) {
        p(-17,4,35,3,'#b1937d')
        p(-15,8,31,13,ink)
        p(-2,11,9,7,'#ad7960')
        p(0,12,5,5,plum)
        p(-9,5,5,2,milk)
        p(11,5,3,2,'#f87c45')
      } else {
        // A tiny live picture, including the same amber turntable.
        const a=phone?-8:-14, b=phone?5:6, sw=phone?17:24, sh=phone?26:14
        p(a-1,b-1,sw+2,sh+2,ink)
        p(a,b,sw,sh,'#355078')
        p(a,b,2,sh,silk[2])
        p(a+sw-2,b,2,sh,silk[2])
        p(a+2,b+sh-4,sw-4,2,gold)
        p(a+3,b+sh-3,sw-6,2,silk[1])
        const center=b+sh-11
        const shell=['#fff1be','#ff8154','#68b8ad','#a4bc78','#b68cc9','#726d7a'][spec.color] || milk
        if (spec.type==='phone' || spec.type==='wearable') {
          p(-2,center-1,5,8,shell)
          p(-1,center,3,5,ink)
          p(0,center+1,2,2,mint)
        } else if (spec.type==='console') {
          p(-2,center+1,5,5,ink)
          p(-5,center+4,10,3,shell)
          p(-4,center+5,4,1,ink)
        } else if (spec.type==='neural') {
          p(-4,center,8,1,shell)
          p(-5,center+1,1,5,shell)
          p(4,center+1,1,5,shell)
          p(-6,center+3,12,4,shell)
          p(-4,center+4,8,2,ink)
        } else {
          p(-5,center,10,7,shell)
          p(-4,center+1,7,5,'#272441')
          p(-3,center+3,4,1,mint)
        }
        p(a+2,b+1,2,2,'#ff4245')
        if(phone) p(-2,32,5,1,milk)
        else for(let j=0;j<3;j++) p(13,6+5*j,3,2,j?ink:amber)
      }
      for (const d of [-1,1]) {
        const {p,cut} = sprite(x+d*w,y+9,-d)
        cut(-6,-3,10,19,3,ink)
        cut(-5,-1,8,15,2,'#9b4e47')
        for (let j=0;j<3;j++) p(-4,4*j,7,3,'#d57c54')
        p(-2,0,5,1,'#ffc075')
        cut(1,7,6,9,2,ink)
        p(2,8,4,6,'#eb975f')
      }
      if (!phone && rating>=4 && (frame===3 || (rating===5 && frame===0))) flash(x,y-4,10)
    }

    function frontRow() {
      for(let i=0;i<17;i++) oval(i*30,239-i%4*3,21,19,ink)
      for(const row of [[7,218,16,3],[53,221,17,1],[87,203,19,0],[152,213,18,3],
        [190,222,21,2],[235,216,20,4],[279,220,17,1],[339,217,18,0],
        [379,221,19,4],[424,224,19,1],[468,219,23,2]]) head(...row)
      viewfinder(130,204,false)
      if (era>=3) viewfinder(312,197,true)
      else if (cheer) {
        // Two palms come together on the upbeat.
        const apart = [5,3,0,3,6,4,1,3][frame]
        for (const d of [-1,1]) {
          const {p,l,cut} = sprite(311+d*apart,204,-d)
          l(-11,34,-5,18,ink,10)
          l(-10,34,-4,18,plum,7)
          cut(-9,5,10,23,3,ink)
          cut(-8,6,8,19,2,'#b4614b')
          for(let j=0;j<3;j++) {
            const a=-8+j*3
            l(a,9,a+1,j===1?0:3,ink,3)
            l(a+1,9,a+2,j===1?1:4,'#ef9868',2)
          }
          p(-3,12,4,9,'#e0855a')
        }
      } else head(306,212,17,2)
      head(27,234,24,4)
      head(115,231,20,1)
      head(212,234,22,3)
      head(360,231,19,2)
      head(446,235,20,0)
    }

    ctx.save()
    try {
      stage()
      if (cheer) celebration()
      pressPit()
      // Keep [132,348) × [38,186) unobstructed, including during flash frames.
      ctx.save()
      try {
        ctx.translate(240,186)
        globalThis.drawHardware(ctx,{...spec,frame})
      } finally { ctx.restore() }
      frontRow()
    } finally { ctx.restore() }
  }
  globalThis.ExpoArt = {draw}
})();

/* After Hours • 1000 × 560. Keep the scenery in one shared SVG for the contact sheet. */
const NightSets = (() => {
  const ink = '#201528', brass = '#da854c', cream = '#ffe4a0'
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('')
  const paint = id => 'url(#ns-'+id+')'
  const use = (id, attrs='') => '<use href="#ns-'+id+'" '+attrs+'/>'
  const def = (id, body) => '<g id="ns-'+id+'">'+body+'</g>'
  const group = (body, t) => '<g transform="'+t+'">'+body+'</g>'
  const twin = body => body+group(body,'translate(1000 0) scale(-1 1)')
  const box = (x,y,w,h,c,r=0) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
  const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const path = (d,c,line='none',w=3) => '<path d="'+d+'" fill="'+c+'" stroke="'+line+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
  const pen = (d,c=ink,w=3) => path(d,'none',c,w)
  const grad = (id,colors,across=false) => '<linearGradient id="ns-'+id+'" x2="'+(across?1:0)+'" y2="'+(across?0:1)+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
  const glow = (id,c) => '<radialGradient id="ns-'+id+'"><stop stop-color="'+c+'" stop-opacity=".7"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>'
  const place = (id,x,y,s=1) => use(id,'transform="translate('+x+' '+y+') scale('+s+')"')
  const star = (x,y,s) => place('spark',x,y,s)

  // The same stepped tower is visible through the suite window and from the pool.
  function tower() {
    return pen('M0 50V-17',ink,4)+dot(0,-17,4,'#ff738b')+
      path('M-42 230V66H-31V45H-18V26H-10V13L0 0L10 13V26H18V45H31V66H42V230Z','#312658',ink,4)+
      path('M0 4L9 16V28H17V47H30V68H40V230H0Z','#201c40')+
      pen('M-42 67H42 M-30 47H30 M-17 28H17 M-6 13H6','#f35e9c',5)+
      pen('M-41 66H41 M-29 46H29 M-16 27H16','#ffcb92',2)+
      pen('M-31 80V188 M-23 80V188 M-15 80V188','#9670b7',3)+
      repeat(12,i=>box(6,79+10*i,i%3===0?18:27,4,i%4===0?'#b46f9c':'#574674'))+
      pen('M-5 38V176 M4 38V68','#65e8f4',3)
  }

  function skyline() {
    const distant = repeat(29,i=>{
      const x=i*36-14, y=146+(i*59)%79
      return path('M'+x+' 311V'+y+'h8v-9h16v9h15V311Z','#694373')+
        pen('M'+x+' '+y+'h36m-26 8h20','#ed8594',2)
    })
    const near = repeat(17,i=>{
      const x=i*62-11, y=178+(i*37)%72
      // Combine lit windows by color so even a full skyline takes few SVG nodes.
      const panes = ['','','']
      for (let row=0; row<8; row++) {
        for (let col=0; col<4; col++) {
          const light = (row*17+col*13+row*col+i*5)%9
          if (light<6) panes[light%3]+='M'+(x+14+col*12)+' '+(y+10+row*11)+'h7v4h-7Z'
        }
      }
      return box(x,y,63,330-y,i%2?'#272044':'#1f1b3d')+box(x,y,8,330-y,'#403767')+
        box(x+8,y,54,3,'#a96593')+panes.map((d,k)=>path(d,['#fca376','#9987d0','#504776'][k])).join('')
    })
    return distant+near+path('M0 288L54 289V270H85V274H105V291H220V277H292V305H696V276H754V288H901V265H972V286H1000V337H0Z','#171733')
  }

  function luggage() {
    return pen('M102 351V273Q102 263 114 263H161Q173 263 173 273V351',ink,14)+
      pen('M102 343V279 M173 343V279',cream,5)+pen('M114 261H161','#b55343',4)+
      path('M34 347L57 323Q63 317 78 317H234Q249 317 249 335V509L226 536H34Z','#57203b',ink,5)+
      path('M38 344L61 323H238L222 344Z','#ed925a')+
      box(31,335,198,206,ink,18)+box(37,341,186,194,paint('leather'),13)+
      pen('M43 387H220 M43 392H220',ink,3)+pen('M45 380H217','#ffa361',3)+
      pen('M69 525V344L93 320 M190 525V344L213 320',ink,18)+
      pen('M66 524V345L89 322 M187 524V345L210 322',brass,4)+
      [69,190].map(x=>box(x-15,371,30,31,ink,4)+box(x-12,374,24,25,paint('metal'),3)+
        box(x-8,380,16,10,ink,2)+pen('M'+x+' 378v9',cream,3)).join('')+
      pen('M109 355H149',ink,12)+pen('M113 352H146',cream,3)+
      group(pen('M0 0Q-25 16 -8 42',ink,4)+path('M-17 35L1 35L12 48V93H-28V48Z','#ffc160',ink,3)+
        dot(-8,43,4,ink)+pen('M-19 78H3 M-19 84H-4',ink,2)+place('fan',-8,69,.31),'translate(151 349) rotate(-17)')
  }

  function suite() {
    return box(0,0,1000,340,paint('suite-sky'))+use('city')+place('tower',810,91)+
      path('M691 0H734L587 304H544Z M745 0H757L610 304H598Z M920 0H970L825 304H776Z','#efb3ff1e')+
      star(736,80,.5)+star(872,122,.35)+
      box(0,317,1000,243,paint('plum'))+box(0,309,1000,12,ink)+box(0,309,1000,3,'#fc819c')+
      box(0,0,281,452,paint('plum'))+repeat(10,i=>box(14+i*27,0,7,358,'#401632'))+
      pen('M19 0V445 M256 0V445 M267 0V445',brass,4)+
      pen('M331 0V312 M683 0V312 M934 0V312 M281 43H942',ink,15)+
      pen('M339 0V306 M691 0V306 M282 52H932','#df75a0',3)+
      path('M851 -8Q901 97 945 198L867 448H1010V-8Z',paint('velvet'),ink,5)+
      path('M904 0L951 171L934 0Z M922 368L966 204L952 368Z M985 15L981 195L1010 46Z','#4a1334')+
      pen('M868 0Q912 101 956 190L901 382 M969 0L970 176','#f15572',5)+
      pen('M940 199L1000 178',ink,17)+pen('M940 199L1000 178',brass,11)+pen('M940 196L1000 175',cream,3)+
      path('M30 147L68 83H206L245 147L206 210H68Z','#381732',brass,4)+
      box(39,92,196,107,ink,18)+box(44,97,186,97,'#602144',15)+
      pen('M65 220H210 M97 228H178 M89 76H185',brass,3)+
      path('M201 451Q222 336 327 344H897Q962 346 984 451V560H201Z',paint('velvet'),ink,6)+
      pen('M230 415Q260 352 319 356H896Q946 358 967 429','#ff826d',5)+
      repeat(10,i=>pen('M'+(281+64*i)+' 370l60 68m-60 0l60 -68','#631739',3)+dot(311+64*i,404,6,ink))+
      path('M769 381L900 329Q888 356 952 443L801 506Q825 449 769 381Z','#2e5460',ink,5)+
      pen('M786 385L891 344Q897 390 939 438L817 488',brass,4)+place('fan',862,434,1.3)+luggage()
  }

  function sconce() {
    return dot(0,0,108,paint('warm'))+path('M-16 -23L0 -47L16 -23V31L0 58L-16 31Z',ink,brass,3)+
      path('M-13 -32H13L10 23H-10Z',paint('bulb'),ink,3)+
      pen('M-6 -26V18 M5 -26V18','#fff7cc',5)+pen('M-12 29H12 M-7 37H7',brass,4)
  }

  function elevator() {
    return path('M732 115L991 19V535L732 402Z',ink,brass,5)+
      path('M742 122L981 37V519L742 397Z',paint('metal'),ink,3)+
      path('M758 156L965 118V504L758 398Z',ink,ink,5)+
      path('M766 165L957 131V490L766 394Z',paint('lift'))+
      path('M766 302L957 152V210L766 355Z M802 373L957 256V269L807 385Z','#ffe3aa45')+
      pen('M777 391V173L839 162V420Z M860 430V158L943 143V471Z','#73403e',3)+
      pen('M849 150V436',ink,6)+pen('M853 154V431 M951 133V480 M767 167V391',cream,2)+
      path('M821 294L849 231L881 302L849 355Z',ink,brass,4)+
      pen('M835 294L843 272V319Z M863 294L856 272V319Z',brass,3)+
      pen('M735 411L990 543 M752 407L984 527',brass,3)+
      box(815,81,98,46,ink,21)+box(819,85,90,38,brass,19)+box(822,88,84,32,ink,16)+
      path('M872 111L884 96L896 111Z','#9c5d48')+pen('M864 92V115','#743b3e',2)+
      box(687,222,31,86,ink,10)+box(691,226,23,78,paint('metal'),7)+
      dot(702,247,9,ink)+dot(702,283,9,ink)+dot(702,283,5,'#ffb566')
  }

  function hall() {
    return box(0,0,1000,560,paint('teal'))+
      path('M0 0H1000L553 214H447Z','#132036')+
      twin(pen('M0 0L455 218 M124 0L463 211 M167 0L465 211','#c17843',5)+
        pen('M0 15L455 224 M0 366L455 282 M0 377L455 287 M0 521L455 308','#d9a25c',3)+
        path('M260 146L329 175V380L260 418Z',ink,brass,4)+
        path('M268 160L322 182V376L268 407Z','#214047')+
        pen('M310 279V304',brass,6)+place('sconce',360,191,.52))+
      path('M0 560L438 312H562L1000 560Z','#841d3c')+
      twin(pen('M59 560L445 312 M86 560L447 312','#dfa960',4))+
      path('M10 24L208 113V449L10 551Z',ink,brass,6)+
      path('M24 50L196 122V442L24 527Z',paint('door'),'#4d8e82',4)+
      pen('M40 77L182 134V250H40Z M40 270H182V430L40 497Z',brass,3)+
      pen('M51 94L169 142V240H51Z M51 280H169V421L51 478Z','#44948b',3)+
      path('M61 334L110 297L153 327L110 409Z','#10303d','#4b9686',3)+place('fan',110,368,1.05)+
      path('M50 166L67 151H157L172 166V207L157 221H67L50 207Z',ink,brass,4)+
      group(use('number'),'translate(27 96) scale(.62)')+
      pen('M279 209L272 222H284 M281 218V229 M290 214L295 210V229 M303 214L308 210V229',cream,3)+
      dot(110,237,6,ink)+dot(110,237,3,cream)+
      box(158,281,28,69,ink,6)+box(162,285,20,61,paint('metal'),5)+box(165,292,14,9,ink,2)+
      pen('M172 321L140 326',ink,12)+pen('M172 318L140 323',cream,6)+
      place('sconce',234,190,.94)+elevator()
  }

  function practical() {
    return pen('M179 441V153',ink,16)+pen('M181 441V153',brass,7)+
      pen('M180 411V307',cream,2)+box(127,433,104,17,ink,7)+box(142,427,74,9,brass,4)+
      path('M179 310L155 261L179 223L203 261Z',ink,brass,4)+
      path('M179 284L168 261L179 245L190 261Z',paint('metal'))+
      dot(179,156,135,paint('warm'))+dot(179,156,67,'#ffa14a29')+
      pen('M179 78Q250 119 234 181Q224 214 179 231Q134 214 124 181Q108 119 179 78Z',ink,10)+
      pen('M179 78Q250 119 234 181Q224 214 179 231Q134 214 124 181Q108 119 179 78Z',brass,5)+
      dot(179,156,44,ink)+dot(179,156,40,paint('bulb'))+
      path('M151 191H207L194 211H164Z',paint('metal'),ink,4)+pen('M162 198H196',cream,3)+
      dot(179,78,8,brass)+dot(179,76,4,cream)
  }

  function booth() {
    const curtain = path('M0 0H353Q227 156 87 218L157 560H0Z',paint('velvet'),ink,6)+
      path('M101 0Q66 96 4 175L38 0Z M214 0Q125 159 32 191Q129 119 154 0Z M262 0Q191 135 60 197Q154 130 225 0Z M4 214Q111 347 55 560H20Z M75 242Q102 310 117 485Z','#5d102e')+
      pen('M289 0Q190 151 75 202L116 560 M238 0Q143 150 45 194L81 560','#ee4961',5)+
      pen('M0 194Q60 185 90 214',ink,28)+pen('M0 194Q60 185 90 214',brass,17)+
      pen('M0 189Q60 180 90 209',cream,4)+pen('M78 207Q113 238 93 278',brass,6)+
      path('M93 259L108 278L116 338L99 329L95 338L75 332L80 279Z',paint('metal'),ink,4)+
      dot(94,267,11,ink)+dot(94,265,8,cream)+pen('M80 281H107 M82 288H108',ink,3)
    const chair = path('M183 560Q175 491 217 439Q188 310 280 308Q270 237 361 236Q380 167 502 184V560Z',paint('chair'),ink,6)+
      pen('M196 535Q184 483 231 443Q204 321 294 320Q283 249 370 249Q392 180 502 194','#f79487',5)+
      pen('M216 442Q269 404 386 493 M280 308Q334 376 412 480 M362 237L461 461','#511237',7)+
      pen('M225 449Q276 415 381 499 M281 319Q332 386 404 478','#cf426c',4)+
      dot(281,425,8,ink)+dot(280,422,5,brass)+dot(328,364,8,ink)+dot(327,361,5,brass)
    return box(0,0,1000,560,paint('plum'))+
      repeat(14,i=>box(i*78-25,-10,79,585,paint('fold')))+
      twin(path('M32 0H334L276 497H236Z','#ff9d8020')+curtain)+
      twin(chair)+
      twin(path('M0 443Q142 404 281 447V464H0Z','#51213d',ink,6)+
        pen('M5 443Q132 414 272 447',brass,5)+box(0,462,265,101,ink)+use('practical'))
  }

  function roof() {
    const rail = 'M36 495V344C36 269 102 264 102 335V413 M139 530V344C139 269 205 264 205 335V413'
    return box(0,0,1000,340,paint('sky'))+
      repeat(34,i=>dot(7+(i*137)%996,6+(i*47)%139,i%3+.5,'#daeffc'))+
      dot(826,100,167,paint('cool'))+dot(826,100,92,'#ffecbd1b')+dot(826,100,75,'#ffecbd35')+dot(826,100,65,'#fff0c1')+
      path('M614 118L722 110L789 114L744 120Z M802 141L890 129L941 133L1000 128V142Z M34 104L131 95L213 104Z','#bfa9da')+
      star(270,58,.65)+star(91,140,.42)+star(943,67,.48)+
      group(use('city'),'translate(0 21)')+place('tower',184,98,.94)+
      box(0,247,1000,60,'#2d6c9938')+repeat(7,i=>box(6+i*161,245,8,62,ink))+
      box(0,241,1000,9,ink)+box(0,241,1000,3,'#8e9de2')+
      box(0,291,1000,33,ink)+box(0,292,1000,6,'#e294af')+
      pen('M0 304H1000','#586293',6)+repeat(18,i=>box(i*58,298,3,14,ink))+
      box(0,313,1000,247,paint('water'))+box(0,313,1000,7,'#adfff2')+
      path('M0 328L167 336L32 342H0Z M147 378L241 365L352 375L245 389Z M730 409L884 399L929 411L808 424Z M0 440L296 433L421 465L80 454Z M552 501L830 453L1000 458V500Z','#30559580')+
      repeat(38,i=>box((i*179)%1000,327+(i*37)%197,21+(i*19)%110,2+i%4,'#a8feff69'))+
      pen('M102 394H205 M102 417H205','#172a50',13)+pen('M102 391H205 M102 414H205','#5fa9c8',6)+
      pen(rail,ink,20)+pen(rail,'#7696b3',12)+
      pen('M32 466V341Q36 282 71 289 M135 495V341Q139 282 174 289 M98 323V373 M201 323V373','#dcfffc',5)+
      pen('M72 405H133 M176 405H223 M87 416H122 M180 417H227','#5adedb',6)
  }

  // Keep the near objects along the edges, outside the cast's gestures.
  function foregrounds() {
    const suiteEdge = path('M0 437Q68 422 110 469L149 560H0Z','#271327',ink,5)+
      pen('M0 448Q60 435 99 476L128 550','#944257',6)+
      path('M903 560Q955 468 1000 473V560Z','#241324')
    const hallEdge = path('M0 348L16 356V560H0Z',ink)+
      pen('M13 358V560',brass,3)+path('M0 501L128 560H0Z','#101a2a')
    const velvetEdge = path('M0 376Q92 438 113 560H0Z','#3c0d26',ink,5)+
      path('M0 407Q56 469 53 547L23 484L24 550L0 540Z','#721631')+
      pen('M0 386Q82 450 103 560','#b73851',4)
    const deck = path('M0 477L271 560H0Z',ink)+path('M0 469L282 560H238L0 488Z','#8a799e')+
      pen('M0 469L282 560','#b3dcdf',4)+pen('M84 498L67 510 M177 527L158 540',ink,3)
    const leaves = path('M1000 560H940Q927 473 865 445Q931 445 966 499Q936 409 869 374Q931 378 977 450Q968 352 916 311Q978 324 994 404L1000 351Z','#14182d')+
      path('M912 382Q974 420 985 489Q958 426 912 382Z M962 349Q994 381 997 470Z','#26506a')
    return def('suite-front',suiteEdge)+def('hall-front',twin(hallEdge))+
      def('booth-front',twin(velvetEdge))+def('roof-front',deck+leaves)
  }

  function lighting(digits) {
    // Two bands drift in opposite directions below the moon.
    const ripples = band => repeat(9,i=>{
      const step = i*2+band, x=777+(step*29)%70, y=329+step*8, w=15+(step*31)%75
      return path('M'+x+' '+y+'l'+w+' -2l-9 5h-'+(w+4)+'Z',band?'#fff5b9':'#a7fafa')
    })
    return def('suite-light',dot(139,145,154,paint('rose'))+pen(digits,'#ff4276',12)+pen(digits,'#fff2be',5))+
      def('suite-shine',star(201,123,.74)+star(67,374,.65)+dot(810,74,10,paint('rose'))+dot(810,74,3,'#ffddac'))+
      def('hall-light',dot(844,104,55,paint('warm'))+path('M832 98H856L844 113Z',cream)+dot(702,283,21,paint('warm')))+
      def('hall-shine',dot(234,190,115,paint('warm'))+star(170,317,.58)+star(943,143,.62))+
      def('booth-light',twin(dot(179,156,117,paint('warm'))+dot(179,150,29,'#fff8c6')))+
      def('booth-shine',star(151,133,.78)+star(850,135,.62)+star(919,266,.61))+
      def('roof-light',ripples(0)+star(786,377,.54))+
      def('roof-shine',ripples(1)+star(851,353,.44)+star(809,417,.58))
  }

  let library
  function definitions() {
    if (library) return library
    const colors = grad('sky',['#111733','#2a3875','#985193','#fa837b'])+
      grad('suite-sky',['#191840','#4b387f','#e55d87','#ffaf70'])+
      grad('teal',['#133347','#347677','#12263b'])+grad('door',['#0a1c30','#204555','#102031'],true)+
      grad('metal',['#753b39','#efa258','#a56545','#f4be72','#683b3a'],true)+
      grad('lift',['#925348','#db8c55','#e9a160','#a45a45','#d98150','#fbc074','#985445'],true)+
      grad('plum',['#411d38','#82274c','#25162e'])+grad('leather',['#d87b42','#963142','#37172e'])+
      grad('fold',['#300e2a','#701336','#ad2347','#5c1134','#300e2a'],true)+grad('velvet',['#c33353','#761434','#3c112e'])+
      grad('chair',['#ce3c76','#8d1c57','#421233'])+
      grad('water',['#0b7795','#27bfd1','#11547e','#162440'])+grad('bulb',['#fffada','#ffde89','#fa8536'])+
      glow('warm','#ff8336')+glow('cool','#88e2ff')+glow('rose','#fa326c')
    const digits = 'M97 171V139 M93 119L68 154H107 M119 135Q119 119 136 119Q153 119 153 135V155Q153 171 136 171Q119 171 119 155Z M203 139Q203 119 186 119Q169 119 169 135Q169 151 186 151Q203 151 203 139L184 171'
    library = '<svg aria-hidden="true" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" xmlns="http://www.w3.org/2000/svg"><defs>'+
      colors+def('spark',path('M0 -16L3 -3L13 0L3 3L0 16L-3 3L-13 0L-3 -3Z',cream))+
      def('fan',path('M0 0L-34 -21L-20 -26L-13 -21L-16 -32L0 -43L16 -32L13 -21L20 -26L34 -21Z',brass,ink,2)+
        pen('M0 -4L-23 -20 M0 -4L-9 -29 M0 -4V-37 M0 -4L9 -29 M0 -4L23 -20',cream,2)+dot(0,0,4,ink))+
      def('city',skyline())+def('tower',tower())+def('number',pen(digits,cream,8))+def('sconce',sconce())+def('practical',practical())+
      def('suite',suite())+def('hall',hall())+def('booth',booth())+def('roof',roof())+
      lighting(digits)+foregrounds()+'</defs></svg>'
    return library
  }
  const background = spot => use(spot)+use(spot+'-light','class="ns-light"')+use(spot+'-shine','class="ns-shine"')
  const foreground = spot => use(spot+'-front')
  function animate(svg,spot,seconds=0) {
    const light = svg.querySelector('.ns-light'), shine = svg.querySelector('.ns-shine')
    if (!light || !shine) return
    const wave = Math.sin(seconds*2.1), pulse = Math.cos(seconds*3.4)
    let power = .92+.06*wave+.02*pulse
    let glint = .5+.4*pulse
    if (spot==='roof') {
      light.setAttribute('transform','translate('+(wave*8)+' '+(pulse*1.6)+')')
      shine.setAttribute('transform','translate('+(-wave*10)+' '+(-pulse*1.4)+')')
      power = .69+.2*pulse
      glint = .76-.19*pulse
    } else if (spot==='hall') {
      power = .72+.27*Math.cos(seconds*3.1)
      glint = .31+.08*wave
    } else if (spot==='suite') {
      glint = .18+.8*Math.pow(Math.cos(seconds*1.6),6)
    }
    light.setAttribute('opacity',power)
    shine.setAttribute('opacity',glint)
  }
  return {definitions,background,foreground,animate}
})()

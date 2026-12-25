/* The flat is drawn in a 1440 × 760 coordinate system, including the movable pieces.
   A fixed seed keeps the bay, book spines and wood grain in place between visits. */
const illustration = (() => {
  const ink = '#201d35', plum = '#492c40', shadow = '#100f2596';
  let seed = 20871016;
  const rand = (low, high) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return +(low + (high - low) * seed / 4294967296).toFixed(2);
  };
  const pick = arr => arr[Math.floor(rand(0, arr.length))];
  const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');
  const tone = id => `url(#${id})`;
  const edge = (color, width) => color ? ` stroke="${color}" stroke-width="${width}"` : '';
  const shape = (d, fill, stroke, w = 2) => `<path d="${d}" fill="${fill}"${edge(stroke,w)}/>`;
  const line = (d, color, w=2) => shape(d, 'none', color, w);
  const rect = (x,y,w,h,r,fill,stroke,width=2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${edge(stroke,width)}/>`;
  const ellipse = (x,y,w,h,fill,stroke,width=2) =>
    `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}"${edge(stroke,width)}/>`;
  const dot = (x,y,r,fill,stroke,width) => ellipse(x,y,r,r,fill,stroke,width);
  const group = (x,y,content,rotation=0,scale=1) =>
    `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${content}</g>`;
  const text = (x,y,str,size,color,options='') => `<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-family="Georgia, serif" font-size="${size}" ${options}>${str}</text>`;
  const gradient = (id,colors,horizontal=false) => `<linearGradient id="${id}" x2="${horizontal?1:0}" y2="${horizontal?0:1}">${colors.split(' ').map((color,index,colors) => `<stop stop-color="#${color}" offset="${index/(colors.length-1)}"/>`).join('')}</linearGradient>`;
  const radial = (id,a,b,c) => `<radialGradient id="${id}"><stop stop-color="#${a}"/><stop offset=".48" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></radialGradient>`;
  const arch = 'M447 419V206Q447 63 595 63H870Q1011 63 1011 206V419Z';
  const gradients = [
    ['wall','24344b 385964 3d5963 273a50'], ['panels','2a4957 29475c 26334d'],
    ['wood','d48253 a4503f 6e3440'], ['trim','fab071 a95742 783340 4b293a'],
    ['floor','6d3542 934d46 ba6a4e 703649'], ['shelf','a95846 783c42 472539',true],
    ['desk','944542 b15f4a 8b4340 69343c',true], ['drawer','ba6b4c 884043'],
    ['brass','fff0b0 e7a64e a34f34'], ['pipe','77413b dd8850 fcc578 9b523a',true],
    ['window','424574 93729e f08b8c ffbd7d ffe1a1'], ['water','fca38a 9e7796 4c668a 365776'],
    ['mountain','ae6481 805278'], ['cliff','6b527b 3f4066'], ['reflection','ffdb8d54 ffa0550b'],
    ['rug','2a2a46 233656 1b263f'], ['door','385864 2b485b 202e4c'], ['glass','d66b50 fcb15e ffe09b'],
    ['curtain','733248 c45b52 943744 532843',true], ['curtain2','984046 c16852 e4855f 944453',true],
    ['book','764155 452844'], ['leaf','72bc8e 318174 225560'], ['jade','559784 285f61 1b465b'],
    ['plantpot','86b1ae 408385 305068',true], ['clay','fcad72 da7254 854147',true],
    ['pillow','67a8a0 38797a 284563'], ['seat','488284 3e606c 294256'],
    ['red','fa8461 c34f48 8b3241'], ['ivory','fff7cf edc696 c38b74'],
    ['china','fff9df eed4a8 c99786',true], ['catcoat','ffc176 e7904c bc5245'],
    ['blue','5990a3 42628d 2e4168'], ['face','465468 25374a 19243c'],
    ['vinyl','fffced f5dfbc b78f83'], ['screen','97d4c6 4c928d 25626e'],
    ['jacket','ffcf54 f69e30 d3612e'], ['fish','fff1a1 f7af42 b35936'],
    ['spool','fdb767 ee7144 ac3c3b'], ['metal','fff6cb bbdeec 638ea3'],
    ['lamp','ffaf5d f37b3e aa3b39'], ['lamplight','ffb95a88 ffb95a37 ffbb5600']
  ].map(params=>gradient(...params)).join('');
  const defs = `<defs>${gradients}
    ${radial('sunset','ffebadcf','ffac6b65','ff8d6400')}
    ${radial('halo','ffcc69af','f9984256','ff703500')}
    ${radial('lampHalo','ffde8ccb','ffa04255','ff6a3400')}
    ${radial('sunbeam','ffdb8ca5','fea85c38','f7825700')}
    ${radial('cold','c9ffeaab','87f5ed36','6decff00')}
    ${radial('vignette','170e2300','170e2300','100d263c')}
    ${radial('shade','170e26a1','100c235b','10102c00')}
    <pattern id="paper" width="31" height="48" patternUnits="userSpaceOnUse">
      ${line('M15 0v48M0 24q15-9 15-24 0 15 16 24Q15 34 15 48 15 34 0 24Z','#9ed8bb25',1.25)}
      ${shape('M15 13l4 10-4 9-4-9Z','#fcce931e')}
    </pattern>
    <pattern id="gingham" width="22" height="22" patternUnits="userSpaceOnUse">
      ${rect(0,0,22,22,0,'#ffd9a1')+rect(0,0,11,22,0,'#c74c4477')+rect(0,0,22,11,0,'#b7454788')}
    </pattern>
    <pattern id="stitch" width="27" height="19" patternUnits="userSpaceOnUse">
      ${line('M0 0l13.5 9.5L27 0m-27 9 13.5 10L27 9','#eab970',2)}
    </pattern>
    <clipPath id="windowClip">${shape(arch,'white')}</clipPath>
    <clipPath id="rugClip">${ellipse(740,738,582,104,'white')}</clipPath>
    <clipPath id="doorGlass">${rect(56,143,131,134,56,'white')}</clipPath>
  </defs>`;

  function star(x,y,r,color) {
    return group(x,y,shape('M0-10Q1-1 7 0 1 1 0 10-1 1-7 0-1-1 0-10',color),0,r/10);
  }
  function screw(x,y,r=3) {
    return dot(x,y,r,'#875042',ink,1)+line(`M${x-r*.55} ${y+r*.4}l${r} -${r*.8}`,'#edb573',1);
  }
  function light(x,y,strength=1) {
    return dot(x,y,strength*16,tone('halo'))+dot(x,y,strength*2.35,'#ffd876')+dot(x,y,strength,'#fffada');
  }

  function skyline() {
    const nightStars = repeat(53,()=>{
      const x=rand(453,1010), y=rand(65,205);
      return rand(0,1)<.11 ? star(x,y,rand(1.8,4),'#ffe3bd') : dot(x,y,rand(.3,1.1),'#fff1cdaa');
    });
    function cloud(x,y,s) {
      return group(x,y,shape('M-80 0q5-4 30-4 7-5 18-3 13-16 32-8Q8-28 25-19q8 3 12 11 15-2 23 3L92 0Z','#f4ac9980')
        +line('M-63 2h152m-108 5h43m15 0h19','#ffcf9f8c',1.5),0,s);
    }
    const coast = repeat(59,i=>{
      const x=444+i*10, w=rand(8,22), h=rand(9,43)*(Math.abs(x-759)<98 ? .34 : 1);
      const y=315-h;
      return rect(x,y,w,h+1,0,pick(['#705271','#534b70','#8d6079','#564768']))
        +rect(x,y,w,1.5,0,'#ef9581')
        +(i%3===0?line(`M${x+w/2} ${y}v-${rand(2,13)}`,'#695072',1):'')
        +repeat(3,j=>rect(x+2+j*3,y+3,1.5,rand(1,3),0,pick(['#ffcc7b','#f49f79','#524f6e'])));
    });
    function tower(x,y,scale) {
      return group(x,y,
        shape('M-19 0h38l-8-30-5-67H-6l-5 67Z','#594867','#594367',2)
        +line('M-11-3-3-100M11-3 3-100','#fc9876',1.5)
        +line('M-8-15 7-37-6-58 5-78M-7-79 7-58-8-37 9-15','#d47775',2)
        +rect(-8,-105,16,12,2,'#483f64')+rect(-12,-99,24,3,1,'#59476b')
        +line('M0-104v-48m-6 44v-17m12 17v-10','#473954',2)
        +line('M-4-124h8m-7-7h6','#ec8876',1.6)+light(0,-152,.8)
        +light(5,-101,.63)+line('M-14-14h28m-22-52H8','#3d4063',2),0,scale);
    }
    const ripples = repeat(205,()=>{
      const x=rand(451,1011), y=rand(318,420);
      return rect(x,y,rand(1,29),rand(.4,1.8),1,pick(['#ffd29468','#ffc39852','#4949797d','#483b6d59','#ffe1b55e']));
    });
    const pathOfLight = repeat(89,()=>{
      const y=rand(315,423), w=rand(2,28);
      return rect(767+rand(-1,1)*(17+(y-315)*.57)-w/2,y,w,rand(.7,3),1,pick(['#ffdd8f','#ffca78','#ffefb5ee','#ff9569']));
    });
    const ferry = group(0,0,shape('M-41 0h86l-13 9h-59Z','#392f4b')
      +rect(-27,-9,54,9,1,'#b44b47')+rect(-18,-19,30,10,2,'#fee5ac','#443f64',1.5)
      +rect(-21,-20,37,3,1,'#5a3f56')+line('M0-21v-13m-4 4h8','#38324f',1.6)
      +repeat(4,i=>rect(-14+i*6,-17,4,5,1,i%2?'#493953':'#f6ae57'))
      +light(0,-34,.59)+line('M-47 10h85m-32 4h55m-85 0h23','#ffcea1',1.7)
      +line('M-33 3h69','#d77954',1.7));
    const scenery =
      rect(430,60,610,368,0,tone('window'))+nightStars
      +cloud(553,169,1.16)+cloud(894,144,.89)+cloud(670,201,.62)+cloud(992,186,1)
      +dot(767,245,219,tone('sunset'))+dot(767,245,46,'#ffb86633')+dot(767,245,39,'#ffebac')
      +dot(767,245,36,'#fff3bd')
      +line('M698 249h27m66-18h65m-112 35h53m-278-60h159m-14-5h42m115 8h74','#ffe0acb2',2)
      +shape('M431 221 460 198 491 223 524 215 602 253 633 232 658 246 673 243 702 263 725 264 762 281 817 239 840 237 882 205 902 214 937 204 978 192 1025 220V321H431Z',tone('mountain'))
      +shape('M439 214 495 230 521 248 557 249 632 288 699 292 750 308 795 291 830 288 870 262 945 235 958 226 1020 217V318H439Z',tone('cliff'))
      +shape('M443 270 470 258 505 263 549 290 602 295 669 313 754 316 811 301 827 303 877 282 907 287 981 256 1017 257V318H443Z','#423d60')
      +line('M798 296q94-43 187-5M488 227q58 58 110-2m0 0q129 108 286 22','#55435c',1.2)
      +tower(596,303,.76)+tower(882,302,.48)+coast
      +rect(430,315,610,110,0,tone('water'))+ripples+pathOfLight
      +ellipse(765,316,128,105,tone('sunbeam'))
      +`<g id="boat" transform="translate(869 350)">${ferry}</g>`
      +group(624,197,line('M-13 2q6-4 13 3 4-10 12-9m4 18q3-4 9 0 2-7 7-6m-61-14q6-1 7 4 4-7 9-6','#403454',2))
      +`<g id="train" transform="translate(1340 348)">${repeat(5,i=>group(i*81,0,
        rect(-39,-17,80,24,9,'#774758','#3d334d')+rect(-39,-14,80,10,4,'#fac264')
        +repeat(6,j=>rect(-34+j*12,-13,9,7,1,'#fff4bf'))+rect(-36,1,73,3,1,'#ef8560')
        +ellipse(-20,-9,52,36,tone('halo'))))}</g>`
      +line('M448 358H1011M448 362H1011','#3d334d',3)
      +repeat(5,i=>shape(`M${449+i*132} 362h20l-5 8v55h-9v-55Z`,'#3e3956'))
      +shape('M447 388 467 383 488 396 522 391 544 404 609 401 671 415 772 409 820 415 905 398 954 398 986 376 1011 375V430H446Z','#303453')
      +shape('M507 57h35L454 364v-83ZM820 58h73L781 420h-76Zm97 0h12L822 418h-12Z','#fff2c310');
    return `<g clip-path="url(#windowClip)">${scenery}</g>`;
  }
  function windowFrame() {
    const inner=shape(arch,'none','#40253b',35)+shape(arch,'none',tone('trim'),25)
      +shape(arch,'none','#ffc17e',4)+shape(arch,'none','#e6925e',1);
    const dividers = 'M563 70V420M904 69V420M447 183H1012';
    const brassLine = 'M569 78V414M898 70V413M452 188H1005';
    return ellipse(732,272,429,345,tone('sunbeam'))+inner+skyline()
      +shape(arch,'none','#48263c',5)+line(dividers,'#46283e',13)
      +line(dividers,'#965044',8)+line(brassLine,'#ffba78',2.4)
      +line('M492 106 561 182M967 106l-62 76M734 63v117','#673441',6)
      +line('M492 111 557 182M967 111l-62 76M738 63v117','#e89861',1.8)
      +line('M454 413h553','#f3ac72',4)
      +rect(416,407,620,19,5,tone('trim'),ink,3)
      +rect(417,407,618,5,2,'#fabc79')
      +rect(432,426,591,24,3,'#773c40',ink,3)
      +line('M461 432h534','#d37551',3)
      +line('M568 404v-25l-9-4v-14h9m329 43v-25l9-4v-14h-9','#eaae68',4);
  }

  function background() {
    const boards = [612,630,659,700,751,810];
    const woodgrain = repeat(310,()=>{
      const y=rand(610,762),x=rand(0,1440);
      return rect(x,y,rand(6,89),rand(.4,2.1),1,pick(['#ffc77925','#1c172637','#ffd18226','#46223d40']));
    });
    let plankEnds='';
    boards.forEach((y,i)=>{
      const next = boards[i+1];
      if (!next) return;
      plankEnds+=line(`M0 ${y}h1440`,'#341d35',2.2)+line(`M0 ${y+2}h1440`,'#dc885863',1.8);
      for(let x=-90+(i%2)*120;x<1550;x+=rand(156,275)) {
        const to=x+(x-730)*(next-y)/360;
        plankEnds+=line(`M${x} ${y}L${to} ${next}`,'#532c3d',2.6);
      }
    });
    return rect(0,0,1440,760,0,tone('wall'))+rect(0,0,1440,537,0,tone('paper'))
      +rect(0,415,1440,195,0,tone('panels'),ink,3)
      +repeat(49,i=>line(`M${i*30} 425v170`,'#181b35',2)+line(`M${i*30+3} 425v170`,'#efac7229',2))
      +rect(0,408,1440,15,2,tone('trim'),ink)+rect(0,585,1440,31,0,tone('trim'),ink,3)
      +rect(0,610,1440,150,0,tone('floor'))+woodgrain+plankEnds
      +shape('M552 610 900 610 1162 760H291Z',tone('reflection'))
      +rect(0,0,1440,28,0,'#2d2238')+rect(0,20,1440,23,2,tone('trim'),ink,3)
      +line('M0 43H1440','#1b192fb0',7)
      +line('M17 0v617m1406 0V0','#26172c',38)
      +line('M17 0v617m1406 0V0',tone('shelf'),28)
      +line('M31 0v617M1409 0V0','#c17050',3)
      +`<g id="reflections" opacity="0">${ellipse(735,17,720,105,tone('halo'))}${repeat(17,i=>shape(`M${81*i} 0h44l70 41h-48Z`,'#ffc47199'))}</g>`;
  }
  function rug() {
    return ellipse(734,749,611,111,tone('shade'))+
      repeat(84,i=>{
        const angle=(i-42)*.039;
        const x=740+Math.sin(angle)*579,y=738-Math.cos(angle)*104;
        return line(`M${x} ${y}l${Math.sin(angle)*16} ${-Math.cos(angle)*7}`,'#df9f70',3.3);
      })
      +ellipse(740,738,582,104,tone('rug'),ink,4)
      +ellipse(740,738,574,101,'none','#da8a63',3)
      +ellipse(740,738,548,95,'none','#ce6751',6)
      +ellipse(740,738,522,90,'none','#ffc078',2)
      +repeat(52,i=>{
        const angle=(i-26)*.061;
        const x=740+Math.sin(angle)*489,y=738-Math.cos(angle)*83;
        return group(x,y,shape('M-10 0 0-5 10 0 0 5Z',i%2?'#e59265':'#639b91')+dot(0,0,1.8,'#2f344d'),Math.sin(angle)*15);
      })
      +ellipse(740,738,454,76,'none','#65a098',3)
      +ellipse(740,738,417,66,'none','#ce725c',2)
      +`<g clip-path="url(#rugClip)">${repeat(43,i=>line(`M130 ${635+i*3}h1190`,'#8dc6c20b',1.3))}</g>`;
  }
  function foliage(x,y,size=1,style='clay',leaves=13) {
    const leafs = repeat(leaves,i=>{
      const side=i%2?-1:1, h=rand(48,103), w=rand(7,20),angle=side*(8+i*4.4);
      const leaf = shape(`M0 0Q-${w*1.25} -${h*.49} 0 -${h}Q${w*1.6} -${h*.67} 0 0`,
        pick([tone('leaf'),tone('jade'),'#356a66','#43836f','#2a605e']), '#20394b',1.6)
        +line(`M0-2Q-4 -${h*.35} 0 -${h*.89}`,'#aace828f',1.35)
        +line(`M-2 -${h*.41}l-${w*.43} -11m${w*.46} -${h*.09}l${w*.4} -10`,'#bad78f7d',1);
      return group(rand(-8,8),0,leaf,angle);
    });
    return group(x,y,ellipse(0,4,43,9,shadow)
      +shape('M-32-53H32L24-4Q20 4 0 4T-24-4Z',tone(style),ink,2.6)
      +ellipse(0,-52,32,8,'#3b2b35',ink,2)+group(0,-52,leafs)
      +shape('M-34-54q32 12 68 0v11q-34 11-68 0Z',tone(style),ink,2)
      +line('M-30-52q28 10 57 1M-24-33q24 7 48 0M-23-14q23 7 46 0','#ffe3a675',2.5)
      +line('M-20-26q6-10 12 0t12 0t12 0t7 0','#fff0ad75',2.5),0,size);
  }
  function vine(x,y,length,side=1) {
    const leaf=(x,y,angle,n)=>group(x,y,
      shape('M0 0Q-10-7-15 2-23 13 0 35 21 17 16 4 12-6 0 0Z',n%2?tone('leaf'):tone('jade'),'#1e4046',1.7)
      +line('M0 1v25m0-14-6-4m6 11 8-7','#b8cf8675',1.4),angle,rand(.6,1));
    return group(x,y,repeat(length,i=>{
      const a=i%2?-1:1;
      return line(`M0 ${i*19}q${a*6} 12 0 20`,'#2c5355',3.8)
        +leaf(a*3,i*19+5,a*42,i);
    }),side*8);
  }
  function books(x,y,n,size=1) {
    let offset=0;
    const spines=repeat(n,i=>{
      const w=rand(9,18),h=rand(44,74),left=offset+1;
      offset+=w;
      return rect(left,-h,w-1,h,2,pick(['#ad5148','#b0815a','#325b6a','#4d7e78','#784458','#42516b','#d99053','#68405a']),ink,1.4)
        +rect(left+1,-h+2,2,h-4,1,'#ffd98930')
        +line(`M${left+1} -6h${w-4}m-${w-4} -4h${w-4}M${left+1} ${6-h}h${w-4}`,'#e7be7e',1)
        +rect(left+3,-h+12,w-6,rand(6,18),.5,i%2?'#f0c992':'#29364c')
        +line(`M${left+w/2} -17v-${rand(4,11)}`,'#eabe80',1.5);
    });
    return group(x,y,spines,0,size);
  }
  function closedBook(x,y,w,color,angle=0) {
    return group(x,y,rect(0,-15,w,15,2,color,ink,1.8)+rect(6,-12,w-8,9,1,'#efbf8e')
      +line(`M9-8h${w-15}`,'#b77964',1.25),angle);
  }
  function curtains() {
    const curtain = shape('M-17 0Q-15 105-1 178L12 252Q-16 295-11 366Q-3 374 10 365 20 373 34 365q11 6 23-5L32 253Q75 141 88 0Z',
      tone('curtain'),plum,3)
      +shape('M49 1Q42 121 20 248L38 102 28 1Z','#742d46')
      +shape('M5 0Q-3 96 14 223L17 4Z','#773248')
      +shape('M86 0Q58 176 32 252L54 360 28 255Z','#ffb56a91')
      +line('M25 242Q64 98 66 8M9 357q-7-38 8-96l-5 98m22-2-9-95M-3 191Q-8 74-8 2','#e67f59',3)
      +shape('M0 247Q21 252 41 244l-2 14q-18 10-37 1Z',tone('brass'),plum,2)
      +line('M33 258q18 5 16 25','#e9a458',3)
      +shape('M49 274q-7 11-6 26l15-3q-1-12-9-23',tone('brass'),plum,1)
      +repeat(7,i=>rect(-13+i*15,-8,7,18,3,'#ec9f61',plum,1.5));
    return line('M396 53H1051',ink,12)+line('M402 51H1047',tone('brass'),6)
      +dot(396,51,9,tone('brass'),ink)+dot(1051,51,9,tone('brass'),ink)
      +group(431,55,curtain,0,.98)
      +`<g transform="translate(1014 55) scale(-.98 .98)">${curtain}</g>`;
  }
  function radio() {
    return line('M-3-31 6-84',ink,6)+line('M-3-31 6-84','#dcbf91',2)
      +line('M-13-24Q-29-33-6-47Q6-49 14-27','#181b33',5)
      +rect(-23,-32,46,74,7,'#253744',ink,3)+rect(-19,-29,38,64,5,'#455764')
      +rect(-15,-21,30,17,2,'#203346',ink)
      +rect(-12,-19,24,8,2,'#94d4c5')+line('M-8-15H7','#447b73',2)
      +repeat(5,i=>line(`M-11 ${i*5+5}h16`,'#1b2b3c',2.3))
      +dot(12,21,5,'#d47048',ink,1.2)+dot(12,5,3,'#ef7341')
      +rect(-14,-38,13,7,2,'#e28845',ink);
  }
  function hook(x,y) {
    return group(x,y,dot(0,0,13,'#6a4140',ink,2)+dot(0,0,10,tone('brass'),plum,1.2)
      +line('M-2 0v13q13 6 17-11',ink,8)+line('M-2 0v13q13 6 17-11',tone('brass'),5)
      +dot(15,1,5,tone('brass'),ink,1.3));
  }
  function doorway() {
    const calendar=group(286,106,
      rect(-32,-32,71,86,4,'#1c1c3485')
      +rect(-35,-36,70,83,4,tone('ivory'),ink,2.2)
      +rect(-35,-37,70,23,3,tone('red'),plum,1.8)
      +text(0,-20,'OCT',14,'#fff0c1','font-weight="bold" letter-spacing="3"')
      +line('M-21-41v8m42-8v8',ink,5)
      +line('M-21-40v7m42-7v7','#dbb889',2.2)
      +'<g id="dateFront">'+text(0,27,'16',44,'#423047')
      +line('M-24 34h45m-46 5h31','#bd8867',1.3)+star(23,31,7,'#db6a49')+'</g>'
      +'<g id="dateBack" opacity="0">'
      +line('M-24 12h5l4-9 5 19 5-28 6 36L6 0l6 23 5-11h7','#425978',2.2)
      +star(21,-2,7,'#db694a')+line('M-22 34h42','#b87959',1.4)+'</g>',-4);
    const door=rect(23,88,201,535,7,'#593444',ink,6)
      +rect(32,99,181,511,3,'#1b253f',ink,2)
      +rect(40,105,163,494,4,tone('door'),ink,4)
      +rect(50,119,145,176,66,'none','#647477',2.5)
      +rect(55,135,133,147,62,'#1d283c',ink,3)
      +rect(62,142,119,133,57,tone('glass'),'#be7546',4)
      +`<g clip-path="url(#doorGlass)">${repeat(16,i=>line(`M${i*24-154} 135l130 150m-124-150-130 150`,'#7c425447',1.5))}</g>`
      +line('M122 143v127M62 205h119','#452d3a',5)
      +line('M78 164l81 94m-76-3 83-92','#472d3d',4)
      +rect(76,184,91,51,13,tone('brass'),ink,3)
      +rect(81,188,81,43,10,'#4e3440','#ffe1a0',1)
      +text(122,221,'4C',35,'#ffd889','letter-spacing="1.5"')
      +screw(87,210,2)+screw(156,210,2)
      +rect(56,313,129,106,5,'#1c3149',ink,2)
      +rect(63,318,115,93,4,tone('door'),'#566372',2)
      +rect(56,438,129,141,5,'#1e3048',ink,2)
      +rect(64,444,114,128,4,tone('door'),'#576271',2)
      +rect(75,473,91,24,3,tone('brass'),ink,3)
      +rect(82,478,76,11,2,'#582e3b',ink)+screw(79,485,1.5)+screw(162,485,1.5)
      +rect(168,351,26,71,10,'#a55c43',ink,2.5)
      +dot(180,369,15,tone('brass'),ink,2.5)+dot(177,366,7,'#ffd695')
      +line('M181 377v-11l-26 8','#75413d',5)+dot(181,400,4,ink)
      +rect(21,593,205,20,4,tone('wood'),ink,3)
      +rect(21,88,205,13,3,tone('shelf'),ink,3)
      +line('M26 104v479m193-480v487','#d48756',2);
    const sconce = ellipse(121,85,148,136,tone('halo'))
      +line('M94 58h54m-27-23v26',ink,6)
      +shape('M91 54h60l-9 40q-20 8-40 0Z',tone('glass'),ink,3)
      +rect(87,50,68,9,3,tone('brass'),ink,2)+rect(97,91,48,5,2,tone('brass'),ink,2)
      +line('M107 61l5 27m23-27-5 27','#8c4949',2.3)
      +dot(121,77,65,tone('halo'))+ellipse(120,76,14,12,'#ffecaa94');
    const rack=rect(239,174,108,33,7,tone('wood'),ink,3)+screw(248,191)+screw(336,191)
      +hook(285,188)+`<g id="obj-radio">${group(277,238,radio(),-9)}</g>`
      +rect(239,311,108,32,7,tone('wood'),ink,3)+screw(248,328)+screw(336,328)
      +`<g id="obj-hook">${hook(291,325)}</g>`
      +line('M340 347v149','#4d3240',1.5)
      +repeat(13,i=>line(`M340 ${362+i*10}h-${i%4?7:13}`,'#d99b70',1.4))
      +text(319,393,'6',10,'#e7b785')+text(320,435,'5',10,'#e7b785');
    const boot = shape('M-24-66h39l-2 35Q9-19 31-16 44-12 42-1H-19Z',tone('red'),ink,3)
      +rect(-26,-69,43,10,3,'#d76f4d',ink,2)+rect(-21,-5,65,8,3,'#312339',ink,1.7)
      +line('M-20-50H8M-10-26q3 10 12 12M14-12l7 1','#f99459',3)
      +dot(-6,-42,5,'#edaa62',plum,1.5);
    const entry=shape('M31 612h224l29 28H5Z','#733f40',ink,2)
      +line('M32 620h222m-234 12h245','#cf8554',2)
      +repeat(20,i=>line(`M${39+i*11} 616l-3 19`,'#eeb37965',2.8))
      +ellipse(301,614,96,23,tone('shade'))+group(272,610,boot,-4,.93)+group(318,617,boot,2);
    return door+sconce+'<g id="obj-calendar">'+calendar+'</g>'+rack+`<g id="obj-boots">${entry}</g>`;
  }
  function bookcase() {
    return rect(354,115,102,494,4,'#291d34',ink,4)
      +repeat(5,i=>rect(360,125+i*90,92,77,0,tone('book')))
      +books(365,202,7,.82)+books(366,290,5,1.08)
      +closedBook(371,382,71,'#bf5c4d')+closedBook(365,369,75,'#416c71')
      +closedBook(366,468,75,'#3e5a80')+closedBook(368,453,67,'#d77d51')
      +group(402,426,rect(-26,-14,52,23,3,tone('plantpot'),ink)+line('M-20-9h40','#f3d09e',3))
      +books(364,557,6,.94)
      +rect(350,112,12,489,3,tone('shelf'),ink,2)
      +rect(446,112,12,489,3,tone('shelf'),ink,2)
      +repeat(5,i=>rect(354,202+i*89,102,11,2,tone('wood'),ink,2))
      +rect(344,110,120,14,3,tone('trim'),ink,2)
      +rect(348,579,112,30,5,tone('wood'),ink)
      +foliage(404,109,.72,'clay',11)+vine(358,98,8,-.4)+vine(441,85,5,-.4);
  }

  function dial(x,y,r=8) {
    return dot(x,y,r+1,'#18273b',ink,1.5)+dot(x,y-1,r-1,tone('ivory'),ink,1)
      +line(`M${x} ${y-1}l${r*.5} -${r*.58}`,'#965342',1.8);
  }
  function reel(color) {
    const rim=color?'spool':'ivory';
    return dot(0,0,33,'#3f3040',ink,2.4)+dot(0,0,30,tone(rim),'#fcbb7d',1.5)
      +dot(0,0,25,'none',color?'#a8443e':'#c28764',1.6)
      +repeat(3,i=>group(0,0,shape('M-3-7Q-22-17-10-22-5-26 8-24 23-19 4-7Q0-5-3-7Z','#453045',plum,1)
        +line('M-10-19Q0-24 11-19','#875044',2),i*120))
      +dot(0,0,7,'#ffd092',plum,1.2)+dot(0,0,3.8,ink)
      +line('M-25 5q0 12 13 18','#fff2ab9e',1.9);
  }
  function recorder() {
    return rect(1044,325,193,142,8,'#703843',ink,3)
      +rect(1052,322,177,142,6,tone('vinyl'),ink,3)
      +rect(1057,328,167,90,4,'#58636b',ink,2)
      +rect(1059,330,163,83,4,tone('face'))
      +line('M1071 379l19 32h101l16-34','#301f33',4)
      +rect(1124,399,33,19,3,'#9b795f',ink)
      +rect(1128,399,25,11,2,'#efe5c3')
      +dial(1078,404,6)+dial(1202,405,6)
      +group(1100,370,`<g class="reel leftReel">${reel(false)}</g>`)
      +`<g id="obj-deck">${dot(1181,370,33,'#1b273d',ink,2)+dot(1181,370,27,'none','#ad9a81',1.5)
        +repeat(3,i=>group(1181,370,rect(-2,-24,4,16,2,'#5e6572'),i*120))
        +dot(1181,370,13,'#6d7280',ink,1.7)+dial(1181,370,8)}</g>`
      +rect(1059,426,161,31,3,'#37354a',ink)
      +dial(1078,442,11)+dial(1203,442,11)
      +repeat(2,i=>group(1099+i*45,430,rect(0,0,39,15,2,'#ffb353',ink,1.4)
        +rect(3,3,33,8,2,'#ffe5a0')+line('M5 8q14-5 29 0','#a4513e',1.4)
        +`<g class="needle">${line('M18 14l-6-10',ink,1.8)}</g>`))
      +repeat(7,i=>rect(1100+i*12,448,9,6,1,i===0?'#fa6e44':'#e5c4a0'))
      +light(1127,417,.53)+light(1153,417,.53);
  }
  function clock() {
    return dot(2,7,67,'#1421397d')
      +dot(0,0,66,tone('trim'),ink,4)+dot(0,0,59,tone('brass'),plum,1.8)
      +dot(0,0,54,tone('china'),ink,2.4)+dot(0,0,48,'none','#bd825d',1)
      +repeat(60,i=>group(0,0,line(i%5?'M0-51v2':'M0-51v6','#7f4645',i%5?1:2.4),i*6))
      +repeat(12,i=>text(Math.sin(i*Math.PI/6)*38,Math.cos(i*Math.PI/6)*-38+4,i||12,12,ink,'font-weight="bold"'))
      +line('M0 0-13 25M0 0-35 11',ink,4)+line('M-2 8 7-35','#ad4a3e',1.9)
      +dot(0,0,4,tone('brass'),ink,1)+line('M-58-10Q-42-67 17-57','#ffdea280',3);
  }
  function picture(x,y,angle,type) {
    return group(x,y,rect(-30,-38,65,84,1,'#17192e77')
      +rect(-33,-42,65,85,1,'#ffe3b2','#673f45',1.8)
      +(type==='bay'?
        rect(-28,-37,55,57,1,tone('window'))+dot(8,-16,8,'#ffe6a2')
        +shape('M-28-15-16-22-2-9 10-12 27-22V19H-28Z','#725174')
        +rect(-28,0,55,20,0,tone('water'))+shape('M-21 7h30l-5 5h-20Z','#3a2f51')
        +line('M-5-7V7h-5','#f5d399',2)
        :repeat(8,i=>line(`M-25 ${-28+8*i}h${rand(15,48)}`,'#a06959',1.1))
        +line('M-25-14q15-9 27-3t16-8M-10 30q13-20 19-4t11-5','#43516c',1.6))
      +dot(0,-37,4,'#bd5945',ink,1.4)+dot(-1,-38,1.5,'#ffbf6a'),angle);
  }
  function lamp() {
    return ellipse(1337,462,68,13,tone('shade'))
      +shape('M1312 463q5-23 32-19 17-1 24 19Z',tone('lamp'),ink,2.5)
      +line('M1342 445 1375 329 1301 265',ink,11)
      +line('M1342 445 1375 329 1301 265','#df8452',6)
      +line('M1354 412 1381 327 1325 273','#ffb467',2)
      +dot(1375,329,10,tone('brass'),ink,3)+screw(1375,329,5)
      +line('M1299 268q-10-19-24 11','#382039',10)
      +group(1273,301,
        rect(-14,-38,28,21,5,tone('lamp'),ink,2.7)
        +shape('M-43 8Q-29-26 0-26T43 8Z',tone('lamp'),ink,3)
        +line('M-34-1q12-19 37-21','#ffcd87',3)
        +ellipse(0,8,45,11,'#ffb246',plum,3)
        +ellipse(0,9,39,7,'#ffef9f')
        +ellipse(0,12,13,9,'#fffada'),28);
  }
  function pencilJar() {
    return repeat(6,i=>group(-12+i*5,0,
      rect(-3,-rand(49,60),6,64,1,pick(['#eac863','#ee7357','#447780']),ink,1.4)
      +shape('M-3-50 0-65 3-50','#ffdfa0',plum,1.5)+line('M0-65v3',ink,2),-22+9*i))
      +shape('M-21-26h42L16 17Q0 21-16 17Z',tone('plantpot'),ink,2.5)
      +ellipse(0,-24,20,4,'#73aba3')
      +line('M-14-18l3 27m4-23 2 24m5-24v25m8-25L6 10m8-24-2 21','#274556',1.7);
  }
  function workbench() {
    const wall=rect(1053,39,154,7,1,'#1b2234a6')
      +books(1044,112,8,.89)+closedBook(1144,112,65,'#bf5d4c')
      +closedBook(1148,97,53,'#395e66')+closedBook(1139,82,69,'#e99863')
      +rect(1028,111,196,14,3,tone('wood'),ink,2.5)
      +shape('M1041 125h16l-16 26Zm151 0h18v26Z',tone('brass'),plum,1.8)
      +`<g id="obj-clock">${group(1314,137,clock(),0,.9)}</g>`
      +`<g id="obj-nail">${group(1100,182,
         shape('M-39-21-16-5Q14-29 40 0 15 23-16 5L-39 21Q-31 0-39-21Z','#b7cab83d')
         +line('M-28-14l12 9m15-8q6-3 15-1m16 5 7 6M-27 13l9-7','#b2b49a7e',1.7)
         +dot(2,4,7,'#14213780')+screw(0,0,6))}</g>`
      +picture(1190,205,-8,'bay')+picture(1108,272,6)+picture(1049,266,-7,'bay')+picture(1177,294,6)
      +foliage(1404,66,.77,'plantpot',12)+vine(1386,68,8,1)+vine(1410,53,13,-.1);
    const furniture=ellipse(1195,628,268,62,tone('shade'))
      +rect(1014,466,358,67,5,tone('desk'),ink,3)
      +rect(1016,523,24,112,3,tone('shelf'),ink,3)
      +rect(1203,477,176,161,5,tone('desk'),ink,3)
      +repeat(3,i=>group(1213,488+i*48,
         rect(0,0,154,44,4,tone('drawer'),ink,2.5)+rect(7,6,140,31,3,'none','#ed9c646b',1.4)
         +rect(56,15,43,12,3,tone('brass'),plum,1.9)
         +line('M64 22h26','#663444',2.4)))
      +rect(1046,492,147,35,3,tone('drawer'),ink,2.5)
      +rect(1094,502,45,11,3,tone('brass'),plum,2)
      +rect(1036,548,11,64,3,'#4e2838',ink,2)
      +line('M1042 596h162','#5b3040',11)
      +shape('M1015 453h363l25 23H989Z',tone('trim'),ink,3)
      +rect(988,475,415,15,4,tone('wood'),ink,3)
      +line('M997 475h395','#ffc686',3)
      +shape('M1226 462l74-6 28 15-76 4Z','#ffd39c',plum,1.6)
      +line('M1252 463l42-3m-36 6 36-2m-30 6 20-2','#a4765b',1.5)
      +group(1280,433,pencilJar())
      +recorder()
      +`<g id="obj-lamp">${lamp()}</g>
        <g id="lampGlow">
          ${shape('M1230 290 1305 327 1332 472 1043 471Z',tone('lamplight'))}
          ${ellipse(1263,307,171,168,tone('lampHalo'))}
          ${ellipse(1219,465,177,35,tone('sunbeam'))}
        </g>`;
    return wall+furniture;
  }
  function chair() {
    return ellipse(992,678,141,33,tone('shade'))
      +line('M942 563 918 673M1054 557l21 112m-129-100-3 77m85-87 5 79',ink,18)
      +line('M942 563 918 673M1054 557l21 112m-129-100-3 77m85-87 5 79',tone('wood'),12)
      +line('M926 629l140 1','#643047',7)
      +shape('M922 477Q904 418 941 414L1034 408Q1072 404 1062 453L1054 546H933Z',tone('wood'),ink,4)
      +shape('M933 464Q919 433 946 429L1031 424Q1054 424 1051 450L1041 530H944Z',tone('red'),plum,3)
      +line('M951 435l80-5q13 1 11 22l-5 49','#f89c69',3)
      +shape('M921 547Q912 541 928 527L1053 520Q1075 531 1079 551L1071 571 919 578Z',tone('red'),ink,3)
      +rect(912,551,169,25,10,tone('wood'),ink,3)
      +line('M921 554l150-3','#f6a96a',3);
  }
  function cushion(x,y,s,angle,color='pillow',pattern=false) {
    const body=shape('M-50 2Q-56-26-52-43-50-47-39-42-14-48 38-42 51-47 52-41 47-8 54 28 58 47 45 39 5 47-43 39-55 45-52 33Z',tone(color),ink,2.5)
      +line('M-47-37Q-4-43 38-36L49-37M-48-34Q-43 2-47 32Q-9 39 43 34','#f9d99b73',2.3)
      +line('M-42-33l12 11m70-9-11 9m13 51-11-8m-71 9 10-12','#422c4573',2)
      +(pattern?shape('M0-29 9-9 28 0 9 9 0 29-9 9-28 0-9-9Z','#f4bd7e',plum,1.1)
        +shape('M0-17 6-5 16 0 5 5 0 17-5 5-16 0-5-5Z','#b75847')+dot(0,0,4,'#ffe8a4')
        +repeat(4,i=>group(0,0,dot(18,18,3,'#f9d390'),90*i)):'');
    return group(x,y,body,angle,s);
  }
  function cat() {
    const body=ellipse(0,10,75,18,'#211d36a6')+
      shape('M-57 2Q-58-28-25-40 7-58 45-39T66 4Q51 29-10 21L-30 19Z',tone('catcoat'),ink,3)
      +shape('M19-45q6 17 20 24-6-8-7-21M3-45q4 21 15 25-2-15 0-24m32 10q0 8 10 16l-2-11','#b9503e')
      +ellipse(13,1,39,16,'#ffe1a5')
      +shape('M-61-27-67-49Q-68-58-58-52L-40-39Q-31-42-18-36L-4-47Q5-55 2-41L-1-18Q8 5-15 13-38 23-61 8-72-1-61-27Z',tone('catcoat'),ink,3)
      +shape('M-59-31-62-45-49-36ZM-15-32-3-41-6-27Z','#b5514a')
      +shape('M-43-38q4 14 9 15l4-16m2 0q1 10 5 14l4-11','#b95340')
      +shape('M-60-8q7-6 15 0 11-10 16 0 20-3 16 10-9 16-36 9Z','#ffe3aa')
      +line('M-57-14q5 7 13 1m17 1q8 6 14-1M-42 0q4 5 7 0 4 5 7 0M-35-3V0',ink,2.6)
      +shape('M-40-6h10q-5 8-10 0',plum)
      +line('M-55-3-77-7m22 8-21 3m51-7 21-4m-21 9 19 3','#fff1c6',1.5)
      +ellipse(-5,12,17,8,'#ffe5b6',plum,1.5)
      +`<g id="tail">${line('M60-10Q69 17 35 18L9 16',ink,19)+line('M60-10Q69 17 35 18L9 16','#df804b',14)
       +line('M9 16l10 1','#ffe2ac',14)+line('M33 12v11m13-12 2 10m6-17 7 6','#ac473e',5)}</g>`;
    return group(540,505,body,-3,.96);
  }
  function bed() {
    const blanket = shape('M699 489Q814 477 886 493L899 516 902 587Q891 596 875 589 855 601 836 590 820 598 802 590 793 593 780 590L771 521Z',tone('blue'),ink,3)
      +shape('M700 489Q783 472 881 491l19 25-127 5Z','#49839a',plum,1.6)
      +line('M746 489l49 29 7 70m-17-102 34 31 5 72m-5-100 22 28 2 73m4-100 16 25 3 73m7-97 11 25 5 72','#74b1ac',3)
      +shape('M779 554h120l1 20H780Z',tone('stitch'))
      +repeat(18,i=>line(`M${781+i*7} 589l2 ${rand(3,11)}`,'#b3c9b0',1.5));
    return ellipse(714,604,353,52,tone('shade'))
      +rect(423,488,531,117,15,tone('shelf'),ink,4)
      +rect(431,542,514,55,6,tone('wood'),ink,3)
      +repeat(3,i=>group(440+i*165,549,
        rect(0,0,157,39,5,tone('drawer'),plum,2)
        +rect(61,14,36,9,3,tone('brass'),plum,1.6)))
      +rect(423,437,533,97,21,tone('seat'),ink,3)
      +rect(420,492,534,51,17,tone('pillow'),ink,3)
      +line('M434 526Q696 534 941 523','#77b0a7',3.3)
      +line('M428 510q61 7 99 0l280 3 141-5','#233450',2.3)
      +cushion(492,462,1,-11)+cushion(596,467,.85,5,'red',true)
      +cushion(878,459,1.04,13,'red')+cushion(813,460,.81,-7,'pillow',true)
      +blanket+`<g id="obj-cat">${cat()}</g>`;
  }

  function mug(color,flip=false) {
    const handle = line('M19-8Q49-17 42 5T17 17',ink,12)
      +line('M19-8Q49-17 42 5T17 17',tone(color),7);
    return ellipse(0,27,42,10,shadow)
      +(flip?`<g transform="scale(-1 1)">${handle}</g>`:handle)
      +shape('M-28-16h56L23 18Q19 27 0 27T-23 18Z',tone(color),ink,2.4)
      +line('M-24-3q23 10 48 0M-22 8q21 9 44 0','#ffe9b3',3)
      +ellipse(0,-16,28,8,'#ffe2b7',plum,2.3)
      +ellipse(0,-15,23,5,'#693145')
      +line('M-15-16q13-4 24-1','#cd7851',1.8);
  }
  function cake() {
    return ellipse(0,9,65,21,'#38243e8a')
      +ellipse(0,5,62,20,tone('blue'),ink,2.5)
      +ellipse(0,2,58,18,'#8fbdc0',ink,1.3)
      +shape('M-45-21 45-23V1C41 16-43 18-45 0Z','#7c3439',ink,2.3)
      +shape('M-44-13Q-40-7-26-6T43-13V-1Q33 6 6 6T-42 1Z','#cd7142')
      +ellipse(0,-21,45,13,'#ea9b4e','#602b37',2.4)
      +repeat(9,i=>{
        const angle=i*Math.PI*2/9;
        return group(Math.cos(angle)*29,-21+Math.sin(angle)*7,
          shape('M-10-1q6 8 19 1-13 2-17-4Z','#ffd17a','#b45236',1),Math.sin(angle)*12);
      })
      +shape('M-1-20l36 7 4 13q-19 8-29 7L4-12Z','#924333','#914638',1)
      +shape('M0-20 14-8V8Q26 8 36 4L36-13Z','#ffcd7b','#a65038',1.45)
      +line('M13 1l20-4','#cf6041',2)
      +dot(0,-22,4,'#ffe694');
  }
  function table() {
    return ellipse(720,688,232,57,tone('shade'))
      +line('M608 590 582 691M830 587l39 104m-149-78v51',ink,25)
      +line('M608 590 582 691M830 587l39 104m-149-78v51',tone('wood'),18)
      +line('M585 676l-4 15m283-15 5 15',tone('brass'),18)
      +shape('M539 565v22q11 46 182 46t177-46v-22Z',tone('shelf'),ink,3)
      +ellipse(718,570,180,51,tone('wood'),ink,3)
      +ellipse(718,567,176,49,'#cf8252','#ffe1a0',2)
      +ellipse(718,567,152,42,'none','#a75848',2)
      +shape('M637 533Q696 516 787 523L815 609 815 655Q807 667 778 659L758 665 726 661 695 666 667 663 645 668 634 660 639 609Z',tone('gingham'),'#7a3840',2.3)
      +shape('M639 611Q738 624 815 608L815 654Q783 665 756 659T636 661Z','#7c334c42')
      +line('M641 611Q721 622 810 609','#ffe7aa',3)
      +line('M663 621l-3 32m109-31 6 26m20-31 2 38','#9145377d',2.2)
      +`<g id="obj-blue">${group(640,551,mug('blue'),0,.92)}</g>`
      +`<g id="obj-tea">${group(807,549,mug('red'))}</g>`
      +`<g id="obj-cake">${group(711,583,cake())}</g>`
      +group(614,584,ellipse(0,0,20,6,'#6532456b')
        +dot(1,-11,16,tone('jacket'),plum,2)+line('M0-25q2-9 12-6','#376760',4))
      +repeat(7,()=>dot(rand(758,793),rand(581,598),rand(1,2.8),pick(['#ad4b37','#ffe29c'])));
  }
  function sill() {
    const bird=line('M529 188v40','#574053',1.2)
      +dot(529,200,3,'#f1bc72',plum,1)
      +group(528,236,shape('M-25-3-7-2 2-17 8-3 23-10 15 3 2 11-11 5Z','#ffdeac',plum,1.9)
        +shape('M-12 5 0-19 8-3Z','#fff2c6',plum,1.2)
        +shape('M-10 3 1 11 15-1Z','#d08b67')
        +line('M2-16 0 2M0 10 8-3','#a3695c',1.1),-13);
    const chime=line('M1 0v48','#513445',1.7)
      +shape('M-4 6 0 0 4 6V12H-4Z',tone('brass'),plum,1)
      +shape('M0 24-15 48H15Z',tone('brass'),plum,2)
      +line('M-12 49v30M0 49v42m12-42v33','#523445',1.4)
      +rect(-15,58,6,29,2,tone('brass'),plum,1)+rect(9,60,6,31,2,tone('brass'),plum,1)
      +shape('M0 79 6 88 0 98-6 88Z','#6cb9a9',plum,1.5);
    const vase=shape('M-12-52h24l-4 14q24 22 8 36Q4 4-16-2q-15-14 8-36Z',tone('plantpot'),ink,2.2)
      +line('M-10-51h20m-23 27q12 5 27 0','#f4e3a9',2.4)
      +repeat(5,i=>group(0,-52,line('M0 2q-8-27 4-42','#305b4b',2.3)
        +ellipse(-7,-16,5,10,'#4d8b63',plum,1)
        +group(4,-42,repeat(6,j=>group(0,0,ellipse(0,-6,3,6,pick(['#ffcc6d','#fda554','#ffe7a7']),'#af513f',.7),j*60))
          +dot(0,0,4,'#954538')),i*22-44,rand(.71,1.27)));
    return '<g id="obj-bird">'+bird+'</g>'+group(535,407,vase,0,.79)
      +group(933,184,chime,-4,.82)
      +closedBook(861,407,83,'#d67552')+closedBook(865,393,70,'#477577')
      +group(897,378,shape('M-22 0h44l-9-13h-25Z',tone('brass'),ink,2)
        +dot(0,-22,18,tone('blue'),ink,2.2)+dot(0,-22,14,tone('window'),plum,1)
        +shape('M-9-20 9-21 5-16-4-16Z','#fbefd2')+shape('M0-21v-11l7 11Z','#ffd089'));
  }
  function foreground() {
    return ellipse(1302,700,140,41,tone('shade'))
      +foliage(1333,699,1.47,'plantpot',16)
      +group(1179,685,closedBook(-52,0,97,'#c4674e')+closedBook(-47,-15,99,'#356d72')+closedBook(-57,-30,91,'#b17153')
        +group(-45,-42,line('M10 0q21-12 39 3Q67-8 92 0','#6c3a42',9)
        +line('M10 0q21-12 39 3Q67-8 92 0','#efc797',6)),4,1.06)
      +ellipse(230,716,170,41,tone('shade'))
      +group(233,680,
          shape('M-60-16H64L51 25Q0 41-47 27Z','#8a4c44',ink,3)
          +ellipse(0,-17,62,15,'#35253c',ink,3)
          +repeat(9,i=>line(`M${-51+i*13} -10l${6-i*1.6} 37`,'#ddb06e',3))
          +repeat(4,i=>line(`M${-55+i*2} ${-5+i*8}q58 15 ${112-i*3} 0`,'#c47b4e',3))
          +repeat(5,i=>group(-40+i*20,rand(-18,-31),
            shape('M-18 2Q-22-9-9-14-2-26 5-14 24 2 14 12T-16 12Z',i%2?tone('jacket'):tone('leaf'),plum,2)
            +line('M0-16q-3-7 4-12','#42243a',3)+ellipse(7,-24,7,3,'#467c62'),rand(-24,22)))
          +line('M-58-10Q-4 8 58-10','#efb975',6)
          +line('M-45-18Q-43-90 5-85 45-82 45-18','#653542',9)
          +line('M-45-18Q-43-90 5-85 45-82 45-18','#db995d',4),-5,1.04)
      +ellipse(42,745,160,52,tone('shade'))
      +foliage(42,807,1.62,'clay',10)
      +ellipse(1443,753,152,62,tone('shade'))
      +foliage(1454,823,1.3,'clay',13);
  }

  function eveningLight() {
    // Narrow reflections from the window catch the boards and the bed frame.
    return shape('M513 608H582L352 760H230ZM613 608H691L596 760H464ZM772 608H859L1040 760H879Z','#ffd68a13')
      +line('M299 731h69m23-10h52m413-69h118m36 16h52m-678-17h92','#ffc27736',2)
      +line('M480 543h76m302 0h46M854 492h41M1095 476h75','#ffdd988a',2)
      +ellipse(738,420,427,88,tone('sunbeam')).replace('<ellipse','<ellipse opacity=".31"')
      +ellipse(729,582,298,140,tone('sunbeam')).replace('<ellipse','<ellipse opacity=".17"');
  }

  function raincoat() {
    return line('M-10-59q10-20 20 0',ink,8)+line('M-10-59q10-20 20 0','#ffaf3a',4)
      +shape('M-22-42-43-33Q-50-26-52-6L-64 32-44 42-32 19-38 61Q1 75 40 61L35 11 47 39 65 30Q57-7 44-33L23-42Z',tone('jacket'),ink,3.2)
      +shape('M-24-41Q-8-48 21-42L29-16 12-24-3-5-25-23Z','#e77e2d',plum,2.4)
      +shape('M-25-38Q-44-63-7-65 31-69 31-44L12-25-4-16Z',tone('jacket'),ink,2.7)
      +shape('M-21-46Q-5-65 26-46L-4-22Z','#a84e33',plum,2.2)
      +line('M-23-50Q0-66 23-51M-31-31q-9 5-14 28M-57 22l16 8m87-2 14-7','#ffe991',3.3)
      +line('M-30-13l-3 33m66-30 3 26M-4-18 2 62m-35-9q32 10 69 0','#ae502f',2)
      +shape('M12 16l18-3 3 19-8 8-10-3Z',tone('jacket'),'#ad4b2d',1.9)
      +shape('M-28 15l16 4-3 19-10 2-6-10Z',tone('jacket'),'#ad4b2d',1.9)
      +line('M13 19l17-3M-28 18l14 3','#ffe8a3',2)
      +repeat(5,i=>dot(3,-11+i*14,2.6,'#674244',ink,1))
      +shape('M16-8h12L23 4Z','#f3e7ad','#9f573b',1.3);
  }
  function fish() {
    return shape('M-41-22Q-27-19-17-9 21-35 45 0 15 34-17 9-26 17-41 22L-39 4-33 0-40-6Z',tone('fish'),ink,2.7)
      +line('M20-15Q10 1 21 15M-14-9q9 10 0 18M-4-11q8 11 0 22m9-23q8 12 0 24','#ad5d37',2)
      +dot(28,-3,5,'#5e3a39',plum,1.7)+dot(29,-4,2,'#fff6b8')
      +line('M36 5l5-3M-34-12l10 9m-10 14 11-8','#fbdf83',2)
      +line('M-9-9Q8-22 24-13','#fff5a9',2.5)
      +dot(-15,0,2,'#aa6541');
  }
  function spoon() {
    return ellipse(0,-29,11,17,tone('metal'),ink,2.7)
      +shape('M-4-15Q-2-10-5 30-7 44 0 44T5 30L3-15Z',tone('metal'),ink,2.5)
      +ellipse(0,-30,7,11,'#6b8ca1')
      +line('M-4-25q-2-8 4-13M0-11v30','#fffde0',2.4);
  }
  const pieces = {coat:raincoat(),spoon:spoon(),reel:`<g class="reel rightReel">${reel(true)}</g>`,fish:fish()};
  const piece = (id,x,y,angle=0,s=1) => group(x,y,pieces[id],angle,s);
  function paint() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 760" stroke-linecap="round" stroke-linejoin="round">
      ${defs}
      ${background()}
      ${windowFrame()}
      ${curtains()}
      ${doorway()}
      ${bookcase()}
      ${workbench()}
      ${sill()}
      ${rug()}
      ${bed()}
      ${chair()}
      ${table()}
      ${foreground()}
      <g id="objects"></g>
      <g id="evening" pointer-events="none">
        ${rect(0,0,1440,760,0,tone('vignette'))}
        ${eveningLight()}
        ${repeat(77,()=>{
           const x=rand(89,1380),y=rand(90,567);
           return dot(x,y,rand(.45,1.7),pick(['#ffcb7c77','#ffe3ad5c','#ffe0a377']));
         })}
      </g>
    </svg>`;
  }
  function texture() {
    const tile=document.createElement('canvas');
    tile.width=tile.height=156;
    const ctx=tile.getContext('2d');
    const data=ctx.createImageData(156,156);
    for(let i=0;i<data.data.length;i+=4) {
      data.data[i]=data.data[i+1]=data.data[i+2]=rand(0,1)<.48?12:255;
      data.data[i+3]=rand(0,15);
    }
    ctx.putImageData(data,0,0);
    return tile.toDataURL();
  }
  function pip() {
    const edge='#1c253a';
    return `<svg viewBox="0 0 120 118" stroke-linecap="round" stroke-linejoin="round">
      <defs>${gradient('bone','fffbe7 f2e7d5 b5b3b8')+gradient('mask','394e63 112136 111e30')}</defs>
      ${ellipse(59,109,48,7,'#090d1d8a')}
      ${line('M64 32 73 9',edge,8)+line('M64 32 73 9','#ddd7c3',4)}
      ${dot(73,10,8,'#ff7c42',edge,2)+dot(71,7,3,'#ffdd9e')}
      ${group(42,97,rect(-10,-13,20,24,9,tone('bone'),edge,2.5),12)}
      ${group(78,97,rect(-10,-13,20,24,9,tone('bone'),edge,2.5),-12)}
      ${rect(32,59,56,39,19,tone('bone'),edge,2.5)}
      ${group(26,79,rect(-8,-15,17,28,8,tone('bone'),edge,2.4),25)}
      ${group(99,77,rect(-8,-17,17,29,8,tone('bone'),edge,2.4),46)}
      ${group(60,53,
        rect(-55,-11,17,26,8,'#f09154',edge,2.4)+rect(38,-11,17,26,8,'#f09154',edge,2.4)
        +shape('M-47 0Q-47-33 0-33T47 0Q47 27 0 27T-47 0Z',tone('bone'),edge,2.5)
        +shape('M-37 1Q-37-23 0-23T37 1Q37 19 0 19T-37 1Z',tone('mask'),'#888e92',2)
        +line('M-29-9Q-23-18-6-18','#526f83',3.5)
        +`<g id="gaze"><g id="eyes">${rect(-21,-10,8,17,4,'#99fcff')+rect(12,-10,8,17,4,'#99fcff')}</g></g>`
        +`<g id="smile">${line('M-23 0q6-13 12 0m22 0q6-13 12 0','#a2fcff',4.4)}</g>`
        +line('M-5 3q5 7 10 0','#a4f8fc',2.6)
        +line('M-28 7h3m49 0h3','#fb9474',2.8),-5)}
      ${rect(55,84,11,6,3,'#f37d45','#995f58',1)}
    </svg>`;
  }
  return {paint,texture,pip,piece};
})();

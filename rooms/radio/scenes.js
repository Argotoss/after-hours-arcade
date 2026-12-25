(() => {
  'use strict';
  const ink = '#0c1834', dusk = '#23345b', milk = '#fff2bf', gold = '#ffc570', mint = '#84d8c0';
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const path = (d, c, opacity = 1) => `<path d="${d}" fill="${c}" opacity="${opacity}"/>`;
  const line = (d, c, width = 1, opacity = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" opacity="${opacity}"/>`;
  const box = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot = (x,y,r,c,a=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`;
  const group = (t,s) => `<g transform="${t}">${s}</g>`;
  const move = (cls,s) => `<g class="rs-${cls}">${s}</g>`;
  const glow = (x,y,r,c) => dot(x,y,r*1.65,c,.07)+dot(x,y,r*1.22,c,.11)+dot(x,y,r,c);
  // Use fixed coordinates so switching back to a station restores the same sky.
  const hash = i => Math.abs(Math.sin(31.719*i+19.2)*8317.27)%1;
  const star = (x,y,r,c=milk) => group(`translate(${x} ${y}) scale(${r})`,
    path('M0 -1Q.07 -.1 .74 0Q.07 .1 0 1Q-.07 .1 -.74 0Q-.07 -.1 0 -1',c));
  const stars = () => repeat(87,j=>dot(Math.round(hash(j)*500),Math.round(hash(j+121)*147),.35+j%4*.23,milk,.75))+
    move('shine',star(89,47,5)+star(224,26,4)+star(407,31,5)+star(129,91,4)+star(473,78,3));
  const pines = (x,y,h,c=ink) => group(`translate(${x} ${y}) scale(${h/100})`,
    path('M-3 0V-12L-24 -9 -12 -32 -19 -29 -8 -55 -13 -50 0 -100 13 -50 8 -55 20 -29 12 -32 24 -9 3 -12V0Z',c));
  const water = y => box(0,y,500,240-y,'url(#RSsea)') +
    repeat(67,i=>box(Math.floor(hash(i)*500),Math.round(y+hash(i+80)*(240-y)),4+i%22,.7,i%3?'#456588':'#77949e'));
  const boat = (x,y,k) => group(`translate(${x} ${y}) scale(${k})`,
    path('M-42 12L4 10 46 12 23 14H-28ZM-23 18H27L5 20H-15ZM-11 24H16L-7 26Z',ink,.65)+
    move(k<1?'drift':'sail',
      line('M-34 -2L0 -66 37 -2M0 1V-72',ink,1.3)+
      path('M3 -65Q9 -37 35 -7L3 -5Z',milk)+path('M-3 -56Q-10 -25 -32 -6L-3 -8Z','#ff9e7b')+
      path('M3 -30L3 -5 35 -7Q16 -9 3 -30Z','#ffd188')+
      path('M0 -72L17 -68 0 -64Z','#ff7662')+dot(0,-72,1.5,milk)+
      path('M-23 0L-18 -6H4L13 0Z',ink)+box(-15,-4,9,3,gold)+
      path('M-42 -2Q-5 2 43 -2L30 10H-29Z', ink)+line('M-37 2Q0 6 39 2',gold,1.7)+
      glow(29,-3,1.65,gold)));

  function moonpool() {
    const village = repeat(20,i=>{
      const x = 340+i*8, y = 139-Math.floor((x-340)*.12+hash(i)*9);
      return group(`translate(${x} ${y})`,path('M0 14V0L5 -5 10 0V16Z',dusk)+box(2,1,2.4,2.6,i%4?gold:mint));
    });
    return glow(298,76,45,milk)+
      path('M253 80Q271 115 320 103Q305 116 282 112Q264 107 253 80','#ffcd8d',.5)+
      path('M0 92Q57 65 93 79T180 96L217 98H0ZM322 87L353 84Q367 76 386 81Q416 74 432 85L481 88Z','#ffbd9e',.5)+
      path('M0 82Q67 65 137 101T283 139Q330 137 393 99T500 67V154H0Z','#565281')+
      path('M0 97Q61 94 102 116Q141 131 203 139L261 143H0ZM320 142Q378 135 425 105L500 85V151Z','#294368')+
      village+path('M0 106L42 111 79 133 150 138 201 143H0ZM335 143L401 134 453 129 500 104V146Z',ink)+
      repeat(13,i=>pines(i*7,121+i*1.6,14+hash(i)*34))+
      water(143)+line('M141 143H380',gold,1.3)+
      move('shine',repeat(25,i=>{
        const w = Math.round((1-hash(i)*.78)*(68-i*1.3));
        return box(Math.round(296-w/2+hash(i+40)*30-15),145+i*3.9,w,1+i%3*.55,i%4?gold:milk,1);
      }))+
      repeat(14,i=>box(356+i*10,146+hash(i)*11,i%4+2,1,gold))+
      boat(368,161,.58)+boat(96,154,.35)+boat(202,189,1.16)+
      line('M113 58q6 -3 10 2q3 -7 10 -7M142 66q5 -3 9 2q3 -6 9 -6M114 72q4 -2 7 2q2 -5 7 -5',ink,1.6)+
      path('M0 208Q49 199 106 233L154 240H0ZM500 198L467 202 442 212 420 214 392 232 348 240H500Z',ink)+
      repeat(9,i=>line(`M${461+i*6} 227q${-28+i*5} -30 ${-27+i*4} ${-38-i%4*10}`,ink,2.6));
  }

  function express() {
    const cars = repeat(4,i=>group(`translate(${i*91} 0)`,
      box(0,0,89,29,'#df655a',5)+box(0,4,89,16,ink,2)+
      repeat(7,j=>box(5+j*12,7,8,9,(i+j)%4?milk:gold,1))+
      path('M0 5L4 0H85L89 5ZM0 22H89V24H0Z','#ffae79')+
      line('M79 4V26M73 4V26',ink,.8)+box(8,28,14,4,ink,2)+box(66,28,14,4,ink,2)));
    const bridge = repeat(6,i=>group(`translate(${i*90-15} 0)`,
      path('M0 115V0H90V115H81V57A36 36 0 0 0 9 57V115Z',ink)+
      line('M4 115V57A41 41 0 0 1 86 57V115', '#3c3a5e',2)+box(0,7,90,2,'#75445c')));
    return glow(329,73,36,gold)+
      path('M0 80L55 52 102 73 176 21 198 47 210 42 260 94 283 82 338 117 409 67 428 74 481 38 500 52V240H0Z','#665080')+
      path('M108 69L176 21 198 47 210 42 248 83 207 55 215 68 180 43 171 62 163 49 146 67 149 55ZM382 86L409 67 428 74 481 38 500 52V66L482 54 476 70 469 60 437 86 413 78Z','#ffac8e')+
      path('M176 21L163 49 146 67 149 55 108 69 60 114 100 117 139 93Z','#3c3866')+
      path('M0 76L65 118 80 96 130 127 202 83 277 136 302 125 361 152 441 113 500 77V240H0Z','#39355e')+
      path('M0 181L119 127 173 164 248 136 345 204 400 166 500 132V240H0Z','#27294b')+
      path('M0 226L278 196 500 220V240H0Z','#925872')+
      group('translate(0 164) rotate(-5)',bridge+
        move('rail',group('translate(-8 -32)',cars+
          path('M362 0H402Q418 0 440 27L437 30H362Z','#e46951')+
          path('M385 4H413L427 17H385ZM365 4H380V17H365Z',ink)+
          path('M365 22H434L436 24H365Z',gold)+box(378,28,29,4,ink,2)+
          path('M433 22L540 5V43L433 26Z',milk,.32)+glow(434,24,3,milk)))+
        line('M0 -1H509',gold,1.3)+line('M0 -47Q60 -30 133 -46T293 -49T505 -51',ink,1.25)+
        repeat(4,i=>group(`translate(${50+141*i} 0)`,path('M0 0V-59H3L5 0Z',ink)+line('M-6 -54H18L3 -43',ink,2))))+
      repeat(23,i=>pines(i*24,264,36+hash(i)*41+Math.max(0,Math.abs(255-i*24)-160)*.88));
  }

  function glasshouse() {
    const leaf = (x,y,angle,size,c,vein) => group(`translate(${x} ${y}) rotate(${angle}) scale(${size})`,
      path('M0 0C-25 -14 -41 -47 -20 -84Q-8 -99 0 -125Q7 -107 19 -92C43 -59 22 -12 0 0Z',c)+
      line('M0 0Q-5 -54 0 -112M-2 -34L-24 -57M-2 -52L-23 -78M-2 -73L-16 -90M-2 -45L22 -68M-2 -64L19 -88',vein,1.6,.68));
    const vine = (x,y,n) => group(`translate(${x} ${y})`,
      line(`M0 0q-10 33 0 ${n*10}`,'#163e49',2)+
      repeat(n,i=>group(`translate(-4 ${10*i}) scale(${i%2?1:-1} 1)`,
        path('M0 0Q17 -4 17 14Q6 16 0 0Z',i%3?'#237169':'#4a9b79'))));
    const blossom = (x,y,size) => group(`translate(${x} ${y}) scale(${size})`,
      line('M0 87Q6 40 0 0','#81c19a',2)+
      path('M0 0Q-16 -17 -11 -34Q0 -29 2 -12Q6 -29 21 -34Q18 -18 13 -14L32 -21Q22 -2 0 0Z','#ff9d64')+
      path('M-16 -13Q-4 -5 22 -10Q0 15 -16 -13Z','#ee5b59')+
      path('M-3 -12L2 -41 7 -14Z',gold));
    const dome = line('M-8 168Q-8 11 250 5Q508 11 508 168M0 152H500M0 80H500M250 5V157',ink,4)+
      repeat(6,i=>line(`M250 5Q${i*84+40} 21 ${i*84+40} 149V240`,dusk,3))+
      line('M5 140H495M30 72H470M104 39H396',ink,1.6)+
      path('M0 0H500V110Q454 6 250 7Q46 6 0 110Z','#153149');
    const pot = group('translate(367 74)',line('M-20 1L0 -61 20 1M0 -61V-92',ink,1.7)+
      leaf(-4,3,-47,.32,'#155552',mint)+leaf(0,0,17,.4,'#236557',mint)+
      path('M-23 0H23L14 21H-14Z','#b74e53')+box(-25,-3,50,6,'#ffb074',2)+vine(17,4,6));
    const banks = repeat(2,bank=>group(bank?'translate(500 0) scale(-1 1)':'translate(0 0)',
      repeat(12,i=>leaf(14+i*18,229+bank*10,hash(i+bank)*89-46,.56+hash(i+30+bank)*.68,
        ['#4cbba2','#258a7e','#185f68'][i%3],mint))+
      path('M0 164Q138 192 245 240H0Z','#113545')+
      repeat(9,i=>leaf(25+i*21,257,hash(i+bank+57)*100-46,.43+hash(i+bank+10)*1.05,
        ['#164351','#0c2538','#106065'][i%3],'#388c84'))+
      blossom(83,139+bank*15,.81)+blossom(156,183-bank*25,1.12)+blossom(197,193+bank*21,.6)+
      repeat(6,i=>leaf(5+i*39,265,hash(i+8)*110-55,.43+hash(i+bank+8)*.45,ink,'#236267'))));
    return glow(273,96,39,milk)+
      path('M0 161Q180 91 257 154Q379 95 500 166V240H0Z','#328a84')+
      path('M229 156H277L373 240H135Z','#f0b37b')+
      line('M212 173H297M188 194H322M160 219H350','#986b66',2)+
      dome+path('M280 39H354L245 240H100Z',milk,.11)+
      vine(109,2,10)+vine(138,6,6)+vine(443,5,14)+pot+banks+
      move('shine',repeat(14,i=>glow(103+hash(i)*312,106+hash(i+40)*102,1.35,milk)))+
      move('sail',group('translate(255 122) rotate(-17)',path('M0 0Q-23 -24 -15 -3Q-13 9 0 2Q19 11 18 -15Q3 -9 0 0Z','#ff7759')+line('M0 6V-4',ink,1.6)));
  }

  function signal() {
    const planet = group('translate(390 58) rotate(-23)',
      line('M-54 0A54 8 0 0 1 54 0','#ff976d',3)+
      glow(0,0,26,'#ffb088')+path('M-26 0Q0 6 26 0A26 26 0 0 1 -26 0Z','#d56a80')+
      line('M-21 -12Q-3 -8 19 -12',milk,2,.75)+
      line('M-54 0A54 8 0 0 0 54 0',milk,3.8)+line('M-59 0A59 11 0 0 0 59 0',gold,.8));
    const dish = (x,y,k) => group(`translate(${x} ${y}) scale(${k})`,
      path('M-46 88L-9 12H9L45 88H31L0 34 -30 88Z',ink)+
      line('M-27 56H24M-33 76L22 54M33 76L-22 54M-20 87H21',ink,4)+
      box(-52,81,104,10,ink)+
      group('rotate(31)',line('M-82 0L0 -66 82 0M0 -66V5',ink,3)+
        path('M-93 0H93C65 74 -65 74 -93 0Z',ink)+
        line('M-81 4Q-4 94 81 4M-47 4Q0 103 47 4M0 4V53M-70 23H70M-54 38H54','#474378',2)+
        line('M-93 0H93',mint,4)+line('M0 -66V-19',mint,1.3)+
        box(-6,-68,12,10,ink,2)+move('shine',glow(0,-68,3.4,'#ff7969'))));
    return path('M0 97Q182 81 255 0H351Q181 125 0 155Z','#9c79cf',.12)+
      repeat(70,i=>dot(Math.round(hash(i)*250),Math.round(129-hash(i)*105-hash(i+80)*50),.45,milk,.55))+
      line('M76 93L177 39M109 47L141 30',mint,.8,.58)+star(76,93,4)+planet+
      path('M0 136L33 119 51 130 72 125 122 149 155 140 175 152 232 144 328 167 377 136 418 143 448 110 500 128V240H0Z','#5d4278')+
      path('M0 164L44 148 121 175 208 161 311 193 379 167 431 160 500 131V240H0Z','#342e5e')+
      dish(103,155,.36)+dish(413,138,.42)+
      path('M0 180Q90 168 166 193L303 186 417 164 500 172V240H0Z','#1b2143')+
      dish(245,111,1)+
      move('shine',group('translate(245 111) rotate(31)',
        repeat(3,i=>line(`M${-12-i*10} ${-78-i*8}q${12+i*10} ${-12-i*6} ${24+i*20} 0`,mint,1.6))))+
      path('M0 206L105 213 214 190 288 191 372 207 443 188 500 183V240H0Z',ink)+
      box(323,185,44,21,ink)+box(332,190,20,5,gold)+line('M341 189V157M334 167H348',ink,2)+
      glow(341,157,1.7,'#ff7969')+
      line('M152 240L211 218 275 209 252 203 259 200','#544170',2);
  }

  function dialup() {
    const skyline = repeat(14,i=>{
      const height = 22+Math.round(hash(i)*76);
      return group(`translate(${i*19} ${184-height})`,
        box(0,0,20,height,i%2?dusk:'#3c3562')+
        repeat(5,j=>box(3+j%2*9,4+Math.floor(j/2)*7,4,3,(i+j)%3?'#a56b8e':gold)));
    });
    const windowFrame = glow(123,63,22,'#ffb989')+skyline+
      line('M56 0V200M184 0V200M0 80H230',ink,8)+
      repeat(3,i=>box(0,i*12,217,5,ink))+
      path('M0 0H43Q35 72 9 123L34 188H0ZM167 0H500V188H215L194 133Q180 42 167 0', '#302445')+
      line('M436 0V100M456 0V100',dusk,4);
    const monitor = box(234,160,103,34,'#b67777',8)+
      path('M199 35L177 58Q174 60 174 72V153Q174 163 195 179Z','#a46575')+
      box(192,35,194,145,'#ffc397',13)+box(205,46,168,114,'#815574',12)+
      box(212,52,154,102,'#62cdc1',9)+
      path('M212 132Q258 96 310 126T366 120V148Q366 154 357 154H221Q212 154 212 145Z','#307a89')+
      path('M212 139Q268 146 313 129T366 122V148Q366 154 357 154H221Q212 154 212 145Z','#195c78')+
      path('M212 65Q212 52 222 52H267L222 114H212Z',milk,.13)+
      move('sail',path('M264 82H313V114H264Z','#378493')+
        path('M264 78H313V110H264Z',milk)+line('M264 109L289 89 313 109','#e47979',1.8)+
        path('M264 78L289 97 313 78Z',milk)+line('M264 79L289 97 313 79','#e47979',2)+
        path('M308 99V91H313V87H320V91H327V87H334V91H338V99H334V103H330V107H327V111H320V107H316V103H312V99H308Z','#ff6665'))+
      repeat(33,i=>line(`M215 ${55+i*3}H363`,ink,.6,.16))+
      line('M208 169H241M316 169H334','#925c68',4)+dot(360,169,5,'#be7d79')+move('shine',glow(360,169,3,mint));
    const keyboard = path('M192 194H348L369 220V225H162V220Z','#87556b')+
      path('M192 194H348L369 220H162Z','#efa782')+
      repeat(3,i=>repeat(13,j=>box(197+j*11-i*4,197+i*6,9,4,'#975e73',1)))+
      box(225,215,73,3,'#975e73',1);
    const tower = box(393,68,99,127,'#a46b7a',5)+box(393,68,79,127,'#edac8d',5)+
      box(400,77,65,21,'#c6877b',2)+box(405,81,56,4,'#563d5d',1)+box(451,91,9,3,milk)+
      box(401,107,63,9,'#694363',1)+dot(432,139,12,'#b37578')+dot(432,138,9,'#ffce99')+
      move('shine',dot(432,155,2,mint))+repeat(4,i=>box(409,166+i*5,45,2,'#9b616e',1));
    const disc = group('translate(117 209) scale(1 .34)',dot(0,0,41,'#996882')+dot(0,-5,41,'#85c5c6')+
      path('M0 -5L-40 -13L-33 -30ZM0 -5L37 12L24 28Z',milk)+path('M0 -5L39 -18L40 2Z','#da90a9')+
      dot(0,-5,15,'#edab9c')+dot(0,-5,7,ink));
    return windowFrame+box(0,182,500,58,'#533450')+box(0,186,500,5,'#815070')+
      tower+monitor+keyboard+disc+
      line('M379 179Q452 188 416 209','#ebb18e',2)+
      path('M393 222Q402 188 426 207Q441 225 419 228H400Z','#ffc397')+line('M415 213L419 204','#a36a74',2)+
      line('M52 157C22 144 25 185 52 179','#e88067',6)+box(46,145,43,47,'#e88067',7)+
      box(46,145,43,5,milk,2)+star(67,167,10)+
      move('sail',line('M63 139C79 126 51 130 65 112M75 132Q85 128 77 119',milk,1.8,.52));
  }

  function winter() {
    const lamp = path('M290 171L303 66H327L340 171Z',milk)+
      path('M299 96H331L334 119H296ZM293 146H337L340 171H290Z','#d75b55')+
      path('M320 66H327L340 171H320Z','#724a73',.38)+
      box(311,79,7,12,ink,3)+box(311,129,7,11,ink,3)+box(310,152,10,19,ink,4)+
      box(298,46,34,25,ink)+box(302,51,26,15,gold)+path('M292 46L315 29 338 46Z',ink)+
      line('M315 31V18M289 70V60H341V70M285 70H345',ink,2.4)+
      line('M290 69H340M295 43L314 29 334 43','#d4edf1',2.4)+
      move('shine',path('M314 55L0 22V130L314 61Z',milk,.29)+glow(315,59,7,milk))+
      line('M307 50V66M323 50V66',ink,1.3);
    const cabin = path('M342 170V146L358 134H394L409 146V172Z','#ea7966')+
      path('M359 138H392L404 148H371Z',ink)+line('M339 148L357 132H393L408 147H373L357 132',milk,4)+
      box(352,151,9,10,milk)+box(381,151,11,8,gold)+box(378,123,7,13,ink)+
      move('drift',path('M378 121Q396 115 379 107T404 92Q370 101 388 107T378 121',milk,.5));
    const shore = path('M0 239L129 210 206 174 288 160 374 160 500 210V240Z',ink)+
      path('M129 210L206 174 288 160H374L454 192 357 176 289 187 239 183Z','#bee5df')+
      path('M77 229L138 207 161 209 198 195 179 221 132 235ZM200 240L232 202 301 186 264 203 248 240ZM358 176L421 189 457 215 402 201Z','#264062')+
      line('M168 194L221 171 284 162 380 166 432 178',milk,4);
    return path('M0 124L16 113 68 123 135 83 180 119 198 115 242 139 283 130 344 152 434 97 500 129V160H0Z','#626c96')+
      path('M68 123L135 83 180 119 133 99 118 114 116 104ZM393 122L434 97 476 117 440 109 433 119 425 111Z','#cabfca')+
      path('M0 108L66 130 95 125 219 155H0ZM356 155L439 122 500 110V155Z',dusk)+
      water(155)+path('M0 178L40 172 90 177 72 182 26 180ZM109 164L148 162 164 166 125 167ZM0 213L39 204 70 206 99 212 44 216Z','#9ed2db')+
      shore+repeat(8,i=>pines(386+i*16,178+4*i,28+hash(i)*66))+cabin+lamp+
      path('M230 182Q272 157 336 170T420 173L451 187Q412 181 385 185Q298 169 230 182Z','#e7f2e7')+
      repeat(6,i=>pines(i*19,262,53+hash(i+14)*76))+
      repeat(2,layer=>move(layer?'flurry':'snow',repeat(47,j=>{
        const i = layer*47+j;
        return dot(Math.round(hash(i)*510-5),Math.round(hash(i+339)*264-16),.6+i%3*.45,milk,.8);
      })));
  }

  function staticSky() {
    return path('M0 167L64 123 126 152 228 87 330 155 403 127 500 176V240H0Z','#1b304a')+
      path('M0 139L87 164 203 194 365 157 437 171 500 152V240H0Z',ink)+
      group('translate(254 177)',line('M-16 0L0 -103 16 0M-12 -20L8 -42 -6 -63 4 -77 -2 -92M12 -20L-8 -42 6 -63 -4 -77 2 -92M-13 -21H13M-9 -42H9M-6 -63H6M-12 -82H12',ink,3)+
        glow(0,-104,2.4,'#ff9779')+
        group('translate(0 -104)',repeat(3,i=>group(`scale(${1+i*.7})`,line('M-13 -9a16 16 0 0 0 0 18M13 -9a16 16 0 0 1 0 18','#8baab6',.7,.45)))))+
      box(0,0,500,240,'url(#RSstatic)')+
      repeat(14,i=>line(`M${Math.round(hash(i)*460)} ${Math.round(hash(i+30)*240)}h${Math.round(hash(i+10)*130)}`,mint,1,.22));
  }
  const scenes = [moonpool,express,glasshouse,signal,dialup,winter];
  const colors = [
    ['#172459','#6a6196','#ffab83'],
    ['#211e50','#b15b7a','#ffc178'],
    ['#12475a','#439a95','#ffd78a'],
    ['#0d1533','#373073','#da6d8d'],
    ['#251e58','#86538e','#ff927b'],
    ['#163856','#637ea3','#f7a887']
  ];
  // Outgoing and incoming panoramas can coexist during a station change.
  let serial = 0;
  window.radioScene = index => {
    const i = Number(index);
    const valid = Number.isInteger(i) && i >= 0 && i < scenes.length;
    const palette = valid ? colors[i] : [ink,dusk,'#304867'];
    const gradient = (id,colors) => `<linearGradient id="RS${id}" x2="0" y2="${id === 'sky' ? '66%' : '100%'}">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="100%" height="100%" style="display:block" viewBox="0 0 500 240" preserveAspectRatio="xMidYMid slice">
    <defs>
      ${gradient('sky',palette)}${gradient('sea',['#4b88a2','#21436d',ink])}
      <pattern id="RSprint" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".65" fill="#12112c" opacity=".23"/>
        <circle cx="3" cy="3" r=".65" fill="#ffe2c4" opacity=".12"/>
      </pattern>
      ${valid ? '' : `<pattern id="RSstatic" width="63" height="37" patternUnits="userSpaceOnUse" opacity=".45">
        ${repeat(90,j=>line(`M${j*17%63} ${j*11%37}h${1+j%6}`,j%2?mint:ink,.85,.32))}
      </pattern>`}
    </defs>
    <style>
    @media (prefers-reduced-motion:no-preference) {
      body.playing .rs-sail {animation:rs-sail 4s ease-in-out infinite alternate}
      body.playing .rs-drift {animation:rs-sail 3.2s ease-in-out -1s infinite alternate-reverse}
      body.playing .rs-shine {animation:rs-shine 3s ease-in-out infinite alternate}
      body.playing .rs-snow {animation:rs-snow 12s linear infinite}
      body.playing .rs-flurry {animation:rs-snow 14s linear -7s infinite}
      body.playing .rs-rail {animation:rs-rail 12s ease-in-out infinite alternate}
    }
    @keyframes rs-sail {to{transform:translateY(-2px)}}
    @keyframes rs-shine {to{opacity:.57}}
    @keyframes rs-snow {0%{opacity:0} 10%,90%{opacity:1} 100%{opacity:0;transform:translate(5px,16px)}}
    @keyframes rs-rail {to{transform:translateX(12px)}}
    </style>
    ${box(0,0,500,240,'url(#RSsky)')}
    ${stars()}
    ${valid ? scenes[i]() : staticSky()}
    ${box(0,0,500,240,'url(#RSprint)')}
    </svg>`.replaceAll('RS',`radio${++serial}-`);
  };
})();

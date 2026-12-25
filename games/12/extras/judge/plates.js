
'use strict';

// The five plates share the workshop's brass fittings, lettering and enamel palette.
const ink='#202832', black='#25353f', blue='#467c86', mint='#7bb6b5', milk='#fff8dc',
  red='#ed5b43', darkRed='#ba4137', yellow='#ffc652', gold='#d78b36', pale='#ffe8a5',
  pewter='#9ab5b6', steel='#58808a', green='#59a17c', pink='#f5a894';
// Leave positioning on the outer group so animated rotations stay local to the part.
function group(x,y,content,other=''){
  const inside=other?`<g ${other}>${content}</g>`:content;
  return `<g transform="translate(${x} ${y})">${inside}</g>`;
}
function turn(angle,x,y,content){return `<g transform="rotate(${angle} ${x} ${y})">${content}</g>`}
function scale(k,content){return `<g transform="scale(${k})">${content}</g>`}
function shape(d,fill='none',attr=''){return `<path d="${d}" fill="${fill}" ${attr}/>`}
function line(d,stroke=ink,width=3,attr=''){return shape(d,'none',`stroke="${stroke}" stroke-width="${width}" ${attr}`)}
function circle(x,y,r,fill,attr=''){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`}
function oval(x,y,rx,ry,fill,attr=''){return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attr}/>`}
function box(x,y,w,h,r,fill,attr=''){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attr}/>`}
function letters(x,y,s,size=15,color=ink,attr=''){return `<text x="${x}" y="${y}" fill="${color}" stroke="none" text-anchor="middle" font-family="Courier New,monospace" font-size="${size}" font-weight="bold" letter-spacing="1" ${attr}>${s}</text>`}
function repeat(n,f){return Array.from({length:n},(_,i)=>f(i)).join('')}
const none='stroke="none"', fine='stroke-width="2.5"', light='stroke-width="1.7"', dots='stroke-dasharray="6 8"';
function shadow(x,w,y=376){return oval(x,y,w,12,'#447a8038',none)}
function screw(x,y,k=5){return circle(x,y,k,pewter,light)+line(`M${x-k*.55} ${y+k*.55}l${k*1.1} ${-k*1.1}`,ink,1.8)}
function feet(...xs){return xs.map(x=>box(x-22,344,44,28,8,black)+box(x-25,345,50,12,4,steel,fine)).join('')}
function rays(x,y,color=ink,k=1){
  return group(x,y,scale(k,line('M-16 -23l-8 -14M0 -27v-19M16 -23l9 -14',color,4)))
}
function sparkle(x,y,k=1){
  return group(x,y,scale(k,shape('M0 -17Q1 -2 13 0Q1 2 0 17Q-1 2 -13 0Q-1 -2 0 -17Z',milk,fine)));
}
function hot(x,y,n,toX,toY,ruled){
  if(ruled) return '';
  const dx=toX-x,dy=toY-y;
  const guide=Math.hypot(dx,dy)>32?line(`M0 0L${dx} ${dy}`,ink,2.7,'stroke-dasharray="5 6"')+circle(dx,dy,4.2,milk,fine):'';
  return group(x,y,guide+circle(0,0,42,'transparent',none)+circle(1,3,24,ink,none)+
    '<circle class="ring" r="24"/><circle class="pin" r="18.5" stroke-width="1.8"/>'+
    letters(0,8,n,24),`class="hot ${n===3?'run':''}" data-control="${n-1}" aria-hidden="true"`);
}
function gear(x,y,r,fill,active=false,reverse=false,broken=false){
  const gearBody=repeat(broken?11:12,i=>turn(i*30,0,0,box(-6,-46,12,16,2,fill,'stroke-width="3.3"')))+
    circle(0,0,36,fill,'stroke-width="3.3"')+circle(0,0,27,fill,'stroke-width="2"')+
    repeat(5,i=>turn(72*i,0,0,circle(0,-18,5,black,none)))+
    circle(0,0,10,milk,'stroke-width="3.3"')+screw(0,0,5);
  return group(x,y,scale(r/46,`<g ${active?`class="spin" style="animation-direction:${reverse?'reverse':'normal'};animation-duration:${r/75}s"`:''}>${gearBody}</g>`));
}
function meter(x,y,amount,k=1){
  return group(x,y,scale(k,circle(0,0,51,steel)+circle(0,0,43,milk,'stroke-width="3"')+
    line('M-33 0a33 33 0 0 1 43-31',green,7)+line('M16 -29a33 33 0 0 1 17 29',red,7)+
    repeat(9,i=>turn(i*22.5,0,0,line('M-37 0h8',ink,2.1)))+
    turn(amount*170-85,0,0,shape('M-3 6L0 -29L3 6Z',red,fine))+circle(0,0,6,ink,none)+
    letters(0,23,'PSI',12)));
}
function tube(d,w=20,color=yellow){
  return line(d,ink,w+7)+line(d,color,w)+line(d,'#fff3ba',w*.16,'transform="translate(-2 -2)" opacity=".8"');
}
function spring(x,y,length,coils,width=26,color=pewter){
  const step=length/coils;
  const path=repeat(coils,i=>`M${x-width} ${y+i*step}l${width*2} ${step*.57}l${-width*2} ${step*.43}`);
  return line(path,ink,8)+line(path,color,3.8);
}
function studs(...pts){return pts.map(([x,y])=>screw(x,y)).join('')}
function lever(x,y,on){
  return group(x,y,turn(on?30:-23,0,0,
    box(-6,-83,12,89,6,pewter)+circle(0,-83,18,red)+oval(-5,-89,7,4,'#ffb48e',none))+
    circle(0,0,21,steel)+circle(0,0,12,yellow,fine)+screw(0,0));
}
function eyes(x,y,spacing=15,closed=false){
  return group(x,y,[-spacing,spacing].map(cx=>closed?
    line(`M${cx-6} 0q6 8 12 0`,ink,3.4):
    oval(cx,0,4.3,7.3,ink,none)+circle(cx+1,-2,1.4,milk,none)).join(''));
}
function brassTag(x,y,w,text){
  return group(x,y,box(-w/2,-13,w,26,5,yellow,fine)+screw(-w/2+9,0,3.4)+screw(w/2-9,0,3.4)+letters(0,5,text,14));
}
function toastSlice(x,y,butter,flip=false,fly=false,willFlip=false){
  const silhouette='M-53 -22C-78 -29 -77 -58 -52 -68Q-3 -86 49 -68C78 -60 80 -27 55 -21L55 52Q55 65 43 65H-42Q-54 65 -54 52Z';
  let slice=shape(silhouette,'#cb7435')+shape('M-43 -30Q-73 -41 -50 -55Q-6 -73 46 -57C65 -53 65 -35 43 -30L43 48Q43 53 38 53H-37Q-43 53 -43 47Z','#ffdc89',fine)+
    line('M-53 -50Q-30 -65 -3 -61','#fff1b9',5)+
    repeat(12,i=>circle((i*37%77)-37,(i*23%82)-44,i%3+1.6,'#dd9b50',none))+
    eyes(0,4,18,flip)+line('M-7 16Q0 24 7 16',ink,3)+
    oval(-31,12,7,4,pink,none)+oval(31,12,7,4,pink,none);
  if(butter&&!flip) slice+=turn(-9,0,-38,box(-24,-49,48,30,6,'#f5a92a',fine)+box(-24,-54,48,28,6,'#ffeb53',fine)+line('M-15 -46h19','#fff9bd',4));
  return group(x,y,slice,fly?'class="fling" style="--end-angle:'+(willFlip?'534':'350')+'deg"':'');
}
function drawToast({a,b,bad,flawed,running,result,ruled}){
  let s=shadow(288,214)+shadow(558,110,368);
  s+=line('M56 374H671','#477279',2)+
    line('M238 88Q397 -27 563 187','#366068',2.4,dots)+
    line('M546 179l19 11-2-22','#366068',2.4)+
    sparkle(387,40,.76)+sparkle(638,227,.84);
  // Porcelain catcher, complete with a tiny painted vine.
  s+=box(524,343,75,18,8,blue)+shape('M449 327Q465 356 554 356Q642 356 666 327Z',milk)+
    oval(557,326,109,17,milk)+oval(557,325,87,10,'#c8dcd5',fine)+
    line('M475 340Q555 358 638 340',blue,3.5)+
    repeat(5,i=>group(508+24*i,349-Math.abs(2-i)*1.6,
      turn(-27,0,0,oval(1,-2,5,2.1,blue,none))));
  if(result){
    if(bad) s+=oval(555,321,72,17,'#ffd833',fine)+circle(634,312,6,'#ffd833',fine);
    s+=group(555,264,turn(bad?174:-10,0,0,scale(.87,toastSlice(0,0,a,bad))));
    s+=bad?rays(633,277,ink,.74):sparkle(611,197,.87)+sparkle(503,226,.64);
    if(bad) s+=line('M644 301q18 -8 19 -23M639 290l3 -13',gold,4);
  }
  // Bakelite handle, mains lead, vented housing and front inspection window.
  s+=line('M126 317C52 309 54 364 94 360L144 355',ink,11)+line('M125 317C50 310 57 363 94 359L144 354',steel,4)+
    feet(156,393)+
    shape('M136 139H372Q447 139 455 223L465 316Q469 352 426 352H131Q103 352 103 321L96 212Q92 146 136 139Z',darkRed)+
    shape('M140 139H349Q403 139 408 199L416 317Q417 351 379 351H133Q103 351 101 320L92 204Q88 139 140 139Z',red)+
    line('M109 203Q105 159 150 155H329','#ffab7b',6)+line('M106 219l2 14','#ffb68f',6)+
    line('M428 201l17 115','#852f2b',4)+
    box(139,133,223,22,10,black)+box(156,138,192,9,5,'#121d27',none)+
    box(111,186,289,143,25,'#ffc554')+box(121,196,269,123,18,black,fine)+
    line('M133 306V223Q133 207 149 207H371',blue,3)+
    studs([125,200],[386,200],[125,315],[386,315]);
  const top=running||result?181:b?249:222;
  s+=box(161,202,9,100,3,steel,fine)+box(251,202,9,100,3,steel,fine)+
    spring(209,top,301-top,7,33,b?yellow:pewter)+
    box(161,299,98,11,4,steel,fine)+box(151,top-9,118,15,4,mint,fine)+
    gear(309,272,46,yellow,running,false,flawed)+gear(359,226,28,pewter,running,true)+
    gear(364,295,18,red,running,true)+line('M274 274h-16',yellow,4)+
    circle(274,273,6,red,fine)+
    brassTag(209,173,104,'POP • 8')+
    box(95,332,328,18,8,steel)+line('M115 338h285',pewter,3)+
    lever(430,268,b||running)+meter(361,162,b ? .92 : .22,.7);
  if(!result) s+=toastSlice(247,82+(b?6:0),a,false,running,bad);
  s+=box(143,145,192,12,5,steel,fine)+line('M161 149h152',pewter,3);
  if(!running&&!result){
    s+=line('M149 72q-15 -12 0 -28m-21 49q-18 -14 -6 -37','#49777c',3)+
      (a?sparkle(317,47,.65):'');
  }
  if(running) s+=rays(205,114)+rays(272,112);
  if(!ruled) s+=parts([result?555:247,result?264:82,70,75],[210,260,65,58],[433,225,60,65]);
  return s+hot(80,75,1,184,64,ruled)+hot(53,250,2,177,260,ruled)+hot(518,131,3,b?474:400,b?201:193,ruled);
}


function water(x,y,k=1){
  return group(x,y,scale(k,shape('M0 -16Q17 5 7 11Q-2 17 -8 10Q-15 3 0 -16Z','#51afd4',fine)+line('M-3 1q-3 6 1 7',milk,2)));
}
function cloud(x,y,k=1,storm=false){
  return group(x,y,scale(k,shape('M-86 13Q-100 -18 -68 -21Q-63 -48 -30 -42Q-3 -83 33 -46Q53 -51 67 -24Q91 -26 92 0Q96 17 70 17H-71Q-81 17 -86 13Z',storm?'#76a0b3':'#fffcee')+
    line('M-75 -6Q-61 -14 -54 -10Q-53 -35 -26 -29Q-14 -46 1 -45',storm?'#afcfce':'#c6e4da',5)+
    line('M41 -26Q47 -19 47 -13M55 -13h6',blue,3)));
}
function snail(x,y,wet){
  const face=wet ? line('M57 -21q8 -11 17 -1',ink,3):line('M57 -24q8 11 17 0',ink,3);
  const feelers=repeat(2,i=>{
    const ax=i?77:49,tx=i?90:41,ty=i?-84:-93;
    return line(`M${ax} -37Q${ax+2} -64 ${tx} ${ty}`,ink,12)+
      line(`M${ax} -37Q${ax+2} -64 ${tx} ${ty}`,'#bfce76',6)+circle(tx,ty,13,milk)+
      (wet?line(`M${tx-6} ${ty-3}l12 6m-12 0l12 -6`,ink,3):circle(tx+3,ty-1,5,ink,none)+circle(tx+4,ty-3,1.4,milk,none));
  });
  return group(x,y,
    shape('M-114 1Q-83 -7 -61 -23L28 -35Q47 -34 40 -46Q85 -58 92 -34Q105 -5 72 8H-102Q-125 9 -114 1Z','#c6d878')+
    feelers+oval(66,-32,29,25,'#c6d878',none)+face+
    circle(-22,-50,60,'#fb966b')+
    shape('M-56 -17C-99 -74 -33 -127 16 -86C60 -48 1 10 -32 -23C-61 -54 -26 -87 -6 -66C10 -47 -12 -35 -15 -48','none','stroke-width="6"')+
    line('M-68 -72q19 -34 52 -28','#ffdc9b',7)+
    line('M-53 -5q33 10 54 -4','#df6045',4)+
    oval(83,-29,7,4,pink,none)+
    turn(wet?13:-4,75,0,
      shape('M43 -8Q58 -13 74 -5Q92 -12 107 -8L106 10Q89 6 74 13Q57 5 43 9Z',milk,fine)+
      line('M74 -5v17m-23 -14h13m-13 4h11m22 -4h15m-15 4h12',blue,1.8))+
    (wet?water(65,-51,.78)+water(106,-43,.65)+rays(68,-85,ink,.56):''));
}
function drawRain({a,b,bad,flawed,running,result,ruled}){
  let s=shadow(348,257)+line('M47 372H657','#477279',2);
  s+=cloud(328,65,1.04,b)+cloud(479,74,.68,b);
  // Calibrated wind machine. The blades pivot around the hub.
  s+=box(98,228,27,118,12,steel)+box(61,335,104,34,13,darkRed)+
    box(73,341,80,10,5,red,fine)+box(47,144,36,99,15,blue)+
    circle(114,193,68,steel)+circle(114,193,58,'#b8d5c6',fine)+
    group(114,193,'<g '+(a?'class="spin" style="animation-duration:.46s"':'')+'>'+
      repeat(4,i=>turn(i*90,0,0,shape('M0 0Q-16 -23 -6 -46Q17 -66 36 -35Q40 -17 0 0Z',red,fine)))+'</g>')+
    circle(114,193,18,yellow)+screw(114,193)+circle(114,193,62,'none',light)+
    repeat(4,i=>turn(i*90,114,193,line('M114 131v42',ink,2.4)));
  if(a) s+=line('M179 145q32 -24 72 -9m-71 35q55 -7 68 -1M188 203q24 -12 47 4m-52 15q42 13 62 3',milk,5)+
    line('M192 155q19 -11 32 -9m-31 93q20 13 53 3',blue,2.5);
  if(running||result){
    const drops=repeat(b?63:24,i=>{
      const dx=218+(i*71)%374,dy=-42+(i*61)%246;
      return line(`M${dx} ${dy}l${a?10:1} ${b?15:9}`,'#2786aa',b?3.5:2.7);
    });
    s+='<clipPath id="sky"><path d="M197 85H614V276H570L551 194H240L195 252Z"/></clipPath>'+
      '<g clip-path="url(#sky)"><g '+(running?'class="plummet"':'')+'>'+drops+'</g></g>';
  }
  // Travelling carriage, gutter counterweight and sectional parasol.
  s+=circle(283,350,28,ink)+circle(283,350,19,steel,fine)+screw(283,350,8)+
    circle(536,350,28,ink)+circle(536,350,19,steel,fine)+screw(536,350,8)+
    box(215,313,387,37,13,yellow)+box(226,320,363,18,8,gold,fine)+
    repeat(12,i=>line(`M${236+i*30} 334l13 -12`,yellow,4))+
    box(286,174,18,140,6,steel)+line('M292 194v106',pewter,3)+
    gear(291,275,37,yellow,running)+gear(251,299,20,pewter,running,true)+
    box(279,162,36,37,6,gold)+screw(297,177)+
    line('M298 222l101 -68 104 60',ink,7)+
    box(389,88,21,65,10,gold)+circle(399,97,11,yellow)+
    shape('M210 202Q254 102 399 104Q545 102 590 202Q548 181 509 207Q461 185 398 207Q344 183 290 207Q243 185 210 202Z',red)+
    shape('M290 207Q306 135 399 104Q352 145 398 207Q344 183 290 207Z',milk,fine)+
    shape('M399 104Q489 120 509 207Q543 185 590 202Q539 106 399 104Z',milk,fine)+
    line('M238 176Q277 129 345 118','#ffb77a',6)+
    line('M417 118Q458 130 473 148','#ffb77a',5)+
    circle(210,203,7,yellow,fine)+circle(290,207,7,yellow,fine)+circle(398,207,7,yellow,fine)+circle(508,207,7,yellow,fine)+circle(590,203,7,yellow,fine);
  const lifted=(running||result)&&bad;
  s+=snail(427,306,result&&bad)+
    turn(lifted?-26:0,553,210,box(531,202,75,15,5,steel)+line('M541 208h54',mint,3)+
      (flawed?line('M581 217l5 8',ink,4):box(571,217,25,24,7,yellow)+screw(583,228)))+
    circle(553,210,8,yellow,fine)+
    (lifted?water(491,206,.67)+water(496,181,.52):'')+
    lever(595,299,a)+
    (result&&!bad?sparkle(532,250,.94)+sparkle(332,233,.69):'');
  if(!ruled) s+=parts([114,193,70,73],[383,58,194,41],[594,257,68,70]);
  return s+hot(110,74,1,112,135,ruled)+hot(580,45,2,507,72,ruled)+hot(664,238,3,a?638:567,a?233:220,ruled);
}


function canary(x,y,awake){
  const plumage=shape('M-19 6Q-8 -15 45 -18L77 -38Q74 -19 61 -14L79 -21Q81 1 43 7Z',gold)+
    shape('M-49 -7Q-69 -52 -35 -74Q4 -98 32 -55Q64 -20 36 6Q2 35 -49 -7Z',yellow)+
    oval(-7,-12,32,25,'#ffecaa',none)+
    turn(awake?-42:6,20,-28,shape('M-5 -36Q22 -61 59 -27Q50 -20 39 -21Q45 -15 36 -11Q5 4 -5 -36Z','#e7a236',fine)+
      line('M15 -30q13 9 23 6M11 -23l13 7',gold,3))+
    (awake?circle(-34,-52,11,milk,fine)+circle(-37,-52,5,ink,none):
      line('M-44 -52q9 10 18 0',ink,3.8))+
    oval(-22,-37,9,5,pink,none)+
    (awake?shape('M-53 -49L-78 -58L-64 -40L-79 -33L-51 -31Z',red,fine):shape('M-51 -47L-72 -37L-50 -33Z',red,fine))+
    turn(awake?12:-12,0,-75,shape('M-47 -74Q-38 -109 7 -109Q34 -109 45 -80Q26 -93 20 -64Z',blue)+
      box(-51,-81,74,16,7,milk,fine)+circle(45,-77,11,milk)+
      circle(3,-94,4,milk,none)+circle(-21,-97,3,milk,none));
  return group(x,y,group(0,awake?-23:0,plumage,awake?'class="shake"':'')+
    shape('M-85 0Q-68 53 -5 54Q48 56 74 5Z','#b76a36')+
    repeat(5,i=>line(`M${-77+i*10} ${4+i*8}q${70-i*10} 16 ${143-i*21} 0`,i%2?pale:gold,5))+
    line('M-76 6l51 24m-15 -19l62 21m-9 -4l50 -20M-60 2l47 -9m33 9l42 -12',ink,2.4)+
    (awake?rays(-2,-133,ink,.89)+letters(74,-106,'!',35,red):
      '<g class="float">'+letters(64,-97,'z',22,blue)+letters(90,-117,'Z',30,blue)+letters(65,-148,'Z',41,blue)+'</g>'));
}
function drawHush({a,b,bad,flawed,running,result,ruled}){
  let s=shadow(288,211)+shadow(594,92)+line('M52 373H681','#477279',2);
  // Trumpet throat and the fluted listening horn.
  s+=tube('M205 145Q324 146 340 66Q348 39 378 44Q410 51 410 94V216',27)+
    box(387,162,46,22,6,gold)+box(390,151,40,13,5,yellow,fine)+
    shape('M120 32Q159 92 254 122L251 161Q189 139 103 186Z',gold)+
    shape('M118 36Q186 85 255 118L254 134Q175 118 130 106Z',yellow,fine)+
    line('M147 158Q206 135 253 151','#a86231',4)+
    turn(-13,121,109,oval(121,109,56,86,yellow)+oval(121,109,44,74,darkRed)+
      oval(132,110,29,53,'#863732',fine)+oval(143,111,16,30,black,fine)+
      line('M91 66q10 -22 27 -23',milk,5))+
    turn(13,257,142,box(246,115,22,51,6,yellow)+line('M255 123v35',pale,4));
  if(running) s+=line('M52 75q-32 31 0 65M36 58q-46 45 -1 102',milk,5)+
    letters(112,129,a?'BRRR':'fff',a?20:18,milk);
  else s+=sparkle(206,43,.86);
  // Crank, folding bellows and the lined resonance chamber.
  s+=feet(136,437)+
    box(84,321,403,35,10,darkRed)+box(92,313,387,27,9,red)+
    line('M107 322h356','#ff9c6a',4)+
    box(249,202,195,116,22,steel)+
    tube('M414 254H471Q485 254 485 237V208Q485 194 497 194H509',27)+
    shape('M503 178L528 163V224L503 208Z',yellow)+box(523,161,13,66,6,gold)+
    box(236,183,209,127,33,red)+box(250,193,183,106,22,black)+
    repeat(6,i=>box(270+i*23,209,12,flawed?38:74,6,i%2?mint:pale,fine))+
    line('M249 250h30l12 -16 12 33 12 -46 15 53 13 -42 12 25 9 -10h61',red,4)+
    box(221,177,30,141,10,yellow)+box(433,181,24,132,9,yellow)+
    studs([236,192],[236,298],[445,196],[445,298]);
  const start=b?52:104, pitch=(221-start)/9;
  s+=group(0,0,repeat(9,i=>group(start+i*pitch,0,
    shape(`M0 209L${pitch*.5} 199L${pitch} 209V293L${pitch*.5} 305L0 293Z`,i%2?red:darkRed,fine)+
    line(`M${pitch*.5} 211v71`,'#ff926b',2.4)))+
    box(start-12,193,20,115,6,steel)+box(start-31,224,21,52,7,black),running?'class="shake"':'')+
    gear(206,293,31,yellow,running)+meter(307,168,a ? .85 : .22,.76)+
    lever(409,280,Boolean(result||running))+brassTag(289,333,121,'SHH • 3');
  // A bedside perch, with the canary as living sound meter.
  s+=box(588,300,18,57,6,steel)+box(544,350,104,19,9,blue)+box(542,306,105,14,6,yellow)+
    canary(594,257,bad&&result);
  if(running||result&&bad){
    s+=line('M543 175q13 15 0 29m9 -43q22 28 1 52',bad&&result?red:blue,4)+
      (bad&&result?letters(515,110,'B♭',27,red):'');
  }
  if(!ruled) s+=parts([307,168,47,45],[151,248,98,59],[411,244,56,66]);
  return s+hot(293,50,1,304,132,ruled)+hot(69,348,2,start+18,285,ruled)+hot(480,87,3,(result||running)?446:380,208,ruled);
}


function biscuit(x,y,k=1,surprised=false){
  return group(x,y,scale(k,circle(0,0,45,gold)+
    repeat(14,i=>turn(i*360/14,0,0,circle(0,-38,10,'#edaa55',fine)))+
    circle(0,0,41,'#ffc574',none)+circle(0,0,36,'none','stroke-width="2.4" stroke-dasharray="3 5"')+
    [[-17,-27],[-3,23],[6,-26],[-27,8],[21,-16],[24,13],[15,26]].map(([x,y])=>circle(x,y,4.7,'#874729',light)).join('')+
    eyes(0,-5,12,surprised)+
    (surprised?oval(0,7,5,6,ink,none):line('M-6 7q6 8 12 0',ink,2.5))));
}
function crumb(x,y,k=1){
  return group(x,y,scale(k,shape('M-6 4L-3 -5L4 -3L7 3L0 6Z','#e7a44d',fine)));
}
function wheel(x,y,r){
  return group(x,y,circle(0,0,r,black)+circle(0,0,r-10,red,fine)+circle(0,0,r-19,yellow,fine)+
    screw(0,0,8)+repeat(8,i=>turn(i*45,0,0,line(`M0 ${-r+3}v4`,pewter,3))));
}
function drawCrumb({a,b,bad,flawed,running,result,ruled}){
  let s=shadow(502,182)+shadow(206,139,371)+line('M41 373H690','#477279',2);
  // A glass dust tank on a very proper mechanical valet.
  s+=tube('M568 138C678 113 662 283 594 285',24,steel)+
    repeat(4,i=>line(`M623 ${172+i*19}l22 -4`,ink,3))+
    shape('M433 215L413 121Q401 39 495 36Q590 33 583 118L561 216Z','#dbf3dc')+
    shape('M433 207L420 112Q415 48 489 44Q437 70 446 127L463 207Z','#b7dfd0',none)+
    line('M438 105Q440 72 470 62',milk,8)+line('M440 119l3 13',milk,6)+
    line('M552 77q17 19 13 53',milk,6)+
    repeat(5,i=>line(`M548 ${120+i*15}h${i%2?7:13}`,blue,2.5));
  if(result) {
    s+=repeat(21,i=>crumb(450+i*53%99,163+i*37%32,.8+(i%3)*.2));
    if(bad) s+=turn(-17,493,124,biscuit(493,124,.83,true))+rays(491,74,ink,.68);
  } else s+=line('M464 160q18 -8 51 -1m-21 17q16 -5 32 -1',mint,3);
  s+=box(452,27,89,20,7,gold)+box(441,38,112,17,7,yellow)+screw(458,46)+screw(535,46)+
    box(413,185,173,30,8,gold)+box(407,183,187,17,7,yellow)+
    shape('M398 213Q405 201 429 201H575Q602 201 610 230L640 315Q644 344 605 344H373Q343 344 350 315Z',red)+
    shape('M377 311L616 307L631 324Q632 336 608 337H373Q358 337 361 322Z',darkRed,none)+
    line('M406 229Q411 213 436 213H566','#ff9e74',6)+
    box(372,231,173,83,20,yellow)+box(382,240,153,65,13,black,fine)+
    gear(417,272,32,pewter,running)+gear(465,281,24,yellow,running,true)+gear(508,263,26,red,running)+
    studs([383,243],[533,302])+
    wheel(420,335,39)+wheel(589,335,39)+meter(577,252,b ? .9 : .2,.76)+
    brassTag(504,327,100,'V • 6')+
    lever(604,183,b);
  // Ribbed hose, inspection glass, and a removable brass comb.
  s+=line('M423 173C362 47 217 98 264 244',ink,57)+
    line('M423 173C362 47 217 98 264 244',steel,49)+
    line('M423 173C362 47 217 98 264 244',pewter,49,'stroke-dasharray="7 11"')+
    line('M423 173C362 47 217 98 264 244',mint,4,'transform="translate(-8 -4)"')+
    turn(-30,416,164,box(383,151,66,34,8,yellow)+box(387,166,58,14,4,gold,fine))+
    shape('M236 222H292L311 284Q347 289 353 322L354 354H207L213 302L246 284Z',red)+
    box(224,211,79,29,6,yellow)+screw(235,224)+screw(291,224)+
    line('M257 254l7 31','#ffab75',6)+
    shape('M201 294L310 296Q350 303 352 341L349 360H197Z',darkRed)+
    box(187,292,61,73,9,steel)+box(193,298,45,59,7,black,fine)+
    box(191,301,37,8,2,yellow,fine)+box(191,346,37,8,2,yellow,fine)+
    (flawed?box(222,321,7,10,2,gold,fine):box(188,321,41,12,3,yellow,fine))+
    repeat(4,i=>line(`M${268+i*17} 312l-6 16`,ink,5))+
    box(245,344,116,17,5,steel)+screw(255,352)+screw(350,352);
  const bx=a?137:81;
  if(!result||!bad) s+=group(bx,316,biscuit(0,0,1,running&&bad),running&&bad?'class="swallow"':'');
  if(!result) s+=group(0,0,repeat(8,i=>crumb(60+i*17,357+i*7%12,.57+i%4*.11)),running?'class="suck"':'');
  if(running) s+=line('M75 277q49 -25 109 10M107 259q45 -12 65 7',milk,4);
  if(result) s+=sparkle(161,335,.9)+sparkle(112,357,.55)+(bad?rays(494,57,ink,.64):'');
  if(!ruled) s+=parts([result&&bad?493:bx,result&&bad?124:316,55,53],[604,151,72,67],[302,119,78,59]);
  return s+hot(80,202,1,bx,274,ruled)+hot(663,54,2,b?646:572,b?110:106,ruled)+hot(316,44,3,308,105,ruled);
}
function egg(x,y,packed=false,k=1,cracked=false){
  let body=shape('M0 -63C-28 -63 -48 -11 -48 10C-48 76 48 76 48 10C48 -13 27 -63 0 -63Z','#fff2c9')+
    shape('M-30 -30Q-56 34 8 47Q-20 58 -36 32Q-55 12 -30 -30Z','#ecd2a2',none)+
    line('M-23 -29q6 -13 15 -18','white',7)+
    eyes(0,-9,16,cracked)+line('M-6 2q6 7 12 0',ink,2.5)+
    oval(-28,-1,6,3,pink,none)+oval(28,-1,6,3,pink,none);
  if(packed) body+=shape('M-48 -3L50 17L39 49L-53 32Z',milk,fine)+
    line('M-39 7l37 8m-39 0l32 7m-28 1l41 9m11 -9l17 3m-20 4l18 3',steel,2)+
    shape('M-53 27L48 -7L54 21L-44 53Z','#f4e3b4',fine)+
    turn(-18,1,24,letters(1,28,'DAILY',17))+
    line('M-2 2l9 52',darkRed,4);
  return group(x,y,scale(k,body));
}
function drawEgg({a,b,bad,flawed,running,result,ruled}){
  let s=shadow(371,295)+line('M45 374H679','#477279',2);
  // Two postal stations joined by a clear pneumatic transfer tube.
  s+=box(130,87,466,123,53,'#e1f3db')+
    box(190,166,357,39,12,'#b0d7ca',none)+
    repeat(3,i=>line(`M${272+i*61} 111l-20 28m32 -27l-11 17`,milk,6))+
    repeat(3,i=>line(`M${293+i*46} 137l13 11-13 11`,mint,5))+
    line('M228 96h253',milk,5)+
    repeat(2,i=>group(i?468:233,0,box(-14,76,28,144,11,gold)+box(-9,79,13,136,6,yellow,fine)+screw(0,93)+screw(0,204)))+
    feet(126,242,476,589)+
    box(86,310,553,44,10,red)+box(95,332,533,18,6,darkRed,none)+
    brassTag(359,332,153,'AIR • MAIL')+
    repeat(2,i=>group(i?453:92,0,box(0,201,170,130,16,red)+
      box(11,214,148,101,12,black)+studs([13,212],[157,212],[13,319],[157,319])));
  s+=box(115,66,123,143,43,'#c8eadb')+box(132,49,89,31,9,yellow)+
    box(145,39,63,18,7,steel)+line('M133 136V106Q133 94 145 94',milk,6)+
    box(467,66,136,144,43,'#def2da')+box(483,49,105,29,9,yellow)+
    box(509,38,54,15,7,steel)+line('M582 132V102Q582 93 571 93',milk,6)+
    box(111,189,136,24,5,gold)+box(459,188,153,25,5,steel)+
    box(120,190,117,11,4,yellow,fine)+
    gear(146,262,42,yellow,running)+gear(211,277,34,pewter,running,true)+
    gear(219,232,18,red,running)+
    tube('M262 277H308V242H412V276H451',14)+
    meter(359,252,b ? .98 : .32,.87)+lever(98,275,b)+
    studs([133,201],[226,201],[479,201],[595,201]);
  const tray=result&&bad?257:222;
  s+=box(516,224,40,75,4,steel,fine)+
    spring(536,tray,304-tray,flawed?3:6,37,yellow)+
    box(479,tray-10,114,15,6,pewter)+box(478,296,119,12,5,gold,fine);
  if(running) s+=group(178,143,egg(0,0,!a,.76), 'class="post"');
  else if(!result) s+=egg(178,143,!a,.79);
  else if(!bad) s+=egg(536,143,!a,.79)+sparkle(595,94,.7)+sparkle(466,126,.64);
  else {
    s+=oval(537,185,60,15,milk,fine)+oval(537,181,30,16,yellow,fine)+
      turn(-22,499,166,shape('M477 163l13 -13 14 9 10 -16 13 9Q507 205 477 163Z',milk,fine))+
      turn(31,575,151,shape('M550 148l9 -12 10 5 10 -15 12 10Q587 183 550 148Z',milk,fine))+
      rays(532,141,ink,.76)+water(512,210,.58);
  }
  s+=box(294,43,122,26,4,blue)+letters(355,61,b?'EXPRESS':'STANDARD',16,milk);
  if(!ruled) s+=parts([result?536:178,143,57,58],[359,252,52,54],[98,238,60,71]);
  return s+hot(56,76,1,142,123,ruled)+hot(310,167,2,345,214,ruled)+hot(53,310,3,93,276,ruled);
}
function parts(...areas){
  return areas.map(([x,y,rx,ry],i)=>oval(x,y,rx,ry,'transparent',
    'class="part" data-control="'+i+'" stroke="none" aria-hidden="true"')).join('');
}
function drawPlate(id,state,title){
  const renderer={toast:drawToast,rain:drawRain,hush:drawHush,crumb:drawCrumb,egg:drawEgg}[id];
  const printMarks=repeat(4,i=>group(i%2?693:27,i>1?388:24,
    line('M-8 0H8M0 -8V8','#45797b',1.8)+circle(0,0,4,'none','stroke="#45797b" stroke-width="1.5"')))+
    repeat(31,i=>line(`M${60+i*20} 391v${i%5?4:9}`,'#689699',1.6));
  return `<svg viewBox="0 0 720 410" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}, working cutaway. The three numbered parts match the controls below." stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">${printMarks}${renderer(state)}</svg>`;
}

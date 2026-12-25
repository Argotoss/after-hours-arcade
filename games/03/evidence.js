'use strict';

const Evidence = (() => {
  const ink='#183738', red='#92372d', light='#fff1c8', black='#050e12';
  const serif='Georgia, Times New Roman, serif', hand='Bradley Hand, Segoe Print, Georgia, serif';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function at(x,y,art,angle=0,scale=1) {
    let transform=x||y?'translate('+x+' '+y+')':'';
    if(angle)transform+=' rotate('+angle+')';
    if(scale!==1)transform+=' scale('+scale+')';
    return transform?'<g transform="'+transform+'">'+art+'</g>':art;
  }
  const wash=(alpha,art)=>`<g opacity="${alpha}">${art}</g>`;
  const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
  const line=(d,c,w=1,a=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
  const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const ring=(r,c,w=1,dash='')=>`<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
  const type=(x,y,str,size,c=ink,face=serif,spacing=0)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="${face}" font-weight="bold" font-size="${size}" letter-spacing="${spacing}">${str}</text>`;
  const cut=(d,c,edge='#746045')=>wash(.72,at(7,8,path(d,black)))+at(1,3,path(d,edge))+path(d,c);

  // The gradients are local even when two copies of a clue are in the same document.
  const paints={
    desk:['radial','#335052','#172f32','#0e2228','#050f16'],
    paper:['diagonal','#c5a57a','#f7eac7','#e7d4a9','#ead9b4','#b99b6f'],
    blue:['diagonal','#112f36','#295258','#173c42','#0e282e'],
    foil:['diagonal','#764626','#d39850','#ffdfa0','#c68e4a','#936037','#e6b56c'],
    metal:['across','#4f3020','#ce9146','#ffe5a0','#b77c39','#66371e','#dba256'],
    steel:['across','#212b2e','#899a94','#fff4d4','#6c7d7a','#29393c','#a8aba0'],
    pearl:['radial','#fffef0','#ffeec8','#daa779','#815033'],
    glass:['radial','#ffbd88','#ce5739','#922f24','#541d21'],
    pine:['down','#9b6b42','#e6b876','#f2d297','#d9ad70','#c8995e','#8d5836'],
    walnut:['down','#36201b','#8b5136','#693520','#43271f','#7d4931','#301b17'],
    ivory:['across','#8b694b','#e2c498','#fff4d7','#ebdab9','#b68d63','#7b543b','#d9bc86'],
    ebony:['across','#0a1012','#2e3536','#67706a','#222d2d','#11171a','#03070a','#534338']
  };

  function bench(p) {
    return box(0,0,640,178,p('desk'))+
      line('M-7 31L121 23M21 33l49 -4M500 155l152 -9M534 157l58 -4M7 138l56 -5M553 45l73 -6M5 97l22 -3M567 108l26 -3M74 8l33 -2','#95b3a5',1,.18)+
      line('M-8 139L665 86M-10 143L660 90M-2 17L262 -2M456 180L646 166',black,1.8,.45)+
      line('M-8 141L665 88M-2 19L262 0M456 182L646 168','#728c80',1,.3);
  }

  // The receiver's five field positions in route order, projected at radius 80.
  const stars=[[-35.2,-37.6],[35.2,43.2],[-39.2,35.2],[33.6,-27.2],[-3.2,2.4]];
  const mark=(route,x,art)=>at(x+stars[route][0],89+stars[route][1],art);
  const gleam='M0 -7L1.8 -1.9L6.5 0L1.7 1.8L0 7L-1.6 1.7L-6.5 0L-1.7 -1.7Z';

  function chart(route,x,p) {
    const brass=route===2, night=route===0, c=night?'#b4e2ce':brass?'#55341d':ink;
    const rings=color=>repeat(4,i=>ring(15.2*(i+1),color,1.3))+ring(76.4,color)+ring(80,color,1.6);
    const rays=repeat(6,i=>at(0,0,'<path d="M0 -60V60" stroke="'+c+'" stroke-dasharray="2 3"/>',i*30));
    const trails='M-69.6 -6.4L-51.2 -17.6L-50.4 -25.6L-35.2 -37.6L-18.4 -66.4L-8 -61.6L2.4 -54.4M33.6 -27.2L40.8 -11.2L60 .8L58.4 14.4L44 19.2M-39.2 35.2L-16.8 28L-19.2 13.6L-3.2 2.4L11.2 6.4L18.4 -3.2M35.2 43.2L4.8 51.2L-9.6 64L-21.6 58.4L-34.4 62.4';
    const compass=type(0,-63,'N',15,c)+type(68,5,'E',15,c)+type(0,73,'S',15,c)+type(-68,5,'W',15,c);
    const star=brass?at(0,1.3,path(gleam,light))+path(gleam,c)+dot(0,0,1.4,light):
      path(gleam,night?light:ink)+dot(0,0,2.4,night?light:ink);
    const sky=stars.map(([u,v])=>at(u,v,star)).join('');
    let trace='';
    if(route===1) {
      // Broken whorls in the soil on the folded seed chart.
      const ridge='M-18 6C-23 -20 -6 -31 8 -22Q24 -10 17 10M-16 14Q-14 19 -9 22M16 15Q12 25 3 26';
      trace=at(0,0,wash(.37,path('M-21 -12Q-15 -30 2 -28Q17 -27 20 -14L23 3L19 17L11 29L-3 32L-16 24L-22 8Z','#80401c'))+
        wash(.84,repeat(6,i=>at(0,0,line(ridge,'#653316',2.1/(1-i*.14)),i*3,1-i*.14)))+
        line('M-5 24Q4 18 2 8T0 -5M-22 2l-1 -8M22 11l-3 8','#70361c',2.5),-28);
    } else if(brass) {
      const setting='M0 -16L3 -5L16 0L4 4L0 16L-4 4L-16 0L-4 -4Z';
      trace=at(.6,1.5,path(setting,light))+path(setting,'#50301c')+
        dot(0,.7,6.6,'#492815')+dot(0,0,5.6,p('pearl'))+dot(-1.6,-2,2,'#fffef1');
    } else if(route===3) {
      trace=wash(.72,ring(17.5,'#1c6255',6,'25 1 11 2 22 1')+ring(21,'#234941',1.5,'7 3 2 1')+
        at(-1,1,ring(15,'#467260',1.5,'13 3 1 2')))+line('M-13 18l4 2M21 3l2 -6M-19 -13l3 -4','#527566',2);
    }
    return at(x,89,wash(.36,rays)+(brass?wash(.55,at(0,1.4,rings(light))):'')+
      wash(brass ? .78 : .61,rings(c)+ring(78,c,3,'1 7.168'))+
      (brass?'':line(trails,c,1.5,.57))+compass+sky)+mark(route,x,trace);
  }

  // Wet ticket stock, with a little woodcut of the observatory on the stub.
  function dome(x,y,s=1) {
    return at(x,y,path('M-51 22L-43 13L-36 17L-23 4L-18 9L-4 -1L8 9L26 0L42 15L49 14L56 22Z',ink)+
      path('M-24 13V-5A24 24 0 0 1 24 -5V14Z',ink)+
      line('M-26 -4H26M-20 1H22M-15 17V4H-8V17M3 8h6M3 12h6M-32 19h14M21 19h20',light,1.8)+
      path('M-3 -28Q-11 -24 -12 -7H-5Q-4 -21 3 -28Z',light)+
      line('M-8 -15L18 -35',ink,5)+line('M16 -37l5 6M-48 27H49M-30 32H27',ink,2.4)+
      at(-35,-17,path(gleam,red),0,.74)+at(38,-6,path(gleam,red),0,.53),0,s);
  }
  function rain(x,y,s) {
    return at(x,y,wash(.38,oval(1,2,7,5,black))+wash(.3,oval(-1,0,6,4,'#a4c4bf'))+
      line('M-5 -1Q-3 -4 0 -3M2 4l2 -1',light,1.5,.9),-29,s);
  }
  function ticket(step,p) {
    const paper=p('paper');
    if(step===0) {
      const stub='M-304 -23H14L16 -9L13 8L-11 13L-14 17L-31 18L-56 34L-61 37V80H-304V45a14 14 0 0 0 0 -28Z';
      const card='M207 14L340 4L468 6L558 15L554 161L468 170L340 174L207 163Z';
      return cut(card,p('blue'),'#7d8469')+
        line('M212 20L341 8L467 10L552 20L549 156L467 165L340 169L212 159Z','#d4ad69',1.8,.7)+
        wash(.23,path('M340 5L318 9L318 170L340 174ZM467 6L493 9V168L467 170Z',black))+
        line('M340 5V173M467 7V169M497 36h38M497 40h29M497 129h38M497 133h17',light,1,.52)+
        chart(0,393,p)+
        mark(0,393,at(0,0,cut(stub,paper)+
          line('M-294 10V-14H-13M-294 52V70H-70V34M-286 6V-8H-222M-281 64H-209',red,2)+
          wash(.24,path('M-304 -23H-198Q-198 -8 -219 -7Q-221 4 -238 2Q-238 16 -257 11Q-275 29 -300 16Z','#6e5233'))+
          dome(-253,29,.65)+type(-142,13,'MORROW RIDGE',13,red,serif,1.2)+type(-142,45,'ADMIT ONE',22)+
          line('M-202 21h119M-200 54h115',red,1.5)+rain(-267,-5,1.2)+rain(-251,-9,.52)+rain(-87,55,.8),-5))+
        mark(0,393,wash(.64,oval(6,5,12,8,ink))+dot(0,0,12,p('foil'))+dot(0,0,9.5,p('glass'))+dot(-3,-3,2.7,light))+
        rain(573,120,1.4)+rain(590,112,.7)+rain(165,36,1.1)+rain(145,27,.56);
    }
    const edge='M43 24H594V72a17 17 0 0 0 0 34V154H43V106a17 17 0 0 0 0 -34Z';
    const base=cut(edge,paper)+
      line('M54 66V34H583V66M54 112V144H583V112',red,2.3)+
      line('M61 49V40H191M426 138H577V127',red,1)+
      wash(.18,path('M43 24H140L134 33Q116 26 103 43Q97 55 84 47Q78 59 64 58L43 68Z','#62411a'));
    if(step===1) {
      // Round caps on short strokes let the two rows share a single cut edge.
      const holes=(n,y)=>repeat(n,i=>'M'+(128+15*i+10*Math.floor(i/7))+' '+y+'h.1');
      const row=holes(7,64)+holes(28,114);
      return at(320,89,at(-320,-89,base+
        line('M108 44V134M66 89H566M252 64H319M489 64H562',red,1.5,.74)+
        type(404,71,'ADMIT ONE',22,red,serif,2)+
        '<g font-style="italic">'+type(84,75,'h',34)+type(84,126,'m',34)+'</g>'+
        at(0,1.6,line(row,light,11.6))+at(0,-.8,line(row,'#825334',11.6))+line(row,black,10.5)+
        rain(532,45,.8)+rain(551,51,.55)),-2.1)+rain(36,37,.9);
    }
    const punch=dot(0,1.6,20.6,light)+dot(0,-.8,20.6,'#825334')+dot(0,0,20,p('desk'))+
      line('M-18 -9l3 2M-14 -14l2 3M6 -19l-1 3M18 10l-3 -1M-7 19l2 -3',light,1.6)+
      line('M-17 2Q-2 0 15 1','#94a598',1,.26);
    const slots=repeat(4,i=>at(98+62*i,90,line('M-24 -30H24V30H-24Z',ink,1.8)+
      (i===1||i===2?punch:line('M-14 17H14',ink,3))));
    return at(320,89,at(-320,-89,base+slots+
      line('M158 129q27 10 69 -1M166 135q27 5 53 -2',red,2.6)),2.8)+
      at(456,83,cut('M-126 -44L96 -47L120 -29L116 45L61 43L53 40L28 45L-20 43L-23 46L-121 40Z',paper)+
        path('M95 -47L91 -24L120 -29Z','#b69a67')+
        line('M-117 0H107M-117 34H104','#619698',1,.6)+
        '<g font-style="italic">'+type(-7,-6,'Same letter',30,ink,hand)+type(0,27,'twice.',30,ink,hand)+'</g>'+
        line('M-43 33Q-5 29 46 32',red,2.4),-6)+rain(46,156,1.15)+rain(67,158,.68);
  }

  // Tomato packet. The same engraved fruit survives on the water-damaged side.
  function tomato(x,y,s,p) {
    const leaf='M0 0Q-12 1 -18 -4L-15 -6L-28 -7L-25 -10L-38 -18L-22 -19L-24 -22L-12 -17L-13 -21Q-3 -16 0 0Z';
    const sprig=angle=>at(0,0,path(leaf,'#285342')+line('M-2 -2L-30 -16M-14 -8l-1 -5M-19 -11h-7','#9aa465',1.5),angle);
    return at(x,y,at(-11,-17,sprig(-35)+sprig(9)+sprig(51))+
      at(20,-19,sprig(85)+sprig(125)+sprig(169))+
      line('M-33 -12Q-10 -25 0 -9Q8 -34 26 -20M-1 -10Q-6 -30 11 -44','#385439',4)+
      path('M-1 -10C-43 -31 -52 27 -18 38Q0 44 14 39C53 34 44 -26 9 -13Z',red)+
      path('M0 -10C-38 -28 -44 20 -19 32Q1 43 21 24C41 5 24 -19 0 -10Z',p('glass'))+
      line('M-13 -6Q-25 5 -19 25M8 -8Q29 4 13 29M-32 11Q-31 22 -21 28','#73261d',1.6,.65)+
      line('M-29 1Q-25 -7 -19 -7M-10 2l-3 6','#ffcc83',3.3,.85)+
      path('M-1 -10L-18 -14L-9 -8L-21 -2L-5 -5L-2 6L3 -5L17 0L10 -9L21 -15L5 -12L-1 -19Z','#284937'),0,s);
  }
  function seeds() {
    const seed=at(0,0,oval(2,3,7,4,black)+path('M-8 0Q2 -9 7 -2Q8 6 -1 4Z','#d1a569')+line('M-5 0Q2 -5 5 -2',light,1.4));
    return at(548,145,seed,-24)+at(565,131,seed,38,.85)+at(584,144,seed,144)+at(548,121,seed,105,.7)+
      path('M59 137l8 -3 6 6 -8 3ZM41 155l4 -6 8 3 -4 6ZM559 155l6 -3 4 4 -6 3ZM580 115l5 -3 3 6 -5 1Z','#905434')+
      line('M520 153l3 -2M573 163l1 -2M538 142l1 -2M586 133l4 2M77 151l3 -2','#c89759',3);
  }
  function plot(step,p) {
    const paper=p('paper');
    if(step===0) {
      return cut('M221 11L343 4L498 6L519 15L523 169L362 173L217 157Z',paper)+
        line('M293 14L497 11L513 20L517 164L340 167M344 5L350 172','#865b3b',1.4,.62)+
        chart(1,408,p)+
        at(201,91,cut('M-117 -65H104L100 -53L106 -39L99 -22L107 -3L100 12L103 27L96 34L100 48L95 65H-117Z',paper)+
          path('M-117 -65L-80 -43V41L-117 65Z','#bf955f')+
          line('M-112 -59L-83 -40V40L-112 59M-80 -65L-80 65','#89552f',1.5)+
          line('M84 -54H-64V54H81M-58 -49V49H76',ink,2.3)+
          oval(7,0,53,49,'#d7c295')+tomato(6,0,1.05,p)+
          line('M-49 -38h14M-49 -33h8M55 38h16M60 32h11',red,2.5),-5)+seeds();
    }
    if(step===1) {
      // Each bundle is four knife cuts and a fifth diagonal slash.
      const cuts=(n,y)=>repeat(n,i=>{
        const x=157+Math.floor(i/5)*76;
        return i%5===4?'M'+(x-8)+' '+(y+11)+'l57 -24':
          'M'+(x+(i%5)*13)+' '+(y+14)+'l'+[3,1,4,2][i%5]+' -29';
      });
      const grooves=cuts(19,65)+cuts(6,113);
      const stick='M58 31L99 30L101 33L135 30L497 31L597 87L496 145H55L52 126L57 83L54 66Z';
      return at(320,89,at(-320,-89,cut(stick,p('pine'),'#714027')+
        path('M486 32L597 87L506 68L473 48ZM597 87L496 145L466 144L514 113Z','#a96c3e')+
        line('M493 38L572 81L505 64L482 49M534 116L511 123L491 141M71 36L466 37','#fbd597',2,.72)+
        line('M68 45Q127 42 204 45T361 44L468 45M112 88Q269 84 379 89T546 93M72 137L269 132T459 136M262 116Q331 102 371 113T457 115M293 117Q328 108 361 116M53 98l42 -4 -38 8','#804525',1.6,.47)+
        path('M58 31L80 31L74 72L79 112L76 145H55L52 126L57 83L54 66Z','#335443')+
        '<g font-style="italic">'+type(113,75,'h',34,ink)+type(113,124,'m',34,ink)+'</g>'+
        at(1,2,line(grooves,'#ffe1a3',5))+line(grooves,'#4e2c1e',4.6)),-3.3)+seeds();
    }
    const blot='M-4 -14Q1 -29 21 -27Q34 -42 58 -33Q75 -51 91 -37Q123 -49 131 -27Q157 -23 150 -5Q167 13 148 24Q152 48 126 41Q111 53 89 41Q75 53 59 38Q29 47 21 26Q-11 26 -4 -14Z';
    return at(305,89,cut('M-234 -65H204L231 -41V63L-228 67Z',paper)+
      path('M-234 -65L-202 -38V37L-228 67ZM204 -65L201 -34L231 -41Z','#be9259')+
      line('M-183 -51H188M-183 52H212M-57 -50V51M-185 -46V48',ink,2)+tomato(-122,0,1.05,p)+
      repeat(4,i=>line('M'+(-37+i*60)+' -30h50v64h-50Z',ink,2.3,.85))+
      at(-39,-2,wash(.47,path(blot,'#977043'))+line(blot,'#7f633e',2.4,.61)+
        at(8,3,wash(.35,path(blot,'#6c6348'))+line(blot,'#a3814c',3),2,.86)+
        line('M6 -14Q28 -26 44 -20T80 -25M54 16Q109 27 140 4','#f2d5a5',4,.37))+
      line('M154 22L157 -18L182 21L185 -20',ink,6),-2.7)+seeds()+rain(477,33,.88);
  }

  function screw(x,y,a,p) {
    return at(x,y,dot(1,1,7,black)+dot(0,0,6,p('metal'))+
      line('M-5 1H5',light,2)+line('M-5 -1H5','#422820',2.4),a);
  }
  function workshop(step,p) {
    const foil=p('foil'), metal=p('metal'), steel=p('steel');
    const screws=(x,y)=>screw(x,y,38,p)+screw(640-x,y,-26,p)+screw(x,178-y,73,p)+screw(640-x,178-y,16,p);
    if(step===0) {
      const pin=(x,y,a)=>at(x,y,line('M2 5L-109 5',black,3.8,.7)+
        path('M-117 0L-94 -1.6H0V1.6H-94Z','#c7b78d')+line('M-90 -1H-4',light)+
        dot(3,3,8,black)+dot(0,0,8,p('pearl'))+dot(-2,-3,2.1,light),a);
      const arm='M-6 -7L48 -7L119 0L83 3L47 7H-6Z';
      const divider=a=>at(0,0,cut(arm,steel,ink)+path('M6 -6H48L69 0L48 6H6Z',foil)+line('M50 -5L106 0',light,1.3),a);
      return cut('M187 17H453L468 32V146L453 161H187L172 146V32Z',foil,'#6b4227')+
        line('M190 23H450L462 35V143L450 155H190L178 143V35Z','#6e4327',2)+
        line('M191 25H449L460 36V142L449 153H191L180 142V36Z',light,1.4,.74)+
        screws(193,37)+
        line('M202 60l16 -15M199 68l24 -22M432 135l10 -11M425 135l16 -18M188 104l30 -27','#663c1e',1,.54)+
        at(320,89,dot(3,3,88,'#462d1f')+dot(0,0,88,metal)+ring(85,'#562d1d',3)+dot(0,0,83,foil))+
        chart(2,320,p)+
        at(47,83,divider(-25)+divider(32)+dot(0,0,16,metal)+dot(0,0,11,ink)+screw(0,0,60,p))+
        pin(582,39,-17)+pin(574,114,10)+pin(535,139,47);
    }
    if(step===1) {
      const tray='M96 16H544L556 28V149L544 162H96L84 149V28Z';
      const face='M-53 -44H44L53 -35V37L46 44H-45L-53 36Z';
      const stamp=(x,n,unit,a)=>at(x,84,
        box(-114,-49,189,111,black,7)+box(-111,-46,183,105,'#112629',6)+
        box(-104,-18,42,45,foil,3)+'<g font-style="italic">'+type(-83,15,unit,36,'#432a1e')+'</g>'+
        at(0,0,at(10,12,path(face,'#402619'))+
          path('M-53 36L-40 57H55L63 47V-23L53 -35Z',metal)+
          line(repeat(15,i=>'M'+(-41+6.5*i)+' 44l9 12'),'#4d2e1d',2,.74)+
          path(face,foil)+line('M-48 34V-39H41L48 -32',light,2.2,.88)+
          line('M49 -27V34L44 39H-43','#805734',2)+
          line('M-37 27H37M-37 -29H37','#885c33',1.5,.74)+
          type(1,21,n,64,light)+type(0,19,n,64,'#36261e'),a));
      return cut(tray,p('walnut'),'#271716')+
        line('M99 23H541L549 31V146L541 155H99L91 146V31Z','#cd9258',2,.63)+
        line('M319 24v129','#2a1812',6)+line('M323 26v126','#d28b54',1.5)+
        screws(103,35)+stamp(230,'20','h',-3)+stamp(445,'43','m',3);
    }
    const plate='M125 26H515L528 39V139L515 152H125L112 139V39Z';
    const cord='M-10 33C54 17 20 119 123 90M515 90C602 52 566 167 655 140';
    const off=type(208,105,'OFF',44,light)+type(207,103,'OFF',44,'#43271c');
    return line(cord,black,19)+line(cord,'#435151',11)+line(cord,'#1c2a2b',7)+
      cut(plate,foil,'#62391e')+
      line('M119 137V42L129 32H512L521 41',light,2.8,.76)+
      line('M521 45V136L512 145H128','#693c24',2.4)+screws(136,48)+
      off+line('M397 108h32M445 108h32',light,5)+line('M397 106h32M445 106h32','#43271c',4)+
      line('M401 94l22 -24M405 99l29 -33M450 88l21 -22M443 99l29 -30','#ffe8ac',2,.5)+
      at(320,89,dot(4,4,50,'#58341d')+dot(0,0,49,metal)+dot(0,0,44,p('ebony'))+ring(40,'#baa373',1.6)+
        path('M-32 0L-16 -28H16L32 0L16 28H-16Z',steel)+dot(0,0,23,black)+ring(21,'#635d4c',3)+
        at(0,0,oval(-4,-24,14,39,'#130f0e')+path('M-9 5L-14 -53H14L9 5Q0 21 -9 5Z',steel)+
          oval(0,-53,14,10,'#7f8374')+oval(-1,-55,12,8,'#e3dbbb')+line('M-9 -44L-6 -3',light,2.4,.85),-63));
  }

  // A corner of the porters' board, a turned pawn and the king on the reverse.
  function board(p) {
    return at(110,83,cut('M-141 -116H142V116H-141Z',p('walnut'),'#271915')+
      box(-130,-104,260,208,'#c79862')+
      repeat(4,j=>repeat(j%2?2:3,i=>box(-130+104*i+52*(j%2),-104+52*j,52,52,'#412920')))+
      line('M-137 -111H137V111H-137Z','#d4a36f',1.7)+
      line('M-124 -66l240 -6M-122 -60l204 -6M-120 23l179 -3M-118 50l224 -4M31 1l89 -3','#edc08a',1.2,.35),-8);
  }
  function chessman(x,y,p,king=false) {
    const wood=p(king?'ebony':'ivory'), shade=king?'#080f10':'#836040';
    const top=king?path('M-4 -87V-99H-13V-107H-4V-117H4V-107H13V-99H4V-87Z',wood)+
      path('M-12 -64Q-14 -74 -23 -85Q-11 -98 0 -89Q10 -97 23 -85Q14 -74 12 -64Z',wood)+
      line('M-19 -82Q0 -77 19 -82',shade,2.2)+line('M-10 -87l5 14','#b7b6a4',2.2,.67):
      dot(0,-85,23,wood)+line('M-16 -91Q-13 -100 -5 -102',light,3,.8);
    return at(x,y,oval(13,5,50,10,black)+oval(0,0,39,9,'#174637')+
      path('M-38 -2Q-42 -15 -28 -21Q-17 -33 -14 -59H14Q17 -33 28 -21Q42 -15 38 -2Q0 9 -38 -2Z',wood)+
      top+box(-22,-67,44,10,wood,5)+box(-18,-59,36,5,wood,2.5)+
      line('M-21 -60Q0 -55 20 -60M-28 -21Q0 -14 28 -21M-37 -8Q0 0 37 -8',shade,2.6,.88)+
      line('M-31 -14Q-27 -17 -20 -17M-9 -49L-14 -29M-17 -64H-8',light,2.4,king ? .48 : .76));
  }
  function chess(step,p) {
    const paper=p('paper');
    if(step===0) {
      return board(p)+cut('M201 13L351 4L472 6L565 16L561 155L483 171L362 173L196 162Z',paper)+
        line('M213 21L351 10L471 12L558 22L553 149L481 165L363 167L203 156Z','#855036',1.8,.74)+
        line('M217 42H281M218 47H265M215 121H275M215 128H250M501 42H546M501 48H538M501 126H544M501 132H533',ink,2,.56)+
        wash(.16,path('M273 9L304 7L309 171L278 169ZM472 6L501 9L509 166L483 171Z','#715338'))+
        chart(3,391,p)+chessman(129,145,p);
    }
    if(step===1) {
      const castle='M-30 30L-25 21H-20L-15 -11L-24 -18V-37H-14V-28H-5V-37H5V-28H14V-37H24V-18L15 -11L20 21H25L30 30ZM-24 -18H24M-15 -11H15M-21 21H20M-8 20V7Q-1 -4 6 6V20';
      const move='M0 -14C7 -51 65 -40 37 -9L-4 27Q16 21 41 27M65 -26Q104 -46 101 -22Q100 -13 80 -6C127 -14 98 39 61 24M185 -12L207 -33L196 27M180 27H213M236 -16C244 -49 298 -37 270 -7L232 27Q257 22 274 26';
      return board(p)+at(347,87,cut('M-224 -61L207 -64L226 -47L223 63L-219 59Z',paper)+
        repeat(5,i=>line('M-216 '+(-45+i*22)+'h433','#448584',1.3,.52))+
        line('M103 -62v122M109 -62v122',red,1.5,.62)+
        at(-197,1,line(move,'#203539',5.7)+
          '<g font-style="italic">'+type(134,1,'h',39,ink,hand)+type(306,2,'m',37,ink,hand)+'</g>',0,.91)+
        at(164,2,line(castle,ink,3.3)+line('M-15 17l7 -8M-16 10l10 -12M-15 2l9 -10M-19 -24h32M-36 35l68 -1',ink,2),5),-3.4);
    }
    const word='M0 0L-2 48M30 -2L0 23L28 48M46 1H68M57 1L55 47M43 47H67M83 47L86 0L116 48L119 0M172 8C136 -29 113 68 167 45L171 25H151';
    return at(319,88,cut('M-258 -66H258V66H-258Z',p('walnut'),'#291916')+
      box(-247,-56,494,112,p('pine'),2)+
      line('M-241 -49H240V49H-240ZM-233 43Q-31 34 114 42T226 37M-230 -29Q-95 -46 89 -37T221 -38','#784727',1.7,.6)+
      screw(-231,-40,60,p)+screw(229,40,-23,p)+
      '<g font-style="italic">'+type(-71,-6,'My field shares',24,'#372e27',hand)+
      type(-71,24,'exactly two letters with',23,'#372e27',hand)+'</g>'+
      at(71,-21,line(word,'#40352c',4.4)+line('M-6 59Q57 54 176 57','#554431',2.4),-3,.86),-2)+
      chessman(93,149,p,true)+
      at(227,149,box(0,1,202,15,'#201711',2)+box(0,0,201,12,'#b36828',2)+
        box(0,1,201,4,'#eab153')+path('M201 0L228 6L201 12Z','#dcba87')+path('M218 4L228 6L218 8Z','#322c29')+
        box(11,0,17,12,p('steel')),3);
  }

  const captions=[
    ['A wet admission ticket pinned northwest of the chart centre.',
     'The stub has seven punches on the h line and twenty-eight on the m line.',
     'The middle two of four letter spaces are punched out. The note says “Same letter twice.”'],
    ['A soil-stained thumbprint marks the star southeast of centre on a seed packet chart.',
     'A wooden plant label with nineteen tally marks for hours and six for minutes.',
     'Water has washed away three letters on the packet. Only the fourth letter, N, remains.'],
    ['A raised pearl on the brass sky chart lies southwest of the hub, just beyond the third ring.',
     'Two brass stamps in a tray. The hours stamp reads 20 and the minutes stamp reads 43.',
     'A work light switch with OFF on the left and two worn letter spaces on the right.'],
    ['A chess piece has left a green felt ring around the star northeast of the hub.',
     'A handwritten move reads 23 hours and 12 minutes. A small castle is drawn in the margin.',
     'Pencilled beneath the board, “My field shares exactly two letters with KING.”']
  ];
  const artists=[ticket,plot,workshop,chess];
  let serial=0;
  function draw(route,step) {
    if(!Number.isInteger(route)||!Number.isInteger(step)||!captions[route]?.[step])return '';
    const prefix='evidence-'+route+'-'+step+'-'+(++serial)+'-';
    const used=new Set();
    function paint(key) {
      used.add(key);
      return 'url(#'+prefix+key+')';
    }
    function gradient(key) {
      const [axis,...colors]=paints[key];
      const tag=axis==='radial'?'radialGradient':'linearGradient';
      const direction=axis==='down'?'x2="0" y2="1"':axis==='diagonal'?'x2="1" y2="1"':
        axis==='across'?'x2="1"':key==='desk'?'cx=".43" cy=".4" r=".72"':'cx=".31" cy=".24" r=".8"';
      return '<'+tag+' id="'+prefix+key+'" '+direction+'>'+
        colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
    }
    const scene=bench(paint)+artists[route](step,paint);
    const flecks='<pattern id="'+prefix+'grain" width="79" height="43" patternUnits="userSpaceOnUse">'+
      line('M3 7l5 -1M34 14l2 1M63 5h4M11 33h11M56 37l4 -1M73 25h2M37 26h3',black,1.3,.14)+
      line('M15 17l11 -2M42 8h4M51 31h9M4 37h3M29 40h1M70 19h4',light,1.1,.2)+'</pattern>';
    const shade='<radialGradient id="'+prefix+'shade" cx=".49" cy=".48" r=".67">'+
      '<stop offset=".54" stop-color="#02080e" stop-opacity="0"/><stop offset="1" stop-color="#02080e" stop-opacity=".55"/></radialGradient>';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 640 178" role="img" aria-label="'+
      captions[route][step]+'" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>'+
      [...used].map(gradient).join('')+flecks+shade+'</defs>'+scene+
      box(0,0,640,178,'url(#'+prefix+'grain)')+box(0,0,640,178,'url(#'+prefix+'shade)')+'</svg>';
  }
  return {draw};
})();

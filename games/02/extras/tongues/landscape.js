/* A miniature of the basin, drawn in layers from the sky to the foreground. */
const Basin = (() => {
  'use strict';
  const W = 1200, H = 850, tau = Math.PI * 2;
  const sites = [[565, 409], [231, 307], [361, 641], [938, 547]];
  const routes = {
    '01': 'M565 406 Q458 412 429 358 T324 331 Q273 346 231 307',
    '02': 'M565 406 Q471 440 461 490 T391 554 Q303 565 361 641',
    '03': 'M565 406 Q660 409 698 460 T795 503 Q864 518 938 547',
    '12': 'M231 307 C137 421 403 414 289 506 S227 577 361 641',
    '13': 'M231 307 C332 227 476 300 562 311 S832 327 938 547',
    '23': 'M361 641 C486 587 525 714 731 659 Q877 627 938 547'
  };
  let c, seed;
  function rand() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  const r = (a,b) => a + rand() * (b-a);
  const pick = a => a[Math.floor(rand()*a.length)];
  function grad(y, end, ...colors) {
    const g = c.createLinearGradient(0,y,0,end);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function ink(fill, stroke, weight=1) {
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.lineWidth=weight; c.strokeStyle=stroke; c.stroke(); }
  }
  function poly(a,fill,stroke,w=1) {
    c.beginPath(); c.moveTo(a[0],a[1]);
    for (let i=2;i<a.length;i+=2) c.lineTo(a[i],a[i+1]);
    if (fill) c.closePath();
    ink(fill,stroke,w);
  }
  function path(d,fill,stroke,w=1) {
    const p=new Path2D(d);
    if(fill) {c.fillStyle=fill; c.fill(p);}
    if(stroke) {c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
    return p;
  }
  function oval(x,y,rx,ry,col,edge,w) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau); ink(col,edge,w);
  }
  function rect(x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  function local(x,y,s,fn) { c.save(); c.translate(x,y); c.scale(s,s); fn(); c.restore(); }
  function clip(p, fn) {c.save(); c.clip(p); fn(); c.restore();}
  function line(x,y,x1,y1,color,w=1) {poly([x,y,x1,y1],null,color,w);}
  function ridge(a,depth=3,rough=4) {
    if(!depth) return a;
    const b=[a[0],a[1]];
    for(let i=2;i<a.length;i+=2){
      b.push((a[i-2]+a[i])/2+r(-rough*.35,rough*.35),
             (a[i-1]+a[i+1])/2+r(-rough,rough),a[i],a[i+1]);
    }
    return ridge(b,depth-1,rough*.57);
  }
  function firmament() {
    rect(0,0,W,H,grad(0,330,'#8bbcc0','#f4e3b2','#ffcf80','#ffb76a'));
    const x=772,y=134;
    const glow=c.createRadialGradient(x,y,47,x,y,420);
    glow.addColorStop(0,'#fff9c9');glow.addColorStop(.44,'#ffe8a099');glow.addColorStop(1,'#ffb06800');
    rect(0,0,W,390,glow);
    for(let i=0;i<80;i++){
      const a=i/80*tau, b=a+r(.007,.028);
      poly([x,y,x+Math.cos(a)*800,y+Math.sin(a)*800,x+Math.cos(b)*800,y+Math.sin(b)*800],'#fff4c828');
      const l=i%4?85:98;
      line(x+Math.cos(a)*74,y+Math.sin(a)*74,x+Math.cos(a)*l,y+Math.sin(a)*l,'#fff7cdce',1.6);
    }
    [50,55,62,69,106,108,159].forEach((radius,i)=>oval(x,y,radius,radius,i===0?'#fffbd8':null,i<4?'#fffbd8':'#fffad28c',i===2?2.3:1.2));
    for(let i=0;i<26;i++){
      const xx=r(-100,1240),yy=r(12,188),l=r(25,150);
      if(Math.abs(xx-x)<116) continue;
      for(let j=0;j<7;j++){
        const cy=yy+r(-3,6),cx=xx+r(-l,l);
        oval(cx,cy,l*r(.2,1.3),r(.7,3),'#fff3d473');
      }
    }
    for (const [xx,yy,s] of [[74,84,1],[440,118,.57],[1040,111,.87],[585,185,.6],[907,67,.37]]) {
      local(xx,yy,s,()=>{
        path('M-174 7Q-114 1 -99 -4Q-75 -24 -34 -19 Q-4 -46 41 -22 Q75 -25 80 -13 Q130 -11 136 0 L207 6 Q108 11 67 6Q14 15 -53 8Z','#ffeec0a8');
        path('M-132 2Q-101 -2 -94 -7Q-64 -26 -34 -19Q-2 -46 41 -22Q65 -24 76 -16',null,'#fff9dc',2);
        for(let i=0;i<20;i++) {
          const u=r(-174,110),v=r(4,17);
          line(u,v,u+r(16,123),v,'#fff4c9',r(.7,1.9));
        }
      });
    }
  }
  function peaks(x,y,s,color,dark,snow) {
    local(x,y,s,()=>{
      const top=ridge([-187,200,-85,89,-60,66,-50,60,-26,18,-16,20,0,0,17,19,23,17,77,73,109,96,189,200],3,6);
      poly([...top,190,224,-190,224],color,dark,1.3);
      poly(ridge([-1,0,-12,56,-31,68,-47,118,-120,200,-190,200,-66,72,-50,60,-26,18,-15,21],2,5),dark);
      poly(ridge([19,22,44,74,45,91,112,175,84,126,60,99,68,92],2,5),dark);
      for(let i=0;i<32;i++){
        const xx=r(-76,59),yy=Math.abs(xx)*1.3+r(17,61);
        const dx=xx<0?-1:1;
        poly(ridge([xx,yy,xx+dx*r(3,10),yy+10,xx+dx*r(12,38),yy+r(22,51)],2,3),null,i%4?'#1a374441':'#ffeeb46b',r(.7,1.6));
      }
      if(snow){
        poly(ridge([-68,77,-49,55,-25,17,-16,22,0,-1,17,21,23,18,59,57,38,47,51,75,10,26,13,39,4,36,6,56,-8,44,-32,88,-27,62,-57,95,-43,61],2,3),snow);
        poly(ridge([-67,76,-24,18,-16,22,0,0,-9,30,-5,24,-10,46,-32,87,-23,54,-58,94,-43,60],2,3),'#a2bfc2');
        for(let i=0;i<12;i++){
          const xx=r(-41,40),yy=Math.abs(xx)*1.28+r(38,60);
          line(xx,yy,xx+(xx<0?-1:1)*r(5,15),yy+r(12,24),'#f8eaca9c',1.2);
        }
      }
    });
  }
  function mountains() {
    for(let i=0;i<3;i++){
      const a=[];
      for(let x=-70;x<W+90;x+=50){
        const y=188+30*i+Math.cos((x-802)/170)*25;
        a.push(x,y+r(-26,18));
      }
      poly([...ridge(a,4,11),1290,430,-90,430],['#bcad91','#999f92','#728e89'][i]);
    }
    for (const [x,y,s] of [[-11,90,1.2],[132,50,1.9],[315,117,1.2],[424,88,1.36],[545,164,.94],[992,158,.86],[1150,80,1.25],[1250,95,1.53]]) {
      peaks(x,y,s,'#738e91','#445e69','#fff2cc');
    }
    rect(0,144,W,225,grad(144,369,'#f8d7a200','#f8db9977','#fed289'));
    poly([...ridge([-60,198,70,224,180,211,335,263,503,220,652,261,741,252,853,274,1020,204,1173,221,1250,151],4,13),1270,400,-70,400],grad(201,357,'#4e7575','#bbb880'));
    for(let i=0;i<150;i++){
      const x=r(-40,1200), y=r(238,312);
      oval(x,y,r(6,87),r(.3,2),'#f6dfaa32');
    }
    for (const [x,y,s] of [[627,106,1],[647,94,.8],[659,118,.52],[674,91,.44],[608,99,.58],[894,165,.6],[913,153,.86],[931,158,.44],[949,142,.55]]) {
      local(x,y,s,()=>path('M-12 -4Q-5 -5 0 0 Q4 -8 12 -9 Q4 -6 0 3 Q-5 -3 -12 -4','#3b5351'));
    }
  }
  function pine(x,y,s,layer=1) {
    local(x,y,s,()=>{
      const [shadow,light,middle]=[
        ['#395b52','#728145','#56683c'],['#203f39','#899143','#416238'],
        ['#1a3935','#667b38','#2a5239'],['#102f2f','#627744','#20473b']
      ][layer];
      oval(1,1,7,2,'#30442159');
      line(-1,0,0,-40,shadow,2.1);
      const h=51+r(-5,5);
      for(let i=0;i<6;i++) {
        const yy=-h+i*6.7, l=3+i*1.65;
        poly([0,yy,-l*.45,yy+7,-l,yy+12,-l*.39,yy+11,-l*.46,yy+13,l*.17,yy+11,l*.39,yy+13,l*.43,yy+11,l,yy+12,l*.61,yy+8],shadow);
        poly([0,yy,-l*.18,yy+7,-l*.69,yy+11,l*.18,yy+9,l*.86,yy+11,l*.40,yy+7],middle);
        poly([0,yy,l*.24,yy+7,l*.14,yy+5,l*.86,yy+12,l*.47,yy+10,l*.63,yy+12,l*.08,yy+9],light);
      }
    });
  }
  function grove(x,y,w,h,s,n,layer=1) {
    const trees=[];
    for(let i=0;i<n;i++) {
      const t=r(0,tau),rad=Math.sqrt(rand());
      trees.push([x+w*rad*Math.cos(t),y+h*rad*Math.sin(t),s*r(.5,1.3)]);
    }
    trees.sort((a,b)=>a[1]-b[1]).forEach(([x,y,s])=>pine(x,y,s,layer));
  }
  function oak(x,y,s,gold=false) {
    local(x,y,s,()=>{
      const colors=gold?['#764229','#af5623','#de872d','#ffbf4a','#ffe082']:['#253e31','#3f602d','#758536','#abb043','#d3c85b'];
      oval(-3,-1,18,4,'#4c43166b'); line(0,0,-1,-27,'#3b3024',4);
      line(-1,-9,-11,-20,'#3b3024',2);line(0,-7,11,-18,'#3b3024',2);
      for(let j=0;j<4;j++) {
        const xx=[-9,1,11,0][j],yy=[-18,-18,-21,-31][j];
        oval(xx,yy,10,10,colors[0]);
        for(let i=0;i<13;i++){
          const a=r(0,tau),dx=Math.cos(a)*r(4,9),dy=Math.sin(a)*r(4,7);
          oval(xx+dx,yy+dy,r(3,6),r(3,6),colors[dx-dy>4?2:dx-dy>1?1:0]);
        }
        for(let i=0;i<32;i++){
          const dx=r(-9,12),dy=r(-9,6);
          if(dx*dx+dy*dy<105)oval(xx+dx,yy+dy,r(.8,2.6),r(.6,2),colors[dx-dy>11?4:dx-dy>5?3:2]);
        }
      }
    });
  }
  function meadow(d,top,bottom,colors,density) {
    const edge=path(d,grad(top,bottom,...colors),'#485831',1.6);
    clip(edge,()=>{
      for(let i=0;i<density;i++){
        const x=r(-10,1200),y=r(top,bottom), l=r(2,22);
        line(x,y,x+l,y+r(-1.7,1),pick(['#3b462241','#47632757','#ffe99b61','#ffffbf47']),r(.7,1.9));
        if(i%6===0) line(x,y,x+1,y-3,'#55422361');
      }
    });
  }
  function water() {
    rect(0,280,W,H-280,grad(280,860,'#fae3aa','#74b1a6','#3c9694','#10616c','#144859'));
    const shore=ridge([655,281,705,282,753,285,808,283,846,288,868,296,915,288,951,290],3,1.8);
    poly([650,277,...shore,967,278],'#909b77');
    poly(shore,null,'#ffecb3',1.8);
    for(let i=0;i<3600;i++){
      const x=r(0,W),y=r(282,850),w=r(1,25)*(y/600);
      const light=Math.abs(x-776)<r(3,16+(y-280)*.32);
      line(x,y,x+w,y,light?pick(['#ffe9a7af','#f6ca7b91','#fff5bae0']):pick(['#ffebae4a','#12385642','#99d6bf5c','#fffed58c']),r(.45,2));
    }
    for (const [x,y,s] of [[810,318,.39],[1049,360,.76],[878,411,.63],[1153,426,.93],[774,367,.15],[748,383,.27]]) {
      local(x,y,s,()=>{
        oval(0,1,68,4,'#fff2bd');oval(0,5,45,3,'#33595a76');
        poly([-60,0,-51,-7,-34,-10,-15,-19,7,-13,36,-16,57,-4,64,0],'#446860');
        poly([-60,0,-51,-7,-34,-10,-15,-19,7,-13,36,-16,57,-4,27,-10,7,-6,-19,-10],'#b3aa5e');
        grove(2,-11,32,5,.55,13,0);
      });
    }
    meadow('M-20 240 Q125 198 290 277 Q365 306 503 262 Q573 249 753 303 Q656 296 675 317 Q689 328 666 331 Q586 343 637 366 Q715 391 643 416 Q730 424 686 474 Q662 497 601 506 Q580 510 643 531 Q688 545 682 579 Q678 590 645 590 L622 628 Q609 681 493 686 Q452 717 310 742 L0 839Z',241,742,['#677e46','#c3bd60','#91a64a','#ddbb55','#678142'],3200);
    meadow('M860 286Q973 208 1073 237Q1183 198 1250 159L1250 359Q1165 327 1121 334Q1105 307 1029 312Q962 319 971 298 Q916 282 860 286Z',232,337,['#365f51','#a4aa58'],500);
    grove(1109,283,117,25,.66,110,0);grove(1177,309,99,25,.94,78,0);
    grove(501,286,154,12,.37,116,0);grove(364,309,94,21,.58,72,0);
    path('M0 269C140 275 326 371 424 357C514 340 471 311 619 302 C474 323 523 346 439 372C320 391 270 331 0 299Z','#74a999','#d5d286',3);
    const river='M-10 284 C184 315 254 378 379 385 C517 395 449 439 590 443 C673 450 661 494 534 499 C437 509 501 537 594 565 C631 577 631 583 645 590 L622 628 C615 613 592 595 555 585 C416 545 425 498 516 485 Q677 463 579 454 C451 450 494 407 375 398 C219 388 184 331 -10 303Z';
    const banks=river.replace('L622 628','M622 628');
    path(banks,null,'#465936',7);
    const p=path(river,grad(330,638,'#66a99c','#409493','#5eafaa','#2e8589'));
    clip(p,()=>{
      for(let i=0;i<3300;i++){
        const x=r(100,725),y=r(308,655);
        line(x,y,x+r(4,24),y-.4,pick(['#e3f7ca91','#395a6069','#fff5b59c']),r(.5,2));
      }
    });
    path(banks,null,'#f4dda2',2);
    poly([644,586,663,600,660,618,636,639,619,627,609,608],'#33898a');
    for(let i=0;i<39;i++) {
      const x=r(621,662),y=r(594,626);
      line(x,y,x+r(2,12),y-.3,pick(['#e3f7ca91','#395a6069','#fff5b59c']),1.1);
    }
  }
  function rocks(x,y,s) {
    local(x,y,s,()=>{
      poly([-18,0,-10,-9,3,-14,10,-10,21,0,6,3,-7,3],'#675844','#393f35',1.4);
      poly([-18,0,-10,-9,3,-14,10,-10,-3,-5,-6,0],'#bbac81');
      poly([-6,0,-3,-5,10,-10,7,-6,4,2],'#92795a');
      line(5,-11,-3,-6,'#ebd69c',1.8);
    });
  }
  function bluff(x,y,s) {
    local(x,y,s,()=>{
      oval(0,4,121,10,'#15484d70');oval(0,0,116,6,'#fff5b5');
      for(let i=-105;i<108;i+=8){
        const height=(109-Math.abs(i))*.26+r(5,18);
        poly([i-6,-height,i+6,-height+1,i+15,-2,i+7,2,i,0],pick(['#725d43','#5c503c','#605e47','#8d7653']),'#263e3a',.6);
        line(i+5,-height,i+12,-4,'#d7b87d',2);
      }
      poly([-112,-6,-97,-23,-56,-39,-9,-51,44,-45,72,-35,115,-13,51,-24,9,-21,-54,-25],'#929646','#3f5630',1.6);
      for(let i=0;i<18;i++)rocks(r(-120,120),r(-8,8),r(.2,.8));
    });
  }
  function fields(x,y,s) {
    local(x,y,s,()=>{
      for(let row=0;row<3;row++){
        for(let i=0;i<4;i++){
          const xx=i*41-row*20,yy=row*18+i*3;
          poly([xx,yy,xx+40,yy+3,xx+22,yy+19,xx-18,yy+16],pick(['#d0a44c','#e4c461','#97a342','#deb752','#889443']),'#756e30',1);
          for(let j=0;j<7;j++)line(xx+5*j,yy+2,xx+5*j-15,yy+15,'#fff9a771',1.3);
        }
      }
    });
  }
  function road(d,s=1) {
    path(d,null,'#78542099',s*6);
    path(d,null,'#e7c57c',s*4);
    c.setLineDash([3,5]);path(d,null,'#96743c',s*.8);c.setLineDash([]);
  }
  function land() {
    fields(592,422,.37);fields(531,603,.53);fields(571,338,.6);fields(324,418,.87);fields(215,517,.9);fields(81,628,1.4);
    road('M-10 604Q130 539 204 558T346 628Q414 637 490 605',1.6);
    road('M561 401Q449 419 411 391T306 343Q246 341 218 313');
    road('M567 387Q550 345 595 337T587 299',.7);
    road('M366 638Q269 580 369 524T304 424Q178 393 219 325',1.1);
    road('M239 312Q309 301 336 332T452 354',.6);
    grove(25,344,135,49,1.5,84,1);grove(132,431,100,34,1,68);
    grove(74,477,141,36,1.4,78);grove(44,555,72,29,1.3,36);
    grove(152,266,114,12,.74,80);grove(351,323,39,12,.59,29);
    grove(524,343,34,6,.6,19);grove(274,392,25,11,.62,20);
    for(let i=0;i<39;i++) oak(r(8,178),r(470,557),r(.48,1.27),i%4===0);
    for(const [x,y,s] of [[436,329,.6],[327,382,.6],[432,461,.86],[202,504,.82],[390,590,.94],[247,640,1.11],[490,393,.75],[617,405,.77],[342,525,.94]]) {
      for(let i=0;i<6;i++)oak(x+r(-21,21),y+r(-5,6),s*r(.45,1.1),i%2===0);
    }
    grove(662,447,17,8,.50,13,0);grove(589,632,19,10,.63,18);
    road('M401 370Q379 395 378 416',1.2);
    road('M532 473Q515 497 533 519T588 545',1.1);
    for(const [x,y,a,w] of [[391,391,.46,13],[523,493,.02,15]]) {
      local(x,y,1,()=>{
        c.rotate(a);
        rect(-7,-w,14,w*2,'#674025');
        for(let i=-w;i<w;i+=3)rect(-6,i,12,2.4,'#ce9b59');
        for(const u of [-7,7]) {
          line(u,-w-2,u,w,'#453320',2.2);
          for(const v of [-w,0,w]) {
            line(u,v,u,v-5,'#3f2a17',2.8);
            oval(u,v-5,1.7,1.2,'#ffdb93');
          }
        }
      });
    }
    for(const [x,y,s] of [[333,441,.43],[352,450,.31],[578,535,.46],[600,545,.32],[510,628,.40],[493,635,.34],[125,589,.53],[147,595,.41]]) {
      house(x,y,s,2);
    }
    // A ridge of sandstone and pines around the first pass.
    local(229,335,1,()=>{
      for(let i=-108;i<98;i+=7) {
        const h=8+(110-Math.abs(i))*.31+r(-3,11);
        poly([i-6,-h,i+5,-h-2,i+11,-1,i+6,r(-2,9),i,1,i+3,-8],pick(['#544b38','#836c46','#746242']),'#413f30',.7);
        line(i+4,-h,i+10,-5,'#c7ab69',2);
      }
      for(let i=0;i<28;i++) rocks(r(-111,110),r(-3,13),r(.22,.74));
      oval(0,-31,80,12,'#939344');
    });
    grove(153,315,38,11,.91,33); grove(302,326,31,16,.91,22);
    // Outer shore, with tiny terraces in the salt wind.
    bluff(1089,482,1.08);bluff(958,580,1.49);
    bluff(1052,605,.71);bluff(1131,638,.42);bluff(688,747,.41);
    grove(1080,451,63,12,.88,46); grove(1017,538,58,9,.78,18);
    grove(863,548,42,11,.73,25);
    for(let i=0;i<9;i++) oak(r(919,998),r(503,537),r(.58,.8),i%3===0);
    for(let i=0;i<10;i++) rocks(r(700,765),r(451,471),r(.17,.56));
  }
  const roofs = [
    ['#8a3c21','#c76029','#ef9844','#ffe299'],
    ['#762f27','#b4442b','#dd7341','#ffe1a1'],
    ['#6c4221','#cb8329','#f1b94c','#ffda7c'],
    ['#193f42','#1e666e','#489596','#ffeac2']
  ];
  function pennant(x,y,s,index) {
    local(x,y,s,()=>{
      line(0,7,0,-28,'#33291d',2);oval(0,-29,2.4,2.4,'#ffce54','#5f3b1f');
      path('M1 -26Q9 -31 17 -25T36 -23L28 -19L33 -12Q21 -10 14 -14T1 -12Z',roofs[index][1],'#432c20',1.2);
      path('M2 -25Q9 -28 16 -24T31 -22',null,'#ffe3a2',1.25);
      poly([9,-24,13,-21,9,-17,5,-21],'#ffecb3');
    });
  }
  function house(x,y,s,index=0,type=0,flag=false) {
    local(x,y,s,()=>{
      const [shade,mid,lit,wall]=roofs[index];
      const dark='#422e22', high=type===1?41:type===2?34:19;
      const w=type===1?11:type===2?19:15;
      const z=type===1?31:type===2?22:14;
      oval(-7,1,w+7,4,'#42331c6b');
      poly([-w,0,-w,-high,w,-high,w,0,0,3],wall,dark,1.7);
      poly([-w,0,-w,-high,-2,-high,-2,3],'#ac7845',dark,.9);
      line(w-4,-high,w-4,0,'#c4985f',1.8);
      for(let h=-high+4;h<-5;h+=6)line(-w,h,-2,h+1,'#e8c1789e',1);
      path('M0 2 V-6 Q4 -13 8 -6 V1Z',dark);
      for(let h=high-8;h>10;h-=12) {
        line(-7,-h,-7,-h+5,dark,2.4);
        line(1,-h,1,-h+5,dark,2.5);
        line(6,-h,6,-h+5,dark,2.5);
      }
      const extra=type===2?8:0;
      const tip=-high-z;
      poly([-w-4,-high,-extra,tip,extra,tip,w+4,-high,-2,-high+3],mid,dark,1.7);
      poly([-w-4,-high,-extra,tip,-2,-high+3],shade,dark,1);
      poly([-extra,tip,extra,tip,w+4,-high,w-2,-high+1],lit);
      for(let j=4;j<z;j+=4){
        const span=(j/z)*(w+3);
        line(-1,tip+j,span+(1-j/z)*extra,tip+j-1,shade,.85);
      }
      line(-w-3,-high,-2,-high+3,dark,1.7);
      line(-1,-high+3,w+4,-high,dark,1.7);
      line(0,tip,w+3,-high,'#ffda77',1.35);
      if(type) oval(0,tip,2.2,2.2,'#f9c954',dark,.7);
      if(flag)pennant(0,tip,1,index);
    });
  }
  function city(x,y,s,index,inhabited) {
    local(x,y,s,()=>{
      if(!inhabited) {
        house(3,-15,.84,index,index===2?2:1,false);
        house(-28,-11,.66,index);
        house(26,-15,.62,index);
        oak(42,-3,.81,index!==1);oak(-48,-3,.74,index===1);
        for(const [u,v,t] of [[-34,1,.65],[0,-4,1],[28,4,.71]])local(u,v,t,()=>{
          poly([-20,0,-2,-27,20,0,1,4],'#f4d492','#5d462e',1.8);
          poly([-20,0,-2,-27,1,4],'#bb7142','#5d462e',1.2);
          poly([-4,3,-1,-12,4,2],'#553a26');
          line(-4,-31,1,-22,'#442e21',2);
        });
        pennant(3,index===2?-59:-74,1,index);
        return;
      }
      for(let i=0;i<9;i++)house(-60+15*i,r(-19,-8),r(.53,.87),index,i%4===1?1:0);
      if(index===3){
        house(-34,-12,.94,index,1);
        house(30,-16,1.08,index,2);
        // Striped light tower and lantern of the sea road.
        poly([-19,-12,-11,-91,11,-91,20,-12],'#f4d492','#402f21',2);
        poly([-19,-12,-11,-91,-4,-91,-8,-12],'#ae7645');
        for (const h of [39,63]) {
          const w=20-h*.098;
          poly([-w,-h,w,-h,w-1,-h-9,1-w,-h-9],'#246b70','#47392a');
        }
        rect(-15,-95,30,7,'#543b21');rect(-10,-112,20,17,'#ffed95');
        for(const x of [-10,-3,4,10])line(x,-113,x,-95,'#433622',1.7);
        poly([-17,-111,0,-128,17,-111],'#256571','#412b19',1.7);
        pennant(0,-127,1,index);
      } else if(index===2){
        for(const [x,y] of [[-24,-20],[0,-36],[25,-16]])house(x,y,.99,index,2,x===0);
      } else {
        house(-27,-13,1.1,index,1);
        house(1,-19,1.38,index,index===0?2:1,true);
        house(28,-11,1,index,1);
        if(index===0) house(3,-53,1.04,index,1);
      }
      for(let i=0;i<5;i++) house(-45+i*23,r(-8,0),r(.74,1),index);
      if(index!==2) {
        poly([-62,-8,-30,-5,4,-3,60,-10,60,2,3,11,-63,3],'#cb965a','#483728',1.7);
        for(let i=-59;i<=59;i+=6) {
          const y=-6-Math.abs(i)*.1;
          rect(i,y,4,5,'#593e29');rect(i+.7,y+1,3,4,'#edc586');
          line(i,y+6,i,y+13,'#93653d',.9);
        }
        house(-58,4,.64,index,1);house(58,4,.64,index,1);
        house(4,10,.89,index);
      }
      oak(-69,5,.79,index!==1); oak(67,7,.6,index===1);
    });
  }
  function ship(x,y,s,col='#ac412a') {
    local(x,y,s,()=>{
      oval(0,2,42,4,'#0e454b8a');
      for(let i=0;i<16;i++) {
        const u=r(-29,13),v=r(1,14);
        line(u,v,u+r(4,26),v,'#f8df969c',1.2);
      }
      path('M-35 -13Q-7 -4 33 -14L22 -2Q-2 4 -27 -3Z','#673b24','#302a20',2);
      path('M-33 -11Q-8 -3 32 -13',null,'#f7b951',2);
      line(0,-7,-2,-65,'#352f21',2.4);
      path('M-5 -58Q-25 -45 -31 -18Q-20 -24 -4 -16Z','#f4d593','#513d28',1.4);
      path('M0 -61Q29 -41 29 -21 Q12 -23 2 -15Z','#fff2c3','#533b26',1.4);
      path('M1 -56Q18 -41 18 -21L13 -20Q12 -39 1 -56M2 -47Q9 -39 9 -19L5 -17Z',col);
      poly([-2,-65,17,-61,-2,-57],col,'#582b1b',.9);
    });
  }
  function foreground() {
    meadow('M-30 603Q61 620 106 673Q181 654 231 706Q337 688 394 734 Q463 737 501 776Q561 772 620 811L733 867H-20Z',624,883,['#949639','#848537','#4a682f','#203c2e'],1700);
    grove(65,721,149,48,1.97,74,2);
    grove(233,765,96,27,1.35,47,2);
    for(let i=0;i<24;i++)oak(r(84,389),r(732,810),r(.72,1.8),i%3===1);
    for(let i=0;i<28;i++)rocks(r(289,561),r(790,842),r(.55,1.76));
    grove(462,831,121,22,1.42,36,2);
    grove(108,845,199,67,2.65,60,3);
    pine(58,830,5.1,3);pine(151,847,3.8,3);pine(300,851,2.61,3);
    meadow('M842 870Q886 814 982 815Q1003 749 1088 752Q1127 700 1219 681L1252 870Z',693,861,['#82812f','#2b492d'],440);
    grove(1168,791,96,21,2.19,42,3);
    for(let i=0;i<20;i++) rocks(r(942,1215),r(782,866),r(.78,2.09));
    pine(1182,866,4.7,3);pine(1119,861,3.24,3);pine(1082,873,2.2,3);
    for(let i=0;i<440;i++) {
      const x=r(0,W),y=r(817,871);
      if(x>445 && x<990) continue;
      line(x,y,x+r(-9,9),y-r(7,39),pick(['#1c3220','#44532d','#afa13c']),r(1,3));
    }
  }
  function grain(canvas) {
    const cc=canvas.getContext('2d');
    const buf=cc.getImageData(0,0,canvas.width,canvas.height),ar=buf.data;
    let v=97;
    for(let i=0;i<ar.length;i+=4){
      v=(Math.imul(v,1664525)+1013904223)>>>0;
      const gr=((v>>>24)-127.5)*.112;
      ar[i]+=gr;ar[i+1]+=gr;ar[i+2]+=gr;
    }
    cc.putImageData(buf,0,0);
  }
  function paint(canvas, split) {
    seed=62421;
    canvas.width=1800;canvas.height=1275;
    c=canvas.getContext('2d',{alpha:false});
    c.scale(1.5,1.5); c.lineJoin='round'; c.lineCap='round';
    firmament();mountains();water();land();
    ship(786,419,.38);ship(748,511,.56);ship(1104,386,.43);
    ship(719,628,1.03);ship(813,721,.77,'#28606c');ship(579,749,.66);
    foreground();
    sites.forEach(([x,y],i)=>{
      seed=7834+i;
      city(x,y,[1.15,1.09,1.24,1.19][i],i,!i||split);
    });
    const sh=c.createRadialGradient(603,358,308,600,407,758);
    sh.addColorStop(0,'#ffcb5400');sh.addColorStop(.70,'#52320f11');sh.addColorStop(1,'#132d2b88');
    rect(0,0,W,H,sh);
    grain(canvas);
  }
  return {paint,sites,routes};
})();

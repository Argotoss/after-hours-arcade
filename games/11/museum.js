/* Painted at 624 × 320. Static masonry, inlaid floors, rugs and the skyline are
   cached once per room. The moving lights and cast share the same pixel grid. */
(function(root) {
'use strict';
const C=Clockwork, W=624, H=320, sx=x=>Math.round(32+28*x), sy=y=>Math.round(74+24*y);
const ink='#0b0d21', night='#171932', edge='#515580', gold='#e8a84e', pale='#ffe49a', brass='#945331';
const keys={A:'#54f5d5',B:'#ff9bd1',C:'#92baff',D:'#ffd36c',E:'#c69bff',F:'#89e895',G:'#fc996a',S:'#82eaff'};
const cast=['#7cf2dc','#bcafff','#ff99be','#80bcff','#f2d47a','#a5ef89','#f494ef','#f2a684','#effcfc'];
const themes=[
  ['#353958','#272c4b','#7677a3','#87304a','#ac384f','#5b1938','#2760ab','#83e7ff','#b05580'],
  ['#373450','#282740','#84708a','#51477f','#70529c','#302754','#ad356b','#ffc091','#803456'],
  ['#234252','#1d3246','#648e9c','#155a62','#16757a','#0d364c','#265495','#6eeddb','#226579'],
  ['#35384f','#252944','#727a9a','#414571','#5c5b87','#293152','#5144ab','#8cc3ff','#3e4884'],
  ['#3e385b','#302b4d','#8a78a1','#843450','#aa3f65','#5a2045','#7c42aa','#ffadda','#8d4676'],
  ['#453248','#2e2740','#9e7481','#643448','#94475b','#412037','#d15854','#ffbc78','#84393e'],
  ['#30375d','#232945','#8589af','#60398b','#8546ab','#40205b','#5737ac','#ffb8ed','#4b3583'],
  ['#293e4b','#223143','#799e97','#156053','#297d62','#0f3f42','#146574','#a4ffc4','#438574']
];
let ctx,base,room,pal,seed;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function rect(x,y,w,h,c) {
  ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function fade(x,y,w,h,a,b,horizontal=false) {
  const g=ctx.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h));
  g.addColorStop(0,a); g.addColorStop(1,b); rect(x,y,w,h,g);
}
function glow(x,y,r,color,strength=1,ry=r) {
  ctx.save(); ctx.translate(x,y); ctx.scale(1,ry/r);
  const g=ctx.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,color); g.addColorStop(1,color+'00');
  ctx.globalAlpha*=strength;
  rect(-r,-r,r*2,r*2,g);
  ctx.restore();
}
function oval(x,y,rx,ry,c) {
  for(let j=-ry;j<=ry;j++) {
    const n=Math.round(rx*Math.sqrt(1-(j*j)/((ry+.25)*(ry+.25))));
    rect(x-n,y+j,n*2+1,1,c);
  }
}
function line(x1,y1,x2,y2,c,w=1) {
  const dx=x2-x1,dy=y2-y1,n=Math.max(1,Math.abs(dx),Math.abs(dy));
  for(let j=0;j<=n;j++) rect(x1+j*dx/n,y1+j*dy/n,w,w,c);
}
function poly(points,c) {
  const ys=points.map(p=>p[1]),min=Math.round(Math.min(...ys)),max=Math.round(Math.max(...ys));
  for(let y=min;y<=max;y++) {
    const hit=[];
    for(let i=0;i<points.length;i++){
      const [x0,y0]=points[i], [x1,y1]=points[(i+1)%points.length];
      if((y0<=y && y1>y)||(y1<=y && y0>y)) hit.push(x0+(y-y0)*(x1-x0)/(y1-y0));
    }
    hit.sort((a,b)=>a-b);
    for(let i=1;i<hit.length;i+=2) {
      const x=Math.round(hit[i-1]);rect(x,y,Math.round(hit[i])-x+1,1,c);
    }
  }
}
function diamond(x,y,r,c,h=r) {
  poly([[x,y-h],[x+r,y],[x,y+h],[x-r,y]],c);rect(x,y+h,1,1,c);
}
function box(x,y,w,h,top,face,bottom) {
  rect(x,y,w,h,bottom);rect(x,y,w-1,h-1,face);rect(x,y,w,1,top);rect(x,y,1,h-1,top);
}
function stamp(sprite,x,y,map,scale=1,flip=false) {
  for(let j=0;j<sprite.length;j++){
    const row=sprite[j];
    for(let i=0;i<row.length;i++){
      const col=map[row[i]];
      if(col) rect(x+(flip?row.length-1-i:i)*scale,y+j*scale,scale,scale,col);
    }
  }
}
const glyphs={
 A:['01110','10001','10001','11111','10001','10001','10001'],
 B:['11110','10001','10001','11110','10001','10001','11110'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 G:['01111','10000','10000','10111','10001','10001','01110'],
 I:['111','010','010','010','010','010','111'],X:['10001','10001','01010','00100','01010','10001','10001'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 Y:['10001','10001','01010','00100','00100','00100','00100'],
 O:['01110','10001','10001','10001','10001','10001','01110'],U:['10001','10001','10001','10001','10001','10001','01110'],
 S:['00111','00110','01100','11111','00110','01100','01000'],
 '!':['11','11','11','11','11','00','11'],'.':['0','0','0','0','0','1','1'],
 ':':['0','1','1','0','1','1','0'],
 '0':['01110','10001','10011','10101','11001','10001','01110'],
 '1':['010','110','010','010','010','010','111'],
 '2':['01110','10001','00001','00010','00100','01000','11111'],
 '3':['11110','00001','00001','01110','00001','00001','11110'],
 '4':['00010','00110','01010','10010','11111','00010','00010'],
 '5':['11111','10000','10000','11110','00001','00001','11110'],
 '6':['01110','10000','10000','11110','10001','10001','01110'],
 '7':['11111','00001','00010','00100','00100','01000','01000'],
 '8':['01110','10001','10001','01110','10001','10001','01110'],
 '9':['01110','10001','10001','01111','00001','00010','11100']
};
function text(str,x,y,c,s=1) {
  const chars=String(str).split('').map(a=>glyphs[a]);
  const w=chars.reduce((n,a)=>n+a[0].length+1,-1);
  let u=Math.round(x-w*s/2);
  for(const a of chars) {stamp(a,u,y,{'1':c},s);u+=(a[0].length+1)*s;}
}
function sparkle(x,y,n,c) {
  rect(x-n,y,n*2+1,1,c);rect(x,y-n,1,n*2+1,c);
  if(n>2) rect(x-1,y-1,3,3,c);
}
function shadow(x,y,rx=14,ry=5) {
  oval(x+2,y,rx+2,ry+1,'#07091c52');oval(x,y,rx,ry,'#0c0c2299');
}
function floor(l) {
  rect(0,0,W,H,ink);
  for(let j=0;j<10;j++) for(let i=0;i<21;i++) {
    const x=sx(i)-14,y=sy(j)-12;
    const c=pal[(i+j)&1];
    rect(x,y,28,24,c);
    rect(x,y,28,24,rand()>.5?'#999df006':'#080a230a');
    rect(x,y,28,1,'#0e13336b');rect(x,y,1,24,'#0e13336b');
    rect(x+1,y+1,27,1,'#989bd127');rect(x+1,y+1,1,22,'#9494cb17');
    rect(x+3,y+3,22,18,'#5d699c0c');
    for(let n=0;n<6;n++) {
      const u=x+2+rand()*22,v=y+2+rand()*19;
      rect(u,v,1+rand()*3,1,n%2?'#9aa3ce12':'#11102c22');
    }
    if(!((i+j)&1)) {
      diamond(x+14,y+12,6,'#9094c310',5);diamond(x+14,y+12,4,c,3);
      rect(x+14,y+12,1,1,'#8e8dbe22');
    }
    diamond(x,y,2,'#191a39');rect(x,y,1,1,'#747097');
  }
  for(const s of [-1,1]) {
    const x=s<0?22:601;rect(x,66,1,233,'#b191634f');rect(x-2*s,65,1,234,'#cfb37a33');
    for(let n=0;n<10;n++)diamond(x,sy(n),2,'#99815d');
  }
  const rug=(x,y)=>l.carpets.some(([i,j,w,h])=>x>=i&&x<i+w&&y>=j&&y<j+h);
  for(let j=0;j<10;j++) for(let i=0;i<21;i++) if(rug(i,j)) {
    const x=sx(i)-14,y=sy(j)-12;
    rect(x,y,28,24,pal[3]);
    for(let k=0;k<4;k++)for(let m=0;m<2;m++) {
      const u=x+7*k+3,v=y+12*m+3+6*(k%2);
      diamond(u,v,3,pal[4]+'77',3);diamond(u,v,1,pal[5]+'66');
    }
    for(let n=0;n<24;n++) rect(x+rand()*26,y+rand()*23,1+rand(),1,n%2?'#fab88512':'#3e062423');
  }
  // An embroidered compass in the middle of the receiving carpet.
  if(l.theme===0) {
    const x=sx(16),y=sy(4)+12;
    for (const [rx,ry,c] of [[71,32,'#d495635e'],[67,30,'#e294595a'],[51,24,'#77343c'],[46,22,'#f9a76438']]) {
      for (const s of [-1,1]) for(const j of [-1,1])line(x,y+ry*s,x+j*rx,y,c);
    }
    for(const j of [-1,1]) {
      for(const s of [-1,1]){
        diamond(x+61*j,y+18*s,5,'#ce755562',3);diamond(x+61*j,y+18*s,2,pal[3]);
        line(x+70*j,y+18*s,x+81*j,y+18*s,'#ed996350');
        line(x+79*j,y+15*s,x+79*j,y+21*s,'#ed996350');
      }
      diamond(x+71*j,y,6,'#efa95a88',4);diamond(x+71*j,y,4,'#792c43',2);
      diamond(x,y+30*j,3,'#e59b6177');
    }
  }
  if(l.natural) {
    // Three-toed tracks embroidered into the long runner. The last turns
    // abruptly toward the empty shell on the eastern plinth.
    for(let i=0;i<6;i++) {
      const x=sx(4)+i*21,y=sy(4)+9+(i%2?4:-4);
      oval(x,y,3,3,'#082d3e6e');
      for(const s of [-1,0,1]) {
        line(x+1,y+s,x+(s?5:7),y+4*s,'#78cb9455',2);
        rect(x+(s?6:8),y+4*s,1,1,'#e1df915e');
      }
    }
  }
  for(let j=0;j<10;j++) for(let i=0;i<21;i++) if(rug(i,j)) {
    const x=sx(i)-14,y=sy(j)-12;
    for(const [a,b] of Object.values(C.DIRS)) if(!rug(i+a,j+b)){
      const u=x+(a===1?27:0),v=y+(b===1?23:0),length=a?24:28;
      const stripe=(n,px,c,p=0,size=length)=>rect(u-n*a+p*Math.abs(b),v-n*b+p*Math.abs(a),a?px:size,b?px:size,c);
      stripe(0,1,'#240f2c');
      stripe(1,1,'#e2a35a');stripe(2,1,pal[5]);stripe(3,1,'#71323f');stripe(4,1,'#c57344');
      for(let n=1;n<length;n+=4) {stripe(3,1,'#d98753',n,1);stripe(-1,1,'#b5674677',n,1);}
      for(const n of [0,length-1]) {stripe(2,1,'#ffcb71',n,1);stripe(3,1,'#efaa5a',n,1);}
    }
  }
  fade(18,62,588,55,'#090d2fd9','#0d123200');
  fade(18,263,588,39,'#07092300','#0a0c28a1');
  fade(18,62,48,240,'#0a0c28aa','#0a0c2800',true);fade(558,62,48,240,'#0a0c2800','#0a0c28aa',true);
}
function windowArch(x,n) {
  const y=29;
  for(const [r,c] of [[23,ink],[22,'#64648a'],[20,'#37395b'],[19,'#9b7890'],[18,ink],[16,pal[6]]]) {
    oval(x,y,r,r,c); rect(x-r,y,r*2+1,27,c);
  }
  fade(x-16,y-2,33,26,pal[6],pal[7]);
  for(let i=0;i<13;i++) {
    const dx=Math.round(rand()*28)-14,dy=Math.round(rand()*21)-11;
    if(dx*dx+dy*dy<222)rect(x+dx,y+dy,1,1,'#c5fbff');
  }
  if(n===0||n===3) {
    glow(x-6,24,12,'#bdefff',.42);oval(x-6,24,5,5,'#fff3d4');
    oval(x-4,22,4,4,pal[6]);
  }
  if(room.natural) {
    // The diorama behind the glass predates the city.
    const side=n%2?1:-1;
    poly([[x-16,46],[x-11,41],[x-7,43],[x+2,35],[x+7,42],[x+12,39],[x+16,42],[x+16,52],[x-16,52]],'#28716a');
    for(const k of [-12,11]) {
      const u=x+k, v=35+(n%2?3:-2)*Math.sign(k);
      line(u+side*2,51,u,v,'#123c48',2);
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const z=5+i*2;
        poly([[u,v],[u+s*3,v-4+i*2],[u+s*z,v-3+i*3],[u+s*4,v-2+i*2]],'#103843');
      }
    }
    poly([[x-16,45],[x-7,48],[x+3,44],[x+13,46],[x+16,43],[x+16,53],[x-16,53]],'#183548');
    const u=x+side*3,v=n%2?24:32;
    poly([[u-10,v-4],[u-3,v-3],[u,v],[u+5,v-3],[u+10,v-3],[u+4,v-1],[u,v+3],[u-4,v-1]],'#112842');
    rect(u-1,v-1,4,2,'#112842');rect(u-3,v+2,3,1,'#112842');
  } else for(let i=-16;i<=14;i+=3) {
    const h=3+Math.round(rand()*9), u=x+i;
    rect(u,53-h,3,h,'#233464');
    if(rand()>.5)line(u+1,52-h,u+1,50-h,'#233464');
    for(let j=1;j<h-1;j+=3)rect(u+1,53-h+j,1,1,rand()>.4?'#fabe77':'#5494ad');
  }
  rect(x-16,51,33,4,'#101735');
  for(const a of [-9,0,9]) {
    rect(x+a-1,a?23:13,2,a?30:40,'#182349');rect(x+a+1,a?23:14,1,a?30:40,pal[7]+'70');
    if(a)line(x+a,23,x,16,'#182349',2);
  }
  for(const k of [30,42]){ rect(x-16,k,33,2,'#16264c');rect(x-16,k+2,33,1,pal[7]+'78'); }
  box(x-22,53,45,5,'#919bbe','#3a416e',ink);
  for(const s of [-1,1]) {
    const a=x+s*27;
    poly([[a-s*12,2],[a+s*7,2],[a+s*5,56],[a-s*4,56],[a,35],[a-s*7,19]],'#230f2e');
    for(let j=0;j<4;j++) {
      const z=a+s*(j*2-4);
      line(z-s*(11-j*3),5,z,35,[pal[5],pal[8],pal[5],pal[3]][j],3);
      line(z,35,z+s*(j*2-2),55,[pal[5],pal[8],pal[5],pal[3]][j],2);
    }
    rect(a-4,34,11,3,brass);rect(a-4,34,10,1,'#e2a651');
    line(a-s*3,35,a-s*5,41,'#cd8950');diamond(a-s*5,42,1,pale,2);
  }
  glow(x,39,45,pal[7],.17);
  for(const [off,w,slant,opacity] of [[-17,31,56,'22'],[-15,6,57,'1e'],[4,6,59,'1d']]){
    const light=ctx.createLinearGradient(x,54,x,211);
    light.addColorStop(0,pal[7]+opacity);light.addColorStop(.4,pal[7]+opacity);
    light.addColorStop(1,pal[7]+'00');
    poly([[x+off,54],[x+off+w,54],[x+off+w+slant,211],[x+off+slant-14,211]],light);
  }
  glow(x+21,86,80,pal[7],.22,65);
  for(let i=0;i<38;i++)rect(x-14+rand()*38,64+rand()*46,1+rand()*3,1,pal[7]+'28');
}
function painting(x,n) {
  const y=14;
  rect(x-20,y-2,42,39,'#100d25');box(x-19,y-2,39,37,'#fed377','#a55a32','#693326');
  box(x-17,y,35,33,'#71322d','#442440','#e99344');
  box(x-15,y+2,31,29,'#ffe389','#b16c40','#f7a453');
  fade(x-14,y+3,29,25,n?'#373672':'#595298',n?'#ff8b67':'#ffbb7a');
  const moon=x+(n?-5:6);
  oval(moon,y+12,4,4,n?'#ffe89a':'#ffe6b4');
  for(let i=0;i<6;i++)rect(x-13+rand()*20,y+rand()*9+6,3+rand()*3,1,'#ffc38655');
  poly([[x-14,y+18],[x-8,y+13],[x+3,y+20],[x+10,y+13],[x+14,y+16],[x+14,y+28],[x-14,y+28]],'#51355b');
  poly([[x-14,y+22],[x-5,y+18],[x+6,y+24],[x+14,y+18],[x+14,y+28],[x-14,y+28]],'#262440');
  for(let j=0;j<3;j++){
    const xx=x-10+4*j+(n?11:0),yy=y+13-(j===1?4:0);
    rect(xx,yy,3,9,'#171931');poly([[xx-1,yy],[xx+1,yy-5],[xx+3,yy]],'#171931');rect(xx+1,yy+1,1,2,pale);
  }
  for(const s of [-1,1]) for(const i of [0,32])diamond(x+s*17,y+i,2,'#ffd768');
  rect(x-5,y+36,11,3,brass);rect(x-4,y+36,9,1,pale);
  glow(x,y+5,28,'#ffb457',.19);
}
function specimen(x,y,spiral){
  // Bronze ammonite and dragonfly from two very different seas.
  box(x-20,y-20,41,40,'#d7a05f','#573337',ink);
  box(x-18,y-18,37,36,'#ffce87','#1c323d','#c78549');
  fade(x-16,y-16,33,32,'#152130','#2c4f4b');
  for(const s of [-1,1])for(const d of [-1,1])diamond(x+17*s,y+16*d,1,pale);
  if(spiral) {
    let prev=[x,y];
    for(let i=0;i<=133;i++) {
      const a=i*.102,r=.6+Math.pow(i/133,2)*12;
      const p=[Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r)];
      const width=i<70?1:i<102?2:3;
      line(...prev,...p,brass,width+1);
      line(...prev,...p,i%8<3?'#bd743c':'#f0b768',width);
      if(i%8===2)line(p[0],p[1],x+Math.cos(a)*(r-width*1.35),y+Math.sin(a)*(r-width*1.35),pale);
      prev=p;
    }
  }else{
    for(const d of [-1,1]) {
      for(const v of [-1,1]) {
        const u=x+13*d,b=y+v*7-3;
        poly([[x,y-3],[u-5*d,b-2],[u,b-1],[u,b+3],[u-4*d,b+3]],'#539581');
        line(x,y-3,u,b,'#ffe690');line(x+d*5,y-3+v*2,u,b+2,'#9ccaae');
      }
      oval(x+2*d,y-7,2,2,gold);rect(x+2*d,y-8,1,1,pale);
    }
    oval(x,y-3,2,4,brass);
    for(let i=0;i<8;i++)rect(x-1,y-2+i*2,3,2,i%2?gold:brass);
    rect(x,y-6,1,18,'#ffef9d');
  }
  box(x-6,y+17,13,4,'#fac876',brass,ink);rect(x-3,y+18,7,1,gold);
  glow(x,y-8,25,'#ffc056',.21);
}
function wallRelic(x,n) {
  const y=30;
  if(room.natural){specimen(x,y,n);return;}
  if(room.theme===0) {painting(x,n);return;}
  if(room.theme===1 || room.theme===6) {
    // The Observatory's moon clocks and the Treasury's reversed dials.
    for(const [r,c] of [[21,ink],[20,brass],[19,gold],[18,'#383151'],[16,'#7c6586'],[15,'#201e3e']])oval(x,y,r,r,c);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      diamond(x+Math.round(Math.cos(a)*13),y+Math.round(Math.sin(a)*13),i%3?0:1,pale);
    }
    line(x,y,x+(n?6:-5),y-7,gold,2);line(x,y,x+(n?-2:2),y+8,pale);
    diamond(x,y,2,'#fff1c8');
    for(const s of [-1,1])diamond(x+s*19,y,3,brass,5);
    glow(x,y,25,pal[7],.15);
  } else if(room.theme===3) {
    box(x-20,y-16,40,32,'#69677e','#28253b',ink);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++) {
      const u=x-17+i*18,v=y-13+j*13;
      box(u,v,16,12,'#858699','#15303c',ink);
      for(let k=0;k<4;k++)rect(u+1,v+2+k*2,14,1,'#52d3ce26');
      rect(u+2,v+3+j,5,1,'#40b2b4');rect(u+7,v+3+j,1,6,'#76f0d7');
      rect(u+9,v+7-i,4,1,'#47b3ba');rect(u+11,v+2,2,2,i===j?'#ff7b71':'#6bffe7');
    }
    glow(x,y,27,'#63eddc',.19);
    rect(x-12,y+13,24,1,'#687081');
  } else {
    // Woven standards in the music hall, mirror court and opera house.
    rect(x-19,9,38,3,brass);rect(x-18,9,36,1,pale);
    for(const s of [-1,1])diamond(x+19*s,10,2,gold);
    poly([[x-15,12],[x+15,12],[x+15,43],[x,55],[x-15,43]],'#140e25');
    poly([[x-13,12],[x+13,12],[x+13,42],[x,52],[x-13,42]],pal[8]);
    for(const s of [-1,1]){
      rect(x+11*s,13,1,29,gold);line(x+11*s,42,x,50,gold);
      rect(x+s*8,13,2,28,'#17143034');
    }
    diamond(x,30,9,'#221731',13);diamond(x,30,7,'#b68257',10);
    diamond(x,30,6,pal[5],9);sparkle(x,30,4,'#ffe398');
    diamond(x,52,1,gold,3);
  }
}
function column(x) {
  box(x-7,1,15,62,'#767499','#3a395e',ink);
  for(let k=-5;k<=4;k+=4){rect(x+k,13,2,40,'#22213f');rect(x+k+2,13,1,40,'#706788');}
  for(const [y,w,h] of [[3,21,5],[8,17,5],[51,17,5],[56,21,6]]){
    box(x-(w>>1),y,w,h,'#9291ac','#474568','#1d1b3d');
  }
  rect(x-8,11,17,1,'#c5975a');rect(x-8,52,17,1,'#946243');
}
function lamp(x,y) {
  glow(x,y,42,'#ff7b32',.35);glow(x,y,22,'#ff9138',.52);
  rect(x-2,y+2,5,13,'#492536');box(x-3,y+6,7,5,gold,brass,'#512537');
  diamond(x,y+12,2,'#dd8849',3);rect(x-5,y+4,11,2,brass);rect(x-4,y+4,9,1,pale);
  for(const a of [-4,0,4]) {
    const yy=y+(a?0:-4);
    rect(x+a-1,yy,3,a?5:9,'#b7622f');rect(x+a-1,yy,2,a?4:8,'#f7b551');
    diamond(x+a,yy-2,1,'#ffed91',3);rect(x+a,yy-3,1,3,'#ffffe4');
  }
  glow(x,y-2,12,'#ffad41',.65);
  rect(x,y-9,1,5,'#fffad4');
}
function architecture(l) {
  fade(0,0,W,63,'#151430','#362b4b');
  for(let j=0;j<5;j++)for(let i=0;i<22;i++){
    const x=(j%2?-13:0)+i*30;
    box(x,7+10*j,30,10,'#4e456133','#342d5144','#17152d55');
  }
  rect(0,55,W,8,'#171935');rect(0,57,W,3,'#454164');rect(0,60,W,1,'#876454');rect(0,63,W,3,'#10112b88');
  [73,239,385,551].forEach(windowArch);
  wallRelic(156,l.theme%2);wallRelic(468,1-l.theme%2);
  for(const x of [18,122,190,294,330,434,502,606]) {column(x);lamp(x,32);}
  for(const x of [0,606]) {
    box(x,0,18,312,'#626786','#252844',ink);
    for(let j=0;j<10;j++) {
      const y=61+j*24;
      box(x+1,y,16,24,'#535679','#343353','#15162e');
      rect(x+(x?12:2),y,3,23,'#222039');
      rect(x+(x?1:15),y,1,23,'#817084');
      if(j%3===0) {
        box(x,y-3,18,8,'#8184a4','#45496a',ink);
        rect(x+1,y-1,15,1,'#96724e');
      }
    }
    for (const y of [114,232]) lamp(x+9,y);
  }
  box(0,0,W,6,'#80758b','#343251','#100c24');
  rect(0,2,W,1,'#967246');
  for(let x=0;x<W;x+=9)rect(x,5,5,3,'#22203c');
  for(let x=0;x<W;x+=28) {
    box(x,302,28,18,'#686487','#30304f','#14152d');
    rect(x+1,306,26,2,'#504965');rect(x+1,310,26,8,'#191a35');rect(x+3,312,22,4,'#262443');
  }
  rect(0,305,W,1,'#ae8055');rect(0,318,W,2,ink);
  const ex=sx(l.exit[0]);rect(ex-23,302,47,18,'#101528');
  for(let j=0;j<4;j++) {
    rect(ex-22,302+4*j,45,2,'#375566');rect(ex-22,304+4*j,45,2,'#142d40');
  }
  for(const a of [-1,1]) {
    const x=ex+a*26;
    box(x-5,296,11,24,'#8c8faf','#3c4166',ink);
    box(x-6,294,13,6,'#9facbd','#515778',ink);
    rect(x-4,298,9,1,gold);rect(x-2,302,5,11,'#232a45');
    diamond(x,306,2,'#7bead7',3);glow(x,306,13,'#4bfcb5',.34);
  }
}
function block(x,y,w,h) {
  const u=sx(x)-14,v=sy(y)-12,a=w*28,b=h*24;
  rect(u+2,v+2,a+4,b+4,'#0b092969');
  rect(u-1,v-2,a+2,b+2,ink);
  for(let i=0;i<w;i++){
    const j=u+28*i;
    box(j,v+b-14,28,14,'#635778','#302b4d','#101129');
    rect(j+3,v+b-11,22,6,'#1b1a36');rect(j+4,v+b-10,20,4,'#3b3557');
    rect(j+1,v+b-3,26,1,'#75533c');
    diamond(j+14,v+b-9,3,'#a27c54');diamond(j+14,v+b-9,1,night);
  }
  for(let i=0;i<w;i++)for(let j=0;j<h;j++) {
    const xx=u+i*28,yy=v+j*24-12;
    box(xx,yy,28,24,'#8a85a4','#484563','#171831');
    box(xx+2,yy+2,24,20,'#635c7e','#383754','#252541');
    rect(xx+4,yy+4,20,16,'#424363');
    if(w===1){
      rect(xx+4,yy,1,24,'#a78964');rect(xx+22,yy,1,24,'#a78964');
      rect(xx+6,yy,1,24,'#252843');rect(xx+20,yy,1,24,'#252843');
    } else {
      rect(xx,yy+3,28,1,'#a78964');rect(xx,yy+19,28,1,'#a78964');
    }
    diamond(xx+14,yy+12,5,'#292940');diamond(xx+14,yy+12,3,'#676582');diamond(xx+14,yy+12,2,'#363851');
  }
  for(const [xx,yy] of [[u,v-12],[u+a-28,v+b-28]]) {
    box(xx-1,yy-1,30,17,'#918bad','#403e64',ink);
    box(xx+1,yy+1,26,13,'#c69a66','#69668a','#5d403d');
    box(xx+4,yy+3,20,9,'#8884a3','#595676','#37334e');
    diamond(xx+14,yy+7,5,'#333352',4);diamond(xx+14,yy+7,3,'#c99258',2);rect(xx+14,yy+6,1,1,pale);
  }
}
function plant(x,y) {
  shadow(x,y+5,12,4);
  rect(x-6,y-2,13,9,ink);rect(x-5,y-2,11,7,'#5d3948');rect(x-3,y-2,4,7,'#ad6538');
  box(x-8,y-6,17,5,'#ffd77e','#985836','#51263b');rect(x-6,y+4,13,1,'#d7a254');
  for(let i=0;i<16;i++){
    const s=i%2?-1:1, u=2+Math.floor(rand()*13),v=4+Math.floor(rand()*(22-u*.45)),a=x+s*u,b=y-5-v;
    line(x,y-6,a,b,'#081e2b',2);
    poly([[x,y-6],[a-s*2,b-2],[a+s*3,b],[a+s*5,b+6],[a,b+3]],['#0b4a4b','#137063','#164950','#207c6f'][i%4]);
    line(x,y-7,a,b,['#267c6b','#49ae83','#1b6d62','#358a74'][i%4]);
    rect(a,b-1,2,1,'#42b591');
  }
}
function plinth(x,y,w) {
  shadow(x,y+7,w+2,4);
  for(const [z,r,h,c] of [[3,w,6,'#4e4c65'],[1,w-1,3,'#777390'],[-8,w-3,10,'#706c84'],[-11,w-1,4,'#8a869c'],[-14,w,4,'#b3a5a3']]) {
    box(x-r,y+z,r*2+1,h,'#cfc9ca',c,'#211d37');
    rect(x+Math.floor(r*.5),y+z+1,Math.floor(r*.5),h-2,'#1b1c3a6e');
  }
  rect(x-w,y+3,w*2+1,1,'#cb9454');rect(x-w+1,y-10,w*2-1,1,pale);
  rect(x-w+5,y-7,1,7,'#aaa7b7');rect(x+w-6,y-7,1,7,'#4c4659');
  box(x-4,y-6,9,5,gold,brass,'#693634');rect(x-2,y-5,5,1,pale);
}
const owlArt=[
 '.kk...........kk.','.klk.........klk.','.khhk..kkk..khhk.','.kghhhhhhhhhhgsk.','..kghlllhlhhsgk..','..khgdgggggdghk..',
 '.kgddkkghgkkddgk.','.kggkakgggkaksgk.','.kghkkkghgkkkggk.','..kgghghahggsgk..','..kssgggagggssk..',
 '.klhsgghghggssgk.','.khghsgghggssgsk.','kghshgshghssgsssk','kghsghgshssgsgssk','kghgshghghsgsgssk',
 'kghgsgghghgssgssk','kgggsgshghgssgssk','ksssgsghgsgsssssk','.ksgksgggggskssk.','.kgkkghgggggkkgk.',
 '..kk.gssssss.kk..','....kggkkkggk....','...khshkkhhgsk...'
];
function sculpture(x,y,type) {
  plinth(x,y+1,11);
  if(type==='owl') {
    stamp(owlArt,x-8,y-36,{k:'#171931',s:'#3d4463',g:'#677494',h:'#a9b5ce',l:'#e1e3e3',d:'#30364c',a:'#ffce67'});
  } else {
    for(const a of [-1,1]) {
      oval(x+7*a,y-24,4,6,'#d98d49');oval(x+7*a,y-24,3,4,'#202043');
    }
    rect(x-4,y-32,9,11,'#1e2b56');oval(x,y-21,8,8,ink);oval(x,y-22,7,8,'#31598b');
    oval(x-2,y-23,4,6,'#54a4bc');rect(x-4,y-26,1,4,'#adf0ec');
    for(const [j,w] of [[-33,6],[-29,4],[-20,7],[-15,5]])box(x-w,y+j,w*2+1,3,pale,'#b96e3f','#67383c');
    diamond(x,y-22,2,pale);
  }
}
function stanchions(x,y,n) {
  const start=sx(x)-6, end=sx(x+n-1)+6, count=Math.ceil((end-start)/43);
  const v=sy(y)+4;
  for(let i=start;i<=end;i++){
    const k=(i-start)/(end-start)*count,j=Math.round(v-13+6*Math.abs(Math.sin(k*Math.PI)));
    rect(i,j,1,4,'#370f29');rect(i,j,1,3,'#ac2046');rect(i,j,1,1,'#ff6166');
  }
  for(let i=0;i<=count;i++) {
    const u=Math.round(start+i*(end-start)/count);
    shadow(u,v,6,2);rect(u-1,v-14,4,14,'#612d32');rect(u-1,v-14,2,13,gold);rect(u,v-12,1,11,pale);
    oval(u,v-15,3,3,'#8e4835');oval(u-1,v-16,2,2,gold);rect(u-2,v-17,2,2,'#fff0a1');
    box(u-4,v-1,9,3,gold,brass,'#512942');
  }
}
function bake(l) {
  room=l; pal=themes[l.theme];seed=4711+l.theme;
  base=document.createElement('canvas');base.width=W;base.height=H;
  ctx=base.getContext('2d',{alpha:false});
  floor(l);architecture(l);
  for(const [x,y,w,h,type] of l.walls) {
    if(!type) {
      fade(sx(x+w)-14,sy(y)-10,17,h*24,'#090a22aa','#090a2200',true);
      fade(sx(x)-14,sy(y+h)-12,w*28,13,'#08081f77','#0b0c1c00');
    } else if(type!=='rope') {
      poly([[sx(x)-8,sy(y)+4],[sx(x)+8,sy(y)+4],[sx(x)+21,sy(y)+15],[sx(x)+2,sy(y)+15]],'#0c09254c');
    }
  }
  for(const [x,y,w,h,type] of l.walls) {
    if(type==='fossil') {
      shadow(sx(x+2),sy(y)+4,68,6);
    }else if(type==='plant')plant(sx(x),sy(y));
    else if(type==='owl'||type==='jar')sculpture(sx(x),sy(y),type);
    else if(type==='rope')stanchions(x,y,w);
    else block(x,y,w,h);
  }
  for(const a of [0,1]) {
    fade(a?W-38:0,0,38,H,a?'#07071800':'#0707186c',a?'#0707186c':'#07071800',true);
  }
  const shade=ctx.createRadialGradient(312,149,94,312,158,347);
  shade.addColorStop(0,'#09051c00');shade.addColorStop(.72,'#0e092119');shade.addColorStop(1,'#06051968');
  rect(0,0,W,H,shade);
}
function cable(w,path) {
  const [key,...coords]=path, c=keys[key],on=w.down[key];
  for(let i=1;i<coords.length;i++){
    const [x0,y0]=coords[i-1],[x1,y1]=coords[i];
    const x=sx(x0),y=sy(y0),u=sx(x1),v=sy(y1);
    line(x-1,y-1,u-1,v-1,'#111531bd',3);
    line(x,y,u,v,c+(on?'fc':'62'));
    for(let k=0;k<Math.abs(x-u)+Math.abs(y-v);k+=7){
      const dx=Math.sign(u-x),dy=Math.sign(v-y);
      rect(x+dx*k,y+dy*k,dx?3:1,dy?3:1,on?'#ffffff':c+'dc');
    }
    if(on) {
      const k=(w.t%22)/22;
      rect(x+(u-x)*k-1,y+(v-y)*k-1,3,3,'#d8ffff');
    }
  }
}
function button(w,p,t) {
  const x=sx(p.at[0]),y=sy(p.at[1]),c=keys[p.key],on=w.down[p.key];
  const v=y+(on?1:-2);
  glow(x,y,32,c,on?.58:.34,23);
  shadow(x,y+5,15,6);
  rect(x-13,y-6,27,15,ink);rect(x-10,y-9,21,21,ink);
  rect(x-11,y-6,23,15,'#18555d');rect(x-10,y+8,21,2,'#389190');
  rect(x-12,v-7,25,15,c);rect(x-10,v-9,21,19,c);
  rect(x-10,v-7,21,15,'#112435');rect(x-11,v-6,23,13,'#153146');
  rect(x-8,v-6,17,13,on?c:'#237173');
  if(!on) {
    rect(x-7,v-5,15,11,'#143c4b');
    rect(x-8,v-9,17,1,'#ecfff7');rect(x-8,v+8,17,1,'#ffffff8c');
    text(p.key,x,v-3,c);
    for(const s of [-1,1]) {
      const u=x+s*(17+Math.round(1.5*Math.sin(t*4)));
      line(u,v-2,u-s*2,v,c);line(u,v+2,u-s*2,v,c);
    }
  } else {
    text(p.key,x,v-3,ink);
    if(w.wedge===p.key)sealAt(x,y-1,0);
  }
}
function barrier(w,g) {
  const u=sx(g.cells[0][0]), v=sy(g.cells[0][1])-12;
  const h=g.cells.length*24;
  const open=g.keys.every(k=>w.down[k]),c=keys[g.keys[0]];
  if(!open) {
    glow(u,v+h/2,24,c,.27,h*.85);
    rect(u-7,v-5,15,h+3,'#0a1b31c9');
    for(const k of [-6,-2,2,6]){
      rect(u+k-1,v-5,3,h+2,'#152237');
      rect(u+k,v-5,1,h+1,k>0 && g.keys[1]?keys[g.keys[1]]:c);
    }
    const y=v+Math.floor(h/2)-5;
    rect(u-9,y-5,19,12,ink);rect(u-7,y-7,15,16,ink);
    rect(u-7,y-5,15,12,'#24324c');rect(u-6,y-5,13,1,c);
    if(g.keys.length===1) {
      rect(u-3,y-4,7,6,c);rect(u-1,y-3,3,5,ink);
      rect(u-5,y,11,7,c);rect(u,y+2,1,3,ink);rect(u-1,y+2,3,2,ink);
    } else g.keys.forEach((k,i)=>text(k,u+(i?4:-3),y-3,w.down[k]?'#52678a':keys[k]));
  } else {
    for(const i of [-5,5]) for(let y=v;y<v+h-8;y+=4)rect(u+i,y,1,2,c+'aa');
  }
  for(const y of [v-4,v+h-10]) {
    box(u-11,y-2,23,5,'#9890a5','#373b55',ink);
    g.keys.forEach((k,i)=>{
      const x=u+(g.keys.length>1?i*10-5:0);
      rect(x-3,y,7,1,keys[k]);glow(x,y,10,keys[k],.38);
    });
  }
}
function sealAt(x,y,t) {
  shadow(x,y+6,6,2);
  glow(x,y,15,'#ffb039',.48);
  oval(x,y,7,7,'#46283d');oval(x,y-1,6,6,'#ffcd56');oval(x,y-1,5,5,'#bd6628');
  diamond(x,y-1,3,'#fff1a2',4);rect(x-2,y-7,4,1,'#fff7bd');
  if(Math.sin(t*3)>.3)sparkle(x+5,y-6,2,'#ffface');
}
const gemArt=[
'......kkkkkkkkk......',
'.....kwppyyyyyyk.....',
'....kwwpggypyyggk....',
'...kwwpggooypygggk...',
'..kwwpygggoopgogggk..',
'.kwwpyyggggoggyogggk.',
'kywwpppppppppyyygyyok',
'.kggpyyyygggoygggoak.',
'..kggpgygggoygggoak..',
'...kogpggoooggooak...',
'....kogpooogggoak....',
'.....koopooggook.....',
'......kaopogook......',
'.......kaopoak.......',
'........kaook........',
'.........kok.........',
'..........k..........'
];
function jewel(x,y,n) {
  if(n===0)stamp(gemArt,x-10,y-8,{k:'#fd9523',w:'#ffffee',p:'#fffba3',y:'#ffdf44',g:'#ffbb18',o:'#ed7311',a:'#ac4020'});
  if(n===1||n===4||n===6) {
    for(const s of (n===4?[-1,1]:[0])) {
      const u=x+s*5,v=y-s*3,r=n===4?5:9;
      oval(u,v,r,r,'#ba612e');oval(u,v-1,r-1,r-1,'#ffd35a');oval(u,v-1,r-2,r-2,'#663152');
      for(let k=0;k<8;k++)rect(u+Math.cos(k*Math.PI/4)*(r-3),v-1+Math.sin(k*Math.PI/4)*(r-3),1,1,pale);
      if(!s){ line(u,v,u+4,v-3,'#fff9c7');line(u,v,u-2,v-6,gold); }
      diamond(u,v-1,2,'#ffea8b');
    }
    if(n===6){diamond(x,y,5,'#ffe292',7);diamond(x,y,3,'#a862ee',5);sparkle(x,y,2,'#fffbee');}
  }
  if(n===2) {
    oval(x,y,7,5,'#e9942b');oval(x-4,y-4,4,4,'#ffcf53');
    rect(x-6,y-5,2,2,ink);poly([[x-8,y-5],[x-11,y-4],[x-8,y-3]],pale);
    poly([[x+2,y],[x+11,y-5],[x+8,y+3],[x+1,y+2]],'#fcc33b');
    line(x-2,y+5,x-3,y+8,gold);line(x+2,y+5,x+3,y+8,gold);
    poly([[x-4,y],[x+6,y-7],[x+3,y+1],[x-3,y+4]],'#fff280');
  }
  if(n===3) {
    diamond(x,y,12,gold,7);diamond(x,y,10,'#2b153d',5);oval(x,y,5,5,'#81f1de');oval(x,y,2,4,ink);rect(x-2,y-3,2,2,'#fff');
  }
  if(n===5) {
    poly([[x-10,y-7],[x,y-4],[x+10,y-7],[x+8,y+1],[x+1,y+8],[x-1,y+8],[x-8,y+1]],pale);
    for(const a of [-1,1]) {diamond(x+a*5,y,4,'#451f38',2);line(x+a*7,y+3,x+a*2,y+7,'#f79130');}
    diamond(x,y-6,3,'#ff7755');
  }
}
function treasure(w,t) {
  const [i,j]=w.l.loot,x=sx(i),y=sy(j);
  const has=w.carrier<0;
  if(has) {
    glow(x,y-6,66,'#ff9730',.32,45);
    poly([[x-10,46],[x+10,46],[x+33,y+1],[x-33,y+1]],'#ffda820f');
    poly([[x-5,46],[x+3,46],[x+14,y+3],[x-18,y+3]],'#fffda70c');
    oval(x,y+3,28,12,'#ffd76924');
  }
  plinth(x,y,15);
  rect(x-12,y-15,25,3,'#722041');rect(x-10,y-16,21,3,'#e93f55');rect(x-9,y-16,10,1,'#ff9572');
  if(has) {
    const v=y-30+Math.round(Math.sin(t*2)*2);
    glow(x,v,41,'#ffa726',.54);glow(x,v,22,'#ffcf2d',.5);
    if(w.l.natural)root.Hatchling.egg(ctx,x,v,t);
    else jewel(x,v,w.l.theme);
    for(let k=0;k<9;k++){
      const a=k*2.39,u=Math.round(x+(14+k%3*3)*Math.cos(a)),j=Math.round(v+Math.sin(a)*13);
      const n=Math.sin(t*2.5+k*1.72);
      if(n>-.55)sparkle(u,j,Math.max(0,Math.round(n*2)),k%2?pale:'#fffbd0');
    }
  } else if(w.l.natural){
    for(const s of [-1,1]){
      const u=x+s*5;
      poly([[u-5,y-23],[u-1,y-20],[u+2,y-24],[u+5,y-20],[u+3,y-17],[u-3,y-17]],'#e67532');
      line(u-4,y-22,u-2,y-20,'#fff093');rect(u,y-20,2,2,'#ffd768');
      rect(x+s*12,y-15,2,2,gold);
    }
  }
}
const thief=[
'......kkkkkkkk......',
'....kkhhllllhhkk....',
'...khllhhhhhggggk...',
'..kllhhgggggggsssk..',
'..khhgggggggggsssk..',
'.khhgggsskkkkkkkkkk.',
'.khggsskkbbbbbbbbbbk',
'.khggskbbbbbbbbbbbbk',
'.khggskbbbwwbbbbwwbk',
'.kgggskbbbyybbbbyybk',
'..kggskbbbyybbbbyybk',
'..kgssskbbbbbbbbbbk.',
'...kssrrkkkkkkkkkk..',
'...krrtttttpppttk...',
'..krroorrrrtttok....',
'..kssgggsssssgssk...',
'.khhgkggggsssggssk..',
'.kggskggggssskggsk..',
'..kkkkoooooyokkkk...',
'....khggssssssk.....',
'....kggsskkggsk.....',
'....kkkkkkkkkkk.....'
];
const thiefPalette={k:'#07091a',b:'#08091a',l:'#a5a9df',h:'#61659b',g:'#313659',s:'#1d1c38',r:'#cd3a21',o:'#8b382c',t:'#ff7531',p:'#ffac41',w:'#fffde8',y:'#ffdb5b'};
const officer=[
'....kkkyyykkk....','..kkhggyyygggkk..','.khgggggyggggggk.',
'.khggggggggggggk.','..kyyyyyyyyyyyk..','..kkkkkkkkkkkkk..',
'..ksssssskkkkkkkk','..ksskkbbbbbbbk..','..ksskbbyybbyyk..','..ksskbbyybbyyk..','...kskbbbbbbbk...',
'....krrrrrrrk....','...khgyygggggk...','..khgggggypgggk..',
'..kggkyggggkgsko.','..ksskgggyggksky.','...kkkyyooooykk..','....kgggggggk....','....ksssksssk....','....kkkkkkkkk....'
];
function player(x,y,a,t,active,ghost,carrying,small=false) {
  const d=a.d,flip=d==='L',n=flip?-1:1, phase=!!a.left;
  const stride=phase?Math.sign(Math.sin(t*23)):0, lift=phase?1:(Math.cos(t*2.7+a.i)>.1?1:0);
  const c=cast[a.i],v=y-22-lift;
  if(!small)shadow(x,y,10,3);
  const map=ghost?{...thiefPalette,h:c,l:'#e7ffff',g:'#284663',r:c,t:c,p:'#e6ffff',y:c,w:'#ffffff'}:thiefPalette;
  if(ghost)glow(x,y-8,20,c,.4);
  ctx.save();
  if(ghost)ctx.globalAlpha=.83;
  const tail=Math.round(Math.sin(t*6)*1.5);
  poly([[x-n*4,v+12],[x-n*13,v+14+tail],[x-n*17,v+12+tail],[x-n*14,v+17+tail],[x-n*6,v+15]],map.r);
  line(x-n*6,v+13,x-n*14,v+14+tail,map.t);
  if(!small)for(const i of [-1,1]) {
    const u=x+i*(3+Math.abs(stride)),z=y-(stride===i?2:0);
    rect(u-3,z-3,6,4,ink);rect(u-3,z-3,5,2,map.g);
  }
  stamp(thief,x-10,v,map,1,flip);
  if(!phase && Math.sin(t*2.1+a.i*2)>.992)rect(x+(flip?-8:0),v+8,8,2,map.b);
  if(carrying) {
    oval(x-8*n,v+16,5,6,'#623131');oval(x-8*n,v+15,4,5,'#c5682a');
    diamond(x-8*n,v+14,3,'#ffec75',4);glow(x-8*n,v+14,10,'#ffc01d',.5);
  }
  ctx.restore();
  if(small)return;
  if(active) {
    const z=v-7+Math.round(Math.sin(t*4));
    poly([[x-5,z],[x+5,z],[x,z+5]],'#1b1323');poly([[x-4,z],[x+4,z],[x,z+4]],'#ffca55');
    rect(x-3,z,7,1,'#fff6b8');
  } else {
    rect(x-5,v-11,11,11,ink);rect(x-4,v-10,9,9,c);text(a.i+1,x,v-9,ink);
  }
  if(a.alert>0) {
    rect(x-10,y+5,21,4,ink);rect(x-9,y+6,Math.ceil(19*a.alert/7),2,'#ff574a');
  }
}
function guard(w,g,t,f) {
  const p=C.pos(g,f),[x,y]=[sx(p[0]),sy(p[1])+4];
  const [dx,dy]=C.DIRS[g.d];
  shadow(x,y,10,3);
  const bob=g.left?Math.round(Math.sin(t*15)):0;
  if(g.hurry&&g.left) {
    for(let i=0;i<3;i++){
      const d=(w.t+f+3*i)%9;
      rect(x-dx*(7+d)+dy*(i-1)*3,y-dy*(6+d)+dx*(i-1)*3-2,2,1,'#ffb469aa');
    }
  }
  stamp(officer,x-8,y-21+bob,{...thiefPalette,g:'#36527e',s:'#162342',y:'#ffcf61'},1,dx<0);
  glow(x+dx*10,y-9+dy*5,12,'#ffc34a',.6);
  rect(x+dx*10-1,y-10+dy*5,3,3,'#fff59d');
  if(g.investigate) {
    const remaining=Math.ceil((g.until-w.t)/20);
    rect(x-10,y-35,21,11,'#18122b');text('!',x-5,y-33,'#ffd382');text(remaining,x+3,y-33,'#ffd382');
  }
}
function cone(w,g,f) {
  const p=C.pos(g,f),[x,y]=[sx(p[0]),sy(p[1])],d=C.DIRS[g.d], angle=Math.atan2(d[1],d[0]),points=[[x,y]];
  const r=w.l.guards[g.i].range||5.5;
  for(let n=-24;n<=24;n++) {
    const a=angle+n*.025,dx=Math.cos(a),dy=Math.sin(a);
    const s=r*C.visibleFraction(w,p,dx*r,dy*r);
    points.push([sx(p[0]+s*dx),sy(p[1]+s*dy)]);
  }
  const color=w.team.some(a=>a.alert)?'#ff604d':'#ffc355';
  poly(points,color+'49');
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    line(...a,...b,color+'b5');
  }
}
function lasers(w) {
  for(const b of w.l.beams) {
    const st=C.beam(w,b),x=sx(b.cells[0][0]),y=sy(b.cells[0][1])-10,h=b.cells.length*24-4;
    const c=st.off?keys.S:st.on?'#ff3e59':'#75eabe';
    if(st.on) {
      glow(x,y+h/2,16,c,.42,h);
      rect(x-3,y,7,h,'#ff283d46');rect(x-1,y,3,h,'#ff2145');rect(x,y,1,h,'#ffcac0');
    } else for(let j=0;j<h;j+=5)rect(x,y+j,1,2,c+'9a');
    for(const z of [y,y+h]) {
      box(x-6,z-3,13,6,'#837b8b','#343345',ink);rect(x-3,z-1,7,2,c);glow(x,z,10,c,.45);
    }
    const v=y+1;
    rect(x-10,v-13,21,11,'#0e122a');text(st.left===Infinity?'S':(Math.ceil(st.left/2)/10).toFixed(1),x,v-11,c);
  }
}
function bell(x,y) {
  shadow(x,y+5,10,3);box(x-10,y+1,21,6,pale,brass,ink);
  oval(x,y+1,3,3,'#e98a25');oval(x,y-6,7,7,'#723339');oval(x,y-6,6,7,'#ffae22');
  rect(x-5,y-6,2,5,'#ffe97b');rect(x-6,y-2,13,2,gold);rect(x-8,y-1,17,2,pale);
  rect(x-1,y-15,3,3,pale);
  for(const s of [-1,1]) {line(x+s*9,y-9,x+s*11,y-11,gold);line(x+s*9,y-6,x+s*12,y-6,gold);}
}
function pieces(w) {
  for(const [i,j] of w.l.glass) {
    const x=sx(i),y=sy(j); const broken=w.broken[C.id(i,j)];
    rect(x-13,y-11,27,23,broken?'#91ebff0e':'#8de1ff29');
    for(let k=0;k<8;k++){
      const dx=x+(k*11)%21-10,dy=y+(k*7)%17-8;
      if(!broken)poly([[dx,dy],[dx+4,dy-1],[dx+2,dy+5]],'#9ae8fa88');
      line(dx,dy,dx+3,dy-1,broken?'#75a1b3':'#d7faff');
    }
  }
  for(const p of w.l.bells)bell(sx(p[0]),sy(p[1]));
  for(const s of w.sounds) {
    const a=(w.t-s.t)/30;
    ctx.beginPath();ctx.ellipse(sx(s.p[0]),sy(s.p[1]),a*70,a*54,0,0,Math.PI*2);
    const color=s.type==='Quack'?'91,255,214':s.type==='Chirp'?'255,130,99':'255,195,94';
    ctx.strokeStyle='rgba('+color+','+(1-a)+')';ctx.lineWidth=2;ctx.stroke();
  }
}
function exit(w,t) {
  const x=sx(w.l.exit[0]),y=sy(w.l.exit[1]),c=w.carrier>=0?'#abffe0':'#75efd5';
  glow(x,y+8,w.carrier>=0?48:30,'#41fbb7',w.carrier>=0?.49:.25);
  rect(x-16,y-7,33,13,'#0e1e2d');rect(x-14,y-7,29,1,'#268b84');rect(x-14,y+5,29,1,'#268b84');
  text('EXIT',x,y-4,c);
  for(let k=0;k<2;k++) {
    const v=y+8+Math.round(Math.sin(t*3))+k*5;
    line(x-6,v,x,v+3,c,2);line(x+6,v,x,v+3,c,2);
  }
}
function route(w,ui) {
  const {hover,trail}=ui;
  if(hover && !w.end) {
    const [i,j]=hover;
    if(C.enter(w,i,j,true)) {
      const x=sx(i),y=sy(j);
      rect(x-13,y-11,27,23,'#fff5b712');
      for(const a of [-1,1])for(const b of [-1,1]) {
        line(x+a*12,y+b*10,x+a*8,y+b*10,'#ffe8b7b0');line(x+a*12,y+b*10,x+a*12,y+b*6,'#ffe8b7b0');
      }
    }
  }
  if(!trail?.length)return;
  for(let j=0;j<trail.length;j++) {
    const [i,k]=trail[j],x=sx(i),y=sy(k);
    if(j===trail.length-1) {diamond(x,y,5,'#ffdf89');diamond(x,y,3,'#62364c');}
    else {diamond(x,y,2,'#190f27a0');diamond(x,y,1,'#ffe197');}
  }
}
function publicAddress(w,t,f) {
  const n=w.net,roar=Natural.roaring(w),light=roar?'#ffb65c':n.linked?'#6cffe1':'#577473';
  const x=sx(Natural.speaker[0]),y=sy(Natural.speaker[1]);
  // Signal rail and a mechanical horn just beyond the playable floor.
  rect(312,57,x-311,4,'#291831');rect(312,58,x-311,1,brass);
  rect(312,59,x-311,1,light);
  for(let u=318;u<x;u+=14) {
    rect(u,57,2,4,brass);
    if(n.linked||roar)rect(u,58,1,1,pale);
  }
  if(n.linked||roar) {
    const u=312+(roar?84:x-312)*(((w.t+f)%23)/23);
    glow(u,59,9,light,.64);rect(u,58,4,2,'#fff9ce');
  }
  const a=sx(12),b=sy(1);
  box(a-11,b-16,23,24,'#e1ab52','#292434',ink);
  box(a-9,b-14,19,19,'#754a36','#142d3b','#805037');
  for(let i=0;i<4;i++)rect(a-7,b-12+i*4,15,2,roar?'#ffc278':'#486479');
  if(roar) {
    glow(a,b-4,26,'#ffad40',.64);
    for(let i=0;i<3;i++){
      const d=13+i*4;
      line(a+d,b-8-i,a+d+2,b-5,'#ffcf6d');
      line(a+d+2,b-5,a+d,b-2+i,'#ffcf6d');
    }
  }
  const speaking=w.sounds.some(s=>s.type==='Quack'&&w.t-s.t<18);
  box(x+14,y-19,15,28,gold,'#403044',ink);
  for(let i=0;i<2;i++) {
    const color=n.linked&&i<2-n.copies?'#7bffce':'#6e5754';
    rect(x+18+i*5,y+3,3,3,color);
  }
  rect(x+11,y-10,15,6,brass);rect(x+13,y-10,12,2,pale);
  poly([[x+19,y-10],[x+19,y-4],[x+6,y+1],[x+6,y-16]],'#ce843a');
  line(x+6,y-15,x+19,y-10,pale);
  oval(x+6,y-7,4,9,ink);oval(x+6,y-7,3,8,gold);oval(x+6,y-7,2,6,'#511e31');
  rect(x+5,y-10,2,6,speaking?'#edfff2':light);
  if(speaking) {
    glow(x+4,y-6,32,light,.65);
    for(let j=0;j<3;j++) {
      const d=x-3-4*j;
      line(d,y-11-j,d-2,y-7,light);line(d-2,y-7,d,y-3+j,light);
    }
  }
}
function callMarker(w,t,f) {
  const g=w.guards[0],n=w.net;
  if(g.investigate) {
    const x=sx(g.investigate[0]),y=sy(g.investigate[1]);
    const c=g.source==='Dodo intercom'?'#86ffeb':g.source==='Hatchling'?'#ff9480':'#ffce87';
    const d=10+Math.round(1.5*Math.cos(t*6));
    for(const a of [-1,1])for(const b of [-1,1]) {
      rect(x+d*a-(a>0?4:0),y+9*b,5,1,c);
      rect(x+d*a,y+9*b-(b>0?3:0),1,4,c);
    }
  }
  if(w.carrier<0)return;
  const thief=w.team.find(a=>a.i===w.carrier);
  const [u,v]=C.pos(thief,f),x=sx(u),y=sy(v)+9;
  const next=n.call+Natural.CHIRP,muted=next<n.until;
  const c=muted?'#f9d689':n.patch!==null&&n.parked&&n.copies<2?'#7dffe3':'#ff8864';
  const length=Math.ceil(15*(next-w.t-f)/Natural.CHIRP);
  if(!thief.alert){
    rect(x-9,y-1,19,4,ink);rect(x-7,y,15,2,'#45405c');
    rect(x-7,y,length,2,c);
    for(const i of [-3,2])rect(x+i,y,1,2,ink);
  }
}
function naturalWing(w,t,f) {
  const n=w.net,x=sx(7),y=sy(2),r=Natural.roaring(w);
  publicAddress(w,t,f);
  root.Fossil.draw(ctx,x,y,t?(w.t+f)/20:0,r?'roar':n.hardS?'dark':'idle');
  const u=sx(10),v=sy(2);
  glow(u,v,25,r?'#ff8b38':'#ffb83b',.4);
  box(u-12,v-8,25,17,gold,'#48273a',ink);
  for(let i=0;i<5;i++){
    const a=u-9+i*4;
    rect(a,v-3,3,8,r?'#ffb853':'#fff1c7');
    if(i!==2)rect(a+2,v-3,2,4,ink);
    rect(a,v-11-i%3*3,3,7+i%3*3,gold);rect(a,v-11-i%3*3,1,7+i%3*3,pale);
  }
  if(n.cool>w.t){
    const left=(Math.ceil(((r?n.until:n.cool)-w.t)/2)/10).toFixed(1);
    rect(u-10,v-31,21,12,ink);text(left,u,v-29,r?keys.A:gold);
  }
  const k=sx(3),j=sy(6);
  box(k-12,j-8,25,19,'#ffcd70','#59333e',ink);
  rect(k-10,j-6,21,14,'#291e35');
  for(const a of [-1,1]) {
    oval(k+a*4,j-2,4,4,gold);oval(k+a*4,j-2,2,2,ink);
  }
  rect(k-1,j,3,6,pale);rect(k+1,j+3,4,2,gold);
  root.Dodo.draw(ctx,n.bird,t,f);
  if(n.parked) {
    const ax=sx(Natural.sensor[0]),ay=sy(Natural.sensor[1]);
    rect(ax-6,ay+5,13,10,ink);text('A',ax,ay+6,keys.A);
    if(n.linked) {
      const phase=t?Math.floor((w.t+f)/5)%4:1;
      for(let i=0;i<3;i++) {
        const h=2+2*((phase+i)%3);
        rect(ax-5+i*4,ay-23-h,2,h,'#7bffda');
      }
    }
  }
}
function paint(canvas,w,ui) {
  if(room!==w.l)bake(w.l);
  ctx=canvas.getContext('2d',{alpha:false});
  ctx.drawImage(base,0,0);
  const {t,f}=ui;
  if(w.net&&Natural.roaring(w)){
    rect(0,0,W,H,'#0c0c3180');
    glow(sx(7),sy(2)-21,116,'#ff9b40',.31,73);
    glow(sx(12),sy(4),53,'#79ffba',.16);
  }
  for(const wire of w.l.wires)cable(w,wire);
  for(const g of w.guards)cone(w,g,f);
  for(const p of w.l.plates)button(w,p,t);
  for(const g of w.l.doors)barrier(w,g);
  if(w.l.natural)naturalWing(w,t,f);
  lasers(w);pieces(w);
  exit(w,t);
  if(w.collector<0)sealAt(sx(w.l.seal[0]),sy(w.l.seal[1])-1+Math.round(Math.sin(t*2)),t);
  treasure(w,t);
  route(w,ui);
  for(const a of w.team)if(a.i!==ui.active) {
    for(const [i,j,stamp] of a.trail) {
      const age=w.t-stamp;
      if(age>=24)continue;
      ctx.globalAlpha=(24-age)/42;
      diamond(sx(i),sy(j),age<10?2:1,cast[a.i]);
    }
  }
  ctx.globalAlpha=1;
  for(const g of w.guards)guard(w,g,t,f);
  if(w.net&&w.carrier>=0) {
    const a=w.team.find(a=>a.i===w.carrier);
    root.Hatchling.follow(ctx,C.pos(a,f),a.trail,(w.t+f-w.net.opened)/20,t,w.net.voice==='real'&&w.t-w.net.call<14);
  }
  for(const a of [...w.team].sort((a,b)=>(a.i===ui.active)-(b.i===ui.active))) {
    const p=C.pos(a,f);
    player(sx(p[0]),sy(p[1])+5,a,t,a.i===ui.active,!ui.reel&&a.i!==ui.active,w.carrier===a.i);
  }
  if(w.net)callMarker(w,t,f);
  for(let i=0;i<52;i++){
    const u=(i*67+23)%600+12,v=54+(i*61+Math.floor(t*(1+i%3)))%231;
    if(Math.sin(t*.9+i*3)>0)rect(u,v,1,1,i%3?'#ffe9b563':'#bdf3ff80');
  }
  for(const x of [18,122,190,294,330,434,502,606])glow(x,29,15,'#ffab3d',.24+Math.sin(t*5+x)*.1);
  if(ui.focus) {
    const [i,j]=ui.focus,x=sx(i),y=sy(j);
    const n=Math.round(Math.sin(t*3)*2);
    for(const dx of [-1,1]) for(const dy of [-1,1]){
      const u=x+dx*(17+n),v=y+dy*(13+n);
      line(u,v,u-4*dx,v,'#fff9d6');line(u,v,u,v-3*dy,'#fff9d6');
    }
  }
}
function portrait(canvas,i,ghost=false) {
  ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
  player(17,26,{d:'R',i},0,!ghost,ghost,false,true);
}
root.Museum={paint,portrait,sx,sy,cast,keys};
})(globalThis);

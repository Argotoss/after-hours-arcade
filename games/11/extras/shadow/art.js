'use strict';

// The lit floor, its night-colour counterpart and the architecture are painted
// once per room. Only the moving silhouettes and the actors are redrawn.
const FULL = Math.PI*2;
const golden = '#ecc477', ivory = '#fff1bb', mint = '#85f7d9', ink = '#091929';
const rot = (c,x,y,a) => { c.translate(x,y); c.rotate(a); };
function paint(c,fill,stroke,width=1) {
  if (fill) { c.fillStyle=fill; c.fill(); }
  if (stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(); }
}
function rect(c,x,y,w,h,fill) {
  c.fillStyle=fill; c.fillRect(x,y,w,h);
}
function poly(c,points,fill,stroke,width=1,closed=true) {
  c.beginPath();
  for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  if (closed) c.closePath();
  paint(c,fill,stroke,width);
}
function line(c,points,stroke,width=1) { poly(c,points,null,stroke,width,false); }
function path(c,d,fill,stroke,width=1) {
  const shape = new Path2D(d);
  if (fill) { c.fillStyle=fill; c.fill(shape); }
  if (stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(shape); }
}
function oval(c,x,y,rx,ry,fill,stroke,width=1) {
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,FULL); paint(c,fill,stroke,width);
}
function disc(c,x,y,r,fill,stroke,width=1) { oval(c,x,y,r,r,fill,stroke,width); }
function stops(g,colors) {
  colors.forEach((v,i) => g.addColorStop(i/(colors.length-1),v));
  return g;
}
function grad(c,x,y,x2,y2,...colors) { return stops(c.createLinearGradient(x,y,x2,y2),colors); }
function radial(c,x,y,r,...colors) { return stops(c.createRadialGradient(x,y,0,x,y,r),colors); }
function halo(c,x,y,r,color) {
  rect(c,x-r,y-r,2*r,2*r,radial(c,x,y,r,color,color.slice(0,7)+'00'));
}
function sparkle(c,x,y,w,h,fill) {
  c.beginPath();
  c.moveTo(x,y-h);
  c.quadraticCurveTo(x+.09*w,y-.1*h,x+w,y);
  c.quadraticCurveTo(x+.09*w,y+.1*h,x,y+h);
  c.quadraticCurveTo(x-.09*w,y+.1*h,x-w,y);
  c.quadraticCurveTo(x-.09*w,y-.1*h,x,y-h);
  c.fillStyle=fill; c.fill();
}
function randomSource(seed) {
  return () => {
    seed = (1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  };
}
function starCompass(c,x,y,r,dark) {
  const a = dark ? '#4d819747' : '#593a2582', b = dark ? '#78b0c454' : '#ffe4a890';
  c.save();
  c.translate(x,y); c.scale(1,.82);
  [r-17,r-11,r-5,r+4,r+12].forEach((size,i) => {
    disc(c,0,0,size,null,i%2 ? b : a,i===3 ? 2 : 1);
  });
  for (let i=0;i<96;i++) {
    c.rotate(FULL/96);
    line(c,[0,r-10,0,r+(i%4 === 3 ? 4 : -5)],a,i%4===3 ? 1.8 : 1);
  }
  for (let j=0;j<16;j++) {
    c.rotate(Math.PI/8);
    const length = j%2 ? r-20 : r*.60;
    poly(c,[0,0,14,-30,0,-length,-14,-30],null,a);
    poly(c,[0,0,0,-length,14,-30],a);
    poly(c,[0,0,-14,-30,0,-length],b);
    if (j%2) {
      poly(c,[0,r+24,6,r+9,0,r-7,-6,r+9],b,a);
      disc(c,0,r+9,2,a);
    }
  }
  disc(c,0,0,34,a,b,2);
  disc(c,0,0,28,null,b,1.5);
  sparkle(c,0,0,19,24,b);
  c.restore();
}
function floor(c,w,h,top,dark,index) {
  const rnd = randomSource(5483);
  const midX=w*.5, midY=(h+top)*.50;
  const palettes = [
    ['#f1cb85','#ca965b','#885635','#4c3025'],
    ['#ead5a9','#c09970','#835440','#4d2e31'],
    ['#f2b378','#c27d4b','#824335','#4d2b2f']
  ];
  const palette = dark ? ['#173453','#15304a','#0d2038','#081827'] : palettes[index];
  rect(c,0,0,w,h,grad(c,0,top,0,h,palette[2],palette[1],palette[1],palette[2]));
  const tileX=59, tileY=37;
  const stroke=dark ? '#7087a129' : '#3a261c47';
  const bevel=dark ? '#889cc11e' : '#fff3b545';
  // Diamond-cut stone, each slab a slightly different colour.
  for (let row=-16;row<=16;row++) {
    const y=midY+row*tileY;
    if (y<top-tileY || y>h+tileY) continue;
    for (let x=midX-(10-(row%2))*tileX;x<w+tileX;x+=tileX*2) {
      const tile=[x-tileX,y,x,y-tileY,x+tileX,y,x,y+tileY];
      c.save();
      c.globalAlpha = .06+rnd()*.12;
      poly(c,tile,rnd()>.52 ? palette[0] : palette[3]);
      c.restore();
      poly(c,tile,null,stroke,1);
      line(c,[x-tileX+1,y+1,x,y-tileY+1,x+tileX-1,y+1],bevel);
      if (rnd()<.17) {
        poly(c,[x-9,y,x,y-6,x+9,y,x,y+6],null,stroke);
        sparkle(c,x,y,6,4,bevel);
      }
      poly(c,[x,y-tileY-3,x+4,y-tileY,x,y-tileY+3,x-4,y-tileY],stroke);
    }
  }
  c.save();
  c.translate(midX,midY);
  c.scale(w/h,1);
  halo(c,0,0,h*.56,dark ? '#48739815' : '#fff6b965');
  c.restore();
  // Shafts of light from the high windows, cut by mullions.
  if (!dark) {
    for (let x=-w*.1;x<w*1.35;x+=w*.33) {
      for (let i=0;i<3;i++) {
        const a=x+i*64;
        poly(c,[a,top,a+56,top,a-60,h,a-149,h],
          grad(c,0,top,0,h,'#fff5b047','#fff2c22a','#ffe8a307'));
      }
    }
  }
  starCompass(c,midX,midY,Math.min(w,h)*.234,dark);
  // Inlaid brass rails and fine grooves frame the exhibition floor.
  const inset = 67, bottom = h-52;
  for (const n of [-5,0,5,16]) {
    const x=inset+n, y=top+17+n, right=w-inset-n, low=bottom-n;
    poly(c,[x+25,y, right-25,y,right,y+24,right,low-24,right-25,low,x+25,low,x,low-24,x,y+24],
      null,n===0 ? (dark ? '#657da489':'#fff0ac9e') : stroke,n===-5 ? 2 : 1.5);
  }
  for (let i=0;i<4;i++) {
    c.save();
    c.translate(i%2 ? w-inset-4 : inset+4,i>1 ? bottom-6 : top+21);
    c.scale(i%2 ? -1 : 1,i>1 ? -1 : 1);
    poly(c,[0,30,30,0,73,0,0,73],null,stroke,2);
    poly(c,[13,31,31,13,44,13,13,44],stroke);
    line(c,[0,80,80,0],bevel,2);
    c.restore();
  }
  // Fine grain in the stone, baked into the background instead of animated.
  for (let i=0;i<48000;i++) {
    const x=rnd()*w, y=rnd()*h;
    rect(c,x,y,rnd()*2+.25,.6,rnd()>.5 ? '#130b0b16' : '#fffbd213');
  }
  rect(c,0,top,w,76,grad(c,0,top,0,top+76,'#050d21bb','#12142300'));
  rect(c,0,h-103,w,103,grad(c,0,h-103,0,h,'#08133100','#050e21c9'));
  for (let side=0;side<2;side++) {
    c.save();
    if (side) { c.translate(w,0); c.scale(-1,1); }
    rect(c,0,0,136,h,grad(c,0,0,136,0,'#03071cdc','#10234200'));
    c.restore();
  }
}

function windowArch(c,x,top,width,moon,index) {
  const rnd=randomSource(Math.floor(x));
  const w=width/2;
  c.save(); c.translate(x,top-8);
  c.beginPath(); c.moveTo(-w,1); c.lineTo(-w,-37);
  c.bezierCurveTo(-w,-87,-w*.45,-97,0,-110);
  c.bezierCurveTo(w*.45,-97,w,-87,w,-37);
  c.lineTo(w,1); c.closePath();
  paint(c,'#071625','#876a46',10);
  paint(c,null,'#102637',7);
  paint(c,null,'#d4ad69',1);
  c.clip();
  const sky=[['#06182a','#214e70','#5a9da7'],['#211825','#5a4168','#db8886'],['#081426','#233565','#7b80bf']][index];
  rect(c,-w,-130,2*w,135,grad(c,0,-102,0,0,...sky));
  for (let i=0;i<60;i++) disc(c,(rnd()*2-1)*w,-105+rnd()*84,rnd()*.8+.15,'#fff8d9ac');
  if (moon) {
    halo(c,0,-54,60,'#ffecaa8f');
    disc(c,0,-54,24,'#ffe5a7',ivory,1);
    disc(c,0,-54,20,'#fff3be');
    for (let i=0;i<2;i++) disc(c,0,-54,30+6*i,null,'#ffe39b43');
  }
  for (let j=0;j<2;j++) {
    for (let i=-w-10;i<w;i+=8+rnd()*7) {
      const y=-(j ? 7 : 12)-rnd()*(j ? 15 : 23);
      const color=j ? '#0c2032' : '#143149bb';
      rect(c,i,y,15,-y,color);
      if (rnd()>.6) {
        poly(c,[i,y,i+5,y-8-rnd()*14,i+10,y],color);
        line(c,[i+5,y,i+5,y-26],color,.8);
      }
      for (let k=0;k<4;k++) if (rnd()>.62) rect(c,i+4*(k%2)+2,y+4*Math.floor(k/2)+3,1.5,2,'#face79b3');
    }
  }
  for (const k of [-.68,-.37,.37,.68]) {
    rect(c,k*w-2,-105,4,105,'#091625');
    rect(c,k*w,-105,1,105,'#806446');
  }
  rect(c,-w,-17,w*2,4,ink);
  for (let i=-w;i<w;i+=22) poly(c,[i,-14,i+11,-4,i+22,-14],null,'#947448',1.8);
  rect(c,-w,-4,w*2,4,'#0e2032');
  c.restore();
}
function column(c,x,y,h,width=36) {
  c.save(); c.translate(x,y);
  const a=width/2;
  const body=grad(c,-a,0,a,0,'#08131f','#27445b','#355367','#192e43','#0b1c2b','#08101f');
  const brass=grad(c,-a,0,a,0,'#664426','#e0b778','#9a703d','#4b331f','#a37d4b');
  rect(c,-a,-h,width,h,body);
  for (let i=0;i<5;i++) rect(c,-a*.73+i*a*.36,-h,1.7,h,'#000b1b66');
  rect(c,-a-3,-26,width+6,3,brass);
  rect(c,-a-1,-21,width+2,2,brass);
  rect(c,-a-4,-12,width+8,11,body);
  rect(c,-a-6,-6,width+12,7,'#061322');
  rect(c,-a-5,-8,width+10,3,brass);
  rect(c,-a-8,-2,width+16,3,'#30445a');
  rect(c,-a-8,1,width+16,5,'#081321');
  c.restore();
}
function lamp(c,x,y) {
  c.save(); c.translate(x,y);
  halo(c,0,0,57,'#ff9b3885');
  line(c,[0,10,0,29],golden,3);
  poly(c,[-12,6,-6,16,0,23,6,16,12,6],'#49311e',golden);
  poly(c,[-8,4,0,-20,8,4,0,14],grad(c,0,-20,0,12,'#ffc451','#fff7cc','#ffa634'),'#ffcf74',1.8);
  sparkle(c,0,0,4,22,'#fff8bf');
  halo(c,0,0,21,'#ffde6999');
  disc(c,0,28,2.7,golden);
  c.restore();
}
function curtain(c,x,y,dir,index) {
  c.save(); c.translate(x,y); c.scale(dir,1);
  const cloth=[['#163b54','#276283','#081c35'],['#521e33','#9c4556','#251027'],['#222657','#564e97','#171831']][index];
  path(c,'M-9 -115 H75 Q69 -75 16 -41 Q38 -13 26 3 L-8 9Z',cloth[0],golden,1.7);
  path(c,'M7 -115 H29 Q27 -65 10 -41 Q21 -13 12 4 L3 4Q9 -12 3 -41Z',cloth[2]);
  path(c,'M45 -115 H65 Q51 -76 14 -42 Q29 -10 23 0 L18 3Q24 -10 11 -42Z',cloth[1]);
  path(c,'M72 -115 Q65 -72 14 -44 M56 -115Q48 -77 10 -44',null,'#edc7868c',1);
  path(c,'M-6 -47 Q4 -39 18 -44 L20 -39 Q6 -30 -5 -39Z',golden);
  line(c,[18,-42,27,-26,27,-9],golden,1.7);
  poly(c,[27,-18,31,-8,24,-8],golden);
  c.restore();
}
function plant(c,x,y,scale,dir) {
  c.save(); c.translate(x,y); c.scale(scale*dir,scale);
  const rnd = randomSource(Math.round(y+x));
  oval(c,0,0,39,13,'#04091488');
  for (let i=0;i<21;i++) {
    c.save(); c.translate(0,-29); c.rotate((rnd()-.5)*2.8);
    const size = rnd()*44+26;
    c.scale(.75+rnd()*.7,size/60);
    path(c,'M0 0 Q-13 -32 0 -49 Q9 -61 11 -66 Q9 -46 7 -30 L5 -35 Q8 -18 0 0Z',
      grad(c,0,-60,0,0,i%3 ? '#2b736a' : '#589278','#123c44','#071b29'),'#0b2630',1);
    path(c,'M0 -3Q-3 -32 5 -51',null,'#acd59969',1);
    c.restore();
  }
  path(c,'M-21 -31L-15 -4Q0 3 15 -4L21 -31Z',grad(c,-20,0,20,0,'#1c2633','#325063','#131e2f','#070f20'),golden);
  oval(c,0,-30,22,6,'#081c2c','#c09653',3);
  path(c,'M-19 -22Q0 -13 19 -22M-16 -9Q0 -3 16 -9',null,'#bd8e50',1.4);
  poly(c,[-6,-15,0,-21,6,-15,0,-9],'#9c7a4c',golden);
  c.restore();
}
function architecture(c,w,h,top,index,tall) {
  const rim = grad(c,0,0,0,top,'#060d18','#172b44','#213e50','#0a1525');
  rect(c,0,0,w,top,rim);
  rect(c,0,top-10,w,19,'#071724');
  rect(c,0,top-9,w,3,'#987142');
  rect(c,0,top-2,w,3,'#314758');
  rect(c,0,top+3,w,2,'#947143');
  const windows=tall ? [[.5,237]] : [[.165,206],[.5,272],[.835,206]];
  for (const [pos,size] of windows) {
    const x=w*pos;
    windowArch(c,x,top,size,pos===.5,index);
    for (const dir of [-1,1]) {
      const cx=x-dir*size/2;
      curtain(c,cx,top-10,dir,index);
      column(c,cx-dir*13,top+7,top+7,29);
    }
  }
  for (const f of (tall?[.15,.85]:[.319,.681])) {
    const x=w*f;
    rect(c,x-36,0,72,top-14,'#0b1729');
    for (let i=0;i<3;i++) {
      const a=31-i*6;
      poly(c,[x-a,-5,x+a,-5,x+a,top-38-i*5,x,top-19-i*5,x-a,top-38-i*5],null,'#a68047a3',1.3);
    }
    lamp(c,x,top-58);
  }
  // Side walls and paired gold sconces.
  for (let i=0;i<2;i++) {
    c.save();
    if (i) { c.translate(w,0); c.scale(-1,1); }
    rect(c,0,0,49,h,grad(c,0,0,49,0,'#07111d','#193049','#0b182c','#243a50'));
    rect(c,43,0,2,h,'#8e734e');
    rect(c,48,0,3,h,'#050f1d');
    for (let y=top+42;y<h-44;y+=54) {
      poly(c,[28,y-27,39,y,28,y+27,17,y],null,'#406476',1);
      disc(c,28,y,3,'#ae8751');
    }
    for (const y of (tall ? [89,351,618,883,h-51] : [112,329,h-51])) {
      column(c,26,y,103,43);
      if (y>145 && y<h-80) lamp(c,26,y-52);
    }
    c.restore();
  }
  rect(c,0,h-41,w,41,grad(c,0,h-41,0,h,'#213247','#0a1a2e','#061323'));
  rect(c,0,h-40,w,3,'#967143');
  rect(c,0,h-34,w,2,'#706044');
  for (let i=w/2-26*24;i<w;i+=26) {
    poly(c,[i-13,h-17,i,h-29,i+13,h-17,i,h-5],null,'#a5844e77',1.2);
    poly(c,[i-5,h-17,i,h-22,i+5,h-17,i,h-12],'#77593c');
  }
  for (const f of [.15,.5,.85]) {
    const x=f*w;
    rect(c,x-40,h-43,80,44,'#0c1826');
    rect(c,x-44,h-44,88,6,'#534935');
    rect(c,x-41,h-44,82,2,'#d2a35c');
    poly(c,[x-25,h-21,x,h-38,x+25,h-21,x,h-3],null,'#d1a462');
    sparkle(c,x,h-21,10,14,golden);
  }
  for (const dir of [1,-1]) {
    const x=dir===1 ? 64 : w-64;
    plant(c,x,h-21,1.06,dir);
    plant(c,x,top+39,.73,dir);
  }
  rect(c,0,0,w,29,grad(c,0,0,0,29,'#03071999','#040e1c00'));
}

function goldMetal(c,x1,y1,x2,y2) {
  return grad(c,x1,y1,x2,y2,'#9b5b25','#ffda7c','#fff0ac','#d68c31','#8b441c','#edb951');
}
function pillar(c) {
  const edge = goldMetal(c,-31,0,31,0);
  const slab = grad(c,-23,0,27,0,'#1c2937','#46617a','#1b3148','#0c1a2e');
  oval(c,0,0,39,12,'#0008169c');
  for (const [y,r,d] of [[-6,32,8],[-14,26,10],[-26,20,14],[-29,24,5]]) {
    c.beginPath(); c.moveTo(-r,y); c.lineTo(-r,y+d);
    c.bezierCurveTo(-r,y+d+11,r,y+d+11,r,y+d);
    c.lineTo(r,y); c.closePath(); paint(c,slab,'#09162a',1.8);
    oval(c,0,y,r,7,slab,edge,2.4);
  }
  path(c,'M-12 -20v10m24-10v10M-16 -21v8m32-8v8',null,'#9b7f54',1);
  poly(c,[-6,-15,0,-21,6,-15,0,-9],edge,'#ffe0a2',1);
}
function crescent(c,spin) {
  const gold = goldMetal(c,-31,-33,21,-4);
  line(c,[0,0,0,-14],gold,8);
  c.save();
  c.translate(0,-32);
  c.rotate(-.43 + .19*Math.sin(spin));
  c.scale(.91+.13*Math.cos(spin),1);
  path(c,'M12 -35 C-37 -29 -16 36 25 21 C8 48 -34 39 -38 6 C-43 -21 -16 -46 12 -35Z',
    '#915023','#422818',3);
  path(c,'M12 -35 C-27 -20 -10 28 25 21 C5 45 -33 32 -35 2 C-36 -23 -14 -42 12 -35Z',
    gold,'#ffe89a',1.6);
  path(c,'M8 -34Q-31 -26 -30 4Q-27 31 16 26C-3 39 -36 27 -35 0Q-31 -38 8 -34Z','#ffdf7b');
  for (let i=0;i<6;i++) {
    const a=2.2+i*.33;
    disc(c,Math.cos(a)*25-1,Math.sin(a)*26,1.9,'#9b5f25','#ffedaa',.7);
  }
  c.restore();
  c.save();
  c.translate(9,-38); c.rotate(spin*.38);
  poly(c,[-6,-6,0,-18,6,-6,17,0,6,6,0,18,-6,6,-17,0],gold,'#68371c',1.7);
  poly(c,[0,-17,4,-3,15,0,0,1,-16,0,-4,-3],ivory);
  sparkle(c,0,0,5,10,'#fff7d4');
  c.restore();
}
function sun(c,spin) {
  const gold = goldMetal(c,-33,-65,28,-19);
  line(c,[0,0,0,-28],gold,8);
  c.save(); c.translate(0,-33);
  for (let i=0;i<16;i++) {
    c.save(); c.rotate(spin*.55+i*Math.PI/8);
    const r=i%2 ? 31 : 43;
    poly(c,[-5,-20,0,-r,5,-20],'#f4b946','#65340f',1.7);
    poly(c,[0,-20,0,-r,4,-20],'#ad581d');
    poly(c,[0,-22,-1,-r+4,-4,-20],'#fff4b1');
    c.restore();
  }
  disc(c,0,0,25,'#b56320','#512c1c',2);
  disc(c,0,0,23,gold,'#ffec99',2);
  disc(c,0,0,18,'#8b4e1f','#8c531f',1);
  disc(c,0,0,16,radial(c,-6,-6,23,'#fff9ce','#f4bd51','#bc6721'),'#ffcd65',1.5);
  path(c,'M-13 0Q0 -13 13 0Q0 13 -13 0Z','#f4ca67','#97511c',1.4);
  disc(c,0,0,5,'#814621'); disc(c,-1,-2,2,ivory);
  c.restore();
}
function bird(c,spin) {
  const metal=goldMetal(c,-40,-49,36,-20);
  line(c,[0,0,0,-24],metal,6);
  c.save(); c.translate(0,-30);
  c.scale(.86+.14*Math.cos(spin),1);
  c.rotate(.1*Math.sin(spin));
  for (const d of [-1,1]) {
    c.save(); c.scale(d,1);
    // Each feather is a folded bronze plane with a gilded leading edge.
    for (let i=0;i<5;i++) {
      const x=52-i*2.7, y=-39+i*11;
      poly(c,[1,8,18,y+18,x,y,x-9,y+15,12,17],i%2 ? '#f3bd4d':'#d6922f','#60321c',1.5);
      poly(c,[8,10,x,y,x-9,y+15],'#a55620');
      line(c,[8,9,23,y+13,x-1,y+1],'#ffe294',1.6);
    }
    c.restore();
  }
  poly(c,[-9,9,0,32,10,7,3,-15,-6,-10],metal,'#6e391c',2);
  path(c,'M-7 12 L-12 0Q-5 -3 -7 -19Q-7 -32 3 -32L19 -24L7 -22L11 7L0 19Z',metal,'#78411c',1.6);
  poly(c,[0,-28,4,-7,-5,9,-3,-12],'#ffe696');
  poly(c,[8,-27,20,-24,8,-22],'#ad6222');
  disc(c,3,-27,1.8,ink);
  c.restore();
}
function armillary(c,spin) {
  const gold=goldMetal(c,-25,-57,30,-15);
  line(c,[0,0,0,-19],gold,8);
  c.save(); c.translate(0,-33); c.rotate(.45);
  line(c,[0,-42,0,40],gold,3);
  disc(c,0,0,32,null,'#703914',7);
  disc(c,0,0,32,null,gold,5);
  oval(c,0,0,6+Math.abs(Math.cos(spin))*21,32,null,gold,3.8);
  disc(c,0,0,15,radial(c,-6,-9,24,'#fffddc','#ffd463','#a25120'),'#753a19',1.5);
  oval(c,0,0,39,11,null,'#743b1c',5);
  oval(c,0,0,39,11,null,gold,3.4);
  disc(c,0,-42,5,gold,'#71431d',1);
  disc(c,39*Math.cos(spin),11*Math.sin(spin),5,ivory,'#a66621',2);
  c.restore();
}
function sculpture(c,s,x,y,angle,time,active) {
  c.save();
  c.translate(x,y-16);
  oval(c,0,0,51,17,'#020a1980');
  pillar(c);
  c.translate(0,-30);
  const drawer = {moon:crescent,sun,bird,saturn:armillary}[s.type];
  drawer(c,angle);
  const twinkle=Math.pow(Math.max(0,Math.sin(time*1.6+x)),8);
  if (twinkle>.03) sparkle(c,-16,-50,twinkle*7,twinkle*11,'#fffbd9');
  c.restore();
  if (active && s.still>0) {
    c.beginPath();
    c.arc(x,y,RADIUS+4,-Math.PI/2,-Math.PI/2+FULL*s.still/3.8);
    paint(c,null,'#9efde7',2);
  }
}
function pedestal(c,x,y,angle,active,time) {
  const edge = active ? mint : '#b4abb0';
  c.save(); c.translate(x,y);
  disc(c,0,0,RADIUS-1,radial(c,0,6,68,'#21426270','#152d4090','#081624ba'),active ? '#4acbba' : '#9b7b52',2.2);
  disc(c,0,0,RADIUS-6,null,active ? '#9aebd49b' : '#e8c98690',1);
  disc(c,0,0,RADIUS-16,null,'#8facc740');
  for (let j=0;j<32;j++) {
    c.rotate(Math.PI/16);
    const major=j%4===0;
    line(c,[0,major ? 53:58,0,62],major ? edge : '#89a0b1ad',major ? 2 : 1);
    if (major) poly(c,[0,49,-2,53,0,56,2,53],edge);
  }
  c.rotate(angle);
  // A small orbiting lamp is always opposite its cast shadow.
  c.save(); c.translate(-RADIUS,0);
  halo(c,0,0,33,'#ffbb3ebb');
  disc(c,0,0,10,'#996229','#ffdf90',2);
  disc(c,0,0,6,'#ffec9d','#fff8c7',2);
  sparkle(c,0,0,15+2*Math.cos(time*2),3,'#fffbd9');
  c.restore();
  if (active) {
    c.beginPath(); c.arc(0,0,65,-.53,.53);
    paint(c,null,'#102b3c',7);
    paint(c,null,mint,3);
    poly(c,[59,-9,76,0,59,9,63,0],mint,'#0e2935',1.6);
    halo(c,68,0,22,'#76ffe867');
  }
  c.restore();
}
function diamond(c,x,y,time) {
  c.save(); c.translate(x,y);
  oval(c,0,17,21,6,'#030f1aa6');
  c.translate(0,Math.sin(time*2.5+x)*2.5);
  halo(c,0,-2,42,'#ffb22b8a');
  const outline=[-20,-4,-11,-15,11,-15,20,-4,0,17];
  poly(c,outline,'#fff3a7','#592e11',4.5);
  poly(c,[-20,-4,20,-4,0,17],'#e2841c');
  poly(c,[-20,-4,-8,-4,0,17],'#ffc24b');
  poly(c,[20,-4,8,-4,0,17],'#af5709');
  poly(c,[-8,-4,8,-4,0,17],'#ffda51');
  poly(c,[-11,-15,-8,-4,0,-15],'#ffc049');
  poly(c,[0,-15,8,-4,11,-15],'#ef9319');
  poly(c,[11,-15,20,-4,8,-4],'#ffdb6f');
  line(c,[-11,-15,-8,-4,0,17,8,-4,11,-15],'#fff8c2',1.4);
  line(c,[-20,-4,20,-4],'#fffef1',2);
  poly(c,outline,null,'#fff6b8',1.9);
  sparkle(c,-12,-12,6,10,'#ffffed');
  sparkle(c,24,-14,3,5+2*Math.sin(time*2),ivory);
  sparkle(c,-23,6,2,4,ivory);
  c.restore();
}
function gate(c,x,y,open,time) {
  c.save(); c.translate(x,y);
  oval(c,0,12,58,18,'#06112190');
  const edge=goldMetal(c,-43,0,43,0);
  for (let i=0;i<3;i++) {
    const r=51-i*4, h=12-i*7;
    rect(c,-r,h,r*2,8,'#0b1528');
    rect(c,-r,h,r*2,4,i===2 ? '#475a6a' : '#314257');
    rect(c,-r,h,r*2,1,'#b08a55');
  }
  path(c,'M-43 0V-64Q-43 -93 0 -107Q43 -93 43 -64V0Z','#0a1a2c','#332112',4);
  path(c,'M-42 0V-64Q-42 -93 0 -106Q42 -93 42 -64V0',null,edge,5);
  path(c,'M-32 0V-62Q-32 -86 0 -96Q32 -86 32 -62V0Z',
    open ? grad(c,0,-89,0,0,'#103a46','#318577','#95ffe0') : '#112941',edge,2);
  for (let i=-3;i<=3;i++) {
    line(c,[i*8,-66,0,-94],edge,1.8);
    if (!open) {
      line(c,[i*8,-5,i*8,-61],i===0 ? '#a98148' : '#49637a',i===0 ? 2.4:1.6);
      if (i!==0) line(c,[0,-20,i*8,-31-Math.abs(i)*7],'#9c7d52',2);
    }
  }
  for (const d of [-1,1]) {
    rect(c,d*38-4,-67,8,66,'#172a40');
    rect(c,d*38-1,-65,2,58,edge);
    rect(c,d*38-7,-69,14,6,edge);
    rect(c,d*38-7,-9,14,8,edge);
  }
  rect(c,-33,-74,66,19,'#101d2e');
  line(c,[-33,-74,33,-74],edge,1.5);
  line(c,[-33,-55,33,-55],edge,1.5);
  c.font='bold 12px Georgia, serif'; c.textAlign='center'; c.fillStyle=open ? mint : ivory;
  c.fillText('E X I T',0,-60);
  if (!open) {
    poly(c,[0,-54,19,-34,0,-14,-19,-34],'#111c2c',edge,2.4);
    path(c,'M-5 -34V-39A5 5 0 0 1 5 -39V-34',null,golden,3);
    rect(c,-8,-36,16,12,golden);
    disc(c,0,-31,2,ink); rect(c,-1,-31,2,5,ink);
  } else {
    halo(c,0,-16,75,'#63ffce72');
    c.save(); c.translate(0,Math.sin(time*3)*3);
    line(c,[-12,-28,0,-39,12,-28],ivory,3);
    line(c,[-12,-17,0,-28,12,-17],ivory,3);
    c.restore();
  }
  c.restore();
}
function thief(c,x,y,time,facing,moving,lit,travel) {
  const bob=moving ? Math.sin(time*17) : Math.sin(time*2.8)*.5;
  c.save();
  c.translate(x,y+5);
  oval(c,0,14,22,7,'#0207179c');
  oval(c,0,14,20,6,null,lit ? '#ff9364' : '#5aebca',1.7);
  if (travel) {
    const f=Math.sin(Math.PI*travel.time/travel.duration);
    c.globalAlpha=1-.6*f;
    c.scale(1-f*.47,1-f*.47);
  }
  c.scale(facing,1);
  c.translate(0,-Math.abs(bob)*2);
  const rim=lit ? '#ffe4ba' : '#adffed';
  const base=grad(c,-16,-15,13,4,'#2f5773','#132a45','#061327');
  halo(c,0,-5,35,lit ? '#ff703e57' : '#5af8d441');
  // Tail of the silk scarf.
  c.save(); c.rotate(.09*Math.sin(time*7)+.09);
  path(c,'M-7 -10Q-21 -10 -27 -1Q-34 7 -43 1L-36 11L-42 15Q-27 17 -20 9L-5 0Z',
    '#0eaa9b','#061b2b',2);
  path(c,'M-7 -10Q-22 -8 -27 0Q-34 6 -42 2Q-34 12 -23 5L-5 -3Z',mint);
  c.restore();
  const stride=moving ? bob*4 : 0;
  for (const d of [-1,1]) {
    oval(c,(7+stride*.6)*d,10+d*stride,5.5,6,'#071124',rim,1);
  }
  path(c,'M-8 -10Q-16 -2 -14 10Q-1 16 14 9L10 -9Z',base,rim,1.4);
  path(c,'M-12 -1L8 9M-2 -2L8 4',null,'#547189',1.4);
  oval(c,-12,3+stride*.5,4,5,'#091526','#8ec9d0');
  oval(c,12,1-stride*.5,4,5,'#091526','#8ec9d0');
  path(c,'M-16 -11L14 -11L10 -4Q0 1 -12 -3Z','#34d9bd',ink,2);
  path(c,'M-12 -8Q0 -4 13 -10',null,'#9efde6',2);
  poly(c,[1,-3,4,0,1,4,-2,0],golden,ink);
  // Pointed hood, dark domino mask and luminous eyes.
  path(c,'M-18 -16Q-20 -23 -18 -38L-8 -32Q0 -35 8 -32L17 -38Q19 -28 18 -17Q15 -7 0 -7Q-15 -7 -18 -16Z',
    base,rim,1.8);
  path(c,'M-16 -31L-16 -35L-11 -31ZM13 -31L16 -35L16 -30Z','#479ba7');
  path(c,'M-14 -24Q0 -20 15 -24Q17 -11 1 -10Q-12 -10 -14 -24Z','#030b18','#284c63',1);
  path(c,'M-10 -21L-3 -19Q-7 -12 -10 -21ZM6 -19L13 -21Q11 -13 6 -19Z','#b6ffef',mint,.9);
  poly(c,[-3,-29,0,-32,3,-29,0,-25],golden);
  c.restore();
}

class GalleryArt {
  constructor(canvas,tall) {
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d',{alpha:false});
    this.width=0;
    this.tall=tall;
    this.time=0;
    this.particles=[];
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const rnd=randomSource(9541);
    this.dust=Array.from({length:72},()=>[rnd(),rnd(),rnd(),rnd()]);
  }
  setup(index) {
    this.tall=matchMedia('(max-width:760px) and (orientation:portrait)').matches;
    const w=this.tall ? 600:1120, h=this.tall ? 1120:600;
    const ratio=clamp(Math.round(this.canvas.clientWidth*devicePixelRatio/w*4)/4,1,2);
    if (w===this.width && ratio===this.ratio && index===this.index) return;
    this.width=w; this.height=h; this.index=index; this.ratio=ratio;
    this.top=this.tall ? 66 : 101;
    this.canvas.width=w*ratio; this.canvas.height=h*ratio;
    this.ctx.setTransform(ratio,0,0,ratio,0,0);
    this.ctx.lineJoin='round'; this.ctx.lineCap='round';
    const layer = draw => {
      const buffer=document.createElement('canvas');
      buffer.width=w*ratio; buffer.height=h*ratio;
      const c=buffer.getContext('2d'); c.scale(ratio,ratio);
      c.lineJoin='round'; c.lineCap='round'; draw(c);
      return buffer;
    };
    this.day=layer(c=>floor(c,w,h,this.top,false,index));
    this.night=layer(c=>floor(c,w,h,this.top,true,index));
    this.walls=layer(c=>architecture(c,w,h,this.top,index,this.tall));
  }
  screen(p) { return this.tall ? {x:632-p.y,y:p.x} : p; }
  world(p) { return this.tall ? {x:p.y,y:632-p.x} : p; }
  pointer(e) {
    const box=this.canvas.getBoundingClientRect();
    return {x:(e.clientX-box.left)*this.width/box.width, y:(e.clientY-box.top)*this.height/box.height};
  }
  light(c,game) {
    const w=this.width, h=this.height;
    c.drawImage(this.day,0,0,w,h);
    c.save();
    const shapes=game.pads.map(s => shadowPath(s).map(p=>this.screen(p)));
    const pools=game.pads.map(s => this.screen(s));
    const door=this.screen(game.door);
    c.beginPath();
    for (const shape of shapes) {
      c.moveTo(shape[0].x,shape[0].y);
      for (const p of shape) c.lineTo(p.x,p.y);
      c.closePath();
    }
    for (const p of [...pools,door]) {
      const r=p===door ? EXIT_RADIUS : RADIUS;
      c.moveTo(p.x+r,p.y); c.arc(p.x,p.y,r,0,-FULL,true); c.closePath();
    }
    c.clip();
    c.drawImage(this.night,0,0,w,h);
    for (const [i,pts] of shapes.entries()) {
      const a=pools[i], b=pts[2], active=game.checkpoint===i;
      poly(c,pts.flatMap(p=>[p.x,p.y]),
        grad(c,a.x,a.y,b.x,b.y,active ? '#091220d9':'#07131d99',active ? '#0c485940' : '#0a15373b'),
        active ? '#7aedd4a1':'#c6def64a',active ? 3:1.75);
    }
    c.restore();
    for (const g of game.room.gates) this.fence(c,game,g);
    c.drawImage(this.walls,0,0,w,h);
  }
  fence(c,game,g) {
    c.save();
    const a=this.screen({x:g,y:106}), b=this.screen({x:g,y:551});
    rot(c,a.x,a.y,b.x===a.x ? 0:Math.PI/2);
    const length=distance(a,b);
    rect(c,-6,0,12,length,'#1f1b1990');
    for (const side of [-1,1]) rect(c,side*6,0,1.4,length,'#f3c3679b');
    for (let i=0;i<length;i+=3) {
      if (game.covered({x:g,y:106+i})) {
        if (i%15===0) disc(c,0,i,1.7,mint);
        continue;
      }
      rect(c,-12,i,24,3,'#ffb52957');
      rect(c,-3,i,6,3,'#ff9b27');
      rect(c,-1.5,i,3,3,'#fff2a1');
    }
    for (const y of [8,length-8]) {
      poly(c,[-12,y,0,y-18,12,y,0,y+18],'#3e2d29',golden,2);
      disc(c,0,y,5,ivory,'#ff9732',2);
    }
    c.restore();
  }
  drawRoute(c,game,time) {
    const link=game.link;
    if (link) {
      const a=this.screen(game.active), b=this.screen(link), mid=between(a,b,.5);
      const route=[a.x,a.y,b.x,b.y];
      line(c,route,'#7bfff035',9);
      line(c,route,'#7bf8dfb8',1.8);
      for (let i=0;i<5;i++) {
        const p=between(a,b,((time*.4)+i/5)%1);
        sparkle(c,p.x,p.y,3,6,'#adfff2');
      }
      halo(c,mid.x,mid.y,45,'#4efae292');
      sparkle(c,mid.x,mid.y,13,20,'#c7fff9');
    }
    if (game.target) {
      const t=this.screen(game.target), a=this.screen(game.player);
      c.save(); c.setLineDash([2,8]); c.lineDashOffset=-time*15;
      line(c,[a.x,a.y,t.x,t.y],'#f4fcf1ba',2.4); c.restore();
      disc(c,t.x,t.y,11+Math.cos(time*7)*2,null,'#fff4c4',2);
      disc(c,t.x,t.y,3,ivory);
    }
    if (game.travel && !this.reduced.matches) {
      const a=this.screen(game.travel.from), b=this.screen(game.player);
      const tone=game.travel.kind==='alarm' ? '#ffa17f' : mint;
      line(c,[a.x,a.y,b.x,b.y],grad(c,a.x,a.y,b.x,b.y,tone+'00',tone+'bb'),5);
    }
  }
  burst(kind,point) {
    const color=kind==='alarm' ? '#ff9067' : kind==='gem' ? '#ffe182' : mint;
    const amount=kind==='gem' ? 26:14;
    if (this.reduced.matches) return;
    for (let i=0;i<amount;i++) {
      const angle=Math.random()*FULL;
      const speed=25+Math.random()*65;
      this.particles.push({x:point.x,y:point.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        life:Math.random()*.42+.35,color});
    }
  }
  draw(game,dt) {
    const c=this.ctx, w=this.width, h=this.height;
    this.time+=dt;
    const time=this.reduced.matches ? 0:this.time;
    this.light(c,game);
    for (const [a,b,v,t] of this.dust) {
      const x=a*w+Math.sin(time*.7+b*120)*7, y=h*((b+1-time*v*.016%1)%1);
      const r=1+Math.sin(time*1.1+t*10);
      if (x>60 && x<w-60 && y>this.top && y<h-40) {
        disc(c,x,y,.3+r*.65,'#fff3b38a');
        if (t>.83) sparkle(c,x,y,r*1.8,r*3,'#fff2bd99');
      }
    }
    const actors=game.pads.map(s=>({s,...this.screen(s),theta:s.angle+(this.tall ? Math.PI/2:0)}));
    for (const {s,x,y,theta} of actors) pedestal(c,x,y,theta,s===game.active,time);
    this.drawRoute(c,game,time);
    const door=this.screen(game.door);
    gate(c,door.x,door.y,game.unlocked,time);
    for (const {s,x,y,theta} of actors) {
      sculpture(c,s,x,y,theta,time,s===game.active);
      if (s.gem) diamond(c,x,y+29,time);
    }
    const p=this.screen(game.player);
    thief(c,p.x,p.y,time,game.facing,game.moving,!game.sheltered,game.travel);
    if (!game.started) {
      c.save(); c.translate(p.x,p.y+42);
      c.font='bold 12px -apple-system, BlinkMacSystemFont, sans-serif';
      c.textAlign='center'; c.fillStyle=mint;
      c.fillText('Y O U',0,8); c.restore();
    }
    if (game.exposure>.01) {
      c.save();
      const f=game.exposure;
      c.globalAlpha=f*.7;
      const v=radial(c,w/2,h/2,Math.max(w,h)*.6,'#c73c1000','#ff633500','#ff5625c4');
      rect(c,0,0,w,h,v);
      c.restore();
      c.beginPath();
      c.arc(p.x,p.y-4,38,-Math.PI/2,-Math.PI/2+FULL*f);
      paint(c,null,'#ff6e3d',5); paint(c,null,'#fff4a8',2);
    }
    for (const particle of this.particles) {
      particle.life-=dt;
      particle.x+=particle.vx*dt; particle.y+=particle.vy*dt;
      const q=this.screen(particle);
      const r=Math.max(0,particle.life)*6;
      sparkle(c,q.x,q.y,r,r*1.5,particle.color);
    }
    this.particles=this.particles.filter(p=>p.life>0);
  }
}

'use strict';

// The ballroom is painted at its native pixel resolution. Architecture, glass
// and inlaid marble stay on a cached layer while the people and lights move.
const Ballroom = (() => {
  const TAU = Math.PI * 2;
  const { sin, cos, floor, round, abs, min, max } = Math;
  const ink = '#110f24', deep = '#261a38', shadow = '#60374a', bronze = '#a1613d',
    brass = '#db9045', gold = '#ffcb68', cream = '#fff1aa', pearl = '#fff7de';
  const colors = {
    Ivory:   ['#423d65', '#7075a3', '#b6d2e8', '#edfaff', '#ffffff'],
    Rose:    ['#641d4f', '#a5285f', '#e74575', '#ff84a3', '#ffd4c7'],
    Peacock: ['#103650', '#136577', '#17a7ab', '#58e6d4', '#d2ffda'],
    Valet:   ['#683041', '#9c4931', '#dc7d31', '#ffbc4c', '#fff2a1'],
    Guard:   ['#21182e', '#3a263f', '#932947', '#e65052', '#ff9d67']
  };
  const hair = [
    ['#1d1730','#332643','#644061','#995574'],
    ['#5b2636','#953f34','#da6836','#ffab5c'],
    ['#47283c','#aa7050','#e6ac64','#ffe99c'],
    ['#19162c','#2e2345','#514075','#9365a4'],
    ['#292444','#454574','#888bc4','#c0d3ec']
  ];
  let ctx, W, H, C, mid, margin, base, compact, seed, t;
  const surface = document.querySelector('#room');
  const portrait = document.querySelector('#avatar');
  const room = document.createElement('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  function rect(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  function dot(x,y,c) { rect(x,y,1,1,c); }
  function line(x1,y1,x2,y2,c) {
    let x = round(x1), y = round(y1);
    const endX = round(x2), endY = round(y2);
    const dx = abs(endX-x), dy = -abs(endY-y), ix = x < endX ? 1 : -1, iy = y < endY ? 1 : -1;
    let err = dx + dy;
    ctx.fillStyle = c;
    for (;;) {
      ctx.fillRect(x,y,1,1);
      if (x === endX && y === endY) break;
      const twice = 2 * err;
      if (twice >= dy) { err += dy; x += ix; }
      if (twice <= dx) { err += dx; y += iy; }
    }
  }
  function poly(points,c) {
    ctx.beginPath();
    for (let i=0; i<points.length; i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
  }
  function oval(x,y,rx,ry,c,outline=false) {
    ctx.beginPath();
    ctx.ellipse(round(x),round(y),rx,ry,0,0,TAU);
    if (outline) { ctx.strokeStyle=c; ctx.lineWidth=1; ctx.stroke(); }
    else { ctx.fillStyle=c; ctx.fill(); }
  }
  function diamond(x,y,rx,ry,c,outline=false) {
    if (outline) {
      line(x-rx,y,x,y-ry,c); line(x,y-ry,x+rx,y,c);
      line(x+rx,y,x,y+ry,c); line(x,y+ry,x-rx,y,c);
    } else poly([x-rx,y,x,y-ry,x+rx,y,x,y+ry],c);
  }
  function star(x,y,r,c) {
    rect(x-r+1,y,r*2-1,1,c); rect(x,y-r,1,2*r+1,c);
    if (r>2) rect(x-1,y-1,3,3,c);
    dot(x,y,pearl);
  }
  function gradient(x,y,x2,y2,stops) {
    const g=ctx.createLinearGradient(x,y,x2,y2);
    for (const [stop,c] of stops) g.addColorStop(stop,c);
    return g;
  }
  function glow(x,y,r,color,ratio=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(1,ratio);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    rect(-r,-r,r*2,r*2,g);
    ctx.restore();
  }
  function clipRect(x,y,w,h) {
    ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
  }
  function arch(x,y,r,bottom,color) {
    ctx.beginPath();
    ctx.arc(x,y+r,r,Math.PI,TAU);
    ctx.lineTo(x+r,bottom); ctx.lineTo(x-r,bottom);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  function windowBay(x,r,center) {
    const y = center ? 3 : 9, sill = 79;
    arch(x,y-3,r+5,sill+2,ink);
    arch(x,y-2,r+4,sill+2,'#78536b');
    arch(x,y-1,r+3,sill+2,'#3f345b');
    arch(x,y+1,r+1,sill+2,'#19152e');
    arch(x,y+2,r,sill,gradient(0,y,0,sill,[[0,'#1c1c57'],[.46,'#41449d'],[.78,'#a265aa'],[1,'#ffb890']]));
    ctx.save();
    ctx.clip();
    for (let i=0;i<50;i++) {
      const px=x-r+random()*2*r, py=8+random()*50;
      if (i%13===0) star(px,py,2,'#c7e4ff');
      else dot(px,py,i%2 ? '#f5cbff':'#8cb0fa');
    }
    if (center) {
      glow(x,28,30,'#92daffc2');
      oval(x,27,13,13,'#c8edfd');
      oval(x,26,12,12,'#fcfff5');
      rect(x-7,17,5,2,'#cfe7f3'); rect(x-10,20,5,3,'#e1f3f5');
      rect(x+7,27,4,5,'#e2f2ff'); rect(x-4,33,5,2,'#e2f2ff');
      rect(x-20,34,13,1,'#d2daffbb'); rect(x+6,30,17,1,'#b2cfffcc');
    }
    for (let i=0;i<12;i++) rect(x-r+2*r*random(),33+random()*26,5+random()*29,1,'#f1a8da42');
    for (let layer=0;layer<3;layer++) {
      let left = x-r-4;
      while (left<x+r) {
        const w=round(4+random()*9);
        const top=round(52+layer*11-random()*16);
        const color = ['#545294','#38386f','#282953'][layer];
        rect(left,top,w,35,color);
        if (random()<.58) {
          const roof=4+random()*10;
          poly([left-1,top,left+w/2,top-roof,left+w+1,top],color);
          line(left+w/2,top-roof,left+w/2,top-roof-3,color);
        } else rect(left+w-4,top-4,2,6,color);
        for (let k=1;k<w-1;k+=3) for (let j=top+2;j<78;j+=5) {
          if (random()<.43) rect(left+k,j,1,2,random()<.5?'#ffcd85':'#ac95cd');
        }
        left+=w;
      }
    }
    const mullion = '#201c42';
    for (const dir of [-1,1]) {
      const offset=round(r*.56), px=x+dir*offset;
      rect(px-1,y+7,3,sill,mullion); rect(px-1,y+7,1,sill,'#7662a3');
      line(px,y+28,x+dir*r,y+r+10,mullion);
      line(px,y+52,x+dir*r,y+r+10,mullion);
      line(px,y+27,x+dir*6,y+4,mullion);
      line(px,y+24,x+dir*r,y+9,mullion);
      rect(x+dir*(r-3),y+5,1,sill,'#9886b8');
      diamond(px,y+39,3,5,'#c48f68');
      diamond(px,y+39,2,3,mullion);
    }
    if (!center) {
      rect(x-1,y,2,sill,mullion);
      line(x,y+28,x-r*.56,y+16,mullion); line(x,y+28,x+r*.56,y+16,mullion);
      diamond(x,y+29,4,6,'#b4abcf',true);
    }
    rect(x-r,y+38,2*r,2,mullion);
    rect(x-r,y+40,2*r,1,'#8770a1');
    rect(x-r,72,2*r,2,mullion);
    ctx.restore();
    rect(x-r-4,sill,r*2+8,4,'#291d3a'); rect(x-r-5,sill,2*r+10,1,'#92708a');
    rect(x-r-2,sill+1,2*r+4,1,'#504264');
    for (let i=x-r;i<x+r-3;i+=8) {
      rect(i,83,6,8,'#3e2d49'); rect(i+1,84,5,6,'#1d182d');
      dot(i+2,84,'#bd875d');
    }
  }
  function pillar(x) {
    rect(x-12,0,24,99,'#17132bd9');
    rect(x-9,5,18,87,'#4e3755');
    rect(x-7,9,13,82,'#72516b');
    for (let i=-7;i<7;i+=4) {
      rect(x+i,18,2,65,'#35253e');
      rect(x+i,18,1,65,'#211934');
      rect(x+i+2,18,1,65,'#99636b');
    }
    rect(x+5,19,4,62,'#31223f'); rect(x-10,17,2,69,'#825162');
    for (const [y,w,h,color] of [[5,15,7,deep],[8,14,2,brass],[10,12,3,shadow],[12,11,2,bronze],[14,9,2,brass],[16,8,2,deep],[19,9,1,brass],[77,9,2,bronze],[80,10,3,'#543451'],[83,11,2,'#96605c'],[85,12,5,'#422a49'],[89,14,3,'#694456'],[92,15,5,deep],[97,16,2,ink]]) {
      rect(x-w,y,w*2,h,color);
      if (h>1) rect(x-w+1,y,round(w*1.1),1,color===brass?gold:'#a4776b');
      rect(x+w-4,y,4,h,'#28162c6a');
    }
    diamond(x,11,5,7,bronze); diamond(x,11,3,5,gold); diamond(x,11,2,3,'#a43152');
  }
  function drape(x,end,sag) {
    for (let i=0;i<=end-x;i++) {
      const p=i/(end-x), bottom=round(4+sag*(1-4*(p-.5)**2));
      rect(x+i,0,1,bottom+3,'#160d24');
      rect(x+i,0,1,bottom,'#5b1944');
      const fold=round(bottom*(.54+.12*sin(p*15)));
      rect(x+i,0,1,fold,'#8e234b');
      rect(x+i,0,1,max(1,fold-3),'#461738');
      rect(x+i,bottom-5,1,2,'#ae3050');
      dot(x+i,bottom,brass); dot(x+i,bottom+1,'#80423a');
      if (i%4===0) dot(x+i,bottom+2,gold);
    }
  }
  function curtain(dir) {
    ctx.save(); if (dir<0) { ctx.translate(W,0); ctx.scale(-1,1); }
    for (let y=0;y<125;y++) {
      const f=abs(64-y)/64, width=round(15+f*f*(y<64?42:16));
      rect(0,y,width+4,1,'#1c112b');
      for (let x=0;x<width;x++) {
        const p=x/width, fold = sin(p*23+y*.012);
        const c = ['#30112b','#511335','#7a1942','#992047','#c23652'][floor((fold+1)*2.49)];
        dot(x,y,p<.36?'#31102f':c);
      }
      dot(width,y,bronze); dot(width-1,y,gold);
      if (y%6===0) rect(width+1,y,2,2,brass);
    }
    for (let i=0;i<5;i++) line(0,62+i,19,68+i,i%2===0?brass:cream);
    line(17,69,26,80,gold); line(18,69,27,80,bronze);
    diamond(26,80,3,4,gold); rect(24,83,5,8,brass); rect(25,84,1,6,cream);
    ctx.restore();
  }
  function candle(x,y) {
    glow(x,y-4,13,'#ffac3360');
    rect(x-1,y,3,6,brass); rect(x-1,y,2,5,cream);
    diamond(x+.5,y-3,2.2,4.5,'#ff8b38');
    rect(x,y-5,1,5,cream); rect(x-1,y-3,3,2,'#fffed4');
    rect(x-3,y+5,7,2,bronze); rect(x-2,y+5,5,1,gold);
  }
  function chandelier(x,y,big) {
    glow(x,y,47,'#ffa33e35');
    for (let i=0;i<y-11;i+=4) {
      rect(x-1,i,3,3,bronze); dot(x,i,gold); dot(x+1,i+2,gold);
    }
    const count=big?3:1;
    for (const side of [-1,1]) {
      for (let i=count;i>0;i--) {
        const dist=i*(big?9:10), edge=x+dist*side;
        const height=y+3-(i%2?0:5);
        for (let j=0;j<=dist;j++) {
          const p=j/dist, top=y-13 + (height-y+17)*p+sin(Math.PI*p)*5;
          if (big) {
            dot(x+j*side,top,j%3===0?cream:brass);
            if (j%4===0) dot(x+j*side,top+2,bronze);
          }
          const bot=height+6+round(8*sin(Math.PI*p));
          rect(x+j*side,bot,1,3,bronze);
          dot(x+j*side,bot,gold);
          if (big && i===3 && j%5===1) {
            const len=2+round(sin(p*Math.PI)*6);
            rect(x+j*side,bot+3,1,len,brass);
            diamond(x+j*side+.5,bot+3+len,1.8,3,cream);
          }
        }
        candle(edge,height);
      }
    }
    rect(x-2,y-13,5,31,bronze);
    rect(x-1,y-13,2,31,gold);
    for (const [dy,w] of [[-13,3],[-7,5],[2,4],[12,8],[15,5]]) {
      rect(x-w,y+dy,w*2+1,3,bronze); rect(x-w+1,y+dy,w*2-1,1,gold);
    }
    diamond(x,y+22,4,7,brass); diamond(x,y+22,2,5,cream);
    if (big) candle(x,y-4);
    glow(x,y+3,big?41:24,'#ffac4229');
  }
  function wall() {
    rect(0,0,W,99,gradient(0,0,0,100,[[0,'#18112d'],[.75,'#402850'],[1,'#231735']]));
    for (let x=0;x<W;x+=9) {
      for (let y=16;y<87;y+=14) diamond(x,y,4,7,'#6d415544',true);
    }
    const gap=compact?109:102, sides=compact?1:2;
    for (let i=-sides;i<=sides;i++) windowBay(C+i*gap,i===0?40:32,i===0);
    rect(0,92,W,7,'#211a35'); rect(0,92,W,1,'#ac7261'); rect(0,94,W,2,'#392640');
    rect(0,97,W,1,'#130f26');
    for (const dir of [-1,1]) {
      for (let j=0;j<=sides;j++) {
        const x=C+dir*round((j+.5)*gap);
        pillar(x);
        if (j===0) chandelier(x,41,false);
      }
      for (let j=0;j<sides;j++) {
        const x=C+dir*round((j+1)*gap);
        drape(x-round(gap/2),x+floor(gap/2),12+(j%2)*4);
      }
      curtain(dir);
      chandelier(C+dir*(compact?115:154),compact?23:27,true);
    }
    // A fan of light falls from the central lunette.
    poly([C-30,44,C+30,44,C+75,124,C-75,124],gradient(0,44,0,124,[[0,'#b8e4ff04'],[.7,'#a0dcff33'],[1,'#bce3ff00']]));
  }
  function flooring() {
    rect(0,96,W,H-96,gradient(0,96,0,H,[[0,'#29203c'],[.15,'#413758'],[.7,'#242543'],[1,'#15182b']]));
    ctx.save(); clipRect(0,97,W,H-97);
    for (let i=-300;i<W+300;i+=33) {
      line(i,96,i-300,H,'#15162c88'); line(i,96,i+300,H,'#15162c99');
      line(i+1,96,i+301,H,'#8e79902b');
    }
    for (const side of [-1,1]) {
      glow(C+side*(compact?118:204),102,84,'#9860c850',1.8);
      glow(C+side*(compact?118:204),98,48,'#ec91515c',1.8);
    }
    // Marble dais and its three shallow steps.
    for (let j=0;j<3;j++) {
      const r=46+j*9;
      rect(C-r,97+6*j,r*2,7,'#241e3c');
      rect(C-r,97+6*j,r*2,4,'#75617b');
      rect(C-r,97+6*j,r*2,1,'#cfa977');
      rect(C-r,101+6*j,r*2,1,'#463856');
    }
    const left=margin, top=123, bottom=H-29, w=W-2*left, h=bottom-top;
    for (const [n,color] of [[7,ink],[6,'#936244'],[5,'#282444'],[2,'#c28b56'],[1,'#493149'],[0,'#262646']]) {
      rect(left-n,top-n,w+2*n,h+2*n,color);
    }
    for (const y of [top-4,bottom+3]) for(let x=C-10;x>left;x-=14) {
      for (const dir of [-1,1]) diamond(C+dir*(C-x),y,3,2,brass);
    }
    for (const x of [left-4,W-left+3]) for(let y=top+6;y<bottom;y+=11) diamond(x,y,2,3,brass);
    ctx.save(); clipRect(left,top,w,h);
    const dx=compact?18:22, dy=13;
    for (let j=-12;j<=12;j++) {
      for (let i=-8;i<=8;i++) {
        const x=C+(2*i+(abs(j)%2))*dx, y=mid+j*dy;
        const shade=abs(j)%2;
        diamond(x,y,dx+1,dy+1,shade?'#343764':'#232448');
        diamond(x,y,dx-1,dy-1,shade?'#3b3d6c':'#2c2d51');
        line(x-dx+2,y,x,y-dy+1,'#b1add32b');
        line(x,y+dy-1,x+dx-2,y,'#12143066');
        if ((i+j)%3===0) diamond(x,y,dx-5,dy-4,'#e4cbff14',true);
        if (shade) {
          diamond(x-dx,y,3,2,'#8f738a');
          dot(x-dx,y,'#ffce94');
        }
      }
    }
    for (const [offset,y,r,color] of [[-.27,.72,.28,'#00abb977'],[-.27,.14,.27,'#3059fb77'],[.3,.28,.25,'#fe467877'],[.17,.9,.28,'#9256f983'],[-.01,.22,.21,'#be58c862']]) {
      glow(C+w*offset,top+y*h,r*w,color,h/w*2.35);
    }
    // Engraved compass rose, laid into the tiles.
    const rx=compact?75:94, ry=compact?58:55;
    for (const [r,col] of [[1,'#f9b57580'],[.95,'#edc4865c'],[.8,'#fbd08d4a'],[.45,'#ffd6808f']]) oval(C,mid,rx*r,ry*r,col,true);
    for (let i=0;i<48;i++) {
      const a=i/48*TAU;
      const x=C+rx*.976*cos(a), y=mid+ry*.976*sin(a);
      if(i%3===0) diamond(x,y,2,1.5,'#e5af78aa');
      else dot(x,y,'#f2cb9799');
    }
    for (let i=0;i<16;i++) {
      const a=TAU*i/16, r=i%2?.57:(i%4?.84:1.04);
      const x=C+cos(a)*r*rx, y=mid+sin(a)*r*ry;
      const point=[C+cos(a-.25)*rx*.24,mid+sin(a-.25)*ry*.24];
      poly([C,mid,...point,x,y],'#f4af7370');
      poly([C,mid,C+cos(a+.25)*rx*.24,mid+sin(a+.25)*ry*.24,x,y],'#9c688660');
      line(...point,x,y,'#ffdf9794');
    }
    diamond(C,mid,18,12,'#422a55'); diamond(C,mid,16,10,'#ffc177ad',true);
    star(C,mid,7,'#ffce7abb');
    for (let i=0;i<700;i++) dot(left+random()*w,top+random()*h,'#fff6b711');
    ctx.restore();
    for (const dir of [-1,1]) for (const y of [top-3,bottom+3]) {
      const x=C+dir*(w/2+3);
      diamond(x,y,9,7,'#31213d'); diamond(x,y,8,6,brass,true); star(x,y,3,gold);
    }
    rect(C-37,H-38,74,40,'#1a112b');
    rect(C-35,H-38,70,40,bronze); rect(C-33,H-38,66,40,'#9b224d');
    rect(C-29,H-38,58,40,'#631941'); rect(C-28,H-38,56,40,'#e09753');
    rect(C-27,H-38,54,40,'#832048');
    for (let j=0;j<6;j++) {
      for (let i=-2;i<=2;i++) diamond(C+i*11,H-39+j*9,6,5,'#bc3556',true);
    }
    rect(C-34,H-38,68,1,gold); rect(C-28,H-36,56,1,brass);
    rect(0,H-8,W,8,gradient(0,H-8,0,H,[[0,'#11082100'],[1,'#110821aa']]));
    ctx.restore();
  }
  function pot(x,y,dir) {
    oval(x,y+1,19,5,'#100e24b3');
    ctx.save(); ctx.translate(x,y); ctx.scale(dir,1);
    for(let i=0;i<17;i++) {
      const a=i/16*Math.PI, w=15+random()*11, h=20+random()*22;
      const ex=cos(a)*w, ey=-13-sin(a)*h;
      const c=['#1b3842','#15615d','#17676b','#277970','#205362'][i%5];
      poly([0,-11,ex*.65-3,ey-1,ex,ey-4,ex*.78+3,ey+8],c);
      line(0,-12,ex,ey-4,i%2?'#3ea37d':'#25636e');
      if(i%3===0) line(ex,ey-4,ex*.6,ey-4,'#67b584');
    }
    for(let i=0;i<8;i++){
      const px=round(-13+random()*26), py=round(-18-random()*13);
      diamond(px,py,4,4,'#a72352'); rect(px-2,py-2,4,3,'#ea4566'); dot(px-1,py-2,'#ffb273');
    }
    poly([-12,-18,12,-18,10,-8,4,-3,6,0,-6,0,-4,-3,-10,-8],bronze);
    poly([-10,-17,9,-17,6,-8,0,-5,-8,-8],'#56334e');
    rect(-13,-19,26,3,brass); rect(-11,-19,17,1,cream);
    rect(-7,-3,14,2,gold); rect(-8,-1,16,2,bronze);
    for(let i=-1;i<=1;i++) line(i*5,-16,i*3,-7,brass);
    diamond(0,-11,4,5,gold); diamond(0,-11,2,3,'#179380');
    ctx.restore();
  }
  function table(x,y,key) {
    oval(x,y,22,6,'#0e0e22bb');
    rect(x-13,y-17,26,16,'#3a1839');
    for(let i=-12;i<=12;i+=6) {
      rect(x+i,y-17,4,16,'#8e2453'); rect(x+i+3,y-17,2,16,'#61173f');
      rect(x+i,y-2,4,1,brass);
    }
    oval(x,y-15,19,6,bronze); oval(x,y-17,19,6,'#f3bf98'); oval(x,y-17,17,5,'#bc8890');
    for (const dir of [-1,1]) {
      const sx=x+dir*11;
      rect(sx-2,y-19,5,1,cream); rect(sx,y-25,1,6,'#ffe9bd');
      rect(sx-2,y-26,5,4,'#dfcebc'); rect(sx-1,y-25,3,3,'#cc4367');
      rect(sx-2,y-26,5,1,pearl);
    }
    if (!key) {
      rect(x-2,y-31,5,14,'#136460'); rect(x-1,y-37,3,18,'#154b53');
      rect(x-1,y-36,3,2,brass); rect(x-2,y-26,5,5,gold); rect(x-2,y-29,1,10,'#7bd39a');
    }
  }
  function stanchion(x,y) {
    oval(x,y+1,7,3,'#100d23aa'); rect(x-5,y-2,11,3,bronze);
    rect(x-3,y-3,7,2,brass); rect(x-1,y-18,3,16,bronze); rect(x-1,y-18,1,15,gold);
    rect(x-3,y-14,7,2,gold); diamond(x+.5,y-19,5,5,bronze);
    rect(x-2,y-22,5,6,brass); rect(x-2,y-22,3,3,cream); dot(x+2,y-20,gold);
  }
  function rope(x,end,y) {
    const length=abs(end-x);
    for (let i=0;i<length;i++) {
      const yy=round(y-15+sin(Math.PI*i/length)*9);
      rect(x+i,yy,1,4,'#37102b'); rect(x+i,yy,1,2,'#a92245'); dot(x+i,yy,'#ed4d53');
    }
  }
  function foreground() {
    for(const dir of [-1,1]){
      const x=C+dir*46, end=C+dir*(C-8), count=compact?2:3;
      const step=abs(end-x)/count;
      for(let i=0;i<count;i++) {
        const a=round(x+dir*step*i), b=round(x+dir*step*(i+1));
        rope(min(a,b),max(a,b),H-2); stanchion(a,H-2);
      }
      stanchion(end,H-2);
      pot(dir===1?W-10:10,H+4,-dir);
    }
  }
  function setSize(w,h,keySpot) {
    W=w; H=h; C=W/2; compact=W<500; mid=round((123+H-29)/2);
    seed=92217;
    margin=compact?34:65;
    for(const el of [surface,room]) { el.width=W; el.height=H; }
    surface.style.aspectRatio=W+'/'+H;
    ctx=room.getContext('2d',{alpha:false});
    wall(); flooring();
    for(const side of [-1,1]) {
      const x=side<0?keySpot.x:W-keySpot.x;
      pot(x,113,side);
      table(x,keySpot.y,side<0);
    }
    // Fade the far edges into the proscenium.
    rect(0,0,W,H,gradient(0,0,W,0,[[0,'#0a081d83'],[.11,'#0a081d00'],[.89,'#0a081d00'],[1,'#0a081d83']]));
    base = document.createElement('canvas');
    base.width=W; base.height=H;
    ctx=base.getContext('2d'); foreground();
    ctx=surface.getContext('2d',{alpha:false}); ctx.imageSmoothingEnabled=false;
  }
  function jewel(x,y,size=1) {
    ctx.save(); ctx.translate(round(x),round(y)); ctx.scale(size,size);
    poly([-11,-3,-6,-10,6,-10,11,-3,0,11],ink);
    poly([-10,-3,-5,-9,5,-9,10,-3,0,10],'#47eacf');
    poly([-10,-3,-5,-9,-3,-3],'#b3ffed');
    poly([-5,-9,0,-9,-3,-3],'#ecfff7');
    poly([0,-9,5,-9,3,-3,-3,-3],'#a2fdf6');
    poly([5,-9,10,-3,3,-3],'#20b2b8');
    poly([-10,-3,-3,-3,0,10],'#1dacb2');
    poly([-3,-3,3,-3,0,10],'#57f5de');
    poly([3,-3,10,-3,0,10],'#08748e');
    rect(-9,-4,18,1,'#d7ffee');
    line(-5,-9,4,-9,pearl);
    star(-4,-6,2,'#ffffff');
    ctx.restore();
  }
  function pedestal(g) {
    const x=C, y=g.gem.y;
    oval(x,y+1,30,7,'#17132b93');
    rect(x-21,y-6,42,7,ink); rect(x-19,y-8,38,7,'#91605a');
    rect(x-18,y-6,36,2,brass); rect(x-16,y-20,32,14,'#3b2951');
    rect(x-12,y-18,24,10,'#291c3f');
    for (const dir of [-1,1]) {
      rect(x+dir*14-1,y-19,3,13,brass); rect(x+dir*14-1,y-19,1,12,cream);
      diamond(x+dir*8,y-13,2,3,bronze);
    }
    rect(x-20,y-25,40,6,shadow); rect(x-19,y-22,38,3,brass);
    rect(x-18,y-21,36,1,gold); rect(x-17,y-25,34,2,'#da4770');
    if (!g.stone) {
      const bob=reduced.matches?0:round(sin(t*2.7)*1.6);
      if(!g.unlocked) {
        arch(x,y-58,16,y-25,'#8cf8ff25');
        ctx.beginPath(); ctx.arc(x,y-42,16,Math.PI,TAU); ctx.strokeStyle='#a1f6fcab'; ctx.stroke();
        rect(x-16,y-42,1,17,'#b3cff5'); rect(x+15,y-42,1,17,'#84addb');
        rect(x-13,y-44,2,12,'#b9fffd59'); rect(x-12,y-48,2,3,'#d6fffc62');
        rect(x-3,y-15,7,6,gold); rect(x-2,y-18,5,4,gold); rect(x-1,y-17,3,2,deep);
        rect(x,y-13,1,3,deep);
      } else {
        star(x,y-13,4,'#83ffe2');
        oval(x,y,31,9,'#94ffdc',true);
      }
      glow(x,y-40,32,g.unlocked?'#41ffd880':'#4ae0ff5a');
      jewel(x,y-40+bob);
      star(x+10,y-47,2+round(sin(t*4)),'#d4fffc');
      if(g.unlocked) marker(x,y-61,'#a7fff5');
      if(g.lift>0) {
        rect(x-17,y-61,34,5,ink); rect(x-16,y-60,round(32*g.lift),3,'#8effdc');
      }
    } else {
      diamond(x,y-13,4,5,bronze,true);
    }
  }
  function keyIcon(x,y) {
    oval(x-4,y,5,5,ink); rect(x,y-2,12,5,ink); rect(x+6,y,6,6,ink);
    rect(x,y-1,11,3,gold); rect(x+8,y,3,5,brass); rect(x+5,y,2,4,brass);
    oval(x-4,y,4,4,gold); oval(x-4,y,2,2,shadow); rect(x-5,y-3,3,1,cream);
    rect(x,y-1,10,1,cream);
  }
  // The head and the costume are drawn separately so that a traded mask
  // keeps its plume and colors, while the thief keeps an ivory mantle.
  function feather(x,y,side,palette) {
    const [rim,shade,main,light,hi]=palette;
    ctx.save(); ctx.translate(x,y); ctx.scale(side,1);
    poly([0,2,0,-6,4,-12,12,-13,14,-10,9,-7,9,-4,3,0],ink);
    poly([1,1,1,-6,5,-11,12,-12,10,-8,6,-6,8,-5],main);
    line(1,-1,5,-9,light); line(5,-9,11,-11,light);
    rect(7,-10,3,2,hi); rect(6,-9,3,3,rim); rect(7,-8,2,1,hi);
    line(1,1,5,-6,shade); line(4,-4,8,-6,light);
    ctx.restore();
  }
  function head(actor,guard) {
    const role=actor.role, p=colors[role], h=hair[actor.hair || 0];
    const isPlayer=actor.player, style=actor.style || 0;
    // Hair, nape and ear shadows.
    rect(-7,-7,15,12,ink); rect(-9,-5,19,9,ink);
    rect(-5,-9,11,3,ink);
    rect(-7,-6,14,10,h[1]); rect(-4,-8,10,4,h[2]);
    rect(-8,-4,2,8,h[0]); rect(6,-5,3,8,h[1]);
    if (style===1) {
      rect(-6,-12,10,5,ink); rect(-7,-11,12,4,h[1]); rect(-5,-12,7,2,h[2]); rect(-4,-12,4,1,h[3]);
      rect(-6,-9,11,1,brass); rect(5,-4,4,12,h[1]); rect(7,-2,2,10,h[2]); rect(-8,2,3,6,h[1]);
      rect(-8,6,4,2,h[2]);
    } else if (style===2) {
      rect(-9,-6,4,7,h[1]); rect(-8,-7,5,2,h[2]); rect(-3,-8,3,2,h[3]);
      rect(6,-5,4,6,h[2]); rect(7,3,2,4,h[1]);
    } else {
      rect(-8,-5,6,3,h[2]); rect(-7,-6,6,2,h[2]); rect(-6,-6,4,1,h[3]);
      rect(1,-7,5,2,h[2]); rect(3,-7,2,1,h[3]); rect(5,-5,3,2,h[2]);
      rect(-9,-4,4,2,h[1]);
    }
    if (isPlayer) {
      rect(-6,-8,5,2,'#48608c'); line(-5,-8,-2,-10,'#9ccfe4');
      rect(-4,-9,6,2,'#283558'); rect(-8,-6,3,2,'#76a3c2');
    }
    if (role==='Peacock') feather(5,-3,1,p);
    if (role==='Rose') {
      feather(-6,-3,-1,p);
      diamond(-7,-4,5,4,p[1]); rect(-10,-6,6,4,p[3]);
      rect(-8,-5,3,2,p[1]); dot(-8,-5,p[4]);
    }
    if (role==='Ivory') {
      // Swept white wings flank the thief's mask.
      for (const dir of [-1,1]) {
        line(dir*7,-2,dir*12,-8,p[3]); line(dir*7,-1,dir*12,-5,p[2]);
        line(dir*8,-3,dir*10,-8,pearl);
      }
    }
    if (role==='Valet') {
      rect(-7,-11,14,6,ink); rect(-6,-11,12,1,brass); rect(-6,-10,12,4,'#38314a');
      rect(-7,-7,14,2,gold); rect(-9,-5,18,2,ink); rect(-9,-5,15,1,brass);
      diamond(0,-7,3,3,gold); dot(0,-7,deep);
    }
    if (guard) {
      rect(-7,-11,15,8,ink); rect(-6,-11,13,5,'#3a2846'); rect(-5,-10,3,4,'#674259');
      rect(-7,-12,15,2,'#942741'); rect(-7,-7,15,2,'#e84351');
      rect(-10,-5,21,2,ink); rect(-8,-4,13,1,'#bc8b62');
      diamond(0,-7,3,4,gold); dot(0,-7,shadow);
      rect(-3,-13,6,2,'#a1364b');
    }
    const skin=[['#b0604c','#efac79','#ffdb9a'],['#773c44','#b36950','#e09d69'],['#8e4a4b','#de8266','#ffb18a']][actor.skin || 0];
    rect(-5,0,11,7,ink); rect(-3,6,7,2,ink);
    rect(-5,0,11,5,skin[0]); rect(-3,3,7,4,skin[1]); rect(-2,4,5,2,skin[2]);
    rect(0,5,2,1,actor.style===1?'#96284c':skin[0]);
    if (!guard) {
      rect(-8,2,2,3,skin[1]); rect(7,2,2,3,skin[1]);
      dot(-8,5,cream); dot(8,5,cream);
    }
    // Angular domino mask with black eye slits and metallic edges.
    const edge=guard?'#ff8b67':role==='Ivory'?'#ffffff':p[4];
    const mask=guard?'#302036':role==='Ivory'?'#c5edfa':p[2];
    rect(-8,-2,17,5,ink); rect(-6,2,13,2,ink);
    rect(-8,-2,17,3,mask); rect(-6,0,13,3,mask);
    for (const dir of [-1,1]) {
      line(2*dir,-2,9*dir,-3,edge); line(dir*7,0,dir*10,-3,mask);
      line(dir*3,-1,dir*7,-1,edge);
      line(dir*2,0,dir*6,-1,ink); line(dir*3,1,dir*6,0,ink);
      rect(dir===1?3:-5,0,3,2,ink); dot(4*dir,0,guard?'#ff5a51':pearl);
      dot(5*dir,2,edge);
    }
    rect(0,-2,1,5,guard?brass:edge);
    diamond(.5,-3,2,2.7,gold); dot(0,-3,cream);
    if (guard) {
      rect(-6,3,13,3,'#2a192f'); rect(-4,6,9,2,ink); rect(-1,4,3,1,'#844151');
    }
  }
  function body(actor,pose,step) {
    const p=colors[actor.player?'Ivory':actor.role];
    const [rim,shade,main,light,hi]=p;
    const accent=colors[actor.role][3];
    const gown=actor.style===1 || actor.style===2;
    const guard=actor.role==='Guard';
    const tux=actor.role==='Valet' || guard;
    for (const side of [-1,1]) {
      const shoe=round(side*4+step*2);
      rect(shoe-2,-9,4,8,ink); rect(shoe-1,-9,1,6,tux?'#51405b':shade);
      rect(shoe-2,-3+(step*side>0?-1:0),5,3,ink);
      rect(shoe-1,-2+(step*side>0?-1:0),3,1,gown?gold:'#80758c');
    }
    if (gown) {
      const r=actor.style===1?13:11;
      poly([-5,-17,5,-17,r+1,-6,r,-3,5,0,-5,0,-r,-3,-r-1,-6],ink);
      poly([-5,-16,5,-16,r,-5,6,-2,-6,-2,-r,-5],rim);
      for (let i=-2;i<=2;i++) {
        const x=i*(r-2)/2;
        poly([i*2-1,-15,i*2+2,-15,x+2,-4-abs(i),x,-3-abs(i),x-3,-4-abs(i)],i%2===0?main:shade);
        line(i*2,-12,x,-6-abs(i),i%2===0?light:main);
        rect(x-1,-4-abs(i),3,1,i%2?brass:gold);
      }
      line(-7,-9,-1,-6,hi); line(0,-6,7,-9,light);
      rect(-4,-14,9,2,brass); rect(-3,-14,6,1,gold);
    } else {
      const cape=tux?'#392c48':main;
      poly([-7,-18,7,-18,10,-4,3,-7,0,-10,-4,-6,-11,-4],ink);
      poly([-7,-18,6,-18,8,-6,4,-8,0,-12,-5,-8,-9,-6],cape);
      line(-5,-16,-9,-6,tux?brass:light); line(5,-17,8,-6,tux?bronze:shade);
      rect(-6,-18,13,11,ink); rect(-5,-17,11,9,tux?'#37334c':shade);
      rect(-4,-17,6,8,tux?'#52405b':main);
      rect(-5,-9,11,2,rim);
      if (actor.player) {
        rect(-6,-14,13,7,'#273356'); line(5,-16,-4,-8,accent); line(4,-16,-5,-8,gold);
        line(-6,-14,-8,-7,'#e8ffff'); line(6,-14,8,-7,'#96ccdf');
      }
      rect(-5,-9,11,1,brass); rect(-1,-10,3,3,gold); dot(0,-9,rim);
      if (guard) {
        rect(-6,-15,13,2,'#94243a'); line(5,-17,-4,-8,brass);
        for (let i=-1;i<2;i++) dot(-3,-13+2*i,gold);
      }
    }
    rect(-6,-19,13,5,ink); rect(-5,-18,11,4,tux?'#514059':main);
    poly([-5,-18,5,-18,0,-11],pearl); line(-4,-17,0,-13,gold);
    rect(-3,-17,7,2,shade); rect(-1,-16,3,2,accent);
    for(const dir of [-1,1]) {
      const lifted=pose || (dir===1 && actor.role==='Valet');
      const elbow=lifted?-16:-11+round(step*dir);
      const hand=lifted?-20:elbow+2;
      const sleeve=tux?'#3f3049':main;
      line(dir*6,-17,dir*10,elbow,ink);
      rect(dir===1?6:-10,min(-17,elbow),5,abs(elbow+17)+3,ink);
      rect(dir===1?6:-9,min(-16,elbow),4,abs(elbow+16)+2,sleeve);
      rect(dir===1?6:-10,-18,5,3,guard?brass:light);
      rect(dir===1?7:-9,-18,3,1,guard?gold:hi);
      if (lifted) rect(dir===1?9:-13,-19,5,5,sleeve);
      const hx=dir*(lifted?13:9);
      rect(hx-2,hand-1,5,4,ink); rect(hx-1,hand-1,3,3,guard?brass:pearl);
      if (!pose && actor.role==='Valet' && dir===1 && !actor.player) {
        rect(hx-4,hand-3,12,2,bronze); rect(hx-4,hand-3,12,1,cream);
        rect(hx+4,hand-7,1,4,gold); rect(hx+2,hand-10,5,4,'#e0e8e7');
        rect(hx+3,hand-9,3,3,'#d74467');
      }
      if(guard && dir===1) {
        rect(hx-3,hand,7,8,ink); rect(hx-2,hand+1,5,6,brass);
        rect(hx-1,hand+2,3,4,cream); glow(hx,hand+4,13,'#ff98486b');
      }
    }
  }
  function person(a,at,active,small=false) {
    const guard=a.role==='Guard';
    const moving=a.moving;
    const dance=a.dance>0;
    const step=reduced.matches?0:sin(at*(moving?12:4.15)+a.index*2);
    const bob=reduced.matches?0:round((moving?abs(step)*2:step*.6)+(dance?sin(a.dance*7)*2:0));
    const direction=a.facing || 1;
    const raising=dance || (!guard && !a.player && a.role!=='Valet' && step>.65);
    ctx.save();
    ctx.translate(round(a.x),round(a.y));
    if(!small) {
      oval(1,0,13,4,'#100e2494'); oval(0,0,9,2,'#0c0a2099');
      if (a.player || active) {
        const col=a.player?'#fff5b0':'#ffce69';
        oval(0,0,16,6,'#1b132caa',true); oval(0,-1,16,6,col,true);
        if (a.player) {
          rect(-20,-2,5,2,gold); rect(16,-2,5,2,gold);
          rect(-2,5,5,1,cream);
        }
      }
    }
    if(dance && !reduced.matches) {
      const arc=sin(a.dance*7);
      ctx.translate(round(arc*2),0);
      if(a.gesture==='Spin') ctx.scale(arc<0?-1:1,1);
    }
    ctx.scale(direction,1);
    ctx.translate(0,-bob+(a.gesture==='Bow' && dance ? 3 : 0));
    body(a,raising,step);
    ctx.translate(0,-24);
    head(a,guard);
    ctx.restore();
  }
  function drawPortrait(p) {
    const old=ctx;
    ctx=portrait.getContext('2d');
    ctx.clearRect(0,0,34,32);
    ctx.save(); ctx.translate(17,19);
    rect(-11,10,22,5,colors[p.role][2]);
    rect(-9,8,18,3,colors[p.role][3]);
    rect(-4,8,8,5,pearl); diamond(0,10,3,3,gold);
    head(p,false);
    ctx.restore(); ctx=old;
  }
  function marker(x,y,color) {
    for(let i=0;i<5;i++){
      rect(x-6+i,y+i,13-i*2,3,ink);
      rect(x-5+i,y+i,11-i*2,2,color);
    }
    rect(x-4,y,9,1,pearl);
  }
  const glyphs={
    Y:['101','101','010','010','010'], O:['111','101','101','101','111'], U:['101','101','101','101','111'],
    E:['111','100','110','100','111'], X:['101','101','010','101','101'], I:['111','010','010','010','111'], T:['111','010','010','010','010'],
    K:['101','101','110','101','101'], '!':['1','1','1','0','1']
  };
  function label(x,y,word,color) {
    const w=4*word.length-1;
    x=round(x-w/2); y=round(y);
    rect(x-3,y-2,w+6,9,'#100d22dc');
    for (const letter of word) {
      glyphs[letter].forEach((row,j)=>{
        for(let i=0;i<row.length;i++) if(row[i]==='1') dot(x+i,y+j,color);
      }); x+=4;
    }
  }
  function cone(guard) {
    const {x,y,angle,spread,range,watching}=guard;
    const gradient=ctx.createRadialGradient(x,y,5,x,y,range);
    gradient.addColorStop(0,watching?'#ff5346b0':'#ffad6069');
    gradient.addColorStop(.82,watching?'#ff433b70':'#ff805338');
    gradient.addColorStop(1,watching?'#ff6c5155':'#ff81532c');
    ctx.save(); clipRect(14,101,W-28,H-110);
    ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,range,angle-spread,angle+spread); ctx.closePath();
    ctx.fillStyle=gradient; ctx.fill(); ctx.strokeStyle=watching?'#ff8b69':'#ffa464a8';
    ctx.lineWidth=1; ctx.stroke();
    ctx.restore();
  }
  function draw(g,clock) {
    t=reduced.matches?0:clock;
    ctx.drawImage(room,0,0);
    const pulse=max(0,1-abs(g.beat-.5)*5);
    const key=g.keySpot;
    if (!g.key && !g.unlocked) {
      const bounce=round(sin(t*3)*2);
      glow(key.x,key.y-29,19,'#ffbc4596');
      keyIcon(key.x,key.y-31+bounce);
      if (g.p.role==='Valet') marker(key.x,key.y-46,gold);
    }
    if(g.stone) {
      glow(C,H-14,42,'#55ffe082',.62);
      for(const d of [-1,1]) line(C+d*24,H-33,C+d*24,H,'#acffee');
      marker(C,H-24+round(sin(t*4)), '#85ffdf');
    }
    label(C,H-10,'EXIT',g.stone?'#8cffdd':cream);
    if (!reduced.matches) {
      for(let i=0;i<38;i++) {
        const px=margin+(i*137)%(W-2*margin), py=123+(i*73)%(H-165);
        if(sin(t*2.2+i*3.71)>.9) star(px,py,1+round(pulse),'#ffe9a8b8');
      }
      glow(C,mid,95,'#ffc471'+(15+round(pulse*24)).toString(16).padStart(2,'0'),.6);
      for (const dir of [-1,1]) {
        const x=C+dir*(W*.19+sin(t*.75)*32);
        const y=mid+dir*cos(t*.85)*43;
        glow(x,y,73,dir<0?'#37f3ed33':'#ff58952f',.68);
        glow(C+dir*(compact?115:154),30,36,'#ffbb44'+(40+round(10*sin(t*4))).toString(16));
      }
    }
    for (const guard of g.guards) cone(guard);
    pedestal(g);
    if (g.target) {
      const {x,y}=g.target;
      for(let a=1;a<distTo(g.p,g.target)/9;a++){
        const f=a*9/distTo(g.p,g.target);
        dot(g.p.x+(x-g.p.x)*f,g.p.y+(y-g.p.y)*f,cream);
      }
      diamond(x,y,7,4,cream,true); star(x,y,2,cream);
    }
    for (const actor of [...g.guests,...g.guards,g.p].sort((a,b)=>a.y-b.y)) {
      const x=round(actor.x), y=round(actor.y);
      const hovering=actor===g.hover || actor===g.follow;
      const active=actor===g.partner;
      if (actor.player) {
        glow(x,y-16,26,g.cover>0?'#54ffdf9a':'#ffe6b55e');
        if(g.cover>0) {
          oval(x,y,19,8,'#9dffdc',true);
          for(let i=0;i<5;i++){
            const a=t*3+i*1.257;
            star(x+18*cos(a),y-13+i*3+sin(a)*6,2,'#97ffea');
          }
        }
      }
      if(active || hovering) {
        glow(x,y-15,26,g.onBeat?'#ffc14080':'#ffffd728');
        if(g.onBeat) oval(x,y-1,18,7,'#fffa8a',true);
      }
      person(actor,t,active || hovering);
      if (actor.role==='Guard') {
        if (actor.watching) {
          rect(x-3,y-46,7,10,'#771c40'); rect(x-1,y-45,3,5,cream); rect(x-1,y-39,3,2,cream);
        }
      } else if (!actor.player) {
        if (actor.trust) {
          diamond(x+10,y-31,5,5,ink); star(x+10,y-31,3,gold);
        }
        if (active || hovering) {
          const noteY=y-42+round(sin(t*4));
          rect(x-4,noteY-3,9,10,'#22132bbd');
          const color=g.onBeat?gold:pearl;
          rect(x+1,noteY-2,1,7,color); rect(x+1,noteY-2,3,2,color);
          rect(x-2,noteY+3,3,2,color);
        }
      }
    }
    const x=round(g.p.x), y=round(g.p.y), arrowY=y-45+round(sin(t*3)*1.2);
    if (g.stone) jewel(x,arrowY-2,.66);
    else {
      marker(x,arrowY,g.seen?'#ff8a71':g.cover>0?'#74ffe5':gold);
      if(!g.started) label(x,arrowY-9,'YOU',cream);
    }
    if(g.queued && g.partner) {
      const a=g.partner;
      for(let i=0;i<5;i++){
        const f=(i+1)/6;
        dot(x+(a.x-x)*f,y-9+(a.y-y)*f,'#9affde');
      }
    }
    for(const f of g.fx) {
      ctx.globalAlpha=min(1,f.life*2);
      if(f.big) star(f.x,f.y,2,f.color);
      else rect(f.x,f.y,2,2,f.color);
    }
    ctx.globalAlpha=1;
    ctx.drawImage(base,0,0);
    if(g.seen) {
      const n=round((g.risk/100)*26);
      rect(x-14,y+5,28,4,ink); rect(x-13,y+6,n,2,'#ff795c');
      ctx.strokeStyle='#ff594fbb'; ctx.lineWidth=3; ctx.strokeRect(0,0,W,H); ctx.lineWidth=1;
    }
  }
  const distTo=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  return { setSize, draw, drawPortrait };
})();

/* The museum and its machinery are drawn at their native pixel resolutions. */
const Art = (() => {
  'use strict';
  const base = document.createElement('canvas');
  base.width = 432; base.height = 216;
  let c, seed, theme;
  const gold = '#f9c165', light = '#ffedac', brown = '#895134', ink = '#0a0d21', aqua = '#60f2f0';
  const themes = [
    {wall:'#262c50', panel:'#1e2240', trim:'#485079', sky:['#1b2253','#485cb0','#dfa0a2'], city:['#4c468a','#252958','#161c3d'], velvet:['#3c1639','#732342','#ac3852','#e96364'], gem:'#60eeff'},
    {wall:'#153b42', panel:'#162f3c', trim:'#35636a', sky:['#123a51','#3e938b','#f4bd86'], city:['#406e79','#1e4858','#142c41'], velvet:['#371d35','#69243c','#ab4b39','#e89455'], gem:'#ff8355'},
    {wall:'#352441', panel:'#251c36', trim:'#654367', sky:['#361e54','#914477','#f89e76'], city:['#813f69','#482957','#221938'], velvet:['#191837','#323663','#5059a3','#9985dd'], gem:'#f9a2ff'}
  ];
  const X = col => 24 + 48 * col;
  const Y = row => 91 + 104 * row;
  const rand = n => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) % n);
  function use(cv){c=cv.getContext('2d');c.imageSmoothingEnabled=false}
  function p(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function frame(x,y,w,h,col){p(x,y,w,1,col);p(x,y+h-1,w,1,col);p(x,y,1,h,col);p(x+w-1,y,1,h,col)}
  function gradient(x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x,y+h);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));p(x,y,w,h,g)
  }
  function glow(x,y,r,color,strength=.5){
    c.save();c.globalAlpha=strength;c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#00000000');
    p(x-r,y-r,2*r,2*r,g);c.restore();
  }
  function oval(x,y,rx,ry,col){
    for(let i=-ry;i<=ry;i++){
      const n = Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));
      p(x-n,y+i,n*2+1,1,col);
    }
  }
  function line(x,y,xx,yy,col,w=1){
    const n=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);
    for(let i=0;i<=n;i++)p(x+(xx-x)*i/n,y+(yy-y)*i/n,w,w,col)
  }
  function star(x,y,col,size=2){
    p(x-size,y,size*2+1,1,col);p(x,y-size,1,size*2+1,col);p(x,y,1,1,'#ffffe4')
  }
  function diamond(x,y,r,col){
    for(let i=-r;i<=r;i++){const w=r-Math.abs(i);p(x-w,y+i,2*w+1,1,col)}
  }
  const glyphs = {
    A:['01110','11011','11011','11111','11011','11011','11011'],
    B:['11110','11011','11011','11110','11011','11011','11110'],
    '$':['00100','01111','10100','01110','00101','11110','00100'],
    2:['01110','10001','00001','00010','00100','01000','11111'],
    5:['11111','10000','11110','00001','00001','10001','01110']
  };
  function type(text,x,y,col,scale=1){
    for(const ch of text){
      glyphs[ch].forEach((row,i)=>[...row].forEach((v,j)=>{if(v==='1')p(x+j*scale,y+i*scale,scale,scale,col)}));
      x+=6*scale;
    }
  }
  function city(x,y,w,h,moon){
    const {sky,city}=theme;
    gradient(x,y,w,h,sky);
    for(let i=0;i<80;i++){
      const u=x+rand(w),v=y+rand(Math.floor(h*.55));
      if(i%18===0)star(u,v,'#c6ebff',1);else p(u,v,1,1,['#daeeff','#909ae5','#a799d9'][rand(3)])
    }
    if(moon){
      const mx=x+Math.round(w*.39),my=y+24;
      glow(mx,my,35,'#ffd7a3',.42);oval(mx,my,14,14,'#f5c990');oval(mx,my-1,13,13,'#fff6ca');
      p(mx-9,my-3,3,2,'#f9e5b7');p(mx-7,my-5,3,2,'#f9e5b7');p(mx+5,my+5,4,1,'#fae3b2');
    }
    for(let i=0;i<14;i++){
      const u=x+rand(w-15),v=y+10+rand(31);
      p(u,v,rand(24)+5,1,'#f3d9dd66');p(u+3,v-1,rand(12)+4,1,'#e1c5e544')
    }
    for(let layer=0;layer<3;layer++){
      const col=city[layer],floor=y+h;
      let u=x;
      while(u<x+w){
        const bw=rand(11)+6,ht=rand(19)+31-layer*9,v=floor-ht;
        p(u,v,bw,ht,col);
        if(rand(4)===1){
          const mid=u+Math.floor(bw/2);
          for(let k=0;k<8;k++)p(mid-Math.floor(k*.55),v-8+k,1+2*Math.floor(k*.55),1,col);
          p(mid,v-13,1,6,col);p(mid,v-14,1,1,gold)
        }else{p(u+2,v-rand(6),3,6,col);p(u-1,v+2,bw+2,1,col)}
        for(let a=2;a<bw-2;a+=4)for(let b=3;b<ht-3;b+=5)if(rand(4)===1)p(u+a,v+b,2,2,rand(3)?'#f9bd7a':'#ffe6a3');
        u+=bw;
      }
    }
    // A distant cupola, framed by the tall window.
    const bx=x+Math.floor(w*.74),by=y+h-37;
    p(bx-9,by,19,37,city[1]);oval(bx,by,8,10,city[1]);p(bx,by-17,1,10,city[1]);
    p(bx-2,by-12,5,4,city[1]);p(bx,by-17,1,1,gold);
    p(bx-10,by,21,2,city[2]);p(bx-9,by+9,19,2,city[2]);
    for(let i=-6;i<8;i+=4)p(bx+i,by+3,2,4,'#edb981')
  }
  function arch(x,y,w,h,moon=false){
    c.save();c.beginPath();
    for(let i=0;i<w;i++){
      const half=w*.5,cut=Math.round(Math.min(w*.5,h*.38)*(1-Math.sqrt(Math.max(0,1-((i-half)/half)**2))));
      c.rect(x+i,y+cut,1,h-cut)
    }
    c.clip();city(x,y,w,h,moon);
    // Leaded panes behind the balustrade.
    for(let a=x+23;a<x+w-5;a+=24){
      if(moon&&Math.abs(a-x-w*.39)<16)continue;
      p(a-1,y,3,h,'#131938');p(a-1,y,1,h,'#6d72a8');
    }
    for(const a of [y+(moon?6:20),y+48,y+68]){
      p(x,a,w,2,'#171b3d');p(x,a,w,1,'#7375a4')
    }
    c.restore();
    for(let i=0;i<=w;i++){
      const half=w*.5,cut=Math.round(Math.min(w*.5,h*.38)*(1-Math.sqrt(Math.max(0,1-((i-half)/half)**2))));
      p(x+i,y+cut-4,1,5,ink);p(x+i,y+cut-5,1,1,'#99724e');p(x+i,y+cut,1,1,'#666595')
    }
    p(x,y+h-16,w,2,'#14152c');p(x,y+h-17,w,1,'#b99368');
    for(let a=x+4;a<x+w;a+=9){
      p(a,y+h-14,2,13,'#151931');p(a-1,y+h-12,4,3,'#151931');p(a-1,y+h-6,4,4,'#151931');
      p(a-1,y+h-12,2,1,'#71565e')
    }
  }
  function curtain(x,y,h,dir){
    const v=theme.velvet;
    for(let n=0;n<h;n++){
      const count=Math.floor(10+30*(1-Math.min(1,n/48))**2+Math.max(0,(n-47)/3));
      for(let j=0;j<count;j++){
        const d=Math.floor(j/count*32+Math.sin(n/18)*1.5)%8;
        p(x+j*dir,y+n,1,1,v[d<1?0:d<4?1:d<7?2:3])
      }
      p(x+count*dir,y+n,1,1,n<48?'#e59255':'#993a47');
    }
    p(x+(dir<0?-11:0),y+46,12,4,brown);p(x+(dir<0?-11:0),y+46,12,2,gold);
    p(x+dir*11,y+49,1,8,gold);p(x+dir*11-1,y+55,3,4,'#e2a04e');
  }
  function column(x,y,h){
    p(x-8,y,17,h,'#101327');p(x-5,y+5,11,h-11,'#30304c');
    for(let i=-4;i<=4;i+=3){p(x+i,y+7,2,h-17,'#535371');p(x+i,y+8,1,h-18,'#72718a')}
    p(x+4,y+7,2,h-13,'#181d35');
    for(const v of [y,y+h-11]){
      p(x-8,v,17,10,'#191a32');p(x-7,v+1,15,7,'#675354');p(x-6,v+2,13,5,'#433547');p(x-8,v+8,17,1,'#9b694c');
      p(x-9,v,19,1,'#d7a563');p(x-8,v+1,16,1,'#7c554a');diamond(x,v+4,2,'#bb8655')
    }
  }
  function sconce(x,y){
    glow(x,y,31,'#ff994a',.41);glow(x,y,14,'#ffa64c',.4);
    p(x-1,y+3,3,10,brown);diamond(x,y+11,2,gold);
    p(x-4,y+4,9,2,brown);p(x-3,y+3,7,1,gold);
    p(x-2,y-5,5,8,'#ffc056');p(x-1,y-7,3,10,'#fff4ad');
    p(x-3,y-6,7,1,brown);p(x,y-9,1,3,gold);glow(x,y,8,'#ffe19f',.55)
  }
  function clock(x,y){
    // The gallery's regulator has just struck twelve.
    p(x-10,y,21,31,ink);frame(x-9,y,19,30,'#ae7047');
    p(x-7,y,15,28,'#432939');p(x,y,1,25,gold);
    oval(x,y+21,4,4,'#91513b');oval(x,y+20,3,3,gold);p(x-1,y+18,2,1,light);
    oval(x,y,14,14,ink);oval(x,y,13,13,'#af784d');oval(x,y,12,12,'#e5af62');
    oval(x,y,11,11,'#4e3541');oval(x,y,10,10,'#edc789');
    for(let h=0;h<12;h++){
      const a=h/6*Math.PI;
      p(x+Math.cos(a)*8,y+Math.sin(a)*8,1,1,'#5d3136')
    }
    p(x,y-7,1,8,ink);line(x,y,x-1,y-5,ink);diamond(x,y,1,'#933334');
    diamond(x,y-14,3,brown);diamond(x,y-14,1,light)
  }
  function decorativeWall(y){
    gradient(0,y,432,88,[theme.panel,theme.wall,theme.panel]);
    for(let x=0;x<432;x+=8){
      p(x,y,1,86,'#13163433');
      for(let k=0;k<9;k+=2)diamond(x+((k%4)?4:0),y+k*5,1,'#8883ab23')
    }
    for(let x=0;x<432;x+=48){
      frame(x+2,y+5,44,74,'#141934');frame(x+4,y+7,40,70,theme.trim);
      frame(x+5,y+8,38,68,'#23203a');
      diamond(x+24,y+12,3,theme.trim);diamond(x+24,y+12,1,'#9b754f');
    }
    p(0,y+65,432,3,'#0e1228');p(0,y+65,432,1,'#b18159');
    p(0,y+68,432,18,'#14172c');
    for(let x=0;x<432;x+=16){frame(x+1,y+68,14,13,'#40334a');frame(x+3,y+70,10,9,'#292940')}
    p(0,y+82,432,2,'#674b4b')
  }
  function cornice(y){
    p(0,y,432,6,'#0e1223');p(0,y+3,432,1,'#75564f');p(0,y+4,432,1,'#b6865d');
    for(let i=3;i<432;i+=7)p(i,y+1,3,2,'#40405c')
  }
  function carpet(row){
    const y=Y(row),v=theme.velvet;
    gradient(0,y-6,432,12,['#17152a','#48425b','#2d2b45']);
    for(let i=0;i<450;i+=24){line(i,y-6,i-5,y+6,'#181c34');p(i,y-4,16,1,'#b18c7040')}
    p(0,y-3,432,8,v[0]);p(0,y-2,432,5,v[1]);p(0,y-2,432,1,v[2]);
    p(0,y+3,432,1,'#d3965e');p(0,y+4,432,1,'#573539');
    for(let i=0;i<432;i+=8)p(i,y+1,3,1,v[2]);
    p(0,y+6,432,9,'#0e1326');p(0,y+6,432,1,'#80564b');p(0,y+7,432,1,'#483145');
    for(let i=0;i<432;i+=12)p(i,y+9,8,2,'#2c253b');
    for(let i=0;i<9;i++){
      const x=X(i);
      p(x-6,y+5,13,7,'#0d1328');p(x-4,y+6,9,5,'#805443');
      diamond(x,y+8,4,ink);diamond(x,y+8,2,'#d6a270');p(x,y+8,1,1,light)
    }
  }
  function painting(x,y,w,h,k){
    const a=x-Math.floor(w/2);
    p(a-5,y-3,w+12,h+11,ink);frame(a-5,y-5,w+10,h+10,'#92543f');frame(a-4,y-4,w+8,h+8,'#fac575');
    frame(a-3,y-3,w+6,h+6,'#6f4143');frame(a-2,y-2,w+4,h+4,'#bc7a46');frame(a-1,y-1,w+2,h+2,'#151329');
    for(const dx of [a-3,a+w+2])for(const dy of [y-3,y+h+2]){diamond(dx,dy,2,'#8a5336');diamond(dx,dy,1,'#ffd876')}
    diamond(x,y-6,4,brown);diamond(x,y-6,2,gold);
    c.save();c.beginPath();c.rect(a,y,w,h);c.clip();
    if(k===0){
      gradient(a,y,w,h,['#4a4072','#e36b64','#ffbd64','#705577']);
      oval(x+7,y+Math.round(h*.37),5,5,'#ffda88');
      for(let n=0;n<3;n++)for(let j=0;j<w;j++){
        const ht=Math.floor(h*(.5-n*.13+Math.sin(j/7+n)*.14)+rand(3));
        p(a+j,y+h-ht,1,ht,['#7d4567','#482f55','#1c213b'][n])
      }
      for(const q of [-1,1]){
        const b=x+q*Math.floor(.36*w);
        for(let i=0;i<7;i++)p(b-i,y+h-23+i*3,2*i+1,5,'#171c36')
      }
    }else{
      gradient(a,y,w,h,['#372949','#84404a','#44233c']);
      const yy=y+Math.round(h*.42);
      oval(x,yy+17,10,12,ink);oval(x-2,yy-3,7,9,'#241a2c');p(x-3,yy-5,7,9,'#d88b5d');
      p(x+3,yy-2,3,2,'#f0ab67');p(x+1,yy-3,2,1,'#301728');p(x-5,yy-8,6,6,'#422036');
      p(x-2,yy+4,5,3,'#ffe4a1');line(x-4,yy+5,x+4,yy+12,'#ac8150',2);
    }
    c.restore();p(x-5,y+h+7,11,3,'#986447');p(x-4,y+h+7,9,1,'#dbac66')
  }
  function fern(x,y){
    for(let d=-1;d<=1;d+=2)for(let j=0;j<5;j++){
      const ht=14+rand(23),r=6+rand(11);
      for(let i=0;i<r;i++){
        const f=i/r,yy=y-7-Math.round(Math.sin(f*2.35)*ht*.68)-j;
        p(x+d*i,yy,2,1+i%3,'#27645d');p(x+d*i,yy-1,1,2,j%2?'#4c9d77':'#387961');
        if(i>r/4)p(x+d*i,yy+2,2,4,'#154045')
      }
    }
    p(x-6,y-10,13,10,'#41283a');p(x-4,y-9,8,9,'#9e5942');p(x-4,y-9,3,8,'#d4824e');
    p(x-7,y-12,15,3,'#9d6349');p(x-7,y-12,15,1,gold);p(x-6,y-2,13,2,brown)
  }
  function pedestal(x,y){
    p(x-10,y-4,21,4,'#282337');p(x-7,y-20,15,17,'#68607b');
    p(x-6,y-20,4,17,'#b5a9a4');p(x-1,y-20,3,17,'#9890a1');p(x+4,y-20,2,17,'#463c59');
    p(x-10,y-21,21,3,'#b1a597');p(x-10,y-21,21,1,'#ffdd9c');p(x-9,y-4,19,2,'#aa8b73');
    p(x-4,y-14,9,5,'#58434b');p(x-3,y-13,7,3,'#d19e62')
  }
  function bust(x,y){
    pedestal(x,y);
    oval(x,y-26,9,4,'#8b7e91');p(x-5,y-25,10,5,'#625772');p(x-3,y-34,6,10,'#a99796');
    oval(x-1,y-36,6,8,'#bcaeaa');p(x-7,y-37,3,5,'#ead2ad');p(x-8,y-35,3,2,'#fad69e');
    p(x-6,y-37,2,1,'#56445b');p(x+2,y-41,4,8,'#665c78');
    for(let i=0;i<8;i++){const q=x-6+rand(13),w=y-40-rand(5);oval(q,w,2,2,'#948797');p(q-1,w-2,2,1,'#dfc8a9')}
    line(x-7,y-28,x-1,y-23,'#d8c6b0',2);line(x+6,y-28,x-1,y-23,'#5d5871',2)
  }
  function wallTile(x,y){
    p(x-22,y-86,45,91,'#101229');
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      const left=x-21+j*14;
      p(left,y-84+i*8,13,7,i%2?'#302e49':'#272941');p(left,y-84+i*8,12,1,'#423c56')
    }
    column(x-17,y-85,85);column(x+17,y-85,85);sconce(x,y-40)
  }
  function lift(x){
    // Gilt guide rails run between both landings.
    p(x-16,15,33,180,'#0c1428bf');
    for(const d of [-1,1]){
      const u=x+15*d;
      p(u-2,18,4,178,'#151327');p(u-1,18,2,177,'#9a6548');p(u-1,18,1,177,'#e8ac63');
      p(x+9*d,19,1,176,'#856855');
      for(let j=0;j<11;j++)p(u-2,22+j*16,4,2,brown)
    }
    p(x-17,10,35,7,ink);p(x-16,11,33,3,'#b2784f');p(x-16,11,33,1,'#ffd37e');
    oval(x,14,6,6,'#34283b');oval(x,14,4,4,'#bd8246');oval(x,14,2,2,ink);
    for(let i=0;i<10;i++){
      const y=24+i*16;
      p(x-8,y,17,1,'#a07e6060');p(x-7,y-1,15,1,'#b5b5b822');
      p(x-3,y+5,7,1,'#a07e6060')
    }
    for(const row of [0,1]){
      const y=Y(row),cy=y-31;
      p(x-17,y-2,35,4,'#926446');p(x-16,y-2,33,1,'#ffdc80');
      for(let i=0;i<7;i++)line(x-15+i*5,y+1,x-13+i*5,y-1,ink);
      diamond(x,cy,13,'#0c1128');diamond(x,cy,11,'#b6814e');diamond(x,cy,10,'#282337');
      for(let j=0;j<2;j++)for(let k=-4;k<=4;k++)p(x+k,cy+(row?1:-1)*(-5+5*j+Math.abs(k)),1,2,light)
    }
  }
  function exhibit(x,y,col){
    for(let i=0;i<79;i++){
      const w=4+Math.floor(i*.29);
      p(x-w,y-82+i,2*w+1,1,col+'13')
    }
    p(x-8,y-84,17,4,'#151525');p(x-5,y-80,11,2,'#fff0c1');
    glow(x,y-41,42,col,.29);glow(x,y-78,17,col,.22);
    p(x-15,y-20,31,20,'#0c1226');p(x-12,y-17,25,16,'#3f2a40');frame(x-11,y-16,23,14,'#a9754d');
    p(x-16,y-21,33,4,'#865136');p(x-16,y-21,33,2,'#f1bc64');p(x-12,y-22,25,1,'#fff2bf');
    p(x-15,y-3,31,3,'#70443c');p(x-15,y-4,31,1,'#e4ad55');
    diamond(x,y-10,4,'#b57644');diamond(x,y-10,2,col);
  }
  function build(level,n){
    use(base);theme=themes[n];seed=3147+n;
    p(0,0,432,216,ink);
    decorativeWall(4);decorativeWall(108);
    if(n===0){
      arch(146,7,189,78,true);curtain(146,4,79,1);curtain(334,4,79,-1);
      column(143,5,82);column(337,5,82);
      painting(403,24,24,32,1);fern(413,87);
      painting(192,127,59,39,0);column(145,111,78);column(239,111,78);
      sconce(154,141);sconce(230,141);
      bust(310,193);clock(404,136);
      sconce(25,139);fern(415,193);
      sconce(24,30);
    }else if(n===1){
      arch(150,6,186,79);curtain(150,3,80,1);curtain(335,3,80,-1);
      arch(8,111,128,78,true);curtain(8,109,79,1);curtain(135,109,79,-1);
      column(143,5,82);column(343,5,82);bust(311,89);
      painting(74,25,38,32,0);sconce(22,35);painting(382,21,48,36,1);fern(408,88);
      bust(27,193);fern(83,192);painting(289,125,48,41,0);sconce(254,141);sconce(324,141);
      column(243,111,78);column(334,111,78);
    }else{
      arch(1,6,95,79);arch(144,6,190,79,true);arch(240,110,190,79);
      curtain(145,4,80,1);curtain(334,4,80,-1);curtain(240,108,80,1);curtain(429,108,80,-1);
      column(143,5,82);column(336,5,82);column(239,110,81);column(384,110,81);
      painting(405,22,25,31,1);fern(407,89);bust(219,89);
      sconce(25,140);painting(70,127,32,35,0);bust(164,193);fern(266,193)
    }
    for(const [x,y] of level.walls)wallTile(X(x),Y(y));
    cornice(0);cornice(105);carpet(0);carpet(1);
    for(const x of level.lifts)lift(X(x));
    exhibit(X(level.goal[0]),Y(level.goal[1]),theme.gem);
    if(level.cheap){
      const x=X(level.cheap[0]),y=Y(level.cheap[1]);
      pedestal(x,y);p(x-12,y-58,25,13,ink);frame(x-12,y-58,25,13,'#b07b46');
      type('$25',x-8,y-55,gold)
    }
    p(0,210,432,6,'#090d21');p(0,211,432,1,'#423043');
  }
  function treasure(n,x,y){
    if(n===0){
      const stripes=['#ddffff','#81efff','#53d5ff','#49bcfa','#2791ea','#2873da','#4554b8'];
      for(let j=0;j<20;j++){
        const w=j<6?6+j:Math.round((19-j)*.82);
        p(x-w,y-9+j,w*2+1,1,'#0e397e');
        if(w>0)p(x-w+1,y-9+j,w*2-1,1,stripes[Math.min(6,Math.floor(j/3))])
      }
      for(let j=0;j<14;j++){
        const a=Math.round(5*(1-j/13)),b=Math.round(11*(1-j/13));
        p(x-a,y-3+j,a+1,1,'#6adaff');p(x+a,y-3+j,Math.max(1,b-a),1,'#154baf');
        p(x-b,y-3+j,1,1,'#acf7ff')
      }
      line(x-6,y-9,x-11,y-3,'#ebffff');line(x-6,y-9,x+6,y-9,'#feffff');
      line(x-6,y-9,x-4,y-3,'#efffff');line(x+6,y-9,x+4,y-3,'#3084d9');
      line(x-4,y-3,x,y-9,'#fff');line(x+4,y-3,x,y-9,'#c7fcff');
      line(x-11,y-3,x+11,y-3,'#c3fcff');line(x-4,y-3,x,y+10,'#daffff');line(x+4,y-3,x,y+10,'#4ba5ff');
      star(x-5,y-6,'#fff',3)
    }else if(n===1){
      for(const d of [-1,1])for(let i=0;i<5;i++){
        const u=x+d*(12-i),v=y-11+i*4;
        line(u,v,x,y+5,'#b52f55',3);line(u,v,x,y+6,'#ff7041',2);line(u,v,x,y+3,'#ffca55')
      }
      oval(x,y+3,4,7,'#af2349');oval(x,y+2,3,7,'#ff9b38');oval(x-1,y-5,3,3,'#ffdc69');
      p(x-6,y-5,4,2,'#ffd44b');p(x-2,y-6,1,1,ink);diamond(x,y+3,3,'#ff3648');p(x-1,y+2,2,2,'#ffffbc');
      for(let i=-1;i<2;i++)line(x,y+7,x+i*4,y+11,'#ff9b38',2);
    }else if(n===2){
      for(let j=-2;j<=2;j++){
        const u=x+j*5;
        const v=y-8+Math.abs(j%2)*4;
        for(let i=0;i<13;i++)p(u-Math.floor(i/4),v+i,Math.floor(i/4)*2+1,1,i%3?gold:'#f59d43');
        diamond(u,v,2,'#ffea93');diamond(u,v,1,'#ff76f9')
      }
      p(x-11,y+3,23,6,'#8e443c');frame(x-11,y+3,23,6,'#ffd968');
      p(x-10,y+9,21,1,'#fff6b0');diamond(x,y+2,6,'#eea842');diamond(x,y+2,4,'#a836e4');
      diamond(x-1,y+1,2,'#ff96ff');p(x-2,y,2,1,'#fff');
      p(x-8,y+5,3,2,'#ff86ef');p(x+6,y+5,3,2,'#ff86ef');star(x,y-8,'#ffffcf',3)
    }else if(n===3){
      oval(x,y+3,9,5,'#e68d29');oval(x-1,y+2,8,4,'#ffcf40');oval(x+4,y-4,5,5,'#ffdd52');
      p(x+3,y-7,4,1,'#fff9b2');p(x+5,y-5,2,2,ink);p(x+8,y-3,5,2,'#fa7341');
      p(x-9,y-2,3,3,'#ffcf40');p(x-4,y+2,6,2,'#f3a332');p(x-5,y+1,5,1,'#fff38c');
    }else{
      oval(x-5,y-2,6,6,brown);oval(x-5,y-3,6,6,gold);oval(x-5,y-3,3,3,'#664233');
      p(x,y-4,11,4,brown);p(x,y-4,11,3,gold);p(x+8,y-2,3,6,gold);p(x+3,y-2,3,4,gold);
      p(x-7,y-8,4,1,light);p(x,y-4,9,1,light);star(x-8,y-7,light,2)
    }
  }
  function prize(cv,n){
    use(cv);c.clearRect(0,0,cv.width,cv.height);treasure(n,15,14)
  }
  const faceRows=[
    '       kkkkkkk       ',
    '     kkpppppppkk     ',
    '    kplllhppppppk    ',
    '   kpllhhpppdddppk   ',
    '   kplhpppdddddppk   ',
    '  kplhppddddddddppk  ',
    '  kphhpddddddddddpk  ',
    '  kphpddddkkkkkkkkk  ',
    '  kppdddkkwwwwwwwwk  ',
    '  kdddkkwwwkkwwwkkk  ',
    '  kddkkwwwwkkwwwkkk  ',
    '  kddkkwwwwggwwwggk  ',
    '  kkddkkwwwwwwwwwwk  ',
    '  krkdddkkkkkkkkkk   ',
    ' krorkppdddddddddk   ',
    ' krrokkkkdddddddkk   ',
    '  krrroorrrrrrrrk    ',
    '   kkrrrrrooooork    ',
    '     kkkkkkkkkkk     '
  ];
  const palette={k:'#070b1f',l:'#a5c4ed',p:'#414d81',h:'#758cbd',d:'#1a2149',w:'#ffdda1',g:'#bd6952',r:'#b82c4a',o:'#ff6350'};
  function head(x,y){
    faceRows.forEach((s,i)=>[...s].forEach((a,j)=>{if(a!==' ')p(x+j,y+i,1,1,palette[a])}))
  }
  function portrait(cv){
    use(cv);gradient(0,0,30,30,['#263956','#0d1729']);glow(15,13,16,'#f4a052',.2);
    p(6,23,17,7,ink);p(9,24,11,6,palette.d);p(5,25,5,5,palette.r);head(4,4);
    p(24,16,2,7,'#151931');p(23,21,3,3,'#7cbebf')
  }
  function thief(x,y,dir,t,walk,riding){
    x=Math.round(x);y=Math.round(y);c.save();c.translate(x,y);c.scale(dir,1);
    oval(0,0,14,2,'#080d21af');glow(0,-19,23,'#ffd07f',.18);
    const step=walk&&!riding?Math.round(Math.sin(t*.028)*4):0;
    for(const d of [-1,1]){
      const foot=d*(4+step),u=d*4;
      line(u,-7,foot,-3,palette.k,4);p(foot-1,-3,6,3,palette.k);p(foot,-3,3,1,palette.p)
    }
    const bob=walk?Math.abs(step)/2:Math.round(Math.sin(t*.004)*.8);
    c.translate(0,-Math.round(bob));
    p(-7,-17,14,11,palette.k);p(-5,-17,10,9,palette.d);
    line(-6,-13,-10,-8,palette.k,4);line(-6,-13,-10,-9,palette.p,2);
    line(5,-13,9,-12,palette.k,4);p(8,-13,4,3,palette.p);p(-5,-9,11,2,'#814137');p(1,-9,3,2,gold);
    for(let i=0;i<12;i++){
      const v=-20+Math.round(Math.cos(i*.47+t*.008)*1.5)+(walk?0:Math.floor(i*.25));
      p(-6-i,v,1,4, i<8?palette.r:'#8e233a');p(-6-i,v,1,1,palette.o)
    }
    head(-10,-34);
    c.restore()
  }
  function security(x,y,signal,active,t){
    const gate=signal.includes('A'),laser=signal.includes('B'),a=active.includes('A'),b=active.includes('B');
    if(gate){
      for(const d of [-1,1]){
        const u=x+17*d;p(u-2,y-65,5,65,'#201929');p(u-1,y-64,3,63,'#7a4c39');p(u-1,y-64,1,63,gold);
        p(u-3,y-7,7,7,'#66403a');p(u-3,y-7,7,1,gold)
      }
      const h=a?8:51;
      for(let j=-12;j<=12;j+=6){
        p(x+j-1,y-54,3,h,'#332331');p(x+j,y-54,1,h,'#f5b858');
        diamond(x+j,y-54+h,2,'#f5b858')
      }
      p(x-16,y-56+h,33,3,brown);p(x-16,y-57+h,33,1,'#ffce6f');
      if(!a){p(x-16,y-28,33,3,brown);p(x-16,y-28,33,1,gold);glow(x,y-23,26,'#ff9947',.18)}
      p(x-19,y-61,39,7,'#372333');p(x-19,y-61,39,2,'#e6a552');p(x-19,y-56,39,1,gold)
    }
    if(laser){
      const span=gate?13:15;
      p(x-span-3,y-53,span*2+7,4,'#0c182b');p(x-span-3,y-1,span*2+7,3,'#0c182b');
      for(let j=-1;j<=1;j++){
        const u=x+span*j;
        p(u-3,y-54,7,7,'#163548');p(u-3,y-2,7,3,'#163548');
        p(u-2,y-49,5,2,b?'#45969b':aqua);p(u-2,y-2,5,1,b?'#45969b':aqua);
        if(!b){
          p(u-2,y-47,5,45,'#37eee631');p(u,y-47,1,45,'#94ffff');
          p(u-1,y-46+Math.floor((t*.025+j*13+60)%41),3,3,'#ecffff');
          glow(u,y-46,11,'#3af8f5',.5);glow(u,y-2,10,'#38d5e0',.38)
        }
      }
      if(!b)glow(x,y-27,26,'#38c8e1',.19)
    }
    for(let i=0;i<signal.length;i++){
      const ch=signal[i],u=x+(i-(signal.length-1)/2)*21,v=y-66;
      const col=ch==='A'?gold:aqua,live=active.includes(ch);
      p(u-11,v-11,23,23,ink);p(u-10,v-10,21,21,live?ink:col);frame(u-10,v-10,21,21,col);
      type(ch,u-5,v-7,live?col:ink,2);
      if(live){p(u-7,v+11,15,2,col);glow(u,v,16,col,.22)}
    }
  }
  function render(cv,l,n,s,t){
    use(cv);c.drawImage(base,0,0);
    const phase=Math.round(Math.sin(t*.003)*2);
    for(let i=0;i<24;i++){
      const u=(i*173+Math.floor(t/(134+i*4)))%432,v=(i*41+Math.floor(t/260))%202;
      if(Math.sin(i*1.25+t/630)>.25)p(u,v,1,1,'#ffe9b680')
    }
    const gx=X(l.goal[0]),gy=Y(l.goal[1])-39+phase;
    if(!s.stolen){
      glow(gx,gy,24,theme.gem,.39);treasure(n,gx,gy);
      star(gx+14,gy-7,light,phase+2);star(gx-14,gy+4,'#e9ffff',3-phase)
    }
    if(l.cheap&&!s.bargain)treasure(3,X(l.cheap[0]),Y(l.cheap[1])-31+Math.round(phase/2));
    l.keys.forEach(([u,v],i)=>{
      if(s.keys.includes(i))return;
      glow(X(u),Y(v)-20,22,'#ffba47',.3);treasure(4,X(u),Y(v)-20+phase)
    });
    for(const [u,v,sig] of l.locks)security(X(u),Y(v),sig,s.active,t);
    if(s.route){
      for(const [u,v] of s.route){diamond(X(u),Y(v)+8,3,aqua);p(X(u),Y(v)+8,1,1,'#fff')}
    }
    if(s.hover){
      const [x,y]=s.hover;oval(X(x),Y(y),10,2,'#ffda7555');diamond(X(x),Y(y)+8,4,gold)
    }
    const x=X(s.x),y=Y(s.y);
    if(s.riding){p(x-16,y-1,33,4,brown);p(x-16,y-1,33,1,gold)}
    thief(x,y,s.dir,t,s.walk,s.riding);
    if(!s.walk){
      diamond(x,y+8,4,'#fff0c8');diamond(x,y+8,2,'#fc7b60');
      const q=y-45+phase;p(x-4,q,9,1,'#120d20');
      for(let i=0;i<5;i++)p(x-4+i,q+1+i,9-2*i,1,i===0?'#fff5b4':gold)
    }
    if(s.flash){
      const {x,y,start}=s.flash,dt=(t-start)*.001;
      if(dt>=0&&dt<.65){
        c.save();c.globalAlpha=1-dt/.65;
        for(let i=0;i<14;i++){
          const a=i/14*Math.PI*2;
          const px=X(x)+Math.round(Math.cos(a)*dt*55),py=Y(y)-24+Math.round(Math.sin(a)*dt*59+dt*dt*42);
          star(px,py,i%2?light:aqua,i%3?1:2)
        }c.restore()
      }
    }
  }
  function reels(cv,angle,running,signal){
    use(cv);gradient(0,0,216,68,['#394253','#20283a','#192032']);
    frame(0,0,216,68,'#131a29');frame(2,2,212,64,'#455064');
    for(const x of [7,208])for(const y of [7,60]){
      oval(x,y,2,2,'#121826');p(x-1,y-1,3,1,'#798391');p(x,y,1,2,'#373e54')
    }
    p(14,8,188,51,'#101725');frame(15,9,186,49,'#556073');
    gradient(16,10,184,47,['#0d1320','#212938','#111728']);
    for(let n=0;n<2;n++){
      const x=n?166:49,y=33;
      oval(x,y,25,25,'#070d17');oval(x,y,23,23,'#b9ab8e');oval(x,y,22,22,'#625947');
      oval(x,y,21,21,'#252231');oval(x,y,18,18,'#40313a');oval(x,y,15,15,'#c19a5c');
      oval(x,y,14,14,'#f2ce86');oval(x,y,13,13,'#ceb580');
      const pos=angle*(n?1:.92)+(n?.4:.1);
      for(let j=0;j<5;j++){
        const a=pos+j*Math.PI*2/5,u=x+Math.round(Math.sin(a)*9),v=y+Math.round(Math.cos(a)*9);
        oval(u,v,3,3,'#27202b');p(u-1,v+2,3,1,'#60483e')
      }
      oval(x,y,5,5,'#8c6b4d');oval(x,y,4,4,'#ffe5a0');oval(x,y,2,2,'#111828')
    }
    p(80,17,56,31,'#0b111d');frame(79,16,58,33,'#485263');
    for(let j=0;j<12;j++){
      const ht=running?2+Math.floor((Math.sin(j*2.7+angle*4)+1)*3):1+Math.round((Math.sin(j*2.3)+1)*1.55);
      for(let k=0;k<8;k++)p(84+j*4,42-k*3,3,2,k>=ht?'#233242':k>5?'#ff785f':signal.includes('B')?aqua:gold)
    }
    p(79,52,58,1,'#926b48');p(86,55,43,1,'#0b1220');
    for(let j=0;j<3;j++)p(20+j*3,11,78,1,'#e4f4ff0d')
  }
  return {build,render,reels,prize,portrait};
})();

/* Painted on a 520 × 322 pixel grid. The gallery architecture is cached.
   Every interactive prop is drawn from the optical and movement traces. */
const Museum = (() => {
  'use strict';
  const W=520,H=322,left=26,top=82,tw=36,th=32;
  const X=a=>left+18+tw*a, Y=b=>top+16+th*b;
  const px=i=>X(Wing.x(i)), py=i=>Y(Wing.y(i));
  const ink='#090b21', dark='#141730', gold='#efaf56', cream='#ffe59e', bronze='#995332';
  const canvas=document.querySelector('#gallery'),screen=canvas.getContext('2d',{alpha:false});
  const bg=document.createElement('canvas');bg.width=W;bg.height=H;
  let c,r,p,seed,scene;
  const random=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/4294967296);
  const irange=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1));
  const I=Math.round;
  const themes=[
    // tile, tile, rug, cord, stitch, zenith, horizon, moonlight, banner
    ['#343b60','#282f50','#782240','#ac334e','#e16862','#212461','#4687ed','#84e6ff','#952b4c'],
    ['#303d5c','#23314e','#234f72','#236788','#6cabc2','#181b50','#2d63c5','#71eff3','#146779'],
    ['#2b424e','#213442','#70404a','#994054','#dc8068','#262065','#7a69cf','#87f7de','#69347b'],
    ['#363355','#292847','#572e74','#783d91','#c36db6','#281654','#9e5cd5','#f5a8e8','#933571'],
    ['#343558','#272b49','#134963','#206282','#66a7ba','#141948','#5866c5','#90d8ff','#225585']
  ];
  function rect(x,y,w,h,color) {c.fillStyle=color;c.fillRect(I(x),I(y),I(w),I(h));}
  function line(a,b,u,v,color,width=1) {
    const n=Math.max(Math.abs(u-a),Math.abs(v-b),1);
    for(let i=0;i<=n;i++) rect(a+(u-a)*i/n,b+(v-b)*i/n,width,width,color);
  }
  function poly(points,color) {
    const ys=points.map(a=>a[1]),min=I(Math.min(...ys)),max=I(Math.max(...ys));
    for(let b=min;b<=max;b++) {
      const row=[];
      for(let j=0;j<points.length;j++) {
        const [x0,y0]=points[j], [x1,y1]=points[(j+1)%points.length];
        if((y0<=b&&y1>b)||(y1<=b&&y0>b))row.push(I(x0+(b-y0)*(x1-x0)/(y1-y0)));
      }
      row.sort((a,b)=>a-b);
      for(let j=1;j<row.length;j+=2)rect(row[j-1],b,row[j]-row[j-1]+1,1,color);
    }
  }
  function oval(x,y,w,h,color) {
    for(let b=-h;b<=h;b++) {
      const a=I(w*Math.sqrt(1-b*b/((h+.2)*(h+.2))));
      rect(x-a,y+b,2*a+1,1,color);
    }
  }
  function rhombus(x,y,w,h,color) {
    for(let i=-h;i<=h;i++) {
      const a=I(w*(1-Math.abs(i)/h));
      rect(x-a,y+i,2*a+1,1,color);
    }
  }
  function glow(x,y,r,color,strength=.5,ry=r) {
    c.save();c.globalAlpha*=strength;
    c.translate(I(x),I(y));c.scale(1,ry/r);
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);g.addColorStop(.4,color+'88');g.addColorStop(1,color+'00');
    rect(-r,-r,r*2,r*2,g);c.restore();
  }
  function fade(x,y,w,h,top,bottom,side=false) {
    const g=c.createLinearGradient(x,y,x+(side?w:0),y+(side?0:h));
    g.addColorStop(0,top);g.addColorStop(1,bottom);rect(x,y,w,h,g);
  }
  function spark(x,y,s,color) {
    rect(x-s,y,s*2+1,1,color);rect(x,y-s,1,s*2+1,color);
    if(s>=3)rect(x-1,y-1,3,3,color);
  }
  function stamp(x,y,rows,palette,flip=false) {
    rows.forEach((row,b)=>{
      for(let a=0;a<row.length;a++) {
        const col=palette[row[a]];
        if(col)rect(x+(flip?row.length-1-a:a),y+b,1,1,col);
      }
    });
  }
  function stone(x,y,w,h,hi,base,lo) {
    rect(x,y,w,h,lo);rect(x,y,w-1,h-1,base);
    rect(x,y,w,1,hi);rect(x,y,1,h-1,hi);
  }
  function brass(x,y,w,h) {
    rect(x-1,y-1,w+2,h+2,ink);stone(x,y,w,h,cream,gold,bronze);
    if(h>3)rect(x+2,y+2,w-4,h-3,'#ac6539');
    rect(x+w-3,y+1,1,h-2,'#ffd582');
  }
  function shadow(x,y,w=14,h=5) {
    oval(x+2,y+1,w+2,h+1,'#06081e55');oval(x,y,w,h,'#07091c9c');
  }
  function floor() {
    rect(0,0,W,H,ink);
    for(let b=0;b<7;b++)for(let a=0;a<13;a++) {
      const x=left+a*tw,y=top+b*th,d=(a+b)%2;
      stone(x,y,tw,th,'#515979',p[d],'#181d38');
      rect(x+1,y+1,tw-2,th-2,random()<.5?'#070a160b':'#9db0ff09');
      rect(x+2,y+2,tw-5,th-5,'#929ce309');
      rect(x+3,y+3,tw-7,th-7,p[d]+'84');
      for(let j=0;j<8;j++) {
        const u=x+irange(2,30),v=y+irange(3,27);
        rect(u,v,irange(1,4),1,j%2?'#afb8df0e':'#070a231a');
      }
      if(!d) {
        rhombus(x+18,y+16,7,6,'#9099c31a');
        rhombus(x+18,y+16,5,4,p[d]);
        rhombus(x+18,y+16,1,1,'#96afd635');
        for(const s of [-1,1]) {
          rect(x+18+s*9,y+16,1,1,'#afc1e538');
          rect(x+18,y+16+s*8,1,1,'#afc1e538');
        }
      }
      rhombus(x,y,3,3,'#1c203c');rhombus(x,y,1,1,'#7f7591');
    }
    for(const [a,b,n,m] of r.rugs) {
      const x=left+a*tw+1,y=top+b*th+1,w=n*tw-2,h=m*th-2;
      rect(x-1,y,w+2,h+2,'#100b26');rect(x,y,w,h,p[2]);
      for(let j=0;j<m;j++)for(let i=0;i<n;i++) {
        const u=x+i*tw,v=y+j*th;
        rect(u,v,tw-2,th-2,(i+j)%2?'#f5928510':'#22133224');
        rect(u-1,v,1,th-2,'#1d0e262b');rect(u,v-1,tw-2,1,'#1d0e262b');
        const cx=u+17,cy=v+15;
        for(const s of [-1,1])for(const q of [-1,1]) {
          const ax=cx+9*s,ay=cy+8*q;
          rhombus(ax,ay,5,4,p[3]+'aa');rhombus(ax,ay,2,2,p[2]);
          rect(ax,ay,1,1,p[4]+'88');
          rect(cx+s*5,cy+q*4,2,1,p[3]);
        }
        rhombus(cx,cy,6,6,p[3]+'bb');rhombus(cx,cy,4,4,p[2]);rhombus(cx,cy,2,2,p[3]);
      }
      for(let j=0;j<w*h/42;j++) rect(x+irange(1,w-3),y+irange(1,h-2),2,1,'#ffecb70c');
      for(const s of [-1,1]) {
        const u=s<0?x:x+w-1,v=s<0?y:y+h-1;
        for(const [d,color] of [[0,'#1e1028'],[1,'#b57644'],[2,p[2]],[3,'#451932'],[4,p[2]],[5,'#cf9051']]) {
          rect(u-d*s,y,1,h,color);rect(x,v-d*s,w,1,color);
        }
        for(let i=5;i<w-3;i+=6) {
          rhombus(x+i,v-s*3,1,1,'#d7844e');rect(x+i-1,v+s,3,1,'#c38e596e');
        }
        for(let j=5;j<h-3;j+=6)rhombus(u-s*3,y+j,1,1,'#d7844e');
        for(const t of [-1,1]) {
          const ax=u-6*s,ay=(t<0?y:y+h-1)-t*6;
          rhombus(ax,ay,4,4,'#592241');rhombus(ax,ay,3,3,'#e3a456');rhombus(ax,ay,1,1,'#7b3441');
        }
      }
    }
    for(const a of [68,260,452]) {
      const v=a===260?46:20;
      poly([[a-v,82],[a+v,82],[a+v-34,180],[a-v-49,180]],'#7d99ff0c');
      poly([[a-v,82],[a-v+10,82],[a-v-35,175],[a-v-45,175]],'#9ccffa0b');
      glow(a,90,v*1.7,'#6a9cff',.21,96);
    }
    fade(left,top,468,40,'#070a2b9c','#080b2400');
    fade(left,270,468,36,'#0b102400','#0609208b');
    fade(left,top,44,224,'#090d2b88','#090c2c00',true);
    fade(450,top,44,224,'#090d2b00','#090c2c88',true);
    for(const d of [1,-1]) {
      const x=d>0?28:491;
      rect(x,82,1,224,'#c5905057');rect(x+2*d,82,1,224,'#e69b4a33');
      for(let y=98;y<306;y+=32) rhombus(x+d,y,1,2,'#cca467');
    }
  }
  function arch(x,y,radius,bottom,col) {
    c.save();c.beginPath();c.rect(x-radius,y-radius,radius*2+1,radius);c.clip();
    oval(x,y,radius,radius,col);c.restore();
    rect(x-radius,y,radius*2+1,bottom-y+1,col);
  }
  function windowBay(x,wide) {
    const radius=wide?49:23,cy=wide?47:32,bottom=70;
    for(const [d,col] of [[10,ink],[9,'#4e4b75'],[7,'#252640'],[5,'#6d5f73'],[4,'#b18c65'],[3,'#302c4b'],[2,'#161832'],[0,p[5]]])
      arch(x,cy,radius+d,bottom,col);
    c.save();
    c.beginPath();c.arc(x,cy,radius,Math.PI,0);c.lineTo(x+radius,bottom);
    c.lineTo(x-radius,bottom);c.closePath();c.clip();
    fade(x-radius,wide?0:8,radius*2+1,63,p[5],p[6]);
    fade(x-radius,38,radius*2+1,30,p[7]+'00',p[7]);
    for(let n=0;n<radius*1.8;n++) {
      const u=x+irange(-radius,radius),v=irange(2,48);
      rect(u,v,1,1,n%3?'#d9f6ff':'#8fc5ff');
      if(n%14===1)spark(u,v,1,'#c3fcff');
    }
    for(let n=0;n<9;n++) {
      const u=x+irange(-radius,radius),v=irange(30,53);
      rect(u,v,irange(5,22),1,'#aed2ff44');
      rect(u+3,v-1,irange(5,11),1,'#dad9ff33');
    }
    if(wide) {
      const u=x+1,v=25;
      glow(u,v,31,'#afdcff',.54);
      oval(u,v,13,13,'#c0f8ff');oval(u,v,12,12,'#fff6ce');
      oval(u+4,v-3,11,11,'#3b5ea3');
      oval(u+4,v-3,10,10,'#4062ab');
      spark(u+7,v-2,2,cream);
      for(let j=0;j<3;j++)line(x-32+j*5,19+j*9,x-26+j*5,17+j*9,'#b8e4ff');
    }
    for(let layer=0;layer<2;layer++) {
      let u=x-radius-2;
      while(u<x+radius+2) {
        const w=irange(4,9),h=irange(7,18)+5*(1-layer),v=bottom-h;
        const col=layer?'#182347':'#385799';
        rect(u,v,w,h,col);
        if(random()>.55) {
          poly([[u,v],[u+I(w/2),v-irange(3,9)],[u+w-1,v]],col);
          rect(u+I(w/2),v-10,1,9,col);
        }
        for(let k=1;k<w-1;k+=3)for(let j=2;j<h;j+=4)
          if(random()>.38)rect(u+k,v+j,1,2,random()<.5?'#ffbe74':'#7dd1ed');
        u+=w;
      }
    }
    if(wide) for(const [dx,dy] of [[-25,46],[30,42]]) {
      const u=x+dx;
      oval(u,dy,6,6,'#192a56');rect(u-6,dy,13,25,'#192a56');
      rect(u-7,dy,15,2,'#101937');rect(u,dy-12,1,8,'#192a56');
      for(let i=-4;i<5;i+=4)rect(u+i,dy+4,1,4,'#ffd78b');
      rect(u,dy-12,1,1,cream);
    }
    for(const dx of wide?[-34,-16,16,34]:[-8,8]) {
      const u=x+dx;
      rect(u-1,0,3,71,'#111531');rect(u,0,1,71,'#51527c');
      line(u-1,34,u-(dx<0?7:-7),26,'#1a2143',2);
    }
    for(const v of wide?[42,62]:[33,57]) {
      rect(x-radius,v,radius*2+1,2,'#181c3b');
      rect(x-radius,v,radius*2+1,1,'#383857');
    }
    c.restore();
    for(let k=-2;k<=2;k++) {
      const ang=k*.51,rad=radius+7;
      const u=x+I(Math.sin(ang)*rad),v=cy-I(Math.cos(ang)*rad);
      line(u,v,u+I(Math.sin(ang)*3),v-I(Math.cos(ang)*3),'#13152c');
    }
    glow(x,55,radius*1.55,'#4499ff',.16,40);
    stone(x-radius-6,69,2*radius+13,5,'#9992aa','#46435e','#0f1229');
    rect(x-radius-7,72,radius*2+15,1,'#9b795a');
    if(!wide) {
      rhombus(x,7,5,7,'#754338');rhombus(x,7,4,5,gold);rhombus(x,7,2,3,'#ffdf95');
    }
  }
  function pillar(x,y,h,w=12) {
    const a=I(x-w/2);
    rect(a-3,y,w+6,h,'#0e1028');
    stone(a,y,w,h,'#79799e','#454869','#171a37');
    for(let i=2;i<w-1;i+=3) {
      rect(a+i,y+4,1,h-9,'#262945');rect(a+i+1,y+4,1,h-9,'#656787');
    }
    fade(a,y,w,h,'#72799e11','#10153688');
    rect(a+w-2,y+4,2,h-8,'#171a355e');
    for(const end of [0,1]) {
      const v=end?y+h-9:y;
      stone(a-2,v,w+4,8,'#8587a8','#3a3b5b','#10142b');
      brass(a-1,v+(end?0:5),w+2,2);
      stone(a-3,v+(end?6:-1),w+6,3,'#8e8da8','#4b4d70','#14172e');
    }
  }
  function banner(x) {
    const a=20;
    rect(x-a-3,0,2*a+7,53,'#0a0c23');
    poly([[x-a-2,50],[x+a+2,50],[x,70]],'#090d2366');
    poly([[x-a,0],[x+a,0],[x+a,50],[x,67],[x-a,50]],'#552036');
    poly([[x-a,0],[x+a-1,0],[x+a-1,48],[x,64],[x-a,48]],p[8]);
    for(const d of [-1,1]) {
      rect(x+d*18,0,1,49,'#dfa05a');rect(x+d*15,0,1,48,'#71343c');
      rect(x+d*13,0,2,49,'#230f3438');
      rect(x+d*9,0,2,54,'#ffc4a016');
      line(x,63,x+18*d,48,'#e5a056');line(x,60,x+17*d,46,'#ab623c');
      line(x,45,x+10*d,30,'#ce8149');
      line(x+10*d,30,x,14,'#ce8149');
      line(x+6*d,29,x,19,'#ffd47d');
      line(x+6*d,29,x,40,'#ffd47d');
      rect(x+d*12,29,1,1,cream);
    }
    rhombus(x,29,3,6,cream);rhombus(x,29,1,3,bronze);
    spark(x,9,2,cream);spark(x,51,2,cream);
    rect(x,65,1,4,'#bd7940');rhombus(x,69,2,2,gold);
    fade(x-a,0,2*a+1,22,'#140c2aaf','#0b0c1a00');
    brass(x-a-1,1,a*2+3,3);
  }
  function torch(x,y) {
    glow(x,y-4,27,'#ffa43d',.5);
    rect(x-2,y+2,5,11,'#1d1429');rect(x,y+3,1,9,'#ba6433');
    brass(x-3,y+1,7,3);rhombus(x,y+9,2,3,'#ed9846');
    poly([[x-4,y],[x-3,y-6],[x-1,y-4],[x+2,y-13],[x+4,y-3],[x+3,y+1]],'#ff6c30');
    oval(x,y-3,3,4,'#ffb838');oval(x,y-2,2,3,'#fffaab');
    spark(x,y-3,1,'#fffcdc');
  }
  function roomFrame() {
    rect(0,0,W,82,dark);
    for(let b=0;b<8;b++)for(let a=-1;a<25;a++) {
      const u=a*22+(b%2)*11,v=b*10;
      stone(u,v,22,10,'#383b59',random()>.5?'#272842':'#292b49','#181936');
      rect(u+irange(2,12),v+irange(2,6),4,1,'#0d112333');
    }
    fade(0,0,W,68,'#080a1f99','#0d0e2500');
    for(const [x,wide] of [[62,false],[260,true],[458,false]]) windowBay(x,wide);
    for(const x of [143,377])banner(x);
    for(const x of [22,98,195,325,422,498])pillar(x,0,78,14);
    for(const x of [114,176,344,406])torch(x,42);
    rect(0,74,W,8,ink);
    rect(0,75,W,2,'#595777');rect(0,77,W,1,'#9f7753');rect(0,79,W,2,'#2d2c49');
    for(let x=8;x<W;x+=18)rect(x,78,2,3,'#0b0f26');
    for(const s of [1,-1]) {
      const x=s>0?0:494;
      rect(x,76,26,232,'#0c0e24');
      for(let b=0;b<7;b++) {
        const v=82+b*32;
        stone(x+1,v,22,32,'#464866','#292c47','#10132c');
        stone(x+4,v+3,16,26,'#676682','#353756','#161935');
        rect(x+6,v+5,12,22,'#242740');rect(x+7,v+6,10,20,'#1c1e38');
        rhombus(x+12,v+16,4,7,'#424363');rhombus(x+12,v+16,3,5,'#181c35');
      }
      rect(x+(s>0?23:1),82,1,224,'#a67c59');
      rect(x+(s>0?20:4),82,1,224,'#4d506f');
      for(const y of [81,146,242,306]) {
        stone(x+1,y-5,24,10,'#797b9b','#464661','#11142a');
        brass(x+2,y-3,22,3);rect(x+3,y+2,19,1,'#716986');
      }
      for(const v of [113,274]) {
        const u=x+12;
        glow(u,v,26,p[7],.29);
        rhombus(u,v,6,12,ink);rhombus(u,v,5,10,bronze);rhombus(u,v,4,9,gold);
        rhombus(u,v,3,7,'#3673ac');rhombus(u,v,2,6,p[7]);rhombus(u,v,1,4,'#ecffff');
      }
    }
    rect(0,306,W,16,'#080a1d');
    for(let i=0;i<15;i++) {
      const u=i*36-10;
      stone(u,307,36,11,'#6c6887','#2d304a','#12132b');
      rect(u+2,310,31,5,'#1a1b34');rect(u+4,311,27,1,'#3c3a58');
    }
    rect(0,308,W,1,'#bb8d58');rect(0,316,W,1,'#5e4d47');
    for(let i=8;i<W;i+=36) {
      rhombus(i,312,6,4,'#0d1026');rhombus(i,312,4,3,'#a5774c');rhombus(i,312,2,1,'#ffda79');
    }
    for(const x of [12,508,260]) {
      stone(x-12,305,25,13,'#978f9b','#494962','#101229');brass(x-10,308,21,6);
      rhombus(x,311,7,6,'#43283d');rhombus(x,311,5,4,cream);rhombus(x,311,3,3,'#2295a9');
      rect(x-1,310,2,1,'#c2fffd');
    }
    fade(0,316,W,6,'#0c0b2100','#06071a');
  }
  function pedestal(x,y,width=22) {
    const u=x-I(width/2);
    shadow(x,y+9,width/2+2,4);
    stone(u,y+6,width,5,'#9294b1','#505471','#171831');
    stone(u+2,y,width-4,7,'#75789a','#3e4260','#212643');
    rect(u+4,y+1,2,5,'#697299');rect(u+width-7,y+1,2,5,'#262943');
    brass(u+2,y+5,width-4,2);
    stone(u,y-2,width,4,'#acaac2','#5a5a77','#1e213d');
    stone(u+1,y-4,width-2,3,'#ccc3cd','#8588a8','#453b5a');
  }
  function urn(x,y) {
    pedestal(x,y,20);
    const colors={a:'#14132d',b:'#a0694a',c:gold,d:cream,e:'#25598b',f:'#4584b8',g:'#62d9e3',h:'#173368'};
    stamp(x-9,y-22,[
      '.....aaaaaaaaa.....','....adcccccccba....','.....abbbbbbba.....','......afeehha......',
      '...aaaafeehhaaaa...','..adbafceecchabca..','..ac.afgfeeeha.ca..','..abaegffeeehhaca..',
      '...aefgfeeehhhaa...','...adcccccccccba...','...abbbbbbbbbbba...','...aefgfeceehhha...',
      '....affecgcehha....','....aeheccehhha....','.....aeeehhhha.....','......accccca......',
      '......aeeehha......','.....adcccccba.....','.....aaaaaaaaa.....'
    ],colors);
  }
  function bust(x,y) {
    pedestal(x,y,22);
    const colors={a:'#171932',b:'#555b83',c:'#8d99c0',d:'#bfd0e3',e:'#f2f1e4',f:'#d8e6e9',g:gold};
    stamp(x-10,y-26,[
      '........aaaaaa.......','......aadfdfdcaa.....','.....adeeeffdcdca....','....adffdddddccba....',
      '....aefdfcdcbbcca....','....adfedddccbbca....','.....afeddddcbcba....','.....adddccdcbbba....',
      '.....aecbbdcdbca.....','.....aedddccbca......','....affddcccca.......','....acddccbccba......',
      '.....afdccccbba......','.....addcccbbba......','......aabbcdbba......','.......adccddcaa.....',
      '.....aadfdddccbcaa...','...aadddefddcccbbca..','..adfeffdffddcccbbca.','..affddccddddcddbcba.',
      '.addeffddcccddcdbbba.','.aadddffffddcccbbbaa.','...aaaaaaaaaaaaaaa...'
    ],colors,x>260);
    rect(x-3,y+1,6,2,gold);rect(x-2,y+2,4,1,bronze);
  }
  function fern(x,y) {
    shadow(x,y+10,11,4);
    poly([[x-10,y-1],[x+10,y-1],[x+7,y+10],[x-7,y+10]],'#131831');
    poly([[x-8,y],[x+8,y],[x+5,y+9],[x-5,y+9]],'#884738');
    rect(x-5,y,8,7,'#b06043');rect(x-4,y+2,2,6,'#cd7550');
    brass(x-9,y-1,19,3);brass(x-6,y+8,13,2);
    for(let n=0;n<19;n++) {
      const dir=n%2?1:-1,u=x+dir*irange(1,14),v=y-irange(3,18);
      const bx=x+irange(-3,3),by=y-irange(0,5),shade=n%3;
      const col=['#13605c','#164953','#157464'][shade];
      line(bx,by,u,v,'#0b2637',2);
      poly([[bx,by],[u-3,v+5],[u,v-3],[u+3,v+5]],col);
      line(u,v-2,I((bx+u)/2),I((by+v)/2),['#29a283','#448b88','#38b98c'][shade]);
      rect(u,v-3,1,2,'#83cf98');
    }
    for(let n=0;n<4;n++) {
      const u=x+irange(-10,10),v=y-irange(3,12);
      rect(u,v,2,2,'#ea7992');rect(u,v,1,1,'#ffd191');
    }
  }
  function archway(x,y,time) {
    shadow(x,y+10);
    glow(x,y,25,'#9339fc',.61);
    for(const [w,col] of [[13,ink],[12,'#946d96'],[11,'#664891'],[9,'#30194e'],[8,'#d491ff'],[7,'#7037b2'],[6,'#231344']]) {
      arch(x,y-5,w,y+8,col);
    }
    glow(x,y+3,10,'#b562ff',.53,15);
    for(const d of [-1,1]) {
      const u=x+11*d;
      rect(u-1,y-4,3,13,'#755b93');rect(u-1,y-4,1,13,'#c49aca');
      brass(u-2,y+6,5,4);brass(u-2,y-6,5,2);
    }
    rect(x-8,y+7,17,1,'#ffa6ff');rect(x-8,y+8,17,2,'#8e51d9');
    oval(x,y+10,10,2,'#b67dfd');oval(x,y+10,8,1,'#553290');
    rhombus(x,y-16,4,5,gold);rhombus(x,y-16,3,4,'#8a43e2');rhombus(x,y-17,1,2,'#ffecff');
    for(let n=0;n<6;n++) {
      const u=x+Math.sin(n*2.7+time)*4,v=y+6-((time*10+n*4)%19);
      rect(u,v,1,2,'#f1bcff');
    }
  }
  const numbers=['010110010010111','110001010100111','110001110001110','101101111001001'];
  function number(x,y,n) {
    const glyph=numbers[n];
    for(let i=0;i<15;i++)if(glyph[i]==='1')rect(x+i%3,y+Math.floor(i/3),1,1,cream);
  }
  function rail(m) {
    if(m.stops.length<2)return;
    const [a,b]=m.stops;
    const u=px(a),v=py(a),q=px(b),j=py(b),vert=u===q;
    for(const d of [-1,1]) {
      const dx=vert?d*3:0,dy=vert?0:d*3;
      line(u+dx-1,v+dy-1,q+dx-1,j+dy-1,'#161329',3);
      line(u+dx,v+dy,q+dx,j+dy,'#d69856');
    }
    for(let t=0;t<=6;t++) {
      const x=u+(q-u)*t/6,y=v+(j-v)*t/6;
      rect(x-1,y-1,2,2,'#af7647');
    }
  }
  function socket(x,y,focus,t) {
    glow(x,y,18,'#ffbd50',focus?.75:.24);
    oval(x,y,10,8,ink);oval(x,y,9,7,focus?'#ffdead':'#c88745');
    oval(x,y,7,6,'#46303d');oval(x,y,6,5,'#151931');
    rhombus(x,y,3,3,cream);rhombus(x,y,1,1,'#976337');
    if(focus)for(const d of [-1,1])spark(x+d*10,y,1+I(Math.sin(t*5)),cream);
  }
  function mirror(x,y,k,face,t,focus,angle) {
    shadow(x,y+6,15,7);
    oval(x,y+3,14,10,'#0a0c24');
    oval(x,y+2,13,10,'#986447');oval(x,y+1,13,10,'#d39855');
    oval(x,y,12,10,'#252745');oval(x,y,10,8,'#121831');
    for(const d of [-1,1])for(const q of [-1,1])rect(x+d*9,y+q*6,1,1,cream);
    rect(x-2,y-2,5,5,'#ffb758');
    if(focus)glow(x,y,23,'#69ffff',.5);
    const s=face?1:-1;
    const dx=angle===undefined?11:I(Math.cos(angle)*15);
    const dy=angle===undefined?s*10:I(Math.sin(angle)*15);
    const ax=x-dx,ay=y-dy,bx=x+dx,by=y+dy;
    const ox=dy>0?-1:1,oy=1;
    // The bright edge and its dark backing stay readable over a laser hit.
    for(const [z,col] of [[4,ink],[3,'#11283b'],[2,'#19748b'],[1,'#44d0d5'],[0,'#e1ffff'],[-1,'#72faff'],[-2,'#2679ac'],[-3,'#0d162d']])
      line(ax+z*ox-1,ay+z*oy-1,bx+z*ox-1,by+z*oy-1,col,2);
    for(const [u,v] of [[ax,ay],[bx,by]]) {
      rhombus(u,v,5,5,ink);rhombus(u,v,4,4,bronze);rhombus(u,v-1,3,3,gold);
      rhombus(u,v-1,1,2,cream);
    }
    glow(x,y,17,'#5fffee',.23);
    const f=(t*.53+k*.34)%1;
    if(f<.84)spark(ax+2+I((bx-ax-4)*f),ay+I((by-ay)*(.1+f*.9)),1+I(Math.sin(f*3)), '#fff');
    rect(x-5,y+9,11,8,'#0b1026');rect(x-4,y+9,9,1,'#ad7545');rect(x-4,y+16,9,1,'#975537');
    number(x-1,y+10,k);
  }
  function eye(x,y,on,t) {
    const hi=on?'#90ffe8':'#ffe681',mid=on?'#35dfbd':'#f3a043',lo=on?'#167d80':'#a44f28';
    shadow(x,y+9,14,5);
    glow(x,y,25,mid,.39);
    stone(x-10,y+6,21,6,cream,bronze,ink);
    rhombus(x,y,14,15,ink);rhombus(x,y,13,14,lo);rhombus(x,y,11,13,mid);
    rhombus(x,y,9,11,'#1c1732');rhombus(x,y,7,10,'#37253e');
    for(const d of [-1,1]) {
      for(let j=0;j<3;j++)line(x+d*(9-j),y-3+3*j,x+d*(16-2*j),y-8+4*j,gold,2);
      rect(x-5,y+d*10,11,1,lo);
    }
    for(let j=-7;j<=7;j++) {
      const w=I(14*(1-Math.pow(Math.abs(j)/7,1.42)));
      rect(x-w,y+j,w*2+1,1,j===-1?cream:mid);
      if(w>2)rect(x-w+2,y+j,w*2-3,1,'#130f27');
    }
    oval(x,y,5,5,lo);oval(x,y,4,4,hi);rhombus(x,y,2,4,ink);
    rect(x-2,y-3,2,2,'#fffada');
    if(on) {
      glow(x,y,15,mid,.32+.1*Math.sin(t*3));
      spark(x+8,y-7,2,hi);
    }
    else spark(x,y-13,1+I(Math.sin(t*3)),cream);
  }
  function gem(x,y,color) {
    const points=[[x-10,y-3],[x-6,y-8],[x+6,y-8],[x+10,y-3],[x,y+10]];
    poly(points,'#471242');
    poly([[x-9,y-3],[x-5,y-7],[x+5,y-7],[x+9,y-3],[x,y+9]],color);
    poly([[x-9,y-3],[x-4,y-3],[x,y+9]],'#380f6177');
    poly([[x+9,y-3],[x+4,y-3],[x,y+9]],'#370835a8');
    poly([[x-4,y-3],[x,y+9],[x,y-3]],'#fff9ef66');
    poly([[x-4,y-3],[x,y-7],[x+4,y-3]],'#ffffffa1');
    poly([[x-9,y-3],[x-5,y-7],[x-3,y-3]],'#fff6faa3');
    line(x-5,y-7,x+5,y-7,'#fff3ea');
    line(x-9,y-3,x+9,y-3,'#fff6f5bb');
    line(x-9,y-2,x,y+9,'#fff9e289');
    rect(x-7,y-5,3,1,'#fff');
  }
  function prize(x,y,on,t,stolen) {
    pedestal(x,y+1,24);
    brass(x-10,y+2,21,3);rect(x-10,y+5,21,1,'#3b1a3b');
    oval(x,y-1,11,3,'#873850');oval(x,y-1,9,2,'#dd536f');
    if(stolen)return;
    const h=y-8+I(Math.sin(t*2.2)*1.6);
    glow(x,h,30,r.tint,.62);glow(x,h,14,r.tint,.48);
    if(!on) {
      for(const d of [-1,1]) {
        rect(x+12*d,y-17,1,18,'#9bdaff95');rect(x+11*d,y-12,1,11,'#e9ffff47');
        line(x+12*d,y-17,x+8*d,y-21,'#d4ebffb3');
      }
      rect(x-8,y-21,17,1,'#defaff96');
      rect(x-10,y-19,4,1,'#ffffff95');
    }
    gem(x,h,r.tint);
    spark(x-6,h-5,I(2+Math.sin(t*3)),'#fff9fb');
    if(!on) {
      rect(x-4,y+1,9,9,ink);rect(x-3,y+2,7,7,gold);
      rect(x-2,y-1,5,3,cream);rect(x-1,y,3,2,ink);
      rect(x-1,y+4,3,2,bronze);rect(x,y+5,1,2,bronze);
    } else for(let j=0;j<6;j++){
      const u=x+I(Math.sin(2.4*j+t)*14);
      spark(u,y-((j*9+t*8)%25),j%2,'#fff5dc');
    }
  }
  const hood=[
    '..........aaaaaa........',
    '........aabddddbaa......',
    '.......abdeffedddba.....',
    '......abdedddccddcba....',
    '.....abdddccccccbccba...',
    '.....abcccbbbbbccbbba...',
    '....abcccbaaaaaaabbcba..',
    '....abccbaaaaaaaaabcca..',
    '...abccbaaaaaaaaaaabca..',
    '...abbaaaahhaaaahhaaba..',
    '...abaaaaahhaaaahhaaba..',
    '...abaaaaaggaaaaggaaba..',
    '....abaaaaaaaaaaaaaba...',
    '....abbbaaaaaaaaaabbba..',
    '...abccbgghhhhhgggbcba..',
    '...abccbbggigmggbbccba..',
    '..abcbabbbcimcbbbabcba..',
    '..abbaabccbbbbbbaabbaa..',
    '..aaaabcccbbbbbcbaaaa...',
    '.....abccbcbbbcbba......',
    '....abccbaammmaabba.....',
    '....abbbaaabbbbaaba.....',
    '...abbaabcdabbcdbaba....',
    '...aaaabbbbaabbbbaaa....'
  ];
  const fabric={a:'#070922',b:'#171c3a',c:'#333663',d:'#515599',e:'#8484ca',f:'#acb2ec',g:'#28c6bc',h:'#b1fff2',i:'#fff3ae',m:'#de9848'};
  function thief(x,y,t,walk,flip,faded,carry,scale=1) {
    c.save();c.translate(I(x),I(y));if(flip)c.scale(-1,1);
    c.scale(scale,scale);
    if(faded)c.globalAlpha=.4;
    shadow(0,10,11,4);
    const b=walk?I(Math.sin(t*22)*1.6):I(Math.sin(t*2.9)*.54);
    const f=I(Math.sin(t*7)*2);
    poly([[-3,0],[-12,-1],[-18,-5+f],[-17,-2+f],[-20,0+f],[-12,3],[-3,2]],'#063348');
    poly([[-3,-1],[-11,-2],[-18,-6+f],[-16,-3+f],[-19,-2+f],[-12,1],[-4,2]],'#20b6b5');
    line(-17,-5+f,-10,-1,'#8effdc');
    rect(-7,8+b,6,3,ink);rect(2,8-b,6,3,ink);
    stamp(-12,-14+b,hood,fabric);
    if(!walk&&t%4.5>4.35)rect(-3,-5+b,10,3,ink);
    if(carry) {glow(0,-21,15,r.tint,.6);gem(0,-21,r.tint);}
    c.restore();
  }
  function fixture(x,y,vertical) {
    c.save();c.translate(x,y);
    if(vertical)c.rotate(Math.PI/2);
    else if(x>W/2)c.scale(-1,1);
    stone(-10,-12,16,25,'#717591','#3c3e60',ink);
    for(const s of [-1,1]) {
      brass(-8,s*9-1,12,3);
      rect(-6,s*5,9,1,'#a0704a');
    }
    oval(0,0,9,9,ink);oval(0,0,8,8,bronze);oval(0,0,7,7,gold);
    oval(1,0,6,6,'#341332');oval(2,0,4,4,'#e72460');
    glow(5,0,17,'#ff1757',.75);oval(4,0,2,2,'#ffafbc');spark(5,0,2,'#fff');
    c.restore();
  }
  function beam(opt,t) {
    const points=opt.points.map(([a,b])=>[Math.max(14,Math.min(W-14,X(a))),Math.max(top-10,Math.min(311,Y(b)))]);
    for(let k=1;k<points.length;k++) {
      const [x,y]=points[k-1],[u,v]=points[k];
      const vert=x===u,lo=Math.min(x,u),up=Math.min(y,v);
      const w=Math.abs(u-x),h=Math.abs(v-y);
      for(const [d,color] of [[8,'#ff255009'],[5,'#ff0b5019'],[3,'#ff034332'],[2,'#ff104f62'],[1,'#ff205f'],[0,'#ffd9cf']]) {
        if(vert)rect(lo-d,up,d*2+1,h,color);else rect(lo,up-d,w,d*2+1,color);
      }
      const n=(t*81)%(w+h||1);
      const a=x+Math.sign(u-x)*n,b=y+Math.sign(v-y)*n;
      glow(a,b,8,'#ff376b',.65);rect(a-(!vert?2:0),b-(vert?2:0),vert?1:4,vert?4:1,'#fff');
      glow(u,v,k===points.length-1?17:11,'#ff2555',.7);
      spark(u,v,3,'#fff4d5');
    }
    fixture(points[0][0],points[0][1],r.source[1]<0);
  }
  function lamp(light,next,f,t) {
    const x=I(X(light.col)+(next.col-light.col)*f);
    const stop=I(light.stop+(next.stop-light.stop)*f);
    const start=top-6,end=Math.max(start+8,top+stop*th);
    const a=X(light.left)-10,b=X(light.right)+10;
    rect(a,71,b-a,7,ink);rect(a+1,72,b-a-2,1,'#906039');rect(a+1,76,b-a-2,1,'#735433');
    for(let j=light.left;j<=light.right;j++) {
      rect(X(j)-1,73,3,3,'#f3a448');
      for(let d=-1;d<=1;d+=2)rect(X(j)+d*6,74,1,1,'#967049');
    }
    const g=c.createLinearGradient(x,start,x,end);
    g.addColorStop(0,'#fff49d99');g.addColorStop(.3,'#ffb93772');g.addColorStop(1,'#ff9b2639');
    poly([[x-4,start],[x+4,start],[x+17,end],[x-17,end]],g);
    for(const d of [-1,1]) {
      line(x+d*5,start,x+d*17,end,'#ffda7677');
      line(x+d*3,start,x+d*11,end,'#fff29a39');
    }
    for(let i=0;i<stop;i++) {
      rect(x-17,Y(i)-15,35,30,'#ffad2314');
      const v=Y(i)+12;
      for(const s of [-1,1]) {
        rect(x+14*s-1,v-3,2,4,'#ffd7738c');rect(x+13*s-1,v,3,1,'#ffd7739c');
      }
    }
    for(let j=0;j<13;j++) {
      const fraction=(j*.387+t*.12)%1;
      rect(x+(3+12*fraction)*Math.sin(j*2.9),start+(end-start-2)*fraction,1,j%2+1,'#fff6b8ae');
    }
    oval(x,end-3,16,3,'#ffbd3a6e');rect(x-14,end-3,29,1,'#ffe691ad');
    glow(x,end-3,21,'#ffd459',.35,7);
    stone(x-9,66,19,11,cream,bronze,ink);brass(x-7,67,15,7);
    oval(x,73,7,6,ink);oval(x,73,6,5,'#ac5934');oval(x,73,5,4,gold);
    oval(x,74,4,3,'#fff7bd');glow(x,75,17,'#ffbd41',.76);
    const dir=light.dir;
    for(let i=0;i<3;i++) {
      rect(x+(11+i)*dir,71+i,1,1,cream);rect(x+(11+i)*dir,75-i,1,1,cream);
    }
  }
  function brackets(i,col,pad=14) {
    const x=px(i),y=py(i);
    for(const s of [-1,1])for(const t of [-1,1]) {
      rect(x+s*pad,y+t*(pad-1),1,-5*t,col);rect(x+s*pad,y+t*(pad-1),-5*s,1,col);
    }
  }
  function trail(trace,head,t,film) {
    const {frames,fault}=trace,plan=head==null;
    const visible=plan?frames.length-1:Math.min(frames.length-1,Math.ceil(head));
    for(let k=1;k<=visible;k++) {
      const cur=frames[k],before=frames[k-1],bad=fault&&k>=fault.t;
      const col=bad?'#ff8b79':'#75ffdb';
      const x=px(before.i),y=py(before.i),u=px(cur.entry),v=py(cur.entry);
      c.save();
      if(!plan)c.globalAlpha=film?Math.max(.09,.84-(head-k)*.15):.55;
      if(cur.d!==4) {
        const length=Math.abs(x-u)+Math.abs(y-v);
        const ratio=!plan&&k>head ? head+1-k:1;
        for(let j=0;j<length*ratio;j+=6) {
          const a=x+(u-x)*j/length,b=y+(v-y)*j/length;
          rect(a-1,b-1,3,3,ink);rect(a-1,b-1,2,2,col);
        }
        rhombus(u,v,4,4,ink);rhombus(u,v,2,2,col);
      } else {
        oval(x,y,7,7,ink);oval(x,y,6,6,cream);oval(x,y,5,5,dark);
        rect(x,y-3,1,4,cream);rect(x,y,3,1,cream);
      }
      c.restore();
    }
    if(!plan)return;
    const end=trace.end;
    if(visible>0)brackets(end,fault?'#ffac72':'#83ffda',16);
    if(fault&&fault.at>=0) {
      const u=px(fault.at),v=py(fault.at);
      glow(u,v,21,'#ff322d',.73);oval(u,v,8,8,'#2d1029');oval(u,v,7,7,'#ad2e43');
      for(const s of [-1,1])line(u-4,v-4*s,u+3,v+3*s,'#fff4cb',2);
    }
  }
  function motion(trace,head,t,finish,film) {
    const frames=trace.frames,plan=head==null;
    const beat=plan?0:Math.min(head,frames.length-1),k=Math.floor(beat);
    const start=frames[k],next=frames[k+1],f=beat-k;
    let x=px(start.i),y=py(start.i),alpha=1;
    const move=next&&next.i!==start.i;
    if(move) {
      const warp=next.i!==next.entry;
      const progress=warp?Math.min(f/.58,1):f;
      const s=progress*progress*(3-2*progress);
      x+=(px(next.entry)-x)*s;y+=(py(next.entry)-y)*s;
      if(warp) {
        if(f>.6) {x=px(next.i);y=py(next.i);}
        alpha=Math.min(1,Math.abs(.6-f)*3);
        glow(x,y,24,'#c895ff',1-alpha);
      }
    }
    const dir=next?next.d:start.d;
    if(plan) {
      glow(x,y+3,23,'#31edc5',.33,16);
      oval(x,y+8,14,6,'#6bf8da');oval(x,y+8,13,5,'#155268');
    }
    c.save();c.globalAlpha=alpha;
    thief(x,y,t,move,dir===2,false,finish>0);
    c.restore();
    if(plan&&!trace.frames[1]) {
      const v=y-22+I(Math.sin(t*3));
      poly([[x-5,v-3],[x+5,v-3],[x,v+3]],ink);
      poly([[x-4,v-3],[x+4,v-3],[x,v+2]],'#a1ffe7');
    }
    if(finish>0) {
      const u=Math.min(1,finish/1.05);
      glow(x,y-17,56,r.tint,.48*(1-u*.6));
      for(let j=0;j<32;j++) {
        const a=j*2.4,b=(30+j%5*11)*u*(1.9-u);
        const cx=x+Math.cos(a)*b,cy=y-10+Math.sin(a)*b+27*u*u;
        spark(cx,cy,I((1-u)*2),[cream,'#fff',r.tint,'#76fbdc'][j%4]);
      }
    }
  }
  function build(index) {
    scene=index;r=Wing.rooms[index];p=themes[index];seed=3317+index*111;
    c=bg.getContext('2d');floor();roomFrame();
    for(const m of r.mirrors)rail(m);
    for(const [a,b,type] of r.blocks)({fern,bust,vase:urn})[type](X(a),Y(b));
  }
  function draw(state) {
    const {index,config,opt,trace,head,hover,drag,effect,finish,film,t}=state;
    if(index!==scene)build(index);
    c=screen;c.drawImage(bg,0,0);
    for(const x of [114,176,344,406]) {
      const a=t*3+x*7;
      glow(x,39,19+I(Math.sin(a)*2),'#ffb94b',.16+.04*Math.cos(a*2));
      rect(x+Math.sin(a),40-(t*8+x)%15,1,1,'#ffda74');
    }
    for(let i=0;i<11;i++) {
      const a=(i*8.6+t*.67)%1;
      if(a>.8)spark(224+(i*19)%72,7+(i*13)%31,I((a-.8)*7),'#bdedff');
    }
    const tick=head==null?(trace.fault?.t??(trace.frames.length-1)):head;
    const beat=Math.floor(tick),fraction=tick-beat;
    const lights=Wing.sweep(r,opt,beat),after=Wing.sweep(r,opt,beat+1);
    lights.forEach((s,j)=>lamp(s,after[j],fraction,t));
    for(const gate of r.gates)archway(px(gate),py(gate),t);
    r.mirrors.forEach((m,k)=>{
      if(m.stops.length===1)return;
      const p=m.stops.find(i=>i!==opt.mirrors[k]);
      socket(px(p),py(p),hover===p||drag===k,t);
    });
    if(head==null&&hover>=0) {
      rect(px(hover)-17,py(hover)-15,34,30,'#c6f7ff14');
      brackets(hover,opt.solid.has(hover)&&!opt.mirrors.includes(hover)?'#ddab81':'#ffe6a1',15);
    }
    beam(opt,t);
    trail(trace,head,t,film);
    opt.mirrors.forEach((i,k)=>{
      let x=px(i),y=py(i),angle;
      const face=config[k]&1;
      if(effect&&effect.k===k&&effect.age<1) {
        const a=(1-effect.age)**3;
        if(effect.from!==i) {
          x+=(px(effect.from)-x)*a;y+=(py(effect.from)-y)*a;
        } else angle=(face?1:-1)*Math.PI/4*(1-2*a);
      }
      mirror(x,y,k,face,t,hover===i||drag===k,angle);
    });
    eye(px(r.eye),py(r.eye),opt.open,t);
    prize(px(r.prize),py(r.prize),opt.open,t,finish>0);
    motion(trace,head,t,finish,film);
    if(film) {
      fade(0,0,55,H,'#05041788','#05041700',true);
      fade(W-55,0,55,H,'#05041700','#05041788',true);
      fade(0,0,W,30,'#03041daa','#05041700');
      fade(0,H-30,W,30,'#05041700','#03041daa');
      for(let n=0;n<31;n++) {
        const x=I((n*137+23+t*3)%W),y=I((n*71+H-(t*8)%H)%H);
        rect(x,y,1,1,'#ffe9a8b8');
      }
    }
  }
  function hit(event) {
    const b=canvas.getBoundingClientRect();
    const x=(event.clientX-b.left)*W/b.width,y=(event.clientY-b.top)*H/b.height;
    const a=Math.floor((x-left)/tw),j=Math.floor((y-top)/th);
    if(!Wing.inside(a,j))return -1;
    return Wing.cell(a,j);
  }
  // A separate rooftop vista closes the reel. The skyline is painted once.
  const skyline=document.createElement('canvas');
  let cityReady=false;
  function city() {
    skyline.width=W;skyline.height=H;c=skyline.getContext('2d');seed=76532;
    fade(0,0,W,182,'#090d2b','#434295');
    fade(0,134,W,89,'#58489800','#ff8d8a');rect(0,223,W,100,'#e78a97');
    glow(261,142,184,'#da7bd3',.28,108);
    for(let i=0;i<313;i++) {
      const x=irange(1,W-1),y=irange(0,180);
      if(i%12===0)spark(x,y,1,'#ffecbc');
      else rect(x,y,1,1,['#96c5ef','#f3dbf3','#8a95db'][i%3]);
    }
    const mx=440,my=62;
    glow(mx,my,74,'#74b9ff',.41);glow(mx,my,51,'#f1b1ff',.3);
    oval(mx,my,27,27,'#dae9ff');oval(mx,my,26,26,'#fff2cd');
    oval(mx+10,my-7,24,24,'#333d7b');spark(mx+15,my-7,3,cream);
    for(let n=0;n<21;n++) {
      const u=irange(0,W),v=irange(91,171);
      rect(u,v,irange(12,82),2,'#d7c5ff2c');
      rect(u+7,v+2,irange(12,49),3,'#d7a3ff24');
      rect(u-12,v+6,irange(16,54),1,'#ffd3c339');
    }
    for(let z=0;z<3;z++) {
      const col=['#5c518d','#363861','#222343'][z];
      for(let x=-5;x<W;) {
        const w=irange(7+5*z,16+6*z),y=irange(155,205)+z*21;
        rect(x,y,w,300-y,col);
        const u=x+I(w/2);
        if(random()>.64) {
          const h=irange(10,30);
          poly([[x,y],[u,y-h],[x+w-1,y]],col);
          rect(u,y-h-7,1,12,col);
          if(random()>.55)rect(u,y-h-8,1,1,gold);
        } else if(random()>.65) {
          oval(u,y,I(w/2),irange(6,14),col);
          rect(u,y-20,1,12,col);rect(u-3,y-17,7,1,col);
        }
        for(let a=3;a<w-1;a+=5)for(let b=y+5;b<272;b+=8)
          if(random()>.40)rect(x+a,b,2,3,random()>.5?'#ffcd8399':'#8bc2ef88');
        x+=w;
      }
    }
    // Copper-roofed observatory and two bell towers.
    for(const [x,y,w] of [[354,157,25],[308,182,11],[400,182,11],[173,171,15]]) {
      const big=w>20;
      const dark='#151a38',mid='#373b66';
      rect(x-w,y,w*2+1,275-y,dark);oval(x,y,w,big?27:16,dark);
      oval(x-2,y,w-3,big?25:14,mid);
      rect(x-2,y-(big?48:38),4,big?26:24,dark);
      rhombus(x,y-(big?45:33),3,5,'#292744');rect(x,y-(big?57:43),1,15,'#2a2a4d');
      rect(x,y-(big?57:43),1,2,cream);
      for(const d of [-1,1]) {
        const end=y-(big?24:13);
        line(x+d*(w-5),y,x+d*4,end,'#151c3b',2);
        line(x+d*(w-6),y,x+d*4,end,'#7f6090');
      }
      rect(x-w-3,y,2*w+7,4,'#0e1229');
      rect(x-w-2,y+2,2*w+5,1,'#996e69');
      for(let a=x-w+5;a<x+w-2;a+=7) {
        arch(a,y+12,2,y+24,'#956477');rect(a,y+11,1,12,'#ffc586');
      }
      rect(x-w-3,y+28,2*w+7,5,'#0c1027');
      rect(x-w-2,y+29,2*w+5,1,'#564967');
    }
    // Near towers and glowing windows on the river.
    for(const [x,y,w] of [[14,133,28],[486,177,36],[197,226,32],[273,207,24],[443,228,23]]) {
      rect(x-w,y,w*2,276-y,'#0c1128');
      poly([[x-w-5,y],[x,y-w*2],[x+w+5,y]],'#11142f');
      poly([[x-w-5,y],[x,y-w*2],[x-8,y]],'#242849');
      rect(x,y-w*2-17,1,18,'#090d25');
      rect(x-w-2,y,w*2+4,3,'#353051');
      for(let u=x-w+6;u<x+w-2;u+=10)for(let v=y+9;v<260;v+=17) {
        arch(u,v,2,v+6,'#272d51');
        if(random()>.3) {rect(u-1,v,2,5,random()>.5?'#eb9e67':'#6589bb');glow(u,v+2,6,'#ef9848',.22);}
      }
    }
    for(let x=-9;x<W;x+=21) {
      rect(x,248,3,39,'#07091c');rect(x+1,249,1,30,'#312c4c');rhombus(x+1,244,2,5,ink);
      for(const d of [-1,1]) {
        line(x+1,252,x+1+d*10,264,ink,2);line(x+1,280,x+1+d*10,264,ink,2);
      }
    }
    for(const y of [247,278])stone(0,y,W,5,'#4e4059','#18152d','#080817');
    rect(0,281,W,H-281,'#0d0e25');
    for(let n=0;n<12;n++)stone(n*44,283,44,12,'#46395a','#26213d','#0d0d21');
    fade(0,295,W,27,'#20203a','#080919');
    for(const [x,y] of [[86,242],[468,268]]) {
      rect(x-44,y,88,84,'#090b1f');
      stone(x-42,y,84,7,'#83708e','#474364','#0e1028');
      rect(x-41,y+3,82,1,'#bd8662');
      for(let n=-36;n<=36;n+=18) {
        stone(x+n-4,y+7,8,66,'#403859','#26203e','#08091d');
        brass(x+n-4,y+9,8,3);
      }
      rect(x-46,y-3,92,4,'#111531');rect(x-44,y-4,88,1,'#8e7692');
    }
    fade(0,288,W,35,'#05061e00','#05061e');
    fade(0,0,45,H,'#060820aa','#06082000',true);
    fade(W-45,0,45,H,'#06082000','#060820aa',true);
    cityReady=true;
  }
  function ending(t) {
    if(!cityReady)city();
    c=screen;c.drawImage(skyline,0,0);
    for(let j=0;j<20;j++) {
      const x=(j*37+66)%510,y=(j*79+26)%153,s=1.5*Math.sin(t*2.7+j*3);
      if(s>0)spark(x,y,I(s),j%2?cream:'#e3ecff');
    }
    for(let n=0;n<4;n++) {
      const f=(t*.21+n*.236)%1;
      if(f>.18)continue;
      const x=(n*121+220)%480-f*305,y=n*23+f*128;
      for(let j=0;j<16;j++)rect(x+j,y-j*.42,1,1,j<5?'#fff5c3':'#ecdbff90');
      spark(x,y,1,'#fff');
    }
    for(let j=0;j<5;j++) {
      const x=260+(j-2)*43,y=90+Math.pow(j-2,2)*5+I(Math.sin(t*2+j)*2);
      const color=Wing.rooms[j].tint;
      glow(x,y,27,color,.6);
      c.save();c.translate(x,y);c.scale(1.35,1.35);gem(0,0,color);c.restore();
      spark(x-7,y-6,2+I(Math.sin(t*3+j)),'#fff');
      for(let n=0;n<6;n++) {
        const u=x+I(Math.sin(2.4*n+t)*15),v=y+21-((n*9+t*8)%42);
        rect(u,v,1,2,'#ffe8b6aa');
      }
    }
    glow(88,202,48,'#45e5f7',.23);
    thief(87,204,t,false,false,false,false,3);
    for(const [x,y] of [[183,273],[347,273],[471,259]]) {
      glow(x,y-8,20,'#ffb956',.4);
      rect(x-3,y-15,7,14,ink);rect(x-2,y-13,5,9,'#f6954a');rect(x-1,y-12,3,7,cream);
      rect(x-4,y-15,9,2,bronze);rhombus(x,y-17,3,2,gold);
    }
  }
  return {draw,hit,ending};
})();

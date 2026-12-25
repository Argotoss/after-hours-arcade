'use strict';
// An ink and watercolour chart drawn entirely in local canvas coordinates.
const SeaChart = (() => {
  const TAU=Math.PI*2;
  const {sin,cos,abs,min,max,round}=Math;
  const geography=[
    [162,136,112,68,-.14],[487,114,142,88,.03],[832,167,108,76,-.28],
    [442,341,150,93,-.21],[793,408,106,65,.14],[186,539,126,83,.19],[557,577,108,63,-.19]
  ];
  const earth='#494832',ink='#244748',cream='#ffefc2';
  let ctx,rng,places,w,h,fieldW,fieldH,unit,dpr,compact,cache='',grain;
  const random=(a,b)=>a+(b-a)*rng();
  const pick=list=>list[Math.floor(rng()*list.length)];
  function path(d,fill,line,width=1) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){ctx.fillStyle=fill;ctx.fill(p);}
    if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke(p);}
  }
  function dot(x,y,r,fill,line,width=1,ry=r){
    const p=new Path2D();
    p.ellipse(x,y,r,ry,0,0,TAU);path(p,fill,line,width);
  }
  function line(x,y,x1,y1,color,width=1) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function rect(x,y,r,b,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,r,b);}
  function local(x,y,s,fn,angle=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);fn();ctx.restore();
  }
  function gradient(y0,y1,colors) {
    const g=ctx.createLinearGradient(0,y0,0,y1);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function halo(x,y,r,hue,end) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,hue);g.addColorStop(1,end);dot(x,y,r,g);
  }
  function text(str,x,y,size,color,style='normal',family='Georgia') {
    ctx.font=style+' '+size+'px '+family+',serif';
    ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(str,x,y);
  }
  function noisyPaper() {
    if(grain)return grain;
    const c=document.createElement('canvas');c.width=256;c.height=256;
    const g=c.getContext('2d'),im=g.createImageData(256,256);
    const rand=Voyage.random(425);
    for(let i=0;i<im.data.length;i+=4){
      const k=rand();
      im.data[i]=k<.5?55:255;
      im.data[i+1]=k<.5?31:239;
      im.data[i+2]=k<.5?9:192;
      im.data[i+3]=Math.floor(rand()*27);
    }
    g.putImageData(im,0,0);grain=c;
    return c;
  }
  function sea() {
    rect(0,0,w,h,gradient(0,h,['#246673','#35868a','#428f8c','#28717b']));
    const cloud=unit*350;
    for(let k=0;k<64;k++){
      halo(random(0,w),random(0,h),cloud*random(.23,1.22),
        pick(['#0b485839','#a5dabb25','#0c4e5e30','#c7deb322']),'#65a7a000');
    }
    const grid=max(55,unit*92);
    ctx.save();
    for(let i=0;i<w/grid+2;i++){
      const x=i*grid-grid*.34;
      line(x,0,x,h,'#fae4a734',.75);
    }
    for(let j=0;j<h/grid+2;j++){
      const y=j*grid-grid*.78;
      line(0,y,w,y,'#fae4a734',.75);
    }
    const x=fieldW*.881,y=fieldH*.866;
    for(let a=0;a<32;a++){
      const theta=a*TAU/32;
      line(x,y,x+cos(theta)*w*2,y+sin(theta)*w*2,'#efe6ac2b',.7);
    }
    for(let r=1;r<5;r++)dot(x,y,r*grid*2.35,null,'#d7e3bd22',.85);
    ctx.restore();
    for(let j=0;j<1750;j++){
      const xx=random(0,w),yy=random(0,h),s=random(.25,1.55)*unit;
      local(xx,yy,s,()=>{
        path('M-8 0 Q-3 -1.5 0 0 T8 0',null,pick(['#d0e7ca55','#01465650','#b5decc59']),.85);
        if(rng()<.28){
          path('M-5 3 Q-2 2 0 3 T6 3',null,'#d4ebce55',.8);
          line(6,-2,11,-2,'#e1efd254',.9);
        }
      });
    }
    for(let n=0;n<65;n++){
      local(random(0,w),random(0,h),unit*random(.6,1.2),()=>{
        path('M-18 1 Q-12 2 -8 -2 Q-4 2 0 -2 Q4 2 8 -2 Q12 2 18 1',null,'#174f5890',1.15);
        path('M-10 3 Q-5 5 0 3 Q4 5 8 3',null,'#e6f4ce80',.9);
      });
    }
  }
  function compass(x,y,s){
    local(x,y,s,()=>{
      const gold='#ebcc8d',dark='#204d51',light='#fbebbd';
      dot(0,0,58,'#195b602d',gold,.9);
      dot(0,0,54,null,gold,.5);
      dot(0,0,43,null,gold,1);
      dot(0,0,40,null,dark,1);
      for(let j=0;j<64;j++){
        ctx.save();ctx.rotate(j*TAU/64);
        line(0,44,0,j%4?48:53,j%4?gold:light,j%4?.75:1.6);ctx.restore();
      }
      for(let k=0;k<2;k++){
        for(let l=0;l<4;l++){
          ctx.save();ctx.rotate(l*TAU/4+(k?0:TAU/8));
          const n=k?66:43;
          path('M0 0 L-8 -8 L0 -'+n+' L8 -8 Z',dark,gold,1);
          path('M0 0 L0 -'+n+' L8 -8 Z',k?light:gold);
          ctx.restore();
        }
      }
      dot(0,0,10,dark,gold,1.4);dot(0,0,6,gold,dark,1.5);
      path('M0 -72 L-5 -81 L0 -92 L5 -81 Z',gold,dark,1);
      text('N',0,-99,18,cream,'bold');
      text('S',0,84,14,cream);text('W',-77,5,14,cream);text('E',77,5,14,cream);
    });
  }
  function ship(x,y,s,flip=false) {
    local(x,y,s,()=>{
      if(flip)ctx.scale(-1,1);
      dot(0,2,32,'#084a5977',null,0,4);
      path('M-40 1Q-11 5 4 4 T37 0 M-24 6Q-10 8 5 7 T27 4 M-16 9H8',null,'#e2f1d2',1);
      path('M-28 -9 Q0 -2 27 -9 L18 0 Q0 5 -20 1Z','#8a492c','#283c37',1.6);
      path('M-27 -7 Q0 -1 24 -7',null,'#f8cb7a',1.5);
      line(-5,-5,-5,-58,earth,2);line(10,-6,10,-43,earth,1.4);
      line(-29,-9,-5,-52,earth,.95);line(-5,-51,28,-10,earth,.9);
      path('M-5 -54 Q-17 -59 -26 -54 L-20 -51 L-26 -48 L-5 -49Z','#c95d36','#593d26',.8);
      path('M-6 -46Q-25 -37 -27 -14Q-16 -17 -6 -11Z','#ffeab7',earth,1.15);
      path('M-6 -44Q-15 -28 -12 -15L-6 -11Z','#d4a462');
      path('M-3 -49 Q9 -33 7 -12 Q0 -9 -6 -12 Q0 -31 -3 -49Z','#fff2c9',earth,1.2);
      path('M11 -38 Q27 -23 26 -13 Q18 -16 10 -11Z','#f3bd72',earth,1.05);
      path('M12 -33 Q19 -23 19 -15L15 -13Z','#bb6138');
      path('M-20 -10 L-8 -10 M-19 -15 Q-16 -27 -10 -35',null,'#986637',.75);
    });
  }
  function whale(x,y,s){
    local(x,y,s,()=>{
      const ocean='#194f5b';
      path('M-60 8Q-15 17 42 11 M-36 17Q-6 22 17 16 M-55 13L-42 14 M32 16L45 14',null,'#b1dccc',1.4);
      path('M-46 6 Q-48 -10 -24 -15 Q-10 -19 13 -7 Q27 -1 38 -10 Q38 -20 26 -24 Q40 -27 45 -19 Q53 -29 64 -26 Q53 -20 51 -13 Q49 -5 33 4 Q10 15 -35 11 Q-43 11 -46 6Z',ocean,'#133e46',1.3);
      path('M-46 5 Q-40 10 -9 3 Q14 11 31 5 Q4 15 -35 11Q-45 11 -46 5Z','#b7d0ac');
      path('M-22 -13 Q-3 -14 10 -5 Q-3 -10 -22 -13Z M39 -10Q43 -17 40 -20Q47 -16 39 -10Z','#508689');
      path('M-10 3Q-6 13 9 18Q2 10 5 5',ocean,'#133e46',1.2);
      dot(-33,-1,1.7,'#f6d692');dot(-33,-1,.85,ink);
      for(let k=0;k<7;k++)line(-40+k*3,7,-36+k*3,10,ocean,.65);
      path('M-24 -20Q-21 -38 -33 -40 M-23 -22Q-20 -36 -11 -35 M-25 -21Q-30 -30 -35 -29',null,'#c7e5cd',1.5);
      dot(-36,-39,1.5,'#c7e5cd');dot(-10,-31,1.4,'#c7e5cd');
    });
  }
  function birds(x,y,s) {
    local(x,y,s,()=>{
      for(let k=0;k<4;k++){
        local(k*13,k%2?-6-k*2:-3*k,random(.6,1.15),()=>{
          path('M-7 -3 Q-2 -4 0 0 Q2 -5 7 -4',null,'#173e42',1.7);
          path('M-7 -4 Q-3 -5 -1 -2',null,'#f4ebbc',.9);
        });
      }
    });
  }
  function curveTitle(title,x,y,s,rot=0) {
    local(x,y,s,()=>{
      let i=0;
      for(const ch of title) {
        const d=(i++-(title.length-1)*.5)*12;
        local(d,d*d*.0009,1,()=>text(ch,0,0,13,'#fff1c8b3','italic'),d*.0018);
      }
    },rot);
  }
  function features() {
    const X=n=>n*fieldW,Y=n=>n*fieldH,u=unit;
    if(!compact){
      curveTitle('S I L K   S T R A I T',X(.455),Y(.771),u,-.28);
      curveTitle('M I R R O R   S E A',X(.793),Y(.082),u,.08);
      curveTitle('W E S T E R N   D E E P',X(.128),Y(.584),u,.1);
    }
    compass(X(.887),Y(.858),u*.93);
    whale(X(.126),Y(.505),u*.92);
    ship(X(.286),Y(.412),u*.85);
    ship(X(.674),Y(.378),u*.73,true);
    ship(X(.88),Y(.488),u*.5);
    ship(X(.374),Y(.842),u*.58,true);
    birds(X(.055),Y(.403),u);birds(X(.71),Y(.84),u);
    birds(X(.278),Y(.106),u);birds(X(.634),Y(.15),u);
    birds(X(.284),Y(.647),u*.9);
  }
  function shape(rx,ry,rot,seed,shrink=1) {
    const rand=Voyage.random(seed),points=[];
    const phases=Array.from({length:10},()=>rand()*TAU);
    for(let i=0;i<180;i++){
      const a=i/180*TAU;
      const r=1+.088*sin(a*3+phases[0])+.11*sin(a*5+phases[1])+.054*sin(a*8+phases[2])
        +.04*sin(a*13+phases[3])+.028*sin(a*18+phases[4])+.018*sin(a*30+phases[5])
        +.024*sin(a*40+phases[6])+rand()*.044;
      const x=rx*r*cos(a)*shrink,y=ry*r*sin(a)*shrink;
      points.push([x*cos(rot)-y*sin(rot),y*cos(rot)+x*sin(rot)]);
    }
    const p=new Path2D();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();
    return {p,points};
  }
  function stone(x,y,s,col='#998c62') {
    local(x,y,s,()=>{
      path('M-5 1L-2 -5L2 -6L5 0L2 2Z',col,earth,.8);
      path('M-5 1L-2 -5L2 -6L0 0Z','#e7d4a3');
      path('M-6 3L6 3',null,'#f6dc9e',.9);
    });
  }
  function coastline(i,z) {
    const {p,points}=z.outline;
    ctx.save();
    for (const [k,color] of [[62,'#77c9ad43'],[48,'#93d5b35c'],[32,'#7bd8ba77'],[18,'#c7e7bfa1']]){
      path(p,null,color,k);
    }
    ctx.lineJoin='round';
    ctx.setLineDash([11,3,7,9,21,4]);
    path(p,null,'#c9efda8f',34);ctx.setLineDash([]);
    for(let j=0;j<points.length;j++){
      const [x,y]=points[j],r=random(1.05,1.38);
      if(rng()<.68)line(x*r-3,y*r,x*r+random(1,6),y*r,'#f0f3cb8c',.9);
      if(rng()<.06)stone(x*r,y*r,random(.4,1.1));
    }
    const depth=i.rock?9:5;
    ctx.translate(0,depth+1);
    path(p,'#687343','#f5eeca',7);path(p,null,'#396052',2.2);
    ctx.translate(0,-1);
    path(p,gradient(-z.ry,z.ry,['#c7a46d','#96713f','#715939']),earth,1.5);
    for(const [x,y] of points){
      if(y<-4)continue;
      line(x,y-1,x+random(-2,2),y-depth+1,pick(['#d6b06b','#65492f','#e9c683','#4a4432']),random(.6,2.4));
    }
    ctx.translate(0,-depth);
    path(p,gradient(-z.ry,z.ry,['#f9da97','#ddd58a','#f7dc93']),earth,1.75);
    ctx.save();ctx.clip(p);
    for(const [scale,color] of [[.922,'#b4bd67'],[.82,'#9dad58'],[.74,'#b3c274']]){
      ctx.save();ctx.scale(scale,scale);path(p,color,'#6b79423d',1.1);ctx.restore();
    }
    for(let j=0;j<105;j++){
      const x=random(-z.rx,z.rx),y=random(-z.ry,z.ry),r=random(4,20);
      dot(x,y,r,pick(['#f8de823a','#658e4733','#ffe29655','#84a94740']),null,0,r*.5);
    }
    for(let j=0;j<350;j++){
      const x=random(-z.rx,z.rx),y=random(-z.ry,z.ry);
      line(x,y,x+random(1.2,5),y+random(-1,1),pick(['#3b5f374f','#e9e893cc','#735b324a']),random(.5,1.35));
    }
    ctx.restore();
    for(let j=0;j<points.length;j++){
      const [x,y]=points[j];
      if(rng()<.38)line(x*.962,y*.962,x*.962+random(.5,3),y*.962,'#9f783aab',.85);
    }
    ctx.restore();
  }
  function peak(x,y,s,snow=true) {
    local(x,y,s,()=>{
      path('M-38 0 L-28 -11 L-22 -25 L-17 -22 L-11 -39 L-7 -43 L0 -59 L6 -48 L11 -44 L18 -25 L22 -27 L27 -14 L38 0 L16 -4 L6 1 L-3 -3 L-12 1 L-24 -3 Z','#e0bc79',earth,1.65);
      path('M0 -58L-2 -37L-9 -24L-7 -18L-18 -3L-9 -5L-2 -4L6 0L16 -4L36 -1L28 -14L22 -26L18 -24L10 -43L6 -46Z','#937454');
      path('M0 -55L-5 -30L0 -33L-3 -21L-10 -9L-4 -14L2 -24L8 -21L6 -36Z','#baa16a');
      path('M-20 -23L-24 -10L-35 -1L-28 -4L-19 -15L-18 -22 M12 -39L13 -22L24 -11L17 -23Z','#765839');
      for(let k=0;k<7;k++)line(3+k*2,-34+k*3,10+k*2.4,-20+k*2.8,'#5c4c36',.76);
      if(snow) {
        path('M0 -58L-7 -43L-11 -39L-15 -28L-7 -34L-6 -30L-1 -36L3 -31L7 -34L13 -30L10 -43L6 -47Z','#fcf1cd','#655f4c',.85);
        path('M0 -57 L0 -44 L3 -41 L4 -35 L7 -35 L12 -31 L10 -43 L6 -47Z','#bdd3c8');
      }
      path('M-25 -4 L-18 -9 M-2 -7L2 -15L5 -12 M-25 -9L-20 -17',null,earth,1);
    });
  }
  function pine(x,y,s) {
    local(x,y,s,()=>{
      dot(1,0,5,'#4e603b80',null,1,1.5);
      line(0,0,0,-8,'#553c2a',1.65);
      path('M0 -21L-4 -13L-2 -13L-6 -7L-3 -8L-7 -2L0 -4L7 -2L3 -8L6 -7L2 -13L4 -13Z',pick(['#3c7049','#427a4d','#34664b','#386451']),'#244c3a',1.25);
      path('M0 -19L-3 -12L-1 -13L-5 -8L-2 -9L-5 -4L0 -6Z','#92ac5e');
      line(-1,-14,-2,-12,'#d6ce73',1.2);
    });
  }
  function oak(x,y,s) {
    local(x,y,s,()=>{
      line(0,1,0,-11,earth,2);
      dot(0,0,5,'#59593966',null,0,1.8);
      path('M-2 -4 Q-10 -3 -7 -10 Q-10 -16 -4 -16 Q-2 -22 3 -18 Q9 -18 7 -12 Q11 -8 6 -5 Q4 -2 -2 -4Z',pick(['#8b9b3d','#49814d','#669445','#c3a63c']),'#45502e',1.2);
      path('M-6 -12Q-7 -16 -3 -15Q0 -20 3 -16Q-1 -16 -2 -13Z','#d3d873');
      path('M-2 -6Q5 -7 6 -12Q9 -5 1 -4Z','#315d3b');
    });
  }
  function flag(x,y,s,color) {
    local(x,y,s,()=>{
      line(0,0,0,-24,'#473727',1.8);
      path('M0 -23Q7 -27 12 -23Q18 -21 23 -24L19 -18L23 -13Q17 -10 12 -13Q6 -16 0 -12Z',color,'#493528',1.25);
      path('M1 -22 Q7 -25 12 -22 T21 -22',null,'#fff1ae',1.2);
      dot(7,-19,2.3,'#ffecaa');dot(0,-25,1.7,'#ebc35c',earth,.8);
    });
  }
  function house(x,y,s,color,tower=false) {
    local(x,y,s,()=>{
      const h=tower?24:12;
      dot(2,0,14,'#635a3577',null,1,3.8);
      rect(-9,-h,17,h,'#ffe9b0');rect(3,-h,5,h,'#bb9661');
      path('M-9 0V-'+h+'H8V0Z',null,'#55432c',1.4);
      if(tower){
        path('M-12 -23L0 -41L11 -23Z',color,earth,1.35);
        path('M0 -39L3 -24L10 -24Z','#592e2855');
        rect(-3,-19,3,5,earth);rect(3,-19,2,5,earth);
        line(-9,-10,8,-10,earth,.9);
        line(-8,-9,6,-9,'#fff5b0',.7);
      }else{
        path('M-12 -10L-5 -20L8 -20L14 -10H1Z',color,earth,1.35);
        path('M-10 -11L-5 -18L-1 -11Z','#ffe3a1',earth,1.05);
        line(-3,-18,8,-18,'#f6af66',1.5);
        rect(2,-8,3,4,'#58452d');
      }
      rect(-6,-7,4,7,'#67432a');line(-8,0,8,0,earth,1);
    });
  }
  function town(i,z) {
    const c=Voyage.cultures[i.culture];
    const a=z.shrink;
    ctx.save();ctx.scale(a,a);
    const ms=[.88,1.12,.96,1.13,.83,1,.84][i.id];
    ctx.scale(ms,ms);
    const hill=i.rock;
    const river='M-12 -18Q-32 -5 -20 6T-7 28Q-18 37 -30 38T-40 59';
    ctx.save();ctx.clip(z.clip);
    if(hill){
      path(river,null,'#795d35',6.5);path(river,null,'#75b8aa',5);path(river,null,'#c5ebc3',1.25);
      line(-24,17,-8,9,earth,5);line(-24,17,-8,9,'#d4a55b',3);
    }
    path('M-75 21Q-37 12 -2 29Q27 46 36 16T80 18',null,'#967539',4);
    path('M-75 21Q-37 12 -2 29Q27 46 36 16T80 18',null,'#efca74',2.8);
    for(let k=0;k<3;k++){
      const x=42+k*11;
      path('M'+x+' 16l12 4l-7 15l-12 -4Z',k===1?'#deac42':'#dec369','#9b7732',.8);
      for(let j=0;j<4;j++)line(x+j*2+2,18+j*.65,x+j*2-4,30+j*.65,'#8e783e',.7);
    }
    ctx.restore();
    const features=[];
    const tree=(hill&&i.id!==3)||i.id===4?pine:oak;
    for(let k=0;k<61;k++){
      const a=random(-3.2,3.2),r=random(.46,.93);
      const x=cos(a)*r*(z.rx/ms)*.86,y=sin(a)*r*(z.ry/ms)*.82;
      if((x>0&&x<70&&y>0)||(x<-10&&x>-46&&y>10))continue;
      const size=random(.55,1.18);
      features.push([y,()=>tree(x,y,size)]);
    }
    if(hill){
      const x=i.id===1?0:-27;
      features.push([-7,()=>peak(x+29,-7,1.02)],[-9,()=>peak(x-31,-9,.85)],[-1,()=>peak(x,-1,1.44)]);
      if(i.id===3)features.push([-4,()=>peak(-57,-4,.79,false)]);
    }else{
      features.push([-7,()=>peak(-34,-7,.89,false)],[-2,()=>peak(-11,-2,.63,false)]);
    }
    if(i.residents){
      const roof=i.culture===2?'#8c5263':'#b9512e';
      const center=hill?29:19;
      if(hill)features.push([5,()=>{
        house(center-6,5,.95,roof,true);
        house(center+10,5,.85,roof,true);
        house(center+1,5,1.22,roof,true);
        flag(center+1,-43,.9,c.cloth);
      }]);
      else features.push([5,()=>{house(center,5,.99,roof,true);flag(center,-33,.97,c.cloth);}]);
      for(let k=0;k<min(8,i.residents);k++) {
        const x=center+[-17,2,18,-6,10,30,-25,2][k];
        const y=[12,15,12,24,27,17,24,36][k];
        features.push([y,()=>house(x,y,.75+(k%2)*.1,roof)]);
      }
    }
    for(let k=0;k<i.refuges;k++) {
      const x=-70+k*16, y=29+(k%2)*8;
      features.push([y,()=>{house(x,y,.86,'#327b76');dot(x+1,y-12,2.3,'#f5d276',earth,.65);}]);
    }
    features.sort((a,b)=>a[0]-b[0]).forEach(f=>f[1]());
    ctx.restore();
  }
  function relic(z) {
    ctx.save();
    ctx.setLineDash([4,8]);path(z.outline.p,'#88c6a51a','#c8ebc087',1.8);
    ctx.restore();
    for(let j=0;j<9;j++)stone(random(-44,44),random(-17,15),random(.5,1.25));
    path('M-12 6V-14L-8 -17L-8 -21L-2 -21L-2 -16L3 -16L3 -22L9 -21L9 6Z','#9a9970',earth,1.4);
    rect(-5,-10,5,10,'#575940');
    path('M-29 3Q-21 1 -16 3T-3 3T10 3T27 3M-18 8Q-11 6 -6 8T15 8',null,'#b6e3cb',2.5);
  }
  function layout(s) {
    const key=[fieldW,fieldH,w,h,dpr,s.seed,s.turn,s.islands.map(i=>i.residents+'-'+i.refuges).join(',')].join('/');
    if(key===cache)return;
    cache=key;
    unit=min(fieldW/1000,fieldH/700);
    unit*=min(1.12,Math.sqrt(max(fieldW/1000,fieldH/700)/unit));
    compact=fieldW<630;
    places=geography.map(([cx,cy,rx,ry,angle],id)=>{
      const i=s.islands[id],seed=s.seed*233+id*173;
      const capacity=i.profile[s.turn],shrink=capacity?(.58+.42*capacity/i.profile[0]):.59;
      const x=(compact?[.16,.49,.835,.435,.813,.176,.559][id]:cx/1000)*fieldW;
      const y=(compact?[.162,.125,.208,.441,.535,.731,.782][id]:cy/700)*fieldH;
      return {id,x,y,rx,ry,seed,shrink,outline:shape(rx,ry,angle,seed,shrink),
        clip:shape(rx,ry,angle,seed,.89).p,anchor:y+ry*unit*shrink*.77};
    });
    ctx=prepare('water');rng=Voyage.random(s.seed*123);
    sea();features();
    places.forEach(z=>{
      rng=Voyage.random(z.seed+123);
      const i=s.islands[z.id];
      local(z.x,z.y,unit,()=>{
        if(i.profile[s.turn]) {coastline(i,z);town(i,z);}
        else relic(z);
      });
    });
    ctx.save();ctx.globalAlpha=.92;ctx.fillStyle=ctx.createPattern(noisyPaper(),'repeat');ctx.fillRect(0,0,w,h);ctx.restore();
    ctx.save();
    const g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#072d3542');g.addColorStop(.12,'#072d3500');g.addColorStop(.83,'#072d3500');g.addColorStop(1,'#072d354f');
    rect(0,0,w,h,g);
    ctx.restore();
  }
  function prepare(id) {
    const el=document.getElementById(id);
    el.width=round(w*dpr);el.height=round(h*dpr);
    const g=el.getContext('2d');
    g.scale(dpr,dpr);g.lineCap='round';g.lineJoin='round';
    return g;
  }
  function ring(z,color,thick,dash) {
    local(z.x,z.y,unit,()=>{
      ctx.save();ctx.scale(1.085,1.085);ctx.setLineDash(dash);path(z.outline.p,null,color,thick/unit);ctx.restore();
    });
  }
  function route(a,b,color,active,draft=false) {
    const from=places[a],to=places[b],dx=to.x-from.x,dy=to.y-from.y;
    const d=Math.hypot(dx,dy),bend=min(d*.2,65*unit);
    const midX=(from.x+to.x)/2+dy/d*bend,midY=(from.y+to.y)/2-dx/d*bend;
    const p=new Path2D();
    const point=t=>[(1-t)**2*from.x+2*t*(1-t)*midX+t*t*to.x,(1-t)**2*from.y+2*t*(1-t)*midY+t*t*to.y];
    const trim=z=>min(.37,.88*z.shrink*unit/Math.hypot(dx/z.rx,dy/z.ry));
    p.moveTo(...point(trim(from)));
    for(let j=1;j<=36;j++)p.lineTo(...point(trim(from)+(1-trim(from)-trim(to))*j/36));
    ctx.save();
    path(p,null,'#123f45c9',compact?3:5);
    ctx.setLineDash(draft?[3,5]:[8,5]);
    path(p,null,color,compact?1.8:2.7);ctx.restore();
    if(!draft){
      const [x,y]=point(.5);
      dot(x,y,compact?4:6,'#163b40',color,1.4);
      dot(x,y,active?3:1.9,color);
    }
  }
  function draw(s,selected,mode,hover) {
    const area=document.getElementById('map');
    const water=document.getElementById('water');
    w=water.clientWidth;h=water.clientHeight;
    fieldW=area.clientWidth;fieldH=h-(fieldW<531?66:70);
    dpr=min(window.devicePixelRatio||1,2);
    if(!w||!h||fieldH<=0)return [];
    layout(s);ctx=prepare('land');
    const p=Voyage.project(s);
    s.links.forEach(([a,b])=>{
      const active=p.journeys.some(j=>(j.from===a&&j.to===b)||(j.to===a&&j.from===b));
      route(a,b,active?'#ffcd61':'#fff0c1',active);
    });
    if(mode){
      for(const z of places){
        if(Voyage.allowed(s,mode,selected,z.id))ring(z,'#e5ffbd',2,[5,6]);
      }
      if(hover!=null&&Voyage.allowed(s,mode,selected,hover))route(selected,hover,'#fcdfa7',false,true);
    }
    if(selected!=null){
      const z=places[selected];
      ring(z,'#785734af',4,[]);ring(z,'#ffdf82',2.4,[]);
    }
    if(hover!=null&&hover!==selected&&!mode)ring(places[hover],'#fff4c6',1.9,[6,3]);
    return places;
  }
  function hit(x,y) {
    const g=document.getElementById('water').getContext('2d');
    return places?.find(z=>g.isPointInPath(z.outline.p,(x-z.x)*dpr/unit,(y-z.y)*dpr/unit))?.id;
  }
  return {draw,hit,noisyPaper};
})();

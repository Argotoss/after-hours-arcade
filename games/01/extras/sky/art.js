/* Each sprite and landscape is drawn on an integer grid. */
const SkyArt = (() => {
  'use strict';
  const W = 480, H = 220, sea = 164, tau = Math.PI * 2;
  const canvas = (w = W, h = H) => Object.assign(document.createElement('canvas'), {width:w, height:h});
  const sky = canvas(), land = canvas(), lit = canvas(), stars = [], lights = [];
  let ctx, seed = 8224;
  const use = c => {
    ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  };
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const rnd = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const round = Math.round;
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  function dot(x, y, color) { box(x,y,1,1,color); }
  function line(x, y, u, v, color) {
    x=round(x); y=round(y); u=round(u); v=round(v);
    const n = Math.max(Math.abs(x-u), Math.abs(y-v)) || 1;
    ctx.fillStyle = color;
    for (let i=0; i<=n; i++) ctx.fillRect(round(x+(u-x)*i/n),round(y+(v-y)*i/n),1,1);
  }
  function path(points, color, closed=false) {
    for (let i=1;i<points.length;i++) line(...points[i-1],...points[i],color);
    if (closed) line(...points[0],...points[points.length-1],color);
  }
  // Scanline fills keep the slanted edges as crisp as the outlines.
  function poly(points, color, edge) {
    const ys=points.map(p=>p[1]), lo=Math.floor(Math.min(...ys)), hi=Math.ceil(Math.max(...ys));
    for (let y=lo;y<=hi;y++) {
      const xs=[];
      for(let i=0,j=points.length-1;i<points.length;j=i++) {
        const [x0,y0]=points[j], [x1,y1]=points[i];
        if ((y0>y)!==(y1>y)) xs.push(x0+(y-y0)*(x1-x0)/(y1-y0));
      }
      xs.sort((a,b)=>a-b);
      for (let i=0;i<xs.length-1;i+=2) box(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1,color);
    }
    path(points, edge || color, true);
  }
  function disc(x,y,r,color,ry=r) {
    for(let i=-ry;i<=ry;i++) {
      const dx=Math.floor(r*Math.sqrt(1-i*i/(ry*ry)));
      box(x-dx,y+i,2*dx+1,1,color);
    }
  }
  function glow(x,y,r,color) {
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color); grad.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,grad);
  }
  function spark(x,y,r,c,heart='#ffffff') {
    box(x-r,y,2*r+1,1,c); box(x,y-r,1,2*r+1,c);
    if (r>2) box(x-1,y-1,3,3,c);
    dot(x,y,heart);
  }
  function bands(y,h,stops) {
    const grad=ctx.createLinearGradient(0,y,0,y+h);
    for(const [p,c] of stops) grad.addColorStop(p,c);
    box(0,y,W,h,grad);
  }
  function cloud(x,y,w,h,top,face,low) {
    const pts=[];
    let i=0;
    while (i<w) {
      const rad=rnd(4,15), rise=round((.34+rand()*.65)*Math.sin(i*Math.PI/w)*h);
      pts.push([x+i,y-rise],[x+i+2,y-rise-2],[x+i+rad,y-rise-2]);
      i+=rad+2;
    }
    pts.push([x+w+5,y],[x,y]);
    poly(pts,face);
    path(pts.slice(0,-1),top);
    for(let j=0;j<w/2;j++) {
      const u=rnd(0,w), a=round(h*Math.sin(u*Math.PI/w));
      box(x+u,y-rnd(-2,Math.floor(a*.36)),rnd(1,13),1,rand()<.4?low:face);
    }
    for(let k=0;k<8;k++) box(x+rnd(-14,w),y+rnd(2,6),rnd(3,14),1,low);
  }
  function background() {
    use(sky);
    bands(0,sea,[[0,'#0b103c'],[.25,'#232269'],[.52,'#53409d'],[.69,'#9755ba'],[.84,'#ee799c'],[.94,'#ffaa84'],[1,'#ffcb94']]);
    // A diagonal milky way with fine dust and a few bright knots.
    for(let i=0;i<30;i++) {
      let x=rnd(-20,500), y=106-x*.32+rnd(-20,20);
      glow(x,y,rnd(12,48),i%2?'#9654e21f':'#5ca9ff14');
    }
    for(let j=0;j<3200;j++) {
      let x=rnd(0,W), y=106-x*.32+(rand()+rand()+rand()-1.5)*34;
      dot(x,y,rand()<.5?'#b8e3ff35':'#fe87ed36');
    }
    for (let i=0;i<620;i++) {
      const x=rnd(0,W), y=rnd(0,147), c=['#efeaff','#9aeaff','#ffdfb6','#eca0ed'][rnd(0,3)];
      if(i<64) {stars.push([x,y,rand()*tau,c]);continue;}
      dot(x,y,c+['77','bb','55','ee'][rnd(0,3)]);
    }
    for(const [x,y,r] of [[16,23,1],[49,47,2],[97,21,2],[118,64,1],[22,104,2],[193,12,1],[373,15,1],[385,85,2],[458,64,1],[318,116,1],[462,22,2],[71,74,1],[344,128,1],[136,24,1]]) {
      glow(x,y,10,'#7cbbff55'); spark(x,y,r,'#c9eeff');
    }
    const mx=412,my=42;
    glow(mx,my,57,'#ff97ac55'); glow(mx,my,32,'#ffb9866e');
    for(let j=-20;j<=20;j++) for(let i=-20;i<=20;i++) {
      const r=i*i+j*j, s=(i-8)**2+(j+6)**2;
      if(r<=400 && s>340) dot(mx+i,my+j,r>365?'#ffbd77':s<370?'#ffed97':j>12?'#ffe593':'#fff4c4');
    }
    for(const [x,y,r] of [[-13,5,2],[-7,12,2],[-16,0,1],[3,15,1],[-12,-5,1]]) disc(mx+x,my+y,r,'#ffd991');
    spark(421,39,3,'#ffdf88'); spark(429,29,1,'#ffe19f');
    cloud(-15,93,110,24,'#a073cf','#7953b1','#8758bb');
    cloud(382,91,107,14,'#b780d8','#7652b0','#8c59bb');
    cloud(411,104,99,21,'#ef95c2','#b466b9','#d773bf');
    cloud(-20,123,128,23,'#f195c3','#ae63b8','#d773b8');
    cloud(82,138,63,9,'#ffadbf','#ed83ac','#ff9eae');
    cloud(325,133,67,9,'#ffb9b8','#e17cae','#f59cab');
    for (let i=0;i<160;i++) box(rnd(0,480),rnd(135,157),rnd(1,13),1,rand()<.5?'#ffddac55':'#f691aa66');
    for(let k=0;k<3;k++) {
      const pts=[[-1,166]], col=['#c279a1','#925f9b','#624e8c'][k];
      for(let x=-1;x<502;x+=rnd(5,15))
        pts.push([x,round(155+4*k-23*Math.abs(x-230)/240+Math.sin(x*.069+k*3)*4+rnd(-4,3))]);
      pts.push([500,166]); poly(pts,col);
      path(pts.slice(1,-1),['#ffacaa','#d582a7','#a472ad'][k]);
    }
    // Distant breakwater and the sunset caught in the water.
    for(let i=0;i<220;i++){
      const x=rnd(0,W), y=rnd(161,164);
      box(x,y,rnd(2,7),166-y,'#49427a');
      dot(x+1,y+1,rand()<.5?'#ffca9e':'#f78ca2');
    }
    bands(sea,H-sea,[[0,'#fb91a1'],[.1,'#bb6cb2'],[.35,'#594798'],[.75,'#293678'],[1,'#182450']]);
    for(let i=0;i<1300;i++) {
      const x=rnd(0,W), y=rnd(sea,219);
      box(x,y,rnd(1,10),1,['#352e795c','#6aa6db60','#28236077','#ff94bb66'][rnd(0,3)]);
    }
    for (const [x,r,c] of [[72,18,'#ffae79'],[119,12,'#fc7fa7'],[194,26,'#ffcd91'],[317,10,'#ff98ba'],[363,18,'#ffc783'],[390,6,'#ffe4a0']]) {
      for(let i=0;i<85;i++) {
        const y=rnd(165,219);
        box(x+rnd(-r,r)+rnd(-4,4),y,rnd(1,8),1,c+(y<188?'a0':'57'));
      }
    }
  }
  function fir(x,y,h,c,edge) {
    box(x-1,y-h,2,h,c);
    for(let i=1;i<h-1;i++) {
      const dx=Math.floor(i*.25*(.72+(i%6)/13));
      box(x-dx,y-h+i,dx*2+1,1,c);
      if (edge && rand()<.6) dot(x+dx,y-h+i,edge);
    }
  }
  function windowAt(x,y,w,h,light='#ffe39c') {
    box(x-1,y-1,w+2,h+2,'#241a50');
    box(x,y,w,h,'#4e4b85');
    lights.push([x,y,w,h,light,rand()]);
  }
  function cottage(x,y,w,h,k) {
    const roof=Math.ceil(w*.46), mid=x+(w>>1), top=y-h;
    const cols=[
      ['#b2688d','#774477','#5f3062','#f18c87'],
      ['#7262a8','#514585','#382653','#ac6a9c'],
      ['#e38d8d','#9f5480','#632e60','#ffac8b'],
      ['#615691','#38376c','#2b2050','#8c63a0']
    ][k%4];
    const ink='#211c4a';
    box(x-1,top,w+2,h+1,ink); box(x,top,w,h,cols[0]); box(mid,top,w>>1,h,cols[1]);
    box(x+2,top-roof,2,roof,cols[2]); box(x+1,top-roof,4,1,cols[3]);
    poly([[x-2,top+1],[mid,top-roof],[x+w+2,top+1]],cols[2],ink);
    line(x-2,top,mid,top-roof-1,cols[3]);line(mid,top-roof-1,x+w+1,top,cols[1]);
    box(x-1,top+1,w+2,1,cols[2]);
    for(let i=0;i<roof*.6;i++) box(x+2+rnd(0,w-4),top-rnd(0,1),2,1,cols[1]);
    const ww=w>12?3:2;
    for(let j=top+3;j<y-2;j+=6) for(let u=x+2;u<x+w-2;u+=ww+3)
      windowAt(u,j,ww,3,rand()<.68?'#ffe8a6':'#ffaf72');
    if(w>12) windowAt(mid-1,top-3,2,2);
  }
  function tower() {
    const ink='#19183e';
    // Tapered white tower, vermilion day marks and lantern room.
    poly([[47,162],[55,96],[69,96],[78,162]],'#fbcca0',ink);
    poly([[47,161],[55,100],[64,100],[61,161]],'#aaa0c6');
    poly([[47,161],[55,100],[58,100],[54,161]],'#676aa2');
    for(const [y,l,r] of [[112,53,71],[135,50,73]]) {
      poly([[l,y],[r,y],[r+1,y+12],[l-1,y+12]],'#e85669',ink);
      poly([[l,y+1],[61,y+1],[60,y+11],[l-1,y+11]],'#a33860');
      box(r-3,y+1,3,11,'#ff9174');
    }
    for (const [x,y] of [[62,106],[62,128],[62,149]]) windowAt(x,y,3,4);
    box(51,97,23,3,ink); box(53,99,18,2,'#544572');
    box(54,85,17,12,ink); box(56,86,13,9,'#7367ab');
    box(58,86,8,9,'#aba8d6'); box(66,86,3,9,'#f0a798');
    for(let i=56;i<=69;i+=4) box(i,86,1,10,'#352655');
    box(51,84,23,2,ink);
    poly([[52,83],[62,77],[73,83]],'#b43a5b',ink);
    path([[62,78],[65,79],[72,83]],'#ffac7a');
    box(62,71,1,7,ink); dot(62,70,'#fff0a4');
    box(46,96,32,2,ink); box(47,91,31,1,ink);
    for(let x=47;x<=77;x+=5)box(x,91,1,6,ink);
    box(47,95,31,1,'#c87284');
    path([[61,74],[57,74],[53,72],[49,72]],'#ff9079');
    path([[61,75],[56,76],[53,74],[50,74]],'#d7486b');
    for(let j=0;j<16;j++) box(rnd(54,70),rnd(103,155),2,1,'#4b245126');
  }
  function foreground() {
    use(land);
    // Opposite hillside. Individual windows change after each exchange.
    poly([[272,180],[308,163],[360,158],[395,139],[447,127],[480,108],[480,197],[391,190],[315,183]],'#383069');
    for(let x=304;x<492;x+=rnd(3,7)) {
      let y=round(174-(x-305)*.29)+rnd(-4,4);
      fir(x,y,rnd(7,21),'#403470','#65518d');
    }
    for(let x=300;x<490;x+=rnd(9,15)) cottage(x,round(176-(x-300)*.22),rnd(8,13),rnd(7,13),rnd(0,3));
    // Clock tower.
    box(389,128,13,29,'#312452'); box(390,126,9,25,'#ad6689');
    poly([[387,127],[395,110],[404,127]],'#312450');
    line(388,126,395,110,'#ffb08d');box(395,107,1,4,'#291d4a');
    disc(395,132,4,'#3b285d');disc(395,132,3,'#ffdb8d');
    path([[395,129],[395,132],[397,131]],'#8f476d');
    for(let x=307;x<488;x+=rnd(12,20)) cottage(x,round(181-(x-300)*.14),rnd(11,19),rnd(10,17),rnd(0,3));
    for(let x=336;x<494;x+=rnd(14,26)) {
      const y=round(186-(x-336)*.07);
      fir(x,y,rnd(14,26),'#252052'); cottage(x+3,y,rnd(13,22),rnd(9,17),rnd(0,3));
    }
    poly([[279,179],[308,173],[335,178],[373,181],[414,174],[481,172],[481,222],[417,210],[373,195],[314,184]],'#191b46');
    path([[279,178],[308,172],[335,177],[373,180],[414,173],[481,171]],'#955385');
    for(let i=0;i<88;i++) {
      const x=rnd(284,465), y=round(179+(x-284)*.16)+rnd(-2,2);
      box(x,y,rnd(2,12),1,rand()<.5?'#161c48':'#433576');
    }
    for(let x=299;x<393;x+=17) {
      const y=round(177+(x-299)*.06);
      box(x,y-5,1,7,'#261e42'); dot(x,y-6,'#fff1c8');
      glow(x,y-6,5,'#ff8b537b'); box(x-1,y-5,3,1,'#ffc477');
    }
    // Lighthouse island and crooked path to the boathouse.
    poly([[-1,134],[22,142],[57,148],[98,157],[109,162],[132,168],[146,179],[162,183],[125,189],[70,194],[0,212]],'#191c4a');
    for(let x=1;x<58;x+=rnd(3,7)) fir(x,158,rnd(15,41),'#3c306d','#8f5c99');
    for(let x=71;x<128;x+=rnd(3,7)) fir(x,round(152+(x-70)*.37),rnd(11,28),'#3b3167','#976699');
    tower(); cottage(74,164,22,15,2); cottage(91,167,15,10,1);
    for(let x=0;x<130;x+=rnd(2,5)) {
      const y=round(144+Math.sin(x*.08)*3+x*.22);
      disc(x,y,rnd(5,9),'#262354',rnd(3,6));
      if (x>48) box(x,y-4,rnd(1,6),1,'#7d4772');
    }
    for(let i=0;i<83;i++) {
      let x=rnd(5,145), y=rnd(round(152+x*.23),193), w=rnd(4,14);
      poly([[x-w,y+1],[x-3,y-rnd(1,7)],[x+2,y-2],[x+w,y+2]],['#14163d','#262659','#34306a'][rnd(0,2)]);
    }
    for(let x=-5;x<51;x+=rnd(5,12)) fir(x,rnd(162,185),rnd(32,64),'#151943','#453371');
    for(let j=0;j<3;j++) {
      const x=139+j*7;box(x,177+j,2,9,'#17183d');
      box(x,177+j,2,1,'#ffb487');
    }
    box(129,180,31,2,'#161738'); box(129,179,31,1,'#de7f83');
    // Close-up roof, television aerial, little stargazer.
    poly([[337,220],[409,189],[480,190],[480,220]],'#101331');
    poly([[384,209],[434,175],[490,207],[490,220],[454,220],[430,194]],'#211845');
    for(let i=0;i<5;i++) line(434,176+i*3,480,202+i*3,i?'#31204d':'#f38d92');
    line(377,211,434,175,'#ad5d83'); line(374,214,434,176,'#513262');
    box(454,158,13,36,'#171331');box(453,156,16,5,'#151430');
    box(453,156,16,1,'#b26986');box(454,162,2,23,'#563064');
    for(let y=163;y<186;y+=6) box(456,y,5,1,'#3c2853');
    const cat='#0e112f';
    disc(424,176,6,cat,8);disc(422,168,5,cat,4);
    poly([[417,167],[417,162],[421,165],[425,165],[427,162],[427,169]],cat);
    path([[417,167],[417,162],[420,164]],'#e78c96');
    path([[425,165],[427,162],[427,166]],'#854f82');
    for (let i=0;i<3;i++) path([[427,180+i],[433,181+i],[438,184+i],[443,183+i],[445,180+i]],cat);
    path([[419,172],[423,173],[426,172]],'#f8626c');dot(419,173,'#ffd887');
    box(477,122,1,71,'#181330');
    for(let y=125;y<140;y+=6) line(469,y,485,y-3,'#181330');
    // Frame the near edge with wind-blown weeds.
    for(let i=0;i<240;i++) {
      const x=rnd(-2,126), y=round(183+x*.29+Math.sin(x*.18)*3)+rnd(-3,6);
      disc(x,y+19,rnd(5,18),'#0c1231',18);
      line(x,y+12,x+rnd(-5,5),y-rnd(0,8),'#101333');
      if(i%4===0) box(x,y-2,2,2,i%8?'#d35491':'#9250a9');
    }
    for(let x=343;x<485;x+=3) disc(x,round(224-(x-343)*.13)+rnd(0,6),rnd(4,12),'#0d112d');
    use(lit);
    for (const [x,y,w,h,c] of lights) {
      glow(x+1,y+1,6,'#ff88483e');
      box(x,y,w,h,c);box(x,y+h-1,w,1,'#ff9b61');
    }
  }
  function ferry(x,y,t) {
    const ink='#1c1d47';
    glow(x,y-5,18,'#ffab554a');
    for(let j=0;j<16;j++) {
      const u=x+Math.sin(j*72+t*2)*16;
      box(u,y+4+j,3+j%3,1,j%2?'#ffb272':'#ffe19a');
    }
    for(let j=0;j<15;j++) box(x-25-j*2+Math.cos(j+t*2)*4,y+1+j%4,6,1,'#efa6ca');
    poly([[x-24,y-2],[x+27,y-2],[x+21,y+3],[x-20,y+3]],ink);
    box(x-19,y-8,37,6,'#f2c3ab'); box(x-21,y-9,41,2,ink);
    box(x-6,y-13,15,4,'#ffcd9b'); box(x-8,y-14,19,1,ink);
    box(x-14,y-14,4,6,'#733154'); box(x-14,y-15,4,2,ink);
    for(let i=-17;i<17;i+=4) {box(x+i,y-7,3,4,ink);box(x+i,y-6,2,2,'#ffe27b');}
    for(let i=-5;i<9;i+=4) box(x+i,y-12,3,2,'#473966');
    box(x-20,y-2,44,1,'#ed5f6e');box(x-1,y-20,1,6,ink);
    dot(x-1,y-20,'#fff5b4');glow(x-1,y-20,4,'#ffac6477');
    dot(x+24,y-3,'#bafdd9');dot(x-22,y-3,'#ff7983');
    for(let j=0;j<4;j++) disc(x-15-j*4+Math.sin(t+j),y-17-j,2+j,'#fff7ec51',1+j%2);
  }
  // The waterfront actually transmits the words found in the sky.
  const morse = {
    T:'-',H:'....',A:'.-',N:'-.',K:'-.-',Y:'-.--',O:'---',U:'..-',
    F:'..-.',R:'.-.',E:'.',L:'.-..',I:'..',G:'--.'
  };
  const signalBits='THANK YOU FOR THE LIGHT'.split(' ').map(word=>
    [...word].map(ch=>[...morse[ch]].map(bit=>bit==='-'?'111':'1').join('0')).join('000')
  ).join('0000000')+'0000000';
  function scene(out,t,level,mode,age) {
    const shine=mode==='signal'||mode==='sent';
    const pulse=mode==='reply'&&level===3;
    const litBit=signalBits[Math.floor(age*4)%signalBits.length]==='1';
    use(out);
    ctx.drawImage(sky,0,0);
    for(const [x,y,a,c] of stars) {
      const v=Math.sin(a+t*1.7);
      if(v>.89) spark(x,y,1,c);else if(v>-.6) dot(x,y,c);
    }
    const streak=(t+3)%9;
    if(streak<1.6) {
      const x=400-streak*82,y=streak*31;
      for(let i=0;i<18;i++) dot(x+i,y-i*.37,'#d6ecff'+(240-12*i).toString(16));
      spark(x,y,1,'#fff9de');
    }
    for(let i=0;i<102;i++) {
      let x=185+Math.sin(i*9.31)*195,y=165+(i*17)%54;
      const v=Math.sin(i*92+t*2.7);
      if(v>.12) box(x+v*4,y,2+v*3,1,i%2?'#fcbac997':'#93ccff98');
      if (v>.99 && i%4===0) spark(x,y,1,'#fef5b9');
    }
    ferry(round((mode==='sent'?276:208+level*11)+Math.sin(t*.23)*3),round(187+Math.sin(t*1.4)*.7),t);
    ctx.drawImage(land,0,0);
    if(level>=3) {
      ctx.globalAlpha = pulse && !litBit ? .42 : 1;
      ctx.drawImage(lit,0,0);
      ctx.globalAlpha=1;
    }
    else for(const [x,y,w,h,col,delay] of lights) if(delay<.27+level*.135) {
      box(x,y,w,h,col); box(x,y+h-1,w,1,'#ff996a');
    }
    if (level>0 || shine) {
      const power=pulse?(litBit?1:.18):shine||level>=3?1:.15+.85*Math.pow(Math.max(0,Math.sin(t*3)),5);
      const y=shine?44+35*Math.sin(t*.82):93+21*Math.sin(t*.63);
      ctx.globalAlpha=power;
      const g=ctx.createLinearGradient(63,0,399,0);
      g.addColorStop(0,'#fff7b894');g.addColorStop(1,'#ffe79800');
      poly([[62,89],[398,y-31],[398,y+30],[62,92]],g);
      glow(62,90,25,'#ffb44892'); glow(62,90,13,'#fff669a8');spark(62,90,5,'#fff8a5');
      ctx.globalAlpha=1;
    } else {
      const wink=Math.max(0,Math.cos(t*1.35))**22;
      ctx.globalAlpha=wink;
      glow(62,90,17,'#88faff8d');spark(62,90,4,'#c8faef');
      ctx.globalAlpha=1;
    }
  }
  const drawings = [
    { // Last point of the whale's fluke
      lines: [
        [[342,31],[336,52],[312,65],[292,93],[253,108],[225,111],[185,108],[152,99],[132,83],[143,61],[172,46],[212,44],[252,60],[281,73],[302,61],[289,38],[307,40],[319,49],[342,31]],
        [[193,91],[211,113],[238,128],[230,101]], [[156,78],[165,78]]
      ],
      choices:[[256,21],[342,31],[350,99]], answer:1
    },
    { // A patched kite
      lines:[
        [[305,62],[235,15],[165,62],[235,121],[305,62]],
        [[235,15],[235,121]],[[165,62],[235,62],[305,62]],
        [[235,121],[253,133],[281,132],[305,119],[326,120],[343,133]]
      ],
      choices:[[276,25],[350,91],[305,62]], answer:2
    },
    { // A house with a little front door
      lines:[
        [[168,70],[235,18],[270,44],[270,28],[285,28],[285,56],[304,70],[281,70],[281,120],[189,120],[189,70],[168,70]],
        [[189,70],[281,70]],[[222,120],[222,91],[243,91],[243,120]],
        [[253,84],[268,84],[268,98],[253,98],[253,84]]
      ],
      choices:[[168,70],[183,19],[121,106]], answer:0
    }
  ];
  const same = (a,b) => a[0]===b[0] && a[1]===b[1];
  function constellation(index,t,target=-1,recall=false) {
    const d=drawings[index], missing=d.choices[d.answer], points=[];
    for (const chain of d.lines) {
      for (let j=0;j<chain.length;j++) {
        const a=chain[j], b=chain[j+1];
        if (!same(a,missing)&&!points.some(p=>same(p,a))) points.push(a);
        if (!b) continue;
        if (same(a,missing) || same(b,missing)) {
          const known=same(a,missing)?b:a;
          if(target>=0) {
            line(...known,...d.choices[target],recall?'#fff5b4':'#ffd78b');
          } else {
            const n=7;
            for(let u=0;u<n;u++) {
              const x=known[0]+(missing[0]-known[0])*u*.035;
              const y=known[1]+(missing[1]-known[1])*u*.035;
              if(u%2===0) dot(x,y,'#ffe8ac');
            }
          }
        } else {
          line(a[0],a[1]+1,b[0],b[1]+1,'#44aaff88');
          line(...a,...b,'#b4edf9');
        }
      }
    }
    for(let i=0;i<points.length;i++) {
      const [x,y]=points[i], a=Math.sin(t*2+i);
      glow(x,y,7,'#75e4ffb4'); disc(x,y,2,'#8fe9ff');
      spark(x,y,a>.7?3:2,'#f3ffff');dot(x,y,'#ffffff');
    }
  }
  function trace(pts,c='#c8faff') {
    for(let j=1;j<pts.length;j++){
      const [x,y]=pts[j];const [a,b]=pts[j-1];
      line(a,b,x,y,c);spark(a,b,1,'#fffcd6');spark(x,y,1,'#fffcd6');
    }
  }
  const whaleSprite=canvas(), kiteSprite=canvas(), houseSprite=canvas();
  function whale() {
    use(whaleSprite);
    const shine='#afffff', royal='#304fad';
    for (const [x,y,r] of [[189,72,65],[245,74,52],[312,55,43]]) glow(x,y,r,'#77faff7a');
    poly([[239,86],[267,102],[285,110],[278,98],[259,86]],'#4575c7',shine);
    const body=[[131,83],[133,72],[138,62],[147,54],[161,48],[177,44],[196,42],[213,44],[234,50],[255,60],[272,68],[285,69],[297,65],[302,60],[294,52],[290,46],[288,37],[300,37],[311,41],[319,48],[324,40],[331,35],[343,30],[342,43],[337,53],[329,60],[314,66],[308,72],[300,84],[289,94],[274,101],[253,108],[224,112],[198,111],[171,107],[150,100],[136,92]];
    poly(body,'#409bd6',shine);
    poly([[132,83],[136,71],[144,62],[153,57],[168,51],[191,47],[214,49],[235,54],[254,62],[277,72],[291,72],[306,63],[303,71],[288,85],[269,97],[235,107],[191,105],[160,99],[141,93]],'#346fc4');
    poly([[133,83],[143,77],[163,72],[180,72],[207,75],[231,84],[260,87],[280,82],[306,68],[296,84],[277,97],[251,105],[207,107],[171,104],[148,97]],royal);
    poly([[132,83],[142,88],[157,90],[181,89],[201,87],[211,89],[229,95],[258,97],[281,92],[298,82],[287,94],[270,101],[248,108],[218,112],[192,110],[168,105],[149,99],[137,92]],'#8ce5ed',shine);
    for(let i=0;i<3;i++) path([[139+i*4,89+i*2],[159,94+i*2],[181,94+i*3],[204,92+i*4],[235,101+i*3],[263,99+i]],'#50b4d9');
    path([[132,82],[138,86],[147,89],[162,90],[188,87]],'#1c316c');
    path([[136,70],[146,58],[160,51],[176,47],[198,45],[214,47]],'#71f3f5');
    path([[308,62],[296,49],[292,40],[302,41]],'#84edef');
    path([[318,61],[329,55],[337,47],[340,35]],'#74fdf8');
    for(let j=0;j<135;j++) {
      const x=rnd(151,290), y=rnd(48,92);
      if (y<50+Math.abs(x-191)*.28||y>86+Math.abs(x-191)*.09) continue;
      dot(x,y,j%2?'#9dfbff':'#74bff2');
    }
    trace([[180,60],[195,54],[211,60],[214,73],[227,79],[243,75],[259,83]],'#95bcfa');
    for(const [x,y] of [[179,60],[213,73],[263,87],[152,66],[228,65],[293,77],[323,54]]) spark(x,y,2,'#e1fdff');
    poly([[197,91],[203,99],[213,114],[225,123],[240,129],[238,118],[231,108],[229,101],[216,93],[207,91]],'#477dda',shine);
    path([[206,96],[221,112],[235,125]],'#82def0');
    path([[203,95],[213,100],[230,118]],'#79bfee');
    disc(162,78,4,'#a1f2f4');disc(162,77,3,'#161c4a');box(160,75,2,2,'#fffbe5');
    dot(163,78,'#6ca3eb');box(168,82,6,2,'#f699c2');
    for(let j=0;j<3;j++) line(176+j*4,77,177+j*4,80,'#8dbce3');
  }
  function kite() {
    use(kiteSprite);
    const gold='#fff1a7', ink='#84275d';
    glow(235,66,79,'#ffb1499e');
    const v=[[235,15],[305,62],[235,121],[165,62]], mid=[235,62];
    for(let i=0;i<4;i++) {
      const [x,y]=v[i], [u,z]=v[(i+1)%4];
      poly([mid,[x,y],[u,z]],['#ff6756','#ca3761','#ff9664','#ffcb63'][i],ink);
      poly([mid,[(x+235)*.5,(y+62)*.5],[(u+235)*.5,(z+62)*.5]],['#ffd063','#ff7960','#cc376a','#ff6f52'][i]);
      for(let j=0;j<7;j++){
        const a=j/7, b=(j+1)/7;
        poly([[x+(u-x)*a,y+(z-y)*a],[x+(u-x)*b,y+(z-y)*b],[(x+(u-x)*(a+b)/2)*.87+235*.13,(y+(z-y)*(a+b)/2)*.87+62*.13]],j%2?gold:'#fff1d2');
      }
    }
    path(v,gold,true);line(235,15,235,121,gold);line(165,62,305,62,gold);
    for(let j=0;j<5;j++) {
      const x=273+j*4,y=56-j;
      line(x,y,x+1,y+3,'#9b3357');
    }
    poly([[207,55],[211,43],[221,46],[219,57]],'#54c1c6',ink);
    for(let i=0;i<4;i++) line(207+i*3,53+i,208+i*3,56+i,gold);
    const star=[];
    for(let i=0;i<10;i++) star.push([235+Math.sin(i*Math.PI/5)*(i%2?9:20),62-Math.cos(i*Math.PI/5)*(i%2?9:20)]);
    poly(star,'#ffe685',ink);
    spark(235,61,5,'#fffad3');
    spark(204,70,2,gold);spark(250,79,2,gold); spark(243,39,2,gold);
    for(const p of v) spark(...p,3,gold);
  }
  function home() {
    use(houseSprite);
    glow(234,84,78,'#ffb34495');
    const ink='#592553', cream='#fff4ae';
    poly([[187,120],[187,65],[236,26],[284,64],[284,120]],'#f99769',cream);
    for(let i=0;i<10;i++)box(188,70+i*5,95,1,'#e06a59');
    box(270,28,15,35,'#c43e60');box(269,25,17,5,'#ffb478');box(274,30,3,20,'#fc8468');
    for(let i=0;i<5;i++) box(270+(i%2)*6,31+i*4,7,1,ink);
    poly([[161,70],[235,13],[310,70],[294,70],[235,29],[176,70]],'#cf3759',cream);
    path([[166,70],[235,18],[304,70]],'#ff7e65');
    path([[176,72],[235,31],[294,72]],ink);
    disc(235,52,10,ink);disc(235,52,8,cream);
    line(235,45,235,59,ink);line(228,52,242,52,ink);
    box(221,84,26,37,ink);box(223,86,22,35,'#347697');
    box(225,88,18,14,'#ffd772'); box(226,89,16,12,cream);
    box(233,88,2,14,'#347697');box(225,94,18,2,'#347697');disc(241,110,1,cream);
    for(const x of [198,253]) {
      box(x-3,81,22,21,ink);box(x-1,83,18,17,'#ffdb75');
      box(x,84,16,14,cream);box(x+7,83,2,17,ink);box(x-1,90,18,2,ink);
      box(x-5,102,26,3,'#fff3ba');
      glow(x+8,92,25,'#ffcd5c84');
    }
    box(183,120,105,4,ink);box(183,120,105,2,cream);
    for(let i=0;i<13;i++) {const x=rnd(169,299);if(x<219||x>250)disc(x,rnd(116,122),rnd(4,8),'#347592');}
    for(let i=0;i<90;i++) {const x=rnd(169,299);if(x<219||x>250)dot(x,rnd(113,125),i%2?'#ffd66f':'#ffaf80');}
  }
  function lanterns(t,bright) {
    for(let j=0;j<(bright?34:18);j++) {
      const v=(j*71+t*(7+j%7))%184;
      const x=(j*149+68)%448+14+Math.cos(t*1.1+j)*4,y=173-v;
      if(x>151 && x<320 && y>15 && y<117) continue;
      const r=1+j%3;
      glow(x,y,6+r*3,'#ff9055aa');disc(x,y,r,'#ff715d',r+1);
      box(x-r+1,y-r,r*2-1,r*2+1,'#ffe070');box(x-1,y+r+1,3,1,'#76335a');
      dot(x,y+r,'#fff7c0');
    }
  }
  function bows(t,x,y,side) {
    let a=x,b=y;
    for(let i=1;i<=88;i++){
      const u=x+i*side,v=y+i*.42+Math.sin(i*.071-t*3)*i*.25;
      line(a,b,u,v,'#fff1c1');line(a,b+1,u,v+1,'#e0405c');
      if(i%18===0) {
        const c=i%36?'#fe6548':'#ffce53';
        poly([[u-5,v-4],[u,v],[u-5,v+3]],c,'#ffb07d');
        poly([[u+5,v-3],[u,v],[u+5,v+4]],c,'#ffb07d');
        spark(u,v,1,'#ffeb99');
      }
      a=u;b=v;
    }
  }
  function reward(index,t) {
    const u=round(Math.sin(t*.92)*7),v=round(Math.sin(t*1.44)*4);
    if(index===0) {
      ctx.drawImage(whaleSprite,u,v);
      for(let j=0;j<38;j++) {
        const a=j*7+t*1.7,x=302+j*3+Math.sin(a)*8,y=84+Math.cos(a+j)*20;
        if(j%8===0) spark(x,y,2,'#a9fdff');else dot(x,y,'#98eaff');
      }
      for(let j=0;j<46;j++){
        const f=(t*.63+j*.157)%1;
        const x=179+u+(j%2?-1:1)*f*(11+j%31),y=45+v-33*Math.sin(Math.PI*f);
        if (j%7===0) spark(x,y,1,'#e3ffff');else box(x,y,2,2,'#84e3ff');
      }
    }
    if(index===1) {
      lanterns(t,false); bows(t,235+u,121+v,1); bows(t,165+u,62+v,-1);bows(t,305+u,62+v,1);
      ctx.drawImage(kiteSprite,u,v);
    }
    if(index===2) {
      lanterns(t,true); ctx.drawImage(houseSprite,0,v);
      for(let i=0;i<5;i++) {
        const p=(t*8+i*7)%34,x=278+p*.8,y=25+v-p;
        disc(x,y,2+Math.floor(p/8),'#fff3d280',2+Math.floor(p/11));
      }
    }
  }
  const words={
    A:'01110/10001/10001/11111/10001/10001/10001', B:'11110/10001/10001/11110/10001/10001/11110',
    E:'11111/10000/10000/11110/10000/10000/11111', F:'11111/10000/10000/11110/10000/10000/10000',
    G:'01111/10000/10000/10111/10001/10001/01111', H:'10001/10001/10001/11111/10001/10001/10001',
    I:'111/010/010/010/010/010/111', K:'10001/10010/10100/11000/10100/10010/10001',
    L:'10000/10000/10000/10000/10000/10000/11111', M:'10001/11011/10101/10101/10001/10001/10001',
    N:'10001/11001/11001/10101/10011/10011/10001', O:'01110/10001/10001/10001/10001/10001/01110',
    R:'11110/10001/10001/11110/10100/10010/10001', S:'01111/10000/10000/01110/00001/00001/11110',
    T:'11111/00100/00100/00100/00100/00100/00100', U:'10001/10001/10001/10001/10001/10001/01110',
    W:'10001/10001/10001/10101/10101/10101/01010', Y:'10001/10001/01010/00100/00100/00100/00100',
    ' ':'000/000/000/000/000/000/000'
  };
  function signal(s,y,size,t) {
    const letters=[...s].map(ch=>words[ch].split('/'));
    const w=letters.reduce((n,a)=>n+a[0].length+1,-1)*size;
    let x=round((W-w)/2);
    for(const a of letters) {
      a.forEach((row,j)=>[...row].forEach((c,i)=>{
        if(c==='0')return;
        const u=x+i*size,v=y+j*size;
        const tw=Math.sin(t*3+i*21+j*19+x);
        glow(u,v,size*2,'#ffbd4977');
        box(u-size/2,v-size/2,size-1,size-1,j<4?'#fffbe1':'#ffe38b');
        if(tw>.9) spark(u,v,3,'#fffcdb');
      }));
      x+=(a[0].length+1)*size;
    }
  }
  function finale(t) {
    lanterns(t,false);
    glow(240,62,164,'#312471dc');
    signal('THANK YOU',35,5,t);
    signal('FOR THE LIGHT',84,4,t);
    for(const [x,y] of [[88,54],[388,64],[105,108],[362,119]]) firework(x,y,(t*.45+x)%1,t);
  }
  function firework(x,y,f,t) {
    for(let j=0;j<20;j++) {
      const a=j*tau/20,r=Math.sqrt(f)*(j%2?20:36);
      const u=x+Math.sin(a)*r,v=y+Math.cos(a)*r+f*f*21;
      const col=j%3?'#ffee9d':'#faabb9';
      if(f<.9 || Math.sin(t+j)>0) {
        if(j%5===0) spark(u,v,1,col);else dot(u,v,col);
        line(u,v,u-Math.sin(a)*2,v-Math.cos(a)*2,col+'88');
      }
    }
  }
  // Unmatched stars have their own little visitors.
  const critters = [
    ['....yy...yy....','...yrrryyrry...','..yrrrrrrrrry..','.yrwrrrrrrwrry.','yrwwrrprrrprrry','yrrrrrrrrrrrrry','.yrrryyyyrrry..','..ysyy..yysy...','..s.s....s.s...','.s..s....s..s..','..s..s..s..s...'],
    ['......y........','.....yoy.......','..yyyyoooyy..yy','.ywooooooooyyoy','ywowpoowwwwooy.','yooowoowwwwooy.','.ywwwwwwwwoyyoy','..yyyyyyyyy..yy','......yoy......','.......y.......'],
    ['.yy.........yy.','ywoyy.....yyowy','yooroy.y.yorooy','.yrrroypyorrry.','..yyrrrprrryy..','....yypppyy....','...yrorprory...','..yrowrprwory..','...yyyy.yyyy...'],
    ['.....w........','....wgw.......','...wggwwww....','..wgggggggw...','.wggpgggpggw..','wggggoooggggw.','.wwgggggggwww.','...wwwwwww....','....o....o....','...oo....oo...'],
    ['....wwwwwww....','...wbbwwbbbw...','..wbwwwbbbbbw..','.wbwwbbwpwpbbw.','wbbbbbbwpwpbbbw','wwwwwwwwwwwwwww','.oooyoyoyoyooo.','..wwwwwwwwwww..','.....bb.bb.....','....b.....b....'],
    ['...w.......w...','..wow.....wow..','..woowwwwwoow..','..wooooooooow..','.woopooooopoow.','.woooowwwoooow.','..wwwowpowwww..','....wwwwwww....','....woowoow....','....wwwwwww....']
  ];
  function stamp(k,x,y,s=1) {
    const colors={w:'#fff8d8',b:'#8ec9ff',g:'#62e5b0',y:'#ffdd78',o:'#ff8c53',p:'#231746',r:'#ed5782',s:'#ffadd3'};
    critters[k].forEach((row,j)=>[...row].forEach((c,i)=>{
      if(colors[c])box(x+i*s,y+j*s,s,s,colors[c]);
    }));
  }
  function visitor(n,t) {
    for(let i=0;i<5;i++){
      const x=round(124+i*51+Math.sin(t*1.35+i)*12),y=round(20+Math.cos(t*2+i)*10);
      glow(x+7,y+6,15,'#ffd58366');stamp(n,x,y,i===2?2:1);
    }
  }
  function custom(points,t,cursor,sent) {
    if(sent) {
      lanterns(t,false);firework(121,48,t*.5%1,t);firework(353,65,(t*.5+.5)%1,t);
    }
    path(points,'#ffec9e');
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i];
      glow(x,y,10,'#ffc05695');spark(x,y,Math.sin(i+t*2)>.4?4:3,'#fff5b4');
    }
    if(cursor) {
      const [x,y]=cursor;
      if(points.length)line(...points[points.length-1],x,y,'#f8cb9aaa');
      for (let j=0;j<4;j++) {
        const a=j<2?-1:1,b=j%2?1:-1;
        line(x+a*5,y+b*6,x+a*1,y+b*6,'#acf6ff');line(x+a*6,y+b*5,x+a*6,y+b*1,'#acf6ff');
      }
    }
  }
  function escort(stamps,t) {
    // Every visitor the player found returns for the crossing.
    for(const i of stamps) {
      const x=121+35*i, y=145+Math.sin(t*1.3+i)*3;
      glow(x+7,y+6,15,'#ffd888af');
      stamp(i,x,y);
      spark(x-4,y+2,1,'#fff6bb');
    }
  }
  function compassRose(t) {
    const x=88,y=50+round(Math.sin(t)*3);
    glow(x,y,39,'#70f9ff8c');
    for(let i=0;i<80;i++) {
      const a=i/80*tau;
      dot(x+22*Math.cos(a),y+22*Math.sin(a),i%5?'#9aefff':'#fff4b1');
    }
    const rose=[];
    for(let i=0;i<8;i++) {
      const a=i*tau/8,r=i%2?7:29;
      rose.push([x+r*Math.sin(a),y-r*Math.cos(a)]);
    }
    for(let i=0;i<8;i++) {
      poly([[x,y],rose[i],rose[(i+1)%8]],i%2?'#5669bc':'#64c6dd','#baffff');
      if(i%2===0)spark(...rose[i],2,'#ffec92');
    }
    trace([[x,y-29],[x,y+29]],'#fff9cd');
    trace([[x-29,y],[x+29,y]],'#fff9cd');
    disc(x,y,4,'#2b2857');spark(x,y,3,'#ffda63');
  }
  function souvenir(out,index) {
    use(out);
    bands(0,54,[[0,'#1b2058'],[.7,'#7057b7'],[1,'#efa69a']]);
    for(let i=0;i<70;i++)dot((i*73)%84,round(25+23*Math.sin(i*i*13)),'#ffeeb870');
    spark(11,10,2,'#f9d982');spark(74,38,2,'#f9d982');
    if(index===0)ctx.drawImage(whaleSprite,119,15,236,133,0,3,84,48);
    if(index===1)ctx.drawImage(kiteSprite,136,3,198,130,0,0,84,54);
    if(index===2)ctx.drawImage(houseSprite,140,4,190,126,0,0,84,54);
    if(index===3){
      const heart=[[42,43],[22,25],[22,16],[28,10],[35,10],[42,17],[49,10],[56,10],[62,16],[62,25],[42,43]];
      poly(heart,'#dd477a','#fff3c4');trace(heart,'#ffe0a6');
      spark(30,18,3,'#ffcf9c');
    }
  }
  function note(out,index,points=[],extra=-1) {
    use(out);
    box(0,0,out.width,out.height,'#fff9e3');
    for(let x=0;x<out.width;x+=7) box(x,0,1,out.height,'#b3c6d475');
    for(let y=0;y<out.height;y+=7) box(0,y,out.width,1,'#b3c6d475');
    if(extra>=0){stamp(extra,20,12,3);spark(16,12,2,'#7656bd');spark(66,41,2,'#ed5a74');return;}
    const drawing=index===3?[points]:drawings[index].lines;
    if(points.length===0&&index===3) {
      spark(42,27,9,'#f8ac3f');spark(55,13,4,'#655bc3');spark(25,36,4,'#ee5978');return;
    }
    const xs=drawing.flat().map(p=>p[0]),ys=drawing.flat().map(p=>p[1]), minX=Math.min(...xs),minY=Math.min(...ys);
    const w=Math.max(...xs)-minX,h=Math.max(...ys)-minY,scale=Math.min(68/Math.max(1,w),40/Math.max(1,h));
    const fit=([x,y])=>[round(42+(x-minX-w/2)*scale),round(27+(y-minY-h/2)*scale)];
    for(const linePts of drawing) {
      const coords=linePts.map(fit);
      path(coords,'#46418f');path(coords.map(([x,y])=>[x,y+1]),'#46418fb0');
      for(const [x,y] of coords) disc(x,y,1,'#2b2c76');
    }
    if(index===1) {
      const [u,v]=fit([214,50]);
      box(u-2,v-2,5,5,'#4e81bf');dot(u+1,v+1,'#c4f4ff');
    }
    if(index!==3) {
      const [x,y]=fit(drawing[0][0]);
      for(let j=0;j<40;j++) dot(x+Math.sin(j*.16)*6,y+Math.cos(j*.16)*6,'#e24460');
      spark(x,y,3,'#ed4662');
    }
  }
  const glyphs={
    W:'110000011/110000011/110000011/110000011/110010011/110111011/111101111/111000111/110000011',
    i:'11/11/00/11/11/11/11/11/11',
    s:'000000/000000/000000/011111/110000/011110/000011/110011/011110',
    h:'110000/110000/110000/111110/110011/110011/110011/110011/110011',
    E:'1111111/1100000/1100000/1100000/1111110/1100000/1100000/1100000/1111111',
    x:'000000/000000/000000/110011/110011/011110/011110/110011/110011',
    c:'000000/000000/000000/011110/110011/110000/110000/110011/011110',
    a:'000000/000000/000000/011110/000011/011111/110011/110011/011111',
    n:'000000/000000/000000/111110/110011/110011/110011/110011/110011',
    g:'000000/000000/000000/011111/110011/110011/110011/110011/011111/000011/011110',
    e:'000000/000000/000000/011110/110011/111111/110000/110011/011110',
    ' ':'000'
  };
  function logo(out) {
    use(out);
    let x=2;const pts=[];
    for(const ch of 'Wish Exchange') {
      const a=glyphs[ch].split('/');
      a.forEach((s,j)=>[...s].forEach((v,i)=>{if(v==='1')pts.push([x+i,j+2]);}));
      x+=a[0].length+1;
    }
    for(const [x,y] of pts)box(x-1,y-1,3,5,'#301e5b');
    for(const [x,y] of pts)dot(x,y+2,'#9b4780');
    for(const [x,y] of pts)dot(x,y+1,'#ee7a70');
    for(const [x,y] of pts)dot(x,y,y>9?'#ffcd70':y>7?'#ffe394':'#fff4c4');
  }
  function envelope(out) {
    use(out);
    const ink='#281542', light='#fff8dc';
    const wing=[[17,14],[12,10],[6,9],[1,6],[1,11],[4,14],[2,14],[5,18],[8,19],[6,20],[10,23],[16,23]];
    for(let i=0;i<2;i++){
      const flip=p=>p.map(([x,y])=>[i?51-x:x,y]);
      poly(flip(wing),'#b0a7ee',ink);
      poly(flip([[15,16],[11,12],[6,11],[2,9],[3,12],[7,15],[11,16],[6,15],[7,17],[12,19],[9,20],[14,21]]),light);
    }
    box(12,11,28,19,ink);box(13,12,26,17,'#fb957d');box(14,13,24,14,'#ffd578');
    poly([[14,27],[25,17],[37,27]],'#ffba78','#a94267');
    poly([[13,12],[25,23],[38,12]],'#fff0ae','#b14762');
    const heart=[[25,19],[22,17],[20,18],[20,21],[25,26],[30,21],[30,18],[28,17]];
    poly(heart,'#f85671','#822450');box(22,18,2,2,'#ffb88a');
    spark(26,5,4,'#ffdf67');spark(36,6,1,'#ffe491');spark(11,4,1,'#c7abff');spark(43,27,2,'#ffe49e');
  }
  function wallpaper() {
    const tile=canvas(188,152);use(tile);
    for(let i=0;i<54;i++)dot(rnd(0,187),rnd(0,151),rand()<.7?'#9f99e454':'#c37ad14d');
    for(const [x,y] of [[15,14],[121,53],[51,114],[157,134]]) spark(x,y,1,'#795b9f70','#c09dd980');
    return tile.toDataURL();
  }
  background();foreground();whale();kite();home();
  return {scene,drawings,constellation,reward,finale,custom,note,visitor,wallpaper,logo,envelope,firework,compassRose,souvenir,escort};
})();

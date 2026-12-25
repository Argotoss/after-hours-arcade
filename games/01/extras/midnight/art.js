/* Hand-built pixel scenery for the web ring. No images or fonts to load. */
const Art = (() => {
  let g, seed, w, h
  const ink='#090f23', deep='#10152e', pale='#ffe9ad'
  function rnd(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*n}
  const ri=n=>Math.floor(rnd(n)), pick=a=>a[ri(a.length)]
  function start(W,H,S){
    const c=document.createElement('canvas'); c.width=w=W;c.height=h=H;seed=S
    g=c.getContext('2d',{alpha:false,willReadFrequently:true});g.imageSmoothingEnabled=false
    return c
  }
  function box(x,y,a,b,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
  function line(x,y,X,Y,c,t=1){
    const d=Math.ceil(Math.max(1,Math.abs(X-x),Math.abs(Y-y)))
    g.fillStyle=c
    for(let i=0;i<=d;i++)g.fillRect(Math.round(x+(X-x)*i/d),Math.round(y+(Y-y)*i/d),t,t)
  }
  function poly(p,c){
    // Fill integer scanlines so sloped rooflines and waves stay crisp on zoom.
    let ys=p.map(q=>q[1])
    for(let y=Math.floor(Math.min(...ys));y<Math.max(...ys);y++){
      let a=[]
      for(let i=0,j=p.length-1;i<p.length;j=i++){
        let [x1,y1]=p[i],[x2,y2]=p[j]
        if((y1>y)!=(y2>y))a.push(x1+(y-y1)*(x2-x1)/(y2-y1))
      }
      a.sort((a,b)=>a-b)
      for(let i=0;i<a.length;i+=2)box(Math.round(a[i]),y,Math.round(a[i+1])-Math.round(a[i])+1,1,c)
    }
  }
  function oval(x,y,rx,ry,c){
    for(let j=-ry;j<=ry;j++){
      const s=Math.floor(rx*Math.sqrt(1-(j/ry)**2)+.36);box(x-s,y+j,s*2+1,1,c)
    }
  }
  function grad(y,Y,a,b,x=0,W=w){let p=g.createLinearGradient(0,y,0,Y);p.addColorStop(0,a);p.addColorStop(1,b);box(x,y,W,Y-y,p)}
  function glow(x,y,r,c,a=.45){
    let p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c);p.addColorStop(1,c+'00')
    g.globalAlpha=a;box(x-r,y-r,2*r,2*r,p);g.globalAlpha=1
  }
  function star(x,y,c='#f7eece',s=2){box(x,y-s,1,s*2+1,c);box(x-s,y,s*2+1,1,c);box(x-1,y-1,3,3,c+'61')}
  function grain(a=12){
    const b=g.getImageData(0,0,w,h),d=b.data
    for(let i=0;i<d.length;i+=4){const n=(rnd(1)+rnd(1)-1)*a;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
    g.putImageData(b,0,0)
  }
  const glyphs={
    A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
    G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
    M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',
    S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
    Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010601011e',
    '4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
    ':':'00040000000400','!':'04040404040004','-':'0000001f000000'
  }
  function word(s,x,y,t,c){
    for(let ch of s){const b=glyphs[ch]||'00000000000000'
      for(let j=0;j<7;j++)for(let k=0;k<5;k++)if((parseInt(b.slice(j*2,j*2+2),16)>>(4-k))&1)box(x+k*t,y+j*t,t,t,c)
      x+=6*t
    }
  }
  function sky(Y,a,b){
    grad(0,Y,a,b)
    for(let i=0;i<w*Y/185;i++){
      const x=ri(w),y=ri(Y)
      if(i%27===3)star(x,y,'#b7d8ff',1+ri(2))
      else box(x,y,1,1,pick(['#bedcf7','#9ea9dc','#889dce','#edf1d9']))
    }
    for(let i=0;i<17;i++){
      const x=ri(w+60)-30,y=ri(Y*.68)+Y*.32
      for(let k=0;k<9;k++)box(x+ri(32),y+ri(5),ri(35)+2,1,'#b690c515')
    }
  }
  function pine(x,y,H,c){
    box(x-1,y-H,2,H,c)
    for(let j=0;j<H*.9;j+=2){
      let z=(j%Math.max(4,Math.floor(H/5)))*.21+j*.12+rnd(H/18)
      line(x-z,y-H+j+z*.45,x,y-H+j-1,c,2);line(x+z,y-H+j+z*.45,x,y-H+j-1,c,2)
    }
  }
  function coast(Y,S=1){
    for(let x=0;x<w;x++){
      const d=(7+4*Math.sin(x*.057)+5*Math.sin(x*.019+5)+ri(4))*S
      box(x,Y-d,1,d+1,'#253360')
      if(x%2===0)box(x,Y-d*.7,2,d*.7+2,'#141e41')
      if(ri(8)===1)box(x,Y-ri(5),1+ri(2),1,pick(['#ffc18a','#c7f7ff','#f99574']))
    }
  }
  function sea(y,a,b){
    grad(y,h,a,b)
    for(let i=0;i<w*(h-y)*.058;i++){
      let z=ri(h-y)
      box(ri(w),y+z,2+ri(1+z*.12),1,pick(['#b9d1ff22','#86ddf639','#6aaccc35','#060e3144','#090a2b3c']))
    }
  }
  function glint(x,y,d,C,r){
    for(let i=0;i<d*2;i++){
      const j=ri(d),z=r*(1+j/d)
      box(x+(rnd(1)-rnd(1))*z,y+j,ri(6)+1,1,pick(C))
    }
  }
  function lighthouse(x,y,s){
    const b=y-s*15
    poly([[x-3*s,y],[x-1*s,b],[x+s,b],[x+3*s,y]],'#d6c6c2')
    poly([[x,y],[x,b],[x+s,b],[x+3*s,y]],'#795875')
    box(x-2*s,b+4*s,4*s,2*s,'#cf5352')
    box(x-2*s,b-2*s,4*s,3*s,ink);box(x-3*s,b,6*s,s,ink)
    box(x-s,b-3*s,2*s,3*s,'#fff1c5')
    poly([[x-3*s,b-3*s],[x,b-6*s],[x+3*s,b-3*s]],'#381e42')
    glow(x,b-s,s*10,'#ffc079',.55);star(x,b-s,'#fffcd9',s)
  }
  function banner(){
    const c=start(640,68,617)
    sky(51,'#0e1743','#885e9f');grad(41,54,'#98629e','#f69a7c')
    for(let i=0;i<48;i++){
      let y=32+ri(18),x=ri(640);box(x,y,10+ri(70),1,pick(['#ffafa457','#35235656','#b8658e77']))
    }
    coast(52,.67);sea(53,'#564777','#1a2e52')
    glint(460,53,13,['#ebb0b5aa','#f9b9b688','#ffc286ba'],18)
    oval(458,19,10,10,'#ffecb6');oval(462,16,9,10,'#313264')
    glow(458,19,25,'#ffc99b',.21)
    for(let i=0;i<20;i++)star(ri(w),ri(39),pick(['#ffefdf','#92cafa','#fcb998']),1+ri(2))
    poly([[535,19],[356,28],[356,46]],'#ffebb52b')
    poly([[535,19],[637,19],[640,29]],'#ffeeb918')
    poly([[475,68],[495,59],[519,55],[530,48],[554,48],[584,37],[640,50],[640,68]],'#090f2b')
    lighthouse(535,51,2)
    for(let i=0;i<32;i++)pine(562+ri(85),55+ri(12),11+ri(51),'#0c1128')
    for(let i=0;i<16;i++)pine(ri(56)-12,65,21+ri(51),'#0b102b')
    for(let i=0;i<23;i++){
      let x=260+ri(112),y=58+ri(10)
      box(x,y-4,9,9,'#171733');poly([[x-2,y-4],[x+4,y-8],[x+10,y-4]],'#10132e')
      box(x+3,y-2,2,2,pick(['#fab791','#d89587','#ac6b76']))
    }
    for(let i=0;i<4;i++){let x=393+i*6,y=[38,34,32,34][i];line(x-2,y-1,x,y,ink);line(x,y,x+2,y-1,ink)}
    const p=g.createLinearGradient(0,0,376,0);p.addColorStop(0,'#0c11389c');p.addColorStop(.55,'#15133cc9');p.addColorStop(1,'#10173500');box(0,0,380,h,p)
    grain(8);return c
  }
  function wires(x,y,X,Y,sag,c){
    for(let i=x;i<=X;i++){
      const t=(i-x)/(X-x)
      box(i,y+(Y-y)*t+4*t*(1-t)*sag,1,1,c)
    }
  }
  function lamppost(x,y,H){
    box(x-3,y-11,6,12,ink);box(x-1,y-H,3,H,ink);box(x-1,y-H+4,1,H-17,'#48546d')
    const b=y-H;box(x-5,b,11,2,ink);box(x-4,b-8,9,8,'#513445')
    box(x-3,b-7,7,7,'#ffb365');box(x-2,b-7,4,6,'#fff6b8')
    poly([[x-7,b-8],[x,b-14],[x+7,b-8]],ink);box(x-1,b-14,3,2,ink)
    glow(x,b-4,29,'#ff983e',.51);glow(x,b-4,10,'#ffe182',.65)
  }
  function buoy(x,y,r){
    oval(x,y,r,r,'#662d42');oval(x,y-1,r-1,r-1,'#ee6544')
    box(x-2,y-r,5,r*2-1,'#ffda9a');box(x-r,y-3,r*2,5,'#ffda9a')
    oval(x,y,r-5,r-5,'#3f2a40');oval(x,y-1,r-6,r-6,ink)
  }
  function boat(x,y,t){
    box(x,y-31*t,1,31*t,ink);line(x-14*t,y,x,y-29*t,'#242543');line(x+11*t,y,x,y-26*t,'#242543')
    box(x-9*t,y-4*t,14*t,4*t,'#211d37');box(x-7*t,y-3*t,4*t,2*t,'#ed906d')
    poly([[x-21*t,y],[x+16*t,y],[x+11*t,y+6*t],[x-16*t,y+6*t]],ink);line(x-20*t,y,x+14*t,y,'#a27d8a')
    box(x,y-30*t,1,1,'#fecd97')
  }
  function reflection(from,to,depth,x=0,X=w,alpha=.64,warp=2){
    g.globalAlpha=alpha
    for(let j=0;j<depth;j++){
      const off=Math.floor(Math.sin(j*.55)*warp+rnd(warp*2)-warp)
      if(from-j>=0)g.drawImage(g.canvas,x,from-j,X-x,1,x+off,to+j,X-x,1)
    }
    g.globalAlpha=1
  }
  function pier(){
    seed=149
    sky(91,'#0a1a48','#386b94')
    grad(67,91,'#38618a','#cc8493')
    coast(91);sea(92,'#375f83','#081a3a')
    poly([[266,49],[96,53],[97,75]],'#ffddb334')
    poly([[266,49],[359,40],[359,50]],'#fff8b31e')
    poly([[229,93],[245,86],[267,82],[291,86],[300,94]],'#111732')
    lighthouse(266,84,2)
    glint(266,94,44,['#ffb7709c','#ffca7e70','#fff2c377'],7)
    for(let i=0;i<14;i++)pine(317+ri(54),98,12+ri(53),'#101630')
    boat(207,96,1);boat(314,105,1)
    glint(207,103,10,['#040a2488'],13)
    for(let i=0;i<12;i++){
      let x=ri(133);box(x,49,6,67,'#10172f')
    }
    box(-6,40,118,69,'#183048');box(92,45,21,64,'#11192e')
    for(let x=0;x<110;x+=5)box(x,44,1,65,'#304358')
    box(1,59,86,33,'#14152a')
    for(let i=0;i<5;i++){
      let x=4+i*17
      grad(62,88,'#ff9751','#ffdc78',x,14)
      box(x+7,62,1,27,'#642f32');box(x,68,14,2,'#642f32')
      for(let k=0;k<5;k++)box(x+ri(13),85-ri(6),2,8,'#713841')
      glow(x,74,19,'#ff6b25',.27)
    }
    box(0,89,87,3,'#61404b')
    poly([[-8,10],[80,10],[125,46],[0,46]],'#11142a')
    for(let i=0;i<8;i++)box(0,14+i*4,84+i*5,1,'#213455')
    box(0,44,127,3,'#6f5464');box(0,47,126,4,ink)
    box(7,28,86,18,'#0c172e');box(9,30,82,14,'#233c55');word('FERRY',21,30,2,'#f5d6a5')
    box(94,59,15,37,ink);box(96,61,11,16,'#a56950')
    box(125,29,3,85,'#0a1028');wires(124,29,215,-6,9,ink)
    for(let i=0;i<7;i++){
      let x=132+i*11,y=29+(x-124)*(-35/91)+4*((x-124)/91)*(1-(x-124)/91)*9
      box(x,y,1,4,ink);box(x-1,y+4,3,3,'#ffbd68');glow(x,y+5,9,'#ff912a',.6)
    }
    lamppost(149,110,56)
    glint(149,113,66,['#c5775eb0','#fdc274ad','#fd965c7c'],9)
    // Planked landing and a second arm of the pier, receding towards the light.
    poly([[0,99],[158,99],[222,108],[205,115],[0,124]],'#42354a')
    for(let i=0;i<12;i++)line(0,99+2*i,157+i*5,99+i,'#77515a')
    box(0,114,208,6,ink);line(30,119,215,112,'#8e625e',2)
    for(let i=0;i<6;i++){let x=6+i*38;box(x,115,8,15+ri(16),ink);box(x,120,2,12,'#423454')}
    poly([[0,118],[112,113],[162,180],[0,180]],'#241f32')
    for(let y=119;y<180;y+=3){
      line(0,y+3,111+(y-115)*.76,y, pick(['#453045','#65424b','#15182c','#3d3043']),2)
      box(ri(85),y,ri(38),1,'#8e505044')
    }
    for(let x=1;x<160;x+=22)line(x*.68,116,x,180,'#120f2377')
    for(let i=0;i<3;i++){
      let x=98+i*25,y=82+i*i*8
      box(x,y,7+i*2,37+i*7,ink);box(x,y,2,35+i*6,'#725058');box(x-1,y,9+i*2,2,'#9f6b61')
      if(i<2)wires(x,y+7,x+25,89+(i+1)**2*8,9,'#151328')
    }
    for(let i=0;i<4;i++){
      const x=9+i*43
      box(x,83,5,35,ink);box(x,83,2,33,'#986153')
      if(i<3)wires(x+2,87,x+45,87,11,ink)
    }
    buoy(53,99,13)
    // Close piling and mooring rope.
    box(4,136,18,44,ink);oval(13,136,9,3,'#975e55');oval(13,136,6,2,'#4e363e')
    for(let i=0;i<3;i++)line(2,146+i*3,24,142+i*3,'#986757',2)
    wires(12,147,153,132,27,ink);wires(12,146,153,131,27,'#87705f')
    for(let i=0;i<21;i++)box(269+ri(90),119+ri(55),ri(11)+2,1,'#8ccad95f')
  }
  function motel(){
    seed=23;sky(103,'#181344','#e46482')
    for(let i=0;i<64;i++)pine(ri(w),105,ri(73)+19,'#181732')
    box(0,104,360,76,'#463354')
    box(84,36,284,72,'#693853')
    for(let i=0;i<7;i++){
      let x=82+42*i
      box(x,45,43,59,'#5d374e')
      for(let j=0;j<2;j++){
        let y=45+j*33
        box(x+1,y,41,26,j?'#8f4958':'#7a3d54')
        box(x+3,y+1,13,24,'#1c2041');box(x+4,y+2,11,23,'#225473');box(x+5,y+5,9,8,'#18314f');box(x+12,y+15,2,2,pale)
        box(x+19,y+3,21,17,deep);box(x+20,y+4,19,15,'#343558')
        if([0,5,8,10,11].includes(i+j*7)){
          grad(y+4,y+18,'#ffb27b','#ff7564',x+20,19)
          for(let k=0;k<6;k++)box(x+20+k*3,y+4,2,14,'#92343e4f')
          glow(x+29,y+11,16,'#ff684f',.36)
        }
        box(x+27,y+4,1,16,deep);box(x+17,y+18,24,2,'#d67578')
        box(x-1,y+1,2,4,'#ffed97');glow(x,y+3,10,'#ffa156',.7)
      }
    }
    for(let y of [37,70]){
      box(78,y,282,7,'#271d40');box(78,y,282,2,'#ff86a7');box(78,y+2,282,1,'#dd456e')
      for(let x=83;x<w;x+=42)box(x,y+4,13,1,'#ffc586')
    }
    box(80,59,280,2,'#251636');box(80,59,280,1,'#d37991')
    for(let i=81;i<w;i+=6)box(i,61,1,10,'#1a1730')
    for(let i=81;i<w;i+=42)box(i,44,3,61,'#241634')
    box(80,103,280,4,'#32203a')
    box(0,108,360,2,'#946078')
    box(0,112,360,3,'#d69391')
    sea(116,'#24789e','#07395a');reflection(107,117,60,0,w,.46,2)
    for(let x=0;x<w;x+=40)glint(x,116,46,['#43caf853','#45ffff53','#eabaf252'],11)
    for(let i=0;i<150;i++)box(ri(w),ri(58)+119,ri(14)+1,1,'#8cfff53d')
    for(let i=0;i<3;i++){
      let x=292+i*21
      line(x,109,x+10,96,ink,3);line(x,109,x+15,109,ink,2);line(x+3,105,x+10,96,'#9296b3',2)
    }
    // Swimming-pool rail.
    for(let x of [259,275]){
      box(x,100,3,14,'#9797bd');box(x+10,99,3,31,'#b0c5d3')
      box(x+2,97,9,3,'#eae6d7');box(x+10,122,3,9,'#4697ae')
    }
    box(0,171,360,9,'#472f50');box(0,171,360,2,'#d193a5')
    for(let i=0;i<30;i++)box(i*13,174,1,7,'#20162e')
    // Starburst and roadside enamel sign.
    box(35,25,9,97,ink);box(37,25,2,96,'#995276')
    box(63,29,6,89,ink)
    poly([[4,38],[104,33],[94,65],[8,71]],'#1c1334')
    poly([[6,40],[101,35],[92,62],[9,68]],'#fb5a98')
    poly([[8,42],[98,37],[90,60],[11,66]],'#431d44')
    line(12,65,90,59,'#ffadd2')
    glow(53,50,53,'#ff1a78',.32)
    word('MOTEL',11,43,3,'#e52a77');word('MOTEL',12,42,3,'#ffb3cb')
    box(18,73,71,16,ink);box(20,75,67,12,'#233053');word('VACANCY',33,78,1,'#7dffef')
    glow(51,80,22,'#1edec7',.3)
    const p=[]
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,r=i%2?7:i%4?15:23;p.push([37+Math.cos(a)*r,24+Math.sin(a)*r])
    }
    poly(p,'#ff986e');glow(37,24,28,'#ff5679',.64)
    for(let i=0;i<16;i++)line(...p[i],...p[(i+1)%16],'#ffdc86')
    oval(37,24,5,5,'#fff4ab')
    line(0,126,37,110,ink,3);box(0,113,35,3,ink)
    for(let i=0;i<13;i++)pine(ri(40)-9,131,ri(35)+22,'#171632')
    glint(58,116,46,['#ff749dcf','#ffb39289'],20)
    glow(58,133,36,'#ff579f',.26)
  }
  function washer(x){
    box(x,56,66,79,'#121831');box(x+1,57,63,70,'#648399')
    grad(57,127,'#bacbd3','#4d758a',x+3,60);box(x+4,58,58,2,'#ece8d2')
    box(x+4,61,57,12,'#203148');box(x+6,63,25,8,'#416075')
    box(x+7,65,22,2,'#d1e4dc');box(x+8,69,20,1,'#80a1b0')
    box(x+38,64,10,5,'#0e2032');box(x+40,65,4,2,'#eb754b')
    oval(x+54,66,4,4,'#b7bdb7');oval(x+54,66,2,2,'#435c6f')
    oval(x+32,100,25,25,'#253f5a');oval(x+32,98,25,25,'#d7e1d7')
    oval(x+32,99,24,24,'#537489');oval(x+32,101,22,22,'#192942')
    oval(x+32,99,19,19,'#0b172e');oval(x+32,99,17,17,'#19364c')
    for(let i=0;i<9;i++)oval(x+21+ri(23),104+ri(6),ri(5)+2,ri(5)+2,pick(['#475c77','#263851','#21304b']))
    line(x+20,92,x+26,86,'#72b0be',2);line(x+23,94,x+29,88,'#558492')
    box(x+50,96,5,7,'#e6dcca');box(x+50,103,5,2,'#3f6573')
    box(x+3,127,61,2,'#9bafb4')
  }
  function wash(){
    seed=302;grad(0,55,'#304261','#e2a577')
    box(0,46,w,85,'#366070')
    for(let y=47;y<130;y+=7)for(let x=0;x<w;x+=11)box(x,y,10,6,'#598388')
    for(let x of [21,158,279]){
      box(x-2,7,82,9,'#14223a');box(x,8,78,5,'#aecac8');box(x+1,12,76,3,'#ffffd8');glow(x+37,16,41,'#fedb7c',.48)
    }
    box(0,20,w,23,'#ca704f');box(0,21,w,2,'#f8ae6d');box(0,40,w,3,'#933d3c')
    word('COIN WASH',92,25,2,'#773d42');word('COIN WASH',91,24,2,'#fff0af')
    box(0,131,w,49,'#397183')
    for(let j=0;j<5;j++){
      let y=[132,137,144,153,165,180][j],Y=[132,137,144,153,165,180][j+1]
      for(let i=-13;i<13;i++)if((i+j)%2===0)poly([[180+i*(y-62)*.24,y],[180+(i+1)*(y-62)*.24,y],[180+(i+1)*(Y-62)*.24,Y],[180+i*(Y-62)*.24,Y]],'#78999f')
    }
    for(let i=0;i<4;i++)washer(i*66+12)
    box(274,50,70,85,'#191932');grad(52,128,'#dd5c4d','#803349',276,63)
    box(280,54,55,22,'#401f35');box(281,55,53,19,'#ff7754');word('SODA',286,58,2,'#fff1c1')
    box(287,81,18,40,'#8d3942');box(313,81,17,31,'#302636')
    for(let i=0;i<6;i++)box(315,83+4*i,9,3,i===2?'#ee9677':'#ffc675')
    box(289,120,39,7,'#241834')
    box(54,0,2,26,ink);box(179,0,2,26,ink)
    // Neon clock, laundry cart and shop window.
    oval(236,32,17,17,'#141c35');oval(236,32,15,15,'#a34542');oval(236,32,13,13,'#fff6d3')
    for(let i=0;i<12;i++)box(236+11*Math.sin(i*Math.PI/6),32+11*Math.cos(i*Math.PI/6),1,2,'#213045')
    line(236,32,236,23,ink,2);line(236,32,246,27,'#b7453b')
    box(83,119,63,17,'#24435d')
    box(84,120,60,14,'#bc7a59')
    for(let x=86;x<142;x+=4)box(x,121,2,12,'#434053')
    box(80,117,70,3,'#e4b781');box(86,126,58,2,'#ecad77')
    for(let x of [88,139]){box(x,136,2,7,deep);oval(x,144,3,3,deep)}
    for(let i=0;i<22;i++)box(ri(w),ri(44)+132,ri(44)+6,2,'#e4efd326')
    // Fluorescent spill and rain on the outside of the shopfront.
    poly([[3,0],[90,0],[30,180],[0,180]],'#699fe019')
    poly([[302,0],[327,0],[273,180],[248,180]],'#fbe5b214')
    for(let i=0;i<136;i++){let x=ri(w),y=ri(h);box(x,y,1,1+ri(5),'#d0efff4c')}
    for(let x of [0,270,352]){box(x,0,8,h,'#10142a');box(x+1,0,1,h,'#528093')}
    box(0,164,w,16,ink);box(0,163,w,2,'#507486');box(0,0,w,4,deep)
    glow(236,42,70,'#ffbe74',.18)
    line(278,0,300,17,ink);line(353,0,324,17,ink)
    box(281,16,67,26,deep);box(283,18,63,22,'#ca3b66');box(285,20,59,18,'#402642')
    word('OPEN',292,22,2,'#ff8195');glow(315,28,40,'#ff4465',.44)
  }
  function tree(x,y,H){
    box(x-4,y-H,9,H,ink)
    for(let i=0;i<18;i++){
      let X=x+ri(105)-52,Y=y-H+ri(56)-28
      line(x,y-H*.44,X,Y,ink,3)
      for(let j=0;j<14;j++){
        let a=X+ri(31)-15,b=Y+ri(28)-14
        oval(a,b,3+ri(11),4+ri(6),pick(['#0b1427','#0e2332','#112f37','#143840']))
        for(let k=0;k<6;k++)box(a+ri(14)-6,b+ri(8)-6,2+ri(3),2,pick(['#1a494d','#22615b','#102a37']))
      }
    }
  }
  function windowAt(x,y,W,H,lit){
    box(x-3,y-3,W+6,H+6,'#59818a');box(x-2,y-2,W+4,H+4,ink)
    grad(y,y+H,lit?'#ff8b48':'#0d1630',lit?'#ffe9a8':'#1f3848',x,W)
    if(lit){
      poly([[x,y],[x+W*.36,y],[x+3,y+H],[x,y+H]],'#cd5843')
      poly([[x+W,y],[x+W*.66,y],[x+W-4,y+H],[x+W,y+H]],'#b54738')
      glow(x+W/2,y+H/2,36,'#ff9837',.38)
    }
    box(x+W/2-1,y,2,H,'#392b39');box(x,y+H*.47,W,2,'#392b39')
    box(x-4,y+H+1,W+8,2,'#699397')
  }
  function home(){
    seed=344;sky(109,'#101b43','#318294')
    oval(244,28,13,13,'#f0e2b9');glow(244,28,41,'#d8fbda',.37)
    for(let i=0;i<70;i++)pine(ri(w),116,24+ri(62),'#102e40')
    box(0,115,w,65,'#091f2c')
    box(84,55,188,71,'#23505d')
    box(208,24,14,32,'#513545');box(206,21,18,5,ink)
    poly([[67,69],[113,27],[206,27],[276,69]],'#101629')
    for(let i=0;i<10;i++)box(113-i*4,29+i*4,93+10*i,1,'#1c2943')
    box(72,67,205,5,ink)
    poly([[87,67],[135,17],[182,67]],'#275365')
    box(87,61,96,58,'#275365')
    for(let i=0;i<22;i++){
      const y=31+4*i,X=Math.max(0,65-y)
      box(87+X,y,95-2*X,1,'#407081')
      if(y>71)box(184,y,83,1,'#326372')
    }
    line(72,70,134,11,ink,6);line(134,11,193,70,ink,6)
    line(73,72,135,13,'#89b7b9',2);line(135,13,194,71,'#89b7b9',2)
    windowAt(123,44,23,25,true);windowAt(106,87,27,25,false);windowAt(223,87,26,24,true)
    box(157,82,34,41,'#5b8190');box(160,84,28,39,'#591e39');box(162,85,24,38,'#ac4349')
    windowAt(166,88,16,15,true);box(181,109,3,3,pale)
    box(76,75,193,6,ink);box(75,73,195,3,'#608595')
    for(let x of [83,149,197,261]){
      box(x,81,6,42,'#112032');box(x,81,2,42,'#88a4a8');box(x-2,82,10,4,'#446774')
    }
    for(let j=0;j<4;j++){box(148-3*j,122+4*j,52+6*j,4,'#17243b');box(148-3*j,122+4*j,52+6*j,1,'#547385')}
    for(let x of [153,192]){box(x,94,5,8,'#fff2b0');glow(x+2,98,19,'#ffab3a',.6)}
    box(0,139,w,41,'#293b51');reflection(136,140,40,0,w,.6,1)
    for(let i=0;i<188;i++)box(ri(w),140+ri(40),ri(19),1,pick(['#15213f83','#5c839642','#202643ab']))
    tree(296,127,94);tree(38,138,84)
    wires(0,3,355,21,21,'#060f22')
    for(let i=0;i<130;i++){
      let x=ri(w);if(x>134&&x<210)continue
      oval(x,122-ri(11),ri(7)+3,ri(7)+3,pick(['#0d2634','#0d3a3b','#1c5450']))
    }
    for(let off of [-3,217]){
      box(off,122,148,3,'#649199');box(off,132,148,3,'#46657a')
      for(let x=off;x<off+145;x+=10){
        box(x,119,6,20,'#44647b');box(x,117,2,21,'#86a2ae');poly([[x-1,119],[x+3,113],[x+6,119]],'#89a3ae')
      }
    }
    box(104,110,6,40,ink);box(93,103,29,15,'#732539');box(94,103,25,4,'#e3624f')
    oval(119,110,6,7,'#b74542');box(113,108,13,10,'#b74542');box(106,97,2,16,'#fee6ac');box(108,97,7,4,'#ff623f')
    word('9',117,107,1,pale)
    for(let i=0;i<32;i++)box(ri(w),ri(34)+144,ri(10)+1,1,'#a4ddd64a')
  }
  function slicker(x,y,s,flip=false,red=false){
    g.save();g.translate(x,y);g.scale(s,flip?-s:s)
    const a=red?'#c73c44':'#fca825',b=red?'#f56955':'#ffdf49',d=red?'#772544':'#ad5a1c'
    box(-6,18,4,10,ink);box(2,18,4,10,ink);box(-7,27,5,2,ink);box(2,27,6,2,ink)
    poly([[-4,7],[-8,10],[-10,22],[10,22],[8,10],[4,7]],d)
    poly([[-4,6],[-8,10],[-7,14],[-9,21],[8,21],[6,10],[4,7]],a)
    poly([[-4,7],[-8,10],[-7,14],[-9,19],[-5,18],[1,8]],b)
    box(-5,3,11,7,a);box(-4,1,8,7,b);box(-3,0,6,1,b);box(5,5,1,5,d)
    poly([[-5,7],[5,7],[6,11],[0,14],[-5,10]],d)
    line(-5,9,0,12,b);line(0,12,5,9,b)
    if(red){box(-8,14,16,2,'#ffb9a2');box(-8,18,16,2,'#ffb9a2')}
    else{box(2,15,3,1,pale);box(3,14,1,3,pale)}
    g.restore()
  }
  function fish(x,y,s,c){
    oval(x,y,4*s,2*s,c);poly([[x-3*s,y],[x-8*s,y-3*s],[x-8*s,y+3*s]],c);box(x+2*s,y-1,s,s,ink)
  }
  const route=[0,2,1,3,1,0,3,2]
  function hood(id){
    if(id===1){
      oval(176,99,18,18,'#143044');glow(176,99,24,'#45e9db',.3)
      slicker(176,85,1);line(163,94,171,86,'#daffff87',2);line(166,97,170,93,'#cfffff80')
      return
    }
    const [x,y,s]=[[245,162,1.58],[],[168,164,1.53],[175,174,1.19]][id]
    glow(x,y-18,34,'#f8aa2e',.31)
    slicker(x,y,s,true)
    for(let i=0;i<48;i++){
      const X=x-22+ri(38),Y=y-ri(s*28)
      box(X,Y,ri(13)+2,1,pick(['#223255a1','#9ec8bf78','#181c5161']))
    }
    line(x-22,y+1,x+20,y+1,'#ffdf939d');box(x-10,y+4,18,1,'#fede72c4')
  }
  function letter(id){
    if(id===0){
      // A beam shining back up through the sea.
      poly([[286,155],[177,119],[174,161]],'#79f0e768')
      poly([[286,155],[356,121],[360,137]],'#70e9f15b')
      for(let i=0;i<75;i++)box(185+ri(136),122+ri(48),ri(9)+1,1,'#caf9fe5e')
      g.save();g.translate(286,122);g.scale(1,-1);lighthouse(0,0,2);g.restore()
      glow(285,157,31,'#70ffff',.88);star(285,157,'#faffed',5)
      word('LOOK',196,132,3,'#193052');word('LOOK',196,131,3,'#fffada')
    }else if(id===1){
      for(let i=0;i<4;i++){
        let x=44+i*66
        oval(x,99,19,19,'#123651')
        glow(x,99,41,'#53e4de',.65)
        if(i===1||i===2){
          word(i===1?'A':'T',x-7,89,3,'#fefad6')
        }else{
          oval(x,99,13,13,'#fffac9');oval(x+(i?-6:6),96,11,11,'#194165')
        }
        for(let j=0;j<20;j++)box(x-12+ri(23),106+ri(6),ri(7)+1,1,'#93e4eb70')
      }
    }else if(id===3){
      grad(83,128,'#092343','#22acb6',159,30)
      poly([[160,114],[189,113],[199,133],[216,143],[139,145],[152,132]],'#2289a3')
      for(let i=0;i<152;i++){
        let y=ri(33)+112,x=174+(rnd(1)-rnd(1))*(y-99)*.83
        box(x,y,ri(10)+1,1,pick(['#93f1e8','#388ab0','#5fdad4','#87d5eb']))
      }
      glow(174,123,53,'#4ef5e0',.57)
      for(let i=0;i<32;i++)box(159+ri(28),86+ri(29),2,1,'#a5eaeebc')
      fish(140,106,2,'#ff9357');fish(209,91,1,'#ffdc87');fish(199,114,1,'#fca069')
      word('ME',163,93,2,'#ffffcb')
    }else{
      grad(116,171,'#050e24','#182a52')
      for(let i=0;i<175;i++)box(ri(w),ri(53)+117,1,1,pick(['#cdf7f6','#689dc9','#eac3ee']))
      for(let i=0;i<9;i++)star(ri(w),123+ri(39),'#f8eaca',2)
      // Searchlight in an enormous yellow hood, looking into the deep end.
      glow(160,148,62,'#ffc450',.67)
      oval(160,160,40,41,'#c06a30');oval(158,161,39,41,'#ffb129')
      oval(157,157,32,34,'#fdd847');oval(161,160,28,30,'#774332');oval(162,162,27,31,'#1c203c')
      box(118,171,86,9,'#472f50');box(118,171,86,2,'#d193a5')
      for(let i=0;i<50;i++)box(110+ri(95),ri(51)+119,ri(10)+2,1,'#5385a95e')
      word('UP',146,141,3,'#fffaca')
      for(let x of [259,275])box(x+10,116,3,14,'#5b8399')
    }
  }
  const cache=new Map()
  function cam(id,minute){
    let state=minute>=route.lastIndexOf(id)+1?2:minute>=route.indexOf(id)+1?1:0
    const key=id*3+state
    if(!cache.has(key)){
      const c=start(360,180,4)
      ;[pier,wash,motel,home][id]()
      if(state===1)hood(id)
      if(state===2)letter(id)
      seed=6;grain(13);cache.set(key,c)
    }
    return cache.get(key)
  }
  function photo(){
    const c=start(176,70,62)
    sky(40,'#4b7f9f','#ffca87');coast(39,.58);sea(40,'#69acb3','#3c6382')
    oval(115,22,10,10,'#fff1c1');glow(115,22,30,'#ffad62',.62)
    glint(115,40,22,['#fff098','#ffa675'],15);boat(32,40,.8)
    lighthouse(147,39,1)
    box(0,57,w,16,'#714147');for(let i=0;i<6;i++)box(0,58+i*3,w,2,'#bc7353')
    for(let x of [15,131]){box(x,45,7,25,'#4c3340');box(x,44,7,2,'#ffbb7a')}
    wires(19,46,134,46,12,deep)
    slicker(65,20,1.67,false,true);slicker(92,23,1.55)
    line(72,40,86,43,'#e9694a',3);box(83,41,4,5,'#ffbb84')
    for(let i=0;i<43;i++)box(ri(w),ri(h),1,1,'#ffe9c8b3')
    grain(21);return c
  }
  function hand(x,y,s,red){
    g.save();g.translate(x,y);g.scale(s,s)
    const a=red?'#568596':'#d19171',b=red?'#86b7ba':'#fdd09b',d=red?'#305678':'#9a5344'
    poly([[-10,2],[-8,23],[-5,30],[7,30],[11,19],[11,2]],d)
    for(let j=0;j<4;j++){
      const X=-10+j*6,Y=[-12,-19,-22,-17][j]
      box(X,Y,5,29,a);box(X,Y,2,22,b);box(X+1,Y-1,3,1,b)
    }
    poly([[-9,5],[-7,22],[-4,27],[6,27],[10,16],[10,2]],a)
    line(9,12,16,3,d,5);line(8,10,16,2,a,4);line(10,9,17,2,b,2)
    box(-6,20,12,10,a)
    poly([[-8,25],[8,25],[21,92],[-19,92]],red?'#9b3346':'#f9b029')
    for(let i=0;i<4;i++)box(-8-i*2,27+i*13,17+i*4,5,red?'#ff8b79':'#ffdc47')
    g.restore()
  }
  function below(step){
    const c=start(480,270,321)
    grad(0,268,'#0c1a39','#030c20')
    oval(244,99,215,89,'#123451');oval(244,99,208,84,'#1a546b');oval(244,99,201,81,'#268299')
    oval(244,99,192,78,'#3eacb4');oval(244,99,185,76,'#73cdc1')
    glow(320,92,114,'#ffd3a8',.8)
    for(let i=0;i<96;i++){
      const X=ri(w),Y=ri(176)
      box(X,Y,5+ri(47),1,pick(['#99deff3d','#36508057','#ffebc42c']))
    }
    for(let i=0;i<13;i++){
      let x=ri(335)+92
      poly([[x,103],[x+ri(23),105],[x+(x-264)*1.6+ri(20),270],[x+(x-264)*1.35,270]],'#74f9ee0e')
    }
    // Looking straight up. The planks meet the edge of the surface.
    poly([[0,0],[480,0],[480,57],[0,38]],'#0a1125')
    for(let i=0;i<14;i++){
      let x=i*36
      line(x,0,x+12,39+i,'#644754',3);line(x+3,0,x+15,39+i,'#a5725c',1)
    }
    line(0,39,480,55,'#1c1d32',9);line(0,47,480,63,'#7c5856',2)
    for(let x of [69,392]){
      poly([[x-17,41],[x+17,42],[x+(x-201)*.68+38,270],[x+(x-201)*.68-39,270]],'#0a1c33')
      for(let i=0;i<14;i++)line(x-13+ri(30),54,x+(x-201)*.68+ri(60)-30,268,'#17324a')
    }
    // A real person looking in from the dry side.
    poly([[149,53],[166,29],[209,20],[274,23],[319,43],[339,101],[289,130],[162,100]],'#be692d')
    poly([[151,51],[176,33],[215,28],[283,31],[315,51],[326,86],[304,119],[176,90]],'#fbaa28')
    oval(218,76,58,56,'#ac583c');oval(214,78,56,56,'#ffae22')
    oval(212,84,54,51,'#ffdf5a');oval(214,90,46,45,'#a35031');oval(216,93,44,43,'#181832')
    oval(215,97,31,34,'#a55948')
    poly([[192,77],[218,67],[238,86],[237,108],[222,126],[209,124],[193,109]],'#eea36c')
    poly([[183,81],[205,59],[230,58],[250,91],[219,77],[190,98],[186,126]],'#211a32')
    poly([[216,76],[246,82],[241,123],[234,130],[235,97]],'#3b2334')
    line(194,100,203,97,'#3e2638',2);line(221,98,231,101,'#3e2638',2)
    box(196,103,10,3,'#281f30');box(220,103,10,3,'#281f30');box(200,103,2,1,pale);box(223,103,2,1,pale)
    box(210,113,8,2,'#963e40');box(211,113,6,1,'#f5ba88')
    if(step>1){line(211,115,218,115,'#7d3e40');box(209,114,2,1,'#7d3e40');box(219,114,2,1,'#7d3e40')}
    g.save();g.translate(299,106);g.scale(-1,-1);hand(0,0,1.7,false);g.restore()
    for(let i=0;i<73;i++){
      let y=ri(150),z=ri(120)+1,x=ri(w-z)
      g.drawImage(c,x,y,z,1,x+ri(14)-7,y, z,1)
    }
    for(let i=0;i<350;i++){
      const a=rnd(6.283),r=0.75+rnd(.33)
      box(241+200*Math.cos(a)*r,91+91*Math.sin(a)*r,ri(25)+1,ri(2)+1,pick(['#c1fff979','#418fb5ad','#60c7b2c2']))
    }
    for(let i=0;i<160;i++){
      let x=ri(w),y=ri(h),r=1+ri(4)
      if(i%7)box(x,y,1,1,'#affffedb')
      else{oval(x,y,r,r,'#96fcfd73');oval(x,y,r-1||1,r-1||1,'#1b536e');box(x-1,y-r,2,1,pale)}
    }
    if(step>=1){
      const x=step===1?258:298,y=step===1?187:122
      glow(x,y,83,'#8de6da',.23);hand(x,y,2.1,true)
      if(step===2)for(let i=0;i<3;i++){
        const r=61+22*i
        for(let j=0;j<180;j++){
          let a=j*Math.PI/90;box(x+Math.cos(a)*r,y+Math.sin(a)*r*.63,ri(8)+1,1,'#dbfff9ab')
        }
      }
    }
    for(let i=0;i<3;i++)fish(53+ri(83),179+ri(80),ri(2)+1,'#071329')
    grain(13);return c
  }
  return {cam,banner,photo,below,route}
})()

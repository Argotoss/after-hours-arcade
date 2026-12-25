"use strict";

/* A small printmaking kit. Scenes use a 1600 × 760 design space. The sky, ridges,
   town lights and stippling are painted once, only when the view changes. */
function drawingKit(canvas, seed) {
  const x = canvas.getContext('2d');
  const W = 1600, H = 760;
  x.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  x.clearRect(0,0,W,H);
  const rand = (max=1, min=0) => {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    return min + seed/4294967296 * (max-min);
  };
  const circleFactor = clamp((canvas.height/H)/(canvas.width/W), .70, 1.65);
  function path(points) {
    x.beginPath();
    for (const [a,b] of points) x.lineTo(a,b);
  }
  function poly(points, color) {
    path(points); x.closePath(); x.fillStyle=color; x.fill();
  }
  function line(points, color, width=1) {
    path(points); x.strokeStyle=color; x.lineWidth=width; x.stroke();
  }
  function rect(a,b,w,h,color) { x.fillStyle=color; x.fillRect(a,b,w,h); }
  function oval(a,b,w,h,color) {
    x.beginPath(); x.ellipse(a,b,w,h,0,0,Math.PI*2); x.fillStyle=color; x.fill();
  }
  function disk(a,b,r,color) { oval(a,b,r*circleFactor,r,color); }
  function linear(x1,y1,x2,y2,stops) {
    const g=x.createLinearGradient(x1,y1,x2,y2);
    stops.forEach(([p,c])=>g.addColorStop(p,c));
    return g;
  }
  function sky(stops) { return linear(0,0,0,H,stops); }
  function glow(a,b,r,color) {
    const g=x.createRadialGradient(a,b,0,a,b,r);
    for(const [p,c] of color)g.addColorStop(p,c);
    rect(a-r,b-r,r*2,r*2,g);
  }
  function roughSegment(a,b,jag,depth,out=[]) {
    if (!depth) { out.push(a); return out; }
    const mid=[mix(a[0],b[0],.5)+rand(1,-1)*jag*.22, mix(a[1],b[1],.5)+rand(1,-1)*jag];
    roughSegment(a,mid,jag*.58,depth-1,out);
    roughSegment(mid,b,jag*.58,depth-1,out);
    return out;
  }
  function rough(points,jag=14,depth=4) {
    const out=[];
    for(let i=1;i<points.length;i++) roughSegment(points[i-1],points[i],jag,depth,out);
    out.push(points.at(-1));return out;
  }
  function ridge(points, color, jag=16, depth=4) {
    const edge=rough(points,jag,depth);
    poly([...edge,[edge.at(-1)[0],H+2],[edge[0][0],H+2]],color);
    return edge;
  }
  return {x,W,H,rand,path,poly,line,rect,oval,disk,linear,sky,glow,rough,ridge};
}

function paintLandscape(canvas,c) {
  if(c.id==='ember')return paintEmberLandscape(canvas);
  const k=drawingKit(canvas,c.id==='echo'?407:c.id==='frost'?82:16);
  const {x,W,H,rand,poly,line,rect,disk,oval,linear,sky,glow,rough,ridge}=k;
  const night=c.sky==='aurora', storm=c.sky==='storm';
  const sunset=!night&&!storm;
  const yH=night?452:storm?432:481;
  function stars(amount,bottom) {
    for(let i=0;i<amount;i++) {
      const px=rand(W),py=rand(bottom),r=rand(1.7,.45);
      x.globalAlpha=rand(.96,.24)*(1-py/bottom);
      disk(px,py,r,'#fffada');
      if(r>1.55 && rand()<.28){
        line([[px-4,py],[px+4,py]],'#ffefdc',.67);
        line([[px,py-5],[px,py+5]],'#ffefdc',.76);
      }
    }
    x.globalAlpha=1;
  }
  function clouds(cx,cy,w,h,shade,underside,light) {
    const a=rand(.62,.28);
    let upper=rough([[0,.83],[.16,.52],[a-.13,.45],[a-.06,.1],[a,.16],[a+.08,.08],[a+.2,.45],[.8,.47],[.85,.7],[1,.94]],.12,3);
    const lower=rough([[1,.94],[.82,.95],[.6,1],[.3,.89],[0,.83]],.08,4);
    const actual=pts=>pts.map(([i,j])=>[cx+i*w,cy+(j-1)*h]);
    poly(actual([...upper,...lower]),linear(cx,cy-h,cx,cy,[[0,shade],[.74,shade],[1,underside]]));
    poly(actual([...lower,[.34,.83],[.67,.88],[.78,.81],[.85,.91]]),light);
    for(let i=0;i<11;i++){
      const left=rand(w*.9)+cx,top=rand(10,-6)+cy;
      const len=rand(w*.19,6);
      poly([[left,top],[left+len*.6,top-rand(3)],[left+len,top+rand(1.5)]],light);
    }
  }
  if(sunset) {
    rect(0,0,W,H,sky([[0,'#1c2a4d'],[.16,'#505580'],[.305,'#a16a87'],[.432,'#e48579'],[.54,'#ffb075'],[.66,'#ffcc91'],[1,'#846182']]));
    glow(1104,371,640,[[0,'#ffce87d6'],[.4,'#ff925670'],[1,'#ff5b3100']]);
    stars(198,288);
    // Warm undersides of thin, high strips of cloud.
    for(const [a,b,w,h] of [[-170,116,726,66],[398,93,371,17],[712,169,308,22],[935,113,378,23],[1190,170,790,95],[-110,276,743,57],[-190,308,539,16],[568,294,344,22],[1330,257,414,44]]) {
      clouds(a,b,w,h,'#52476986','#a260795c','#ff907467');
    }
    for(let i=0;i<66;i++){
      let a=rand(1650,-200),b=rand(380,153),l=rand(310,16);
      poly([[a,b],[a+l*.48,b-rand(4)],[a+l,b-2],[a+l*.37,b+rand(4)]],rand()>.42?'#ffc68d4d':'#7a507133');
    }
    glow(1127,363,254,[[0,'#fff7b2dc'],[.35,'#ffd978a6'],[1,'#ff985100']]);
    disk(1127,363,77,'#fff5b7');
    disk(1127,363,72,'#fffacb');
    for(let j=0;j<12;j++){
      const py=rand(437,342),px=rand(1130,852);
      poly([[px,py],[px+123,py-2],[px+rand(410,225),py-4],[px+233,py+rand(3)]],'#ffb66d8a');
    }
    for(let i=0;i<16;i++){
      const a=rand(W,0),b=rand(455,368);
      if(a>862&&a<1160)continue;
      clouds(a,b,rand(400,60),rand(27,8),'#bd627450','#db776078','#ffdd9470');
    }
  }
  if(night) {
    rect(0,0,W,H,sky([[0,'#08132f'],[.26,'#133454'],[.48,'#306080'],[.62,'#679ca7'],[.82,'#a2c6ca'],[1,'#0e203b']]));
    stars(705,436);
    glow(1110,237,392,[[0,'#3fd8c33e'],[1,'#1abcda00']]);
    // Translucent folded curtains of aurora.
    x.save();x.globalCompositeOperation='screen';
    for(let j=0;j<3;j++){
      const curve=a=>214+j*26 +Math.sin(a/205+j*.64)*73 +Math.sin(a/81+.8)*21 + 21*Math.cos(a/37+j*.14);
      for(let a=32;a<1632;a+=3) {
        const y=curve(a),h=rand(277,178), alpha=(Math.sin(a/101+j)+1.45)*.15;
        const color=j===2?'#689bcf':'#41ffbe';
        x.globalAlpha=alpha;
        const g=linear(a,y-h,a,y+10,[[0,color+'00'],[.52,color+'19'],[.91,color+'7d'],[.985,color+'4b'],[1,color+'00']]);
        poly([[a,y+10],[a+5,curve(a+4)+10],[a+95,y-h],[a+77,y-h]],g);
      }
    }
    x.restore();
    glow(1240,188,153,[[0,'#beefeec7'],[1,'#79d7ff00']]);
    disk(1240,188,46,'#eaf9e9');
    for(let i=0;i<14;i++){
      disk(rand(1260,1219),rand(211,162),rand(9,1),'#8fbdc532');
    }
    for(let i=0;i<12;i++){
      clouds(rand(1450,-280),rand(445,308),rand(460,245),rand(38,18),'#3752747b','#4f7f9989','#b3d4d849');
    }
  }
  if(storm) {
    rect(0,0,W,H,sky([[0,'#122743'],[.22,'#34596e'],[.44,'#779296'],[.52,'#dfad80'],[.6,'#ffd78d'],[.73,'#83a3a6'],[1,'#143444']]));
    glow(1185,395,415,[[0,'#ffca73d8'],[.57,'#ff965951'],[1,'#daa36900']]);
    disk(1184,399,58,'#ffeeb1');
    for(let j=0;j<7;j++){
      clouds(rand(720,-510),rand(340,180),rand(1030,590),rand(231,71),'#293f5d','#726875','#ffb4786e');
    }
    const shelf=rough([[-40,324],[92,332],[248,301],[380,311],[505,267],[680,274],[835,218],[1050,224],[1130,197],[1350,188],[1452,139],[1650,150]],21,4);
    poly([[-5,-2],[1610,-2],...shelf.reverse()],sky([[0,'#152438'],[.3,'#33465d'],[.5,'#566078']]));
    for(let j=0;j<7;j++)clouds(rand(1520,803),rand(393,238),rand(656,204),rand(43,18),'#545e71d0','#967477','#ffbe7b9b');
    for(let i=0;i<430;i++){
      const a=rand(890,-60),b=rand(374,266);
      line([[a,b],[a-90,b+rand(296,80)]],'#bdd3dd19',rand(2,.5));
    }
    const bolt=rough([[613,274],[587,321],[601,315],[558,362],[580,353],[526,452]],4,2);
    line(bolt,'#eaffff25',9);line(bolt,'#d7eaffcd',2);
  }

  // A peak is a sequence of hand-placed summits and saddles, carved into opposing
  // rock faces. Broken snow caps follow the actual ragged edge, not its bounding box.
  function mountain(points, base, colors, caps, jag=13, side=1) {
    const outline=rough(points,jag,4);
    const bottom=points.map(([a])=>[a,base]);
    poly([...outline,...bottom.reverse()],colors[0]);
    x.save(); x.clip();
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      const edge=outline.slice((i-1)*16,i*16+1);
      const sunlit=(a[1]>b[1])=== (side>0);
      const len=base-Math.min(a[1],b[1]);
      const lowX=a[0]+(b[0]-a[0])*rand(1.25,-.25)+side*rand(96,-112);
      const toe=[lowX,base+rand(43,-83)];
      if(sunlit)poly([...edge,...rough([toe,[a[0]+side*rand(130,-80),base+10],a],16,2)],colors[1]);
      const high=sunlit?colors[2]:colors[3];
      for(let j=0;j<edge.length-1;j++){
        const point=edge[j];
        const foot=[mix(point[0],toe[0],rand(1.28,.2))+rand(65,-46),point[1]+rand(.95,.12)*len];
        const notch=[mix(point[0],foot[0],.43)+rand(13,-28),mix(point[1],foot[1],.51)];
        poly([point,edge[Math.min(j+Math.floor(rand(9,2)),16)],notch,foot],rand()>.23?high:colors[4]);
      }
      if(!caps)continue;
      const snow=sunlit?caps[0]:caps[1];
      const limit=caps[2];
      for(let j=0;j<16;j++){
        const pt=edge[j], amount=(limit-pt[1]);
        if(amount<2)continue;
        const end=edge[Math.min(j+Math.floor(rand(6,2)),16)];
        const h=amount*rand(1.47,.15);
        const dir=side*(sunlit?-1:1);
        const kx=pt[0]+h*dir*rand(1.65,.05);
        const mid=[mix(pt[0],kx,.56)+rand(17,-13),pt[1]+h*.44];
        const tail=[kx,pt[1]+h];
        poly([pt,end,[mid[0]+rand(26,3)*dir,mid[1]*.98],tail,mid],snow);
        if(h>32){
          const qx=mid[0]+dir*rand(30,-29);
          poly([[qx,mid[1]],[qx+dir*6,mid[1]+4],[kx+dir*rand(34),tail[1]+rand(42,-3)]],caps[1]);
        }
      }
    }
    x.restore();
  }

  if(sunset){
    ridge([[-20,369],[200,397],[345,345],[420,379],[566,416],[625,402],[743,435],[892,386],[942,400],[1010,378],[1090,423],[1150,400],[1280,405],[1420,302],[1630,306]],
      sky([[.4,'#bc687477'],[.68,'#ed9682'],[.87,'#e59b8c']]),13);
    mountain([[-30,379],[110,326],[245,403],[388,377],[514,445],[592,431],[687,481],[750,447],[770,458],[876,405],[955,441],[990,425],[1053,451],[1095,434],[1160,455],[1368,335],[1620,367]],647,
      ['#b56979','#d37873','#f8a07f59','#724e765c','#82446938'],['#ffb889','#f69b87',453],12);
    mountain([[-30,374],[143,293],[205,329],[253,309],[323,359],[352,356],[442,420],[474,404],[531,431],[637,467],[727,505],[767,490],[853,517],[925,475],[1062,438],[1092,452],[1214,381],[1258,331],[1301,341],[1368,261],[1405,290],[1453,256],[1522,327],[1612,295]],722,
      ['#665579','#99637a','#dc79736b','#3e426a60','#45395955'],['#ffbc91','#b4859e',402],12,1);
    // The highest outcrop catches the last orange light.
    mountain([[845,585],[992,497],[1057,487],[1120,451],[1167,464],[1223,409],[1242,402],[1272,354],[1322,362],[1405,244],[1436,252],[1497,331],[1516,310],[1579,347],[1630,288]],712,
      ['#333956','#794f68','#f2876970','#202d5077','#32284165'],['#ffc49a','#9d7891',378],10);
    mountain([[-22,321],[51,366],[119,325],[188,383],[239,364],[347,448],[372,424],[433,431],[510,468],[536,496],[618,500],[748,584],[784,565],[883,595]],719,
      ['#393e61','#785272','#db7f7a5a','#202d5159','#20263f55'],['#ffc39e','#82738e',435],13,-1);
    rect(0,360,1600,320,linear(0,360,0,680,[[0,'#ee918000'],[.54,'#fb957539'],[.86,'#fc926476'],[1,'#ffcf8473']]));
    ridge([[-20,421],[100,405],[240,481],[380,489],[496,524],[655,539],[780,582],[889,595],[1000,571],[1120,508],[1207,477],[1264,474],[1509,383],[1610,425]],
      sky([[.58,'#393754'],[.84,'#965f73'],[1,'#d87c75']]),12);
    // Valley floor, switchbacks on the water, and the distant post road.
    for(let i=0;i<25;i++){
      const a=rand(1100,240),b=rand(685,523);
      oval(a,b,rand(218,57),rand(4,1),'#ffc49223');
    }
    poly([[862,572],[925,593],[890,605],[1009,633],[805,660],[956,703],[795,732],[523,744],[827,710],[677,659],[957,633],[867,605],[913,593]],'#f99778');
    line([[865,574],[919,593],[878,605],[984,633],[741,660],[888,703],[651,744]],'#ffe0a6',2);
    ridge([[-20,410],[91,413],[157,462],[299,472],[418,534],[540,554],[610,596],[733,630],[607,664],[695,689],[816,752]],'#353450',11);
    ridge([[898,733],[1070,626],[1153,614],[1210,559],[1397,524],[1468,465],[1608,436]],'#302f49',12);
  } else {
    ridge([[-20,341],[81,317],[162,326],[210,387],[298,338],[350,371],[510,388],[582,421],[764,427],[930,411],[1107,431],[1284,367],[1372,322],[1447,353],[1528,327],[1610,338]],night?'#42708a':'#896f74',16);
    mountain([[-20,309],[95,283],[180,335],[214,313],[254,360],[297,334],[378,394],[413,392],[491,407],[549,445],[660,448],[759,472],[936,446],[996,469],[1180,439],[1282,382],[1308,386],[1400,299],[1435,354],[1507,335],[1620,268]],590,
      night?['#243f61','#456886','#6796ac7d','#0b254a77','#23465c55']:['#485368','#907368','#f89a7060','#182c4777','#43395555'],
      night?['#a8d7e2','#678caa',370]:null,12,-1);
    ridge([[-20,330],[105,354],[223,386],[250,421],[330,424],[468,450],[518,452],[680,483],[870,488],[961,476],[1110,464],[1315,399],[1405,380],[1522,387],[1610,330]],night?'#152b4c':'#24394a',12);
    rect(0,yH,W,H-yH,linear(0,yH,0,H,night?[[0,'#396481'],[.48,'#1b4360'],[1,'#101d34']]:[[0,'#c49a7b'],[.31,'#598290'],[1,'#1b384f']]));
    for(let i=0;i<915;i++){
      const px=rand(1600),py=rand(H,yH),len=rand(96,6);
      const reflection=Math.abs(px-(night?1230:1170))<rand(200);
      rect(px,py,len,rand(2.6,.6),reflection?(night?'#b7fff960':'#fff4ad91'):(rand()>.46?'#95c5cb23':'#051e392e'));
    }
    for(let i=0;i<9;i++){
      const a=rand(W),b=rand(H-50,yH+30);
      if(night)poly([[a,b],[a+41,b-7],[a+102,b-4],[a+134,b],[a+43,b+5]],'#6fa2b7');
      else line([[a,b],[a+10,b-2],[a+34,b+1],[a+87,b+1]],'#d2eddf7a',2);
    }
    if(!night) {
      // A tug and its wake.
      for(let i=0;i<3;i++){
        const a=[310,610,1080][i],b=[525,611,510][i];
        poly([[a,b],[a+72,b],[a+61,b+11],[a+8,b+10]],'#233448');
        rect(a+10,b-14,21,15,'#2b3c4b');rect(a+16,b-30,4,19,'#2c3b4e');
        rect(a+17,b-10,9,3,'#ffde87');line([[a,b+8],[a-75,b+13],[a-19,b+12]],'#e5d6b3',1.4);
      }
    }
    ridge([[-20,439],[13,427],[135,456],[212,517],[386,542],[476,617],[590,639],[651,749]],night?'#142d44':'#1c3947',10);
    ridge([[1003,730],[1153,633],[1183,567],[1280,534],[1359,499],[1451,492],[1610,402]],night?'#182d48':'#203646',9);
  }
  function fir(px,py,h,color) {
    const lean=rand(.073,-.073)*h,w=rand(.12,.225)*h;
    let pts=[[px+lean,py-h]];
    for(let side of [-1,1]){
      const arm=[];
      for(let i=1;i<8;i++){
        const a=i/8, b=(i-.75)/8;
        arm.push([px+lean*(1-a)+side*a*w*rand(1.4,.74),py-h*(1-a)]);
        arm.push([px+lean*(1-a)+side*b*w*.35,py-h*(1-b)]);
      }
      arm.push([px+w*side*.17,py+3]);
      pts.push(...(side<0?arm:arm.reverse()));
    }
    poly(pts,color);
  }
  function treeline(pts,color,h) {
    const edge=ridge(pts,color,9,4);
    for(let i=1;i<edge.length;i++){
      const [ax,ay]=edge[i-1],[bx,by]=edge[i];
      for(let a=0;a<Math.max(1,(bx-ax)/(h*.14));a++){
        const f=rand();fir(mix(ax,bx,f),mix(ay,by,f)+4,rand(h,h*.25),color);
      }
    }
  }
  function town(px,py,w,h,count) {
    for(let i=0;i<count;i++){
      const a=px+rand(w),b=py+rand(h)+Math.sin(a*.025)*h*.18;
      const color=rand()>.38?'#ffc184':'#ff995d';
      rect(a,b,rand(4,1),rand(2.2,1.1),color);
      if(i%8===0)glow(a,b,10,[[0,'#ff8b405c'],[1,'#ff622a00']]);
    }
  }
  function mast(px,py,h) {
    const top=py-h;
    line([[px-14,py],[px,top],[px+14,py]],'#171f36',4);
    line([[px,top-23],[px,py]],'#141c30',2.4);
    for(let j=0;j<7;j++){
      const y=top+j*h/7;
      line([[px-j*1.95,y],[px+(j+1)*1.95,y+h/7],[px-(j+1)*1.95,y+h/7],[px+j*1.95,y]],'#141e35',1.7);
    }
    for(const m of [14,27])rect(px-10,top+m,20,3,'#151c32');
    line([[px-57,py+4],[px,top+24],[px+56,py+4]],'#182034',1);
    glow(px,top-22,20,[[0,'#ff5b21'],[.2,'#ff5d3766'],[1,'#fe431000']]);
    disk(px,top-22,3.8,'#ff754a');disk(px,top-22,1.65,'#fff2cd');
    rect(px+11,py-12,31,16,'#141c30');rect(px+13,py-8,8,3,'#ffad67');
  }
  if(sunset){
    town(686,602,153,18,40); town(982,589,127,23,21);
    town(780,630,166,43,35);town(920,675,136,18,33);
    treeline([[-20,514],[99,493],[215,543],[303,566],[471,625],[575,629],[732,706],[834,796]],'#21283e',22);
    treeline([[762,806],[941,700],[1031,679],[1182,611],[1312,590],[1417,521],[1532,493],[1620,481]],'#1b2338',25);
    mast(1288,593,100);
    treeline([[-20,555],[65,576],[163,590],[278,629],[337,678],[482,703],[565,754],[595,795]],'#101b2d',57);
    treeline([[983,803],[1161,729],[1270,705],[1430,599],[1491,603],[1610,529]],'#0e1728',62);
    for(const a of [27,64,140,246,1517,1555,1590])fir(a,720,rand(215,138),'#0c1526');
  } else {
    town(62,481,191,28,40);town(1320,509,223,20,41);
    const a=1300,b=563;
    poly([[a-21,b],[a-11,b-91],[a+11,b-91],[a+21,b]],night?'#c5dae0':'#c6af8a');
    poly([[a-21,b],[a-11,b-91],[a+1,b-91],[a+3,b]],'#34445b');
    poly([[a-16,b-41],[a-14,b-64],[a+14,b-64],[a+16,b-41]],'#a45147');
    rect(a-20,b-94,40,7,'#121e38');rect(a-12,b-114,24,21,'#101d31');
    rect(a-8,b-111,16,15,night?'#aefff5':'#ffd491');
    poly([[a-21,b-115],[a,b-130],[a+21,b-115]],'#152133');
    glow(a,b-103,62,[[0,night?'#9bffffc9':'#ffae79e6'],[1,'#a4fcff00']]);
    poly([[a-4,b-101],[a-351,b-150],[a-344,b-83]],linear(a-362,b,a,b,[[0,'#ccfff600'],[1,'#dcfff660']]));
    ridge([[900,799],[1050,652],[1182,630],[1223,576],[1308,544],[1395,572],[1620,512]],'#0e1e32',8);
    if(night)treeline([[-20,512],[75,504],[162,569],[255,582],[373,649],[513,700],[622,791]],'#0b1c32',42);
    else {
      for(const q of [83,144,236]){
        const v=488+q*.16;
        line([[q,v+77],[q,v-54],[q+71,v-17],[q-40,v-17],[q,v-54]],'#0f2135',5);
        line([[q+67,v-17],[q+67,v+23]],'#122134',1.4);
        rect(q-12,v-26,24,18,'#122134');rect(q+61,v+18,12,6,'#111f31');
      }
      ridge([[-20,523],[280,585],[399,675],[640,794]],'#0f1f30',10);
    }
  }
  // Restrained paper grain, applied to this static plate only.
  x.save();
  x.globalCompositeOperation='overlay';
  const paper=document.createElement('canvas');
  paper.width=paper.height=150;
  const ctx=paper.getContext('2d');
  const pixels=ctx.createImageData(150,150);
  for(let i=0;i<pixels.data.length;i+=4){
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=rand(255);
    pixels.data[i+3]=rand(29,6);
  }
  ctx.putImageData(pixels,0,0);
  rect(0,0,W,H,x.createPattern(paper,'repeat'));
  x.restore();
  rect(0,0,W,H,linear(0,0,840,382,[[0,'#0b1429dc'],[.32,'#11193471'],[.86,'#11173500']]));
  rect(0,0,W,H,sky([[0,'#090e201c'],[.22,'#070d1d00'],[.7,'#0a111f00'],[1,'#090f1fbe']]));
}

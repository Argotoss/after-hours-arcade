/* A hand-charted coast. Relief, buildings, water and ink are drawn locally. */
const Atlas = (() => {
  'use strict';
  const {towns,roads,random,road}=Caravan;
  const W=1000,H=750, ink='#4c402e', sand='#f6d991', blue='#337a84';
  const TAU=Math.PI*2;
  let c,rnd,terrain,overlay;
  const between=(a,b)=>a+(b-a)*rnd();
  const pick=a=>a[Math.floor(rnd()*a.length)];
  function place(x,y,sx=1,sy=sx,angle=0) {c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)}
  function paint(f,s,w=1,p) {
    if(f) { c.fillStyle=f; p ? c.fill(p) : c.fill() }
    if(s) { c.strokeStyle=s;c.lineWidth=w;p ? c.stroke(p) : c.stroke() }
  }
  function poly(a,f,s,w) {
    c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if(f)c.closePath();paint(f,s,w);
  }
  function path(d,f,s,w){paint(f,s,w,new Path2D(d))}
  function line(x,y,a,b,s=ink,w=1) {poly([x,y,a,b],null,s,w)}
  function oval(x,y,rx,ry,f,s,w,rot=0) {c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);paint(f,s,w)}
  function arc(x,y,r,start,end,s,w){c.beginPath();c.arc(x,y,r,start,end);paint(null,s,w)}
  function wash(x,y,w,h,tone) {
    place(x,y,w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,tone); g.addColorStop(1,tone.slice(0,7)+'00');
    oval(0,0,1,1,g);c.restore();
  }
  function letter(text,x,y,size,spacing,color,angle=0,italic=false,bend=0) {
    place(x,y,1,1,angle); c.font=(italic?'italic ':'')+size+'px Georgia, serif';
    c.textAlign='center'; c.textBaseline='middle';
    let pos=-([...text].reduce((n,t)=>n+c.measureText(t).width+spacing,0)-spacing)/2;
    for(const char of text) {
      const w=c.measureText(char).width;
      const a=pos+w/2;
      place(a,bend*a*a,1,1,Math.atan(bend*2*a));
      c.fillStyle=color;c.fillText(char,0,0);c.restore();
      pos+=w+spacing;
    }
    c.restore();
  }
  function jagged(points,amp) {
    const p = new Path2D();
    p.moveTo(...points[0]);
    function edge(x,y,u,v,a) {
      const d=Math.hypot(u-x,v-y);
      if(d<5 || a<.55){p.lineTo(u,v);return}
      const q=between(-a,a)/d;
      const mx=(x+u)/2+(y-v)*q, my=(y+v)/2+(u-x)*q;
      edge(x,y,mx,my,a*.57);edge(mx,my,u,v,a*.57);
    }
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i-1],[u,v]=points[i];
      edge(x,y,u,v,Math.min(amp,Math.hypot(x-u,y-v)*.28));
    }
    return p;
  }
  function coast() {
    const p=jagged([
      [250,-40],[259,22],[232,53],[279,82],[306,107],[271,138],[218,130],[201,166],[234,196],[268,188],
      [267,226],[211,246],[180,224],[151,248],[134,287],[170,301],[191,275],[210,297],[199,332],
      [143,357],[169,408],[202,403],[216,429],[191,459],[232,476],[268,470],[303,510],[326,543],
      [366,559],[407,547],[427,587],[459,579],[494,601],[535,574],[561,586],[587,630],[651,652],
      [666,620],[710,626],[757,592],[797,616],[849,611],[893,649],[926,644],[955,606],[995,602],[1040,616],
      [1040,-40],[250,-40]
    ],11);
    for(const [x,y,w,h] of [[169,165,18,28],[135,201,10,14],[106,277,18,14],[89,301,7,10],
      [136,420,9,16],[245,521,24,16],[291,548,11,7],[350,609,20,12],[451,637,34,11],[489,660,12,8],
      [570,677,15,12],[699,690,23,10],[957,691,56,28],[904,720,18,11],[990,654,14,9]]) {
      const island=[];
      for(let i=0;i<12;i++){
        const a=i/12*TAU,r=between(.65,1.3);
        island.push([x+w*r*Math.cos(a),y+h*r*Math.sin(a)]);
      }
      island.push(island[0]);p.addPath(jagged(island,5));
    }
    return p;
  }
  function ocean(coastline) {
    c.fillStyle='#44848c'; c.fillRect(0,0,W,H);
    wash(195,350,380,480,'#86b6a5bd');wash(35,580,320,350,'#1d5b70ad');
    wash(793,740,410,266,'#275e72ad');
    for(let i=0;i<2400;i++){
      const x=between(0,W),y=between(0,H);
      if(x>310&&y<505)continue;
      const r=between(4,23);
      oval(x,y,r,r*.18,pick(['#f8f2bf0d','#163f5214','#63856517']));
    }
    for(const [w,color] of [[96,'#75b7aa33'],[71,'#8dc6b235'],[52,'#bbd8ac49'],[32,'#d4dbaf7a'],
      [16,'#f1e4b585'],[9,'#e1ead4'],[6,'#7c9782']])paint(null,color,w,coastline);
    for(const w of [22,43,65]) paint(null,'#f8f1bc72',w*.018+0.25,coastlineOffset(coastline,w));
    for(let i=0;i<1800;i++){
      const x=between(0,W),y=between(0,H);
      if(x>310&&y<500) continue;
      const n=between(2,10);
      poly([x-n,y+1,x-n*.3,y,x+n*.25,y+.8,x+n,y-.5],null,pick(['#cce8cd8e','#367785ac','#efefc882']),between(.5,1.2));
    }
    // Compass courses engraved beneath the land.
    for(let i=0;i<32;i++) {
      const a=TAU*i/32;
      line(104,105,104+1120*Math.cos(a),105+1120*Math.sin(a),'#163f4b39',.85);
    }
  }
  function coastLineMatrix(dx,dy) {return new DOMMatrix([1,0,0,1,dx,dy])}
  function coastlineOffset(p,w) {
    const r=new Path2D();r.addPath(p,coastLineMatrix(-w*.42,w*.34));return r;
  }
  function meadow(p,season) {
    place(0,5);paint('#785f3c','#4f5037',2,p);c.restore();
    paint('#ead098',ink,2,p);
    c.save();c.clip(p);
    for(const [x,y,w,h,color] of [
      [356,120,351,295,'#90a46cfa'],[710,75,260,270,'#b0b575ee'],[460,332,320,260,'#dae092ab'],
      [283,366,125,170,'#b3b86df3'],[699,396,158,260,'#da9a56bd'],[912,235,243,263,'#eca559d0'],
      [367,550,324,176,'#d4b155be'],[925,510,192,178,'#efc37cbd'],[582,557,183,83,'#a4a965cd'],
      [580,32,220,120,'#779574ab'],[190,249,90,120,'#8caa68db']
    ]) wash(x,y,w,h,color);
    if(season===1)wash(501,381,670,530,'#f9b95145');
    if(season===2)wash(489,268,685,631,'#cd693557');
    if(season===3){wash(425,93,730,522,'#f3f5e1c4');wash(700,300,460,440,'#f3f5e16b')}
    for(let i=0;i<3100;i++){
      const x=rnd()*W,y=rnd()*H,w=between(3,55),h=between(2,w*.55);
      oval(x,y,w,h,pick(['#fcf5b419','#71451d0b','#8c814111','#ffffdd13']),null,0,between(-.4,.4));
    }
    for(let x=0;x<1040;x+=62.5)line(x,0,x,H,'#75563321',.65);
    for(let y=0;y<780;y+=62.5)line(0,y,W,y,'#75563321',.65);
    paint(null,'#fff0b884',14,p);paint(null,'#a27e437d',5,p);paint(null,'#634934',1.8,p);
    return ()=>c.restore();
  }
  function river(points,width) {
    const p=jagged(points,5);
    for(const [w,col] of [[width+14,'#678e613c'],[width+5,'#f1e1a9'],[width+2,'#536b5f'],[width,'#70a7a5']])paint(null,col,w,p);
    place(1,0);paint(null,'#c7e1c4',width*.29,p);c.restore();
  }
  function peak(x,y,w,h,snow=true) {
    place(x,y,w/60,h/60);
    oval(2,0,36,6,'#6e59372c');
    const crest=between(-10,9);
    poly([-35,1,-29,-6,-22,-13,-19,-25,-14,-30,crest,-60,crest+6,-48,11,-39,18,-24,24,-19,29,-8,37,2,12,-2,7,1,-5,-3,-12,0,-18,-3,-24,1],'#c5a36d','#615139',1.25);
    poly([crest,-59,crest+6,-48,11,-39,18,-24,24,-19,29,-8,36,1,22,-3,14,-11,8,-9,6,-17,-3,-12,3,-30,-3,-27,crest+3,-44],'#796f56');
    poly([crest,-58,crest+2,-43,-8,-27,-12,-15,-19,-11,-30,-3,-21,-19,-14,-29],'#eed4a1');
    for(let j=1;j<=7;j++){
      const t=j/8;
      const u=crest+(28-crest)*t,v=-58+53*t;
      poly([u,v,u+2,v+5,u+6,v+11],null,'#463e32a6',1);
      poly([-19+t*15,-4-t*31,-15+t*16,-12-t*33],null,'#795d3c8a',.9);
    }
    if(snow) {
      poly([crest,-60,crest+6,-48,11,-39,15,-30,7,-39,6,-32,0,-40,-6,-34,-8,-38,-14,-30], '#faedcf','#6f654b',.7);
      poly([crest,-58,crest+5,-47,9,-40,6,-42,6,-37,crest+1,-46],'#a2b3aa');
    }
    c.restore();
  }
  function ridge(x,y,u,v,count,hi,snow=true) {
    const hills=[];
    for(let j=0;j<count;j++){
      const t=(j+rnd())/count;
      const h=between(hi*.46,hi)*(1-Math.abs(t-.5)*.4);
      hills.push([x+(u-x)*t+between(-12,12),y+(v-y)*t+between(-20,17),h*between(.95,1.55),h,snow&&h>hi*.61]);
    }
    hills.sort((a,b)=>a[1]-b[1]).forEach(h=>peak(...h));
  }
  function tree(x,y,h,type) {
    place(x,y,h/19);
    oval(1,.5,6,2,'#51492959');
    line(0,1,0,-8,'#5b4028',1.8);
    const [base,dark,light]=type===1?['#71964c','#3e573a','#b5bc64']:type===2?['#b56931','#743f29','#e8a653']:
      type===3?['#89a59a','#3e6457','#e7efcf']:['#47735a','#284d43','#84a659'];
    if(type===1||type===2) {
      path('M0 -3C-6 -2 -10 -8 -7 -12Q-8 -16 -4 -16Q-2 -22 3 -18Q9 -18 7 -12C11 -6 5 -3 0 -3Z',base,dark,1.1);
      path('M-6 -8Q-9 -13 -3 -15Q1 -20 4 -16L1 -14 2 -12 -3 -12Z',light);
      path('M-3 -5L0 -3 5 -6M0 -3L1 -9',null,dark,1);
    } else {
      path('M-7 -3L-3 -9 -5 -8 -2 -13 -3 -13 0 -21 3 -13 2 -13 5 -8 3 -9 7 -3Q0 -1 -7 -3Z',base,dark,1.1);
      path('M-6 -4L-2 -9 -4 -9 -1 -14 -2 -14 0 -19 0 -11 1 -11 -1 -7 0 -7 -2 -4Z',light);
      path('M5 -4L1 -7M3 -9L1 -10',null,dark,.8);
    }
    c.restore();
  }
  function grove(x,y,rx,ry,n,type,season) {
    const trees=[];
    for(let i=0;i<n;i++) {
      const a=rnd()*TAU,r=Math.sqrt(rnd());
      trees.push([x+rx*r*Math.cos(a),y+ry*r*Math.sin(a),between(10,23),
        season===2&&rnd()<.63 ? 2 : season===3 ? 3 : (type===1&&rnd()<.25 ? 0 : type)]);
    }
    wash(x,y,rx*1.5,ry*1.5,'#4e703078');
    trees.sort((a,b)=>a[1]-b[1]).forEach(p=>tree(...p));
  }
  function fields(x,y,rows,cols,angle,green=false) {
    place(x,y,1,1,angle);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      place(i*29+(j%2)*6,j*15);
      const color=pick(green?['#838f47','#9fa35e','#819550']:['#c9933d','#cbab51','#dabc65','#a2a360']);
      poly([0,0,26,0,30,12,4,12],color,'#9b7940',.7);
      for(let k=3;k<27;k+=4)line(k,1,k+3,11,'#ffec9f99',.9);
      line(2,6,28,6,'#674b2e44',.8);c.restore();
    }
    c.restore();
  }
  function palm(x,y,h) {
    place(x,y,h/32);
    oval(2,1,7,1.5,'#87633c55');
    path('M-1 0Q-5 -14 0 -23Q-1 -9 2 0Z','#a6743a',ink,1);
    for(const k of [-1,1]) {
      place(0,-22,k,1);
      path('M0 0Q4 -14 14 -6Q9 -8 6 -4L5 -6Z','#658346',ink,.8);
      path('M0 0Q9 -9 16 3Q10 0 7 0L6 -2Z','#9a9f48',ink,.8);
      path('M0 0Q10 -4 10 10Q8 7 5 6L5 3Z','#587643',ink,.8);c.restore();
    }
    c.restore();
  }
  function dunes() {
    for(let i=0;i<69;i++){
      const x=between(688,1040),y=between(30,610);
      if(x<797&&y<341)continue;
      place(x,y,between(.5,1.7),between(.5,1.4));
      path('M-24 6Q-10 5 2 -5Q8 0 32 7Q5 3 -7 7Z','#f1cb83');
      path('M2 -5Q10 1 32 7Q14 5 -3 4Q4 0 2 -5Z','#b9783c93');
      path('M-24 6Q-10 5 2 -5Q8 0 32 7',null,'#9c652ca1',.9);
      c.restore();
    }
  }
  function drawLand(season) {
    const p=coast();ocean(p);const finish=meadow(p,season);
    for(let i=0;i<1400;i++){
      const x=between(0,W),y=between(0,H),size=between(1,4);
      poly([x,y,x-size*.5,y-size,x,y,x+size*.7,y-size*.5],null,'#705a2b52',.8);
    }
    dunes();
    river([[481,55],[467,118],[523,172],[495,223],[505,266],[489,291],[507,355],[478,400],[436,421],[443,451],[416,500],[438,537],[417,600]],8);
    river([[493,294],[550,237],[615,227],[663,184],[712,169],[756,112],[763,32]],4.5);
    river([[460,407],[373,413],[341,391],[287,422],[260,413],[225,430],[193,427]],4.5);
    river([[663,372],[683,407],[656,456],[672,508],[720,542],[690,637]],6.5);
    for(const args of [[234,292,2,3,-.17,true],[267,394,3,3,.12,true],[356,447,3,3,.18],[475,484,4,4,.13],
      [590,347,2,3,-.19],[512,163,2,2,.02,true],[646,178,2,3,-.25,true],[717,548,3,2,-.12]])fields(...args);
    ridge(270,20,510,65,21,79);ridge(333,66,535,113,15,65);
    ridge(637,48,814,117,16,76);ridge(204,238,270,258,8,36,false);
    ridge(315,271,441,318,13,51,false);
    ridge(560,436,648,405,8,40,false);ridge(841,457,1020,423,13,57,false);
    ridge(896,538,988,561,8,40,false);
    for(const a of [[263,107,48,28,22,0],[430,150,37,26,25,0],[581,63,45,21,29,0],[699,121,39,22,25,0],
      [742,201,34,25,26,1],[434,246,47,45,38,0],[315,242,30,23,20,1],[357,323,58,16,29,1],[189,310,30,16,14,1],
      [378,384,46,22,30,1],[249,461,51,25,22,1],[532,440,14,33,23,0],[623,579,47,29,27,1],[499,570,21,12,13,1],
      [692,372,45,27,27,1],[638,294,39,28,20,1],[334,534,28,17,14,1],[864,602,57,15,21,1]])grove(...a,season);
    for(const [x,y] of [[789,226],[808,253],[840,240],[918,296],[924,310],[854,374],[793,404],[922,470],
      [951,544],[699,491],[695,540],[727,527],[844,542],[864,559],[630,452],[614,451],[821,123]])palm(x,y,between(21,39));
    letter('THE IVORY PEAKS',464,47,13,4,'#463e2bd9',.14,true,-.00075);
    letter('SUNFALL',883,130,16,5.4,'#925626cd',.27,true,.0014);
    letter('SANDS',891,160,14,5,'#935226cd',.27,true,.0014);
    letter('Elderwood',385,236,14,2,'#35442abb',.21,true);
    letter('Vale of Kings',931,399,13,2,'#713e21d4',-.16,true);
    finish();
    oceanDetails();
  }
  function compass(x,y,s) {
    place(x,y,s);
    const gold='#e6b665',paper='#f7e6ac', edge='#333e36';
    for(const [r,color,w] of [[68,paper,1],[64,edge,2],[60,gold,5],[57,edge,1],[49,paper,1],[34,edge,1]]) {
      arc(0,0,r,0,TAU,color,w);
    }
    for(let i=0;i<64;i++){
      place(0,0,1,1,TAU*i/64);
      line(0,-64,0,i%4===0?-54:-58,i%2===0?edge:paper,i%4===0?1.8:1);
      c.restore();
    }
    for(const [n,r,w,a] of [[8,49,6,Math.PI/8],[4,64,7,Math.PI/4],[4,79,11,0]]) {
      for(let i=0;i<n;i++) {
        place(0,0,1,1,a+TAU*i/n);
        poly([0,-r,-w,-12,0,0],i===0&&a===0?'#ab4228':paper,edge,1.3);
        poly([0,-r,w,-12,0,0],i===0&&a===0?'#e59253':'#825835',edge,1.3);
        c.restore();
      }
    }
    oval(0,0,13,13,gold,edge,2);oval(0,0,8,8,edge,paper,1);oval(0,0,3.8,3.8,gold);
    letter('N',0,-93,19,0,paper);
    for(const [t,u,v] of [['E',90,1],['S',0,94],['W',-92,1]]) letter(t,u,v,15,0,paper);
    c.restore();
  }
  function ship(x,y,s,other=false) {
    place(x,y,other?-s:s,s);
    for(let i=0;i<28;i++) {
      const px=between(-64,49),py=between(0,12);
      line(px,py,px+between(3,18),py,pick(['#d0ebd9','#c7ddb88a','#183f4eab']),between(.7,1.7));
    }
    oval(0,1,42,5,'#204e5a80');
    line(-5,-19,-5,-80,ink,2.1);line(20,-12,20,-61,ink,1.8);
    line(-33,-9,-33,-48,ink,1.8);line(35,-16,56,-31,ink,1.8);
    for(const a of [[-43,-19,-5,-73],[-5,-71,47,-21],[-5,-70,-21,-14],[20,-55,50,-23],[-33,-45,-5,-13],[20,-52,11,-14]])line(...a,ink,.9);
    path('M-44 -23L-31 -21 -26 -15 20 -14 28 -19 44 -21 35 -7 25 0 -29 0 -41 -10Z','#9e5e31',ink,1.8);
    path('M-40 -12Q-12 -4 39 -14L32 -3Q8 3 -30 0Z','#5b3e29',ink);
    path('M-42 -16Q-8 -7 40 -17M-37 -8Q-4 -1 36 -10',null,'#f1c474',1.8);
    for(let i=-29;i<30;i+=8)oval(i,-9+.002*i*i,1.5,1.5,'#2c2823');
    for(const [dx,dy,w,h] of [[-34,-40,14,16],[20,-50,21,28],[-6,-49,36,29],[-6,-69,25,17]]){
      place(dx,dy,w/32,h/28);
      path('M-16 -2Q-22 12 -14 26Q-1 22 17 27Q11 12 16 0Z','#f4e8bd',ink,1.35);
      path('M-14 -1Q-18 17 -13 25L-5 24Q-12 15 -7 -1ZM13 0Q9 17 16 26L11 24Q5 10 10 -1Z','#d4b87b');
      line(-19,-3,19,0,ink,1.55);
      if(dx===-6&&dy===-49)path('M0 2L3 10 10 13 3 16 0 23 -3 16 -11 13 -3 10Z','#af442e');
      c.restore();
    }
    path('M-5 -80Q-17 -86 -31 -79L-24 -75 -31 -71Q-19 -76 -5 -72Z','#b3472e',ink,1);
    path('M20 -62L37 -58 20 -55Z','#dcac55',ink,.8);
    path('M31 -47Q45 -41 49 -29L32 -26Z','#eee4b6',ink,1.1);
    c.restore();
  }
  function gulls(x,y,s) {
    place(x,y,s);
    for(const [u,v,q] of [[0,0,1],[-13,11,.72],[18,7,.6]]) {
      place(u,v,q);path('M-9 -4Q-2 -5 0 0Q3 -7 9 -5',null,'#234a4d',1.5);c.restore();
    }
    c.restore();
  }
  function serpent(x,y,s) {
    place(x,y,s);
    for(let i=0;i<2;i++) {
      place(i*36,0);
      path('M-18 0Q-5 -38 17 0L7 1Q-1 -14 -11 0Z','#427663','#264d48',1.6);
      path('M-13 0Q-4 -26 12 0',null,'#c9bb72',2.4);
      for(let j=0;j<4;j++)line(6*j-10,-9-(2-Math.abs(j-2))*3,6*j-9,-14-(2-Math.abs(j-2))*3,'#234d45',1.5);
      c.restore();
    }
    path('M-21 0Q-26 -21 -37 -24L-48 -25 -57 -32 -44 -33 -48 -45 -36 -38 -28 -44 -27 -36 -17 -38 -20 -30Q-8 -18 -14 0Z','#4a7f69','#233e38',1.7);
    path('M-21 0Q-28 -27 -41 -24L-48 -27Q-20 -33 -17 0Z','#d1b86d');
    oval(-38,-33,3,3,'#e6bb57',ink,1);oval(-38,-33,1.2,1.2,ink);
    path('M-58 -30L-48 -27 -40 -28M-30 -30L-23 -29M-27 -25L-21 -23',null,ink,1.4);
    path('M54 1Q65 -3 65 -14L59 -22Q66 -23 71 -17Q75 -25 83 -25L74 -12Q73 0 64 1Z','#538e75','#253d38',1.5);
    for(let j=0;j<19;j++){let u=between(-28,71),v=between(0,4);line(u,v,u+between(3,17),v,'#c6daae',1.1)}
    c.restore();
  }
  function oceanDetails() {
    compass(104,104,.82);
    ship(85,377,.85);gulls(45,268,.86);gulls(121,324,.82);
    ship(594,719,.65,true);ship(883,692,.45);gulls(789,670,.66);
    letter('T H E',149,524,14,3.2,'#f3edc8',-.23,true);
    letter('Gilded Sea',161,550,33,3.3,'#fff0c9',-.23,true,.0009);
    path('M74 591Q130 560 171 568T247 556M102 592Q137 577 180 577',null,'#f6df995e',1.2);
    serpent(280,678,.94);
    gulls(187,489,.72);gulls(382,625,.73);
  }
  function texture() {
    const {width:w,height:h}=c.canvas;
    const pixels=c.getImageData(0,0,w,h),a=pixels.data;
    const coarse=new Float32Array(126*95);
    for(let i=0;i<coarse.length;i++)coarse[i]=between(-8,8);
    for(let y=0,i=0;y<h;y++) {
      const v=y/h*93,j=Math.floor(v),b=v-j;
      for(let x=0;x<w;x++,i+=4) {
        const u=x/w*124,k=Math.floor(u),t=u-k,index=j*126+k;
        const dust=(coarse[index]*(1-t)+coarse[index+1]*t)*(1-b)+(coarse[index+126]*(1-t)+coarse[index+127]*t)*b;
        const noise=(rnd()+rnd()-1)*23+dust;
        a[i]+=noise; a[i+1]+=noise; a[i+2]+=noise;
      }
    }
    c.putImageData(pixels,0,0);
  }
  // Towers and market districts use the same roof lines as their local walls.
  const cream='#f9e3ac',white='#ffedc4';
  function banner(x,y,color,flip=1,s=1) {
    place(x,y,flip*s,s);
    line(0,0,0,-23,ink,1.5);
    path('M0 -22Q10 -26 21 -20L15 -15 21 -10Q10 -15 0 -11Z',color,ink,1.2);
    path('M4 -21L8 -18 4 -14Z','#ffe7a2');
    oval(0,-23,1.8,1.8,'#eaca7a',ink,.75);c.restore();
  }
  function house(x,y,w,h,roof,kind='gable',wall=cream,shadow='#b38457') {
    place(x,y);
    const a=w/2;
    poly([-a,0,-a,-h,a,-h,a,0],wall,ink,1.4);
    poly([a*.28,-1,a*.28,-h,a,-h,a,-1],shadow);
    line(-a+1,-h+2,a-1,-h+2,'#6e472b84',1.4);
    const v=-h;
    if(kind==='dome') {
      path('M'+(-a-1)+' '+v+'Q'+(-a-3)+' '+(v-a*.74)+' 0 '+(v-a*1.6)+'Q'+(a+3)+' '+(v-a*.74)+' '+(a+1)+' '+v+'Z',roof,ink,1.3);
      path('M'+(-a+2)+' '+(v-2)+' Q'+(-a+2)+' '+(v-a*.8)+' 0 '+(v-a*1.35)+' Q'+(-a*.4)+' '+(v-a*.5)+' '+(-a*.4)+' '+(v-2)+'Z','#ffe3aa83');
      line(0,v-a*1.58,0,v-a*1.97,ink,1.3);
      oval(0,v-a*2,1.6,1.6,'#ebc469',ink,.8);
    } else if(kind==='tower') {
      poly([-a-1,v,-a-2,v-6,-a+1,v-6,-a+1,v-3,-1.5,v-3,-1.5,v-6,1.5,v-6,1.5,v-3,a-1,v-3,a-1,v-6,a+2,v-6,a+1,v],wall,ink,1.3);
    } else if(kind==='flat') {
      poly([-a-1,v,-a-1,v-3,a+1,v-3,a+1,v],roof,ink,1.3);
    } else {
      const tip=kind==='spire'?w*1.5:w*.58;
      poly([-a-2,v+1,0,v-tip,a+2,v+1],roof,ink,1.5);
      poly([0,v-tip+1,a+1,v,.15*a,v],'#391f1f66');
      line(-a,v-1,0,v-tip+1,'#ffdea1',.85);
      if(kind==='spire')oval(0,v-tip,1.5,1.5,'#e9bd73',ink,.8);
    }
    const count=Math.max(1,Math.floor(w/7));
    for(let j=0;j< (h>27?2:1);j++)for(let i=0;i<count;i++){
      const tx=(i+.5)*w/count-a-1,ty=v+5+9*j;
      line(tx,ty,tx,ty+Math.min(3,h*.17),'#4a3930',1.9);
    }
    if(h>20) {
      line(-a,-h+10,a,-h+10,'#72543c',1);
      line(-a,-h+12,a,-h+12,'#ffefbf',1);
    }
    c.restore();
  }
  function wall(x,y,w,roof,style) {
    place(x,y,w/100,1);
    path('M-49 -14Q1 -6 49 -14L48 -1Q0 8 -48 -1Z','#e7c084',ink,1.7);
    path('M-47 -8Q0 1 48 -8L48 -2Q0 7 -47 -2Z','#a7794a');
    for(let i=-42;i<45;i+=7) {
      const ty=-9-i*i*.002;
      line(i,ty,i,ty+3,'#664930',2);
      line(i-2,ty-1,i-2,ty-4,'#87633c',2);
    }
    for(const i of [-44,-16,16,44])house(i,3-i*i*.0025,10,16,roof,style);
    path('M-9 4V-11L0 -16 9 -11V4Z','#efd59b',ink,1.4);
    path('M-5 5V-2Q0 -12 5 -2V5Z','#3e3126',ink,1.2);
    c.restore();
  }
  function town(id) {
    const {x,y,color}=towns[id];
    place(x,y,id===6?1.06:1);
    const red='#ac4328',blue='#426884',jade='#2a8079',ochre='#ce8127';
    const roof=[red,blue,'#4e7187',ochre,jade,red,'#b5572b'][id];
    for(const a of [[4,3,68,11,'#66432235'],[0,1,58,9,'#69482d9c'],[1,-1,56,8,'#b3a056',ink,1.2]])oval(...a);
    for(const [u,v,h] of [[-43,-12,22],[-54,-5,25],[51,-8,26],[40,-18,21]]) {
      if(id===3||id===4)palm(u,v,h*1.25);
      else tree(u,v,h,id===1||id===2?0:1);
    }
    if(id===0) {
      house(-25,-14,23,29,red);house(17,-15,30,27,red,'dome');
      house(-10,-19,16,50,red,'spire');
      oval(-11,-60,3.6,3.6,'#ffe9a7',ink,1.2);
      line(-11,-62,-11,-60,ink);line(-11,-60,-9,-59,ink);
      house(39,-16,14,24,red);banner(28,-50,color,1,.96);
      house(7,-14,20,19,red);
    } else if(id===1) {
      house(0,-19,34,41,blue,'tower','#e6dbb9','#a58a69');
      house(0,-31,15,38,blue,'spire');banner(0,-92,color,1,.8);
      for(const u of [-25,24])house(u,-13,15,38,blue,'spire');
      house(0,-12,26,23,blue,'gable');
    } else if(id===2) {
      house(5,-16,29,35,blue,'dome','#fff4d8');
      for(const u of [-30,-15,27,38])house(u,-13,10,u===-15?45:31,blue,'spire');
      house(-13,-12,25,21,jade,'dome','#f1e7c2');
      banner(-32,-58,color,-1,.88);
    } else if(id===3) {
      for(const u of [-35,30])house(u,-16,11,45,ochre,'dome','#ebba7a');
      house(-3,-16,35,28,ochre,'dome','#fff0bc');
      house(-21,-13,20,17,red,'flat','#dc9459');house(17,-12,24,22,red,'flat','#df9957');
      banner(-4,-79,color,1,.78);
    } else if(id===4) {
      house(-23,-19,24,28,jade,'dome');house(17,-22,27,23,jade,'dome');
      house(-3,-14,11,49,jade,'spire','#ffebc9');banner(-3,-79,color,1,.76);
      house(-2,-11,28,18,jade,'dome');house(36,-14,13,30,jade,'dome');
    } else if(id===5){
      house(-24,-14,20,26,red);house(21,-10,24,26,red);house(1,-12,17,34,red,'spire');
      place(-29,-42,1,1,.47);
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);poly([0,-4,0,-28,6,-27,4,-9],'#efe0b3',ink,1.15);line(2,-24,5,-24,ink,.7);line(1,-18,5,-18,ink,.7);
      }
      oval(0,0,3,3,'#ae6836',ink,1);c.restore();banner(23,-47,color,1,.85);
    } else {
      for(const u of [-32,32])house(u,-13,14,45,red,'spire');
      house(0,-17,39,34,ochre,'dome');banner(0,-90,color,1,.8);
      house(-12,-12,20,24,red);house(13,-11,21,24,red);
    }
    for(const u of [-42,-30,29,42])house(u,-8,14,12+Math.abs(u%9),roof,id===3?'flat':'gable');
    wall(0,-1,99,roof,id===3||id===6?'tower':'gable');
    c.restore();
  }
  function at(r,t) {
    const a=towns[r[0]],b=towns[r[1]],v=1-t;
    return [v*v*v*a.x+3*v*v*t*r[2]+3*v*t*t*r[4]+t*t*t*b.x,
      v*v*v*a.y+3*v*v*t*r[3]+3*v*t*t*r[5]+t*t*t*b.y];
  }
  function trace(r,which) {
    const a=towns[r[0]],b=towns[r[1]];
    c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(...r.slice(2,6),b.x,b.y);
    const chosen=which===2,near=which===1;
    paint(null,chosen?'#fcedbb':near?'#fbe4a9cf':'#f9e7b6ac',chosen?10:near?7:5);
    if(chosen) paint(null,'#bd582d66',7);
    c.setLineDash(chosen?[10,8]:[4,6]);paint(null,chosen?'#a23222':near?'#644427':'#7a5a36d9',chosen?4.8:near?3.5:2.4);
    c.setLineDash([]);
  }
  function marker(x,y,angle) {
    place(x,y,1,1,angle);
    oval(0,2,16,16,'#50331a6e');
    oval(0,0,16,16,'#f8d987',ink,1.6);oval(0,0,13,13,'#9b3425',ink,1.1);
    path('M-8 -2H0V-7L9 0 0 7V2H-8Z','#fff2c4');c.restore();
  }
  function draw(state) {
    c=overlay;c.clearRect(0,0,W,H);
    const selected=road(state.here,state.to);
    for(const r of roads)if(r!==selected)trace(r,r.slice(0,2).includes(state.here)?1:0);
    if(selected){
      trace(selected,2);
      const dir=selected[0]===state.here?1:-1;
      const [x,y]=at(selected,.5),[u,v]=at(selected,.5+dir*.01);
      marker(x,y,Math.atan2(v-y,u-x));
    }
    for(const id of [state.here,state.to]) {
      if(id===null) continue;
      const {x,y}=towns[id],here=id===state.here;
      oval(x,y+1,71,17,here?'#2554415e':'#c0593054','#f8e6ab',5);
      oval(x,y+1,71,17,null,here?'#174937':'#a13620',2.6);
    }
    towns.forEach((_,i)=>town(i));
  }
  let previously=null;
  function paintMap(s) {
    const now=Caravan.season(s.turn);
    if(previously!==now) {
      previously=now;c=terrain;rnd=random(326579);
      drawLand(now);texture();
    }
    draw(s);
  }
  function canvas(id) {
    const el=document.getElementById(id);
    el.width=W*2;el.height=H*2;
    const ctx=el.getContext('2d',{alpha:id!=='terrain',willReadFrequently:id==='terrain'});
    ctx.scale(2,2);ctx.lineJoin='round';ctx.lineCap='round';
    return ctx;
  }
  function init() {
    terrain=canvas('terrain');overlay=canvas('roads');
    const paper=document.createElement('canvas');paper.width=paper.height=168;
    const ctx=paper.getContext('2d'),grain=ctx.createImageData(168,168),r=random(66);
    for(let i=0;i<grain.data.length;i+=4){
      const white=r()>.5?255:0;
      grain.data.set([white,white,white,Math.floor(r()*14)],i);
    }
    ctx.putImageData(grain,0,0);
    document.documentElement.style.setProperty('--grain','url('+paper.toDataURL()+')');
  }
  return {init,paintMap,at};
})();

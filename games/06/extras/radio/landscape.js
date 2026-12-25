// A small, deterministic panorama. All units are in the original 1600 × 350 print.
(() => {
  const panel = document.getElementById('night');
  const g = panel.getContext('2d', {alpha:false});
  const W = 1600, H = 350, scale = Math.min(1.65, Math.max(1, devicePixelRatio));
  panel.width = W * scale;
  panel.height = H * scale;
  g.scale(scale, scale);

  let seed = 20871018;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const between = (a,b) => a + rand() * (b-a);
  const pick = list => list[Math.floor(rand()*list.length)];
  const {sin,cos,PI,pow,abs} = Math;
  const rect = (x,y,w,h,ink) => {g.fillStyle=ink;g.fillRect(x,y,w,h)};
  const oval = (x,y,w,h,ink) => {
    g.beginPath(); g.ellipse(x,y,w,h,0,0,PI*2); g.fillStyle=ink; g.fill();
  };
  const path = (d,fill,outline,width=1) => {
    const p = new Path2D(d);
    if(fill) {g.fillStyle=fill;g.fill(p)}
    if(outline) {g.strokeStyle=outline;g.lineWidth=width;g.stroke(p)}
  };
  const line = (x,y,xx,yy,ink,width=1) => path('M'+x+' '+y+'L'+xx+' '+yy,null,ink,width);
  function gradient(x,y,xx,yy,stops) {
    const grad=g.createLinearGradient(x,y,xx,yy);
    stops.forEach(([n,color])=>grad.addColorStop(n,color));
    return grad;
  }
  function glow(x,y,r,ink) {
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,ink);grad.addColorStop(1,ink.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,grad);
  }
  function lamp(x,y,r,ink='#ffe6a3') {
    glow(x,y,r*6,'#ffb25178');oval(x,y,r,r,ink);
    line(x-4*r,y,x+4*r,y,'#ffd9a383',.6);
  }

  rect(0,0,W,H,gradient(0,0,0,235,[[0,'#1c3553'],[.32,'#465078'],[.62,'#845e81'],[.81,'#e08277'],[1,'#fbba77']]));
  glow(1250,220,470,'#ff9b626e');
  glow(905,33,570,'#2b5b910f');
  for(let i=0;i<580;i++){
    const x=rand()*W, y=rand()*176, r=between(.23,.82)+(rand()>.976?.66:0);
    g.globalAlpha=between(.22,1)*(1-y/215);
    oval(x,y,r,r,'#ffefd2');
    if(r>1) {line(x-4,y,x+4,y,'#ffcda1',.5);line(x,y-4,x,y+4,'#ffcda1',.5)}
  }
  g.globalAlpha=1;
  // A low moon, with a second ink around the edge.
  const mx=1260, my=95;
  glow(mx,my,174,'#ffbb6e70');
  glow(mx,my,87,'#ffeb9259');
  oval(mx,my,61,61,'#ffe9ab');
  oval(mx,my-2,59,58,'#fff0c1');
  for(let i=0;i<120;i++){
    const a=rand()*2*PI, d=Math.sqrt(rand())*53;
    oval(mx+cos(a)*d,my+sin(a)*d,rand()*4,rand()*2,'#eeaa6812');
  }
  // Wisps and long shelves of cloud over the far bank.
  function cloud(x,y,length,size,tone,edge) {
    let points=[], outline='';
    const phase=rand()*17;
    for(let i=0;i<=42;i++) {
      const t=i/42, xx=x+length*t;
      const yy=y+(t-.5)*size*.36;
      const h=size*sin(t*PI)*(.6+.2*sin(t*14+phase)+.1*cos(t*30+phase)+between(-.14,.18));
      points.push([xx,yy-h,yy+h*.21+between(-1,1)]);
    }
    for(const [x,y] of points) outline+=(outline?'L':'M')+x+' '+y;
    for(const [x,,y] of points.reverse()) outline+='L'+x+' '+y;
    path(outline+'Z',tone);
    for(let i=0;i<6;i++) {
      const t=between(.1,.9);
      line(x+length*t,y+size*.24+rand()*2,x+length*(t+rand()*.16),y+size*.24,edge,between(.4,1.5));
    }
  }
  cloud(350,82,500,35,'#253858a8','#ad7e92b0');
  cloud(614,113,459,19,'#3e456e9a','#f7a887ad');
  cloud(1047,104,197,6,'#d68c9891','#ffc58d7a');
  cloud(1210,132,410,12,'#ba7984bb','#ffc290c2');
  cloud(1300,69,355,25,'#4e4b709c','#e0949396');
  cloud(756,158,287,8,'#ffab8399','#ffbd8791');
  for(let i=0;i<64;i++){
    const x=between(600,1500), y=between(80,188);
    line(x,y,x+between(8,106),y+rand(),pick(['#ffa7804f','#feb48742','#ffb18e42']),between(.5,2));
  }
  // Hills on the far bank.
  function ridge(h,range,freq,phase,color) {
    let d='M0 245';
    for(let x=0;x<=W+4;x+=4){
      const t=x/freq+phase;
      const y=h+range*(.6*cos(t)+.3*sin(2.1*t)+.18*cos(6.7*t)+.061*sin(15*t)+between(-.07,.07));
      d+='L'+x+' '+y;
    }
    path(d+'V245Z',color);
  }
  ridge(167,27,64,.1,'#645573');
  ridge(183,22,82,1.9,'#474965');
  ridge(202,14,92,.5,'#2d4056');
  // Crossing cables and the eastern pylons.
  function tower(x,y,bottom,k) {
    g.save();g.translate(x,y);g.scale(k,k);
    const tall=(bottom-y)/k, tone='#1c344b';
    for(const s of [-1,1]) {
      line(0,0,s*13,tall,tone,2.7);
      line(0,0,s*7,tall,tone,1.2);
    }
    for(let j=25;j<tall-8;j+=13){
      const l=j/tall*12, t=(j+13)/tall*12;
      line(-l,j,t,j+13,tone,1.5);line(l,j,-t,j+13,tone,1.5);
    }
    for(const y of [16,34]){
      line(-17,y,17,y,tone,2.6);
      line(-16,y,0,y-9,tone,1.3);line(16,y,0,y-9,tone,1.3);
      rect(-16,y,4,4,tone);rect(12,y,4,4,tone);
    }
    lamp(0,0,1.8,'#ff715c');g.restore();
  }
  tower(715,70,223,1);
  tower(546,29,216,1.3);
  tower(1512,19,215,1.3);
  for(const off of [0,10,26]){
    path('M359 -9 Q470 '+(81+off)+' 530 '+(50+off)+' Q622 '+(108+off)+' 701 '+(86+off)+' Q801 '+(139+off)+' 976 '+(179+off),null,'#182e48bc',1.25);
    path('M1283 '+(185+off)+' Q1432 '+(162+off)+' 1496 '+(40+off)+' Q1596 '+(85+off)+' 1660 '+(43+off),null,'#152c42b3',1.25);
  }
  // Dense roofline and little strips of amber windows.
  for(let bank=0;bank<2;bank++) {
    for(let x=0;x<W;) {
      const w=between(8,34), outskirts=Math.max(0,Math.min(1,(abs(x-1120)-180)/230));
      const height=(bank===0?36:20)+outskirts*(35+19*cos(x*.021));
      const y=223-between(.34,1)*height+bank*5;
      const tone=bank?pick(['#132d40','#142c41','#1b3347']):pick(['#2c3b55','#253b54','#31405a']);
      rect(x,y,w,242-y,tone);
      if(rand()>.48) path('M'+x+' '+y+'l'+w*.5+' -7l'+w*.5+' 7Z',tone);
      if(rand()>.52) rect(x+w*.6,y-between(5,16),w*.15,17,tone);
      for(let xx=x+3;xx<x+w-2;xx+=5){
        for(let yy=y+4;yy<222;yy+=6){
          if(rand()>.74)rect(xx,yy,between(1,3),between(1.4,3.8),pick(['#e4a77d','#feb76d','#fabe8f90','#f6d69e9c','#ffda7f80']));
        }
      }
      x+=w-.7;
    }
  }
  rect(0,221,W,11,'#172d44');
  for(let i=0;i<105;i++){
    const x=rand()*W;
    lamp(x,between(216,225),between(.5,1.8));
  }
  // Dark water with broken paths of light.
  rect(0,226,W,124,gradient(0,226,0,350,[[0,'#2c5064'],[.43,'#193d54'],[1,'#0e2b3d']]));
  function glimmer(x,y,w,h,n,tones,spread) {
    for(let i=0;i<n;i++) {
      const t=rand(), r=between(.25,1), len=between(1,spread)*(1+t*1.6);
      const xx=x+w*(rand()+rand()-1)*(1+t)-len*.5;
      g.globalAlpha=(1-t*.58)*r;
      rect(xx,y+t*h,len,between(.48,2)*(.72+t),pick(tones));
    }
    g.globalAlpha=1;
  }
  for(let i=0;i<35;i++){
    glimmer(rand()*W,226,between(3,14),between(10,79),30,['#dca279','#ffab5f','#c8957c'],5);
  }
  glimmer(mx,226,49,121,540,['#ffbd78','#f9d793','#ff9b63','#ffc89a'],17);
  for(let i=0;i<950;i++){
    const x=rand()*W,y=between(228,350);
    line(x,y,x+between(2,34),y+between(-.75,.75),pick(['#98b7c232','#7eb5bf5b','#9c9eb738','#19344c6e','#112a425c']),between(.5,2));
  }
  // A waterbus in profile. The drawing is local to the keel.
  g.save();g.translate(800,284);
  const ink='#102637', cream='#f7d7a0', shade='#ba7958', red='#dc5f3b', glass='#ffd886';
  oval(192,2,218,8,'#071e309e');
  glimmer(204,0,118,68,470,['#ff8c56','#ffb35e','#d48750','#e0a061'],14);
  glimmer(207,0,128,70,360,['#0f283f','#07243a','#0d293e'],18);
  for(let i=0;i<95;i++){
    const x=between(-128,110),y=between(-4,7)+.035*(90-x);
    line(x,y,x+rand()*50,y,pick(['#f3d9b7ae','#7bbdcd83','#b2c5bcad']),between(.7,1.6));
  }
  // Mast, aerials and a long pennant.
  line(53,-54,29,-141,ink,2.3);
  line(30,-135,133,-56,ink,1.2);line(30,-135,23,-58,ink,1.3);
  path('M30 -135 Q16 -144 1 -136T-30 -133Q-12 -124 0 -128T33 -126Z','#ed6945');
  line(266,-94,266,-177,ink,3.1);
  line(249,-147,285,-147,ink,3);
  line(258,-167,274,-167,ink,2.5);
  line(266,-162,311,-97,ink,1.1);line(266,-162,190,-92,ink,1.1);
  lamp(266,-177,2.6);lamp(249,-147,1.9,'#ed5f50');
  // Funnel, roof rack and lifeboat.
  path('M130 -90L120 -142H150L161 -90Z',ink);
  path('M125 -122H154L159 -99H129Z',red);
  path('M117 -143H152V-136H118Z','#071d31');
  rect(162,-108,47,19,ink);
  rect(166,-112,36,5,cream);
  rect(179,-116,13,5,ink);
  path('M57 -94H122L112 -82H66Z',cream,ink,2);
  line(63,-97,115,-97,ink,2);
  // Upper wheelhouse.
  path('M147 -57L154 -100H315L325 -57Z',cream,ink,2);
  path('M145 -104H332L327 -97H145Z',ink);
  path('M143 -107H330V-104H143Z',red);
  path('M217 -109H315L319 -105H217Z',cream);
  for(let i=0;i<8;i++){
    const x=161+i*20;
    path('M'+x+' -94h16l2 20h-18Z',i===4?'#ec9a52':glass,ink,2.6);
    line(x+4,-92,x+8,-76,'#fff1c5cb',2.2);
  }
  function passenger(x,y,h) {
    oval(x,y-h,h*.19,h*.22,ink);
    path('M'+(x-h*.36)+' '+y+'q0 '+(-h*.91)+' '+h*.36+' '+(-h*.86)+'q'+h*.36+' 0 '+h*.36+' '+h*.86+'Z',ink);
  }
  passenger(292,-73,14);
  rect(149,-71,175,3,red);
  rect(150,-67,174,2,shade);
  line(330,-59,330,-115,ink,2);
  lamp(330,-115,2.1);
  lamp(324,-103,3);
  // Front lamp.
  path('M323 -102L624 -71L567 -39Z',gradient(324,-102,590,-75,[[0,'#fff4a963'],[1,'#fff4a900']]));
  // Passenger salon and canopy.
  path('M29 -22L43 -60H354L368 -22Z',cream,ink,2);
  path('M19 -64H362L355 -57H24Z',ink);
  rect(23,-65,340,2.5,cream);
  for(let i=0;i<15;i++){
    const x=50+i*20;
    const windowColor = pick(['#ffdb85','#ffcb6e','#ffb656','#ffe4a3']);
    rect(x,-54,17,22,ink);rect(x+1.6,-52,14,18,windowColor);
    if(i===2||i===7||i===8||i===12||i===13)passenger(x+8,-32,between(9,15));
    else line(x+3,-50,x+3,-35,'#ffebac',2);
  }
  rect(44,-29,315,4,shade);
  // Railings, deck and belt line.
  for(let x=21;x<395;x+=11)line(x,-24,x,-40,ink,1.5);
  line(19,-40,398,-40,ink,1.6);
  line(19,-33,398,-33,'#f1cb92',1);
  line(382,-36,386,-68,ink,2);
  lamp(386,-68,2);
  for(const x of [68,190,331]){
    oval(x,-32,8,8,red);oval(x,-32,5,5,cream);oval(x,-32,3.2,3.2,ink);
    line(x-6,-37,x-4,-35,'#fff1ce',2);line(x+6,-27,x+4,-29,'#fff1ce',2);
  }
  path('M0 -34Q97 -20 331 -26L417 -40Q399 -5 376 0H35Q11 -8 0 -34Z',ink);
  path('M3 -33Q122 -17 333 -25L413 -38L407 -29Q322 -12 161 -15L10 -22Z',red);
  path('M9 -21Q179 -5 405 -27L403 -24Q212 -4 13 -18Z',cream);
  path('M18 -11Q202 -2 392 -9L380 -1H33Z','#091e31');
  for(const x of [50,79,107,225,249,277,302,330]){
    oval(x,-10,2.3,2.3,cream);
  }
  for(const x of [32,129,306,363]){
    oval(x,-18,6.3,8.5,'#071622');oval(x,-18,3.5,5,'#664c46');
    oval(x,-18,2.8,4,'#162a36');
  }
  g.font='bold 11px Georgia, serif';g.fillStyle=cream;g.fillText('N 7',373,-13);
  for(let i=0;i<35;i++){
    const x=between(350,414), y=between(-1,5);
    line(x,y,x+rand()*28,y,pick(['#bbd9cc','#f6dab7','#82b0b3']),between(.4,1.5));
  }
  g.restore();

  // Near bank framing, mooring posts, and loose ropes.
  const post='#091e2f';
  function mooring(x,y,w){
    rect(x,y,w,350-y,post);
    oval(x+w/2,y,w/2,w/6,'#263847');
    rect(x+1,y+9,w-1,4,'#71493f');
    rect(x,y+14,w,2,'#b67750');
    rect(x+1,y+17,w-1,2,'#69423f');
    line(x+2,y+22,x+2,350,'#364354',2);
  }
  mooring(1436,267,23);mooring(1515,215,32);mooring(1580,290,36);
  path('M1450 279Q1477 310 1531 226Q1573 282 1620 239',null,post,5);
  path('M1450 279Q1474 333 1531 226',null,post,3);
  path('M1365 350L1600 307V350Z',post);
  path('M0 337Q107 293 249 308L536 350H0Z','#0a1c30');
  mooring(173,286,23);mooring(45,235,30);
  path('M-28 242Q18 295 57 249Q107 330 185 300L281 362',null,post,4.5);
  rect(0,0,W,H,gradient(0,0,957,0,[[0,'#0d2038c7'],[.58,'#0d203878'],[1,'#11274200']]));
  // Fine, seeded noise binds the colors like grain on a screen print.
  const pixels=g.getImageData(0,0,panel.width,panel.height), data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    const n=(rand()+rand()-1)*13;
    data[i]+=n;data[i+1]+=n;data[i+2]+=n;
  }
  g.putImageData(pixels,0,0);
})();

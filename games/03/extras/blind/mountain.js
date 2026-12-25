// The mountains are cut from a fixed set of ridgelines. A seeded subdivision gives
// each ledge and each stand of trees the same silhouette on a return visit.
const mountain = (() => {
  const view = document.querySelector('#vista');
  const weather = document.querySelector('#weather');
  const land = document.querySelector('#land');
  const machine = document.querySelector('.machine');
  const ctx = view.getContext('2d', {alpha:false});
  const air = weather.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  let seed, w, h, base, tx, towerH, dusk, live, studio, snow, frame, last = 0, age = 0;
  let previous = '', sincePulse = 99;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const between = (lo,hi) => lo + (hi-lo)*rand();
  const pick = arr => arr[Math.floor(rand()*arr.length)];

  function polygon(fill, pts) {
    ctx.beginPath();
    for(let i=0;i<pts.length;i+=2) ctx.lineTo(pts[i],pts[i+1]);
    ctx.closePath();
    ctx.fillStyle=fill; ctx.fill();
  }
  function line(color,width,...pts) {
    ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=width;
    for(let i=0;i<pts.length;i+=2) ctx.lineTo(pts[i],pts[i+1]);
    ctx.stroke();
  }
  function rect(color,x,y,width,height) {
    ctx.fillStyle=color; ctx.fillRect(x,y,width,height);
  }
  function circ(c,color,x,y,r) {
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  }
  function shine(c,x,y,r,start,end) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,start); g.addColorStop(1,end);
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function gradient(y0,y1,stops) {
    const g=ctx.createLinearGradient(0,y0,0,y1);
    stops.forEach(([at,col])=>g.addColorStop(at,col));
    return g;
  }
  function flecks() {
    const paper = document.createElement('canvas');
    paper.width=paper.height=150;
    const c=paper.getContext('2d');
    const data=c.createImageData(150,150);
    for(let i=0;i<data.data.length;i+=4) {
      const col=rand()>.51 ? 255 : 0;
      data.data[i]=data.data[i+1]=data.data[i+2]=col;
      data.data[i+3]=Math.floor(rand()*46);
    }
    c.putImageData(data,0,0);
    document.documentElement.style.setProperty('--texture','url('+paper.toDataURL()+')');
    return paper;
  }
  seed=271;
  const paper=flecks();

  function sky() {
    const tone = dusk ?
      ['#467192','#8da3aa','#f2bf94','#ffdb95','#fbb67c'] : live ?
      ['#27182c','#6c3540','#bf5040','#ff9061','#ffd28f'] :
      ['#061729','#173852','#46657b','#c48680','#ffb776'];
    rect(gradient(0,base,[[0,tone[0]],[.33,tone[1]],[.595,tone[2]],[.83,tone[3]],[1,tone[4]]]),0,0,w,h);
    shine(ctx,tx-towerH*.31,base*.97,Math.min(w*.8,base*1.4),'#ffb57952','#ffd8bd00');
    if(!dusk) {
      for(let i=0;i<w*base/2100;i++) {
        const x=rand()*w, y=rand()*base*.66;
        ctx.globalAlpha=between(.12,.95)*(1-y/(base*.71));
        circ(ctx,'#fff5db',x,y,between(.22,1.1));
      }
      ctx.globalAlpha=1;
    }
    const mx = tx - Math.min(w*.196,towerH*.57), my=base-(dusk?.23:.681)*towerH;
    const mr=Math.max(11,Math.min(towerH*.078,w*.043));
    shine(ctx,mx,my,mr*5,dusk?'#ffcd76cb':'#bde3ef47','#bfeaff00');
    circ(ctx,dusk?'#fff5c3':'#e0e9df',mx,my,mr);
    ctx.save(); ctx.clip();
    for(let i=0;i<70;i++) {
      circ(ctx,'#48667912',mx+between(-1,1)*mr,my+between(-1,1)*mr,between(.05,.4)*mr);
    }
    ctx.restore();
    // Long wind-shredded clouds receive a narrow rim of light from below.
    for(let n=0;n<36;n++) {
      let x=between(-.2,.95)*w,y=between(.16,.91)*base;
      const len=between(.06,.43)*w;
      const depth=between(.003,.051)*base;
      const slope=between(-.18,.058)*base;
      const arr=[];
      for(let k=0;k<=25;k++) {
        const t=k/25;
        arr.push(x+len*t,y+slope*t-depth*Math.sin(t*Math.PI)*(rand()*.65+.39));
      }
      for(let k=25;k>=0;k--) {
        const t=k/25;
        arr.push(x+len*t,y+slope*t+depth*.19*Math.sin(t*Math.PI)*rand());
      }
      ctx.globalAlpha=between(.035,.18);
      polygon(n%4===0?'#ffe5cf':dusk?'#827993':live?'#390f25':'#0a1e35',arr);
      ctx.globalAlpha=1;
      if(y>base*.55) line('#ffd6bc38',.8,x,y,x+len*.35,y+slope*.35+depth*.17,x+len*.98,y+slope*.98);
    }
  }

  // Subdivide each straight segment into angular, uneven rock faces.
  function ridge(points,roughness,detail=4) {
    const result=[];
    function cut(ax,ay,bx,by) {
      if(bx-ax<detail) {result.push([ax,ay]);return}
      const split=between(.38,.62);
      const x=ax+(bx-ax)*split;
      const y=ay+(by-ay)*split+between(-1,1)*(bx-ax)*roughness;
      cut(ax,ay,x,y); cut(x,y,bx,by);
    }
    for(let i=1;i<points.length;i++) cut(...points[i-1],...points[i]);
    return [...result,points[points.length-1]];
  }
  function peak(points,fill,light,shade,depth) {
    const pts=points.map(([x,y])=>[x*w,base-y*towerH]);
    const edge=ridge(pts,.075*Math.min(1,towerH*3/w),4);
    polygon(fill,[...edge.flat(),w,h,0,h]);
    ctx.save(); ctx.clip();
    for(let i=1;i<edge.length;i++) {
      const [x,y]=edge[i], [x0,y0]=edge[i-1];
      const length=between(.21,1.2)*depth*towerH;
      const sign=y>y0?1:-1;
      const skew=length*(sign<0?between(-1.9,-.4):between(-.6,.68));
      const hit=sign<0 ? light : shade;
      ctx.globalAlpha=between(.15,.55);
      polygon(hit,[x0,y0,x,y,x+skew*.3+length*.16,y+length*.35,x+skew,y+length,x0+skew*.43,y+length*.5]);
      if(rand()<.4) {
        ctx.globalAlpha=between(.11,.37);
        polygon(light,[x-3,y+1,x+between(4,26),y,x+skew*.24,y+length*.22,x+skew*.11,y+length*.09,x+skew*.48,y+length*.31]);
      }
    }
    ctx.restore();
  }
  function fir(x,y,height,col,snowfall) {
    const wide=height*between(.12,.26);
    const lean=height*between(-.09,.025);
    const top=y-height;
    line(col,Math.max(.5,height*.034),x,y+height*.09,x+lean,top);
    const layers=height<25 ? 4 : 9;
    for(let j=0;j<layers;j++) {
      const r=(j+1)/layers, dy=top+height*r*.84, dx=x+lean*(1-r);
      const aw=wide*between(.69,1.18)*r;
      polygon(col,[dx,dy-height*.125,dx-aw,dy+height*.13,dx-aw*.32,dy+height*.102,
        dx-aw*.72,dy+height*.17,dx+aw*.38,dy+height*.12,dx+aw*.96,dy+height*.16,dx+aw*.6,dy+height*.08,dx+aw,dy+height*.1]);
      if(snowfall&&rand()>.32) {
        polygon('#b5ced83f',[dx,dy-height*.07,dx-aw*1.13,dy+height*.128,dx-aw*.26,dy+height*.041]);
      }
    }
  }
  function forest(pts,col,maxSize,roughness) {
    const edge=ridge(pts,.035*roughness,5);
    polygon(col,[...edge.flat(),w,h,0,h]);
    for(let i=1;i<edge.length;i++) {
      const [x,y]=edge[i];
      if(rand()<.91) fir(x,y+3,between(.21,1)*maxSize,col,false);
    }
  }
  function mountains() {
    const far=dusk?'#ad8e89':live?'#7e4045':'#697181';
    const middle=dusk?'#846f78':live?'#5c2d38':'#334a60';
    peak([[0,.32],[.11,.54],[.22,.19],[.34,.42],[.44,.18],[.52,.38],[.58,.22],[.69,.32],[.76,.18],[.85,.45],[.885,.35],[.96,.52],[1,.38]],far,'#ffe8da','#303b56',.27);
    peak([[0,.07],[.15,.42],[.29,.21],[.38,.33],[.45,.04],[.57,.25],[.64,.03],[.77,-.04],[.88,.14],[.97,.34],[1,.32]],middle,'#b2c2cf','#132239',.3);
    const fog=gradient(base-towerH*.27,base+towerH*.08,[[0,'#a4cad600'],[1,dusk?'#f3bf97ba':live?'#ff83635c':'#82a3b08a']]);
    rect(fog,0,base-towerH*.27,w,towerH*.72);
    forest([[0,base-towerH*.12],[w*.16,base-towerH*.03],[w*.41,base+towerH*.22],[w*.61,base+towerH*.065],[w*.75,base+towerH*.1],[w,base-towerH*.13]],dusk?'#465065':live?'#452634':'#233c50',towerH*.064,.68);
    forest([[0,base-towerH*.005],[w*.24,base+towerH*.26],[w*.51,base+towerH*.32],[w*.81,base+towerH*.09],[w,base+towerH*.06]],dusk?'#313b50':live?'#311d2b':'#152b3c',towerH*.11,1);
  }

  function dish(x,y,r,dir) {
    ctx.save();
    ctx.translate(x,y); ctx.scale(dir,1);
    const mast='#101d27';
    line(mast,2.1,-r*.95,0,0,0,r*.8,-r*.41);
    ctx.rotate(.39);
    ctx.beginPath(); ctx.arc(r*.86,0,1.27*r,Math.PI*.71,Math.PI*1.29);
    ctx.fillStyle='#192834'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(r*.088,0,.32*r,1.012*r,0,0,tau);
    ctx.fillStyle=gradient(-r,r,[[0,'#e1d6c1'],[.56,'#9b9e9a'],[1,'#394958']]);
    ctx.fill(); ctx.strokeStyle='#253440';ctx.lineWidth=1.3;ctx.stroke();
    line(mast,1.2,r*.18,-r*.71,r*.88,0,r*.18,r*.7);
    rect('#24303a',.74*r,-2,.29*r,5);
    ctx.restore();
  }

  function mast() {
    ctx.save();
    ctx.translate(tx,base); ctx.scale(towerH/420,towerH/420);
    const ink='#0e1c29', iron='#243644', pale='#b9b4a9', red='#a64231';
    // Guys and feed line
    for(const dir of [-1,1]) {
      line('#152535bd',1.2,dir*11,-280,dir*172,6);
      line('#1d2c3ac9',1,dir*9,-334,dir*147,-1);
      line('#182b37',1.15,dir*19,-177,dir*224,24);
      line(iron,2,dir*111,-100,dir*119,-87);
    }
    line(ink,3,-4,-324,0,-411);
    line(pale,1,-1.2,-405,0,-418);
    line(ink,1.85,0,-411,0,-421);
    for(let i=0;i<3;i++) {
      line(ink,2.3,-4,-340-i*17,20,-340-i*17);
      rect(i===1?'#9c4938':'#e0dacd',17,-350-i*17,5,16);
      rect(ink,19,-350-i*17,2,16);
    }
    line(ink,1.7,-8,-317,-11,-383);
    rect('#222d34',-12,-384,3,7);
    for(let j=0;j<12;j++) {
      const y=-j*28;
      const a=32-(j*2.08), b=a-2.08;
      const stripe=Math.floor(j/2)%2;
      const col=stripe?red:pale;
      line(ink,3,a,y,-b,y-28); line(ink,2.35,-a,y,b,y-28);
      line(iron,1.4,0,y,-b,y-28,0,y-28,a,y);
      line(ink,4,-a,y,a,y);
      line(ink,4.7,a,y,b,y-28); line(ink,5.5,-a,y,-b,y-28);
      line(col,2.8,-a-1,y,-b-1,y-28); line(stripe?'#833525':'#76858b',2,a-.75,y,b-.75,y-28);
      line(col,1.2,-a,y-1.6,a,y-1.6);
      line('#24323b',1.8,1,y,1,y-28);
    }
    line(ink,1.4,-5,0,-5,-336);
    line(ink,1.2,4,0,4,-336);
    for(let j=0;j<54;j++) line('#293943',1.1,-5,-j*6,4,-j*6);
    for(const [y,span] of [[-142,39],[-253,30],[-332,24]]) {
      rect(ink,-span,y,span*2,5);
      line('#a9a69d',1.4,-span,y,span,y);
      for(let k=-span;k<=span;k+=span/3) line(ink,1.1,k,y,k,y-12);
      line(ink,1.45,-span,y-11,span,y-11);
      line(ink,2,-span,y+4,-11,y+16,16,y+4,span,y+4);
    }
    rect('#122431',-9,-336,19,5);
    dish(-25,-278,26,-1);
    dish(26,-191,22,1);
    dish(-30,-113,16,-1);
    line(ink,2,-19,-197,-42,-197,-42,-221);
    rect('#24313b',-45,-242,6,36);
    rect('#bcc6c2',-45,-242,2,36);
    rect(ink,-4,-421,8,7);
    for(const [x,y,size] of [[0,-421,3.8],[-36,-146,2.45],[28,-257,2.45]]) {
      shine(ctx,x,y,26,'#ff4328c9','#ff361500');
      circ(ctx,'#ff6243',x,y,size);
      circ(ctx,'#ffe2b7',x,y,size*.47);
    }
    ctx.restore();
  }

  function shack() {
    ctx.save(); ctx.translate(tx,base);
    const factor=towerH/420;
    ctx.scale(factor,factor);
    const ink='#0b1720', silver='#627784';
    // Service shed and chimney
    rect(ink,-122,-22,82,30);
    rect('#293741',-94,-42,10,26);
    rect(ink,-96,-44,14,4);
    line('#8297a2',5,-130,-22,-76,-30,-38,-25);
    for(let i=0;i<5;i++) rect(i%2?'#ff9061':'#ffd78b',-117+i*9,-16,7,9);
    // Snow-covered main building
    polygon('#233746',[-60,-48,42,-55,42,12,-60,5]);
    for(let i=0;i<13;i++) line('#0a182433',1.7,-60+8*i,-43,-60+8*i,4);
    polygon('#132333',[39,-54,77,-83,111,-54,111,8,39,12]);
    polygon('#142433',[-72,-47,-35,-82,76,-88,40,-53]);
    polygon('#708898',[-70,-52,-36,-84,76,-89,67,-82,-24,-74,-61,-50]);
    for(let i=0;i<10;i++) line('#425569',1,-56+i*11,-54,-26+i*10,-78);
    line(ink,8,-70,-46,40,-52,76,-86,117,-51);
    line('#b3c6ce',4,-73,-51,38,-56,76,-90,118,-56);
    rect('#1b2c38',-15,-98,11,34);
    rect(ink,-18,-101,16,5);
    rect(silver,-18,-104,17,3);
    rect('#0b1922',-51,-35,81,27);
    for(let i=0;i<7;i++) {
      rect(i===4?'#5e3a32':i===1?'#ffe595':'#ffa957',-47+i*11,-32,8,19);
      rect('#4b4038',-47+i*11,-25,8,1.6);
    }
    rect(ink,55,-37,25,48); rect('#714437',60,-32,16,43);
    rect('#ffb15e',62,-29,12,16); rect('#ffda82',67,-5,1.5,2);
    rect('#ffa655',87,-37,13,17); rect('#2b2d2c',92,-37,2,17);
    for(let i=0;i<8;i++) rect('#36444a',56-i,8+2.25*i,28+2*i,1.25);
    line(ink,2.8,97,-63,97,-128);
    line(ink,2,87,-111,110,-115);
    line(ink,1.6,88,-105,109,-108);
    shine(ctx,-11,-23,55,'#ff822763','#ff6e1100');
    shine(ctx,71,-20,42,'#ff852c5c','#ff6e1100');
    // West stairway
    line(ink,3,-134,16,-134,-10,-185,17,-185,26);
    for(let i=0;i<9;i++) line('#47555c',2,-129-6*i,4+3.1*i,-139-6*i,4+3.1*i);
    ctx.restore();
  }

  function foreground() {
    const d=towerH, reach=tx-.32*d;
    const rockPts=[[0,base+.95*d],[Math.max(1,reach-.73*d),base+.59*d],
      [reach-.25*d,base+.25*d],[reach-.149*d,base+.12*d],[reach-.1*d,base+.041*d],
      [reach+.18*d,base+.003*d],[tx+.26*d,base+.01*d],[w,base+.12*d]];
    const edge=ridge(rockPts,.087,6);
    polygon('#0d1d2a',[...edge.flat(),w,h,0,h]);
    ctx.save();ctx.clip();
    for(let i=0;i<edge.length-1;i++) {
      const [x,y]=edge[i], [nx,ny]=edge[i+1];
      const reach=between(.04,.53)*d;
      const offset=between(-.51,.02)*d;
      const color=pick(['#243948','#0a1520','#122838','#2d4353','#0e202e']);
      polygon(color,[x,y,nx+13,ny,nx+offset,y+reach,x+offset-12,y+reach+17]);
      polygon('#6a8292',[x,y,nx+10,ny,x-6,y+between(.005,.04)*d]);
    }
    ctx.restore();
    for(let i=0;i<16;i++) {
      let x=between(.29,.57)*d;
      fir(tx+x,base+x*.18,between(.05,.24)*d,'#0e202b',true);
    }
    mast();
    shack();
    const shelf=ridge([[reach-.2*d,base+.154*d],[reach+.02*d,base+.06*d],[tx-.17*d,base+.023*d],[tx+.22*d,base+.04*d],[w,base+.135*d]],.038,6);
    polygon('#314759',[...shelf.flat(),w,base+d*.32,tx+d*.12,base+d*.102,reach,base+d*.14,reach-.27*d,base+d*.2]);
    for(let j=0;j<40;j++) {
      const x=between(-.37,.47)*d;
      const y=base+d*(between(.043,.107)+Math.max(0,Math.abs(x)/d-.2)*.28);
      polygon(pick(['#91a7bb59','#607c9466','#bcced44d']),[tx+x,y,tx+x+between(.02,.16)*d,y+between(-.012,.025)*d,tx+x+.04*d,y+.009*d]);
    }
    const dark='#091723';
    for(let i=0;i<55;i++) {
      const off=between(-.94,-.39);
      fir(tx+off*d,base+d*(.056+(-off-.37)*1.06),d*between(.035,.21),dark,rand()>.58);
    }
    // A snow fence and poles following the power line down the spur.
    const poles=[[.214,.05,.2],[.367,.108,.26],[.552,.2,.425],[.927,.37,.69]];
    ctx.save(); ctx.translate(tx,base); ctx.scale(d,d);
    for(let i=0;i<poles.length;i++) {
      const [x,y,size]=poles[i];
      const a=y-size;
      line(dark,size*.041,x,y+.08,x,a);
      line(dark,size*.038,x-size*.18,a+size*.1,x+size*.18,a+size*.1);
      if(i) {
        const [px,py,ps]=poles[i-1];
        for(let j=-1;j<=1;j++) {
          ctx.beginPath();ctx.strokeStyle=dark;ctx.lineWidth=.0027;
          ctx.moveTo(px+ps*j*.14,py-ps*.95);
          ctx.quadraticCurveTo((px+x)*.5,Math.max(py-ps*.95,y-size*.95)+size*.15,x+size*j*.14,a+size*.05);
          ctx.stroke();
          rect(dark,x+size*j*.14-size*.013,a+.04*size,size*.026,size*.084);
        }
      }
    }
    ctx.restore();
    for(let j=0;j<67;j++) {
      const x=between(-.07,1.02)*w, z=Math.abs(x/w-.47);
      fir(x,base+d*(.58-z*.38+between(-.05,.24)),d*between(.09,.24)*(1+z*2.9),'#081520',true);
    }
    const g=gradient(base+d*.07,base+d*.63,[[0,'#06131e00'],[1,'#06111c']]);
    rect(g,0,base+d*.07,w,h);
  }

  function draw() {
    const width=land.clientWidth;
    const isStudio=document.body.dataset.scene==='studio';
    const cutoff=isStudio ? Math.round(machine.getBoundingClientRect().top+scrollY) : land.clientHeight;
    const key=[width,cutoff,document.body.dataset.scene,document.body.dataset.sky].join(':');
    if(key===previous) return;
    previous=key;
    studio=isStudio;
    w=width;
    h=studio ? cutoff+Math.min(290,width*.28) : cutoff;
    dusk=document.body.dataset.sky==='dawn';
    live=document.body.dataset.sky==='live';
    seed=117687;
    const narrow=w<661;
    base=studio ? cutoff-(narrow?14:23) :
      narrow ? Math.min(h*(dusk?.285:.38),w*.98) : Math.min(h*.625,w*.72);
    towerH=Math.max(72,Math.min(w*.505,base-(studio?(narrow?49:23):narrow?70:Math.min(112,base*.21))));
    tx=w*(narrow?.742:studio?.717:.73);
    for(const [el,c,ratio] of [[view,ctx,Math.max(1,Math.min(1.65,devicePixelRatio,2250/w))],[weather,air,1]]) {
      el.width=Math.floor(w*ratio);el.height=Math.floor(h*ratio);
      el.style.width=w+'px';el.style.height=h+'px';
      c.setTransform(ratio,0,0,ratio,0,0);
    }
    sky();
    mountains();
    foreground();
    ctx.globalAlpha=.35;
    rect(ctx.createPattern(paper,'repeat'),0,0,w,h);
    ctx.globalAlpha=1;
    snow=Array.from({length:Math.min(240,Math.round(w*h/3700))},()=>[rand()*w,rand()*h,between(.28,1.28)]);
    animate(0);
  }

  function animate(dt) {
    age+=dt; sincePulse+=dt;
    air.clearRect(0,0,w,h);
    const y=base-towerH;
    if(!dusk) {
      for(const [x0,y0,s] of snow) {
        const x=(x0+age*s*15+5*Math.sin(age*.85+y0))%w;
        const sy=(y0+age*s*24)%h;
        air.globalAlpha=s*.52;
        circ(air,'#ecf6fb',x,sy,s*.95);
      }
    }
    const strength=reduced.matches?.8:.52+.48*Math.cos(age*3.1);
    air.globalAlpha=.55+.45*strength;
    shine(air,tx,y,16+towerH*.092*strength,'#ff3a27eb','#ff291500');
    circ(air,'#ffc095',tx,y,1.8+1.6*strength);
    air.globalAlpha=1;
    if(sincePulse<1.6&&!reduced.matches) {
      const power=1-sincePulse/1.6;
      air.globalAlpha=power*.7;
      air.lineWidth=1.8; air.strokeStyle=live?'#ffd18c':'#6ffbd7';
      for(let j=0;j<3;j++) {
        air.beginPath();air.arc(tx,y,(1-power)*Math.min(w*.5,410)+j*13,0,tau);air.stroke();
      }
      air.globalAlpha=1;
    }
  }
  function tick(now) {
    if(now-last>78) {
      animate(Math.min(.12,(now-last)/1000));
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    if(!document.hidden&&!reduced.matches) frame=requestAnimationFrame(tick);
    else if(reduced.matches) animate(0);
  }
  draw();
  const resize=new ResizeObserver(draw);
  resize.observe(land);resize.observe(machine);
  addEventListener('resize',draw);
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  resume();
  return {draw, pulse(){sincePulse=0}};
})();

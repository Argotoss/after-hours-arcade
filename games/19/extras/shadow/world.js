'use strict';

// One orthographic camera for the masonry, cast surfaces and their suspended originals.
const World = (() => {
  const TAU = Math.PI * 2, C = 2 / Math.sqrt(5), S = 1 / Math.sqrt(5);
  const U = [1, 0, 0], V = [0, 1, 0], UP = [0, 0, 1];
  const canvas = document.querySelector('#scene');
  const screen = canvas.getContext('2d', {alpha: false});
  const far = document.createElement('canvas'), veil = document.createElement('canvas');
  let ctx = screen, width, height, dpr, zoom, ox, oy, lift, portrait, grain;
  let hitAreas = [], seed = 8910;
  const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const sum = (p, q, k = 1) => [p[0] + k*q[0], p[1] + k*q[1], p[2] + k*q[2]];
  const shift = (p, x = 0, y = 0, z = 0) => [p[0]+x, p[1]+y, p[2]+z];
  const mix = (a,b,f) => a+(b-a)*f;
  const lerp = (a,b,f) => a.map((n,i) => mix(n,b[i],f));
  const project = ([x,y,z]) => [x*C + y*S, (y*C - x*S)*.5 - z*.8660254];
  const depth = ([x,y]) => y*C - x*S;
  const angle = p => [Math.cos(p), Math.sin(p), 0];
  const perp = v => [-v[1],v[0],0];
  const range = (n,low,hi) => Math.max(low, Math.min(hi,n));
  const cast = p => shift(p, 0, -180, lift);
  const gold = ['#ffde81','#d3923e','#96602d'];
  const limestone = ['#fff0c8','#f0c48d','#ca805c'];
  const trim = ['#fff9da','#ffdc9c','#de9569'];
  const red = ['#fa7951','#db492f','#9b2b24'];

  function gradient(x,y,x2,y2,stops) {
    const g = ctx.createLinearGradient(x,y,x2,y2);
    stops.forEach(([pos,color]) => g.addColorStop(pos,color));
    return g;
  }
  function fill(color) { ctx.fillStyle = color; ctx.fill(); }
  function stroke(color,line=1) { ctx.lineWidth=line; ctx.strokeStyle=color; ctx.stroke(); }
  function path(points,closed) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    if (closed) ctx.closePath();
  }
  function poly(points,color,border,size) {
    path(points,true); fill(color);
    if (border) stroke(border,size);
  }
  function line(points,color,size=1) { path(points); stroke(color,size); }
  function face(points,color,border,size) { poly(points.map(project),color,border,size); }
  function seam(points,color,size) { line(points.map(project),color,size); }
  function oval(x,y,rx,ry,color,border,size=1) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,TAU);
    if (color) fill(color);
    if (border) stroke(border,size);
  }
  function disk(p,r,color,border,size) { const [x,y]=project(p); oval(x,y,r,r*.5,color,border,size); }
  function glint(x,y,r,color) {
    poly([[x,y-r],[x+r*.17,y-r*.18],[x+r*.68,y],[x+r*.17,y+r*.18],
      [x,y+r],[x-r*.17,y+r*.18],[x-r*.68,y],[x-r*.17,y-r*.18]],color);
  }
  function halo(x,y,r,color) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'#ffee9d00');
    oval(x,y,r,r,g);
  }
  function plane(p,tangent,fn) {
    const [x,y]=project(p), [a,b]=project(tangent);
    ctx.save(); ctx.transform(a,b,0,.8660254,x,y); fn(); ctx.restore();
  }
  function rect(x,y,w,h,color) { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); }
  function slab(p,u,v,w,d,h,colors) {
    const a=sum(sum(p,u,-w*.5),v,-d*.5), b=sum(a,u,w), c=sum(b,v,d), e=sum(a,v,d);
    const side=(l,r,shade) => face([l,r,sum(r,UP,-h),sum(l,UP,-h)],shade,shade,.45);
    if (depth(u)>0) side(b,c,colors[1]); else side(a,e,colors[1]);
    if (depth(v)>0) side(e,c,colors[2]); else side(a,b,colors[2]);
    face([a,b,c,e],colors[0],colors[0],.45);
  }
  function box(p,w,d,h,colors=limestone) { slab(p,U,V,w,d,h,colors); }
  function drum(p,r,h,colors=gold) {
    const [x,y] = project(p);
    const g=gradient(x-r,0,x+r,0,[[0,colors[1]],[.16,colors[0]],[.33,colors[1]],[.72,colors[2]],[1,colors[1]]]);
    oval(x,y+h*.866,r,r*.5,g); rect(x-r,y,r*2,h*.866,g); disk(p,r,colors[0]);
  }
  function orb(p,r) {
    const [x,y]=project(p);
    const g = ctx.createRadialGradient(x-r*.4,y-r*.45,0,x,y,r);
    g.addColorStop(0,'#fffada'); g.addColorStop(.28,'#ffde7f'); g.addColorStop(.77,'#d58a32'); g.addColorStop(1,'#904320');
    oval(x,y,r,r,g);
  }
  function sunMark(x,y,r,ink) {
    oval(x,y,r*.54,r*.54,null,ink,r*.07);
    for(let i=0;i<16;i++){
      const a=i/16*TAU, ca=Math.cos(a), sa=Math.sin(a);
      line([[x+ca*r*.7,y+sa*r*.7],[x+ca*r*(i%2?.88:1),y+sa*r*(i%2?.88:1)]],ink,r*.073);
    }
    glint(x,y,r*.43,ink);
  }

  // Static painted sky and distant buildings are cached for each viewport.
  function city(x,y,s,opacity) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.globalAlpha=opacity;
    const dark='#48999b', bright='#fff1ca', shade='#c4d6be';
    function tower(x,y,w,h,dome=false) {
      rect(x,y,w,h,shade); rect(x,y,w*.35,h,bright);
      if (dome) {
        ctx.beginPath(); ctx.arc(x+w*.5,y,w*.5,Math.PI,TAU); fill('#65aaa5');
        rect(x+w*.5-1,y-w*.78,1.8,w*.3,bright);
        oval(x+w*.5,y-w*.78,2,2,bright);
      }
      rect(x-2,y,w+4,w*.08,bright);
      for (let i=0;i<3;i++) {
        const ax=x+w*(.46+i*.18), ay=y+w*.32;
        rect(ax,ay,w*.07,w*.23,dark);
        oval(ax+w*.035,ay,w*.035,w*.07,dark);
      }
    }
    tower(-75,-46,28,180); tower(-46,-82,35,180,true);
    tower(-10,-50,60,220); tower(38,-115,18,240,true);
    tower(59,-40,34,170); tower(-36,-12,134,170);
    for(let k=0;k<8;k++) {
      const px=-101+random()*209, py=-random()*53;
      oval(px,py,3+random()*2,14+random()*20,dark);
    }
    poly([[-120,0],[90,0],[135,32],[172,144],[-181,144],[-170,56]],'#74abaa');
    ctx.restore();
  }
  function cloud(x,y,w,h,light,alpha) {
    ctx.save(); ctx.translate(x,y); ctx.scale(w,h); ctx.globalAlpha=alpha;
    ctx.beginPath(); ctx.moveTo(-.5,0);
    ctx.bezierCurveTo(-.41,-.04,-.42,-.49,-.29,-.44);
    ctx.bezierCurveTo(-.25,-.91,-.17,-.70,-.14,-.68);
    ctx.bezierCurveTo(-.07,-1.23,.1,-1.07,.15,-.54);
    ctx.bezierCurveTo(.27,-.7,.32,-.32,.34,-.19);
    ctx.bezierCurveTo(.45,-.18,.44,-.04,.5,0);
    ctx.bezierCurveTo(.21,.02,.02,.06,-.5,0); fill(light); ctx.restore();
  }
  function backdrop() {
    seed=2381;
    const w=width,h=height, unit=Math.min(w/1040,h/670);
    rect(0,0,w,h,gradient(0,0,0,h,[[0,'#4eafaf'],[.33,'#89cdbe'],[.65,'#efddae'],[1,'#faeacc']]));
    const sx=portrait ? w*.255 : ox-zoom*338, sy=portrait ? Math.min(h*.213,oy-375*zoom) : oy-zoom*231;
    const radius=portrait ? Math.min(w*.115,h*.076) : 72*zoom;
    halo(sx,sy,radius*3.9,'#ffef9c9c');
    for(let i=0;i<3;i++) oval(sx,sy,radius*(1.09+i*.17),radius*(1.09+i*.17),null,'#fff4c573',i?.7:1.3);
    for(let i=0;i<48;i++){
      const a=i*TAU/48, x=Math.cos(a)*radius,y=Math.sin(a)*radius;
      const len=i%12===0?1.64:i%4===0?1.35:1.29;
      line([[sx+1.23*x,sy+1.23*y],[sx+x*len,sy+y*len]],'#ffefbb9c',.85);
    }
    oval(sx,sy,radius,radius,gradient(sx,sy-radius,sx,sy+radius,[[0,'#fffde4'],[.6,'#fff0ae'],[1,'#ffce78']]));
    for(let i=0;i<35;i++){
      const x=random()*w,y=(.12+random()*.42)*h,len=(40+random()*220)*unit;
      rect(x-len*.5,y,len,(1+random()*3)*unit,gradient(x-len*.5,0,x+len*.5,0,[[0,'#fff1c600'],[.55,'#fff3c54c'],[1,'#fff4d000']]));
    }
    for(let i=0;i<13;i++) cloud(random()*w,h*(.28+random()*.36),w*(.1+.35*random()),(7+random()*39)*unit,'#fff2ce',.23+random()*.24);
    for(let layer=0;layer<3;layer++){
      const y0=oy+zoom*(layer*34-82);
      const points=[[0,h]];
      for(let i=0;i<=55;i++){
        const f=i/55;
        const ridge=30*Math.sin(f*12+layer*7)+16*Math.cos(f*23-layer*3)+random()*17;
        points.push([f*w,y0+zoom*(ridge-65*Math.pow(2*f-1,4))]);
      }
      points.push([w,h]);
      poly(points,['#8bbfb385','#69a9a487','#519b9d88'][layer]);
    }
    city(.075*w,oy-33*zoom,unit*.85,.6);
    city(.91*w,oy-53*zoom,unit*1.03,.72);
    city(.72*w,oy+14*zoom,unit*.54,.5);
    for(let i=0;i<14;i++) cloud(random()*w,oy+zoom*(25+random()*106),w*(.19+random()*.34),unit*(20+random()*46),'#fff2cd',.34);
    rect(0,oy+zoom*27,w,h,gradient(0,oy+zoom*27,0,h,[[0,'#7db8ab'],[.3,'#9cc5af'],[1,'#f3d9ae']]));
    for(let i=0;i<206;i++){
      const x=random()*w,y=oy+zoom*(29+random()*230);
      rect(x,y,(2+random()*53)*unit,(.44+random()*.92)*unit,'#fff4cb75');
    }
    for(let i=0;i<25;i++){
      const x=sx+unit*(random()-.5)*95;
      rect(x,oy+zoom*(31+i*3.5),unit*random()*65,unit*(.6+random()*2.2),'#fff7c0ce');
    }
    // A far aqueduct receding into haze.
    ctx.save(); ctx.globalAlpha=.4;
    const ay=oy+zoom*62;
    rect(0,ay,w,10*zoom,'#5d9995');
    rect(0,ay,w,2*zoom,'#fff1c9');
    for(let x=-15*zoom;x<w;x+=58*zoom){
      ctx.beginPath(); ctx.moveTo(x,ay+8*zoom);
      ctx.lineTo(x+58*zoom,ay+8*zoom); ctx.lineTo(x+58*zoom,ay+140*zoom);
      ctx.lineTo(x+51*zoom,ay+140*zoom);
      ctx.arc(x+29*zoom,ay+36*zoom,22*zoom,0,Math.PI,true);
      ctx.lineTo(x+7*zoom,ay+140*zoom); ctx.lineTo(x,ay+140*zoom); fill('#518e8a');
    }
    ctx.restore();
    for(let i=0;i<9;i++) cloud(random()*w,oy+zoom*(140+random()*64),w*(.22+random()*.35),unit*(45+random()*69),'#fff2d6',.4);
  }
  function foreground() {
    seed=9821;
    const w=width, h=height, low=h-(portrait?244:Math.min(153,h*.2));
    const start=Math.max(0,Math.min(low-35,oy+zoom*119));
    const end=Math.max(start+45,low+42);
    rect(0,start,w,h,gradient(0,start,0,end,[[0,'#ffe9c300'],[.43,'#ffedcb70'],[.79,'#fff0d6ed'],[1,'#fff2dc']]));
    for(let i=0;i<14;i++){
      const f=random(), y=low+65+random()*34;
      cloud(f*w,y,w*(.16+random()*.37),(1+Math.abs(f-.5)*2)*(36+random()*42),'#fff3db',.25+random()*.45);
    }
    rect(0,low+28,w,h,gradient(0,low+28,0,h,[[0,'#fff0d300'],[.75,'#fff2dc'],[1,'#fff1d8']]));
    const paper = document.createElement('canvas');
    paper.width=paper.height=160;
    const g=paper.getContext('2d'), data=g.createImageData(160,160);
    for(let i=0;i<data.data.length;i+=4) {
      const a=random();
      data.data[i]=data.data[i+1]=data.data[i+2]=a>.5?255:24;
      data.data[i+3]=Math.abs(a-.5)*17;
    }
    g.putImageData(data,0,0);
    grain=ctx.createPattern(paper,'repeat'); rect(0,0,w,h,grain);
  }
  function resize() {
    const rect=canvas.getBoundingClientRect();
    width=Math.max(1,rect.width); height=Math.max(1,rect.height);
    dpr=Math.min(window.devicePixelRatio || 1,2,Math.sqrt(4e6/(width*height)));
    portrait=height>width*1.06;
    const stacked=width<=790 && !(height<=630 && width>=height);
    const reserve=stacked ? Math.min(height*.38,height<=680?186:236) : 0;
    zoom=Math.min(width/(portrait?887:1040),(height-reserve)/(portrait?685:700));
    ox=width*.5; oy=portrait ? (height-reserve)*.687+15 : (height-reserve)*.556;
    lift=portrait?range((oy-height*.275)/zoom/.866-98,180,405):185;
    for(const c of [canvas,far,veil]) {
      c.width=Math.round(width*dpr); c.height=Math.round(height*dpr);
    }
    ctx=far.getContext('2d'); ctx.scale(dpr,dpr); backdrop();
    ctx=veil.getContext('2d'); ctx.scale(dpr,dpr); foreground();
    ctx=screen; ctx.lineJoin='round'; ctx.lineCap='round';
  }
  function archPath(w,height,spring,r) {
    ctx.beginPath();
    ctx.moveTo(0,0); ctx.lineTo(w,0); ctx.lineTo(w,height);
    ctx.lineTo(w*.5+r,height); ctx.arc(w*.5,spring,r,0,Math.PI,true);
    ctx.lineTo(w*.5-r,height); ctx.lineTo(0,height); ctx.closePath();
  }
  function arcade(p,axis,w,h,gap,rise,bright=false,count=1,material='sand') {
    const isRed=material==='red';
    const spacing=w/count, r=gap*.5;
    plane(p,axis,()=>{
      for(let i=0;i<count;i++) {
        ctx.save(); ctx.translate(i*spacing,0);
        const outer = isRed ? (bright?'#db452b':'#ac2d24') : (bright?'#f4c38b':'#d18a61');
        const mid = isRed ? (bright?'#ed5430':'#c63421') : (bright?'#ffe0ab':'#eba578');
        const inner = isRed?'#751f20':'#975445';
        ctx.save();
        ctx.beginPath(); ctx.rect(0,0,spacing,h); ctx.clip();
        ctx.translate(bright?5:-8,-2);
        archPath(spacing,h+4,rise,r); fill(inner);
        ctx.restore();
        archPath(spacing,h,rise,r);
        fill(gradient(0,0,0,h,[[0,outer],[.4,mid],[1,outer]]));
        ctx.save(); ctx.clip();
        if (!isRed) {
          poly([[0,0],[spacing,0],[spacing,h*.72]],bright?'#e7aa704a':'#984d3a28');
          for (let j=0;j<5;j++) rect(j%2*13,41+j*48,spacing*.32,.7,'#96503340');
          rect(0,0,spacing,9,bright?'#bd73465e':'#8c423e59');
          rect(spacing-3,0,3,h,'#8e4e3a32');
        }
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(spacing*.5+r+3,h);
        ctx.arc(spacing*.5,rise,r+3,0,Math.PI,true);
        ctx.lineTo(spacing*.5-r-3,h); stroke(isRed?'#ff8b516b':'#ffd89c77',1.5);
        if (!isRed) {
          for(let j=1;j<12;j++) {
            const a=-j*Math.PI/12;
            line([[spacing*.5+(r+3)*Math.cos(a),rise+(r+3)*Math.sin(a)],
              [spacing*.5+(r+13)*Math.cos(a),rise+(r+13)*Math.sin(a)]],'#95543b4a',.9);
          }
        }
        ctx.restore();
      }
    });
  }
  function banner(p,axis,w,h) {
    plane(p,axis,()=>{
      poly([[-w*.5,0],[w*.5,0],[w*.5,h-12],[0,h],[-w*.5,h-12]],'#a82b21');
      rect(-w*.5,0,w,h-13,gradient(-w*.5,0,w*.5,0,[[0,'#cc3b27'],[.46,'#ed5c32'],[1,'#98271e']]));
      line([[-w*.39,0],[-w*.39,h-17],[0,h-8],[w*.39,h-17],[w*.39,0]],'#ffba57',1);
      sunMark(0,h*.38,w*.31,'#ffdf83');
      rect(-w*.7,-2,w*1.4,4,'#eeb054');
      rect(-w*.7,-2,w*1.4,1,'#ffe898');
    });
  }
  function tree(p,size) {
    const [x,y]=project(p);
    ctx.save(); ctx.translate(x,y); ctx.scale(size,size);
    rect(-2,-24,4,24,'#784931');
    ctx.beginPath(); ctx.moveTo(0,-124);
    ctx.bezierCurveTo(-3,-107,-15,-67,-14,-36);
    ctx.bezierCurveTo(-13,-3,13,-4,14,-37);
    ctx.bezierCurveTo(16,-65,5,-112,0,-124);
    fill(gradient(-12,-34,13,-40,[[0,'#56855b'],[.41,'#23675b'],[1,'#103f43']]));
    ctx.restore();
  }
  function tower(anchor,side) {
    const w=220,d=165;
    const c=shift(anchor,side*w*.5);
    const [x,y,z]=c;
    const q=shift(c,-w*.5+14,-d*.5+14,-32);
    const deep=portrait?725:458;
    // Open arcades and recessed pilasters below the two landing stones.
    arcade(q,V,d-28,deep,82,84,true);
    arcade(shift(q,0,d-28),U,w-28,deep,110,101);
    box(shift(c,0,0,-23),w-14,d-14,10);
    box(shift(c,0,0,-19),w-5,d-5,6,trim);
    box(shift(c,0,0,-14),w-12,d-12,6);
    box(shift(c,0,0,-10),w,d,5,trim);
    box(c,w,d,11);
    const farX=side*(w*.5-12);
    for(let i=-1;i<=1;i++) {
      const strip=shift(c,i*49,-d*.5,1);
      seam([strip,shift(strip,0,d)],'#ca9d704d',.9);
    }
    for (let s of [-1,1]) {
      seam([shift(c,-w*.5+6,s*(d*.5-6),1),shift(c,w*.5-6,s*(d*.5-6),1)],'#e4b785',1);
    }
    if (side<0) {
      banner(shift(c,-w*.5-1,4,-6),V,51,119);
      for(let n=0;n<9;n++) {
        box(shift(c,-w*.5+24,90+n*11,-8-n*10),50,12,23,trim);
      }
      face([shift(c,-94,-62,1),shift(c,-51,-61,1),shift(c,-20,-24,1),shift(c,-79,-41,1)],'#bf805962');
      box(shift(c,farX+24,-55,9),67,38,10,trim);
      tree(shift(c,-82,-59,9),.92); tree(shift(c,-60,-54,9),.62);
      box(shift(c,-94,53,18),22,22,18); orb(shift(c,-94,53,24),6.5);
    } else {
      banner(shift(c,71,d*.5+1,-7),U,36,118);
      box(shift(c,84,63,18),21,21,18); orb(shift(c,84,63,24),6.5);
      box(shift(c,84,-63,18),21,21,18); orb(shift(c,84,-63,24),6.5);
    }
    const edge=shift(anchor,side*7,0,1.3);
    box(edge,16,69,2,gold);
    box(shift(edge,side*9,0,.4),2,69,2,gold);
    for(const v of [-34,34]){
      drum(shift(edge,0,v,4),5,4);
      orb(shift(edge,0,v,7),3.7);
    }
  }
  function marker(p,ready,t) {
    const [x,y]=project(p);
    const r=ready?8:6;
    halo(x,y,ready?32:22,'#fff697b0');
    glint(x,y,r+Math.cos(t*2.7),ready?'#fffbd9':'#fff4c4');
  }
  function portal(end,lit,time) {
    const p=shift(end,120);
    const width=115, r=width*.5, spring=91;
    const points=[];
    for (let i=0;i<=32;i++) {
      const a=i/32*Math.PI;
      points.push(shift(p,0,-r*Math.cos(a),spring+r*Math.sin(a)));
    }
    face([shift(p,0,-r,1),shift(p,36,-r,1),shift(p,87,-23,1),shift(p,77,r,1),shift(p,0,r,1)],'#99504055');
    face([shift(p,0,r),shift(p,34,r),shift(p,34,r,spring),shift(p,0,r,spring)],'#c77555');
    for(let i=1;i<points.length;i++){
      const color=i<10?'#ffefbf':i<17?'#ffe3a2':i<23?'#f1be83':'#ce855e';
      face([points[i-1],points[i],shift(points[i],34),shift(points[i-1],34)],color,color,.6);
    }
    plane(p,V,()=>{
      function gate(radius,color) {
        ctx.beginPath(); ctx.moveTo(-radius,0);
        ctx.arc(0,-spring,radius,Math.PI,TAU); ctx.lineTo(radius,0); ctx.closePath(); fill(color);
      }
      gate(r,'#fff0c2'); gate(r-4,'#edba7c'); gate(r-6,'#ffe5a7');
      gate(r-13,'#be3825'); gate(r-19,'#ffbe54'); gate(r-21,'#8c271f');
      gate(r-25,gradient(0,-130,0,0,lit ? [[0,'#ffc252'],[1,'#fffced']]:[[0,'#133b42'],[1,'#26605e']]));
      sunMark(0,-68,19,lit?'#fffcea':'#ffce70');
      line([[0,-100],[0,-88]],'#ffcb69',1);
      line([[0,-45],[0,-21]],'#ffcb69',1);
    });
    for(const s of [-1,1]){
      box(shift(p,14,s*(r-8),13),40,23,13,trim);
      box(shift(p,14,s*(r-8),spring+2),40,22,5,trim);
    }
    const top=shift(p,14,0,spring+r);
    drum(shift(top,0,0,5),9,7); orb(shift(top,0,0,14),10);
    if(lit){
      const [x,y]=project(shift(p,0,0,56));
      halo(x,y,78+5*Math.sin(time*2),'#fff3b599');
      for(let i=0;i<7;i++){
        const f=(time*.24+i*.17)%1;
        glint(x+Math.cos(i*23)*17,y+40-f*107,1+Math.sin(f*Math.PI)*3,'#fff4ce');
      }
    }
  }
  function spindle(center,small) {
    const c=cast(center), wide=small?36:50;
    const p=shift(c,0,0,-103);
    const h=lift+450;
    box(shift(p,0,0,-18),wide*1.42,wide*1.42,h,['#ffd991','#f3c089','#c07450']);
    box(shift(p,0,0,-25),wide*1.07,wide*1.51,h,['#edb078','#dca775','#a45a44']);
    box(shift(p,0,0,-17),wide*1.62,wide*1.62,11,limestone);
    box(shift(p,0,0,-12),wide*1.55,wide*1.55,6,gold);
    box(p,wide*1.87,wide*1.87,13,trim);
    drum(shift(p,0,0,6),wide*.91,7);
    drum(shift(p,0,0,11),wide*.74,6,['#e85a30','#c8492a','#923629']);
    drum(shift(p,0,0,18),wide*.6,7);
    drum(shift(c,0,0,-37),wide*.24,50);
    drum(shift(c,0,0,-57),wide*.49,9);
    drum(shift(c,0,0,-42),wide*.75,16);
  }
  function aqueduct(p,q,depthSize,stairs) {
    const dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy);
    const u=[dx/l,dy/l,0], v=perp(u);
    const front=depth(v)>0?1:-1, edge=depth(u)>0?1:-1;
    const m=lerp(p,q,.5), w=depthSize;
    if(stairs){
      const n=Math.max(2,Math.round(Math.abs(q[2]-p[2])/7));
      const ordered=Array.from({length:n},(_,i)=>i);
      if(edge<0) ordered.reverse();
      for(const i of ordered){
        const a=lerp(p,q,i/n), b=lerp(p,q,(i+1)/n), c=lerp(a,b,.5);
        slab(c,u,v,l/n+.5,w,49,red);
        const lip=sum(c,u,(q[2]>p[2]?-1:1)*l/n*.43);
        slab(shift(lip,0,0,1),u,v,3,w,2,gold);
      }
    } else {
      const num=Math.max(1,Math.floor(l/76));
      const spacing=l/num, radius=Math.min(25,spacing*.315);
      if(l>68){
        const f=sum(p,v,front*w/2), e=sum(m,u,edge*l/2);
        const endLeft=sum(e,v,-w/2), endRight=sum(e,v,w/2);
        const drawEnd=()=>face([endLeft,endRight,shift(endRight,0,0,-55),shift(endLeft,0,0,-55)],'#9e2a20');
        if (depth(u)<0) drawEnd();
        if (Math.abs(project(u)[0])>.003)
          arcade(f,u,l,55,radius*2,43,front<0,num,'red');
        if (depth(u)>=0) drawEnd();
        for(const s of [-1,1]){
          const a=sum(e,v,s*(w/2-5));
          seam([a,shift(a,0,0,-51)],'#ffb85d',1.6);
        }
      } else slab(m,u,v,l,w,46,red);
      slab(shift(m,0,0,3),u,v,l+1,w+2,8,['#fc7750','#ed4d2a','#bd3122']);
      slab(shift(m,0,0,5),u,v,l+2,w+2,2,['#ed5b33','#ff9965','#ff8a4c']);
      for(const s of [-1,1]) {
        const a=sum(shift(p,0,0,5.5),v,s*(w*.5-4));
        seam([a,sum(a,u,l)],'#ffb564',1.35);
      }
    }
    for (const [j,point] of [p,q].entries()){
      const cap=sum(point,u,j?-7:7);
      slab(shift(cap,0,0,6),u,v,5,w+3,8,gold);
    }
  }
  function segments(nodes) {
    return nodes.slice(1).map((q,i)=>({p:nodes[i],q})).sort((a,b)=>depth(lerp(a.p,a.q,.5))-depth(lerp(b.p,b.q,.5)));
  }
  function sculpture(piece,index,total,selected,t,active) {
    const nodes=piece.points.map(cast), pivot=cast(piece.pivot);
    const w=total>1?46:57;
    const areas=[];
    for(const {p,q} of segments(nodes)){
      aqueduct(p,q,w,p[2]!==q[2]);
      areas.push([project(p),project(q)]);
    }
    for(const p of nodes.slice(1,-1)){
      drum(shift(p,0,0,5),w*.52,52,['#fa7951','#e74e2e','#b82e20']);
      drum(shift(p,0,0,6),w*.51,3);
    }
    const hub=shift(pivot,0,0,10),r=total>1?23:31;
    drum(hub,r,12); drum(shift(hub,0,0,2.5),r*.82,3,['#b43120','#a13f28','#842c20']);
    disk(shift(hub,0,0,3),r*.67,'#17464b','#ffca65',1.5);
    const pos=shift(hub,0,0,6);
    orb(pos,7);
    if(selected && active){
      const cx=shift(hub,0,0,4);
      disk(cx,r+6,null,'#fff1b6cb',1);
      for(let i=0;i<8;i++){
        const a=angle(i*TAU/8);
        seam([sum(cx,a,r+4),sum(cx,a,r+10)],'#fffbd8',1.8);
      }
    }
    let label=null;
    if(total>1) {
      const [x,y]=project(hub);
      line([[x,y-8],[x,y-33]],'#fff7cb',1);
      const size=Math.max(13,10/zoom);
      label=[x,y-33-size];
      oval(...label,size,size,selected?'#164347':'#fff3cf','#fff1bb',1.5);
      ctx.fillStyle=selected?'#fff3cf':'#164347'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.font='600 '+size*1.14+'px sans-serif'; ctx.fillText(index+1,label[0],label[1]+.5);
    }
    hitAreas.push({index,areas,label});
  }
  function shadow(piece,lit,selected,t) {
    const w=48;
    const dark=lit?['#225254','#123840','#102c3b']:['#22444b','#1a3945','#162f3d'];
    const ink=lit?'#ffe698':selected?'#8fbbb2':'#65928f';
    for (const {p,q} of segments(piece.points)) {
      const l=Math.hypot(q[0]-p[0],q[1]-p[1]);
      const u=[(q[0]-p[0])/l,(q[1]-p[1])/l,0],v=perp(u);
      const n=Math.max(1,Math.round(Math.abs(q[2]-p[2])/7));
      const order=Array.from({length:n},(_,i)=>i);
      if(depth(u)<0) order.reverse();
      for(const i of order){
        const a=lerp(p,q,i/n),b=lerp(p,q,(i+1)/n);
        const m=lerp(a,b,.5);
        slab(m,u,v,l/n+.5,w,13,dark);
        for(const s of [-1,1]) {
          const e=sum(sum(m,u,-l/n*.5),v,s*(w*.5-3));
          seam([e,sum(e,u,l/n)],ink,lit?1.7:1);
        }
        if(n>1){
          const e=sum(m,u,-l/n*.5);
          seam([sum(e,v,-w*.5),sum(e,v,w*.5)],ink,.9);
        }
      }
      if(lit){
        ctx.save(); ctx.setLineDash([3,8]); ctx.lineDashOffset=-t*15;
        seam([shift(p,0,0,2),shift(q,0,0,2)],'#ffdf8eb0',1.3); ctx.restore();
      }
    }
    for(const p of piece.points.slice(1,-1)) {
      drum(p,w*.5,13,dark); disk(shift(p,0,0,.5),w*.35,null,ink,1);
    }
    for(const p of [piece.points[0],piece.points.at(-1)]) {
      disk(shift(p,0,0,1),8,ink);
      disk(shift(p,0,0,2),4,lit?'#fffad3':'#18474d');
    }
  }
  function rays(piece,t,opacity) {
    ctx.save(); ctx.globalAlpha=opacity;
    for(const p of [piece.points[0],piece.points.at(-1)]){
      const a=cast(p), b=shift(a,0,0,-48);
      const [x1,y1]=project(a), [x2,y2]=project(p);
      poly([[x1-20,y1],[x1+20,y1],[x2+20,y2],[x2-20,y2]],
        gradient(x1,y1,x2,y2,[[0,'#fff3ba78'],[1,'#fff4c117']]));
      ctx.setLineDash([3,5]); seam([b,p],'#fffdce',1.15); ctx.setLineDash([]);
      for(let i=0;i<3;i++) {
        const f=(.21*t+.3333*i)%1;
        const [x,y]=project(lerp(b,p,f));
        glint(x,y,1+2*Math.sin(f*Math.PI),'#fffce1');
      }
    }
    ctx.restore();
  }
  function visitor(pos,t,walking,fade) {
    const [x,y]=project(pos);
    const step=walking?Math.sin(t*14):0;
    ctx.save(); ctx.globalAlpha=fade;
    ctx.translate(x,y);
    const scale=portrait?1.26:1.04;
    ctx.scale(scale,scale);
    oval(3,0,15,4,'#102e3e52');
    for(let i of [-1,1]){
      const foot=i*(3+step*4);
      line([[i*3,-11],[foot,-1],[foot+3,-1]],'#312f32',3);
    }
    ctx.translate(0,-Math.abs(step)*2);
    const sway=Math.cos(t*2)*2;
    ctx.beginPath(); ctx.moveTo(-2,-30);
    ctx.bezierCurveTo(-14,-33,-20,-23+sway,-32,-32+sway);
    ctx.bezierCurveTo(-21,-17+sway,-14,-27,-3,-25); fill('#c33120');
    poly([[-5,-31],[-13,-7],[-2,-4],[11,-8],[6,-31]],'#a2241e');
    poly([[-5,-31],[-13,-7],[-5,-6],[2,-31]],'#fa522c');
    line([[-11,-10],[-3,-7],[10,-10]],'#ffbc56',1.25);
    oval(0,-40,10,11,'#fff5cf');
    oval(4,-39,7,8,'#e1a45c');
    oval(5,-39,6.4,6.8,'#1c373b');
    oval(8,-40,1.15,1.35,'#fff6d5');
    line([[-7,-31],[2,-29],[8,-31]],'#ffba4a',3.3);
    oval(-3,-51,2.4,2.4,'#ffb93d');
    ctx.restore();
  }
  function birds(t) {
    for(let i=0;i<5;i++){
      const x=ox+zoom*(186+i*27+11*Math.sin(t*.14+i*.7));
      const y=oy-zoom*(286+[0,27,17,40,12][i]+2*Math.sin(t*.47+i));
      const r=zoom*(i%2?7:5), a=Math.cos(t*2+i)*.3;
      ctx.beginPath(); ctx.moveTo(x-r,y-r*(.6+a));
      ctx.quadraticCurveTo(x-r*.21,y-r*.6,x,y);
      ctx.quadraticCurveTo(x+r*.36,y-r*.68,x+r,y-r*(.4+a));
      stroke('#245550b8',Math.max(1,1.4*zoom));
    }
  }
  function render(level,pieces,selected,lit,person,t,playing) {
    hitAreas=[];
    ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(far,0,0);
    ctx.setTransform(dpr,0,0,dpr,0,0); birds(t);
    ctx.translate(ox,oy); ctx.scale(zoom,zoom);
    for(const piece of pieces.slice().reverse()) spindle(piece.pivot,pieces.length>1);
    tower(level.end,1); portal(level.end,lit,t);
    pieces.forEach((p,i)=>rays(p,t,i===selected?.94:.38));
    for(let i=pieces.length-1;i>=0;i--) shadow(pieces[i],lit,i===selected,t);
    tower(level.start,-1);
    for(const p of [level.start,level.end]) marker(shift(p,0,0,6),lit,t);
    visitor(person.pos,t,person.walking,person.fade);
    pieces.map((piece,i)=>({piece,i})).sort((a,b)=>depth(a.piece.pivot)-depth(b.piece.pivot))
      .forEach(({piece,i})=>sculpture(piece,i,pieces.length,i===selected,t,playing));
    for(let i=0;i<23;i++){
      const x=Math.cos(i*107.54)*404+Math.sin(t*.28+i)*9;
      const y=168-(t*8+i*57.235)%490;
      const size=1.6+Math.cos(i*13.4+t*1.6)*1.3;
      glint(x,y,size,'#fffde1ba');
    }
    ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(veil,0,0);
  }
  function pick(px,py) {
    const x=(px-ox)/zoom, y=(py-oy)/zoom;
    let best=-1, distance=Math.max(50,22/zoom);
    for (const {index,areas,label} of hitAreas) {
      if(label && Math.hypot(label[0]-x,label[1]-y)<Math.max(20,19/zoom)) return index;
      for(const [a,b] of areas) {
        const dx=b[0]-a[0], dy=b[1]-a[1];
        const f=range(((x-a[0])*dx+(y-15-a[1])*dy)/(dx*dx+dy*dy),0,1);
        const d=Math.hypot(x-a[0]-dx*f,y-15-a[1]-dy*f);
        if(d<=distance) { best=index; distance=d; }
      }
    }
    return best;
  }
  return {resize,render,pick};
})();

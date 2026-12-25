'use strict';

const Lithograph = (() => {
  const TAU = 2 * Math.PI;
  const { cos, sin, abs, min, max, floor, hypot } = Math;
  const sky = document.getElementById('sky');
  const stage = document.getElementById('stone');
  const dark = '#1c454c';
  const cream = '#fff6db';
  const limestone = ['#fff3d4', '#edbf8b', '#528286'];
  const sunny = ['#fff9e0', '#f4d09b', '#739b97'];
  const cool = ['#a1c0ae', '#71918a', '#2b5961'];
  const deep = ['#4c7472', '#345e60', '#1d454c'];
  const brass = ['#ffda78', '#cf8335', '#86532b'];
  const iron = ['#ad7737', '#8e4a25', '#563627'];
  const vermilion = ['#ff7340', '#cd4329', '#8d2a23'];
  let W, H, U, ox, oy, pixel, c, seed, time, plan;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  function paint(fill, ink, lw = .012) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); }
  }
  function poly(points, fill, ink, width, close = true) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    if (close) c.closePath();
    paint(fill, ink, width);
  }
  function line(a,b,ink,w) { poly([a,b], null, ink, w, false); }
  function rect(x,y,w,h,fill) { c.fillStyle = fill; c.fillRect(x,y,w,h); }
  function oval(x,y,rx,ry,fill,ink,w) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU); paint(fill,ink,w);
  }
  function grad(y, end, stops) {
    const g = c.createLinearGradient(0,y,0,end);
    for (const [k,v] of stops) g.addColorStop(k,v);
    return g;
  }
  function star(x,y,r,ink) {
    poly([[x,y-r],[x+r*.17,y-r*.2],[x+r*.74,y],[x+r*.17,y+r*.17],
      [x,y+r],[x-r*.17,y+r*.17],[x-r*.74,y],[x-r*.17,y-r*.2]],ink);
  }
  function paperGrain() {
    const tex = document.createElement('canvas');
    tex.width = tex.height = 256;
    const t = tex.getContext('2d');
    const data = t.createImageData(256,256);
    for(let i=0;i<data.data.length;i+=4) {
      const v = floor(random()*256);
      data.data.set([v,v,v,255],i);
    }
    t.putImageData(data,0,0);
    document.getElementById('paper').style.backgroundImage = 'url(' + tex.toDataURL() + ')';
  }
  function cloud(x,y,r,alpha) {
    c.save(); c.globalAlpha = alpha;
    c.translate(x,y); c.scale(r,r);
    c.beginPath();
    c.moveTo(-1.6,0);
    c.bezierCurveTo(-1.43,-.035,-1.23,-.01,-1.02,-.08);
    c.bezierCurveTo(-.92,-.22,-.8,-.25,-.6,-.23);
    c.bezierCurveTo(-.54,-.48,-.38,-.55,-.15,-.51);
    c.bezierCurveTo(.12,-1.05,.72,-.83,.77,-.32);
    c.bezierCurveTo(.9,-.35,1.05,-.28,1.15,-.16);
    c.bezierCurveTo(1.33,-.18,1.54,-.07,1.68,-.06);
    c.lineTo(1.9,0); c.closePath();
    paint(grad(-.78,.05,[[0,'#fffceb'],[1,'#fffae5c4']]));
    for(let i=0;i<5;i++) rect(-1.7+random()*2,.012+i*.032,.45+random()*1.1,.015,'#fff9e2b0');
    c.restore();
  }
  function horizon(x,y,r,side,alpha) {
    c.save(); c.translate(x,y); c.scale(r*side,r); c.globalAlpha = alpha;
    const color = '#55969a';
    c.beginPath(); c.moveTo(-1,0); c.lineTo(-1,-1.9);
    c.lineTo(.18,-1.9); c.lineTo(.18,-.82);
    c.lineTo(.38,-.82); c.lineTo(.38,-1.12);
    c.lineTo(.52,-1.12); c.lineTo(.52,-.64);
    c.lineTo(3.1,-.64); c.lineTo(3.1,-.81);
    c.lineTo(3.27,-.81); c.lineTo(3.27,-.29);
    c.lineTo(3.37,-.29); c.lineTo(3.37,0);
    for(let i=5;i>=0;i--) {
      const a=.52+i*.43;
      c.lineTo(a+.38,0); c.lineTo(a+.38,-.28);
      c.arc(a+.19,-.28,.19,0,-Math.PI,true); c.lineTo(a,0);
    }
    c.closePath(); paint(color);
    rect(.47,-.67,2.77,.018,color);
    for(let i=0;i<6;i++) rect(i*.36+.19,-.35-random()*.2,.04,.3,color);
    rect(.39,-1.18,.1,.06,color);
    poly([[.43,-1.17],[.435,-1.6],[.455,-1.17]],color);
    poly([[3.12,-.81],[3.18,-.96],[3.25,-.81]],color);
    c.globalAlpha = alpha*.46;
    for(let i=0;i<30;i++) rect(random()*3, random()*.25,random()*.64,.009,color);
    c.restore();
  }
  function skyPrint(index) {
    seed = 3921+index;
    c = sky.getContext('2d', {alpha:false});
    c.setTransform(pixel,0,0,pixel,0,0);
    const v = min(H,W*.94);
    const sea = H*.695;
    const top = ['#68b9c3','#6dacbd','#81c4b8','#6a9eba','#5399a9'][index];
    const tide = ['#9bd4cf','#9fcfda','#b1d5bc','#acc7d6','#92c7c0'][index];
    const haze = ['#d7e6cb','#d2e6df','#f4e3b2','#ebdbcb','#f5d79f'][index];
    rect(0,0,W,H,grad(0,H,[[0,top],[.35,tide],[.60,haze],[.695,'#fff1cf'],[1,'#b3d6c6']]));
    const sx = W*(W<H ? .762 : .756), sy = H*(W<H ? .216 : .26);
    const r = v*(W<H ? .137 : .113);
    const halo = c.createRadialGradient(sx,sy,r*.7,sx,sy,r*3.1);
    halo.addColorStop(0,'#fff1bc55'); halo.addColorStop(1,'#ffffe000');
    rect(0,0,W,H,halo);
    oval(sx,sy,r,r,grad(sy-r,sy+r,[[0,'#fffbe1'],[1,'#ffe7ae']]));
    oval(sx,sy,r*1.13,r*1.13,null,'#fff6d8c0',1);
    oval(sx,sy,r*1.46,r*1.46,null,'#fff6d883',.8);
    star(sx+r*1.135,sy-r*.922,r*.076,'#fff8dd');
    oval(sx-r*1.06,sy+r*.392,2.5,2.5,cream);
    cloud(W*.14,H*.365,v*.105,.56);
    cloud(-v*.035,H*.43,v*.215,.76);
    cloud(W*.916,H*.392,v*.104,.43);
    cloud(W*1.02,H*.5,v*.208,.68);
    cloud(W*.27,H*.52,v*.074,.47);
    cloud(W*.76,H*.58,v*.096,.6);
    for (let k=0;k<27;k++) {
      const x=random()*W, y=(.22+random()*.455)*H;
      rect(x,y,v*(.02+random()*.12),v*.0013,'#fffce661');
    }
    for (let i=0;i<110;i++) {
      const x=random()*W, y=.005+random()**3*.07, w=random()*.029*v;
      rect(x,sea-v*y,w,v*y,'#6ea59e24');
      if(i%4===0) rect(x+w*.29,sea-v*y*1.4,w*.3,v*y*.41,'#77afa426');
    }
    rect(0,sea,W,H-sea,grad(sea,H,[[0,'#abcfbc'],[.06,'#91c7be'],[.48,'#70b5b7'],[1,'#9bcbc1']]));
    rect(0,sea,W,1.25,'#fff8dabb');
    const water = c.createLinearGradient(sx-.22*v,0,sx+.22*v,0);
    water.addColorStop(0,'#fff3c500'); water.addColorStop(.5,'#fff3c56b'); water.addColorStop(1,'#fff3c500');
    rect(0,sea,W,H-sea,water);
    for(let i=0;i<820;i++) {
      const x = random()*W, y = random()**1.5;
      rect(x,sea+y*(H-sea),v*(.004+random()*.045)*(y+.4),random()*1+.35,i%3?'#fff5cd50':'#2e7d8520');
    }
    for(let i=0;i<225;i++){
      const y = random()**1.7;
      const x = sx + (random()-random())*v*(.09+.18*y);
      rect(x,sea+y*(H-sea),random()*v*.05,v*(.0007+random()*.0015),'#fff7d789');
    }
    horizon(0,sea+.026*v,.097*v,1,.4);
    horizon(W+.025*v,sea+.05*v,.086*v,-1,.49);
    for(const [x,y,h,w] of [[.084,.769,.17,.034],[.023,.835,.125,.061],[.913,.793,.15,.044],[.962,.76,.22,.022],[.868,.744,.074,.022]]) {
      const a = x*W, b=y*H, s=w*v, k=h*v;
      poly([[a-s,b],[a,b+s*.45],[a+s,b],[a+s,b-k],[a,b-k+s*.45],[a-s,b-k]],'#518f948a');
      poly([[a-s,b],[a,b+s*.45],[a,b-k+s*.45],[a-s,b-k]],'#fbe5b878');
      poly([[a-s,b-k],[a,b-k+s*.45],[a+s,b-k],[a,b-k-s*.45]],'#f9e9c2ba');
      for(let i=0;i<18;i++) rect(a-s*1.5+random()*s,b+s*.5+random()*s*1.5,random()*s*2,.8,'#45828977');
    }
    c.lineCap = 'round';
    for(const [x,y,size,tilt] of [[.225,.266,1,-.22],[.178,.233,.64,.12],[.196,.29,.51,-.14],[.84,.465,.66,.17],[.865,.436,.44,-.1],[.886,.459,.37,-.14]]) {
      c.save(); c.translate(W*x,H*y); c.rotate(tilt); const m = size*v*.017; c.scale(m,m);
      c.beginPath(); c.moveTo(-1,-.33); c.quadraticCurveTo(-.33,-.37,0,-.018);
      c.quadraticCurveTo(.2,-.44,1,-.45); c.quadraticCurveTo(.25,-.19,0,.165);
      c.quadraticCurveTo(-.46,-.2,-1,-.33); paint('#285760'); c.restore();
    }
  }

  // The drawing plane preserves both diagonals. Moving a block by (d,d,d)
  // changes its depth without changing the position of its print.
  const iso = ([x,y,z]) => [x-y,(x+y)*.5-z];
  const add = ([x,y,z],a=0,b=0,h=0) => [x+a,y+b,z+h];
  const dir = (p,k,d,h=0) => add(p, [0,1,0,-1][k]*d,[-1,0,1,0][k]*d,h);
  const local = (p,a,b,h=0) => add(p[0],a*p[1]-b*p[2],a*p[2]+b*p[1],h);
  const face = (ps,...rest) => poly(ps.map(iso),...rest);
  const edge = (a,b,color,width=.015) => line(iso(a),iso(b),color,width);
  function circle(p,r,fill,ink,lineWidth=.012) {
    const [x,y] = iso(p); oval(x,y,r*1.414,r*.707,fill,ink,lineWidth);
  }
  function box(p,w,d,h,mat=limestone,trim=false) {
    const a=add(p,-w/2,-d/2), b=add(p,w/2,-d/2), e=add(p,-w/2,d/2), f=add(p,w/2,d/2);
    const B=add(b,0,0,-h), F=add(f,0,0,-h), E=add(e,0,0,-h);
    face([e,f,F,E],mat[1]);
    face([b,f,F,B],mat[2]);
    face([a,b,f,e],mat[0]);
    if(trim) {
      edge(e,f,'#fffce78c'); edge(f,b,'#fffce782');
      edge(E,F,'#9b5b392e'); edge(F,B,'#163d4533');
    }
  }
  function rod(a,b,w,h,mat,trim) {
    const p = a.map((v,i)=>(v+b[i])/2);
    box(p,abs(a[0]-b[0])||w,abs(a[1]-b[1])||w,h,mat,trim);
  }
  function cylinder(p,r,h,mat) {
    const [x,y]=iso(p), w=r*1.414;
    const g=c.createLinearGradient(x-w,y,x+w,y);
    g.addColorStop(0,mat[1]); g.addColorStop(.22,mat[0]); g.addColorStop(.66,mat[1]); g.addColorStop(.69,mat[2]); g.addColorStop(1,mat[2]);
    oval(x,y+h,w,w*.5,g);
    rect(x-w,y,w*2,h,g);
    circle(p,r,mat[0]);
  }
  function steps(p,k,length,width,rise,n) {
    const run=length/n, h=rise/n;
    for(let j=0;j<n;j++) {
      const i = k===1||k===2 ? j : n-1-j;
      const q=dir(p,k,(i+.5)*run,(i+1)*h);
      box(q,k%2 ? run+.006 : width,k%2 ? width : run+.006,(i+1)*h+.28,limestone,true);
    }
  }
  // An arch is built from two open profiles joined by the underside of the vault.
  function arch(p,axis,width,depth,height,leg,band,mat=limestone) {
    const r=(width-2*leg)*.5;
    const pos = (a,b,z) => axis ? add(p,a,b,z) : add(p,b,a,z);
    const arc = (b,rad=r) => Array.from({length:25},(_,i) => {
      const angle=Math.PI*i/24;
      return pos(rad*cos(angle),b,-band-r+rad*sin(angle));
    });
    const surround = b => [pos(-width*.5,b,0),pos(width*.5,b,0),pos(width*.5,b,-height),
      pos(r,b,-height), ...arc(b),pos(-r,b,-height),pos(-width*.5,b,-height)];
    const b=depth/2, a=width/2;
    face(surround(-b),mat[2]);
    const front = arc(b), back = arc(-b);
    face([pos(-r,-b,-height),pos(-r,b,-height),front[24],back[24]],axis ? mat[2] : mat[1]);
    face([...back,...front.slice().reverse()],axis ? '#335b5d' : '#9a795f');
    face([pos(a,-b,0),pos(a,b,0),pos(a,b,-height),pos(a,-b,-height)],axis ? mat[2] : mat[1]);
    face(surround(b),axis ? mat[1] : mat[2]);
    face([pos(-a,b,0),pos(-a,-b,0),pos(a,-b,0),pos(a,b,0)],mat[0]);
    face(arc(b,r+.045),null,axis?'#ffe5b585':'#b0c1a68a',.023,false);
    edge(pos(-a,b,0),pos(a,b,0),'#fffbe299',.024);
  }
  function windowArch(p,axis,w,h,fill,border,weight=.014) {
    const pos = (a,z) => axis ? add(p,a,0,z) : add(p,0,a,z);
    const path = [pos(-w/2,0),pos(w/2,0)];
    for(let i=0;i<=24;i++) {
      const t=i*Math.PI/24; path.push(pos(cos(t)*w*.5,h-w*.5+sin(t)*w*.5));
    }
    face(path,fill,border,weight);
  }
  function post(p,height,r,mat=limestone) {
    box(add(p,0,0,height),r,r,height,mat);
    box(add(p,0,0,.13),r+.11,r+.11,.13,mat,true);
    box(add(p,0,0,height),r+.1,r+.1,.112,sunny,true);
  }
  function shadow(p,w,d,h) {
    const a=add(p,-w/2,d/2), b=add(p,w/2,d/2), f=add(p,w/2,-d/2);
    face([a,b,add(b,0,0,-h),add(a,0,0,-h*.35)],'#97562e45');
    face([b,f,add(f,0,0,-h),add(b,0,0,-h)],'#103d485c');
  }
  function finial(p,r) {
    const [x,y]=iso(p);
    circle(p,r*.7,'#96552c');
    oval(x,y-r*.72,r*.88,r*.88,'#c98039');
    oval(x-r*.21,y-r*.97,r*.58,r*.58,'#ffde81');
    oval(x-r*.36,y-r*1.14,r*.21,r*.21,'#fffada');
  }
  function streamer(p,h,w,axis=1) {
    const at = (a,v) => axis ? add(p,a,0,v) : add(p,0,a,v);
    const m=w*.5, tail=-h+w*.28;
    edge(at(-m-.09,.02),at(m+.09,.02),'#79502b',.044);
    face([at(-m,0),at(m,0),at(m,-h),at(0,tail),at(-m,-h)],axis?'#d94426':'#a13322');
    face([at(-m,0),at(-m*.6,0),at(-m*.78,-h*.9),at(-m,-h)],axis?'#ef5f32':'#be3d26');
    edge(at(m-.04,-.05),at(m-.04,-h+.13),'#ffbc5f',.015);
    const z=-w*1.05, d=w*.22;
    face([at(-d,z),at(0,z+d*1.5),at(d,z),at(0,z-d*1.5)],null,'#ffe7a4',.024);
    edge(at(0,z+d*1.85),at(0,z-d*1.85),'#ffe7a4',.018);
  }
  function tower(p,h,w,machine,ornament) {
    const t=add(p,0,0,machine?-.87:-.31);
    const base=add(p,0,0,-h);
    const height=t[2]-base[2];
    box(add(base,0,0,-.31),w*.48,w*.48,.18,cool);
    box(add(base,0,0,-.13),w*.72,w*.72,.19,limestone);
    box(base,w+.09,w+.09,.15,sunny,true);
    box(t,w,w,height,limestone);
    shadow(t,w,w,.37);
    if(height>1.3) {
      const wall1=add(base,0,w/2,.27), wall2=add(base,w/2,0,.27);
      const wh=height-.64;
      if(machine) {
        for(const x of [-.23,0,.23]) {
          const a=add(wall1,x*w), b=add(wall2,0,x*w);
          windowArch(a,1,w*.095,wh-.05,'#ac7750','#ffe3ad');
          windowArch(b,0,w*.095,wh-.05,'#29535c','#79a39c');
        }
      } else {
        windowArch(wall2,0,w*.58,wh,'#2e5a62','#92ae9d',.025);
        windowArch(add(wall2,0,-w*.048),0,w*.49,wh-.1,'#214450');
        windowArch(wall1,1,w*.55,wh,'#b07853','#ffe8b6',.026);
        windowArch(add(wall1,-w*.048),1,w*.455,wh-.1,'#4c6464');
        for(const a of [-1,1]) {
          edge(add(wall1,a*w*.4),add(wall1,a*w*.4,0,wh),'#fff3c98c',.021);
          edge(add(wall2,0,a*w*.4),add(wall2,0,a*w*.4,wh),'#416b70',.02);
        }
      }
      if(ornament) streamer(add(t,0,w*.5+.026,-.07),min(1.95,height-.35),w*.46);
    }
    box(add(t,0,0,.045),w+.08,w+.08,.135,sunny,true);
    box(add(t,0,0,.103),w+.18,w+.18,.077,machine?brass:limestone,true);
    if(machine) {
      cylinder(add(p,0,0,-.56),w*.54,.226,iron);
      cylinder(add(p,0,0,-.52),w*.565,.075,brass);
      cylinder(add(p,0,0,-.4),w*.48,.132,deep);
    }
  }
  function scaffold(a,b,baseHeight,thick=.59,gap=2.15) {
    const axis=abs(a[0]-b[0])>abs(a[1]-b[1]);
    const length=axis?abs(a[0]-b[0]):abs(a[1]-b[1]);
    const p=[(a[0]+b[0])*.5,(a[1]+b[1])*.5,baseHeight];
    arch(p,axis,length,thick,gap,.29,.26);
    box(add(p,0,0,.09),axis?length:thick+.12,axis?thick+.12:length,.12,sunny,true);
  }
  function flagpole(p,h,reverse=false) {
    const q=add(p,0,0,h), [x,y]=iso(q), d=reverse?-1:1;
    edge(p,q,'#714724',.032);
    edge(add(p,-.009,0),add(q,-.009,0),'#ffd073',.012);
    finial(q,.055);
    c.save(); c.translate(x,y+.054); c.scale(d,1);
    const wave=sin(time*2.35+x)*.05;
    c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(.32,-.12+wave,.66,.01+wave); c.quadraticCurveTo(.92,.065-wave,1.12,-.054-wave*1.7);
    c.quadraticCurveTo(.94,.19-wave,.68,.21+wave); c.quadraticCurveTo(.28,.225+wave,0,.37);
    paint('#d44628');
    poly([[0,0],[.12,-.025],[.12,.33],[0,.37]],'#f26632');
    c.restore();
  }
  function cypress(p,h) {
    const [x,y]=iso(p), w=h*.145;
    circle(p,w*1.4,'#153e493d');
    edge(p,add(p,0,0,.28*h),'#855234',.052);
    c.beginPath(); c.moveTo(x,y-h);
    c.bezierCurveTo(x-w*.68,y-h*.85,x-w*1.5,y-h*.29,x-w*.62,y-h*.195);
    c.quadraticCurveTo(x,y-h*.1,x+w*.68,y-h*.208);
    c.bezierCurveTo(x+w*1.39,y-h*.32,x+w*.6,y-h*.79,x,y-h);
    paint('#245b58');
    c.beginPath(); c.moveTo(x,y-h);
    c.bezierCurveTo(x-w*.4,y-h*.86,x-w*1.13,y-h*.4,x-w*.64,y-h*.27);
    c.lineTo(x-w*.18,y-h*.42); c.closePath(); paint('#608962');
  }
  function belvedere(p,tall,style) {
    const w=1.28;
    tower(p,3.8,w,false,false);
    box(p,1.58,1.58,.27,sunny,true);
    if(style===1) {
      box(add(p,0,0,.28),1.04,1.04,.28,limestone,true);
      box(add(p,0,0,.39),.87,.87,.13,sunny,true);
      const pos=add(p,0,0,.39);
      const tip=add(pos,0,0,tall), b=add(pos,.32,.32), a=add(pos,-.32,.32), d=add(pos,.32,-.32);
      face([a,b,add(tip,.19,.19),add(tip,-.19,.19)],limestone[1]);
      face([b,d,add(tip,.19,-.19),add(tip,.19,.19)],limestone[2]);
      face([add(tip,-.19,.19),add(tip,.19,.19),add(tip,0,0,.46)],brass[0]);
      face([add(tip,.19,-.19),add(tip,.19,.19),add(tip,0,0,.46)],brass[1]);
    } else {
      for(const x of [-.56,.56]) for(const y of [-.56,.56]) {
        const shadow=add(p,x,y);
        const dx=.18,dy=-.15;
        face([add(shadow,-.12,.1),add(shadow,.1,.1),add(shadow,dx,dy),add(shadow,dx-.21,dy)],'#525c4840');
        post(shadow,tall,.23);
      }
      box(add(p,0,0,tall+.18),1.63,1.63,.24,limestone,true);
      box(add(p,0,0,tall+.25),1.67,1.67,.08,sunny,true);
      cylinder(add(p,0,0,tall+.44),.43,.2,brass);
      finial(add(p,0,0,tall+.57),.48);
      flagpole(add(p,0,0,tall+.97),.9,true);
    }
  }
  function terrace(p,k) {
    const slab=()=>box(p,1.65,1.65,.325,limestone,true);
    const behind=k===0||k===3;
    if(!behind) slab();
    const a=dir(p,k,.813), b=dir(p,k,plan.half);
    rod(add(a,0,0,-.045),add(b,0,0,-.045),1.01,.26,limestone,true);
    rod(a,b,1.04,.08,sunny,true);
    if(behind) slab();
    edge(dir(p,k,.64),dir(p,k,plan.half-.04),'#c69757',.033);
    circle(dir(p,k,.65),.058,brass[1]);
  }
  function landing(n) {
    const p=n.p;
    tower(p,n.height,1.32,false,true);
    // A flight returning under the print is deliberately disconnected in depth.
    const bottom=add(p,0,2.38,-1.22);
    box(add(bottom,0,.26),1.32,.82,.39,limestone,true);
    steps(bottom,0,1.75,1.1,1.22,10);
    box(add(bottom,-.57,.58,.34),.2,.2,.39,sunny,true);
    finial(add(bottom,-.57,.58,.35),.098);
    terrace(p,n.exits[0]);
    const flower=add(p,-.635,.022,.03);
    face([add(flower,-.15,-.17),add(flower,.11,.21),add(flower,.65,-.35),add(flower,.52,-.62)],'#49635431');
    box(flower,.44,.49,.14,cool,true);
    cypress(add(flower,0,-.064),1.16);
    cypress(add(flower,-.03,.22),.78);
  }
  function gateBase(n) {
    const p=n.p, axis=n.gate===0;
    tower(p,n.height,1.33,false,false);
    const q=dir(p,n.gate,2.04,.68);
    tower(q,n.height+1.12,1.33,false,true);
    box(q,axis?1.88:1.04,axis?1.04:1.88,.41,sunny,true);
    steps(dir(p,n.gate,.66),n.gate,1.04,1.32,.68,7);
    terrace(p,n.exits[0]);
    for(const s of [-1,1]) {
      const ped=dir(dir(p,n.gate,.69),axis?1:2,.678*s);
      box(add(ped,0,0,.27),.18,.18,.27,sunny,true);
      finial(add(ped,0,0,.27),.077);
    }
  }
  function doorway(n,open=0) {
    const axis=n.gate===0;
    const q=dir(n.p,n.gate,2.12,.68);
    const at=(a,b,h)=>axis?add(q,a,b,h):add(q,b,a,h);
    const piece=(a,b,h,w,d,r,mat,trim)=>box(at(a,b,h),axis?w:d,axis?d:w,r,mat,trim);
    piece(0,0,2.08,1.64,.62,2.08,limestone,true);
    piece(0,0,2.19,1.75,.71,.13,sunny,true);
    piece(0,0,2.25,1.78,.74,.069,brass,true);
    piece(0,0,2.37,1.89,.8,.125,sunny,true);
    face([at(-.82,.319,2.08),at(.82,.319,2.08),at(.82,.319,1.86),at(-.82,.319,1.97)],'#743a2236');
    face([at(.82,-.308,2.08),at(.82,.308,2.08),at(.82,.308,1.86),at(.82,-.308,1.94)],'#0e3c4842');
    flagpole(at(-.54,.02,2.37),1.02,true);
    for(const s of [-1,1]) {
      piece(s*.715,.34,2.03,.15,.13,2.03,sunny,true);
      piece(s*.715,.36,.19,.22,.21,.19,limestone,true);
      piece(s*.715,.36,2.09,.22,.21,.13,sunny,true);
    }
    const p=at(0,.325,.01);
    windowArch(p,axis,1.17,1.91,'#b17344','#ffe8b4',.045);
    windowArch(p,axis,1.045,1.815,'#592d23');
    windowArch(at(-.024,.332,.01),axis,.928,1.72,'#b52f20');
    const door=at(-.03,.34,.01);
    windowArch(door,axis,.795,1.645,'#df4123','#fa9d4c',.022);
    edge(at(-.03,.34,.02),at(-.03,.34,1.65),'#972e1c',.023);
    for(let i=0;i<8;i++){
      const a=i/8*TAU;
      edge(at(-.024+cos(a)*.095,.35,.92+sin(a)*.095),at(-.024+cos(a)*.188,.35,.92+sin(a)*.188),'#ffd98a',.017);
    }
    finial(at(-.024,.35,.857),.08);
    if(open>0) {
      c.save(); c.globalAlpha=open;
      windowArch(door,axis,.88,1.69,'#183b43');
      windowArch(add(door,.01,0),axis,.72,1.58,'#29525a');
      c.restore();
    }
    piece(0,.41,.035,1.14,.19,.055,brass,true);
    if(n===plan.end && plan.ready && !open) {
      const [x,y]=iso(at(0,.4,.92));
      star(x,y,.115+.025*sin(time*4),'#fffadc');
    }
  }
  function bearing(p,marked,linked,hot) {
    const [x,y]=iso(p);
    circle(p,.463,'#664426','#fff5c3',.023);
    cylinder(add(p,0,0,.048),.428,.045,brass);
    const q=add(p,0,0,.053);
    circle(q,.39,'#9b5828','#fff5aa',.018);
    circle(q,.346,hot?'#2d6365':'#23464b','#dea544',.02);
    for(let i=0;i<16;i++) {
      const t=TAU*i/16, r=.37;
      const a=add(q,r*cos(t),r*sin(t)), b=add(q,.407*cos(t),.407*sin(t));
      edge(a,b,'#ffec9f',.015);
    }
    const a=add(q,0,0,.007);
    const path=[];
    for(let j=0;j<=32;j++) {
      const t=.69+j*4.99/32;
      path.push(add(a,.213*cos(t),.213*sin(t)));
    }
    face(path,null,'#fff5ce',.054,false);
    face([add(a,.06,-.1),add(a,.267,.015),add(a,.298,-.192)],'#fff5ce');
    if(linked) {
      circle(a,.055,'#ffcc6d');
      circle(a,.091,null,'#ffcc6d',.014);
    }
    if(marked||hot) {
      const r=.54+.036*sin(time*5);
      circle(q,r,null,marked?'#fff9d8':'#fff4c4',.038);
      circle(q,r+.055,null,'#a8753266',.018);
      if(marked) {
        const yy=y-1.08+sin(time*4)*.06;
        poly([[x-.16,yy],[x+.16,yy],[x,yy+.18]],'#ae3925','#fff5c5',.022);
      }
    }
    if(hot||marked||plan.index===0) {
      const b=sin(time*2.7)*.5+.5;
      star(x-.402,y-.208,.075+b*.072,'#fffce3');
    }
  }
  function arm(n,angle) {
    const p=n.p, w=.538;
    const turn = [p,cos(angle),sin(angle)];
    const map = (d,x,y,z=0)=>{
      const a=[x,-y,-x,y][d], b=[y,x,-y,-x][d];
      return local(turn,a,b,z);
    };
    const contour=[];
    for(let d=0;d<4;d++) {
      const r=n.exits.includes(d)?plan.half-.019:w;
      contour.push(map(d,-w,-w));
      if(r>w) contour.push(map(d,-w,-r),map(d,w,-r));
    }
    const sides=[];
    for(let i=0;i<contour.length;i++) {
      const a=contour[i], b=contour[(i+1)%contour.length];
      const dx=b[0]-a[0], dy=b[1]-a[1];
      if(dy-dx<=.001) continue;
      const mid=a[0]+a[1]+b[0]+b[1];
      sides.push({a,b,mid,sun:dx< -dy});
    }
    sides.sort((a,b)=>a.mid-b.mid);
    for(const {a,b,sun} of sides) {
      const plate=(l,h,fill)=>face([add(a,0,0,-l),add(b,0,0,-l),add(b,0,0,-h),add(a,0,0,-h)],fill);
      const ix=sun?1:2;
      plate(0,.419,limestone[ix]); plate(.274,.39,iron[ix]); plate(.265,.316,brass[ix]);
      plate(.386,.437,brass[ix]);
      edge(a,b,'#fff9e49c');
    }
    face(contour,'#fff5d5','#fcdfac',.016);
    for(const d of n.exits) {
      const tip=plan.half-.12;
      edge(map(d,0,-.35),map(d,0,-tip),'#d09a52',.027);
      for(const s of [-1,1]) {
        edge(map(d,s*.475,-w),map(d,s*.475,-tip),'#d09a526b',.015);
        edge(map(d,s*.36,-tip),map(d,s*.36,-tip+.058),'#bd773b',.028);
      }
      face([map(d,0,-tip-.075),map(d,.063,-tip),map(d,0,-tip+.074),map(d,-.063,-tip)],'#c08135');
    }
    const linked=plan.hot>=0 && plan.links[plan.hot].includes(n.id);
    bearing(p,plan.mark===n.id,n.linked,linked);
    if(!plan.ready && plan.count>1) {
      const [x,y]=iso(p);
      const r=max(.174,8.15/U);
      const cx=x+.51, cy=y+.245;
      oval(cx,cy,r,r,plan.mark===n.id?'#b13823':linked?'#a55d20':'#183c42','#fff4cc',r*.12);
      c.fillStyle='#fffbdf'; c.font='600 '+(r*1.3)+'px Arial'; c.textAlign='center'; c.textBaseline='middle';
      c.fillText(n.id+1,cx,cy+r*.056);
    }
  }

  function pilgrim(p,facing,step,alpha=1) {
    const [x,y]=iso(p);
    c.save(); c.globalAlpha=alpha; c.translate(x,y);
    const walk=step!==null;
    const stride=walk?sin(step):0;
    oval(.036,-.006,.248,.082,'#2449473e');
    oval(0,0,.131,.045,'#313b395c');
    c.scale(facing,1);
    const bob=walk?-abs(stride)*.058:.009*sin(time*2.8);
    for(const j of [-1,1]) {
      const f=j*(.066+stride*.065);
      poly([[j*.052-.042,-.28+bob],[j*.052+.039,-.28+bob],[f+.035,-.028],[f-.033,-.028]],'#1b3d41');
      oval(f+.022,-.032- max(0,j*stride)*.034,.063,.029,'#102e36');
    }
    c.translate(0,bob);
    const wave=sin(time*3.1)*.025;
    c.beginPath(); c.moveTo(-.055,-.555); c.bezierCurveTo(-.33,-.59,-.41,-.36+wave,-.73,-.52+wave);
    c.bezierCurveTo(-.51,-.22+wave,-.22,-.491,-.06,-.424); paint('#d4361c');
    poly([[-.054,-.52],[-.202,-.16],[-.09,-.116],[.14,-.143],[.097,-.486]],'#fbe5ae','#a46636',.013);
    poly([[-.153,-.535],[.088,-.529],[-.025,-.207],[-.13,-.159],[-.256,-.218]],'#c63121');
    poly([[-.16,-.52],[-.026,-.485],[-.116,-.202],[-.241,-.239]],'#ef4a24');
    oval(.106,-.343,.052,.09,'#f9b575');
    oval(.035,-.626,.171,.194,'#152f34');
    oval(.111,-.638,.019,.027,'#fff4c9');
    oval(.026,-.629,.019,.027,'#fff4c9');
    oval(-.006,-.495,.151,.044,'#fa5c23');
    // A broad travelling hat and a streaming scarf keep the figure legible at a distance.
    oval(-.014,-.751,.325,.081,'#892e1f','#6c331e',.012);
    poly([[-.345,-.76],[-.067,-.979],[.042,-.969],[.296,-.759],[.022,-.708]],'#d2371c');
    poly([[-.338,-.762],[-.071,-.978],[.004,-.97],[-.125,-.73]],'#ff632b');
    oval(-.01,-.75,.313,.053,'#ef4d23');
    line([-.29,-.733],[.17,-.718],'#ffbd5b',.015);
    oval(-.025,-.98,.044,.036,'#efae48');
    c.restore();
  }
  function passage(n,front) {
    const axis=n.exits.includes(0);
    const base=dir(n.p,n.exits[1],plan.half);
    const top=add(base,0,0,1.81);
    const a=axis?1:2;
    if(!front) {
      post(dir(base,a,-.694),1.82,.22);
      return;
    }
    // Draw the near pier over the walker, keeping the opening transparent.
    const near=dir(base,a,.694);
    post(near,1.82,.22);
    arch(top,axis,1.61,.28,.96,.227,.2);
    box(add(top,0,0,.1),axis?1.83:.44,axis?.44:1.83,.12,sunny,true);
    finial(add(top,0,0,.1),.115);
  }

  function bell(p,h) {
    const [x,y]=iso(add(p,0,0,h-.06));
    c.save(); c.translate(x,y);
    c.rotate(.06*sin(time*1.1)+(plan.ready?.17*sin(time*3.2):0));
    line([0,0],[0,.57],'#724925',.063);
    oval(0,1.26,.105,.105,'#925026');
    c.beginPath(); c.moveTo(-.505,1.23);
    c.bezierCurveTo(-.18,1.05,-.51,.35,0,.36);
    c.bezierCurveTo(.51,.35,.18,1.05,.505,1.23);
    const g=c.createLinearGradient(-.52,0,.52,0);
    for(const [t,col] of [[0,'#a85e24'],[.3,'#ffde82'],[.65,'#d9852d'],[1,'#703e24']])g.addColorStop(t,col);
    paint(g);
    oval(0,1.23,.51,.092,'#a66526','#f6c164',.044);
    oval(0,1.25,.354,.058,'#5d3825');
    c.restore();
  }
  function scenery() {
    const nodes=plan.nodes, s=nodes[0].p, e=plan.end.p;
    const m=plan.half*2;
    if(plan.index===0) {
      const rear=[0,-m,-1.47];
      scaffold(s,rear,-1.5,.75,2.1);
      scaffold(rear,e,-1.51,.75,2.1);
      belvedere(rear,1.7,0);
      scaffold(s,nodes[1].p,-2.16,.65,2.14);
      scaffold(nodes[1].p,e,-2.16,.65,2.14);
    } else if(plan.index===1) {
      const lower=add(s,m,0,-1.33), middle=add(lower,0,-m);
      scaffold(s,lower,-1.35,.72,1.97);
      scaffold(lower,middle,-1.35,.74,1.97);
      scaffold(middle,e,-1.35,.74,1.97);
      for(const a of [lower,middle]) {
        tower(a,1.78,1.05,false,false);
        box(a,1.34,1.34,.22,sunny,true);
      }
      flagpole(add(lower,.44,.39),1.18,true);
      cypress(add(middle,.38,0),1.25);
      cypress(add(middle,.17,-.38),.88);
      scaffold(nodes[1].p,nodes[2].p,-1.85);
      const back=add(nodes[1].p,-m,0,-.62);
      scaffold(back,nodes[1].p,-1.0,.62,2.2);
      belvedere(back,1.61,1);
    } else if(plan.index===2) {
      const rear=add(s,0,-m,-1.06);
      scaffold(s,rear,-1.07);
      scaffold(rear,nodes[2].p,-1.07);
      belvedere(rear,1.97,0);
      bell(rear,1.97);
      const front=add(e,0,m,-1.44);
      scaffold(front,e,-1.64);
      scaffold(front,nodes[2].p,-1.64);
      tower(front,2.23,1.02,false,true);
      box(front,1.52,1.52,.42,sunny,true);
      cypress(add(front,-.34,.23),1.45);
      cypress(add(front,.02,.28),.87);
      cypress(add(front,.32,.11),1.21);
    } else if(plan.index===3) {
      const rear=add(s,0,-m,-1.24);
      scaffold(s,rear,-1.44,.52);
      belvedere(rear,1.32,1);
      scaffold(nodes[2].p,nodes[3].p,-2.4,.61);
      scaffold(nodes[3].p,nodes[4].p,-2.44,.61);
    } else {
      const rear=add(s,0,-m,-1.28);
      scaffold(s,rear,-1.33);
      scaffold(rear,nodes[4].p,-1.33);
      belvedere(rear,1.98,0);
      scaffold(nodes[1].p,nodes[2].p,-2.2);
      scaffold(nodes[2].p,nodes[3].p,-2.2);
      scaffold(nodes[3].p,nodes[4].p,-2.2);
      const high=add(nodes[3].p,0,-m,-1.29);
      scaffold(high,e,-1.52,.58,2.3);
      scaffold(high,nodes[3].p,-1.52,.58,2.3);
      tower(high,2.49,.89,false,true);
      box(high,1.23,1.23,.25,limestone,true);
      cypress(high,1.31);
    }
  }
  function bridge(n) {
    const [a,b]=n.exits;
    const start=dir(n.p,a,plan.half), end=dir(n.p,b,plan.half);
    rod(start,end,1.07,.39,limestone,true);
    edge(start,end,'#c69757',.029);
    for(const side of [-.49,.49]) {
      const k=(a+1)%4;
      edge(dir(start,k,side),dir(end,k,side),'#dbc48f',.021);
    }
  }
  function walkUnder() {
    const n=plan.nodes, q=n[4], m=n[5];
    box(q.p,1.33,1.33,.33,sunny,true);
    rod(q.p,dir(q.p,1,plan.half),1.04,.33,limestone);
    steps(dir(m.p,0,.41),0,plan.half*2-1.04,1.06,2.11,14);
    rod(dir(m.p,0,.41),dir(m.p,2,plan.half),1.04,.27,limestone,true);
    edge(m.p,dir(m.p,2,plan.half),'#c69757',.035);
    const p=add(m.p,0,0,.003);
    face([dir(p,0,.43),dir(p,2,.51),add(p,.53,.42),add(p,.53,-.42)],'#37536131');
  }
  function architecture() {
    const nodes=plan.nodes;
    scenery();
    const traveler=plan.walker;
    const under=plan.index===3 && traveler.segment>=4;
    if(plan.index===3) walkUnder();
    const order=nodes.slice().sort((a,b)=>a.p[0]+a.p[1]-b.p[0]-b.p[1]);
    for(const n of order) {
      if(n.kind==='start') landing(n);
      if(n.kind==='door') { gateBase(n); doorway(n,plan.open); }
      if(n.kind==='turn') { tower(n.p,n.height,.89,true,false); arm(n,plan.angles[n.id]); }
      if(n.kind==='bridge') {
        if(under && traveler.segment<6) pilgrim(traveler.p,traveler.face,traveler.step,traveler.alpha);
        bridge(n);
      }
    }
    const gateway=plan.passage;
    if(gateway && plan.reveal>0) { c.save(); c.globalAlpha=plan.reveal; c.translate(0,-(1-plan.reveal)*.77); passage(gateway,false); c.restore(); }
    if(!under||traveler.segment>=6) pilgrim(traveler.p,traveler.face,traveler.step,traveler.alpha);
    if(gateway && plan.reveal>0) { c.save(); c.globalAlpha=plan.reveal; c.translate(0,-(1-plan.reveal)*.77); passage(gateway,true); c.restore(); }
  }

  function render(now) {
    time=now;
    c=stage.getContext('2d');
    c.setTransform(pixel,0,0,pixel,0,0);
    c.clearRect(0,0,W,H);
    c.translate(ox,oy); c.scale(U,U);
    c.lineJoin='round'; c.lineCap='round';
    architecture();
    if(plan.ready && !plan.moving) {
      const q=dir(plan.end.p,plan.end.gate,1.8,1.56);
      const [x,y]=iso(q);
      for(let i=0;i<8;i++) {
        const u=(time*.52+i*.613)%1;
        star(x+.82*sin(23*i+u*.88),y+.69-u*1.72,.073*sin(Math.PI*u),'#fffae5');
      }
    }
  }
  function screen(p) {
    const [x,y]=iso(p); return [ox+x*U,oy+y*U];
  }
  function fit(scene) {
    plan=scene; pixel=min(window.devicePixelRatio || 1,2);
    W=stage.clientWidth; H=stage.clientHeight;
    for(const cv of [stage,sky]) {
      cv.width=Math.round(W*pixel);
      cv.height=Math.round(H*pixel);
    }
    const [left,top,right,bottom]=plan.bounds;
    const portrait=W<=810 && H>540, short=H<=540;
    const t=short?19:portrait?76:min(93,H*.093);
    const b=short?48:portrait?171:min(111,H*.118);
    U=min(W*(portrait?.93:.88)/(right-left),(H-t-b)/(bottom-top));
    U=max(9,U);
    ox=(W-(right+left)*U)/2;
    oy=(H+t-b-(bottom+top)*U)/2;
    skyPrint(plan.index);
    return U;
  }
  seed=593; paperGrain();
  return { fit, screen, render, iso, add, dir };
})();

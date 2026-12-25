'use strict';

const TAU = Math.PI * 2;
const PITCH = .51;
const add = (a,b,f=1) => [a[0]+b[0]*f, a[1]+b[1]*f];
const sub = (a,b) => [a[0]-b[0], a[1]-b[1]];
const mix = (a,b,k) => a+(b-a)*k;
const along = (a,b,f) => [mix(a[0],b[0],f),mix(a[1],b[1],f)];
const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
const unit = (a,b) => {
  const d=dist(a,b);
  return [(b[0]-a[0])/d,(b[1]-a[1])/d];
};
const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
const rotate = ([x,y],a) => [x*Math.cos(a)-y*Math.sin(a), x*Math.sin(a)+y*Math.cos(a)];
const down = (p,k) => [p[0],p[1]+k];
const mod = (x,k) => ((x%k)+k)%k;
function seed(n) {
  return () => {
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return n/4294967296;
  };
}
function line(ctx, points, stroke, weight=1, cap='butt') {
  ctx.beginPath();
  for(const p of points) ctx.lineTo(...p);
  ctx.strokeStyle=stroke;
  ctx.lineWidth=weight;
  ctx.lineJoin='round';
  ctx.lineCap=cap;
  ctx.stroke();
}
function poly(ctx, points, fill, stroke, weight) {
  ctx.beginPath();
  for(const p of points) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fillStyle=fill;
  ctx.fill();
  if(stroke) {
    ctx.strokeStyle=stroke;
    ctx.lineWidth=weight;
    ctx.stroke();
  }
}
function oval(ctx, [x,y], rx,ry,fill,stroke,weight) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,TAU);
  if(fill) {ctx.fillStyle=fill;ctx.fill();}
  if(stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
}
function grad(ctx,a,b,...colors) {
  const g=ctx.createLinearGradient(...a,...b);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function glow(ctx,[x,y],r,center,edge) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,center);
  g.addColorStop(1,edge);
  return g;
}

// Each horizontal ledge has a real plan position. At one particular azimuth,
// the end of one ledge projects directly above the beginning of another.
const lime=['#fff2d6','#e7bf93','#927b6b'];
const lightStone=['#fff8df','#f3d4a9','#a99581'];
const aged=['#ecdbb7','#d3ac83','#827369'];
const darkStone=['#b59276','#906647','#66544c'];
const red=['#ff9361','#c84829','#832c20'];
const gold=['#ffe9a8','#d49743','#8a5827'];
const green=['#a4ba85','#667f55','#40594c'];

class Garden {
  constructor() {
    for(const id of ['sky','stone','stream','paper']) this[id]=document.getElementById(id).getContext('2d');
    this.world = (p,z=0) => [p[0]*this.cos-p[1]*this.sin, (p[0]*this.sin+p[1]*this.cos)*PITCH-z];
    this.at = (p,z=0) => {
      const w=this.world(p,z);
      return [this.x+w[0]*this.scale,this.y+w[1]*this.scale];
    };
  }
  resize() {
    const rect=document.querySelector('main').getBoundingClientRect();
    const w=this.w=rect.width, h=this.h=rect.height;
    const r=this.ratio=Math.min(2,window.devicePixelRatio || 1,Math.sqrt(4.5e6/(w*h)));
    for (const ctx of [this.sky,this.stone,this.stream,this.paper]) {
      ctx.canvas.width=Math.round(w*r);
      ctx.canvas.height=Math.round(h*r);
      ctx.setTransform(r,0,0,r,0,0);
    }
    this.portrait=matchMedia('(max-aspect-ratio: 1/1), (max-width: 680px) and (min-height: 540px)').matches;
    this.horizon=h*(this.portrait?.51:.59);
    this.drawSky();
    const tile=document.createElement('canvas');
    tile.width=tile.height=260;
    const tc=tile.getContext('2d'), texture=tc.createImageData(260,260), rnd=seed(301);
    for(let i=0;i<texture.data.length;i+=4) {
      const v=rnd()>.5 ? 255 : 25;
      texture.data[i]=texture.data[i+1]=texture.data[i+2]=v;
      texture.data[i+3]=Math.floor((rnd()+rnd())*7.5);
    }
    tc.putImageData(texture,0,0);
    this.paper.save();
    this.paper.setTransform(1,0,0,1,0,0);
    this.paper.fillStyle=this.paper.createPattern(tile,'repeat');
    this.paper.fillRect(0,0,w*r+1,h*r+1);
    this.paper.restore();
  }
  drawSky() {
    const c=this.sky,w=this.w,h=this.h,sea=this.horizon;
    const variant=this.roomIndex||0;
    const palette=[
      ['#71bdc7','#abdbd5','#e2e8d4','#fff0d4'],
      ['#6cabb9','#9dc9ca','#fadebb','#ffe4bd'],
      ['#65b1bf','#a9d8d1','#d5e7d5','#fff5d5'],
      ['#80adbb','#c1d5ce','#f7d8b7','#ffe9c3']
    ][variant];
    const random=seed(5688+variant*303);
    const sunX=this.sunX=w*(this.portrait?.81:[.833,.792,.847,.816][variant]);
    const sunY=this.sunY=h*(this.portrait?.202:[.242,.32,.222,.29][variant]);
    const rad=this.sunR=Math.min(w*.088,h*[.094,.109,.083,.114][variant]);
    c.fillStyle=grad(c,[0,0],[0,sea],...palette);
    c.fillRect(0,0,w,h);
    c.fillStyle=glow(c,[sunX,sunY],rad*3.4,'#fffada9c','#ffedc900');
    c.fillRect(0,0,w,sea);
    oval(c,[sunX,sunY],rad,rad,'#fff6d8');
    // Wind-stretched cloud banks.
    for(let i=0;i<22;i++) {
      const x=random()*1.25*w,y=sea*(.53+random()*.42),l=w*(.08+random()*.36);
      const depth=random()*.014*h;
      poly(c,[[x-l,y],[x-l*.72,y-depth*.38],[x-l*.61,y-depth*.35],[x-l*.36,y-depth],[x-l*.31,y-depth],[x,y]],
        i%2?'#fffae438':'#ffffee52');
    }
    for(let i=0;i<4;i++) {
      const profile=[[-1,sea+1]];
      const base=sea-h*(.095-.026*i), amp=h*(.064-.008*i);
      let offset=0;
      for(let j=0;j<=300;j++) {
        const f=j/300;
        if(j%3===0) offset=mix(offset,(random()-.5)*amp*.38,.48);
        const ridge=.5*Math.sin(10*f+i*3.1)+.3*Math.cos(21*f+i)+.22*Math.sin(51*f+i*.6)+.14*Math.sin(81*f+i);
        const y=base+offset+amp*ridge+random()*h*.0025;
        profile.push([f*w,Math.min(sea,y)]);
      }
      profile.push([w,sea+1]);
      poly(c,profile,['#ccdbce','#b5d1c7','#95bdb4','#7eaba3'][i]);
    }
    c.fillStyle=grad(c,[0,sea-h*.11],[0,sea],'#fff4d100','#fff4d16b');
    c.fillRect(0,sea-h*.11,w,h*.11);
    c.fillStyle=grad(c,[0,sea],[0,h],'#88c2ba','#a6d4c6','#cde1cf','#f3e7c9');
    c.fillRect(0,sea,w,h-sea);
    line(c,[[0,sea],[w,sea]],'#fff9d8bd',1.4);
    for(let i=0;i<990;i++) {
      const a=random(),x=w*random(), y=sea+(h-sea)*a*a;
      const l=random()**3*w*(.024+a*.08)+.6;
      const reflection=Math.abs(x-sunX)<rad*(.45+random()*1.8);
      c.fillStyle=reflection?'#fffbd98c':(i%3?'#fff9db4f':'#418f8d26');
      c.fillRect(x-l*.5,y,l,.3+random()*(.65+a*.65));
    }
    c.fillStyle=glow(c,[0,h],Math.max(w*.41,h*.56),'#fff2d6e0','#fff2d600');
    c.fillRect(0,sea,w,h-sea);
    // A few distant limestone shelves.
    const ledge=(x,y,l,rise)=>{
      c.fillStyle='#457f7c29';c.fillRect(x-l*.08,y,l*1.12,rise*1.4);
      poly(c,[[x,y],[x+l,y],[x+l*.88,y-rise*.8],[x+l*.38,y-rise],[x+l*.2,y-rise*1.25]],'#a49375');
      poly(c,[[x-l*.035,y],[x+l*.1,y-rise*.67],[x+l*.22,y-rise*1.31],[x+l*.45,y-rise],[x+l*.25,y-rise*.9],[x+l*.2,y]],'#f7dfb4');
      line(c,[[x-l*.12,y],[x+l*1.14,y]],'#fff7cf',1.3);
    };
    ledge(-.03*w,sea+h*.044,w*.12,h*.025);
    ledge(.91*w,sea+h*.028,w*.127,h*.013);
    ledge(.884*w,sea+h*.151,w*.036,h*.012);
    ledge(.93*w,sea+h*.155,w*.021,h*.009);
    ledge(.135*w,sea+h*.014,w*.035,h*.009);
  }
  fit(state) {
    const a=state.yaw*Math.PI/180;
    this.cos=Math.cos(a); this.sin=Math.sin(a);
    const {path,monument,trees,islets=[]}=state.room, world=this.world;
    const all=path.map(p=>world(p));
    const top=world(monument.p,monument.height+.065);
    const roofHalf=(this.sin*.99+this.cos*.82)*PITCH;
    const bounds=all.map(([x,y])=>[x-1.23,x+1.23,y-.52]);
    bounds.push([top[0]-1.49,top[0]+1.49,top[1]-roofHalf]);
    const stairsEnd=world(add(monument.p,[0,3.55]));
    bounds.push([stairsEnd[0]-.75,stairsEnd[0]+.75,stairsEnd[1]]);
    for(const [p,z,h] of trees) {
      const [x,y]=world(p,z+h+.1);
      bounds.push([x-.67,x+.67,y]);
    }
    for(const [p,z] of islets) {
      const [x,y]=world(p,z+.69);
      bounds.push([x-1.19,x+1.19,y]);
    }
    const lo=Math.min(...bounds.map(p=>p[0])),hi=Math.max(...bounds.map(p=>p[1]));
    const high=Math.min(...bounds.map(p=>p[2]));
    const low=Math.max(...[...path,...islets.map(a=>a[0]),...trees.map(a=>a[0])].map(p=>world(p)[1]+this.height(p)+.68));
    const w=this.w,h=this.h, mobile=this.portrait;
    let x1=w*.252, x2=w*.935, y1=h*.068, y2=h*.898;
    if(mobile) {
      x1=w*.024; x2=w*.976;
      y1=document.querySelector('header').getBoundingClientRect().bottom+9;
      y2=document.getElementById('caption').getBoundingClientRect().top-9;
    } else if(w/h<1.38) {
      x1=Math.max(w*.231,Math.min(w*.30,235)); x2=w*.976;
      y1=h*.095; y2=h*.858;
    } else if(w/h>1.92) {
      x1=w*.214; x2=w*.89;
      y1=h*.055;y2=h*.91;
    }
    this.scale=Math.max(1,Math.min((x2-x1)/(hi-lo),(y2-y1)/(low-high)));
    this.x=(x1+x2-this.scale*(lo+hi))*.5;
    this.y=(y1+y2-this.scale*(low+high))*.5;
  }
  height(p) { return Math.max(1.05,2.48-.48*this.world(p)[1]); }
  begin(c) {
    const r=this.ratio,s=this.scale*r;
    c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,c.canvas.width,c.canvas.height);
    c.setTransform(s,0,0,s,r*this.x,r*this.y);
  }
  // Draw a block with sun on its west face and a cooler, reflected fill on its east.
  box(p,w,d,z,b,mat=lime) {
    const c=this.stone, W=this.world;
    const corners=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>W(add(p,[x*.5,y*.5]),z));
    const [a,e,f,g]=corners;
    const q=z-b;
    if(q>0) {
      const large=q>.39&&mat===lime;
      const left=large?grad(c,g,down(f,q),'#e1ac79','#f3ce9c','#deab7f'):mat[1];
      const right=large?grad(c,e,down(f,q),'#817168','#947c6a','#ae9074'):mat[2];
      poly(c,[g,f,down(f,q),down(g,q)],left,mat[1],.004);
      poly(c,[f,e,down(e,q),down(f,q)],right,mat[2],.004);
      if(large) line(c,[f,down(f,q)],'#fff0cc85',.008);
    }
    poly(c,corners,mat[0],mat[0],.004);
    if(w>.45&&d>.45) line(c,[g,f,e],'#fff9dbbd',.009);
    return corners;
  }
  face(p,w,d,side,x,z) {
    return this.world(add(p,side?[w*.5,x]:[x,d*.5]),z);
  }
  facade(p,w,d,z,b,side,kind=0) {
    const c=this.stone;
    const F=(x,y)=>this.face(p,w,d,side,x,y);
    const width=side?d:w;
    const h=z-b;
    if(h<.32) return;
    const steps=Math.max(1,Math.round(h/.64));
    for(let i=0;i<steps;i++) {
      let y=z-i*(h/steps);
      if(i) line(c,[F(-width/2,y),F(width/2,y)],side?'#50474130':'#754d2d26',.005);
      for(const f of [-.35,.35]) {
        const pt=F(width*f,y-.135);
        oval(c,down(pt,.006),.008,.011,'#fff6cf61');
        oval(c,pt,.008,.01,side?'#5c4d44a8':'#8c684e96');
      }
    }
    if(!kind) return;
    const r=width*(kind===1?.26:.18), top=z-.26,base=b+.04;
    const curve=(x0,y0,rad,n=20)=>Array.from({length:n+1},(_,i)=>F(x0-rad*Math.cos(i/n*Math.PI),y0+rad*Math.sin(i/n*Math.PI)));
    if(top-base>r*2) {
      const outer=[F(-r,base),...curve(0,top-r,r),F(r,base)];
      const inset=r*.18;
      const inner=[F(-r+inset,base),...curve(inset*.5,top-r-inset,r-inset),F(r,base)];
      poly(c,outer,side?'#554740':'#97694a');
      poly(c,inner,kind===1?(side?'#382f2a':'#5f372c'):(side?'#364245':'#644736'));
      if(kind===1) {
        const t=Math.min(top-r-inset,base+1.15);
        const k=r-inset*1.4;
        poly(c,[F(-k,base),F(k,base),F(k,t),F(-k,t)],side?'#aa301e':'#d8512b');
        poly(c,[F(-k,base),F(-k*.25,base),F(-k*.25,t),F(-k,t)],side?'#822619':'#ac311c');
        line(c,[F(k*.4,base+.43),F(k*.4,base+.57)],'#ffd774',.015);
      }
    }
  }
  pilaster(p,index,pool,spout,feature) {
    const c=this.stone,z=-.23,H=this.height(p);
    const w=pool?1.27:spout?1.1:1.04;
    const d=w;
    const ground=-H;
    this.box(p,w+.55,d+.55,ground+.10,ground-.04,aged);
    this.box(p,w+.36,d+.36,ground+.18,ground+.1,lightStone);
    this.box(p,w+.12,d+.12,ground+.29,ground+.18,lime);
    this.box(p,w,d,z,ground+.29,lime);
    this.facade(p,w,d,z,ground+.29,0,feature?1:index%3===0?2:0);
    this.facade(p,w,d,z,ground+.29,1,feature?0:index%2===0?2:0);
    const a=this.face(p,w,d,false,-w*.5,z),f=this.face(p,w,d,false,w*.5,z),e=this.face(p,w,d,true,-d*.5,z);
    poly(c,[a,f,down(f,.28),down(a,.09)],'#9e5e384f');
    poly(c,[f,e,down(e,.13),down(f,.28)],'#452b2638');
    this.box(p,w+.07,d+.07,-.195,z-.05,aged);
    this.box(p,w+.13,d+.13,-.14,-.201,lightStone);
  }
  arcade(p,q) {
    const c=this.stone,W=this.world;
    const axis=p[0]===q[0]?1:0;
    const a=p[axis]<q[axis]?p:q, l=dist(p,q);
    const R=(x,y)=>add(a,axis?[y,x]:[x,y]);
    const F=(x,z,back=false)=>W(R(x,back?-.34:.34),z);
    const n=Math.max(1,Math.round((l-.77)/2.12));
    const step=(l-.93)/n, sky=axis?'#807067':'#e2b88e';
    for(let i=0;i<n;i++) {
      const mid=.465+step*(i+.5),rad=(step-.2)*.5;
      const left=mid-step*.5,right=mid+step*.5;
      const floor=-Math.min(this.height(R(mid,0))-.12,3);
      if(rad<.14) continue;
      const spring=Math.max(floor+.13,-.425-rad);
      const curve=(back,r=rad)=>Array.from({length:25},(_,j)=>{
        const t=Math.PI*j/24;
        return F(mid-r*Math.cos(t),spring+r*Math.sin(t),back);
      });
      const front=curve(false),rear=curve(true);
      const wall=(back)=>[F(left,-.16,back),F(left,floor,back),F(mid-rad,floor,back),...(back?rear:front),F(mid+rad,floor,back),F(right,floor,back),F(right,-.16,back)];
      poly(c,wall(true),axis?'#96816a':'#ae8061');
      const opening=[F(mid-rad,floor),...front,F(mid+rad,floor)];
      const backOpening=[F(mid-rad,floor,true),...rear,F(mid+rad,floor,true)];
      for(let k=0;k<opening.length-1;k++) {
        const t=k/(opening.length-2);
        const light=axis?1-t:t;
        const col=light<.45?'#635444':(axis?'#d1a37c':'#887464');
        poly(c,[opening[k],opening[k+1],backOpening[k+1],backOpening[k]],col,col,.005);
      }
      poly(c,wall(false),sky,sky,.004);
      const outer=curve(false,rad+.094);
      line(c,outer,axis?'#553c2f59':'#a97a575c',.007);
      line(c,front,axis?'#f8cea68c':'#fff1cdaa',.009);
      for(let j=2;j<24;j+=2) line(c,[front[j],outer[j]],axis?'#553c2f36':'#a97a5759',.006);
      const shade=axis?'#3e2e262b':'#9d573a33';
      poly(c,[F(left,-.21),F(right,-.21),F(right,-.318),F(left,-.318)],shade);
      if(i<n-1) {
        const base=R(right,0);
        this.box(base,.76*(axis?1:.31),.76*(axis?.31:1),spring,floor+.045,lime);
        this.box(base,.84*(axis?1:.38),.84*(axis?.38:1),spring+.03,spring-.072,lightStone);
        this.box(base,.80*(axis?1:.47),.80*(axis?.47:1),floor+.105,floor-.06,aged);
      }
    }
    const center=along(p,q,.5);
    this.box(center,axis?.73:l,axis?l:.73,-.125,-.265,aged);
    this.box(center,axis?.80:l,axis?l:.80,-.045,-.145,lime);
  }
  // A stair is a succession of horizontal treads with vertical risers.
  stairs(start,end,width,high,low,steps,base) {
    const axis=start[0]===end[0]?1:0;
    const run=dist(start,end)/steps;
    for(let i=0;i<steps;i++) {
      const t=(i+.5)/steps;
      this.box(along(start,end,t),axis?width:run+.005,axis?run+.005:width,
        mix(high,low,(i+1)/steps),base,i%2===0?lightStone:lime);
    }
  }
  portal(p,width,depth,top,bottom,side) {
    const c=this.stone,F=(u,z)=>this.face(p,width,depth,side,u,z);
    const w=(side?depth:width)*.5;
    const rect=(lo,hi,z,b,color)=>poly(c,[F(lo,z),F(hi,z),F(hi,b),F(lo,b)],color);
    const t=top-.21,h=t-bottom, k=w*.50;
    rect(-k-.075,k+.075,t+.076,bottom,side?'#6c4938':'#da7c4c');
    rect(-k,k,t,bottom,'#5e271d');
    poly(c,[F(-k,bottom),F(-k,t),F(-k+.12,t-.1),F(-k+.12,bottom)],side?'#d34821':'#9d2b17');
    rect(-k+.12,k,t-.11,bottom,side?'#551f18':'#a32c1c');
    const door=side?'#bb371f':'#e5502b';
    rect(-k+.12,k*.6,t-.11,bottom,door);
    poly(c,[F(k*.6,t-.11),F(k,t-.04),F(k,bottom),F(k*.60,bottom)],'#791f15');
    poly(c,[F(-k+.12,t-.11),F(k*.6,t-.11),F(k*.6,t-.11-h*.26),F(-k+.12,t-.11-h*.07)],'#8d241d94');
    line(c,[F(k*.39,bottom+h*.39),F(k*.39,bottom+h*.55)],'#ffd87a',.023);
    line(c,[F(-k-.035,t+.042),F(k+.035,t+.042),F(k+.035,bottom)],'#fff0bb8f',.012);
  }
  monument(spec,variant) {
    const {p,height:h,side=0}=spec;
    const c=this.stone;
    const width=1.94,depth=1.6;
    const base=-this.height(p),floor=.09;
    this.box(p,2.38,2.05,floor-.13,base,aged);
    this.box(p,2.44,2.12,floor,floor-.13,lightStone);
    if(variant===0) {
      this.box(p,width,depth,h,0,lime);
      this.facade(p,width,depth,h,0,0);
      this.facade(p,width,depth,h,0,1);
      this.portal(p,width,depth,h,floor,side);
      const F=(x,z)=>this.face(p,width,depth,1,x,z);
      for(let i=-1;i<=1;i++) {
        const x=i*.28;
        poly(c,[F(x-.043,h-.26),F(x+.043,h-.26),F(x+.043,h-.78),F(x-.043,h-.78)],'#594039');
        line(c,[F(x+.04,h-.26),F(x+.04,h-.78),F(x-.04,h-.78)],'#ffe1b28c',.015);
      }
      const foot=add(p,[0,depth/2+.065]);
      this.box(foot,1.04,.22,floor+.01,floor-.059,lightStone);
      this.box(p,width+.04,depth+.04,h+.055,h-.025,lightStone);
      this.sundial(add(p,[-.17,-.06]),h+.06);
    } else if(variant===1) {
      // A columned loggia shelters a pair of red doors.
      const rear=add(p,[0,-.55]);
      this.box(rear,2.14,.65,h-.14,.09,aged);
      for(const x of [-.54,.54]) {
        const door=add(rear,[x,.032]);
        this.portal(door,1.18,.65,h-.15,.09,0);
      }
      for(let i=0;i<4;i++) {
        const pier=add(p,[-.97+i*.65,.6]);
        this.box(pier,.27,.39,.2,.09,lightStone);
        this.box(pier,.178,.31,h-.16,.18,lime);
        this.box(pier,.26,.38,h-.11,h-.22,lightStone);
      }
      this.box(p,2.24,1.8,h-.08,h-.16,aged);
      this.box(p,2.34,1.86,h+.032,h-.085,lightStone);
      this.box(p,1.91,1.46,h+.055,h+.033,red);
      this.box(p,1.84,1.39,h+.062,h+.056,lime);
      this.sundial(p,h+.063);
    } else if(variant===2) {
      // The two unequal towers repeat the linked motion of the garden.
      for(let i=0;i<2;i++) {
        const x=i?.59:-.59, u=add(p,[x,i?-.06:.1]);
        const z=h+(i?.23:-.07);
        this.box(u,.95,1.29,z,.09,lime);
        this.portal(u,1.09,1.29,z,.09,0);
        const F=(x,y)=>this.face(u,.95,1.29,1,x,y);
        poly(c,[F(-.05,z-.21),F(.07,z-.21),F(.07,z-.7),F(-.05,z-.7)],'#46322c');
        this.box(u,1.01,1.35,z+.065,z-.03,lightStone);
        this.sundial(u,z+.068,.73);
      }
    } else {
      this.box(p,2.09,1.52,h,.09,lime);
      this.facade(p,2.09,1.52,h,.09,1);
      const F=(x,z)=>this.face(p,2.09,1.52,0,x,z);
      const curve=(x,z,r)=>Array.from({length:45},(_,j)=>F(x+r*Math.cos(TAU*j/44),z+r*Math.sin(TAU*j/44)));
      const centre=.89;
      poly(c,curve(0,centre,.723),'#a8341d');
      poly(c,curve(0,centre,.637),'#da4e2d');
      poly(c,curve(.046,centre-.04,.488),'#5a241c');
      poly(c,curve(.095,centre-.092,.4),'#9d3621');
      line(c,curve(0,centre,.695),'#ffb168',.023);
      this.box(add(p,[0,.86]),1.32,.37,.22,.11,red);
      this.box(p,2.17,1.62,h+.05,h-.035,lightStone);
      const roof=this.world(p,h+.06);
      oval(c,roof,.511,.511*PITCH,'#c6863a');
      oval(c,roof,.466,.466*PITCH,'#39ad9f');
      oval(c,roof,.38,.38*PITCH,null,'#fff8c6b0',.018);
      this.sphere(c,down(roof,-.16),.15);
      this.sphere(c,F(.08,centre-.14),.125);
    }
    const start=add(p,[0,1.05]);
    this.stairs(start,add(start,[0,2.2]),variant===1?1.69:.96,floor,-1.03,13,base);
    const landing=add(start,[0,2.52]);
    this.box(landing,1.35,.72,-1.03,base,lime);
    this.facade(landing,1.35,.72,-1.06,base,0,2);
    this.box(landing,1.42,.79,-1.005,-1.10,lightStone);
  }
  sundial(p,z,f=1) {
    const c=this.stone,q=this.world(p,z),r=.198*f;
    const pt=down(q,-.255*f);
    const cast=add(q,[.36*f,.04*f]);
    line(c,[q,cast],'#68402361',.019);
    oval(c,cast,.19*f,.055*f,null,'#8e653b7d',.014);
    oval(c,q,r*1.35,r*.69,null,'#a4794294',.011);
    for(let i=0;i<12;i++) {
      const t=TAU*i/12;
      const v=[Math.cos(t),PITCH*Math.sin(t)];
      line(c,[add(q,v,r*1.15),add(q,v,r*1.34)],'#936e35c2',.009);
    }
    this.box(p,.083,.087,z+.055,z,gold);
    line(c,[q,down(pt,-r)],'#755328',.017);
    oval(c,pt,r,r,null,'#865c29',.022);
    oval(c,down(pt,-.007),r+.006,r,'#fffada22','#ffe498',.01);
    this.sphere(c,pt,.078*f);
  }
  sphere(c,p,r) {
    const g=c.createRadialGradient(p[0]-r*.43,p[1]-r*.57,.01*r,p[0],p[1],r*1.04);
    g.addColorStop(0,'#fffed4');g.addColorStop(.27,'#ffe990');g.addColorStop(.6,'#efb94d');g.addColorStop(.89,'#a85b1b');g.addColorStop(1,'#774225');
    oval(c,p,r,r,g);
  }
  tree(p,z,h,tag) {
    const c=this.stone,W=this.world,rnd=seed(831+tag*71);
    const bottom=W(p,z+.10),width=h*(.082+rnd()*.023);
    line(c,[W(p,z),down(bottom,-.25)],'#685037',h*.035);
    const contour=[];
    for(let k=0;k<2;k++) {
      for(let i=0;i<=58;i++) {
        const f=k?1-i/58:i/58;
        const radius=Math.pow(Math.sin(Math.PI*Math.pow(f,.68)),.69);
        const x=bottom[0]+width*radius*(.76+rnd()*.26)*(k?-1:1);
        contour.push([x,bottom[1]-f*(h-.10)]);
      }
    }
    const x=bottom[0],y=bottom[1];
    poly(c,contour,grad(c,[x-width,y],[x+width,y],'#7d8c51','#526947','#304c40','#1c413b'));
    for(let i=0;i<135;i++) {
      const age=rnd(),f=rnd()*.9+.03;
      const r=width*Math.pow(Math.sin(Math.PI*Math.pow(f,.68)),.69);
      const ox=r*(age*1.68-.88),oy=-f*(h-.10);
      const light=age<.42?'#c5bf652f':'#152b261c';
      line(c,[[x+ox,y+oy],[x+ox*.95,y+oy-rnd()*.09]],light,.004+rnd()*.016,'round');
    }
  }
  grove([p,z,h],i) {
    const base=-this.height(p);
    this.box(p,.82,.83,z-.13,base,aged);
    this.box(p,.9,.91,z,z-.13,lime);
    this.box(p,.57,.60,z+.017,z,green);
    const foot=this.world(p,z+.021);
    poly(this.stone,[add(foot,[-.09,0]),add(foot,[.25,-.056]),add(foot,[.44,.023]),add(foot,[.03,.047])],'#324f383e');
    this.tree(p,z,h,i);
  }
  island(p,z,n) {
    const H=this.height(p),c=this.stone;
    this.box(p,1.72,1.36,z-.21,-H,aged);
    this.box(p,1.85,1.46,z,z-.21,lightStone);
    this.box(add(p,[.07,.04]),1.42,1.08,z+.008,z,['#7bafa1','#387572','#275655']);
    this.box(add(p,[-.25,.04]),.55,.55,z+.13,z,lime);
    const a=add(p,[-.25,.04]);
    const b=this.world(a,z+.5);
    line(c,[this.world(a,z+.135),b],'#69592f',.02);
    this.sphere(c,b,.138);
    const rnd=seed(33+n);
    for(let i=0;i<17;i++) {
      const x=this.world(add(p,[.08+rnd()*.62,(rnd()-.5)*.81]),z+.014);
      line(c,[x,add(x,[rnd()*.085,0])],'#fff4cd7a',.008);
    }
  }
  shadows(state) {
    const c=this.stone;
    const {path,islets=[],trees}=state.room,W=this.world;
    const rnd=seed(82);
    const bases=[...path,...islets.map(a=>a[0]),...trees.map(a=>a[0])];
    for(const [i,p] of bases.entries()) {
      const [x,y]=W(p,-this.height(p));
      const d=i<path.length?1:.73;
      const floor=[[x-1.1*d,y],[x,y+.56*d],[x+2.55*d,y-.05],[x+1.29*d,y-.56*d]];
      poly(c,floor,'#296b6927');
      // Broken bands of reflected stone and sky underneath the waterline.
      for(let k=0;k<88;k++) {
        const f=k/88,sway=(rnd()-.5)*(.08+f*.42);
        const dx=(.93-f*.32+rnd()*.12)*d;
        const cy=y+.224+f*.91*d;
        const opacity=.32*(1-f);
        c.globalAlpha=opacity;
        line(c,[[x-dx+sway,cy],[x+sway,cy]],'#d39565',.015);
        line(c,[[x+sway,cy],[x+dx+sway,cy]],'#337775',.015);
        if(k%2===0) {
          const offset=(rnd()-.49)*2.5*d, l=rnd()*.73;
          const start=[x+offset,cy-.13*offset];
          line(c,[start,add(start,[l,0])],k%3?'#154f51':'#fffee9',.015*rnd()+.008);
        }
      }
      c.globalAlpha=1;
      for(let k=0;k<9;k++) {
        const offset=(rnd()-.5)*2.45;
        const start=[x+offset,y+.13+rnd()*.53-.08*offset];
        line(c,[start,add(start,[rnd()*.47,0])],'#fff6d985',.008+rnd()*.006);
      }
    }
  }
  drawStructure(state) {
    const {path,monument,trees,falls,islets=[],feature=2}=state.room;
    const c=this.stone;
    if(this.roomIndex!==state.room.variant) {
      this.roomIndex=state.room.variant;
      this.drawSky();
    }
    this.fit(state); this.begin(c);
    this.shadows(state);
    this.monument(monument,this.roomIndex);
    const things=[];
    const put=(p,fn,offset=0)=>things.push({d:this.world(p)[1]+offset,fn});
    for(const [i,p] of path.entries()) {
      if(i&&!falls.includes(i)) {
        const prev=path[i-1];
        put(along(prev,p,.5),()=>this.arcade(prev,p),-.15);
      }
      put(p,()=>this.pilaster(p,i,falls.includes(i),i===path.length-1||falls.includes(i+1),feature===i),.025);
    }
    for(const [i,tree] of trees.entries()) put(tree[0],()=>this.grove(tree,i),-.08);
    for(const [i,arr] of islets.entries()) put(arr[0],()=>this.island(...arr,i));
    things.sort((a,b)=>a.d-b.d).forEach(item=>item.fn());
    // Plane of the promenade. A broad cap runs behind each cut channel.
    for(let i=1;i<path.length;i++) {
      if(falls.includes(i)) continue;
      const a=path[i-1],b=path[i],vertical=a[0]===b[0],l=dist(a,b);
      this.box(along(a,b,.5),vertical?.83:l,vertical?l:.83,-.008,-.11,lightStone);
      const n=Math.floor(l/.56);
      for(let j=1;j<n;j++) {
        let p=along(a,b,j/n),v=vertical?[.409,0]:[0,.409];
        line(c,[this.world(add(p,v)),this.world(add(p,v,-1))],'#996b494d',.006);
      }
    }
    const order=path.map((p,i)=>i).sort((a,b)=>this.world(path[a])[1]-this.world(path[b])[1]);
    for(const i of order) {
      const p=path[i], size=falls.includes(i)?1.48:state.rings.has(i)?1.32:1.205;
      this.box(p,size,size,0,-.165,lightStone);
      const f=this.world(add(p,[size*.5,size*.5]));
      line(c,[down(f,.025),down(f,.135)],'#ffedb5aa',.009);
    }
    for (const piece of state.route) {
      if(piece.kind!=='edge' && piece.kind!=='corner') continue;
      this.dryChannel(c,piece.points);
    }
    for(const i of falls) this.pool(c,path[i],false);
    for(const i of state.spouts) this.pool(c,path[i],true);
    for(const ring of state.rings.values()) {
      const [x,y]=this.at(path[ring.index]);
      const el=ring.el, size=this.scale*1.28;
      el.style.left=x+'px'; el.style.top=y+'px';
      el.style.width=size+'px'; el.style.height=size*.66+'px';
    }
  }
  // Draw angular grooves and water in their horizontal plane.
  horizontal(c,fn) {
    c.save();
    c.transform(this.cos,this.sin*PITCH,-this.sin,this.cos*PITCH,0,0);
    fn(); c.restore();
  }
  dryChannel(c,points) {
    this.horizontal(c,()=>{
      line(c,points,'#fff7dd',.559);
      line(c,points,'#d7bc91',.52);
      line(c,points,'#987450',.447);
      line(c,points,'#7f7964',.399);
      line(c,points,'#b7b49b',.335);
    });
  }
  pool(c,p,spout) {
    const q=this.world(p),r=spout?.471:.636;
    oval(c,down(q,.022),r,r*PITCH,'#af8353');
    oval(c,q,r,r*PITCH,'#fff7d6','#cc9962',.015);
    oval(c,q,r-.054,(r-.054)*PITCH,'#86715a','#f7dda4',.016);
    oval(c,down(q,.015),r-.094,(r-.094)*PITCH,'#9b9e8a');
  }
  ring(c,state,ring,time) {
    const p=state.room.path[ring.index],q=this.world(p);
    const hover=ring.hover||ring.el.matches(':focus-visible')||(ring.link&&state.rings.get(ring.link).hover);
    const active=state.next===ring.index;
    const r=.618;
    const [x,y]=q;
    if(hover||active) {
      const light=.046+.036*Math.sin(time*2.7);
      oval(c,q,r+.093+light,(r+.093+light)*PITCH,null,'#97521b52',.019);
      oval(c,q,r+.066+light,(r+.066+light)*PITCH,null,hover?'#ffffff':'#ffffe9',.032);
    }
    const g=grad(c,[x-r,y],[x+r,y],'#a55b19','#efb339','#fff4ba','#edaf3a','#b97819','#fff6a0');
    oval(c,down(q,.052),r+.013,r*PITCH,'#995514','#83401d',.014);
    oval(c,down(q,.036),r+.012,r*PITCH,g,'#c38b39',.009);
    oval(c,q,r,r*PITCH,g,'#9a662b',.014);
    oval(c,q,r-.075,(r-.075)*PITCH,'#e1ae55','#fff1ad',.013);
    oval(c,q,r-.104,(r-.104)*PITCH,hover?'#fffbd9':'#f6d79e','#996427',.011);
    const angle=ring.angle*TAU/4;
    for(let i=0;i<12;i++) {
      const a=i/12*TAU+angle;
      const v=[Math.cos(a),Math.sin(a)];
      if(i%3===0) continue;
      const stud=this.world(add(p,v,r-.035));
      oval(c,stud,.017,.011,'#784619');
    }
    const points=ring.piece.points.map(pt=>add(p,rotate(sub(pt,p),angle)));
    this.dryChannel(c,points);
    const mark=this.world(add(p,rotate(ring.indicator,angle),.323));
    if(ring.link) {
      for(const dx of [-.058,.058]) {
        oval(c,[mark[0]+dx,mark[1]+.016],.048,.038,'#762d19');
        oval(c,[mark[0]+dx,mark[1]],.049,.038,'#c03819','#fff2b6',.008);
      }
    } else {
      this.turnGlyph(c,mark,hover||active);
    }
    if(active||hover) {
      c.save();c.translate(x,y);c.scale(1,PITCH);
      const t=hover?.12:.35+.08*Math.sin(time*2.7),R=.793;
      c.beginPath();c.arc(0,0,R,t,t+1.35);
      c.lineCap='round';c.lineWidth=.045;c.strokeStyle='#a06424';c.stroke();
      const tip=[R*Math.cos(t+1.35),R*Math.sin(t+1.35)];
      poly(c,[add(tip,rotate([0,.12],t+1.35)),add(tip,rotate([.103,-.063],t+1.35)),add(tip,rotate([-.103,-.063],t+1.35))],'#a06424');
      c.restore();
    }
  }
  turnGlyph(c,p,active) {
    c.save();
    c.translate(...p);
    c.scale(1,.79);
    const color=active?'#904510':'#ac7636';
    const R=.077;
    c.beginPath();c.arc(0,0,R,-.02,Math.PI*1.67);
    c.strokeStyle=color;c.lineCap='round';c.lineWidth=.019;c.stroke();
    poly(c,[[.089,-.026],[.033,-.027],[.058,-.098]],color);
    c.restore();
  }
  water(c,piece,portion,t) {
    const points=piece.points;
    const count=(points.length-1)*portion;
    const stroke=points.slice(0,Math.floor(count)+1);
    if(portion<1) stroke.push(along(points[Math.floor(count)],points[Math.floor(count)+1],count%1));
    this.horizontal(c,()=>{
      line(c,stroke,'#176e6e',.39);
      line(c,stroke,'#219e9b',.344);
      line(c,stroke,'#35beb1',.264);
      line(c,stroke,'#67d6be',.142);
      const offsets=[.125,-.099,.02];
      for(let j=0;j<3;j++) {
        const path=stroke.map((pt,i)=>{
          const a=points[Math.max(0,i-1)], b=points[Math.min(i+1,points.length-1)];
          const v=unit(a,b);
          return add(pt,[v[1],-v[0]],offsets[j]);
        });
        c.setLineDash([.085+j*.04,.35+j*.115]);
        c.lineDashOffset=piece.start-t*(.55+j*.14);
        line(c,path,j===2?'#e1ffe4d1':'#a3f6daba',.011+j*.003,'round');
      }
      c.setLineDash([]);
    });
  }
  wetPool(c,p,spout,t,active) {
    const q=this.world(p),r=spout?.403:.57;
    const g=grad(c,down(q,-.22),down(q,.22),'#196f73','#28b7ab','#6edac8');
    oval(c,q,r,r*PITCH,g);
    c.save(); c.translate(...q);c.scale(1,PITCH);
    for(let i=0;i<4;i++) {
      const k=mod(t*.82+i*.25,1),a=i*1.6+t*.43;
      c.beginPath(); c.arc(0,0,r*(.3+k*.64),a,a+2.35);
      c.lineWidth=.019*(1.15-k*.8); c.strokeStyle=active?'#e0ffed':'#ccfadb7e'; c.stroke();
    }
    c.restore();
  }
  fall(c,source,target,hit,t,power,won) {
    const start=this.world(source),x=start[0],y=start[1];
    const end=hit?this.world(target)[1]:y+this.height(source)+.46;
    const length=(end-y)*power,w=.254;
    const curtain=(x1,x2,color,dx=0)=>{
      c.beginPath();c.moveTo(x+x1,y+.032);
      c.bezierCurveTo(x+x1,y+.14,x+x1+dx,y+.14,x+x1+dx,y+.4);
      c.lineTo(x+x1+dx*1.1,y+length);
      c.lineTo(x+x2+dx*1.1,y+length);
      c.bezierCurveTo(x+x2+dx,y+.29,x+x2,y+.24,x+x2,y+.032);
      c.closePath();c.fillStyle=color;c.fill();
    };
    if(length<.1) return;
    if(!hit) {
      oval(c,[x,end],.77,.219,'#298e8952');
      for(let i=0;i<3;i++) {
        const r=.34+mod(t*.45+i*.23,.66);
        oval(c,[x,end],r,r*.22,null,'#fff8dd9c',.015);
      }
    }
    const base=grad(c,[x-w,y],[x+w,y],'#19928f','#72e9d5','#c1f9df','#47cbbd','#117a80');
    curtain(-w,w,base);
    curtain(-.245,-.196,'#ffffff8e',-.018);
    curtain(.129,.197,'#dafde8a8',.012);
    curtain(-.155,-.139,'#0e838c59');
    curtain(.06,.099,'#fffde64d');
    const rand=seed(402);
    for(let i=0;i<59;i++) {
      const a=rand(),u=rand(),lane=x+(u-.5)*.51;
      const k=mod(a+t*(.73+rand()*.41),1);
      const h=y+length*(.065+.935*k*k);
      const trim=Math.max(y+.085,h-(.02+.27*k)*rand());
      line(c,[[lane,trim],[lane,h]],i%4?'#f3ffeac9':'#187d836e',.003+.011*rand(),'round');
    }
    // A convex lip joins the vertical sheet to the horizontal water.
    c.beginPath(); c.ellipse(x,y+.046,w+.01,.115,0,Math.PI,TAU);
    c.lineTo(x+w+.01,y+.18);c.lineTo(x-w-.01,y+.18);c.closePath();
    c.fillStyle=grad(c,[x,y-.068],[x,y+.18],'#3dc6b1','#a3f5d9','#cdffdf00');c.fill();
    if(power<1) return;
    const splash=hit?.29:.39;
    for(let i=0;i<70;i++) {
      const f=mod(rand()+t*(1.4+rand()),1);
      const dx=(rand()-.5)*2*splash;
      const dy=-Math.sin(Math.PI*f)*rand()*.23;
      const r=(.008+rand()*.036)*(1-f*.65);
      oval(c,[x+dx*(.8+f*.42),end-.018+dy+rand()*.066],r,r*(.8+rand()),i%2?'#f8ffedcf':'#c3fff4c2');
    }
    if(won) {
      const p=[x,y-.48+.027*Math.sin(t*1.5)];
      oval(c,p,.53,.53,glow(c,p,.53,'#ffec92bc','#ffec9200'));
      oval(c,p,.26,.26,null,'#fffacfbc',.009);
      this.sphere(c,p,.145);
      oval(c,[x,y-.012],.17,.064,'#2568636e');
    }
  }
  birds(c,t) {
    c.save();
    c.setTransform(this.ratio,0,0,this.ratio,0,0);
    const w=this.w,h=this.h, groupX=w*(this.portrait?.14:.244), groupY=h*(this.portrait?.171:.303);
    const f=Math.min(w/1040,h/670,1.42);
    for(let i=0;i<5;i++) {
      const x=groupX+([0,31,-43,18,-16][i]+22*Math.sin(t*.13+i*.04))*f;
      const y=groupY+([0,14,26,34,-8][i]+3*Math.cos(t*.17+i))*f;
      const span=(7-i*.72)*Math.max(.66,f);
      const angle=Math.sin(t*2.7+i*2.7)*.29+.26;
      c.beginPath();
      c.moveTo(x-span,y-span*angle);
      c.quadraticCurveTo(x-span*.33,y-span*.28,x,y);
      c.quadraticCurveTo(x+span*.43,y-span*.45,x+span,y-span*(angle+.16));
      c.quadraticCurveTo(x+span*.5,y-span*.16,x,y+span*.26);
      c.quadraticCurveTo(x-span*.42,y-span*.07,x-span,y-span*angle);
      c.fillStyle='#285453dd';c.fill();
    }
    for(let i=0;i<30;i++) {
      const f=mod(i*2.31231+t*.039,1);
      const x=this.sunX+Math.cos(i*13.72)*this.sunR*(.4+Math.sin(7.46*i)**2);
      const y=this.horizon+(h-this.horizon)*(.1+mod(i*31.12,1))*.6;
      if(x<w*.88 || this.portrait) continue;
      const l=8*Math.sin(f*Math.PI);
      line(c,[[x-l,y],[x+l,y]],'#ffffe0ab',.5+f*.8);
    }
    c.restore();
  }
  animate(state,t) {
    const c=this.stream;
    this.begin(c);
    this.birds(c,t);
    for(const ring of state.rings.values()) this.ring(c,state,ring,t);
    const {path,falls}=state.room;
    for(const piece of state.route) {
      if(piece.start>=state.water) break;
      const amount=clamp((state.water-piece.start)/piece.length);
      if(piece.kind==='fall') continue;
      this.water(c,piece===state.blind?.piece?state.blind:piece,amount,t);
    }
    for(const i of falls) {
      const j=mod(i-1,path.length);
      const piece=state.route.find(piece=>piece.kind==='fall'&&piece.to===i);
      const power=i===0?1:clamp((state.water-piece.start)/piece.length);
      if(power<=0) continue;
      this.wetPool(c,path[j],true,t,true);
      if(state.aligned&&power===1) this.wetPool(c,path[i],false,t,true);
      this.fall(c,path[j],path[i],state.aligned,t,power,state.won);
    }
  }
}

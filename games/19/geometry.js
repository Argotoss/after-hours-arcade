/* Small triangle builder. Coordinates are metres, Y up, Z forward.
   Vertices carry position, normal, pigment, UV, surface and local occlusion. */
(() => {
  'use strict';
  const IP = window.IP = {};
  const {sin,cos,hypot,PI} = Math;
  const TAU=2*PI;
  const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,k)=>a.map(v=>v*k), dot=(a,b)=>a.reduce((r,v,i)=>r+v*b[i],0);
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const unit=a=>mul(a,1/(hypot(...a)||1));
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const colors = new Map();
  function rgb(c) {
    if(Array.isArray(c)) return c;
    if(!colors.has(c)) {
      const n=parseInt(c.replace('#',''),16);
      colors.set(c,[(n>>16)/255,(n>>8&255)/255,(n&255)/255]);
    }
    return colors.get(c);
  }
  function seed(s) { return () => (s=Math.imul(s,1664525)+1013904223>>>0)/4294967296; }
  const M = { stone:0, tile:1, wall:2, paint:3, brass:4, water:5, matte:6, light:7, ink:8, tree:9, shade:10, sky:11, line:12, rug:13, glass:14, tide:15 };
  const labels = [];
  function labelIndex(str,style) {
    const key=str+'#'+style;
    let id=labels.findIndex(l=>l.key===key);
    if(id===-1) { id=labels.length; labels.push({key,str,style}); }
    return id;
  }
  class Mesh {
    constructor() { this.data=[]; this.offset=[0,0,0]; this.size=1; this.rot=0; }
    at(x,y,z,scale,angle,fn) {
      const {offset,size,rot}=this;
      this.offset=this.transform([x,y,z]); this.size*=scale; this.rot+=angle;
      fn(this);
      Object.assign(this,{offset,size,rot});
    }
    transform([x,y,z]) {
      const c=cos(this.rot)*this.size, s=sin(this.rot)*this.size, o=this.offset;
      return [o[0]+x*c+z*s,o[1]+y*this.size,o[2]+z*c-x*s];
    }
    face(ps,c,m=0,n=null,oc=1,uv=null) {
      const color=rgb(c);
      if(!n) n=unit(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0])));
      const [x,y,z]=n, ax=Math.abs(x), ay=Math.abs(y), az=Math.abs(z);
      const cs=cos(this.rot),sn=sin(this.rot);
      const nx=x*cs+z*sn,nz=z*cs-x*sn;
      const a=ay>ax&&ay>az?0:ax>az?2:0, b=ay>ax&&ay>az?2:1;
      const pts=ps.map(p=>this.transform(p));
      const order=ps.length===3?[0,1,2]:[0,1,2,0,2,3];
      for(const i of order) {
        const [u,v]=uv?uv[i]:[ps[i][a],ps[i][b]];
        this.data.push(...pts[i],nx,y,nz,...color,u,v,m,Array.isArray(oc)?oc[i]:oc);
      }
    }
    box(x,y,z,w,h,d,c,m=0,occ=1) {
      const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z-d/2,k=z+d/2;
      const p=[l,b,f],q=[r,b,f],u=[r,t,f],v=[l,t,f],P=[l,b,k],Q=[r,b,k],U=[r,t,k],V=[l,t,k];
      this.face([p,q,u,v],c,m,[0,0,-1],occ);
      this.face([P,Q,U,V],c,m,[0,0,1],occ);
      this.face([p,P,V,v],c,m,[-1,0,0],occ);
      this.face([q,Q,U,u],c,m,[1,0,0],occ);
      this.face([v,u,U,V],c,m,[0,1,0],Array.isArray(occ)?occ[2]:occ);
      this.face([p,q,Q,P],c,m,[0,-1,0],Array.isArray(occ)?occ[0]:occ);
    }
    slab(x,z,w,d,y,c,m=1,oc=1) {
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2;
      this.face([[l,y,a],[r,y,a],[r,y,b],[l,y,b]],c,m,[0,1,0],oc);
    }
    // A tube with independent base and cap radii, also used for cable stays and branches.
    tube(a,b,r,s,c,m=0,count=12,caps=true) {
      const axis=unit(sub(b,a)), v=unit(cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0])), w=cross(axis,v);
      const ring=i=>add(mul(v,cos(i*TAU/count)),mul(w,sin(i*TAU/count)));
      let prev=ring(0);
      for(let i=1;i<=count;i++) {
        const next=ring(i),p=add(a,mul(prev,r)),q=add(a,mul(next,r)),u=add(b,mul(next,s)),l=add(b,mul(prev,s));
        const normal=unit(add(mul(add(prev,next),.5),mul(axis,(r-s)/hypot(...sub(b,a)))));
        this.face([p,q,u,l],c,m,normal);
        if(caps) { if(r) this.face([a,p,q],c,m,mul(axis,-1)); if(s) this.face([b,u,l],c,m,axis); }
        prev=next;
      }
    }
    ball(x,y,z,rx,ry,rz,c,m=0,count=18,levels=10) {
      const p=(a,b)=>[x+rx*cos(b)*cos(a),y+ry*sin(b),z+rz*cos(b)*sin(a)];
      for(let j=0;j<levels;j++) {
        const b=(j/levels-.5)*PI,bb=b+PI/levels;
        for(let i=0;i<count;i++) {
          const a=i*TAU/count,aa=a+TAU/count;
          const n=unit([cos((b+bb)/2)*cos((a+aa)/2)/rx,sin((b+bb)/2)/ry,cos((b+bb)/2)*sin((a+aa)/2)/rz]);
          this.face([p(a,b),p(aa,b),p(aa,bb),p(a,bb)],c,m,n);
        }
      }
    }
    ring(x,y,z,r,thick,depth,c,m=4,start=0,end=TAU,n=56) {
      const p=(i,t,d)=>[x+cos(i)*t,y+sin(i)*t,z+d];
      for(let i=0;i<n;i++) {
        const a=mix(start,end,i/n), b=mix(start,end,(i+1)/n), s=r-thick, f=-depth/2,k=depth/2;
        const normal=[cos((a+b)/2),sin((a+b)/2),0];
        for(const v of [f,k]) this.face([p(a,r,v),p(a,s,v),p(b,s,v),p(b,r,v)],c,m,[0,0,v===f?-1:1]);
        this.face([p(a,r,f),p(a,r,k),p(b,r,k),p(b,r,f)],c,m,normal);
        this.face([p(a,s,f),p(a,s,k),p(b,s,k),p(b,s,f)],c,m,mul(normal,-1));
      }
    }
    label(str,x,y,z,w,h,c,theta=0,style='sans') {
      const ox=cos(theta)*w/2, oz=-sin(theta)*w/2;
      const id=labelIndex(str,style),u=id%4/4,v=Math.floor(id/4)/8;
      this.face([[x-ox,y-h/2,z-oz],[x+ox,y-h/2,z+oz],[x+ox,y+h/2,z+oz],[x-ox,y+h/2,z-oz]],c,M.ink,[sin(theta),0,cos(theta)],1,
        [[u,v+1/8],[u+1/4,v+1/8],[u+1/4,v],[u,v]]);
    }
    // Local contact shading. Fade is baked into the strip's outside edge.
    contact(x,z,w,d,y=0,p=.28,opacity=.42) {
      const left=x-w/2,right=x+w/2,near=z-d/2,far=z+d/2;
      const a=[[left,near],[right,near],[right,far],[left,far]];
      const b=[[left-p,near-p],[right+p,near-p],[right+p,far+p],[left-p,far+p]];
      for(let i=0;i<4;i++) {
        const j=(i+1)%4;
        this.face([a[i],a[j],b[j],b[i]].map(([X,Z])=>[X,y+.006,Z]),'211914',M.shade,[0,1,0],[opacity,opacity,0,0]);
      }
    }
    finish() { this.data=new Float32Array(this.data); return this; }
  }

  function basis(cam,aspect) {
    const {yaw,pitch}=cam;
    const c=cos(yaw),s=sin(yaw),cy=cos(pitch),sy=sin(pitch);
    // Keep portrait play comfortable without making the desktop view fisheye.
    const fy=Math.tan((aspect<1?79:66)*PI/360);
    return {right:[c,0,-s],up:[-s*sy,cy,-c*sy],front:[s*cy,sy,c*cy],fx:fy*aspect,fy};
  }
  function local(cam,p,b) {
    const d=sub(p,cam.pos);
    return [dot(d,b.right)/b.fx,dot(d,b.up)/b.fy,dot(d,b.front)];
  }
  function aperture(g) {
    return [[-1,0],[1,0],[1,1],[-1,1]].map(([s,y])=>[g.x+s*g.r[0]*g.w/2,g.y+y*g.h,g.z+s*g.r[2]*g.w/2]);
  }
  function gate(id,room,x,y,z,theta,w,h) {
    const g={id,room,x,y,z,theta,w,h,n:[sin(theta),0,cos(theta)],r:[cos(theta),0,-sin(theta)]};
    g.center=[x,y,z]; g.corners=aperture(g);
    return g;
  }
  function through(cam,a,b) {
    const scale=b.w/a.w, da=b.theta+PI-a.theta;
    const dx=(cam.pos[0]-a.x)*scale, dz=(cam.pos[2]-a.z)*scale;
    return {pos:[b.x+cos(da)*dx+sin(da)*dz,b.y+(cam.pos[1]-a.y)*scale,b.z+cos(da)*dz-sin(da)*dx],
      yaw:cam.yaw+da,pitch:cam.pitch,room:b.room,scale:cam.scale*scale};
  }
  function signed(g,p) { return (p[0]-g.x)*g.n[0]+(p[2]-g.z)*g.n[2]; }
  function lateral(g,p) { return (p[0]-g.x)*g.r[0]+(p[2]-g.z)*g.r[2]; }
  Object.assign(IP,{Mesh,M,TAU,seed,clamp,mix,add,sub,mul,dot,cross,unit,rgb,labels,basis,local,aperture,gate,through,signed,lateral});
})();

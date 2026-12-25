/* A compact software rasterizer for machines that cannot create a WebGL
   stencil buffer. It consumes the same triangles and observers. A reciprocal
   depth buffer and a per-pixel aperture mask preserve occlusion at every scale. */
(() => {
  'use strict';
  const {basis,unit,gateRect,through,clamp}=IP;
  const {min,max,ceil,floor}=Math;
  const pack=(r,g,b)=>(255<<24)|(min(255,max(0,b*255))<<16)|(min(255,max(0,g*255))<<8)|min(255,max(0,r*255));
  function clip(ps,axis,offset,sign) {
    const out=[];
    for(let i=0;i<ps.length;i++) {
      const a=ps[i],b=ps[(i+1)%ps.length];
      const da=(a[axis]-offset)*sign,db=(b[axis]-offset)*sign;
      if(da>=0)out.push(a);
      if((da<0)!==(db<0))out.push(a.map((x,j)=>x+(b[j]-x)*da/(da-db)));
    }
    return out;
  }
  class PaperRenderer {
    constructor(canvas,world){
      this.ctx=canvas.getContext('2d',{alpha:false});
      this.world=world;this.buffer=document.createElement('canvas');
      this.pen=this.buffer.getContext('2d',{alpha:false});
      this.light=new WeakMap();
    }
    resize(w,h) {
      this.w=this.buffer.width=w;this.h=this.buffer.height=h;
      this.im=this.pen.createImageData(w,h);
      this.colors=new Uint32Array(this.im.data.buffer);
      this.level=new Uint8Array(w*h);
      this.z=Array.from({length:4},()=>new Float32Array(w*h));
    }
    draw(cam,s,t) {
      const {width:w,height:h}=this.ctx.canvas;
      const scale=min(1,Math.sqrt(235000/(w*h)));
      if(this.w!==floor(w*scale)||this.h!==floor(h*scale))this.resize(floor(w*scale),floor(h*scale));
      this.count=0;this.level.fill(0);this.state=s;this.t=t;
      this.view(cam,0,null,[-1,-1,1,1]);
      this.pen.putImageData(this.im,0,0);
      this.ctx.drawImage(this.buffer,0,0,w,h);
    }
    pigment(m,room,dynamic) {
      if(!dynamic&&this.light.has(m))return this.light.get(m);
      const d=m.data,out=new Int32Array(d.length/39),[x,y,z]=unit(room.sun);
      for(let j=0,k=0;j<d.length;j+=39,k++) {
        const mat=d[j+11];
        if(mat===8||mat===10||mat===14)continue;
        const sun=max(0,d[j+3]*x+d[j+4]*y+d[j+5]*z);
        const oc=(d[j+12]+d[j+25]+d[j+38])/3,flat=mat===7||mat===11||mat===12||mat===15;
        const l=flat?1:(.57+.065*d[j+4]+sun*.67)*oc;
        out[k]=pack(d[j+6]*l,d[j+7]*l*.975,d[j+8]*l*(1.07-sun*.17));
      }
      if(!dynamic)this.light.set(m,out);
      return out;
    }
    triangle(a,b,c,depth,color,mask,rect) {
      const W=this.w,H=this.h;
      const ax=(1+a[0]/a[2])*W*.5,ay=(1-a[1]/a[2])*H*.5;
      const bx=(1+b[0]/b[2])*W*.5,by=(1-b[1]/b[2])*H*.5;
      const cx=(1+c[0]/c[2])*W*.5,cy=(1-c[1]/c[2])*H*.5;
      const x0=max(rect[0],ceil(min(ax,bx,cx)-.5)),x1=min(rect[2],floor(max(ax,bx,cx)-.5));
      const y0=max(rect[1],ceil(min(ay,by,cy)-.5)),y1=min(rect[3],floor(max(ay,by,cy)-.5));
      if(x0>x1||y0>y1)return;
      const px=bx-ax,py=by-ay,qx=cx-ax,qy=cy-ay,det=px*qy-py*qx;
      if(Math.abs(det)<.00001)return;
      const bu=qy/det,bv=-qx/det,cu=-py/det,cv=px/det;
      const za=1/a[2],zb=1/b[2]-za,zc=1/c[2]-za;
      const z=this.z[depth],level=this.level,col=this.colors;
      for(let y=y0;y<=y1;y++) {
        let u=(x0+.5-ax)*bu+(y+.5-ay)*bv,v=(x0+.5-ax)*cu+(y+.5-ay)*cv;
        let i=y*W+x0;
        for(let x=x0;x<=x1;x++,i++,u+=bu,v+=cu) {
          if(u<-.00001||v<-.00001||u+v>1.00001||level[i]!==depth)continue;
          const d=za+zb*u+zc*v;
          if(d<z[i])continue;
          z[i]=d;
          if(mask)level[i]++;
          else col[i]=color;
        }
      }
    }
    view(cam,depth,cut,screen){
      this.count++;
      const {w,h,colors,level}=this;
      const room=this.world.rooms[cam.room],basis0=basis(cam,w/h);
      const {up:u,front:f,right:r,fx,fy}=basis0;
      const [ex,ey,ez]=cam.pos;
      const rect=[max(0,floor((1+screen[0])*w/2)),max(0,floor((1-screen[3])*h/2)),
        min(w-1,ceil((1+screen[2])*w/2)),min(h-1,ceil((1-screen[1])*h/2))];
      this.z[depth].fill(0);
      const fog=room.fog,sky=room.sky,up=IP.silver.highWater(room.id,this.state)?-1:1;
      for(let y=rect[1];y<=rect[3];y++) {
        const k=Math.sqrt(clamp(up*((1-y/h*2)*fy*u[1]+f[1]),0,1));
        const col=pack(...sky.map((v,j)=>fog[j]+k*(v-fog[j])));
        for(let x=rect[0],i=y*w+x;x<=rect[2];x++,i++)if(level[i]===depth)colors[i]=col;
      }
      const near=.012*cam.scale;
      const A=[0,0,0,0],B=A.slice(),C=B.slice();
      const p=(a,X,Y,Z)=>{
        a[3]=cut?(X-cut.x)*cut.n[0]+(Z-cut.z)*cut.n[2]:-1;
        const x=X-ex,y=Y-ey,z=Z-ez;
        a[0]=(x*r[0]+z*r[2])/fx;a[1]=(x*u[0]+y*u[1]+z*u[2])/fy;a[2]=x*f[0]+y*f[1]+z*f[2];
        return a;
      };
      for(const [mesh,off,dynamic] of this.world.drawList(room,cam,this.state,depth,this.t)) {
        const colors=this.pigment(mesh,room,dynamic),d=mesh.data,[x,y,z]=off||[0,0,0];
        for(let j=0,k=0;j<d.length;j+=39,k++) {
          const color=colors[k];if(!color)continue;
          p(A,d[j]+x,d[j+1]+y,d[j+2]+z);
          p(B,d[j+13]+x,d[j+14]+y,d[j+15]+z);
          p(C,d[j+26]+x,d[j+27]+y,d[j+28]+z);
          if(min(A[3],B[3],C[3])>.0001||max(A[2],B[2],C[2])<near||
            (A[0]>A[2]&&B[0]>B[2]&&C[0]>C[2])||(A[0]<-A[2]&&B[0]<-B[2]&&C[0]<-C[2])||
            (A[1]>A[2]&&B[1]>B[2]&&C[1]>C[2])||(A[1]<-A[2]&&B[1]<-B[2]&&C[1]<-C[2]))continue;
          if(min(A[2],B[2],C[2])>=near&&max(A[3],B[3],C[3])<=.0001)
            this.triangle(A,B,C,depth,color,false,rect);
          else {
            const poly=clip(clip([A,B,C],3,.0001,-1),2,near,1);
            for(let i=2;i<poly.length;i++)this.triangle(poly[0],poly[i-1],poly[i],depth,color,false,rect);
          }
        }
      }
      if(depth<3)for(const [a,b] of this.world.sights(this.state,cam)){
        if(!b||a.id===cut?.id||this.count>=6)continue;
        const roi=gateRect(a,cam,basis0,screen);
        if(!roi||(roi[2]-roi[0])*(roi[3]-roi[1])*w*h<180)continue;
        const poly=clip(a.corners.map(v=>p([], ...v)),2,cam.scale*.0000001,1);
        for(let i=2;i<poly.length;i++)this.triangle(poly[0],poly[i-1],poly[i],depth,0,true,rect);
        this.view(through(cam,a,b),depth+1,a===b?null:b,roi);
        for(let i=level.length-1;i>=0;i--)if(level[i]>depth)level[i]=depth;
      }
    }
  }
  IP.PaperRenderer=PaperRenderer;
})();

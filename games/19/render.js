/* Each aperture owns an increment of the stencil. The next camera is transformed
   through the link, then clipped against its far jamb. There is no render-to-
   texture approximation, so an oblique walk through a door stays registered. */
(() => {
  'use strict';
  const {basis,local,through,signed,mul,unit,dot,cross,sub,light}=IP;
  function gateRect(g,cam,b,clip) {
    if(signed(g,cam.pos)>.00001) return null;
    const points=g.corners.map(p=>local(cam,p,b));
    let x1=2,x2=-2,y1=2,y2=-2;
    const near=cam.scale*.00001;
    function include(x,y,z) {
      x/=z; y/=z;
      x1=Math.min(x,x1); y1=Math.min(y,y1); x2=Math.max(x,x2); y2=Math.max(y,y2);
    }
    for(let i=0;i<4;i++) {
      const p=points[i],q=points[(i+1)%4];
      if(p[2]>near) include(...p);
      if((q[2]>near)!==(p[2]>near)) {
        const t=(near-p[2])/(q[2]-p[2]);
        include(IP.mix(p[0],q[0],t),IP.mix(p[1],q[1],t),near);
      }
    }
    x1=Math.max(x1,clip[0]);y1=Math.max(y1,clip[1]);
    x2=Math.min(x2,clip[2]);y2=Math.min(y2,clip[3]);
    return x2>x1&&y2>y1?[x1,y1,x2,y2]:null;
  }
  IP.gateRect=gateRect;
  class Gallery {
    constructor(gl,world) {
      this.gl=gl;
      this.world=world;
      this.surfaces=new Map();
      this.meshCache=new WeakMap();
      this.attribs=new Set();
      this.solid=this.make(light.vertex,light.fragment);
      this.sky=this.make(light.screen,light.sky);
      this.mask=this.make(light.mask,light.empty);
      this.depth=this.make(light.depth,light.packed);
      this.full=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,this.full);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);
      this.plate=gl.createBuffer();
      this.temp=gl.createBuffer();
      this.noise=this.texture(512,512,light.noiseTexture(),true);
      this.letters=this.texture(2048,1024,light.atlas(),true);
      this.fbo=gl.createFramebuffer();
      this.z=gl.createRenderbuffer();
    }
    texture(w,h,data,mips=false) {
      const gl=this.gl, tex=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,tex);
      if(data instanceof HTMLCanvasElement) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);
      else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mips?gl.LINEAR:gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST);
      if(mips) gl.generateMipmap(gl.TEXTURE_2D);
      else {
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      }
      return tex;
    }
    make(vert,frag) {
      const gl=this.gl,p=gl.createProgram();
      for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) {
        const s=gl.createShader(type);
        gl.shaderSource(s,src); gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(p,s); gl.deleteShader(s);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const u={},attrib=[];
      for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++) {
        const name=gl.getActiveUniform(p,i).name;
        u[name]=gl.getUniformLocation(p,name);
      }
      for(const [name,n,k] of [['pos',3,0],['normal',3,3],['pigment',3,6],['uv',2,9],['kind',1,11],['occlusion',1,12]]) {
        const id=gl.getAttribLocation(p,name);
        if(id>=0) attrib.push([id,n,k]);
      }
      return {p,u,attrib};
    }
    use(program,buf,stride=13) {
      const gl=this.gl;
      gl.useProgram(program.p);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      for(const i of this.attribs) gl.disableVertexAttribArray(i);
      this.attribs.clear();
      for(const [i,n,k] of program.attrib) {
        this.attribs.add(i);
        gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,k*4);
      }
      return program.u;
    }
    buffer(mesh) {
      if(!this.meshCache.has(mesh)) {
        const gl=this.gl,buf=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);
        this.meshCache.set(mesh,buf);
      }
      return this.meshCache.get(mesh);
    }
    sunlight(u,s) {
      const gl=this.gl;
      gl.uniform4fv(u.sx,s.x);gl.uniform4fv(u.sy,s.y);gl.uniform4fv(u.sz,s.z);
    }
    bake(room) {
      const gl=this.gl, size=room.resolution||1024;
      const sun=unit(room.sun), side=unit(cross([0,1,0],sun)),up=cross(sun,side);
      const coord=(d,k)=>[...mul(d,1/k),.5-dot(d,room.center)/k];
      const s={sun,x:coord(side,room.span),y:coord(up,room.span),z:coord(mul(sun,-1),room.span*2.35),
        texture:this.texture(size,size,null),pixel:1/size};
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,s.texture,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,this.z);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.z);
      gl.viewport(0,0,size,size);
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);
      gl.colorMask(true,true,true,true);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      for(const mesh of room.solid) {
        const u=this.use(this.depth,this.buffer(mesh));
        this.sunlight(u,s);
        gl.drawArrays(gl.TRIANGLES,0,mesh.data.length/13);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      this.surfaces.set(room,s);
    }
    setupCamera(u,cam,b) {
      const gl=this.gl;
      if(u.eye) gl.uniform3fv(u.eye,cam.pos);
      gl.uniform3fv(u.right,b.right);gl.uniform3fv(u.up,b.up);gl.uniform3fv(u.front,b.front);
      gl.uniform2f(u.field,b.fx,b.fy);
      if(u.nearPlane) gl.uniform1f(u.nearPlane,.013*cam.scale);
    }
    bind(n,id,loc) {
      const gl=this.gl;
      gl.activeTexture(gl.TEXTURE0+n);
      gl.bindTexture(gl.TEXTURE_2D,id);
      gl.uniform1i(loc,n);
    }
    scissor(rect) {
      const {gl,w,h}=this;
      const x=Math.floor((rect[0]+1)*w/2),y=Math.floor((rect[1]+1)*h/2);
      gl.scissor(x,y,Math.ceil((rect[2]+1)*w/2)-x,Math.ceil((rect[3]+1)*h/2)-y);
    }
    aperture(g,cam,b,level,reset) {
      const gl=this.gl;
      this.use(this.mask,this.plate,3);
      // A jamb can be behind the eye. Clip all six sides in double precision
      // before projection, then split at the near plane. Both stencil passes
      // use identical screen-space triangles, even within a millimetre of a sill.
      const near=.013*cam.scale;
      function clip(points,f) {
        const out=[];
        for(let i=0;i<points.length;i++){
          const a=points[i],c=points[(i+1)%points.length];
          const da=f(a),dc=f(c);
          if(da>=0)out.push(a);
          if((da>=0)!==(dc>=0))out.push(a.map((v,j)=>IP.mix(v,c[j],da/(da-dc))));
        }
        return out;
      }
      let shape=g.corners.map(p=>local(cam,p,b));
      for(const test of [p=>p[2]-cam.scale*1e-9,p=>p[0]+p[2],p=>p[2]-p[0],p=>p[1]+p[2],p=>p[2]-p[1]])
        shape=clip(shape,test);
      const project=([x,y,z])=>[x/z,y/z,Math.max(-.999999,1.00002-near*2/z)];
      const far=clip(shape,p=>p[2]-near).map(project);
      const close=clip(shape,p=>near-p[2]).map(project);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(far.concat(close).flat()),gl.STREAM_DRAW);
      gl.depthFunc(reset?gl.ALWAYS:gl.LEQUAL); gl.depthMask(reset);
      gl.colorMask(false,false,false,false);
      gl.stencilFunc(gl.EQUAL,level,255); gl.stencilOp(gl.KEEP,gl.KEEP,reset?gl.DECR:gl.INCR);
      if(far.length>=3)gl.drawArrays(gl.TRIANGLE_FAN,0,far.length);
      if(close.length>=3)gl.drawArrays(gl.TRIANGLE_FAN,far.length,close.length);
      gl.colorMask(true,true,true,true); gl.depthMask(true);
      gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);
    }
    draw(cam,state,t) {
      const gl=this.gl;
      this.w=gl.drawingBufferWidth;this.h=gl.drawingBufferHeight;
      this.state=state; this.t=t;
      this.count=0;
      // Prepare only visible neighbours. No GPU work runs while the game sleeps.
      const views=[];
      const visit=(view,cut,depth,rect)=>{
        const room=this.world.rooms[view.room],b=basis(view,this.w/this.h);
        const item={cam:view,cut,depth,rect,b,room,children:[]};
        views.push(item);
        if(depth<4&&views.length<9) {
          for(const [a,d] of this.world.sights(state,view)) {
            if(!d||a.id===cut?.id||views.length>=9)continue;
            const r=gateRect(a,view,b,rect);
            if(!r||(r[2]-r[0])*(r[3]-r[1])*this.w*this.h<100) continue;
            const child=visit(through(view,a,d),d,depth+1,r);
            item.children.push([a,child]);
          }
        }
        return item;
      };
      const main=visit(cam,null,0,[-1,-1,1,1]);
      for(const v of views) if(!this.surfaces.has(v.room))this.bake(v.room);
      gl.viewport(0,0,this.w,this.h);
      gl.disable(gl.SCISSOR_TEST); gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.STENCIL_TEST);
      gl.clearStencil(0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      this.view(main);
      gl.disable(gl.SCISSOR_TEST);
    }
    view({cam,b,cut,depth,rect,room,children}) {
      const gl=this.gl,s=this.surfaces.get(room);
      this.count++;
      this.scissor(rect);
      gl.stencilFunc(gl.EQUAL,depth,255);
      gl.depthFunc(gl.ALWAYS);
      const sky=this.use(this.sky,this.full,3);
      this.setupCamera(sky,cam,b);
      gl.uniform1f(sky.depthSign,room.depthSign||1);
      const highWater=IP.silver.highWater(room.id,this.state);
      gl.uniform1f(sky.skyHeight,highWater?-1:1);
      gl.uniform3fv(sky.zenith,room.sky);gl.uniform3fv(sky.fog,room.fog);gl.uniform1f(sky.tick,this.t);
      this.bind(0,this.noise,sky.noiseMap);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.depthFunc(gl.LEQUAL);
      const u=this.use(this.solid,this.temp);
      this.setupCamera(u,cam,b);
      gl.uniform1f(u.depthSign,room.depthSign||1);
      gl.uniform1f(u.highWater,highWater?1:0);
      gl.uniform4fv(u.cut,cut?[...cut.n,-dot(cut.n,cut.center)]:[0,0,0,-1]);
      gl.uniform3fv(u.sunDir,s.sun);gl.uniform3fv(u.fog,room.fog);gl.uniform3fv(u.tint,room.tint);
      gl.uniform1f(u.haze,room.haze);gl.uniform1f(u.tick,this.t);gl.uniform1f(u.pixel,s.pixel);
      this.sunlight(u,s);
      this.bind(0,this.noise,u.noiseMap); this.bind(1,s.texture,u.lightMap); this.bind(2,this.letters,u.typeMap);
      const meshes=this.world.drawList(room,cam,this.state,depth,this.t);
      for(const [mesh,off,dynamic,noshadow] of meshes) {
        if(!mesh.data.length) continue;
        this.use(this.solid,dynamic?this.temp:this.buffer(mesh));
        if(dynamic)gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STREAM_DRAW);
        gl.uniform3fv(u.offset,off||[0,0,0]);
        gl.uniform1f(u.shadows,noshadow?0:1);
        gl.drawArrays(gl.TRIANGLES,0,mesh.data.length/13);
      }
      for(const [gate,child] of children) {
        this.scissor(child.rect);
        this.aperture(gate,cam,b,depth,false);
        this.view(child);
        this.scissor(child.rect);
        this.aperture(gate,cam,b,depth+1,true);
      }
    }
  }
  IP.Gallery=Gallery;
})();

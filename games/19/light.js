/* The materials and sky share one small tileable noise texture. Static sunlight
   is drawn once per room into an orthographic atlas, even for recursive views. */
(() => {
  'use strict';
  function noiseTexture() {
    const n=512, r=IP.seed(313), data=new Uint8Array(n*n*4);
    const grids=[4,8,16,32,64,128,256].map(size=> {
      const field=Float32Array.from({length:size*size},()=>r()-.5);
      const at=(x,y)=>field[(x&(size-1))+(y&(size-1))*size];
      const smooth=t=>t*t*(3-2*t);
      return (x,y)=>{
        x*=size/n; y*=size/n;
        const i=x|0,j=y|0,a=smooth(x-i),b=smooth(y-j);
        return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
      };
    });
    let k=0;
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const a=grids[0](x,y),b=grids[1](x,y),c=grids[2](x,y),d=grids[3](x,y);
      const e=grids[4](x,y),f=grids[5](x,y),g=grids[6](x,y);
      data[k++]=IP.clamp(128+108*(a+.65*b+.45*c+.33*d+.22*e+.15*f+.11*g),0,255);
      data[k++]=IP.clamp(128+95*(e*.42+f*.61+g*.8+(r()-.5)),0,255);
      data[k++]=r()*255;
      data[k++]=IP.clamp(128+122*(b+.68*c+.45*d+.31*e+.22*f+.15*g),0,255);
    }
    return data;
  }
  function atlas() {
    const canvas=document.createElement('canvas');
    canvas.width=2048; canvas.height=1024;
    const c=canvas.getContext('2d');
    c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle';
    IP.labels.forEach(({str,style},i)=>{
      const x=i%4*512+256,y=Math.floor(i/4)*128+64;
      if(style==='mark') {
        c.save(); c.translate(x,y); c.lineWidth=7; c.strokeStyle='white';
        for(const [a,b] of [[-25,10],[0,-4],[25,-18]]) c.strokeRect(a-26,b-31,52,62);
        c.restore();
      } else {
        c.font=style==='roman'?'108px Georgia, serif':style==='thin'?'94px Arial, sans-serif':'bold 100px Arial, sans-serif';
        c.fillText(str,x,y+5,490);
      }
    });
    return canvas;
  }

  const camera=`
  uniform vec3 eye, right, up, front;
  uniform vec2 field;
  uniform float nearPlane;
  vec4 project(vec3 p) {
    vec3 d=p-eye;
    float z=dot(d,front);
    return vec4(dot(d,right)/field.x,dot(d,up)/field.y,z*1.00002-2.0*nearPlane,z);
  }`;
  const sun=`
  uniform vec4 sx,sy,sz;
  vec3 sunlight(vec3 p) {
    vec4 pos=vec4(p,1.0);
    return vec3(dot(pos,sx),dot(pos,sy),dot(pos,sz));
  }`;
  const vertex=`
  precision highp float;
  attribute vec3 pos,normal,pigment;
  attribute vec2 uv;
  attribute float kind,occlusion;
  varying vec3 P,N,C,shadowCoord;
  varying vec2 U;
  varying float M,A;
  uniform vec3 offset;
  `+camera+sun+`
  void main() {
    P=pos+offset;
    gl_Position=project(P);
    N=normal; C=pigment; U=uv; M=kind; A=occlusion; shadowCoord=sunlight(P);
  }`;

  const fragment=`
  precision highp float;
  varying vec3 P,N,C,shadowCoord;
  varying vec2 U;
  varying float M,A;
  uniform vec3 eye, sunDir, fog, tint;
  uniform vec4 cut;
  uniform float haze, tick, pixel, shadows, depthSign, highWater;
  uniform sampler2D noiseMap,lightMap,typeMap;
  float noise(vec2 p) { return texture2D(noiseMap,p).r; }
  float depthSample(vec2 p,float d) {
    vec2 enc=texture2D(lightMap,p).rg;
    return step(d,enc.x+enc.y/255.);
  }
  float visibility(vec3 p,float angle) {
    if(shadows<.5||min(p.x,p.y)<.001||max(p.x,p.y)>.999) return 1.;
    float d=p.z-pixel*(.36+.52/max(.12,angle));
    vec2 h=vec2(.65,.27)*pixel;
    return .25*(depthSample(p.xy+h,d)+depthSample(p.xy-h,d)+
      depthSample(p.xy+vec2(h.y,-h.x),d)+depthSample(p.xy+vec2(-h.y,h.x),d));
  }
  float hash(vec2 p) { return fract(52.982*fract(dot(p,vec2(.06711056,.00583715)))); }
  float seam(vec2 q,float width,float lod) {
    vec2 dist=abs(fract(q+.5)-.5);
    float v=min(dist.x,dist.y);
    return (1.-smoothstep(.0,width+lod,v))*width/(width+lod*.5);
  }
  void main() {
    if(dot(cut,vec4(P,1.))>.0005) discard;
    vec3 V=eye-P;
    float dist=length(V);
    V=V/max(.0001,dist);
    vec3 n=N;
    float mat=floor(M+.5);
    float alpha=1.;
    float grain=hash(gl_FragCoord.xy)-.5;
    float ang=max(0.,dot(n,sunDir));
    float sun=visibility(shadowCoord,ang);
    float lod=min(.18,dist*.00075/max(.13,abs(dot(n,V))));
    vec3 base=C;
    float smoothness=.0;
    if(mat<3.5) {
      // Mottled aggregate, board marks and stone grain overlaid on cast surfaces.
      vec4 tex=texture2D(noiseMap,U*.175);
      float rough=tex.g-.5;
      float pores=max(0.,.20-tex.g)*1.25;
      float fine=texture2D(noiseMap,U*.41).g-.5;
      float variation=.235*(tex.r-.5)+.27*rough+.12*fine-pores;
      if(mat==1.) {
        vec2 st=U/1.26;
        vec2 tile=floor(st);
        float tileColor=hash(tile+vec2(.23,0.));
        base*=1.+variation*.67+(tileColor-.5)*.064;
        base*=1.-.50*seam(st,.004,lod);
        base+=.055*seam(st+.005,.002,lod);
        smoothness=.16;
      } else if(mat==2.) {
        vec2 cell=U/vec2(2.4,1.2);
        float stain=noise(vec2(U.x*.9,U.y*.057));
        base*=1.+variation*1.28+.108*(stain-.5)+.064*(hash(floor(cell))-.5);
        base*=1.-.32*seam(cell,.003,lod*.62);
        vec2 tie=(abs(fract(cell)-.5)-vec2(.365,.295))*vec2(2.,1.);
        float hole=1.-smoothstep(.010,.019+lod*.32,length(tie));
        base*=1.-.5*hole*(1.-smoothstep(.015,.07,lod));
        base+=.024*seam(cell+.004,.002,lod);
      } else if(mat==3.) {
        base*=1.+variation*.55; smoothness=.17;
      } else {base*=1.+variation;}
    } else if(mat==4.) {
      smoothness=.86;
      base*=.88+.20*noise(U*.5)+.15*abs(n.y);
    } else if(mat==5.) {
      vec2 q=U*vec2(.075,.6);
      float ripple=noise(q+vec2(.031,tick*.013))*.74+texture2D(noiseMap,q*2.7).g*.26;
      float fres=pow(1.-abs(V.y),3.);
      base=mix(base,vec3(.39,.75,.80),.20+.50*fres);
      base+=.19*(ripple-.5);
      base+=vec3(.70,.65,.53)*smoothstep(.68,.87,ripple)*(.14+.80*fres);
      smoothness=.48;
    } else if(mat==8.) {
      alpha=texture2D(typeMap,U).a;
      if(alpha<.15) discard;
    } else if(mat==9.) {
      vec2 q=vec2(P.x+depthSign*P.z,P.y);
      base*=.25+1.07*texture2D(noiseMap,q*.41).g+.45*noise(q);
    } else if(mat==10.) {gl_FragColor=vec4(C,A);return;}
    else if(mat==13.) { base*=.83+.28*noise(U*.5); }
    vec3 bounce=vec3(.456,.503,.583)+n.y*vec3(.057,.082,.095);
    bounce+=vec3(.057,.05,.035)*max(0.,-depthSign*n.z)+vec3(.045,.018,.0)*max(.0,-n.y);
    vec3 direct=vec3(1.,.884,.714)*sun*(.087+.71*ang)*smoothstep(.0,.30,ang);
    vec3 col=base*(bounce+direct*tint)*A;
    if(highWater>.5&&mat<4.5) {
      // Refracted bands fall across the stone but die out at the silver sill.
      vec2 caustic=(P.xz+P.y*vec2(.5,.31))*vec2(.15,.093);
      float crest=abs(noise(caustic+vec2(tick*.014,.0))-noise(caustic.yx+vec2(.51,-tick*.01)));
      float band=1.-smoothstep(.0,.034+lod,crest);
      float pool=smoothstep(.15,2.4,P.z)*(1.-smoothstep(10.,19.,dist));
      col=col*mix(vec3(1.),vec3(.88,.998,1.05),pool)+vec3(.11,.17,.16)*band*band*pool;
    }
    float spec=pow(max(0.,dot(reflect(-sunDir,n),V)),22.);
    col+=smoothness*(vec3(.88,.7,.43)*spec*sun+base*.24*pow(1.-abs(dot(n,V)),3.));
    if(mat==4.) col+=vec3(.22,.136,.045)*(.45+.55*abs(dot(n,V)));
    if(mat==7.||mat==11.) col=C*A;
    if(mat==8.) col=mix(col,base,.48);
    if(mat==12.) col=C*(.88+.095*sun);
    if(mat==14.) { col=C; alpha=A; }
    if(mat==15.) {
      // The ocean is overhead. Cross two small wave trains at a shallow
      // angle for sunlit crests; the hull and rigging remain real geometry.
      vec2 q=U*vec2(.055,.105);
      float a=noise(q+vec2(.014*tick,0.));
      float b=noise(vec2(q.x*.68-q.y*.44,q.x*.56+q.y*1.36)+vec2(0.,-.011*tick));
      float foam=1.-smoothstep(.0,.056+lod,abs(a-b));
      vec3 deep=mix(vec3(.016,.27,.39),vec3(.09,.69,.69),smoothstep(.27,.73,.6*a+.4*b));
      col=(deep+.26*C+vec3(.67,.89,.75)*foam*foam*.28)*A;
      col=mix(col,vec3(.94,.91,.73),.52*pow(1.-abs(V.y),2.));
    }
    float mist=1.-exp(-dist*haze);
    if(mat==11.) mist*=.18;
    col=mix(col,fog,mist);
    col=(col-vec3(.42))*1.052+.42;
    col+=grain*.024;
    gl_FragColor=vec4(col,alpha);
  }`;

  const screen=`
  precision highp float;
  attribute vec3 pos;
  varying vec2 v;
  void main(){v=pos.xy;gl_Position=vec4(v,1.,1.);}`;
  const sky=`
  precision highp float;
  varying vec2 v;
  uniform vec3 right, up, front, zenith, fog;
  uniform vec2 field;
  uniform float tick, depthSign, skyHeight;
  uniform sampler2D noiseMap;
  void main(){
    vec3 ray=normalize(front+v.x*field.x*right+v.y*field.y*up);
    ray.z*=depthSign;
    ray.y*=skyHeight;
    float h=max(.0,ray.y);
    vec3 sky=mix(fog,zenith,pow(smoothstep(-.05,.82,h),.52));
    vec2 uv=ray.xz/(h+.075)*.137;
    uv.x+=tick*.0006;
    float mass=texture2D(noiseMap,uv).r;
    float cloud=.74*mass+.23*texture2D(noiseMap,uv*2.04).a+.03*texture2D(noiseMap,uv*6.).g;
    float c=smoothstep(.555,.708,cloud)*smoothstep(.012,.19,h);
    vec3 milk=mix(vec3(.81,.825,.81),vec3(1.,.955,.86),smoothstep(.56,.71,cloud));
    sky=mix(sky,milk,c*.73);
    sky+=vec3(.19,.132,.068)*pow(max(0.,dot(ray,normalize(vec3(-.86,.52,-.51)))),4.);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    gl_FragColor=vec4(sky+grain*.021,1.);
  }`;
  const mask='precision highp float; attribute vec3 pos; void main(){gl_Position=vec4(pos,1.);}';
  const empty=`precision mediump float; void main(){gl_FragColor=vec4(0.);}`;
  const depth=`precision highp float; attribute vec3 pos;attribute float kind;`+sun+`
  void main(){vec3 p=sunlight(pos); gl_Position=vec4(p*2.-1.,1.);
    if(kind>6.5&&kind<8.5||kind>9.5)gl_Position=vec4(2.,2.,2.,1.);
  }`;
  const packed=`precision highp float;
    void main(){float z=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);}`;
  IP.light={noiseTexture,atlas,vertex,fragment,screen,sky,mask,empty,depth,packed};
})();

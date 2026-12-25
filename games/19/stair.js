/* A complete circuit gains 7.2 m. The floor is a continuous helical covering of
   a square annulus. Unwrap the local height onto the sheet closest to the feet. */
(() => {
  'use strict';
  const {Mesh,M,kit,TAU,clamp,unit}=IP;
  const {pale,bone,stone,brass,red,wine,iron,block,frame,arch,disk,badge,cypress,flight}=kit;
  const {sin,cos,PI}=Math;
  const inner=4.1,outer=8.3,mid=6.2,gain=1.8,lap=gain*4;
  function elevation(x,z,y) {
    const ramp=k=>clamp((k+inner)/(inner*2),0,1)*gain;
    const base=x<=-inner?ramp(z):z>=inner?gain+ramp(x):x>=inner?gain*2+ramp(-z):gain*3+ramp(-x);
    return base+lap*Math.round((y-base)/lap);
  }
  function ramp(m) {
    const h=z=>(z+inner)*gain/(inner*2);
    const n=unit([0,1,-gain/(inner*2)]);
    const strip=(l,r,a,b,c,mat,dy=.003)=>m.face([[l,h(a)+dy,a],[r,h(a)+dy,a],[r,h(b)+dy,b],[l,h(b)+dy,b]],c,mat,n);
    const side=(x,z1,z2,v,w,c=bone)=>m.face([[x,h(z1)+v,z1],[x,h(z2)+v,z2],[x,h(z2)+w,z2],[x,h(z1)+w,z1]],c,M.stone,[x<-mid?-1:1,0,0]);
    strip(-outer,-inner,-inner,inner,'e6d9bf',M.tile,0);
    strip(-outer,-inner,-inner,inner,'9c7951',M.stone,-.44);
    for(const s of [-1,1]) {
      const x=-mid+s*2.1;
      side(x,-inner,inner,0,-.44);
      side(x-s*.14,-inner,inner,.16,0,stone);
      side(x,-inner,inner,.16,0,stone);
      strip(x,x-s*.14,-inner,inner,pale,M.stone,.16);
      strip(-mid+s*1.67,-mid+s*1.72,-inner,inner,brass,M.brass,.011);
      for(let j=0;j<=4;j++) {
        const z=inner*(j/2-1);
        m.box(x-s*.07,h(z)+.39,z,.037,.58,.046,iron,M.matte);
      }
      m.tube([x-s*.07,.69,-inner],[x-s*.07,gain+.69,inner],.032,.032,brass,M.brass,5);
    }
    for(let i=1;i<18;i++) {
      const z=inner*(i/9-1);
      strip(-outer+.15,-inner-.15,z-.015,z+.015,'9d8976',M.stone,.009);
    }
    for(let i=-1;i<2;i++) {
      const z=i*.37;
      for(const s of [-1,1]) {
        const p=(a,b)=>[-mid+s*a,h(z+b)+.018,z+b];
        m.face([p(0,.15),p(.26,-.04),p(.26,-.12),p(0,.07)],'a43c20',M.paint,n);
      }
    }
  }
  function buildStair(m,entry,exit) {
    for(let i=0;i<4;i++) {
      m.at(0,i*gain,0,1,i*PI/2,()=>{
        m.box(-mid,-.224,-mid,4.2,.44,4.2,bone,M.wall);
        m.slab(-mid,-mid,4.2,4.2,0,'ebe1ca',M.tile);
        badge(m,-mid,.012,-mid,.53);
        if(i>0) {
          m.box(-outer+.14,.175,-mid,.28,.35,4.2,stone,M.wall);
          m.box(-mid,.175,-outer+.14,4.2,.35,.28,stone,M.wall);
          block(m,-outer+.52,-outer+.52,1.04,1.04,lap,'d4c2a8');
          m.box(-outer+.52,lap-.31,-outer+.52,1.21,.57,1.21,'a74b32',M.wall);
          m.label(String(i),-outer+1.052,1.84,-outer+.55,1.6,.89,'7f3a26',-PI/2,'roman');
          m.label(String(i),-outer+.55,1.84,-outer+1.052,1.6,.89,'7f3a26',PI,'roman');
          m.box(-outer-1.6,1.5,-outer-1.6,2.4,8.4,2.4,'c89872',M.wall);
          m.ring(-outer-.9,3.54,-mid,1.8,.09,.26,brass,M.brass,0,PI,14);
        }
        ramp(m);
        // Vertical slots repeat at the same landings on every storey.
        for(const z of [-3.88,3.88]) {
          m.box(-outer-.31,lap*.5+(z>0?gain:0),z,.63,lap,.52,stone,M.wall);
          m.box(-outer+.018,lap*.5+(z>0?gain:0),z,.032,lap,.048,brass,M.brass);
        }
        m.box(-outer-.46,4.53,0,.79,.51,8.15,stone,M.wall);
        m.box(-outer-.46,4.24,0,.84,.065,8.15,brass,M.brass);
      });
    }
    frame(m,entry,.32,.5);
    frame(m,exit,.32,.5);
    m.box(-8.14,3.54,-8.14,.36,7.2,.36,stone,M.wall);
    for(let i=0;i<2;i++)m.at(-mid,0,-mid,1,i*PI/2,()=>{
      m.box(0,5.8,-2.36,4.2,2.43,.88,'cfa783',M.wall);
      m.label('∞',0,5.71,-1.901,4.32,1.35,'834131',PI,'roman');
      for(const s of [-1,1])m.box(s*1.96,2.29,-2.23,.26,4.58,.44,stone,M.wall);
    });
  }
  function shaft() {
    const m=new Mesh();
    for(let i=0;i<4;i++) {
      const y=3.31+(i-1)*lap*2;
      disk(m,0,y,0,1.7,-.66);
    }
    m.tube([0,-34,0],[0,56,0],.028,.028,brass,M.brass,7);
    for(let i=0;i<14;i++) {
      const a=i/14*TAU,r=25+7*sin(3*a);
      m.at(r*cos(a),0,r*sin(a),1,-a,()=>{
        m.box(0,-6,0,2.6,32+19*sin(a*8),4.3,i%3?'e8cfa7':'b55331',M.wall);
        if(i%2)m.box(0,22+i,0,2.6,10,4.3,bone,M.wall);
      });
    }
    m.slab(0,0,170,170,-35,'396e78',M.water);
    return m.finish();
  }
  IP.stair={buildStair,elevation,lap,shaft};
})();

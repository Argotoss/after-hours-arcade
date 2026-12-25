/* Beyond the model, the beginning acquires a second gravity. The upper
   walk and the visitor are reflected as physical geometry, never a screen
   reflection, so their two shadows and silhouettes part as you turn. */
(() => {
  'use strict';
  const {Mesh,M,kit,gate}=IP;
  const {pale,stone,bone,brass,red,frame,arch,cypress,flight,inlay,badge}=kit;
  const height=10.42;
  function invert(m) {
    for(let i=0;i<m.data.length;i+=13) {
      m.data[i]=-m.data[i];
      m.data[i+1]=height-m.data[i+1];
      m.data[i+3]=-m.data[i+3];m.data[i+4]=-m.data[i+4];
    }
    return m.finish();
  }
  function hanging() {
    const m=new Mesh();
    for(let row=0;row<3;row++) {
      const z=9.6*row;
      m.at(0,0,z,1,0,()=>{
        m.box(0,-.28,0,7.8,.54,9.6,stone,M.wall);
        m.slab(0,0,7.8,9.6,0,pale,M.tile);inlay(m,0,0,0,1.18,9.6);
        for(const s of [-1,1]) {
          m.box(3.79*s,.11,0,.24,.22,9.6,bone,M.wall);
          m.box(3.79*s,.238,0,.235,.026,9.6,brass,M.brass);
        }
        frame(m,gate('halo','A',0,0,4.8,0,3,3.86));
        badge(m,0,.011,2.32,.46);
      });
    }
    frame(m,gate('halo','A',0,0,-4.8,Math.PI,3,3.86));
    // The stone fragments of the first staircase finish here.
    flight(m,3.91,.02,3.72,Math.PI/2,16,1.84,.184,.334,.55,bone);
    m.box(10.21,2.7,3.72,1.97,.53,1.88,bone,M.wall);
    cypress(m,10.22,2.97,3.72,5.1,.42);
    for(let j=0;j<4;j++) {
      m.at(5.3,0,6.32+j*4.52,1,Math.PI/2,()=>arch(m,0,-3.84,0,1.94,3.46,.32,1.15,stone,14));
    }
    return invert(m);
  }
  function witness(s) {
    const m=new Mesh();
    // A counter-walk on the far side of the upper sill, always facing away.
    kit.walker(m,-s.x,0,9.6+s.z,-s.yaw,1,s.stride,s.walk);
    return invert(m);
  }
  IP.underside={hanging,witness};
})();

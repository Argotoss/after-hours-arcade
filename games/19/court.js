(() => {
  'use strict';
  const {M,seed,TAU,gate}=IP;
  const {stone,pale,bone,honey,shadow,red,vermilion,wine,brass,iron,ink,mark,frame,cypress,arch,flight,disk,seascape,inlay,badge,block}=IP.kit;
  const PI=Math.PI;

  function court(m,entry,exit,detail=true) {
    // All the elements between the brass rails recur at model scale.
    m.box(0,-.32,0,8.4,.62,9.6,stone,M.wall);
    m.slab(0,0,8.4,9.6,0,'ebe0c9',M.tile);
    inlay(m,0,0,0,1.18,9.6);
    badge(m,0,.011,2.32,.46);
    for(const z of [-4.8,4.8]) {
      for(const s of [-1,1]) {
        m.box(s*3,.16,z,2.28,.32,.3,bone,M.wall);
        m.box(s*3,.339,z,2.28,.042,.32,pale,M.stone);
        m.contact(s*3,z,2.28,.3,0,.28,.39);
      }
    }
    for(const s of [-1,1]) {
      m.box(s*4.05,.14,0,.3,.28,9.6,bone,M.wall);
      m.box(s*4.05,.29,0,.33,.045,9.6,pale,M.stone);
      m.contact(s*4.05,0,.3,9.6,0,.34,.47);
      m.slab(s*3.54,0,.04,9.6,.01,brass,M.brass);
    }
    frame(m,entry);
    frame(m,exit);
    // A tall clipped portico on the west side. The roof slots draw a sundial on the floor.
    for(const z of [-4.45,-1.28,4.5]) {
      block(m,-4.21,z,.69,.64,6.35,stone);
      m.box(-3.34,5.60,z,3.58,.44,.54,bone,M.wall);
    }
    m.box(-4.92,5.68,0,1.27,.53,10.05,pale,M.wall);
    m.box(-1.64,5.93,0,.29,.32,10.05,stone,M.wall);
    block(m,-4.46,3.48,2.05,1.78,8.8,'ddc8a9');
    m.box(-4.46,8.6,3.48,2.22,.3,1.94,pale,M.wall);
    m.label('01',-4.47,2.81,2.58,2.56,1.64,'8c3624',0,'thin');
    m.box(-4.47,1.92,2.563,1.31,.026,.025,'904f2c',M.brass);
    m.label('E C H O',-4.47,1.68,2.56,1.02,.16,'583628');
    m.box(-3.42,2.41,3.24,.036,4.82,.031,brass,M.brass);
    cypress(m,5.69,-.7,3.44,4.9,.39);
    cypress(m,6.6,-.72,3.97,4.16,.33,seed(23));
    m.box(5.43,-.5,4.33,2.8,.78,2.4,stone,M.wall);
    // Cantilevered passage. The second flight is upside down.
    flight(m,1.72,.1,10.8,PI/2,24,1.92,.17,.35,.72,bone);
    m.box(11.04,3.73,10.8,1.86,.7,1.92,bone,M.wall);
    m.box(11.53,1.83,10.89,.36,3.24,1.6,stone,M.wall);
    m.box(11.53,.6,10.89,.38,.096,1.62,brass,M.brass);
    m.box(11.04,4.105,10.8,1.87,.05,1.94,pale,M.stone);
    flight(m,11.02,4.08,11.76,0,17,1.84,.17,.34,.68,stone);
    m.box(11.04,6.61,18.42,1.86,.72,1.83,bone,M.wall);
    flight(m,10.15,6.97,18.42,-PI/2,24,1.82,.17,.35,.68,stone);
    m.box(1.05,10.68,18.42,1.5,.74,1.82,pale,M.stone);
    const topGate=gate('sky','A',1.05,11.05,18.42,-.22,1.26,1.86);
    frame(m,topGate);
    m.box(1.07,9.62,18.42,.12,1.46,1.81,brass,M.brass);
    m.box(1.07,8.97,18.42,.3,.17,1.82,iron,M.matte);
    if(!detail)return;
    for(let i=0;i<5;i++){
      const z=5+i*3;
      block(m,-3.96,z,1.27,1.36,8.68,stone,-4);
      m.box(-4.43,4.72,z,2.02,.33,2.97,bone,M.wall);
    }
    for(let i=0;i<7;i++) {
      const z=5+i*4.7;
      m.at(-9,0,z,1,PI/2,()=>arch(m,0,-6,0,1.97,10.6,.38,1.6,'dac8ad',12));
    }
    m.box(-9,7.23,18.83,1.68,.69,32.91,pale,M.wall);
    for(let i=0;i<4;i++) cypress(m,-8.84+2.28*i,-.37,8.5+i*2.83,5.2-.63*i,.49,seed(i+53));
    m.box(-3.77,-1.1,13.43,12.7,1.61,15.1,stone,M.wall);
    m.slab(0,7.7,45,43,-.69,'307f86',M.water);
    m.box(-6.48,.21,4.6,2.4,9.1,6.4,'dcc7aa',M.wall);
    m.box(-6.52,7.27,3,1.38,4.1,2.8,stone,M.wall);
    for(const z of [2.85,5.94]) {
      m.box(-5.3,1.96,z,.035,3.95,.49,'412f26',M.matte);
    }
    // A low landing and a second horizon visible on looking back.
    for(let i=0;i<6;i++) arch(m,-11+i*4.58,-5.7,-20,1.94,8.6,.35,1.8,bone,12);
    m.box(.45,5.43,-20,27.48,.48,1.9,stone,M.wall);
    m.box(-6,4.04,-13,4,10.88,2.4,'b54d32',M.wall);
    m.ring(-6,6.16,-11.75,1.27,.037,.06,brass);
    for(let i=0;i<3;i++) cypress(m,2.1+i*3,-.59,-11.8,4.36+i*.51,.51,seed(40+i));
    m.box(5,-1,-11.8,11.8,.96,2.16,bone,M.wall);
    // Fragments on the far shore.
    for(let i=0;i<9;i++) {
      const x=12.4+i*4.94;
      arch(m,x,-5.82,30.77,2.13,7.5,.34,1.57,'e7d4b8',10);
    }
    m.box(32.16,4.36,30.77,44.46,.42,1.67,pale,M.wall);
    for(let i=0;i<7;i++) {
      const x=22.72, z=-18.62+5.33*i;
      m.at(x,0,z,1,PI/2,()=>arch(m,0,-6.2,0,2.21,6.47,.455,2.58,stone,10));
    }
    seascape(m);
    disk(m,8.28,7.49,13.7,2.16,.17);
    m.tube([8.28,10.65,13.7],[8.28,46,13.7],.015,.014,iron,M.matte,6);
  }
  IP.buildCourt=court;
})();

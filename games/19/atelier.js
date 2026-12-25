/* The display and the walkable court use the exact same mesh in the same room.
   F is the smaller observer's collision layer, not a second copy of the scene. */
(() => {
  'use strict';
  const {Mesh,M,kit,TAU,seed,gate}=IP;
  const {stone,bone,pale,brass,ink,honey,iron,red,frame,arch,inlay,badge,disk,cypress,block,flight}=kit;
  const {sin,cos,PI}=Math;
  const scale=1/8, table=1.035, pivot=1.46, origin=.78;
  const f=z=>origin+scale*z;
  const littleIn=gate('F0','F',0,table,f(-4.8),PI,3*scale,3.86*scale);
  const littleOut=gate('F1','F',0,table,f(4.8),0,3*scale,3.86*scale);
  const west=gate('E2','E',-9,0,-2.61,-PI/2,3,3.86);
  const aligned=s=>s.model===1&&s.orbit===0;
  function atelier(m,entry,exit) {
    m.slab(0,.5,18,21,0,'cfbc98',M.tile);
    m.box(0,-.52,.5,18,1.02,21,bone,M.wall);
    inlay(m,0,0,-5.95,1.18,7.99);
    for(const z of [-8.84,-5.85]) badge(m,0,.01,z,.29);
    for(const s of [-1,1]) {
      block(m,5.47*s,-10,7.1,1,10.55,'e7c89b');
      m.box(5.47*s,4.61,-9.41,7.1,.08,.19,brass,M.brass);
      m.box(5.47*s,7.83,-9.41,7.1,.08,.19,brass,M.brass);
      for(const [z,len] of [[-7.12,5.76],[4.97,11.86]])m.box(s*8.95,.25,z,.21,.5,len,pale,M.stone);
      for(const z of [-8.59,-5.25,.04,4.62,9.52]) {
        block(m,s*9.34,z,1.24,.96,12.34,bone);
        m.box(s*8.69,6.1,z,.078,12.2,.119,brass,M.brass);
      }
      m.box(s*8.91,12.15,0,2.52,1.1,22.26,stone,M.wall);
      for(let j=0;j<4;j++) {
        const z=8.24-j*5.31;
        m.at(s*11,0,z,1,PI/2,()=>arch(m,0,-4,0,2.14,9.68,.515,2.12,'cb865e',16));
      }
      for(const z of [1.32,7.68])cypress(m,s*10.31,-.42,z,7.28,.61,seed(z*76));
    }
    m.box(0,7.67,-10.04,3.88,5.88,1.02,stone,M.wall);
    // Black wood, concentric calibration rings and a single fixed pointer.
    m.tube([0,0,pivot],[0,.84,pivot],2.08,1.8,'3a3530',M.matte,64);
    for(const [y,r,d,c] of [[.06,2.09,.05,brass],[.77,2.06,.08,brass],[.81,2.42,.155,iron],[.968,2.43,.05,brass],[1.019,2.39,.010,'655735']]) {
      m.tube([0,y,pivot],[0,y+d,pivot],r,r,c,c===brass?M.brass:M.matte,64);
    }
    for(let i=0;i<80;i++) {
      m.at(0,table,pivot,1,TAU*i/80,()=>{
        m.slab(0,2.278,i%5?.011:.025,i%5?.098:.183,.005,brass,M.brass);
      });
    }
    m.box(0,.9,pivot-2.418,1.38,.22,.022,iron,M.matte);
    m.label('1  :  8',0,.9,pivot-2.433,1.23,.144,'f6cf83',0,'thin');
    m.face([[-.124,table+.008,pivot-2.375],[.124,table+.008,pivot-2.375],[0,table+.008,pivot-2.158]],'ffbd5b',M.light,[0,1,0]);
    m.at(0,table,pivot,1,PI/4,()=>{
      m.tube([0,.006,2.265],[0,.026,2.265],.093,.093,brass,M.brass,24);
      m.tube([0,.025,2.265],[0,.028,2.265],.054,.054,iron,M.matte,20);
    });
    m.box(0,.19,10.88,18,.38,.26,stone,M.wall);
    m.box(0,.414,10.88,18,.053,.31,brass,M.brass);
    // The full-size orrery is the one visible through the model's open roof.
    for(const s of [-1,1]){
      block(m,s*5.8,10.81,2.54,1.34,13.43,pale);
      m.box(s*5.8,6.91,10.03,1.52,12.86,.19,'a52e1a',M.rug);
      m.box(s*5.8,1.05,9.92,1.52,.05,.033,brass,M.brass);
      m.ring(s*5.8,3.02,9.92,.56,.035,.054,brass,M.brass);
    }
    m.ring(0,3.1,10.83,6.94,1.19,1.52,stone,M.wall,0,PI,40);
    m.ring(0,3.1,10.01,5.91,.094,.105,brass,M.brass,0,PI,40);
    disk(m,0,6.36,8.48,2.04,.23);
    m.tube([0,9.16,8.48],[0,18,8.48],.026,.026,brass,M.brass,7);
    for(let i=0;i<7;i++)m.box(0,12.91,-8.67+i*3.1,20,.71,.64,bone,M.wall);
    for(let i=0;i<3;i++) {
      m.box(-10.24,2.45+5.52*i,.27,2.68,.42,20.48,pale,M.wall);
      m.box(-10.14,2.21+5.52*i,.27,2.57,.087,20.48,brass,M.brass);
    }
    m.box(-9.86,2.54,-2.6,.69,5.08,4.49,'d4b28b',M.wall);
    m.box(-9.21,5.64,-2.59,1.83,.47,4.51,bone,M.wall);
    m.label('1 : 1',-8.282,5.64,-2.61,2.05,.32,'842912',-PI/2,'thin');
    m.label('1 : 8',8.282,5.64,-2.61,2.05,.32,'842912',PI/2,'thin');
    frame(m,west);
    m.box(9.86,2.54,-2.6,.69,5.08,4.49,'d4b28b',M.wall);
    m.box(9.21,5.64,-2.59,1.83,.47,4.51,bone,M.wall);
    // Deliberately leave a break in the low edging at the scale portal.
    m.box(8.76,.006,-2.61,.49,.02,3.34,honey,M.brass);
    m.box(0,-4.75,0,146,.37,125,'318287',M.water);
    for(let j=0;j<8;j++)arch(m,-17.5+5*j,-5,24.21,2.1,8.3,.4,2.54,stone,10);
    frame(m,entry); frame(m,exit);
  }
  function onTable(m,fn) {
    m.at(0,table,origin-pivot,scale,0,()=>fn(m));
  }
  function model(angle) {
    const m=new Mesh();
    m.at(0,0,pivot,1,angle,()=>{
      m.tube([0,table-.014,0],[0,table-.001,0],2.161,2.161,'3d6765',M.paint,60);
      onTable(m,()=>{
        const front=gate('sample0','A',0,0,-4.8,PI,3,3.86);
        const back=gate('sample1','A',0,0,4.8,0,3,3.86);
        IP.buildCourt(m,front,back,false);

        m.box(0,-.24,10.32,12.93,.36,9.6,'508485',M.water);
        m.box(0,-.33,1.18,13.68,.22,14.4,'508485',M.water);
        for(let i=0;i<3;i++)arch(m,-4.86+4.19*i,-.37,16.3,1.81,2.74,.284,.85,stone,10);
      });
      m.box(0,table+.01,-1.67,.022,.015,.66,brass,M.brass);
      m.face([[-.115,table+.015,-1.955],[.115,table+.015,-1.955],[0,table+.015,-2.14]],'f14a21',M.light,[0,1,0]);
    });
    return m.finish();
  }
  function arm(angle) {
    const m=new Mesh();
    m.at(0,0,pivot,1,angle,()=>{
      onTable(m,()=>{
        disk(m,8.28,7.49,13.7,2.16,.17);
        m.tube([8.28,5.24,13.7],[8.28,.01,13.7],.036,.036,brass,M.brass,8);
      });
      m.at(0,table,0,1,PI/4,()=>{
        m.slab(0,1.72,.033,.58,.008,brass,M.brass);
        m.tube([0,.007,2.042],[0,.028,2.042],.087,.087,red,M.paint,24);
      });
    });
    return m.finish();
  }
  IP.atelier={atelier,model,arm,west,aligned,littleIn,littleOut,scale,table,pivot,origin,onTable};
})();

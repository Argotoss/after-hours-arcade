/* The near half of the mirror court. The brass semicircle closes in reflection. */
(() => {
  'use strict';
  const {M,kit,seed} = IP;
  const {stone,pale,bone,brass} = kit;
  const {PI,cos,sin} = Math;
  const sides=[-1,1], bronze='775233', patina='295452';

  function sounding(m) {
    // At high water the tip of the plumb line is exactly over the red pin.
    const point=(a,r,y)=>[r*cos(a),y,-6+r*sin(a)];
    for(let i=0;i<48;i++){
      const a=i*PI/24,b=(i+1)*PI/24;
      const band=(r,w,y,color,material)=>m.face(
        [point(a,r,y),point(b,r,y),point(b,r-w,y),point(a,r-w,y)],color,material,[0,1,0]);
      band(1.09,.076,.008,patina,M.matte);
      band(1.07,.024,.011,brass,M.brass);
      band(.83,.015,.008,bronze,M.matte);
      const tip=point(a,i%6===0?.73:.92,.013);
      m.face([point(a-.015,1,.013),point(a+.015,1,.013),tip],brass,M.brass,[0,1,0]);
      if(i%6===0){
        const outer=point(a,i%12?.56:.78,.012),pin=point(a,.091,.012);
        for(const s of sides)m.face([pin,outer,point(a+s*.53,.214,.012)],s<0?patina:brass,M.brass,[0,1,0]);
      }
    }
    m.at(0,0,-6,1,PI/4,()=>{
      m.slab(0,0,.166,.166,.014,bronze,M.matte);
      m.slab(0,0,.115,.115,.015,kit.vermilion,M.line);
    });
  }

  function pavement(m,radius) {
    m.box(0,-.55,-6,15,1.09,12,stone,M.wall);
    // Fit twelve by ten courses to the shader's 1.26 metre tile repeat.
    const xs=[-7.5,-6.25,6.25,7.5], zs=[-12,-10.8,0];
    for(let i=0;i<3;i++) for(let j=0;j<2;j++) {
      const a=xs[i],b=xs[i+1],c=zs[j],d=zs[j+1];
      const p=[[a,0,c],[b,0,c],[b,0,d],[a,0,d]];
      m.face(p,i===1 && j===1 ? 'eaddc6' : 'cdbda3',M.tile,[0,1,0],1,
        p.map(([x,,z])=>[x*1.26/1.25,z*1.26/1.2]));
    }
    for(const s of sides) {
      m.slab(6.25*s,-5.4,.046,10.8,.005,bronze,M.matte);
      m.slab(6.20*s,-5.4,.023,10.8,.005,brass,M.brass);
      const dx=s*(radius-1.10),len=Math.hypot(dx,11.62);
      m.at(s*(radius+1.10)/2,0,-5.81,1,Math.atan2(dx,11.62),()=>{
        m.slab(0,0,.088,len-.024,.005,bronze,M.matte);
        m.slab(0,0,.044,len-.024,.009,brass,M.brass);
        m.slab(.09*s,0,.014,len-.03,.007,brass,M.brass);
        for(let i=1;i<10;i++) {
          m.slab(.107*s,len*(i/10-.5),.145,.033,.011,brass,M.brass);
        }
      });
    }
    const point=(a,r,y)=>[r*cos(a),y,-r*sin(a)];
    for(const [r,w,y,col] of [[radius,.085,.012,bronze],[radius-.02,.041,.015,brass],
      [radius-.26,.021,.012,brass]]) {
      for(let i=0;i<48;i++) {
        const a=i*PI/48,b=(i+1)*PI/48;
        m.face([point(a,r,y),point(b,r,y),point(b,r-w,y),point(a,r-w,y)],col,M.brass,[0,1,0]);
      }
    }
    for(let i=1;i<48;i++) {
      const a=i*PI/48, major=i%6===0;
      const [x,y,z]=point(a,radius-.17,.014);
      m.at(x,y,z,1,a+PI/2,()=>m.slab(0,0,major ? .044 : .02,major ? .16 : .078,0,brass,M.brass));
    }
  }

  function parapet(m,length) {
    m.box(0,.29,0,length,.62,.26,stone,M.wall,[.68,.68,1,1]);
    m.box(0,.617,0,length,.036,.275,patina,M.matte);
    m.box(0,.69,0,length,.11,.34,pale,M.stone);
    // Only shade the inner edge. The long rails end on the mirror plane.
    const r=length/2;
    m.face([[-r,.006,.13],[r,.006,.13],[r,.006,.38],[-r,.006,.38]],
      '211914',M.shade,[0,1,0],[.34,.34,0,0]);
  }

  function arcade(m,s) {
    const x=s*8.14;
    for(const z of [-9.86,-6,-2.14]) {
      m.at(x,0,z,1,-s*PI/2,()=>{
        kit.arch(m,0,0,0,1.58,2.95,.35,1.10,stone,16);
        m.ring(0,2.95,.561,1.681,.037,.026,brass,M.brass,0,PI,16);
      });
    }
    for(const [z,d] of [[-11.615,.45],[-7.93,.84],[-4.07,.84],[-.385,.45]]) {
      m.box(x,.45,z,1.21,.90,d,'c3ac8b',M.wall);
      m.box(x,.96,z,1.26,.12,d,bone);
      m.box(x,2.81,z,1.18,.05,d,bronze,M.brass);
      m.box(x,2.904,z,1.28,.136,d,pale);
    }
    // A continuous cornice and an open comb of rafters above the water.
    m.box(9.03*s,4.995,-6,3,.23,11.82,bone);
    m.box(9.03*s,5.15,-6,2.88,.08,11.78,patina,M.matte);
    m.box(9.03*s,5.30,-6,3.04,.22,11.92,pale);
    for(let i=0;i<13;i++) {
      const z=-11.76+i*.96;
      if(Math.abs(z+10.08)<.9 || Math.abs(z+1.92)<.9) continue;
      m.box(9.95*s,5.61,z,4.68,.40,.19,stone,M.wall);
    }
  }

  // Fold each agave leaf along its spine so the sun picks out just one edge.
  function agave(m,x,z,rand) {
    const root=[x,.45,z];
    for(let i=0;i<12;i++) {
      const a=i*2.4, r=.42-.024*i, h=.21+i*.024+rand()*.10;
      const leaf=(t,y,w)=>[x+r*t*cos(a)-w*sin(a),.45+y,z+r*t*sin(a)+w*cos(a)];
      const tip=leaf(1,h,0), ridge=leaf(.47,h*.68,0);
      for(const s of sides) {
        const edge=leaf(.48,h*.50,.06*s);
        const color=s<0?'527359':'93a05c';
        m.face([root,edge,ridge],color,M.tree,[-cos(a)*.8,.6,-sin(a)*.8],.77);
        m.face([ridge,edge,tip],color,M.tree,[-cos(a)*.6,.8,-sin(a)*.6]);
      }
    }
  }

  function garden(m,s,rand) {
    // A flooded terrace beyond each arcade. The two stone circles rise to
    // different heights, so that one bites into the water and one clears it.
    m.box(11.17*s,-.69,-6,7.30,1.04,11.92,stone,M.wall);
    m.slab(11.56*s,-6,5.92,11.62,-.085,'277e80',M.water);
    m.box(8.49*s,-.06,-6,.26,.23,11.86,bone);
    for(const z of [-11.84,-.16]) m.box(11.56*s,-.02,z,6.42,.34,.26,bone);
    m.box(14.66*s,-.01,-6,.28,.36,11.60,pale);
    for(const [z,h,r] of [[-10.08,4.9,.61],[-1.92,6.35,.72]]) {
      const x=11.36*s;
      m.box(x,.12,z,2.05,.48,2.32,stone,M.wall);
      m.box(x,.38,z,2.13,.13,2.40,pale);
      m.slab(x,z,1.87,2.14,.453,'524b30',M.matte);
      kit.cypress(m,x,.455,z,h+(s<0 ? .55 : 0),r,rand);
      for(const k of sides) agave(m,x-.61*s,z+k*.71,rand);
    }
    m.at(12.54*s,0,-6,1,-s*PI/2,()=>{
      const y=s<0?1.52:2.55;
      m.ring(0,y,0,2.37,.42,.68,bone,M.stone,0,2*PI,40);
      m.ring(0,y,.30,1.96,.056,.14,brass,M.brass,0,2*PI,40);
      for(const k of sides) {
        m.box(k*2.38,y/2-.06,0,.24,y+.28,.50,stone,M.wall);
        m.box(k*2.38,y,0,.32,.16,.54,brass,M.brass);
      }
    });
    m.at(16.42*s,0,-9.3,1,-s*PI/2,()=>{
      for(const x of [-6,0,6]) kit.arch(m,x,-7,0,2.58,4.72,.42,1.48,stone,12);
      m.box(0,.85,0,18.1,.26,1.74,pale);
      m.box(0,1.025,0,18.1,.09,1.56,bronze,M.brass);
    });
  }

  IP.buildLoggia=function(m,entry,mirror) {
    pavement(m,mirror.w*.44);
    sounding(m);
    const rand=seed(751);
    for(const s of sides) {
      m.at(7.33*s,0,-6,1,-s*PI/2,()=>parapet(m,12));
      m.at(4.54*s,0,-11.83,1,0,()=>parapet(m,5.30));
      arcade(m,s);
      garden(m,s,rand);
    }
    kit.frame(m,entry);
  };
})();

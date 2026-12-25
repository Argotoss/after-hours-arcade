/* The same opening is a limestone circle from one end of the walk and
   a vermilion triangle from the other. Brass inlays mark the viewpoints. */
(() => {
  'use strict';
  const {M,TAU,seed,kit:K}=IP;
  const {stone,bone,pale,brass,vermilion}=K;
  const {sin,cos,PI,atan2}=Math;
  const eye=1.62, station=8;
  const ochre='c5a27c', bronze='895730', patina='174843';

  function aperture(m) {
    // At image angle t, the two radii a and b define opposite rays.
    // Solve r = a (station + z) = b (station - z) for each arris.
    // One skin lies on a triangular pyramid and one on a circular cone.
    const height=.70, base=.285, width=.86, slope=(height+base)/width;
    const corner=atan2(base,width);
    const courses=[
      [0,.070,brass,M.brass],
      [.053,0,pale,M.stone],
      [.122,0,bronze,M.brass],
      [.152,0,bone,M.wall],
      [.815,0,brass,M.brass],
      [.854,0,stone,M.stone],
      [.962,0,pale,M.stone],
      [1,.045,ochre,M.wall],
      [1,1,stone,M.wall],
      [.055,1,'832616',M.paint],
      [0,.95,vermilion,M.paint],
      [0,.826,brass,M.brass],
      [0,.778,'db381e',M.paint],
      [0,.17,'812015',M.paint],
      [0,.134,vermilion,M.paint]
    ];
    function section(t) {
      const x=cos(t), y=sin(t);
      const edge=1/Math.max((slope*Math.abs(x)+y)/height,-y/base);
      return courses.map(([u,v])=>{
        const a=.46+.11*u, b=edge*(.78+.22*v);
        const r=2*station*a*b/(a+b);
        return [r*x,eye+r*y,station*(b-a)/(a+b)];
      });
    }
    // Split precisely at the three corners. A narrow key crosses each fold.
    function side(from,to,n) {
      let prev=section(from);
      for(let j=0;j<=n+1;j++) {
        const t=j===n+1?to:from+.006+(to-from-.012)*j/n;
        const next=section(t);
        for(let i=0;i<courses.length;i++) {
          const k=(i+1)%courses.length, [,,c,mat]=courses[i];
          const key=(j===0||j===n+1)&&(i===3||i===12);
          m.face([prev[i],next[i],next[k],prev[k]],key?brass:c,key?M.brass:mat);
        }
        prev=next;
      }
    }
    side(-corner,PI/2,22);
    side(PI/2,PI+corner,22);
    side(PI+corner,TAU-corner,28);
  }

  function causeway(m) {
    // The lower sweep of the aperture passes just beneath the deck.
    m.box(0,-.17,0,4.8,.34,20,'eee1c8',M.tile);
    K.inlay(m,0,0,0,1.77,19.22);
    for(const s of [-1,1]) {
      m.box(s*2.50,-.055,0,.20,.47,20,stone,M.wall);
      m.box(s*2.50,.199,0,.194,.038,20,bronze,M.brass);
      m.box(s*2.51,.252,0,.22,.068,20,pale,M.stone);
      const p=(x,z)=>[s*x,.005,z];
      m.face([p(2.4,-10),p(2.4,10),p(2.12,10),p(2.12,-10)],
        '382719',M.shade,[0,1,0],[.32,.32,0,0]);
    }
    for(const z of [-station,station]) {
      const n=z<0?44:3, r=z<0?.36:.46;
      const p=(i,d)=>[d*sin(i*TAU/n),.007,z-d*cos(i*TAU/n)];
      for(let i=0;i<n;i++) {
        m.face([p(i,r),p(i+1,r),p(i+1,r-.041),p(i,r-.041)],brass,M.brass,[0,1,0]);
      }
      m.face([[0,.007,z-.09],[.09,.007,z],[0,.007,z+.09],[-.09,.007,z]],vermilion,M.paint,[0,1,0]);
      for(const s of [-1,1]) {
        m.slab(s*1.12,z,1.20,.021,.007,brass,M.brass);
        m.slab(s*2.51,z,.22,.12,.289,brass,M.brass);
      }
    }
  }

  // Half a turn about the eye line. Rotate the masonry, foliage, normals
  // and contact shadows together, including the little feet of each arch.
  function inverted(m) {
    const other=Object.create(m);
    other.face=(points,c,mat,n,occ,uv)=>m.face(
      points.map(([x,y,z])=>[-x,2*eye-y,z]),c,mat,n&&[-n[0],-n[1],n[2]],occ,uv);
    return other;
  }

  function garden(m,rand) {
    const z=6.3;
    // A counterweighted planter and twelve steps to a floating loggia.
    m.box(5.05,-1.47,z,1.28,.70,1.42,ochre,M.wall);
    m.box(5.05,-1.19,z,1.72,.13,1.84,bronze,M.brass);
    m.box(5.05,-.97,z,1.98,.30,2.1,pale,M.stone);
    m.slab(5.05,z,1.51,1.65,-.815,'463b2a',M.matte);
    m.tube([5.05,-1.82,z],[5.05,-2.61,z],.04,.04,brass,M.brass,6,false);
    m.tube([5.05,-2.61,z],[5.05,-3.23,z],.18,0,brass,M.brass,8);
    K.cypress(m,5.05,-.81,z,4.71,.434,rand);
    for(let i=0;i<12;i++) {
      const x=6.04+(i+.5)*.32, y=-.82+(i+1)*.2225;
      m.box(x,y-.24,z,.32,.48,1.66,stone,M.stone);
      m.slab(x,z,.326,1.68,y+.003,pale,M.stone);
    }
    for(const x of [11.87,15.85]) K.arch(m,x,-3.70,z,1.68,3.27,.31,1.92,bone,12);
    m.box(13.86,1.705,z,8.13,.29,2.16,pale,M.stone);
    m.box(13.86,1.566,z,8.04,.046,2.08,bronze,M.brass);
    for(const x of [10.035,13.86,17.685]) {
      m.box(x,-3.79,z,x===13.86 ? .78 : .48,.18,2.04,ochre,M.stone);
      m.tube([x,-3.88,z],[x,-4.48,z],.14,.033,brass,M.brass,6);
    }
    m.slab(11.91,z,1.69,1.69,1.855,'463b2a',M.matte);
    K.cypress(m,11.91,1.86,z,6.32,.54,rand);
  }

  // Detached wedge-shaped treads spiral around a living axis. The other
  // flight starts in midair and unwinds down towards the water.
  function spiral(m,rand) {
    const x=10.95,z=-8.05,step=TAU/34;
    m.box(x,-5.15,z,2.19,1.12,2.19,ochre,M.wall);
    m.box(x,-4.75,z,2.23,.055,2.23,bronze,M.brass);
    m.box(x,-4.6,z,2.35,.20,2.35,pale,M.stone);
    m.slab(x,z,2.09,2.09,-4.495,'463b2a',M.matte);
    K.cypress(m,x,-4.49,z,12.96,1.01,rand);
    const p=(a,r,y)=>[x+r*cos(a),y,z+r*sin(a)];
    for(let i=0;i<46;i++) {
      const a=i*step+1.90,b=a+step-.006,t=(a+b)*.5;
      const y=-4.5+(i+1)*.27, h=y-.31;
      const A=p(a,1.37,y),B=p(b,1.37,y),C=p(b,3.66,y),D=p(a,3.66,y);
      const E=p(a,1.37,h),F=p(b,1.37,h),G=p(b,3.66,h),H=p(a,3.66,h);
      const u=p(a,3.66,y-.048),v=p(b,3.66,y-.048),out=[cos(t),0,sin(t)];
      m.face([A,B,C,D],pale,M.stone,[0,1,0]);
      m.face([E,F,G,H],ochre,M.stone,[0,-1,0]);
      m.face([E,F,B,A],stone,M.stone,[-cos(t),0,-sin(t)],.85);
      m.face([H,G,v,u],bone,M.wall,out);
      m.face([u,v,C,D],brass,M.brass,out);
      m.face([E,H,D,A],stone,M.stone,[sin(a),0,-cos(a)]);
      m.face([F,G,C,B],stone,M.stone,[-sin(b),0,cos(b)]);
    }
  }

  function counterweight(m) {
    // The sun has a second, pointed weight on the far side of the court.
    const z=-12.2;
    m.tube([0,9.5,z],[0,36,z],.032,.032,brass,M.brass,6,false);
    const profile=[
      [9.5,.12,bronze],[9.21,.12,brass],[9.08,.38,bronze],[8.95,.38,brass],
      [8.40,1.04,patina],[8.24,1.04,brass],[8.15,1.11,brass],[5.95,0]
    ];
    for(let i=0;i<profile.length-1;i++) {
      const [y,r,c]=profile[i], [h,s]=profile[i+1];
      m.tube([0,y,z],[0,h,z],r,s,c,c===patina?M.paint:M.brass,12,false);
    }
  }

  IP.buildInversion=function(m,entry,exit) {
    const rand=seed(6383), other=inverted(m);
    K.seascape(m);
    causeway(m);
    aperture(m);
    garden(m,rand);
    garden(other,rand);
    spiral(m,rand);
    spiral(other,rand);
    K.disk(m,0,8.025,13,1.848);
    m.tube([0,10.87,13],[0,36,13],.027,.027,brass,M.brass,6,false);
    counterweight(m);
    K.frame(m,entry);
    K.frame(m,exit);
  };
})();

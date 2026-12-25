/* A double-faced meridian dial. Angles run clockwise from noon on the -Z face. */
(() => {
  'use strict';
  const {M,TAU,kit}=IP;
  const {sin,cos}=Math;
  const H=1.96, bronze='80502b', gold='ffda83', enamel='163136';
  const sides=[-1,1];

  // Tangential offset, distance along the hand, depth from the axle plane.
  function dial(a,side,[cx,cy]=[0,H]) {
    const x=sin(a),y=cos(a);
    return (u,r,d)=>[cx+x*r+y*u,cy+y*r-x*u,side*d];
  }

  // A folded lance with a raised ridge, a broad heel and a fine point.
  function lance(m,p,side,r0,r1,w,d,h,left,right,mat=M.brass) {
    const a=p(-w,r0,d),b=p(w,r0,d),c=p(0,r1,d),k=p(0,r0,d+h);
    const face=(pts,color)=>m.face(side*(r1-r0)>0?pts:pts.reverse(),color,mat);
    face([a,k,c],left);
    face([k,b,c],right);
    face([b,k,a],bronze);
    face([b,a,c],bronze);
  }

  function base(m) {
    const drum=(a,b,r,s,c,mat,n=12,caps=true)=>
      m.tube([0,a,0],[0,b,0],r,s,c,mat,n,caps);
    drum(0,.12,.79,.79,kit.stone,M.stone,16);
    drum(.12,.2,.79,.655,kit.pale,M.stone,16,false);
    drum(.2,.26,.664,.664,bronze,M.brass,16);
    drum(.26,.61,.58,.4,kit.stone,M.stone,12,false);
    drum(.61,.68,.44,.47,kit.brass,M.brass);
    drum(.68,1.1,.204,.102,enamel,M.matte,8);
    drum(.78,.845,.21,.21,kit.brass,M.brass,8);

    // Cast cheeks curve up around the cutouts either side of the stem.
    const cheek=[[.65,.18,.4],[.88,.59,.79],[1.12,.8,.977],
      [1.35,.86,.998],[1.555,.895,.951]];
    for(const s of sides) {
      const edge=([y,l,r],t,z)=>[s*(l+(r-l)*t),y,z*.094];
      for(let i=1;i<cheek.length;i++) {
        const a=cheek[i-1],b=cheek[i];
        const strip=(u,z,v,k,c)=> {
          const pts=[edge(a,u,z),edge(a,v,k),edge(b,v,k),edge(b,u,z)];
          m.face(s>0?pts:pts.reverse(),c,M.brass);
        };
        strip(0,1,.76,1,bronze);
        strip(.76,1,1,1,kit.brass);
        strip(1,1,1,-1,kit.brass);
        strip(1,-1,.76,-1,kit.brass);
        strip(.76,-1,0,-1,bronze);
        strip(0,-1,0,1,bronze);
      }
      m.tube([s*.87,H,0],[s*1.13,H,0],.115,.115,bronze,M.brass,8);
      m.tube([s*1.13,H,0],[s*1.215,H,0],.14,.085,kit.brass,M.brass,8);
    }

    m.ring(0,H,0,1.04,.061,.2,kit.brass,M.brass,0,TAU,40);
    m.tube([0,H,-.116],[0,H,.116],.92,.92,enamel,M.paint,40);
    m.ring(0,H,0,.928,.048,.282,bronze,M.brass,0,TAU,40);
    for(const x of sides)for(const y of sides)
      m.box(x*.672,H+y*.672,0,.096,.096,.306,kit.brass,M.brass);

    // The suspension bow and the two faces of the fixed noon index.
    m.ring(0,3.225,0,.175,.044,.104,kit.brass,M.brass,0,TAU,16);
    m.box(0,2.983,0,.22,.232,.26,bronze,M.brass);
    for(const side of sides) {
      for(let i=0;i<32;i++) {
        const p=dial(i*TAU/32,side);
        const w=i%8===0 ? .033 : i%4===0 ? .019 : .009;
        const r=i%8===0 ? .76 : i%4===0 ? .79 : .824;
        m.face([p(-w,.862,.119),p(w,.862,.119),p(w,r,.119),p(-w,r,.119)],
          i%4===0?gold:kit.brass,M.brass,[0,0,side]);
      }
      const p=dial(0,side);
      m.box(0,H+.98,side*.145,.29,.12,.06,bronze,M.brass);
      lance(m,p,side,1.05,.725,.23,.149,.055,bronze,bronze);
      lance(m,p,side,1.036,.742,.205,.181,.076,gold,kit.brass);
    }
  }

  function wheel(m,step,lit) {
    for(const side of sides) {
      const p=dial(step*TAU/4,side);
      const stud=(r,d,e,w,v,c,mat,n,caps=true)=>
        m.tube(p(0,r,d),p(0,r,e),w,v,c,mat,n,caps);
      if(lit) {
        // Alternating long and short gold leaves open under the rotor.
        for(let i=0;i<32;i++) {
          const q=dial(i*TAU/32,side);
          const tip=q(0,i%2 ? .526 : .695,.124),root=q(0,.141,.124);
          const l=q(-.025,.292,.124),r=q(.025,.292,.124);
          m.face([root,l,tip],gold,M.light,[0,0,side]);
          m.face([root,r,tip],kit.brass,M.brass,[0,0,side]);
        }
      }
      // The open counterweight leaves the opposite end unmistakably lighter.
      const weight=p(0,-.308,.165);
      m.ring(...weight,.106,.039,.061,kit.brass,M.brass,0,TAU,10);
      lance(m,p,side,.04,-.247,.084,.144,.043,kit.brass,bronze);
      lance(m,p,side,.026,.713,.113,.153,.045,kit.vermilion,kit.red,M.line);
      const sun=p(0,.485,0);
      for(let i=0;i<12;i++) {
        const q=dial(i*TAU/12,side,sun);
        lance(m,q,side,.13,i%3 ? .205 : .237,.044,.167,.041,
          'ff5826',kit.red,M.line);
      }
      stud(.485,.16,.212,.158,.15,kit.brass,M.brass,16);
      // A lacquer bevel catches the sun, with a bright domed centre in shade.
      stud(.485,.212,.247,.134,.116,kit.red,M.paint,16,false);
      const rim=i=>p(.116*sin(i*TAU/16),.485+.116*cos(i*TAU/16),.247);
      for(let i=0;i<16;i++)
        m.face([p(0,.485,.265),rim(i),rim(i+1)],kit.vermilion,M.light,
          [0,0,side],[lit?1.26:1.07,.91,.91]);

      stud(0,.116,.22,.172,.158,kit.brass,M.brass,16);
      stud(0,.22,.261,.104,.081,bronze,M.brass,10);
      stud(0,.261,.277,.064,.056,gold,lit?M.light:M.brass,10);
      m.face([p(-.041,-.009,.279),p(.041,-.009,.279),
        p(.041,.009,.279),p(-.041,.009,.279)],kit.iron,M.matte,[0,0,side]);
    }
  }
  IP.heliostat={base,wheel};
})();

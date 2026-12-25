/* The little house and its interior share a meridian, a sun and a stair.
   The far side of the door exchanges the sea for a flooded basilica. */
(() => {
  'use strict';
  const {M,TAU,kit:K,seed}=IP;
  const {PI,cos,sin}=Math;
  const {stone,bone,pale,honey,brass,iron,red}=K;
  const limestone='ead8b8', travertine='d4b68b', bronze='88603c', patina='295352';

  // A continuous wall with real openings. Changing the sign of Y puts
  // the same masonry on the underside of an island in the upper city.
  function arcade(m,count,r,pier,leg,depth,c,inverted=false) {
    const sign=inverted?-1:1, pitch=2*r+pier, height=leg+r+pier*.53;
    const n=r>2?16:12, length=count*pitch+pier;
    for(let i=0;i<=count;i++) {
      const x=(i-count/2)*pitch;
      m.box(x,sign*height*.5,0,pier,height,depth,c,M.wall,
        inverted?[1,1,.75,.75]:[.67,.67,1,1]);
      if(i===count) break;
      const cx=x+pitch*.5;
      const p=(a,z)=>[cx+r*cos(a),sign*(leg+r*sin(a)),z];
      for(let j=0;j<n;j++) {
        const a=PI*j/n,b=PI*(j+1)/n,t=(a+b)*.5;
        const f=-depth/2,k=depth/2;
        m.face([p(a,f),p(a,k),p(b,k),p(b,f)],c,M.stone,[-cos(t),-sign*sin(t),0],.85);
        for(const z of [f,k]) {
          const u=p(a,z),v=p(b,z);
          m.face([u,v,[v[0],sign*height,z],[u[0],sign*height,z]],c,M.wall,[0,0,z===f?-1:1]);
        }
      }
    }
    m.box(0,sign*(height+.15),0,length+.18,.30,depth+.16,pale,M.stone);
  }

  // The brasswork is flush with the surface. It needs no hidden back faces.
  function dial(m,cx,cy,cz,r,width,n,vertical,c=brass) {
    const p=(a,s)=>vertical?[cx+s*cos(a),cy+s*sin(a),cz]:[cx+s*cos(a),cy,cz+s*sin(a)];
    for(let i=0;i<n;i++) {
      const a=TAU*i/n,b=TAU*(i+1)/n;
      m.face([p(a,r),p(b,r),p(b,r-width),p(a,r-width)],c,M.brass,vertical?[0,0,1]:[0,1,0]);
    }
  }

  function reverseSeal(m) {
    const h=1.86;
    m.tube([0,h,6.99],[0,h,7.018],1.38,1.38,'173d3e',M.paint,56);
    dial(m,0,h,7.024,1.367,.031,64,true);
    dial(m,0,h,7.024,1.200,.012,64,true,'c79f5c');
    for(let i=0;i<36;i++) {
      const a=i*TAU/36,w=i%3 ? .004 : .010,inner=i%3 ? 1.283 : 1.234;
      const p=(r,d)=>[r*cos(a+d),h+r*sin(a+d),7.027];
      m.face([p(inner,-w),p(inner,w),p(1.315,w),p(1.315,-w)],brass,M.brass,[0,0,1]);
    }
    // Three isometric axes add up to zero in projection. Cut one mitre
    // short at every corner so each beam passes in front of the next.
    const length=1.61,w=.196;
    const dir=[[1,0],[-.5,Math.sqrt(3)/2],[-.5,-Math.sqrt(3)/2]];
    const tint=['ffe3a3','c38b43','926037'];
    let x=-length*.5,y=h-length*Math.sqrt(3)/6;
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      const p=(a,b=0,d=0)=>[x+a*dir[i][0]+b*dir[j][0]+d*dir[k][0],
        y+a*dir[i][1]+b*dir[j][1]+d*dir[k][1],7.034];
      m.face([p(-w),p(length-w),p(length,0,w),p(0,0,w)],tint[k],M.line,[0,0,1]);
      m.face([p(-w),p(length-w),p(length-w,w),p(0,w)],tint[j],M.line,[0,0,1]);
      [x,y]=p(length);
    }
    m.tube([0,h,7.021],[0,h,7.044],.119,.119,'f04320',M.line,26);
  }

  function chapel(m) {
    // The recess ends behind the portal. The front wall never spans the
    // opening, even at the bottom of the plinth or in the shadow course.
    for(const s of [-1,1]) {
      m.box(s*1.865,1.745,3.33,.97,3.49,.66,limestone,M.wall,[.73,.73,1,1]);
      m.box(s*1.872,.125,3.31,.984,.25,.68,travertine,M.stone);
      m.box(s*1.87,.282,3.32,.98,.040,.668,bronze,M.brass);
      m.contact(s*1.865,3.33,.97,.66,0,.24,.49);
    }
    m.box(0,3.37,3.33,2.76,.24,.66,limestone,M.wall);
    m.box(0,1.745,6.61,4.7,3.49,.78,bone,M.wall,[.76,.76,1,1]);
    m.contact(0,6.61,4.7,.78,0,.29,.45);
    // The light wells widen towards the far end of each wall.
    for(const s of [-1,1]) {
      m.at(s*2.35,0,4.94,1,-s*PI/2,()=>{
        m.box(0,1.745,.335,2.56,3.49,.25,'273637',M.matte);
        m.box(0,.325,.105,2.56,.65,.21,limestone,M.wall);
        m.box(0,3.295,.105,2.56,.39,.21,limestone,M.wall);
        m.box(0,.663,.095,2.56,.026,.23,brass,M.brass);
        let edge=-1.28;
        for(const x of [-.88,-.43,0,.43,.88]) {
          const slit=.041+.018*(1+s*x);
          const end=x-slit;
          m.box((edge+end)/2,1.875,.105,end-edge,2.45,.21,limestone,M.wall);
          m.box(x,3.008,.141,slit*2,.184,.078,brass,M.brass);
          edge=x+slit;
        }
        m.box((edge+1.28)/2,1.875,.105,1.28-edge,2.45,.21,limestone,M.wall);
        m.contact(0,.18,2.56,.36,0,.26,.45);
      });
    }
    m.box(0,3.565,5,4.42,.15,3.68,'383330',M.matte);
    m.box(0,3.634,5,4.63,.036,3.91,brass,M.brass);
    m.box(0,3.905,5,4.72,.51,4.02,pale,M.wall);
    m.box(0,4.184,5,4.76,.048,4.06,'fff0cd',M.stone);
    // At the arrival gate the pin lines up with the sun's plumb weight
    // for an eye height of 1.62 m. A few steps dissolve the alignment.
    m.box(0,3.90,2.973,.032,.51,.04,brass,M.brass);
    m.tube([0,3.90,2.99],[0,3.90,2.94],.128,.128,patina,M.matte,24);
    m.ring(0,3.90,2.938,.145,.028,.041,brass,M.brass,0,TAU,24);
    m.tube([0,3.90,2.942],[0,3.90,2.912],.031,.031,brass,M.brass,12);
    reverseSeal(m);
  }

  function terrace(m) {
    m.box(0,-.52,1.5,16,1.04,17,stone,M.tile);
    m.box(0,-3.39,1.5,15.2,4.70,16.2,travertine,M.wall);
    function parapet(x,z,length,a) {
      m.at(x,0,z,1,a,()=>{
        m.box(0,.088,0,length,.176,.24,travertine,M.stone);
        m.box(0,.195,0,length,.064,.272,pale,M.stone);
        m.slab(0,.186,length,.022,.006,bronze,M.brass);
      });
    }
    parapet(0,9.88,16,PI);
    for(const s of [-1,1]) {
      parapet(s*7.88,1.5,16.488,-s*PI/2);
      parapet(s*4.96,-6.88,6.08,0);
    }
    const z=-1.91;
    for(const s of [-1,1]) {
      m.slab(s*.026,-4.93,.017,3.44,.008,brass,M.brass);
      m.slab(s*.026,1.035,.017,3.35,.008,brass,M.brass);
    }
    dial(m,0,.009,z,1.25,.025,64,false);
    dial(m,0,.009,z,.95,.012,64,false,bronze);
    for(let i=0;i<24;i++) {
      const a=i*TAU/24,r=i%6?1.075:1.01;
      const p=(d,w)=>[d*cos(a+w),.009,z+d*sin(a+w)];
      const w=i%6 ? .008 : .017;
      m.face([p(r,-w),p(r,w),p(1.18,w),p(1.18,-w)],brass,M.brass,[0,1,0]);
    }
    for(const s of [-1,1]) {
      const material=s<0?M.brass:M.paint;
      m.face([[-.129,.01,z],[0,.01,z+s*.865],[0,.01,z]],s<0?bronze:red,material,[0,1,0]);
      m.face([[.129,.01,z],[0,.01,z+s*.865],[0,.01,z]],s<0?brass:'f05225',material,[0,1,0]);
    }
  }

  function maritimeRuins(m) {
    const rng=seed(914);
    // The nearest trees are just across a narrow strip of water. Their
    // shadows can cross the court, but no trunk interrupts a walking line.
    for(const [x,z,h,r] of [[-9.55,-4.90,10.6,.80],[-9.85,3.10,6.72,.59],
      [-10.65,5.65,4.35,.41],[9.56,1.88,7.87,.67]]) {
      const side=Math.max(1.74,3.56*r);
      m.box(x,-2.91,z,side-.26,5.83,side-.26,travertine,M.wall);
      m.box(x,.13,z,side,.25,side,pale,M.stone);
      m.slab(x,z,side-.38,side-.38,.26,'554431',M.matte);
      K.cypress(m,x,.26,z,h,r,rng);
    }
    // A stair whose middle landing is missing.
    m.at(-8.80,.36,18.45,1,-1.23,()=>{
      K.flight(m,0,0,0,0,12,2.45,.23,.43,.51,limestone);
      K.flight(m,0,3.45,6.45,0,14,2.45,.23,.43,.51,limestone);
      m.box(0,6.35,14.15,3.10,.64,3.36,pale,M.wall);
      m.box(0,5.95,14.15,2.72,.18,2.97,bronze,M.brass);
      m.box(0,5.33,14.15,2.13,1.08,2.26,stone,M.wall);
      K.cypress(m,0,6.67,14.19,7.12,.62,rng);
      m.tube([0,4.80,14.15],[0,2.57,14.15],.046,.046,brass,M.brass,7);
      m.tube([0,2.68,14.15],[0,1.71,14.15],.28,0,brass,M.brass,8);
    });
    m.at(17.65,2.10,17.9,1,.41,()=>{
      arcade(m,3,2.18,1.13,3.28,2.64,limestone);
      m.box(0,-.245,0,17.86,.49,2.93,stone,M.stone);
      m.box(0,-.545,0,17.63,.11,2.75,bronze,M.brass);
      for(const x of [-8.235,8.235]) {
        m.box(x,-1.27,0,1.12,1.34,2.48,travertine,M.wall);
        m.tube([x,-1.92,0],[x,-3.82,0],.18,0,brass,M.brass,8);
      }
      m.box(2.745,7.195,0,3.72,1.68,2.40,stone,M.wall);
      m.box(2.745,8.225,0,2.22,.39,1.70,honey,M.stone);
      K.cypress(m,2.745,8.42,0,4.6,.44,rng);
    });
    // A ring of quarried stone on the return horizon.
    m.at(12,5.15,-27,1,-.41,()=>{
      m.ring(0,0,0,6.90,1.41,2.85,limestone,M.wall,0,TAU,48);
      m.ring(0,0,0,5.52,.129,2.89,brass,M.brass,0,TAU,48);
      m.box(0,-8.25,0,11.21,5.61,4.22,travertine,M.wall);
      m.box(0,-5.7,0,12.41,.63,4.82,pale,M.stone);
      m.box(-10.4,-5.88,0,1.14,10.54,1.46,stone,M.wall);
      m.box(-8.16,-7.12,0,.56,8.05,1.25,stone,M.wall);
    });
    for(const [x,z,w,h] of [[-39,7,10,7],[-25,-24,14,8],[36,-14,12,6],
      [7,49,11,7],[-32,30,7,5],[42,12,8,7]]) {
      m.at(x,-5.73,z,1,rng()-.5,()=>{
        m.box(0,h*.5,0,w,h,4,'bba888',M.wall);
        m.box(-w*.26,h+1.15,0,2.84,2.30,3.6,'d8c6a7',M.wall);
        m.box(-w*.18,h+2.55,0,.79,5.10,1.12,limestone,M.wall);
        m.box(w*.35,h+.41,0,w*.27,.82,3.1,travertine,M.wall);
      });
    }
  }

  IP.buildHouse=function(m,entry,exit) {
    K.seascape(m);
    maritimeRuins(m);
    terrace(m);
    chapel(m);
    K.disk(m,0,12.27,17.40,2.38);
    K.frame(m,entry);
    K.frame(m,exit);
  };

  const water=-.76, bay=6.5;

  function causeway(m) {
    m.slab(0,0,420,420,water,'0c333a',M.water);
    m.box(0,-.55,0,6,1.10,30,'e2cfac',M.tile);
    m.contact(0,0,6,30,water,1.17,.54);
    for(const s of [-1,1]) {
      m.box(2.915*s,.037,0,.17,.074,30,pale,M.stone);
      m.slab(s*2.761,0,.138,30,.007,iron,M.matte);
      m.slab(s*2.607,0,.036,30,.009,brass,M.brass);
      for(let i=-22;i<=22;i++) {
        const w=i%10===0 ? .37 : i%5===0 ? .21 : .082;
        m.slab(s*(2.589-w/2),i*bay/10,w,.027,.009,brass,M.brass);
      }
      for(const end of [-1,1]) {
        const x=end<0?1.86:2.08;
        m.box(s*(x+2.83)/2,.037,end*14.917,2.83-x,.074,.166,pale,M.stone);
      }
    }
    dial(m,0,.008,0,.80,.023,48,false);
    dial(m,0,.008,0,.68,.012,48,false,bronze);
    m.at(0,.01,0,1,PI/4,()=>m.slab(0,0,.31,.31,0,brass,M.brass));
  }

  function waterline(m,x,z,s) {
    // Break the ochre reflection into small tongues on the moving water.
    const random=seed(831+x*20+z*2);
    m.box(x,water+.20,z,2.182,.072,2.232,'d3ac69',M.brass);
    for(const angle of [0,PI,s*PI/2]) m.at(x,water+.014,z,1,angle,()=>{
      for(let i=0;i<5;i++) {
        const u=(i-2)*.36+random()*.16,v=-1.26-random()*.50;
        const w=.08+.21*random(),d=.014+.027*random();
        m.face([[u-w,0,v],[u,0,v-d],[u+w,0,v],[u-.03,0,v+d]],
          i%2?'e2bd82':'b9d1c3',M.glass,[0,1,0],[.025,.22,.03,.13]);
      }
    });
  }

  function suspension(m,z) {
    const r=6.36,t=1.55,h=7.92,n=24;
    m.ring(0,h,z,r+t,t,1.55,limestone,M.wall,0,PI,n);
    // A continuous narrow brass line on the intrados turns into the two
    // plumb lines beneath the feet. Its facets match the arch exactly.
    for(let i=0;i<n;i++) {
      const a=i*PI/n,b=(i+1)*PI/n,q=(a+b)*.5;
      const p=(u,d)=>[(r-.017)*cos(u),h+(r-.017)*sin(u),z+d];
      m.face([p(a,-.087),p(a,.087),p(b,.087),p(b,-.087)],brass,M.brass,[-cos(q),-sin(q),0]);
    }
    for(const s of [-1,1]) {
      const x=s*(r+t/2);
      m.box(x,-.35,z,2.16,.99,2.21,'566458',M.stone,[.43,.43,.85,.85]);
      m.box(x,.965,z,1.77,1.65,1.82,stone,M.wall,[.62,.62,1,1]);
      m.box(x,1.847,z,1.92,.114,1.97,pale,M.stone);
      m.box(x,1.922,z,1.47,.038,1.52,bronze,M.brass);
      m.contact(x,z,2.16,2.21,water,1.07,.6);
      waterline(m,x,z,s);
      m.tube([x,3.54,z],[x,2.83,z],.041,.041,brass,M.brass,6,false);
      m.tube([x,2.84,z],[x,2.08,z],.255,0,brass,M.brass,8);
      m.box(x,3.574,z,1.32,.132,1.33,bronze,M.brass);
      m.box(x,3.733,z,1.72,.186,1.73,pale,M.stone);
      m.box(x,(h+3.826)/2,z,t,h-3.826,1.55,limestone,M.wall);
      m.box(s*(r-.008),5.87,z,.021,4.10,.174,brass,M.brass);
      // The narrow detached blade makes a second stroke of shadow beside
      // each thick arch, including when the sun skims over the left spring.
      m.box(s*8.46,9.20,z+1.12,1.07,12.9,.215,stone,M.wall,[.76,.76,1,1]);
    }
  }

  function lowerAisles(m) {
    for(const s of [-1,1]) {
      m.at(s*17.65,water-.05,0,1,s*PI/2,()=>{
        arcade(m,6,4.26,1.64,5.90,3.12,'dac29e');
        m.box(0,11.41,0,62.76,.16,2.86,bronze,M.brass);
        for(const x of [-25.4,-5.08,15.24]) {
          m.box(x,12.58,0,5.97,2.21,2.79,limestone,M.wall);
          m.box(x-1.42,14.54,0,1.73,1.77,2.22,bone,M.wall);
        }
      });
      // The stair offshore has reappeared twice, rising out of the flood.
      m.at(s*12.01,water-.11,s*14.8,1,s<0?0:PI,()=>{
        for(let i=0;i<24;i++) {
          m.box(0,(i+1)*.321-.255,(i+.5)*.505,2.41,.51,.505,bone,M.stone);
        }
        m.box(0,7.349,13.43,3.55,.71,2.62,pale,M.stone);
        m.box(0,6.929,13.43,3.27,.13,2.43,bronze,M.brass);
        m.tube([0,6.864,13.43],[0,4.14,13.43],.048,.048,brass,M.brass,6,false);
        m.tube([0,4.15,13.43],[0,3.04,13.43],.31,0,brass,M.brass,6);
      });
      // Beyond either threshold the piers lose height and sink into the sea.
      for(const end of [-1,1]) for(let i=0;i<4;i++) {
        const z=end*(3+i)*bay,h=9.7-2.23*i;
        m.box(s*7.135,water+h/2,z,1.54,h,1.54,stone,M.wall,[.46,.46,1,1]);
        m.box(s*7.135,water+h+.116,z,1.89,.232,1.89,pale,M.stone);
      }
      for(const end of [-1,1]) {
        m.box(s*16,12,end*40,3.89,26,4.7,travertine,M.wall);
        m.box(s*21,7.5,end*42,4.8,17,5.9,limestone,M.wall);
      }
    }
    for(let i=-2;i<=2;i++) suspension(m,i*bay);
  }

  // Two turns of open stone treads with a continuous, helical brass stringer.
  // The well looks straight through to daylight between the two city blocks.
  function stairWell(m) {
    m.at(.42,7.53,-bay/2,1,0,()=>{
      const rise=.288,step=TAU/23,inner=.98,outer=2.31;
      for(let i=0;i<46;i++) {
        const a=i*step,b=a+step*.96,mid=(a+b)/2;
        const p=(u,r,y)=>[cos(u)*r,i*rise+y,sin(u)*r];
        const A=p(a,inner,0),B=p(a,outer,0),C=p(b,outer,0),D=p(b,inner,0);
        const E=p(a,inner,-.182),F=p(a,outer,-.182),G=p(b,outer,-.182),H=p(b,inner,-.182);
        m.face([A,B,C,D],pale,M.stone,[0,1,0]);
        m.face([E,F,G,H],i%23===0?red:limestone,M.stone,[0,-1,0]);
        m.face([A,B,F,E],limestone,M.stone,[sin(a),0,-cos(a)]);
        m.face([C,D,H,G],limestone,M.stone,[-sin(b),0,cos(b)]);
        m.face([B,C,G,F],pale,M.stone,[cos(mid),0,sin(mid)]);
        m.face([D,A,E,H],bronze,M.brass,[-cos(mid),0,-sin(mid)]);
        const rim=inner-.062;
        m.face([p(a,rim,-.22),p(a,rim,-.125),p(a+step,rim,rise-.125),p(a+step,rim,rise-.22)],
          brass,M.brass,[-cos(mid),0,-sin(mid)]);
      }
    });
    m.box(3.77,20.72,-3.22,2.99,.43,1.55,limestone,M.stone);
  }

  // Windows seen from the pavement are long slits, with the sills above
  // them. They sit on the two exposed sides of each pendant house.
  function windowSlits(m,d,w,h) {
    const n=w>3.7?3:2;
    for(let i=0;i<n;i++) {
      const x=(i-(n-1)*.5)*w/(n+1),f=-d/2-.019;
      const top=-h*.19,bottom=-h*.76;
      m.face([[x-.121,top,f],[x+.121,top,f],[x+.121,bottom,f],[x-.121,bottom,f]],
        '2b3533',M.matte,[0,0,-1]);
    }
  }

  function campanile(m,x,y,z,scale,angle,roof) {
    m.at(x,y,z,scale,angle,()=>{
      m.box(0,-2.62,0,2.43,5.24,2.43,pale,M.wall,[1,1,.74,.74]);
      for(let i=0;i<4;i++) m.at(0,0,0,1,i*PI/2,()=>windowSlits(m,2.43,2.43,5.24));
      m.box(0,-5.305,0,2.55,.13,2.55,bronze,M.brass);
      m.box(0,-5.51,0,2.87,.28,2.87,bone,M.stone);
      m.at(0,-5.65,0,1,0,()=>arcade(m,1,.85,.39,1.08,2.48,limestone,true));
      m.tube([0,-5.79,0],[0,-6.46,0],.46,.18,brass,M.brass,8);
      m.tube([0,-6.44,0],[0,-7.10,0],.034,.034,brass,M.brass,5,false);
      m.box(0,-8.19,0,2.95,.23,2.95,travertine,M.stone);
      m.at(0,0,0,1,PI/4,()=>m.tube([0,-8.29,0],[0,-11.89,0],2.08,.085,roof,M.paint,4));
      m.tube([0,-11.89,0],[0,-12.84,0],.085,.024,brass,M.brass,6);
    });
  }

  function invertedCypress(m,x,y,z,h,r) {
    const profile=[.17,.85,1,.76,.44,.03];
    const ring=(level,i)=>{
      const a=i*TAU/7+level*.24;
      const radius=profile[level]*r*(1+.11*sin(i*7+level*5));
      return [x+sin(a)*radius,y-h*(.095+level*.181),z+cos(a)*radius];
    };
    m.tube([x,y,z],[x,y-h*.20,z],r*.16,r*.09,'423322',M.matte,5,false);
    for(let j=0;j<5;j++) for(let i=0;i<7;i++) {
      const a=(i+.5)*TAU/7+(j+.5)*.24;
      m.face([ring(j,i),ring(j,(i+1)%7),ring(j+1,(i+1)%7),ring(j+1,i)],
        i%2?'273923':'31472b',M.tree,[.96*sin(a),-.25,.96*cos(a)]);
    }
  }

  function upperCity(m) {
    // A split in the street overhead lets the sky show through. On the
    // sunward bank even the lowest roof leaves a clear ray to the causeway.
    for(const s of [-1,1]) {
      const y=s<0?22.4:23.92,x=s<0?-5.86:6.82,w=s<0?5.56:7.54;
      m.box(x,y+.67,0,w,1.34,32.4,stone,M.wall);
      m.box(x,y-.07,0,w+.18,.14,32.6,travertine,M.stone);
      const houses=s<0?
        [[-14.2,3.86,4.42,5.1],[-8.87,4.85,3.8,3.84],[-3.23,4.12,4.38,6.52],
          [2.67,4.82,3.31,4.02],[14.43,3.21,5.1,3.46]]:
        [[-14.36,3.41,6.37,3.78],[-4.31,4.6,5.61,4.43],[.37,2.3,4.76,5.93],
          [9.44,4.53,5.84,6.72],[14.67,2.72,4.85,3.83]];
      for(const [z,width,d,h] of houses) {
        m.at(x,y-.14,z,1,s*PI/2,()=>{
          m.box(0,-h/2,0,width,h,d,limestone,M.wall,[1,1,.73,.73]);
          m.box(0,-h-.12,0,width+.29,.24,d+.30,bone,M.stone);
          m.box(.17*width,-h-.67,0,width*.46,.86,d*.7,travertine,M.wall);
          windowSlits(m,d,width,h);
          m.at(0,0,0,1,-s*PI/2,()=>windowSlits(m,width,d,h));
        });
      }
    }
    campanile(m,4.98,23.78,3.25,1.24,0,'b14526');
    campanile(m,-4.98,22.26,9.75,.97,0,patina);
    campanile(m,6.12,23.78,-9.75,1.02,PI/2,'97432b');
    invertedCypress(m,-4.58,22.26,-11.78,7.84,.39);
    invertedCypress(m,-4.37,22.26,5.93,6.48,.59);
    invertedCypress(m,4.19,23.78,5.98,8.31,.66);
    invertedCypress(m,4.19,23.78,-11.82,7.76,.58);
    // A second skyline bridges the nave far beyond both red frames.
    for(const end of [-1,1]) {
      const y=end<0?26.4:34.1,z=end*28;
      m.box(0,y+.72,z,34.8,1.44,5.46,stone,M.wall);
      m.at(0,y,z,1,0,()=>arcade(m,5,2.74,.94,2.6,4.28,bone,true));
      for(const s of [-1,1]) {
        m.box(s*14.3,y-9.16,z,4.89,5.96,4.25,travertine,M.wall);
        m.box(s*14.3,y-12.31,z,5.41,.34,4.94,pale,M.stone);
        m.box(s*14.3,y-14.06,z,3.03,3.18,3.18,stone,M.wall);
      }
    }
    campanile(m,0,20.27,-28,1.12,0,patina);
  }

  IP.buildNave=function(m,entry,exit) {
    causeway(m);
    lowerAisles(m);
    upperCity(m);
    stairWell(m);
    K.disk(m,0,13.8,32,4.98);
    K.frame(m,entry);
    K.frame(m,exit);
  };
})();

/* The two tide clocks. Local +Z points out to sea at either end of the bay. */
(() => {
  'use strict';
  const {M,TAU,seed}=IP;
  const {pale,bone,stone,brass,vermilion,arch}=IP.kit;
  const {cos,sin,PI}=Math;
  const sea=-4.4, teak='86482b', ochre='c78a44', chalk='fff0cf';

  function station(m,side,build) {
    m.at(side*31,0,-8.4,1,side*PI/2,()=>build(m,side));
  }

  function drum(m,y,h,r,s,c,mat=M.stone,n=20) {
    m.tube([0,y,0],[0,y+h,0],r,s,c,mat,n);
  }

  function bay(m) {
    m.slab(0,0,500,500,sea,'197c83',M.water);
    const rand=seed(951);
    // Two broken ridgelines, with long low saddles between the headlands.
    for(const far of [true,false]) {
      const r=far?111:74, c=far?'7793a9':'56878c';
      const point=(a,d,y)=>[cos(a)*d,y,-sin(a)*d];
      let prev,foot;
      for(let i=0;i<=56;i++) {
        const a=i*PI/56;
        const h=1.8*cos(9*a)+1.4*sin(14*a)+rand()*3+(far?1.7:-2.7);
        const peak=point(a,r+rand()*7,h),base=point(a,r*.79,sea-.2);
        if(i) {
          const fold=point(a-PI/112,r*(.81+.15*rand()),sea+rand()*2.2);
          m.face([prev,peak,fold],c,M.matte,[.08,.82,.56]);
          m.face([prev,foot,fold],c,M.matte,[-.65,.54,.53]);
          m.face([peak,base,fold],c,M.matte,[.45,.71,.54]);
          m.face([foot,fold,base],c,M.matte,[0,.86,.51]);
        }
        prev=peak; foot=base;
      }
    }
  }

  // A darker tide mark under each pier, with short, broken crests outside it.
  function wash(m,x,r,n=8) {
    const point=(i,d,h)=>[x+d*cos(i*TAU/n),sea+h,d*sin(i*TAU/n)];
    const rim=i=>r+.54+.17*sin(i*TAU/n*3+x);
    for(let i=0;i<n;i++) {
      const j=i+1;
      m.face([point(i,r*.56,.03),point(j,r*.56,.03),point(j,rim(j),.03),point(i,rim(i),.03)],
        '1d8584',M.water,[0,1,0],[.54,.54,1,1]);
      if(i%3) m.face([point(i,rim(i),.06),point(j,rim(j),.06),point(j,rim(j)+.04,.06),point(i,rim(i)+.13,.06)],
        'afe4d3',M.water,[0,1,0]);
    }
  }

  function viaduct(m,n) {
    for(let i=0;i<n;i++) arch(m,5*(i+.5),sea-.12,0,2.1,2.96,.4,1.48,bone,7);
    for(let i=0;i<=n;i++) wash(m,i*5,.82);
    m.box(n*2.5,1.04,0,5*n+.15,.23,1.76,pale);
    m.box(n*2.5,1.22,0,5*n+.08,.14,1.56,teak,M.paint);
  }

  function beacon(m) {
    // Through the entrance, a little open lantern at the bend in the causeway.
    m.box(0,-.52,0,4.35,8.04,4.35,stone,M.wall,[.62,.62,1,1]);
    m.box(0,3.54,0,4.74,.35,4.74,teak,M.paint);
    m.box(0,3.83,0,5.08,.24,5.08,pale);
    arch(m,0,3.95,0,1.38,1.75,.65,3.68,bone,10);
    m.box(0,7.84,0,4.64,.3,4.32,pale);
    drum(m,7.99,.75,2,1.73,vermilion,M.paint,14);
    drum(m,8.74,.8,1.73,.46,vermilion,M.paint,14);
    drum(m,9.54,1.99,.105,.055,brass,M.brass,6);
    m.face([[0,11.47,0],[1.29,11.28,.15],[1.29,10.64,.15],[0,10.68,0]],vermilion,M.paint,[0,0,1]);
    m.face([[1.29,11.28,.15],[2.46,11.36,-.23],[1.29,10.64,.15]],vermilion,M.paint,[.32,0,.95]);
    m.tube([0,5.14,0],[0,7.08,0],.06,.06,teak,M.paint,6,false);
    m.ball(0,5.23,0,.46,.59,.46,brass,M.brass,8,4);
    for(const [x,h] of [[-4.1,4.6],[-5.48,3.2],[3.77,3.65]]) {
      m.at(x,1.29,0,1,0,()=>{
        drum(m,0,.55,.09,.09,teak,M.matte,5);
        drum(m,.44,h*.32,.26,.56,'2b5244',M.tree,7);
        drum(m,.44+h*.32,h*.68,.56,.035,'305b45',M.tree,7);
      });
    }
  }

  function felucca(m,x,z,scale,angle,cloth) {
    m.at(x,sea,z,scale,angle,()=>{
      const bow=[2.5,.51,0],stern=[-2.22,.39,0];
      for(const s of [-1,1]) {
        const a=[-1.42,.34,.49*s],b=[1.43,.34,.43*s];
        m.face([stern,a,b,bow],teak,M.paint,[0,1,0]);
        m.face([a,b,[1.34,-.03,.3*s],[-1.28,-.03,.32*s]],teak,M.paint,[0,0,s]);
        m.face([bow,b,[1.34,-.03,.3*s]],vermilion,M.paint,[.4,0,.92*s]);
        m.face([stern,a,[-1.28,-.03,.32*s]],teak,M.paint,[-.48,0,.88*s]);
        m.face([[-1,.045,.36*s],[-3.4,.045,.96*s],[-5.2,.045,1.17*s]],'b1ded1',M.water,[0,1,0]);
      }
      const tack=[-1.91,.73,0],peak=[.47,4.63,.02],foot=[.27,.87,0],belly=[-.48,1.93,-.42];
      m.tube([.35,.31,0],peak,.043,.027,teak,M.paint,5,false);
      m.face([tack,peak,belly],cloth,M.paint,[-.42,.16,-.89]);
      m.face([peak,foot,belly],cloth,M.paint,[.47,.05,-.88]);
      m.face([foot,tack,belly],cloth,M.paint,[.04,-.34,-.94]);
      m.face([[.59,3.54,0],[2.16,.71,0],[.57,.82,-.15]],chalk,M.stone,[.09,.12,-.99]);
    });
  }

  function winding(m) {
    wash(m,0,4.36,24);
    drum(m,sea-.1,3.8,4.35,3.6,stone,M.wall);
    drum(m,-.7,.26,5.25,5.25,teak,M.paint);
    drum(m,-.44,.45,5.52,5.52,pale);
    // Freestanding helical stair. Flat treads and risers above a raked soffit.
    const n=72, rise=9.6/n;
    const angle=i=>i*TAU/32-PI*.37;
    const p=(i,t,y)=>{
      const a=angle(i), r=5.5-i*.036-t;
      return [cos(a)*r,y,sin(a)*r];
    };
    for(let i=0;i<n;i++) {
      const j=i+1, y=rise*i, h=y+rise, a=angle(i+.5);
      const out=[cos(a),0,sin(a)], inside=[-cos(a),0,-sin(a)];
      const edge=(t,b,c,d,e)=>[p(i,t,b),p(j,t,c),p(j,t,d),p(i,t,e)];
      m.face([p(i,0,h),p(j,0,h),p(j,2,h),p(i,2,h)],chalk,M.stone,[0,1,0]);
      m.face([p(i,0,y),p(i,2,y),p(i,2,h),p(i,0,h)],stone,M.stone,[sin(angle(i)),0,-cos(angle(i))]);
      m.face([p(i,0,y-.48),p(j,0,h-.48),p(j,2,h-.48),p(i,2,y-.48)],teak,M.paint,[0,-1,0]);
      m.face(edge(0,y-.48,h-.48,h-.34,y-.34),vermilion,M.paint,out);
      m.face(edge(0,y-.34,h-.34,h,h),pale,M.stone,out);
      m.face(edge(2,y-.48,h-.48,h,h),bone,M.stone,inside);
      m.face(edge(.06,y+.88,h+.88,h+1,y+1),brass,M.brass,out);
      if(i%4===0) m.tube(p(i,.06,y),p(i,.06,y+.93),.042,.042,teak,M.paint,5,false);
    }
    m.tube(p(n,.06,9.6),p(n,.06,10.53),.042,.042,teak,M.paint,5,false);
    m.face([p(n,0,9.12),p(n,2,9.12),p(n,2,9.6),p(n,0,9.6)],pale);
    drum(m,9.17,.46,1.52,1.7,bone);
    drum(m,9.63,1.12,.42,.09,brass,M.brass,10);
  }

  function dial(m) {
    for(const s of [-1,1]) {
      wash(m,s*3.85,1.02,12);
      m.box(s*3.85,-1.28,0,1.05,6.52,1.7,stone,M.wall);
      m.box(s*3.85,1.93,0,1.33,.24,1.92,teak,M.paint);
    }
    m.box(0,-.7,0,11.3,.54,2.4,pale);
    m.box(0,-.36,0,10.96,.16,2.17,vermilion,M.paint);
    m.ring(0,5.1,0,5.47,.66,1.32,bone,M.stone,0,TAU,44);
    m.ring(0,5.1,-.68,5.13,.14,.12,brass,M.brass,0,TAU,44);
    m.at(0,5.1,0,1,.97,()=>{
      m.ring(0,0,0,4.74,.19,.25,vermilion,M.paint,0,TAU,36);
    });
    for(let i=0;i<12;i++) {
      const a=i*TAU/12, r=i%3?4.6:4.37;
      m.tube([cos(a)*r,5.1+sin(a)*r,0],[cos(a)*4.91,5.1+sin(a)*4.91,0],
        .06,.12,brass,M.brass,5);
    }
    m.tube([-3.55,1.55,0],[3.55,8.65,0],.12,.06,teak,M.paint,6);
    m.tube([0,5.1,-.72],[0,5.1,.72],.57,.57,brass,M.brass,14);
    m.tube([0,5.1,-.75],[0,5.1,-.82],.32,.32,vermilion,M.paint,12);
  }

  function coast(m) {
    bay(m);
    for(const s of [-1,1]) {
      station(m,s,()=>{
        if(s>0) winding(m);
        else dial(m);
        IP.kit.birds(m,s*12,s>0?7.2:5.7,2.7,1.1,3*s,7);
      });
      m.at(s*34,0,-13.6,1,PI/2-s*.45,()=>viaduct(m,5));
    }
    m.at(-16,0,-43,1,-.13,()=>{
      viaduct(m,6);
      m.at(20,0,0,1,0,()=>beacon(m));
    });
    felucca(m,24,-19,1.03,2.14,chalk);
    felucca(m,-26,-24,1.28,-2.36,'dc5832');
    felucca(m,-5,-30,.94,PI-.18,chalk);
    felucca(m,-12,-35,.51,PI+.32,ochre);
  }

  function observatory(m,s) {
    // A pendant dome and a ring of inverted bell towers share the dial's axis.
    drum(m,10.94,1.38,.05,.36,brass,M.brass,10);
    drum(m,12.32,.56,.58,1.58,vermilion,M.paint);
    drum(m,12.88,1.04,1.58,2.36,ochre,M.brass);
    drum(m,13.92,.94,2.36,2.52,brass,M.brass);
    drum(m,14.86,1.6,2.51,2.51,bone,M.wall);
    drum(m,16.46,.32,7.19,7.42,teak,M.paint,24);
    drum(m,16.78,.53,7.58,7.58,pale,M.stone,24);
    drum(m,17.31,.16,7.66,7.66,brass,M.brass,24);
    for(let i=0;i<16;i++) {
      const a=i*TAU/16, h=[4.12,1.54,2.42,1.54][i%4];
      m.at(5.96*sin(a),16.46,5.96*cos(a),1,a,()=>{
        m.box(0,-h/2,0,1.14,h,1.38,i%4?bone:pale,M.wall,[1,1,.68,.68]);
        m.box(0,-h,0,1.33,.17,1.54,teak,M.paint);
        m.face([[-.18,-h*.83,.71],[.18,-h*.83,.71],[.18,-h*.27,.71],[-.18,-h*.27,.71]],
          '324e50',M.matte,[0,0,1]);
        if(i%2===0) drum(m,-h-.92,.84,.065,.72,i%4?brass:vermilion,i%4?M.brass:M.paint,6);
      });
      const mid=a+PI/16;
      m.at(6.53*sin(mid),16.46,6.53*cos(mid),1,mid,()=>{
        const lip=t=>[.8*cos(t),-1.26+.92*sin(t),0];
        for(let j=0;j<4;j++) {
          const u=lip(j*PI/4),v=lip((j+1)*PI/4);
          m.face([u,v,[v[0],0,0],[u[0],0,0]],pale,M.stone,[0,0,1],[1,1,.68,.68]);
        }
      });
    }
    m.at(0,17.44,0,1,s*.45,()=>{
      m.ring(0,0,0,5.42,.24,.31,brass,M.brass,0,PI,24);
      m.ring(0,0,0,4.26,.12,.19,pale,M.stone,0,PI,20);
    });
    drum(m,17.47,3.57,.16,.08,teak,M.paint,8);
    m.ball(0,21.08,0,.49,.49,.49,brass,M.brass,10,5);
  }

  function reveal(m) {
    for(const s of [-1,1]) station(m,s,observatory);
  }

  // An open boat, seen from above its gunwales when the tide has turned.
  // Work upright at sea level, then fold everything outside the colonnade
  // in one operation. The plumb bob clears the visitor's head by 75 cm.
  function skiff(m,moored=false) {
    const angle=moored?-PI/2:-.38;
    m.at(moored?5.56:-.25*cos(angle),moored ? .046 : sea,moored?-1.42:-6+.25*sin(angle),1,angle,()=>{
      const bow='da3920', rope='e8b968', wood='623225';
      const cable=(a,b,r=.012,col=rope)=>m.tube(a,b,r,r,col,M.brass,5,false);
      const gunwale=(s,t,h,beam=1)=>[5.72*t-2.86,h+.34*(2*t-1)**2,
        s*.835*beam*sin(t*PI)**.75];
      for(const s of [-1,1]) {
        for(let i=0;i<16;i++) {
          const a=i/16,b=(i+1)/16;
          const strip=(y,r,Y,R,c,mat)=>m.face([gunwale(s,a,y,r),gunwale(s,b,y,r),
            gunwale(s,b,Y,R),gunwale(s,a,Y,R)],c,mat,[0,.1,s]);
          strip(-.34,.29,.26,.95,wood,M.paint);
          strip(.26,.95,.43,1,bow,M.line);
          strip(.43,1,.48,1,rope,M.brass);
          strip(.48,1,.48,.9,teak,M.paint);
          strip(.48,.9,.16,.68,'a96943',M.paint);
          strip(.16,.68,.16,0,wood,M.matte);
          if(i%2===1&&i<15)cable(gunwale(s,a,.46,.88),gunwale(s,a,.16,.65),.027,teak);
        }
        cable([.25,4.92,0],[.19,.47,s*.79]);
        if(!moored)for(let i=0;i<4;i++) {
          const wake=(t,w)=>[-2.8-4*t,.026,s*(.36+t*1.28+i*.38+w)];
          m.face([wake(.12*i,0),wake(.16*i+.51,0),wake(.14*i+.43,.08),wake(.17*i,.03)],
            'bfede3',M.light,[0,1,0]);
        }
        for(let i=0;i<11;i++){
          const p=(u,w)=>[u*5-2.5,.018,s*(.565+.38*sin(u*PI)+w)];
          m.face([p(i/11,0),p((i+1)/11,0),p((i+1)/11,.07),p(i/11,.04)],'e5f4ce',M.light,[0,1,0]);
        }
      }
      for(const t of [.22,.39,.61,.79]) {
        const [x,y,z]=gunwale(1,t,.38,.9);
        m.box(x,y,0,.32,.052,2*z,t===.39?'f7deaa':'aa7046',M.stone);
      }
      const mast=[.25,5.58,0],head=[.25,5.1,.03],heel=[-2.4,1,-.31];
      m.tube([.25,.15,0],mast,.081,.037,teak,M.paint,10);
      cable(heel,[.25,1.14,.03],.041,wood);
      cable(heel,head,.024);
      cable(mast,[2.67,.82,0]);cable(mast,[-2.62,.82,0]);
      cable([.25,5.31,0],[-.65,5.28,0],.025);
      m.face([[.25,5.54,0],[-1.28,5.45,.1],[-.44,5.29,-.06],[.25,5.18,0]],bow,M.line,[0,0,1]);
      m.ball(...mast,.09,.09,.09,brass,M.brass,8,5);
      // Separate panels meet on a compound curve. Reef points follow the
      // seams, so walking under it reveals the hollow of the sail.
      for(const s of [-1,1]) {
        const sail=(u,v)=>{
          const width=(1-v)*(s<0?2.64:1.88);
          return [.25+s*(.072+width*u),1.16+v*(s<0?3.91:3.34)-(1-v)*u*.15,
            .04+s*.11*width*u-.52*(1-v)*sin(PI*u)*(.81+.25*sin(PI*v))];
        };
        for(let i=0;i<9;i++)for(let j=0;j<6;j++){
          const a=i/9,b=(i+1)/9,f=j/6,g=(j+1)/6;
          const p=sail(a,f),q=sail(b,f),r=sail(b,g),v=sail(a,g);
          const col=s<0?(i%2?'eb4523':'d93419'):(i%2?'fff4cc':'f1dbad');
          m.face([p,q,r],col,s<0?M.line:M.light);
          if(j<5)m.face([p,r,v],col,s<0?M.line:M.light);
          if(i%3===0)cable(p,v,.009,s<0?'ff9868':teak);
          if(j===0)cable(p,q,.017);
        }
      }
      // A brass plumb bob at the masthead points back to the paving below.
      cable(mast,[.25,5.99,0],.011);
      m.tube([.25,5.99,0],[.25,6.21,0],.096,.008,brass,M.brass,9);
    });
  }

  // The very same boat can be inspected from the quay and from outside the
  // model. Its sail colours and the one new thwart are the identifying marks.
  function mooring(m) {
    const x=5.56,z=-1.42;
    m.box(x,-.352,z,2.56,.74,6.92,stone,M.wall);
    m.slab(x,z,2.38,6.74,.046,'207a7e',M.water);
    for(const s of [-1,1]) {
      m.box(x+1.23*s,.077,z,.115,.13,6.96,pale);
      m.box(x,.076,z+3.406*s,2.44,.132,.123,pale);
      m.box(x+1.22*s,.144,z,.042,.012,6.86,brass,M.brass);
      for(const t of [-1,1]){
        m.tube([x+1.214*s,.14,z+2.67*t],[x+1.214*s,.38,z+2.67*t],.073,.089,teak,M.paint,8);
        m.tube([x+1.214*s,.38,z+2.67*t],[x,.79,z+2.72*t],.014,.014,brass,M.brass,5);
      }
    }
    skiff(m,true);
  }
  IP.tideline={coast,reveal,skiff,mooring};
})();

/* The hall's silverwork faces -Z. Depths below are measured out from the glass. */
(() => {
  'use strict';
  const {M,TAU}=IP;
  const {sin,cos,PI,hypot}=Math;
  const gilt='e6ad58', brass='b37a3f', silver='c6e0e1', pearl='f7f3d9';
  const verdigris='467775', slate='254745', night='142d32', dark='102027';
  const front=[0,0,-1], sides=[-1,1];
  const socketX=4.84, socketY=1.88, socketSteps=36, crownY=7.22;

  const polar=(x,y,r,a,d)=>[x+r*cos(a),y+r*sin(a),-d];

  // Follow the three mitred edges in one continuous profile.
  function trim(m,r,d,R,D,c,mat=M.brass) {
    const edge=(t,z)=>{
      const x=3.2+t,y=6.4+t;
      return [[-x,0,-z],[-x,y,-z],[x,y,-z],[x,0,-z]];
    };
    const a=edge(r,d),b=edge(R,D);
    for(let i=0;i<3;i++) m.face([a[i],b[i],b[i+1],a[i+1]],c,mat);
  }

  // Turn a stepped profile on the wall, omitting hidden caps and back faces.
  function dial(m,x,y,n,profile) {
    for(let i=0;i<n;i++) {
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const p=(r,d)=>polar(x,y,r,a,d),q=(r,d)=>polar(x,y,r,b,d);
      for(let j=1;j<profile.length;j++) {
        const [r,d]=profile[j-1],[R,D,c,mat=M.brass]=profile[j];
        const face=r ? [p(r,d),q(r,d),q(R,D),p(R,D)] : [p(0,d),q(R,D),p(R,D)];
        m.face(face,c,mat);
      }
    }
  }

  function stroke(m,x,y,X,Y,w,d,c,mat=M.brass) {
    const k=w/(2*hypot(X-x,Y-y)),u=(y-Y)*k,v=(X-x)*k;
    m.face([[x+u,y+v,-d],[X+u,Y+v,-d],[X-u,Y-v,-d],[x-u,y-v,-d]],c,mat,front);
  }

  // Both edges use the same subdivision, including the illuminated inlays.
  function band(m,n,path,r,w,d,c,mat=M.brass) {
    const point=(i,t)=>[...path(i/n,t),-d];
    for(let i=0;i<n;i++) {
      m.face([point(i,r),point(i+1,r),point(i+1,r+w),point(i,r+w)],c,mat,front);
    }
  }

  // Fold a pointed leaf along its spine. Both halves catch the sun independently.
  function leaf(m,x,y,X,Y,w,t,d,h,c,C,mat=M.brass) {
    const l=hypot(X-x,Y-y),u=(y-Y)*w/l,v=(X-x)*w/l;
    const a=[x,y,-d],b=[X,Y,-d],U=x+t*(X-x),V=y+t*(Y-y);
    const p=[U+u,V+v,-d],q=[U-u,V-v,-d],k=[U,V,-h];
    m.face([a,p,k],c,mat);
    m.face([k,p,b],c,mat);
    m.face([a,k,q],C,mat);
    m.face([q,k,b],C,mat);
  }

  function casing(m) {
    for(const s of sides) m.box(5.35*s,4,-.0525,4.3,8,.105,verdigris,M.stone,[.48,.48,1,1]);
    m.box(0,7.2,-.0525,6.4,1.6,.105,slate,M.stone);
    const profile=[
      [0,.105],[0,.244,brass],[.024,.265,pearl],[.061,.265,silver],
      [.077,.23,'779193'],[.11,.23,dark,M.paint],[.125,.25,gilt],
      [.14,.25,brass],[.185,.29,silver],[.227,.303,pearl],
      [.283,.264,'88a6aa'],[.304,.219,'43626b'],[.36,.219,night,M.paint],
      [.378,.25,gilt],[.415,.25,brass],[.434,.184,'684627'],
      [.51,.184,slate,M.stone],[.548,.216,verdigris,M.stone],
      [.576,.216,silver],[.625,.105,slate,M.stone]
    ];
    for(let i=1;i<profile.length;i++) trim(m,...profile[i-1].slice(0,2),...profile[i]);
    trim(m,.32,.222,.336,.222,brass);
    for(const s of sides) {
      const x=s*3.672;
      stroke(m,x,.18,x,6.87,.012,.188,brass);
      for(let i=0;i<=10;i++) {
        const y=.47+.64*i;
        leaf(m,x,y-.086,x,y+.086,.031,.5,.191,.21,gilt,silver);
      }
      m.box(s*3.51,.06,-.209,.60,.12,.218,night,M.paint);
      m.box(s*3.51,.127,-.21,.60,.024,.219,gilt,M.brass);
    }
    m.slab(0,-.093,6.4,.186,.005,brass,M.brass);
    m.slab(0,-.115,6.4,.032,.006,pearl,M.brass);
  }

  const sweep=s=>(t,r)=>[s*(3.88+(3.33+r)*sin(t*PI/2)),2.3+(5.25+r)*cos(t*PI/2)];

  function wing(m,s) {
    const x=s*socketX,y=socketY;
    const arc=sweep(s);
    const hub=[x,y,-.11],base=[s*3.88,.25,-.11];
    m.face([base,hub,[...arc(0,0),-.11]],slate,M.stone,front,[.62,.42,1]);
    m.face([base,hub,[...arc(1,0),-.11],[s*7.21,.25,-.11]],slate,M.stone,front,[.62,.42,1,.62]);
    for(let i=0;i<32;i++) {
      const p=arc(i/32,0),q=arc((i+1)/32,0);
      m.face([hub,[...p,-.11],[...q,-.11]],slate,M.stone,front,[.42,1,1]);
    }
    for(const [r,w,c] of [[0,.042,gilt],[.109,.018,silver],[.23,.016,brass]]) {
      band(m,32,arc,r,w,.122,c);
      stroke(m,s*(7.21+r+w/2),2.3,s*(7.21+r+w/2),.265,w,.122,c);
    }
    for(let i=0;i<23;i++) {
      const a=(i+1)/24;
      const [u,v]=arc(a,i%2 ? -.31 : -.085);
      if(i%2) {
        leaf(m,x,y,u,v,.034,.65,.116,.177,gilt,brass);
      } else {
        leaf(m,x,y,u,v,.118+.057*a,.7,.117,.235,silver,'709a9c');
        stroke(m,...arc(a,.042),...arc(a,.109),.048,.126,gilt);
      }
    }
    // Chased plumb lines turn the lower ends of the fan into a lyre.
    for(let i=0;i<6;i++) {
      const u=s*(5.77+i*.236),v=.42+i*.17;
      stroke(m,u,v,u,2.02+i*.042,.016,.114,brass);
      leaf(m,u,v-.105,u,v+.105,.04,.5,.12,.157,gilt,silver);
    }
    for(const sgn of sides) {
      leaf(m,x,y,x+sgn*.62,.34,.075,.59,.119,.178,silver,'67908e');
    }
    leaf(m,x,y,x,.21,.17,.62,.126,.22,brass,gilt);
    stroke(m,s*3.82,.15,s*7.5,.15,.085,.12,brass);
    stroke(m,s*3.82,.25,s*7.5,.25,.016,.121,silver);
    dial(m,x,y,socketSteps,[
      [0,.262],[.574,.262,night,M.paint],[.595,.289,silver],[.618,.289,pearl],
      [.64,.255,brass],[.712,.255,dark,M.paint],[.747,.29,gilt],
      [.783,.29,brass],[.823,.248,silver],[.86,.107,slate,M.stone]
    ]);
    for(let i=0;i<socketSteps;i++) {
      const a=i*TAU/socketSteps,major=i%(socketSteps/4)===0;
      const tick=r=>[x+r*cos(a),y+r*sin(a)];
      stroke(m,...tick(i%3 ? .68 : .653),...tick(.703),major ? .053 : .018,.26,gilt);
      if(major) leaf(m,...tick(.41),...tick(.574),.063,.68,.267,.3,i===socketSteps/4?pearl:silver,brass);
    }
  }

  function crown(m) {
    // The inclined brass ecliptics pass behind the raised central wheel.
    for(const s of sides) {
      const orbit=(t,r)=>{
        const x=(3.5+r)*cos(TAU*t);
        return [x,crownY+(.38+r)*sin(TAU*t)+s*.077*x];
      };
      for(let i=-1;i<=1;i++) {
        leaf(m,s*.29,crownY,s*3.88,7.57+i*.112,.05,.47,.128,.203,
          i===0?pearl:gilt,i===0?silver:brass);
      }
      band(m,64,orbit,0,.026,.267+s*.006,gilt);
      for(const t of [.141,.56]) {
        const [x,y]=orbit(s===1?t:1-t,.013);
        dial(m,x,y,12,[[0,.315],[.061,.308,pearl],[.089,.284,silver],[.1,.254,brass]]);
      }
    }
    dial(m,0,crownY,48,[
      [0,.314],[.454,.314,night,M.paint],[.472,.332,gilt],
      [.489,.332,pearl],[.516,.313,brass],[.603,.313,slate,M.paint],
      [.625,.336,silver],[.66,.336,gilt],[.7,.11,brass]
    ]);
    for(let i=0;i<48;i++) {
      const a=i*TAU/48;
      const tick=r=>[r*cos(a),crownY+r*sin(a)];
      stroke(m,...tick(i%4 ? .568 : .528),...tick(.596),i%4 ? .015 : .033,.318,gilt);
    }
    dial(m,0,crownY,32,[[0,.346],[.221,.346,dark,M.paint],[.247,.35,gilt],[.278,.315,brass]]);
    for(const s of sides) {
      leaf(m,0,crownY,s*.194,crownY,.043,.25,.348,.362,silver,gilt);
      leaf(m,0,crownY,0,crownY+s*.194,.043,.25,.348,.362,pearl,brass);
    }
  }

  function surround(m) {
    casing(m);
    for(const s of sides) wing(m,s);
    crown(m);
  }

  // Append to a fresh status mesh on change. Zero is noon, then clockwise.
  function signal(m,west,east) {
    for(const s of sides) {
      const x=s*socketX,y=socketY,hand=s<0?west:east,lit=hand===0;
      const a=(1-hand)*PI/2,at=r=>[x+r*cos(a),y+r*sin(a)];
      leaf(m,...at(-.36),...at(.56),.096,.63,.304,.334,
        lit?'fffbd8':pearl,lit?'ffc04b':gilt,lit?M.light:M.brass);
      leaf(m,...at(.204),...at(.538),.043,.3,.313,.339,
        lit?'ffffe0':'ff8143',lit?'fff394':'f34926',M.light);
      dial(m,x,y,20,[
        [0,.38],[.135,.376,lit?'fffedf':'ed5a32',M.light],
        [.207,.347,lit?'ffce51':'9d291a',lit?M.light:M.paint],
        [.232,.352,pearl],[.258,.303,brass]
      ]);
      if(lit) {
        const halo=(t,r)=>[x+r*cos(t*TAU),y+r*sin(t*TAU)];
        band(m,socketSteps,halo,.645,.029,.267,'ffd372',M.light);
        for(let i=0;i<12;i++) {
          const b=i*TAU/12,p=r=>[x+r*cos(b),y+r*sin(b)];
          leaf(m,...p(.26),...p(i%3 ? .38 : .47),.03,.31,.294,.306,'fff8be','f8ac3b',M.light);
        }
      }
    }
    if(west!==0||east!==0) return;
    trim(m,.318,.226,.338,.226,'ffe5a0',M.light);
    for(const s of sides) {
      band(m,32,sweep(s),.005,.029,.13,'ffde86',M.light);
      leaf(m,s*.45,crownY,s*3.88,7.57,.026,.45,.215,.228,'fff7be','ffcb64',M.light);
    }
    for(let i=0;i<24;i++) {
      const a=i*TAU/24,p=r=>[r*cos(a),crownY+r*sin(a)];
      leaf(m,...p(.184),...p(i%2 ? .427 : .713),i%2 ? .028 : .049,.29,.357,.37,'ffed93','ffa847',M.light);
    }
    dial(m,0,crownY,32,[[0,.388],[.19,.385,'fffedd',M.light],[.235,.374,'ffda67',M.light]]);
  }

  IP.silverwork={surround,signal};
})();

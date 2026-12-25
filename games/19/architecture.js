/* A kit of forms shared by the full-size building and its working model. */
(() => {
  'use strict';
  const {Mesh,M,seed,TAU,mul,add,sub,rgb,gate,clamp}=IP;
  const {sin,cos,PI}=Math;
  const stone='e3d5bb', pale='f3e5c9', bone='eae1ca', honey='cba975', shadow='978775';
  const red='c32a19', vermilion='ef4222', wine='621a11', brass='dfa849', iron='302e28', ink='202828';

  function mark(m,x,y,z,s,c) { m.label('logo',x,y,z,4*s,s,c,0,'mark'); }
  function frame(m,g,thickness=.39,top=.59,depth=.68,reverse=false) {
    const {w,h}=g;
    m.at(g.x,g.y,g.z,1,g.theta,()=>{
      const k=w/3;
      const t=thickness*k, d=depth*k, rise=top*k;
      // The portal surface lies inside the jamb. All mouldings stop at its edge.
      for(const side of [-1,1]) {
        const seam=w/2+t*.50, x=side*seam;
        m.box(x,h*.5,0,t,h,d,red,M.paint,[.60,.60,1,1]);
        m.box(side*(w/2-.002*k),h*.5,0,.024*k,h,d*.96,wine,M.paint);
        m.box(x,.085*k,0,t+.025*k,.17*k,d+.036*k,iron,M.matte);
        m.box(x,.19*k,0,t+.012*k,.028*k,d+.018*k,brass,M.brass);
        for(const z of [-1,1]) {
          m.box(side*(w/2+.074*k),h/2,z*(d/2+.009*k),.023*k,h,.018*k,brass,M.brass);
          m.box(side*(w/2+t-.02*k),h/2,z*(d/2+.004*k),.039*k,h,.022*k,vermilion,M.paint);
          m.box(side*(w/2+.14*k),h/2,z*(d/2+.011*k),.019*k,h,.016*k,wine,M.paint);
          for(const y of [.34*k,h-.14*k]) m.box(side*(w/2+t*.68),y,z*(d/2+.019*k),.029*k,.029*k,.022*k,brass,M.brass);
        }
        m.contact(x,0,t,d,0,.21*k,.58);
      }
      m.box(0,h+rise*.5,0,w+2*t,rise,d,red,M.paint);
      m.box(0,h+rise-.026*k,0,w+2*t+.06*k,.052*k,d+.048*k,vermilion,M.paint);
      m.box(0,h-.006*k,0,w,.018*k,d*.93,wine,M.paint);
      for(const side of [-1,1]) {
        m.box(0,h+.074*k,side*(d/2+.011*k),w+.17*k,.024*k,.022*k,brass,M.brass);
        m.box(0,h+.14*k,side*(d/2+.008*k),w+.30*k,.019*k,.016*k,wine,M.paint);
        m.box(0,h+rise*.62,side*(d/2+.01*k),.63*k,rise*.55,.017*k,wine,M.paint);
        mark(m,0,h+rise*.62,side*(d/2+.028*k),.245*k,'ffdda0');
      }
      m.box(0,.01*k,0,w,.02*k,d,'b17739',M.brass);
    });
  }
  function shutter(m,g,word='') {
    m.at(g.x,g.y,g.z,1,g.theta,()=>{
      const k=g.w/3,w=g.w,h=g.h;
      m.box(0,h/2,.014*k,w,h,.05*k,'812119',M.paint,[.34,.34,.82,.82]);
      for(let i=-5;i<=5;i++)m.box(i*w/12,h/2,-.023*k,.018*k,h,.024*k,'4b1714',M.matte);
      m.box(0,h/2,-.035*k,.022*k,h,.025*k,brass,M.brass);
      m.ring(0,h*.48,-.045*k,.33*k,.026*k,.03*k,brass);
      m.box(0,h*.48,-.068*k,.078*k,.078*k,.032*k,brass,M.brass);
      if(word)m.label(word,0,h*.48-.54*k,-.078*k,1.0*k,.14*k,'ffdca2');
    });
  }
  function cypress(m,x,y,z,h,rad,random=seed(6)) {
    m.tube([x,y,z],[x,y+h*.68,z],rad*.18,rad*.08,'463621',M.matte,6);
    const colors=['172f24','2d4026','263921','384426','1d3022'];
    let last=null;
    const steps=13;
    for(let i=0;i<=steps;i++) {
      const t=i/steps;
      const width=rad*(i===0?.37:Math.pow(sin(Math.pow(t,.69)*PI),.64))*(1.22-.48*t);
      const ring=[];
      for(let j=0;j<10;j++) {
        const a=j*TAU/10+i*.21,r=width*(.79+.29*random());
        ring.push([x+r*sin(a)+t*t*.14*rad,y+h*(.098+.902*t-.03*random()),z+r*cos(a)]);
      }
      if(last)for(let j=0;j<10;j++) {
        const q=(j+1)%10,a=(j+.5)*TAU/10+i*.21;
        m.face([last[j],last[q],ring[q],ring[j]],colors[Math.floor(random()*5)],M.tree,
          [sin(a)*.95,.23,cos(a)*.95],.73+random()*.38);
      }
      if(last)for(let j=0;j<10;j++) {
        const a=(j+.5)*TAU/10+i*.21;
        const tip=add(last[j],[sin(a)*rad*random()*.23,rad*(.74+random()*.90),cos(a)*rad*random()*.23]);
        m.face([last[j],last[(j+1)%10],tip],colors[Math.floor(random()*5)],M.tree,[sin(a)*.96,0,cos(a)*.96],.78+random()*.3);
      }
      last=ring;
    }
    m.contact(x,z,rad*.6,rad*.6,y,rad*1.45,.52);
  }
  // Segmental masonry spandrel with a clear opening and a recessed inner band.
  function arch(m,x,y,z,r,leg,thick,d,c=stone,n=18) {
    for(const s of [-1,1]) m.box(x+s*(r+thick/2),y+leg/2,z,thick,leg,d,c,M.wall,[.61,.61,1,1]);
    m.ring(x,y+leg,z,r+thick,thick,d,c,M.wall,0,PI,n);
    for(let i=0;i<n;i++) {
      const a=i*PI/n,b=(i+1)*PI/n;
      for(const s of [-1,1]) {
        const p=t=>[x+(r+thick)*cos(t),y+leg+(r+thick)*sin(t),z+s*d/2];
        const u=p(a),v=p(b),h=y+leg+r+thick;
        m.face([u,v,[v[0],h,v[2]],[u[0],h,u[2]]],c,M.wall,[0,0,s]);
      }
    }
  }
  function flight(m,x,y,z,angle,n,w,rise,run,t=.45,c=bone) {
    m.at(x,y,z,1,angle,()=>{
      for(let i=0;i<n;i++) {
        m.box(0,(i+1)*rise-t/2,(i+.5)*run,w,t,run+.003,c,M.stone);
        m.box(0,(i+1)*rise-.023,(i+.5)*run,w+.018,.047,run+.024,pale,M.stone);
      }
    });
  }
  function disk(m,x,y,z,r,tilt=0) {
    m.at(x,y,z,1,tilt,()=>{
      m.ring(0,0,0,r*1.32,r*.027,r*.074,brass,M.brass,0,TAU,72);
      m.ring(0,0,0,r*1.46,r*.009,r*.022,'e5cc98',M.brass,0,TAU,72);
      m.ball(0,0,0,r,r,r,'d4471d',M.paint,38,22);
      m.tube([0,r*.98,0],[0,r*1.55,0],.025*r,.025*r,brass,M.brass,8);
      for(const s of [-1,1])m.ball(s*r*1.32,0,0,.047*r,.047*r,.047*r,brass,M.brass,8,5);
      m.tube([0,-r*1.30,0],[0,-r*2.08,0],.008*r,.008*r,brass,M.brass,6);
      m.ball(0,-r*2.12,0,.065*r,.065*r,.065*r,brass,M.brass,8,5);
    });
  }
  function seascape(m,rand=seed(831)) {
    m.slab(0,0,440,440,-5.7,'32818b',M.water);
    for(let row=0;row<2;row++) {
      const n=86;
      let h=0;
      for(let i=0;i<n;i++) {
        const a=i*TAU/n,b=(i+1)*TAU/n;
        const rad=row?68:104, k=rand()*6+2.6*cos(a*7)+3*sin(a*4)+(row?-1.5:2);
        const point=(t,y,r)=>[r*cos(t),y,r*sin(t)];
        const p=point(a,h,rad),q=point(b,k,rad),j=point(a,-5.75,rad*.77),l=point(b,-5.75,rad*.77);
        const u=point((a+b)*.5,-1,rad*(.8+rand()*.16));
        const col=row?'759a9a':'7393a2';
        m.face([p,q,u],col,0,[.1,.54,.48]);
        m.face([p,j,u],col,0,[-.62,.45,.48]);
        m.face([q,l,u],col,0,[.22,.42,.48]);
        m.face([j,l,u],col,0,[.1,.49,.48]);
        h=k;
      }
    }
  }
  function inlay(m,x,y,z,w,len,angle=0) {
    m.at(x,y,z,1,angle,()=>{
      for(const s of [-1,1]) {
        m.slab(s*w,0,.023,len,.009,brass,M.brass);
        m.slab(s*(w+.045),0,.012,len,.009,'836443',M.matte);
      }
    });
  }
  function badge(m,x,y,z,r,c=brass) {
    for(let i=0;i<48;i++) {
      const a=i*TAU/48,b=(i+1)*TAU/48;
      const p=(a,r)=>[x+cos(a)*r,y,z+sin(a)*r];
      m.face([p(a,r),p(b,r),p(b,r-.029),p(a,r-.029)],c,M.brass,[0,1,0]);
    }
    m.at(x,y,z,1,PI/4,()=>m.slab(0,0,r*.4,r*.4,.002,c,M.brass));
  }
  function block(m,x,z,w,d,h,c=stone,y=0) {
    m.box(x,y+h/2,z,w,h,d,c,M.wall,[.64,.64,1,1]);
    m.contact(x,z,w,d,y,Math.min(w,d,.54)*.82,.48);
  }
  function birds(m,x,y,z,size,t,count=9) {
    const rand=seed(88);
    for(let i=0;i<count;i++) {
      const X=x+(rand()-.5)*size*9+sin(t*.19+i)*size*.36;
      const Y=y+rand()*size*2.6+sin(t*.31+i)*size*.22;
      const Z=z+(rand()-.5)*size*4;
      const w=size*(.13+.23*rand()),lift=.18+.54*sin(t*3+i*8);
      for(const s of [-1,1]) {
        m.face([[X,Y,Z],[X+s*w,Y+w*lift,Z+.03],[X+s*w*.54,Y+w*(lift*.5+.22),Z]],'272924',M.light,[0,1,0]);
      }
    }
  }
  function walker(m,x,y,z,yaw,scale,phase,moving=0,cast=true) {
    m.at(x,y,z,scale,yaw,()=>{
      const charcoal='1b2223',cloth='26302f',skin='9c6545',boots='241e1b';
      const step=sin(phase)*moving,lift=.036*Math.abs(step);
      // Long cast silhouette at the visitor's feet.
      if(cast)m.face([[-.21,.015,-.09],[.17,.015,-.13],[1.72,.015,1.12],[1.37,.015,1.31]],'22252a',M.shade,[0,1,0],[.57,.57,.30,.30]);
      for(const s of [-1,1]) {
        const stride=step*s;
        const hip=[.115*s,.88+lift,0],knee=[.128*s,.49+Math.max(0,stride)*.1,.18*stride+.04];
        const ankle=[.145*s,.097+Math.max(0,stride)*.11,.34*stride];
        m.tube(hip,knee,.104,.081,charcoal,M.matte,8);
        m.tube(knee,ankle,.084,.057,charcoal,M.matte,8);
        m.box(ankle[0],ankle[1]-.031,ankle[2]+.051,.146,.14,.238,boots,M.matte);
        const hand=[.285*s,.875+lift,-.21*stride];
        const elbow=[s*.265,1.136+lift,-.102*stride-.065];
        m.tube([.19*s,1.40+lift,0],elbow,.101,.078,cloth,M.matte,8);
        m.tube(elbow,hand,.079,.063,cloth,M.matte,8);
        m.ball(hand[0],hand[1]-.041,hand[2],.053,.091,.065,skin,M.matte,7,4);
      }
      m.tube([0,.664+lift,-.018],[0,1.11+lift,0],.275,.192,cloth,M.matte,11);
      m.tube([0,1.08+lift,0],[0,1.43+lift,0],.192,.239,cloth,M.matte,10);
      m.tube([0,1.41+lift,0],[0,1.49+lift,0],.23,.113,cloth,M.matte,10);
      m.ball(0,1.631+lift,.014,.134,.176,.141,skin,M.matte,11,7);
      m.ball(0,1.683+lift,-.027,.149,.158,.155,'211c19',M.matte,12,7);
      m.tube([0,1.439+lift,0],[0,1.544+lift,0],.18,.153,vermilion,M.paint,11);
      const a=.027*sin(phase);
      m.face([[-.125,1.5+lift,-.144],[-.008,1.51+lift,-.174],[-.106+a,.92+lift,-.272],[-.198+a,1.018+lift,-.263]],'ff4421',M.paint,[0,.28,-.96]);
      m.tube([.21,1.41+lift,-.121],[-.164,1.038+lift,-.211],.019,.024,'b3783b',M.brass,5);
      m.box(-.12,1.02+lift,-.232,.183,.154,.05,'6d3e24',M.matte);
    });
  }
  const kit={stone,pale,bone,honey,shadow,red,vermilion,wine,brass,iron,ink,mark,frame,shutter,cypress,arch,flight,disk,seascape,inlay,badge,block,birds,walker};
  IP.kit=kit;
})();

/* Each half of the glass is its own traversable cell. The builder is shared:
   reversing the depth coordinates AND the normals on the second sheet reflects
   the whole architecture, including the painted numerals and the sunlight. */
(() => {
  'use strict';
  const {Mesh,M,kit,gate}=IP;
  const front=gate('H0','H',0,0,-12,Math.PI,3,3.86);
  const glass=gate('H1','H',0,0,0,0,6.4,6.4);
  const index={silver:false,west:3,east:1};
  const solved=s=>s.west===0&&s.east===0;
  const isHere=s=>s.room==='H'||s.room==='I';
  const drive=s=>s.room==='H'?-1:1;
  const bearing=i=>['at noon','to the right','at six','to the left'][i];
  const reading=s=>solved(s)?'Noon. Look up inside the reflection.':'West '+bearing(s.west)+' · East '+bearing(s.east);
  const highWater=(id,s)=>id==='I'&&solved(s.hands||s);
  const withinReach=s=>isHere(s)&&Math.hypot(s.x-5.15*drive(s),s.z-5.8*drive(s))<3.35;
  const playArea=(s,x,z)=>{
    const d=s.room==='H'?-z:z;
    return Math.abs(x)<7.12&&d>.64&&d<11.51&&Math.hypot(Math.abs(x)-5.15,d-5.8)>1.44;
  };
  function reverse(data,start=0) {
    for(let i=start;i<data.length;i+=13){data[i+2]*=-1;data[i+5]*=-1;}
  }
  // Intersect a finite circular drum, including the edge of a dial viewed
  // nearly sideways. Its local axis is Z. A thumb can catch the outer brass
  // rim, but the glass behind a dial is never a remote control for its twin.
  function drumHit([x,y,z],[dx,dy,dz],radius,depth) {
    let lo=0,hi=Infinity;
    if(Math.abs(dz)<1e-8) {
      if(Math.abs(z)>depth)return Infinity;
    } else {
      const a=(-depth-z)/dz,b=(depth-z)/dz;
      lo=Math.max(0,Math.min(a,b));hi=Math.max(a,b);
    }
    const u=dx*dx+dy*dy,v=x*dx+y*dy,w=x*x+y*y-radius*radius;
    if(u<1e-12)return w<=0&&lo<=hi?lo:Infinity;
    const discriminant=v*v-u*w;
    if(discriminant<0)return Infinity;
    const root=Math.sqrt(discriminant);
    lo=Math.max(lo,(-v-root)/u);hi=Math.min(hi,(-v+root)/u);
    return lo<=hi?lo:Infinity;
  }
  function target(cam,ray) {
    if(!isHere(cam))return 0;
    const flip=cam.room==='H'?1:-1;
    const [x,y,z]=cam.pos,d=[ray[0],ray[1],ray[2]*flip];
    let closest=Infinity,found=0;
    for(const side of [-1,1]) {
      const c=Math.cos(.47),sn=Math.sin(.47)*side;
      const local=([a,b,k])=>[a*c-k*sn,b,a*sn+k*c];
      const p=local([x-5.15*side,y,z*flip+5.8]),v=local(d);
      const face=drumHit([p[0],p[1]-1.96,p[2]],v,1.15,.282);
      const crank=drumHit([p[0],p[1]-.72,p[2]+.45],v,.54,.56);
      const panel=drumHit([x-4.84*side,y-1.88,z*flip+.28],d,.89,.12);
      const t=Math.min(face,crank,panel);
      if(t<closest){closest=t;found=side;}
    }
    return found;
  }
  function change(s,action) {
    if(!isHere(s))return false;
    if(action==='silver-reset')Object.assign(s,index,{silver:true});
    else if(action==='silver-turn') {
      if(s.room==='H'){s.west=(s.west+1)%4;s.east=(s.east+1)%4;}
      else s.east=(s.east+3)%4;
    } else return false;
    if(s.room==='I'&&!solved(s)&&s.z>11.45)s.z=11.45;
    return true;
  }
  function device(m,x,fn){
    // Give each instrument a slight inward cant. Its counterpart is formed
    // by the same reflection as the room, not by guessing a second angle.
    m.at(x,0,-5.8,1,Math.sign(x)*.47,()=>fn(m));
  }
  const surfaces=[],horizons=[],wheels=new Map(),signals=new Map();
  function finish(m,back) {
    if(back)reverse(m.data);
    return m.finish();
  }
  function solid(back) {
    const k=Number(back);
    if(!surfaces[0]) {
      const m=new Mesh();
      IP.buildLoggia(m,front,glass);
      IP.silverwork.surround(m);
      for(const x of [-5.15,5.15])device(m,x,IP.heliostat.base);
      surfaces[0]=[m.finish()];
    }
    if(!surfaces[k]) {
      // UVs, joinery and even the seeds of the coastal trees stay identical.
      const copy=new Mesh();
      copy.data=surfaces[0][0].data.slice();
      reverse(copy.data);
      surfaces[k]=[copy];
    }
    return surfaces[k];
  }
  // The daylight in the building never flips. At noon the entire coast
  // outside its railing turns over with respect to the red door's lintel.
  // Keep the exterior out of the baked shadows, so the water above the
  // walker transmits sunlight and the same tiles meet on both sides.
  function horizon(s,back) {
    const noon=solved(s),key=Number(back)+2*Number(noon);
    if(horizons[key])return horizons[key];
    if(!horizons[0]) {
      const m=new Mesh();
      IP.tideline.coast(m);
      horizons[0]=m.finish();
      if(!key)return m;
    }
    const m=new Mesh();
    if(noon)IP.tideline.reveal(m);
    if(noon&&back)IP.tideline.skiff(m);
    const coast=horizons[0].data, data=new Float32Array(coast.length+m.data.length);
    data.set(coast);data.set(m.data,coast.length);
    if(back)reverse(data);
    if(noon&&back)for(let i=0;i<data.length;i+=13) {
      data[i+1]=4.4-data[i+1];data[i+4]*=-1;
      if(data[i+11]===M.water)data[i+11]=M.tide;
    }
    m.data=data;
    horizons[key]=m;
    return m;
  }
  function wheel(side,value,back) {
    // Cache one rotor per bearing. The independent hand does not need a new
    // pair of meshes each time the other hand moves.
    const key=Number(back)*8+(side>0?4:0)+value;
    const settled=Number.isInteger(value);
    if(settled&&wheels.has(key))return wheels.get(key);
    const m=new Mesh();
    device(m,5.15*side,g=>{
      IP.heliostat.wheel(g,value,value===0);
      if((side>0)===back){
        g.tube([0,.72,-.14],[0,.72,-.84],.062,.062,kit.brass,M.brass,8);
        const a=value*Math.PI/2,tip=[.31*Math.sin(a),.72+.31*Math.cos(a),-.84];
        g.tube([0,.72,-.84],tip,.049,.049,kit.brass,M.brass,8);
        g.ball(...tip,.113,.113,.113,kit.vermilion,M.paint,10,6);
      }
    });
    finish(m,back);
    if(settled)wheels.set(key,m);
    return m;
  }
  function signal(s,back) {
    const key=Number(back)*16+s.west*4+s.east;
    const settled=Number.isInteger(s.west)&&Number.isInteger(s.east);
    if(settled&&signals.has(key))return signals.get(key);
    const m=new Mesh();
    IP.silverwork.signal(m,s.west,s.east);
    finish(m,back);
    if(settled)signals.set(key,m);
    return m;
  }
  function spectacles(m,s) {
    const lift=.036*Math.abs(Math.sin(s.stride)*s.walk);
    m.at(s.x,1.636+lift,s.z,1,s.yaw,()=>{
      const wire='d6a959';
      for(const side of [-1,1]) {
        const x=side*.056;
        m.ball(side*.127,-.016,.031,.023,.042,.024,'a56949',M.matte,6,4);
        m.tube([x,.008,.14],[x,.008,.153],.043,.042,'294143',M.matte,14,false);
        m.ring(x,.008,.153,.045,.006,.015,wire,M.brass,0,IP.TAU,16);
        m.face([[x-.04,.008,.154],[x-.025,.037,.154],[x+.017,.044,.154],[x+.041,.009,.154]],
          '609da3',M.line,[0,0,1]);
        m.face([[x-.04,.008,.154],[x+.041,.009,.154],[x+.024,-.024,.154],[x-.022,-.025,.154]],
          '203637',M.matte,[0,0,1]);
        m.tube([x+side*.04,.008,.15],[side*.129,.007,.021],.006,.005,wire,M.brass,5);
        m.tube([x-.018,.015,.157],[x-.008,.03,.157],.004,.003,'ffe6ab',M.light,4,false);
      }
      m.tube([-.015,.008,.154],[.015,.008,.154],.005,.005,wire,M.brass,5);
      m.face([[-.021,-.039,.146],[.002,.007,.154],[.007,-.032,.18]],'bb7956',M.matte);
      m.face([[.007,-.032,.18],[.002,.007,.154],[.022,-.039,.146]],'98583e',M.matte);
      m.tube([-.025,-.068,.139],[.027,-.068,.139],.004,.003,'6b3726',M.matte,5);
      m.tube([.19,-.216,.123],[-.208,-.562,.197],.019,.021,'b3783b',M.brass,5);
      m.face([[.139,-.143,.102],[.207,-.166,.102],[.178,-.356,.165],[.086,-.304,.193]],
        kit.vermilion,M.paint,[0,.18,.98]);
    });
  }
  function castShadow(m,s,back,amount) {
    const wing=back?-1:1, z=Math.abs(s.z);
    // Both shadows point toward the glass. Their bearings stay fixed under
    // the sun even as the surveyor turns around on the spot.
    const ground=(x,h,d)=>[s.x+x+h*.66,.019,wing*IP.clamp(-z+h*.38+d,-11.99,-.01)];
    const stroke=(a,b,w,v)=>{
      const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;
      const p=([x,y,z],r)=>[x+r*dz/len,y,z-r*dx/len];
      m.face([p(a,w),p(a,-w),p(b,-v),p(b,v)],'2a2520',M.shade,[0,1,0],.37*amount);
    };
    const step=Math.sin(s.stride)*s.walk;
    for(const side of [-1,1]){
      const dx=side*(.14*Math.cos(s.yaw)+step*.31*Math.sin(s.yaw));
      const dz=drive(s)*side*(.14*Math.sin(s.yaw)-step*.31*Math.cos(s.yaw));
      stroke(ground(dx,0,dz),ground(side*.11,.79,0),.066,.093);
    }
    stroke(ground(0,.71,0),ground(0,1.49,0),.238,.28);
    stroke(ground(0,1.46,0),ground(0,1.86,0),.134,.115);
  }
  // Measured along the straight row of four cells, the silver is zero.
  // These offsets come from the actual sills, so a body can straddle two
  // thresholds while remaining perfectly registered to the camera.
  function offset(id) {
    const g=IP.world.gates;
    if(id==='A')return g.H0.z-g.A1.z;
    if(id==='B')return g.I1.z-g.B0.z;
    return 0;
  }
  function reflection(m,id,s) {
    if(!s.silver||!'AHIB'.includes(s.room))return;
    const d=Math.abs(s.z+offset(s.room));
    if(isHere(s)&&(id==='H'||id==='I')&&d>.83)castShadow(m,s,id==='I',IP.clamp((d-.83)*3,0,1));
    if('AH'.includes(id)==='AH'.includes(s.room)||d<=.22)return;
    const relief=id==='I'&&!solved(s)&&d>11.48;
    if((id==='A'||id==='B')?d<11.53:!relief&&d>12.47)return;
    const pose={...s,z:s.z+offset(s.room)+offset(id)};
    const begin=m.data.length;
    kit.walker(m,pose.x,0,pose.z,pose.yaw,1,pose.stride,pose.walk,false);
    spectacles(m,pose);
    reverse(m.data,begin);
    if(relief) {
      // When the far door is shut the visitor first appears as moving gold
      // leaf on its face. Compress only the depth beyond the shutter. Scale
      // each vertex on its own sightline so the relief can step free without
      // changing apparent size as the visitor enters the loggia.
      const leaf=IP.clamp((d-11.48)/.54,0,1);
      for(let i=begin;i<m.data.length;i+=13) {
        const z=m.data[i+2];
        if(z>11.48) {
          const flat=11.48+.38*(1-Math.exp((11.48-z)/.38));
          const ratio=(flat+d)/(z+d);
          m.data[i]=pose.x+(m.data[i]-pose.x)*ratio;
          m.data[i+1]=1.62+(m.data[i+1]-1.62)*ratio;
          m.data[i+2]=flat;
        }
        m.data[i+6]=IP.mix(m.data[i+6],1,leaf);
        m.data[i+7]=IP.mix(m.data[i+7],.78,leaf);
        m.data[i+8]=IP.mix(m.data[i+8],.40,leaf);
        if(leaf===1)m.data[i+11]=M.light;
      }
      return;
    }
    // Fold the reflected visitor into a thin silver line as the two observers
    // coincide. At the plane no surface is left to block either eye.
    const blend=IP.clamp((d-.22)/1.50,0,1);
    const width=blend*blend*(3-2*blend);
    const gold=IP.clamp((.69-width)*1.64,0,1);
    if(width<1)for(let i=begin;i<m.data.length;i+=13) {
      m.data[i]=s.x+(m.data[i]-s.x)*width;
      m.data[i+2]=-s.z+(m.data[i+2]+s.z)*width;
      if(gold>0) {
        m.data[i+6]=IP.mix(m.data[i+6],1,gold);
        m.data[i+7]=IP.mix(m.data[i+7],.91,gold);
        m.data[i+8]=IP.mix(m.data[i+8],.67,gold);
        if(gold===1)m.data[i+11]=M.light;
      }
    }
  }
  function populate(list,id,s) {
    const back=id==='I',hands=s.hands||s;
    list.push([horizon(hands,back),null,false,true],
      [wheel(-1,hands.west,back),null,!Number.isInteger(hands.west)],
      [wheel(1,hands.east,back),null,!Number.isInteger(hands.east)],
      [signal(hands,back),null,!!s.hands]);
  }
  function goal(s) {
    if(solved(s))return s.room==='H'?'The far door is open.':s.notes.includes('H')?'Walk out through the reflection.':'Look up. The door is open.';
    if(s.room==='H')return s.west===0?'Walk through the silver.':'Turn the west sun to noon.';
    return s.west===0?'Turn the east sun to noon.':'The west crank is on the other side.';
  }
  function hint(s) {
    if(solved(s))return 'Look up inside the reflection, between the two dials. Then walk back across the silver to see where the sea went. The red door on the reflection side leads to Little House. The first door leads back to Echo Court.';
    return 'Touch a dial or stand near it and press Space. On the first side, turn the west sun to the top. Both suns will move. Walk through the glass. The east sun on that side moves alone. You can also use the plan from anywhere in the room.';
  }
  IP.silver={index,playArea,isHere,drive,target,withinReach,reading,solid,populate,reflection,highWater,solved,change,goal,hint,plan:IP.silverPlan};
})();

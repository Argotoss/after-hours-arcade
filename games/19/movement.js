(() => {
  'use strict';
  const {stair,atelier,world,clamp,signed,lateral,through,TAU}=IP;
  const {PI,hypot,sin,cos,abs}=Math;
  const size=s=>s.room==='F'?atelier.scale:1;
  const canFold=s=>s.looped||s.visited.includes('B')||s.ended;
  const defaults=()=>({...IP.silver.index,room:'A',x:0,y:0,z:-2.6,yaw:0,pitch:.10,stride:0,walk:0,steps:0,
    looped:false,unfold:false,detour:false,deck:0,risen:false,down:false,studied:false,model:0,orbit:1,notes:'',crown:true,entered:false,ended:false,
    visited:'A',distance:0,turns:0});
  function camera(s,still=false) {
    const k=size(s);
    const bob=still?0:s.walk*.022*Math.sin(s.stride*2);
    return {room:s.room,pos:[s.x,s.y+(1.62+bob)*k,s.z],yaw:s.yaw,pitch:s.pitch,scale:k};
  }
  // Body bounds include a small clearance from the two jambs. Doorways are
  // separate walkable strips so an approach at any speed can cross the plane.
  function inside(s,X,Z) {
    const tiny=s.room==='F';
    const x=tiny?X/atelier.scale:X,z=tiny?(Z-atelier.origin)/atelier.scale:Z;
    const ax=abs(x),az=abs(z);
    switch(s.room) {
      case 'A':case 'F':return ax<3.64&&az<4.4&&!(x< -3.2&&z>2.31);
      case 'B':return ax<7.55&&z> -6.56&&z<9.57&&!(ax<2.58&&z>2.76&&z<7.24);
      case 'C':return ax<2.68&&az<14.62;
      case 'D':return Math.max(ax,az)<7.96&&Math.max(ax,az)>4.47&&
        !(ax>7.06&&az>7.06&&(x>0||z>0));
      case 'E':return ax<8.51&&z> -9.27&&z<10.36&&hypot(x,z-atelier.pivot)>2.64&&
        !(abs(ax-5.8)<1.52&&z>9.6);
      case 'H':case 'I':return IP.silver.playArea(s,x,z);
      case 'G':return ax<2.02&&az<9.62;
      default:return false;
    }
  }
  function permitted(s,x,z) {
    if(inside(s,x,z))return true;
    const p=[x,s.y,z],k=size(s);
    for(const [a,b] of world.links(s,camera(s,true))) {
      const dist=signed(a,p);
      if(b&&dist> -1.02*k&&dist<=.00001&&abs(lateral(a,p))<a.w*.5-.19*k)return true;
    }
    return false;
  }
  function attempt(s,x,z,emit) {
    const p=[x,s.y,z];
    if(!inside(s,x,z)) {
      let valid=false;
      for(const [a,b] of world.links(s,camera(s,true))) {
        if(!b||abs(lateral(a,p))>=a.w/2-.19*size(s))continue;
        const old=signed(a,[s.x,s.y,s.z]),next=signed(a,p);
        if(next>=0&&old<=.000001&&old>-.2*size(s)) {
          const v=through({pos:p,yaw:s.yaw,pitch:s.pitch,scale:size(s)},a,b);
          // Keep the eye on the interior side, including an exact-plane step.
          s.room=b.room; s.x=v.pos[0]-b.n[0]*.00001*v.scale;s.z=v.pos[2]-b.n[2]*.00001*v.scale;
          s.y=b.y; s.yaw=v.yaw%TAU;
          if(!s.visited.includes(s.room))s.visited+=s.room;
          if(a.room==='A'&&b.room==='A')s.looped=true;
          if(b.room==='F')s.entered=true;
          const ending=a.id==='F1'&&b.id==='A0'&&!s.ended;
          if(ending)s.ended=true;
          emit('door',a,b);
          if(ending)emit('end');
          return true;
        }
        if(next<0&&next> -1.02*size(s))valid=true;
      }
      if(!valid)return false;
    }
    s.x=x; s.z=z;
    if(s.room==='D') {
      s.y=stair.elevation(x,z,s.y);s.deck=world.deck(s.y);
      if(!s.risen&&abs(s.y)>=stair.lap-.001) {
        s.risen=true;s.down=s.y<0;emit('rise');
      }
    } else if(s.room==='E'&&!s.studied&&hypot(x,z-atelier.pivot)<3.94) {
      s.studied=true; emit('study');
    }
    return true;
  }
  // Move in observer metres. Smaller steps make even a long keyboard frame
  // behave like a smooth walk and preserve heading through a right-angle link.
  function move(s,side,forward,emit=()=>{}) {
    const len=hypot(side,forward);
    const n=Math.ceil(len/.055);
    let distance=0;
    for(let i=0;i<n;i++) {
      const k=size(s)/n;
      const dx=(side*cos(s.yaw)+forward*sin(s.yaw))*k;
      const dz=(forward*cos(s.yaw)-side*sin(s.yaw))*k;
      let d=0;
      if(attempt(s,s.x+dx,s.z+dz,emit))d=len/n;
      else {
        const original=s.room,unit=size(s);
        if(abs(dx)>1e-8&&attempt(s,s.x+dx,s.z,emit))d+=abs(dx)/unit;
        if(s.room===original&&abs(dz)>1e-8&&attempt(s,s.x,s.z+dz,emit))d+=abs(dz)/unit;
      }
      distance+=d;
    }
    s.distance+=distance;s.stride+=distance*PI/.88;
    if(Math.floor(s.distance/.88)>s.steps){s.steps=Math.floor(s.distance/.88);emit('step');}
    return distance;
  }
  function home(s) {
    let pose;
    switch(s.room) {
      case 'A':pose=[0,0,-2.6,0,.1];break;
      case 'B':pose=[0,0,-5.7,0,.09];break;
      case 'C':pose=[0,0,-13.6,0,.18];break;
      case 'D':s.deck=s.risen?(s.down?-1:1):0;pose=[-6.2,s.deck*stair.lap,-6.2,s.down?PI:s.risen?-PI/2:0,.08];break;
      case 'E':pose=[0,0,-7.3,0,.14];break;
      case 'F':pose=[0,atelier.table,atelier.origin-2.6*atelier.scale,0,.18];break;
      case 'H':pose=[0,0,-9.6,0,.1];break;
      case 'I':pose=[0,0,9.6,PI,.1];break;
      case 'G':pose=[0,0,-8.6,0,.1];break;
    }
    [s.x,s.y,s.z,s.yaw,s.pitch]=pose;s.walk=0;
  }
  function change(s,action) {
    if(IP.silver.isHere(s)){if(!IP.silver.change(s,action))return false;}
    else if(s.room==='A'&&s.ended&&action==='sky')s.crown=!s.crown;
    else if(s.room==='A'&&(['loop','silver'].includes(action)||canFold(s)&&['open','annex'].includes(action))) {
      s.unfold=action!=='loop';s.detour=action==='annex';s.silver=action==='silver';
      // A shutter should never close on top of the visitor.
      if(!permitted(s,s.x,s.z))s.z=clamp(s.z,-4.32,4.32);
    } else if(s.room==='E'&&s.studied&&['left','right','sun-left','sun-right'].includes(action)) {
      const field=action.startsWith('sun-')?'orbit':'model';
      s[field]=(s[field]+(action.endsWith('right')?1:3))%4;
      if(!permitted(s,s.x,s.z))s.x=clamp(s.x,-8.4,8.4);
    } else return false;
    s.turns++;return true;
  }
  function restore(raw) {
    const v=defaults();
    if(!raw||typeof raw!=='object')return null;
    // The original single-wheel model opened at bearing one. Keep that
    // doorway open for a returning visitor, including a save on the table.
    raw={down:false,orbit:raw.model===1?0:1,notes:'',crown:true,...IP.silver.index,...raw};
    for(const key of Object.keys(v)) {
      if(typeof raw[key]!==typeof v[key])return null;
      if(typeof v[key]==='number'&&(!Number.isFinite(raw[key])||abs(raw[key])>1e8))return null;
      v[key]=raw[key];
    }
    if(!Object.hasOwn(world.rooms,v.room)||!Number.isInteger(v.model)||v.model<0||v.model>3||
      !Number.isInteger(v.deck)||!/^([A-I]){1,9}$/.test(v.visited)||!v.visited.includes(v.room))return null;
    if(![v.west,v.east].every(i=>Number.isInteger(i)&&i>=0&&i<4))return null;
    if(IP.silver.isHere(v)){v.silver=true;v.unfold=true;v.detour=false;}
    if(!Number.isInteger(v.orbit)||v.orbit<0||v.orbit>3||!/^[A-H]{0,8}$/.test(v.notes))return null;
    if(v.room==='F'&&!atelier.aligned(v)||v.down&&!v.risen)return null;
    v.pitch=clamp(v.pitch,-1.45,1.45);v.walk=0;v.yaw%=TAU;
    if(!permitted(v,v.x,v.z))home(v);
    if(v.room==='D'){v.y=stair.elevation(v.x,v.z,v.y);v.deck=world.deck(v.y);}
    else v.y=v.room==='F'?atelier.table:0;
    return v;
  }
  IP.game={defaults,camera,move,home,change,restore,inside,permitted,size,canFold};
})();

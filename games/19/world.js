(() => {
  'use strict';
  const {Mesh,M,gate,kit,rgb,stair,atelier}=IP;
  const PI=Math.PI, gates={}, rooms={};
  function door(id,x,y,z,theta=0,w=3,h=3.86) {
    return gates[id]=gate(id,id[0],x,y,z,theta,w,h);
  }
  function create(id,entry,exit,build,options={}) {
    const mesh=new Mesh();
    if(build)build(mesh,entry,exit);
    rooms[id]={id,entry,exit,sky:rgb('328ea9'),fog:rgb('efe2ca'),sun:[-.83,.88,-.54],haze:.012,
      center:[0,2,0],span:32,tint:[1,1,1],solid:[mesh.finish()],...options};
  }
  create('A',door('A0',0,0,-4.8,PI),door('A1',0,0,4.8),IP.buildCourt,{span:27,center:[0,2,3],resolution:1536});
  create('B',door('B0',0,0,-7,PI),door('B1',0,0,3,0,2.2,2.83),IP.buildHouse,{center:[0,2,1],span:32});
  create('C',door('C0',0,0,-15,PI,2.2,2.83),door('C1',0,0,15),IP.buildNave,
    {sun:[-.84,1.08,-.42],span:47,center:[0,7,0],resolution:1536,haze:.008,fog:rgb('e8d2af')});
  create('D',door('D0',-6.2,0,-8.3,PI),door('D1',-8.3,0,-6.2,-PI/2),stair.buildStair,
    {span:35,center:[0,4,0],sky:rgb('548fa3'),sun:[.56,1,-.28],haze:.018});
  create('E',door('E0',0,0,-10,PI),door('E1',9,0,-2.61,PI/2),atelier.atelier,
    {span:37,center:[0,4,0],resolution:1536,sun:[-.43,1,-.61],haze:.008});
  gates.E2=atelier.west;gates.F0=atelier.littleIn;gates.F1=atelier.littleOut;
  rooms.F={...rooms.E,id:'F',entry:gates.F0,exit:gates.F1};
  create('G',door('G0',0,0,-10,PI),door('G1',0,0,10),IP.buildInversion,{span:38,center:[0,3,0]});
  for(const back of [false,true]) {
    const id=back?'I':'H';
    const a=back?door('I0',0,0,0,PI,6.4,6.4):door('H0',0,0,-12,PI);
    const b=back?door('I1',0,0,12):door('H1',0,0,0,0,6.4,6.4);
    create(id,a,b,null,{center:[0,3,back?6:-6],span:32,depthSign:back?-1:1,
      sun:[-.66,1,back ? .38 : -.38],sky:rgb('328ea9'),fog:rgb('f0dfc2'),haze:.009});
    // The branch is optional. Build the stonework only on the first sightline
    // through its door. All frame marks already occur in the starting court.
    Object.defineProperty(rooms[id],'solid',{get:()=>IP.silver.solid(back)});
  }
  const models=[0,1,2,3].map(quarter=>atelier.model((quarter-1)*PI/2));
  const arms=[0,1,2,3].map(quarter=>atelier.arm(quarter*PI/2));
  const shaft=stair.shaft();
  const berths=[];
  function berth(id,s) {
    const key=id==='A'?4:s.model;
    if(!berths[key]) {
      const m=new Mesh();
      if(id==='A')IP.tideline.mooring(m);
      else m.at(0,0,atelier.pivot,1,(s.model-1)*PI/2,()=>atelier.onTable(m,IP.tideline.mooring));
      berths[key]=m.finish();
    }
    return berths[key];
  }
  let ceiling;
  const deck=y=>Math.round(y/stair.lap);
  function lift(g,k) {
    return k?gate(g.id,g.room,g.x,k*stair.lap,g.z,g.theta,g.w,g.h):g;
  }
  function links(s,cam) {
    const id=cam.room, r=rooms[id];
    const k=s.deck;
    const floor=g=>g&&g.room==='D'?lift(g,k):g;
    const a=!!s.unfold,b=atelier.aligned(s), detour=!!s.detour,noon=IP.silver.solved(s);
    const pairs={
      A:a?[b?'F1':null,s.silver?'H0':detour?'G0':'B0']:['A1','A0'],
      B:[s.silver?(noon?'I1':null):detour?'G1':'A1','C0'],C:['B1',s.down?'D1':'D0'],
      D:s.down?['E0','C1']:['C1',s.risen?'E0':null],E:[s.down?'D0':'D1',b?'F0':s.model===1?'E2':null],
      F:['E1','A0'],G:['A1','B0'],H:['A1','I0'],I:['H1',noon?'B0':null]
    }[id];
    const result=[[floor(r.entry),floor(gates[pairs[0]])],[floor(r.exit),floor(gates[pairs[1]])]];
    if(id==='E')result.push([gates.E2,s.model===1&&!b?gates.E1:null]);
    return result;
  }
  function sights(s,cam) {
    const list=links(s,cam);
    // The full-size atelier and the court on the table share a world. Their
    // apertures remain live from either observer's side of the glass.
    if(atelier.aligned(s)) {
      if(cam.room==='E')list.push([gates.F1,gates.A0],[gates.F0,gates.E1]);
      if(cam.room==='F')list.push([gates.E1,gates.F0],[gates.E0,lift(s.down?gates.D0:gates.D1,s.deck)]);
    }
    return list;
  }
  function drawList(room,cam,s,depth,t) {
    const id=room.id,list=[];
    const dyn=new Mesh();
    if(id==='D') {
      const current=s.deck;
      list.push([shaft,[0,stair.lap*2*Math.round(current/2),0],false,true]);
      for(let j=current-2;j<=current+2;j++) {
        const h=j*stair.lap;
        list.push([room.solid[0],[0,h,0],false,j!==0]);
        if(j!==current) {
          kit.shutter(dyn,lift(room.entry,j));
          kit.shutter(dyn,lift(room.exit,j));
        }
      }
      if(s.room==='D') {
        for(const i of [-2,-1,1,2]) kit.walker(dyn,s.x,s.y+stair.lap*i,s.z,s.yaw,1,s.stride,s.walk);
      }
    } else for(const m of room.solid)list.push([m]);
    if(id==='H'||id==='I')IP.silver.populate(list,id,s);
    if(s.silver&&'AHIB'.includes(id))IP.silver.reflection(dyn,id,s);
    if('AEF'.includes(id)&&s.notes.includes('H'))list.push([berth(id,s)]);
    if(id==='E'||id==='F') {
      list.push([models[s.model]],[arms[s.orbit]]);
      if(id==='F')kit.shutter(dyn,gates.E2);
      if(id==='E'&&s.model===1) {
        // A matched miniature door is visible from outside the display as well.
        kit.birds(dyn,0,7.8,14,1,t,5);
      }
    }
    for(const [g,d] of links(s,cam))if(!d)kit.shutter(dyn,g);
    if(id==='A'){
      kit.birds(dyn,4.75,6.42,11.4,.77,t);
      if(s.crown&&(s.ended||atelier.aligned(s))&&IP.underside){
        ceiling=ceiling||IP.underside.hanging();
        list.push([ceiling,null,false,true]);
        if(s.room==='A')list.push([IP.underside.witness(s),null,true,true]);
        if(s.room==='F'){
          const next=IP.through({pos:[s.x,s.y,s.z],yaw:s.yaw,pitch:s.pitch,scale:atelier.scale},gates.F1,gates.A0);
          list.push([IP.underside.witness({...s,x:next.pos[0],z:next.pos[2],yaw:next.yaw}),null,true,true]);
        }
      }
    }
    if(id==='B')kit.birds(dyn,-3.12,6.14,15.2,1.12,t);
    const same=s.room===id||('EF'.includes(s.room)&&'EF'.includes(id));
    const k=s.room==='F'?atelier.scale:1;
    const visitor=(x,z)=>{if(Math.hypot(x-cam.pos[0],z-cam.pos[2])>.44*k)kit.walker(dyn,x,s.y,z,s.yaw,k,s.stride,s.walk);};
    if(same&&depth>0)visitor(s.x,s.z);
    // The visitor straddles the cut just as the observer crosses it. Render
    // the opposite half on the adjoining sheet so no limb vanishes mid-step.
    if(id==='A'&&s.room==='A'&&!s.unfold&&Math.abs(s.z)>4.28&&Math.abs(s.x)<1.55)
      visitor(s.x,s.z-9.6*Math.sign(s.z));
    list.push([dyn.finish(),null,true]);
    return list;
  }
  IP.world={rooms,gates,links,sights,drawList,deck};
})();

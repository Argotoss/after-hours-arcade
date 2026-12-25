'use strict';

const $ = id => document.getElementById(id);
const rooms = [
  {
    name: 'The Cistern',
    lesson: 'Turn the brass rings to guide the water back to the fall.',
    path: [[3,3],[3,0],[5.65,0],[5.65,-3.15],[0,-3.15],[0,0]],
    falls: [0], start: 1, rings: [[2,3],[3,1],[4,2]],
    monument: { p:[-1.42,-3.65], height:1.55 },
    trees: [[[-1.42,-1.69],-.48,1.7], [[4.29,-4.24],-.09,1.54], [[5.09,-4.24],-.11,1.13]],
    islets: [[[6.92,-1.38],-1.42]]
  },
  {
    name: 'The Arcade',
    lesson: 'Follow the cascade through the long arcade and back up.',
    path: [[2.4,2.4*Math.sqrt(3)],[5.5,2.4*Math.sqrt(3)],[5.5,-.7],[3.3,-.7],[3.3,-3.65],[0,-3.65],[0,0]],
    falls:[0], start:1, rings:[[1,2],[2,3],[3,1],[5,3]],
    monument: { p:[-1.36,-4.31], height:1.46, side:1 },
    trees: [[[-1.38,-1.52],-.32,1.88],[[1.32,-4.72],-.15,1.21], [[7.31,1.73],-.59,1.5]],
    islets: [[[.93,2.81],-1.72]], feature: 1
  },
  {
    name: 'The Twins',
    lesson: 'Rings with red studs turn together in opposite directions.',
    path: [[4,4/Math.sqrt(3)],[4,-.4],[6.4,-.4],[6.4,-3],[3.2,-3],[3.2,-5.7],[0,-5.7],[0,0]],
    falls:[0], start:1, rings:[[1,2],[2,3,5],[3,1],[4,2],[5,1,2],[6,3]],
    monument: { p:[-1.46,-5.82], height:1.42 },
    trees: [[[-1.5,-3.22],-.31,1.59],[[-1.48,-2.36],-.48,1.27],[[2.1,-6.8],-.16,1.24]],
    islets: [[[6.32,1.02],-1.38]], feature:2
  },
  {
    name: 'Two Falls',
    lesson: 'Join both falls in one continuous stream. Look for the paired rings.',
    path:[[2.7,2.7],[5.6,2.7],[5.6,.1],[7.95,2.45],[7.95,-2.74],[4.65,-2.74],[4.65,-5.1],[0,-5.1],[0,0]],
    falls:[0,3], start:2, rings:[[1,1],[4,2,7],[5,1],[6,3],[7,2,4]],
    monument: { p:[-1.29,-5.68], height:1.65, side:1 },
    trees: [[[-1.5,-2.41],-.48,1.65],[[3.36,-6.31],-.27,1.75],[[9.25,-.9],-.55,1.43]],
    islets: [[[.98,2.58],-1.95]], feature:1
  }
];
rooms.forEach((room,i)=>room.variant=i);
const angles=[30,45,60];
// The apparent vertical seam is the puzzle. Changing the azimuth can only
// close the loop if every lip sits above its own receiving bowl on screen.
function alignedAt(room,angle) {
  const rad=angle*Math.PI/180;
  return room.falls.every(i=>{
    const lip=room.path[mod(i-1,room.path.length)],pool=room.path[i];
    const [dx,dy]=rotate(sub(pool,lip),rad);
    return Math.abs(dx)<.16&&dy*PITCH>.65;
  });
}
const roman=['I','II','III','IV'];
const scene=new Garden();
const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
const cache=rooms.map(()=>null);
const completed=new Set();
let current=0,state,time=0,frame=0,last=0;
const guide=$('guide');
const paused=()=>document.hidden||guide.open;
const easing=x=>x*x*(3-2*x);

// Audio is created only from the sound button or its keyboard shortcut.
let audio=null,mixBus,enabled=false;
function bell(note,duration=.82,delay=0) {
  if(!enabled||paused()) return;
  const now=audio.currentTime+delay;
  for(const [factor,gain] of [[1,.13],[2.003,.022]]) {
    const tone=audio.createOscillator(), envelope=audio.createGain();
    tone.frequency.value=note*factor;
    envelope.gain.setValueAtTime(.0001,now);
    envelope.gain.exponentialRampToValueAtTime(gain,now+.03);
    envelope.gain.exponentialRampToValueAtTime(.0001,now+duration);
    tone.connect(envelope);envelope.connect(mixBus);
    tone.start(now);tone.stop(now+duration+.01);
  }
}
function toggleSound() {
  try {
    if(!audio) {
      audio=new (window.AudioContext||window.webkitAudioContext)();
      mixBus=audio.createGain();
      mixBus.gain.value=.44;
      mixBus.connect(audio.destination);
      const n=audio.sampleRate*3;
      const buffer=audio.createBuffer(1,n,audio.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<n;i++) data[i]=(Math.random()-.5)*.24;
      const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
      source.buffer=buffer; source.loop=true;
      filter.type='lowpass';filter.frequency.value=835;
      source.connect(filter);filter.connect(mixBus);source.start();
    }
    enabled=!enabled;
    $('sound').setAttribute('aria-pressed',String(enabled));
    if(enabled) {audio.resume(); bell(440);}
    else audio.suspend();
  } catch {
    enabled=false;
    $('sound').disabled=true;
    $('feedback').textContent='Sound is unavailable in this browser.';
  }
}

// Route distances are measured along the actual channel, including the second
// vertical drop. A disconnected turn arrests the advancing water at its rim.
function buildRoute(room) {
  const {path,falls}=room;
  let length=0;
  const pieces=[];
  const append=(kind,points,to,drop=0)=>{
    let distance=drop;
    for(let j=1;j<points.length;j++) distance+=dist(points[j-1],points[j]);
    pieces.push({kind,points,to,start:length,length:distance});
    length+=distance;
  };
  for(let i=1;i<path.length;i++) {
    const a=path[i-1],b=path[i];
    if(falls.includes(i)) {
      append('fall',[],i,dist(a,b)*PITCH);
      continue;
    }
    const ends=i===path.length-1||falls.includes(i+1);
    const v=unit(a,b);
    append('edge',[add(a,v,falls.includes(i-1)?.26:.612),add(b,v,ends?-.16:-.612)],i);
    if(ends) continue;
    const out=unit(b,path[i+1]);
    const pts=[add(b,v,-.618)];
    const pre=add(b,v,-.32),post=add(b,out,.32);
    for(let k=0;k<=12;k++) {
      const t=k/12;
      pts.push(along(along(pre,b,t),along(b,post,t),t));
    }
    pts.push(add(b,out,.618));
    append(room.rings.some(r=>r[0]===i)?'ring':'corner',pts,i);
  }
  return {route:pieces,length};
}
function numbered(i) { return String(i+1).padStart(2,'0'); }
function createRoom(which) {
  const room=rooms[which],{path,falls}=room;
  const {route,length}=buildRoute(room);
  const rings=new Map();
  room.rings.forEach(([index,turns,link],i)=>{
    const el=document.createElement('button');
    el.className='pivot';
    el.type='button';
    const inVec=unit(path[index],path[index-1]),out=unit(path[index],path[index+1]);
    const ring={index,turns,angle:turns,link,el,id:i+1,piece:route.find(p=>p.kind==='ring'&&p.to===index),indicator:unit(add(inVec,out),[0,0])};
    rings.set(index,ring);
    el.addEventListener('click',e=>turn(index,e.shiftKey?-1:1));
    el.addEventListener('contextmenu',e=>{ e.preventDefault();turn(index,-1); });
    el.addEventListener('pointerenter',e=>{ring.hover=e.pointerType==='mouse'; render();});
    el.addEventListener('pointerleave',()=>{ring.hover=false;render();});
    el.addEventListener('focus',()=>render());
    el.addEventListener('blur',()=>render());
  });
  return {room,rings,route,length,spouts:falls.map(i=>mod(i-1,path.length)),
    view:room.start,yaw:angles[room.start],won:false,aligned:false,water:0,next:null,rotating:null};
}
function updateLabels(announce) {
  const {room,view,won,rings,aligned,next}=state;
  const all=completed.size===rooms.length;
  document.querySelector('main').classList.toggle('won',won);
  $('number').textContent=won?(all?'Garden complete':'Circuit complete'):'Room '+numbered(current)+' / 04';
  $('roomName').textContent=room.name;
  let text=room.lesson;
  if(!aligned) text='Change perspective to line up the falling water with the pool below.';
  if(won) text=all?'All four streams now flow in perpetual motion.':'The water has found its way back to the top.';
  $('instruction').textContent=text;
  $('continue').hidden=!won;
  $('continue').textContent=all?'Begin again':'Next room';
  [...$('rooms').children].forEach((el,i)=>{
    el.classList.toggle('complete',completed.has(i));
    el.setAttribute('aria-current',String(i===current));
    el.setAttribute('aria-label','Room '+(i+1)+', '+rooms[i].name+(completed.has(i)?', complete':''));
  });
  [...$('marks').children].forEach((el,i)=>{
    el.setAttribute('aria-pressed',String(view===i));
  });
  for(const r of rings.values()) {
    const linked=r.link?', paired with ring '+rings.get(r.link).id:'';
    const position=r.turns===0?'joined':r.index===next?'water stops here':'open';
    r.el.setAttribute('aria-label','Turn ring '+r.id+', '+position+linked);
    r.el.title='Turn ring '+r.id+(r.link?' · paired with '+rings.get(r.link).id:'');
  }
  if(announce) {
    const status=aligned?(next!==null?' Water reaches ring '+rings.get(next).id+'.':' The channel is open.'):
      ' Try the '+(view>angles.findIndex(angle=>alignedAt(room,angle))?'left':'right')+' arrow.';
    $('feedback').textContent=room.name+'. '+text+(won?'':status);
  }
}
function evaluate(announce=false) {
  const s=state;
  s.aligned=!s.rotating&&!s.dragging&&alignedAt(s.room,s.yaw);
  s.next=null;
  s.blind=null;
  s.target=s.aligned?s.length:0;
  if(s.aligned) {
    for(const ring of s.rings.values()) {
      if(ring.turns!==0||ring.motion) {
        s.next=ring.index;
        const piece=ring.piece;
        s.target=piece.start;
        if(!ring.motion) {
          const p=s.room.path[ring.index];
          const reversed=piece.points.map(q=>add(p,rotate(sub(q,p),ring.turns*TAU/4))).reverse();
          if(dist(reversed[0],piece.points[0])<.01) {
            // The inlet is open, but the other arm ends against the stone.
            s.target+=piece.length;
            s.blind={piece,points:reversed,start:piece.start};
          }
        }
        break;
      }
    }
  }
  s.water=Math.min(s.water,s.target);
  if(!s.aligned||s.next!==null) s.won=false;
  updateLabels(announce);
}
function finish() {
  state.won=true;
  completed.add(current);
  updateLabels(true);
  [293.66,369.99,440,587.33].forEach((note,i)=>bell(note,2.4,i*.175));
}
function loadRoom(which,restart=false) {
  const old=state;
  if(old) {
    old.rotating=null;old.dragging=false;old.yaw=angles[old.view];
    for(const ring of old.rings.values()) {
      ring.motion=null; ring.angle=ring.turns;
      ring.hover=false;
    }
  }
  current=which;
  if(!cache[which]||restart) cache[which]=createRoom(which);
  state=cache[which];
  $('turns').replaceChildren(...Array.from(state.rings.values(),r=>r.el));
  evaluate(true);
  state.water=state.target;
  if(state.water===state.length&&!state.won) finish();
  scene.drawStructure(state);
  render();
}
function turn(index,dir=1) {
  if(paused()||state.rotating||state.dragging) return;
  const ring=state.rings.get(index);
  if(!ring) return;
  const shift=(r,d)=>{
    const end=r.motion?r.motion.to+d:r.angle+d;
    r.turns=mod(r.turns+d,4);
    if(noMotion.matches) { r.angle=r.turns; r.motion=null; }
    else r.motion={from:r.angle,to:end,at:time};
  };
  shift(ring,dir);
  if(ring.link) shift(state.rings.get(ring.link),-dir);
  evaluate(noMotion.matches);
  bell([293.66,329.63,369.99,440,493.88,587.33][ring.id-1],.72);
  render();
}
function setView(i) {
  if(paused()) return;
  const v=mod(i,angles.length);
  if(state.view===v&&!state.dragging) return;
  state.dragging=false;
  state.view=v;
  if(noMotion.matches) {state.yaw=angles[v];state.rotating=null;}
  else state.rotating={from:state.yaw,to:angles[v],at:time,duration:.64*clamp(Math.abs(state.yaw-angles[v])/15,.24,1.1)};
  evaluate(noMotion.matches);
  scene.drawStructure(state);render();
  bell(220,1.1);
}
function render() {
  if(!state||paused()) return;
  if(noMotion.matches) {
    state.water=state.target;
    if(state.water===state.length&&!state.won) finish();
  }
  scene.animate(state,noMotion.matches?1.32:time);
}
function advance(dt) {
  time+=dt;
  let settled=false;
  if(state.dragging&&state.dragYaw!==state.yaw) { state.yaw=state.dragYaw;scene.drawStructure(state); }
  if(state.rotating) {
    const {at,from,to}=state.rotating;
    const fraction=clamp((time-at)/state.rotating.duration);
    state.yaw=mix(from,to,easing(fraction));
    if(fraction===1) {state.rotating=null;settled=true;}
    scene.drawStructure(state);
  }
  for(const ring of state.rings.values()) {
    if(!ring.motion) continue;
    const {from,to,at}=ring.motion;
    const amount=clamp((time-at)/.31);
    ring.angle=mix(from,to,easing(amount));
    if(amount===1) {ring.motion=null;ring.angle=ring.turns;settled=true;}
  }
  if(settled) evaluate(true);
  state.water=Math.min(state.target,state.water+dt*4.4);
  if(state.water===state.length&&!state.won) finish();
}
function tick(now) {
  frame=0;
  if(paused()||noMotion.matches) return;
  if(!last||now-last>=1000/32) {
    const dt=last?Math.min((now-last)/1000,.09):0;
    last=now;advance(dt);render();
  }
  frame=requestAnimationFrame(tick);
}
function resume() {
  cancelAnimationFrame(frame);frame=0;
  last=0;
  if(paused()) { if(enabled) audio.suspend(); return; }
  if(enabled) audio.resume();
  if(noMotion.matches) {
    state.yaw=angles[state.view];state.rotating=null;state.dragging=false;
    for(const r of state.rings.values()) {r.angle=r.turns;r.motion=null;}
    evaluate();
    scene.drawStructure(state);render();
  } else frame=requestAnimationFrame(tick);
}
function help() {
  if(guide.open) {guide.close(); return;}
  guide.showModal();resume();
}
rooms.forEach((room,i)=>{
  const el=document.createElement('button');
  el.textContent=roman[i];el.title=room.name;
  el.addEventListener('click',()=>loadRoom(i));
  $('rooms').append(el);
});
angles.forEach((a,i)=>{
  const el=document.createElement('button');
  el.setAttribute('aria-label','Perspective '+(i+1)+' of 3');
  el.title='Perspective '+(i+1);
  el.addEventListener('click',()=>setView(i));
  $('marks').append(el);
});
$('left').onclick=()=>setView(state.view-1);
$('right').onclick=()=>setView(state.view+1);
$('sound').onclick=toggleSound;
$('restart').onclick=()=>{loadRoom(current,true);bell(246.94);};
$('help').onclick=help;
$('close').onclick=$('resume').onclick=()=>guide.close();
guide.addEventListener('close',resume);
guide.addEventListener('click',e=>{
  if(e.target===guide) {
    const box=guide.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) guide.close();
  }
});
$('continue').onclick=()=>{
  if(completed.size===rooms.length) {
    cache.fill(null);completed.clear();loadRoom(0);
  } else {
    let n=(current+1)%rooms.length;
    while(completed.has(n)) n=(n+1)%rooms.length;
    loadRoom(n);
  }
  state.rings.values().next().value.el.focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat) return;
  const key=e.key.toLowerCase();
  if(key==='h') {help();e.preventDefault();return;}
  if(guide.open) return;
  if(key==='r') $('restart').click();
  else if(key==='m') toggleSound();
  else if(key==='arrowleft'||key==='arrowright') setView(state.view+(key==='arrowleft'?-1:1));
  else if(/^Digit[1-6]$/.test(e.code)) {
    const r=[...state.rings.values()][Number(e.code[5])-1];
    if(r) turn(r.index,e.shiftKey?-1:1);
  } else return;
  e.preventDefault();
});
// Sweeping the open sky rotates the sculpture. The arrows give an exact
// alternative to dragging and also work when motion is reduced.
let sweep=null;
const main=document.querySelector('main');
main.addEventListener('pointerdown',e=>{
  if(paused()||e.button!==0||!e.isPrimary||e.target.closest('button,dialog')||state.rotating) return;
  sweep={x:e.clientX,from:state.yaw,id:e.pointerId,room:state};
});
main.addEventListener('pointermove',e=>{
  if(!sweep||sweep.id!==e.pointerId||sweep.room!==state||paused()) return;
  const dx=e.clientX-sweep.x;
  if(!state.dragging&&Math.abs(dx)<8) return;
  if(!state.dragging) {
    state.dragging=true;
    main.setPointerCapture(e.pointerId);
    main.classList.add('sweeping');
    evaluate();
  }
  state.dragYaw=clamp(sweep.from-dx/Math.min(190,scene.w*.28)*15,30,60);
});
function endSweep(e) {
  if(!sweep||e.pointerId!==sweep.id) return;
  sweep=null;
  main.classList.remove('sweeping');
  if(state.dragging) setView(Math.round((state.dragYaw-30)/15));
}
main.addEventListener('pointerup',endSweep);
main.addEventListener('pointercancel',endSweep);
document.addEventListener('visibilitychange',resume);
noMotion.addEventListener('change',resume);
window.addEventListener('resize',()=>{scene.resize();scene.drawStructure(state);render();});
scene.resize();
loadRoom(0);
resume();

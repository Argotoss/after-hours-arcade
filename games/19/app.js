'use strict';
const byId=id=>document.getElementById(id);
let canvas=byId('view'),gl,engine;
const world=IP.world,game=IP.game,guide=IP.guide,sound=new IP.Sound();
const state=game.defaults();
const paper=byId('paper'),area=byId('page'),held=new Set();
const silver=IP.silver,crank=byId('crank');
const saveKey='impossible-property.gallery.v1',bookmarkKey=saveKey+'.bookmark';
const prefKey=saveKey+'.motion';
let storage=true, memory=null, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastSaved=0,panel='',clean=false,look=null,stick=null,stickX=0,stickY=0;
let moving=false,dirty=true,lastFrame=0,time=0,ambient=0,lastActivity=0,handle=0,toast,hideTimer;
let low=false,slowFrames=0,recordTimer,leaf=state.room,sweep=null;
const clamp=IP.clamp;
function read(key) {
  try{return game.restore(JSON.parse(localStorage.getItem(key)));}
  catch{storage=false;return null;}
}
function save(key=saveKey) {
  try {localStorage.setItem(key,JSON.stringify(state));}
  catch {storage=false;}
}
function notice(msg,delay=2800) {
  const box=byId('notice');
  clearTimeout(toast);box.textContent=msg;box.hidden=false;
  toast=setTimeout(()=>{box.hidden=true;},delay);
}
function hd() {
  const [n,title]=guide.rooms[state.room];
  byId('number').textContent=state.ended&&state.room==='A'?'∞':n;
  byId('room').textContent=title;
  byId('goal').textContent=guide.goal(state);
  const offer=state.room==='A'&&!state.visited.includes('H')&&!state.silver;
  byId('plan').classList.toggle('silver-route',offer);
  byId('plan').title=offer?'Plan · M · Open the Silver Loggia':'Floor plan · M';
  byId('plan').setAttribute('aria-label',offer?'Open floor plan for the Silver Loggia (M)':'Floor plan (M)');
  byId('plan').classList.toggle('attention',(state.room==='A'&&game.canFold(state)&&!state.unfold)||(state.room==='E'&&state.studied&&!IP.atelier.aligned(state)));
}
function showCrank(cam) {
  const near=silver.withinReach(state);
  const aim=silver.isHere(state)&&silver.target(cam,IP.basis(cam,1).front)===silver.drive(state);
  const visible=(near||aim)&&!silver.solved(state)&&!(state.room==='H'&&state.west===0);
  if(visible) {
    const side=state.room==='H'?'west':'east';
    if(crank.dataset.side!==side) {
      crank.dataset.side=side;
      crank.querySelector('span').textContent='Turn '+side+' crank';
    }
  }
  if(crank.hidden===visible)crank.hidden=!visible;
  byId('reticle').classList.toggle('aim',aim);
}
// Save the mechanical stop immediately. Only the small distance the hands
// have yet to travel belongs to the animation. Quick taps add to that travel.
function remaining(now) {
  if(!sweep)return 0;
  const u=clamp((now-sweep.start)/340,0,1);
  return 1-u*u*(3-2*u);
}
function dialFrame() {
  if(!sweep)return state;
  const left=remaining(performance.now());
  if(!left||low||reduced||!silver.isHere(state)){sweep=null;return state;}
  const wrap=v=>(v%4+4)%4;
  return {...state,hands:{west:wrap(state.west-left*sweep.west),east:wrap(state.east-left*sweep.east)}};
}
function turnCrank(side) {
  if(paper.open||!silver.isHere(state)||!side)return;
  if(side!==silver.drive(state))return notice('This crank is on the other side of the glass.');
  if(silver.solved(state))return notice('Both suns are at noon. The plan can turn them again.');
  if(state.room==='H'&&state.west===0)return notice('West is set. Walk through the silver to reach the east crank.');
  if(!game.change(state,'silver-turn'))return;
  if(!low&&!reduced) {
    const start=performance.now(),left=remaining(start);
    sweep={start,west:left*(sweep?.west||0)+(side<0?1:0),east:left*(sweep?.east||0)-side};
  }
  sound.crank(side<0,silver.solved(state));observe();hd();save();dirty=true;wake();
  canvas.focus({preventScroll:true});
  notice(silver.reading(state),silver.solved(state)?3900:1800);
}
function observe() {
  const id=IP.notebook.discover(state);
  if(!id)return;
  save();hd();leaf=id;
  const tab=byId('record');
  tab.innerHTML='<span>New drawing · J</span>'+IP.folio[id].title;
  tab.hidden=false;
  clearTimeout(recordTimer);
  recordTimer=setTimeout(()=>{tab.hidden=true;},5300);
}
function action(event,a,b) {
  if(event==='step'){sound.step();return;}
  if(event==='door'){
    sound.cross();
    if(a.room==='E'&&b.room==='E')notice('The long way round.   1 ∶ 1');
    if(a.room==='E'&&b.room==='F')notice('Scale   1 ∶ 8');
  }
  if(event==='rise'){sound.fold();notice(state.down?'One floor lower. The entrance has changed.':'One floor higher. A second door opens.');}
  if(event==='end'){sound.end();notice('Circuit complete. Look for your double overhead.',5200);}
  observe();hd();save();dirty=true;
}
function startRenderer() {
  try {
    gl=canvas.getContext('webgl',{stencil:true,antialias:true,alpha:false,powerPreference:'low-power'});
    if(!gl||!gl.getParameter(gl.STENCIL_BITS))throw Error('No stencil buffer');
    engine=new IP.Gallery(gl,world);
  } catch(e) {
    if(!IP.PaperRenderer)throw e;
    if(gl) {
      const replacement=canvas.cloneNode();
      canvas.replaceWith(replacement);canvas=replacement;
    }
    gl=null;engine=new IP.PaperRenderer(canvas,world);low=true;
  }
}
function draw() {
  if(document.hidden)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const cap=low?650000:1750000;
  const scale=Math.min(1.5,devicePixelRatio||1,Math.sqrt(cap/(w*h)));
  const x=Math.max(1,Math.round(w*scale)),y=Math.max(1,Math.round(h*scale));
  if(canvas.width!==x||canvas.height!==y){canvas.width=x;canvas.height=y;}
  const cam=game.camera(state,reduced);
  showCrank(cam);
  engine.draw(cam,dialFrame(),reduced?0:time);
  dirty=false;
}
function resetStick() {
  stick=null;stickX=stickY=0;byId('knob').style.transform='';
}
function release() {
  if(sweep){sweep=null;dirty=true;}
  held.clear();look=null;resetStick();state.walk=0;canvas.classList.remove('drag');moving=false;
}
function hideControls() {
  clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>{byId('keys').classList.add('dim');byId('swipe').classList.add('dim');},4800);
}
function resume() {
  if(paper.open)paper.close();
  panel='';canvas.focus({preventScroll:true});lastFrame=0;dirty=true;save();hd();wake();
}
function sheet(page,withHint=false) {
  release();panel=page;
  byId('notice').hidden=true;byId('record').hidden=true;
  document.body.classList.remove('clean');clean=false;
  byId('kicker').textContent=page==='plan'?guide.rooms[state.room].join('   /   '):'Impossible Property';
  const heading=byId('heading'),canRestore=!!memory;
  if(page==='plan') {
    heading.textContent=IP.silver.isHere(state)?'Twin suns':state.room==='E'&&state.studied?'Turntable':'Folding plan';
    area.innerHTML=guide.plan(state)+(IP.folio?'<div class="foot"><button class="link" data-do="notes">Field notes · '+state.notes.length+' / '+IP.notebook.order.length+'</button><span>J</span></div>':'');
  } else if(page==='notes'&&IP.folio){
    const note=IP.notebook.leaf(state,leaf);
    byId('kicker').textContent='Field notes   /   '+guide.rooms[leaf][1];
    heading.textContent=note.title;
    area.innerHTML=note.html;
  } else if(page==='guide') {
    heading.textContent='Field guide';
    area.innerHTML='<p>Every red frame is a passage. Walk through it in either direction. Some passages can be changed on the plan.</p>'+
      (state.room==='A'&&!state.visited.includes('H')?'<p>To walk into a reflection, choose Silver Loggia on the <button class="link" data-do="plan">floor plan</button>.</p>':'')+
      '<div class="binds"><span>Walk · brisk pace</span><b>W A S D · Shift</b><span>Look around</span><b>Drag · Arrows</b><span>Quarter turn · look level</span><b>Shift + ← / → · L</b><span>Floor plan · help</span><b>M · ?</b><span>Recenter in room</span><b>R</b><span>Hide interface · sound</span><b>H · V</b></div>'+
      (document.body.classList.contains('touch')?'<p class="small">Move the circle to walk. Swipe anywhere else to look.</p>':'')+
      '<label class="fit"><input type="checkbox" id="motion" '+(reduced?'checked':'')+'>Reduce motion and disable head bob</label>'+
      (withHint?'<p class="hint">'+guide.hint(state)+'</p>':'')+
      '<div class="actions"><button data-do="hint">'+(withHint?'Hide hint':'Show hint')+'</button><button data-do="home">Recenter</button></div>'+
      '<div class="actions"><button data-do="save">Bookmark</button><button data-do="restore" '+(canRestore?'':'disabled')+'>Restore bookmark</button></div>'+
      '<div class="foot"><span>'+(storage?'Autosaved in this browser':'Storage unavailable · this tab only')+(gl?'':' · Sketch renderer')+'</span><button class="link" data-do="reset">Start over</button></div>'+
      '<div class="actions"><button class="main" data-do="resume">Resume</button></div>';
    if(silver.isHere(state))area.querySelector('.binds').insertAdjacentHTML('beforeend','<span>Turn a nearby crank</span><b>Space · tap dial</b>');
    if(IP.folio)area.querySelector('.binds').insertAdjacentHTML('beforeend','<button class="link" style="text-align:left" data-do="notes">Field notes · '+state.notes.length+' / '+IP.notebook.order.length+'</button><b>J</b>');
    area.querySelector('.binds').insertAdjacentHTML('beforeend','<a class="link" href="studies.html" target="_blank" rel="noopener">Other studies</a><b>17 ↗</b>');
    byId('motion').onchange=e=>{
      reduced=e.target.checked;document.body.classList.toggle('still',reduced);dirty=true;
      try{localStorage.setItem(prefKey,String(reduced));}catch{storage=false;}
    };
  } else if(page==='reset'){
    heading.textContent='Return to the beginning?';
    area.innerHTML='<p>This replaces your autosave and resets the doors. Your separate bookmark will be kept.</p><div class="actions"><button data-do="back">Cancel</button><button data-do="confirm" class="warn">Start over</button></div>';
  } else if(page==='restore'){
    heading.textContent='Restore your bookmark?';
    area.innerHTML='<p>Return to '+guide.rooms[memory.room][1]+' and replace the current autosave.</p><div class="actions"><button data-do="back">Cancel</button><button data-do="load" class="warn">Restore</button></div>';
  }
  if(!paper.open)paper.showModal();
  paper.scrollTop=0;byId('close').focus({preventScroll:true});
  if(handle)cancelAnimationFrame(handle);handle=0;
}
function handleAction(id) {
  if(id.startsWith('leaf-')){leaf=id.slice(-1);sheet('notes');area.querySelector('[aria-current]')?.focus();return;}
  switch(id) {
    case 'plan':return sheet('plan');
    case 'notes':leaf=IP.notebook.roomLeaf(state);return sheet('notes');
    case 'back':return sheet('guide');
    case 'resume':return resume();
    case 'hint':return sheet('guide',!area.querySelector('.hint'));
    case 'home':game.home(state);return resume();
    case 'save':memory=game.restore(state);save(bookmarkKey);resume();return notice(storage?'Bookmark saved.':'Bookmark saved for this tab.');
    case 'restore':return sheet('restore');
    case 'reset':return sheet('reset');
    case 'load':Object.assign(state,memory);resume();return notice('Bookmark restored.');
    case 'confirm':
      Object.assign(state,game.defaults());time=0;lastActivity=0;
      byId('keys').classList.remove('dim');byId('swipe').classList.remove('dim');return resume();
    default:
      if(game.change(state,id)) {
        const scroll=paper.scrollTop;
        if(silver.isHere(state))sound.crank(state.room==='H',silver.solved(state));
        else sound.fold();
        observe();save();hd();draw();sheet('plan');
        paper.scrollTop=scroll;
        area.querySelector('[data-do="'+id+'"]')?.focus({preventScroll:true});
      }
  }
}
async function toggleSound() {
  const on=await sound.toggle(),button=byId('sound');
  button.setAttribute('aria-pressed',String(on));
  button.setAttribute('aria-label',on?'Mute sound':'Turn sound on');
  button.title=on?'Sound on · V':'Sound off · V';
  if(!sound.available)notice('Spatial sound is unavailable in this browser.');
  canvas.focus({preventScroll:true});wake();
}
function tick(now) {
  handle=0;
  if(document.hidden||paper.open)return;
  if(sweep)dirty=true;
  const active=held.size||look||stick||state.walk>.02||dirty;
  const interval=active?(low?42:25):sound.enabled?120:240;
  if(lastFrame&&now-lastFrame<interval-1){wake();return;}
  const elapsed=lastFrame?(now-lastFrame)*.001:.016;
  const dt=Math.min(.09,elapsed);lastFrame=now;time+=Math.min(.2,elapsed);
  const key=k=>held.has(k)?1:0;
  const turn=key('ArrowRight')-key('ArrowLeft')+key('KeyE')-key('KeyQ');
  const nod=key('ArrowUp')-key('ArrowDown');
  if(turn||nod) {
    state.yaw=(state.yaw+turn*dt*1.52)%IP.TAU;
    state.pitch=clamp(state.pitch+nod*dt*1.13,-1.45,1.45);dirty=true;
  }
  const side=key('KeyD')-key('KeyA')+stickX,forward=key('KeyW')-key('KeyS')+stickY;
  const effort=Math.hypot(side,forward),speed=key('ShiftLeft')||key('ShiftRight')?5.3:3.18;
  let amount=0;
  if(effort>.05) {
    const k=dt*speed/Math.max(1,effort);
    amount=game.move(state,side*k,forward*k,action);dirty=true;
  }
  if(amount>.0001||state.walk>.02) {
    state.walk=IP.mix(state.walk,amount>.0001?1:0,Math.min(1,dt*11));dirty=true;
    if(state.walk<.02)state.walk=0;
  }
  if(active) {
    if(!moving&&(held.size||look||stick))hideControls();
    moving=true;lastActivity=now;
    if(!low&&elapsed>.093&&elapsed<.5&&++slowFrames>4)low=true;
    if(now-lastSaved>850) {save();lastSaved=now;}
  } else if(moving){moving=false;save();}
  if(sound.enabled) {
    const g=world.rooms[state.room].exit,dx=g.x-state.x,dz=g.z-state.z;
    sound.update(state.room,Math.sin(Math.atan2(dx,dz)-state.yaw),1/(1+Math.hypot(dx,dz)/5/game.size(state)),time);
  }
  const idleAnimation=gl&&!reduced&&!low&&now-lastActivity<4800&&now-ambient>225;
  if(dirty&&IP.folio)observe();
  if(dirty||idleAnimation){draw();ambient=now;}
  if(active||sound.enabled||(gl&&!low&&!reduced&&now-lastActivity<4950))wake();
  else lastFrame=0;
}
function wake() {
  if(!handle&&!document.hidden&&!paper.open)handle=requestAnimationFrame(tick);
}
function input() {
  crank.onclick=()=>turnCrank(silver.drive(state));
  byId('record').onclick=()=>sheet('notes');
  byId('close').onclick=resume;byId('guide').onclick=()=>sheet('guide');
  byId('plan').onclick=()=>sheet('plan');byId('sound').onclick=toggleSound;
  paper.oncancel=e=>{e.preventDefault();resume();};
  paper.onclick=e=>{
    if(e.target===paper)return resume();
    const btn=e.target.closest('button[data-do]');
    if(btn)handleAction(btn.dataset.do);
  };
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.code;
    if(paper.open) {
      if((k==='KeyJ'&&panel==='notes')||(k==='KeyM'&&panel==='plan')||((k==='Slash'||k==='F1')&&panel==='guide')) {
        e.preventDefault();if(!e.repeat)resume();
      } else if(panel==='notes'&&['ArrowLeft','ArrowRight'].includes(k)) {
        const ids=IP.notebook.order;
        e.preventDefault();handleAction('leaf-'+ids[(ids.indexOf(leaf)+(k==='ArrowLeft'?ids.length-1:1))%ids.length]);
      } else if(panel==='plan'&&state.room==='E'&&state.studied&&['ArrowLeft','ArrowRight'].includes(k)) {
        e.preventDefault();
        const wheel=document.activeElement?.dataset.do||'';
        const ring=wheel.startsWith('sun-')||e.shiftKey?'sun-':'';
        if(!e.repeat)handleAction(ring+(k==='ArrowLeft'?'left':'right'));
      }
      return;
    }
    if(k==='Space'&&!crank.hidden&&!e.target.closest?.('button')) {
      e.preventDefault();if(!e.repeat)turnCrank(silver.drive(state));return;
    }
    if(e.shiftKey&&(k==='ArrowLeft'||k==='ArrowRight')) {
      e.preventDefault();held.delete(k);
      if(!e.repeat) {
        const quarter=Math.PI/2;
        state.yaw=((Math.round(state.yaw/quarter)+(k==='ArrowRight'?1:-1))*quarter)%IP.TAU;
        dirty=true;wake();
      }
      return;
    }
    if(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ShiftRight','ShiftLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)) {
      e.preventDefault();held.add(k);wake();return;
    }
    if(e.repeat)return;
    if(k==='KeyM'||k==='KeyP')sheet('plan');
    else if(k==='Slash'||k==='F1'||k==='Escape'){e.preventDefault();sheet('guide');}
    else if(k==='KeyJ'&&IP.folio){if(byId('record').hidden)leaf=IP.notebook.roomLeaf(state);sheet('notes');}
    else if(k==='KeyV')toggleSound();
    else if(k==='KeyH'){clean=!clean;document.body.classList.toggle('clean',clean);}
    else if(k==='KeyL'){state.pitch=0;dirty=true;wake();}
    else if(k==='KeyR'){release();game.home(state);dirty=true;save();wake();notice('Recentered.');}
  });
  window.addEventListener('keyup',e=>{held.delete(e.code);});
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||look)return;
    if(e.pointerType==='touch')document.body.classList.add('touch');
    canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
    canvas.classList.add('drag');wake();
  });
  canvas.addEventListener('pointermove',e=>{
    if(look?.id!==e.pointerId)return;
    look.travel+=Math.hypot(e.clientX-look.x,e.clientY-look.y);
    const sensitivity=e.pointerType==='touch'?.0061:.00425;
    state.yaw=(state.yaw+(e.clientX-look.x)*sensitivity)%IP.TAU;
    state.pitch=clamp(state.pitch-(e.clientY-look.y)*sensitivity,-1.45,1.45);
    look.x=e.clientX;look.y=e.clientY;dirty=true;wake();
  });
  canvas.addEventListener('pointerup',e=>{
    if(look?.id!==e.pointerId||look.travel>7)return;
    if(!silver.isHere(state)&&(state.room!=='E'||!state.studied))return;
    const rect=canvas.getBoundingClientRect(),cam=game.camera(state,reduced);
    const b=IP.basis(cam,rect.width/rect.height);
    const rx=((e.clientX-rect.left)*2/rect.width-1)*b.fx;
    const ry=(1-(e.clientY-rect.top)*2/rect.height)*b.fy;
    const dir=IP.add(b.front,IP.add(IP.mul(b.right,rx),IP.mul(b.up,ry)));
    if(silver.isHere(state))return turnCrank(silver.target(cam,dir));
    if(dir[1]>=0)return;
    const p=IP.add(cam.pos,IP.mul(dir,(IP.atelier.table-cam.pos[1])/dir[1]));
    if(Math.hypot(p[0],p[2]-IP.atelier.pivot)<2.47)sheet('plan');
  });
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onlostpointercapture=e=>{if(look?.id===e.pointerId){look=null;canvas.classList.remove('drag');save();}};
  const pad=byId('pad');
  function stickInput(e) {
    if(stick!==e.pointerId)return;
    const b=pad.getBoundingClientRect();
    const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
    const d=Math.max(34,Math.hypot(dx,dy));
    stickX=dx/d;stickY=-dy/d;
    byId('knob').style.transform='translate('+stickX*30+'px,'+-stickY*30+'px)';wake();
  }
  pad.onpointerdown=e=>{if(stick!==null)return;stick=e.pointerId;pad.setPointerCapture(stick);stickInput(e);};
  pad.onpointermove=stickInput;pad.onlostpointercapture=resetStick;
  window.addEventListener('resize',()=>{dirty=true;wake();});
  window.addEventListener('blur',()=>{release();save();});
  window.addEventListener('pagehide',()=>{release();save();sound.suspend(true);});
  window.addEventListener('pageshow',()=>{sound.suspend(document.hidden);wake();});
  document.addEventListener('visibilitychange',()=>{
    sound.suspend(document.hidden);
    if(document.hidden){release();save();cancelAnimationFrame(handle);handle=0;}
    else {dirty=true;lastFrame=0;wake();}
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();cancelAnimationFrame(handle);handle=0;});
  canvas.addEventListener('webglcontextrestored',()=>{engine=new IP.Gallery(gl,world);dirty=true;wake();});
}
Object.assign(state,read(saveKey)||game.defaults());
memory=read(bookmarkKey);
try {if(localStorage.getItem(prefKey)!==null)reduced=localStorage.getItem(prefKey)==='true';}catch{storage=false;}
document.body.classList.toggle('touch',matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0);
document.body.classList.toggle('still',reduced);
startRenderer();input();hd();draw();wake();

(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const board=$('gallery'),dialog=$('dialog'),content=$('content');
  const rooms=Wing.rooms, limit=80, storageKey='ninth-thief.mirror-wing.v1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const pad=n=>String(n).padStart(2,'0');
  const steps=n=>n+(n===1?' step':' steps');
  const empty=()=>({path:[],config:Wing.initial(room)});
  let index=0,room=rooms[0],model=empty(),opt,trace,history=[];
  let hover=-1,pointer=null,effect=null,clock=0,elapsed=0,notice='',expiry=0;
  let mode='plan',paused=false,head=null,finish=0,queue=[],savedPlan=null,filmIndex=0;
  let previous=0,painted=0,lastCount=-1,lastAttempt=null,dirty=true,returnToWin=false;
  const best=Array(rooms.length).fill(null);
  let persistent=true;
  function valid(r,record) {
    if(!record||!Array.isArray(record.config)||!Array.isArray(record.path))return false;
    const {config,path}=record;
    if(config.length!==r.mirrors.length||path.length>limit)return false;
    if(!config.every((n,i)=>Number.isInteger(n)&&n>=0&&n<r.mirrors[i].stops.length*2))return false;
    if(!path.every(n=>Number.isInteger(n)&&n>=0&&n<=4))return false;
    const result=Wing.trace(r,Wing.optics(r,config),path);
    return result.win&&result.frames.length===path.length+1;
  }
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
    rooms.forEach((r,i)=>{
      if(valid(r,saved?.[i]))best[i]={config:saved[i].config,path:saved[i].path};
    });
  } catch {persistent=false;}
  function save() {
    if(!best[index]||model.path.length<best[index].path.length)best[index]=copy();
    try {localStorage.setItem(storageKey,JSON.stringify(best));}catch{persistent=false;}
  }
  const copy=()=>({path:[...model.path],config:[...model.config]});
  const allDone=()=>best.every(Boolean);
  function compute() {
    opt=Wing.optics(room,model.config);
    trace=Wing.trace(room,opt,model.path);
    dirty=true;
  }
  function message(text,kind='normal',glyph='eye') {
    $('instruction').textContent=text;
    $('statusIcon').setAttribute('href','#'+glyph);
    $('instruction').parentElement.dataset.tone=kind;
  }
  function inform() {
    if(mode==='end') {
      const par=best.filter((b,i)=>b.path.length<=rooms[i].par).length;
      return message('Five gems stolen. You met par in '+par+' of 5 galleries.','good','diamond');
    }
    if(paused)return message('Paused. Resume when you’re ready.','normal','pause');
    if(mode==='film')return message('Replay  ·  '+(filmIndex+1)+' of '+queue.length+'  ·  '+room.stone,'good','diamond');
    if(mode==='run')return message('Heist in progress. Watch the moving light.','normal','route');
    if(notice)return message(notice,'normal','hint');
    if(trace.fault) {
      const t=trace.fault.t;
      if(trace.fault.reason==='light')
        return message('Searchlight on step '+t+'. Try Wait to change the timing.','warning','alert');
      if(trace.fault.reason==='block')
        return message('A mirror blocks step '+t+'. Move it or clear the route.','warning','alert');
      return message('Laser on step '+t+'. Bend the beam or change your route.','warning','alert');
    }
    if(!opt.open) {
      if(trace.end===room.prize)return message('The case is locked. Bounce the laser into the golden eye.','warning','eye');
      return message([
        'Turn the mirrors to aim the laser at the golden eye.',
        'Tap an empty brass ring to slide a mirror along its rail.',
        'Aim for the eye. Statues and mirrors block the gold light.',
        'Two reflections can be more than you need. Look for a shorter beam.',
        'Guide the beam around the garden to wake the golden eye.'
      ][index]);
    }
    if(trace.win)return message('Clear route. Run the heist to steal the '+room.stone+'.','good','check');
    if(room.gates.length&&!model.path.length)
      return message('Case open. Tap a violet arch to slip through its twin.','good','diamond');
    if(model.path.length)return message('Route clear so far. Reach the '+room.stone+' to finish.','good','route');
    return message('Case open. Tap the gem to plot a route past the gold light.','good','diamond');
  }
  function notify(text) {
    notice=text;expiry=elapsed+3.4;inform();
  }
  function count(n) {
    if(n===lastCount)return;
    $('count').textContent=n;
    $('units').textContent=n===1?'step':'steps';
    lastCount=n;
  }
  function caption(text) {
    $('caption').textContent=text;
    $('caption').hidden=!text;
  }
  function update() {
    const plan=mode==='plan',end=mode==='end';
    document.querySelector('main').classList.toggle('ending',end);
    board.setAttribute('aria-label',end?'The thief above a moonlit city with all five gems.':'Heist planner. Use the arrow keys to plan. Number keys turn mirrors. Press question mark for help.');
    $('number').textContent='Gallery '+pad(index+1)+' / '+pad(rooms.length);
    $('title').textContent=room.name;
    $('rooms').setAttribute('aria-label','Choose gallery. '+room.name+', '+(index+1)+' of '+rooms.length);
    $('undo').disabled=plan&&!history.length;
    $('undo').innerHTML=plan?icon('back')+'Undo<kbd>Z</kbd>':icon('back')+(mode==='film'?'Exit film':'Edit plan');
    $('undo').title=plan?'Undo the last edit (Z)':'Stop and return to the planner (Esc)';
    $('hold').disabled=!plan;
    $('clearRoute').disabled=!plan||!model.path.length;
    $('tip').disabled=!plan;
    $('par').textContent='Par '+room.par;
    $('runLabel').textContent=plan?'Run heist':paused?'Resume':'Pause';
    $('runIcon').setAttribute('href',plan||paused?'#go':'#pause');
    for(const b of document.querySelectorAll('.pad button'))b.disabled=!plan;
    count(plan?model.path.length:Math.floor(head));
    if(end) {
      $('undo').innerHTML=icon('back')+'Galleries';
      $('undo').title='Choose a gallery';
      $('runLabel').textContent='Replay the wing';
      $('runIcon').setAttribute('href','#go');
      $('par').textContent='Total';
      count(best.reduce((n,b)=>n+b.path.length,0));
    }
    inform();dirty=true;
  }
  function refresh() {
    notice='';compute();
    if(trace.win&&model.path.length>=trace.frames.length)model.path.length=trace.frames.length-1;
    update();
  }
  function edit(change) {
    if(mode!=='plan')return;
    history.push(copy());if(history.length>150)history.shift();
    change();refresh();
  }
  function undo() {
    if(mode==='end')return choose();
    if(mode!=='plan')return stop();
    if(!history.length)return;
    model=history.pop();effect=null;refresh();
  }
  function clearRoute() {
    if(model.path.length)edit(()=>{model.path=[];});
  }
  function setRoom(i) {
    if(mode!=='plan')stop();
    index=i;room=rooms[i];model=empty();history=[];
    effect=null;hover=-1;pointer=null;lastAttempt=null;
    caption('');refresh();
  }
  function turn(k,slide) {
    if(k<0||k>=room.mirrors.length||mode!=='plan')return;
    if(slide&&room.mirrors[k].stops.length===1)return notify('That mirror only turns. Sliding mirrors have brass rails.');
    effect={from:opt.mirrors[k],k,began:elapsed};
    edit(()=>{model.config[k]^=slide?2:1;});
  }
  function append(path) {
    if(trace.win)return notify('The route reaches the gem. Run the heist or undo a step.');
    if(path.length+model.path.length>limit)return notify('The plan holds 80 steps. Undo a detour or clear the route.');
    if(trace.fault?.reason==='block')return notify('Move the blocking mirror or clear the route first.');
    edit(()=>model.path.push(...path));
  }
  function step(d) {
    if(mode!=='plan')return;
    const dest=Wing.step(trace.end,d);
    if(dest<0||opt.solid.has(dest))return notify('That tile is blocked. Try the next aisle.');
    append([d]);
  }
  function hold() {
    if(mode!=='plan')return;
    if(trace.fault?.reason!=='light'||model.path.length>=limit)return append([4]);
    const t=trace.fault.t;
    // Keep the new pause as close as possible to the first unsafe beat.
    // Back up further if the lamp would simply catch the thief waiting there.
    let slot=0;
    for(let i=t-1;i>=0;i--) {
      const trial=[...model.path];trial.splice(i,0,4);
      const next=Wing.trace(room,opt,trial).fault;
      if(!next||next.t>t){slot=i;break;}
    }
    edit(()=>model.path.splice(slot,0,4));
  }
  function waypoint(i,force=false) {
    if(mode!=='plan'||i<0)return;
    if(i===trace.end&&!force)return append([4]);
    if(i===trace.end)return;
    if(!force) {
      const k=trace.frames.map(s=>s.i).lastIndexOf(i);
      if(k>=0)return edit(()=>{model.path.length=k;});
    }
    if(opt.hot.has(i))return notify('That red tile trips the alarm. Choose a safe tile or turn a mirror.');
    if(i===room.eye)return notify('Aim the red beam here to unlock the gem. The eye is solid.');
    if(opt.solid.has(i))return notify('An exhibit blocks this tile. Take cover in the shadow below it.');
    const path=Wing.find(room,opt,trace.end,i);
    if(!path)return notify(room.gates.length?'No clear path. Tap a violet arch or redirect the laser.':'No clear path. Try a different reflection.');
    append(path);
  }
  function selectTile(i) {
    if(i<0)return;
    const k=opt.mirrors.indexOf(i);
    if(k!==-1)return turn(k,false);
    const j=room.mirrors.findIndex(m=>m.stops.includes(i));
    if(j!==-1)return turn(j,true);
    waypoint(i);
  }
  function start() {
    if(mode==='end'){stop();playAll();return;}
    if(mode!=='plan') {
      paused=!paused;caption(paused?'Paused':'');previous=0;update();return;
    }
    if(model.path.length===0) {
      if(!opt.open)return notify('First turn a mirror to light the eye. Then tap a floor tile to plan.');
      waypoint(room.prize,true);
      if(!model.path.length)return;
    }
    mode='run';head=0;finish=0;paused=false;effect=null;pointer=null;hover=-1;notice='';previous=0;
    caption('');update();
  }
  function stop() {
    if(mode==='film'&&savedPlan) {
      ({index,model,history}=savedPlan);room=rooms[index];savedPlan=null;
    }
    queue=[];mode='plan';head=null;finish=0;paused=false;previous=0;
    caption('');refresh();
  }
  function startFilm(items,again=false) {
    returnToWin=again;
    savedPlan={index,model,history};
    mode='film';queue=items;filmIndex=0;hover=-1;pointer=null;effect=null;
    playClip();
  }
  function playClip() {
    const clip=queue[filmIndex];
    index=clip.index;room=rooms[index];model=clip.model;
    paused=false;head=0;finish=0;previous=0;
    caption(pad(index+1)+'  ·  '+room.name);
    compute();update();
  }
  function playAll() {
    startFilm(best.map((model,index)=>({model,index})).filter(item=>item.model));
  }
  function advance(dt) {
    if(paused||mode==='plan'||mode==='end'||dialog.open)return;
    const film=mode==='film',max=trace.fault?.t??(trace.frames.length-1);
    const speed=film?4.7:3.75;
    if(head<max) {
      head=Math.min(max,head+dt*speed);
      count(Math.floor(head));
      if(film&&head>2.9)caption('');
      return;
    }
    finish+=dt;
    if(trace.win) {
      if(finish<=dt)caption(room.stone+' stolen');
      if(finish<(film?1.22:1.04))return;
      if(film) {
        if(++filmIndex<queue.length)return playClip();
        const full=queue.length===rooms.length;
        stop();
        if(full)return finale();
        if(returnToWin)victory();
        return;
      }
      lastAttempt=copy();
      save();stop();victory();return;
    }
    if(finish<=dt)caption(trace.fault?'Caught  ·  Step '+max:trace.end===room.prize?'Case locked':'End of route');
    if(finish<.95)return;
    const fault=trace.fault;
    stop();
    if(!fault)notify(trace.end===room.prize?'You reached the case. Light the golden eye to open it.':'Test complete. Tap the next tile to keep planning.');
  }
  function draw() {
    if(mode==='end'){Museum.ending(clock);dirty=false;return;}
    const moving=effect&&!reduced.matches?{...effect,age:(elapsed-effect.began)/.24}:null;
    Museum.draw({index,config:model.config,opt,trace,head,hover,drag:pointer?.mirror??-1,
      effect:moving,finish:trace.win?finish:0,film:mode==='film',t:clock});
    dirty=false;
  }
  function animate(now) {
    if(!document.hidden&&!dialog.open&&!paused) {
      const dt=previous?Math.min(.1,(now-previous)/1000):0;
      previous=now;elapsed+=dt;
      if(!reduced.matches)clock+=dt;
      if(notice&&elapsed>expiry){notice='';inform();}
      advance(dt);
      if(dirty||((!reduced.matches||mode!=='plan')&&now-painted>=1000/30)) {
        draw();painted=now;
      }
    } else previous=0;
    requestAnimationFrame(animate);
  }
  document.addEventListener('visibilitychange',()=>{
    previous=0;
    if(document.hidden&&(mode==='film'||mode==='run')&&!paused){paused=true;caption('Paused');update();}
  });
  function close() {
    if(dialog.open)dialog.close();
    previous=0;board.focus({preventScroll:true});
  }
  function show(eyebrow,title,body,actions=[],centered=false) {
    content.replaceChildren();
    content.className=centered?'center':'';
    content.innerHTML='<div class="eyebrow">'+eyebrow+'</div><h2 id="modalTitle">'+title+'</h2>'+body;
    if(actions.length) {
      const div=document.createElement('div');div.className='actions';
      for(const [text,fn,primary] of actions) {
        const button=document.createElement('button');button.className=primary?'gold':'soft';
        button.innerHTML=text;
        button.onclick=()=>{close();fn?.();};
        div.append(button);
      }
      content.append(div);
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    (content.querySelector('.gold')||content.querySelector('.current')||$('closeModal')).focus({preventScroll:true});
  }
  function hint() {
    show('Gallery '+pad(index+1)+'  /  Field notes',room.name,
      '<p>'+room.tips[0]+'</p><details><summary>Show a specific move</summary><p>'+room.tips[1]+'</p></details>',
      [['Back to the floor',null,true]]);
  }
  function help() {
    show('The Ninth Thief','How to play',
      '<div class="how">'+icon('eye')+
      '<p><strong>Open the case.</strong> Tap a blue mirror to turn it. Bounce the red laser into the golden eye. Drag a mirror along its rail or tap the empty brass ring to slide.</p>'+
      icon('route')+'<p><strong>Plan the theft.</strong> Tap floor tiles or the gem to add a path. Tap an earlier dot to trim. A violet arch takes you through its twin in one step.</p>'+
      icon('wait')+'<p><strong>Slip past the light.</strong> Red beams and gold sweeps catch you. Gold lamps move one tile per step. Take cover below solid exhibits. A cross marks the first unsafe step.</p>'+
      icon('go')+'<p><strong>Run the heist.</strong> Wait inserts a beat before a predicted sweep, or at the end of a safe route. Test as often as you like. Par is an optional target.</p></div>'+
      '<details><summary>Keyboard controls</summary><p><kbd>WASD</kbd> or arrows plan one step. <kbd>Enter</kbd> plots a path to the gem. <kbd>1</kbd>–<kbd>4</kbd> turn numbered mirrors. Hold <kbd>Shift</kbd> with a number to slide.</p>'+
      '<p><kbd>X</kbd> wait · <kbd>Z</kbd> undo · <kbd>C</kbd> clear path · <kbd>R</kbd> reset · <kbd>G</kbd> galleries · <kbd>H</kbd> hint · <kbd>?</kbd> help</p>'+
      '<p><kbd>Space</kbd> run, pause or resume · <kbd>Esc</kbd> stop or close</p></details>',
      [['Got it',null,true]]);
  }
  function choose() {
    show('The Mirror Wing','Choose a gallery',
      rooms.map((r,i)=>'<button data-room="'+i+'" class="selection '+(index===i?'current':'')+'"><span>'+pad(i+1)+'</span><span style="color:'+r.tint+'">'+icon('diamond')+'</span><strong>'+r.name+'</strong><small>'+
        (best[i]?steps(best[i].path.length)+(best[i].path.length<=r.par?' ✦':''):'Par '+r.par)+'</small></button>').join('')+
      '<p class="save-note">'+(persistent?'Best routes stay in this browser.':'Storage is unavailable. Routes last for this session.')+'</p>',
      best.some(Boolean)?[[icon('go')+(allDone()?'Replay the wing':'Replay stolen gems'),()=>{stop();playAll();},true]]:[]);
    for(const button of content.querySelectorAll('[data-room]'))button.onclick=()=>{
      close();setRoom(Number(button.dataset.room));
    };
  }
  function victory() {
    const total=best.filter(Boolean).length;
    const next=best.findIndex((b,i)=>!b&&i>index);
    const nextRoom=next<0?best.findIndex(b=>!b):next;
    const score=model.path.length,under=score<=room.par;
    const actions=[[icon('go')+'Replay',()=>startFilm([{index,model:lastAttempt}],true)],
      [allDone()?'Watch all five '+icon('next'):'Next gallery '+icon('next'),allDone()?playAll:()=>setRoom(nextRoom),true]];
    show('Gallery '+pad(index+1)+'  /  '+total+' of 5 gems',room.stone+' stolen',
      '<div class="reward"><span style="color:'+room.tint+'">'+icon('diamond')+'</span></div>'+
      '<p><strong>'+steps(score)+'</strong> &nbsp;·&nbsp; Par '+room.par+(under?' &nbsp;·&nbsp; ✦ On par':'')+'</p>'+
      '<p>'+(allDone()?'Every case is empty. Watch your five best routes in a single replay.':'The next gallery awaits.')+'</p>',actions,true);
  }
  function finale() {
    mode='end';
    caption('The wing is yours');
    update();
  }
  $('rooms').onclick=choose;
  $('help').onclick=help;
  $('tip').onclick=hint;
  $('closeModal').onclick=close;
  $('reset').onclick=()=>{setRoom(index);notify('Gallery reset. Mirrors and route restored.');};
  $('undo').onclick=undo;
  $('clearRoute').onclick=clearRoute;
  $('hold').onclick=hold;
  $('run').onclick=start;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  });
  for(const button of document.querySelectorAll('.pad button'))button.onclick=()=>step(Number(button.dataset.dir));
  for(const button of document.querySelectorAll('main button'))button.addEventListener('click',e=>{
    if(e.detail&& !dialog.open)button.blur();
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase(),moves={arrowright:0,d:0,arrowup:1,w:1,arrowleft:2,a:2,arrowdown:3,s:3};
    if((key===' '||key==='enter')&&e.target.closest('button'))return;
    if(e.repeat&&!(key in moves))return;
    let action;
    if(key==='?')action=help;
    else if(key==='g')action=choose;
    else if(key==='r')action=()=>setRoom(index);
    else if(key===' '||key==='p')action=start;
    else if(key==='escape'&&mode!=='plan')action=stop;
    else if(mode!=='plan')return;
    else if(key==='h')action=hint;
    else if(key in moves)action=()=>step(moves[key]);
    else if(key==='z'||key==='backspace')action=undo;
    else if(key==='x')action=hold;
    else if(key==='c')action=clearRoute;
    else if(key==='enter')action=()=>waypoint(room.prize,true);
    else if(/^(Digit|Numpad)[1-4]$/.test(e.code))action=()=>turn(Number(e.code.slice(-1))-1,e.shiftKey);
    if(action){e.preventDefault();action();}
  });
  board.addEventListener('pointerdown',e=>{
    if(mode!=='plan'||pointer||e.button!==0)return;
    const i=Museum.hit(e);
    board.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,i,mirror:opt.mirrors.indexOf(i),x:e.clientX,y:e.clientY};
    dirty=true;
  });
  board.addEventListener('pointermove',e=>{
    if(mode!=='plan')return;
    const i=Museum.hit(e);
    if(hover!==i){hover=i;dirty=true;}
    board.style.cursor=pointer?.mirror>=0?'grabbing':opt.mirrors.includes(i)?'grab':i>=0?'pointer':'default';
  });
  board.addEventListener('pointerup',e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    const {i,mirror,x,y}=pointer,dest=Museum.hit(e);
    pointer=null;dirty=true;
    if(e.pointerType!=='mouse')hover=-1;
    if(mode!=='plan')return;
    if(mirror>=0&&i!==dest&&room.mirrors[mirror].stops.includes(dest))return turn(mirror,true);
    if(i===dest||Math.hypot(e.clientX-x,e.clientY-y)<6)selectTile(i);
  });
  board.addEventListener('lostpointercapture',()=>{pointer=null;dirty=true;});
  board.addEventListener('pointerleave',()=>{hover=-1;dirty=true;});
  setRoom(0);draw();requestAnimationFrame(animate);
})();

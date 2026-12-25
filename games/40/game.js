(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const canvas=$('stage'),theatre=new Theatre(canvas);
  const storeKey='spare-shadows.paper-theatre.v1';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  const game={level:0,mode:'play',pieces:[],movable:[],drag:null,selected:null,hover:null,light:null,
    history:[],hint:false,warn:false,timer:0,px:74,door:0};
  let saved={best:[],level:0,sound:true};
  try{
    const previous=JSON.parse(localStorage.getItem(storeKey));
    if(previous&&Array.isArray(previous.best)){
      saved.best=previous.best.map(n=>Number.isInteger(n)&&n>=0?n:null);
      saved.level=Number.isInteger(previous.level)?clamp(previous.level,0,spaces.length-1):0;
      saved.sound=previous.sound!==false;
    }
  }catch{}
  function save(){try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{}}
  function soundUI(){
    $('sound').setAttribute('aria-pressed',String(saved.sound));
    $('sound').setAttribute('aria-label',saved.sound?'Mute sound':'Enable sound');
    $('sound').title=saved.sound?'Mute sound (M)':'Enable sound (M)';
  }
  const sound=window.musicBox;
  if(!saved.sound)sound.set(false);
  soundUI();
  document.addEventListener('pointerdown',sound.unlock,{passive:true});
  document.addEventListener('keydown',sound.unlock);
  $('sound').onclick=()=>{saved.sound=!saved.sound;sound.set(saved.sound);soundUI();save()};
  const name=p=>p.lamp?'lamp':p.kind;
  const value=p=>p.vertical?p.y:p.x;
  const axis=p=>p.vertical?'y':'x';
  const room=()=>spaces[game.level];
  const snapshot=()=>game.movable.map(value);
  let hold=null,keys=null;
  function refreshPath(){
    const prev=game.light;
    game.light=Optics.solve(game.pieces,room().islands);
    if(prev&&!prev.ready&&game.light.ready){
      sound.play('open');
      game.spark=reduced.matches?2:0;
    }
    else if(prev&&prev.asleep.length>game.light.asleep.length)sound.play('flower');
  }
  function map(){
    $('steps').replaceChildren();
    spaces.forEach((r,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.className='spot'+(saved.best[i]!=null?' cleared':'')+(saved.best[i]<=r.par&&saved.best[i]!=null?' perfect':'');
      b.title='Room '+(i+1)+' · '+r.title+(saved.best[i]!=null?' · best '+saved.best[i]:'');
      b.setAttribute('aria-label',b.title);
      if(i===game.level)b.setAttribute('aria-current','step');
      b.innerHTML='<i></i>';
      b.onclick=()=>{load(i);sound.play('pick')};
      $('steps').append(b);
    });
  }
  function load(n){
    stopInput();
    saved.level=n;save();
    game.level=n;
    game.pieces=room().pieces.map(p=>({...p}));
    game.movable=game.pieces.filter(p=>p.rail);
    Object.assign(game,{selected:game.movable[0],mode:'play',drag:null,hover:null,
      hint:false,warn:false,light:null,history:[],timer:0,px:74,door:0,spark:2});
    $('title').textContent=room().title;
    $('number').textContent='ROOM '+String(n+1).padStart(2,'0')+' / '+spaces.length;
    refreshPath();map();update();
  }
  function update(){
    const g=game,{light:l,mode:m}=g;
    const play=m==='play',won=m==='won',finished=won&&g.level===spaces.length-1;
    const moves=g.history.length;
    let message=room().intro;
    let label=l.coverage+'% shaded',button='Walk';
    if(g.hint)message=room().tip+' Match the rings.';
    if(g.warn)message=l.asleep.length&&!l.gaps.length?'The flower needs light. Leave a sunlit slit above the ledge.':'A bright gap stopped the crossing. Look for the ×.';
    if(l.asleep.length&&!l.gaps.length){
      message=g.hint?message:'The path is safe. Let the closed flower see a beam of light.';
      label='Flower in shadow';
    }
    if(l.ready){label='Safe to cross';message='The path is whole. Send your paper friend across.'}
    if(m==='walk'){label='Crossing';message='Tiptoe, tiptoe…';button='Walking'}
    if(m==='ouch'){label=l.asleep.length&&!l.gaps.length?'Sleeping flower':'Caught in the light';message='Back to the start in a moment.';button='Oops'}
    if(won){
      if(g.final){
        label='Curtain call';
        message='All '+spaces.length+' rooms crossed! Replay to improve your best.';
        button='Replay';
      }else{
        label=moves<=room().par?'Perfect crossing':'Room clear';
        message='Across in '+moves+(moves===1?' move':' moves')+' · Best '+saved.best[g.level]+' · Par '+room().par;
        button=finished?'Unsolved room':'Next room';
      }
    }
    if($('state').textContent!==label)$('state').textContent=label;
    if($('help').textContent!==message)$('help').textContent=message;
    if($('action').textContent!==button)$('action').textContent=button;
    $('go').disabled=!play&&!won;
    $('go').classList.toggle('ready',l.ready||won);
    $('hint').disabled=!play;
    $('hint').setAttribute('aria-pressed',String(g.hint));
    $('hintText').textContent=g.hint?'Hide hint':'Hint';
    $('undo').disabled=!g.history.length||!play;
    $('moves').textContent=moves+' / '+room().par;
    $('moves').parentElement.title='Moves used / par'+(saved.best[g.level]!=null?' · Best '+saved.best[g.level]:'');
    $('panel').dataset.state=won?'won':l.ready?'ready':m;
    const p=g.selected;
    const same=g.movable.filter(o=>name(o)===name(p));
    const which=same.length>1?' '+(same.indexOf(p)+1):'';
    $('piece').textContent=name(p)+which;
    $('piece').setAttribute('aria-label','Selected '+name(p)+which+'. Choose next piece');
    $('piece').disabled=!play||g.movable.length===1;
    $('decrease').textContent=p.vertical?'↑':'←';
    $('increase').textContent=p.vertical?'↓':'→';
    $('decrease').disabled=$('increase').disabled=!play;
    $('decrease').setAttribute('aria-label','Slide '+name(p)+(p.vertical?' up':' left'));
    $('increase').setAttribute('aria-label','Slide '+name(p)+(p.vertical?' down':' right'));
    canvas.setAttribute('aria-label',room().title+'. '+message+' Selected '+name(p)+which+'. Use arrows to move, Tab to change piece and Enter to walk.');
    canvas.style.cursor=g.drag?'grabbing':g.hover&&play?'grab':'default';
  }
  function select(step){
    const choices=game.movable;
    game.selected=choices[(choices.indexOf(game.selected)+step+choices.length)%choices.length];
    game.hover=null;update();sound.play('tick');
  }
  function focusStage(){
    if(document.activeElement!==canvas)canvas.focus({preventScroll:true});
  }
  function setPosition(p,position){
    const [lo,hi]=p.rail;
    let v=clamp(Math.round(position),lo,hi);
    if(v===value(p))return;
    p[axis(p)]=v;
    game.warn=false;refreshPath();update();
  }
  function remember(before){
    if(before.some((n,i)=>n!==value(game.movable[i]))){
      game.history.push(before);
      if(!game.light.ready)sound.play('drop');
    }
    update();
  }
  function undo(){
    if(game.mode!=='play')return;
    stopInput();
    const before=game.history.pop();if(!before)return;
    game.movable.forEach((p,i)=>{
      if(before[i]!==value(p))game.selected=p;
      p[axis(p)]=before[i];
    });
    game.warn=false;refreshPath();update();sound.play('undo');
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*540/r.height};
  }
  function hit({x,y}){
    let best=null,small=Infinity;
    for(const p of game.movable){
      const width=p.lamp?64:p.w/2+12;
      const top=p.y-(p.lamp?94:Math.min(p.y-Optics.WALL-20,p.w*(p.kind==='plant'?.86:.68)))-8;
      if(y<top||y>p.y+(p.lamp?49:42)||Math.abs(x-p.x)>width)continue;
      const d=Math.hypot(x-p.x,y-p.y);
      if(d<small){small=d;best=p}
    }
    return best;
  }
  function onRail({x,y}){
    return game.movable.find(p=>{
      const [lo,hi]=p.rail,dy=p.lamp?27:16;
      const along=p.vertical?y-dy:x;
      const across=p.vertical?x-p.x:y-p.y-dy;
      return along>=lo-10&&along<=hi+10&&Math.abs(across)<18;
    });
  }
  function dragPosition(d,pos){
    const raw=d.origin+pos[d.key]-d.start;
    const target=d.p.rail[2];
    const near=game.hint&&Math.abs(raw-target)<(d.p.vertical?6:11);
    setPosition(d.p,near?target:raw);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(game.mode!=='play'||game.drag||e.button!==0)return;
    const q=point(e),direct=hit(q),p=direct||onRail(q);if(!p)return;
    e.preventDefault();stopInput();
    focusStage();
    canvas.setPointerCapture(e.pointerId);
    game.selected=p;
    game.hover=p;
    const key=axis(p);
    game.drag={id:e.pointerId,p,key,before:snapshot(),start:q[key],origin:direct?value(p):q[key]-(p.vertical?16:0)};
    if(!direct)dragPosition(game.drag,q);
    sound.play('pick');update();
  });
  canvas.addEventListener('pointermove',e=>{
    if(game.mode!=='play')return;
    const q=point(e),d=game.drag;
    if(d){
      if(d.id===e.pointerId)dragPosition(d,q);
    }else if(e.pointerType!=='touch'){
      const h=hit(q)||onRail(q);if(h!==game.hover){game.hover=h;canvas.style.cursor=h?'grab':'default'}
    }
  });
  function drop(e){
    const d=game.drag;if(!d||e&&e.pointerId!==d.id)return;
    game.drag=null;
    if(canvas.hasPointerCapture(d.id))canvas.releasePointerCapture(d.id);
    game.hover=null;
    remember(d.before);
  }
  canvas.addEventListener('pointerup',drop);
  canvas.addEventListener('pointercancel',drop);
  canvas.addEventListener('lostpointercapture',drop);
  canvas.addEventListener('pointerleave',()=>{if(!game.drag)game.hover=null});
  function stopInput(){
    drop();
    if(hold){clearTimeout(hold.timer);const old=hold;hold=null;remember(old.before)}
    if(keys){const old=keys;keys=null;remember(old)}
  }
  function move(dir,fine){
    const p=game.selected;
    const inc=fine?1:p.vertical?2:6;
    setPosition(p,value(p)+dir*inc);
  }
  for(const [id,direction] of [['decrease',-1],['increase',1]]){
    const b=$(id);
    b.onpointerdown=e=>{
      if(game.mode!=='play'||e.button!==0)return;
      stopInput();b.setPointerCapture(e.pointerId);
      hold={before:snapshot()};
      const repeat=()=>{if(!hold)return;move(direction,false);hold.timer=setTimeout(repeat,53)};
      move(direction,true);hold.timer=setTimeout(repeat,255);
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(hold)stopInput()};
    b.onclick=e=>{if(e.detail===0&&game.mode==='play'){const a=snapshot();move(direction,true);remember(a)}};
  }
  $('piece').onclick=()=>{stopInput();select(1)};
  function act(){
    if(game.mode==='won'){
      if(game.final){load(0);sound.play('pick');return}
      let next=game.level+1;
      if(next===spaces.length)next=Math.max(0,spaces.findIndex((r,i)=>saved.best[i]==null));
      load(next);sound.play('pick');return;
    }
    if(game.mode!=='play')return;
    stopInput();game.mode='walk';game.timer=0;game.hover=null;game.warn=false;
    sound.play('walk');update();
  }
  function rewind(){load(game.level);sound.play('undo')}
  function hint(){if(game.mode==='play'){game.hint=!game.hint;game.warn=false;sound.play('tick');update()}}
  $('hint').onclick=hint;$('go').onclick=act;$('restart').onclick=rewind;$('undo').onclick=undo;
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    const k=e.key.toLowerCase();
    if(k==='tab'&&e.target===canvas&&game.mode==='play'&&game.movable.length>1){
      const i=game.movable.indexOf(game.selected);
      if(e.shiftKey?i>0:i<game.movable.length-1){e.preventDefault();stopInput();select(e.shiftKey?-1:1)}
      return;
    }
    if(k.startsWith('arrow')&&game.mode==='play'&&!game.drag){
      e.preventDefault();focusStage();if(!keys)keys=snapshot();game.hover=null;
      move(k==='arrowleft'||k==='arrowup'?-1:1,e.shiftKey);return;
    }
    if(e.repeat)return;
    if((k===' '||k==='enter')&&e.target.tagName!=='BUTTON'){e.preventDefault();act()}
    else if(k==='r')rewind();
    else if(k==='z')undo();
    else if(k==='h')hint();
    else if(k==='m')$('sound').click();
    else if((k==='q'||k==='e')&&game.mode==='play'){stopInput();focusStage();select(k==='e'?1:-1)}
  });
  document.addEventListener('keyup',e=>{if(keys&&e.key.startsWith('Arrow'))stopInput()});
  window.addEventListener('blur',stopInput);
  function win(){
    const n=game.level;
    game.mode='won';game.px=921;game.timer=0;
    const newlySolved=saved.best[n]==null;
    saved.best[n]=Math.min(saved.best[n]??Infinity,game.history.length);
    game.best=saved.best[n];
    game.perfect=spaces.filter((r,i)=>saved.best[i]!=null&&saved.best[i]<=r.par).length;
    game.final=(newlySolved||n===spaces.length-1)&&spaces.every((r,i)=>saved.best[i]!=null);
    save();sound.play(game.final?'finish':'arrive');
    map();update();
  }
  let last=0,inView=true,animation=0;
  function resume(){
    if(!animation&&inView&&!document.hidden)animation=requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',resume);
  if('IntersectionObserver' in window){
    const visibility=new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting;
      if(inView)resume();
    });
    visibility.observe(canvas);
  }
  function frame(ms){
    animation=0;
    if(!inView||document.hidden)return;
    const idle=!game.drag&&game.spark>1.3&&(game.mode==='play'||game.mode==='won'&&game.timer>3);
    if(idle&&ms-last<31){resume();return}
    const dt=Math.max(0,Math.min(.069,(ms-last)/1000));
    last=ms;game.timer+=dt;game.spark+=dt;
    const goal=game.light.ready?1:0;
    game.door+=(goal-game.door)*Math.min(1,dt*7);
    if(game.mode==='walk'){
      game.px+=dt*(reduced.matches?870:301);
      if(!game.light.ready&&game.px>=game.light.stop){
        game.px=game.light.stop;game.timer=0;game.mode='ouch';game.warn=true;sound.play('trip');update();
      }else if(game.px>=921)win();
    }else if(game.mode==='ouch'){
      if(game.timer>.42)game.px=Math.max(74,game.px-dt*1720);
      if(game.timer>.49&&game.px<=74){game.mode='play';update()}
    }
    theatre.render(game,reduced.matches&&game.mode==='play'?0:ms*.001);
    resume();
  }
  load(saved.level);
  resume();
})();

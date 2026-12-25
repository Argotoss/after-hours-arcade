'use strict';

const $ = id => document.getElementById(id);
const canvas = $('gallery');
const art = new GalleryArt(canvas);
const panel = $('panel');
const keys = new Set();
const turns = new Map();
const historyOfRun = [];
let game, dialogMode='', lastFrame=0, pointer=null;

function setText(node,value) {
  if (node.textContent!==value) node.textContent=value;
}
function resetInputs() {
  keys.clear();
  turns.clear();
  pointer=null;
  $('ccw').classList.remove('down');
  $('cw').classList.remove('down');
}
function startRoom(index) {
  resetInputs();
  if (panel.open) panel.close();
  dialogMode='';
  historyOfRun.length=index;
  game=new Heist(index);
  art.particles.length=0;
  art.setup(index);
  $('roman').textContent=['I','II','III'][index];
  $('number').textContent='Gallery 0'+(index+1)+' / 03';
  $('room').textContent=game.room.name;
  $('gems').innerHTML=Array.from({length:game.total},()=>
    '<svg><use href="#gemIcon"/></svg>').join('');
  $('live').textContent='Gallery '+(index+1)+'. '+game.room.name+'. Collect '+game.total+' diamonds.';
  lastFrame=0;
  render(0);
}
function helpLine() {
  if (game.link && !game.unlocked) return 'Shadows linked! Use Slip to cross instantly.';
  if (game.noticeTime>0) return game.notice;
  if (!game.started) return [
    'Follow the dark path to the first diamond.',
    'Cast a shadow through the gold fence to cross.',
    'Watch both fences. Look for a shadow slip.'
  ][game.index];
  if (!game.sheltered && !game.travel) return 'In the light! Get back into a shadow.';
  if (game.unlocked) return 'Aim your shadow at the open door.';
  if (game.active.still>0) return 'Shadow held. Move before it turns again.';
  if (game.atPad) return 'Turn your shadow toward the next diamond.';
  return 'Stay in the shade. Each plinth is a checkpoint.';
}
function render(dt) {
  art.draw(game,dt);
  const title=game.unlocked ? 'Escape through the door' :
    game.taken ? game.taken+' of '+game.total+' diamonds' :
    game.total===2 ? 'Steal both diamonds' : 'Steal all three diamonds';
  setText($('objective'),title);
  setText($('instruction'),helpLine());
  Array.from($('gems').children).forEach((el,i)=>el.classList.toggle('full',i<game.taken));
  const lit=!game.sheltered && !game.travel;
  const exposure=Math.round(game.exposure*100);
  if ($('exposure').getAttribute('aria-valuenow')!==String(exposure)) {
    $('exposure').setAttribute('aria-valuenow',String(exposure));
    $('fill').style.transform='scaleX('+game.exposure+')';
  }
  $('exposure').classList.toggle('lit',lit);
  $('exposure').classList.toggle('danger',lit && exposure>60);
  setText($('status'),lit ? 'Exposed':game.travel?.kind==='alarm' ? 'Spotted':'Hidden');
  $('slip').classList.toggle('ready',Boolean(game.link));
  const slipLabel=game.link ? 'Shadow slip ready' : 'Shadow slip, waiting for two shadows to meet';
  if ($('slip').getAttribute('aria-label')!==slipLabel) {
    $('slip').setAttribute('aria-label',slipLabel);
    if (game.link) $('live').textContent='Shadows linked. Press Space to slip between plinths.';
  }
}
function closePanel() {
  panel.close(); dialogMode='';
  lastFrame=0;
  canvas.focus({preventScroll:true});
}
function action(text,fn,primary=false) {
  const b=document.createElement('button');
  b.textContent=text;
  if (primary) {
    b.className='primary';
    b.insertAdjacentHTML('beforeend','<svg><use href="#nextIcon"/></svg>');
  }
  b.addEventListener('click',fn);
  $('actions').append(b);
  return b;
}
function showPanel(mode) {
  if (panel.open) return;
  resetInputs();
  dialogMode=mode;
  $('contents').replaceChildren();
  $('actions').replaceChildren();
  $('close').hidden=mode==='win';
  $('close').style.display=mode==='win'?'none':'inline-flex';
  let primary;
  if (mode==='guide') {
    $('category').textContent='Field notes';
    $('modalTitle').textContent='How to play';
    $('contents').append($('guideText').content.cloneNode(true));
    primary=action('Back to the gallery',closePanel,true);
  } else if (mode==='pause') {
    $('category').textContent=game.room.name;
    $('modalTitle').textContent='Heist paused';
    $('contents').innerHTML='<p>The lights and sculptures are frozen. Your diamonds are safe.</p>';
    action('Restart gallery',()=>startRoom(game.index));
    primary=action('Resume',closePanel,true);
  } else {
    const final=game.index===GALLERIES.length-1;
    const records=final ? historyOfRun:[game];
    const total=key=>records.reduce((sum,r)=>sum+r[key],0);
    const alarms=total('alarms');
    $('category').textContent=final?'All three galleries':game.room.name;
    $('modalTitle').textContent=final ? 'Catalogue complete' : 'Gallery cleared';
    const copy=final ?
      (alarms===0 ? 'Seven diamonds and not a single alarm. A flawless heist.' :
        'All seven diamonds are yours. The museum closes behind you.') :
      (alarms===0 ? 'A clean escape. No alarms in this gallery.' : 'The diamonds are safe. The next gallery awaits.');
    $('contents').innerHTML='<p>'+copy+'</p><div class="stats">'+
      '<div><strong>'+total('elapsed').toFixed(1)+'s</strong>Time</div>'+
      '<div><strong>'+alarms+'</strong>Alarms</div>'+
      '<div><strong>'+total('slips')+'</strong>Slips</div></div>'+
      (final ? '' : '<p class="note">'+(game.index===0 ?
        'Ahead, a gold fence blocks your path. Aim a shadow through it to open a gap.' :
        'The last room has two fences. Point two shadows at each other and use Slip to cross in a blink.')+'</p>');
    action('Retry gallery',()=>startRoom(game.index));
    primary=action(final ? 'Play again':'Next gallery',()=>startRoom(final ? 0:game.index+1),true);
  }
  panel.showModal();
  primary.focus({preventScroll:true});
}
panel.addEventListener('cancel',e=>{
  e.preventDefault();
  if (dialogMode!=='win') closePanel();
});
panel.addEventListener('click',e=>{
  if (e.target!==panel || dialogMode==='win') return;
  const box=panel.getBoundingClientRect();
  if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) closePanel();
});
$('close').onclick=closePanel;
$('guide').onclick=()=>showPanel('guide');
$('restart').onclick=()=>{ startRoom(game.index); canvas.focus({preventScroll:true}); };
$('pause').onclick=()=>showPanel('pause');
$('slip').onclick=()=>{ game.slip(); canvas.focus({preventScroll:true}); };

const directionKeys=['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d','q','e'];
const held = key => keys.has(key) ? 1:0;
window.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k=e.key.toLowerCase();
  if (panel.open) {
    if (!e.repeat && ((dialogMode==='pause' && k==='p') || (dialogMode==='guide' && k==='?'))) {
      e.preventDefault(); closePanel();
    }
    return;
  }
  if (directionKeys.includes(k)) {
    e.preventDefault();
    keys.add(k);
    if (k==='q' || k==='e') $(k==='q'?'ccw':'cw').classList.add('down');
  } else if (!e.repeat) {
    if (k==='r') startRoom(game.index);
    else if (k==='p'||k==='escape') { e.preventDefault(); showPanel('pause'); }
    else if (k==='?' || k==='h') { e.preventDefault(); showPanel('guide'); }
    else if (k===' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); game.slip(); }
  }
});
window.addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  keys.delete(k);
  if (k==='q'||k==='e') $(k==='q'?'ccw':'cw').classList.remove('down');
});
for (const [id,dir] of [['ccw',-1],['cw',1]]) {
  const b=$(id);
  b.addEventListener('pointerdown',e=>{
    if (e.button!==0) return;
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    turns.set(e.pointerId,dir);
    b.classList.add('down');
    // A quick tap still advances the bearing even between animation frames.
    game.aim(game.active.angle+dir*.045);
    canvas.focus({preventScroll:true});
  });
  const release=e=>{ turns.delete(e.pointerId); b.classList.remove('down'); };
  for (const event of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(event,release);
  b.addEventListener('click',e=>{
    if (e.detail===0) game.aim(game.active.angle+dir*Math.PI/12);
  });
}
function hitPlinth(s,p) {
  const a=art.screen(s);
  return distance(a,p)<=RADIUS+10 || (Math.abs(a.x-p.x)<43 && p.y<a.y && p.y>a.y-116);
}
canvas.addEventListener('pointerdown',e=>{
  if (e.button!==0 || pointer || game.travel) return;
  e.preventDefault();
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  const pos=art.pointer(e);
  pointer={id:e.pointerId,pos,canAim:hitPlinth(game.active,pos),aiming:false};
});
canvas.addEventListener('pointermove',e=>{
  if (!pointer || e.pointerId!==pointer.id || !pointer.canAim) return;
  const pos=art.pointer(e);
  if (distance(pos,pointer.pos)>9) pointer.aiming=true;
  if (pointer.aiming && distance(pos,art.screen(game.active))>8) {
    game.aim(bearing(game.active,art.world(pos)));
    game.target=null;
  }
});
canvas.addEventListener('pointerup',e=>{
  if (!pointer || e.pointerId!==pointer.id) return;
  const pos=art.pointer(e);
  const aim=pointer.canAim && (pointer.aiming || distance(pos,pointer.pos)>9);
  pointer=null;
  if (aim) {
    if (distance(pos,art.screen(game.active))>8) game.aim(bearing(game.active,art.world(pos)));
    return;
  }
  const pad=game.pads.find(s=>hitPlinth(s,pos));
  const dest=pad || (hitPlinth(game.door,pos) ? game.door:art.world(pos));
  game.moveTo(dest);
});
canvas.addEventListener('lostpointercapture',e=>{ if (pointer?.id===e.pointerId) pointer=null; });
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function autoPause() {
  resetInputs();
  if (game.started && !game.complete && !panel.open) showPanel('pause');
}
window.addEventListener('blur',autoPause);
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) autoPause();
  lastFrame=0;
});
window.addEventListener('pagehide',autoPause);
new ResizeObserver(()=>{
  art.setup(game.index);
  render(0);
}).observe(canvas);
function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden || panel.open) return;
  if (lastFrame && now-lastFrame < (game.started || keys.size ? 14:40)) return;
  const dt=lastFrame ? Math.min((now-lastFrame)/1000,.080):0;
  lastFrame=now;
  const x=held('arrowright')+held('d')-held('arrowleft')-held('a');
  const y=held('arrowdown')+held('s')-held('arrowup')-held('w');
  const turn=Math.sign(held('e')-held('q')+Array.from(turns.values()).reduce((a,b)=>a+b,0));
  const steps=Math.max(1,Math.ceil(dt*120));
  for (let i=0;i<steps;i++) {
    game.tick(dt/steps,art.tall ? y:x,art.tall ? -x:y,turn);
  }
  if (art.tall && x) game.facing=Math.sign(x);
  for (const event of game.events.splice(0)) {
    art.burst(event.kind,event.point);
    if (event.kind==='alarm') $('live').textContent='Spotted. You are returning to the last plinth.';
    if (event.kind==='gem') $('live').textContent=game.taken+' of '+game.total+' diamonds collected.'+(game.unlocked?' Exit open.':'');
    if (event.kind==='slip') $('live').textContent='Shadow slip.';
  }
  render(dt);
  if (game.complete) {
    historyOfRun[game.index]={elapsed:game.elapsed,alarms:game.alarms,slips:game.slips};
    showPanel('win');
  }
}
startRoom(0);
requestAnimationFrame(animate);

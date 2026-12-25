/* One editable input tape, any number of sealed ones, and a disposable preview.
   The same Clockwork.step drives live play, scrubbing and the victory reel. */
(function(){
'use strict';
const C=Clockwork,M=Museum,levels=Galleries.concat(Contracts,Natural.level);
const expeditionId=levels.length-1;
Exhibits.push({
  art:Hatchling.card,
  note:'Until yesterday this amber egg was the only specimen on display that could hear the fossil organ. The curator discovered a second listener when the shell split.',
  find:'The seal has a row of tiny tooth marks. The new arrival insists it came from the biscuit tin.'
});
const $=id=>document.getElementById(id);
const art=$('gallery'),panel=$('panel'),seek=$('seek'),slotList=$('slots');
const pad=n=>String(n).padStart(2,'0');
const time=(t,tenths=true)=>pad(Math.floor(t/1200))+':'+pad(Math.floor(t/20)%60)+(tenths?'.'+Math.floor(t%20/2)+(t%2?'5':''):'');
const precise=t=>(t/20).toFixed(2).replace(/0$/,'')+'s';
const ico=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const change=(el,txt)=>{if(el.textContent!==txt)el.textContent=txt;};
const key='ninth-thief.gallery.v1', blank=()=>({version:1,index:0,runs:[]});
const fresh=l=>({active:0,tapes:Array(l.crew).fill(null),parked:{},draft:'',best:null});
let book=blank(),local=true;
function validTape(s,l) { return typeof s==='string' && s.length<=l.time*C.HZ && /^[UDLRX.]*$/.test(s); }
function validReplay(a,l) {
  return a && Array.isArray(a.tapes) && a.tapes.length===l.crew && a.tapes.some(Boolean) &&
    a.tapes.every(s=>s===null||validTape(s,l)) && Number.isInteger(a.t) && a.t>=1 && a.t<=l.time*C.HZ;
}
function validRun(r,l) {
  return r && Number.isInteger(r.active) && r.active>=-1 && r.active<l.crew &&
    Array.isArray(r.tapes) && r.tapes.length===l.crew && r.tapes.every(s=>s===null||validTape(s,l)) &&
    validTape(r.draft,l) && (r.active>=0 || r.tapes.every(Boolean));
}
try {
  const b=JSON.parse(localStorage.getItem(key));
  if(b && b.version===1 && Array.isArray(b.runs) && Number.isInteger(b.index) && levels[b.index]){
    book.index=b.index;
    if(Number.isInteger(b.returnTo)&&b.returnTo>=0&&b.returnTo<expeditionId)book.returnTo=b.returnTo;
    levels.forEach((l,i)=>{
      const r=b.runs[i];
      if(!validRun(r,l))return;
      if(r.best) {
        const a=r.best;
        if(!validReplay(a,l)||!Number.isInteger(a.crew)||a.crew<1||a.crew>l.crew||![1,2,3].includes(a.medals))r.best=null;
      }
      if(l.natural){
        const cuts={};
        for(const {id} of Natural.tricks)if(validReplay(r.cuts?.[id],l))cuts[id]=r.cuts[id];
        r.cuts=cuts;
      }
      if(!Number.isInteger(r.fastest)||r.fastest<1||r.fastest>l.time*C.HZ)delete r.fastest;
      if(!Number.isInteger(r.smallest)||r.smallest<1||r.smallest>l.crew)delete r.smallest;
      if(!r.parked || typeof r.parked!=='object' ||
         Object.values(r.parked).some(s=>!validTape(s,l)))r.parked={};
      book.runs[i]=r;
    });
    book.stepping=typeof b.stepping==='boolean'?b.stepping:undefined;
  }
} catch {local=false;}
function save() {
  try {localStorage.setItem(key,JSON.stringify(book));local=true;}catch{local=false;}
  change($('saved'),local?'Saved locally':'Session only');
}
let l,r,w,preview=null,reel=null,running=false,fast=false,hover=null,trail=[],queued='',held=[],undoStack=[];
const edits=new Map();
let audio=false,last=0,elapsed=0,frameId=0,drawAt=0,toastTimer,dialogType='',nowSeconds=0;
let stopAt=0,finishWalk=false;
const stepping=()=>book.stepping??matchMedia('(pointer:coarse) and (max-width: 700px)').matches;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const playing=()=>reel?reel.world:w;
const shown=()=>preview||playing();
const actor=world=>world.team.find(a=>a.i===r.active);
const live=()=>r.tapes.map((s,i)=>i===r.active?r.draft:s);
const current=()=>reel?reel.tapes:live();
const activeCount=list=>list.filter(s=>s!==null).length;
const dares=[
  ['All that glitters','Pocket the seal before lifting the Moonstone.',
    v=>v.seal && v.events.findIndex(e=>e.type==='seal')<v.events.findIndex(e=>e.type==='loot')],
  ['A hair’s breadth','Cross within half a second of a beam switching.',
    v=>!!v.closeCall],
  ['Solo flight','Get out with the bird using just one thief.',
    v=>v.team.length===1],
  ['Dead circuit','Spend the seal to wedge the lightning console.',
    v=>v.wedge==='S'],
  ['Three’s company','Leave one of the four crew slots empty.',
    v=>v.team.length<=3],
  ['Sold in four','Keep the gold seal with four thieves or fewer.',
    v=>v.seal&&v.team.length<=4],
  ['On tiptoe','Leave every pane of glass intact.',
    v=>!Object.keys(v.broken).length],
  ['Pocket watch','Take both watches with one thief.',
    v=>v.team.length===1],
  ['Encore','Sound the bell and wedge a lock in one getaway.',
    v=>v.wedge && v.events.some(e=>e.type==='noise'&&e.detail.startsWith('Bell'))],
  ['Fossil fuel','Escape alone without spending the gold seal.',
    v=>v.team.length===1 && !v.wedge]
];
const actOn=a=>a&&l.plateAt[C.id(a.x,a.y)];
const canWedge=world=>world.seal && world.collector===r.active && actOn(actor(world));
const free=()=>r.tapes.findIndex((s,i)=>s===null&&i!==r.active);
function toast(message,ms=2000) {
  clearTimeout(toastTimer);
  const el=$('toast');
  el.hidden=!message;
  if(!message)return;
  change(el,message);
  toastTimer=setTimeout(()=>{el.hidden=true;},ms);
}
function freeze(clear=true) {
  running=fast=false;elapsed=0;last=0;stopAt=0;finishWalk=false;
  held=[];queued='';
  if(clear)trail=[];
  Score.pause();
}
function snapshot() {
  undoStack.push(JSON.stringify({active:r.active,tapes:r.tapes,parked:r.parked,draft:r.draft}));
  if(undoStack.length>24)undoStack.shift();
}
function undo() {
  if(!undoStack.length||reel?.demo)return;
  dismiss();
  Object.assign(r,JSON.parse(undoStack.pop()));
  restore();
  toast('Last edit undone');
}
function restore() {
  freeze();preview=null;reel=null;hover=null;toast('');
  w=C.play(l,live(),r.draft.length);
  // A changed echo can stop the restored take sooner than before.
  if(w.end && r.draft.length>w.t)r.draft=r.draft.slice(0,w.t);
  planPosts();setupDeck();save();hud();draw();
}
function openLevel(i,initial=false) {
  dismiss();book.index=i;
  l=levels[i];r=book.runs[i] ||= fresh(l);
  if(!edits.has(i))edits.set(i,[]);
  undoStack=edits.get(i);
  change($('title'),l.name);change($('number'),l.natural?'Special':(i<7?'Heist ':'Bonus ')+pad(i+1));
  if(!l.natural)book.returnTo=i;
  $('expedition').innerHTML=l.natural?ico('back')+'Return':Hatchling.card+'The Last Egg';
  $('expedition').title=l.natural?'Return to '+levels[book.returnTo||0].name+' (N)':'Enter the Natural History wing (N)';
  $('network').hidden=!l.natural;
  change($('par'),l.par+'s');change($('limit'),time(l.time*C.HZ,false));
  $('whistleKey').hidden=!l.guards.length;
  restore();
  if(w.end)outcome(w);
  else if(initial && w.t>0)toast('Take restored · press play to resume');
}
function retake(i=r.active) {
  if(reel?.demo){stopReel();return;}
  dismiss();if(i<0){toast('Choose a thief to retake');return;}
  if(i===r.active&&r.draft.length===0&&!reel&&!preview){toast('Ready for your first move');return;}
  snapshot();
  if(r.active!==i && r.active>=0 && r.draft)r.parked[r.active]=r.draft;
  r.active=i;r.draft=r.parked[i]||'';delete r.parked[i];
  restore();Score.fx('rewind');
  toast(r.draft?'Draft restored · thief '+(i+1):(r.tapes[i]?'Replacing':'Controlling')+' thief '+(i+1)+(r.tapes[i]?' · Record to keep':''));
}
function saveTake() {
  if(preview){preview=null;hud();draw();return;}
  if(reel){stopReel();return;}
  if(r.active<0){toast('Select a portrait to change its recording');return;}
  if(w.end){outcome(w);return;}
  if(!r.draft.length){toast('Move first. Record when you reach your post.');return;}
  const i=r.active;
  snapshot();
  r.tapes[i]=r.draft;r.active=free();
  r.draft=r.parked[r.active]||'';delete r.parked[r.active];
  restore();Score.fx('record');
  toast('Thief '+(i+1)+' recorded · '+precise(r.tapes[i].length),1600);
  if(r.active<0) startReel(r.tapes,false);
}
function setupDeck() {
  slotList.replaceChildren();
  slotList.parentElement.classList.toggle('crowded',l.crew>3);
  const list=reel?reel.tapes:r.tapes;
  list.forEach((s,i)=>{
    const b=document.createElement('button'),c=document.createElement('canvas'),num=document.createElement('small');
    const active=i===r.active&&!reel, parked=!reel&&r.parked[i];
    b.className='slot '+(active?'current':s!==null?'ghost':parked?'parked':'empty');
    b.dataset.thief=i;
    b.title='Thief '+(i+1)+(active?' · Retake (R)':parked?' · Resume draft':s!==null?' · '+precise(s.length)+' · Re-record':' · Select');
    b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(active));b.style.setProperty('--tone',M.cast[i]);
    c.width=34;c.height=29;c.setAttribute('aria-hidden','true');
    M.portrait(c,i,!active);num.textContent=i+1;b.append(c,num);
    if(reel?.demo)b.disabled=true;
    else b.onclick=()=>retake(i);
    slotList.append(b);
  });
  const max=reel?reel.length:l.time*C.HZ;
  seek.max=max;
  const marks=$('marks');marks.replaceChildren();
  function mark(t,k) {
    const m=document.createElement('i');m.style.left=(100*t/max)+'%';
    if(k!==undefined){m.className='tick';m.style.setProperty('--tone',M.cast[k]);}
    marks.append(m);
  }
  for(let t=100;t<max;t+=100)mark(t);
  list.forEach((s,i)=>{if(s&&s.length<=max&&(i!==r.active||reel))mark(s.length,i);});
  change($('limit'),time(max,false));
}
function guidance(world) {
  const a=actor(world),p=actOn(a);
  const exhibit=l.jewel.replace(/^The /,'');
  if(reel?.demo)return reel.demo.cue(world);
  if(preview)return preview.end?('Preview · '+(preview.end.type==='fail'?preview.end.reason:'Clean getaway')):'Preview · Play from here or return to your take.';
  if(reel)return reel.win?'The getaway · Watch every thief move together.':'Crew rehearsal · Choose a portrait to re-record.';
  if(world.end)return world.end.type==='win'?'The exhibit is yours. Watch the replay or plan another heist.':world.end.reason+' · Retake or rewind the timeline.';
  if(r.active<0)return 'All thieves recorded. Pick one to change their route.';
  if(l.natural) {
    const n=world.net;
    const bearer=world.team.find(b=>b.i===world.carrier);
    if(bearer&&bearer.x<12)return 'Bring the <strong>hatchling</strong> to the exit on the left.';
    if(Natural.roaring(world))return '<strong>Blackout · '+(Math.ceil((n.until-world.t)/10)/2)+'s</strong> '+(!bearer?'Steal the egg while the guard investigates.':n.hardS?'Take the hatchling back to the exit.':'Cross back before the beams return!');
    if(bearer){
      const secs=Math.ceil((n.call+Natural.CHIRP-world.t)/20);
      return (n.linked&&n.copies<2?'The dodo will cover the next chirp.':'The guard will hear the next chirp.')+' <strong>'+secs+'s to go</strong>.';
    }
    if(canWedge(world))return 'Use <strong>Wedge</strong> to hold this switch with the gold seal, or keep it.';
    if(p?.key==='S'){
      if(world.wedge==='S'&&n.patch!==null)return 'The seal holds the console. Go get the <strong>Amber Egg</strong>.';
      if(n.patch!==null&&n.driver===null&&!posts.A)return 'The intercom needs a dodo. <strong>Record</strong> here, then step on the bird.';
      if(n.patch!==null)return 'Intercom patched. <strong>Record</strong> this thief to keep it connected.';
      return 'Power cut. Press <strong>Patch PA</strong> to put the dodo on the intercom.';
    }
    if(n.linked)return 'The guard heard the quack. Steal the <strong>Amber Egg</strong>.';
    if((n.hardS||posts.S)&&(Natural.inFlight(world)||posts.A||world.down.A))return 'Follow your echo’s timing. Steal the <strong>Amber Egg</strong>.';
    if(!p&&!world.down.A&&n.driver===null)return a&&C.at(l.start,a.x,a.y)?'Step right onto the <strong>wind-up dodo</strong> to send it to A.':'Wind the <strong>dodo</strong> near the entrance, or tap the skeleton to play its organ.';
    if(!p&&!world.down.S&&n.driver!==null)return 'Go to the <strong>lightning console</strong> below the key, or play the fossil organ.';
    if(!p&&world.down.A&&world.down.S)return 'Gate open. Take the <strong>Amber Egg</strong> and return to the exit.';
  }
  if(world.carrier>=0)return world.carrier===r.active?'You have the '+exhibit+'. Get back to the <strong>exit</strong>.':'Thief '+(world.carrier+1)+' has the exhibit. Keep the route open.';
  if(canWedge(world))return 'Spend the seal to <strong>hold this switch</strong>, or record here.';
  if(p && world.wedge!==p.key)return (p.key==='S'?'Power cut.':'Plate '+p.key+' held.')+' <strong>Record</strong> to keep this thief here.';
  if(book.index===0) {
    if(!r.tapes.some((s,i)=>s&&i!==r.active)) return 'Move onto the glowing <strong>A</strong> plate to open the gate.';
    if(!world.down.A&&world.t>Math.max(...r.tapes.map(s=>s?.length||0)))return 'The gate is shut. Select the first thief and finish on A.';
    if(!posts.A && !world.down.A)return 'The recorded thief missed A. Select their portrait to try again.';
    return world.down.A?'Gate open. Steal the <strong>Moonstone</strong>.':'Your echo will hold the gate. Steal the <strong>Moonstone</strong>.';
  }
  if(book.index===2 && !r.tapes.some(Boolean)&&!world.events.some(e=>e.type==='noise'))return 'Ring the <strong>bell</strong> up north to lure the guard away.';
  if(book.index===7 && !world.down.A && !world.down.S) return 'Take the <strong>seal</strong>. Wedge A for speed or cut the power for a safe route.';
  if(book.index===8 && !world.down.A && !posts.A) return 'Take the <strong>seal</strong> north of you, then wedge A to open the upper route.';
  const first=l.plates.find(p=>!world.down[p.key]&&!posts[p.key]);
  if(first) return first.key==='S'?'Stand on the <strong>lightning console</strong> to cut the red beams.':'Leave a thief on <strong>plate '+first.key+'</strong> to hold the lock.';
  return 'Steal the <strong>'+exhibit+'</strong> and return to the exit.';
}
let posts={};
function planPosts() {
  posts={};
  const list=r.tapes.map((s,i)=>i===r.active?null:s);
  if(!list.some(Boolean))return;
  const future=C.play(l,list,Math.max(...list.map(s=>s?.length||0))+C.STEP-1);
  if(l.natural&&Natural.inFlight(future)&&!future.end){
    const until=future.t+Natural.remaining(future);
    while(!future.end&&future.t<until)C.step(future,{});
  }
  posts=future.down;
}
let lastGuide='',lastBanner='',lastPlay='',lastRecord='';
function hud() {
  const world=shown(),max=Number(seek.max);
  const guide=guidance(world);
  if(guide!==lastGuide){$('instruction').innerHTML=guide;lastGuide=guide;}
  const name=preview?'Preview':reel?.demo?'Demo':reel?'Replay':r.active<0?'All set':w.end?(w.end.type==='win'?'Escaped':'Caught'):running?'Recording':w.t?'Paused':'Ready';
  change($('state'),name);change($('who'),r.active>=0&&!reel?'Thief '+(r.active+1)+' / '+l.crew:'Crew of '+world.team.length);
  change($('time'),time(world.t));
  $('time').classList.toggle('urgent',!reel && !world.end && max-world.t<=5*C.HZ);
  change($('mode'),preview?'preview':fast?'4× wait':reel?'replay':w.t&&!running&&!w.end?(stepping()?'step':'paused'):running?'● live':'');
  $('stepMode').setAttribute('aria-pressed',String(stepping()));
  if(+seek.value!==world.t)seek.value=world.t;
  seek.style.setProperty('--progress',Math.min(100,world.t/max*100)+'%');
  seek.setAttribute('aria-valuetext',precise(world.t));
  $('fast').classList.toggle('on',fast);
  $('fast').setAttribute('aria-pressed',String(fast));
  $('play').setAttribute('aria-label',running?'Pause the heist':preview?'Play from preview time':'Play the heist');
  const playIcon=running?'pause':'play';
  if(playIcon!==lastPlay){$('play').innerHTML=ico(playIcon);lastPlay=playIcon;}
  $('undo').disabled=!undoStack.length||!!reel?.demo;
  const wedge=canWedge(w);
  $('action').hidden=!!(preview||reel||w.end||r.active<0||(!l.guards.length&&!wedge));
  const device=l.natural&&actor(w)&&Natural.action(w,actor(w));
  const verb=wedge?'Wedge':device||(l.bells.some(p=>C.at(p,actor(w)?.x,actor(w)?.y))?'Ring bell':'Whistle');
  change($('action'),verb);
  change($('keyAction'),verb);
  $('action').title=verb+' (E)';
  if(l.natural){
    $('network').dataset.signal=Natural.roaring(world)?'roar':world.net.linked?'linked':world.net.patch!==null?'armed':'';
  }
  const label=preview||reel?.demo?'Return':reel?'End replay':w.end?'Results':r.active<0?'Rehearse':'Record';
  if(label!==lastRecord){
    $('record').innerHTML=ico(label==='Record'?'record':label==='Results'?'list':label==='Rehearse'?'play':'back')+'<span>'+label+'</span><kbd>Space</kbd>';
    lastRecord=label;
  }
  change($('seal'),world.wedge?'Used':world.seal?'1 / 1':'0 / 1');
  $('seal').parentElement.classList.toggle('taken',world.seal);
  const banner=preview?(preview.end?'previewEnd':'preview'):reel?.demo?(world.t===reel.length?'lessonEnd':'lesson'):reel?(reel.win?'reel':'rehearse'):w.end?'end':w.t&&!running&&!stepping()?'pause':'';
  if(lastBanner!==banner) {
    lastBanner=banner;
    const el=$('banner');el.hidden=!banner;
    if(banner==='preview') {
      el.innerHTML='Preview <button>Play from here</button>';
      el.querySelector('button').onclick=()=>run();
    } else if(banner==='previewEnd') {
      el.innerHTML='End of route <button>Rewind 2s</button>';
      el.querySelector('button').onclick=()=>seekTo(Math.max(0,preview.t-40));
    } else if(banner==='lessonEnd'){
      el.innerHTML='Setup complete <button>Try it</button>';el.querySelector('button').onclick=stopReel;
    } else if(banner==='lesson')el.textContent='Setup demo';
    else if(banner==='reel'||banner==='rehearse')el.textContent=reel.win?'Getaway replay':'Crew rehearsal';
    else if(banner==='end'){
      el.innerHTML='<button>View results</button>';el.querySelector('button').onclick=()=>outcome(w);
    } else if(banner==='pause'){
      el.innerHTML='Paused <button>Resume</button>';el.querySelector('button').onclick=()=>run();
    }
  }
}
function draw() {
  const world=shown(),f=running?Math.min(elapsed/50,.99):0;
  const t=reduce.matches?0:nowSeconds;
  const firstTake=!preview&&!reel&&!world.end&&!world.t&&!r.tapes.some((s,i)=>s&&i!==r.active);
  const focus=firstTake?(l.natural?Natural.launch:book.index===0?l.plates[0].at:null):null;
  M.paint(art,world,{t,f,hover,trail:preview?[]:trail,active:reel?-1:r.active,reel:!!reel,focus});
}
function run(speed=false) {
  if(panel.open)return false;
  if(preview) {
    if(preview.end) {toast('Scrub back before the alarm or finish.');return false;}
    if(reel)reel.world=preview;
    else if(r.active>=0){
      snapshot();
      r.draft=r.draft.slice(0,preview.t).padEnd(preview.t,'.');
      w=preview;save();
    }else {
      const start=preview;
      startReel(r.tapes,false);
      reel.world=start;
      reel.length=Math.max(reel.length,start.t+C.STEP);
      setupDeck();hud();return true;
    }
    preview=null;trail=[];
  }
  if(!reel && w.end){outcome(w);return false;}
  if(!reel && r.active<0){startReel(r.tapes,false);return false;}
  if(reel?.demo&&reel.world.t>=reel.length)reel.world=C.play(l,reel.tapes,0);
  if(!running){last=0;elapsed=0;}
  if(speed!==fast)Score.pause();
  running=true;fast=speed;stopAt=0;finishWalk=false;
  hud();return true;
}
function togglePlay(){
  if(running){freeze(false);save();hud();draw();}
  else run();
}
function fastToggle(){
  if(fast){freeze(false);save();hud();}
  else run(true);
}
function seekTo(t) {
  freeze();
  preview=C.play(l,current(),t);
  hud();draw();
}
function act(){
  if(reel||r.active<0||(!l.guards.length&&!canWedge(shown())))return;
  trail=[];if(run()){queued='X';finishWalk=stepping();}
}
function moveKey(dir,hold) {
  if(reel||r.active<0||!run())return;
  trail=[];queued=dir;
  if(hold&&!stepping())held.push(dir);
  finishWalk=stepping();
}
function stepWait() {
  waitTicks(C.STEP);
}
function waitTicks(amount,fastWait=false) {
  if(reel||r.active<0||!run(fastWait))return;
  trail=[];held=[];queued='';stopAt=w.t+amount;
}
function toggleStep() {
  book.stepping=!stepping();
  if(stepping()&&!reel)freeze();
  save();hud();
  toast(stepping()?'Step mode · clock stops after each move':'Real time · clock runs after you move');
}
function soundEvent(e,stage) {
  if(e.type==='wedge')return Score.fx('plate');
  if(e.type==='cool')return Score.fx('click');
  if(stage.net){
    if(e.type==='loot')return;
    if(e.type==='chirp'){
      if(stage.net.voice==='masked')return;
      if(stage.net.voice==='copied')return Score.fx('quack');
    }
    if(e.type==='hatch'&&stage.net.voice==='copied')Score.fx('answer');
  }
  Score.fx(e.type);
}
function tick() {
  const stage=playing(),cmds={};
  const before=stage.events.length;
  if(reel) {
    for(const a of stage.team)cmds[a.i]=reel.tapes[a.i][stage.t];
  } else {
    const a=actor(w);
    let cmd='.';
    if(!a.left) {
      if(queued||held.length) {cmd=queued||held[held.length-1];queued='';}
      else if(trail.length) {
        const [x,y]=trail[0];
        if(C.enter(w,x,y)) {
          cmd=Object.keys(C.DIRS).find(d=>a.x+C.DIRS[d][0]===x&&a.y+C.DIRS[d][1]===y)||'.';
          trail.shift();
        } else if(!(l.natural&&Natural.inFlight(w))&&w.t>=Math.max(...r.tapes.map(s=>s?.length||0))) {
          trail=[];toast('Gate locked · check the linked plates');
        }
      }
    }
    for(const b of w.team)cmds[b.i]=b.i===r.active?cmd:r.tapes[b.i][w.t];
    r.draft+=cmd;
  }
  C.step(stage,cmds);
  const stopping=!reel&&((stopAt&&w.t>=stopAt)||(finishWalk&&!trail.length&&!actor(w).left&&!queued));
  if(!fast)Score.tick(stage.t,stage.team.length,book.index);
  for(const e of stage.events.slice(before)) {
    if(l.natural&&e.type==='loot')continue;
    if(!fast&&!stage.end&&e.type!=='blocked'&&!stopping)soundEvent(e,stage);
    if(!reel) {
      if(l.natural&&['roar','dodo','park','restore','hatch','chirp','cool','home','overload','patch','quack'].includes(e.type))toast(e.detail,1500);
      else if(e.type==='noise')toast('Thief '+(e.i+1)+' · '+e.detail+' · '+precise(e.t),1700);
      else if(e.type==='blocked')toast('Thief '+(e.i+1)+' blocked by '+e.detail+' · '+precise(e.t),1900);
      else if(e.type==='seal')toast('Gold seal pocketed · wedge a plate with E',1800);
      else if(e.type==='wedge')toast(e.detail==='S'?'Console wedged · power cut':'Plate '+e.detail+' wedged open');
      else if(e.type==='loot')toast(l.jewel+' lifted · reach the exit');
    }
  }
  if(!reel&&(stage.t%20===0||stage.events.length!==before))save();
  if(stage.end || (reel && stage.t>=reel.length)) {
    freeze();toast('');hud();draw();
    if(reel) {
      if(reel.demo)return;
      if(!reel.win&&stage.end?.type==='win'){
        reel.win=true;remember(stage,reel.tapes);save();
      }
      if(reel.win)outcome(stage,true);
      else {
        const note=stage.end?.type==='fail'?stage.end.reason+' · thief '+(stage.end.i+1)+' at '+precise(stage.t):'Rehearsal complete · select a thief to retake';
        stopReel();toast(note);
      }
    } else {
      if(stage.end.type==='win')remember();
      save();outcome(stage);Score.fx(stage.end.type);
    }
  } else if(stopping) {
    const cue=finishWalk&&stage.events.slice(before).reverse().find(e=>e.type!=='blocked');
    freeze();save();hud();draw();
    if(cue)soundEvent(cue,stage);
  }
}
function frame(now) {
  if(document.hidden)return;
  const delta=last?Math.min(150,now-last):0;last=now;
  if(running&&!panel.open) {
    elapsed+=delta*(fast?4:1);
    while(running && elapsed>=50){elapsed-=50;tick();}
    hud();
  }
  if(!panel.open && now-drawAt>=(running?16:65)) {
    nowSeconds=now/1000;drawAt=now;draw();
  }
  frameId=requestAnimationFrame(frame);
}
function remember(world=w,tapes=live()) {
  const crew=activeCount(tapes),medals=1+Number(world.seal)+Number(world.t<=l.par*20);
  if(world.seal)r.found=true;
  if(dares[book.index][2](world))r.dare=true;
  if(!r.best||medals>r.best.medals||(medals===r.best.medals&&world.t<r.best.t))r.best={tapes:tapes.slice(),t:world.t,crew,medals};
  if(l.natural){
    r.cuts||={};
    for(const {id,earned} of Natural.tricks){
      if(earned(world)&&(!r.cuts[id]||world.t<r.cuts[id].t))r.cuts[id]={tapes:tapes.slice(),t:world.t};
    }
  }
  r.fastest=Math.min(r.fastest||Infinity,world.t);
  r.smallest=Math.min(r.smallest||Infinity,crew);
}
function startReel(tapes,win=true) {
  const list=tapes.slice(),world=C.play(l,list,0);
  const result=win?C.play(l,list):null;
  if(win&&result.end?.type!=='win'){
    sheet('stale','From the vault','This route has changed','<p>The recorded inputs no longer reach the exit. Your current heist is intact.</p>',[['Back to heist',dismiss,'primary']]);
    return;
  }
  dismiss();freeze();preview=null;toast('');
  const length=win?result.t:Math.min(l.time*C.HZ,Math.max(...list.map(s=>s?.length||0))+(l.natural?Natural.FUSE:C.STEP-1));
  reel={world,tapes:list,length,win};setupDeck();run();
}
function demonstrate(demo) {
  dismiss();freeze();preview=null;toast('');
  const tapes=Array(l.crew).fill(null);tapes[0]=demo.tape;
  reel={world:C.play(l,tapes,0),tapes,length:demo.length,demo};
  setupDeck();run();
}
function stopReel() {
  dismiss();freeze();preview=null;reel=null;setupDeck();hud();draw();
  if(w.end)outcome(w);
}
function dest(e){
  const b=art.getBoundingClientRect();
  const x=(e.clientX-b.left)*624/b.width,y=(e.clientY-b.top)*320/b.height;
  if(Math.abs(x-M.sx(l.loot[0]))<19 && y>M.sy(l.loot[1])-43 && y<M.sy(l.loot[1])+10 && shown().carrier<0)return l.loot;
  if(l.natural){
    if(Math.abs(x-M.sx(7))<70&&y>M.sy(2)-38&&y<M.sy(2)+11)return Natural.piano;
    if(Math.abs(x-M.sx(3))<14&&y>M.sy(6)-21&&y<M.sy(6)+11)return Natural.launch;
  }
  if(y>297 && Math.abs(x-M.sx(l.exit[0]))<24)return l.exit;
  const i=Math.floor((x-18)/28),j=Math.floor((y-62)/24);
  return C.inside(i,j)?[i,j]:null;
}
function walk(p) {
  if(!p||panel.open||reel||r.active<0)return;
  const world=shown(),a=actor(world);
  if(!C.enter(world,...p,true)){toast('Blocked · choose a floor tile',1100);return;}
  const from=[a.tx,a.ty];
  const steps=C.path(world,from,p,false,true)||C.path(world,from,p,true,true);
  if(!steps){toast('No walkable route');return;}
  if(!steps.length){
    trail=[];held=[];queued='';
    if(l.natural&&!a.left&&Natural.control(a)&&!canWedge(world))act();
    return;
  }
  const route=[];
  let [x,y]=from;
  for(const d of steps) {
    x+=C.DIRS[d][0];y+=C.DIRS[d][1];route.push([x,y]);
    const g=l.gateAt[C.id(x,y)];
    if(g&&!C.enter(world,x,y)&&!(l.natural&&Natural.inFlight(world))&&!r.tapes.some((s,i)=>s&&i!==r.active)) {
      toast(l.natural?'Wind the dodo or play the organ to open the gate.':'Locked · leave a thief on '+g.keys.join(' and '));return;
    }
  }
  if(!run())return;
  held=[];queued='';trail=route;finishWalk=stepping();
  art.focus({preventScroll:true});
}
art.addEventListener('pointermove',e=>{hover=e.pointerType==='mouse'?dest(e):null;});
art.addEventListener('pointerleave',()=>{hover=null;});
art.addEventListener('click',e=>walk(dest(e)));
seek.addEventListener('input',()=>seekTo(+seek.value));
$('play').onclick=togglePlay;$('fast').onclick=fastToggle;
$('record').onclick=()=>r.active<0&&!preview&&!reel?startReel(r.tapes,false):saveTake();
$('action').onclick=act;$('undo').onclick=undo;
$('stepMode').onclick=toggleStep;$('wait').onclick=stepWait;$('retake').onclick=()=>retake();
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>moveKey(b.dataset.dir,false));
function toggleAudio(){
  audio=Score.enable(!audio);
  $('audio').innerHTML=ico(audio?'note':'mute');
  $('audio').setAttribute('aria-pressed',String(audio));
  $('audio').setAttribute('aria-label',audio?'Turn sound off':'Turn sound on');
  $('audio').title=audio?'Sound on (M)':'Sound off (M)';
  if(audio)Score.fx('click');
}
$('audio').onclick=toggleAudio;
const directions={arrowup:'U',w:'U',arrowdown:'D',s:'D',arrowright:'R',d:'R',arrowleft:'L',a:'L'};
document.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(),dir=directions[k];
  if(panel.open){
    if(k==='r' && dialogType==='fail'&&!e.repeat){e.preventDefault();retake();}
    return;
  }
  if((e.metaKey||e.ctrlKey||e.altKey)&&k!=='z')return;
  if(e.target===seek&&k.startsWith('arrow'))return;
  if((k===' '||k==='enter')&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
  if(dir||[' ','p','f','r','z','e','h','?','m','escape','q','t','i','n','g','.'].includes(k))e.preventDefault();
  if(e.repeat)return;
  if(dir) {
    moveKey(dir,true);art.focus({preventScroll:true});
  } else if(k===' '){$('record').click();}
  else if(k==='p'||k==='escape'){
    if(k==='escape'&&preview){preview=null;hud();draw();}
    else if(k==='escape'&&reel)stopReel();
    else if(k==='escape'&&!running)guide();
    else togglePlay();
  } else if(k==='f')run(true);
  else if(k==='r')retake();
  else if(k==='z')undo();
  else if(k==='q')toggleStep();
  else if(k==='.')stepWait();
  else if(k==='t')tapeSheet();
  else if(k==='i')landmarks();
  else if(k==='n')$('expedition').click();
  else if(k==='g'&&l.natural)$('network').click();
  else if(k==='e')act();
  else if(k==='h')choose();
  else if(k==='?')guide();
  else if(k==='m')toggleAudio();
  else if(Number(k)>0&&Number(k)<=l.crew)retake(+k-1);
});
document.addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  held=held.filter(d=>d!==directions[k]);
  if(k==='f'&&fast){fast=false;Score.pause();if(stepping()&&!reel)freeze();hud();}
});
function leave(){
  if(running) {freeze(false);hud();}
  else Score.pause();
  held=[];queued='';save();
}
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(frameId);
  if(document.hidden)leave();
  else {last=0;frameId=requestAnimationFrame(frame);}
});
window.addEventListener('pagehide',leave);
window.addEventListener('blur',leave);
function dismiss() {
  if(panel.open)panel.close();
  dialogType='';
}
function sheet(type,kicker,title,content,buttons=[]) {
  freeze(false);save();hud();draw();
  dialogType=type;
  panel.classList.toggle('wide',type==='tapes'||type==='network');
  const body=$('contents');
  body.innerHTML='<div class="overline">'+kicker+'</div><h2 id="modalName">'+title+'</h2>'+content;
  if(buttons.length) {
    const row=document.createElement('div');row.className='row';
    for(const [label,fn,style='secondary'] of buttons) {
      const b=document.createElement('button');b.innerHTML=label;b.className=style;b.onclick=fn;row.append(b);
    }
    body.append(row);
  }
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  body.querySelector('.primary')?.focus({preventScroll:true});
}
$('close').onclick=dismiss;
panel.addEventListener('click',e=>{if(e.target===panel)dismiss();});
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
function changeDelay(i,delta) {
  const s=i===r.active?r.draft:r.tapes[i];
  if(!s || (delta<0&&!s.startsWith('.'.repeat(-delta))) || s.length+delta>l.time*C.HZ)return;
  snapshot();
  const next=delta>0?'.'.repeat(delta)+s:s.slice(-delta);
  if(i===r.active)r.draft=next;
  else r.tapes[i]=next;
  const scroll=panel.scrollTop,cursor=$('scopeTime')?.valueAsNumber;
  restore();tapeSheet(cursor);panel.scrollTop=scroll;
}
function removeTape(i){
  sheet('remove','Thief '+(i+1),'Remove this recording?',
    '<p>The other thieves keep their routes. You can undo this edit with Z.</p>',[
      ['Cancel',tapeSheet],['Remove',()=>{
        dismiss();snapshot();r.tapes[i]=null;
        if(r.active<0)r.active=i;
        restore();toast('Recording removed · Z to undo');
      },'secondary danger']
    ]);
}
const describe=e=>({
  plate:e.detail==='S'?'Cut the power':'Held plate '+e.detail,
  wedge:e.detail==='S'?'Wedged the console':'Wedged plate '+e.detail,
  blocked:'Stopped at gate '+e.detail,noise:e.detail,loot:'Lifted the exhibit',
  seal:'Took the gold seal',win:'Reached the exit',fail:e.detail
})[e.type]||e.detail;
function tapeSheet(cursor) {
  const tapes=current(),max=Math.max(1,...tapes.map(s=>s?.length||0));
  const extent=reel?reel.length:Math.min(l.time*C.HZ,max+(l.natural?Natural.COOL:C.STEP));
  const schedule=l.natural?Natural.schedule(tapes,extent):null;
  const projection=schedule?.world||C.play(l,tapes,extent);
  sheet('tapes',l.name,'Crew timeline',
    '<p class="note">'+(reel?'Select an event to jump to it in the replay.':'Choose a thief to retake. Shift their start by a quarter second with − or +. Only recorded paths play alongside you.')+'</p>'+
    '<div id="rows"></div>'+
    (schedule?'<div id="schedule"></div><p class="note">Drag the line or skip between events with ‹ and ›. Preview leaves your tapes intact.'+(!reel?' The forecast extends up to nine seconds past the last input.':'')+'</p>':'')+
    '<div class="overline" style="margin-top:20px">Events · tap a time to preview</div><div id="events"></div>',
    [['Back to gallery',dismiss,'primary']]);
  if(schedule)RelayMap.timing($('schedule'),schedule,Number.isInteger(cursor)?cursor:shown().t,t=>{dismiss();seekTo(t);});
  function button(label,title,fn,disabled=false) {
    const b=document.createElement('button');b.innerHTML=label;b.title=title;b.setAttribute('aria-label',title);
    b.disabled=disabled;b.onclick=fn;return b;
  }
  tapes.forEach((s,i)=>{
    const active=!reel&&i===r.active;
    if(s===null&&(reel||!r.parked[i]))return;
    const row=document.createElement('div');row.className='track';
    row.style.setProperty('--tone',active?'#ffcd72':M.cast[i]);
    const delay=s?.match(/^[.]*/)[0].length||0;
    const tag=active?'Live':s?'Echo':r.parked[i]?'Draft':'Free';
    const left=button('<b>'+tag+' '+(i+1)+'</b>',(active?'Retake':'Edit')+' thief '+(i+1),()=>retake(i),!!reel);
    left.className='name';row.append(left);
    const bar=button('', 'Preview thief '+(i+1)+' at the end of the route',()=>{dismiss();seekTo(s.length);},!s);
    bar.className='strip';
    if(s) {
      for(const match of s.matchAll(/[UDLRX]/g)){
        const piece=document.createElement('i');piece.style.left=(100*match.index/extent)+'%';
        piece.style.width=(100*(match[0]==='X'?1:C.STEP)/extent)+'%';
        if(match[0]==='X')piece.style.background='#fff';
        bar.append(piece);
      }
    }
    const timing=document.createElement('span');timing.textContent=s?precise(s.length):'—';
    row.append(bar,timing);
    if(!reel){
      row.append(button('−','Start thief '+(i+1)+' 0.25s earlier',()=>changeDelay(i,-C.STEP),delay<C.STEP||s.length<=C.STEP));
      row.append(button('+','Delay thief '+(i+1)+' by 0.25s',()=>changeDelay(i,C.STEP),!s||s.length+C.STEP>l.time*C.HZ));
      row.append(button(ico('trash'),'Remove thief '+(i+1),()=>removeTape(i),!r.tapes[i]));
    }
    $('rows').append(row);
  });
  if(!projection.events.length)$('events').innerHTML='<p class="note">Plate presses, alarms, sounds and pickups will appear here as you move.</p>';
  for(const e of projection.events.slice(-40)) {
    const label='Thief '+(e.i+1)+' · '+describe(e)+(l.natural?' · '+square([e.x,e.y]):'');
    const b=button('<b>'+precise(e.t)+'</b><span>'+label+'</span>'+ico('arrow'),'Preview '+label+' at '+precise(e.t),()=>{
      dismiss();seekTo(Math.min(+seek.max,e.t));
    });
    b.style.setProperty('--tone',M.cast[e.i]);$('events').append(b);
  }
}
$('tapes').onclick=tapeSheet;
const square=p=>String.fromCharCode(65+Math.round(p[0]))+(1+Math.round(p[1]));
function landmarks(){
  const world=shown(),a=actor(world);
  const here=a?[a.tx,a.ty]:null;
  const heading='At '+precise(world.t)+(here&&!reel?' · Thief '+(a.i+1)+' at '+square(here):'');
  const rows=[];
  if(world.carrier<0)rows.push([l.jewel,l.loot,'Exhibit']);
  rows.push(['Exit',l.exit,world.carrier<0?'Needs exhibit':'Getaway']);
  if(l.natural)rows.push(['Dodo key',Natural.launch,world.net.parked?'On A':world.net.bird.dir?'Rolling':'Wind up'],['Fossil organ',Natural.piano,world.net.cool>world.t?'Ready at '+precise(world.net.cool):'Roar']);
  for(const p of l.plates)rows.push([p.key==='S'?'Power console':'Plate '+p.key,p.at,world.down[p.key]?'Held':'Open switch']);
  for(const p of l.bells)rows.push(['Bell',p,'All guards']);
  if(world.collector<0)rows.push(['Gold seal',l.seal,'Optional']);
  const facts=[];
  const headingName={U:'north',D:'south',L:'west',R:'east'};
  for(const g of world.guards)facts.push('Guard at '+square(C.pos(g))+' facing '+headingName[g.d]+
    (g.investigate?', investigating '+(g.source?g.source.toLowerCase()+' at ':'')+square(g.investigate)+' until '+precise(g.until):''));
  for(const b of l.beams) {
    const state=C.beam(world,b);
    facts.push('Beam '+square(b.cells[0])+'–'+square(b.cells.at(-1))+' '+(state.on?'live':'dark')+
      (state.left===Infinity?'':' for '+precise(state.left)));
  }
  sheet('landmarks','Floor plan · '+l.wing,heading,
    '<p class="note">Columns A–U run west to east, rows 1–10 north to south. Choose a destination to walk there. Watch the route for hazards.</p>'+
    '<div class="list" id="landmarks"></div>'+(facts.length?'<p>'+facts.join('<br>')+'</p>':''),
    [['Back to gallery',dismiss,'primary']]);
  for(const [name,p,detail] of rows){
    const b=document.createElement('button');b.className='choice';
    b.innerHTML='<span class="index">'+square(p)+'</span>'+name+'<span class="score">'+detail+'</span>';
    b.disabled=!!(reel||world.end||!here||C.at(p,...here));
    b.onclick=()=>{dismiss();walk(p);};$('landmarks').append(b);
  }
  if(!world.end && !reel && here) for(const beam of l.beams) {
    const pulse=C.beam(world,beam);
    if(!pulse.on||!Number.isFinite(pulse.left))continue;
    const b=document.createElement('button');b.className='choice';
    b.innerHTML=ico('clock')+' Wait for '+square(beam.cells[0])+' to go dark<span class="score">'+precise(pulse.left)+'</span>';
    b.onclick=()=>{dismiss();waitTicks(pulse.left,true);};
    $('landmarks').append(b);
  }
}
function guide() {
  sheet('guide','Field manual','How to play',
    '<p><b>1. Take a position.</b> Tap a floor tile or move with WASD or the arrows. The clock starts on your first move.</p>'+
    '<p><b>2. Record your route.</b> Press Space on a plate. Time rewinds and your echo repeats your inputs, then stays where you left it. Thieves can overlap.</p>'+
    '<p><b>3. Make the getaway.</b> Walk onto the exhibit, then return to the <em>exit</em>. Only the carrier has to leave. If any thief is caught, the take fails.</p>'+
    '<p class="note">Select any portrait or press its number to replace that route. Your old recording stays until you record again. Z undoes an edit. R retakes your current part.</p>'+
    (l.natural?'<p><b>The Last Egg.</b> Use the dodo and console together, or play the skeleton’s organ. Open Circuit (G) to inspect the wiring. N takes you back to your previous job.</p>':
      '<p class="note">N opens The Last Egg in Natural History. Press N again to return to this job.</p>'),
    [['Floor plan',landmarks],['Timing & tricks',tricks],['Got it',dismiss,'primary']]);
}
function tricks() {
  sheet('tricks','Field manual · 2','Timing & tricks',
    '<p><b>Wait.</b> P pauses. Hold F or tap the double arrows to wait at 4× speed. Scrub to preview. Play from there to replace the rest of your take, or choose Return.</p>'+
    '<p><b>Step mode (Q).</b> Pause after each move. Press the period key to wait a quarter second. Open Tapes (T) to shift a route’s start, inspect events or remove a thief.</p>'+
    '<p><b>Distract.</b> Step on a bell to draw every guard for eight seconds. Glass breaks once. A whistle (E) or breaking glass draws nearby guards for five seconds. The amber cone shows their view.</p>'+
    '<p><b>Improvise.</b> Keep the gold seal for a medal, or press E on a switch while carrying it to hold that switch permanently. A small crew earns a special mention.</p>'+
    '<p class="note">Stay clear of red beams until they go dark. The lightning console disables solid beams. Walk past displays on their floor squares.</p>',
    [['Back',guide],['Got it',dismiss,'primary']]);
}
function hint() {
  const [name,goal]=dares[book.index];
  sheet('hint',l.wing,l.name,'<p>'+l.tip+'</p><p><b>Bonus goals</b> · Keep the gold seal and finish in '+l.par+' seconds or less.</p>'+
    '<div class="dare"><b>'+(r.dare?'◆ ':'◇ ')+name+'</b> '+goal+'</div>'+
    (l.natural?'<p class="note">The guard runs faster once the egg hatches. The bar under the carrier counts down to each call. Amber means the organ will cover it, mint means the dodo will answer, and red means the guard will hear you.</p>':
      '<p class="note">Each thief can take a different route. The shortest crews and quickest escapes are saved separately.</p>'),
    [['How to play',guide],...(l.natural?[['Watch setups',playbill]]:[]),['Back to heist',dismiss,'primary']]);
}
function playbill(){
  const done=Natural.tricks.filter(v=>r.cuts?.[v.id]).length;
  sheet('playbill','Natural History · '+done+' / '+Natural.tricks.length+' tricks','The night shift',
    '<p class="note">Watch two short openings without changing your tapes. Pull off a trick on a successful getaway to keep its fastest replay here.</p>'+
    '<div class="playbill">'+Natural.tricks.map(({id,icon,name,goal})=>{
      const saved=r.cuts?.[id],demo=Natural.setups[id];
      return '<div class="routine'+(saved?' earned':'')+'">'+RelayMap.badge(icon)+
        '<div><b>'+(saved?'◆ ':'')+name+'</b><span>'+goal+'</span><div class="clips">'+
        (demo?'<button data-setup="'+id+'" aria-label="Watch setup for '+name+'">'+ico('play')+'Watch setup</button>':'')+
        (saved?'<button data-cut="'+id+'" aria-label="Replay '+name+'">'+ico('tapes')+'Replay · '+precise(saved.t)+'</button>':'')+
        '</div></div></div>';
    }).join('')+'</div>',[['Circuit',circuit],['Back to heist',dismiss,'primary']]);
  for(const b of panel.querySelectorAll('[data-setup]'))b.onclick=()=>demonstrate(Natural.setups[b.dataset.setup]);
  for(const b of panel.querySelectorAll('[data-cut]'))b.onclick=()=>startReel(r.cuts[b.dataset.cut].tapes);
}
function choose() {
  const count=book.runs.filter(a=>a?.best).length;
  sheet('levels',count+' / '+levels.length+' complete','Choose a heist','<div class="list" id="choices"></div>',
    [['Collection',collection],['Side jobs',sideJobs],['Back to heist',dismiss,'primary']]);
  const list=$('choices');
  levels.forEach((level,i)=>{
    const run=book.runs[i],b=run?.best;
    if(level.natural)list.insertAdjacentHTML('beforeend','<div class="overline" style="margin-top:12px">Special exhibition</div>');
    if(i===7)list.insertAdjacentHTML('beforeend','<div class="overline" style="margin-top:12px">After hours · bonus contracts</div>');
    const el=document.createElement('button');el.className='choice'+(book.index===i?' chosen':'');el.dataset.level=i;
    const medals=b?'<b>'+'◆'.repeat(b.medals)+'</b>'+'◇'.repeat(3-b.medals)+' · '+precise(run.fastest||b.t):'';
    const progress=run?.draft||run?.tapes.some(Boolean)?'In progress':level.crew+' thieves';
    el.innerHTML='<span class="index">'+pad(i+1)+'</span>'+level.name+'<span class="score">'+(medals||progress)+'</span>';
    el.onclick=()=>openLevel(i);list.append(el);
  });
}
function sideJobs() {
  const jobs=[
    ['mirror','The Mirror Wing','Turn mirrors to redirect the sweeping beams.'],
    ['planner','Floorplan Forger','Draw a gallery and put its security to the test.'],
    ['switch','The Switchboard','Record a getaway from the operator’s desk.'],
    ['mask','Masquerade','Slip into the rhythm of a masked ball.'],
    ['shadow','Shadow Catalogue','Move sculptures to cast a safe path.'],
    ['catalogue','The Provenance Game','Find the forgery among fifteen paintings.'],
    ['fieldbook','The Gilded Aviary','Unfold the illustrated exhibition guide.'],
    ['lab1','The Counterweight','Exchange a jewel without tipping the scales.'],
    ['lab2','The Last Lift','Carry the loot past the patrols by elevator.'],
    ['lab3','The Velvet Rope','Rehook the ropes and rearrange the queue.'],
    ['clockwork','Clockwork Vault','Turn the linked hands of a clockwork lock.'],
    ['roofs','After the Heist','Leap across the skyline between patrols.'],
    ['mosaic','Roseglass','Rotate the panes of a stained-glass window to match the study.'],
    ['chimes','The Chime Vault','Repeat five rounds on the museum bells.'],
    ['coins','The Coin Cabinet','Flip the linked coins until every face is gold.'],
    ['lab4','The False Bottom','Fit every relic into a case or design your own.']
  ];
  sheet('side','Beyond the galleries','Side jobs',
    '<p class="note">Each job opens its own game. Use your browser’s Back button to return. Your current heist will stay paused.</p>'+
    '<div class="list" id="jobs"></div>',[['All heists',choose],['Return',dismiss,'primary']]);
  for(const [path,name,summary] of jobs) {
    const link=document.createElement('a');
    link.href='extras/'+path+'/index.html';link.className='job';
    link.innerHTML='<span><b>'+name+'</b><small>'+summary+'</small></span>'+ico('arrow');
    $('jobs').append(link);
  }
}
function collection(){
  const count=book.runs.filter(a=>a?.best).length;
  sheet('collection','Private collection · '+count+' / '+levels.length,'The stolen hours',
    '<p class="note">Select an exhibit to read its card. A gold seal reveals what happened after the getaway.</p><div id="cases"></div>',
    [['All heists',choose],['Back to gallery',dismiss,'primary']]);
  levels.forEach((level,i)=>{
    const b=document.createElement('button'),run=book.runs[i];
    b.className='case'+(run?.best?' acquired':'');
    b.innerHTML='<span class="case-art">'+Exhibits[i].art+'</span><span>'+(run?.best?level.jewel:'Case '+pad(i+1))+'</span>'+
      (run?.found?'<span class="stamp">◆</span>':'');
    b.title=level.name;b.onclick=()=>objectCard(i);$('cases').append(b);
  });
}
function objectCard(i) {
  const run=book.runs[i],obj=Exhibits[i],level=levels[i];
  const [name,goal]=dares[i];
  const story=run?.found?obj.find:'Get away with the gold seal to reveal the hidden note.';
  sheet('object','Case '+pad(i+1)+' · '+level.wing,level.jewel,
    '<div class="loot"><div class="case-art">'+obj.art+'</div><p>'+obj.note+'</p></div>'+
    '<div class="dare"><b>'+(run?.found?'◆ After the getaway':'◇ Sealed note')+'</b> '+story+'</div>'+
    '<p><b>'+(run?.dare?'◆ ':'◇ ')+name+'</b> · '+goal+'</p>'+
    (run?.best?'<p class="note">Fastest '+precise(run.fastest||run.best.t)+' · Fewest thieves '+(run.smallest||run.best.crew)+'</p>':''),
    [['Collection',collection],['Open heist',()=>openLevel(i),'primary']]);
}
function restart() {
  sheet('restart','Reset this heist','Start over?','<p>Clear the recordings for <b>'+l.name+'</b> and return everyone to the entrance. Your best getaway and other heists stay saved.</p>',
    [['Cancel',dismiss],['Restart heist',()=>{dismiss();snapshot();const best=r.best;Object.assign(r,fresh(l),{best});restore();Score.fx('rewind');},'primary']]);
}
function saves() {
  const b=r.best;
  sheet('saves','The vault','Local saves',
    '<p>'+(local?'Recordings and best getaways save automatically in this browser on this device.':'Storage is unavailable here. Progress lasts until you close or reload this page.')+'</p>'+
    (b?'<p><b>'+l.name+'</b><br>Fastest · '+precise(r.fastest||b.t)+' &nbsp; Smallest crew · '+(r.smallest||b.crew)+'</p>':'')+
    '<p class="note">Moving this folder or using a different browser can give you a fresh save.</p>',
    [['Clear all data',clearData,'secondary danger'],['Collection',collection],...(b?[['Best replay',()=>startReel(b.tapes),'primary']]:[['Done',dismiss,'primary']])]);
}
function clearData() {
  sheet('erase','Permanent reset','Erase every heist?','<p>This removes every recording, medal and best time in this game. You can’t undo it.</p>',
    [['Cancel',dismiss,'primary'],['Erase all heists',()=>{book=blank();edits.clear();openLevel(0);toast('All heists reset');},'secondary danger']]);
}
function outcome(world,replayed=false) {
  const e=world.end;
  if(!e)return;
  if(e.type==='fail') {
    const who=e.reason==='Out of time'?'Crew':e.i===r.active?'Your thief':'Echo '+(e.i+1);
    const prev=world.events.filter(a=>['noise','roar','quack','chirp','hatch'].includes(a.type)).pop();
    sheet('fail',who+' · '+precise(e.t),e.reason,
      '<p>'+e.detail+'</p>'+(prev?'<p class="note">Last sound · '+prev.detail+' from thief '+(prev.i+1)+' at '+precise(prev.t)+'</p>':'')+
      '<p class="note">Your other recordings are safe. Rewind to change the final seconds of this take.</p>',
      [['Rewind 2s',()=>{dismiss();seekTo(Math.max(0,e.t-40));}],
        ...(e.i!==r.active&&e.reason!=='Out of time'?[['Edit echo '+(e.i+1),()=>retake(e.i)]]:[]),
        ['Retake',()=>retake(),'primary']]);
  }else{
    const list=replayed?reel.tapes:live(),n=activeCount(list),next=book.index+1;
    const prize=(earned,a,b)=>'<div class="'+(earned?'earned':'')+'">'+ico('goal')+a+'<b>'+b+'</b></div>';
    const thin=n<l.crew,[dareName,dareGoal,achieved]=dares[book.index];
    const tricks=l.natural?Natural.tricks.filter(v=>v.earned(world)).map(v=>v.name):[];
    sheet('win',replayed?'Getaway replay':l.wing+' · '+precise(world.t),thin?(n===1?'One thief. No alibi.':'Short-handed miracle'):'Clean getaway',
      '<button class="loot" id="viewLoot" aria-label="Read the exhibit card"><span class="case-art">'+Exhibits[book.index].art+'</span><span><b>'+l.jewel+'</b> '+l.line+'<small>Read exhibit card →</small></span></button><div class="achievements">'+
      prize(true,'Exhibit stolen',n+' / '+l.crew+' thieves')+
      prize(world.t<=l.par*20,'Beat par · '+l.par+'s',precise(world.t))+
      prize(world.seal,'Gold seal',world.wedge?'Spent on '+world.wedge:world.seal?'Secured':'Left behind')+'</div>'+
      '<div class="dare"><b>'+(achieved(world)?'◆ ':'◇ ')+dareName+'</b> '+dareGoal+'</div>'+
      (l.natural?'<button class="act-link" id="viewTricks">'+ico('tapes')+
        (tricks.length?'◆ '+tricks.join(' · '):'Discover four escape tricks')+ico('arrow')+'</button>':'')+
      (thin?'<p class="note">Skeleton crew · You left '+(l.crew-n)+' slot'+(l.crew-n===1?'':'s')+' empty.</p>':''),
      [['Replay',()=>startReel(list)],['Retry',()=>{dismiss();snapshot();const best=r.best;Object.assign(r,fresh(l),{best});restore();}],
        [l.natural?'Return to heist':next<levels.length?'Next heist '+ico('arrow'):'All heists',()=>l.natural?openLevel(book.returnTo||0):next<levels.length?openLevel(next):choose(),'primary']]);
    $('viewLoot').onclick=()=>objectCard(book.index);
    if(l.natural)$('viewTricks').onclick=playbill;
  }
}
$('restart').onclick=restart;$('hint').onclick=hint;$('help').onclick=guide;$('heists').onclick=choose;$('saves').onclick=saves;
$('expedition').onclick=()=>openLevel(l.natural?(book.returnTo||0):expeditionId);
function circuit(){
  if(!l.natural)return;
  const world=shown(),n=world.net,hot=Natural.roaring(world),moving=!!n.bird.dir;
  const ready=n.cool<=world.t,A=!!world.down.A,S=!!world.down.S;
  const thief=actor(world),canAct=!!thief&&!reel&&!world.end&&r.active>=0;
  function node(id,label,status,active,target,detail){
    let verb='';
    if(!canAct)target=null;
    if(target&&C.at(target,thief.tx,thief.ty)){
      verb=thief.left?'':canWedge(world)?'Wedge':Natural.action(world,thief);
      if(!verb)target=null;
    }
    return {id,label,status,active:!!active,target,detail,icon:id,verb};
  }
  const nodes=[
    node('dodo','Wind-up dodo',n.parked?'On A':moving?(n.bird.dir>0?'To A · ':'Back · ')+precise(Natural.remaining(world)):'At nest',n.parked||moving,Natural.launch,
      'Step onto its key to roll the dodo onto A in 2.45 seconds. Use E on the key to recall it or reverse it mid-trip.'),
    node('plate','Plate A',n.parked?'Dodo':n.hardA?'Held':'Empty',n.hardA||n.parked,Natural.sensor,
      'The gate reads weight. A thief, a gold seal or a surprisingly heavy flightless bird will do.'),
    node('fossil','Fossil organ',hot?precise(n.until-world.t):ready?'Ready':'Cool '+precise(n.cool-world.t),hot,Natural.piano,
      'Step on the keys for a 5.5-second roar. The bars lift, the beams go dark and the guard runs to the window. The organ takes nine seconds to recharge.'),
    node('power','Power console',n.patch!==null?'Patched':world.wedge==='S'?'Wedged':n.hardS?'Held':'Free',n.hardS,Natural.consolePad,
      'Stand here to cut the beams. Use Patch PA (E) to send the dodo’s voice to the nursery. Record here to keep the link. If you have the seal, E wedges the switch first.'),
    node('door','Vault gate',A?'Open':'Locked',A,[11,5],
      'A holds the gate. The organ bypasses this relay while it roars. Walk to the safe square just before the gate.'),
    node('laser','Trip beams',S?'Dark':'Armed',S,null,
      'Do not cross until these are dark. A console or an overloaded organ cuts their power. The guard can cross whenever he likes.')
  ];
  const links=[['dodo','plate',n.parked],['plate','door',n.hardA||n.parked],['power','laser',n.hardS],['fossil','door',hot],['fossil','laser',hot],['plate','power',n.linked]];
  const guard=world.guards[0];
  const focus=guard.investigate?guard.source+' at '+square(guard.investigate)+' · '+precise(guard.until-world.t):'On patrol';
  const voice=hot?'The organ has the airwaves.':n.linked?
    (n.copies<2?'Live at '+square(Natural.speaker)+' · '+(2-n.copies)+' calls left.':'The dodo has used both calls.'):
    n.patch!==null?'Patched. Waiting for the dodo on A.':'Patch the console and park the dodo on A to divert two calls.';
  const options=[];
  if(canAct){
    const wait=(title,ticks)=>options.push([title+' · '+precise(ticks),()=>{dismiss();waitTicks(ticks,true);}]);
    if(moving)wait('Wait for dodo',Natural.remaining(world));
    else if(!ready&&!hot)wait('Wait for organ',n.cool-world.t);
    else if(n.opened>=0)wait('Wait for chirp',n.call+Natural.CHIRP-world.t);
  }
  sheet('network','Natural History · Paused','Security circuit',
    '<div id="circuit"></div><div class="listening"><b>Intercom</b><span>'+voice+'</span>'+
    '<b>Guard</b><span>'+focus+(n.opened>=0?' · Running':'')+'</span></div>',
    [...options,['Tricks & demos',playbill],['Back to heist',dismiss,'primary']]);
  RelayMap.mount($('circuit'),{t:world.t/20,nodes,links},(target,verb)=>{dismiss();if(verb)act();else walk(target);});
}
$('network').onclick=circuit;
openLevel(book.index,true);
frameId=requestAnimationFrame(frame);
})();

'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const scene = $('scene'), guide = $('instructions'), walk = $('walk');
  const left = $('left'), right = $('right'), pieces = $('pieces');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = Math.PI / 4;
  const near = (a,b) => Math.hypot(...a.map((v,i)=>v-b[i])) < .01;
  const along = (a,b,f) => a.map((v,i) => v+(b[i]-v)*f);
  const moveX = (p,x) => [p[0]+x,p[1],p[2]];
  const beam = (turn,points,pivot=along(points[0],points.at(-1),.5)) => ({turn,points,pivot});
  function puzzle(title,hint,parts,coupling=[]) {
    return {title,hint,parts,coupling,start:parts[0].points[0],end:parts.at(-1).points.at(-1)};
  }
  const levels = [
    puzzle('First Light','Rotate the red sculpture to join both gold markers with its shadow.',[
      beam(1,[[-224,0,0],[224,0,0]])
    ]),
    puzzle('The Elbow','Follow the bend. Its two arms reach different distances.',[
      beam(2,[[-210,-52,0],[32,-52,0],[32,52,0],[210,52,0]],[32,0,0])
    ]),
    puzzle('The Ascent','Match the low end of the stairs to the lower landing.',[
      beam(3,[[-212,0,-38],[212,0,38]])
    ]),
    puzzle('Twin Arches','Select each sculpture and meet in the middle.',[
      beam(-1,[[-224,0,0],[0,0,0]]),
      beam(2,[[0,0,0],[224,0,0]])
    ]),
    puzzle('Counterweight','Turning the first staircase turns the second in reverse.',[
      beam(2,[[-226,0,-24],[0,0,32]]),
      beam(1,[[0,0,32],[226,0,-10]])
    ],[[0,1,-1]]),
    puzzle('The Solstice','The middle sculpture turns both neighbors. Trace the path through all three.',[
      beam(2,[[-244,-24,-36],[-82,-24,13]]),
      beam(-2,[[-82,-24,13],[0,-24,13],[0,58,13],[82,58,13]],[0,17,13]),
      beam(-1,[[82,58,13],[244,58,-15]])
    ],[[1,0,1],[1,2,-1]])
  ];
  let levelIndex, level, parts, selected, route, state, time=0, previous=0;
  let travel, person, drag, sound=false, audio, raf=0, changed=false;
  const paused = () => document.hidden || guide.open;

  // Audio is created only by the explicit sound control.
  function note(frequency,duration=.17,delay=0) {
    if(!sound || !audio || paused()) return;
    const oscillator = audio.createOscillator(), envelope = audio.createGain();
    const start = audio.currentTime + delay;
    oscillator.type='sine'; oscillator.frequency.value=frequency;
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(.046,start+.013);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
    oscillator.connect(envelope); envelope.connect(audio.destination);
    oscillator.start(start); oscillator.stop(start+duration+.01);
  }
  function chord(notes) { notes.forEach((f,i)=>note(f,.53,i*.105)); }
  function syncAudio() {
    if(!audio) return;
    if(sound && !paused()) audio.resume().catch(()=>{});
    else audio.suspend().catch(()=>{});
  }
  $('audio').onclick=()=>{
    if(!audio){
      try { audio = new (window.AudioContext || window.webkitAudioContext)(); }
      catch { $('audio').disabled=true; $('audio').title='Audio unavailable'; return; }
    }
    sound=!sound; syncAudio();
    $('audio').setAttribute('aria-pressed',String(sound));
    $('audio').title=sound?'Turn sound off':'Turn sound on';
    $('audio').querySelector('use').setAttribute('href',sound?'#sound':'#quiet');
    if(sound) chord([440,660]);
  };

  function geometry(part,turn=part.angle) {
    const [x,y]=part.pivot;
    const c=Math.cos(turn*STEP), s=Math.sin(turn*STEP);
    return {pivot:part.pivot,points:part.points.map(([u,v,z])=>
      [x+(u-x)*c-(v-y)*s,y+(u-x)*s+(v-y)*c,z])};
  }

  // Check real 3D endpoints in either direction, including the heights of stair landings.
  // Keep the resulting polyline as the visitor's actual walking route.
  function connect(nodes,unused) {
    const end=nodes.at(-1);
    if(!unused.length) return near(end,level.end)?nodes:null;
    for(const segment of unused) {
      let points=segment.points;
      if(near(end,points.at(-1))) points=points.slice().reverse();
      else if(!near(end,points[0])) continue;
      const path=connect(nodes.concat(points.slice(1)),unused.filter(x=>x!==segment));
      if(path) return path;
    }
    return null;
  }
  function checkPath() {
    route=connect([level.start],parts.map(p=>geometry(p,p.turn)));
  }
  function describe() {
    const compass=['east','southeast','south','southwest','west','northwest','north','northeast'];
    const direction=(a,b)=>compass[(Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])/STEP)+8)%8];
    const describePath=points=>points.slice(1).map((b,i)=>{
      const a=points[i], dh=b[2]-a[2];
      return direction(a,b)+(dh>0?' up':dh<0?' down':'');
    }).join(', then ');
    const part=parts[selected];
    const value='Sculpture '+(selected+1)+' of '+parts.length+'. Current direction '+
      describePath(geometry(part,part.turn).points)+'. Desired direction '+describePath(part.points)+
      '. Each right turn moves clockwise by 45 degrees.';
    $('geometry').textContent=value;
    scene.setAttribute('aria-label','A visitor waits on the left tower. The gate is on the right. '+value);
  }
  function show(hint) {
    const completed=state==='complete', final=completed && levelIndex===levels.length-1;
    const crossing=state==='crossing';
    const active=state==='rotate';
    $('counter').textContent=final?'All six crossings':'Level '+String(levelIndex+1).padStart(2,'0')+' / 06';
    $('name').textContent=final?'Journey complete':level.title;
    $('hint').textContent=hint || (final?'The visitor has passed through every gate.':
      completed?'The visitor reached the gate.':crossing?'The shadow holds.':
      route?'The path is whole. Cross to the sun gate.':level.hint);
    pieces.hidden=!active;
    for (const [i,button] of [...pieces.children].entries()) button.setAttribute('aria-pressed',String(i===selected));
    left.disabled=right.disabled=!active;
    left.parentElement.hidden=completed;
    walk.querySelector('span').textContent=final?'Play again':completed?'Next level':crossing?'Crossing':'Cross';
    walk.classList.toggle('ready',Boolean(route));
    walk.disabled=crossing;
    walk.setAttribute('aria-disabled',String(!route || crossing));
    if(active) describe();
    else {
      $('geometry').textContent='';
      scene.setAttribute('aria-label',completed?'The visitor entered the sun gate.':'The visitor is walking along the shadow.');
    }
    requestFrame();
  }
  function load(index) {
    drag=null; levelIndex=index; level=levels[index];
    state='rotate'; selected=0;
    parts=level.parts.map(p=>({...p,angle:p.turn}));
    travel=null; person={pos:moveX(level.start,-97),walking:false,fade:1};
    $('progress').replaceChildren(...levels.map((_,i)=>{
      const mark=document.createElement('i'); if(i<=index) mark.className='lit'; return mark;
    }));
    pieces.replaceChildren();
    if(parts.length>1) parts.forEach((_,i)=>{
      const b=document.createElement('button'); b.textContent=String(i+1);
      b.setAttribute('aria-label','Sculpture '+(i+1)); b.onclick=()=>choose(i);
      pieces.append(b);
    });
    checkPath(); show();
    scene.style.cursor='grab';
  }
  function choose(i) {
    if(state!=='rotate' || !parts[i] || paused()) return;
    selected=i; show(); note(392+i*55);
  }
  function turn(delta) {
    if(state!=='rotate' || paused()) return;
    parts[selected].turn+=delta;
    for(const [driver,follower,ratio] of level.coupling)
      if(driver===selected) parts[follower].turn+=delta*ratio;
    checkPath(); show();
    if(route) chord([392,493.88,587.33]); else note(delta>0?329.63:293.66);
  }
  function proceed() {
    if(paused()) return;
    if(state==='complete'){
      load((levelIndex+1)%levels.length);
      left.focus({preventScroll:true}); return;
    }
    if(state!=='rotate') return;
    if(!route) {
      const connected=parts.filter(p=>{
        const q=geometry(p,p.turn).points;
        return q.every((v,i)=>near(v,p.points[i])) || q.every((v,i)=>near(v,p.points.at(-1-i)));
      }).length;
      show(parts.length===1?'Turn the sculpture until the dark path lights up.':
        connected+' of '+parts.length+' shadows aligned. Adjust the remaining pieces.');
      note(196,.23); return;
    }
    for(const p of parts) p.angle=p.turn;
    state='crossing'; drag=null; scene.style.cursor='default';
    const path=[person.pos,...route,moveX(level.end,118)];
    let distance=0;
    const edges=path.slice(1).map((b,i)=>{
      const a=path[i], from=distance;
      distance+=Math.hypot(...b.map((v,j)=>v-a[j]));
      return {a,b,from,to:distance};
    });
    travel={edges,distance,progress:0,lastFoot:0};
    person.walking=true; show(); note(523.25);
  }
  function advance(dt) {
    const r=travel;
    r.progress=Math.min(r.distance,r.progress+dt*(reduce.matches?1600:171));
    const {a,b,from,to}=r.edges.find(e=>e.to>=r.progress) || r.edges.at(-1);
    const f=(r.progress-from)/(to-from);
    person.pos=along(a,b,f);
    if(b[2]!==a[2]){
      const steps=Math.round(Math.abs(b[2]-a[2])/7);
      const n=Math.min(steps-1,Math.floor(f*steps));
      person.pos[2]=a[2]+(b[2]-a[2])*(n+.5)/steps;
    }
    person.fade=Math.min(1,(r.distance-r.progress)/26);
    if(!reduce.matches && r.progress-r.lastFoot>43) {
      note(152+Math.floor(r.progress/43)%2*16,.075); r.lastFoot=r.progress;
    }
    if(r.progress>=r.distance){
      state='complete'; person.walking=false;
      chord([392,493.88,587.33,783.99]); show();
      if(document.activeElement===document.body) walk.focus({preventScroll:true});
    }
  }

  function frame(now) {
    raf=0;
    if(paused()) return;
    if(!changed && now-previous<31) { raf=requestAnimationFrame(frame); return; }
    const dt=previous?Math.min(.066,(now-previous)/1000):0;
    previous=now;
    if(!reduce.matches) time+=dt;
    let moving=false;
    for (const p of parts) {
      const gap=p.turn-p.angle;
      p.angle=reduce.matches || Math.abs(gap)<.001?p.turn:p.angle+gap*(1-Math.exp(-dt*17));
      if(p.angle!==p.turn) moving=true;
    }
    if(state==='crossing') advance(dt);
    World.render(level,parts.map(p=>geometry(p)),selected,route && !moving,person,time,state==='rotate');
    changed=false;
    if(!raf && (!reduce.matches || moving || state==='crossing')) raf=requestAnimationFrame(frame);
  }
  function requestFrame() {
    changed=true;
    if(!paused() && !raf) raf=requestAnimationFrame(frame);
  }
  function syncPause() {
    previous=0; drag=null;
    if(raf) cancelAnimationFrame(raf);
    raf=0;
    syncAudio(); requestFrame();
  }
  function resize() { World.resize(); requestFrame(); }
  function help() { guide.showModal(); syncPause(); }
  $('guide').onclick=help;
  $('resume').onclick=$('dismiss').onclick=()=>guide.close();
  guide.addEventListener('close',syncPause);
  guide.addEventListener('click',e=>{
    if(e.target!==guide) return;
    const b=guide.getBoundingClientRect();
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) guide.close();
  });
  document.addEventListener('visibilitychange',syncPause);
  window.addEventListener('resize',resize);
  reduce.addEventListener('change',requestFrame);
  left.onclick=()=>turn(-1); right.onclick=()=>turn(1);
  walk.onclick=proceed;
  $('restart').onclick=()=>load(levelIndex);
  document.addEventListener('keydown',e=>{
    if(paused() || e.ctrlKey || e.metaKey || e.altKey) return;
    const key=e.key.toLowerCase();
    if(key===' ' && e.target.closest('button') && e.target!==left && e.target!==right) return;
    if(key==='arrowleft' || key==='arrowright'){
      e.preventDefault(); if(!e.repeat) turn(key==='arrowright'?1:-1);
    } else if(!e.repeat){
      if(key==='r') load(levelIndex);
      if(key==='?') help();
      if(['1','2','3'].includes(key)) choose(Number(key)-1);
      if(key===' ' || (key==='enter' && e.target===document.body)) {
        e.preventDefault(); proceed();
      }
    }
  });
  scene.addEventListener('pointerdown',e=>{
    if(state!=='rotate' || paused() || e.button!==0 || drag) return;
    const index=World.pick(e.clientX,e.clientY);
    const same=index===selected;
    if(index>=0 && !same) choose(index);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,tap:same && parts.length===1};
    scene.setPointerCapture(e.pointerId); scene.style.cursor='grabbing';
  });
  scene.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    const step=Math.max(32,Math.min(72,window.innerWidth*.063));
    const distance=e.clientX-drag.x;
    if(Math.abs(distance)>=step) {
      const delta=Math.trunc(distance/step);
      turn(delta); drag.x+=delta*step; drag.moved=true;
    }
    if(Math.abs(e.clientY-drag.y)>18) drag.tap=false;
  });
  scene.addEventListener('pointerup',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    if(!drag.moved && drag.tap) turn(1);
    drag=null; scene.style.cursor='grab';
  });
  scene.addEventListener('lostpointercapture',()=>{drag=null; scene.style.cursor=state==='rotate'?'grab':'default';});
  load(0); resize();
})();

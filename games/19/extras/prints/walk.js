'use strict';

(() => {
  const {fit, screen, render, iso, add, dir} = Lithograph;
  const $ = id => document.getElementById(id);
  const half = 1.72;
  const turn = Math.PI/2;
  const roman = ['I','II','III','IV','V'];
  const plates = [
    {
      title:'The Sun Court',
      path:[[0,0],[1,0],[1,-1]],
      height:[3.7,4.52,3.55], initial:[3], gears:[[0]],
      frame:[-3.59,-5.58,10.48,7.15]
    },
    {
      title:'The High Arcade',
      path:[[0,1],[0,0],[0,-1],[1,-1]],
      height:[3.23,4.03,4.12,3.55], initial:[1,2], gears:[[0],[1]],
      frame:[-7.15,-7.12,10.62,7.5], passage:1
    },
    {
      title:'The Bell Garden',
      path:[[0,0],[1,0],[1,-1],[1,-2],[2,-2]],
      height:[3.47,3.95,4.52,4.86,3.49], initial:[1,1,2], gears:[[0],[0,1,2],[2]],
      frame:[-3.65,-5.65,17.41,6.6], passage:1,
      clue:'The middle dial turns all three bridges.'
    },
    {
      title:'The Underpass',
      path:[[-1,0],[0,0],[1,0],[1,-1],[0,-1],[0,0,-2.11],[0,1,-2.11],[0,2,-2.11]],
      height:[2.64,0,4.28,4.02,0,0,2.77,2.31], initial:[2,3,1], gears:[[0,1],[1,2],[2]],
      fixed:{1:'bridge',4:'landing',5:'under'},
      frame:[-10.86,-4.32,8.94,8.84], gate:3,
      clue:'Cross above, then take the stairs below. Dials 1 and 2 also turn their neighbor.'
    },
    {
      title:'The Infinite Fold',
      path:[[-1,0],[0,0],[1,0],[1,-1],[0,-1],[0,-2]],
      height:[3.22,4.15,4.26,3.5,4.45,3.5], initial:[1,1,3,1],
      gears:[[0,1],[1,2],[2,3],[3,0]],
      frame:[-7.18,-8.97,10.72,6.86], passage:1,
      clue:'Each dial also turns the next. The last turns the first.'
    }
  ];
  const targetBox=$('targets'), action=$('act'), status=$('announce'), hint=$('hint');
  const dialog=$('card'), note=$('note');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const completed=new Set();
  const names=['north-east','south-east','south-west','north-west'];
  let scene, level, rotors, state, selected, route, pointer, last, clock=0, frame;
  let phase, movement, distance, toastEnd=0, audio=null, enabled=false;
  const buttons=[], keys=[], tray=$('dialKeys');
  const directions = (u,v) => u[0]===v[0] ? (v[1]>u[1]?2:0) : (v[0]>u[0]?1:3);
  const opposite = n => (n+2)%4;
  const symmetric = n => n.exits[0]===opposite(n.exits[1]);
  // Use one state graph for validation and hints. Straight pieces repeat every half turn.
  const complete = values => values.every((v,i)=> v%(symmetric(rotors[i])?2:4)===0);
  const moved = (values,i) => values.map((n,j)=>(n+(level.gears[i].includes(j)?1:0))%4);
  function advice() {
    const queue=[{values:state, first:-1}], seen=new Set([state.join('')]);
    for(const entry of queue) {
      for(let i=0;i<state.length;i++) {
        const values=moved(entry.values,i), key=values.join('');
        if(seen.has(key)) continue;
        seen.add(key);
        const first=entry.first<0?i:entry.first;
        if(complete(values)) return first;
        queue.push({values, first});
      }
    }
    return -1;
  }
  function chime(notes) {
    if(!enabled || document.hidden || !audio || audio.state!=='running') return;
    const t=audio.currentTime;
    notes.forEach((hz,i)=>{
      const osc=audio.createOscillator(), gain=audio.createGain(), start=t+i*.105;
      osc.type='sine'; osc.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.052,start+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.72);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(start); osc.stop(start+.78);
    });
  }
  $('audio').onclick=async () => {
    try {
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      if(enabled) await audio.suspend();
      else await audio.resume();
      enabled=!enabled;
      const label=enabled?'Mute sound':'Enable sound';
      $('audio').setAttribute('aria-label',label);
      $('audio').setAttribute('aria-pressed',String(enabled));
      $('audio').title=label;
      $('audio').querySelector('use').setAttribute('href',enabled?'#sound':'#quiet');
      chime([392,587.33]);
    } catch { message('Sound is unavailable in this browser.'); }
  };
  function message(text,seconds=4) {
    note.textContent=text; toastEnd=clock+seconds;
    schedule();
  }
  function arrive() {
    phase='arrived'; scene.walker.alpha=0; scene.open=0; scene.moving=false;
    const lastNew=!completed.has(scene.index);
    completed.add(scene.index);
    status.textContent=level.title+' complete.';
    chime([392,493.88,587.33,783.99]);
    sync();
    if(completed.size===plates.length && lastNew) conclusion();
  }
  function travel() {
    if(phase!=='puzzle'||movement) return;
    if(!scene.ready) { giveHint(); return; }
    message(''); scene.mark=scene.hot=-1; scene.reveal=1;
    route=[];
    function point(p,segment) {
      const prev=route[route.length-1];
      const length=prev?Math.hypot(...prev.p.map((q,i)=>p[i]-q)):0;
      route.push({p,segment,at:(prev?.at||0)+length});
    }
    scene.nodes.forEach((n,i)=>{
      if(n.kind==='under') {
        point(dir(scene.nodes[i-1].p,2,.63),i-1);
        point(dir(n.p,0,.41),i);
      }
      point(n.p,i);
    });
    const door=scene.end;
    point(dir(door.p,door.gate,.66),scene.nodes.length-1);
    point(dir(door.p,door.gate,1.77,.68),scene.nodes.length-1);
    point(dir(door.p,door.gate,1.95,.68),scene.nodes.length-1);
    pointer=1; distance=0; phase='walking'; scene.moving=true;
    chime([523.25,659.26]);
    sync(); schedule();
  }
  function walk(dt) {
    distance+=dt*(motion.matches?9:3.28);
    const total=route[route.length-1].at;
    if(distance>=total) { arrive(); return; }
    while(route[pointer].at<distance) pointer++;
    const a=route[pointer-1], b=route[pointer], t=(distance-a.at)/(b.at-a.at);
    const p=a.p.map((q,i)=>q+(b.p[i]-q)*t);
    const face=iso(b.p)[0]>iso(a.p)[0]?1:-1;
    const segment=a.segment;
    scene.walker={p,face,step:motion.matches?null:distance*8.6,segment,alpha:Math.min(1,(total-distance)/.48)};
    scene.open=Math.min(1,Math.max(0,(1.51-total+distance)*1.6));
  }
  function spin(i) {
    if(movement || phase!=='puzzle' || !rotors[i]) return;
    message('');
    select(i); scene.mark=-1;
    state=moved(state,i);
    scene.ready=false; scene.reveal=0;
    movement={from:scene.angles.slice(),id:i,elapsed:0};
    chime([220+55*i,330+55*i]);
    sync(); schedule();
  }
  function rotate(dt) {
    movement.elapsed+=dt;
    const u=motion.matches?1:Math.min(1,movement.elapsed/.45);
    const f=u*u*(3-2*u);
    const {id,from}=movement;
    for(const j of level.gears[id]) scene.angles[j]=from[j]+turn*f;
    if(u===1) {
      movement=null; scene.angles=state.map(n=>n*turn);
      scene.ready=complete(state);
      if(motion.matches && scene.ready) scene.reveal=1;
      if(scene.ready) {
        chime([392,493.88,587.33]);
        status.textContent='Path joined. Select Walk to the door.';
      } else {
        status.textContent='Dial '+(id+1)+' turned. '+describe(id);
      }
      sync();
    }
  }
  function giveHint() {
    if(phase!=='puzzle'||movement) return;
    if(scene.ready) { message('The path is open. Select the red door.'); return; }
    const i=advice();
    if(i<0) { message('Restart the plate to return to the first turn.'); return; }
    select(i); scene.mark=i;
    message('Turn '+(rotors.length===1?'the brass dial':'dial '+(i+1))+' once. Follow the red pointer.',6);
    light(scene.hot);
  }
  function describe(i) {
    const rotated=rotors[i].exits.map(d=>names[(d+state[i])%4]);
    const links=level.gears[i].filter(k=>k!==i).map(k=>k+1);
    return 'Dial '+(i+1)+'. Bridge faces '+rotated.join(' and ')+'.'+
      (links.length?' Also turns '+(links.length>1?'dials ':'dial ')+links.join(' and ')+'.':'');
  }
  function select(i) { selected=i; }
  function light(dial) {
    scene.hot=dial;
    keys.forEach((key,i)=>{
      key.classList.toggle('lit',i===dial);
      key.classList.toggle('mate',i!==dial && !!level.gears[dial]?.includes(i));
      key.classList.toggle('point',i===scene.mark);
    });
    draw();
  }
  function actionText(icon,label,ready=false) {
    action.classList.toggle('ready',ready);
    action.querySelector('use').setAttribute('href','#'+icon);
    action.querySelector('span').textContent=label;
  }
  function sync() {
    if(phase==='puzzle') {
      if(scene.ready) actionText('go','Walk to the door',true);
      else actionText('turn',rotors.length===1?'Turn the brass dial':'Turn dial '+(selected+1));
    } else if(phase==='walking') actionText('go','Finish crossing');
    else actionText('go',scene.index===plates.length-1?'View collection':'Next plate',true);
    tray.hidden=rotors.length===1 || phase!=='puzzle' || scene.ready;
    action.hidden=!tray.hidden;
    action.setAttribute('aria-disabled',String(!!movement));
    hint.disabled=phase!=='puzzle'||!!movement;
    hint.style.visibility=phase==='puzzle'?'visible':'hidden';
    for(let i=0;i<buttons.length;i++) {
      const b=buttons[i];
      b.disabled=phase!=='puzzle';
      if(i<rotors.length) b.setAttribute('aria-label',describe(i)+' Turn clockwise.');
      else b.setAttribute('aria-label',scene.ready?'Walk to the red door':'Red door. Show the next turn.');
    }
    light(scene.hot);
  }
  function resize() {
    const u=fit(scene);
    buttons.forEach((b,i)=>{
      const isDial=i<rotors.length;
      const p=isDial?rotors[i].p:dir(scene.end.p,scene.end.gate,1.79,1.55);
      const [x,y]=screen(p);
      const w=Math.max(45,u*(isDial?1.71:1.55)), h=Math.max(45,u*(isDial?1.24:2.17));
      Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    });
    draw();
  }
  function load(index) {
    if(dialog.open) dialog.close();
    level=plates[index]; state=level.initial.slice(); selected=0;
    phase='puzzle'; movement=null; rotors=[];
    const nodes=level.path.map((v,i,all)=>{
      const n={p:[v[0]*half*2,v[1]*half*2,v[2]||0],height:level.height[i],exits:[]};
      n.kind=i===0?'start':i===all.length-1?'door':level.fixed?.[i]||'turn';
      if(i>0) n.exits.push(directions(v,all[i-1]));
      if(i<all.length-1) n.exits.push(directions(v,all[i+1]));
      if(n.kind==='turn') { n.id=rotors.length; n.linked=level.gears[n.id].length>1; rotors.push(n); }
      if(n.kind==='door') n.gate=level.gate||0;
      return n;
    });
    scene={index,nodes,end:nodes[nodes.length-1],angles:state.map(k=>k*turn),ready:false,half,
      bounds:level.frame,walker:{p:nodes[0].p,face:1,step:null,alpha:1,segment:0},
      mark:-1,hot:-1,reveal:0,open:0,moving:false,passage:nodes[level.passage]};
    targetBox.replaceChildren(); buttons.length=0;
    for(const key of keys) key.remove();
    keys.length=0;
    scene.links=level.gears; scene.count=rotors.length;
    [...rotors,scene.end].forEach((n,i)=>{
      const b=document.createElement('button');
      if(i===rotors.length) b.onclick=travel;
      else {
        b.dataset.dial=i+1;
        const key=document.createElement('button');
        key.textContent=i+1;
        key.setAttribute('aria-label','Turn dial '+(i+1));
        for(const target of [b,key]) {
          target.onclick=()=>spin(i);
          target.onpointerenter=()=>light(i);
          target.onpointerleave=()=>light(-1);
          target.onfocus=()=>{ select(i); light(i); };
          target.onblur=()=>light(-1);
        }
        tray.appendChild(key); keys.push(key);
      }
      targetBox.appendChild(b); buttons.push(b);
    });
    $('name').textContent=level.title;
    $('number').textContent='Plate '+roman[index]+'  /  V';
    $('collection').setAttribute('aria-label','Plate '+(index+1)+' of five, '+level.title+'. Select a plate.');
    status.textContent='Plate '+(index+1)+', '+level.title+'. '+(level.clue||'Join the visitor to the red door.');
    resize(); sync(); message(level.clue||'',5.5); schedule();
  }
  function actionNow() {
    if(movement) return;
    if(phase==='walking') arrive();
    else if(phase==='arrived') {
      if(scene.index===plates.length-1) picker();
      else load(scene.index+1);
    } else if(scene.ready) travel();
    else spin(selected);
  }
  function draw() { render(motion.matches?0:clock); }
  function schedule() {
    if(!frame && !document.hidden && !dialog.open) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=null;
    if(document.hidden||dialog.open) return;
    const interval=movement||phase==='walking'||(scene.ready&&scene.reveal<1)?15:motion.matches?200:72;
    if(!last||now-last>=interval) {
      const dt=last?Math.min((now-last)/1000,.22):0;
      last=now; clock+=dt;
      if(note.textContent && clock>=toastEnd) { note.textContent=''; scene.mark=-1; light(scene.hot); }
      if(scene.ready && scene.reveal<1) scene.reveal=Math.min(1,scene.reveal+dt*1.65);
      if(movement) rotate(dt);
      if(phase==='walking') walk(dt);
      draw();
    }
    if(!motion.matches||movement||phase==='walking'||note.textContent||(scene.ready&&scene.reveal<1)) schedule();
  }
  function pause() {
    if(frame) cancelAnimationFrame(frame);
    frame=null; last=null;
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) { pause(); if(enabled) audio.suspend(); }
    else { if(enabled) audio.resume(); schedule(); }
  });
  function card(kicker,heading) {
    pause();
    $('eyebrow').textContent=kicker; $('heading').textContent=heading;
    $('content').replaceChildren(); dialog.showModal();
    return $('content');
  }
  function textBlock(parent,text,style='') {
    const p=document.createElement('p'); p.className=style;
    p.textContent=text; parent.appendChild(p);
  }
  function primary(parent,label,fn) {
    const b=document.createElement('button'); b.className='primary'; b.textContent=label; b.onclick=fn;
    parent.appendChild(b); b.focus();
  }
  function guide() {
    const p=card('Field notes','How to play');
    textBlock(p,'Bring the little visitor to the red door. Tap a brass dial to turn its bridge a quarter turn clockwise.');
    textBlock(p,'Join the gold lines across every gap, then choose Walk to the door. Even paths at different heights can meet in the print.');
    if(level.clue) textBlock(p,level.clue);
    textBlock(p,'Use 1–4 to turn dials in route order. Press H for a hint, R to restart or Space to use the main action. Select the plate name to change scenes.','keys');
    primary(p,'Return to the print',()=>dialog.close());
  }
  function picker() {
    if(dialog.open) dialog.close();
    const p=card('The collection','Choose a plate');
    plates.forEach((entry,i)=>{
      const b=document.createElement('button');
      const num=document.createElement('b'), check=document.createElement('span');
      num.textContent=roman[i]; check.textContent=completed.has(i)?'✓':'';
      b.className='plate'; b.append(num,entry.title,check);
      if(scene.index===i) b.setAttribute('aria-current','true');
      if(completed.has(i)) b.setAttribute('aria-label',entry.title+', completed');
      b.onclick=()=>load(i);
      p.appendChild(b);
    });
  }
  function conclusion() {
    const p=card('All five plates crossed','The print unfolds');
    textBlock(p,'The visitor steps through the last red door. Behind it is the first courtyard, still full of morning light.');
    primary(p,'Return to the Sun Court',()=>load(0));
  }
  $('dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('close',schedule);
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close();
  });
  hint.onclick=giveHint;
  $('collection').onclick=picker;
  $('guide').onclick=guide;
  $('restart').onclick=()=>load(scene.index);
  action.onclick=actionNow;
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat) return;
    if(e.key==='r'||e.key==='R') load(scene.index);
    else if(e.key==='h'||e.key==='H') giveHint();
    else if(e.key==='?') guide();
    else if(e.code==='Space' && !document.activeElement?.matches('button:focus-visible')) {
      e.preventDefault(); actionNow();
    } else if(/^[1-4]$/.test(e.key)) spin(Number(e.key)-1);
  });
  motion.addEventListener('change',()=>{ draw(); schedule(); });
  window.addEventListener('resize',resize);
  load(0);
})();

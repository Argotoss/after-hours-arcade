(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const sceneButtons = Array.from(document.querySelectorAll('.scenes button'));
  const weatherButtons = Array.from(document.querySelectorAll('.weather button'));
  const dials = ['birds','bass','space'];
  const canvas = $('flight'), pen = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const twoPi = Math.PI*2;
  const rand = Landscape.random(4849);
  let scene=0, W=0, H=0, route, stroke, oldRoute;
  let clock=0, lastFrame=0, frameId, paused=false, repaint=true;
  let toastTimer, lastStroke=-9, guided=false;
  const history=[], sparks=[], knobs={};
  const synth = new CloudAudio.Instrument(
    t => ({...point(route,t),width:route.width,bend:route.bend,height:route.cy}),
    (x,y,time,energy) => {
      if(!reduce.matches && sparks.length<36) sparks.push({x,y,time,energy});
    },
    name => { $('chord').textContent=name; },
    () => {
      transport();
      announce('Sound unavailable. Enable Web Audio in this browser.',5000);
    }
  );

  function announce(message, duration=1700) {
    clearTimeout(toastTimer);
    $('toast').textContent=message;
    $('toast').classList.add('visible');
    toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),duration);
  }

  // Fit a smooth flight through the landmarks of each preset.
  const routes = [
    [[.105,.48],[.19,.385],[.31,.304],[.413,.35],[.52,.46],[.612,.485],[.738,.37],[.82,.31],[.9,.325]],
    [[.1,.37],[.22,.31],[.33,.33],[.48,.5],[.59,.53],[.71,.405],[.78,.28],[.91,.24]],
    [[.08,.56],[.22,.44],[.36,.42],[.46,.365],[.61,.263],[.72,.295],[.83,.41],[.915,.425]],
    [[.11,.41],[.23,.52],[.38,.48],[.47,.34],[.61,.32],[.77,.5],[.88,.42]],
  ];
  function curve(landmarks) {
    const points=[];
    const cardinal=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
    for(let i=0;i<landmarks.length-1;i++) {
      const a=landmarks[Math.max(0,i-1)], b=landmarks[i], c=landmarks[i+1];
      const d=landmarks[Math.min(landmarks.length-1,i+2)];
      for(let j=0;j<14;j++) {
        const t=j/14;
        points.push({x:cardinal(a[0],b[0],c[0],d[0],t),y:cardinal(a[1],b[1],c[1],d[1],t)});
      }
    }
    const last=landmarks[landmarks.length-1];
    points.push({x:last[0],y:last[1]});
    return makeRoute(points);
  }
  // Resample by arc length. A slow stroke and a fast stroke sound alike.
  function makeRoute(raw) {
    const dist=[0];
    for(let i=1;i<raw.length;i++) {
      const a=raw[i-1], b=raw[i];
      dist.push(dist[i-1]+Math.hypot((b.x-a.x)*W,(b.y-a.y)*H));
    }
    const points=[];
    let j=1, minX=1, maxX=0, cx=0, cy=0;
    for(let i=0;i<=96;i++) {
      const pos=dist[dist.length-1]*i/96;
      while(j<dist.length-1 && dist[j]<pos) j++;
      const f=clamp((pos-dist[j-1])/Math.max(.00001,dist[j]-dist[j-1]));
      const x=mix(raw[j-1].x,raw[j].x,f), y=mix(raw[j-1].y,raw[j].y,f);
      minX=Math.min(minX,x);
      maxX=Math.max(maxX,x);
      cx+=x;
      cy+=y;
      points.push({x,y});
    }
    cx/=points.length;
    cy/=points.length;
    const bend=Math.sqrt(points.reduce((sum,p)=>sum+(p.y-cy)**2,0)/points.length);
    return {points,cx,cy,bend,width:maxX-minX,length:dist[dist.length-1]};
  }
  function point(path,t) {
    const p=clamp(t)*(path.points.length-1);
    const i=Math.min(Math.floor(p),path.points.length-2);
    const a=path.points[i], b=path.points[i+1];
    return {x:mix(a.x,b.x,p-i), y:mix(a.y,b.y,p-i)};
  }
  function remember(path=route) {
    if(history.length>=12) history.shift();
    history.push({path,variant:synth.variant});
  }
  function undo() {
    if(!history.length) return announce('Draw a path or try New flight first');
    const previous=history.pop();
    route=previous.path;
    synth.variant=previous.variant;
    lastStroke=clock;
    repaint=true;
    announce('Previous flight restored');
  }
  function vary() {
    remember();
    const cycles=.57+rand()*1.04, phase=rand()*twoPi;
    const amp=.065+rand()*.12, mid=.357+rand()*.117;
    const anchors=[];
    for(let i=0;i<=10;i++) {
      const t=i/10;
      anchors.push([.092+.816*t,mid+amp*Math.sin(t*twoPi*cycles+phase)+.032*Math.sin(t*15+phase)]);
    }
    route=curve(anchors);
    synth.variant=(synth.variant+1)%12;
    lastStroke=clock;
    repaint=true;
    if(paused || reduce.matches) positionBirds(0,true);
  }
  function nudge(x,y) {
    const dx=clamp(x,.02-Math.min(...route.points.map(p=>p.x)),.98-Math.max(...route.points.map(p=>p.x)));
    const dy=clamp(y,.105-Math.min(...route.points.map(p=>p.y)),.8-Math.max(...route.points.map(p=>p.y)));
    route=makeRoute(route.points.map(p=>({x:p.x+dx,y:p.y+dy})));
    lastStroke=clock;
    repaint=true;
    if(synth.playing) synth.touch(route.cx,route.cy);
  }
  function guide() {
    $('guide').classList.toggle('quiet',guided && synth.playing);
    $('guide').lastElementChild.textContent=synth.playing?'Draw a path to guide the birds':'Draw in the sky to play';
  }
  function transport() {
    $('play').classList.toggle('playing',synth.playing);
    $('play').lastElementChild.textContent=synth.playing?'Pause':'Play';
    guide();
    repaint=true;
  }
  function start() {
    if(synth.playing) return;
    paused=false;
    synth.start();
    transport();
  }
  function pause() {
    if(!synth.playing) return;
    synth.pause();
    paused=true;
    sparks.length=0;
    transport();
  }
  function toggle() { synth.playing ? pause() : start(); }
  function level() {
    $('mute').classList.toggle('muted',synth.muted);
    $('mute').setAttribute('aria-label',synth.muted?'Unmute':'Mute');
    $('mute').title=synth.muted?'Unmute (M)':'Mute (M)';
    $('volume').value=synth.muted?0:Math.round(synth.volume*100);
    $('volume').style.setProperty('--fill',$('volume').value+'%');
    synth.setMix();
  }
  function mute() {
    synth.muted=!synth.muted;
    if(!synth.muted && !synth.volume) synth.volume=.65;
    level();
  }
  function setWeather(value) {
    knobs.weather=value;
    weatherButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(value===i)));
    synth.setMix();
    repaint=true;
  }
  function adjust(key,value) {
    const input=$(key), face=input.parentElement;
    input.value=String(value);
    knobs[key]=Number(input.value);
    const scale=(knobs[key]-Number(input.min))/(input.max-input.min);
    face.style.setProperty('--angle',scale*280+'deg');
    face.querySelector('output').value=input.value;
    input.setAttribute('aria-valuetext',input.value+(key==='birds'?' birds':' percent'));
    repaint=true;
    if(key!=='birds') synth.setMix();
  }
  function changeScene(index,reset=false) {
    if(stroke) finishStroke(false);
    const changed=index!==scene;
    scene=index;
    const song=CloudAudio.songs[scene];
    sceneButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(scene===i)));
    if(changed) paintSky();
    route=curve(routes[scene]);
    sparks.length=history.length=0;
    guided=false;
    lastStroke=-9;
    for(const key of dials) adjust(key,song[key]);
    setWeather(song.weather);
    $('bpm').textContent=song.bpm+' BPM';
    synth.configure(scene,knobs);
    positionBirds(0,true);
    guide();
    repaint=true;
    if(reset) announce('Scene restarted');
  }

  // A range remains underneath each dial for focus, screen readers and keys.
  for(const key of dials) {
    const input=$(key);
    let drag;
    input.addEventListener('input',()=>adjust(key,input.value));
    input.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0) return;
      e.preventDefault();
      input.focus({preventScroll:true});
      input.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,value:Number(input.value),id:e.pointerId};
    });
    input.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId) return;
      const delta=e.clientX-drag.x+drag.y-e.clientY;
      adjust(key,drag.value+delta*(input.max-input.min)/120);
    });
    input.addEventListener('lostpointercapture',()=>{ drag=null; });
    input.addEventListener('dblclick',()=>adjust(key,CloudAudio.songs[scene][key]));
  }
  $('volume').addEventListener('input',e=>{
    synth.volume=Number(e.target.value)/100;
    synth.muted=synth.volume===0;
    level();
  });
  $('mute').addEventListener('click',mute);
  $('play').addEventListener('click',toggle);
  $('new').addEventListener('click',vary);
  $('reset').addEventListener('click',()=>changeScene(scene,true));
  weatherButtons.forEach((b,i)=>b.addEventListener('click',()=>setWeather(i)));
  sceneButtons.forEach((b,i)=>{
    Landscape.paint(b.querySelector('canvas'),246,144,i,true);
    b.addEventListener('click',()=>changeScene(i));
  });
  const help=$('instructions');
  $('help').addEventListener('click',()=>help.showModal());
  help.addEventListener('click',e=>{
    if(e.target!==help) return;
    const box=help.getBoundingClientRect();
    if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) help.close();
  });
  window.addEventListener('keydown',e=>{
    if(help.open || e.ctrlKey || e.metaKey || e.altKey || stroke) return;
    const key=e.key.toLowerCase();
    const dirs={arrowup:[0,-.035],arrowdown:[0,.035],arrowleft:[-.032,0],arrowright:[.032,0]};
    if(dirs[key]) {
      if(e.target.matches('input')) return;
      e.preventDefault();
      if(!e.repeat) remember();
      nudge(...dirs[key]);
      return;
    }
    if(e.repeat) return;
    if(key===' ' && !e.target.closest('button')) {
      e.preventDefault();
      toggle();
    } else if(key==='enter' && e.target===canvas) {
      e.preventDefault();
      start();
      synth.touch(route.cx,route.cy);
    } else if(key==='?') help.showModal();
    else if(key==='n') vary();
    else if(key==='z') undo();
    else if(key==='w') setWeather((knobs.weather+1)%3);
    else if(key==='m') mute();
    else if(key==='r') changeScene(scene,true);
    else if(/^[1-4]$/.test(key)) changeScene(Number(key)-1);
  });

  function where(e) {
    const b=canvas.getBoundingClientRect();
    return {x:clamp((e.clientX-b.left)/b.width,.018,.982),y:clamp((e.clientY-b.top)/b.height,.08,.82)};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || stroke) return;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    start();
    const p=where(e);
    oldRoute=route;
    stroke={id:e.pointerId,points:[p]};
    synth.touch(p.x,p.y);
    repaint=true;
  });
  function extend(e) {
    if(stroke?.id!==e.pointerId) return;
    const p=where(e), list=stroke.points, prev=list[list.length-1];
    if(Math.hypot((p.x-prev.x)*W,(p.y-prev.y)*H)<4) return;
    if(list.length>384) stroke.points=list.filter((_,i)=>!(i%2));
    stroke.points.push(p);
    route=makeRoute(stroke.points);
    synth.touch(p.x,p.y);
    guided=true;
    guide();
    repaint=true;
  }
  function finishStroke(keep) {
    if(!stroke) return;
    if(!keep) route=oldRoute;
    else if(stroke.points.length>1) {
      remember(oldRoute);
      lastStroke=clock;
    }
    stroke=null;
    oldRoute=null;
    repaint=true;
  }
  canvas.addEventListener('pointermove',extend);
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==stroke?.id) return;
    extend(e);
    finishStroke(true);
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===stroke?.id) finishStroke(false);
  });

  // Independent wing rhythms, offsets and depths keep the line alive as a flock.
  const birds=Array.from({length:64},(_,i)=>({
    x:0,y:0,dx:0,dy:0,seed:rand()*twoPi,speed:2.6+rand()*3.4,
    scale:.43+rand()**1.7*1.1, bank:(rand()-.5)*.57, flap:.58+rand()*.49,
    jitter:(rand()-.5)*.75, lane:Math.cos(i*2.39)*(.32+rand()*.72),
    dark:i%5, turn:i%3===0?-1:1, ready:false,
  }));
  function positionBirds(dt,instant=false) {
    const count=knobs.birds, wind=knobs.weather===1?1.55:1;
    const unit=Math.min(W*.046,H*.052,54);
    const flockScale=clamp(W/H,.55,1);
    const gather=clamp(1-route.length/(W*.32));
    const speed=1-Math.exp(-dt*(stroke?8:4.7));
    for(let i=0;i<birds.length;i++) {
      const bird=birds[i];
      if(i>=count) { bird.ready=false; continue; }
      const phase=bird.seed, d=clock*wind;
      const t=(i+.5+bird.jitter)/count;
      const p=point(route,t+.008*Math.sin(phase+d*.72));
      const distance=(.026+.036*Math.sin(t*Math.PI))*flockScale;
      const x=p.x*W+Math.sin(d*.54+phase)*unit*.46+Math.sin(d*.34+t*3)*W*.018;
      const y=p.y*H+H*(bird.lane*distance+.016*Math.sin(t*12+d*.53))+
          unit*.32*Math.sin(phase+d*.94);
      bird.size=unit*bird.scale*(1.09-.25*count/64);
      const radius=gather*Math.sqrt(t)*Math.min(W*.17,H*.22);
      bird.tx=x+radius*Math.cos(i*2.4);
      bird.ty=y+radius*Math.sin(i*2.4)*.68;
    }
    // A small personal radius matters especially when a path crosses itself.
    for(let i=0;i<count;i++) {
      const a=birds[i];
      for(let j=i+1;j<count;j++) {
        const b=birds[j], x=b.tx-a.tx, y=(b.ty-a.ty)*1.8;
        const sep=(a.size+b.size)*.56, d=x*x+y*y;
        if(d>sep*sep) continue;
        const push=(sep/Math.sqrt(Math.max(.01,d))-1)*.52;
        a.tx-=x*push;
        a.ty-=y*push*.65;
        b.tx+=x*push;
        b.ty+=y*push*.65;
      }
      const snap=instant || !a.ready;
      const targetX=clamp(a.tx,a.size*.52,W-a.size*.52);
      const targetY=clamp(a.ty,.07*H,.825*H);
      const x=snap?targetX:mix(a.x,targetX,speed);
      const y=snap?targetY:mix(a.y,targetY,speed);
      a.dx=snap?0:mix(a.dx,(x-a.x)/Math.max(dt,.01),.24);
      a.dy=snap?0:mix(a.dy,(y-a.y)/Math.max(dt,.01),.24);
      a.x=x; a.y=y; a.ready=true;
    }
  }
  function gull(b) {
    const beat=clock*b.speed+b.seed;
    const wing=(.35+.44*Math.sin(beat)) * b.flap;
    const bank=b.bank+.1*Math.sin(b.seed+clock*.95)+clamp(b.dy*.0017,-.35,.35);
    const left=wing+.16*Math.cos(beat), right=.9*wing+.12*Math.sin(beat+.65);
    const r=b.size*.5;
    pen.save();
    pen.translate(b.x,b.y);
    pen.rotate(bank);
    pen.scale(r*b.turn,r);
    pen.fillStyle=b.dark?'#211a31':'#38263e';
    pen.globalAlpha=.87+Math.min(.13,b.scale*.115);
    pen.beginPath();
    pen.moveTo(-1,-left);
    pen.bezierCurveTo(-.72,-left-.03,-.39,-.49*left-.215,-.065,-.095);
    pen.quadraticCurveTo(.005,-.19,.074,-.105);
    pen.bezierCurveTo(.33,-right*.46-.23,.69,-right-.11,1,-right);
    pen.bezierCurveTo(.77,-right+.045,.4,-right*.41,.143,.066);
    pen.lineTo(.015,.205);
    pen.lineTo(-.087,.122);
    pen.bezierCurveTo(-.39,-left*.39+.025,-.67,-left+.125,-1,-left);
    pen.fill();
    pen.restore();
  }

  const motes=Array.from({length:205},()=>({
    x:rand(),y:rand(),speed:.46+rand()*.7,phase:rand()*twoPi,size:.48+rand()*.98,
  }));
  function atmosphere() {
    const sky=Landscape.skies[scene];
    if(knobs.weather===2) {
      pen.fillStyle='#28365d3d';
      pen.fillRect(0,0,W,H);
      pen.strokeStyle='#e2f1ff';
      pen.lineWidth=.85;
      pen.beginPath();
      for(const m of motes) {
        const u=(m.x-clock*.094*m.speed)%1, v=(m.y+clock*.76*m.speed)%1;
        const x=(u<0?u+1:u)*W, y=v*H;
        pen.moveTo(x,y);
        pen.lineTo(x-3*m.size,y+13*m.size);
      }
      pen.globalAlpha=.31;
      pen.stroke();
    } else if(knobs.weather===1) {
      pen.lineWidth=1;
      pen.strokeStyle=sky.highlights;
      for(let i=0;i<20;i++) {
        const m=motes[i], v=clock*m.speed;
        const x=(((m.x+.087*v)%1)*1.3-.3)*W, y=(.18+m.y*.56)*H;
        const len=m.size*W*.14;
        pen.globalAlpha=.08+.15*(.5+.5*Math.sin(m.phase+v));
        pen.beginPath();
        pen.moveTo(x,y);
        pen.bezierCurveTo(x+len*.34,y-13,x+len*.64,y+8,x+len,y-6);
        pen.stroke();
      }
    }
    for(let i=0;i<62;i++) {
      const m=motes[i], s=m.size;
      pen.globalAlpha=(.44+.39*Math.sin(m.phase+clock*1.34))*(knobs.weather===2?.35:1);
      pen.fillStyle=sky.highlights;
      if(i<30) {
        const x=sky.orb[0]*W+(m.x-.5)*H*.22+Math.sin(m.phase+clock)*5;
        pen.fillRect(x,(.734+m.y*.14)*H,1+s*4,1);
      } else {
        const x=((m.x+clock*.009*m.speed)%1)*W;
        const y=(.13+m.y*.62)*H+8*Math.sin(m.phase+clock*m.speed);
        pen.beginPath(); pen.arc(x,y,s*.79,0,twoPi); pen.fill();
      }
    }
    pen.globalAlpha=1;
  }
  function trace() {
    const alpha=stroke?1:clamp(1-(clock-lastStroke)/2.3);
    if(!alpha || (!stroke && (paused || reduce.matches))) return;
    pen.save();
    pen.lineCap='round';
    pen.lineJoin='round';
    pen.globalAlpha=alpha*.72;
    pen.strokeStyle='#fff0c9';
    pen.lineWidth=1.6;
    pen.setLineDash([2,6]);
    pen.beginPath();
    const list=stroke?stroke.points:route.points;
    for(const p of list) pen.lineTo(p.x*W,p.y*H);
    pen.stroke();
    if(stroke) {
      const end=list[list.length-1];
      pen.setLineDash([]);
      pen.beginPath();
      pen.arc(end.x*W,end.y*H,9,0,twoPi);
      pen.stroke();
    }
    pen.restore();
  }
  function chimes() {
    if(!synth.ctx) return;
    for(let i=sparks.length-1;i>=0;i--) {
      const spark=sparks[i], age=synth.ctx.currentTime-spark.time;
      if(age<0) continue;
      if(age>1.3) { sparks.splice(i,1); continue; }
      const p=age/1.3, x=spark.x*W, y=spark.y*H;
      pen.save();
      pen.globalAlpha=(1-p)**2*spark.energy;
      pen.strokeStyle='#fff8cd';
      pen.lineWidth=1.25;
      pen.beginPath(); pen.arc(x,y,5+Math.sqrt(p)*43,0,twoPi); pen.stroke();
      pen.fillStyle='#fff8d7';
      for(let k=0;k<6;k++) {
        const a=k*2.4+p, r=(12+3*k)*Math.sqrt(p);
        pen.beginPath();
        pen.arc(x+Math.sin(a)*r,y+Math.cos(a)*r-p*17,1.9-p,0,twoPi);
        pen.fill();
      }
      pen.restore();
    }
  }
  function draw(dt,instant=false) {
    positionBirds(dt,instant);
    pen.clearRect(0,0,W,H);
    atmosphere();
    trace();
    chimes();
    for(let i=0;i<knobs.birds;i++) gull(birds[i]);
    repaint=false;
  }
  function frame(now) {
    if(document.hidden) return;
    frameId=requestAnimationFrame(frame);
    const still=paused || reduce.matches;
    if(still && !repaint) return;
    if(now-lastFrame<33 && !repaint) return;
    const dt=Math.min(.09,(now-lastFrame)/1000);
    if(!still) clock+=dt;
    lastFrame=now;
    draw(dt,still);
  }
  function paintSky() {
    Landscape.paint($('vista'),canvas.width,canvas.height,scene);
  }
  function resize() {
    const b=canvas.getBoundingClientRect();
    if(!b.width || !b.height || (W===b.width && H===b.height)) return;
    W=b.width; H=b.height;
    const ratio=Math.min(devicePixelRatio || 1,1.6,2200/W,1350/H);
    canvas.width=Math.round(W*ratio);
    canvas.height=Math.round(H*ratio);
    pen.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    paintSky();
    if(route) draw(0,true);
  }
  let resizeTimer;
  const observer=new ResizeObserver(()=>{
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(resize,105);
  });
  observer.observe(canvas);
  function sleep() {
    cancelAnimationFrame(frameId);
    finishStroke(false);
    pause();
  }
  function wake() {
    if(document.hidden) return;
    cancelAnimationFrame(frameId);
    lastFrame=performance.now();
    repaint=true;
    frameId=requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake());
  window.addEventListener('pagehide',sleep);
  window.addEventListener('pageshow',wake);
  reduce.addEventListener('change',()=>{ repaint=true; });
  resize();
  changeScene(0);
  draw(0,true);
  wake();
})();

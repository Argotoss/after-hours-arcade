(() => {
  'use strict';
  const pi = Math.PI, tau = pi * 2;
  const {sin, cos, atan2, hypot, max, min, exp, abs} = Math;
  const directions = [0, tau/3, -tau/3];
  const colors = ['#ff665d','#ffce48','#47e5cf'];
  const cream = '#fff6db';
  const sound = WashSound.play;
  const $ = id => document.getElementById(id);
  const canvas = $('game'), c = canvas.getContext('2d');

  // Shirts are [color, x, y]. Each slat is a capsule with rounded ends.
  const loads = [
    {
      title:'Fresh start', hint:'Roll each shirt into the pocket with its color and symbol.',
      tip:'Hold a direction or drag around the drum.',
      shirts:[[0,0,81],[2,-104,-57],[1,99,-61]], tilt:0, sockets:1, suds:1,
      slats:[], par:22
    },
    {
      title:'Odd socks', hint:'Purple socks knock shirts off course. Time your turn to slip past.',
      tip:'Bump to jump away from the rim.',
      shirts:[[0,65,-105],[2,-104,15],[1,-10,106],[0,105,58]], tilt:.69, sockets:2, suds:0,
      slats:[[-71,-78,52,.37],[65,2,43,-.82]], par:30
    },
    {
      title:'Bubble bath', hint:'Soap bubbles make shirts float against gravity. Bump to pop them.',
      tip:'Watch the striped bars. They deflect shirts.',
      shirts:[[1,-123,-84],[2,14,-144],[0,139,-50],[1,58,102],[2,-86,114]], tilt:-.86, sockets:1, suds:3,
      slats:[[-74,11,53,-.85],[74,11,53,.85]], par:42
    },
    {
      title:'Spin cycle', hint:'The pockets slide around the rim. Aim a little ahead of them.',
      tip:'Sort in quick succession to build a combo.',
      shirts:[[0,-129,-96],[1,-42,-138],[2,76,-126],[2,-131,89],[0,126,60],[1,10,128]],
      tilt:1.04, drift:.27, sockets:2, suds:2, slats:[[-89,-13,36,.19],[76,-24,36,-.5],[1,66,34,-.13]], par:53
    },
    {
      title:'Last rinse', hint:'The pockets reverse direction. Use the bump to clear the dividers.',
      tip:'One last load for the golden coin!',
      shirts:[[2,-148,-43],[1,-61,-146],[2,69,-140],[0,152,-28],[0,-126,107],[1,126,103],[0,-5,163]],
      tilt:-1.55, drift:-.34, sockets:2, suds:3, slats:[[-66,-43,37,-.75],[70,-30,37,.9],[-6,76,39,.08]], par:65
    }
  ];
  let level = 0, mode, load, items, socks, suds, score = 0, bank = 0, best = 0;
  let angle, speed, aim, elapsed, t = 0, cooldown, chain, lastMatch, messageUntil;
  let celebration, bonus, shake, wash, lastSplash, lastClick, record = false;
  let particles = [], texts = [], receipts = [], heldKeys = new Set(), heldButtons = new Map(), drag = null;
  let hintTime = 0, markTime = 0;
  const memoryKey = 'gravity-laundromat.best.v1';
  try { best = Number(localStorage.getItem(memoryKey)) || 0; } catch {}
  const gate = k => load.tilt + directions[k] + (load.drift || 0)*elapsed;
  const wrapped = a => atan2(sin(a),cos(a));
  const pad = (n,len=2) => String(n).padStart(len,'0');
  const fit = (x,limit) => max(-limit,min(x,limit));
  const put = (id,text) => {const e=$(id); if (e && e.textContent !== text) e.textContent = text;};
  const actionLabels = {ready:'Insert coin',play:'Pause cycle',paused:'Resume',clear:'Next load',won:'Play again'};
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timePoints=()=>max(0,Math.ceil(load.par-elapsed))*5;

  function updateMeter() {
    const remaining=timePoints();
    const activeChain=chain>0&&elapsed-lastMatch<3.4;
    put('bonusLabel',activeChain?'Combo ×'+chain+'  ·  Bonus':remaining?'Time bonus':'Free spin');
    put('bonus',remaining?'+'+remaining:'∞');
    $('fill').style.width=100*max(0,1-elapsed/load.par)+'%';
  }

  function sync() {
    put('load',pad(level+1)+'/05');
    put('count',(load.shirts.length-items.length)+'/'+load.shirts.length);
    put('points',pad(score,5));
    put('heading',mode==='won'?'All clean!':mode==='clear'?'Load complete!':load.title);
    put('hint',mode==='won' ? (record?'New high score! ':'')+'Five loads finished. Best score '+pad(best,5)+'.'
      : mode==='clear' ? 'Time bonus +'+bonus+' points. Up next, '+loads[level+1].title+'.' : load.hint);
    put('startLabel',actionLabels[mode]);
    document.body.dataset.mode = mode;
    $('pause').disabled = mode!=='paused' && mode!=='play';
    $('pause').setAttribute('aria-label',mode==='paused'?'Resume':'Pause');
    $('start').setAttribute('aria-label',actionLabels[mode]);
    const disabled = !['play','ready'].includes(mode);
    for(const id of ['left','right','kick']) $(id).disabled=disabled;
  }
  function say(text,duration=2.2) {
    put('status',text);
    messageUntil=t+duration;
  }
  function clearInput() {
    heldKeys.clear();
    heldButtons.clear();
    drag = aim = null;
    $('left').classList.remove('pressed');
    $('right').classList.remove('pressed');
  }
  function reset() {
    clearInput();
    load=loads[level];
    mode='ready';
    score=bank;
    angle=speed=cooldown=elapsed=chain=celebration=bonus=shake=wash=0;
    lastMatch=lastClick=lastSplash=-10;
    t=hintTime=markTime=0;
    particles=[]; texts=[]; receipts=[];
    items=load.shirts.map(([k,x,y],i)=>({k,x,y,u:0,v:0,a:(i%3-1)*.34,spin:0,wet:false,soap:0,hit:0}));
    socks=Array.from({length:load.sockets},(_,i)=>({phase:i*pi+.18,flash:0}));
    suds=Array.from({length:load.suds},(_,i)=>({phase:i*2.37,wait:0}));
    hazards(0);
    sync();
    say(best?'Free play • Best '+pad(best,5):'Free play • No time limit',100);
  }
  function play() {
    if(mode==='play')return;
    if(mode==='won'){level=bank=0;record=false;reset();}
    if(mode==='clear'){bank=score;level++;reset();}
    sound(mode==='ready'?'coin':'spin');
    mode='play'; sync();updateMeter();say(load.tip,3.8);
  }
  function pause() {
    if(mode==='play'){
      clearInput();mode='paused';speed=0;sync();say('Paused • Your laundry can wait.');
    } else if(mode==='paused') play();
  }
  function action() {
    WashSound.wake();
    if(mode==='play') pause(); else play();
  }
  function finish() {
    bonus=timePoints();
    score+=bonus;
    mode=level===loads.length-1?'won':'clear';
    if(mode==='won') {
      record=score>best;
      best=max(score,best);
      try {localStorage.setItem(memoryKey,String(best));} catch {}
    }
    clearInput();speed=0;celebration=0;chain=0;
    say(mode==='won'?'Golden coin earned!':'Perfectly sorted • '+elapsed.toFixed(1)+'s',100);
    sound(mode==='won'?'win':'clear');
    sync();
  }
  function scatter(x,y,color,n,strength,kind='drop') {
    for(let i=0;i<n;i++) {
      const a=Math.random()*tau, v=strength*(.35+Math.random()*.65), life=.32+Math.random()*.39;
      particles.push({x,y,u:cos(a)*v,v:sin(a)*v,r:2+Math.random()*4,age:0,life,color,kind,a});
    }
  }
  function popText(x,y,text,color=cream) {
    texts.push({x:fit(x,166),y:fit(y,174),text,color,age:0});
  }
  function bump() {
    if (mode==='ready') play();
    if(mode!=='play'||cooldown>0)return;
    sound('bump');cooldown=.85;shake=3.5;wash=.38;
    let popped=0;
    for(const p of items) {
      if(p.soap>0){popped++;burstSoap(p);}
      const length=max(80,hypot(p.x,p.y));
      p.u=p.u*.52+sin(angle)*320-p.x/length*213;
      p.v=p.v*.52-cos(angle)*320-p.y/length*213;
      p.spin+=4;
    }
    for(let i=-2;i<=2;i++) {
      const a=angle+i*.28;
      scatter(-sin(a)*168,cos(a)*168,'#a9ffee',6,215);
    }
    if(popped) say('Pop! Back to normal gravity.');
  }
  function hazards(dt) {
    socks.forEach((s,i)=>{
      const a=s.phase+elapsed*(i?-1.03:.91);
      const r=level===0?161:139+32*sin(1.46*elapsed+i*2);
      s.x=cos(a)*r; s.y=sin(a)*r; s.a=sin(a*3)*.52;
      s.flash=max(0,s.flash-dt);
    });
    suds.forEach((b,i)=>{
      b.wait=max(0,b.wait-dt);
      const a=b.phase-elapsed*(.62+.07*i);
      const r=level===0?157:113+42*sin(1.65*elapsed+i);
      b.x=-cos(a)*r;b.y=sin(a)*r+9*sin(2.2*elapsed+i);
    });
  }
  function burstSoap(p) {
    p.soap=0;
    scatter(p.x,p.y,'#bbfaff',10,136,'ring');
  }
  function match(p) {
    p.done=true;
    chain=elapsed-lastMatch<3.4 ? min(5,chain+1) : 1;
    const points=100+25*(chain-1);
    lastMatch=elapsed;
    score+=points;
    receipts.push({...p,age:0,a0:gate(p.k)});
    sound('match',chain-1);
    scatter(p.x,p.y,colors[p.k],18,195,'star');
    scatter(p.x,p.y,cream,6,150,'star');
    popText(p.x*.8,p.y*.8,'+'+points,colors[p.k]);
    say(chain>1?'Combo ×'+chain+'!  +'+points:'Clean!  +100',1.45);
  }
  function wall(p) {
    const r=hypot(p.x,p.y);
    if(r<205)return;
    const nx=p.x/r, ny=p.y/r;
    const f=max(0,p.u*nx+p.v*ny);
    p.x=nx*205;p.y=ny*205;
    if (p.soap<=0 && -nx*sin(gate(p.k))+ny*cos(gate(p.k)) > cos(.355)) {
      match(p);
      return;
    }
    p.u-=1.29*f*nx; p.v-=1.29*f*ny;
    p.spin=(ny*p.u-nx*p.v)/49;
    if(f>180 && elapsed-lastClick>.12) {sound('hit');lastClick=elapsed;}
  }
  function collide(p,x,y,r,sock) {
    const dx=p.x-x,dy=p.y-y,d=hypot(dx,dy);
    if(d>=r)return;
    const nx=d?dx/d:1, ny=d?dy/d:0;
    p.x+=(r-d)*nx; p.y+=(r-d)*ny;
    let force=1.48*max(0,-p.u*nx-p.v*ny);
    if (sock && p.hit<=0) {
      force+=280;
      p.hit=.55;p.spin=8;sock.flash=.3;
      chain=0;shake=2.4;
      scatter(x,y,'#d7adff',7,142,'star');
      popText(p.x,p.y,'BOP!','#e0baff');
      sound('sock');
      if(t>messageUntil-.2) say('Socks bounce shirts away!',1.7);
    }
    p.u+=force*nx;p.v+=force*ny;
  }
  function separate(p,q) {
    const dx=p.x-q.x,dy=p.y-q.y,d=hypot(dx,dy);
    if(d>=46)return;
    const nx=d?dx/d:1,ny=d?dy/d:0,f=max(0,(q.u-p.u)*nx+(q.v-p.v)*ny)*.67;
    const overlap=(46-d)*.5;
    p.x+=nx*overlap;p.y+=ny*overlap;q.x-=nx*overlap;q.y-=ny*overlap;
    p.u+=f*nx;p.v+=f*ny;q.u-=f*nx;q.v-=f*ny;
    p.spin+=f*.009;q.spin-=f*.009;
  }
  function move(p,dt) {
    p.hit-=dt;
    if(p.soap>0) {
      p.soap-=dt;
      if(p.soap<=0)burstSoap(p);
    }
    const gravity=p.soap>0?-485:970;
    const dragFactor=exp(-dt*(p.soap>0?3.2:p.wet?2.36:1.65));
    p.u=fit((p.u-sin(angle)*gravity*dt)*dragFactor,690);
    p.v=fit((p.v+cos(angle)*gravity*dt)*dragFactor,690);
    p.x+=p.u*dt;p.y+=p.v*dt;p.a+=(p.spin+p.u/135)*dt;p.spin*=exp(-dt*3);
    const depth=-p.x*sin(angle)+p.y*cos(angle);
    if(!p.wet && depth>144 && hypot(p.u,p.v)>110){
      scatter(p.x,p.y,'#c7fff2',9,155);
      if(elapsed-lastSplash>.2){sound('splash');lastSplash=elapsed;}
    }
    p.wet=depth>144;
    for(const [x,y,len,a] of load.slats) {
      const s=fit((p.x-x)*cos(a)+(p.y-y)*sin(a),len);
      collide(p,x+s*cos(a),y+s*sin(a),33);
    }
    for(const s of socks)collide(p,s.x,s.y,46,s);
    for(const b of suds) {
      if(b.wait>0 || p.soap>0 || hypot(p.x-b.x,p.y-b.y)>37)continue;
      b.wait=4.5;
      p.soap=1.85;
      p.u*=.24;p.v*=.24;sound('soap');
      scatter(p.x,p.y,'#e7d4ff',6,130,'ring');
      say('Floating! Bump to pop the bubble.',1.8);
    }
  }
  function simulation(dt) {
    elapsed+=dt;
    cooldown=max(0,cooldown-dt);
    const left=heldKeys.has('ArrowLeft')||heldKeys.has('KeyA')||heldButtons.has('left');
    const right=heldKeys.has('ArrowRight')||heldKeys.has('KeyD')||heldButtons.has('right');
    const before=angle;
    if(aim!==null)speed=fit(wrapped(aim-angle)*13,6.1);
    else speed=(Number(left)-Number(right))*2.63;
    angle+=speed*dt;
    if(Math.floor(before*6/pi)!==Math.floor(angle*6/pi))sound('spin');
    hazards(dt);
    for(const p of items)move(p,dt);
    for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)separate(items[i],items[j]);
    for(const p of items)wall(p);
    if(items.some(p=>p.done)) {
      items=items.filter(p=>!p.done);
      if(!items.length)finish();else sync();
    }
    if(mode==='play' && t>messageUntil) {
      const tips=[load.tip,'Point the arrow toward a matching pocket.','Space or Bump gives shirts a kick.'];
      say(tips[hintTime++%tips.length],5);
    }
  }
  function effects(dt) {
    shake=max(0,shake-22*dt);wash=max(0,wash-dt);
    for(const p of particles) {
      p.age+=dt;p.x+=p.u*dt;p.y+=p.v*dt;
      p.u-=sin(angle)*380*dt;p.v+=cos(angle)*380*dt;
    }
    particles=particles.filter(p=>p.age<p.life);
    for(const effect of [...texts,...receipts])effect.age+=dt;
    texts=texts.filter(o=>o.age<.84);
    receipts=receipts.filter(o=>o.age<.37);
    if(mode==='won'||mode==='clear') {
      celebration+=dt;
      if(celebration>.17&&celebration<1.6&&celebration>markTime){
        const a=markTime*19;
        scatter(sin(a)*152,cos(a)*135,colors[Math.floor(markTime*15)%3],10,162,'star');
        markTime=celebration+.135;
      }
    }
  }

  document.addEventListener('pointerdown',()=>WashSound.wake(),{once:true,capture:true});
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(!['ArrowLeft','ArrowRight','KeyA','KeyD','Space','Enter','Escape','KeyP','KeyR','KeyM'].includes(e.code))return;
    if((e.code==='Enter'||e.code==='Space')&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
    e.preventDefault();
    if(e.repeat)return;
    WashSound.wake();
    if(e.code==='Escape'||e.code==='KeyP')pause();
    else if(e.code==='Enter')action();
    else if(e.code==='KeyM')$('audio').click();
    else if(e.code==='KeyR')reset();
    else if(e.code==='Space') {
      if(mode==='won'||mode==='clear'||mode==='paused')play();else bump();
    } else {
      if(mode==='ready')play();
      if(mode!=='play')return;
      aim=null;heldKeys.add(e.code);
    }
  });
  window.addEventListener('keyup',e=>heldKeys.delete(e.code));
  window.addEventListener('blur',()=>{clearInput();if(mode==='play')pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
  $('start').onclick=action;
  $('pause').onclick=()=>{WashSound.wake();pause();};
  $('reset').onclick=()=>{WashSound.wake();sound('spin');reset();};
  $('audio').onclick=()=>{
    const enabled=WashSound.toggle();
    $('audio').setAttribute('aria-pressed',String(!enabled));
    $('audio').setAttribute('aria-label',enabled?'Mute sound':'Enable sound');
  };
  $('kick').onclick=()=>{WashSound.wake();bump();};
  document.addEventListener('click',e=>{
    if(e.detail>0)e.target.closest('button')?.blur();
  });
  for(const id of ['left','right']) {
    const button=$(id);
    button.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();WashSound.wake();
      if(mode==='ready')play();
      if(mode!=='play')return;
      button.setPointerCapture(e.pointerId);
      heldButtons.set(id,e.pointerId);aim=null;
    };
    button.onlostpointercapture=e=>{if(heldButtons.get(id)===e.pointerId)heldButtons.delete(id);};
    button.onclick=e=>{
      if(e.detail!==0)return;
      if(mode==='ready')play();
      if(mode==='play')aim=angle+(id==='left'?1:-1)*pi/6;
    };
  }
  function steer(e) {
    const b=canvas.getBoundingClientRect();
    const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
    if(hypot(x,y)>.055*b.width)aim=atan2(-x,y);
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||drag!==null)return;
    WashSound.wake();
    if(mode==='paused'||mode==='won'||mode==='clear'){play();return;}
    if(mode==='ready')play();
    canvas.setPointerCapture(e.pointerId);
    drag=e.pointerId;steer(e);
  };
  canvas.onpointermove=e=>{if(drag===e.pointerId)steer(e);};
  canvas.onlostpointercapture=e=>{if(drag===e.pointerId)drag=null;};
  let last=performance.now(),previousMode='';
  function frame(now) {
    const idle=mode==='ready'||((mode==='clear'||mode==='won')&&celebration>2.5);
    if(previousMode===mode && (mode==='paused'||(idle && now-last<1000/24))){
      requestAnimationFrame(frame);
      return;
    }
    previousMode=mode;
    const dt=min(.055,max(0,(now-last)/1000));
    last=now;
    if(mode!=='paused'){
      t+=dt;
      if(mode==='play'){
        const steps=Math.ceil(dt*120);
        for(let i=0;i<steps&&mode==='play';i++)simulation(dt/steps);
      }
      effects(dt);
    }
    $('left').classList.toggle('pressed',heldButtons.has('left')||heldKeys.has('ArrowLeft')||heldKeys.has('KeyA'));
    $('right').classList.toggle('pressed',heldButtons.has('right')||heldKeys.has('ArrowRight')||heldKeys.has('KeyD'));
    $('kick').style.setProperty('--ready',100*(1-cooldown/.85)+'%');
    if(mode==='play')updateMeter();
    const view={load,level,mode,items,socks,suds,angle,speed,t,particles,texts,receipts,
      shake:reducedMotion?0:shake,wash,celebration,bonus,score,gate,colors};
    WashDisplay.draw(c,view);
    requestAnimationFrame(frame);
  }
  reset();requestAnimationFrame(frame);
})();

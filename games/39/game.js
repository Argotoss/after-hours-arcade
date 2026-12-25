(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { Race, cups, distance, X, Y, R } = window.Regatta;
  const canvas = $('sea'), chart = new window.TempestChart(canvas);
  const keys = new Set(), held = new Map(), numerals = ['I','II','III'];
  const profile = 'tabletop-tempest.v1.';
  const sum = times => times.reduce((a,b)=>a+b,0);
  const format = seconds => {
    const n=Math.floor(seconds*10);
    return Math.floor(n/600) + ':' + String(Math.floor(n/10)%60).padStart(2,'0') + '.' + n%10;
  };
  function readBest(key) {
    try {return Number(localStorage.getItem(profile+key))||0} catch {return 0}
  }
  function saveBest(key,time) {
    const old=readBest(key);
    if(old&&old<=time)return false;
    try {localStorage.setItem(profile+key,String(time))} catch {}
    return true;
  }
  let audio, sound=true;
  function enableAudio(){
    if(!sound)return;
    try {
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      if(!audio)audio=new Context();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    } catch {audio=null}
  }
  // Two softly detuned partials give each passed ring a little porcelain ping.
  function note(hz,delay=.0,length=.26,volume=.05) {
    if(!audio||!sound||audio.state!=='running')return;
    const at=audio.currentTime+delay;
    for(const partial of [1,2.01]){
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.frequency.setValueAtTime(hz*partial,at);
      osc.frequency.exponentialRampToValueAtTime(hz*partial*.996,at+length);
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.exponentialRampToValueAtTime(volume/(partial**2),at+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,at+length);
      osc.connect(gain);gain.connect(audio.destination);
      osc.start(at);osc.stop(at+length+.01);
    }
  }
  function tune(notes,space=.1){notes.forEach((hz,i)=>note(hz,i*space,.45,.053))}
  $('sound').onclick=()=>{
    sound=!sound;enableAudio();
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').setAttribute('aria-label',sound?'Mute sounds':'Enable sounds');
    if(sound)note(784);
  };
  let mode='ready', race, level=0, aim=null, pointer=null, needsPaint=true;
  let clock=0, last=performance.now(), times=[], lastDisplay='';
  function active(name){
    if(keys.has(name))return true;
    for(const key of held.values())if(key===name)return true;
    return false;
  }
  function release(){
    keys.clear();held.clear();aim=null;pointer=null;
    document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));
  }
  function setText(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value}
  function updateScore(){
    const p=race.player,n=race.course.points.length;
    setText('you',p.i+'/'+n);setText('them',race.rival.i+'/'+n);
    setText('clock',format(race.time));
    const pct=Math.round(p.charge*100);
    $('power').style.transform='scaleX('+pct/100+')';
    $('power').classList.toggle('low',p.exhausted);
    $('boost').style.setProperty('--charge',pct+'%');
    $('boost').classList.toggle('refilling',p.exhausted);
    setText('wind',p.exhausted?'Refilling':p.fast?'Full sail!':'Sail  '+pct+'%');
    const seconds=6-Math.floor(race.time%6);
    const turning=race.level===2&&seconds<=2;
    const flow=p.hit>0?'Splash!':turning?'Tide turns in '+seconds+'s':p.ride>20?'Riding current':p.ride< -17?'Against tide':'Cruising';
    if(lastDisplay!==flow){setText('current',flow);lastDisplay=flow}
  }
  function screen(next,story,button){
    mode=next;needsPaint=true;release();
    const live=mode==='racing', ready=mode==='ready';
    $('game').dataset.mode=mode;
    $('game').dataset.level=level;
    $('race').hidden=!live;
    $('pause').hidden=!live;
    $('go').hidden=live;
    $('story').textContent=story||race.course.hint;
    $('buttonText').textContent=button||'Set sail';
    const best=readBest('cup'+level);
    $('record').hidden=!(best&&ready);
    $('record').textContent='Best '+format(best);
    $('title').textContent=race.course.name;
    $('round').textContent='CUP '+numerals[level]+' / III';
    document.querySelectorAll('.steps i').forEach((el,i)=>{
      el.className=i<level||((next==='won'||next==='complete')&&i===level)?'won':i===level?'active':'';
    });
    const touch=window.matchMedia('(pointer:coarse)').matches;
    $('pointerText').textContent=live?'Tap to aim  ·  ↓ to slow  ·  P to pause':
      touch?'Tap the tea to steer. Hold Full sail to boost.':'Or tap the tea to set your course';
    $('status').textContent=live?'Sail to ring '+(race.player.i+1)+'.':$('story').textContent;
    canvas.setAttribute('aria-label',live?'Sail to ring '+(race.player.i+1)+' of '+race.course.points.length+'. Use arrow keys or tap the tea to steer.':race.course.name+'. '+$('story').textContent);
    updateScore();
  }
  function event(kind,b,ai,point){
    if(kind==='hit'){
      chart.spark(kind,b,ai,point);
      if(!ai){note(157,0,.19,.075);note(108,.045,.24,.055)}
    }else if(kind==='mark'){
      chart.spark(kind,b,ai,point);
      if(!ai){
        note([523,587,659,784,880,1047][b.i-1],0,.44,.066);
        $('status').textContent='Ring '+b.i+' of '+race.course.points.length;
        if(b.i<race.course.points.length)canvas.setAttribute('aria-label','Sail to ring '+(b.i+1)+' of '+race.course.points.length+'.');
        if(aim && Math.hypot(aim[0]-point[0],aim[1]-point[1])<42)aim=null;
      }
    }else if(kind==='finish'){
      if(ai){
        tune([440,349,294],.14);
        screen('lost','Red reached the flag first. You passed '+race.player.i+' of '+race.course.points.length+' rings. Use full sail on long stretches.','Race again');
      }else{
        times[level]=race.time;
        const best=saveBest('cup'+level,race.time);
        if(level===2){
          const full=sum(times),record=saveBest('regatta',full);
          tune([523,659,784,1047,1319,1568],.105);
          screen('complete','You won all three cups! Combined time '+format(full)+'. '+(record?'A new regatta record!':'Your best is '+format(readBest('regatta'))+'.'),'Play again');
        }else{
          tune([659,784,1047],.13);
          screen('won',(best?'New best! ':'')+'You finished in '+format(race.time)+'. Next up, '+cups[level+1].name+' with '+(level===0?'drifting sugar and a reverse current.':'orbiting sugar and a shifting tide.'),'Next cup');
        }
      }
    }
  }
  function prepare(index) {
    level=index;race=new Race(level,event);
    chart.effects.length=0;lastDisplay='';
    screen('ready',race.course.intro,'Set sail');
  }
  function start(){
    if(mode==='racing')return;
    enableAudio();
    if(mode==='won'){prepare(level+1);note(784);return}
    if(mode==='complete'){times=[];prepare(0);note(784);return}
    if(mode==='lost')prepare(level);
    const resume=mode==='paused';
    screen('racing');
    last=performance.now();
    if(resume)note(660);else tune([392,523,784],.075);
  }
  function pause(){
    if(mode==='racing')screen('paused','Time is stopped. Resume your race or press R to start this cup over.','Resume');
    else if(mode==='paused')start();
  }
  function restart(){if(mode==='racing'||mode==='paused'||mode==='lost'){prepare(level);start()}}
  $('go').onclick=start;$('pause').onclick=pause;
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.code)){
      if(e.code==='Enter'&&document.activeElement?.matches('button:focus-visible'))return;
      e.preventDefault();
    }
    if(e.repeat)return;
    if(e.code==='KeyM'){$('sound').click();return}
    if(e.code==='KeyP'||e.code==='Escape'){pause();return}
    if(e.code==='KeyR'){restart();return}
    if(mode!=='racing'&&(e.code==='Space'||e.code==='Enter')){start();return}
    if(mode==='racing'){
      if(['ArrowRight','ArrowLeft','KeyA','KeyD'].includes(e.code))aim=null;
      keys.add(e.code);
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function suspend(){release();if(mode==='racing')pause()}
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  for(const [id,key] of [['left','ArrowLeft'],['right','ArrowRight'],['boost','Space']]) {
    const el=$(id);
    el.addEventListener('pointerdown',e=>{
      if(mode!=='racing')return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      held.set(e.pointerId,key);el.classList.add('pressed');
      if(key!=='Space')aim=null;
    });
    const up=e=>{held.delete(e.pointerId);el.classList.remove('pressed')};
    for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,up);
    el.addEventListener('contextmenu',e=>e.preventDefault());
  }
  function plot(e) {
    const r=canvas.getBoundingClientRect();
    let x=(e.clientX-r.left)*840/r.width-X, y=(e.clientY-r.top)*800/r.height-Y;
    const d=Math.hypot(x,y);
    if(d>R-20){x*= (R-20)/d;y*=(R-20)/d}
    return [X+x,Y+y];
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointer!==null)return;
    const destination=plot(e);
    if(mode!=='ready'&&mode!=='racing'){
      if(Math.abs(destination[0]-X)<215&&Math.abs(destination[1]-Y)<66)start();
      return;
    }
    if(mode==='ready')start();
    e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;aim=destination;
  });
  canvas.addEventListener('pointermove',e=>{if(pointer===e.pointerId)aim=plot(e)});
  canvas.addEventListener('pointercancel',e=>{if(pointer===e.pointerId)aim=null});
  canvas.addEventListener('lostpointercapture',e=>{if(pointer===e.pointerId)pointer=null});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function frame(t){
    if(mode!=='racing'&&!needsPaint&&chart.level===level&&t-last<31){
      requestAnimationFrame(frame);
      return;
    }
    const dt=Math.max(0,Math.min(.075,(t-last)/1000));
    last=t;
    if(mode!=='paused')clock+=dt;
    if(mode==='racing'){
      const controls={
        steer:Number(active('ArrowRight')||active('KeyD'))-Number(active('ArrowLeft')||active('KeyA')),
        boost:active('Space')||active('ArrowUp')||active('KeyW'),
        brake:active('ArrowDown')||active('KeyS'),aim
      };
      let remaining=dt;
      while(remaining>0&&mode==='racing'){
        if(aim&&distance(race.player,aim)<24)aim=null;
        controls.aim=aim;
        const step=Math.min(remaining,1/100);
        race.step(step,controls);remaining-=step;
      }
      updateScore();
    }
    if(mode!=='paused'||needsPaint||chart.level!==level){
      chart.draw(race,clock,mode,aim,mode==='paused'?0:dt);
      needsPaint=false;
    }
    requestAnimationFrame(frame);
  }
  let resize;
  window.addEventListener('resize',()=>{
    clearTimeout(resize);resize=setTimeout(()=>{chart.level=-1},140);
  });
  prepare(0);requestAnimationFrame(frame);
})();

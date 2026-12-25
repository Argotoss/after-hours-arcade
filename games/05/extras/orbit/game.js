(function () {
  'use strict';
  const G = Gravity, {voices, songs, garden, requirements, verdict} = Score;
  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.min(b,Math.max(a,x));
  const two = n => String(n).padStart(2,'0');
  const seconds = n => n.toFixed(2) + ' s';
  const setIcon = (id,name) => $(id).querySelector('use').setAttribute('href','#i-'+name);
  const pressed = (id, yes) => $(id).setAttribute('aria-pressed',String(yes));
  const announce = text => { $('message').textContent = text; };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = new Sky.Stage($('stars'), $('field'));
  const library = Object.keys(voices);
  const wins = new Set();

  // No AudioContext, oscillators or timers exist until Sound is explicitly enabled.
  const music = {
    enabled:false, context:null, master:null,
    async toggle() {
      if (this.enabled) {
        this.enabled=false;
        this.context.suspend().catch(()=>{});
      } else {
        try {
          if (!this.context) {
            const Ctx=window.AudioContext || window.webkitAudioContext;
            this.context=new Ctx();
            this.master=this.context.createGain();
            this.master.gain.value=.26;
            this.master.connect(this.context.destination);
          }
          await this.context.resume();
          this.enabled=true;
          this.note(voices.vesper.freq,0,0,.62);
          this.note(voices.ember.freq,.12,.15,.55);
        } catch { notify('Sound is unavailable in this browser.'); return; }
      }
      pressed('sound',this.enabled); setIcon('sound',this.enabled?'on':'off');
      const text = this.enabled?'Sound on':'Sound off';
      $('sound').querySelector('span').textContent=text;
      $('sound').setAttribute('aria-label',text);
    },
    note(freq,delay=0,pan=0,level=1) {
      if(!this.enabled || document.hidden || $('guide').open || this.context.state!=='running') return;
      const ctx=this.context, start=ctx.currentTime+delay+.01;
      const bus=ctx.createGain(), stereo=ctx.createStereoPanner?.();
      if(stereo) { stereo.pan.value=clamp(pan,-.8,.8); bus.connect(stereo); stereo.connect(this.master); }
      else bus.connect(this.master);
      bus.gain.value=level;
      const partials=[[1,.29,2.1],[2.001,.09,1.15],[3.005,.046,.83],[4.99,.018,.42]];
      for(const [ratio,amp,duration] of partials) {
        const osc=ctx.createOscillator(), envelope=ctx.createGain();
        osc.frequency.value=freq*ratio;
        envelope.gain.setValueAtTime(.0001,start);
        envelope.gain.exponentialRampToValueAtTime(amp,start+.012);
        envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
        osc.connect(envelope); envelope.connect(bus);
        osc.start(start); osc.stop(start+duration+.01);
      }
    },
    chord() {
      const active=s.bodies.length?s.bodies.map(b=>b.voice):['vesper','ember','luma'];
      active.forEach((v,i)=>this.note(voices[v].freq,i*.085,(i-active.length*.5)*.11,.76));
    }
  };

  let s, campaign, sandbox, grab=null;
  let paused=motion.matches, trails=true, tempo=1;
  let frame=0, last=0, accumulator=0, toastUntil=0, redraw=true;
  const playing=()=> !paused && !document.hidden && !$('guide').open;
  const target=()=>s.song.goals[s.index];
  const free=()=>s.song===garden;
  const active=()=>s.phase==='aim';

  function session(n) {
    const song = n<0?garden:songs[n];
    const bodies=song.fixed.map(f=>G.makeBody(G.fit(f.period,f.eccentricity,f.direction,f.angle),f.voice,true));
    return {n,song,bodies,index:0,aim:null,voice:null,phase:'aim',matched:false,clock:0,ticks:0,
      reduced:motion.matches,trails,weave:false,threads:[],feedback:''};
  }
  function prepare(choice,aim) {
    s.phase='aim';
    if(free()) {
      if(s.bodies.length>=library.length) { s.phase='full'; s.aim=null; s.voice=null; return; }
      s.voice = choice || library.find(v=>!s.bodies.some(b=>b.voice===v));
      s.aim = aim?{...aim}:{radius:183+((s.bodies.length*43)%109),angle:.76+(s.bodies.length-2)*2.39996,speed:1,direction:1};
    } else {
      const g=target();
      s.voice=g.voice;
      s.aim={radius:g.radius,angle:g.angle,speed:g.speed,direction:1};
    }
  }
  function hideHint() {
    $('hintBox').hidden=true;
    $('hint').setAttribute('aria-expanded','false');
  }
  function cancelDrag() {
    if(grab && $('field').hasPointerCapture(grab.pointerId)) $('field').releasePointerCapture(grab.pointerId);
    grab=null;
  }
  function select(n,reset=false) {
    cancelDrag(); hideHint();
    if(n===-1) {
      if(!sandbox || reset) { sandbox=session(n); s=sandbox; prepare(); }
      else s=sandbox;
    } else {
      if(!campaign || reset || campaign.n!==n) { campaign=session(n); s=campaign; prepare(); }
      else s=campaign;
    }
    $('toast').hidden=true;
    stage.clearFX();
    s.trails=trails; s.reduced=motion.matches;
    accumulator=0; last=0;
    render();
    announce(s.song.title+'. '+s.song.description);
  }
  function moveChapter(change) { select((s.n+change+songs.length)%songs.length,true); }
  function notify(text) {
    $('toast').textContent=text; $('toast').hidden=false;
    toastUntil=performance.now()+2400; announce(text); redraw=true;
  }
  function renderScore() {
    const score=$('score');
    score.classList.toggle('gardenScore',free());
    score.replaceChildren();
    const parts=free()? s.bodies.map(b=>({voice:b.voice,period:b.shape.period})) : [...s.song.fixed,...s.song.goals];
    if(!parts.length) {
      const empty=document.createElement('span');
      empty.className='empty'; empty.textContent='The sky is quiet. Add a first voice.';
      score.append(empty);
    }
    parts.forEach(({voice,period})=>{
      const v=voices[voice], row=document.createElement('div'), actor=s.bodies.find(b=>b.voice===voice);
      const current=!free() && voice===s.voice && s.phase!=='done';
      row.className='part'+(current?' current':'')+(!actor?' waiting':'');
      row.id='part-'+voice;
      row.setAttribute('role','listitem');
      row.style.setProperty('--tint',v.color);
      const portrait=document.createElement('canvas');
      portrait.setAttribute('aria-hidden','true'); Sky.portrait(portrait,voice);
      const name=document.createElement('span'); name.className='name'; name.textContent=v.name;
      row.append(portrait,name);
      if(!free()) {
        const rhythm=document.createElement('div');
        rhythm.className='rhythm'; rhythm.setAttribute('aria-hidden','true');
        const beats=Math.max(1,Math.round(s.song.bar/period));
        for(let j=0;j<beats;j++) rhythm.append(document.createElement('i'));
        const value=document.createElement('span');
        value.className='seconds'; value.textContent=seconds(period);
        row.append(rhythm,value);
        row.title=v.name+' · '+v.note+' · '+beats+' notes in '+s.song.bar+' seconds';
        row.setAttribute('aria-label',v.name+(current?' target':'')+', '+seconds(period)+', '+beats+' notes per bar');
      } else {
        row.title=v.name+' · '+v.note+' · '+seconds(period);
        row.setAttribute('aria-label',row.title);
      }
      score.append(row);
    });
  }

  function range(id,value,display) {
    const control=$(id);
    control.value=value;
    control.style.setProperty('--value', (100*(value-control.min)/(control.max-control.min))+'%');
    control.setAttribute('aria-valuetext',display);
    $(id+'Value').value=display;
  }
  function tune() {
    redraw=true;
    if(!active()) return;
    const a=s.aim, shape=G.orbit(a), g=target(), why=verdict(a,shape,g,s.song.tolerance);
    s.matched=!!g && !why;
    const speed=Math.round(a.speed*200)/2;
    range('speed',speed,speed+'%');
    range('radius',a.radius,String(Math.round(a.radius)));
    $('direction').textContent=a.direction===1?'Clockwise':'Counterclockwise';
    $('reverse').setAttribute('aria-label',$('direction').textContent+'. Reverse direction');
    $('reverse').querySelector('svg').style.transform=a.direction===1?'':'scaleX(-1)';
    $('oval').textContent='Oval '+Math.round(shape.e*1000)/10+'%';
    $('period').textContent=seconds(shape.period);
    $('period').className=s.matched?'good':shape.safe?'':'bad';
    $('goal').textContent=g?'Target '+seconds(g.period):'';
    $('label').textContent=s.matched?'In tune':'Lap time';
    $('requires').hidden=!g || !requirements(g).length;
    $('requires').textContent=g?requirements(g).join('  ·  '):'';
    $('requires').style.color=s.matched?'var(--green)':'';
    $('instruction').textContent=shape.safe?'Drag the planet to move it. Pull the arrow to launch.':why;
    $('instruction').classList.toggle('unsafe',!shape.safe);
    $('launch').disabled=!shape.safe;
    $('action').textContent='Launch '+voices[s.voice].name;
    $('field').setAttribute('aria-label','Orbit field. '+voices[s.voice].name+', '+seconds(shape.period)+' per lap. '+(s.matched?'In tune.':why));
  }

  function render() {
    const isFree=free(), song=s.song;
    pressed('challenges',!isFree); pressed('garden',isFree);
    $('chapter').textContent=isFree?'Your system  ·  '+s.bodies.length+' / 8':'Challenge '+two(s.n+1)+' / '+two(songs.length)+(wins.has(s.n)?'  ✓':'');
    $('chapterNav').hidden=isFree;
    $('title').textContent=song.title;
    $('description').textContent=song.description;
    $('hint').hidden=isFree;
    $('voice').hidden=!isFree;
    $('hintText').textContent=song.hint || '';
    $('gardenActions').hidden=!isFree;
    $('undo').disabled=$('clear').disabled=!s.bodies.length;
    $('voice').disabled=s.bodies.length>=library.length-1;
    $('console').hidden=!active();
    $('result').hidden=active();
    $('result').classList.toggle('miss',s.phase==='miss');
    $('instruction').classList.remove('unsafe');
    $('launch').disabled=false;
    $('launch').hidden=s.phase==='full';
    setIcon('launch','launch');
    renderScore();
    if(active()) tune();
    else {
      const finished=s.phase==='done', lastSong=s.n===songs.length-1;
      if(finished) {
        $('resultTitle').textContent=lastSong?'The crown is complete':'In harmony';
        $('resultText').textContent='The planets now share a '+song.bar+'-second rhythm. Watch their paths weave together, or play the next score.';
        if(lastSong) $('resultText').textContent='Four voices, one eight-second cycle. Keep listening, or improvise a new system in Free play.';
        $('action').textContent=lastSong?'Open free play':'Next challenge';
        setIcon('launch','next');
        $('instruction').textContent=wins.size+' of '+songs.length+' challenges in harmony';
      } else if(s.phase==='miss') {
        $('resultTitle').textContent='Out of tune';
        $('resultText').textContent=seconds(G.orbit(s.aim).period)+' per lap. '+s.feedback;
        $('action').textContent='Recall '+voices[s.voice].name;
        setIcon('launch','undo');
        $('instruction').textContent='Recall to adjust the same launch.';
      } else {
        $('resultTitle').textContent='A full orchestra';
        $('resultText').textContent='All eight voices are in flight. Try Weave, or undo the last launch to tune it again.';
        $('instruction').textContent='Tap the sun to play the whole chord.';
      }
      $('field').setAttribute('aria-label','Orbit field. '+$('resultTitle').textContent+'. '+$('resultText').textContent);
    }
    updateTransport();
    redraw=true;
  }

  function updateTransport() {
    setIcon('pause',paused?'play':'pause');
    $('pause').setAttribute('aria-label',paused?'Play':'Pause');
    $('pause').title=paused?'Play (Space)':'Pause (Space)';
    $('paused').hidden=!paused;
    $('tempo').textContent=tempo+'×'; $('tempo').setAttribute('aria-label','Time scale, '+tempo+' times');
    pressed('trails',trails); pressed('weave',s.weave);
    redraw=true;
  }
  function togglePause() {
    paused=!paused; last=0; accumulator=0;
    updateTransport(); announce(paused?'Paused':'Playing');
  }

  function launch() {
    if(s.phase==='done') {
      if(s.n===songs.length-1) select(-1);
      else moveChapter(1);
      return;
    }
    if(s.phase==='miss') {
      s.bodies.pop(); s.threads=[]; s.phase='aim'; render();
      announce('Recalled '+voices[s.voice].name+'. '+s.feedback); return;
    }
    if(!active()) return;
    const a=s.aim, g=target(), shape=G.orbit(a);
    const why=verdict(a,shape,g,s.song.tolerance);
    if(!shape.safe) { notify(why); return; }
    hideHint();
    const b=G.makeBody(g && !why ? G.lock(a,g) : a,s.voice);
    s.bodies.push(b); s.threads=[];
    if(!s.reduced && !paused) stage.burst(stage.project(b),voices[b.voice].color,29);
    music.note(voices[b.voice].freq,0,b.x/420,.78);
    const name=voices[b.voice].name;
    if(free()) {
      prepare(); announce(name+' launched at '+seconds(shape.period)+' per lap.');
    } else if(why) {
      s.phase='miss'; s.feedback=why; announce('Out of tune. '+why+' Recall to try again.');
    } else {
      s.index++;
      if(s.index===s.song.goals.length) {
        s.phase='done'; wins.add(s.n); s.weave=true; s.aim=null; s.voice=null;
        if(!s.reduced && !paused) { stage.burst({x:stage.cx,y:stage.cy},'#ffd991',125); stage.bloom=1.6; }
        music.chord(); announce('Challenge complete. '+s.song.title+' is in harmony.');
      } else {
        prepare(); notify(name+' in tune. Now launch '+voices[s.voice].name+'.');
      }
    }
    render();
  }

  function assist() {
    if(!active() || free()) return;
    const g=target();
    const match=G.fit(g.period,g.minE?g.minE+.05:0,g.direction||s.aim.direction,s.aim.angle);
    match.radius=Math.round(match.radius);
    match.speed=Math.round(match.speed*200)/200;
    s.aim=match; hideHint(); tune();
    announce('A matching orbit is ready. Press Launch to try it.');
  }
  function chooseVoice() {
    if(!free() || !active()) return;
    const start=library.indexOf(s.voice);
    for(let i=1;i<library.length;i++) {
      const v=library[(start+i)%library.length];
      if(!s.bodies.some(b=>b.voice===v)) {
        s.voice=v; tune(); music.note(voices[v].freq,0,0,.55); announce(voices[v].name+' selected.'); break;
      }
    }
  }
  function undo() {
    if(!free() || !s.bodies.length) return;
    const removed=s.bodies.pop();
    s.threads=[]; prepare(removed.voice,removed.aim);
    render(); announce(voices[removed.voice].name+' recalled.');
  }
  function clearSky() {
    if(!free()) return;
    s.bodies=[]; s.threads=[]; stage.clearFX(); prepare(); render(); announce('Sky cleared.');
  }

  function openGuide() {
    cancelDrag(); $('guide').showModal(); last=0; accumulator=0;
  }
  $('guide').addEventListener('close',()=>{last=0; redraw=true;});
  $('challenges').onclick=()=>select(campaign?.n??0);
  $('garden').onclick=()=>select(-1);
  $('previous').onclick=()=>moveChapter(-1); $('next').onclick=()=>moveChapter(1);
  $('pause').onclick=togglePause;
  $('sound').onclick=()=>music.toggle();
  $('help').onclick=openGuide;
  $('close').onclick=$('dismiss').onclick=()=>$('guide').close();
  $('tempo').onclick=()=>{ tempo=tempo===1?2:tempo===2?.5:1; updateTransport(); };
  $('restart').onclick=()=>{ select(s.n,true); notify('Restarted '+s.song.title); };
  $('trails').onclick=()=>{ trails=!trails; s.trails=trails; updateTransport(); };
  $('weave').onclick=()=>{ s.weave=!s.weave; updateTransport(); if(s.weave && s.bodies.length<2) notify('Launch two planets to weave their paths.'); };
  $('hint').onclick=()=>{
    $('hintBox').hidden=!$('hintBox').hidden;
    $('hint').setAttribute('aria-expanded',String(!$('hintBox').hidden));
  };
  $('assist').onclick=assist;
  $('voice').onclick=chooseVoice;
  $('speed').oninput=e=>{ if(active()) { s.aim.speed=+e.target.value/100; tune(); } };
  $('radius').oninput=e=>{ if(active()) { s.aim.radius=+e.target.value; tune(); } };
  for (const id of ['speed','radius']) $(id).onchange=()=>{
    if(active()) announce($('field').getAttribute('aria-label'));
  };
  $('reverse').onclick=()=>{ if(active()) {s.aim.direction*=-1; tune(); announce($('direction').textContent); } };
  $('launch').onclick=launch; $('undo').onclick=undo; $('clear').onclick=clearSky;

  // Direct manipulation preserves a tangent launch. The speed handle is
  // one-dimensional, so pointer wobble cannot accidentally tilt the velocity.
  const field=$('field');
  function local(e) {
    const rect=field.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  }
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  function hit(p) {
    if(active()) {
      const h=stage.handle(s.aim);
      const limit=Math.max(20,stage.size(s.voice)+9);
      if(distance(p,h.p)<limit) return 'planet';
      const along=(p.x-h.p.x)*Math.cos(h.f)+(p.y-h.p.y)*Math.sin(h.f);
      const across=(p.x-h.p.x)*Math.sin(h.f)-(p.y-h.p.y)*Math.cos(h.f);
      if(distance(p,h)<22 || (Math.abs(across)<12 && along>limit && along<h.length)) return 'arrow';
    }
    if(distance(p,{x:stage.cx,y:stage.cy})<Math.max(23,stage.scale*53)) return 'sun';
    for (const b of s.bodies) if(distance(p,stage.project(b))<Math.max(16,stage.size(b.voice)+5)) return b;
    return 'space';
  }
  function drag(p) {
    if(!grab || !active()) return;
    if(grab.type==='arrow') {
      const projection=(p.x-grab.start.x)*Math.cos(grab.f)+(p.y-grab.start.y)*Math.sin(grab.f);
      s.aim.speed=clamp(Math.round((grab.speed+projection/(Math.max(83,111*stage.scale)*1.55))*200)/200,.70,1.24);
    } else {
      const world=stage.unproject(p.x-grab.x,p.y-grab.y);
      s.aim.radius=clamp(Math.round(Math.hypot(world.x,world.y)),75,340);
      s.aim.angle=Math.atan2(world.y,world.x);
    }
    tune();
  }
  field.addEventListener('pointerdown', e=>{
    if(grab || e.button!==0 || !e.isPrimary) return;
    const p=local(e), item=hit(p);
    field.focus({preventScroll:true});
    if(item==='sun') {
      music.chord(); stage.bloom=1.3;
      if(!s.reduced && !paused) stage.burst(p,'#ffdb85',100);
      if(!music.enabled) notify('Turn on sound to hear the solar chord.');
      redraw=true; return;
    }
    if(typeof item==='object') {
      music.note(voices[item.voice].freq,0,item.x/420);
      if(!s.reduced && !paused) stage.burst(p,voices[item.voice].color,14);
      notify(voices[item.voice].name+'  ·  '+voices[item.voice].note+'  ·  '+seconds(item.shape.period));
      return;
    }
    if(!active()) return;
    field.setPointerCapture(e.pointerId);
    const h=stage.handle(s.aim);
    grab={pointerId:e.pointerId,type:item,start:p,f:h.f,speed:s.aim.speed,
      x:item==='planet'?p.x-h.p.x:0,y:item==='planet'?p.y-h.p.y:0};
    if(item==='space') drag(p);
    field.style.cursor='grabbing';
  });
  field.addEventListener('pointermove', e=>{
    const p=local(e);
    if(grab) { if(e.pointerId===grab.pointerId) drag(p); return; }
    const item=hit(p);
    field.style.cursor=item==='space'?(active()?'crosshair':'default'):item==='arrow'||item==='planet'?'grab':'pointer';
  });
  field.addEventListener('pointerup', e=>{
    if(!grab || e.pointerId!==grab.pointerId) return;
    const fire=grab.type==='arrow';
    drag(local(e)); cancelDrag(); field.style.cursor='crosshair';
    if(fire) launch();
    else announce($('field').getAttribute('aria-label'));
  });
  field.addEventListener('lostpointercapture',e=>{ if(grab?.pointerId===e.pointerId) grab=null; });
  field.addEventListener('pointercancel',cancelDrag);

  window.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || $('guide').open) return;
    const key=e.key.toLowerCase();
    if((key==='enter'||key===' ') && e.target.tagName==='BUTTON') return;
    if(e.target.tagName==='INPUT' && key.startsWith('arrow')) return;
    const commands={' ':togglePause, r:()=>$('restart').click(),m:()=>$('sound').click(),t:()=>$('trails').click(),
      w:()=>$('weave').click(),f:()=>$('reverse').click(), '?':openGuide,enter:launch,backspace:undo};
    if(commands[key]) {
      e.preventDefault();
      if(!e.repeat) commands[key]();
      return;
    }
    if(!active()) return;
    const delta=e.shiftKey?5:1;
    switch(key) {
      case 'arrowleft': case 'arrowright':
        s.aim.speed=clamp(Math.round(s.aim.speed*200)+(key==='arrowleft'?-delta:delta),140,248)/200; break;
      case 'arrowup': case 'arrowdown':
        s.aim.radius=clamp(s.aim.radius+(key==='arrowup'?delta:-delta),75,340); break;
      case 'a': case 'd': s.aim.angle+=key==='a'?-.06:.06; break;
      default:return;
    }
    e.preventDefault(); tune();
    if(!e.repeat) announce($('field').getAttribute('aria-label'));
  });

  function simulate() {
    s.clock+=G.STEP; s.ticks++;
    for(const b of s.bodies) {
      if(G.advance(b)) {
        if(!s.reduced) stage.strike(b);
        music.note(voices[b.voice].freq,0,b.x/420);
        const row=$('part-'+b.voice);
        row?.classList.add('hit'); row?.querySelector('.rhythm')?.classList.add('hit');
      } else if(b.pulse>0 && b.pulse<=.37 && b.pulse>.36) {
        const row=$('part-'+b.voice);
        row?.classList.remove('hit'); row?.querySelector('.rhythm')?.classList.remove('hit');
      }
    }
    if(s.ticks%12===0 && s.bodies.length>1) {
      s.threads.push(s.bodies.map(b=>({x:b.x,y:b.y,color:voices[b.voice].color})));
      if(s.threads.length>160) s.threads.shift();
    }
  }
  function paint(now) {
    frame=0;
    if(document.hidden) return;
    if(!$('toast').hidden && now>toastUntil) $('toast').hidden=true;
    const delta=last?Math.min(.10,Math.max(0,(now-last)/1000)):0;
    last=now;
    let elapsed=0;
    if(playing()) {
      accumulator+=delta*tempo;
      while(accumulator>=G.STEP) { simulate(); accumulator-=G.STEP; elapsed+=G.STEP; }
    }
    if(redraw || elapsed) { stage.draw(s,elapsed); redraw=false; }
    frame=requestAnimationFrame(paint);
  }
  function resize() { stage.resize(); redraw=true; }
  document.addEventListener('visibilitychange',()=>{
    last=0; accumulator=0;
    if(document.hidden) {
      cancelDrag(); cancelAnimationFrame(frame); frame=0;
      if(music.enabled) music.context.suspend().catch(()=>{});
    } else {
      if(music.enabled) music.context.resume().catch(()=>{});
      if(!frame) frame=requestAnimationFrame(paint);
    }
  });
  motion.addEventListener('change',()=>{
    s.reduced=motion.matches;
    if(s.reduced) paused=true;
    stage.clearFX(); updateTransport();
  });
  new ResizeObserver(resize).observe($('sky'));
  window.addEventListener('resize',resize);
  select(0); resize(); paint(performance.now());
})();

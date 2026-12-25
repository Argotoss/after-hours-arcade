/* Strange Bodies · local field log and instrument controls */
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const scene = document.querySelector('.scene');
  const plate = document.querySelector('.plate');
  const canvas = $('living'), slider = $('control'), page = document.documentElement;
  const svg = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const entries = [
    {
      name:'Lantern veil', place:'The drift sea', scale:'12 m', category:'Communal mind',
      intro:'A sail of living glass drifts above a sunless ocean. Three lights beat inside it, each to a different rhythm.',
      image:'A translucent, sea-green pleated bell over an amber lantern. Streams of tiny lights trail from its silver fringes.',
      instrument:'Illumination', icon:'light', start:79, low:'Night', high:'Day',
      units:v=>v+'%', speak:v=>v+' percent light',
      task:'Dim the light to see who lives inside the veil.',
      response:'Three paths of light emerge. Touch a numbered star to follow one.',
      target:['Left path','Upper path','Right path'], active:v=>v<=23
    },
    {
      name:'Hollow choir', place:'The copper strait', scale:'74 m', category:'Acoustic colony',
      intro:'Three vast, empty shells circle one another. The silence between them has begun to move.',
      image:'Three spiny copper spirals surround a hollow. Gold ripples in the hollow grow denser as pressure rises.',
      instrument:'Pressure', icon:'pressure', start:13, low:'Thin air', high:'Deep air',
      units:v=>(v/10).toFixed(1)+' bar', speak:v=>(v/10).toFixed(1)+' bar',
      task:'Raise the pressure to draw the three shells together.',
      response:'A voice stirs in the gap. Touch each chamber once, in any order, to give the voice a name.',
      target:['Upper shell','Lower right shell','Lower left shell'], active:v=>v>=74
    },
    {
      name:'Hour orchard', place:'The still sky', scale:'310 m', category:'Temporal grove',
      intro:'A forest hangs by its roots in the upper air. A fruit casts its shadow here, a century before it grows.',
      image:'A floating knot of lavender roots carries three fans of fine, flowering filaments. Their golden fruit grows with time.',
      instrument:'Time', icon:'time', start:0, low:'Present', high:'+100 years',
      units:v=>v?'+'+v+' yr':'Now', speak:v=>v?v+' years ahead':'The present',
      task:'Wind time forward until the orchard flowers.',
      response:'Three possible futures bloom at once. Choose a numbered flower to bring home.',
      target:['Left flower','Upper flower','Right flower'], active:v=>v>=78
    },
    {
      name:'Your portrait', place:'The return signal', scale:'Shared memory', category:'Three memories',
      image:'An intricate living rosette made of interlaced light, three orbiting notes and glowing flower petals.',
      instrument:'Perception', icon:'eye', start:55, low:'Near', high:'Distant',
      units:v=>v+'%', speak:v=>v+' percent distance'
    }
  ];
  const people = ['Eri','Venn','Uma'];
  const routes = ['five-pointed','seven-pointed','nine-pointed'];
  const chords = {'012':'Alo','021':'Ruun','102':'Sae','120':'Oth','201':'Pela','210':'Iro'};
  const fruit = ['jade','rose','violet'];
  const future = ['the sea rising into the sky','a second moon opening like a hand','the stars turning violet at noon'];
  const storageKey='strange-bodies.field-log.v1';
  const fresh = () => ({index:0,trace:[],notes:entries.map(e=>({value:e.start,chosen:[],returned:false}))});
  let canSave = true;
  function complete(i,notes=log.notes) {
    const s=notes[i];
    return i===0 ? s.chosen.length===1 : i===1 ? s.chosen.length===3 : i===2 && s.returned;
  }
  function all(notes=log.notes) { return [0,1,2].every(i=>complete(i,notes)); }
  function load() {
    try {
      const raw=localStorage.getItem(storageKey);
      if(!raw) return fresh();
      const f=JSON.parse(raw);
      if(![0,1,2,3].includes(f.index)||!Array.isArray(f.notes)||f.notes.length!==4) return fresh();
      for(const [i,s] of f.notes.entries()) {
        if(!Number.isInteger(s.value)||s.value<0||s.value>100||
          !Array.isArray(s.chosen)||s.chosen.length>[1,3,1,0][i]||
          s.chosen.some(q=>![0,1,2].includes(q))||new Set(s.chosen).size!==s.chosen.length||
          typeof s.returned!=='boolean'||(s.returned&&(i!==2||!s.chosen.length))) return fresh();
      }
      if(!Array.isArray(f.trace)||f.trace.length>96||f.trace.some(p=>
        !Array.isArray(p)||p.length!==2||p.some(x=>!Number.isFinite(x)||Math.abs(x)>358))) f.trace=[];
      if(f.index===3&&!all(f.notes)) f.index=0;
      return f;
    } catch {canSave=false;return fresh();}
  }
  let log=load(), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let audioOn=false, context=null;
  let elapsed=0, frameId=0, lastFrame=0, touch=null, viewKey='', lastSound=-1;
  let currentThumb='';
  const ripples=[], cursor={x:0,y:0,inside:false};
  const here=()=>log.notes[log.index];
  const entry=()=>entries[log.index];
  const memory=()=>all() ? [log.notes[0].chosen[0], log.notes[1].chosen, log.notes[2].chosen[0]] : null;
  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify(log));}
    catch {canSave=false;}
  }
  function announce(s) { $('status').textContent=s; }
  function status() {
    if(log.index===3)return 'portrait';
    if(complete(log.index)) return 'memory';
    if(log.index===2 && here().chosen.length)return 'return';
    if(entry().active(here().value))return 'answer';
    return 'seek';
  }
  function description() {
    const i=log.index,s=here(),pick=s.chosen[0];
    if(i===3) {
      const [path,chord,seed]=memory();
      return 'To '+people[path]+', you are a '+routes[path]+' path. To '+chords[chord.join('')]+', the order of three notes. The orchard knows you by the '+fruit[seed]+' future you brought back.';
    }
    if(!complete(i)) return entry().intro;
    if(i===0) return 'You met '+people[pick]+'. Here, each citizen is a path that light takes through a shared body. '+people[pick]+' traced a '+routes[pick]+' route through your shadow to remember you.';
    if(i===1) {
      const name=chords[s.chosen.join('')];
      const notes=s.chosen.map(n=>n+1).join(' · ');
      return 'The space between the shells is alive. Every chord creates a citizen of the hollow city. You just gave '+name+' a voice. Their name is '+notes+'.';
    }
    return 'The fruit is gone. Every root remembers '+future[pick]+'. This forest votes by sending one possible future back to its ancestors. You cast the deciding vote.';
  }
  function prompt() {
    switch(status()) {
      case 'seek':return entry().task;
      case 'answer':return entry().response;
      case 'return':return 'Now wind time back to the present. Watch what follows you.';
      case 'portrait':return log.trace.length?
        'They have learned your gesture. Draw another to change the pattern, or press 1, 2 or 3.':
        'Draw a mark on your portrait, or press 1, 2 or 3. Watch how the three worlds answer.';
      case 'memory':return '';
    }
  }
  function visible() {return !document.hidden&&!$('manual').open&&!$('confirm').open;}
  function paint() {
    if(!visible())return;
    while(ripples.length && elapsed-ripples[0].at>1.3) ripples.shift();
    Plates.draw(canvas,log.index,{...here(),memory:memory(),trace:touch?.stroke||log.trace},elapsed,ripples,cursor);
  }
  function step(now) {
    frameId=0;
    if(!visible()||still) return;
    if(!lastFrame || now-lastFrame>=1000/26) {
      elapsed+=lastFrame ? Math.min((now-lastFrame)/1000,.1):0;
      lastFrame=now;
      paint();
    }
    frameId=requestAnimationFrame(step);
  }
  function playback() {
    if(frameId) cancelAnimationFrame(frameId);
    frameId=0;
    lastFrame=0;
    document.body.classList.toggle('still',still||!visible());
    $('paused').hidden=!still;
    $('motion').setAttribute('aria-pressed',String(still));
    const text=still?'Resume motion':'Pause motion';
    $('motion').title=text+' (P)';
    $('motion').setAttribute('aria-label',text);
    $('motion').innerHTML=svg(still?'play':'pause');
    if(visible()) {
      paint();
      if(!still) frameId=requestAnimationFrame(step);
    }
    if(context && audioOn){
      if(visible())context.resume().catch(()=>{});
      else context.suspend().catch(()=>{});
    }
  }
  function resize() {
    const w=Math.min(scene.clientWidth, scene.clientHeight*1.25);
    scene.style.setProperty('--plateW',w+'px');
    // Keep the full-size renderer inexpensive on retina and very large screens.
    const width=Math.min(1340,Math.round(w*Math.min(1.8,Math.max(1.25,devicePixelRatio||1))));
    if(width>0 && width!==canvas.width){
      canvas.width=width; canvas.height=Math.round(width*.8);
    }
    paint();
  }
  function ripple(x,y) {
    if(still)return;
    if(ripples.length===5)ripples.shift();
    ripples.push({x,y,at:elapsed,color:Plates.colors[log.index]});
  }
  function tone(key,duration=.55,delay=0) {
    if(!audioOn||!context||!visible())return;
    const when=context.currentTime+delay;
    const voice=context.createOscillator(), amp=context.createGain();
    voice.type='sine';
    voice.frequency.value=196*Math.pow(2,key/12);
    amp.gain.setValueAtTime(.0001,when);
    amp.gain.exponentialRampToValueAtTime(.044,when+.035);
    amp.gain.exponentialRampToValueAtTime(.0001,when+duration);
    voice.connect(amp);amp.connect(context.destination);
    voice.start(when);voice.stop(when+duration+.01);
    voice.onended=()=>{voice.disconnect();amp.disconnect();};
  }
  function audioButton() {
    const text=audioOn?'Mute sound':'Enable sound';
    $('audio').title=text+' (M)';
    $('audio').setAttribute('aria-label',text);
    $('audio').setAttribute('aria-pressed',String(audioOn));
    $('audio').innerHTML=svg(audioOn?'sound':'mute');
  }
  function toggleAudio() {
    if(audioOn) {
      audioOn=false;
      context.close().catch(()=>{});
      context=null;
    } else {
      try {
        context=new (window.AudioContext||window.webkitAudioContext)();
        audioOn=true;context.resume().catch(()=>{});
        tone(7);tone(12,.6,.11);
      } catch {
        audioOn=false;
        announce('Sound is unavailable in this browser. All signals are visible.');
      }
    }
    audioButton();
  }

  function buildTabs() {
    entries.forEach((e,i)=>{
      const b=document.createElement('button');
      b.style.setProperty('--mark',Plates.colors[i]);
      b.style.setProperty('--tint',Plates.colors[i]+'12');
      b.innerHTML='<canvas aria-hidden="true" width="216" height="172"></canvas><span class="meta"><small></small><strong>'+e.name+'</strong></span>';
      b.addEventListener('click',()=>go(i));
      $('plates').append(b);
      if(i<3) Plates.thumbnail(b.firstElementChild,i,null);
    });
  }
  function updateTabs() {
    const n=[0,1,2].filter(i=>complete(i)).length;
    $('count').textContent=n+' / 3';
    $('progress').setAttribute('aria-label',n+' of 3 memories');
    Array.from($('diamonds').children).forEach((el,i)=>{
      el.style.setProperty('--mark',Plates.colors[i]);
      el.classList.toggle('full',complete(i));
    });
    [...$('plates').children].forEach((b,i)=>{
      const locked=i===3&&!all();
      if(i===log.index) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
      b.setAttribute('aria-disabled',String(locked));
      const tag=(i===3?(locked?'Locked':'Collected'):'Plate 0'+(i+1));
      b.querySelector('small').textContent=tag;
      b.querySelector('svg')?.remove();
      if(complete(i)||locked) b.insertAdjacentHTML('beforeend',svg(locked?'lock':'check'));
      b.title=locked?'Meet all three bodies to reveal your portrait':entries[i].name;
      b.setAttribute('aria-label',entries[i].name+(complete(i)?', memory collected':locked?', locked until all three memories are collected':''));
      if(i===3) {
        const hash=JSON.stringify(memory());
        if(currentThumb!==hash){
          currentThumb=hash;
          Plates.thumbnail(b.firstElementChild,i,memory());
        }
      }
    });
  }
  function operation(text,icon,fn,primary=true) {
    const el=document.createElement('button');
    el.className=primary?'primary':'secondary';
    el.innerHTML=primary?text+svg(icon):svg(icon)+text;
    el.addEventListener('click',fn);
    $('operations').append(el);
  }
  function targets(show) {
    const container=$('targets');
    if(!show) {container.replaceChildren(); return;}
    const points=Plates.centers(log.index,here());
    const playing=here().chosen;
    for(let i=0;i<3;i++) {
      let b=container.children[i];
      if(!b) {
        b=document.createElement('button');b.className='beacon';
        b.addEventListener('click',()=>answer(i));
        container.append(b);
      }
      b.style.left=points[i][0]/10+'%'; b.style.top=points[i][1]/8+'%';
      const done=playing.includes(i);
      if(done!==b.disabled || !b.innerHTML){
        b.innerHTML=done?svg('check'):String(i+1);
        b.disabled=done;
        b.setAttribute('aria-label',(i+1)+'. '+entry().target[i]+(done?', already played':''));
      }
    }
  }
  function refresh(force=false,quiet=false) {
    const s=here(),i=log.index,e=entry(),phase=status();
    const key=[i,phase,s.chosen.join(''),Boolean(log.trace.length)].join(':');
    slider.value=String(s.value);
    slider.style.setProperty('--pct',s.value+'%');
    slider.setAttribute('aria-valuetext',e.speak(s.value));
    $('reading').textContent=e.units(s.value);
    targets(phase==='answer');
    if(force||viewKey!==key) {
      const first=viewKey==='';
      viewKey=key;
      $('fig').textContent=i===3?'Fig. IV':'Fig. '+['I','II','III'][i];
      $('habitat').textContent=e.place;
      $('scale').textContent=e.scale;
      document.querySelector('.measure i').hidden=i===3;
      $('category').textContent=phase==='memory'?'Memory collected':phase==='portrait'&&log.trace.length?'Contact complete':e.category;
      $('name').textContent=e.name;
      $('description').textContent=description();
      canvas.setAttribute('aria-label',e.image);
      $('instrumentIcon').innerHTML='<use href="#'+e.icon+'"/>';
      $('variable').textContent=e.instrument;
      $('low').textContent=e.low;
      $('high').textContent=e.high;
      const task=prompt();
      $('instruction').innerHTML=task?svg(phase==='seek'||phase==='return'?'arrow':'star')+'<span>'+task+'</span>':'';
      $('operations').replaceChildren();
      if(phase==='memory') {
        const next=all()?3:[(i+1)%3,(i+2)%3].find(k=>!complete(k));
        operation(next===3?'See your portrait':'Next body','arrow',()=>go(next,true));
        operation('Replay','restart',replay,false);
      } else if(phase==='portrait') {
        if(log.trace.length)operation('Clear mark','restart',()=>{
          log.trace=[];refresh();save();$('name').focus({preventScroll:true});
        });
        else operation('Revisit the veil','arrow',()=>go(0,true));
        operation('Restart','restart',resetPrompt,false);
      } else if(phase==='answer'&&i===1) {
        for(let k=0;k<3;k++){
          const call=document.createElement('span'), j=s.chosen[k];
          call.className='chime'+(j===undefined?'':' called');
          call.textContent=j===undefined?'·':String(j+1);
          call.setAttribute('aria-label',j===undefined?'Silent':'Note '+(j+1));
          $('operations').append(call);
        }
      }
      if(!quiet&&!first) {
        const text=phase==='memory'||phase==='portrait'?description():task;
        announce(e.name+'. '+text+(phase==='answer'&&s.chosen.length?' Played '+s.chosen.map(v=>v+1).join(', ')+'.':''));
      }
      if(!first&&!force&&phase==='answer'&&!s.chosen.length){
        for(const [x,y] of Plates.centers(i,s))ripple(x,y);
        tone(14,.8);
      }
      updateTabs();
    }
    paint();
  }
  function go(i,focus=false) {
    if(i===3&&!all()){
      guide();return;
    }
    touch=null;
    cursor.inside=false;
    log.index=i;
    scene.classList.toggle('drawing',i===3);
    const accent=Plates.colors[i];
    page.style.setProperty('--a',accent);
    page.style.setProperty('--a10',accent+'18');
    page.style.setProperty('--a30',accent+'55');
    ripples.length=0;
    slider.setAttribute('aria-label',entry().instrument);
    refresh(true);
    save();
    if(focus) $('name').focus({preventScroll:true});
    if(window.innerWidth<=860 || window.scrollY>5) window.scrollTo({top:0,behavior:'instant'});
  }
  function adjust(v) {
    const s=here(), before=s.value;
    s.value=Math.max(0,Math.min(100,Math.round(v)));
    if(s.value===before)return;
    if(log.index===2&&s.chosen.length&&!s.returned&&s.value===0){
      s.returned=true;
      ripple(500,480);
      tone(0,.92);tone(7,.92,.13);tone(14,1.2,.26);
    }
    if(audioOn && Math.floor(s.value/10)!==Math.floor(before/10) && performance.now()-lastSound>100) {
      tone(Math.floor(s.value/10)*2,.36); lastSound=performance.now();
    }
    refresh();save();
  }
  function answer(k) {
    if(log.index===3){drawPreset(k);return;}
    if(status()!=='answer'||here().chosen.includes(k)) return;
    const keyFocus=$('targets').contains(document.activeElement);
    const s=here(), i=log.index;
    ripple(...Plates.centers(i,s)[k]);
    s.chosen.push(k);
    tone([0,5,9][k]+i*2,.83);
    if(complete(i)) {
      tone(12,.9,.16); tone(16,.8,.29);
      ripple(500,392);
    }
    refresh(); save();
    if(keyFocus){
      const next=$('targets').querySelector('button:not(:disabled)')||(status()==='return'?slider:$('operations').querySelector('button'));
      next?.focus({preventScroll:true});
    }
  }
  function replay() {
    log.notes[log.index]=fresh().notes[log.index];
    go(log.index);
    slider.focus({preventScroll:true});
  }
  function finishTrace(stroke) {
    log.trace=stroke;
    const tip=stroke.at(-1);
    ripple(500+tip[0],394+tip[1]);
    log.notes[1].chosen.forEach((v,j)=>tone([0,5,9][v]+12,.8,j*.13));
    refresh();
    save();
  }
  function drawPreset(k) {
    const pts=Array.from({length:68},(_,i)=>{
      const u=i/67;
      const a=u*Math.PI*2;
      if(k===0)return [65+u*219,92*Math.sin(a)];
      if(k===1)return [171+126*Math.cos(a),57*Math.sin(2*a)];
      return [169+139*u*Math.cos(1.66*a),136*u*Math.sin(1.66*a)];
    });
    finishTrace(pts);
  }
  function addPoint(x,y) {
    const p=touch.stroke;
    const q=Math.min(1,350/Math.max(1,Math.hypot(x,y)));
    const point=[Math.round(x*q), Math.round(y*q)];
    if(p.length && Math.hypot(point[0]-p.at(-1)[0],point[1]-p.at(-1)[1])<5)return;
    if(p.length===96) touch.stroke=p.filter((_,i)=>!(i%2));
    touch.stroke.push(point);
    if(still)paint();
  }
  function guide() {
    $('retention').textContent=canSave?'Your choices and last mark stay in this browser if file storage is available. Sound starts off.':'This browser keeps progress for the current visit only. Sound starts off.';
    $('manual').showModal();playback();
  }
  function resetPrompt() {
    $('confirm').returnValue='';
    $('confirm').showModal();playback();
  }
  $('manual').addEventListener('close',playback);
  $('confirm').addEventListener('close',()=>{
    if($('confirm').returnValue==='reset') {
      log=fresh();elapsed=0;
      go(0,true);announce('Exhibit restarted. '+entry().task);
    }
    playback();
  });
  $('guide').addEventListener('click',guide);
  $('reset').addEventListener('click',resetPrompt);
  $('motion').addEventListener('click',()=>{still=!still; ripples.length=0; playback();});
  $('audio').addEventListener('click',toggleAudio);
  slider.addEventListener('input',()=>adjust(Number(slider.value)));
  scene.addEventListener('pointerdown',event=>{
    if(event.target.closest('button')||event.button!==0||!event.isPrimary)return;
    const box=plate.getBoundingClientRect();
    const x=(event.clientX-box.left)/box.width*1000,y=(event.clientY-box.top)/box.height*800;
    ripple(x,y);
    touch={id:event.pointerId,x:event.clientX,from:here().value,width:box.width};
    if(log.index===3){
      touch.stroke=[];
      addPoint(x-500,y-394);
    }
    scene.setPointerCapture(event.pointerId);
  });
  scene.addEventListener('pointermove',event=>{
    const rect=plate.getBoundingClientRect();
    cursor.x=Math.max(-.5,Math.min(.5,(event.clientX-rect.left)/rect.width-.5));
    cursor.y=Math.max(-.5,Math.min(.5,(event.clientY-rect.top)/rect.height-.5));
    cursor.inside=true;
    if(touch?.id===event.pointerId){
      if(touch.stroke) addPoint(cursor.x*1000,cursor.y*800+6);
      else adjust(touch.from+(event.clientX-touch.x)/touch.width*150);
    }
  });
  scene.addEventListener('pointerleave',()=>{cursor.inside=false;});
  scene.addEventListener('pointerup',event=>{
    if(event.pointerId!==touch?.id)return;
    const stroke=touch.stroke;
    touch=null;
    if(stroke?.length) {
      if(stroke.length===1) {
        const [x,y]=stroke[0];
        stroke.unshift([y*.4,-x*.4],[x*.5,y*.5]);
      }
      finishTrace(stroke);
    }
  });
  scene.addEventListener('lostpointercapture',event=>{if(event.pointerId===touch?.id)touch=null;});
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||!visible())return;
    const k=event.key.toLowerCase();
    if(['arrowleft','arrowright','arrowdown','arrowup','home','end'].includes(k)) {
      event.preventDefault();
      const step=event.shiftKey?1:5;
      adjust(k==='home'?0:k==='end'?100:here().value+(['arrowleft','arrowdown'].includes(k)?-step:step));
      return;
    }
    if(event.repeat)return;
    if(k>='1'&&k<='3'&&k.length===1)answer(Number(k)-1);
    else if(k==='?')guide();
    else if(k==='m')toggleAudio();
    else if(k==='r')resetPrompt();
    else if(k==='p')$('motion').click();
    else if(k==='['||k===']') {
      const length=all()?4:3;
      go((log.index+(k===']'?1:-1)+length)%length,true);
    }
  });
  document.addEventListener('visibilitychange',playback);
  window.addEventListener('pagehide',()=>{
    if(frameId)cancelAnimationFrame(frameId);
    frameId=0;
    if(context)context.suspend().catch(()=>{});
  });
  window.addEventListener('pageshow',playback);
  buildTabs();
  go(log.index);
  resize();
  new ResizeObserver(resize).observe(scene);
  audioButton();
  playback();
})();


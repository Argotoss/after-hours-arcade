(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {Painting,scenes,miniature,squash} = PondPainting;
  const {Engine,harmonies,noteName} = PondSound;
  const art = new Painting($('wash'),$('surface'));
  const pond = $('water'), guide = $('guide'), rainButton = $('rainButton');
  const volume = $('volume'), tempo = $('tempo'), bass = $('bass');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const engine = new Engine(()=>{
    $('status').classList.add('notice');
    $('status').textContent = 'Sound is unavailable in this browser. You can still play the water.';
  });
  const drops = [], buttons = [], pointers = new Map();
  let sceneIndex = 0, tuningIndex = 0, speed = Number(tempo.value), muted = false, remembered = 60;
  let time = 0, beat = 0, currentFrame = 0, lastFrame = 0, idle = true, dropId = 0;
  let playing = false, nextDrop = 0, patternStep = 0, lastBass = -10, bassStep = 0;
  let openChooser = null, repaint = false, restTimer = 0;

  // A scene has its own rhythm and melodic contour. Negative indices land in open water.
  const patterns = [
    [[1,1.5],[3,.5],[5,2],[-1,1],[4,1.5],[2,1.5],[0,2],[4,1],[7,1],[6,1.5],[3,.5],[-2,2]],
    [[2,2.5],[6,.5],[5,1.5],[4,1.5],[-1,2],[1,1.5],[3,1],[5,1.5],[2,1.5],[-2,2.5]],
    [[0,1],[3,1],[4,.75],[6,1.25],[5,2],[1,1],[2,1],[4,1.5],[7,.5],[5,1],[-1,1],[3,2],[2,2]],
    [[4,.75],[6,.75],[7,1.5],[3,1],[2,.75],[5,.75],[4,1.5],[-2,1],[1,.75],[3,.75],[5,1.5],[7,1],[6,1],[4,1],[2,2]]
  ];
  const pitchAt = i => harmonies[tuningIndex].root + harmonies[tuningIndex].scale[i];
  const icon = (btn,name) => btn.querySelector('use').setAttribute('href','#'+name);
  function rangeBar(el) {
    const pct = (Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))*100;
    el.style.setProperty('--percent',pct+'%');
  }
  function setVolume(value,silent) {
    if(value>0) remembered = value;
    muted = silent || !value;
    volume.value = muted?0:value;
    rangeBar(volume);
    engine.volume(value/100,muted);
    icon($('soundButton'),muted?'mute':'sound');
    const label = muted?'Unmute':'Mute';
    $('soundButton').setAttribute('aria-label',label);
    $('soundButton').title = label+' (M)';
  }
  function toggleMute() {
    setVolume(remembered,!muted);
    if(!muted && (playing || drops.length)) engine.unlock();
  }
  function setSpeed() {
    speed = Number(tempo.value);
    $('tempoVal').value = speed+' bpm';
    rangeBar(tempo);
  }
  function setBass() {
    $('bassVal').value = bass.value+'%';
    rangeBar(bass);
    engine.bassLevel(Number(bass.value)/100);
  }
  function annotate() {
    buttons.forEach((b,i)=>{
      const name = noteName(pitchAt(i));
      b.setAttribute('aria-label','Lily '+(i+1)+', '+name);
      b.firstChild.textContent = (i+1)+' · '+name;
    });
  }
  function resize() {
    const rect = pond.getBoundingClientRect();
    const top = document.querySelector('header').getBoundingClientRect().bottom+5;
    const bottom = document.querySelector('.deck').getBoundingClientRect().top-(rect.height<=570?34:58);
    art.arrange(rect.width,rect.height,top,bottom,sceneIndex);
    art.lilies.forEach((l,i)=>{
      const b = buttons[i];
      b.style.left = l.x+'px'; b.style.top = l.y+'px';
      b.style.width = b.style.height = Math.max(43,l.r*1.95)+'px';
    });
    paint();
  }
  function paint() {
    art.draw(time,beat,drops,idle,motion.matches);
  }
  function startLoop() {
    if(currentFrame || document.hidden || guide.open) return;
    currentFrame = requestAnimationFrame(frame);
  }
  // Let the last echo fade before putting the audio hardware to sleep.
  function restAfter(delay) {
    window.clearTimeout(restTimer);
    if(engine.ctx && !playing) {
      restTimer = window.setTimeout(()=>{
        if(!playing && !drops.length) engine.suspend();
      },delay);
    }
  }
  function clearWater() {
    engine.silence();
    drops.length = 0;
    pointers.clear();
    art.lilies.forEach(l=>{l.last=-1000;});
    lastBass = -10;
    // Let the release and the device's output buffer drain before suspension.
    restAfter(240);
  }
  function setPlaying(value) {
    playing = value;
    rainButton.setAttribute('aria-pressed',String(value));
    rainButton.querySelector('span').textContent = value?'Pause rain':'Play rain';
    icon(rainButton,value?'pause':'rain');
  }
  function reset() {
    setPlaying(false); clearWater();
    patternStep = bassStep = dropId = 0; nextDrop = 0;
    idle = true; $('instrument').classList.remove('played');
    paint(); $('status').textContent = 'Pond still. Rain pattern reset.';
  }
  function playRain() {
    if(playing) {
      setPlaying(false); clearWater(); paint();
    } else {
      engine.unlock(); setPlaying(true); nextDrop = beat;
      rain(); startLoop();
    }
  }
  function hit(i,strength,force=false) {
    const l = art.lilies[i];
    if(!force && beat-l.last < .29) return;
    l.last = beat;
    engine.glassNote(pitchAt(i),strength,l.x/art.w);
  }
  function ripple(x,y,strength,target=-1,fromRain=false) {
    if(document.hidden || guide.open) return;
    idle = false; $('instrument').classList.add('played');
    x = clamp(x,0,art.w); y = clamp(y,0,art.h);
    const wave = {x:x/art.w,y:y/art.h,born:beat,id:++dropId,hits:0,r:.06,fade:1,strength};
    if(drops.length>=14) drops.shift();
    drops.push(wave);
    if(target<0) target = art.lilies.findIndex(l=>Math.hypot(x-l.x,y-l.y)<=l.r*.93);
    if(target>=0) {
      hit(target,strength,true); wave.hits |= 1<<target;
    } else {
      // The drop itself answers immediately, even far from any flower.
      const i = Math.min(7,Math.floor(wave.x*8));
      engine.glassNote(pitchAt(i)-(wave.y>.58?12:0),strength*.57,wave.x);
    }
    if(beat-lastBass >= 3.65) {
      const tune = harmonies[tuningIndex];
      engine.bassNote(tune.root-24+tune.bass[bassStep++%tune.bass.length],fromRain ? .93 : .8,60/speed);
      lastBass = beat;
    }
    window.clearTimeout(restTimer);
    startLoop();
  }
  function playLily(i) {
    engine.unlock();
    const lily = art.lilies[i];
    ripple(lily.x,lily.y,1,i);
  }
  function rain() {
    const song = patterns[sceneIndex];
    const [index,duration] = song[patternStep%song.length];
    const cycle = Math.floor(patternStep/song.length);
    let note = index;
    if(index>=0 && cycle%2 && patternStep%3===0) note = (note+2)%8;
    const landing = note<0 ? {
      x: art.w*(note===-1 ? .46 : .68), y: art.top+art.span*(note===-1 ? .62 : .35)
    } : art.lilies[note];
    ripple(landing.x,landing.y,.74+.12*Math.cos(patternStep*1.71),note,true);
    patternStep++;
    nextDrop += duration;
  }
  function advance() {
    for(let d=drops.length-1;d>=0;d--) {
      const wave = drops[d], f = (beat-wave.born)/3.35;
      if(f>=1) {
        drops.splice(d,1);
        if(!drops.length) restAfter(5200);
        continue;
      }
      wave.r = .06+5.25*(1-(1-f)**1.28);
      wave.fade = Math.min(1,(1-f)*1.65)*Math.min(1,wave.strength+.15);
      for(let i=0;i<art.lilies.length;i++) {
        if(wave.hits & (1<<i)) continue;
        const l = art.lilies[i];
        const distance = Math.hypot(l.x-wave.x*art.w,(l.y-wave.y*art.h)/squash);
        if(distance <= wave.r*art.unit + l.r*.74) {
          wave.hits |= 1<<i;
          hit(i,wave.strength*(.74-.065*wave.r));
        }
      }
    }
  }
  function frame(now) {
    currentFrame = 0;
    if(document.hidden) return;
    const dt = lastFrame ? Math.min(.09,(now-lastFrame)/1000) : 0;
    const moving = drops.length || playing;
    if(!lastFrame || dt >= (moving ? .029 : .065) || repaint) {
      time += dt; beat += dt*speed/60; lastFrame = now;
      if(repaint) { repaint=false; resize(); }
      if(playing && beat>=nextDrop) rain();
      advance();
      paint();
    }
    if(!motion.matches || drops.length || playing || repaint || art.lilies.some(l=>beat-l.last<1.38)) startLoop();
    else lastFrame = 0;
  }

  function pointer(e) {
    const box = pond.getBoundingClientRect();
    const x = e.clientX-box.left, y = e.clientY-box.top;
    if(e.type==='pointerdown') {
      if(e.button!==0) return;
      engine.unlock();
      pond.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x,y,t:e.timeStamp});
      ripple(x,y,1,buttons.indexOf(e.target.closest('.flower')));
    } else {
      const prev = pointers.get(e.pointerId);
      if(!prev || e.timeStamp-prev.t<88 || Math.hypot(x-prev.x,y-prev.y)<art.unit*.62) return;
      pointers.set(e.pointerId,{x,y,t:e.timeStamp});
      ripple(x,y,.58);
    }
  }
  for(let i=0;i<8;i++){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'flower';
    b.setAttribute('aria-keyshortcuts',String(i+1));
    b.appendChild(document.createElement('span'));
    b.addEventListener('click',e=>{ if(e.detail===0) playLily(i); });
    b.addEventListener('keydown',e=>{
      const direction = {ArrowRight:1,ArrowDown:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
      if(direction) { e.preventDefault(); buttons[(i+direction+8)%8].focus(); }
    });
    $('lilies').appendChild(b); buttons.push(b);
  }
  pond.addEventListener('pointerdown',pointer);
  pond.addEventListener('pointermove',pointer);
  for(const name of ['pointerup','pointercancel','lostpointercapture']) {
    pond.addEventListener(name,e=>pointers.delete(e.pointerId));
  }
  pond.addEventListener('contextmenu',e=>e.preventDefault());

  function closeMenu(restore=false) {
    if(!openChooser) return;
    const {trigger,options} = openChooser;
    trigger.setAttribute('aria-expanded','false');
    options.hidden = true;
    if(restore) trigger.focus({preventScroll:true});
    openChooser = null;
  }
  function menu(id,title,items,select) {
    const container = $(id), trigger = container.querySelector('.choose'), options = container.querySelector('.options');
    const list = items.map((item,i)=>{
      const b = document.createElement('button');
      b.type='button';
      if(id==='scenes') {
        const picture = document.createElement('canvas');
        picture.width = picture.height = 90; picture.setAttribute('aria-hidden','true');
        miniature(picture,item); b.appendChild(picture);
      }
      b.appendChild(document.createTextNode(item.name));
      b.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#check"/></svg>');
      b.addEventListener('click',()=>{ closeMenu(true); select(i); });
      options.appendChild(b);
      return b;
    });
    function open() {
      closeMenu();
      options.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      openChooser = {trigger,options,container};
      list.find(b=>b.getAttribute('aria-pressed')==='true').focus({preventScroll:true});
    }
    trigger.addEventListener('click',()=>options.hidden?open():closeMenu(true));
    trigger.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown' || e.key==='ArrowUp') {e.preventDefault();open();}
    });
    options.addEventListener('keydown',e=>{
      let target = list.indexOf(e.target);
      if(e.key==='ArrowDown') target++;
      else if(e.key==='ArrowUp') target--;
      else if(e.key==='Home') target = 0;
      else if(e.key==='End') target = list.length-1;
      else return;
      e.preventDefault(); list[(target+list.length)%list.length].focus();
    });
    return i=>{
      list.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      trigger.querySelector('.selection').textContent = items[i].name;
      trigger.setAttribute('aria-label',title+', '+items[i].name);
    };
  }
  const markHarmony = menu('tunings','Harmony',harmonies,i=>{
    if(i===tuningIndex) return;
    clearWater(); tuningIndex = i; markHarmony(i); annotate();
    bassStep = 0; nextDrop = beat; paint(); startLoop();
  });
  const markScene = menu('scenes','Scene',scenes,i=>{
    if(i===sceneIndex) return;
    clearWater(); sceneIndex = i; markScene(i);
    const preset = scenes[i];
    tuningIndex = preset.chord; markHarmony(tuningIndex); annotate();
    tempo.value = preset.speed; setSpeed();
    miniature($('medallion'),preset);
    patternStep = bassStep = dropId = 0; nextDrop = beat;
    if(!playing) idle = true;
    resize(); startLoop();
  });
  for(const evt of ['pointerdown','focusin']) {
    document.addEventListener(evt,e=>{
      if(openChooser && !openChooser.container.contains(e.target)) closeMenu();
    },true);
  }
  function openGuide() {
    if(playing) setPlaying(false);
    clearWater(); paint();
    if(currentFrame) cancelAnimationFrame(currentFrame);
    currentFrame = lastFrame = 0;
    guide.showModal();
  }
  $('openGuide').addEventListener('click',openGuide);
  guide.addEventListener('close',startLoop);
  $('closeGuide').addEventListener('click',()=>guide.close());
  $('dismiss').addEventListener('click',()=>guide.close());
  guide.addEventListener('click',e=>{
    if(e.target!==guide) return;
    const r = guide.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) guide.close();
  });
  rainButton.addEventListener('click',playRain);
  $('reset').addEventListener('click',reset);
  $('soundButton').addEventListener('click',toggleMute);
  volume.addEventListener('input',()=>{
    setVolume(Number(volume.value),false);
    if(!muted && (playing || drops.length)) engine.unlock();
  });
  tempo.addEventListener('input',setSpeed);
  bass.addEventListener('input',setBass);
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || guide.open || e.repeat) return;
    if(e.key==='Escape') {
      if(openChooser) closeMenu(true); else reset();
      return;
    }
    if(openChooser) return;
    if(/^[1-8]$/.test(e.key)) playLily(Number(e.key)-1);
    else if(e.key==='?') openGuide();
    else if(e.key.toLowerCase()==='m') toggleMute();
    else if(e.code==='Space' && !e.target.closest('button')) {
      e.preventDefault(); playRain();
    }
  });
  function background() {
    if(currentFrame) cancelAnimationFrame(currentFrame);
    window.clearTimeout(restTimer);
    currentFrame = lastFrame = 0;
    setPlaying(false); engine.suspend();
    pointers.clear(); drops.length = 0;
    lastBass = -10;
    art.lilies.forEach(l=>{l.last=-1000;});
    paint();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) background(); else startLoop();
  });
  window.addEventListener('pagehide',background);
  window.addEventListener('pageshow',startLoop);
  window.addEventListener('resize',()=>{ repaint=true; startLoop(); });
  motion.addEventListener('change',()=>{ paint(); startLoop(); });
  markScene(0); markHarmony(0); annotate();
  miniature($('medallion'),scenes[0]);
  setSpeed(); setBass(); setVolume(Number(volume.value),false);
  resize(); startLoop();
})();

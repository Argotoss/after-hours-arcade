'use strict';

(() => {
  const {Engine,makeTape,sample,mod,names,labels,STEPS} = TapeSound;
  const $ = id => document.getElementById(id);
  const icon = id => '<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const colors = ['#ff9679','#ffd08b','#83d9c2','#c6a5ff'];
  const keys = 'ASDFGHJK';
  const tapes = [0,1,2,3].map(makeTape);
  const engine = new Engine(tapes[0]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 1, recording = false, outputMuted = false;
  let noticeTimer, frame, lastFrame = 0, lastPosition = 0, turn = 0;
  let waveFrame = 0;

  function notice(message) {
    $('announce').textContent = message;
    $('toast').textContent = message;
    $('toast').classList.add('visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('toast').classList.remove('visible'),1900);
  }

  engine.onError = () => {
    pause();
    notice('Audio unavailable. Try Play again.');
  };

  function withSound(action) {
    try { action(); }
    catch (error) {
      console.error(error);
      engine.onError();
    }
  }

  // Draw only when the tape changes. The running playhead is a separate layer.
  function drawWaveform() {
    waveFrame = 0;
    const canvas = $('waveform');
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(2,window.devicePixelRatio || 1);
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio,ratio);
    const row = height/4;
    const columns = Math.max(100,Math.floor(width/(width>460?2.45:1.75)));
    const stride = width/columns;
    const tape = engine.tape;
    const norms = [.305,.203,.39,.098];
    tape.tracks.forEach((events,track) => {
      const color = colors[track], top = row*track, mid = top+row/2;
      ctx.fillStyle = track===selected ? color+'0d' : '#17141d50';
      ctx.fillRect(0,top,width,row);
      ctx.fillStyle = '#100f16';
      ctx.fillRect(0,top,width,1);
      const peaks = new Float32Array(columns);
      for (const event of events) {
        const clip = sample(track,event.pad);
        const length = clip.duration*tape.base/15;
        for (let i=0; i<clip.peaks.length; i++) {
          const step = mod(event.step + event.dir*i/clip.peaks.length*length);
          const column = Math.floor(step*columns/STEPS);
          peaks[column] = Math.max(peaks[column],clip.peaks[i]*event.level/norms[track]);
        }
      }
      ctx.fillStyle = color;
      ctx.globalAlpha = tape.muted[track]?.085:.22;
      ctx.fillRect(0,mid-.5,width,1);
      ctx.globalAlpha = tape.muted[track]?.22:.94;
      for (let c=0; c<columns; c++) {
        const grit = .77+.23*Math.abs(Math.sin(c*123.851+track*92));
        const amp = Math.min(1,peaks[c]**.66);
        const half = Math.max(.5, amp*grit*(row*.43));
        ctx.fillRect(c*stride,mid-half,Math.max(1,stride*.69),2*half);
      }
      ctx.globalAlpha=1;
    });
    for (let i=1;i<STEPS;i++) {
      const x = Math.floor(width*i/STEPS);
      ctx.fillStyle = i%16===0?'#fff5dc44':i%4===0?'#e4d4e125':'#d5c6e10b';
      ctx.fillRect(x,0,1,height);
    }
  }
  function queueWaveform() {
    if (!waveFrame) waveFrame = requestAnimationFrame(drawWaveform);
  }

  function paintPosition() {
    const pos = engine.position;
    const length = STEPS/engine.speed;
    const seconds = Math.floor(pos/STEPS*length);
    const digits = '00:'+String(seconds).padStart(2,'0');
    if ($('clock').textContent!==digits) $('clock').textContent=digits;
    $('needle').style.left = (pos/STEPS*100)+'%';
    $('position').value = Math.floor(pos/STEPS*1000);
    $('position').setAttribute('aria-valuetext','Bar '+(1+Math.floor(pos/16))+', beat '+(1+Math.floor(pos%16/4)));
    if (!reduced.matches) {
      const delta = mod(pos-lastPosition+STEPS/2)-STEPS/2;
      turn = (turn-delta*8.4375)%720;
      $('leftReel').setAttribute('transform','rotate('+(turn+13)+')');
      $('rightReel').setAttribute('transform','rotate('+(turn-18)+')');
      $('flux').setAttribute('stroke-dashoffset',String(turn*1.7));
    }
    lastPosition=pos;
  }
  function animate(now) {
    if (!engine.playing) return;
    if (now-lastFrame>=1000/(reduced.matches?12:26)) {
      paintPosition();
      lastFrame=now;
    }
    frame = requestAnimationFrame(animate);
  }
  function renderTransport() {
    $('play').querySelector('use').setAttribute('href',engine.playing?'#i-pause':'#i-play');
    $('play').querySelector('span').textContent = engine.playing?'Pause':'Play';
    $('record').setAttribute('aria-pressed',String(recording));
    $('reverse').setAttribute('aria-pressed',String(engine.direction===-1));
    document.querySelector('.tape').classList.toggle('recording',recording);
    cancelAnimationFrame(frame);
    paintPosition();
    if (engine.playing) frame = requestAnimationFrame(animate);
  }
  function pause() {
    engine.pause();
    recording = false;
    renderTransport();
  }
  function playPause() {
    if (engine.playing) pause();
    else withSound(() => {
      engine.play();
      renderTransport();
    });
  }
  function toggleDub() {
    withSound(() => {
      if (!engine.playing) engine.play();
      recording=!recording;
      renderTransport();
      notice(recording ? 'Overdub on · Play the pads' : 'Overdub off');
    });
  }
  $('play').onclick = playPause;
  $('record').onclick = toggleDub;
  $('restart').onclick = () => {
    engine.seek(0);
    turn=0;
    lastPosition=0;
    renderTransport();
  };
  $('reverse').onclick = () => {
    engine.reverse();
    renderTransport();
    notice(engine.direction===-1?'Reversed':'Forward');
  };
  $('position').oninput = () => {
    engine.seek(Math.min(.99999,$('position').value/1000)*STEPS);
    paintPosition();
  };

  const trackButtons = [], muteButtons = [], pads = [];
  names.forEach((name,index) => {
    const row = document.createElement('div');
    row.className='track';
    row.style.setProperty('--tone',colors[index]);
    row.innerHTML =
      '<button class="track-name" type="button" aria-keyshortcuts="'+(index+1)+'">'+
      '<span aria-hidden="true">'+(index+1)+'</span>'+icon(index)+name+'</button>'+
      '<button type="button" class="track-mute">'+icon('volume')+'</button>';
    const [select,mute] = row.querySelectorAll('button');
    select.title = 'Play '+name+' ('+(index+1)+')';
    select.onclick = () => selectTrack(index);
    mute.onclick = () => {
      engine.setMute(index,!engine.tape.muted[index]);
      updateTracks();
    };
    mute.setAttribute('aria-label','Mute '+name);
    $('tracks').append(row);
    trackButtons.push(select);
    muteButtons.push(mute);
  });

  function updateTracks() {
    names.forEach((name,index) => {
      const muted=engine.tape.muted[index], button=muteButtons[index];
      trackButtons[index].setAttribute('aria-pressed',String(index===selected));
      button.setAttribute('aria-pressed',String(muted));
      button.title=(muted?'Unmute ':'Mute ')+name;
      button.querySelector('use').setAttribute('href',muted?'#i-mute':'#i-volume');
    });
    $('clear').disabled = engine.tape.tracks[selected].length===0;
    $('clear').title = 'Clear '+names[selected]+' track';
    $('clear').setAttribute('aria-label',$('clear').title);
    $('undo').disabled = engine.tape.history.length===0;
    queueWaveform();
  }
  function selectTrack(index) {
    selected=index;
    document.documentElement.style.setProperty('--accent',colors[index]);
    $('pads').setAttribute('aria-label',names[index]+' pads');
    pads.forEach((button,pad) => {
      const name = labels[index][pad];
      button.classList.remove('hit');
      button.innerHTML = '<span aria-hidden="true">'+keys[pad]+'</span>'+name;
      button.title = name+' ('+keys[pad]+')';
      button.setAttribute('aria-label',name+', key '+keys[pad]);
    });
    updateTracks();
  }

  // Each edit retains the old immutable list. Histories belong to each tape.
  function edit(track, events) {
    const {tracks,history}=engine.tape;
    history.push({track,events:tracks[track]});
    if (history.length>96) history.shift();
    tracks[track]=events;
    updateTracks();
  }
  function overdub(pad) {
    const step = mod(Math.round(engine.position));
    const attacks = engine.tape.tracks[selected];
    const next = attacks.filter(event => {
      if (mod(Math.round(event.step))!==step) return true;
      return selected>=2 && event.pad!==pad;
    });
    // The immediate monitor hit has already sounded. Skip this pass if the
    // nearest grid line is still in front of the head.
    next.push({step,pad,level:.9,dir:engine.direction,skipUntil:engine.ctx.currentTime+.155});
    if (engine.tape.muted[selected]) engine.setMute(selected,false);
    edit(selected,next);
  }
  $('clear').onclick = () => {
    if (!engine.tape.tracks[selected].length) return;
    edit(selected,[]);
    if (engine.ctx) engine.stopVoices(selected);
    notice(names[selected]+' cleared · Undo to restore');
  };
  $('undo').onclick = () => {
    const last=engine.tape.history.pop();
    if (!last) return;
    engine.tape.tracks[last.track]=last.events;
    if (engine.playing) engine.sync(engine.position);
    selectTrack(last.track);
    notice(names[selected]+' edit undone');
  };

  function hit(pad) {
    withSound(() => {
      engine.live(selected,pad);
      if (recording && engine.playing) overdub(pad);
      const button=pads[pad];
      button.classList.add('hit');
      clearTimeout(button.flash);
      button.flash=setTimeout(() => button.classList.remove('hit'),170);
    });
  }
  const fingers=new Map();
  [...keys].forEach((key,pad) => {
    const button=document.createElement('button');
    button.className='pad';
    button.type='button';
    button.setAttribute('aria-keyshortcuts',key);
    button.onpointerdown = event => {
      if (event.button!==0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      fingers.set(event.pointerId,pad);
      hit(pad);
    };
    button.onpointermove = event => {
      if (!fingers.has(event.pointerId)) return;
      const next=pads.indexOf(document.elementFromPoint(event.clientX,event.clientY)?.closest('.pad'));
      if (next>=0 && next!==fingers.get(event.pointerId)) {
        fingers.set(event.pointerId,next);
        hit(next);
      }
    };
    button.onlostpointercapture = event => fingers.delete(event.pointerId);
    button.onclick = event => { if (!event.detail) hit(pad); };
    $('pads').append(button);
    pads.push(button);
  });

  function updateVolume() {
    const value=Number($('volume').value);
    const muted=outputMuted || value===0;
    engine.setVolume(muted?0:value/100);
    $('volume').style.setProperty('--level',(muted?0:value)+'%');
    $('masterMute').setAttribute('aria-pressed',String(muted));
    $('masterMute').title=muted?'Unmute output':'Mute output';
    $('masterMute').querySelector('use').setAttribute('href',muted?'#i-mute':'#i-volume');
  }
  $('masterMute').onclick=() => {
    if (Number($('volume').value)===0) {
      $('volume').value=65;
      outputMuted=false;
    } else outputMuted=!outputMuted;
    updateVolume();
  };
  $('volume').oninput=() => { outputMuted=false; updateVolume(); };

  function dial(input,output,reset,change) {
    const min=Number(input.min), max=Number(input.max);
    let drag;
    const render=() => {
      const n=Number(input.value);
      input.parentNode.style.setProperty('--angle',(-135+270*(n-min)/(max-min))+'deg');
      output.textContent=n;
      input.setAttribute('aria-valuetext',n+(input.id==='tempo'?' beats per minute':' percent'));
      change(n);
    };
    input.oninput=render;
    input.onpointerdown=event => {
      if (event.button!==0) return;
      event.preventDefault();
      input.setPointerCapture(event.pointerId);
      drag={x:event.clientX, y:event.clientY, v:Number(input.value), id:event.pointerId};
    };
    input.onpointermove=event => {
      if (event.pointerId!==drag?.id) return;
      event.preventDefault();
      const distance=event.clientX-drag.x+drag.y-event.clientY;
      const value=Math.min(max,Math.max(min,drag.v+Math.round(distance*(max-min)/126)));
      if (Number(input.value)!==value) { input.value=value; render(); }
    };
    input.onlostpointercapture=() => { drag=undefined; };
    input.ondblclick=() => { input.value=reset(); render(); };
    input.title='Drag up or right to increase. Double-click to reset.';
    render();
    return render;
  }
  const showTempo=dial($('tempo'),$('bpm'),()=>engine.tape.base,n=>engine.setTempo(n));
  dial($('flutter'),$('flutterAmount'),()=>22,n=>engine.setFlutter(n/100));

  $('preset').onchange=() => {
    const index=$('preset').selectedIndex;
    recording=false;
    engine.load(tapes[index]);
    $('tapeName').textContent=$('preset').selectedOptions[0].textContent;
    $('tapeId').textContent='Tape 0'+(index+1);
    $('tempo').value=engine.tape.bpm;
    showTempo();
    turn=0;
    lastPosition=0;
    selectTrack(index===3?0:1);
    renderTransport();
    if (index===3 && engine.tape.tracks.every(events=>!events.length)) notice('Turn on Overdub to record');
  };
  $('guide').onclick=() => $('help').showModal();
  $('help').onclick=event => { if (event.target===$('help')) $('help').close(); };

  let tabFocus=false;
  document.addEventListener('pointerdown',() => { tabFocus=false; },true);
  document.addEventListener('keydown',event => {
    if (event.key==='Tab') tabFocus=true;
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || $('help').open) return;
    const key=event.key.toUpperCase();
    if (key==='?') { event.preventDefault(); $('help').showModal(); return; }
    // Keep native keyboard activation on controls reached with Tab.
    if (tabFocus && event.target instanceof HTMLSelectElement) return;
    if (tabFocus && key===' ' && event.target instanceof HTMLButtonElement) return;
    if (tabFocus && event.target instanceof HTMLInputElement && key==='HOME') return;
    const commands={' ':playPause,'R':toggleDub,'V':()=>$('reverse').click(),'HOME':()=>$('restart').click(),'Z':()=>$('undo').click()};
    const pad=keys.indexOf(key);
    if (key.length===1 && pad>=0) {
      event.preventDefault();
      if (!event.repeat) hit(pad);
    } else if (['1','2','3','4'].includes(key)) {
      event.preventDefault();
      if (!event.repeat) selectTrack(Number(key)-1);
    } else if (Object.hasOwn(commands,key)) {
      event.preventDefault();
      if (!event.repeat) commands[key]();
    }
  });

  function hidden() {
    engine.hide();
    recording=false;
    fingers.clear();
    renderTransport();
  }
  document.addEventListener('visibilitychange',() => { if (document.hidden) hidden(); });
  window.addEventListener('pagehide',hidden);
  new ResizeObserver(queueWaveform).observe($('waveform'));
  selectTrack(1);
  updateVolume();
  renderTransport();
})();

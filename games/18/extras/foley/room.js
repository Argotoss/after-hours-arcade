(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const events = ['Footsteps','Knock','Door opens','Reveal'];
  const offsets = [520,580,420,480];
  const cueAt = i => i*3000 + offsets[i];
  const filmLength = 12000;
  const genres = {
    'Comedy': {
      title:'Slapstick comedy', color:'#ffe294',
      blurb:'A rabbit, a door and twelve seconds of extremely bad timing.',
      reviews:['I snorted popcorn into the row in front.','That rabbit deserves a stunt double.','Run it again. I missed the end laughing.']
    },
    'Horror': {
      title:'Midnight horror',color:'#d8cffb',
      blurb:'One brave guest. One house with a very peculiar appetite.',
      reviews:['I watched through a gap in my wings.','That house is chewing. I heard it.','I’m taking the long way home tonight.']
    },
    'Romance': {
      title:'Moonlit romance',color:'#ffd5d1',
      blurb:'An invitation, a long walk and a light left on for someone special.',
      reviews:['They walked all that way for a birthday.','I saved the ticket. I’m sentimental.','That little candle! Pass the tissues.']
    },
    'Sci-fi': {
      title:'Cosmic sci-fi',color:'#bfe7e7',
      blurb:'The first diplomatic visit to a planet where dessert is mandatory.',
      reviews:['That letter was a launch permit.','Gravity seems optional in there.','First contact went better than expected.']
    },
    'Art house': {
      title:'Art house',color:'#c7eace',
      blurb:'The projectionist calls it a genre experiment. The rabbit calls it Tuesday.',
      reviews:['I have four theories and a napkin full of notes.','My favourite part was the sudden change of genre.','I’ll be thinking about that door for weeks.']
    },
    'Solo': {
      title:'One-prop opera',color:'#ffcb9c',
      blurb:'A whole orchestra has been replaced by one very hardworking object.',
      reviews:['That prop has an extraordinary range.','I could hum the entire score already.','Give the sound department a holiday.']
    }
  };
  function classify(mix) {
    if(new Set(mix).size===1) return 'Solo';
    const votes={};
    for(const id of mix) {
      const genre=Props.items[id].genre;
      votes[genre]=(votes[genre]||0)+1;
    }
    const max=Math.max(...Object.values(votes));
    const leaders=Object.keys(votes).filter(g=>votes[g]===max);
    return leaders.length===1 ? leaders[0] : 'Art house';
  }

  /* Only integer references into the local prop list are saved. */
  const KEY='foley-room.the-last-guest.v1';
  const valid = n => Number.isInteger(n) && n>=0 && n<Props.items.length;
  const validMix=(mix,blank)=>Array.isArray(mix) && mix.length===4 && mix.every(i=>valid(i)||(blank&&i===null));
  const blankMix = () => [null,null,null,null];
  let mix=blankMix(), selected=0, archive={}, edits=[], muted=true, persistent=true;
  let time=0, running=false, mode='preview', stopAt=filmLength, frameRequest=0, lastTick=0;
  let sampleEnded=false;
  let lastCue=-1, liveLine=-1, currentShot=-1, noticeTimer, dragIndex=null;
  const gentle=window.matchMedia('(prefers-reduced-motion: reduce)');
  function restore() {
    try {
      const saved=JSON.parse(localStorage.getItem(KEY));
      if(!saved) return;
      if(validMix(saved.mix,true)) mix=saved.mix;
      if(Number.isInteger(saved.selected)&&saved.selected>=0&&saved.selected<4) selected=saved.selected;
      for(const genre of Object.keys(genres)) {
        const cut=saved.archive?.[genre];
        if(validMix(cut,false) && classify(cut)===genre) archive[genre]=cut;
      }
    } catch {persistent=false}
  }
  function save() {
    try {
      localStorage.setItem(KEY,JSON.stringify({mix,selected,archive}));
    } catch { persistent=false }
    if(!persistent) $('footnote').textContent='This browser has blocked local saves. Your cuts will last for this session.';
  }
  function notice(text) {
    clearTimeout(noticeTimer);
    $('notice').textContent=text;
    noticeTimer=setTimeout(()=>$('notice').textContent='',2900);
  }
  const cueButtons = events.map((name,i)=>{
    const button=document.createElement('button');
    button.className='cue';
    button.title='Edit '+name+' ('+(i+1)+')';
    button.addEventListener('click',()=>selectCue(i));
    button.addEventListener('dragover',event=>{
      if(dragIndex===null) return;
      event.preventDefault();
      event.dataTransfer.dropEffect='copy';
      button.classList.add('over');
    });
    button.addEventListener('dragleave',()=>button.classList.remove('over'));
    button.addEventListener('drop',event=>{
      if(dragIndex===null) return;
      event.preventDefault();
      button.classList.remove('over');
      assign(dragIndex,i);
      dragIndex=null;
    });
    $('cues').append(button);
    return button;
  });
  const propButtons=Props.items.map((prop,i)=>{
    const button=document.createElement('button');
    button.className='prop';
    button.style.setProperty('--tone',prop.tone);
    button.innerHTML=Props.draw(i)+`<span>${prop.name}</span><span class="uses" hidden></span>`;
    button.title=prop.word+' · '+prop.genre;
    button.draggable=true;
    button.addEventListener('dragstart',event=>{
      dragIndex=i;
      event.dataTransfer.setData('text/plain',prop.name);
      event.dataTransfer.effectAllowed='copy';
    });
    button.addEventListener('dragend',()=>{
      dragIndex=null;
      cueButtons.forEach(b=>b.classList.remove('over'));
    });
    button.addEventListener('click',()=>assign(i,selected));
    $('props').append(button);
    return button;
  });
  function updateDesk() {
    const filled=mix.filter(valid).length;
    $('filled').textContent=filled+' / 4';
    $('screen').classList.toggle('ready',filled===4);
    $('count').textContent=Object.keys(archive).length;
    $('undo').disabled=!edits.length;
    $('prompt').textContent= (valid(mix[selected])?'Replace ':'Pick for ')+events[selected].toLowerCase();
    cueButtons.forEach((button,i)=>{
      const index=mix[i], set=valid(index);
      button.classList.toggle('taken',set);
      button.setAttribute('aria-pressed',String(selected===i));
      button.setAttribute('aria-label',`Cue ${i+1}, ${events[i]}, ${set?Props.items[index].name:'add sound'}`);
      button.innerHTML=`<span class="num">0${i+1}</span><span class="event">${events[i]}</span>`+
        (set ? Props.draw(index)+`<small>${Props.items[index].name}</small>` : '<span class="plus">+</span><small>Add sound</small>');
    });
    propButtons.forEach((button,index)=>{
      const uses=mix.reduce((list,id,i)=>{if(id===index)list.push(i+1);return list},[]);
      const badge=button.querySelector('.uses');
      badge.hidden=!uses.length;
      badge.textContent=uses.join('·');
      button.classList.toggle('used',!!uses.length);
      button.setAttribute('aria-label',`Add ${Props.items[index].name} to ${events[selected]}. ${Props.items[index].genre}.`);
    });
    save();
  }
  function remember() {
    edits.push({mix:[...mix],selected});
    if(edits.length>60) edits.shift();
  }
  function selectCue(i) {
    cancel();
    selected=i;
    updateDesk();
    seekTo(i*3000+(i===3?340:0));
  }
  function assign(index,slot) {
    if(!valid(index)) return;
    cancel();
    if(mix[slot]!==index) remember();
    mix[slot]=index;
    const next=[1,2,3].map(step=>(slot+step)%4).find(i=>mix[i]===null);
    selected=next??slot;
    updateDesk();
    start('sample',Math.max(slot*3000,cueAt(slot)-215),cueAt(slot)+1740);
    if(next===undefined) notice('All four cues are set. Screen your cut!');
  }
  function undo() {
    if(!edits.length) return;
    cancel();
    const previous=edits.pop();
    mix=previous.mix;
    selectCue(previous.selected);
  }
  function clearCue() {
    if(!valid(mix[selected]))return;
    remember();mix[selected]=null;selectCue(selected);
  }
  function randomize(){
    remember();
    mix=mix.map(id=>{
      let value;
      do {value=Math.floor(Math.random()*Props.items.length)} while(value===id);
      return value;
    });
    selectCue(0);
    notice('Four fresh sounds. Undo brings back your mix.');
  }
  function soundUI() {
    $('sound').innerHTML=icon(muted?'mute':'sound')+'<span>Sound '+(muted?'off':'on')+'</span>';
    $('sound').setAttribute('aria-label',muted?'Turn sound on':'Mute sound');
    $('sound').setAttribute('aria-pressed',String(!muted));
    $('sound').title=(muted?'Turn sound on':'Mute sound')+' (M)';
  }
  function toggleSound() {
    if(!muted) {AudioDesk.off();muted=true}
    else if(AudioDesk.on()) {
      muted=false;
      if(!running && valid(mix[selected]))AudioDesk.play(mix[selected],selected);
    } else notice('Audio is unavailable here. The captions still work.');
    soundUI();
  }

  /* The audience is a moth, a black cat and an opera-loving frog. */
  const audience=['Moth','Cat','Frog'];
  const comments=[
    ['Duck boots. Very practical.','The owl speaks duck?','Is there a pond in there?',null],
    [null,'Easy on those knuckles!','That hinge just snapped.','I hope that was the candle.'],
    ['Tiny porcelain slippers!',null,'Someone put the kettle on.','Tea and cake. Perfect.'],
    ['Rocket boots!','Did they just send a signal?',null,'Make a wish. Quick!'],
    [null,'The knock bounced back!','That door needs a seat belt.','A pop-up birthday!'],
    ['Did they walk through a swamp?','That paw is still dripping.',null,'Please tell me that’s icing.'],
    ['Walking on little stars.','That’s a secret love code.','Listen. The house is singing.',null],
    [null,'A message from orbit!','The hangar is opening.','A flying saucer of cake!'],
    ['One of those boots has a leak.','Blame it on the owl.','A very rude welcome.',null],
    ['That pavement is screaming.','Don’t wake the house!',null,'Do we have to cut the cake?'],
    ['A waltz in wellingtons.','I know that tune!','Just like a little jewellery box.',null],
    ['Those boots have engines!','Is that the ignition?',null,'Careful with the candle!']
  ];
  function viewer(which,genre) {
    const frightened=genre==='Horror';
    const heart=genre==='Romance';
    const smiles=['M30 46q10 16 20 0Z','M29 46q6 8 11 1 4 7 11 0','M20 44q20 23 40 0'];
    const extras=[
      '<path d="M25 25 14 8M54 26 65 8" fill="none"/><circle cx="14" cy="8" r="4" fill="#ffb751"/><circle cx="65" cy="8" r="4" fill="#ffb751"/><path d="M16 40Q-3 15 3 55l15 11m46-24Q81 13 77 57L62 67" fill="#e9876e"/>',
      '<path d="M12 38 9 5l23 18m14 0L71 5l-3 32" fill="#51456a"/>',
      '<circle cx="23" cy="25" r="16" fill="#85cb86"/><circle cx="57" cy="25" r="16" fill="#85cb86"/>'
    ];
    const fill=['#ffda79','#51456a','#85cb86'][which];
    const eyeY=which===2?26:34;
    return `<svg viewBox="0 0 80 78" aria-hidden="true"><g stroke="#272339" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 78V67q0-12 18-12h38q18 0 18 12v11" fill="#e3624d"/>
      ${extras[which]}
      <path d="M10 43q0-25 30-25t30 25q0 21-30 21T10 43Z" fill="${fill}"/>
      <path d="M22 76q3-15 18-15t19 15" fill="${fill}"/>
      ${[25,55].map(x=>heart?`<path transform="translate(${x} ${eyeY})" d="M0-4q-12-10-10 2Q-8 3 0 9 11 3 10-4 8-11 0-4" fill="#ff685b" stroke-width="2"/>`:
        `<ellipse cx="${x}" cy="${eyeY}" rx="9" ry="${frightened?11:9}" fill="#fffae5" stroke-width="2"/><circle cx="${x+1}" cy="${eyeY-2}" r="${frightened?2:4}" fill="#24203a" stroke="none"/>`).join('')}
      <path d="M12 47h6m44 0h6" stroke="#f59480" stroke-width="4"/>
      ${frightened?'<ellipse cx="40" cy="51" rx="5" ry="7" fill="#352438"/>':`<path d="${smiles[which]}" stroke="${which===1?'#fff5cf':'#342641'}" fill="${which===0?'#d35645':'none'}"/>`}
    </g></svg>`;
  }

  function clockLabel(ms){return '0:'+String(Math.floor(ms/1000)).padStart(2,'0')}
  function paint() {
    const i=Film.paint(time,gentle.matches);
    if(i!==currentShot) {
      currentShot=i;
      cueButtons.forEach((button,j)=>button.classList.toggle('playing',running&&i===j));
    }
    const elapsed=time-cueAt(i);
    const prop=Props.items[mix[i]];
    $('slate').hidden=mode==='screen'||time>2450;
    $('credit').hidden=mode==='screen'||!prop;
    if(prop && mode!=='screen' && $('credit').dataset.clip!==String(mix[i])) {
      $('credit').dataset.clip=String(mix[i]);
      $('credit').textContent=prop.name+' · '+prop.genre;
      $('credit').style.background=genres[prop.genre].color;
    }
    $('seek').value=String(time);
    $('seek').style.setProperty('--pos',(100*time/filmLength)+'%');
    $('seek').setAttribute('aria-valuetext',clockLabel(time)+' of 0:12, '+events[i]);
    if($('time').dataset.time!==clockLabel(time)) {
      $('time').dataset.time=clockLabel(time);
      $('time').innerHTML=clockLabel(time)+' <span>/ 0:12</span>';
    }
    const word=$('word');
    word.hidden=!prop||elapsed<0||elapsed>1480;
    if(!word.hidden) {
      const bounce=gentle.matches?1:Math.min(1,elapsed/86)* (1+.16*Math.sin(elapsed/69)*Math.exp(-elapsed/360));
      if(word.textContent!==prop.word) word.textContent=prop.word;
      word.style.left=['62%','69%','61%','25%'][i];
      word.style.top=['32%','23%','27%','26%'][i];
      word.style.transform=`translate(-50%,-50%) rotate(${i%2?7:-8}deg) scale(${bounce})`;
      word.style.opacity=String(Math.min(1,(1480-elapsed)/200));
    }
    const show=mode==='screen'&&prop&&elapsed>740&&elapsed<2320;
    $('reaction').hidden=!show;
    if(show && liveLine!==i) {
      liveLine=i;
      const who=(i+mix[i])%3;
      const line=comments[mix[i]][i]||prop.quip;
      $('reaction').innerHTML=viewer(who,prop.genre)+'<span>'+line+'</span>';
    }
    if(running && prop && elapsed>=0 && lastCue!==i) {
      lastCue=i;
      if(elapsed<260) AudioDesk.play(mix[i],i);
    }
  }
  function playUI(){
    const label=running?'Pause':(mode==='screen'?'Resume screening':'Play preview');
    $('play').innerHTML=icon(running?'pause':'play');
    $('play').setAttribute('aria-label',label);
    $('play').title=label+' (Space)';
    cueButtons.forEach((button,j)=>button.classList.toggle('playing',running&&currentShot===j));
    $('screen').querySelector('span').textContent=mode==='screen'?(running?'Pause screening':'Resume screening'):'Screen my cut';
  }
  function pause() {
    running=false;
    cancelAnimationFrame(frameRequest);
    AudioDesk.stop();
    playUI();
  }
  function cancel(){
    mode='preview';
    stopAt=filmLength;
    pause();
    $('reaction').hidden=true;
    liveLine=-1;
  }
  function seekTo(value){
    sampleEnded=false;
    time=Math.max(0,Math.min(filmLength,value));
    lastCue=-1;
    paint();
  }
  function tick(now) {
    if(!running) return;
    const delta=Math.max(0,Math.min(120,now-lastTick));
    lastTick=now;
    time=Math.min(stopAt,time+delta);
    paint();
    if(time>=stopAt) {
      const finished=mode;
      cancel();
      sampleEnded=finished==='sample';
      if(finished==='screen') report();
      return;
    }
    frameRequest=requestAnimationFrame(tick);
  }
  function resume(){
    if(document.hidden||$('dialog').open)return;
    running=true;
    lastTick=performance.now();
    playUI();
    frameRequest=requestAnimationFrame(tick);
  }
  function start(kind,from,to=filmLength) {
    cancel();
    mode=kind;
    stopAt=to;
    seekTo(from);
    resume();
  }
  function playPause() {
    if(running){pause();return}
    if(mode==='screen') {resume();return}
    if(sampleEnded||time>=filmLength-10) time=0;
    start('preview',time);
  }
  function screen(){
    if(mode==='screen') {playPause();return}
    const missing=mix.indexOf(null);
    if(missing>=0){
      selectCue(missing);
      notice('Pick a prop for '+events[missing].toLowerCase()+' first.');
      return;
    }
    clearTimeout(noticeTimer);$('notice').textContent='';
    start('screen',0);
    if($('frame').getBoundingClientRect().top<0) $('frame').scrollIntoView({block:'start',behavior:gentle.matches?'instant':'smooth'});
  }

  const modal=$('dialog');
  const close=()=>modal.close();
  function show(kicker,title,body) {
    pause();
    $('content').innerHTML=`<p class="kicker">${kicker}</p><h2 id="dialogTitle">${title}</h2>${body}`;
    if(!modal.open) modal.showModal();
    modal.scrollTop=0;
    $('dismiss').focus({preventScroll:true});
  }
  function help(){
    show('The Last Guest · 12 seconds','How to play',`
      <p>You’re the Foley artist. Give silent pictures their sounds with everyday objects.</p>
      <p><b>1.</b> Choose a numbered cue, then tap a prop. The next empty cue is selected for you. On a computer you can also drag a prop onto a cue.</p>
      <p><b>2.</b> Preview the scene with Play. Sound is optional. Every effect gets a caption.</p>
      <p><b>3.</b> Fill all four cues and screen the film. Try related sounds for a clear genre, or make a tie for an experiment. Six kinds of cut are hiding here.</p>
      <p><b>Keys</b> · 1–4 select a cue, Space plays or pauses, M toggles sound, Delete clears a cue, Ctrl/⌘ Z undoes, Shift Enter screens. Use Tab and Enter to choose props.</p>
      <p>${persistent?'This browser saves your current mix and the most recent cut of each genre on this device.':'Storage is unavailable here. Your work lasts until you close this page.'}</p>
      <div class="actions"><button id="back" class="primary">Back to the desk</button><button id="reset">Reset room…</button></div>`);
    $('back').onclick=close;
    $('reset').onclick=confirmReset;
  }
  function confirmReset(){
    show('Studio settings','Reset this room?',`<p>This clears your four cues, undo history and all ${Object.keys(archive).length} saved cuts for <b>The Last Guest</b>. You can’t undo a reset.</p>
      <div class="actions"><button id="keep" class="primary">Keep my work</button><button id="erase">Erase and start over</button></div>`);
    $('keep').onclick=close;
    $('erase').onclick=()=>{
      cancel();
      mix=blankMix();archive={};edits=[];selected=0;muted=true;
      AudioDesk.off();soundUI();
      try {localStorage.removeItem(KEY)}catch{persistent=false}
      close();selectCue(0);notice('The room is ready for a new mix.');
    };
  }
  function library(){
    const list=Object.keys(archive);
    show(`${list.length} of 6 genres discovered`,'My cuts',
      (list.length?'<p>Load a cut to edit it again. Undo restores the previous mix.</p>':'<p>Screen a full mix to keep it here. A new screening updates the saved cut for that genre.</p>')+
      list.map((genre,i)=>`<button class="archive" data-cut="${i}" style="background:${genres[genre].color}"><span>${genres[genre].title}<small>${archive[genre].map(id=>Props.items[id].name).join(' · ')}</small></span>Load</button>`).join('')+
      '<p><b>Director’s tip</b> · Try the same object four times. Or split the film evenly between two different moods.</p>'+
      '<div class="actions"><button id="fresh">Clear cues</button><button id="back" class="primary">Back to the desk</button></div>');
    $('content').querySelectorAll('[data-cut]').forEach(button=>{
      button.onclick=()=>{
        remember();mix=[...archive[list[Number(button.dataset.cut)]]];close();selectCue(0);notice('Cut loaded.');
      };
    });
    $('fresh').onclick=()=>{remember();mix=blankMix();close();selectCue(0);notice('Cues cleared. Your saved cuts are safe.')};
    $('back').onclick=close;
  }
  function report() {
    const genre=classify(mix), result=genres[genre], first=!archive[genre];
    archive[genre]=[...mix];
    updateDesk();
    const votes=mix.map(i=>Props.items[i].genre);
    const specific=genre==='Solo'?`Four appearances by the ${Props.items[mix[0]].name.toLowerCase()}.`:
      genre==='Art house'?'No single genre won the audience vote.':`${votes.filter(g=>g===genre).length} of 4 sounds suggested ${genre.toLowerCase()}.`;
    show((first?'New genre':'Encore')+' · '+Object.keys(archive).length+' / 6',result.title,`
      <p>${result.blurb}</p>
      ${result.reviews.map((quote,i)=>`<div class="row">${viewer(i,genre)}<p><b>${audience[i]}</b><br>“${quote}”</p></div>`).join('')}
      <p>${specific} ${persistent?'Saved to My cuts.':'Kept in My cuts for this session.'}</p>
      <div class="actions"><button class="primary" id="recut">Recut scene</button><button id="again">${icon('play')} Watch again</button></div>`);
    $('again').onclick=()=>{close();screen()};
    $('recut').onclick=()=>{close();selectCue(0)};
  }

  $('help').onclick=help;
  $('sound').onclick=toggleSound;
  $('library').onclick=library;
  $('play').onclick=playPause;
  $('rewind').onclick=()=>{cancel();seekTo(0)};
  $('screen').onclick=screen;
  $('seek').addEventListener('input',event=>{cancel();seekTo(Number(event.target.value))});
  $('shuffle').onclick=randomize;
  $('undo').onclick=undo;
  $('dismiss').onclick=close;
  modal.addEventListener('click',event=>{
    if(event.target!==modal) return;
    const r=modal.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  document.addEventListener('keydown',event=>{
    if(modal.open||event.altKey||event.repeat)return;
    const key=event.key.toLowerCase();
    if(event.ctrlKey||event.metaKey) {
      if(key==='z'&&!event.shiftKey){event.preventDefault();undo()}
      return;
    }
    if(['1','2','3','4'].includes(key)) selectCue(Number(key)-1);
    else if(key==='m') toggleSound();
    else if(key===' '){event.preventDefault();playPause()}
    else if(key==='enter'&&event.shiftKey){event.preventDefault();screen()}
    else if(key==='delete'||key==='backspace'){event.preventDefault();clearCue()}
    else if(key==='escape'){cancel();seekTo(0)}
    else if(key==='?')help();
  });
  Film.mount();
  restore();
  soundUI();
  updateDesk();
  seekTo(0);
  playUI();
})();

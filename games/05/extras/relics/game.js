'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const panel=$('panel'), canvas=$('vista'), sky=$('sky'), targets=$('targets'), book=$('book');
  const {ringNames,names,glyphs,starts}=RelicArt;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H21M14 5L21 12L14 19"/></svg>';
  const svg=(id,announce=false)=>'<svg viewBox="0 0 32 32" '+(announce?'role="img" aria-label="'+names[id]+'"':'aria-hidden="true"')+'><path d="'+glyphs[id]+'"/></svg>';
  const cta=(label,next)=>'<button class="cta" data-next="'+next+'">'+label+arrow+'</button>';
  const title=(text,large=false)=>large?'<h1 id="heading" tabindex="-1">'+text+'</h1>':'<h2 id="heading" tabindex="-1">'+text+'</h2>';
  const tag=text=>'<div class="overline">'+text+'</div>';
  const status=text=>{$('announce').textContent=text;};
  const mod=(a,n)=>((a%n)+n)%n;
  const step=Math.PI/6;
  const phases=['Geometry','Star shadows','Time traces'];
  const candidates=[
    ['Glasswrights','Solar colonies that collect and store every ray of light.'],
    ['The Night Choir','A society of shadows. Each voice beats at its own rate.'],
    ['A Returner','A solitary creature of the dark that remembers the future.']
  ];
  const evidence=[
    ['A hollow pupil','All three channels lead light around an empty pupil. The builders made a shelter for something that needs absolute darkness.'],
    ['It blinked.','In the double shadow, twelve more eyes open around the rim. They all skip a beat at exactly the same instant. One heartbeat runs through the whole ring.'],
    ['An impossible seal','']
  ];
  const captions={
    intro:['The Lacuna','Nº 07  ·  4.1 billion years old'],
    geometry:['I   /   The aperture','Axial section'],
    shadow:['II   /   The basin','Binary transit'],
    time:['III   /   The resonator','Echo chamber'],
    identify:['The Lacuna','Survey complete'],
    encounter:['A Returner','First contact'],
    gift:['A borrowed sky','Memory transfer'],
    memory:['Negative exposure','The Returner’s time'],
    end:['The Lacuna','Survey closed']
  };
  const views={
    geometry:'Three concentric bands with curved gold channels. Rotate each band to join the beam at its round socket.',
    geometryResult:'All three channels glow. An eye has appeared at their center.',
    shadow:'Two stars cast shadows through movable moons onto an eye carved into a round basin.',
    shadowResult:'Two shadows meet. Twelve smaller eyes surround one glowing pupil.',
    time:'Five upright stones in front of an eclipsed clock. Each is marked with a different sign.',
    timeResult:'The connected stones point to your own field mark, glowing over the ancient clock.',
    identify:'A luminous pupil, surrounded by the fine tendrils of an immense dark creature.',
    encounter:'The creature now wears your field mark at its center.',
    gift:'Seven stars encircle a dark creature with your mark. Choose at least three to draw a constellation.',
    end:'Your constellation surrounds the creature and your field mark.',
    memory:'A negative image showing the events of your survey in reverse. Use the slider to explore your own actions.'
  };
  const introDescription=canvas.getAttribute('aria-label');
  const fresh=()=>({
    stage:'intro',seal:0,rings:[3,11,6],active:0,moons:[0,8],goal:[3,5],
    stones:[],route:[],answer:[],pulse:-1,firstTurn:null,firstMoon:null,
    memory:[],notes:0,hint:false,message:'',signed:false,blink:false,
    record:[],film:[],frame:0,playing:false
  });
  let state=fresh(), drag=null, resizeFrame=0;
  let audio=null,sound=false;
  let timer=0,beat=-1,projector=0,blinkTimer=0,blinkStep=0;
  const paused=()=>document.hidden||book.open;
  const intro=()=>tag('Cosmic archaeology')+title('Relic <br><em>Hunter</em>',true)+
    '<p>A dying star wears a ring of stone. Read its geometry, shadows and echoes to discover who built it.</p>'+
    '<fieldset class="seal-pick"><legend class="label">Choose your field mark</legend><div class="row">'+
    names.slice(0,3).map((name,i)=>'<button class="seal" data-seal="'+i+'" aria-pressed="'+(i===state.seal)+'">'+svg(i)+name+'</button>').join('')+
    '</div></fieldset>'+cta('Begin survey','geometry');
  function progress(index) {
    return '<div class="progress" aria-hidden="true">'+phases.map((_,i)=>'<span class="'+(i<index?'done':i===index?'current':'')+'"></span>').join('')+
      '<small>'+names[state.seal].toUpperCase()+' &nbsp; / &nbsp; '+state.notes+' OF 3 FINDINGS</small></div>';
  }
  function instrument(i) {
    const rings=i===0;
    const tools=rings?ringNames:['Gold moon','Blue moon'];
    const symbol=rings?'<path d="M4 5V11H10M4 11A8.3 8.3 0 1 1 5 17"/>':'<path d="M21 12H3M10 5L3 12L10 19"/>';
    const action=rings?'Turn':'Move';
    return progress(i)+tag('0'+(i+1)+' &nbsp; / &nbsp; '+phases[i])+
      title(rings?'Follow the light':'Double eclipse')+
      '<p>'+(rings?'Carry the beam out from the star. Turn each ring until its <strong>round socket</strong> catches the light.':'Move the two moons until <strong>both shadows</strong> meet over the eye in the stone basin.')+'</p>'+
      '<div class="instrument"><div class="label">'+(rings?'Select a ring':'Select a moon')+'</div><div class="row">'+
      tools.map((name,j)=>'<button class="tool" data-tool="'+j+'">'+name+'</button>').join('')+
      '</div><div class="turns"><button class="step" data-turn="-1" aria-label="'+action+' left"><svg viewBox="0 0 24 24" aria-hidden="true">'+symbol+'</svg></button>'+
      '<span id="reading"></span><button class="step" data-turn="1" aria-label="'+action+' right"><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:scaleX(-1)">'+symbol+'</svg></button></div>'+
      '<div class="hint"><span>Drag '+(rings?'a ring':'a moon')+'<span class="keyboard"> or use '+(rings?'1–3':'1–2')+' and ← →</span></span>'+hintButton()+'</div><p id="clue" hidden></p></div>';
  }
  function hintButton() {return '<button id="hint" aria-expanded="false" aria-controls="clue">Show hint</button>';}
  function tracePanel() {
    return progress(2)+tag('03 &nbsp; / &nbsp; Time traces')+title('Echo in reverse')+
      '<p>The stones answer before you touch them. Return the four signs in reverse, <strong>newest first</strong>.</p>'+
      '<div class="instrument"><div class="label">Oldest &nbsp; → &nbsp; Newest</div><div class="route">'+
      state.route.map((v,i)=>'<span id="echo'+i+'">'+svg(state.stones[v],true)+'</span>').join('')+'</div>'+
      '<p class="fine" id="traceStatus">Tap the stones or press 1–5 from left to right.</p>'+
      '<div class="hint"><button id="replay">Replay pulse</button>'+hintButton()+'</div><p id="clue" hidden></p></div>';
  }
  function noteText(i) {
    if(i===2) return 'Your '+names[state.seal]+' mark is cut into the oldest layer, 4.1 billion years before you chose it. Whatever lives here remembers events that haven’t happened yet.';
    return evidence[i][1];
  }
  function result(i) {
    const quotes=['“Here is a place the light cannot reach.”','“I can see you when the suns go out.”','“I remember your first turn.”'];
    const labels=['Study the shadows','Trace the echoes','Identify the builder'];
    return progress(i+1)+tag('Finding 0'+(i+1)+' &nbsp; / &nbsp; '+phases[i])+title(evidence[i][0])+
      '<p>'+noteText(i)+'</p><blockquote class="finding">'+quotes[i]+'</blockquote>'+cta(labels[i],['shadow','time','identify'][i]);
  }
  function identify() {
    return progress(3)+tag('Attribution')+title('Who built it?')+
      '<p>One pulse in the dark. A memory of the future. Choose the builder that fits all three findings.</p>'+
      '<div class="profiles">'+candidates.map(([name,desc],i)=>
        '<button class="profile" data-profile="'+i+'">'+svg(i+6)+'<span><b>'+name+'</b><small>'+desc+'</small></span></button>').join('')+'</div>'+
      '<p id="result">Your field guide holds all three findings.</p>';
  }
  function encounter() {
    const [which,dir]=state.firstTurn;
    return tag('Contact &nbsp; / &nbsp; A Returner')+title('Meet '+names[state.seal]+'.')+
      '<p>One animal built this halo. It lives toward the past, and it has borrowed your mark for a name.</p>'+
      '<blockquote class="finding">“You turned the '+ringNames[which].toLowerCase()+' ring '+(dir<0?'left':'right')+'. You moved the '+(state.firstMoon?'blue':'gold')+' moon first. I’ve kept those moments for four billion years.”</blockquote>'+
      '<p>For you, this is a farewell. For '+names[state.seal]+', it’s the moment of birth.</p><div class="next">'+cta('Leave a memory','gift')+'</div>';
  }
  function gift() {
    return tag('A parting gift')+title('A first sky')+
      '<p>Join at least <strong>three stars</strong> to give '+names[state.seal]+' a constellation to grow up under. Tap the stars or use keys 1–7.</p>'+
      '<div class="instrument"><div class="label" id="starCount"></div><div class="end-tools">'+cta('Leave this sky','end')+'<button id="undo" class="plain">Undo star</button></div></div>';
  }
  function ending() {
    const name=names[state.seal];
    return tag('Survey complete')+title('First light')+
      '<p>Every old chart now shows the '+state.memory.length+' stars of <strong>'+name+'</strong>, joined exactly as you drew them. Your farewell has become an ancient constellation.</p>'+
      '<blockquote class="finding">“Yesterday, you won’t know me. I’ll remember you for both of us.”</blockquote>'+
      '<div class="end-tools">'+cta('See as '+name,'memory')+'<button class="plain" data-next="intro">Survey again</button><button id="redraw" class="plain">Redraw sky</button></div>';
  }
  // The trace is local to this playthrough. Store moves, never mouse paths or wall time.
  function remember(stage=state.stage) {
    const {rings,moons,active,answer}=state;
    const frame={stage,rings:rings.slice(),moons:moons.slice(),active,answer:answer.slice()};
    // Protect the beginning of each instrument even if a ring is spun for a long time.
    const indices=state.record.flatMap((f,i)=>f.stage===stage?[i]:[]);
    if(indices.length>=22) state.record.splice(indices[1],1);
    state.record.push(frame);
  }
  function developFilm() {
    state.film=[];
    for(let n=state.memory.length;n>=1;n--) {
      state.film.push({stage:'end',memory:state.memory.slice(0,n)});
    }
    state.film.push({stage:'encounter'},{stage:'identify'},...state.record.slice().reverse(),{stage:'encounter',origin:true});
    state.frame=0;state.playing=!reduced.matches;
  }
  function memoryPanel() {
    return tag('A Returner’s memory')+title('Through '+names[state.seal]+'’s eyes')+
      '<p>Here, shadows shine and stars are dark. Watch your own survey run backward, or drag through time.</p>'+
      '<blockquote class="finding" id="thought"></blockquote><div class="instrument">'+
      '<label for="frame" class="label" id="frameLabel"><span>Birth</span><span>Yesterday</span></label>'+
      '<input type="range" min="0" max="'+(state.film.length-1)+'" step="1" value="0" id="frame" aria-label="Memory, birth to yesterday">'+
      '<div class="row"><button id="play" class="tool"></button><span id="frameCount"></span></div></div>'+
      '<div class="next">'+cta('Return to sky','end')+'</div>';
  }
  function memoryControls() {
    const f=state.film[state.frame];
    const thought=f.origin?'I remember your name for me. You haven’t met me yet.':
      f.stage==='end'?'First, there was the sky you gave me. Watch the stars fall away.':
      f.stage==='encounter'||f.stage==='identify'?'I give your mark back. For one instant we share an eye.':
      f.stage.startsWith('time')?'A word comes apart in my mouth. Four signs rise from the stone.':
      f.stage.startsWith('shadow')?'The bright shadows part. All thirteen of my eyes close.':
      'You draw a thread of darkness back into the sun.';
    $('frame').value=state.frame;
    $('thought').textContent='“'+thought+'”';
    const count=(state.frame+1)+' / '+state.film.length;
    $('frameCount').textContent=count;
    $('frame').setAttribute('aria-valuetext',count+'. '+thought);
    $('play').textContent=state.playing?'Pause':state.frame===state.film.length-1?'Replay':'Play backward';
  }
  function seek(frame) {
    clearTimeout(projector);
    state.frame=Math.min(state.film.length-1,Math.max(0,frame));
    if(state.frame===state.film.length-1) state.playing=false;
    refresh();
    scheduleFilm();
  }
  function scheduleFilm() {
    clearTimeout(projector);
    if(paused()||state.stage!=='memory'||!state.playing) return;
    const f=state.film[state.frame],prev=state.film[state.frame-1];
    const interval=f.stage!==prev?.stage?900:260;
    projector=window.setTimeout(()=>seek(state.frame+1),interval);
  }
  function animateBlink() {
    if(reduced.matches||paused()||state.stage!=='shadowResult'||blinkStep>=4) return;
    blinkTimer=window.setTimeout(()=>{
      if(paused()||state.stage!=='shadowResult') return;
      state.blink=!state.blink;blinkStep++;paint();animateBlink();
    },state.blink?155:blinkStep?760:480);
  }
  panel.addEventListener('input',e=>{
    if(e.target.id!=='frame') return;
    state.playing=false;seek(+e.target.value);
  });
  function setScene(next,first=false) {
    cancelPulse();drag=null;clearTimeout(projector);clearTimeout(blinkTimer);
    blinkStep=0;state.blink=false;state.playing=false;
    if(next==='intro') state=fresh();
    if(next==='memory') developFilm();
    if(next==='geometry') state.goal=[state.seal===2?4:3,state.seal===0?4:5];
    if(next==='time') {
      state.stones=[3,(state.seal+1)%3,5,(state.seal+2)%3,4];
      const offset=state.firstTurn[0]+state.firstMoon;
      state.route=[3,0,4,1].map(n=>mod(n*state.firstTurn[1]+offset,5));
    }
    const resultIndex=['geometryResult','shadowResult','timeResult'].indexOf(next);
    if(resultIndex>=0) state.notes=resultIndex+1;
    state.stage=next;state.active=0;state.hint=false;state.message='';
    const base=next.replace('Result','');
    if(['geometry','shadow','time'].includes(base)) remember();
    const page={intro,geometry:()=>instrument(0),shadow:()=>instrument(1),time:tracePanel,identify,encounter,gift,end:ending,memory:memoryPanel};
    panel.className=next;
    panel.innerHTML=resultIndex===-1?page[next]():result(resultIndex);
    $('brandName').textContent=next==='intro'?'Meridian Survey':'Relic Hunter';
    const cap=captions[base];
    $('caption').innerHTML='<b>'+cap[0]+'</b>'+cap[1];
    canvas.setAttribute('aria-label',views[next]||introDescription);
    canvas.className=next==='geometry'||next==='shadow'?'interactive':'';
    targets.replaceChildren();
    RelicArt.resize();
    refresh();
    if(!first) {
      $('heading').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
      status($('heading').textContent+'. '+(panel.querySelector('p')?.textContent||''));
      if(resultIndex>=0||next==='end') chime([392,493.88,587.33,783.99]);
      else chime([293.66,440]);
      panel.classList.add('in');
    }
    if(next==='time'&&!reduced.matches) playPulse();
    if(next==='memory') scheduleFilm();
    if(next==='shadowResult') animateBlink();
  }
  function lightCount(){
    let n=0;
    while(n<3&&state.rings[n]===starts[n]) n++;
    return n;
  }
  function feedback() {
    const i=state.active;
    if(state.stage==='geometry') {
      const first=lightCount();
      if(first===3) return 'All rings are lit.';
      const turn=mod(starts[first]-state.rings[first]+6,12)-6;
      return 'Select '+ringNames[first].toLowerCase()+'. Its socket is at '+(state.rings[first]||12)+' o’clock. Turn '+(turn<0?'left':'right')+' '+Math.abs(turn)+' '+(Math.abs(turn)===1?'step':'steps')+' to '+(starts[first]||12)+' o’clock.';
    }
    if(state.stage==='shadow') {
      const which=state.moons[i]===state.goal[i]?1-i:i;
      const diff=state.goal[which]-state.moons[which];
      return 'Move the '+(which?'blue':'gold')+' moon '+(diff<0?'left':'right')+' '+Math.abs(diff)+' '+(Math.abs(diff)===1?'step':'steps')+'. Follow the dotted center of its shadow.';
    }
    if(state.stage==='time') {
      const next=state.route[3-state.answer.length];
      return 'Start on the right of the pulse strip and work back. The next sign is '+names[state.stones[next]]+', stone '+(next+1)+'.';
    }
    return '';
  }
  function controls() {
    if(state.stage==='memory') memoryControls();
    const g=state.stage==='geometry',i=state.active;
    if(g||state.stage==='shadow') {
      const count=g?lightCount():state.moons.filter((n,j)=>n===state.goal[j]).length;
      const value=g?(state.rings[i]||12)+' o’clock':(state.moons[i]+1)+' of 9';
      const report=g?count+' / 3 lit':count+' / 2 aligned';
      for(const b of panel.querySelectorAll('[data-tool]')) {
        const j=Number(b.dataset.tool);
        const done=g?j<count:state.moons[j]===state.goal[j];
        const name=g?ringNames[j]:j?'Blue moon':'Gold moon';
        b.textContent=name+(done?' ✓':'');b.classList.toggle('locked',done);
        b.setAttribute('aria-pressed',j===i);
        b.setAttribute('aria-label',name+(g?' ring, socket at '+(state.rings[j]||12)+' o’clock':', position '+(state.moons[j]+1))+(done?', aligned':''));
      }
      for(const b of panel.querySelectorAll('[data-turn]')) {
        b.disabled=!g&&(Number(b.dataset.turn)<0?state.moons[i]===0:state.moons[i]===8);
      }
      $('reading').textContent=value+' · '+report;
    }
    if(state.stage==='time') {
      state.route.forEach((v,j)=>{
        const el=$('echo'+j);
        el.classList.toggle('complete',state.answer.includes(v));
        el.classList.toggle('lit',v===state.pulse);
      });
      if(state.message) $('traceStatus').textContent=state.message;
    }
    if(state.stage==='gift') {
      $('starCount').textContent=state.memory.length+' / 7 stars joined';
      $('undo').disabled=state.memory.length===0;
      panel.querySelector('[data-next]').disabled=state.memory.length<3;
    }
    if($('hint')) {
      $('clue').hidden=!state.hint;
      $('clue').textContent=feedback();
      $('hint').setAttribute('aria-expanded',state.hint);
      $('hint').textContent=state.hint?'Hide hint':'Show hint';
    }
  }
  function paint() {
    if(document.hidden) return;
    const view=state.stage==='memory'?{...state,...state.film[state.frame],pulse:-1,reverse:state.frame/(state.film.length-1)}:state;
    const specs=RelicArt.render(view);
    const used=new Set();
    for(const spec of specs) {
      let b=$(spec.id);
      if(!b) {
        b=document.createElement('button');b.id=spec.id;b.className=spec.cls;
        targets.appendChild(b);
      }
      used.add(b);
      b.setAttribute('aria-label',spec.label);
      const min=spec.cls==='grab'?44:40;
      Object.assign(b.style,{left:spec.x+'px',top:spec.y+'px',width:Math.max(min,spec.w)+'px',height:Math.max(min,spec.h)+'px'});
    }
    for(const b of Array.from(targets.children)) if(!used.has(b)) b.remove();
  }
  function refresh(){controls();paint();}
  function select(index) {
    state.active=index;refresh();
    status((state.stage==='geometry'?ringNames[index]+' ring':index?'Blue moon':'Gold moon')+'. '+$('reading').textContent);
  }
  function turn(amount) {
    const i=state.active,g=state.stage==='geometry';
    if(g) {
      const next=mod(state.rings[i]+amount,12);
      if(next===state.rings[i]) return;
      if(!state.firstTurn) state.firstTurn=[i,Math.sign(amount)];
      state.rings[i]=next;
      if(lightCount()===3) {setScene('geometryResult');return;}
    } else {
      const next=Math.max(0,Math.min(8,state.moons[i]+amount));
      if(next===state.moons[i]) return;
      if(state.firstMoon===null) state.firstMoon=i;
      state.moons[i]=next;
      if(state.moons.every((v,j)=>v===state.goal[j])) {setScene('shadowResult');return;}
    }
    remember();refresh();
    const aligned=g?i<lightCount():state.moons[i]===state.goal[i];
    chime(aligned?[392,587.33]:[g?183.5+i*30:220+i*70],.13);
    status($('reading').textContent+(state.hint?'. '+feedback():''));
  }
  function tapStone(i) {
    cancelPulse();
    if(state.route[3-state.answer.length]===i) {
      state.answer.push(i);chime([261.63*2**(state.answer.length/5)],.38);
      if(state.answer.length===4) {setScene('timeResult');return;}
      remember();state.message=state.answer.length+' of 4 returned. Continue toward the oldest sign.';
    } else {
      chime([134.6],.2);
      state.message=state.answer.includes(i)?'That stone has already answered.':'Try the rightmost sign without a check mark.';
    }
    refresh();status(state.message+(state.hint?' '+feedback():''));
  }
  function joinStar(i) {
    if(state.memory.includes(i)) {
      if(state.memory.at(-1)===i) state.memory.pop();
      else {status('That star is already joined. Try another star.');return;}
    } else {
      state.memory.push(i);chime([220*2**([0,2,4,7,9,12,16][i]/12)],.44);
    }
    refresh();status($('starCount').textContent+(state.memory.length>=3?'. You can leave this sky now.':''));
  }
  function cancelPulse(){
    clearTimeout(timer);timer=0;beat=-1;state.pulse=-1;
  }
  function advancePulse() {
    if(paused()||state.stage!=='time'||beat===-1) return;
    if(beat>=4) {cancelPulse();refresh();return;}
    state.pulse=state.route[beat++];
    chime([261.63*2**((4-beat)/5)],.32);refresh();
    timer=window.setTimeout(advancePulse,670);
  }
  function playPulse() {
    cancelPulse();beat=0;advancePulse();
    status('Oldest to newest. '+state.route.map(v=>names[state.stones[v]]).join(', ')+'.');
  }
  // The audio context can only be created by an explicit press of Sound.
  function chime(notes,length=.52) {
    if(!sound||!audio||audio.state!=='running'||paused()) return;
    notes.forEach((f,i)=>{
      const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.088;
      tone.type='sine';tone.frequency.value=f;
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.046,t+.016);
      gain.gain.exponentialRampToValueAtTime(.0001,t+length);
      tone.connect(gain);gain.connect(audio.destination);tone.start(t);tone.stop(t+length+.02);
    });
  }
  $('sound').addEventListener('click',async()=>{
    try {
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      sound=!sound;
      if(sound&&!paused()) {await audio.resume();chime([329.63,493.88]);}
      else await audio.suspend();
      $('sound').setAttribute('aria-pressed',sound);
      $('sound').title=$('sound').querySelector('span').textContent=sound?'Sound on':'Sound off';
      $('speaker').setAttribute('d',sound?'M16 9Q19 12 16 15M19 6Q25 12 19 18':'M16 10L21 15M21 10L16 15');
    } catch {
      sound=false;$('sound').disabled=true;$('sound').title='Audio unavailable';
      status('Audio is unavailable. All clues are also visual.');
    }
  });
  function pauseChanged(){
    drag=null;clearTimeout(timer);timer=0;clearTimeout(projector);clearTimeout(blinkTimer);
    if(paused()) {
      if(audio&&sound) audio.suspend().catch(()=>{});
      return;
    }
    if(audio&&sound) audio.resume().catch(()=>{});
    if(beat>=0) timer=window.setTimeout(advancePulse,670);
    scheduleFilm();animateBlink();paint();
  }
  document.addEventListener('visibilitychange',pauseChanged);
  function openBook(restart) {
    const logged=Array.from({length:state.notes},(_,i)=>'<h3>'+evidence[i][0]+'</h3><p>'+noteText(i)+'</p>').join('');
    book.innerHTML='<button data-close class="close" aria-label="Close">×</button>'+tag('Meridian Survey')+
      '<h2 id="bookTitle">'+(restart?'Restart survey?':'Field guide')+'</h2>'+
      (restart?'<p>This clears your mark, findings and any constellation from this visit.</p><button class="cta" id="confirm">Restart survey'+arrow+'</button> <button class="plain" data-close>Keep playing</button>':
      '<p>Find out who built the Lacuna. Each instrument reveals one clue. You can experiment freely and ask for hints. There’s no timer.</p>'+
      '<h3>Controls</h3><p>Drag a ring or moon, or select it by number and use the left and right arrows. Tap stones and stars, or press their numbers. Use Tab and Enter for all buttons. Press ? for this guide and Escape to close it.</p>'+
      '<h3>Field mark &nbsp;·&nbsp; '+names[state.seal]+'</h3><p>Your choices stay in this tab until you restart or reload.</p>'+
      (logged||'<p>Your findings will appear here.</p>')+
      '<button class="cta" data-close>Return to survey'+arrow+'</button>');
    book.showModal();pauseChanged();
  }
  $('guide').addEventListener('click',()=>openBook(false));
  $('restart').addEventListener('click',()=>openBook(true));
  book.addEventListener('click',e=>{
    if(e.target.closest('#confirm')) {book.close();setScene('intro');}
    else if(e.target.closest('[data-close]')) book.close();
  });
  book.addEventListener('close',pauseChanged);
  function seal(i){
    state.seal=i;state.signed=true;paint();
    panel.querySelectorAll('[data-seal]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    chime([329.63*2**(i/4)],.28);status(names[i]+' field mark selected.');
  }
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||paused()||b.disabled) return;
    const d=b.dataset;
    if(d.next) setScene(d.next);
    else if('seal' in d) seal(+d.seal);
    else if('tool' in d) select(+d.tool);
    else if('turn' in d) turn(+d.turn);
    else if('profile' in d) {
      if(+d.profile===2) {setScene('encounter');return;}
      b.classList.add('wrong');
      const text=+d.profile===0?'The channels turn light away. A solar colony would collect it.':'Every eye skipped the same beat. The Choir would have many rhythms.';
      $('result').textContent=text;status(text);chime([130.81],.22);
    } else if(b.id==='hint') {
      state.hint=!state.hint;controls();if(state.hint) status(feedback());
    } else if(b.id==='replay') playPulse();
    else if(b.id==='play') {
      state.playing=!state.playing;
      seek(state.frame===state.film.length-1?0:state.frame);
    }
    else if(b.id==='undo') joinStar(state.memory.at(-1));
    else if(b.id==='redraw') {state.memory=[];setScene('gift');}
  });
  targets.addEventListener('click',e=>{
    if(paused()) return;
    const b=e.target.closest('button');
    if(!b) return;
    const i=Number(b.id.slice(-1));
    if(state.stage==='time') tapStone(i);
    else if(state.stage==='gift') joinStar(i);
    else if(state.stage==='shadow') select(i);
  });
  sky.addEventListener('pointerdown',e=>{
    if(paused()||e.button!==0||!e.isPrimary||drag) return;
    const p=RelicArt.local(e);
    if(state.stage==='geometry') {
      const r=Math.hypot(p.x,p.y);
      if(r<91||r>440) return;
      const i=r<209?0:r<318?1:2;
      select(i);
      drag={id:e.pointerId,angle:Math.atan2(p.y,p.x),delta:0};
    } else if(state.stage==='shadow') {
      const {moons}=RelicArt.moonLayout(state);
      const i=e.target.matches('.grab')?Number(e.target.id.slice(-1)):
        moons.findIndex(m=>Math.abs(p.y-m.y)<58&&p.x>m.x0-23&&p.x<m.x0+263);
      if(i<0) return;
      select(i);
      const m=moons[i];
      const offset=Math.abs(p.x-m.x)<51?p.x-m.x:0;
      drag={id:e.pointerId,x0:m.x0+offset};
      if(!offset) turn(Math.round((p.x-m.x0)/30)-state.moons[i]);
    }
    if(drag) {sky.setPointerCapture(e.pointerId);e.preventDefault();}
  });
  sky.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||paused()) return;
    const p=RelicArt.local(e);
    if(state.stage==='geometry') {
      const next=Math.atan2(p.y,p.x);
      drag.delta+=mod(next-drag.angle+Math.PI,Math.PI*2)-Math.PI;
      drag.angle=next;
      const amount=Math.round(drag.delta/step);
      if(amount) {drag.delta-=amount*step;turn(amount);}
    } else if(state.stage==='shadow') {
      const amount=Math.round((p.x-drag.x0)/30)-state.moons[state.active];
      if(amount) turn(amount);
    }
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']) sky.addEventListener(name,e=>{
    if(drag?.id===e.pointerId) drag=null;
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||document.hidden) return;
    if(e.key==='?'&&!e.repeat) {e.preventDefault();if(book.open) book.close();else openBook(false);return;}
    if(paused()||drag) return;
    const key=e.key,stage=state.stage;
    const n=Number(key)-1;
    if((stage==='geometry'||stage==='shadow')&&(key==='ArrowLeft'||key==='ArrowRight')) {
      e.preventDefault();turn(key==='ArrowLeft'?-1:1);return;
    }
    if(stage==='memory'&&(key==='ArrowLeft'||key==='ArrowRight')) {
      e.preventDefault();state.playing=false;seek(state.frame+(key==='ArrowLeft'?-1:1));return;
    }
    if(e.repeat) return;
    if(n>=0&&n<=6) {
      if(stage==='intro'&&n<3) seal(n);
      else if(stage==='geometry'&&n<3||stage==='shadow'&&n<2) select(n);
      else if(stage==='time'&&n<5) tapStone(n);
      else if(stage==='gift') joinStar(n);
      else if(stage==='identify'&&n<3) panel.querySelectorAll('[data-profile]')[n].click();
      else return;
      e.preventDefault();
    } else if(key==='Enter'&&!e.target.closest('button')) {
      const next=panel.querySelector('button[data-next]:enabled');
      if(next) {e.preventDefault();next.click();}
    } else if(key==='Backspace'&&stage==='gift') {
      e.preventDefault();$('undo').click();
    }
  });
  const resize=()=>{
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(()=>{RelicArt.resize();paint();});
  };
  new ResizeObserver(resize).observe(sky);
  window.addEventListener('resize',resize);
  setScene('intro',true);
})();

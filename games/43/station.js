(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const records = ['Rain Keys','Rail Beat','Beacon Bells','Diner Bass','Gull Flute','Neon Arcade','Carousel','Heartbeat'];
  const textures = ['Raindrops on piano','Train wheels and a whistle','Lighthouse chimes','Coffee and a walking bass','Seabirds on flute','A pocket of arcade tokens','A merry-go-round waltz','A soft double pulse'];
  const swatches = ['#7dc1ee','#ff9560','#ffdf85','#ff9585','#8fe0bc','#d09bef','#ffa5bc','#fa665e'];
  const switchAt = 8;
  const moments = [
    ['Kit','Can you put rain on the windows of a moving train? Equal parts raindrops and rails.',0,1,50,'I punched the last ticket an hour ago. For a moment I was a passenger again.'],
    ['June','Make me a lighthouse with a heart inside it. Mostly bells, with just a little pulse.',2,7,80,'Two short knocks, then a long one. Somebody out there knows what that means.'],
    ['Sol','I wash plates all night. Give me the diner and a video game, with the diner a little louder.',3,5,65,'The spoons are dancing in the sink! One more song and I’ll have this place spotless.'],
    ['Reed','A carousel by the sea, with gulls overhead. Let the birds take a little more room.',4,6,65,'I won a brass ring there once. Gave it to a girl in a yellow coat. Wish I knew where she was.'],
    ['Kit','I’m running for the last train, heart pounding. Mostly the train at first, please.',1,7,80,'Caught it by a whisker. You can have my seat next time, DJ.',[35,'Now the wheels are fading. Bring my heart up a little louder than the train.']],
    ['June','My old yellow coat still smells like the fair. Can I hear the wooden horses and the rain in equal parts?',6,0,50,'There’s a brass ring in my pocket. I’ve spent years looking for the boy who gave it to me.'],
    ['Sol','Hot coffee and a bird stealing my toast. Mostly the bird. It was a BIG bird.',4,3,80,'That thief is still sitting on the windowsill. I think he wants an encore.'],
    ['Reed','Can you put a heartbeat under the lighthouse bells? Let the pulse lead a little.',7,2,65,'Two short knocks and a long one. That was our signal for “meet me by the light.”'],
    ['Kit','There’s a lost arcade token on my train. A little more of the wheels than the game, please.',1,5,65,'DJ, have you been listening to your callers? I think you’ve got two halves of the same story.'],
    ['June + Reed','“Is that really you?” “I’m at the lighthouse!” Play the rain and the beacon, mostly rain at first.',0,2,80,'“I can see the pier!” “I can see your yellow coat!”',[20,'The clouds are breaking. Now let the beacon take over. Mostly bells, please.']],
    ['June + Reed','One last song for the walk down the pier. The carousel beside the lighthouse, in perfect balance.',6,2,50,'The ferry lands. A yellow coat runs down the pier. For the first time tonight, both voices come through one phone.']
  ];
  // Side B keeps the story but changes the set, including the two live fades.
  const secondSet = {
    0:['I’m riding the midnight express with a pocket full of arcade tokens. Give both the same space.',1,5,50],
    1:['A little more of the lighthouse bell than the rain on my yellow hood, please.',2,0,65],
    2:['Can my diner float out to sea? Mostly warm bass with a distant gull.',3,4,80],
    3:['The wooden horses used to spin beside the arcade. Mix them half and half.',6,5,50],
    4:['I hear the train over the rain. Mostly the wheels for now.',1,0,80,[20,'We’re pulling out. Leave me mostly the rain on the glass.']],
    5:['I hear the fair when I put on my yellow coat. Mostly the carousel, with a heart beating underneath.',6,7,80],
    6:['A gull just took my last arcade token. Make the game a little louder than his wings.',5,4,65],
    7:['An old café by the lighthouse. A little more bell than bass.',2,3,65],
    8:['At the station café I can hear the train over the counter. Equal parts clatter and coffee.',1,3,50],
    9:['“Is that you?” “I’m by the beacon!” My heart is racing on the ferry. Mostly heartbeat, with a few bells.',7,2,80,[35,'I see the lighthouse now. Make the bells a little louder than my heart.']],
    10:['One last waltz. Play our merry-go-round with a heartbeat underneath. Let them share the song equally.',6,7,50]
  };
  const callers = ['Kit','June','Sol','Reed'];
  const recollections = [
    'I punched the last ticket an hour ago.',
    'My yellow coat still has a brass ring in the pocket.',
    'That thief is still sitting on the windowsill.',
    'I gave a brass ring to a girl in a yellow coat.'
  ];
  const decks = [$('a'), $('b')], FM = window.FM;
  const LOGO = ['A','B'];
  const pct = v => v + '%';
  const two = n => String(n).padStart(2,'0');
  const timestamp = i => two(Math.floor(i/3)) + ':' + two(i%3*20);
  let number = 0, sideB = false, armed = 0, mix = 50, recordsOnDeck = [null,null];
  let reply = false, coda = false, muted = false, awake = false, retakes = 0, assisted = false;
  let queue = [], history = [], tries = 0, opening, messageType = '';
  function current() {
    const [person,request,x,y,weight,response,change] = moments[number];
    const [wish,first,second,amount,bridge] = (sideB && secondSet[number]) || [request,x,y,weight,change];
    return {person,request:wish,wish:coda ? bridge[1] : wish,first,second,weight:coda ? bridge[0] : amount,response,bridge};
  }
  const done = () => number === moments.length-1 && reply;
  const guide = (msg,tone='') => {
    $('guide').textContent = msg;
    $('guide').dataset.tone = messageType = tone;
  };
  let hasGesture = false;
  function wake() {
    hasGesture = true;
    if (muted || document.hidden) return;
    if (!awake) { FM.start(); FM.mute(false); awake = true; }
  }
  function cue(kind) { wake(); if (!muted) FM.cue(kind); }
  function setSound() {
    muted = !muted;
    if (muted) { FM.stop(); awake = false; }
    else {
      wake();
      if (!$('tape').open) { syncSound(); FM.cue('load'); }
    }
    $('sound').setAttribute('aria-pressed',String(muted));
    $('sound').setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound');
    $('waves').setAttribute('d', muted ? 'M17 9L23 15M23 9L17 15' : 'M17 8Q21 12 17 16M20 5Q27 12 20 19');
    $('soundLabel').textContent = muted ? 'Sound off' : 'Sound on';
    $('listen').textContent = muted ? 'View mixtape' : '▶ Mixtape';
    $('tapeSound').textContent = muted ? 'Sound off' : 'Sound on';
    $('tapeSound').setAttribute('aria-pressed',String(muted));
  }
  function syncSound() {
    if (muted || document.hidden) return;
    const [a,b] = recordsOnDeck;
    FM.set(a,b,a===null ? 100 : b===null ? 0 : mix);
  }
  function stopAudio() { FM.stop(); awake = false; }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stopAudio();
    else if (!muted && hasGesture && !$('tape').open) { syncSound(); wake(); }
  });
  window.addEventListener('pagehide',stopAudio);
  window.addEventListener('pageshow',()=>{
    if (hasGesture && !muted && !$('tape').open) { syncSound(); wake(); }
  });
  function paintBlend() {
    $('left').textContent = 'A '+pct(100-mix);
    $('right').textContent = pct(mix)+' B';
    $('fade').value = mix;
    $('fade').setAttribute('aria-valuetext','Deck A '+pct(100-mix)+', deck B '+pct(mix));
    syncSound();
    paintScope();
  }
  function drawDecks() {
    decks.forEach((el,i) => {
      const id = recordsOnDeck[i], empty = id === null;
      const title = empty ? 'Choose a record' : records[id];
      el.classList.toggle('armed',armed===i && !reply && !coda);
      el.disabled = reply || coda;
      el.setAttribute('aria-pressed',String(armed===i && !el.disabled));
      el.setAttribute('aria-label','Deck '+LOGO[i]+', '+title+'. Select to change record.');
      if (el.dataset.disc === String(id)) return;
      el.dataset.disc = String(id);
      el.innerHTML = '<div class="vinyl '+(empty ? '' : 'spin')+'"><div>'+(empty ? LOGO[i] : sleeve(id))+'</div></div>'+
        '<span class="arm" aria-hidden="true"></span><strong><b>'+LOGO[i]+'</b> '+title+'</strong>';
    });
    [...$('crate').children].forEach((el,i)=>{
      const pos = recordsOnDeck.indexOf(i);
      el.disabled = reply || coda;
      el.dataset.position = LOGO[pos] || '';
      el.setAttribute('aria-pressed',String(pos !== -1));
      el.setAttribute('aria-label',records[i]+'. '+textures[i]+(pos<0 ? '' : '. On deck '+LOGO[pos]));
    });
  }
  function draw() {
    const {person,wish,response} = current();
    $('clock').textContent = done() ? '04:00' : timestamp(number);
    $('count').textContent = (sideB ? 'B · ' : 'Call ')+two(number+1)+' / '+moments.length;
    $('caller').textContent = person;
    $('portrait').innerHTML = callerArt(person,reply);
    $('wish').textContent = '“'+(reply ? response : wish)+'”';
    $('air').textContent = done() ? 'Play side '+(sideB?'A':'B')+' ↻' : reply ?
      (number === switchAt ? 'Patch lines →' : 'Next caller →') : (coda ? 'Send fade' : 'Broadcast');
    $('hint').disabled = $('fade').disabled = reply;
    $('hint').hidden = done();
    $('listen').hidden = !done();
    $('listen').textContent = muted ? 'View mixtape' : '▶ Mixtape';
    $('studio').className = done() ? 'won' : reply ? 'accepted' : coda ? 'coda' : '';
    [...$('progress').children].forEach((el,i)=>el.className = i<number || (i===number && reply) ? 'lit' : i===number ? 'live' : '');
    drawDecks();
    paintBlend();
  }
  function needLevel() {
    const w = current().weight;
    if (w===50) return mix===50 ? 'Equal blend set. Press Broadcast to send your mix.' : 'Center the slider for equal parts. Aim for 50% each.';
    return 'Slide toward the louder sound. '+(w===80 ? 'Mostly = 80%.' : 'A little more = 65%.');
  }
  function updatePrompt() {
    if (messageType === 'hint' && assisted) { hint(); return; }
    if (recordsOnDeck.includes(null)) guide('Now choose the other sound for deck '+LOGO[armed]+'.');
    else guide(needLevel());
  }
  function selectDeck(i) {
    if (reply || coda) return;
    wake(); armed = i;
    drawDecks();
    if (assisted && messageType==='hint') hint();
    else guide('Select a new sleeve for deck '+LOGO[armed]+'.');
  }
  function pick(id, slot=armed) {
    if (reply || coda) return;
    if (recordsOnDeck.includes(id)) { selectDeck(recordsOnDeck.indexOf(id)); return; }
    recordsOnDeck[slot] = id;
    armed = recordsOnDeck.includes(null) ? recordsOnDeck.indexOf(null) : 1-slot;
    cue('load'); drawDecks(); paintBlend();
    updatePrompt();
  }
  function move(value) {
    if (reply) return;
    wake(); mix = Math.max(0, Math.min(100, Math.round(value/5)*5));
    paintBlend();
    if (!recordsOnDeck.includes(null) && messageType !== 'hint') {
      guide(coda ? 'Keep these records. Send the new blend when it feels right.' : needLevel());
    }
  }
  function hint() {
    if (reply) return;
    assisted = true;
    const {first,second,weight} = current();
    const solution = [[first,weight],[second,100-weight]];
    if (recordsOnDeck[0]===second || recordsOnDeck[1]===first) solution.reverse();
    guide(solution.map(([id,v])=>records[id]+' '+pct(v)).join('  +  ')+'. Either deck order works.','hint');
  }
  function begin(i) {
    number = i; recordsOnDeck = [null,null]; armed = 0; mix = 50;
    tries = 0; opening = undefined; assisted = reply = coda = false;
    draw(); cue('ring');
    guide(number === 0 ? 'Choose a sleeve below for A, then a second for B.' :
      number === switchAt+1 ? 'Lines connected! Both callers can hear you now.' : 'Choose two sleeves below to answer the call.');
  }
  function miss(reason) {
    retakes++; tries++; cue('miss');
    guide(reason+(tries>1 ? ' Try Hint for the recipe.' : ''),'miss');
    const desk = document.querySelector('.console');
    desk.classList.remove('retry'); void desk.offsetWidth; desk.classList.add('retry');
  }
  function broadcast() {
    if (reply) {
      if (done()) { sideB = !sideB; retakes = 0; history = []; begin(0); }
      else if (number === switchAt) switchboard();
      else begin(number+1);
      return;
    }
    const {first,second,weight,bridge,person,request,response} = current();
    if (recordsOnDeck.includes(null)) { guide('Choose a different record for each deck first.','hint'); return; }
    const fits = recordsOnDeck.map(id=>id===first || id===second);
    if (!fits.every(Boolean)) {
      armed = fits[0] ? 1 : 0; drawDecks();
      const keep = records[recordsOnDeck[1-armed]];
      miss(fits.includes(true) ? 'Keep '+keep+'. Replace deck '+LOGO[armed]+'.' : 'Neither sound fits yet. Try a new pair.');
      return;
    }
    const amount = recordsOnDeck[0]===first ? 100-mix : mix;
    if (Math.abs(amount-weight)>5) {
      miss('Right records! Slide toward '+records[amount<weight?first:second]+'.'); return;
    }
    if (bridge && !coda) {
      opening = amount; coda = true; cue('air'); draw();
      guide('Live fade · Keep both records and slide to the new blend.','good'); return;
    }
    history.push({person,request,response,bridge,tries,assisted,first,second,amount,opening});
    reply = true;
    cue(done()?'win':'air'); draw();
    guide(done() ? 'Shift complete · Two callers reunited · '+history.filter(h=>!h.tries&&!h.assisted).length+'/'+moments.length+' unaided first takes · '+retakes+(retakes===1?' retake':' retakes') :
      number===switchAt ? 'Two callers share a memory. Open the switchboard to connect them.' :
      tries || assisted ? 'Signal received · Your song is on the air.' : 'First take! Your mix is on the air.','good');
  }
  function switchboard() {
    queue = []; $('phones').replaceChildren(); $('connection').textContent = 'Select two lines.';
    $('connect').disabled = true;
    callers.forEach((name,i)=>{
      const btn = document.createElement('button');
      btn.innerHTML = '<span class="portrait">'+callerArt(name)+'</span><span><b>'+name+'</b> “'+recollections[i]+'”</span>';
      btn.setAttribute('aria-pressed','false');
      btn.onclick = () => {
        cue('load');
        if (queue.includes(name)) queue = queue.filter(n=>n!==name);
        else queue = [...queue.slice(-1),name];
        [...$('phones').children].forEach((el,k)=>el.setAttribute('aria-pressed',String(queue.includes(callers[k]))));
        $('connect').disabled = queue.length!==2;
        $('connection').textContent = queue.length ? queue.join(' + ')+(queue.length===1 ? ' + …' : ' · ready') : 'Select two lines.';
      };
      $('phones').append(btn);
    });
    $('patch').showModal();
  }
  $('connect').onclick = () => {
    if (queue.includes('June') && queue.includes('Reed')) { $('patch').close(); begin(number+1); }
    else { cue('miss'); $('connection').textContent = 'Different stories. Who remembers a ring?'; }
  };
  $('logButton').onclick = () => {
    $('logTitle').textContent = done() ? 'Two voices, one phone' : 'Call log';
    const log = $('logBody');
    log.replaceChildren();
    if (!history.length) log.textContent = 'Your broadcast mixes and callers’ replies will appear here.';
    history.forEach(({person,request,response,bridge,first,second,amount,tries,assisted},i)=>{
      const entry = document.createElement('article');
      entry.innerHTML = '<small>'+timestamp(i)+' / '+person+'</small><p>“'+request+'”</p>'+
        (bridge ? '<p>“'+bridge[1]+'”</p>' : '')+
        '<b>'+records[first]+' '+pct(amount)+' + '+records[second]+' '+pct(100-amount)+'</b>'+
        '<p>“'+response+'”</p><small>'+(tries ? tries+' retake'+(tries===1?'':'s') : 'First take')+(assisted?' · Hint used':'')+'</small>';
      log.prepend(entry);
    });
    $('log').showModal(); log.scrollTop=0;
  };
  $('listen').onclick = () => {
    if (!done()) return;
    playTape(history,records,sideB?'B':'A',(a,b,value)=>{
      if (!muted) {
        if (a !== null) wake();
        FM.set(a,b,value);
      }
    },()=>{ wake(); syncSound(); });
  };
  $('hint').onclick = hint;
  $('help').onclick = ()=>$('manual').showModal();
  $('sound').onclick = $('tapeSound').onclick = setSound;
  $('air').onclick = broadcast;
  $('fade').oninput = e=>move(+e.target.value);
  decks.forEach((el,i)=>{
    el.onclick = ()=>selectDeck(i);
    el.ondragover = e=>{ if (!reply&&!coda) { e.preventDefault(); el.classList.add('over'); } };
    el.ondragleave = ()=>el.classList.remove('over');
    el.ondrop = e=>{
      e.preventDefault(); el.classList.remove('over');
      const data = e.dataTransfer.getData('application/x-night-shift');
      if (/^[0-7]$/.test(data)) pick(+data,i);
    };
  });
  records.forEach((s,i)=>{
    const el = document.createElement('button');
    el.innerHTML = '<span class="art">'+sleeve(i)+'</span><span>'+s+'</span>';
    el.title = (i+1)+' · '+textures[i]; el.draggable = true;
    el.setAttribute('aria-keyshortcuts',String(i+1));
    el.ondragstart = e=>{ if (reply||coda) { e.preventDefault(); return; } e.dataTransfer.setData('application/x-night-shift',String(i)); };
    el.ondragend = ()=>decks.forEach(d=>d.classList.remove('over'));
    el.onclick = ()=>pick(i);
    $('crate').append(el);
  });
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (document.querySelector('dialog[open]')) {
      if ($('tape').open && k==='m' && !e.repeat) { setSound(); e.preventDefault(); }
      return;
    }
    if (e.repeat && !k.startsWith('arrow')) return;
    if (/^[1-8]$/.test(k)) {
      pick(+k-1);
      if (!reply) $('fade').focus({preventScroll:true});
    }
    else if (k==='a' || k==='b') selectDeck(k==='a'?0:1);
    else if (k==='m') setSound();
    else if (k==='arrowleft' || k==='arrowright') {
      move(mix+(k==='arrowleft'?-5:5));
      if (!reply) $('fade').focus({preventScroll:true});
    }
    else if (k==='enter' && !e.target.closest('button')) broadcast();
    else return;
    e.preventDefault();
  });
  moments.forEach(()=>$('progress').append(document.createElement('i')));
  const bars = Array.from({length:44},()=>{ const el=document.createElement('i'); $('scope').append(el); return el; });
  const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
  function paintScope() {
    const phase = quiet.matches ? 0 : performance.now()*Math.PI*2*94/60000;
    const [a,b] = recordsOnDeck;
    // Every record has its own moving trace, even with sound disabled.
    bars.forEach((bar,i)=>{
      const deck = i<22 ? 0 : 1, song = recordsOnDeck[deck];
      const strength = a===null||b===null ? 1 : Math.sqrt((deck ? mix : 100-mix)/100);
      const note = (song ?? 1)+1;
      const value = Math.abs(Math.sin(i*.22*note+phase/2)*.6 + Math.cos(i*.9+phase*.5*note)*.4);
      bar.style.height = (song===null ? 11+value*14 : 9+strength*(23+68*value))+'%';
      bar.style.backgroundColor = swatches[song] || '#78ab9d';
    });
  }
  window.setInterval(()=>{ if (!document.hidden&&!quiet.matches&&recordsOnDeck.some(d=>d!==null)) paintScope(); },90);
  draw();
  guide('Choose a sleeve below for A, then a second for B.');
})();

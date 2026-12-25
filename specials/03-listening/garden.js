(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const seeds = [
    {name:'Fern', color:'#9ce7a4', shape:'M5 22C15 16 17 10 18 6c1-5-7-5-7 0 0 3 4 3 4 0M10 17Q4 17 4 11q6 0 6 6ZM14 13Q21 13 21 9q-5 0-7 4ZM10 18q6 4 10-1-6-2-10 1Z'},
    {name:'Bell', color:'#ffd479', shape:'M6 22q1-19 8-19 4 0 4 5m-6 7q2-9 6-7 4 2 3 10-5-4-9-3Zm4 1-1 3M7 17Q2 15 3 9q5 1 4 8Z'},
    {name:'Coral', color:'#ff9879', shape:'M12 22v-8M12 17q-6 1-8-4 6 0 8 4Zm0-3Q6 13 4 5q5-1 7 3L13 2l3 6 5-3q-1 9-9 9Zm0 5 6-5'},
    {name:'Iris', color:'#c1a8ff', shape:'M12 22V10M12 14Q8 9 12 2q4 7 0 12Zm0 0Q5 14 3 7q6 0 9 7Zm0 0q7 0 9-7-6 0-9 7ZM4 16q6 0 8 5m7-5-7 5'},
    {name:'Spade', color:'#bdd0c9', shape:'M14 4q2-2 4-2l4 4q0 2-2 4l-6-6Zm3 3-7 7M3 21q0-6 3-9l2-2 6 6-2 2q-3 3-9 3Z'}
  ];
  const guests = [
    {name:'Morrow', mood:'Homesick', band:18, color:'#ffd69a', gift:'Glass fern', intro:'Something is playing your song from the far end.'},
    {name:'Pip', mood:'Playful', band:51, color:'#ff9984', gift:'Chorus bells', intro:'A bright little voice is trying to fit between your notes.'},
    {name:'Vela', mood:'Curious', band:84, color:'#bfa2ff', gift:'Star iris', intro:'A patient stranger is counting the steps in your song.'}
  ];
  const key = 'afterhours.listening.garden.v1';
  const labelSeed = n => n < 0 ? 'Rest' : seeds[n].name;
  const valid = row => Array.isArray(row) && row.length === 8 && row.every(n => Number.isInteger(n) && n >= -1 && n <= 3);
  const emptyMemory = () => ({visits:0, last:null, song:null, duet:null});
  const state = {bed:[0,-1,1,2,-1,3,-1,1], freq:18, notes:guests.map(emptyMemory)};
  let canSave = true;
  try {
    const save = JSON.parse(localStorage.getItem(key));
    if (save && valid(save.bed)) {
      state.bed = save.bed;
      if (Number.isInteger(save.freq)) state.freq = clamp(save.freq,0,100);
      state.notes.forEach((note,i) => {
        const old = save.notes?.[i];
        if (!old || !Number.isSafeInteger(old.visits) || old.visits < 1) return;
        note.visits = old.visits;
        if (valid(old.last) && old.last.some(n=>n>=0)) note.last = old.last;
        if (valid(old.song) && old.song.some(n=>n>=0) && speak(i,old.song).win) {
          note.song = old.song;
          if (valid(old.duet?.reply) && Number.isInteger(old.duet.freq) && Math.abs(old.duet.freq-guests[i].band)<=4) {
            note.duet = {reply:old.duet.reply,freq:old.duet.freq,echo:old.duet.echo===true};
          }
        }
      });
    }
  } catch { canSave = false; }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { canSave = false; }
  }
  const collected = () => state.notes.filter(n => n.song).length;
  const station = () => guests.findIndex(g => Math.abs(g.band-state.freq) <= 4);
  const mhz = n => (80+n*.2).toFixed(1);
  let seed = 2, sound = null, muted = false, begun = false;
  let playing = null, archive = null, lastBeat = -1, resonant = false;
  let pulses = Array(8).fill(-10), planted = Array(8).fill(-10), replyPulse = -10;
  let displayRow = state.bed, displayReply = Array(8).fill(-1);
  function show(tag,title,body,color) {
    $('source').textContent = tag;
    $('headline').textContent = title;
    $('subtitle').textContent = body;
    $('lamp').style.color = color || 'var(--leaf)';
    $('caption').textContent = [tag,title,body].join('. ');
  }
  const buttons = [];
  const score = [];
  const channels = [];
  const history=[];
  function rememberBed() {
    history.push(state.bed.slice());
    if (history.length>64) history.shift();
  }
  function replaceBed(row,remember=true) {
    if (playing) return;
    if (remember) rememberBed();
    const now=performance.now()/1000;
    row.forEach((value,i)=>{
      if (value!==state.bed[i]) planted[i]=pulses[i]=now;
    });
    state.bed=row.slice();
    displayRow=state.bed;
    tune(state.freq);
  }
  $('undo').onclick=()=>{ if (history.length && !playing) replaceBed(history.pop(),false); };
  function choose(i) {
    seed = i;
    [...$('choices').children].forEach((el,k) => el.setAttribute('aria-pressed', k === seed));
    $('seedHelp').textContent = seed === 4 ? 'Tap to dig up' : 'Tap a ring to plant';
  }
  seeds.forEach((s,i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.setProperty('--tone',s.color);
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+s.shape+'"/></svg>'+s.name;
    b.title = s.name+' ('+'QWERX'[i]+')';
    b.onclick = () => { choose(i); awaken(); if (i<4) tone(i,0,'touch'); };
    $('choices').append(b);
  });
  for (let i=0;i<8;i++) {
    const plot=document.createElement('button');
    plot.type='button';
    plot.className='plot';
    plot.innerHTML='<span>'+(i+1)+'</span>';
    plot.onclick = () => plant(i);
    buttons.push(plot);
    $('plots').append(plot);
  }
  for (let i=0;i<16;i++) {
    const cell = document.createElement('div');
    cell.className='beat';
    cell.setAttribute('role','img');
    cell.append(document.createElement('i'));
    $('tracks').append(cell);
    score.push(cell);
  }
  for (let i=0;i<=100;i+=2) {
    const tick=document.createElement('i');
    const d=Math.min(...guests.map(g=>Math.abs(g.band-i)));
    tick.style.setProperty('--height', (d<6 ? 34-4*d : 4+(Math.sin(i*3)+1)*4+(i%10===0?5:0))+'px');
    if (d<3) tick.className='peak';
    $('ticks').append(tick);
  }
  guests.forEach((g,i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = mhz(g.band);
    b.title = 'Tune to '+mhz(g.band)+' MHz';
    b.onclick = () => { scan(g.band,true); };
    channels.push(b);
    $('bands').append(b);
  });
  function renderScore() {
    const rows=playing?.ensemble ? playing.voices.flat() : [...displayRow,...displayReply];
    rows.forEach((n,i) => {
      const cell=score[i];
      cell.firstChild.style.display = n < 0 ? 'none' : 'block';
      cell.style.setProperty('--tone',n < 0 ? 'transparent':seeds[n].color);
      cell.style.setProperty('--pitch',(n+1)*22+'%');
      cell.title=(playing?.ensemble?guests[Math.floor(i/8)].name:i<8?'Call':'Reply')+' '+(i%8+1)+' · '+labelSeed(n);
      cell.setAttribute('aria-label',cell.title);
    });
  }
  function refresh() {
    buttons.forEach((b,i) => {
      const n = playing&&!playing.ensemble?playing.row[i]:state.bed[i];
      b.style.setProperty('--tone',n<0?'transparent':seeds[n].color);
      b.classList.toggle('empty',n<0);
      b.setAttribute('aria-label','Beat '+(i+1)+', '+labelSeed(n));
      b.title='Beat '+(i+1)+' · '+labelSeed(n);
      b.disabled = !!playing;
    });
    $('found').textContent=collected()+'/3';
    $('book').classList.toggle('complete',collected()===3);
    $('book').setAttribute('aria-label','Field book, '+collected()+' of 3 gifts found');
    const j=station();
    resonant=j>=0 && state.notes[j].visits>0 && speak(j,state.bed).win;
    $('frequency').value=state.freq;
    $('frequency').disabled=!!playing;
    $('frequency').setAttribute('aria-valuetext',mhz(state.freq)+' megahertz, '+(j<0?'static':'locked'));
    $('freq').textContent=mhz(state.freq)+' MHz';
    channels.forEach((b,i) => {
      b.setAttribute('aria-pressed',j===i);
      b.disabled=!!playing;
      b.textContent=(state.notes[i].song?'✦ ':'')+mhz(guests[i].band);
    });
    $('listen').disabled=!!playing || !archive;
    $('clear').disabled=!!playing;
    $('undo').disabled=!!playing || !history.length;
    $('call').disabled=!playing && state.bed.every(n=>n<0);
    $('action').textContent=playing?'Stop':j<0?'Find signal':'Send call';
    const tempo=j<0?0:Math.round(60000 / beatLength(j));
    $('meter').textContent=playing?'Sending…':j<0?'Between signals':state.bed.every(n=>n<0)?'Plant a seed first':'8 beats · '+tempo+' bpm';
    renderScore();
  }
  function tune(n,initial=false) {
    if (playing) return;
    state.freq=n;
    const j=station();
    const g=guests[j], memory=state.notes[j];
    if (j<0) show('Drifting','Between stations','Move the pointer onto a tall spike or tap a frequency below.','#f1b293');
    else if (memory.visits) show(g.mood+' · '+mhz(n)+' MHz',g.name,memory.song?'Your old friend remembers the song. Try a new variation.':g.intro,g.color);
    else if (!initial || collected() || n!==guests[0].band) show('Signal locked · '+mhz(n)+' MHz','Someone is listening','Send your garden’s eight beats and watch for a reply.',g.color);
    if (j>=0 && state.bed.every(n=>n<0)) show('Fresh soil','A quiet garden','Choose a seed and plant it in an empty ring.');
    refresh();
    if (!initial) save();
  }
  function plant(i) {
    if (playing) return;
    awaken();
    const n=seed===4?-1:seed;
    if (state.bed[i]!==n) rememberBed();
    state.bed[i]=n;
    planted[i]=pulses[i]=performance.now()/1000;
    if (n>=0) tone(n,i,'touch');
    displayRow=state.bed;
    const g=station();
    if (state.bed.every(n=>n<0)) show('Fresh soil','A quiet garden','Choose a seed and plant it in an empty ring.');
    else if (g>=0 && state.notes[g].visits) {
      const answer=speak(g,state.bed);
      if (answer.win) show(guests[g].name+' · Listening','A familiar pattern','The antenna is glowing. Send the call to hear what happens.',guests[g].color);
      else show(guests[g].name+' · Listening',answer.title,answer.clue,guests[g].color);
    } else if (g>=0 && n>=0) show('Garden ready','A new transmission','Send your call. Watch how the stranger changes the tune.');
    refresh();
    save();
  }
  function renderSound() {
    const on = !!sound && !muted;
    $('audio').setAttribute('aria-pressed',on);
    $('audioText').textContent=on?'Sound on':begun&&!sound?'Visual only':'Sound off';
    $('audio').title=on?'Mute sound':'Enable sound';
  }
  function awaken() {
    if (muted) return;
    begun=true;
    try {
      if (!sound && window.GardenVoices) sound=window.GardenVoices();
      sound?.resume();
      sound?.mute(false);
    } catch { sound=null; }
    renderSound();
  }
  function tone(n,i,role,guest=station(),win=false) {
    if (n<0 || muted) return;
    try { sound?.play(n,i,role,Math.max(guest,0),win); }
    catch {
      // Some browsers expose AudioContext while refusing individual nodes.
      // Keep call timing and the visual score usable if that happens.
      sound=null;
      muted=true;
      renderSound();
    }
  }
  $('audio').onclick=() => {
    if (sound && !muted) { muted=true; sound.mute(true); }
    else { muted=false; awaken(); tone(seed%4,0,'touch'); }
    renderSound();
  };
  let lastScan=-1000;
  function scan(n,force=false) {
    if (playing) return;
    const before=station();
    tune(n);
    const j=station();
    if (j>=0 && (force || before!==j) && performance.now()-lastScan>160) {
      awaken();
      lastScan=performance.now();
      replyPulse=lastScan/1000;
      tone([0,2,3][j],0,'reply',j);
    }
  }
  $('frequency').oninput=e=>scan(+e.target.value);
  const nearest = () => guests.reduce((a,b)=>Math.abs(a.band-state.freq)<=Math.abs(b.band-state.freq)?a:b).band;
  function speak(g,row) {
    const memory=state.notes[g];
    const prior=memory.last;
    const planted=row.filter(n=>n>=0);
    const variety=new Set(planted).size;
    const edits=prior?row.reduce((list,n,i)=>n===prior[i]?list:[...list,i],[]):[];
    const echo=!!prior && !edits.length;
    const shift=memory.visits%3+1;
    let reply,win,clue,title;
    if (g===0) {
      // Morrow sings from the other end, including every breath.
      reply=row.slice().reverse();
      const different=[0,1,2,3].filter(i=>row[i]!==row[7-i]);
      win=!different.length && variety>=2 && planted.length>=4;
      title=win?'A way home':'The homesick mirror';
      if (different.length) {
        const i=different[0];
        clue='Morrow sings backwards. Match beats '+(i+1)+' and '+(8-i)+' so your song reads both ways.';
      } else clue='The mirror is clear. Morrow needs four blooms in at least two colors.';
      if (win) clue='The same tune, coming and going. Morrow leaves a glass fern to mark the way home.';
    } else if (g===1) {
      // Pip can share any space you leave, and listens to the nearest flower.
      reply=row.map((n,i)=>{
        if (n>=0) return -1;
        let j=(i+7)%8;
        for (let k=0;k<7 && row[j]<0;k++) j=(j+7)%8;
        return (row[j]+shift)%4;
      });
      win=row.every((n,i)=>(n<0)!==(row[(i+1)%8]<0));
      title=win?'Two halves of a dance':'Room for two';
      if (planted.length===8) {
        reply=row.map((n,i)=>i%2?(n+2)%4:-1);
        clue='No room to join in. Use the spade to clear every even beat for Pip.';
      } else clue='Pip fills your rests. Take turns for all eight beats. Plant, rest, plant, rest…';
      if (win) clue='Eight beats together, never a collision. Pip ties a tiny chorus bell to every blossom.';
    } else {
      const first=row.slice(0,4);
      const ascend=first.every((n,i)=>n===i);
      const descend=first.every((n,i)=>n===3-i);
      const scale=descend?[3,2,1,0]:[0,1,2,3];
      const next=scale.slice().reverse();
      win=(ascend||descend) && next.every((n,i)=>row[i+4]===n);
      reply=[...first,...first.slice().reverse()];
      title=win?'The other side of a star':'A question in steps';
      if (!ascend&&!descend) {
        reply.splice(4,4,...scale);
        clue='Vela shows you a staircase. Start with Fern, Bell, Coral, Iris on beats 1–4.';
      } else clue='Vela folds your staircase. Finish with '+next.map(labelSeed).join(', ')+' on beats 5–8.';
      if (win) clue='Vela climbs your staircase and finds a new sky. Star irises open across the garden.';
    }
    let recognition='';
    if (echo) recognition=[
      'Morrow knows the tune now. Listen for a second voice under your own.',
      'Pip knows when you will pause. The little bells try a new harmony.',
      'Vela remembers the steps. Now a second voice traces them from above.'
    ][g];
    else if (edits.length===1) {
      const k=edits[0];
      recognition='“You changed beat '+(k+1)+' from '+labelSeed(prior[k]).toLowerCase()+' to '+labelSeed(row[k]).toLowerCase()+'. I heard it.”';
    } else if (prior && prior.every((v,k)=>v===row[7-k])) recognition='“You turned your whole song around.”';
    else if (prior && prior.every((v,k)=>(v<0)!==(row[k]<0))) recognition='“Your notes are growing in the gaps you left last time.”';
    else if (prior && prior.every((v,k)=>v===row[(k+1)%8])) recognition='“You moved every note one beat later.”';
    else if (prior && prior.every((v,k)=>v<0?row[k]<0:row[k]===v+1)) recognition='“Same rhythm. Everything has climbed one step.”';
    return {reply,win,title,clue,recognition,echo};
  }
  function beatLength(g) {
    return [390,330,360][g]-(state.freq-guests[g].band)*11;
  }
  function start(exchange,replay=false) {
    if (playing) return;
    awaken();
    const {g,row}=exchange;
    const ms=exchange.ms || beatLength(g);
    playing={...exchange,replay,step:0,next:performance.now(),ms};
    displayRow=row;
    displayReply=Array(8).fill(-1);
    lastBeat=-1;
    $('replyName').textContent='Reply';
    show(replay?'Field recording':'On air · '+mhz(state.freq)+' MHz','The garden sings','Each spark carries a note into the night.');
    refresh();
  }
  function stop(cancel) {
    if (!playing) return;
    if (playing.ensemble) { endConcert(cancel); return; }
    const {g,row,result,replay,ms}=playing;
    const guest=guests[g],mem=state.notes[g];
    playing=null;
    lastBeat=-1;
    buttons.forEach(b=>b.classList.remove('playing'));
    score.forEach(b=>b.classList.remove('current'));
    if (cancel) {
      sound?.stop();
      displayReply=archive?archive.result.reply:Array(8).fill(-1);
      displayRow=state.bed;
      $('replyName').textContent=archive?guests[archive.g].name:'Reply';
      tune(state.freq);
      return;
    }
    const first=!mem.song && result.win;
    if (!replay) {
      archive={g,row,result,ms,frequency:state.freq};
      mem.visits++;
      mem.last=row.slice();
      if (result.win) {
        mem.song=row.slice();
        mem.duet={reply:result.reply.slice(),freq:state.freq,echo:result.echo};
      }
      save();
    }
    if (replay && !row.every((n,i)=>n===state.bed[i])) {
      show(guest.name+' · Field recording','Back in the garden','Your live plants are unchanged. The score below shows the recorded duet.',guest.color);
    } else if (!replay && first && collected()===3) {
      show('Three voices · one sky','A garden in orbit','All three gifts are rooted here. Open the field book to play their songs.',guest.color);
    } else {
      show(guest.name+' · '+(result.win?'In harmony':guest.mood),result.title,result.clue,guest.color);
    }
    $('caption').textContent+=' Reply. '+result.reply.map(labelSeed).join(', ')+'.';
    if (!replay && result.win) {
      tone(row.find(n=>n>=0),4,'gift',g,true);
      replyPulse=performance.now()/1000;
      pulses.fill(replyPulse);
    }
    refresh();
  }
  function advance(now) {
    if (!playing || now<playing.next) return;
    const {g,row,result,ms,step}=playing;
    if (step>=16) { stop(false); return; }
    const guest=guests[g];
    const answering=step>=8;
    const i=step%8;
    if (step===8) {
      $('replyName').textContent=guest.name;
      show('Incoming · '+guest.mood,guest.name,result.recognition || guest.intro,guest.color);
    }
    const note=(answering?result.reply:row)[i];
    if (answering) { displayReply[i]=note; renderScore(); }
    if (lastBeat>=0) score[lastBeat].classList.remove('current');
    buttons.forEach((b,k)=>b.classList.toggle('playing',k===i));
    score[step].classList.add('current');
    lastBeat=step;
    $('meter').textContent=(answering?'Answer':'Calling')+' · '+(i+1)+' / 8';
    if (note>=0) {
      tone(note,i,answering?'reply':'call',g,result.win);
      if (result.echo && !answering && g!==1 && i%2===0) {
        tone(g===0?note:3-note,i,'reply',g);
        replyPulse=now/1000;
      }
      pulses[i]=now/1000;
      if (answering) replyPulse=now/1000;
    }
    playing.next=Math.max(now+ms*.8,playing.next+ms+(step===7?250:0));
    playing.step++;
  }
  function send() {
    if (playing) { stop(true); return; }
    if (state.bed.every(n=>n<0)) return;
    const g=station();
    if (g<0) { scan(nearest(),true); return; }
    const row=state.bed.slice();
    start({g,row,result:speak(g,row)});
  }
  $('call').onclick=send;
  $('listen').onclick=()=>{ if (archive && !playing) { tune(archive.frequency); start(archive,true); } };
  let variation=0;
  const scoreNames=document.querySelector('.scoreNames');
  function concert() {
    if (playing || collected()!==3) return;
    awaken();
    const music=window.GardenChorus(state.notes.map(n=>n.song),variation++);
    playing={ensemble:true,music,step:0,next:performance.now(),current:[-1,-1,-1],voices:music[0].voices};
    scoreNames.firstElementChild.textContent=guests[0].name;
    $('replyName').textContent=guests[1].name;
    const third=document.createElement('span');
    third.textContent=guests[2].name;
    third.style.color=guests[2].color;
    scoreNames.append(third);
    for (let i=0;i<8;i++) {
      const cell=score[i].cloneNode(true);
      $('tracks').append(cell);
      score.push(cell);
    }
    refresh();
  }
  function advanceConcert(now) {
    if (now<playing.next) return;
    const {step,music}=playing;
    if (step>=32) { endConcert(false); return; }
    const part=Math.floor(step/8), beat=step%8;
    const movement=music[part];
    if (!beat) {
      playing.voices=movement.voices;
      show('Finale · '+(part+1)+' / 4',movement.title,movement.caption);
      renderScore();
    }
    playing.current=movement.voices.map(line=>line[beat]);
    playing.current.forEach((n,g)=>{
      if (n>=0) {
        tone(n,beat,'reply',g,true);
        replyPulse=now/1000;
        state.bed.forEach((kind,i)=>{ if (n===kind) pulses[i]=replyPulse; });
      }
    });
    score.forEach((el,k)=>el.classList.toggle('current',k%8===beat));
    $('meter').textContent='Finale · '+(step+1)+' / 32';
    playing.next=Math.max(now+movement.tempo*.8,playing.next+movement.tempo);
    playing.step++;
  }
  function endConcert(cancel) {
    playing=null;
    if (cancel) sound?.stop();
    score.splice(16).forEach(el=>el.remove());
    score.forEach(el=>el.classList.remove('current'));
    scoreNames.lastElementChild.remove();
    scoreNames.firstElementChild.textContent='Your call';
    $('replyName').textContent=archive?guests[archive.g].name:'Reply';
    displayRow=state.bed;
    displayReply=archive?archive.result.reply:Array(8).fill(-1);
    tune(state.freq);
    if (!cancel) {
      pulses.fill(performance.now()/1000);
      show('Transmission complete','They know one another','The garden is a meeting place now. Play the finale again for another arrangement.');
    }
  }
  const canvas=$('vista'),ctx=canvas.getContext('2d',{alpha:false});
  const sky=document.createElement('canvas');
  let w=1,h=1,lastFrame=-100,paintedSky=false;
  const tau=Math.PI*2;
  const plotX=i=>w*(.04+(i+.5)*.115);
  function resize() {
    const dpr=Math.min(window.devicePixelRatio || 1,2);
    w=canvas.clientWidth; h=canvas.clientHeight;
    if (!w || !h) return;
    if (paintedSky && canvas.width===Math.ceil(w*dpr) && canvas.height===Math.ceil(h*dpr)) return;
    canvas.width=sky.width=Math.ceil(w*dpr);
    canvas.height=sky.height=Math.ceil(h*dpr);
    const bg=sky.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    bg.setTransform(dpr,0,0,dpr,0,0);
    window.GardenSky(bg,w,h);
    paintedSky=true;
    lastFrame=-100;
  }
  function glow(x,y,r,color,strength) {
    ctx.save();
    ctx.globalAlpha=strength;
    const halo=ctx.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,color);
    halo.addColorStop(1,color+'00');
    ctx.fillStyle=halo;
    ctx.fillRect(x-r,y-r,2*r,2*r);
    ctx.restore();
  }
  function ring(x,y,r,ink,aspect=1,start=0,end=tau,line=1) {
    ctx.beginPath();
    ctx.ellipse(x,y,r,r*aspect,0,start,end);
    ctx.strokeStyle=ink;
    ctx.lineWidth=line;
    ctx.stroke();
  }
  // The player's exact phrases hang over the hills after first contact.
  function constellations(t) {
    ctx.save();
    const narrow=w<960;
    state.notes.forEach(({song},g)=>{
      if (!song) return;
      const ink=guests[g].color;
      const span=narrow?w*.24:Math.min(w*.135,170);
      const left=narrow?w*(.055+g*.32):w*(.465+.011*g);
      const top=narrow?h*.445:h*(.12+g*.115);
      const rise=Math.min(h*.013,span*.05);
      const points=song.map((v,k)=>[
        left+span*k/7,
        top+(1.5-v)*rise+Math.sin(k*.82+g)*rise
      ]);
      ctx.beginPath();
      points.forEach(([x,y],k)=>{ if (song[k]>=0) ctx.lineTo(x,y); });
      ctx.strokeStyle=ink+'7c';
      ctx.lineWidth=.85;
      ctx.stroke();
      points.forEach(([x,y],k)=>{
        const n=song[k];
        if (n<0) return;
        const radius=(narrow?1.45:2.05)+Math.sin(k+t*1.35)*.38;
        glow(x,y,radius*4,seeds[n].color,.55);
        ctx.fillStyle=ink;
        ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fill();
        if (k===lastBeat%8) ring(x,y,radius*2.7,'#fff9ce');
      });
    });
    ctx.restore();
  }
  function beacon(t,j) {
    if (j<0 || (!playing && !resonant)) return;
    const s=Math.min(h*.112,w*.089,78)/60;
    const x=w*.5+19*s, y=h*.57-53*s;
    const ink=guests[j].color;
    glow(x,y,17*s+6,ink,.68);
    for (let k=0;k<3;k++) {
      const p=(t*.68+k/3)%1;
      ctx.globalAlpha=.73*(1-p);
      ring(x,y,(5+43*p)*s,ink,1,-1.7,-.26,1.3);
    }
    ctx.globalAlpha=1;
  }
  function target(x,y,r,g,t,pulse,note) {
    const color=guests[g]?.color || '#8ac6bc';
    glow(x,y,r*1.72,color,.13+pulse*.17);
    ring(x,y,r*1.13,color+'63');
    ring(x,y,r*1.31,color+'32');
    ring(x,y,r*(1.28+.3*pulse),color+'70',1,t*.13,t*.13+1.4);
    for (let k=0;k<48;k++) {
      const a=k*tau/48;
      const len=k%6===0?1.26:1.19;
      ctx.beginPath();
      ctx.moveTo(x+Math.cos(a)*r*1.15,y+Math.sin(a)*r*1.15);
      ctx.lineTo(x+Math.cos(a)*r*len,y+Math.sin(a)*r*len);
      ctx.strokeStyle=color+(k%6===0?'94':'54');
      ctx.stroke();
    }
    if (g>=0) window.GardenVisitor(ctx,{x,y,r,guest:g,t,pulse,motion:!motion.matches,win:!!state.notes[g].song,seen:!!state.notes[g].visits,note});
    else {
      ctx.beginPath();
      for (let k=-40;k<=40;k++) {
        const value=Math.sin(k*457+t*8)*Math.cos(k*11+t*4);
        ctx.lineTo(x+k*r/46,y+r*.25*value);
      }
      ctx.strokeStyle='#a1ccbc';
      ctx.stroke();
    }
  }
  function paint(now) {
    if (!w || !h) return;
    const time=now/1000, still=motion.matches,t=still?0:time;
    const compact=w<670, j=station();
    const cx=w*(compact ? .819 : .754),cy=h*(compact ? .265 : .255);
    const r=Math.min(w*(compact ? .12 : .139),h*.183), ground=h*.854;
    const pulse=clamp(1-(time-replyPulse)*2,0,1);
    ctx.drawImage(sky,0,0,w,h);
    constellations(t);
    beacon(t,j);
    for (let k=0;k<54;k++) {
      const x=w*(.5+.49*Math.sin(k*349.71+t*.013));
      const y=h*(.605+.22*Math.sin(k*473+t*.16)) + Math.sin(k+t)*5;
      ctx.globalAlpha=(.5+.45*Math.sin(k*332+t*(.4+k%4*.25)))*.83;
      ctx.fillStyle=k%3?'#cffeb6':'#ffce87';
      ctx.beginPath();
      ctx.arc(x,y,.6+k%4*.32,0,tau);
      ctx.fill();
    }
    ctx.globalAlpha=1;
    const echoing=playing?.result?.echo && playing.g!==1 && lastBeat>=0 && lastBeat<8 && lastBeat%2===0;
    const echoNote=echoing?displayRow[lastBeat]:-1;
    const note=lastBeat>=8?displayReply[lastBeat-8]:echoNote<0?-1:playing.g===0?echoNote:3-echoNote;
    if (playing?.ensemble) {
      for (let i=0;i<3;i++) {
        const u=playing.current[i];
        target(cx+(i-1)*r*.77,cy+(i===1?-1:1)*r*.39,r*.49,i,t,u<0?0:pulse,u);
      }
    } else target(cx,cy,r,j,t,pulse,note);
    const bed=playing&&!playing.ensemble?playing.row:state.bed;
    const cell=w*.115;
    bed.forEach((n,i)=>{
      const x=plotX(i), y=ground+Math.cos(i*1.85)*h*.014;
      const accent=clamp(1-(time-pulses[i])*2.4,0,1);
      const size=Math.min(cell*.355,53);
      const active=lastBeat>=0 && lastBeat%8===i;
      const ink=n<0?'#b9edc3':seeds[n].color;
      const color=active && note>=0?seeds[note].color:ink;
      glow(x,y,size*1.55,color,.115+accent*.3);
      if (active || n<0) ring(x,y,size*1.17,color+'75',.35);
      ring(x,y,size,color+(active?'ff':n<0?'bf':'7e'),.35,0,tau,active?2:1.25);
      if (n<0) {
        ctx.save();
        ctx.translate(x,y);
        ctx.strokeStyle=color;
        ctx.lineWidth=1.6;
        ctx.beginPath();
        ctx.moveTo(-5,0);ctx.lineTo(5,0);ctx.moveTo(0,-5);ctx.lineTo(0,5);
        ctx.stroke();ctx.restore();
      } else {
        const height=Math.min(h*(.32+n*.035+.033*Math.sin(i*2.7)),cell*3.35);
        const grow=still?1:1-Math.pow(1-clamp((time-planted[i])/.57,0,1),3);
        const rare=!!state.notes[[0,1,1,2][n]].song;
        window.GardenBloom(ctx,{x,y,width:cell*1.09,height,kind:n,seed:i*23+n+1,t,grow,pulse:accent,color:ink,rare,motion:!still});
      }
      if (active && !playing?.ensemble && (lastBeat<8?n:note)>=0) {
        ctx.save();
        const progress=clamp((time-pulses[i])/.30,0,1);
        const p=still ? .5 : lastBeat<8?progress:1-progress;
        const top=y-h*.25;
        ctx.strokeStyle=color+'72'; ctx.setLineDash([2,5]);
        ctx.beginPath();ctx.moveTo(x,top);ctx.quadraticCurveTo(x,cy,cx,cy);ctx.stroke();
        const px=x+(cx-x)*p*p, py=cy+(top-cy)*(1-p)*(1-p);
        glow(px,py,15,color,.75);
        ctx.fillStyle='#fffee6';ctx.beginPath();ctx.arc(px,py,3,0,tau);ctx.fill();
        ctx.restore();
      }
    });
  }
  $('book').onclick=()=>{
    if (playing) stop(true);
    $('entries').replaceChildren();
    guests.forEach((g,j)=>{
      const record=state.notes[j];
      const entry=document.createElement('article');
      const heading=document.createElement('h3');
      const jump=document.createElement('button');
      const text=document.createElement('p');
      heading.textContent=record.visits?g.name+' · '+g.mood:'Unknown visitor';
      heading.style.color=g.color;
      jump.textContent='Tune '+mhz(g.band)+' ↗';
      jump.onclick=()=>{ $('journal').close(); tune(g.band); };
      text.textContent=record.song?'✦ '+g.gift+' · '+record.song.map(n=>n<0?'–':seeds[n].name).join(' · '):record.last?speak(j,record.last).clue:'No calls sent to this frequency.';
      entry.append(jump,heading,text);
      if (record.song) {
        const play=document.createElement('button');
        play.className='quiet';play.textContent='Play this duet';
        play.onclick=()=>{
          $('journal').close();
          tune(record.duet?.freq ?? g.band);
          const result=speak(j,record.song);
          if (record.duet) {
            result.reply=record.duet.reply;
            result.echo=record.duet.echo;
          }
          result.recognition='The melody that brought you the '+g.gift.toLowerCase()+'.';
          start({g:j,row:record.song,result},true);
        };
        const restore=document.createElement('button');
        restore.className='quiet';restore.textContent='Replant song';
        restore.onclick=()=>{
          $('journal').close();
          state.freq=g.band;
          replaceBed(record.song);
          show('From the field book',g.name+'’s duet','The eight beats are back in the soil. Send the call or change a note.',g.color);
        };
        entry.append(play,restore);
      }
      $('entries').append(entry);
    });
    if (collected()===3) {
      const finale=document.createElement('button');
      finale.className='concert'; finale.textContent='Play the three-voice finale';
      finale.onclick=()=>{ $('journal').close(); concert(); };
      $('entries').prepend(finale);
    }
    $('storage').textContent=canSave?'Your bed and discoveries are saved in this browser.':'Saves are unavailable. This garden lasts until you leave.';
    $('journal').showModal();
    $('journal').scrollTop=0;
  };
  $('close').onclick=()=>$('journal').close();
  $('clear').onclick=()=>{
    $('journal').close();
    replaceBed(Array(8).fill(-1));
    choose(0);
    show('Fresh soil','A quiet garden','Choose seeds and plant them in the empty rings. Your field book is safe.');
  };
  document.addEventListener('keydown',e=>{
    if ($('journal').open) return;
    if ((e.ctrlKey||e.metaKey) && !e.shiftKey && e.key.toLowerCase()==='z') {
      e.preventDefault(); $('undo').click(); return;
    }
    if (e.altKey||e.ctrlKey||e.metaKey||e.repeat) return;
    if (e.code==='Space' && e.target.tagName!=='BUTTON') { e.preventDefault(); send(); return; }
    if (e.key==='Escape' && playing) { stop(true); return; }
    const s='qwerx'.indexOf(e.key.toLowerCase());
    if (s>=0) $('choices').children[s].click();
    if (/^[1-8]$/.test(e.key)) plant(+e.key-1);
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { if (playing) stop(true); sound?.stop(); }
  });
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || $('journal').open) return;
    if (playing?.ensemble) advanceConcert(now);
    else advance(now);
    if (now-lastFrame<(motion.matches&&!playing?110:32)) return;
    lastFrame=now;
    paint(now);
  }
  choose(2); tune(state.freq,true); renderSound();
  new ResizeObserver(resize).observe(canvas);
  resize();
  requestAnimationFrame(frame);
})();

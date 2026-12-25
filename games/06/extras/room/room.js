/* Room Tone. All positions are in the same units as the illustration. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const sceneWidth=1440, sceneHeight=760;
  const room=$('stage'), view=$('view'), hotspots=$('hotspots');
  const nav=document.querySelector('nav');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const intro=$('line').textContent;
  const pieces={
    coat:{
      name:'Yellow raincoat', start:[982,478,-4,.96], size:[126,145],
      home:'hook', end:[293,389,0,.89],
      pick:'Milo’s raincoat. Nell measured how high her little brother could reach before she made a place for it.',
      memory:'Clack. Milo’s taller than Nell now. He still bends down to use the hook she put up when he was six.',
      seek:['Someone left a splash of yellow on the chair by Nell’s desk.', 'There’s a raincoat on the chair.'],
      fit:['Look near the front door, just below the radio.', 'Hang the raincoat on the low hook by the door.'],
      wrong:'Think small. Where could a six-year-old hang his coat on the way in?'
    },
    fish:{
      name:'Brass fish', start:[519,665,-12,1.08], size:[108,76],
      home:'nail', end:[1100,182,0,1.06],
      pick:'A brass fish. Its whole job is to hide a screw hole in the wallpaper.',
      memory:'Tink. The last fish left that hole. Nell had to buy a bigger one. Next time we’ll need a whale.',
      seek:['The cat was watching something on the rug before she fell asleep.', 'The brass fish is on the rug below the cat.'],
      fit:['Look for a fish-shaped patch above the tape machine.', 'Cover the screw to the left of the clock.'],
      wrong:'He needs a patch of wallpaper. He’s been covering the same little hole for years.'
    },
    spoon:{
      name:'Teaspoon', start:[1348,577,19,1.2], size:[76,119],
      home:'tea', end:[817,502,22,.81],
      pick:'Milo leaves his spoon in his tea. Nell’s the one who drinks from the blue cup.',
      memory:'Ting. They tap their cups together to say good morning. Sometimes it’s too early for words.',
      seek:['I planted something shiny. Nothing grew.', 'Look in the big blue pot at the right of the desk.'],
      fit:['Milo’s tea is in the warm-coloured cup beside the cake.', 'Put the spoon in the red cup.'],
      wrong:'I like it there too. But how will Milo stir his tea?'
    },
    reel:{
      name:'Tape reel', start:[404,333,10,.94], size:[82,79],
      home:'deck', end:[1181,370,0,1],
      pick:'An empty reel. It catches the tape as it unwinds from its twin.',
      memory:'Click. There’s a whole reel labelled “Quiet”. Every few seconds you hear Milo whisper, “Now?”',
      seek:['Something round is getting a very good education on the bookshelf.', 'Look for an orange reel on the narrow shelf by the door.'],
      fit:['Nell left the tape machine on her desk, under the lamp.', 'Fit the reel to the empty spindle on the right.'],
      wrong:'It needs a little peg to turn on, beside another reel just like it.'
    }
  };

  const places={
    hook:{title:'Low hook', box:[293,344,104,105], for:'coat',
      lines:['Nell put this one up for someone small. I’m still about three books too short.']},
    tea:{title:'Red cup',box:[816,541,94,94],for:'spoon',
      lines:['Milo’s cup. There’s a tiny chip on the side he never drinks from. He turns it towards the window.']},
    deck:{title:'Tape machine',box:[1141,393,194,142],for:'reel',
      lines:['One reel missing. Half a machine. Very useful if you only remember the beginnings of things.']},
    nail:{title:'Screw hole',box:[1100,182,101,77],for:'fish',
      lines:['There’s a pale patch on the wall. It seems to have a tail.']},
    radio:{title:'Hand radio',box:[279,215,85,132],
      lines:['Nell says “over” at the end of a call. I say “over” too. Sometimes this goes on for ages.',
        'I can tell when it’s Milo calling. Nell smiles before he says anything.']},
    blue:{title:'Blue cup',box:[627,551,79,80],
      lines:['Nell warms both hands on this cup. She leaves a little space between her thumbs for mine.']},
    cake:{title:'Peach cake',box:[711,577,109,75],
      lines:['Nell listens to the cake to tell when it’s done. I listen for the drawer with the forks.',
        'Milo always takes the burnt bit. I once saw him swap plates when Nell wasn’t looking.']},
    cat:{title:'Sleeping cat',box:[537,490,138,84],
      lines:['The cat came in for five minutes. It’s been five minutes since Tuesday.',
        'We have an agreement. I don’t count the hairs on the blanket. She doesn’t sit on my antenna.']},
    clock:{title:'Wall clock',box:[1314,137,123,128],
      lines:['This clock is four minutes fast. Nell buys herself a little time every morning.',
        'I tried setting it right. She was late for a week.']},
    calendar:{title:'16 October',box:[286,108,80,91],
      lines:['Nell draws one sound a day on the back of the calendar. That’s me yawning. I didn’t know I did that.',
        'She puts a star on the days she hears something new.']},
    lamp:{title:'Desk lamp',box:[1284,297,100,92],
      lines:['Nell leaves a light on for me. I can see in the dark. I’ve decided to keep that to myself.',
        'There. Now the desk looks like a little island.']},
    door:{title:'Flat 4C',box:[121,217,139,145],
      lines:['Three quick knocks mean Milo. He’s got a key. He just likes hearing Nell call out “Who is it?”',
        'I rehearsed the answer for her once. Apparently “three rapid impacts” wasn’t it.']},
    boats:{title:'Merrow Basin',box:[732,282,312,177],
      lines:['See the mail boat? Nell can pick it out in the fog. One of its engines is always singing a little flat.',
        'The kitchen window faces north. On a clear day I can see two towers. On a wet day, lots of tiny towers.']},
    boots:{title:'Red boots',box:[300,584,113,91],
      lines:['Nell empties the rain from her boots into the fern. It’s had a very good October.']},
    pears:{title:'Basket of pears',box:[229,664,139,110],
      lines:['One for Nell, one for Milo, one for the ferry skipper. I have the little stickers.']},
    chime:{title:'Wind chime',box:[936,236,54,94],
      lines:['Milo made this out of broken violin strings. On a windy day they get to play together again.']},
    bird:{title:'Folded bird',box:[528,237,62,69],
      lines:['Nell folded one wing. I folded the other. The breeze does the difficult bit.']},
    papers:{title:'Field notes',box:[1106,267,143,90],
      lines:['A sketch of the room in Nell’s notebook. She’s marked my usual spot with a very small star.']},
    books:{title:'Bedtime reading',box:[1181,663,122,77],
      lines:['Milo reads the endings first. Nell reads the dedications. I like the pages they leave blank for thinking.']},
  };
  const lostIds=Object.keys(pieces);
  const placed=new Set(), visits=new Map();
  let selected=null, hintKey='', hintStep=0, marked=null;
  let drag=null, travel=null, paused=false, recording=null, finished=false;
  let noteTimer=0, afterDropUntil=0, currentSide=1;
  let lampOn=true;
  const wave = '<svg viewBox="0 0 28 24"><path d="M2 10v4m5-7v10m5-15v20m5-16v12m5-10v8m5-5v2"/></svg>';
  const glint = '<svg class="glint" aria-hidden="true" viewBox="0 0 35 35"><path d="M15 1Q16 16 28 18 16 20 15 34 13 20 1 18 13 15 15 1Z"/><path d="M28 0Q29 6 34 7 29 8 28 14 27 8 22 7 27 6 28 0ZM6 25Q7 29 10 30 7 31 6 35 5 31 2 30 5 29 6 25Z"/></svg>';
  const px=(num,base)=>`${num/base*100}%`;
  function position(node,[x,y,w,h]) {
    node.style.left=px(x,sceneWidth);
    node.style.top=px(y,sceneHeight);
    if(w) node.style.width=px(w,sceneWidth);
    if(h) node.style.height=px(h,sceneHeight);
  }
  function createSpot(id,label,box,kind,index) {
    const button=document.createElement('button');
    button.type='button';
    button.className=`hotspot ${kind}`;
    button.dataset.key=id;
    button.id='spot-'+id;
    position(button,box);
    button.classList.toggle('left',box[0]<135);
    button.classList.toggle('right',box[0]>1290);
    button.setAttribute('aria-label',label);
    if(kind) {
      button.innerHTML=glint;
      button.style.setProperty('--offset',`-${index*.46}s`);
    }
    hotspots.appendChild(button);
  }
  function drawRoom() {
    $('art').innerHTML=illustration.paint();
    $('art').style.setProperty('--grain',`url(${illustration.texture()})`);
    $('pip').innerHTML=illustration.pip();
    $('objects').innerHTML=lostIds.map(id=>`<g id="obj-${id}"></g>`).join('');
    lostIds.forEach((id,index)=>{
      const item=pieces[id];
      createSpot(id,item.name,[item.start[0],item.start[1],...item.size],'piece',index);
    });
    Object.entries(places).forEach(([id,place],index)=>{
      createSpot(id,place.title,place.box,place.for?'target':'',index);
    });
  }
  function drawPieces() {
    for(const id of lostIds) {
      const item=pieces[id], done=placed.has(id);
      const sprite=$('obj-'+id);
      const source=$('spot-'+id), target=$('spot-'+item.home);
      const location=done?item.end:item.start;
      sprite.innerHTML=illustration.piece(id,...location);
      sprite.classList.remove('lit','ghost');
      source.hidden=done;
      source.setAttribute('aria-pressed',String(selected===id));
      target.classList.toggle('restored',done);
      target.setAttribute('aria-label',done?item.name+' · '+places[item.home].title:places[item.home].title);
      if(id==='coat') position(target,done?[293,391,123,144]:places.hook.box);
      if(id==='spoon') position(target,done?[816,528,94,111]:places.tea.box);
    }
    $('levels').innerHTML=wave.repeat(4);
    Array.from($('levels').children).forEach((el,i)=>el.classList.toggle('full',i<placed.size));
    $('count').textContent=`${placed.size} of 4 placed`;
    $('hint').hidden=placed.size===4;
    $('record').hidden=placed.size!==4;
    $('record').lastElementChild.textContent=recording?'Stop':finished?'Play again':'Roll tape';
    room.classList.toggle('complete',placed.size===4);
  }
  const speaker=(message,label='')=>{
    $('held').textContent=label?' · '+label:(selected?' · '+pieces[selected].name:'');
    $('line').textContent=message;
    $('pip').classList.remove('happy');
    $('pip').classList.remove('nod');
    void $('pip').offsetWidth;
    $('pip').classList.add('nod');
  };
  function clearMark() {
    if(marked) marked.classList.remove('marked');
    marked=null;
  }
  function clearHint() {
    clearMark();
    hintKey='';
    hintStep=0;
    $('hint').lastElementChild.textContent='Hint';
  }
  function hold(id) {
    selected=id;
    clearHint();
    room.classList.toggle('holding',!!id);
    $('drop').hidden=!id;
    for(const key of lostIds) {
      const chosen=id===key;
      $('spot-'+key).classList.toggle('selected',chosen);
      $('spot-'+key).setAttribute('aria-pressed',String(chosen));
      $('obj-'+key).classList.toggle('lit',chosen);
    }
    if(id) speaker(pieces[id].pick);
  }
  function putBack(focus=false) {
    if(!selected) return;
    const origin=$('spot-'+selected);
    hold(null);
    if(focus) origin.focus();
    speaker('Back where I found it. Pick up any glint when you’re ready.');
  }
  function askHint() {
    const id=selected||lostIds.find(key=>!placed.has(key));
    if(!id) return;
    const item=pieces[id];
    const spot=selected?item.home:id;
    if(spot!==hintKey) {hintStep=0;hintKey=spot}
    const clues=selected?item.fit:item.seek;
    speaker(clues[Math.min(hintStep,1)],'Hint');
    if(hintStep) {
      clearMark();
      marked=$('spot-'+spot);
      marked.classList.add('marked');
      reveal(marked);
      marked.focus({preventScroll:true});
    }
    hintStep++;
    $('hint').lastElementChild.textContent='Show me';
  }
  function noteAt([x,y]) {
    const notes=$('notes');
    position(notes,[x,Math.max(84,y-46)]);
    notes.innerHTML=['♪','✧','♫'].map((n,i)=>`<i style="--n:${i}">${n}</i>`).join('');
    clearTimeout(noteTimer);
    noteTimer=setTimeout(()=>notes.replaceChildren(),1900);
  }
  function animateIntoPlace(id,start) {
    if(reduced.matches) return;
    const sprite=$('obj-'+id);
    const [x,y]=pieces[id].end;
    const dx=start[0]-x, dy=start[1]-y;
    const duration=Math.min(570,220+Math.hypot(dx,dy)*.34);
    travel=sprite.animate([
      {transform:`translate(${dx}px,${dy}px)`},
      {transform:`translate(${dx*.43}px,${dy*.43-48}px)`, offset:.49},
      {transform:'translate(0px,4px)',offset:.89},
      {transform:'translate(0px,0px)'}
    ],{duration,easing:'ease-in-out'});
  }
  function fit(id,start,keyboard) {
    const item=pieces[id];
    placed.add(id);
    hold(null);
    drawPieces();
    speaker(item.memory,placed.size===4?'All four found':item.name);
    $('pip').classList.add('happy');
    if(keyboard) {
      const next=placed.size===4?$('record'):$('spot-'+item.home);
      next.focus({preventScroll:true});
    }
    animateIntoPlace(id,start||item.start);
    noteAt(item.end);
    play(id);
  }
  function wrong(id) {
    if(selected==='spoon'&&id==='blue') return 'That’s Nell’s cup. Milo’s the one who takes his tea with a spoon in it.';
    if(selected==='coat'&&id==='radio') return 'The high hook belongs to the radio. Try a little lower.';
    if(selected==='fish'&&id==='cat') return 'She’d be delighted. The wallpaper would be less pleased.';
    if(selected==='reel'&&id==='clock') return 'Right shape, wrong tick. Try the machine where Nell records her sounds.';
    return pieces[selected].wrong;
  }
  function inspect(id) {
    const place=places[id];
    clearHint();
    if(placed.has(place.for)) {
      speaker(pieces[place.for].memory,pieces[place.for].name);
      $('pip').classList.add('happy');
      play(place.for);
      noteAt(pieces[place.for].end);
      return;
    }
    const n=visits.get(id)||0;
    visits.set(id,n+1);
    speaker(place.lines[n%place.lines.length]);
    if(id==='lamp') {
      lampOn=!lampOn;
      $('lampGlow').classList.toggle('dim',!lampOn);
    }
    if(id==='calendar') {
      $('dateFront').setAttribute('opacity',n%2);
      $('dateBack').setAttribute('opacity',1-n%2);
    }
    play(id);
    if(['clock','door','cat','radio','chime','boats'].includes(id)) noteAt(place.box);
  }
  function choose(id,keyboard=false,start=null) {
    if(recording||paused) return;
    if(pieces[id]) {
      if(placed.has(id)) return;
      if(id===selected) putBack();
      else {hold(id);play('pick')}
    } else if(places[id]) {
      if(!selected) inspect(id);
      else if(places[id].for===selected) fit(selected,start,keyboard);
      else speaker(wrong(id));
    }
  }

  /* A single control per illustrated object supports pointer dragging and native button activation. */
  function point(event) {
    const bounds=room.getBoundingClientRect();
    return [(event.clientX-bounds.left)/bounds.width*sceneWidth,(event.clientY-bounds.top)/bounds.height*sceneHeight];
  }
  function destinationAt(x,y) {
    const direct=document.elementsFromPoint(x,y).find(node=>node.classList.contains('hotspot')&&!pieces[node.dataset.key]);
    if(direct) return direct;
    if(!selected) return null;
    const target=$('spot-'+pieces[selected].home);
    const box=target.getBoundingClientRect();
    return x>box.left-15&&x<box.right+15&&y>box.top-15&&y<box.bottom+15?target:null;
  }
  function moveDrag() {
    if(!drag||!drag.active) return;
    const [x,y]=point(drag);
    position($('carried'),[x,y]);
    const target=destinationAt(drag.clientX,drag.clientY);
    if(target!==drag.over) {
      drag.over?.classList.remove('over');
      drag.over=target;
      drag.over?.classList.add('over');
    }
    if(nav.hidden) return;
    const bounds=view.getBoundingClientRect();
    const speed=drag.clientX>bounds.right-36?1:drag.clientX<bounds.left+36?-1:0;
    if(speed) {
      const before=view.scrollLeft;
      view.scrollLeft+=speed*7;
      if(before!==view.scrollLeft) drag.frame=requestAnimationFrame(moveDrag);
    }
  }
  function cancelDrag() {
    if(!drag) return;
    const previous=drag;
    drag=null;
    if(previous.frame) cancelAnimationFrame(previous.frame);
    previous.over?.classList.remove('over');
    if(previous.source.hasPointerCapture(previous.pointerId)) previous.source.releasePointerCapture(previous.pointerId);
    $('obj-'+previous.id).classList.remove('ghost');
    $('carried').replaceChildren();
    document.body.classList.remove('dragging');
    if(previous.active) afterDropUntil=performance.now()+360;
  }
  hotspots.addEventListener('pointerdown',event=>{
    afterDropUntil=0;
    const button=event.target.closest('.piece');
    if(!button||drag||event.button!==0||!event.isPrimary||recording||paused) return;
    button.setPointerCapture(event.pointerId);
    drag={source:button,id:button.dataset.key,pointerId:event.pointerId,x:event.clientX,y:event.clientY,active:false};
  });
  hotspots.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.pointerId) return;
    if(!drag.active) {
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6) return;
      drag.active=true;
      hold(drag.id);
      $('obj-'+drag.id).classList.add('ghost');
      $('carried').innerHTML=`<svg viewBox="-75 -90 150 180" stroke-linejoin="round" stroke-linecap="round">${illustration.piece(drag.id,0,0,-6,1.04)}</svg>`;
      document.body.classList.add('dragging');
    }
    drag.clientX=event.clientX;
    drag.clientY=event.clientY;
    if(drag.frame) cancelAnimationFrame(drag.frame);
    moveDrag();
  });
  hotspots.addEventListener('pointerup',event=>{
    if(!drag||event.pointerId!==drag.pointerId) return;
    const wasDragging=drag.active;
    const target=wasDragging?destinationAt(event.clientX,event.clientY):null;
    cancelDrag();
    if(wasDragging&&target) choose(target.dataset.key,false,point(event));
    else if(wasDragging) speaker(pieces[selected].pick);
  });
  for(const name of ['pointercancel','lostpointercapture']) {
    hotspots.addEventListener(name,event=>{if(drag?.pointerId===event.pointerId) cancelDrag()});
  }
  hotspots.addEventListener('click',event=>{
    const spot=event.target.closest('.hotspot');
    if(event.detail&&performance.now()<afterDropUntil) return;
    if(spot) choose(spot.dataset.key,event.detail===0);
    else if(selected&&!paused&&!recording) speaker('Try one of the blue glints. I can point it out if you ask me for a hint twice.');
  });
  function light(event,on) {
    const key=event.target.closest('.hotspot')?.dataset.key;
    if(!key||drag?.active||recording) return;
    const piece=places[key]?.for;
    const id=placed.has(piece)?piece:key;
    if(id!==selected) $('obj-'+id)?.classList.toggle('lit',on);
    if(!reduced.matches) {
      const direction=on?Math.round((parseFloat($('spot-'+key).style.left)-50)*.069):0;
      $('gaze').setAttribute('transform','translate('+direction+' '+(on?-2:0)+')');
    }
  }
  hotspots.addEventListener('pointerover',event=>{if(event.pointerType==='mouse') light(event,true)});
  hotspots.addEventListener('pointerout',event=>{if(event.pointerType==='mouse') light(event,false)});
  hotspots.addEventListener('focusin',event=>{
    if(event.target.matches(':focus-visible')) {light(event,true);reveal(event.target)}
  });
  hotspots.addEventListener('focusout',event=>light(event,false));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!document.querySelector('dialog[open]')) {
      if(recording) {stopTape();return}
      cancelDrag();
      putBack(true);
    }
  });
  $('drop').onclick=()=>putBack(true);
  $('hint').onclick=askHint;

  /* In portrait the room stays large enough to touch, and pans between three overlapping views. */
  function showSide(side,immediate=false) {
    currentSide=side;
    const offset=Math.max(0,room.clientWidth-view.clientWidth)*side/2;
    view.scrollTo({left:offset,behavior:immediate||reduced.matches?'instant':'smooth'});
    updateSide();
  }
  function updateSide() {
    const range=room.clientWidth-view.clientWidth;
    if(range>1) currentSide=Math.round(2*view.scrollLeft/range);
    nav.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.side)===currentSide)));
  }
  function reveal(button) {
    if(nav.hidden) return;
    const b=button.getBoundingClientRect(),v=view.getBoundingClientRect();
    if(b.left<v.left+6||b.right>v.right-6) {
      const offset=button.offsetLeft-view.clientWidth/2;
      view.scrollTo({left:offset,behavior:reduced.matches?'instant':'smooth'});
    }
  }
  function resize() {
    cancelDrag();
    const w=view.clientWidth;
    const compact=matchMedia('(max-height:520px) and (min-width:620px)').matches;
    const h=window.innerHeight-(compact?70:265);
    const natural=compact?Math.min(800,Math.max(555,h*sceneWidth/sceneHeight))
      :w<805?Math.min(w*2.7,Math.max(666,h*sceneWidth/sceneHeight)):w;
    const finalWidth=Math.round(Math.max(w,natural));
    room.style.width=finalWidth+'px';
    nav.hidden=finalWidth<=w+1;
    showSide(currentSide,true);
  }
  view.addEventListener('scroll',updateSide,{passive:true});
  nav.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button) showSide(Number(button.dataset.side));
  });
  window.addEventListener('resize',resize);


  /* The speaker is opt-in. All the sound sources below are oscillators or filtered noise. */
  let context=null,master=null,sound=false;
  const active=new Set();
  function track(source,gain,at,length,volume,rise=.008) {
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+rise);
    gain.gain.exponentialRampToValueAtTime(.0001,at+length);
    gain.connect(master);
    active.add(source);
    source.onended=()=>{
      active.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(at);
    source.stop(at+length+.025);
  }
  function pitch(frequency,length,volume,delay=0,mode='sine',end=frequency,rise=.008) {
    const at=context.currentTime+delay;
    const oscillator=context.createOscillator(), gain=context.createGain();
    oscillator.type=mode;
    oscillator.frequency.setValueAtTime(frequency,at);
    oscillator.frequency.exponentialRampToValueAtTime(end,at+length);
    oscillator.connect(gain);
    track(oscillator,gain,at,length,volume,rise);
  }
  function hush(band,length,volume,delay=0,rise=.02) {
    const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*length),context.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    const source=context.createBufferSource(), gain=context.createGain(), eq=context.createBiquadFilter();
    eq.type='bandpass';eq.frequency.value=band;eq.Q.value=.75;
    source.buffer=buffer;
    source.connect(eq).connect(gain);
    track(source,gain,context.currentTime+delay,length,volume,rise);
  }
  function play(what) {
    if(!sound||!context||paused) return;
    switch(what) {
      case 'spoon': case 'tea': case 'blue':
        pitch(1174.66,.86,.19);pitch(2353,.32,.045);pitch(1760,.77,.13,.23);break;
      case 'coat': case 'boots':
        hush(1250,.55,.24);pitch(265,.18,.17,.13,'triangle',166);pitch(330,.12,.1,.25,'triangle');break;
      case 'fish': case 'chime':
        pitch(880,.81,.19);pitch(1318,.95,.1,.066);pitch(1758.3,.6,.03,.044);break;
      case 'reel': case 'radio': case 'lamp':
        pitch(155,.12,.22,.02,'triangle',90);hush(2450,.1,.25);hush(1600,.7,.033,.08);break;
      case 'door':
        for(const offset of [0,.16,.28]) pitch(179,.17,.16,offset,'triangle',112);
        break;
      case 'cat':
        pitch(68,.93,.12,0,'triangle',55,.24);hush(260,.83,.5,0,.24);break;
      case 'clock':
        pitch(659,.92,.13);pitch(989,.68,.06);break;
      case 'boats':
        pitch(220,1.8,.12,0,'triangle',218,.25);pitch(329.6,1.55,.085,.03,'sine',326,.26);break;
      case 'train':
        hush(470,4.2,.22,0,1.15);hush(1700,3.8,.052,.1,1.2);
        for(let i=0;i<8;i++) {
          const amplitude=.018+Math.sin(Math.PI*i/7)*.07;
          pitch(164,.28,amplitude,.37*i+.1,'triangle',111);
          pitch(151,.25,amplitude,.37*i+.18,'triangle',103);
        }
        pitch(293.66,3.9,.13,0,'sine',275,.93);pitch(440,3.6,.062,.1,'sine',413,.92);
        break;
      case 'room':
        hush(2200,7,.055,0,.36);
        for(const [index,note] of [146.83,220,329.63,440].entries()) pitch(note,7,.045,index*.28,'sine',note,.8);
        break;
      case 'tiptoe':
        pitch(690,.094,.1);pitch(872,.13,.1,.16);break;
      default: pitch(494,.19,.09);pitch(740,.19,.064,.08);
    }
  }
  function silence() {
    active.forEach(source=>source.stop());
    active.clear();
  }
  function soundUI() {
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').querySelector('span').textContent=sound?'Sound on':'Sound off';
  }
  $('sound').onclick=async()=>{
    if(sound) {
      sound=false;
      soundUI();
      silence();
      if(context) await context.suspend();
      return;
    }
    try {
      if(!context) {
        const Audio=window.AudioContext||window.webkitAudioContext;
        context=new Audio();
        master=context.createGain();
        master.gain.value=.32;
        master.connect(context.destination);
      }
      sound=true;
      soundUI();
      await context.resume();
      if(paused||!sound) await context.suspend();
      else play('pick');
    } catch {
      sound=false;
      soundUI();
      speaker('The speaker is quiet on this device. I’ll write down every sound for you.');
    }
  };

  /* A single playhead drives the train, captions and the four found sounds. */
  const tape=[
    [0,'reel','Click. The reels turn. Nell asks us all to be very quiet.'],
    [1.65,'coat','A wet sleeve brushes the door. The little hook knocks twice.'],
    [3.45,'spoon','A spoon rings against a cup. Someone tries not to laugh.'],
    [5.4,'fish','The brass fish taps the wall. Something’s coming.'],
    [6.9,'train','The evening train. For a moment the whole ceiling goes gold.'],
    [10.6,'tiptoe','Two very small clicks.']
  ];
  function frame(now) {
    if(!recording||paused) return;
    const player=recording;
    if(player.last!==null) player.seconds+=(now-player.last)/1000;
    player.last=now;
    const t=player.seconds;
    while(tape[player.next]&&t>=tape[player.next][0]) {
      const [,effect,line]=tape[player.next++];
      speaker(line,'Side A · 4C');
      if(effect==='reel') play('room');
      play(effect);
      if(pieces[effect]) noteAt(pieces[effect].end);
      if(effect==='train') showSide(1);
    }
    const progress=Math.min(1,Math.max(0,(t-6.7)/3.9));
    const gold=Math.sin(progress*Math.PI);
    $('train').setAttribute('transform',`translate(${reduced.matches?1340:1055-progress*1090} 348)`);
    $('reflections').setAttribute('opacity',gold);
    room.style.setProperty('--golden',String(gold*.22));
    if(t>=12.1) {stopTape(true);return}
    player.request=requestAnimationFrame(frame);
  }
  function startTape() {
    if(placed.size!==4||paused) return;
    showSide(1);
    clearHint();
    recording={last:null,seconds:0,next:0,request:null};
    hotspots.inert=true;
    hotspots.querySelectorAll('.over').forEach(el=>el.classList.remove('over'));
    room.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'));
    room.classList.add('rolling');
    $('record').lastElementChild.textContent='Stop';
    $('count').textContent='Playing 4C';
    recording.request=requestAnimationFrame(frame);
  }
  function stopTape(completed=false) {
    if(!recording) return;
    cancelAnimationFrame(recording.request);
    recording=null;
    silence();
    hotspots.inert=false;
    room.classList.remove('rolling');
    room.style.removeProperty('--golden');
    $('reflections').setAttribute('opacity','0');
    $('train').setAttribute('transform','translate(1340 348)');
    $('notes').replaceChildren();
    finished=finished||completed;
    $('record').lastElementChild.textContent=finished?'Play again':'Roll tape';
    $('count').textContent='4 of 4 placed';
    if(completed) {
      speaker('Nell called the tape “4C, with company”. Those clicks at the end were me. I was trying to tiptoe.','End of side A');
      $('pip').classList.add('happy');
    }
    else speaker('Tape stopped. All four sounds are safe. We can play them again whenever you like.');
  }
  $('record').onclick=()=>recording?stopTape():startTape();

  function syncPause() {
    const stop=document.hidden||!!document.querySelector('dialog[open]');
    if(stop===paused) return;
    paused=stop;
    document.documentElement.classList.toggle('paused',paused);
    if(paused) {
      cancelDrag();
      if(travel?.playState==='running') travel.pause();
      if(recording) cancelAnimationFrame(recording.request);
      if(context&&sound) context.suspend().catch(()=>{});
    } else {
      if(travel?.playState==='paused') travel.play();
      if(recording) {recording.last=null;recording.request=requestAnimationFrame(frame)}
      if(context&&sound) context.resume().catch(()=>{sound=false;soundUI()});
    }
  }
  function reset() {
    stopTape();
    silence();
    travel?.cancel();
    cancelDrag();
    clearTimeout(noteTimer);
    $('notes').replaceChildren();
    placed.clear();
    visits.clear();
    $('gaze').removeAttribute('transform');
    finished=false;
    lampOn=true;
    $('lampGlow').classList.remove('dim');
    $('dateFront').setAttribute('opacity','1');
    $('dateBack').setAttribute('opacity','0');
    hold(null);
    drawPieces();
    showSide(1,true);
    speaker(intro);
  }
  function openDialog(id) {
    const dialog=$(id);
    dialog.returnValue='';
    dialog.showModal();
    syncPause();
  }
  $('instructions').onclick=()=>openDialog('help');
  $('restart').onclick=()=>openDialog('confirm');
  $('help').addEventListener('close',syncPause);
  $('confirm').addEventListener('close',()=>{
    if($('confirm').returnValue==='yes') reset();
    syncPause();
  });
  document.addEventListener('visibilitychange',syncPause);
  window.addEventListener('pageshow',syncPause);
  drawRoom();
  drawPieces();
  resize();
  syncPause();
})();

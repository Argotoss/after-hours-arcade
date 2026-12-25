(() => {
  'use strict';
  const el=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]));
  const stars=[...document.querySelectorAll('.star')];
  const art=SkyArt;
  const wishes=[
    {
      from:'tinyfin',
      text:'last ferry before we move. i wished for a whale and the empty lighthouse blinked. can you finish her tail?',
      reply:'SHE’S OVER THE BOAT!! dad says that flash came from the tower. but he took the bulb out himself.',
      help:'Follow the fork of the tail up to the right.',
      spots:['above the whale’s back','at the upper right tip of the tail','below the tail'],
      description:'A whale with a missing point on the top of her right-hand tail fluke.',
      alive:'A gigantic blue whale swims across the sky, spraying stars from her blowhole.'
    },
    {
      from:'redstring',
      text:'My kite’s been on that roof since ’92. The keeper patched it with his good blue coat. I wish it could fly again.',
      reply:'Our drawings are lighting the tower! See the man waving from the ferry? That’s the keeper. One sleeve’s a little short.',
      help:'The wings of the kite should be level.',
      spots:['near the top of the kite','below and far to the right','level with the left corner'],
      description:'A diamond kite missing the right corner, level with the left one.',
      alive:'A red and gold kite with a blue patch lifts two ribbons into a sky full of lanterns.'
    },
    {
      from:'porchlight',
      text:'He got us home in every storm. Tonight he retires. I asked the whole hill to wave him off. One last roof?',
      reply:'He taught me Morse when I was nine. Every window’s blinking the same words. The tower is passing them on.',
      help:'Match the left edge of the roof to the right.',
      spots:['level with the right eave','above the left wall','low and far to the left'],
      description:'A cottage missing its left roof corner at the same height as the right eave.',
      alive:'A bright little cottage floats over the bay. Every window on the hill is shining.'
    }
  ];
  const guests=[
    ['Moon jelly','A moon jelly! Right ocean, different tail.','“He named all seven of my tentacles. Even the short one.”'],
    ['Goldfish','A goldfish! Look for a much bigger tail.','“My bowl lived beside his radio. I know every shipping forecast by heart.”'],
    ['Silk moth','A silk moth! It came for the patch.','“I ate a hole in the sleeve. He made it into a buttonhole.”'],
    ['Green gull','A gull has stolen the string! Try another corner.','“He left half his toast on the rail every morning. No crusts.”'],
    ['Little saucer','A flying saucer! A very different sort of roof.','“We got lost here in ’87. He blinked out the way to Saturn.”'],
    ['Roof cat','A cat! Now give it a proper roof.','“His coat still smells like sardines. I sleep in the pocket.”']
  ];
  const compass=[[42,5],[47,22],[69,27],[47,32],[42,49],[37,32],[15,27],[37,22],[42,5],[42,49]];
  const received = new Set();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const skyDescription=el.sky.getAttribute('aria-label');
  const times=['11:52 PM','11:53 PM','11:55 PM','11:56 PM','11:57 PM','11:58 PM','11:59 PM'];
  let page=0,mode='pick',preview=-1,hinted=false,visitor=-1,visitorTime=0;
  let points=[],cursor=[240,70],cursorVisible=false,everRead=false;
  let panel='',sound=false,audio=null,clock=0,started=0,last=0,timer=0;
  const answer=()=>art.drawings[page].answer;
  const currentGuest=n=>page*2+(n>answer()?n-1:n);
  const paused=()=>document.hidden||el.modal.open;
  const formatCount=()=>{el.total.textContent=received.size+'/6';};
  const announce=s=>{el.bubble.textContent=s;el.bubble.hidden=!s;};
  document.body.style.setProperty('--stars','url("'+art.wallpaper()+'")');
  art.logo(el.logo);
  art.envelope(el.envelope);

  // The audio graph is created only by pressing Sound. No media or samples load.
  function notes(pitches) {
    if(!sound || !audio || paused())return;
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    pitches.forEach((f,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+i*.107;
      osc.type='sine';osc.frequency.value=f;
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(.043,at+.013);
      gain.gain.exponentialRampToValueAtTime(.0001,at+.49);
      osc.connect(gain);gain.connect(audio.destination);
      osc.start(at);osc.stop(at+.5);
    });
  }
  el.sound.onclick=async()=>{
    if(!sound) {
      try {
        audio??=new (window.AudioContext||window.webkitAudioContext)();
        await audio.resume();
        sound=true;
      } catch {
        el.soundLabel.textContent='Unavailable';
        el.sound.disabled=true;
        return;
      }
    } else {
      sound=false;
      audio.suspend().catch(()=>{});
    }
    el.soundLabel.textContent=sound?'Sound on':'Sound off';
    el.sound.setAttribute('aria-pressed',String(sound));
    if(sound)notes([523.25,783.99]);
  };

  function paint() {
    const t=reduced.matches?1.06:clock;
    const age=clock-started;
    const level=mode==='pick'?page:mode==='reply'?page+1:3;
    art.scene(el.sky,t,level,mode,reduced.matches?0:age);
    if(mode==='pick') {
      art.constellation(page,t,hinted?answer():preview,hinted);
      if(visitor!==-1)art.visitor(visitor,t);
    } else if(mode==='reply') {
      art.reward(page,t);
      if(age<1.6&&!reduced.matches) {
        const [x,y]=art.drawings[page].choices[answer()];
        art.firework(x,y,age/1.6,t);
      }
    } else if(mode==='signal')art.finale(t);
    else {
      if(mode==='sent') {art.compassRose(t);art.escort(received,t);}
      art.custom(points,t,cursorVisible&&mode==='draw'?cursor:null,mode==='sent');
    }
  }
  // One short animation frame at a time. Time stops in dialogs and hidden tabs.
  function animate() {
    timer=0;
    if(paused())return;
    const now=performance.now();
    clock+=last?Math.min((now-last)/1000,.2):0;
    last=now;
    if(visitor!==-1 && clock-visitorTime>4.1 && !reduced.matches) {
      visitor=-1;
      if(!hinted)announce('');
    }
    paint();
    if(!reduced.matches) timer=window.setTimeout(animate,67);
  }
  function sync() {
    window.clearTimeout(timer);
    last=0;
    if(paused()) {
      if(audio&&sound)audio.suspend().catch(()=>{});
    } else {
      if(audio&&sound)audio.resume().catch(()=>{});
      animate();
    }
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  reduced.addEventListener('change',sync);

  function letter(from,kind,text,button='') {
    el.from.textContent=from;el.kind.textContent=kind;el.copy.textContent=text;
    el.next.textContent=button;
    el.next.hidden=!button;
    el.next.disabled=false;
  }
  function updateDrawing() {
    el.count.textContent=points.length+' / 12';
    el.undo.disabled=!points.length;
    el.next.disabled=points.length<2;
    el.sky.setAttribute('aria-label',skyDescription+' Your constellation has '+points.length+' stars.');
    art.note(el.note,3,points);
    paint();
  }
  function show(nextMode,focus=true) {
    mode=nextMode;preview=-1;hinted=false;visitor=-1;started=clock;
    el.targets.hidden=mode!=='pick';
    el.ask.hidden=mode!=='pick';
    el.paper.hidden=mode!=='draw';
    el.beacon.hidden=!(mode==='reply'&&page===2);
    el.drawingTools.hidden=mode!=='draw';
    el.hint.textContent='Show a hint';
    el.hint.setAttribute('aria-pressed','false');
    el.clock.textContent=times[mode==='pick'?page*2:mode==='reply'?page*2+1:6];
    announce('');
    const w=wishes[page];
    if(mode==='pick') {
      letter(w.from,'Wish 0'+(page+1)+' / 03',w.text);
      el.sky.setAttribute('aria-label',skyDescription+' '+w.description);
      stars.forEach((star,n)=>{
        const [x,y]=art.drawings[page].choices[n];
        star.style.left=x/480*100+'%';star.style.top=y/220*100+'%';
        star.classList.remove('hinted');
        star.classList.toggle('tried',n!==answer()&&received.has(currentGuest(n)));
        star.setAttribute('aria-label','Star '+(n+1)+', '+w.spots[n]);
        star.setAttribute('aria-keyshortcuts',String(n+1));
      });
      art.note(el.note,page);
    } else if(mode==='reply') {
      letter(w.from,'Reply 0'+(page+1)+' / 03',w.reply,page===2?'Read signal':'Next wish');
      el.sky.setAttribute('aria-label',w.alive);
      art.souvenir(el.note,page);
    } else if(mode==='signal') {
      everRead=true;
      letter('keeper_01','Last ferry · 11:59 PM','For forty years I waved at every boat I guided in. I could never see if anybody waved back. Now I know.','Wave back');
      el.sky.setAttribute('aria-label','A secret message in stars reads THANK YOU FOR THE LIGHT. Lanterns and fireworks fill the sky.');
      art.souvenir(el.note,3);
    } else if(mode==='draw') {
      points=[];cursor=[240,70];cursorVisible=true;
      letter('Your reply','To keeper_01','Draw a wish with 2–12 stars. Tap anywhere in the sky, or move with the arrow keys and press Space. He’ll trade you one of his.','Send wish');
      updateDrawing();
    } else {
      letter('keeper_01','Wish exchanged','I see yours! Here’s my first one in return. A compass. I used to draw it on the fogged-up glass when I missed home.','Draw again');
      art.note(el.note,3,compass);
      el.sky.setAttribute('aria-label','Your '+points.length+' stars shine over the bay. The keeper sent a compass in return.');
      announce(received.size===6?'All six visitors came to see him home.':'Wish exchanged  ✦  Look above the tower.');
    }
    paint();
    if(focus) {
      const field=mode==='pick'?stars[0]:mode==='draw'?el.paper:el.next;
      field.focus({preventScroll:true});
    }
  }
  function pick(n) {
    if(mode!=='pick'||paused())return;
    if(n===answer()) {
      show('reply');
      notes([[392,523,659,784,1047],[440,554,659,880,1109],[349,440,523,698,880,1047]][page]);
    } else {
      const k=currentGuest(n);
      const isNew=!received.has(k);
      visitor=k;visitorTime=clock;received.add(k);preview=-1;
      stars[n].classList.add('tried');
      formatCount();
      announce((isNew?'New stamp! ':'')+guests[k][1]);
      notes([660-35*k,880-35*k,660-35*k]);
      paint();
    }
  }
  stars.forEach((star,n)=>{
    star.onclick=()=>pick(n);
    star.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse'&&mode==='pick') { preview=n;paint(); }
    });
    star.addEventListener('pointerleave',()=>{preview=-1;paint();});
    star.onfocus=()=>{ if(star.matches(':focus-visible')&&mode==='pick'){preview=n;paint();} };
    star.onblur=()=>{preview=-1;paint();};
  });
  el.hint.onclick=()=>{
    hinted=!hinted;visitor=-1;
    announce(hinted?wishes[page].help+' Try star '+(answer()+1)+'.':'');
    stars[answer()].classList.toggle('hinted',hinted);
    el.hint.textContent=hinted?'Hide hint':'Show a hint';
    el.hint.setAttribute('aria-pressed',String(hinted));
    paint();
  };
  function next() {
    if(mode==='reply'&&page<2) {page++;show('pick');notes([493,659]);}
    else if(mode==='reply'){show('signal');notes([392,494,587,784,659,784,988,1175]);}
    else if(mode==='signal'||mode==='sent') {show('draw');notes([523,659]);}
    else if(mode==='draw'&&points.length>=2) {
      show('sent');notes([523,659,784,1047,784,1047]);
    }
  }
  el.next.onclick=next;
  el.beacon.onclick=next;
  function locationInSky(e) {
    const bounds=el.sky.getBoundingClientRect();
    const x=Math.round((e.clientX-bounds.left)/bounds.width*480);
    const y=Math.round((e.clientY-bounds.top)/bounds.height*220);
    return [Math.max(5,Math.min(474,x)),Math.max(6,Math.min(147,y))];
  }
  function addStar(point) {
    if(points.length>=12) {announce('Twelve stars! Send your wish or undo a point.');return;}
    const p=points.at(-1);
    if(p&&Math.hypot(p[0]-point[0],p[1]-point[1])<4) {announce('Move a little farther from the last star.');return;}
    points.push(point.slice());cursor=point.slice();cursorVisible=false;
    announce(points.length===12?'Your constellation is ready to send.':'');
    notes([[392,440,523,587,659,784,880][Math.min(6,Math.floor(point[0]/69))]]);
    updateDrawing();
  }
  el.paper.onpointermove=e=>{
    if(e.pointerType!=='mouse')return;
    cursor=locationInSky(e);cursorVisible=true;paint();
  };
  el.paper.onpointerleave=()=>{cursorVisible=false;paint();};
  el.paper.onclick=e=>{
    if(mode!=='draw')return;
    if(e.detail&&e.clientY>el.sky.getBoundingClientRect().top+el.sky.getBoundingClientRect().height*.7) {
      announce('Place your stars above the waterline.');return;
    }
    addStar(e.detail?locationInSky(e):cursor);
  };
  el.undo.onclick=()=>{
    if(points.length) {cursor=points.pop();cursorVisible=true;announce('');updateDrawing();notes([392,330]);}
  };
  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||paused())return;
    if(mode==='pick'&&/^[123]$/.test(e.key)) {e.preventDefault();if(!e.repeat)pick(Number(e.key)-1);return;}
    if(e.key==='Enter'&&e.repeat){e.preventDefault();return;}
    const dir=arrows[e.key];
    if(mode==='pick'&&dir) {
      const n=stars.indexOf(document.activeElement);
      const i=n<0?0:(n+dir[0]+dir[1]+3)%3;
      e.preventDefault();stars[i].focus();preview=i;paint();
    } else if(mode==='draw'&&dir) {
      e.preventDefault();
      el.paper.focus({preventScroll:true});
      const step=e.shiftKey?2:12;
      const left=Math.round(Math.max(0,(el.map.getBoundingClientRect().left-el.sky.getBoundingClientRect().left)/el.sky.getBoundingClientRect().width*480))+9;
      cursor=[Math.max(left,Math.min(480-left,cursor[0]+step*dir[0])),Math.max(7,Math.min(146,cursor[1]+dir[1]*step))];
      cursorVisible=true;announce('');paint();
    } else if(mode==='draw'&&e.key==='Backspace') {e.preventDefault();el.undo.click();}
  });

  function album() {
    el.collection.replaceChildren();
    el.albumNote.textContent=mode==='draw'?'Finish your drawing to revisit a wish.':'Each postcard has two visitors. After reading the signal, you can revisit any wish here.';
    el.stampIntro.textContent=received.size===6?'All six visitors left you a note.':'Found '+received.size+' of 6. The stars outside each sketch are hiding little strangers.';
    guests.forEach(([name,,story],i)=>{
      const found=received.has(i),which=Math.floor(i/2);
      const cell=document.createElement('div'), label=document.createElement('strong');
      cell.className='collect';
      const tile=document.createElement('canvas');
      tile.width=84;tile.height=54;tile.setAttribute('aria-hidden','true');
      art.note(tile,3,[],found?i:-1);
      label.textContent=found?name:'???';
      cell.append(tile,label);
      if(found) {
        const note=document.createElement('small');note.textContent=story;cell.append(note);
      }
      if(everRead&&mode!=='draw') {
        const go=document.createElement('button');
        go.type='button';go.className='link';go.textContent='Revisit wish '+(which+1);
        go.onclick=()=>{el.modal.close();page=which;show('pick');};
        cell.append(go);
      }
      el.collection.append(cell);
    });
  }
  function open(which) {
    panel=which;
    el.helpPanel.hidden=which!=='help';el.restartPanel.hidden=which!=='restart';el.stampPanel.hidden=which!=='stamps';
    el.modalHeading.textContent=which==='help'?'How to play':which==='restart'?'Restart the exchange?':'Visitor stamps';
    el.confirm.textContent=which==='restart'?'Restart':'Back to the sky';
    el.cancel.hidden=which!=='restart';
    if(which==='stamps')album();
    el.modal.showModal();el.modal.scrollTop=0;sync();
  }
  el.help.onclick=()=>open('help');
  el.restart.onclick=()=>open('restart');
  el.album.onclick=()=>open('stamps');
  el.close.onclick=el.cancel.onclick=()=>el.modal.close();
  el.confirm.onclick=()=>{
    el.modal.close();
    if(panel==='restart') {page=0;points=[];show('pick');}
  };
  el.modal.addEventListener('close',sync);
  el.modal.addEventListener('click',e=>{
    const r=el.modal.getBoundingClientRect();
    if(e.target===el.modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.modal.close();
  });
  show('pick',false);
  sync();
})();

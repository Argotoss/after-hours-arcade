(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icons = {
    archive:'<path d="M3 8h18v13H3zM2 3h20v5H2zm7 10h6"/>',
    pen:'<path d="m3 21 5.2-1.3L21 6.9 17.1 3 4.3 15.8 3 21ZM14 6l4 4M4.6 15.8l3.6 3.6"/>',
    quiet:'<path d="M11 4 5 9H2v6h3l6 5zm5 5 6 6m-6 0 6-6"/>',
    sound:'<path d="M11 4 5 9H2v6h3l6 5zm4 5a4 4 0 0 1 0 6m3.3-9.5a8.6 8.6 0 0 1 0 13"/>',
    restart:'<path d="M3 4v6h6M3.3 9.2a9 9 0 1 1 .5 7"/>',
    help:'<path d="M8.2 8a3.9 3.9 0 0 1 7.7.5c0 3-4 3.2-4 6M12 19h.01" stroke-width="2.6"/>',
    scene:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="8" r="1.7"/><path d="m2 18 5-5 3 3 6-7 6 7"/>',
    sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5"/>',
    stamp:'<path d="M4 16h16v3H4zM3 22h18M7 16c0-4 3-4 3-6 0-1.6-1.6-2.1-1.6-4.3a3.6 3.6 0 1 1 7.2 0c0 2.2-1.6 2.7-1.6 4.3 0 2 3 2 3 6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/>',
    prev:'<path d="m14.7 5-7 7 7 7" stroke-width="2.5"/>',
    next:'<path d="m9.3 5 7 7-7 7" stroke-width="2.5"/>',
    close:'<path d="m5 5 14 14m0-14L5 19"/>',
    printer:'<path d="M6 9V3h12v6M6 18H2V9a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v9h-4M6 14h12v7H6zM17.5 11h.5"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    shuffle:'<path d="M3 6h3c6 0 5 12 12 12h3M3 18h3c6 0 5-12 12-12h3m-3 9 3 3-3 3m0-18 3 3-3 3"/>',
    target:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>'
  };
  function icon(key) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
  }
  for(const node of document.querySelectorAll('[data-icon]')) node.innerHTML=icon(node.dataset.icon);

  const choices = {
    scene:['Cable car','North pier','Kitchen','Roof garden'],
    light:['Dawn','Noon','Sunset','Night'],
    stamp:['Pip','Heron','Cat','Carnation'],
    date:['2087-08-30','2087-10-08','2087-10-14','2087-10-16']
  };
  const names={scene:'scene',light:'light',stamp:'stamp',date:'date'};
  const layers=Object.keys(choices);
  const months='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
  function asDate(value) {
    const [year,month,day]=value.split('-');
    return [day,months[Number(month)-1],year].join(' ');
  }
  const stories=[
    {
      title:'A photo finish',
      note:'On 16 October a heron raced the cable car into the sunset. I called it a draw.',
      answer:[0,2,1,3], start:[0,2,0,2], caption:'A view from 4C',
      letter:'Milo, I played the recording at half speed. First a wingbeat, then the rattle of the wheels. Please tell the heron I owe it an apology.'
    },
    {
      title:'One more light',
      note:'8 October. Pip blinked back at the lighthouse. The moon lit our way home from North Pier.',
      answer:[1,3,0,1], start:[1,0,3,3], caption:'The last boat home',
      letter:'Iona kept the cabin lamp on until we reached the top step. Pip stayed up there blinking until she turned it off. I had to carry him down in my scarf.'
    },
    {
      title:'One forkful',
      note:'One day left in August. Peach cake in the kitchen, sun straight overhead and a paw in the butter.',
      answer:[2,1,2,0], start:[3,3,1,1], caption:'Save me a slice',
      letter:'Milo said he could only stay for one forkful. I got the big fork we use to turn the compost. He stayed till dark.'
    },
    {
      title:'Before the first note',
      note:'At first light on 14 October I went up to the roof for carnations. My brother plays tonight.',
      answer:[3,0,3,2], start:[2,1,2,0], caption:'For the front row',
      letter:'I practised carrying the flowers without rustling the paper. Made it through the first three pieces. Then Milo stood up and took his bow. Sorry about the recording.'
    }
  ];
  const descriptions=['A red cable car above Merrow Basin','A lit ferry by the North Pier lighthouse','Peach cake and two mugs in the kitchen','A heron among rooftop carnations'];
  const discoveries=['A heron flies alongside the car.','Pip signals from a mooring post.','An orange cat peers over the sill.','A blue jug holds a fresh bouquet.'];
  const times=['at dawn','at noon','at sunset','at night'];
  const initialDraft=()=>({scene:0,light:2,stamp:0,date:'2087-10-16',caption:'A little piece of home',position:[...Ink.standard]});
  const newRuns=()=>stories.map(story=>Object.fromEntries(layers.map((key,i)=>[key,story.start[i]])));
  let runs=newRuns(),draft=initialDraft(),restored=new Set();
  let current=0,creating=false,checked=false;
  let frame=0,activePointer=null;
  let audio=null,sound=false;
  const canvas=$('print');
  const currentCard=()=>creating?draft:runs[current];
  const mismatches=()=>layers.filter((key,i)=>runs[current][key]!==stories[current].answer[i]);
  const allDone=()=>restored.size===stories.length;
  const formattedDate=()=>asDate(creating?draft.date:choices.date[runs[current].date]);
  function status(message,tone='') {
    $('status').textContent=message;
    $('status').dataset.tone=tone;
  }
  function baseStatus() {
    if(creating&&!$('ownDate').validity.valid)status('Choose a valid date for the postmark.','check');
    else if(creating)status('Tap or drag to place your stamp. Arrow keys move it too.','ok');
    else if(restored.has(current))status(allDone()?'All four restored. Try Create for your own print.':'Restored. Open this print or try another note.','ok');
    else status('Match all four layers to Nell’s note.');
  }
  function soundButton() {
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').title=sound?'Turn sound off':'Turn sound on';
    $('sound').innerHTML=icon(sound?'sound':'quiet');
  }
  function chime(success=false) {
    if(!sound || !audio || document.hidden)return;
    const start=audio.currentTime;
    (success?[392,494,587,784]:[440]).forEach((frequency,i)=>{
      const osc=audio.createOscillator(),level=audio.createGain(),t=start+i*.086;
      osc.type=success?'sine':'triangle';osc.frequency.value=frequency;
      level.gain.setValueAtTime(.0001,t);
      level.gain.exponentialRampToValueAtTime(.048,t+.006);
      level.gain.exponentialRampToValueAtTime(.0001,t+(success ? .26 : .068));
      osc.connect(level);level.connect(audio.destination);
      osc.start(t);osc.stop(t+.31);
    });
  }
  $('sound').addEventListener('click',async()=>{
    try {
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      sound=!sound;
      soundButton();
      if(sound&&!document.hidden) {await audio.resume();chime()}
      else await audio.suspend();
    } catch {
      sound=false;soundButton();status('Sound is unavailable in this browser.');
    }
  });
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('paused',document.hidden);
    if(document.hidden) {
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      activePointer=null;
      if(audio)audio.suspend().catch(()=>{});
    } else {
      if(audio && sound)audio.resume().catch(()=>{});
      draw();
    }
  });

  function draw() {
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(document.hidden)return;
    const card=currentCard();
    const date=formattedDate();
    const caption=creating?draft.caption:stories[current].caption;
    const found=!creating && restored.has(current) && !mismatches().length;
    Ink.sheet(canvas,{...card,date,caption,restored:found});
    const detail=found?' '+discoveries[current]:'';
    canvas.setAttribute('aria-label',descriptions[card.scene]+' '+times[card.light]+', '+choices.stamp[card.stamp]+' stamp, '+date+'. '+caption+'.'+detail+(creating?' Use arrow keys to position the stamp.':''));
  }
  function requestDraw() {
    if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function updatePanel() {
    const card=currentCard();
    const miss=creating?[]:mismatches();
    for(const layer of layers) {
      const match=!miss.includes(layer);
      const review=!creating&&(checked||restored.has(current));
      $(layer).classList.toggle('good',review&&match);
      $(layer).classList.toggle('wrong',review&&!match);
      $(layer+'Value').textContent=layer!=='date'?choices[layer][card[layer]]:review?(match?'Matched':'Try again'):'';
      for(const [index,button] of [...$(layer).querySelectorAll('.tile')].entries())button.setAttribute('aria-pressed',String(index===card[layer]));
    }
    $('dateDisplay').textContent=formattedDate();
    $('actionText').textContent=creating?'Save PNG':restored.has(current)&&!miss.length?'Open postcard':'Print postcard';
    $('action').querySelector('[data-icon]').innerHTML=icon(creating?'save':'printer');
    $('action').disabled=creating&&!$('ownDate').validity.valid;
    if(checked&&!creating) {
      const list=miss.map(k=>names[k]);
      const last=list.pop();
      const what=list.length?list.join(', ')+' and '+last:last;
      status(miss.length?(4-miss.length)+'/4 matched. Check '+what+'.':'All four match. Print your postcard.',miss.length?'check':'ok');
    } else baseStatus();
    draw();
  }
  function render() {
    const restoredHere=restored.has(current);
    if(restoredHere && !creating) {
      layers.forEach((key,i)=>{runs[current][key]=stories[current].answer[i]});
    }
    $('restore').setAttribute('aria-pressed',String(!creating));
    $('create').setAttribute('aria-pressed',String(creating));
    $('editor').hidden=!creating;
    $('memo').hidden=creating;
    $('dial').hidden=creating;
    $('progress').hidden=creating;
    $('ownDate').hidden=!creating;
    $('ownDate').value=draft.date;
    $('caption').value=draft.caption;
    if(creating)canvas.setAttribute('tabindex','0');
    else canvas.removeAttribute('tabindex');
    $('counter').textContent=String(current+1).padStart(2,'0')+' / 04';
    $('solved').hidden=!restoredHere;
    $('clue').textContent=stories[current].note;
    $('count').textContent=restored.size+' / 4';
    updatePanel();
  }

  function apply(layer,index) {
    const card=currentCard();
    if(creating && layer==='date')return;
    card[layer]=(index+choices[layer].length)%choices[layer].length;
    if(!creating && restored.has(current))checked=true;
    updatePanel();
    chime();
  }
  for(const layer of ['scene','light','stamp']) {
    const row=$(layer).querySelector('.choices');
    choices[layer].forEach((label,index)=>{
      const button=document.createElement('button');
      button.type='button';button.className='tile';button.setAttribute('aria-label',label);
      button.title=label;
      const tile=document.createElement('canvas');
      tile.width=layer==='stamp'?164:270;tile.height=layer==='stamp'?193:152;
      tile.setAttribute('aria-hidden','true');
      Ink.swatch(tile,layer,index);
      const frame=document.createElement('span');
      frame.appendChild(tile);button.appendChild(frame);row.appendChild(button);
      button.addEventListener('click',()=>apply(layer,index));
      button.addEventListener('keydown',event=>{
        const dir={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
        if(!dir)return;
        event.preventDefault();
        apply(layer,index+dir);
        row.children[currentCard()[layer]].focus();
      });
    });
  }
  Ink.swatch($('pip'),'pip',0);
  $('datePrev').addEventListener('click',()=>apply('date',runs[current].date-1));
  $('dateNext').addEventListener('click',()=>apply('date',runs[current].date+1));
  $('dial').addEventListener('keydown',event=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[event.key];
    if(!d)return;
    event.preventDefault();
    apply('date',runs[current].date+d);
  });
  function goTo(index) {
    current=(index+stories.length)%stories.length;
    checked=false;
    creating=false;
    chime();
    render();
  }
  $('prev').addEventListener('click',()=>goTo(current-1));
  $('next').addEventListener('click',()=>goTo(current+1));
  $('hint').addEventListener('click',()=>{
    const miss=mismatches();
    if(!miss.length) {
      status(restored.has(current)?'This one’s restored. Try another note.':'Ready! Press Print postcard.','ok');
      return;
    }
    const key=miss[0],value=choices[key][stories[current].answer[layers.indexOf(key)]];
    status(key==='date'?'Pip suggests '+asDate(value)+'.':'Pip suggests “'+value+'” for the '+key+'.','ok');
    chime();
  });
  function switchMode(design) {
    if(design===creating)return;
    creating=design;
    checked=false;
    chime();render();
  }
  $('restore').addEventListener('click',()=>switchMode(false));
  $('create').addEventListener('click',()=>switchMode(true));
  $('caption').addEventListener('input',()=>{
    draft.caption=$('caption').value;
    baseStatus();requestDraw();
  });
  $('ownDate').addEventListener('input',()=>{
    const valid=$('ownDate').validity.valid;
    $('action').disabled=!valid;
    if(!valid) {status('Choose a valid date for the postmark.','check');return}
    draft.date=$('ownDate').value;
    baseStatus();requestDraw();
  });
  $('shuffle').addEventListener('click',()=>{
    for(const key of ['scene','stamp','light'])draft[key]=(draft[key]+1+Math.floor(Math.random()*3))%4;
    chime();updatePanel();
  });
  $('homeStamp').addEventListener('click',()=>{
    draft.position=[...Ink.standard];chime();baseStatus();draw();
  });

  // Keep the entire stamp, postmark and cancellation inside the sheet.
  function moveStamp(x,y) {
    const maxY=x>=1250?798:695;
    draft.position=[Math.round(Math.min(1440,Math.max(160,x))),Math.round(Math.min(maxY,Math.max(190,y)))];
    requestDraw();
  }
  function positionFromEvent(event) {
    const rect=canvas.getBoundingClientRect();
    moveStamp((event.clientX-rect.left)*1600/rect.width,(event.clientY-rect.top)*1000/rect.height);
  }
  canvas.addEventListener('pointerdown',event=>{
    if(!creating || event.button!==0 || !event.isPrimary)return;
    activePointer=event.pointerId;canvas.setPointerCapture(activePointer);
    positionFromEvent(event);baseStatus();
  });
  canvas.addEventListener('pointermove',event=>{
    if(creating && event.pointerId===activePointer)positionFromEvent(event);
  });
  canvas.addEventListener('lostpointercapture',()=>{activePointer=null});
  canvas.addEventListener('keydown',event=>{
    if(!creating)return;
    const step=event.shiftKey?4:32;
    const dir={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[event.key];
    if(!dir)return;
    event.preventDefault();moveStamp(draft.position[0]+dir[0],draft.position[1]+dir[1]);
  });
  function save() {
    if(creating&&!$('ownDate').reportValidity())return;
    draw();
    const link=document.createElement('a');
    link.download='keepsake-'+(creating?draft.date:choices.date[runs[current].date])+'-'+(creating?'my-postcard':String(current+1).padStart(2,'0'))+'.png';
    link.href=canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
    chime(true);
  }
  function print() {
    if(creating) {save();return}
    const miss=mismatches();
    if(miss.length) {
      checked=true;updatePanel();chime();
      $('platen').classList.remove('failed');
      void $('platen').offsetWidth;
      $('platen').classList.add('failed');
      return;
    }
    restored.add(current);checked=false;
    render();
    $('finished').getContext('2d').drawImage(canvas,0,0);
    $('finished').setAttribute('aria-label',canvas.getAttribute('aria-label'));
    $('completion').textContent=allDone()?'All four postcards restored':'Restored · '+restored.size+' of 4';
    $('revealHeading').textContent=stories[current].title;
    $('letter').textContent=stories[current].letter;
    $('advanceText').textContent=allDone()?'Make my own':'Next note';
    $('reveal').showModal();chime(true);
  }
  $('action').addEventListener('click',print);
  $('advance').addEventListener('click',()=>{
    $('reveal').close();
    if(allDone())switchMode(true);
    else {
      let next=(current+1)%stories.length;
      while(restored.has(next))next=(next+1)%stories.length;
      goTo(next);
    }
    $('platen').scrollIntoView({block:'nearest'});
  });
  $('savePrint').addEventListener('click',save);
  $('help').addEventListener('click',()=>$('guide').showModal());
  $('restart').addEventListener('click',()=>$('resetDialog').showModal());
  document.querySelectorAll('dialog .close').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
  $('clear').addEventListener('click',()=>{
    $('resetDialog').close();restored.clear();runs=newRuns();draft=initialDraft();
    goTo(0);
  });
  render();
})();

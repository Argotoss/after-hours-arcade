(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const names = 'January February March April May June July August September October November December'.split(' ');
  const key = 'weather-drawer.2086.pages.v1';
  const icons = {
    photos:'<path d="M5 8v12h16V8zM2 14V4h15M6 17l4-4 3 3 3-2 4 4"/><circle cx="16" cy="11.5" r=".7"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.8 2.8 0 1 1 4.4 2.4q-1.7 1-1.7 2.2M12 17v.2"/>',
    restart:'<path d="M5 5v5h5M5 10a8 8 0 1 1 1 7"/>',
    zoom:'<circle cx="10.2" cy="10.2" r="6.8"/><path d="m15.6 15.6 5 5M7 10h6M10 7v6"/>',
    check:'<path d="m4.5 12 5 5L20 6"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    play:'<path d="M6 4v16l13-8z" fill="currentColor"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="1" fill="currentColor"/>',
    stamp:'<path d="M4 20h16M3 16h18v-2a3 3 0 0 0-3-3h-4c0-2 2-3 2-5a4 4 0 0 0-8 0c0 2 2 3 2 5H6a3 3 0 0 0-3 3z"/>',
    book:'<path d="M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
    letter:'<path d="M3 5h18v14H3zM4 6l8 7 8-7"/>'
  };
  const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  const pip = `<svg viewBox="0 0 112 106" aria-hidden="true" class="pip-drawing">
    <ellipse cx="57" cy="96" rx="38" ry="5" fill="#73451f" opacity=".16"/>
    <g stroke="#20393d" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">
      <path d="M37 78l-6 10q5 7 17 5l3-10m11 1 2 9q13 1 17-5l-7-10" fill="#e89c50"/>
      <path d="M37 56Q9 63 13 77q4 6 19-4M75 61Q97 73 99 48Q103 39 108 48Q111 83 77 79" fill="#efcb96"/>
      <rect x="28" y="48" width="56" height="38" rx="18" fill="#f3e8c9"/>
      <path d="M45 77h20" stroke="#698a86" stroke-width="5"/><path d="M56 77h9" stroke="#e16539"/>
      <g transform="rotate(-8 54 43)">
        <path d="M56 22L67 8"/><circle cx="69" cy="8" r="5" fill="#f46836"/>
        <rect x="7" y="29" width="93" height="24" rx="8" fill="#ec8040"/>
        <path d="M14 44Q14 15 53 15Q93 16 93 47Q93 66 54 66Q14 66 14 44Z" fill="#fff3d4"/>
        <path d="M23 45Q23 25 54 25Q85 25 85 45Q85 59 55 59Q23 58 23 45Z" fill="#183d44"/>
        <g fill="#b9f1d7" stroke="none"><rect x="36" y="35" rx="4" width="8" height="14"/><rect x="63" y="35" rx="4" width="8" height="14"/></g>
        <path d="M49 48q4 6 9 0" fill="none" stroke="#c6f2d5" stroke-width="2.4"/>
        <path d="M24 28q8-10 28-9" stroke="white" fill="none"/>
      </g>
    </g>
  </svg>`;
  $('pip').innerHTML = pip;
  $('postmark').innerHTML = `<svg viewBox="0 0 126 100" fill="none" stroke="currentColor" stroke-width="1.7">
    <defs><path id="rim" d="M12 52a38 38 0 1 1 76 0"/></defs>
    <g transform="rotate(-13 50 51)">
      <circle cx="50" cy="51" r="46"/><circle cx="50" cy="51" r="43" stroke-width=".8"/>
      <text fill="currentColor" stroke="none" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="bold" letter-spacing="1.4"><textPath href="#rim" startOffset="50%">MERROW BASIN</textPath></text>
      <path d="M17 52a33 33 0 0 1 66 0M37 55a13 13 0 0 1 26 0M50 32v7m-12-4 4 6m-13 2 7 4m26-12-4 6m13 2-7 4"/>
      <path d="M23 54q6-4 13 0t13 0 13 0 13 0M24 60q6-4 13 0t13 0 13 0 13 0M28 66q5-3 11 0t11 0 11 0 11 0"/>
      <text x="50" y="82" text-anchor="middle" letter-spacing="2" fill="currentColor" stroke="none" font-family="monospace" font-size="12" font-weight="bold">2086</text>
      <path d="M22 74l4 4m49 0 4-4"/>
    </g>
    <path d="M79 37q12 4 22-4t23-4M79 44q12 4 22-4t23-4M79 51q12 4 22-4t23-4M79 58q12 4 22-4t23-4"/>
  </svg>`;
  // A small reusable monochrome grain tile keeps the paper texture local and static.
  const tile = document.createElement('canvas');
  tile.width=tile.height=144;
  const ctx=tile.getContext('2d');
  if (ctx) {
    const noise=ctx.createImageData(144,144);
    for(let i=0;i<noise.data.length;i+=4) {
      const c=Math.floor(Math.random()*255);
      noise.data[i]=noise.data[i+1]=noise.data[i+2]=c;
      noise.data[i+3]=255;
    }
    ctx.putImageData(noise,0,0);
    document.documentElement.style.setProperty('--grain','url('+tile.toDataURL()+')');
  }
  $('chart').innerHTML = '<svg width="100%" height="100%" viewBox="0 0 1450 910" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.2">'+
    Array.from({length:18},(_,i)=>`<path transform="translate(${-i*12} ${-i*16})" d="M-50 637C396 451 50 349 362 271S656 56 510-89M-22 958C172 672 270 897 357 751S772 710 776 559"/><path transform="translate(${i*13} ${i*10})" d="M854-163C825 165 1146 131 1104 338S1249 533 1196 661S892 765 910 1056M1266-155C1207 176 1404 43 1590 260"/>`).join('')+'</svg>';

  let current=0, captions=true, feedback='', hintVisible=false;
  let unavailable=false;
  const solved=new Set();
  const picks=fieldBook.map(()=>({note:null,tape:null}));
  let saved=true;
  try {
    const restored=JSON.parse(localStorage.getItem(key)||'[]');
    if(Array.isArray(restored)) restored.forEach(i=>{if(Number.isInteger(i)&&i>=0&&i<12) solved.add(i)});
    if(solved.size&&solved.size<12) current=fieldBook.findIndex((_,i)=>!solved.has(i));
  } catch { saved=false }
  function save() {
    try {
      if(solved.size) localStorage.setItem(key,JSON.stringify([...solved]));
      else localStorage.removeItem(key);
      saved=true;
    } catch { saved=false }
  }

  // Never create audio until one of the explicit Listen buttons is used.
  let context=null, playing=null, generation=0;
  function playLabel(button,on=false) {
    button.classList.toggle('playing',on);
    button.innerHTML=icon(on?'stop':'play')+(on?'Stop':'Listen');
    button.setAttribute('aria-label',(on?'Stop ':'Listen to ')+button.dataset.label);
    button.closest('.recording').classList.toggle('spinning',on);
  }
  function hush() {
    generation++;
    if(playing) {
      const {mix,button,voices}=playing;
      playing=null;
      mix.disconnect();
      voices.forEach(v=>{try {v.stop()} catch {}});
      playLabel(button);
    }
  }
  async function listen(button) {
    const wasPlaying=playing?.button===button;
    hush();
    if(wasPlaying||document.hidden) return;
    const token=generation;
    try {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      context ||= new AudioEngine();
      if(context.state!=='running') await context.resume();
      if(token!==generation||document.hidden||!button.isConnected) return;
      const {timbre,score}=fieldBook[Number(button.dataset.play)];
      const mix=context.createGain();
      mix.gain.value=.12;
      mix.connect(context.destination);
      const voices=[];
      playing={button,mix,voices};
      playLabel(button,true);
      const base=context.currentTime+.025;
      const parts={
        bell:[[1,1],[2.015,.29],[3.92,.1]],
        wood:[[1,1],[1.64,.42],[3.3,.19]],
        air:[[1,1],[2,.09]], buzz:[[1,.8],[2,.29],[3,.22],[1.018,.16]],
        drop:[[1,1],[2,.14]], horn:[[1,.85],[2,.32],[3,.15]],
        pluck:[[1,1],[2,.28],[3,.12],[4,.05]]
      }[timbre];
      let tail=null,end=0;
      for(const [offset,hz,duration,to=hz,level=1] of score) {
        const at=base+offset,until=at+duration;
        for(const [ratio,volume] of parts) {
          const v=context.createOscillator(), envelope=context.createGain();
          const sustained=['horn','air','buzz'].includes(timbre)||timbre==='wood'&&duration>.4;
          v.type=timbre==='wood'||timbre==='buzz'?'triangle':'sine';
          v.frequency.setValueAtTime(hz*ratio,at);
          if(timbre==='wood'&&duration>.4){
            for(let step=1;step<=20;step++) v.frequency.linearRampToValueAtTime((hz+(to-hz)*step/20+(step%2)*18)*ratio,at+duration*step/20);
          } else v.frequency.exponentialRampToValueAtTime(to*ratio,until);
          const gain=envelope.gain;
          gain.setValueAtTime(.0001,at);
          gain.linearRampToValueAtTime(volume*level,at+(sustained ? .1 : .008));
          if(sustained) gain.linearRampToValueAtTime(volume*level*.76,until-.23);
          gain.exponentialRampToValueAtTime(.0001,until);
          v.connect(envelope).connect(mix);
          v.start(at); v.stop(until+.01); voices.push(v);
          if(until>end) {tail=v;end=until}
        }
      }
      tail.onended=()=>{if(token===generation) hush()};
    } catch {
      hush();
      captions=true; unavailable=true;
      feedback='I can’t play this tape here. The sound captions give you every clue.';
      drawPieces();
      showTip(true);
    }
  }
  function cassette(id,slot) {
    const {score}=fieldBook[id];
    const colors=['#68b8ac','#eba35c','#dc8270'];
    const bars=Array.from({length:39},(_,i)=>{
      const t=i*.055, peak=score.reduce((acc,[start,,length])=>Math.max(acc,t<start?0:Math.exp(-(t-start)*3/length)),0);
      const h=1.6+peak*(6+Math.abs(Math.sin(i*2))*7);
      return `<path d="M${48+i*2.35} ${23-h/2}v${h}" stroke="#3b4241" stroke-width="1.4" stroke-linecap="round"/>`;
    }).join('');
    const hub = x=>`<g transform="translate(${x} 49)"><circle r="12" fill="#182d35"/><circle r="8" fill="#e7dcbf"/><g class="reel"><circle r="5.6" fill="#413d36"/><circle r="5.5" stroke="#fff1d3" stroke-width="4" stroke-dasharray="2.4 3.36" fill="none"/></g></g>`;
    return `<svg class="cassette" aria-hidden="true" viewBox="0 0 160 99">
      <rect x="1" y="3" width="158" height="94" rx="8" fill="#543c34"/>
      <rect x="1" y="1" width="158" height="93" rx="7" fill="${colors[slot]}" stroke="#52473b" stroke-width="1.6"/>
      <path d="M5 67V10Q5 5 11 5H150" stroke="white" stroke-width="2.5" opacity=".5" fill="none"/>
      <rect x="11" y="10" width="138" height="60" rx="4" fill="#fff5da" stroke="#6b5744" stroke-width="1.2"/>
      <rect x="12" y="37" width="136" height="7" fill="${colors[slot]}"/><rect x="12" y="46" width="136" height="8" fill="#46514c"/>
      <rect x="12" y="56" width="136" height="6" fill="${colors[slot]}"/>
      <rect x="19" y="14" width="20" height="18" rx="3" fill="#363833"/>
      <text x="29" y="28" font-size="14" text-anchor="middle" fill="#ffefcc" font-family="monospace" font-weight="bold">${'ABC'[slot]}</text>
      ${bars}
      <rect x="25" y="33" width="110" height="32" rx="15" fill="#282d2c" stroke="#fff0cb" stroke-width="2"/>
      <rect x="61" y="40" width="38" height="18" rx="3" fill="#ab9a79"/>
      <path d="M62 40h8q5 8 0 18h-8zm36 0h-4q-6 10 0 18h4z" fill="#413734"/>
      ${hub(43)}${hub(117)}
      <path d="M21 94L30 75H130L139 94Z" fill="#483722" fill-opacity=".12" stroke="#544237" stroke-width="1.1"/>
      <path d="M26 94L33 79H127" stroke="#fff9cd" stroke-width="2" fill="none" opacity=".59"/>
      <g fill="#403931"><circle cx="43" cy="87" r="4.3"/><circle cx="117" cy="87" r="4.3"/><circle cx="58" cy="84" r="3"/><circle cx="102" cy="84" r="3"/></g>
      <path d="M70 87h20" stroke="#604535" stroke-width="3"/>
      ${[[7,7],[153,7],[7,87],[153,87]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="3.1" fill="#544937"/><path d="M-2-1.6L2 1.6" stroke="#e7e2c2" stroke-width="1.4"/></g>`).join('')}
    </svg>`;
  }
  const radio = '<span class="mark">'+icon('check')+'</span>';
  function recording(id,slot,readOnly=false) {
    const name=captions||readOnly?fieldBook[id].sound:'Tape '+ 'ABC'[slot];
    const media=cassette(id,slot)+'<span class="tape-title">'+name+'</span>';
    return `<div class="recording">
      ${readOnly?'<div class="kept-tape">'+media+'</div>':`<button class="tape" aria-label="Choose ${name}" data-tape="${id}" aria-pressed="false">${media}${radio}</button>`}
      <button class="listen" data-play="${id}" data-label="${name}" aria-label="Listen to ${name}" ${unavailable?'disabled':''}>${icon('play')}Listen</button>
    </div>`;
  }
  const slip = id=>`<button class="slip" data-note="${id}" aria-pressed="false">${radio}<span class="ink">${fieldBook[id].note}</span></button>`;
  function drawPieces() {
    const item=fieldBook[current], complete=solved.size===12;
    if(solved.has(current)) {
      $('pieces').setAttribute('aria-label','Restored memory');
      $('pieces').innerHTML=`<div class="restored">
        <div class="kept-head"><span class="eyebrow">Field album &nbsp; / &nbsp; ${String(current+1).padStart(2,'0')}</span>
        <span class="seal">${icon('check')} Restored</span></div>
        <div class="slip kept"><span class="ink">${item.note}</span></div>
        <div class="kept-recording">${recording(current,item.tapes.indexOf(current),true)}</div>
        <div class="recollection"><h3 tabindex="-1" id="recalled">${names[current]} ${item.day}, 2086</h3>
        <p>${item.story}</p><div class="signature">— Nell</div></div>
        <button id="next" class="primary">${complete?icon('letter')+'Read Nell’s letter':'Next memory'+icon('arrow')}</button>
      </div>`;
    } else {
      $('pieces').setAttribute('aria-label','Loose notes and tapes');
      $('pieces').innerHTML=`<div class="part notes" role="group" aria-labelledby="note-title">
          <h3 id="note-title"><span class="step">1</span>Match a note</h3>
          <div class="slips">${item.notes.map(slip).join('')}</div>
        </div>
        <div class="part tapes" role="group" aria-labelledby="tape-title">
          <div class="tape-heading">
            <h3 id="tape-title"><span class="step">2</span>Match a tape</h3>
            <button id="captions" aria-label="Sound captions" aria-pressed="${captions}" title="Show or hide sound captions" ${unavailable?'disabled':''}><span>CC</span> Captions ${captions?'on':'off'}</button>
          </div>
          <div class="tape-row">${item.tapes.map((id,i)=>recording(id,i)).join('')}</div>
        </div>
        <button id="restore" class="primary">${icon('stamp')} Restore memory</button>`;
      updateChoices();
    }
  }
  function updateChoices() {
    const choice=picks[current];
    for(const type of ['note','tape']) {
      $('pieces').querySelectorAll('[data-'+type+']').forEach(button=>{
        button.setAttribute('aria-pressed',String(+button.dataset[type]===choice[type]));
      });
    }
    $('restore').setAttribute('aria-disabled',String(choice.note===null||choice.tape===null));
  }
  function showTip(announce=false) {
    const choice=picks[current];
    let tip='I’m Pip. A year fell out of Nell’s album! Find a note and a tape for each picture.';
    if(feedback) tip=feedback;
    else if(solved.has(current)) tip=solved.size===12?'All twelve memories are back. Nell left a letter tucked inside the cover.':'That’s a match! Turn the page or pick another month.';
    else if(hintVisible) tip=fieldBook[current].hint;
    else if(choice.note!==null&&choice.tape!==null) tip='Both pieces are ready. Restore the memory to check your match.';
    else if(choice.note!==null) tip='Now pick the tape that fits the sound in your note. You can use the captions.';
    else if(choice.tape!==null) tip='Which note describes both the picture and the sound you picked?';
    else if(current||solved.size) tip='Look closely at the picture. One note fits the scene and gives you a sound clue.';
    $('tip').textContent=tip;
    $('hint').textContent=solved.has(current)?'Album':hintVisible?'Got it':'Ask Pip';
    $('hint').setAttribute('aria-label',solved.has(current)?'View album':hintVisible?'Hide hint':'Ask Pip for a hint');
    $('tip').classList.toggle('feedback',!!feedback);
    if(announce) $('status').textContent=tip;
  }
  function drawPage(focus=false,fromTabs=false) {
    hush(); feedback='';hintVisible=false;
    const item=fieldBook[current];
    $('date').textContent=String(item.day).padStart(2,'0')+' '+names[current]+' 2086';
    $('weather').textContent=item.weather;
    $('scene').src=weatherPrint(current);
    $('scene').alt=item.alt;
    $('place').textContent=item.place;
    $('photo').setAttribute('aria-label','Enlarge picture of '+item.place+'. '+item.alt);
    $('progress').innerHTML=`${solved.size} / 12<span> restored</span>`;
    $('collection').setAttribute('aria-label',`View album, ${solved.size} of 12 restored`);
    $('months').innerHTML=names.map((name,i)=>`<button class="month" data-month="${i}" aria-label="${name}, ${solved.has(i)?'restored':'unmatched'}" ${i===current?'aria-current="page"':''}><span>${name.slice(0,3)}</span>${solved.has(i)?icon('check'):''}</button>`).join('');
    drawPieces();
    showTip();
    if(focus) {
      const target=fromTabs?$('months').children[current]:$('weather');
      target.focus({preventScroll:true});
      $('status').textContent=`${names[current]}. ${item.weather}. ${item.alt} ${$('tip').textContent}`;
      if(window.matchMedia('(max-width: 800px)').matches||window.scrollY>0) window.scrollTo(0,0);
    }
  }
  function restore() {
    const choice=picks[current];
    if(choice.note===null||choice.tape===null) {
      feedback=choice.note===null?'Choose a handwritten note first.':'Pick a cassette by its picture or caption.';
      showTip(true);
      $('pieces').querySelector(choice.note===null?'[data-note]':'[data-tape]').focus();
      return;
    }
    hush(); hintVisible=false;
    const noteFits=choice.note===current, tapeFits=choice.tape===current;
    if(!noteFits||!tapeFits) {
      if(!noteFits) choice.note=null;
      if(!tapeFits) choice.tape=null;
      feedback=noteFits?'Keep that note! The sound doesn’t fit yet. Try another tape.':tapeFits?'The tape is right. Try another note that fits the picture.':'Neither piece belongs here. Look at the picture again, or ask me for a hint.';
      updateChoices();
      showTip(true);
      // Keep feedback in sight on small screens.
      $('pieces').querySelector(!noteFits?'[data-note]':'[data-tape]').focus({preventScroll:true});
      if(window.matchMedia('(max-width: 800px)').matches) $('tip').scrollIntoView({block:'center'});
      return;
    }
    solved.add(current);save();drawPage();
    $('recalled').focus({preventScroll:true});
    $('status').textContent=`Memory restored. ${solved.size} of 12. ${fieldBook[current].story}`;
    if(window.matchMedia('(max-width: 800px)').matches) $('pieces').scrollIntoView({block:'start'});
  }
  function modal(type,html) {
    hush();
    $('dialog').className=type;
    $('modal-content').innerHTML=html;
    if(!$('dialog').open) $('dialog').showModal();
    $('dialog').scrollTop=0;
    $('dismiss').focus({preventScroll:true});
  }
  function help() {
    modal('guide',`
      <div class="guide-brand">${pip}<span class="eyebrow">Merrow Basin · 2086</span></div>
      <h2 id="modal-title">How to play</h2>
      <p>I’m Pip, a tiny robot. I help Nell Vey, an acoustic engineer. Each month she saved a day of weather for her brother Milo. Then I pulled the drawer out too far.</p>
      <ol>
        <li><b>Look at the picture.</b> Press it to see a larger print and a description.</li>
        <li><b>Choose a note</b> that describes what you see. Read it for a sound clue.</li>
        <li><b>Press a cassette to choose it.</b> Captions let you play in silence. Listen previews a tape. For an extra challenge, hide the captions.</li>
        <li><b>Restore the memory.</b> Any correct piece stays in place. Ask Pip for a hint anytime.</li>
      </ol>
      <p class="fine">Use Tab and Enter or Space. Left and right arrows change months. Press ? for help and Escape to close. ${saved?'This browser can keep your restored pages.':'Progress stays in this open window.'}</p>
      <button class="primary" data-close>Back to the album ${icon('arrow')}</button>`);
  }
  function gallery() {
    modal('gallery',`
      <p class="eyebrow">Merrow Basin &nbsp; / &nbsp; 2086</p>
      <h2 id="modal-title">Nell’s field album</h2>
      <p>${solved.size} of 12 memories restored. Choose a month to turn the page.</p>
      <div class="contact-sheet">${names.map((name,i)=>`<button data-month="${i}" aria-label="${name}, ${solved.has(i)?'restored':'unmatched'}">
        ${solved.has(i)?`<img width="112" height="78" src="${weatherPrint(i)}" alt="">`:`<span>${String(i+1).padStart(2,'0')}</span>`}${name}</button>`).join('')}</div>
      ${solved.size===12?'<button id="letter" class="primary">'+icon('letter')+'Read Nell’s letter</button>':''}`);
  }
  function letter() {
    modal('letter',`<p class="eyebrow">31 December 2086 &nbsp; · &nbsp; Merrow Basin</p>
      <h2 id="modal-title">For Milo</h2>
      <p>I spent the year pointing a microphone at the weather. Tonight I played the tapes in order.</p>
      <p>There’s your coat in January. Your boots in February. In July, just before that great long note, you take a little breath for the whale.</p>
      <p>I thought I was making you a record of the place we live. It turns out I made a record of you standing next to me.</p>
      <p class="signature">Love, Nell</p>
      <button id="year" class="primary">${icon('book')} View the whole year</button>`);
  }
  function restart() {
    modal('reset',`<p class="eyebrow">The Weather Drawer</p><h2 id="modal-title">Start the year over?</h2>
      <p>This puts all the notes and tapes back in the drawer and clears your matches for all twelve months.</p>
      <div class="actions"><button data-close>Keep playing</button><button class="primary" id="confirm">${icon('restart')}Restart</button></div>`);
  }
  function turn(i,fromTabs=false) {
    if($('dialog').open) $('dialog').close();
    current=(i+12)%12;
    drawPage(true,fromTabs);
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    const data=button.dataset;
    if('month' in data) return turn(Number(data.month),!!button.closest('.tabs'));
    if('close' in data) return $('dialog').close();
    if('play' in data) return listen(button);
    if('note' in data||'tape' in data) {
      const type='note' in data?'note':'tape';
      const choice=picks[current];
      choice[type]=choice[type]===+data[type]?null:+data[type];
      feedback=''; hintVisible=false;
      updateChoices();showTip(true);
      return;
    }
    switch(button.id) {
      case 'photo':
        modal('enlarged',`<h2 id="modal-title">${fieldBook[current].weather}</h2><img src="${$('scene').src}" alt=""><p>${fieldBook[current].alt}</p>`); break;
      case 'hint':
        if(solved.has(current)) return gallery();
        feedback='';hintVisible=!hintVisible;showTip(true);break;
      case 'captions':
        captions=!captions; hush(); drawPieces();$('captions').focus({preventScroll:true});break;
      case 'restore': restore(); break;
      case 'next':
        if(solved.size===12) return letter();
        for(let i=1;i<=12;i++) if(!solved.has((current+i)%12)) return turn(current+i);
        break;
      case 'help': help();break;
      case 'collection': case 'year': gallery();break;
      case 'letter': letter(); break;
      case 'dismiss': $('dialog').close();break;
      case 'restart':restart();break;
      case 'confirm':
        solved.clear();picks.forEach(p=>{p.note=null;p.tape=null});captions=true;save();turn(0);break;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||$('dialog').open) return;
    if(e.key==='?') {e.preventDefault();help()}
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();turn(current+(e.key==='ArrowRight'?1:-1),!!e.target.closest('.tabs'));
    } else if(e.key==='Escape') hush();
  });
  function visibility() {
    document.body.classList.toggle('paused',document.hidden);
    if(document.hidden) pause();
  }
  function pause() {
    hush();
    if(context?.state==='running') context.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',pause);
  drawPage();
  visibility();
})();

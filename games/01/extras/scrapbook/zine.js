(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const stage=get('stage'), pop=get('pop'), live=get('announce');
  get('doodles').innerHTML=Ink.doodles();
  const names=['Moon','Fish','Star'];
  const feet=['Flippers','Skates','Tentacles'];
  const stations=['92.3','104.7','107.9'];
  const acts=['Drums','Lights','Dance'];
  const order=Ink.signs;
  const knockText=order.map(i=>names[i]).join(', ');
  const fresh=()=>({page:0,shoe:-1,flipped:false,fm:-1,down:[true,false,true],hits:0,miss:-1,bits:0});
  let state=fresh();
  const repaired=()=>!state.down.some(Boolean);
  const speak=s=>{live.textContent=s};
  const focus=(id,scroll=false)=>{
    const el=get(id);
    if(!el)return;
    el.focus({preventScroll:true});
    if(scroll)el.scrollIntoView({block:'nearest'});
  };
  const button=(action,body,cl='',attrs='')=>`<button type="button" class="${cl}" data-action="${action}" ${attrs}>${body}</button>`;
  const arrow='<svg viewBox="0 0 34 22" aria-hidden="true"><path fill="currentColor" d="M0 8h22L15 0h8l11 11-11 11h-8l7-8H0z"/></svg>';
  const cta=(label,action='next')=>button(action,`<span>${label}</span>${arrow}`,'cta','id="continue"');
  const label=i=>`<kbd aria-hidden="true">${i+1}</kbd>`;
  const attrs=i=>`id="piece${i}" data-index="${i}" aria-keyshortcuts="${i+1}"`;
  const note=(msg,cl='')=>`<p class="note ${cl}">${msg}</p>`;
  const message=(title,msg,cl='')=>`<div class="reply ${cl}"><strong>${title}</strong><p>${msg}</p></div>`;
  const win=(heading,words,go)=>`<div class="win"><div class="rubber">✓ Patched!</div><h2>${heading}</h2><p>${words}</p>${cta(go)}</div>`;
  const openSfx=[330,494,660], doneSfx=[392,494,587,784];
  let ac, enabled=false;
  const voices=new Set();
  function silence(){
    for(const osc of voices)osc.stop();
    voices.clear();
  }
  function play(notes,step=.09){
    if(!enabled || !ac || document.hidden)return;
    if(ac.state==='suspended')ac.resume().catch(()=>{});
    silence();
    const start=ac.currentTime+.012;
    notes.forEach((hz,i)=>{
      if(!hz)return;
      const osc=ac.createOscillator(), gain=ac.createGain(), t=start+i*step;
      osc.type=i%3?'triangle':'square';
      osc.frequency.setValueAtTime(hz,t);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(i%3 ? .07 : .025,t+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,t+step*1.65);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t);osc.stop(t+step*1.8);
      voices.add(osc);
      osc.onended=()=>{voices.delete(osc);osc.disconnect();gain.disconnect()};
    });
  }
  function soundUI(){
    const b=get('sound');
    const icon=enabled?'M12 7q3 3 0 6M15 4q6 6 0 12':'M13 8l5 5M18 8l-5 5';
    b.innerHTML=`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h3l5-4v14l-5-4H2Z${icon}"/></svg><span>Sound ${enabled?'on':'off'}</span>`;
    b.setAttribute('aria-pressed',String(enabled));
    b.title=`Turn sound ${enabled?'off':'on'} (M)`;
  }
  function sound(){
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!ac)ac=new Context();
      enabled=!enabled;
      if(enabled){ac.resume().catch(()=>{});play([440,660,880])}
      else {silence();ac.suspend().catch(()=>{})}
      soundUI();
    }catch{
      enabled=false;soundUI();
      dialog('No speaker','<p>This browser can’t play the little synth sounds. Every clue is also printed on the page.</p>');
    }
  }
  function visibility(){
    document.documentElement.classList.toggle('paused',document.hidden);
    if(!ac)return;
    if(document.hidden)ac.suspend().catch(()=>{});
    else if(enabled)ac.resume().catch(()=>{});
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pageshow',visibility);

  function front(){
    return `<article class="front">
      <h1 class="sr" id="headline" tabindex="-1">The Missing Zine</h1>
      ${button('next',Ink.cover(),'cover','aria-label="Open The Missing Zine, issue seven, Pier Special"')}
      <section class="mail">
        <div class="envelope">
          <div class="postmark" aria-hidden="true"><span>28 AUG 04</span><span>BY GULL</span></div>
          ${button('stamp',Ink.stamp(),'stamp','aria-label="Peek under the octopus stamp" title="Peel me!"')}
          <div class="mailer-tag">Special delivery</div>
          <h2>You’ve got<br><em>gull mail.</em></h2>
          <p>They boarded up the pier in ’91. So who’s been playing the drums underneath it?</p>
          <div class="scraps">${Ink.scraps()}</div>
          <p class="mission">Mend three torn pages. Follow the noise.</p>
          ${cta('Open the zine')}
        </div>
      </section>
    </article>`;
  }
  const corner=(num,caption)=>`<div class="slug"><span class="number">${num}</span><span>${caption}</span><i></i></div>`;
  function spread({num,tag,title,art,alt,caption,contents,extra,flag}){
    return `<article class="spread issue${state.page}">
      <section class="plate">
        ${corner(num,tag)}
        <h1 id="headline" tabindex="-1">${title}</h1>
        <div class="frame" ${alt?`role="img" aria-label="${alt}"`:''}>${art}</div>
        <div class="caption"><span>${caption}</span></div>
      </section>
      <section class="notes">
        <div class="ruler"><span>${flag}</span><i></i><span>BB • 04</span></div>
        <div class="content">${contents}</div>
        <div class="footnote">${button('secret','✷ '+extra,'aside-link')}<span>✂</span></div>
      </section>
    </article>`;
  }
  const footNews=[
    ['FLAP FLAP FLAP','He slaps out a perfect drum solo, then gets overtaken by a pram.'],
    ['SKRRRRT!','A mixtape pops out of his left skate.'],
    ['Eight legs!','All eight immediately apply for separate library cards. Still no wheels.']
  ];
  function poster(){
    const s=state.shoe;
    const art=Ink.poster(s);
    const alt=s<0?'A huge gull in headphones on the pier. The bottom of his poster is torn away.':
      `A gull wearing headphones and ${feet[s].toLowerCase()}. ${s===1?'A cassette tumbles out.':''}`;
    const choices=feet.map((f,i)=>button('shoe',
      `<span class="patch">${Ink.piece(i)}</span><span class="choice-text">${label(i)}${f}</span>`,
      'choice'+(s===i?' picked':''),attrs(i)+` aria-pressed="${i===s}"`)).join('');
    const contents=s===1?win('Bootleg!','A cassette pops out of his left skate. Someone’s written <b>“For the kid who heard the drums”</b> across the case.','Play side B'):
      `<h2>Find his feet.</h2>${note('“Last seen rolling downhill. Left eight tiny wheel marks.”','witness')}
      <p>Pick a scrap to patch the poster.</p>
      <div class="choices">${choices}</div>
      ${s<0?'':message(...footNews[s])}`;
    return spread({num:'01',tag:'Lost &amp; found',title:'Gull at large',art,alt,
      caption:s===1?'Caught on tape. Literally.':'Suspect approx. one loaf tall.',
      contents,extra:'Read the small print',flag:'Page 1 of 3'});
  }
  const radioNews=[
    ['Shipping forecast','Tonight, light showers of haddock. Take a frying pan.'],
    ['A voice cuts in','Bring your worst face to photo booth four.'],
    ['All requests, all gulls','Six hundred birds request the sound of one crisp packet opening.']
  ];
  function radio(){
    const f=state.fm;
    const art=Ink.radio(f);
    const alt=['Fish rain onto a boombox.','An octopus in sunglasses pops up behind the radio.','The gull has taken over the station.'][f]||'A silver cassette radio on the pier at sunset.';
    const dial=stations.map((n,i)=>button('tune',`${label(i)}${n}`,'preset'+(i===f?' picked':''),attrs(i)+` aria-label="${n} FM" aria-pressed="${i===f}"`)).join('');
    const flip=button('flip',`${Ink.tape(state.flipped)}<span>↻ Flip cassette</span>`,'tape'+(state.flipped?' flipped':''),`id="flip" aria-label="${state.flipped?'Back of cassette. FM 104.7.':'Side B. Two seconds.'} Flip cassette" aria-keyshortcuts="T"`);
    const contents=f===1?`<div class="win"><div class="rubber">✓ On air!</div><h2>“Psst, kid.”</h2>
      <p>“Good ears. The way in is hidden in <b>photo booth four.</b> Bring your worst face.”</p>
      ${note('Then eight hands clap in perfect time.')}
      ${cta('Find booth 4')}</div>`:
      `<h2>Pirate radio.</h2><p>Two seconds of tape. A whisper. “My frequency’s on the back of the torn label.”</p>
      ${flip}<div class="presets" role="group" aria-label="Choose an FM station">${dial}</div>
      ${f<0?'':message(...radioNews[f])}`;
    return spread({num:'02',tag:'Local airwaves',title:'Side B',art,alt,
      caption:f<0?'A portable record of bad decisions.':stations[f]+' FM  /  '+['Wet weather','Live below deck','Bird calls'][f],
      contents,extra:'Check the batteries',flag:'Page 2 of 3'});
  }
  function photos(){
    const fixed=repaired();
    const strips=state.down.map((down,i)=>{
      const part=Ink.strip(i);
      if(fixed)return `<span class="whole">${part}</span>`;
      return button('turn',`<span class="slice${down?' down':''}">${part}</span><span class="turn-hint">${label(i)} ↻</span>`,
        'strip',attrs(i)+` aria-label="Turn strip ${i+1}. Sky at the ${down?'bottom':'top'}. ${names[order[i]]} sign."`);
    }).join('');
    const art=Ink.negative()+`<div class="photo${fixed?' fixed':''}" ${fixed?`role="img" aria-label="A whale under a pier. Three signs from left to right. ${knockText}."`:'role="group" aria-label="Torn photograph"'}>${strips}</div>`;
    const keys=names.map((n,i)=>button('knock',`${Ink.symbol(i)}<span class="choice-text">${label(i)}${n}</span>`,'choice plank',attrs(i))).join('');
    const tally=order.map((v,i)=>`<span>${i<state.hits?Ink.symbol(v):'·'}</span>`).join('');
    const contents=fixed?`<h2>Secret knock.</h2>
      <p>Three signs glow under the pier. Tap the planks in the order you see them, <b>left to right.</b></p>
      <span class="sr">Signs from left to right. ${knockText}.</span>
      <div class="tally" role="img" aria-label="${state.hits} of 3 correct">${tally}</div><div class="choices">${keys}</div>
      ${state.miss<0?'':message('A crab unfolds a note.','“Keep the good knocks. Try '+['the left','the middle','the right'][state.hits]+' sign next.”')}`:
      `<h2>What a mess.</h2><p>You pull the curtain. Flash! Out come three torn strips of <b>somewhere else.</b></p>
      ${note('“For best results, keep the sky up and the sea down.”')}
      <p>Tap a strip on the photo to turn it halfway around.</p>
      <div class="meter" role="img" aria-label="${state.down.filter(v=>!v).length} of 3 strips upright">${state.down.map(d=>`<span>${d?'↻':'✓'}</span>`).join('')}</div>`;
    return spread({num:'03',tag:'Four poses • 20p',title:'Booth four',art,alt:'',
      caption:fixed?'On the back in tiny ink, “Knock here.”':'The flash smells faintly of chips.',
      contents,extra:'Look behind the curtain',flag:fixed?'Last knock':'Page 3 of 3'});
  }
  const partyLines=[
    'An octopus picks up eight sticks. Four are breadsticks. The beat is immaculate.',
    'The lighthouse bends down to join in. Every last sequined sock lights up.',
    'You invent a dance called the Wet Sock. By the second chorus, everyone knows it.'
  ];
  function party(){
    const all=state.bits===7;
    const art=Ink.party(state.bits);
    const alt='A crowd dances under a mirror ball on the back of a whale.'+
      (state.bits&1?' An octopus plays drums.':'')+(state.bits&2?' Beams of colored light fan out.':'')+(state.bits&4?' You are dancing with them.':' An empty spot is marked for you.');
    const actions=acts.map((n,i)=>button('party',`${label(i)}${n}${state.bits&(1<<i)?' ✓':''}`,'preset'+(state.bits&(1<<i)?' picked':''),attrs(i)+` aria-label="${n}${state.bits&(1<<i)?', joined':''}"`)).join('');
    const contents=all?`<div class="win"><div class="rubber">The end ✷</div>
      <h2>The bay lifts three feet.</h2><p>The whale’s dancing too.</p>
      ${note('Before you go, you fold a fresh copy for the next kid who hears the drums.')}
      ${cta('Play again','new')}</div>`:
      `<h2>A ballroom.<br>On a whale.</h2><p>Night workers, new kids, anyone who’s ever eaten chips alone. Every Saturday, they meet here at low tide.</p>
      <p><b>They saved you a spot.</b> Join in.</p>
      <div class="presets acts">${actions}</div>
      ${state.bits?message('Encore!',partyLines[state.last]):''}`;
    return spread({num:'★',tag:'The missing centrefold',title:'Low Tide Club',art,alt,caption:all?partyLines[state.last]:'Tonight, everybody’s on the list.',
      contents,extra:'Check the guest list',flag:all?'Pass it on':'Join all three'});
  }
  const screens=[front,poster,radio,photos,party];
  const hints=[
    'Open the zine to begin. The octopus stamp has a secret, too.',
    'The witness counted eight wheel marks. Try the roller skates.',
    'Flip the pink cassette to read the station number, then tune the radio to 104.7 FM.',
    'Turn the strips that have the sky at the bottom. Once they line up, knock '+knockText.toLowerCase()+'.',
    'Try all three ways to join the party. A tick means you’ve done that one.'
  ];
  const secrets=[
    ['Return to sender','Under the stamp, in very tiny writing, “If undeliverable, please feed postbird one chip. He will try again.”','The gull has a chip in his beak.'],
    ['By order of the council','This gull is legally a bus. Anyone under twelve may ride free. Please signal before alighting.','The gull rolls up to a bus stop with windows in his side.'],
    ['Battery compartment','There are no batteries. Just two very warm potatoes in tiny sleeping bags.','Potatoes asleep under striped blankets.'],
    ['Out of order','Someone has been stapling passport photos of the moon to the curtain. In the last one, she blinks.','Three portraits of a blinking crescent moon.'],
    ['Guest list','Tonight’s guests include a retired foghorn, the entire night bus, the sea, and you. The sea brought a plus-one.','A small fish arrives in a top hat.']
  ];
  function draw(target,changed=false){
    stage.innerHTML=screens[state.page]();
    if(changed){
      stage.firstElementChild.classList.add('arrive');
      window.scrollTo(0,0);
    }
    if(target)focus(target,!changed);
    if(!changed){
      const reply=stage.querySelector('.reply');
      if(reply)reply.scrollIntoView({block:'nearest'});
    }
  }
  function changePage(page){
    state.page=page;
    draw('headline',true);
    if(page===4){
      play([392,494,587,784,0,784,880,988,1175],.115);
      speak('The pier opens. Welcome to the Low Tide Club. Join the drums, lights and dance.');
    }else{
      play(openSfx);
      speak(['The Missing Zine.','Find the missing feet.','Find the pirate station.','Turn the torn strips upright.'][page]);
    }
  }
  function dialog(title,content,confirm=false){
    pop.innerHTML=`<div class="popup"><div class="mailer-tag">The Missing Zine</div>
      <h2 id="pop-title">${title}</h2>${content}
      <div class="dialog-actions">${button('resume',confirm?'Keep playing':'Back to the zine','cta','autofocus')}
      ${confirm?button('new','Start over','reset'):''}</div></div>`;
    pop.showModal();
  }
  function help(){
    dialog('How to play',`<p>Repair three pages to find the source of the drums. Try anything. Odd guesses turn up extra stories.</p>
    <p>Click or tap, or use <b>Tab</b> and <b>Enter</b>. <b>1–3</b> pick the matching scraps, strips or buttons. <b>T</b> flips the tape. <b>→</b> continues when a page is done.</p>
    <p><b>M</b> switches sound. <b>?</b> opens help. <b>Esc</b> closes this note.</p>
    <details><summary>Hint for this page</summary><p>${hints[state.page]}</p></details>`);
  }
  function secret(){
    const [head,text,alt]=secrets[state.page];
    play([740,987,1479],.07);
    dialog(head,`<div class="snapshot" role="img" aria-label="${alt}">${Ink.secret(state.page)}</div><p>${text}</p>`);
  }
  function choose(action,i){
    const target='piece'+i;
    if(action==='shoe'){
      state.shoe=i;
      play([[330,247,330,247],doneSfx,[165,196,233,277,330,392,466,554]][i]);
      draw(i===1?'continue':target);
      speak(i===1?'Patched. A cassette pops out of his skate. Play side B.':footNews[i].join('. '));
    }else if(action==='flip'){
      state.flipped=!state.flipped;
      play([262,392],.06);draw('flip');
      speak(state.flipped?'FM 104.7.':'Side B. Two seconds.');
    }else if(action==='tune'){
      state.fm=i;
      play([[988,740,494,330,247],[294,370,440,587,0,740,587],[880,660,0,880,660]][i]);
      draw(i===1?'continue':target);
      speak(radioNews[i].join('. '));
    }else if(action==='turn'){
      state.down[i]=!state.down[i];
      if(repaired()){
        play(doneSfx);draw('piece0');
        speak('Photo restored. Knock on the planks from left to right. '+knockText+'.');
      }else{
        play(state.down[i]?[392,294]:[392,494]);draw(target);
        speak('Strip '+(i+1)+'. Sky at the '+(state.down[i]?'bottom.':'top.'));
      }
      stage.querySelectorAll('.slice,.whole')[i].classList.add('twist');
    }else if(action==='knock'){
      const good=order[state.hits]===i;
      state.miss=good?-1:i;
      if(good)state.hits++;
      if(state.hits===order.length){changePage(4);return}
      play(good?[[440],[587],[330]][i]:[165,130],.11);
      draw(target);
      speak(good?state.hits+' of 3 correct.':'Keep the good knocks. Try the '+['left','middle','right'][state.hits]+' sign next.');
    }else if(action==='party'){
      state.bits|=1<<i;
      state.last=i;
      const all=state.bits===7;
      play(all?[294,370,440,587,494,440,370,440,587,740,880,1175]:[
        [98,0,123,98,0,196,123,98],[659,784,988,1319,1568],[392,0,494,587,784,659,587,494]
      ][i],.11);
      draw(all?'continue':target);
      speak(partyLines[i]+(all?' The bay lifts three feet. The whale’s dancing too. The end.':''));
    }
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button[data-action]');
    if(!b||document.hidden)return;
    const action=b.dataset.action;
    if(pop.open&&!pop.contains(b))return;
    if(action==='sound')sound();
    else if(action==='help')help();
    else if(action==='resume')pop.close();
    else if(action==='stamp'||action==='secret')secret();
    else if(action==='restart')dialog('Start over?','<p>Return to the cover and put all the scraps back in their envelope.</p>',true);
    else if(action==='new'){
      if(pop.open)pop.close();
      state=fresh();changePage(0);
    }else if(action==='next')changePage(state.page+1);
    else choose(action,Number(b.dataset.index));
  });
  document.addEventListener('keydown',event=>{
    if(pop.open||event.ctrlKey||event.metaKey||event.altKey||event.repeat||document.hidden)return;
    const key=event.key.toLowerCase();
    let b;
    if(key==='?')b=document.querySelector('[data-action="help"]');
    else if(key==='m')b=get('sound');
    else if(key==='t')b=get('flip');
    else if(key==='arrowright'&&state.page<4)b=get('continue');
    else if(['1','2','3'].includes(key))b=get('piece'+(Number(key)-1));
    if(b){event.preventDefault();b.click()}
  });
  soundUI();draw();visibility();
})();

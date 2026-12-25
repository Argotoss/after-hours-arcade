(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const stamp = t => '23:' + (10+Math.floor(t));
  const {stops}=chart;
  const fares=stops.filter(s=>!s.sample);
  const samples=stops.filter(s=>s.sample);
  const orchard=stops.find(s=>s.name==='Orchard Row');
  const stories=[
    {
      title:'Travelling alone', print:'tin',
      body:'A boy with an empty lunch tin asks Iona how old you have to be to sail alone.<br>“Depends,” she says. “How old are you?”<br>“Nine.”<br>“Nine.”'
    },
    {
      title:'Two for one', print:'bread',
      body:'The baker pays her fare with two hot rolls. Iona pockets one and offers the other to the boy. He eats it standing up, careful to keep his tin empty.'
    },
    {
      title:'A small repair', print:'cello',
      body:'A man with a cello case sits beside the boy. My brother. By the time the lock opens, the catch on the lunch tin works again. Milo clicks it twice, just to show off.'
    },
    {
      title:'The return fare', print:'pear',
      body:'The boy needs both hands to carry his tin up the steps. Milo slips something into my coat pocket. By the time I get home the whole lining smells of pears.'
    }
  ];
  const evidence={
    12:{
      audio:'Three quick bells. A low iron groan. The engine keeps turning underneath it.',
      site:'A lock gate. Three bells meant the channel was clear.',
      hint:'Those three rings came from the lock. The engine never slowed. Try another diamond.'
    },
    24:{
      audio:'The engine cuts out. A chain rattles down. Two hollow knocks. A little metal catch clicks shut.',
      site:'A row of garden steps, eight metres below the present waterline.'
    },
    34:{
      audio:'Two hollow knocks. A pause. Two more, exactly the same distance apart. Water still hisses past the hull.',
      site:'An iron channel marker. Its clapper swung with each wave.',
      hint:'The buoy keeps knocking after we pass it. Listen for a chain before the two knocks.'
    }
  };

  let t=0, selected=null, view='note', mic=false, old=false, solved=false;
  const seen=new Set(), rejected=new Set();
  let playing=false, animation=0, previousTime=0;
  const visible=s=>!s.sample || mic || old || (solved && s===orchard);
  const marks=()=>stops.filter(visible);
  const nextAfter=pos=>marks().find(s=>s.t>pos);
  const prevBefore=pos=>marks().filter(s=>s.t<pos).pop();
  const nextFare=()=>fares.find(s=>!seen.has(s.t) && s.t>t) || fares.find(s=>!seen.has(s.t));
  const nextSample=()=>samples.find(s=>s.t>t && !rejected.has(s.t)) || samples.find(s=>!rejected.has(s.t)) || samples[0];
  const complete=()=>solved && seen.size===4;

  // Audio is opt-in. Each mark has an equivalent printed description.
  let context=null, sound=false;
  const sources=new Set();
  function silence(){
    for(const node of sources) node.stop();
    sources.clear();
  }
  function tone(hz,delay,length,volume,type='sine'){
    const start=context.currentTime+delay;
    const voice=context.createOscillator(), envelope=context.createGain();
    voice.type=type;
    voice.frequency.value=hz;
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(volume,start+.009);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+length);
    voice.connect(envelope).connect(context.destination);
    sources.add(voice);
    voice.onended=()=>{sources.delete(voice);voice.disconnect();envelope.disconnect()};
    voice.start(start);voice.stop(start+length+.02);
  }
  function cue(s){
    if(!sound || document.hidden) return;
    silence();
    if(s && s.sample && mic){
      if(s.t===12){
        for(const delay of [0,.19,.38]) {tone(790,delay,.42,.045);tone(1260,delay,.3,.018)}
        tone(82,.42,1.35,.04,'triangle');
      }else if(s===orchard){
        for(let i=0;i<11;i++)tone(1040+i%3*317,.043*i,.08,.019,'triangle');
        for(const delay of [.59,.91]) {tone(178,delay,.21,.08,'triangle');tone(405,delay,.14,.037)}
        tone(1077,1.32,.095,.028,'triangle');
      }else{
        for(const delay of [0,.22,.93,1.15])tone(370,delay,.42,.055,'triangle');
      }
    }else if(s && !s.sample){
      tone(167,0,.95,.055);
      tone(250,0,.79,.023);
    }else{
      tone(468,0,.26,.033);
    }
  }
  function setSound(enabled){
    silence();
    sound=enabled;
    $('sound').setAttribute('aria-pressed',String(enabled));
    $('sound').innerHTML=icon(enabled?'sound':'mute')+'<span>Sound '+(enabled?'on':'off')+'</span>';
  }
  $('sound').onclick=()=>{
    if(sound){setSound(false);return}
    try {
      if(!context) context=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state==='suspended') context.resume().catch(()=>setSound(false));
      setSound(true);
      cue(selected);
    } catch {
      setSound(false);
      $('sound').disabled=true;
      $('sound').title='Audio unavailable. All clues have captions.';
    }
  };

  for(const s of stops){
    const button=document.createElement('button');
    button.className='point'+(s.lower?' lower':'')+(s.sample?' sample':'');
    button.style.left=s.x/8+'%';
    button.style.top=s.y/3.6+'%';
    button.innerHTML='<span class="dot"></span><span class="caption"></span>';
    button.onclick=()=>jump(s);
    $('points').append(button);
    s.button=button;
  }
  function updateMap(){
    $('mic').setAttribute('aria-pressed',String(mic));
    $('old').setAttribute('aria-pressed',String(old));
    chart.layers(old,mic,solved);
    for(const s of stops){
      const b=s.button;
      const found=solved && s===orchard;
      b.hidden=!visible(s);
      const label=s.sample && !old && !found?stamp(s.t):s.name;
      b.lastElementChild.textContent=label;
      b.setAttribute('aria-label',(s.sample && !old && !found?'Recording':s.name)+' at '+stamp(s.t)+(found?', fifth stop':''));
      b.classList.toggle('sample',!!s.sample && !found);
      b.classList.toggle('visited',seen.has(s.t)||found);
      b.classList.toggle('rejected',rejected.has(s.t));
    }
  }
  function updateTime(){
    chart.position(t);
    if($('seek').getAttribute('aria-valuetext')!==stamp(t)){
      $('time').textContent=stamp(t);
      $('seek').value=Math.floor(t);
      $('seek').setAttribute('aria-valuetext',stamp(t));
    }
    $('needle').style.left=(t*2.5)+'%';
    $('prev').disabled=t<=0;
    $('next').disabled=t>=40;
    for(const s of stops){
      const here=Math.abs(s.t-t)<.001;
      s.button.classList.toggle('current',here);
      if(here) s.button.setAttribute('aria-current','location');
      else s.button.removeAttribute('aria-current');
    }
  }
  const action=document.createElement('button');
  action.className='primary';
  const collection=document.createElement('button');
  $('action').append(action);
  $('collection').append(collection);
  function ticket(source,serial,title,body,print,detail,kicker,signature){
    $('source').textContent=source;
    $('serial').textContent=serial;
    $('record').innerHTML='<span class="sr">'+source+' · '+serial+'</span>'+
      (print?engraving(print):'')+
      (kicker?'<div class="kicker">'+kicker+'</div>':'')+
      '<h2>'+title+'</h2><p>'+body+'</p>'+
      (signature?'<p class="signature">— '+signature+'</p>':'')+
      (detail?'<p class="detail">'+detail+'</p>':'');
  }
  function button(label,fn,symbol='arrow'){
    action.innerHTML=label+icon(symbol);
    action.onclick=fn;
  }
  function footer(){
    let count=$('collection').querySelector('.punches');
    if(!count){
      count=document.createElement('span');
      count.className='punches';
      $('collection').prepend(count);
    }
    count.innerHTML='Fares '+seen.size+'/4 &nbsp;'+fares.map(s=>'<i aria-hidden="true" class="'+(seen.has(s.t)?'used':'')+'"></i>').join('');
    collection.innerHTML=(solved?'Fifth stop':'Nell’s note')+icon(solved?'check':'arrow');
    collection.onclick=()=>solved?jump(orchard):showNote();
  }
  function showNote(){
    pause();view='note';selected=null;render();
  }
  function note(){
    const clue='Look for a rattling chain and <strong>two hollow knocks</strong>. Match a sound on <strong>Deck mic</strong> to a place on <strong>Old chart</strong>.';
    ticket('Nell’s notebook','№ 181087','A fifth stop',
      'Milo, I heard the gangway drop five times on my tape. Iona’s timetable lists four stops. Where else did she tie up?',
      'seal',clue,null,'Nell');
    if(mic||old) button('Inspect first diamond',()=>jump(samples[0]));
    else if(nextFare()) button(seen.size?'Read next fare':'Read first fare',()=>jump(nextFare()));
    else button('Show recordings',()=>toggleLayer('mic'),'mic');
  }
  function fare(s){
    const story=stories[s.fare];
    const hint=solved?'The fifth landing is marked on Nell’s copy of the chart.':
      mic||old?'The diamonds mark three places to check. Look for a chain followed by two hollow knocks.':
      'Choose a round stop to read a fare, or turn on <strong>Deck mic</strong> to follow the sounds.';
    ticket(s.name,stamp(s.t)+' · N7',story.title,story.body,story.print,hint,'Fare 0'+(s.fare+1)+' / 04');
    if(nextFare()) button('Read next fare',()=>jump(nextFare()));
    else if(solved) button('Read Milo’s reply',showReply);
    else if(mic||old) button('Inspect a diamond',()=>jump(nextSample()));
    else button('Show recordings',()=>toggleLayer('mic'),'mic');
  }
  function sample(s){
    const item=evidence[s.t], wrong=rejected.has(s.t);
    const title=old?s.name:'Recording 0'+(1+samples.indexOf(s));
    if(solved && s===orchard){discovery();return}
    const body=mic?item.audio:item.site;
    let hint=mic&&old?'<strong>Old chart</strong> &nbsp;'+item.site:
      mic?'Add <strong>Old chart</strong> to see what stood here before the reservoir rose.':
      'Add <strong>Deck mic</strong> to check for a chain and two hollow knocks.';
    if(wrong && mic && old) hint='<strong>Keep looking.</strong> '+item.hint;
    ticket(mic?'Deck mic':'Old chart',stamp(s.t)+' · N7',title,body,null,hint,mic&&old?'Sound + survey':null);
    if(solved) button('Return to the fifth stop',()=>jump(orchard));
    else if(!mic) button('Add deck mic',()=>toggleLayer('mic'),'mic');
    else if(!old) button('Add old chart',()=>toggleLayer('old'),'chart');
    else if(wrong) button('Check next recording',()=>jump(nextSample()));
    else button('Mark this stop',()=>{
      pause();t=s.t;
      if(s===orchard) solved=true;
      else rejected.add(s.t);
      render();
    },'check');
  }
  function discovery(){
    const hint=complete()?'All four fares collected. There’s a reply on the back of the last ticket.':
      'Nell marked the tree on her private chart. Read the remaining fares to find Milo’s reply.';
    ticket('Fifth stop found','23:34 · N7','Orchard Row',
      'The steps are eight metres underwater. The old pear tree still breaks the surface. Iona laid the gangway in the fork and held it steady while the boy filled his tin.',
      'tree',hint);
    if(complete()) button('Read Milo’s reply',showReply);
    else button('Read next fare',()=>jump(nextFare()));
  }
  function showReply(){
    pause();view='reply';selected=null;render();
  }
  function reply(){
    ticket('Milo’s reply','19 Oct 2087','One for you',
      'Nell, he gave me a pear for fixing the catch. I put it in your coat because I knew you’d stand at the sink to eat it. Just like Mum, elbows out, juice all the way down to her wrists.',
      'pear','Four fares, five landings. The tree stays on our copy.',null,'Milo');
    button('Back to Orchard Row',()=>jump(orchard));
  }
  function underway(){
    const next=nextAfter(t);
    const label=next.sample && !old && !(solved && next===orchard)?'a recorded sound':next.name;
    ticket('Under way',stamp(t)+' · N7','Between stops',
      'The engine settles into one long note. The next mark is '+label+' at '+stamp(next.t)+'.',
      'seal','Drag the timeline, choose a mark on the chart, or press Play to follow the crossing.');
    button('Jump to '+stamp(next.t),()=>jump(next));
  }
  function render(){
    updateMap();updateTime();playLabel();footer();
    if(view==='note') note();
    else if(view==='reply') reply();
    else if(!selected) underway();
    else if(selected.sample) sample(selected);
    else fare(selected);
  }
  function select(s,withAudio=true){
    selected=s;
    view='route';
    if(s && !s.sample)seen.add(s.t);
    if(s && withAudio)cue(s);
    render();
  }
  function jump(s){
    if(!s)return;
    pause();t=s.t;select(s);
  }
  function toggleLayer(layer){
    pause();
    if(layer==='mic') mic=!mic;
    else old=!old;
    const here=marks().find(s=>s.t===t);
    if(here && here.sample) select(here);
    else if(selected && !visible(selected)) select(here||null,false);
    else render();
  }
  $('mic').onclick=()=>toggleLayer('mic');
  $('old').onclick=()=>toggleLayer('old');
  $('prev').onclick=()=>jump(prevBefore(t));
  $('next').onclick=()=>jump(nextAfter(t));
  $('seek').addEventListener('input',()=>{
    pause();t=Number($('seek').value);
    select(marks().find(s=>s.t===t)||null);
  });
  // Make short taps on narrow screens forgiving without changing one-minute keyboard steps.
  $('seek').addEventListener('pointerup',()=>{
    if(selected)return;
    const near=marks().find(s=>Math.abs(t-s.t)===1);
    if(near)jump(near);
  });
  function playLabel(){
    const name=playing?'Pause crossing':t===40?'Replay crossing':'Play crossing';
    $('play').setAttribute('aria-label',name);
    $('play').title=name;
    $('play').innerHTML=icon(playing?'pause':'play');
  }
  function pause(){
    cancelAnimationFrame(animation);
    playing=false;
    playLabel();
    silence();
  }
  // One minute of the log per second. Stop at an active clue for inspection.
  function frame(now){
    if(!playing || document.hidden){pause();return}
    const dt=Math.max(0,Math.min((now-previousTime)/1000,.2));
    previousTime=now;
    const next=nextAfter(t);
    if(next && t+dt>=next.t){
      t=next.t;
      if(next.sample || t===40) pause();
      select(next);
    }else{
      t=Math.min(t+dt,40);
      updateTime();
    }
    if(playing)animation=requestAnimationFrame(frame);
  }
  function play(){
    if(playing){pause();return}
    if(document.hidden)return;
    if(t>=40)t=0;
    const here=marks().find(s=>s.t===t);
    if(here)select(here);
    else if(view!=='route')select(null);
    playing=true;playLabel();
    previousTime=performance.now();
    animation=requestAnimationFrame(frame);
  }
  $('play').onclick=play;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);

  const dialog=$('dialog');
  function openDialog(restarting){
    pause();
    $('dialog-title').textContent=restarting?'Start over?':'Find the fifth stop';
    $('instructions').innerHTML=restarting?
      '<p>Clear the fare punches and chart marks from this replay? Sound will switch off.</p>':
      '<p>Nell Vey, an acoustic engineer, was testing the deck mic on Iona Pell’s night ferry when she heard an extra landing. Help her brother Milo find it.</p>'+
      '<p class="detail"><strong>Replay.</strong> Choose the round stops to read four fares. Play follows the boat. Drag the timeline to go straight to a minute.</p>'+
      '<p class="detail"><strong>Compare.</strong> Turn on Deck mic and Old chart. The replay pauses at diamonds. Find the chain rattle followed by two hollow knocks. Mark the matching stop. You can try again.</p>'+
      '<p class="detail"><strong>Keys.</strong> Tab to a control and press Enter. Outside the slider, ← and → skip between marks. On the slider, they move one minute. Escape closes this guide.</p>'+
      '<p class="detail">Every sound has a caption. This is a private copy. Nothing is sent or saved.</p>';
    $('confirm').textContent=restarting?'Restart crossing':'Back to the boat';
    $('confirm').onclick=()=>{
      dialog.close();
      if(!restarting)return;
      seen.clear();rejected.clear();
      t=0;mic=false;old=false;solved=false;
      setSound(false);showNote();
      action.focus({preventScroll:true});
    };
    dialog.showModal();
  }
  $('guide').onclick=()=>openDialog(false);
  $('restart').onclick=()=>openDialog(true);
  $('close').onclick=()=>dialog.close();
  document.addEventListener('keydown',e=>{
    if(dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.target===$('seek'))return;
    if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
      e.preventDefault();jump(e.key==='ArrowRight'?nextAfter(t):prevBefore(t));
    }else if(e.key===' ' && !e.target.closest('button')){
      e.preventDefault();if(!e.repeat)play();
    }
  });
  render();
})();

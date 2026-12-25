'use strict';

(() => {
  const S=Station, $=id=>document.getElementById(id);
  const two=n=>String(n).padStart(2,'0');
  const clamp=(n,max)=>Math.min(max,Math.max(0,Math.round(n)));
  const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#i-'+id+'"/></svg>';
  const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const storeKey='morrow.ghost-signal.1', backupKey=storeKey+'.previous';
  const drawer=$('drawer'),content=$('drawer-content');
  const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const hasExtras=typeof Shortwave!=='undefined';
  if(hasExtras)S.channels.spare=Shortwave.channel;
  let s=S.fresh(), mounted='',mode='',panelTape='',toastTask,storage=true,badSave=false;
  let receiver, lastTick=0,playing=null,stamp=0,run=0, pendingFile;
  let dirty=false,saveLater,stored=null,conflict=false;
  const pressTimes=[];
  const ticks=Array.from({length:18},()=>document.createElement('i'));
  $('receiver-label').closest('.panel').querySelector('.meter').append(...ticks);

  function announce(message) { $('announce').textContent=message; }
  function toast(message) {
    $('toast').textContent=message;$('toast').hidden=false;
    clearTimeout(toastTask);
    toastTask=setTimeout(()=>{$('toast').hidden=true;},3750);
  }
  function setStorage() {
    $('save-status').classList.toggle('error',!storage||badSave);
    $('save-status').querySelector('span').textContent=badSave?'Check save':storage?'Saved locally':'Session only';
  }
  function load() {
    let source;
    try{source=localStorage.getItem(storeKey);}
    catch{storage=false;}
    stored=source??null;
    if(source) {
      try{s=S.restore(JSON.parse(source));}
      catch{badSave=true;}
    }
    setStorage();
  }
  function save() {
    clearTimeout(saveLater);dirty=false;
    if(badSave||conflict)return;
    try{
      if(localStorage.getItem(storeKey)!==stored){
        conflict=true;storage=false;
        setStorage();toast('Another tab saved a different shift. This one is available in Notebook → Saves.');return;
      }
      const next=JSON.stringify(s);
      localStorage.setItem(storeKey,next);stored=next;storage=true;
    }
    catch{storage=false;}
    setStorage();
  }
  function deferSave() {
    dirty=true; clearTimeout(saveLater);
    saveLater=setTimeout(save,165);
  }
  function backup() {
    if(conflict)return false;
    if(badSave)return true;
    try{
      if(localStorage.getItem(storeKey)!==stored)return false;
      const snapshot=JSON.stringify(s);
      localStorage.setItem(backupKey,snapshot);
      return localStorage.getItem(backupKey)===snapshot;
    }catch{return !storage && stored===null;}
  }
  function previous() {
    try{return S.restore(JSON.parse(localStorage.getItem(backupKey)));}catch{return null;}
  }
  function updateClock() {
    const [hour,minute]=S.times[s.night-1].split(':').map(Number);
    const t=(hour*3600+minute*60+s.elapsed)%86400;
    $('clock').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(two).join(':');
  }
  function printSlip(){
    const aux=FarBank.active(s);
    const key=aux?'far-'+[s.far.stage,s.far.mark,s.far.choice,s.call,FarBank.seed(s)].join('-'):s.surveyOn?'after-'+s.route+'-'+s.survey:S.getLetter(s);
    if($('paper').dataset.slip===key)return;
    $('paper').dataset.slip=key;
    const [who,text]=aux?['auto',FarBank.letter(s)]:s.surveyOn?['auto',Afterlight.brief(s).message]:S.letters[key];
    const identified=aux&&!['hunt','phase'].includes(s.far.stage);
    $('contact').textContent=aux?identified?'Sable':'Open circuit':s.surveyOn?'Afterlight':S.contacts[who].name;
    $('job').textContent=aux?'Far Bank · AUX':s.surveyOn?'Signal '+(s.survey+1)+' of 3':S.contacts[who].job;
    $('message').textContent=text;
    $('stamp').textContent=S.times[s.night-1];
    if(identified)far.portrait();else Instruments.portrait(who);
    if(!lessMotion.matches && mounted) $('paper').animate([{opacity:.3,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  }
  function updateTuner() {
    const r=receiver=S.receive(s), number=S.frequency(s.freq);
    Instruments.showDigits(number);
    $('lock').className='pilot '+r.color;
    $('lock').querySelector('span').textContent=r.label;
    $('tuning-status').textContent=r.text;
    $('tuner-line').className='tuner-line '+r.color;
    $('fine-display').textContent='Δ '+(r.delta>0?'+':r.delta<0?'−':'')+Math.abs(r.delta)+' kHz';
    $('db').textContent='−'+Math.abs(r.db)+' dB';
    ticks.forEach((v,i)=>v.classList.toggle('lit',i<Math.round(18*(104+r.db)/106)));
    $('frequency-range').value=s.freq;
    $('frequency-range').setAttribute('aria-valuetext',number+' megahertz. '+r.text+'. Offset '+r.delta+' kilohertz.');
    $('gain-range').value=s.gain;
    $('gain-value').textContent=s.gain;
    $('tune-knob').style.setProperty('--angle',s.freq*.72-340+'deg');
    $('gain-knob').style.setProperty('--angle',s.gain*2.8-140+'deg');
    for(const id of ['wide','narrow'])$(id).setAttribute('aria-pressed',String(id===s.filter));
    $('objective').textContent=S.objective(s);
    const aux=FarBank.active(s),vanishing=!aux&&s.night===4&&!s.ending;
    const absence=vanishing ? s.decision==='silent'?Math.min(1,s.gain/33):S.ready(s)?1:s.field==='Wren'?Math.max(0,1-Math.abs(S.channels.last.at-s.freq)/160)*.88:0 :0;
    $('paper').style.setProperty('--absence',absence);
    $('contact').setAttribute('aria-label',absence>.82?'The sender’s name has vanished':$('contact').textContent);
    $('objective-label').textContent=aux?'Far Bank':s.surveyOn?'Afterlight':s.ending?'After hours':'Objective';
    const extra=r.locked&&r.p.note&&!S.has(s,r.p.id);
    const action=aux?FarBank.action(s,r):FarBank.waiting(s,r)?'Record':s.report?'Report':s.surveyOn?'Record':s.decision==='silent'&&!s.ending&&!s.gain?'Cut link':extra?'Record':s.ending?'Ending':S.ready(s)?'Reply':'Record';
    $('record').querySelector('span').textContent=action;
    $('record').title=action+' (R)';
    if(r.locked && action!=='Record')$('tuning-status').textContent=aux?'Far Bank · '+action:action==='Reply'?'Loop saved · reply':action==='Report'?'Report ready':'Tape saved';
    if(r.locked && r.p.note && S.has(s,r.p.id) && action==='Record')$('tuning-status').textContent='Local tape · replay';
    $('record').classList.toggle('armed',action!=='Record'||r.locked);
    Instruments.drawSpectrum(s,r,false);
    Radio.update(s,r,drawer.open);
  }
  function render() {
    far.switchLabel();
    updateClock(); $('night').textContent=two(s.night);
    $('notebook').querySelector('i').hidden=!s.unread;
    $('volume').value=s.volume; $('vol-label').textContent=s.volume;Radio.volume(s.volume);
    printSlip();
    $('target-name').textContent=s.field;
    const f=S.fields[s.field];
    $('coords').textContent=f.ra+'  /  '+f.dec;
    $('tracking').textContent=FarBank.active(s)?'Auxiliary':s.night===3&&S.bearings(s)?'Fix found':'Tracking';
    Instruments.drawChart(s);
    const key=[s.field,s.night,s.ending,s.call,s.far?.active,s.far?.stage,s.far?.mark,FarBank.fate(s)].join('/');
    if(key!==mounted){Landscape.draw($('vista'),s);mounted=key;}
    updateTuner();
  }
  function mount(name) {
    const changed=s.field!==name;
    s.field=name;render();save();
    if(changed)announce('Tracking '+name+'. '+S.objective(s)+' '+receiver.text+'.');
  }
  function cycle(step) {mount(S.names[(S.names.indexOf(s.field)+step+S.names.length)%S.names.length]);}
  function adjust(k,val) {
    const was=receiver.label;
    s[k]=k==='filter'?val:clamp(val,k==='freq'?1000:100);
    updateTuner();deferSave();
    if(was!==receiver.label)announce(receiver.label+'. '+receiver.text);
  }
  function setAudioUi() {
    $('sound').innerHTML=icon(Radio.enabled?'sound':'mute')+'<span>Sound '+(Radio.enabled?'on':'off')+'</span>';
    $('sound').setAttribute('aria-pressed',String(Radio.enabled));
    $('sound').setAttribute('aria-label',Radio.enabled?'Mute sound':'Enable sound');
    $('volume-box').hidden=!Radio.enabled;
    if($('tape-sound'))$('tape-sound').innerHTML=icon(Radio.enabled?'sound':'mute')+(Radio.enabled?'Mute':'Sound off');
  }
  async function toggleAudio() {
    try{
      await Radio.toggle();
      setAudioUi();
      if(Radio.enabled && s.volume===0)toast('Volume is at zero. Raise it under Sound.');
      if(Radio.enabled && playing)startPlayback(playing.code,playing.el,playing.duet,playing.pitch,playing.gaps,playing.pair);
    }catch{toast('Sound is unavailable. Every clue is visible on the instruments.');}
  }
  function wirePanel() {
    for(const name of S.names) {
      const b=document.createElement('button');
      b.type='button'; b.id='target-'+name;b.className='star';
      b.setAttribute('aria-label','Track '+name);
      b.innerHTML='<span class="ring"></span><span class="target-text">'+name+'</span>';
      b.addEventListener('click',()=>mount(name));$('targets').append(b);
    }
    $('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1);
    $('wide').onclick=()=>adjust('filter','wide');$('narrow').onclick=()=>adjust('filter','narrow');
    $('frequency-range').oninput=e=>adjust('freq',+e.target.value);
    $('gain-range').oninput=e=>adjust('gain',+e.target.value);
    for(const [id,direction] of [['minus',-1],['plus',1]]){
      const b=$(id);
      let wait,repeat;
      function stop(){clearTimeout(wait);clearInterval(repeat);b.classList.remove('pressed');}
      b.onpointerdown=e=>{
        if(e.button!==0)return;
        stop();b.setPointerCapture(e.pointerId);b.classList.add('pressed');
        const step=()=>adjust('freq',s.freq+direction*(e.shiftKey?10:1));
        step();wait=setTimeout(()=>{repeat=setInterval(step,65);},380);
      };
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=stop;
      b.onclick=e=>{if(!e.detail)adjust('freq',s.freq+direction);};
      document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    }
    for(const [id,k] of [['tune-knob','freq'],['gain-knob','gain'],['scope-area','freq']]){
      const el=$(id);
      let point;
      const tune=e=>{
        if(!point || e.pointerId!==point.id)return;
        if(id==='scope-area'){
          const box=el.getBoundingClientRect();
          let n=clamp(1000*(e.clientX-box.left)/box.width,1000);
          const peak=receiver.peaks.find(p=>Math.abs(p.at-n)<(s.night===1?17:10));
          if(peak&&!e.shiftKey)n=peak.at;
          adjust(k,n);
        }else{
          const sensitivity=k==='freq'?(e.shiftKey?.28:2.1):.56;
          adjust(k,point.start+(e.clientX-point.x+point.y-e.clientY)*sensitivity);
        }
      };
      el.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        e.preventDefault();el.setPointerCapture(e.pointerId);
        point={x:e.clientX,y:e.clientY,start:s[k],id:e.pointerId};
        if(id==='scope-area')tune(e);
      };
      el.onpointermove=tune;el.onpointercancel=el.onlostpointercapture=el.onpointerup=()=>{point=null;};
      el.addEventListener('wheel',e=>{
        if(!e.deltaY||e.ctrlKey)return;
        e.preventDefault();adjust(k,s[k]-Math.sign(e.deltaY)*(e.shiftKey?10:1));
      },{passive:false});
    }
    $('sound').onclick=toggleAudio;
    $('winding').onclick=far.open;
    $('volume').oninput=e=>{s.volume=+e.target.value;$('vol-label').textContent=s.volume;Radio.volume(s.volume);deferSave();};
    $('record').onclick=record;$('playback').onclick=playback;
    $('notebook').onclick=()=>notebook('log');
    $('save-status').onclick=()=>notebook('saves');
    $('help').onclick=help;
    $('hint').onclick=hint;
    $('close').onclick=close;
    drawer.addEventListener('cancel',e=>{e.preventDefault();close();});
    drawer.addEventListener('click',e=>{
      const b=drawer.getBoundingClientRect();
      if(e.target===drawer&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))close();
    });
    content.addEventListener('click',e=>{
      const b=e.target.closest('button[data-action]');
      if(b&&!b.disabled)command(b.dataset.action,b.dataset.id,b);
    });
    document.addEventListener('keydown',keys);
    $('save-file').addEventListener('change',readFile);
  }
  function keys(e) {
    if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
    const k=e.key.toLowerCase(),control=e.target;
    if(control.tagName==='TEXTAREA'||control.id==='volume'||control.id==='shelf-search')return;
    if(drawer.open){
      if(mode==='far')far.key(e);
      if(mode==='compose'){
        if(['.','0','-','1','backspace'].includes(k)){
          e.preventDefault();if(!e.repeat)edit(k==='backspace'?'back':k==='.'||k==='0'?'0':'1');
        }else if(k==='h')command('inlineHint');
      }
      if(k==='m'&&!e.repeat)toggleAudio();
      if(k===' ' && control.tagName!=='BUTTON'&&$('main-strip')){e.preventDefault();playCurrent();}
      return;
    }
    if(['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
      e.preventDefault();
      const prop=k==='arrowleft'||k==='arrowright'?'freq':'gain';
      adjust(prop,s[prop]+(k==='arrowleft'||k==='arrowdown'?-1:1)*(e.shiftKey?10:1));
      return;
    }
    if(e.repeat)return;
    const shortcuts={
      a:()=>cycle(-1),d:()=>cycle(1),m:toggleAudio,f:()=>adjust('filter',s.filter==='wide'?'narrow':'wide'),
      r:record,n:()=>notebook('log'),h:hint,'?':help,' ':playback,b:far.open
    };
    if(k===' '&&control.tagName==='BUTTON')return;
    if(Object.hasOwn(shortcuts,k)){e.preventDefault();shortcuts[k]();}
  }
  // The recorder and all station paperwork share a single keyboard-contained dialog.
  const button=(action,label,id='',cls='')=>'<button type="button" class="act '+cls+'" data-action="'+action+'" data-id="'+id+'">'+label+'</button>';
  const prose=text=>'<p class="prose">'+text+'</p>';
  const section=text=>'<h3 class="section-label">'+text+'</h3>';
  const row=html=>'<div class="actions">'+html+'</div>';
  const audioBtn=()=>'<button class="act small" type="button" data-action="sound" id="tape-sound">'+icon(Radio.enabled?'sound':'mute')+(Radio.enabled?'Mute':'Sound off')+'</button>';
  function show(view,sub,title,html,keep=false) {
    far.cleanup();
    const scroll=content.scrollTop;
    stopPlayback();mode=view;$('toast').hidden=true;
    $('drawer-section').textContent=sub;$('drawer-title').textContent=title;
    content.innerHTML=html;drawer.dataset.mode=view;
    if(!drawer.open)drawer.showModal();
    $('close').focus({preventScroll:true});content.scrollTop=keep?scroll:0;
    Radio.update(s,receiver,true);
  }
  function close() {
    far.cleanup();
    stopPlayback();mode='';panelTape='';pendingFile=null;
    drawer.close();content.replaceChildren();save();
    receiver=S.receive(s);Radio.update(s,receiver,false);
  }
  function strip(code,id='',style='') {
    return '<div class="pulse-strip '+style+'" '+(id?'id="'+id+'" ':'')+'role="img" aria-label="'+
      [...code].map(c=>c==='1'?'long':c==='0'?'short':'blank').join(', ')+'">'+
      [...code].map((c,i)=>'<span class="cell '+(c==='1'?'long':c==='0'?'short':'blank')+'" data-index="'+i+'"><i></i></span>').join('')+'</div>';
  }
  function tapeStrip(code,label='Recorded loop') {
    return '<div class="tape-display"><div class="tape-header"><span>'+label+'</span>'+
      '<span class="tape-buttons">'+button('preview',icon('play')+'Play','','small')+audioBtn()+'</span></div>'+
      strip(code,'main-strip')+'</div>';
  }
  function startPlayback(code,el,duet=false,pitch=1,gaps=[],pair=null) {
    stopPlayback();
    if(!el||!code)return;
    const times=[0];
    for(let i=0;i<code.length;i++){
      const gap=duet && i<3?(s.cadence[i]||900):(gaps[i]||420);
      times.push(times[i]+Math.min(1100,Math.max(260,gap)));
    }
    playing={code,el,duet,times,start:performance.now(),index:-1,pitch,gaps,pair:pair?{...pair,index:-1}:null};
    Radio.tape(code,times,duet,pitch,pair?.code);
    stepPlayback(performance.now());
    clearTimeout(run);run=setTimeout(frame,40);
  }
  function stopPlayback() {
    if(playing){
      playing.el.querySelectorAll('.playing').forEach(cell=>cell.classList.remove('playing'));
      playing.pair?.el.querySelectorAll('.playing').forEach(cell=>cell.classList.remove('playing'));
      playing.pair?.lamp?.setAttribute('opacity','0');
      if(playing.duet && $('constellation'))Resonance.draw($('constellation'),s);
      playing=null;
    }
    Radio.clear();
  }
  function stepPlayback(now) {
    if(!playing)return;
    const p=playing;
    const elapsed=now-p.start-(p.pair?84:0);
    if(p.pair){
      const local=now-p.start,cell=p.times.findLastIndex(t=>local>=t);
      const current=cell>=0&&cell<p.pair.code.length&&local-p.times[cell]<(p.pair.code[cell]==='1'?325:154)?cell:-1;
      if(p.pair.index!==current){
        p.pair.index=current;
        [...p.pair.el.children].forEach((el,i)=>el.classList.toggle('playing',i===current));
      }
    }
    const idx=p.times.findLastIndex(t=>elapsed>=t);
    if(idx<0)return;
    if(idx>=p.code.length){stopPlayback();return;}
    const current=(elapsed-p.times[idx]<(p.code[idx]==='1'?325:154))?idx:-1;
    if(p.index!==current){
      p.el.querySelectorAll('.playing').forEach(cell=>cell.classList.remove('playing'));
      p.index=current;
      p.pair?.lamp?.setAttribute('opacity',current===-1?'0':'.93');
      if(p.duet && $('constellation'))Resonance.draw($('constellation'),s,current);
      if(current!==-1)p.el.children[current]?.classList.add('playing');
    }
  }
  function playCurrent(){
    const idx=panelTape.startsWith('find-')?Number(panelTape.slice(5)):-1;
    const code=idx<0?S.codes(s,panelTape):Afterlight.channel({route:Math.floor(idx/3),survey:idx%3}).code;
    startPlayback(code,$('main-strip'));
  }
  function record() {
    const r=receiver;
    if(FarBank.active(s)){far.record(r);return;}
    if(FarBank.waiting(s,r)){far.catchReturn();return;}
    if(s.report){report();return;}
    if(s.surveyOn && r.locked && r.p.id==='afterlight'){findAfterlight();return;}
    if(!s.ending&&s.decision==='silent'&&s.gain===0){
      S.conclude(s,'silent');save();render();epilogue();return;
    }
    if(r.locked&&r.p.note&&!S.has(s,r.p.id)) {
      S.capture(s,r.p.id);save();render();tape(r.p.id,true);return;
    }
    if(s.ending&&!s.surveyOn){epilogue();return;}
    if(S.ready(s)&&!s.surveyOn){openReply();return;}
    if(r.locked&&r.p.note){if(s.far)s.far.mainTape='';s.lastTape=r.p.id;s.listen=-1;save();tape(r.p.id,false,true);return;}
    if(!r.locked){
      const msg=s.gain===0?'Raise the gain to bring the receiver back.':r.on?r.text+'.':(r.lead.note?'This field carries only local sounds. '+S.objective(s):'Click the tall peak or drag Tuning to '+S.frequency(r.lead.at)+' MHz.');
      toast(msg);announce(msg);return;
    }
    S.capture(s,r.p.id);save();render();
    if(s.night===2 && S.ready(s))arrival();
    else if(S.ready(s))compose(true);
    else tape(r.p.id,true);
  }
  function playback() {
    if(FarBank.active(s)){far.playback();return;}
    if(s.far?.mainTape){far.listenReturn(s.far.mainTape);return;}
    if(s.listen>=0){playFind(s.listen);return;}
    if(s.lastTape){tape(s.lastTape,false,true);return;}
    show('empty','Tape deck  /  Standby','No recordings yet',
      prose('Lock onto a peak, then press Record. The deck will catch one complete loop. You can play it here with the sound off and read each pulse as it lights up.')+
      row(button('hint','Show a hint')+button('close','Back to receiver','','primary')));
  }
  function tape(id,captured=false,auto=false) {
    const t=s.archive.find(t=>t.id===id);
    if(!t)return;
    panelTape=id;
    const ch=S.channels[id],code=S.codes(s,id);
    let html='<div class="metadata">'+ch.field+' &nbsp; / &nbsp; '+S.frequency(t.freq)+' MHz &nbsp; / &nbsp; '+t.filter+' &nbsp; / &nbsp; Gain '+t.gain+'</div>';
    html+=tapeStrip(code,'Tape '+two(s.archive.indexOf(t)+1));
    if(ch.note) {
      const story=hasExtras?Shortwave.entry(s,id):null;
      html+=story?section(escapeText(story.heading))+prose(escapeText(story.body))+'<div class="lead">'+escapeText(story.clue)+'</div>':prose(ch.note);
      html+=row(button('book','All tapes','tapes')+button('close','Keep listening','','primary'));
    }else if(id==='lark'||id==='kite'){
      html+=prose(id==='lark'?'A thin voice, one beat in every other slot. These are the three knocks you heard on Wren. The tape head marks them <b>HERE</b>.':'The sound of a bell on the water. One long, two short. The old signal to <b>CROSS</b> the lake. It fits in the even slots.');
      if(captured)html+='<div class="lead warning">The carrier goes flat as the reel stops. The tape is the only place that sound still exists.</div>';
      html+=strip(id==='lark'?'0_1_0_':'_1_0_0')+prose(S.bearings(s)?'Both bearings are on the chart. Look for the star where the two lines cross.':'One bearing plotted. Catch the other relay to complete the fix.');
      html+=row(button('book','All tapes','tapes')+button('close','Return to chart','','primary'));
    }else{
      const brief={first:FarBank.fate(s)?'The visitor heard HERE. You can hear the words on either side of it now. Somebody is still here.':'The first three knocks. Later the visitor will call this place HERE.',echo:'The first four pulses are your signature. Five more follow, waiting to be turned around.',center:'Two voices, interleaved. The station call in the odd slots, the ferry in the even ones.',last:'Three words, three possible crossings. The last decision is yours.'};
      html+=prose(brief[id])+(id==='echo'?button('arrival','Replay first contact','replay','small'):'')+row(button('book','All tapes','tapes')+button(id===S.primary(s)?s.ending?'ending':s.report?'report':'compose':'close',id===S.primary(s)?s.ending?'Read ending':s.report?'Read report':'Open reply':'Back to receiver','','primary'));
    }
    show('tape',(captured?'Recorded':'Playback')+'  /  Night '+two(t.night),ch.name,html);
    if(auto||captured)playCurrent();
  }
  function arrival(replay=false) {
    const html='<canvas id="constellation" aria-label="Four lights above the ridge in the pattern of your call"></canvas>'+
      '<div class="duet">'+section('You · last night')+strip(s.call,'call-original','outgoing')+section('Heron · now')+strip(s.call,'echo-strip')+'</div>'+
      '<div class="narration">'+prose('Four lights appear over the lake. You know the distance between them. You made it with your hand.')+'</div>'+
      row(audioBtn()+button('duet',icon('play')+'Replay')+button('compare','Compare timing'+icon('right'),replay?'replay':'','primary'));
    show('arrival','Night 02  /  1420.267 MHz','The sky knows your name',html);
    Resonance.draw($('constellation'),s);
    duet();
  }
  function duet() {
    startPlayback(s.call,$('echo-strip'),true);
  }
  function compare(replay=false) {
    const offsets=s.cadence.map(v=>v>=60000?'60 s+':v===0?'break':v+' ms');
    const rows=[['Your keys',offsets],['On air',['420 ms','420 ms','420 ms']],['Heron',offsets]];
    const table='<table class="rhythm"><thead><tr><th>Intervals</th><th>1 → 2</th><th>2 → 3</th><th>3 → 4</th></tr></thead><tbody>'+
      rows.map(([name,times])=>'<tr><th scope="row">'+name+'</th>'+times.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    const longest=Math.max(...s.cadence),i=s.cadence.indexOf(longest);
    const detail=s.erased?'There’s a fifth sound on the tape. That '+(s.erased==='0'?'short':'long')+' pulse you took back with Undo.':
      longest>0&&longest<60000?'Between pulses '+(i+1)+' and '+(i+2)+' you waited '+longest+' milliseconds. So did they.':'Even the breaks in the local record are there.';
    const coffee=s.cup?'The cup you filled for nobody is empty. The last drops on the saucer have settled into your call sign.':'The cup you left dry has a wet ring under it. Four drops of coffee spell out your call sign.';
    const html=prose('The transmitter puts every pulse on a mechanical clock. <b>It never sends the pauses between your fingers.</b>')+
      table+prose(detail)+(s.erased?'<div class="erased-note">'+section('Beneath the signal · unsent')+strip(s.erased,'discarded','outgoing')+button('discarded',icon('play')+'Play','','small')+'</div>':'')+'<div class="coffee-proof">'+Mementos.ring(s)+prose(coffee)+'</div>'+
      '<div class="narration">'+prose('Ivo writes, “Tell me you were alone up there.”')+'</div>'+
      row(button('arrival','See the lights',replay?'replay':'')+
        button(replay?'tape':'continueEcho',replay?'Back to tape':'Read the next five pulses',replay?'echo':'','primary'));
    if(!replay){s.contact=1;save();}
    show('compare','Key log  /  Private circuit','An unsent part of you',html);
  }
  function openReply(){
    if(s.night===2 && s.contact<2){if(s.contact===0)arrival();else compare();return;}
    compose();
  }
  function compose(captured=false) {
    if(s.decision==='silent'){s.decision='';save();render();}
    panelTape=S.primary(s);
    const n=s.night,id=panelTape,code=S.codes(s,id),label=S.channels[id].name;
    let html='';
    if(n===1){
      html=tapeStrip(code,'Wren · incoming')+prose('Three knocks. Then a silence exactly four pulses wide. The transmitter key lifts under your thumb.')+
        prose('<b>Choose any four pulses.</b> This will be your call sign. A dot is short, a bar is long.')+'<div class="transmit-info">Auto spacing · 420 ms between pulses</div>';
    }else if(n===2){
      html='<div class="tape-display"><div class="tape-header"><span>Yesterday · you</span><span class="tape-buttons">'+button('preview',icon('play')+'Play','','small')+audioBtn()+'</span></div>'+
        strip(s.call,'yesterday','outgoing')+'<div class="tape-header"><span>Heron · just now</span><span>+ five pulses</span></div>'+strip(code,'main-strip','echo')+'</div>'+
        prose('<b>There’s more.</b> Two lessons in turning a phrase, followed by a question.')+
        '<div class="lessons"><span>Heard</span><span>Answer</span><b>● ● ━</b><b>━ ● ●</b><b>━ ● ━ ━</b><b>━ ━ ● ━</b></div>'+
        prose('Answer the <b>last five pulses</b> only.');
    }else if(n===3){
      html=tapeStrip(code,'Rook · timing signal')+prose('The two bearings have gaps in different places. The visitor is tapping left, right, left, right.')+
        '<div class="weave"><span>Lark</span>'+strip('0_1_0_')+'<span>Kite</span>'+strip('_1_0_0')+'</div>'+
        prose('<b>Send one six-pulse phrase</b> that leaves neither voice out.');
    }else {
      html=tapeStrip(code,'Wren · last packet')+prose('The name on the slip is gone. Inside this packet you hear the valley, then '+(s.partner==='mara'?'Mara':'Ivo')+' saying your name. <b>Where will you send them?</b>')+
        '<div class="choices">'+Object.entries(S.endings).filter(([k])=>k!=='silent').map(([k,choice])=>'<button type="button" class="act" data-action="choose" data-id="'+k+'" aria-pressed="'+(s.decision===k)+'">'+choice.choice+'</button>').join('')+'</div><p id="choice-prompt" class="prose"></p>';
    }
    html+='<div class="composer">'+
      '<div class="compose-label">'+section(n===1?'Your call sign':n===4?'Destination · call sign attached':'Your reply')+
      button('inlineHint',icon('hint')+'Hint','','small')+'</div>'+
      '<div id="draft"></div><div class="typewriter">'+
      button('edit','<i class="short-key"></i>Short','0','key')+button('edit','<i class="long-key"></i>Long','1','key')+
      button('edit',icon('back')+'Undo','back','key')+'</div>'+
      '<div class="answer" role="status" id="answer"></div><div id="inline-help"></div>'+
      '<div class="actions">'+button('listen',icon('play')+'Test')+button('send',icon('send')+'Transmit','','primary')+'</div></div>';
    if(n===4)html+='<div class="quiet-route"><span>Or refuse the crossing. Close the receiver by hand.</span>'+button('refuse','Break contact','','small')+'</div>';
    show('compose',(captured?'Loop captured':'Transmitter')+'  /  Night '+two(n),label,html);
    updateDraft();
    if(captured)playCurrent();
  }
  function updateDraft() {
    const n=S.length(s),complete=s.draft.length===n;
    $('draft').innerHTML=strip(s.draft.padEnd(n,'_'),'out-strip','outgoing');
    if($('choice-prompt')) {
      $('choice-prompt').textContent=S.endings[s.decision]?.prompt||'Choose a destination first. You can change it until you transmit.';
      content.querySelectorAll('[data-action=choose]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===s.decision)));
    }
    content.querySelectorAll('[data-action=edit]').forEach(b=>{
      b.disabled=b.dataset.id==='back'?!s.draft.length:(complete||s.night===4&&!s.decision);
    });
    content.querySelector('[data-action=listen]').disabled=!s.draft;
    content.querySelector('[data-action=send]').disabled=!complete||(s.night===4&&!s.decision);
    $('answer').classList.remove('incorrect');
    $('answer').textContent=complete?'Ready to transmit.':s.draft.length+' / '+n+' pulses';
  }
  function edit(v) {
    if(mode!=='compose' || s.night===4&&!s.decision)return;
    if(v==='back'){
      if(!s.draft)return;
      if(s.night===1){
        s.erased=s.draft.at(-1);
        s.cadence.pop();pressTimes.length=s.draft.length-1;
      }
      s.draft=s.draft.slice(0,-1);
    }else if(s.draft.length<S.length(s)){
      if(s.night===1){
        const now=performance.now(),previous=pressTimes[s.draft.length-1];
        if(s.draft.length)s.cadence.push(previous?Math.max(1,Math.min(60000,Math.round(now-previous))):0);
        pressTimes[s.draft.length]=now;
      }
      s.draft+=v;
    }else return;
    stopPlayback();
    if(v!=='back')Radio.key(v);
    updateDraft();save();
  }
  function send() {
    if(s.draft.length!==S.length(s))return;
    if(!S.transmit(s)){
      const answer=S.solution(s),first=[...answer].findIndex((c,i)=>s.draft[i]!==c);
      $('answer').textContent='The reply breaks at pulse '+(first+1)+'. Change it and try again.';
      $('answer').classList.add('incorrect');
      $('out-strip').children[first]?.classList.add('mismatch');
      return;
    }
    save();render();
    if(s.ending)epilogue();
    else report();
    if(s.night===2)startPlayback('100',$('bell-strip'));
    else startPlayback(s.ending?s.call+s.draft:s.draft,$('sent-strip'));
  }
  const stories=[
    ['A light in the glass','The red lamp burns for four beats. In the window you see your hand on the key, the empty chair beside you and, for just a second, the shape of someone sitting in it.','Before the morning bus comes, you pull the transmitter fuse and give it to Mara. She slips it into the pocket of her blue coat.'],
    ['The ferry bell','The lamp stays dark. Your reply never went out. Something answers anyway. A ferry bell, one long and two short. You know it from the old home movies.','They flooded the valley thirty years ago. The landing is forty metres underwater. You have one patch cable and two people who might remember that crossing.'],
    ['A town in a box','The two tracks mesh. First the ferry, then a bicycle freewheel, then the clatter of a hundred spoons in a school canteen. You can hear a whole ordinary Tuesday in the drowned valley.','One sound at a time, the visitor packs them away. Between each one it repeats your four pulses. Your name is the address on the box.']
  ];
  function artifact(n,live=false) {
    if(n===1)return Mementos.cups(s)+'<div class="object-action"><span>'+(s.cup?'Two cups of coffee. One empty chair.':'Two mugs. You only filled one.')+'</span>'+
      (!s.cup&&live?button('pour','Pour a second cup','','small'):'')+'</div>';
    if(n===2)return Mementos.bridge()+section('Ferry · heard on the open circuit')+strip('100','bell-strip');
    return '<div id="ticket-print">'+Mementos.ticket(s)+'</div><div class="object-action"><span>Your call sign. '+(s.partner==='mara'?'Mara’s':'Ivo’s')+' ticket.</span>'+button('flip','Turn over','back','small')+'</div>';
  }
  function report() {
    const n=s.night,[title,a,b]=stories[n-1];
    let html=(n===2?'':section('Sent · '+S.channels[S.primary(s)].field)+strip(s.draft,'sent-strip','outgoing'))+
      '<div class="narration">'+prose(a)+'</div><div id="artifact">'+artifact(n,true)+'</div>'+
      '<div class="narration">'+prose(b)+'</div>';
    if(n===2){
      html+=section('Patch through · line stays open both ways')+
        '<div class="branches">'+
        button('advance','<b>Mara’s workshop</b><span>Her father ran the ferry.</span>','mara')+
        button('advance','<b>Ivo’s archive</b><span>He keeps the valley tapes.</span>','ivo')+'</div>';
    }else{
      if(n===3)html+=prose(s.partner==='mara'?'You pull the cable out of Mara’s line. Her voice keeps coming through, asking you to unplug it.':'You unplug Ivo’s desk. The needle still moves each time he breathes.');
      html+=row(button('advance','Begin night '+two(n+1)+icon('right'),'','primary'));
    }
    if(n===1)html+=far.invitation();
    show('report',(n===2?'No carrier':'Transmission received')+'  /  Night '+two(n),title,html);
  }
  function oldObject(n) {
    show('object','Desk drawer  /  Night '+two(n),['The red flask','The empty socket','A single crossing'][n-1],
      artifact(n)+row(button('book','Back to log','log','primary')));
  }
  function epilogue(memory='') {
    const ending=memory||s.ending;
    if(!s.crossings.includes(ending))return;
    const end=S.endings[ending];
    const panorama=typeof Postcards!=='undefined'?'<div class="postcard">'+Postcards.draw({...s,ending})+'</div>':'';
    const html=panorama+section(ending==='silent'?'Receiver closed · no reply':'Your call · '+end.word)+strip(ending==='silent'?'____':s.call+end.code,'sent-strip','outgoing')+
      '<div class="narration">'+end.prose.map(prose).join('')+prose(end[s.partner])+'</div>'+far.coda(ending)+
      '<div class="lead">'+(memory?S.letters[ending+(s.partner==='mara'?'M':'I')][1]:'Four nights on the ridge &nbsp; / &nbsp; '+S.sideCount(s)+' of 5 local tapes')+'</div>'+
      row(memory?button('book','Back to log','log','primary'):button('revisit','Revisit the choice')+button('survey','Afterlight')+button('close','Stay at the station','','primary'));
    show('ending','Daybreak  /  Ending '+two(Object.keys(S.endings).indexOf(ending)+1)+' of 04',end.title,html);
  }
  function help() {
    const shortcuts=[['← →','Tune 1 kHz'],['↑ ↓','Adjust gain'],['Shift + arrow','Move by ten'],['A / D','Change target'],['F','Change filter'],['R','Record or reply'],['Space','Playback'],['. / –','Short / long pulse'],['Backspace','Undo pulse'],['M','Sound on or off'],['H','Staged hint'],['N','Notebook and saves'],['B','Switch to or from Far Bank'],['?','Field guide'],['Esc','Close a panel']];
    show('help','Morrow Ridge  /  Operations manual','Field guide',
      prose('You have the night shift at an observatory above a flooded valley. Read the slip from Station Link. Each night ends when you answer a signal.')+
      '<ol class="guide"><li><b>Point the dish.</b> Select a named star or use the buttons under the chart. The gold ring marks your target.</li>'+
      '<li><b>Find a carrier.</b> Click or drag on the spectrum. Bright vertical streaks are persistent signals. The orange line is your dial. The offset Δ shrinks as you approach a peak.</li>'+
      '<li><b>Isolate it.</b> Drag a dial up or right to increase it. Fine tune with − and +, the wheel or arrow keys. Wide passes a broad signal. Narrow cuts out neighbouring noise. Too much gain clips the peaks.</li>'+
      '<li><b>Record a loop.</b> When Locked lights up, press Record. A dot is short, a bar is long. Play lights up each pulse, even with sound off. No microphone is used.</li>'+
      '<li><b>Reply.</b> Use the pulse keys. Undo works one beat at a time. You can close the transmitter and return with Reply. No clock can run out.</li></ol>'+
      section('Far Bank · optional contact')+prose('After sending your first call sign, use the switch under the window to follow a second voice. Look for two threads on the waterfall. Press B at the receiver to switch back. Each winding keeps its own settings and tapes.')+
      section('Keyboard')+'<div class="key-guide">'+shortcuts.map(([k,a])=>'<div><kbd>'+k+'</kbd><span>'+a+'</span></div>').join('')+'</div>'+
      prose('Your notes, tapes and the current night stay in this browser when local storage is available. Save a copy in Notebook before moving the folder.')+
      row(button('annex','More games')+button('book','Save & restore','saves')+button('close','Back to the ridge','','primary')));
  }
  function hintMarkup() {
    const k=S.hintId(s),count=s.hints[k]||1;
    return '<div class="hint-set">'+S.guidance(s).slice(0,count).map((text,i)=>section(['Look closer','Try this','Solution'][i])+prose(escapeText(text))).join('')+
      (count<3?button('more',count===1?'Another hint':'Reveal solution','','small'):'')+'</div>';
  }
  function hint() {
    if(FarBank.active(s)){far.hint();return;}
    const k=S.hintId(s);if(!s.hints[k])s.hints[k]=1;
    const back=S.ready(s)&&!s.report&&!s.ending&&s.decision!=='silent';
    save();
    const clue=s.surveyOn?evidence(s.route,s.survey):'';
    show('hint','Field notes  /  Night '+two(s.night),s.surveyOn?routes[s.route]:'A little help',clue+hintMarkup()+
      row(button(back?'compose':'close',back?'Back to reply':'Back to receiver','','primary')));
  }
  // Optional dawn patrols are independent of the four-night story and its ending.
  const routes=['A wet ticket','A packet of seeds','A brass chart','A chess piece'];
  function evidence(route,step){
    return typeof Evidence!=='undefined'?'<div class="postcard">'+Evidence.draw(route,step)+'</div>':'';
  }
  function surveyBrief() {
    const clue=Afterlight.brief(s);
    show('surveyBrief','Afterlight  /  Signal '+(s.survey+1)+' of 3',routes[s.route],
      evidence(s.route,s.survey)+prose(clue.message)+section('At the receiver')+prose(clue.objective)+
      row(button('survey','All routes')+button('close','Point the dish','','primary')));
  }
  function surveyMenu() {
    const list=routes.map((name,i)=>{
      const count=s.found[i];
      const label=count===3?'Complete':count?'Resume':'Start';
      return '<div class="survey-row"><div><b>'+name+'</b><small>'+count+' / 3 signals</small></div>'+
        (count?button('fieldNotes','Listen',i,'small'):'')+button('route',count===3?'Repeat':label,i,'small')+'</div>';
    }).join('');
    show('survey','Optional  /  After the last crossing','Afterlight',
      prose('In daylight the receiver catches smaller things. Follow the objects on the desk. Each leads to three ordinary moments recorded on this ridge.')+
      '<div class="survey-list">'+list+'</div>'+
      prose('Your ending and tapes stay in the notebook. Each route keeps the signals you’ve found.')+
      row(s.surveyOn?button('leaveSurvey','Leave the patrol')+button('close','Resume patrol','','primary'):button('close','Back to the ridge','','primary')));
  }
  function surveyNotes(route) {
    let list='';
    for(let i=0;i<s.found[route];i++) {
      const survey={route,survey:i},info=Afterlight.reward(survey);
      list+='<div class="entry">'+section('Signal '+(i+1)+' · '+info.title)+prose(info.body)+button('findReplay',icon('play')+'Play tape',route*3+i,'small')+'</div>';
    }
    show('surveyNotes','Afterlight  /  Field tapes',routes[route],list+row(button('survey','All routes')+button('close','Back to the ridge','','primary')));
  }
  function startSurvey(route){
    s.route=route;s.survey=s.found[route]%3;s.surveyOn=true;s.listen=-1;if(!s.gain)s.gain=50;
    save();render();surveyBrief();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function findAfterlight() {
    if(s.far)s.far.mainTape='';
    const idx=s.route*3+s.survey;
    s.survey++;s.found[s.route]=Math.max(s.found[s.route],s.survey);
    if(s.survey===3)s.surveyOn=false;
    s.listen=idx;s.unread=true;
    save();render();playFind(idx,true);
  }
  function playFind(index,captured=false) {
    const route=Math.floor(index/3),t=index%3,record={route,survey:t};
    const c=Afterlight.channel(record),info=Afterlight.reward(record);
    const html=evidence(route,t)+tapeStrip(c.code,c.field+' · '+S.frequency(c.at)+' MHz')+
      '<div class="narration">'+prose(info.body)+'</div>'+
      row(button('survey','All routes')+
        (captured?button(t===2?'close':'surveyBrief',t===2?'Finish patrol':'Next signal'+icon('right'),'','primary'):button('fieldNotes','Field tapes',route,'primary')));
    show('find','Afterlight  /  '+routes[route]+'  /  '+(t+1)+' of 3',info.title,html);
    panelTape='find-'+index;
    startPlayback(c.code,$('main-strip'));
  }
  function logTab() {
    if(FarBank.active(s))return far.log();
    let html=section('On the bench')+prose(S.objective(s))+far.invitation();
    if(s.surveyOn)html+=row(button('surveyBrief','Inspect the clue'));
    if(s.ending)html+=row(button('ending','Read ending')+button('survey','Afterlight · '+s.found.reduce((a,b)=>a+b,0)+' / 12','','primary'));
    if(s.call)html+='<div class="call-note">'+section('Your call sign')+strip(s.call,'signature','outgoing')+button('signature',icon('play')+'Play','','small')+'</div>';
    if(s.crossings.length){
      html+=section('Crossings remembered · '+s.crossings.length+' / 4')+
        '<div class="crossing-list">'+s.crossings.map(end=>button('memory',S.endings[end].title+icon('right'),end,'small')).join('')+'</div>';
    }
    for(let i=s.night;i>0;i--){
      const l=i===s.night?S.getLetter(s):i===1?'first':i===2?'second':s.partner==='mara'?'bothM':'bothI';
      const [person,letter]=S.letters[l];
      html+='<article class="entry">'+section('Night '+two(i)+' / '+S.nights[i-1])+
        '<p><b>'+S.contacts[person].name+'</b> · '+letter+'</p>';
      if(i<s.night || i===s.night&&s.report) {
        html+=prose(stories[i-1][1])+prose(stories[i-1][2])+(i===2&&s.partner?prose('You patched the receiver through to '+S.contacts[s.partner].name+'.'):'');
      }

      if(i<s.night||i===s.night&&s.report)html+=button('object',['The red flask','Check the fuse','Inspect the ticket'][i-1],i,'small');
      html+='</article>';
    }
    return html;
  }
  function tapesTab(){
    if(FarBank.active(s))return far.archive();
    let html=section('Loop archive · '+two(s.archive.length));
    if(!s.archive.length)html+=prose('No tapes yet. Lock the receiver on a peak and press Record to capture a loop.');
    html+='<div class="tape-list">'+s.archive.map((t,i)=>{
      const ch=S.channels[t.id];
      return button('tape','<span class="tape-num">'+two(i+1)+'</span><span><b>'+ch.name+'</b><small>'+ch.field+' · '+S.frequency(t.freq)+' MHz · Night '+two(t.night)+'</small></span>'+icon('play'),t.id);
    }).join('')+'</div>';
    const side=hasExtras?Shortwave.summary(s):null;
    html+=far.returnList()+section('Local recordings · '+S.sideCount(s)+' / 5');
    html+=side?'<div class="entry"><h4>'+escapeText(side.heading)+'</h4>'+prose(escapeText(side.body))+'<div class="lead">'+escapeText(side.clue)+'</div></div>':prose('There’s another sound on each field. Try the quieter peaks.');
    if(s.ending)html+=row(button('survey','Afterlight tapes'));
    return html;
  }
  function notesTab() {
    return section('Loose leaf · saved as you type')+'<textarea id="notes" aria-label="Personal notes" placeholder="Frequencies, patterns, words…" rows="9" maxlength="5000" spellcheck="false"></textarea><div class="notes-count" id="count"></div>';
  }
  function savesTab() {
    if(conflict)return section('Different shift saved')+prose('A different tab saved progress while this one was open. Save a copy of this shift before reloading. You can restore the file from the new session.')+row(button('export',icon('save')+'Save a copy','','primary'));
    return section('Night '+two(s.night)+' · '+s.archive.length+' tapes')+
      prose(badSave?'A previous save could not be read. It has been left untouched. Restore a valid file or start over to enable saving.':storage?'This shift saves automatically on this device. A copy includes the notebook, recordings and your current settings.':'Local storage is unavailable. Download a copy before closing this tab or your progress will be lost.')+
      row(button('export',icon('save')+'Save a copy','','primary')+button('import','Restore file'))+
      '<div class="entry">'+section('Restart')+prose('Start again on the first night. You’ll be asked to confirm before anything changes.')+
      row(button('reset','Start over','','danger')+(previous()?button('recover','Recover previous shift'):''))+'</div>';
  }
  function notebook(tab) {
    s.unread=false;$('notebook').querySelector('i').hidden=true;save();
    const tabs={log:'Log',tapes:'Tapes',notes:'Notes',saves:'Saves'};
    const body={log:logTab,tapes:tapesTab,notes:notesTab,saves:savesTab};
    const nav='<div class="tabs">'+Object.entries(tabs).map(([k,t])=>'<button type="button" data-action="book" data-id="'+k+'" aria-pressed="'+(tab===k)+'">'+t+'</button>').join('')+'</div>';
    show('book','Station MR–07  /  Night '+two(s.night),'Notebook',nav+body[tab]());
    if(tab==='notes'){
      const input=$('notes');input.value=s.notes;
      const count=()=>$('count').textContent=input.value.length+' / 5000';
      count();input.oninput=()=>{s.notes=input.value;count();deferSave();};
    }
  }
  function exportFile() {
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));
    link.download='ghost-signal-night-'+two(s.night)+'.json';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  async function readFile() {
    const file=$('save-file').files?.[0];
    $('save-file').value='';
    if(!file)return;
    try{
      if(file.size>65536)throw new Error();
      const data=S.restore(JSON.parse(await file.text()));
      if(drawer.open && mode==='book')confirmChange('import',data);
    }catch{
      if(drawer.open)show('invalid','Notebook  /  Saves','Could not restore',prose('This file is not a valid Ghost Signal save. Your current night has not changed.')+row(button('book','Back to saves','saves','primary')));
    }
  }
  function confirmChange(type,data) {
    if(!data)return;
    pendingFile=data;
    const reset=type==='reset';
    show('confirm','Notebook  /  Saves',reset?'Restart night one?':'Restore this shift?',
      prose(reset?'This replaces your current nights, personal notes, call sign and tapes with a fresh shift.':'Replace this shift with night '+two(data.night)+' on '+data.field+' and '+data.archive.length+' recorded loops?')+
      prose(badSave?'The unreadable save will be replaced. A previous recovery copy, if present, will be left alone.':storage?'One previous shift will be kept locally for recovery. You can also save a copy before proceeding.':'Local recovery is unavailable. Save a copy before proceeding.')+
      row(button('export','Save copy')+button('book','Cancel','saves')+button('replace',reset?'Restart':'Restore','',reset?'danger':'primary')));
    content.querySelector('[data-id="saves"]').focus();
  }
  function command(action,id,b) {
    if(action.startsWith('far-')){far.command(action.slice(4),id,b);return;}
    switch(action) {
      case 'close':close();break;
      case 'sound':toggleAudio();break;
      case 'guide':help();break;
      case 'annex':
        save();
        show('annex','Morrow Ridge  /  Other rooms','More games',
          prose(storage&&!badSave?'Each door opens a separate offline game. Use your browser’s Back button to return to this shift.':'Save a copy of this shift before opening another game. Local saving is unavailable.')+
          (!storage||badSave?button('export','Save copy','','small'):'')+Annex.directory()+
          row(button('guide','Field guide')+button('close','Back to the ridge','','primary')));
        $('shelf-search').oninput=e=>Annex.filter(e.target.value,content);
        break;
      case 'book':notebook(id);break;
      case 'hint':hint();break;
      case 'inlineHint':{
        const k=S.hintId(s);if(!s.hints[k])s.hints[k]=1;
        save();$('inline-help').innerHTML=hintMarkup();
        $('inline-help').scrollIntoView({block:'nearest'});break;
      }
      case 'more':{
        const k=S.hintId(s);s.hints[k]=Math.min(3,(s.hints[k]||1)+1);save();
        if(mode==='compose')command('inlineHint');else hint();
        break;
      }
      case 'preview':playCurrent();break;
      case 'signature':startPlayback(s.call,$('signature'));break;
      case 'tape':tape(id,false,true);break;
      case 'compose':openReply();break;
      case 'arrival':arrival(id==='replay');break;
      case 'duet':duet();break;
      case 'discarded':startPlayback(s.erased,$('discarded'));break;
      case 'compare':compare(id==='replay');break;
      case 'continueEcho':s.contact=2;save();render();compose();break;
      case 'refuse':s.draft='';s.decision='silent';close();render();announce(S.objective(s));break;
      case 'edit':edit(id);break;
      case 'listen':startPlayback(s.draft,$('out-strip'));break;
      case 'send':send();break;
      case 'choose':{
        if(s.decision!==id){s.decision=id;s.draft='';$('inline-help').innerHTML='';}
        updateDraft();save();break;
      }
      case 'survey':surveyMenu();break;
      case 'surveyBrief':surveyBrief();break;
      case 'route':startSurvey(Number(id));break;
      case 'leaveSurvey':s.surveyOn=false;close();render();break;
      case 'fieldNotes':surveyNotes(Number(id));break;
      case 'findReplay':playFind(Number(id));break;
      case 'pour':
        s.cup=true;save();$('artifact').innerHTML=artifact(1,true);
        content.querySelector('[data-action=advance]').focus({preventScroll:true});announce('A second cup is waiting beside yours.');break;
      case 'flip':{
        const back=id==='back';
        $('ticket-print').innerHTML=Mementos.ticket(s,back);
        b.dataset.id=back?'front':'back';b.textContent=back?'Show front':'Turn over';
        announce(back?'Depart with long short short. Return with short short long.':'The passenger is '+S.contacts[s.partner].name);break;
      }
      case 'object':oldObject(Number(id));break;
      case 'report':report();break;
      case 'advance':
        if(S.advance(s,id)){
          close();render();announce('Night '+s.night+'. '+S.letters[S.getLetter(s)][1]);
          window.scrollTo({top:0,behavior:'instant'});
        }break;
      case 'ending':epilogue();break;
      case 'memory':epilogue(id);break;
      case 'revisit':
        s.surveyOn=false;s.listen=-1;s.ending='';s.draft='';s.decision='';save();render();compose();break;
      case 'export':exportFile();break;
      case 'import':$('save-file').click();break;
      case 'reset':confirmChange('reset',S.fresh());break;
      case 'recover':confirmChange('recover',previous());break;
      case 'replace':
        if(pendingFile){
          if(!backup()){
            show('invalid','Notebook  /  Saves','Current shift protected',prose('A recovery copy could not be saved. Your original is untouched. Save a copy before making space or reloading.')+row(button('export','Save copy')+button('book','Back','saves','primary')));break;
          }
          s=pendingFile;pendingFile=null;badSave=false;pressTimes.length=0;close();render();toast('Loaded night '+two(s.night)+' · '+s.field);
        }break;
    }
  }
  function resize() {
    if(document.hidden)return;
    Landscape.draw($('vista'),s);
    Instruments.drawChart(s);Instruments.resizeSpectrum();Instruments.drawSpectrum(s,receiver,false);
  }
  function frame() {
    if(document.hidden)return;
    const now=performance.now();
    const step=Math.floor((now-lastTick)/1000);
    if(step>0) {
      s.elapsed=(s.elapsed+step)%86400;lastTick+=step*1000;updateClock();
    }
    if(playing)stepPlayback(now);
    if(!drawer.open&&(!lessMotion.matches||now-stamp>750)){
      Instruments.drawSpectrum(s,receiver,true);stamp=now;
    }
    Radio.update(s,receiver,drawer.open);
    run=setTimeout(frame,playing?42:drawer.open?450:80);
  }
  document.addEventListener('visibilitychange',()=>{
    clearTimeout(run);
    $('beacon').style.animationPlayState=document.hidden?'paused':'running';
    const flare=content.querySelector('.far-spark');
    if(flare)for(const effect of flare.getAnimations())document.hidden?effect.pause():effect.play();
    if(document.hidden){
      pressTimes.length=0;stopPlayback();Radio.hidden(true);if(dirty)save();
    }else{lastTick=performance.now();Radio.hidden(false);resize();frame();}
  });
  window.addEventListener('pagehide',()=>{clearTimeout(run);if(dirty)save();});
  window.addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden){clearTimeout(run);lastTick=performance.now();frame();}});
  const far=FarDesk.connect({state:()=>s,$,save,deferSave,render,show,close,button,prose,section,row,strip,audioBtn,icon,
    startPlayback,stopPlayback,announce,toast,openReply,playTone:Radio.key});
  load();Instruments.texture();wirePanel();render();setAudioUi();
  const observer=new ResizeObserver(resize);
  for(const id of ['vista','scope-area','chart-screen'])observer.observe($(id));
  if(!storage||badSave)toast('Automatic save unavailable. Open Notebook → Saves for options.');
  lastTick=performance.now();frame();
})();

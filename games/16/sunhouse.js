/* A separate score, clock and library inside the same Sound Garden page. */
'use strict';
window.Sunhouse=(()=>{
  const S=SunhouseScore,UI=SunhouseUI,{icon}=Icons;
  const root=document.getElementById('sunhouse');
  UI.mount(root);
  const $=q=>root.querySelector(q),all=q=>root.querySelectorAll(q);
  const canvas=$('#sun-draw'),dialog=$('#sun-panel'),content=$('#sun-content'),sun=$('#sun-bloom');
  const scene=SunhouseScene.create($('#sun-land'),canvas);
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const AUTO='soundgarden.sunhouse.v1',LIB='soundgarden.sunhouse.library.v1';
  const FORMAT='sound-garden/sunhouse';
  const names=Object.keys(UI.labels);
  let s=S.validate(S.preset()),library=[],undo=[],redo=[],rangeStart=null;
  let active=false,leave,listening=false,overdub=false,printing=false;
  let valley=null,cutStyle=0;
  let sunPointer=null,sunKey=false;
  let raf,lastFrame=-100,paint=true,notifier,previousBar='',taps=[];
  let autoOK=true,libOK=true,lastAuto=null,lastLib=null,trip=0;
  try{
    lastAuto=localStorage.getItem(AUTO);
    if(lastAuto!==null)s=S.validate(JSON.parse(lastAuto));
  }catch{autoOK=false;}
  try{
    lastLib=localStorage.getItem(LIB);
    const list=JSON.parse(lastLib??'[]');
    if(!Array.isArray(list))throw new Error();
    library=list.map(S.validate);
  }catch{libOK=false;}
  const serial=()=>JSON.stringify(s);
  function dirty(){paint=true;}
  function announce(text){$('#sun-announce').textContent=text;}
  function tell(message){
    if(dialog.open){
      $('#sun-message').textContent=message;$('#sun-message').hidden=false;return;
    }
    const note=$('#sun-toast');
    note.textContent=message;note.hidden=false;clearTimeout(notifier);
    notifier=setTimeout(()=>{note.hidden=true;},3100);
  }
  const player=SunhousePlayer.create(()=>s,transport,tell);
  const input=SunhouseInput.create(canvas,scene,player,{
    read:()=>s,commit:remember,announce,dirty,overdub:()=>overdub
  });

  // Preserve data that cannot be read, and do not silently overwrite a
  // newer version of the same key written by a different open file tab.
  function writeLocal(key,value,prior){
    try{
      if(localStorage.getItem(key)!==prior)return false;
      localStorage.setItem(key,value);return true;
    }catch{return false;}
  }
  function autosave(){
    if(!autoOK)return;
    const value=serial();
    if(value===lastAuto)return;
    if(writeLocal(AUTO,value,lastAuto)){lastAuto=value;return;}
    autoOK=false;tell('Autosave stopped. Export a score file to keep these edits.');
  }
  function saveLibrary(next){
    const value=JSON.stringify(next);
    if(!libOK||!writeLocal(LIB,value,lastLib)){
      libOK=false;tell('Could not write saved copies. Export a file and reopen this page.');return false;
    }
    lastLib=value;library=next;return true;
  }
  function remember(before){
    if(!before||before===serial())return;
    undo.push(before);if(undo.length>90)undo.shift();
    redo=[];refresh();autosave();
  }
  function edit(fn){
    const before=serial();fn();remember(before);
  }
  function endRange(){
    const before=rangeStart;rangeStart=null;
    if(before)remember(before);
  }
  function finish(){
    input.finish();endRange();
  }
  function history(back){
    finish();
    const from=back?undo:redo,to=back?redo:undo;
    if(!from.length)return;
    to.push(serial());s=JSON.parse(from.pop());input.clear();
    refresh();autosave();tell(back?'Undone':'Redone');
  }
  function transport(){
    const label=player.playing?'Pause':'Play';
    all('[data-sun-act="play"]').forEach(button=>{
      if(button.getAttribute('aria-label')!==label){
        button.innerHTML=icon(label.toLowerCase());button.setAttribute('aria-label',label);
      }
    });
    root.classList.toggle('sun-playing',player.playing);
    sun.hidden=!listening&&!['call','answer'].includes(input.selection);
    sun.setAttribute('aria-pressed',String(player.sunHeld));
    const tip=$('.sun-hint span');
    if(player.sunHeld)tip.textContent='Sun swell · Release to return to the mix.';
    else if(overdub&&input.selection==='flight'&&player.playing)tip.textContent='Steer the butterfly to replace just this passage.';
    else if(input.selection==='call'&&player.playing)tip.textContent='Drag a trumpet to change its reply. Hold the sun for a swell.';
    else tip.textContent=UI.tips[input.selection][0];
    previousBar='';dirty();
  }
  function toggle(){if(player.playing)player.pause();else player.play();}
  function ranges(){
    all('[data-sun-range]').forEach(el=>{
      const key=el.dataset.sunRange;
      const val=key.startsWith('levels.')?s.levels[key.slice(7)]:s[key];
      const shown=key==='bpm'?val:Math.round(val*100);
      if(+el.value!==shown)el.value=shown;
      const label=key==='bpm'?shown+' BPM':shown+'%';
      el.setAttribute('aria-valuetext',label);
      const out=el.parentElement.querySelector('output');if(out)out.value=label;
    });
  }
  function refresh(){
    $('#sun-title span').textContent=s.name;$('#sun-title').title='Choose a composition · '+s.name;
    $('#sun-stage strong').textContent=s.name;
    $('#sun-undo').disabled=!undo.length;$('#sun-redo').disabled=!redo.length;
    $('#sun-tune span:first-child b').textContent=s.bpm+' BPM';
    $('#sun-tune span:last-child b').textContent=S.key(s);
    $('#sun-mix').classList.toggle('marked',!!(s.solo.length||s.muted.length));
    all('[data-brush]').forEach(b=>b.setAttribute('aria-pressed',String(input.selection===b.dataset.brush)));
    const [,name,action]=UI.tips[input.selection];
    const link=$('.sun-hint button');
    link.dataset.sunAct=action;link.innerHTML=name+icon('right');
    player.sync();ranges();transport();
  }
  function pick(tool){
    input.select(tool);refresh();announce(UI.labels[tool]+'. '+UI.tips[tool][0]);
  }
  function install(score,{play=false,paused=false}={}){
    const next=S.validate(score),was=player.playing;
    finish();close();player.pause(true);
    const before=serial();s=next;pick('call');remember(before);
    if(!paused&&(play||was))player.play();
    tell(s.name+' · '+S.key(s)+' · '+s.bpm+' BPM');
  }
  function resize(){
    if(!active||document.hidden)return;
    const tray=listening?$('#sun-stage'):$('.sun-hint');
    const edge=tray.getBoundingClientRect().top-4;
    const roof=listening?6:Math.max($('#sun-title').getBoundingClientRect().bottom,$('.sun-brand').getBoundingClientRect().bottom)+5;
    scene.resize(edge,roof);
    sun.style.top=scene.height*.36+'px';
    sun.style.width=Math.max(32,2.1*Math.min(scene.height*.057,scene.width*.067))+'px';
    dirty();
  }
  function listen(on){
    finish();close();input.clear();listening=on;
    $('.sun-top').hidden=on;$('.sun-foot').hidden=on;$('#sun-stage').hidden=!on;
    canvas.inert=on;root.classList.toggle('sun-listen',on);
    if(on)player.play();
    transport();resize();
    $(on?'#sun-stage button':'#sun-play').focus({preventScroll:true});
  }
  function jump(number,bar=0){
    const next=(number+8)%8;
    if(!s.evolve)edit(()=>{s.variation=next;});
    player.seek(next*64+bar);
    transport();
  }
  function frame(ms){
    if(!active||document.hidden)return;
    raf=requestAnimationFrame(frame);
    const busy=player.playing||input.active||player.sunHeld;
    if(ms-lastFrame<(busy||paint?30:motion.matches?180:82))return;
    paint=false;lastFrame=ms;
    input.advance();
    const view=player.visual();
    const {phase,pass}=view;
    scene.draw(s,view,{...input.state,selection:listening?'listen':input.selection,ms,reduced:motion.matches});
    $('.sun-ring').style.setProperty('--sweep',phase*360/64+'deg');
    const bar=Math.floor(phase/8),caption=S.movements[pass]+' · '+(bar%2?'Bells':'Trumpets')+' · '+(bar+1)+'/8';
    if(caption!==previousBar){
      previousBar=caption;$('#sun-stage span').textContent=caption;
      $('#sun-now').textContent=caption;
      if(dialog.open&&dialog.dataset.page==='arrange'){
        all('[data-sun-act^="section:"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sunAct==='section:'+pass));
      }
    }
  }

  function close(){
    endRange();if(dialog.open)dialog.close();
  }
  function panel(kind,option){
    finish();releaseSun();input.clear();
    const current=dialog.dataset.page,same=dialog.open&&current===kind;
    const focused=same?document.activeElement?.dataset.sunAct:null;
    const scroll=same?dialog.scrollTop:0;
    if(kind==='cutting'&&!same)cutStyle=SunhouseCutting.suggest(valley);
    const cutting=kind==='cutting'?SunhouseCutting.grow(valley,cutStyle):null;
    const [title,body]=SunhousePanels.render(kind,{s,library,storage:autoOK&&libOK,printing,overdub,pass:player.pass(),valley,cutting},option);
    if(!same)taps=[];
    dialog.dataset.page=kind;$('#sun-heading').textContent=title;
    const playButton=$('#sun-panel [data-sun-act="play"]');
    playButton.hidden=!['tune','arrange','mixer','flight','replies'].includes(kind);
    content.innerHTML=body;
    $('#sun-message').hidden=true;$('#sun-toast').hidden=true;ranges();
    if(!dialog.open)dialog.showModal();
    const button=focused?[...content.querySelectorAll('button')].find(b=>b.dataset.sunAct===focused):null;
    (button||(!playButton.hidden?playButton:$('#sun-panel [data-sun-act="close"]'))).focus({preventScroll:true});
    dialog.scrollTop=scroll;
  }
  function saveCopy(replace){
    const name=replace===undefined?$('#sun-name').value.trim():library[replace].name;
    if(!name||name.length>52||/[\u0000-\u001f]/.test(name)){tell('Enter a name between 1 and 52 characters.');return;}
    const idx=library.findIndex(v=>v.name===name);
    if(idx!==-1&&replace===undefined){panel('replace',idx);return;}
    const next=library.slice(),saved=S.validate({...s,name});
    if(idx===-1)next.unshift(saved);else next[idx]=saved;
    if(!saveLibrary(next))return;
    edit(()=>{s.name=name;});close();tell('Saved “'+name+'” in this browser.');
  }
  function download(blob,name,extension){
    const link=document.createElement('a'),url=URL.createObjectURL(blob);
    const base=name.replace(/[^\p{L}\p{N}_. -]/gu,'').trim().slice(0,55)||'garden';
    link.download=base+'-sunhouse.'+extension;link.href=url;
    (dialog.open?dialog:root).append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  async function print(){
    if(printing||document.hidden||!active)return;
    if(!S.audible(s,player.pass())){
      tell('This pass is silent. Plant a note or turn up a voice first.');return;
    }
    const score=S.validate(s),pass=player.pass(),visit=trip;
    printing=true;panel('export');
    try{
      const data=await SunhousePlayer.render(score,pass);
      if(active&&trip===visit&&!document.hidden){
        download(data,score.name+' '+(pass+1),'wav');
        tell('Audio loop ready · '+S.movements[pass]);
      }
    }catch{if(active&&trip===visit)tell('This browser could not print audio. You can still save the score.');}
    finally{
      printing=false;
      const wav=$('[data-sun-act="wav"]');
      if(wav){wav.disabled=false;wav.querySelector('span').firstChild.textContent='Stereo audio loop';}
    }
  }
  const file=$('#sun-file');
  file.onchange=async()=>{
    const source=file.files[0],visit=trip;file.value='';
    if(!source)return;
    if(source.size>65536){tell('Open a Sunhouse JSON file no larger than 64 KB.');return;}
    try{
      const data=JSON.parse(await source.text());
      if(!active||trip!==visit)return;
      if(data?.version===1&&Array.isArray(data.notes)&&Array.isArray(data.hills)){
        Score.validate(data);
        tell('This is a valley score. Choose Valley and open it from the folder there.');return;
      }
      if(data.format!==FORMAT||data.version!==1)throw new Error();
      const score=S.validate(data.score);
      if(active&&trip===visit)install(score);
    }catch{if(active&&trip===visit)tell('That file is not a Sunhouse composition. Your score is unchanged.');}
  };
  function tap(){
    const now=performance.now();
    if(taps.length&&now-taps[taps.length-1]>1600)taps=[];
    taps.push(now);if(taps.length>7)taps.shift();
    if(taps.length>1){
      const bpm=Score.clamp(Math.round(60000*(taps.length-1)/(now-taps[0])),64,128);
      edit(()=>{s.bpm=bpm;});tell(bpm+' BPM · '+taps.length+' taps');
    }else tell('Tap again in time.');
  }
  function act(action){
    const [name,arg]=action.split(':'),k=Number(arg);
    const redraw=()=>panel(dialog.dataset.page);
    finish();
    switch(name){
      case 'valley':exit();return;
      case 'close':close();return;
      case 'undo':case 'redo':history(name==='undo');return;
      case 'play':toggle();return;
      case 'edit':case 'listen':listen(name==='listen');return;
      case 'next':case 'previous':jump(player.pass()+(name==='next'?1:-1));return;
      case 'rewind':player.seek();close();return;
      case 'section':jump(k);redraw();return;
      case 'songs':case 'tune':case 'arrange':case 'replies':case 'flight':case 'mixer':case 'cutting':
      case 'library':case 'export':case 'clear':case 'reset':case 'new':case 'delete':case 'help':
        panel(name,arg);return;
      case 'tap':tap();return;
      case 'brush':close();pick(arg);canvas.focus({preventScroll:true});return;
      case 'preset':install({...S.preset(k),volume:s.volume},{play:true});return;
      case 'restore':install({...S.preset(s.source),volume:s.volume});return;
      case 'cut-style':cutStyle=k;break;
      case 'grow':{
        const {score,empty}=SunhouseCutting.grow(valley,cutStyle);
        if(!empty)install({...score,volume:s.volume},{play:true});
        return;
      }
      case 'blank':install(S.blank(s),{paused:true});return;
      case 'load':install(library[k]);return;
      case 'save':saveCopy();return;
      case 'overwrite':saveCopy(k);return;
      case 'remove':if(saveLibrary(library.filter((_,i)=>i!==k)))panel('library');return;
      case 'import':file.click();return;
      case 'json':download(new Blob([JSON.stringify({format:FORMAT,version:1,score:s},null,2)],{type:'application/json'}),s.name,'json');return;
      case 'wav':print();return;
      case 'minor':case 'major':edit(()=>{s.minor=name==='minor';});break;
      case 'style':edit(()=>{s.style=k;});break;
      case 'evolve':case 'hold':{
        const p=player.position(),pass=player.pass();
        edit(()=>{s.variation=pass;s.evolve=name==='evolve';});
        if(name==='evolve')player.seek(pass*64+p%64);
        break;
      }
      case 'reply':edit(()=>{if(s.reply!==arg){s.reply=arg;S.relink(s);}});break;
      case 'pair':player.preview('call',k,true);return;
      case 'pin':
        edit(()=>S.togglePin(s,k));
        if(s.answer[k]!==null)player.preview('answer',k,true);
        break;
      case 'relink':edit(()=>S.relink(s,true));break;
      case 'draw':case 'overdub':overdub=name==='overdub';refresh();break;
      case 'flight-notes':edit(()=>{s.flightNotes=!s.flightNotes;});break;
      case 'route':edit(()=>{s.path=S.pathFor(arg);});close();pick('flight');tell(arg==='none'?'Butterfly path cleared':'Flight planted · Draw to change it');return;
      case 'clearpart':
        edit(()=>{
          if(arg==='drum')s.drums.fill(0);
          else s[arg].fill(null);
          if(arg==='answer')s.pinned.fill(false);
        });close();tell(S.parts[arg]+' cleared');return;
      case 'full-mix':edit(()=>{s.muted=[];s.solo=[];});break;
      case 'muted':case 'solo':
        edit(()=>{s[name]=s[name].includes(arg)?s[name].filter(v=>v!==arg):[...s[name],arg];});break;
      default:return;
    }
    redraw();
  }
  function releaseSun(){
    sunPointer=null;sunKey=false;
    player.sun(false);
  }
  sun.onpointerdown=e=>{
    if(e.button!==0||sunPointer!==null)return;
    e.preventDefault();sunPointer=e.pointerId;sun.setPointerCapture(sunPointer);player.sun(true);
  };
  sun.onpointerup=sun.onlostpointercapture=sun.onpointercancel=e=>{
    if(e.pointerId===sunPointer){
      sunPointer=null;if(!sunKey)player.sun(false);
    }
  };
  sun.oncontextmenu=e=>e.preventDefault();
  sun.onclick=e=>{
    if(e.detail===0&&!sunKey&&sunPointer===null){player.sun(true);player.sun(false);}
  };
  window.addEventListener('keyup',e=>{
    if(sunKey&&['b',' ','enter'].includes(e.key.toLowerCase())){
      sunKey=false;if(sunPointer===null)player.sun(false);
    }
  });
  root.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled)return;
    const brush=button.dataset.brush;
    if(brush)pick(brush);
    else if(button.dataset.sunAct)act(button.dataset.sunAct);
  };
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  });
  dialog.addEventListener('close',endRange);
  root.oninput=e=>{
    const el=e.target,key=el.dataset.sunRange;
    if(!key)return;
    rangeStart??=serial();
    if(key.startsWith('levels.'))s.levels[key.slice(7)]=Number(el.value)/100;
    else if(key==='bpm'){s.bpm=Number(el.value);taps=[];}
    else s[key]=Number(el.value)/100;
    ranges();player.sync();dirty();
  };
  root.onchange=e=>{
    if(e.target.dataset.sunRange)endRange();
    else if(e.target.hasAttribute('data-sun-key'))edit(()=>{s.root=Number(e.target.value);});
  };
  root.addEventListener('focusout',e=>{if(e.target.dataset.sunRange)endRange();});
  window.addEventListener('keydown',e=>{
    if(!active||e.isComposing)return;
    const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
    if(dialog.open){
      if(e.target.id==='sun-name'&&e.key==='Enter'){e.preventDefault();saveCopy();return;}
      if(e.target.matches('input[type=text],select'))return;
      if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();if(!e.repeat)toggle();}
      return;
    }
    if(mod){
      if(k==='z'||k==='y'){e.preventDefault();history(k==='z'&&!e.shiftKey);}
      else if(k==='s'){e.preventDefault();panel('library');}
      return;
    }
    if(e.altKey)return;
    if(k==='b'||e.target===sun&&(e.code==='Space'||k==='enter')){
      e.preventDefault();if(!e.repeat){sunKey=true;player.sun(true);}
      return;
    }
    if(e.key==='Escape'){
      e.preventDefault();
      if(input.active){input.finish(true);refresh();tell('Stroke cancelled');}
      else if(listening)listen(false);else exit();
      return;
    }
    if(e.code==='Space'){
      if(e.target.matches('button:focus-visible')&&e.target.dataset.sunAct!=='play')return;
      e.preventDefault();if(!e.repeat)toggle();return;
    }
    if(k==='l'){e.preventDefault();if(!e.repeat)listen(!listening);return;}
    if(e.key==='Home'&&e.target.type!=='range'){e.preventDefault();finish();player.seek();return;}
    if(listening){
      if(k==='arrowleft'||k==='arrowright'){e.preventDefault();jump(player.pass()+(k==='arrowleft'?-1:1));}
      return;
    }
    if(k==='?'||k==='h'||k==='m'||k==='r'||k==='f'){
      e.preventDefault();if(!e.repeat)panel(k==='m'?'mixer':k==='r'?'replies':k==='f'?'flight':'help');return;
    }
    if(/^[1-6]$/.test(k)){
      e.preventDefault();pick(names[Number(k)-1]);canvas.focus({preventScroll:true});return;
    }
    if(e.target.type==='range'||e.key==='Enter'&&e.target.closest('button'))return;
    if(input.key(e.key,e.shiftKey))e.preventDefault();
  });

  function stop(){
    cancelAnimationFrame(raf);finish();sunPointer=null;sunKey=false;player.pause(false,true);
    input.clear();clearTimeout(notifier);$('#sun-toast').hidden=true;
  }
  function exit(){
    if(!active)return;
    close();stop();active=false;trip++;root.hidden=true;
    leave();
  }
  function wake(){
    if(!active||document.hidden)return;
    cancelAnimationFrame(raf);resize();raf=requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',()=>{
    if(!active)return;
    if(document.hidden)stop();else wake();
  });
  window.addEventListener('pagehide',()=>{if(active)stop();});
  window.addEventListener('pageshow',e=>{if(e.persisted)wake();});
  window.addEventListener('resize',()=>{if(active){finish();resize();}});
  window.addEventListener('blur',()=>{if(active){finish();releaseSun();}});
  return {enter(callback,source){
    if(active)return;
    leave=callback;valley=source;active=true;root.hidden=false;trip++;
    try{
      listening=false;canvas.inert=false;root.classList.remove('sun-listen');
      $('.sun-foot').hidden=false;$('.sun-top').hidden=false;$('#sun-stage').hidden=true;
      refresh();wake();$('#sun-play').focus({preventScroll:true});
      if(!autoOK)tell('Autosave unavailable. Use Export to keep this score.');
    }catch(error){active=false;cancelAnimationFrame(raf);throw error;}
  }};
})();

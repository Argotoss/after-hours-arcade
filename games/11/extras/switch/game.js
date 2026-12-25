(() => {
  'use strict';
  const levels = [
    {
      title:'The Star of Delft', price:2400, start:[0,1], goal:[5,0], cheap:[0,0],
      lifts:[1,7], walls:[[2,0]], keys:[],
      locks:[[2,1,'A'],[5,1,'B']],
      plan:'A--B--------', route:'RRRRRRRULL',
      briefing:'Signal the gate on move 2 and the alarm on move 5. Ride the right lift up to the diamond.',
      directions:'Walk right 7, ride up, then walk left 2. Or take the near lift to the $25 duck.',
      map:'On the lower floor, start in column 1. Gate A is in 3 and alarm B in 6. Ride up at 8. The diamond is in upper 6. The cheap duck is in upper 1 via the lift in column 2. A wall divides upper 3.',
    },
    {
      title:'The Firebird', price:5600, start:[0,0], goal:[8,1],
      lifts:[3], walls:[], keys:[[5,0]],
      locks:[[2,0,'A'],[4,0,'B'],[4,1,'A'],[7,1,'AB']],
      plan:'A--B-B--A-AB--', route:'RRRRRLLDRRRRR',
      briefing:'Get the key upstairs, then double back to the lift. The last lock needs A and B together.',
      directions:'Right 5 to the key, left 2, down, then right 5. Put A and B on beats 11 and 12.',
      map:'Start in upper column 1. Gate A in 3, lift in 4, alarm B in 5 and key in 6. Return to the lift. Downstairs, gate A in 5 and double lock AB in 8 precede the Firebird in 9.',
    },
    {
      title:'The Midnight Crown', price:12000, start:[0,1], goal:[6,1],
      lifts:[2,7], walls:[[4,1]], keys:[[0,0],[8,1]],
      locks:[[1,1,'A'],[1,0,'B'],[3,0,'A'],[5,0,'B'],[6,0,'AB'],[7,1,'A']],
      plan:'A--B-B-A-BA-A-A-', route:'RRULLRRRRRRRDRLL',
      briefing:'Two keys, one crown. The right lift lands on a gate. Save another A for the return trip.',
      directions:'Right 2, up, left 2 for the first key. Right 7, down, right 1 for the second. Left 2 to the crown.',
      map:'Start in lower column 1. Gate A in 2, lift in 3, wall in 5. Upstairs, key in 1, alarm B in 2, gate A in 4, alarm B in 6 and AB lock in 7. Lift 8 descends onto gate A. Key in lower 9, crown in lower 7.',
    }
  ];
  const $ = id => document.getElementById(id);
  const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const cash = n => '$'+n.toLocaleString('en-US');
  const pad = n => String(n).padStart(2,'0');
  const same = (a,b) => a && b && a[0]===b[0] && a[1]===b[1];
  const moveNames={U:'up',D:'down',L:'left',R:'right','.':'wait'};
  const delta={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0],'.':[0,0]};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width:780px)');
  const progress = new Set();
  const drafts = new Map();
  const floor = $('floor'),modal = $('modal');
  let current=0,level,tape,head,undo,mode,player,moves,queue,flight,flash,notices;
  let suggested=false,over=null,ended=false,review=false,dialogType='';
  let time=0,last=0,drawn=-1000,angle=0,spinUntil=0,manual=false;
  let audio=null,sound=false;
  const idle=()=>mode==='record';
  const total=()=>tape.length;
  const cursor=()=>idle()?head:moves.length;
  const activeAt=i=>i<0||i>=total()?'':['A','B'].filter(ch=>tape[i]===ch||tape[i-1]===ch).join('');
  const live=()=>activeAt(Math.min(cursor(),total()-1));
  const lockAt=where=>level.locks.find(a=>same(a,where))?.[2]||'';
  const missing=(sig,i)=>[...sig].filter(ch=>!activeAt(i).includes(ch)).join('');
  const emptyPlayer=()=>({at:[...level.start],keys:[],dir:1,stolen:false,bargain:false});
  const label=ch=>ch==='A'?'open gate':ch==='B'?'mute alarm':ch==='-'?'blank':'empty';
  const bank=()=>[...progress].reduce((a,i)=>a+(i===3?25:levels[i].price),0);
  const full=()=>levels.every((_,i)=>progress.has(i));
  const gated=()=>modal.open||document.hidden;

  // Sound is optional. No AudioContext is created before the sound button is used.
  function note(hz,length=.06,delay=0,wave='sine',volume=.042){
    if(!sound||!audio||document.hidden)return;
    const oscillator=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
    oscillator.type=wave;oscillator.frequency.setValueAtTime(hz,t);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(t);oscillator.stop(t+length+.01)
  }
  function toggleAudio(){
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      sound=!sound;
      if(sound){audio.resume();note(660,.14);note(880,.12,.08)}else audio.suspend();
      $('sound').setAttribute('aria-pressed',String(sound));
      $('sound').innerHTML=icon(sound?'volume':'mute');
    }catch{sound=false;tell('Sound is unavailable in this browser. You can play silently.')}
  }

  // Moves, lifts and alarms all use the same integer tape clock.
  function nextCell(from,d){
    const [dx,dy]=delta[d],dest=[from[0]+dx,from[1]+dy];
    if(dest[0]<0||dest[0]>8||dest[1]<0||dest[1]>1)return null;
    if(dy&&!level.lifts.includes(from[0]))return null;
    if(level.walls.some(a=>same(dest,a)))return null;
    return dest;
  }
  function path(from,to){
    const seen=new Set([String(from)]), todo=[[from,[]]];
    while(todo.length){
      const [pos,steps]=todo.shift();
      if(same(pos,to))return steps;
      for(const d of ['R','L','U','D']){
        const dest=nextCell(pos,d);
        if(!dest||seen.has(String(dest)))continue;
        seen.add(String(dest));todo.push([dest,[...steps,d]])
      }
    }
    return null
  }
  function trace(from,steps){
    let pos=from;
    const cells=[];
    for(const d of steps){pos=nextCell(pos,d);if(!pos)break;cells.push(pos)}
    return cells
  }
  function required(){
    return trace(level.start,level.route).map((pos,i)=>({sig:lockAt(pos),i})).filter(a=>a.sig)
  }
  function firstMiss(){
    return required().find(({sig,i})=>missing(sig,i))
  }
  function firstTip(){
    if(suggested)return level.directions;
    if(!idle())return runTip();
    const miss=firstMiss();
    if(!miss)return 'Tape ready. Press <strong>Run tape</strong>, then '+(level.keys.length?'tap the first key.':'tap the diamond or use the arrows.');
    if(current===0){
      if(miss.i===1){
        if(head===0)return 'Punch <strong>Open gate (A)</strong> first. It covers your first two moves.';
        if(head===1)return 'Punch <strong>Open gate (A)</strong> now to cross on move 2.';
        return 'Select beat <strong>01</strong> and punch <strong>Open gate (A)</strong> to cover move 2.';
      }
      if(head===1)return 'Now add <strong>two blanks</strong> to reach beat 4. Each beat is one move.';
      if(head===2)return 'One more <strong>blank</strong>. The blue alarm is five steps from the start.';
      if(head===3||head===4)return 'Punch <b>Mute alarm (B)</b> now to cross the beams on move 5.';
      return 'Select beat <b>04</b> and punch <b>Mute alarm (B)</b> to cover move 5.'
    }
    if(tape.every(a=>a===null))return level.briefing;
    if(head===total())return 'Tape full. Select any beat to replace it, or press <strong>Run tape</strong> to try it.';
    return level.briefing;
  }
  function runTip(){
    if(review)return 'Replaying the heist. Tap the gallery or press <strong>Enter</strong> to take control.';
    if(ended)return player.bargain?'The gift shop will miss that duck.':'Score secured. The museum is none the wiser.';
    if(moves.length===total())return 'End of tape. Undo a move, rewind the run, or edit your signals.';
    if(player.keys.length<level.keys.length)return 'Collect '+(level.keys.length===1?'the key':'both keys')+' before the prize. <strong>'+player.keys.length+' / '+level.keys.length+'</strong> collected.';
    if(level.keys.length)return 'Keys secured. Make for <strong>'+level.title+'</strong>. Walk, ride a lift or tap the prize.';
    if(same(player.at,[1,1]))return 'Keep going right for the diamond. Or ride up here for a quick <strong>$25</strong>.';
    if(same(player.at,[7,1]))return 'Ride the <strong>lift up</strong>, then go left two steps to the diamond.';
    return 'Move one beat at a time, or <strong>tap the diamond</strong> to walk there. A closed lock stops you.'
  }
  function tell(html){notices=html;$('message').innerHTML=html||firstTip()}
  function describePosition(){
    const pos=player.at;
    return (idle()?'Operator. ':'Runner. ')+(pos[1]?'Lower':'Upper')+' floor, column '+(pos[0]+1)+
      '. '+(cursor()===total()?'End of tape.':'Next beat '+(cursor()+1)+'. Active signals '+(live()||'none')+'.')+
      ' '+player.keys.length+' of '+level.keys.length+' keys. '+level.map;
  }
  function createTape(){
    $('tape').style.setProperty('--count',total());$('tape').style.setProperty('--half',total()/2);
    $('tape').classList.toggle('long',total()>12);$('tape').replaceChildren();
    tape.forEach((v,i)=>{
      const btn=document.createElement('button');btn.type='button';
      btn.innerHTML='<span class="index">'+pad(i+1)+'</span><span class="mark"></span><span class="pulse"></span>';
      btn.addEventListener('click',()=>seek(i));$('tape').append(btn)
    })
  }
  function showTape(){
    const fixed=cursor();
    for(let i=0;i<total();i++){
      const btn=$('tape').children[i],v=tape[i],ghost=idle()&&suggested&&!v&&level.plan[i]!=='-';
      btn.className=['slot',v||'empty',fixed===i?'queued':'',!idle()&&i<fixed?'complete':'',ghost?'suggest guide'+level.plan[i]:''].join(' ');
      btn.children[1].textContent=ghost?level.plan[i]:v==='-'?'—':v||'·';
      btn.children[2].innerHTML=Array.from(activeAt(i),ch=>'<i class="'+ch+'"></i>').join('');
      const description='Beat '+(i+1)+', '+label(v)+(ghost?', suggested '+label(level.plan[i]):'')+
        '. Active signals '+(activeAt(i)||'none')+'. Select to edit.';
      btn.title=description;btn.setAttribute('aria-label',description);
      if(fixed===i)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current')
    }
    $('position').textContent=(fixed===total()?'END':pad(fixed+1))+' / '+pad(total());
    $('undoBeat').disabled=idle()?!undo.length:!moves.length;
    $('clearTape').disabled=idle()?tape.every(a=>a===null):!moves.length&&!queue.length;
    document.querySelectorAll('[data-signal]').forEach(btn=>{btn.disabled=head===total()});
    const sig=live();
    for(const ch of ['A','B'])$('lamp'+ch).classList.toggle('on',sig.includes(ch));
    $('duration').textContent=idle()?'Signals last 2 beats':fixed===total()?'End of tape':sig==='AB'?'Gate open · alarm muted':sig==='A'?'Gate open':sig==='B'?'Alarm muted':'No active signal';
    floor.setAttribute('aria-label',describePosition());
    const status=describePosition().replace(level.map,'');
    if($('status').textContent!==status)$('status').textContent=status;
    const tip=notices||firstTip();
    if($('message').innerHTML!==tip)$('message').innerHTML=tip
  }
  function showBank(){
    [...$('scores').children].forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',String(i===current));btn.classList.toggle('complete',progress.has(i));
      btn.setAttribute('aria-label','Score '+(i+1)+'. '+levels[i].title+', '+cash(levels[i].price)+(progress.has(i)?', secured':''))
    });
    const count=levels.filter((_,i)=>progress.has(i)).length;
    $('bank').innerHTML=count+' / 3 scores &nbsp;·&nbsp; <strong>'+cash(bank())+'</strong>'
  }
  function tips(){
    $('keytips').innerHTML=narrow.matches?(idle()?'Tap a beat to edit':'Tap a floor to walk'):
      idle()?'<kbd>A</kbd> <kbd>B</kbd> Signal &nbsp; <kbd>Space</kbd> Blank &nbsp; <kbd>Enter</kbd> Run tape':
        '<kbd>WASD</kbd> or tap to move &nbsp; <kbd>Space</kbd> Wait &nbsp; <kbd>Enter</kbd> Edit tape';
  }
  function displayMode(){
    const op=idle();$('deck').classList.toggle('runner',!op);
    $('role').textContent=op?'Operator':'Runner';$('pass').textContent=op?'PASS 1/2':'PASS 2/2';
    $('recording').textContent=op?'REC':'PLAY';$('punches').hidden=!op;$('arrows').hidden=op;
    $('switch').innerHTML=icon(op?'play':'edit')+'<span>'+(op?'Run tape':'Edit tape')+'</span><kbd>↵</kbd>';
    $('switch').title=op?'Start the runner pass (Enter)':'Edit the tape and return to the start (Enter)';
    $('undoBeat').innerHTML=icon('undo')+'<span>Undo</span>';
    $('clearTape').innerHTML=icon(op?'clear':'reset')+'<span>'+(op?'Clear':'Rewind')+'</span>';
    $('clearTape').title=op?'Clear tape':'Rewind to the start with this tape';
    $('hints').setAttribute('aria-pressed',String(suggested));
    $('hints').setAttribute('aria-label',suggested?'Hide hint':'Show a hint');
    $('tape').setAttribute('aria-label',op?'Select a beat to overwrite it':'Select a beat to return to the desk and edit');
    $('hints').querySelector('span').textContent=suggested?'Hide':'Hint';
    tips();showTape();showBank();draw()
  }
  function resetRunner(){
    player=emptyPlayer();moves=[];queue=[];flight=null;flash=null;ended=false;review=false;over=null;notices=''
  }
  function load(n,restart=false){
    if(level&&current!==n)drafts.set(current,{tape,head,undo});
    if(restart)drafts.delete(n);
    current=n;level=levels[n];
    ({tape,head,undo}=drafts.get(n)||{tape:Array(level.plan.length).fill(null),head:0,undo:[]});
    mode='record';suggested=false;resetRunner();angle=0;spinUntil=0;
    $('camera').textContent='CAM '+pad(n+1);$('room').textContent=level.title;
    $('prize').textContent=cash(level.price);Art.prize($('loot'),n);
    Art.build(level,n);createTape();displayMode();
  }
  function seek(i){
    if(!idle()){resetRunner();mode='record'}
    head=i;notices='';displayMode();note(495,.04)
  }
  function keyFlash(btn){
    btn.classList.add('pressed');setTimeout(()=>btn.classList.remove('pressed'),100)
  }
  function punch(ch){
    if(!idle()||head>=total())return;
    undo.push({tape:[...tape],head});tape[head++]=ch;
    spinUntil=time+300;notices='';over=null;
    keyFlash(document.querySelector('[data-signal="'+ch+'"]'));note(ch==='A'?440:ch==='B'?660:224,.11,0,'triangle');
    showTape();draw()
  }
  function toggleMode(){
    if(review){review=false;queue=[];tell('');return}
    const was=idle(),miss=firstMiss();
    if(was)head=0;
    else head=miss?Math.max(0,miss.i-1):Math.min(moves.length,total()-1);
    resetRunner();mode=was?'run':'record';spinUntil=time+390;
    if(was&&miss&&current===0&&tape.every(a=>!a||a==='-'))notices='No signals yet. Try the near lift for <strong>$25</strong>, or edit your tape for the diamond.';
    note(was?550:330,.12);displayMode()
  }
  function undoOne(){
    notices='';
    if(idle()){
      if(!undo.length)return;
      const prev=undo.pop();tape=prev.tape;head=prev.head
    }else{
      queue=[];review=false;flight=null;flash=null;ended=false;
      if(!moves.length)return;
      player=moves.pop().before;
    }
    note(300);spinUntil=time+220;showTape();draw()
  }
  function clear(){
    if(!idle()){resetRunner();displayMode();return}
    if(tape.every(a=>a===null))return;
    undo.push({tape:[...tape],head});tape.fill(null);head=0;notices='';showTape();draw()
  }
  function hint(){
    suggested=!suggested;notices='';displayMode()
  }
  function blockage(msg){
    queue=[];review=false;note(138,.14,0,'triangle');tell(msg);
  }
  function step(d){
    if(ended||idle()||gated())return;
    if(moves.length>=total()){blockage('End of tape. Undo a move, rewind this run or edit the tape.');return}
    const from=player.at,to=nextCell(from,d);
    if(!to){
      blockage(d==='D'||d==='U'?'Stand at a <strong>brass lift</strong> and follow its chevrons to change floors.':'No passage there. Look for a lift with gold chevrons.');return
    }
    const sig=d==='.'?'':lockAt(to),need=missing(sig,moves.length);
    if(need){
      const later=tape.findIndex((a,i)=>i>moves.length&&!missing(sig,i));
      const advice=later>=0?'Wait '+(later-moves.length)+' beat'+(later>moves.length+1?'s':'')+' to cross.':'Edit the tape and try again.';
      blockage('Beat '+(moves.length+1)+' needs '+(need.includes('A')?'<strong>A</strong>':'')+(need==='AB'?' + ':'')+(need.includes('B')?'<b>B</b>':'')+'. '+advice);
      return
    }
    if(same(to,level.goal)&&player.keys.length<level.keys.length){
      blockage('The case is locked. Pick up '+(level.keys.length===1?'the gold key':'both gold keys')+' first.');return
    }
    moves.push({before:player,d});player={...player,at:to,keys:[...player.keys],dir:d==='L'?-1:d==='R'?1:player.dir};
    const key=level.keys.findIndex(a=>same(a,to));
    const picked=key>=0&&!player.keys.includes(key);
    if(picked)player.keys.push(key);
    player.stolen=same(to,level.goal);player.bargain=same(to,level.cheap)||false;
    ended=player.stolen||player.bargain;
    if(ended)queue=[];
    const duration=reduce.matches?(review?225:70):(from[1]!==to[1]?370:d==='.'?130:200);
    flight={from,to,start:time,duration,d,picked};
    spinUntil=time+duration;notices='';
    if(picked)notices='<strong>Key secured.</strong> '+(player.keys.length===level.keys.length?'The case is ready.':'One more key to go.');
    if(sig){note(550,.11);note(825,.09,.07)}
    else note(d==='.'?230:170,.045,0,'triangle',.022);
    showTape();draw()
  }
  function walk(d,repeat=false){
    if(idle()||ended)return;
    if(review||!manual){queue=[];review=false}
    manual=true;over=null;
    if(!flight)step(d);else if(!repeat&&queue.length<4)queue.push(d);
    const btn=document.querySelector('[data-dir="'+d+'"]');if(btn)keyFlash(btn)
  }
  function tap(dest){
    if(ended)return;
    if(idle()){
      const sig=lockAt(dest);
      if(sig){
        const beats=trace(level.start,level.route).map((a,i)=>same(a,dest)?i+1:null).filter(Boolean);
        tell((sig==='AB'?'Use <strong>A</strong> and <b>B</b> on consecutive beats':sig==='A'?'Open gate <strong>A</strong>':'Mute alarm <b>B</b>')+' for move'+(beats.length>1?'s ':' ')+beats.join(' and ')+'.')
      }else if(same(dest,level.cheap)){
        tell('The <strong>$25 brass duck</strong> needs no signals. Run the tape and tap the duck.')
      }else if(level.lifts.includes(dest[0])){
        tell('Ride a <strong>brass lift</strong> for one beat. Press up or down, or tap the other landing.')
      }else tell(level.briefing);
      return
    }
    const steps=path(player.at,dest);
    if(!steps){blockage('A wall blocks that spot. Try another part of the gallery.');return}
    review=false;manual=false;queue=steps;over=null;tell('');
    if(!flight&&queue.length)step(queue.shift())
  }
  function settle(){
    const just=flight;flight=null;
    if(just.picked||ended){
      flash={x:player.at[0],y:player.at[1],start:time};
      note(670,.14);note(975,.18,.1)
    }
    if(ended){
      progress.add(player.bargain?3:current);showBank();draw();
      [523,659,784,1047].forEach((freq,i)=>note(freq,.35,.08*i,'triangle'));
      return
    }
    if(queue.length)step(queue.shift());else{review=false;showTape();draw()}
  }
  function draw(){
    const anim=flight&&!reduce.matches,rt=reduce.matches?0:time;
    const at=player.at;
    let [x,y]=at;
    if(anim){
      const f=Math.min(1,(time-flight.start)/flight.duration),k=f*f*(3-2*f);
      x=flight.from[0]+(x-flight.from[0])*k;y=flight.from[1]+(y-flight.from[1])*k;
    }
    const active=flight?activeAt(moves.length-1):idle()&&time<spinUntil&&head>0?activeAt(head-1):live();
    const route=suggested?trace(level.start,level.route):over&&!idle()?trace(at,path(at,over)||[]):null;
    Art.render(floor,level,current,{
      ...player,x,y,walk:!!anim&&flight.d!=='.',riding:!!anim&&flight.from[1]!==at[1],active,flash,route,hover:over,
      stolen:player.stolen&&!flight,bargain:player.bargain&&!flight
    },rt);
    Art.reels($('reels'),angle,time<spinUntil,active)
  }
  function tick(now){
    requestAnimationFrame(tick);
    if(gated()){last=now;return}
    const dt=last?Math.min(80,now-last):0;last=now;time+=dt;
    if(!reduce.matches&&time<spinUntil)angle+=dt*.006;
    if(flight&&time-flight.start>=flight.duration)settle();
    if(ended&&!flight&&flash&&time-flash.start>480){results();return}
    if(time-drawn>(flight||time<spinUntil||ended?25:reduce.matches?500:90)){drawn=time;draw()}
  }
  function open(type,html){
    dialogType=type;
    $('paper').innerHTML=html;
    modal.showModal();modal.scrollTop=0;
    const primary=modal.querySelector('.action');
    if(primary)primary.focus({preventScroll:true})
  }
  function dismiss(){
    const kind=dialogType;dialogType='';modal.close();last=0;
    if(kind==='result'){resetRunner();head=0;mode='record';displayMode()}
    floor.focus({preventScroll:true})
  }
  function help(){
    open('help','<span class="overline">Field manual</span><h2 id="modalName">How to play</h2>'+
      '<p><strong>1 · Record the desk.</strong> Punch one signal per beat. <strong>A</strong> opens gold gates. <b>B</b> mutes blue alarms. Each lasts for its beat and the next. Use a blank to let a beat pass.</p>'+
      '<p><strong>2 · Run the tape.</strong> Your recorded operator plays one beat for each step, lift ride or wait. Tap a destination or use the arrows. Tap your thief to stop. The A and B lamps show the next move’s signals. Reach the prize by the last beat.</p>'+
      '<p><strong>Locks check on entry.</strong> A blocked move costs nothing. For an AB lock, punch A then B and cross on the second beat. Collect every gold key before taking the prize.</p>'+
      '<p>Tap a tape slot to rewrite it from the desk. Editing rewinds the runner. <strong>Hint</strong> shows a route and suggested signals. The $25 duck in the first gallery is an optional shortcut.</p>'+
      '<details><summary>Keyboard controls</summary><p>A / B to record. Space for a blank or wait. Enter switches passes. Arrows or WASD move. Z undoes. H shows hints. R restarts this score. M toggles sound. P pauses. ? opens this guide. Esc closes a panel.</p></details>'+
      '<details><summary>Current gallery layout</summary><p>'+level.map+'</p><p>'+level.directions+'</p></details>'+
      '<button class="action" id="back">Got it</button>');
    $('back').onclick=dismiss
  }
  function pause(){
    if(modal.open)return;
    open('pause','<span class="overline">Security desk</span><h2 id="modalName">Tape paused</h2>'+
      '<p>'+level.title+' · '+(idle()?'Operator':'Runner')+' · '+Math.min(cursor()+1,total())+' / '+total()+' beats</p>'+
      '<button class="action" id="back">'+icon('play')+'Resume</button>');
    $('back').onclick=dismiss
  }
  function results(){
    const cheap=player.bargain,award=cheap?3:current;
    const route=moves.map(m=>m.d),next=levels.findIndex((lv,i)=>!progress.has(i));
    const done=full();
    open('result','<div class="result"><canvas id="prizeArt" width="30" height="28" aria-hidden="true"></canvas>'+
      '<span class="overline">'+(cheap?'The cheap shortcut':done?'All three scores secured':'Score secured')+'</span>'+
      '<h2 id="modalName">'+(cheap?'The Brass Duck':level.title)+'</h2>'+
      '<div class="winnings">'+cash(cheap?25:level.price)+'</div><p>'+
      (cheap?'One gift shop souvenir. The diamond is still upstairs.':route.length+' beats · '+tape.slice(0,route.length).filter(a=>a==='A'||a==='B').length+' signals · '+cash(bank())+' in the bag')+
      '</p><button class="action" id="next">'+(cheap?'Go for the diamond':done?'Back to the desk':'Next score')+'</button>'+
      '<button class="minor" id="watch">'+icon('play')+'Watch the heist again</button></div>');
    Art.prize($('prizeArt'),award);
    $('next').onclick=()=>{dismiss();if(!cheap&&!done)load(next)};
    $('watch').onclick=()=>{
      dismiss();mode='run';resetRunner();queue=route;manual=false;review=true;displayMode();step(queue.shift())
    }
  }
  function hit(ev){
    const rect=floor.getBoundingClientRect();
    const x=Math.floor((ev.clientX-rect.left)*9/rect.width),y=(ev.clientY-rect.top)/rect.height<.49?0:1;
    return [Math.max(0,Math.min(x,8)),y]
  }
  function events(){
    levels.forEach((lv,i)=>{
      const btn=document.createElement('button'),cv=document.createElement('canvas');
      cv.width=30;cv.height=28;cv.setAttribute('aria-hidden','true');Art.prize(cv,i);
      btn.append(cv,pad(i+1));btn.title=lv.title+' · '+cash(lv.price);
      btn.onclick=()=>{if(current!==i)load(i)};$('scores').append(btn)
    });
    document.querySelectorAll('[data-signal]').forEach(btn=>btn.onclick=()=>punch(btn.dataset.signal));
    document.querySelectorAll('[data-dir]').forEach(btn=>btn.onclick=()=>walk(btn.dataset.dir));
    $('restart').onclick=()=>load(current,true);$('sound').onclick=toggleAudio;$('guide').onclick=help;
    $('pauseGame').onclick=pause;$('hints').onclick=hint;$('switch').onclick=toggleMode;
    $('undoBeat').onclick=undoOne;$('clearTape').onclick=clear;
    $('close').onclick=dismiss;
    modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
    modal.addEventListener('click',e=>{if(e.target===modal){
      const r=modal.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
    }});
    floor.onclick=e=>tap(hit(e));
    floor.onpointermove=e=>{if(e.pointerType==='mouse'&&!gated())over=hit(e)};
    floor.onpointerleave=()=>{over=null};
    document.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(btn&&e.detail>0&&document.activeElement===btn)btn.blur()
    },true);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){pause();if(sound&&audio)audio.suspend()}
      else if(audio&&sound)audio.resume()
    });
    window.addEventListener('pagehide',pause);
    narrow.addEventListener('change',tips);
    document.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const k=e.key.toLowerCase();
      if(modal.open){
        if(dialogType==='pause'&&k==='p'&&!e.repeat){e.preventDefault();dismiss()}
        return
      }
      if((k===' '||k==='enter')&&e.target.closest?.('button'))return;
      const direction={arrowup:'U',arrowdown:'D',arrowleft:'L',arrowright:'R',w:'U',a:'L',s:'D',d:'R',' ':'.'}[k];
      if(!idle()&&direction){e.preventDefault();walk(direction,e.repeat);return}
      if(e.repeat)return;
      const actions={r:()=>load(current,true),m:toggleAudio,p:pause,escape:pause,'?':help,h:hint,z:undoOne,backspace:undoOne,enter:toggleMode};
      if(idle())Object.assign(actions,{a:()=>punch('A'),b:()=>punch('B'),' ':()=>punch('-'),arrowleft:()=>seek(Math.max(0,head-1)),arrowright:()=>seek(Math.min(total()-1,head+1))});
      if(Object.hasOwn(actions,k)){e.preventDefault();actions[k]()}
    });
  }
  Art.portrait($('face'));events();load(0);requestAnimationFrame(tick)
})();

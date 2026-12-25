(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = document.querySelector('canvas');
  const view = window.BackspinView, audio = window.BackspinAudio;
  const game = new window.BackspinGame(event);
  const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
  let drag = null, keyboard = false, popup = '', muted = false, endDelay = 0;
  let time = 0, last = 0, elapsed = 0, paintAt = 0;
  const fixed = 1000/120;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aiming = () => !!drag || keyboard;

  function readSetting(key,fallback) {
    try { return localStorage.getItem('backspin.'+key) || fallback; }
    catch { return fallback; }
  }
  function saveSetting(key,value) {
    try { localStorage.setItem('backspin.'+key,String(value)); }
    catch { /* Local scores are optional on file URLs. */ }
  }
  function enableAudio() {
    if (!muted) audio?.unlock();
  }
  function sound(name,amount=1) {
    if (!muted) audio?.play(name,amount);
  }
  function setMuted(value) {
    muted=value;
    audio?.mute(muted);
    $('sound').classList.toggle('muted',muted);
    $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
    $('sound').title=(muted?'Enable':'Mute')+' sound (M)';
  }
  function toggleSound() {
    setMuted(!muted);
    saveSetting('muted',muted?'yes':'no');
    enableAudio();
    sound('click');
  }
  function status() {
    const active = aiming()&&!game.running&&!popup;
    $('meter').hidden=!active;
    if (active) {
      const percent=Math.round(game.power*100);
      $('hint').textContent='Power '+percent+'%';
      $('power').style.width=percent+'%';
    } else if (game.running) {
      $('hint').textContent=game.bonus?'Trick shot! +'+game.bonus+' shot'+(game.bonus===1?'':'s'):game.scratch?'Scratch · Cue ball returns':'Pocket the comets';
    } else {
      $('hint').textContent=game.previous.length
        ? 'Drag back to aim · Release to shoot'
        : 'Drag back and release to pocket the comets';
    }
    $('ghost').textContent=active
      ? 'Bank or ghost pocket earns +1 shot'
      : game.previous.length
        ? game.running ? game.echo?'Ghost in play':'Ghost complete' : 'Ghost ready · It can hit any ball'
        : 'Your last shot returns as a ghost';
  }
  function hud() {
    $('name').textContent=game.layout.name;
    $('level').textContent='TABLE 0'+(game.level+1)+' / 03';
    $('shots').textContent=game.left;
    $('shots').classList.toggle('low',game.left<=2);
    $('score').textContent=String(game.score).padStart(4,'0');
    $('comets').replaceChildren();
    $('comets').setAttribute('aria-label',game.remaining+' comets left');
    for(let i=0;i<game.layout.comets.length;i++) {
      const dot=document.createElement('i');
      if(i>=game.remaining) dot.className='gone';
      $('comets').append(dot);
    }
    status();
    paintAt=0;
  }
  function event(name,b,intensity) {
    if(name!=='ready') sound(name,intensity);
    view.impact(name,b,intensity);
    if(['cue','ready','pocket','scratch','clear','win','fail'].includes(name)) hud();
    if(game.result) endDelay=550;
    if(name==='ready' || game.result) canvas.style.cursor='crosshair';
  }
  function show(kind,kicker,title,description,button) {
    popup=kind;
    $('kicker').textContent=kicker;
    $('result').textContent=title;
    $('details').innerHTML=description;
    $('action').textContent=button;
    $('overlay').hidden=false;
    $('action').focus({preventScroll:true});
  }
  function hide() {
    popup='';
    $('overlay').hidden=true;
    paintAt=0;
  }
  function reset(next=false) {
    endDelay=0;
    drag=null;
    keyboard=false;
    hide();
    view.clear();
    if(next) game.advance();
    else game.reset();
    canvas.style.cursor='crosshair';
    canvas.focus({preventScroll:true});
    hud();
    sound(next?'click':'reset');
  }
  function finish() {
    const tally=game.score.toLocaleString('en-US');
    const spare=game.left*25;
    if(game.result==='fail') {
      const remaining=game.remaining+' comet'+(game.remaining===1?'':'s');
      show('fail','OUT OF SHOTS','Try another angle', '<p>'+remaining+' left on '+game.layout.name+'.</p><p>Pocket a comet off a rail or with your <em>ghost</em> to earn <b>one extra shot</b>.</p>','Retry table');
    } else if(game.result==='win') {
      const best=Math.max(Number(readSetting('best','0'))||0,game.score);
      saveSetting('best',best);
      show('win','ALL THREE TABLES CLEARED','You win!','<p>All 12 comets pocketed. <b>'+tally+' points</b></p><p>Best run &nbsp; <em>'+best.toLocaleString('en-US')+'</em></p>','Play again');
    } else {
      const tricks=[];
      if(game.banks) tricks.push(game.banks+' bank'+(game.banks===1?'':'s'));
      if(game.ghostPots) tricks.push(game.ghostPots+' ghost pocket'+(game.ghostPots===1?'':'s'));
      if(spare) tricks.push('+'+spare+' for shots left');
      show('clear','TABLE 0'+(game.level+1)+' / 03', 'Table clear!',
        '<p><b>'+tally+' points</b></p>'+(tricks.length?'<p>'+tricks.join(' · ')+'</p>':''),
        'Next table');
    }
  }
  function help() {
    if(popup==='help') { hide();status();canvas.focus({preventScroll:true});return; }
    if(game.result || popup) return;
    cancelAim();
    sound('click');
    show('help','COMET POOL','How to play',
      '<p>Sink every <b>orange comet</b> before you run out of shots. Drag back anywhere on the table and release to shoot the white ball.</p>'+
      '<p>Your <em>blue ghost</em> repeats the last shot and hits any ball in its path.</p>'+
      '<p>A bank or ghost pocket earns <b>+1 shot</b>. Sink several at once to multiply your score. A scratched cue ball returns for free.</p>'+
      (matchMedia('(pointer:fine)').matches?'<p class="keys">← → Aim &nbsp; ↑ ↓ Power &nbsp; Space Shoot &nbsp; R Retry</p>':''),
      'Got it');
  }
  function action() {
    if(popup==='help') {
      hide();status();canvas.focus({preventScroll:true});sound('click');
    } else if(popup) reset(true);
  }

  function cancelAim() {
    if(drag) {
      game.angle=drag.original;
      game.power=drag.power;
    }
    keyboard=false;drag=null;
    canvas.style.cursor=game.running?'default':'crosshair';
    status();paintAt=0;
  }
  function fire() {
    drag=null;keyboard=false;
    if(game.fire()) canvas.style.cursor='default';
    else status();
    paintAt=0;
  }
  function move(e) {
    if(!drag || drag.id!==e.pointerId) return;
    const pos=view.point(e);
    drag.end=pos;
    const dx=drag.start.x-pos.x,dy=drag.start.y-pos.y;
    const length=Math.hypot(dx,dy);
    if(length>5) {
      const angle=Math.atan2(dy,dx);
      game.angle=game.assist(angle,drag.touch ? .035 : .019);
    }else game.angle=drag.original;
    drag.length=length;
    game.power=clamp((length-4)/184,0,1);
    status();paintAt=0;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(game.running || game.result || popup || drag || e.button!==0) return;
    e.preventDefault();
    enableAudio();
    keyboard=false;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,start:view.point(e),length:0,original:game.angle,power:game.power,touch:e.pointerType!=='mouse'};
    game.power=0;
    canvas.style.cursor='grabbing';
    status();paintAt=0;
  });
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId) return;
    move(e);
    if(drag.length<16) cancelAim();
    else fire();
  });
  for (const type of ['pointercancel','lostpointercapture']) {
    canvas.addEventListener(type,e=>{if(drag?.id===e.pointerId)cancelAim();});
  }
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerdown',enableAudio,{capture:true});
  $('sound').onclick=toggleSound;
  $('help').onclick=help;
  $('reset').onclick=()=>reset();
  $('action').onclick=action;

  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey) return;
    const k=e.key.toLowerCase();
    if(e.repeat && !k.startsWith('arrow'))return;
    if(k==='m') {toggleSound();return;}
    if(k==='r') {enableAudio();reset();return;}
    if(k==='h'||k==='?') {enableAudio();help();return;}
    if(k==='escape') {
      if(popup==='help') help();
      else cancelAim();
      return;
    }
    if(popup) {
      if(k==='tab'){e.preventDefault();$('action').focus({preventScroll:true});}
      else if(k==='enter'||k===' ') {e.preventDefault();enableAudio();action();}
      return;
    }
    if(game.running || game.result || drag) return;
    if(!['arrowleft','arrowright','arrowdown','arrowup',' '].includes(k))return;
    if(k===' ' && e.target.tagName==='BUTTON' && !keyboard)return;
    e.preventDefault();enableAudio();
    if(k===' ') {fire();return;}
    keyboard=true;
    const angle=e.shiftKey ? .003 : .019;
    if(k==='arrowleft')game.angle-=angle;
    if(k==='arrowright')game.angle+=angle;
    if(k==='arrowup')game.power=clamp(game.power+.035,.1,1);
    if(k==='arrowdown')game.power=clamp(game.power-.035,.1,1);
    status();paintAt=0;
  });
  window.addEventListener('resize',()=>{cancelAim();view.fit();paintAt=0;});
  window.addEventListener('blur',()=>{if(drag)cancelAim();});
  document.addEventListener('visibilitychange',()=>{last=0;elapsed=0;});

  function frame(now) {
    const delta=last?Math.min(60,now-last):0;
    last=now;
    if(!popup && !document.hidden) {
      time+=delta;
      elapsed+=delta;
      while(elapsed>=fixed) {
        const ghost=game.echo;
        if(game.running)game.step();
        if(game.running && ghost && !game.echo)status();
        elapsed-=fixed;
      }
      if(endDelay>0) {
        endDelay-=delta;
        if(endDelay<=0)finish();
      }
    }
    if(now>=paintAt || game.running && !popup || endDelay>0) {
      view.draw(game,aiming(),time,drag);
      paintAt=now+(popup?500:reduced?100:1000/30);
    }
    requestAnimationFrame(frame);
  }
  setMuted(readSetting('muted','no')==='yes');
  hud();
  requestAnimationFrame(frame);
})();

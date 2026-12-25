(() => {
  'use strict';
  const Art=SilverArt, L=Labyrinth;
  const $=id=>document.getElementById(id);
  const levels=L.levels;
  const roman=['I','II','III','IV','V','VI'];
  const modal=$('modal'), flip=$('flip'), board=$('board');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey='silver-chambers-v1';
  let index=0, level, player, previous=[], reached=0, facing=1, queue=[];
  let tick=0, notification=0, after=0, dialogMode='', audio=null, enabled=false, lastPointer='';
  try {
    const saved=Number(localStorage.getItem(storageKey));
    if(Number.isInteger(saved) && saved>=0 && saved<=levels.length) reached=saved;
  } catch { /* File storage is optional. */ }
  function remember() {
    try { localStorage.setItem(storageKey,String(reached)); } catch {}
  }
  $('sky').innerHTML=Art.sky();
  $('paints').innerHTML=Art.definitions();
  function alignSky() {
    const box=$('sky').getBoundingClientRect();
    if(box.height) $('sky').style.setProperty('--aspect',(box.width*940)/(box.height*1600));
  }
  alignSky();
  window.addEventListener('resize',alignSky);

  function notes(pitches,duration=.53,volume=.047) {
    if(!enabled || !audio || document.hidden || audio.state==='closed') return;
    pitches.forEach((hz,i)=>{
      const time=audio.currentTime+i*.095;
      const osc=audio.createOscillator(), gain=audio.createGain();
      osc.type='sine';
      osc.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(volume,time+.025);
      gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(time); osc.stop(time+duration+.01);
      osc.onended=()=>{osc.disconnect(); gain.disconnect();};
    });
  }
  $('audio').onclick=async()=>{
    try {
      if(enabled) {
        enabled=false;
        const old=audio;
        audio=null;
        if(old) await old.close();
      } else {
        const Audio=window.AudioContext||window.webkitAudioContext;
        audio=new Audio();
        await audio.resume();
        enabled=true;
        notes([329.63,493.88,659.26]);
      }
    } catch { enabled=false; announce('Sound is unavailable in this browser.'); }
    $('audio').setAttribute('aria-pressed',String(enabled));
    $('audio').title=enabled?'Turn sound off':'Turn sound on';
    $('audio').querySelector('use').setAttribute('href',enabled?'#sound':'#mute');
  };
  function stopWalking() {
    clearTimeout(tick);
    queue=[];
    clearHover();
  }
  function available(p=player) {
    return L.actions.filter(dir=>L.step(level,p,dir));
  }
  function description() {
    const where=p=>(p.side?'moon':'sun')+' side, column '+(p.side?5-p.x:p.x+1)+', row '+(p.y+1);
    const stars=level.stars.filter((s,i)=>!(player.collected & (1<<i)));
    return 'Traveler on the '+where(player)+'. Available moves: '+available().join(', ')+'. '+
      (stars.length?stars.map(s=>'Star on the '+where(s)+'.').join(' '):'Door open.')+
      ' Door on the '+where(level.door)+'.'+(level.switches?' '+(player.phase?'Round turquoise':'Diamond red')+' bridges raised.':'');
  }
  function canTurn() { return !!L.step(level,player,'flip'); }
  function reminder() {
    const amount=level.stars.filter((s,i)=>!(player.collected&(1<<i))).length;
    if(L.won(level,player)) return 'The silver opens.';
    if(!amount) {
      if(index===0 && player.side===0 && !canTurn()) return 'Walk back to where both paths meet.';
      if(player.side!==level.door.side) return canTurn()?'Turn the glass to carry the light across.':'Find a tile where your reflection can stand.';
      if(L.path(level,player,level.door)) return 'Walk through the glowing arch.';
      return 'Find a path to the glowing arch.';
    }
    if(index===0 && player.side===1) return 'The star is across the glass. Turn back to collect it.';
    if(!previous.length) {
      if(index===0) return 'Walk to the star and carry it through the mirror.';
      if(index===1) return 'Gather both stars. Turn wherever the paths meet.';
      if(index===2) return 'Step on the round switch to exchange the bridges.';
      if(index===3) return 'A switch also turns when you land on it in the glass.';
      if(index===4) return 'Both bridges obey the same switch.';
      return 'Bring the last three stars to the moonlit arch.';
    }
    if(index===0) return 'Touch the golden star to gather its light.';
    return (amount===1?'One star remains.':amount+' stars remain.')+
      (level.switches?(player.phase?' Turquoise bridges are raised.':' Red bridges are raised.'):' Follow your reflection.');
  }
  function announce(message,ms=2400) {
    clearTimeout(notification);
    $('instruction').textContent=message;
    if(ms) notification=setTimeout(()=>{$('instruction').textContent=reminder();},ms);
  }
  function hud() {
    clearTimeout(notification);
    const complete=player.collected===level.all;
    $('back').disabled=!previous.length;
    $('counter').textContent='Chamber '+roman[index]+' / VI';
    $('name').textContent=level.name;
    $('progress').innerHTML=levels.map((_,i)=>'<i class="'+(i===index?'current':i<reached?'done':'')+'"></i>').join('');
    $('pocket').innerHTML=level.stars.map((_,i)=>'<svg class="'+(player.collected&(1<<i)?'lit':'')+'"><use href="#star"/></svg>').join('');
    $('pocket').setAttribute('aria-label',player.collected.toString(2).replaceAll('0','').length+' of '+level.stars.length+' stars collected');
    flip.title=canTurn()?'Turn the glass (Space)':'The reflection needs solid ground';
    $('instruction').textContent=reminder();
    $('mapText').textContent=description();
    $('reader').textContent=description()+(complete?' The way is open.':'');
  }
  function paintLand() {
    $('land').innerHTML=level.maps.map((map,k)=>Art.land(map,k,player.phase)).join('');
  }
  const pos=p=>Art.position(p.side,p.x,p.y);
  const atPoint=(p,body)=>Art.at(...pos(p),body);
  const tileId=p=>'tile-'+p.side+'-'+p.x+'-'+p.y;
  function paintItems() {
    let objects=atPoint(level.door,Art.door(level.door.side,player.collected===level.all));
    level.stars.forEach((s,i)=>{
      if(!(player.collected & (1<<i))) objects+=atPoint(s,Art.star(s.side));
    });
    $('things').innerHTML=objects;
  }
  function paintTargets() {
    const hits=[],tall=[];
    level.maps.forEach((map,side)=>map.forEach((row,y)=>[...row].forEach((t,x)=>{
      if(t==='.') return;
      const obj={x,y,side}, key=' data-x="'+x+'" data-y="'+y+'" data-side="'+side+'"';
      const attrs=' class="hit"'+key;
      hits.push(atPoint(obj,Art.path(Art.tile,'transparent',attrs+' id="'+tileId(obj)+'"'+(side?' transform="scale(-1 1)"':''))));
      if(t==='D') tall.push(atPoint(obj,Art.path('M-42-9V-102Q0-175 42-102V-9Z','transparent',attrs)));
      if(t==='*'&&level.stars.some((s,i)=>L.same(obj,s)&&!(player.collected&(1<<i)))) {
        tall.push(atPoint(obj,Art.disc(0,-42,33,'transparent',attrs)));
      }
    })));
    const other={...player,side:1-player.side};
    tall.push(atPoint(other,Art.path('M-21-5V-78H21V-5Z','transparent','class="hit" data-side="'+other.side+'" data-x="'+other.x+'" data-y="'+other.y+'"')));
    $('targets').innerHTML=hits.concat(tall).join('');
  }
  function paintActors(from=null) {
    const turn=from && from.side!==player.side;
    const actors=$('actors');
    actors.innerHTML=[1-player.side,player.side].map(k=>{
      const ghost=k!==player.side, p={...player,side:k};
      return Art.at(...pos(p),Art.group(Art.figure(ghost,player.collected,ghost?-facing:facing,canTurn()),'class="traveler"'));
    }).join('');
    if(!from||reduced.matches||!actors.animate) return;
    if(turn) {
      const seam=document.querySelector('.seam');
      seam.classList.remove('cross');
      requestAnimationFrame(()=>seam.classList.add('cross'));
      actors.animate([{opacity:.18},{opacity:1}],{duration:380,easing:'ease-out'});
      return;
    }
    const [x0,y0]=pos(from), [x1,y1]=pos(player);
    [...actors.querySelectorAll('.traveler')].forEach((el,i)=>{
      const dx=(i?1:-1)*(x0-x1),dy=y0-y1;
      el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},
        {transform:'translate('+(dx/2)+'px,'+(dy/2-5)+'px)'},{transform:'translate(0,0)'}],
        {duration:153,easing:'ease-out'});
    });
  }
  // A single thread of light traces the actual crossing, including a carried star.
  function glints(from) {
    const layer=$('glints');
    if(!from || reduced.matches) { layer.innerHTML=''; return; }
    const [x,y]=pos(player), [prior]=pos(from);
    if(from.side!==player.side) {
      const row=y-36, bow=Math.min(145,Math.abs(x-prior)*.18);
      const curve='M'+prior+' '+row+' Q700 '+(row-bow)+' '+x+' '+row;
      const color=player.collected?'#fff5b4':'#edffff';
      layer.innerHTML=Art.path(curve,'none','stroke="'+color+'" stroke-width="2.4" pathLength="100" class="silk"')+
        Art.path(curve,'none','stroke="'+color+'" stroke-width="8" pathLength="100" class="silk glow"');
    } else if(from.collected!==player.collected) {
      let shards='';
      for(let i=0;i<10;i++) {
        const a=i*Math.PI/5;
        shards+=Art.group(Art.group(Art.path(Art.starShape,'#fff8c7'),'transform="scale(.29)"'),
          'class="spark" style="--dx:'+Math.round(Math.cos(a)*63)+'px; --dy:'+Math.round(Math.sin(a)*55)+'px"');
      }
      layer.innerHTML=Art.at(x,y-42,shards);
    }
  }
  function refresh(from=null) {
    if(!from || from.phase!==player.phase) paintLand();
    if(!from || from.collected!==player.collected) paintItems();
    paintActors(from); glints(from); paintTargets(); hud();
  }
  function openChamber(i) {
    if(modal.open) modal.close();
    stopWalking();
    clearTimeout(after);
    index=i; level=levels[i]; previous=[]; facing=1; player={...level.start};
    refresh();
    if(!reduced.matches&&board.animate) board.animate([{opacity:.38},{opacity:1}],{duration:400});
  }
  function finish() {
    stopWalking();
    reached=Math.max(reached,index+1);
    remember();
    notes([329.63,493.88,659.26,739.99,987.77],1.3);
    clearTimeout(after);
    after=setTimeout(()=>{if(L.won(level,player)&&!document.hidden) show('won');},reduced.matches?0:570);
  }
  function move(dir) {
    if(modal.open||document.hidden||L.won(level,player)) return false;
    const to=L.step(level,player,dir);
    if(!to) {
      if(dir==='flip') {
        announce('No stone beneath your reflection. Move to a shared tile.');
        if(!reduced.matches && flip.animate) flip.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:210});
      } else announce('There is a gap here. Try another path.',1350);
      return false;
    }
    const old=player;
    previous.push(old);
    if(previous.length>700) previous.shift();
    facing=dir==='flip'?-facing:pos(to)[0]>pos(old)[0]?1:-1;
    player=to;
    refresh(old);
    if(L.won(level,player)) { finish(); return false; }
    if(old.collected!==to.collected) notes([493.88,739.99,987.77],1.12);
    else if(old.phase!==to.phase) {
      announce((player.phase?'Turquoise circles':'Red diamonds')+' now form a bridge.');
      notes([164.81,329.63,493.88]);
    } else if(dir==='flip') notes([293.66,440,587.33],.93);
    else notes([player.side?220:196],.18,.022);
    if(L.same(level.door,player)) announce('The arch needs every star to open.');
    return true;
  }
  function control(dir) {
    stopWalking();
    move(dir);
  }
  function undo() {
    if(!previous.length||modal.open) return;
    stopWalking(); clearTimeout(after);
    const old=player;
    player=previous.pop();
    if(old.side!==player.side) facing*=-1;
    refresh(old);
    notes([293.66,196],.3,.03);
  }
  function clearHover() {
    for(const n of document.querySelectorAll('.hit.hover,.hit.route,.hit.destination')) n.setAttribute('class','hit');
    lastPointer='';
  }
  function hit(event) {
    const el=event.target.closest('.hit');
    if(!el) return null;
    return {x:+el.dataset.x,y:+el.dataset.y,side:+el.dataset.side};
  }
  board.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||queue.length||modal.open) return;
    const p=hit(event);
    if(!p) { if(lastPointer) clearHover(); return; }
    if(lastPointer===tileId(p)) return;
    clearHover();
    lastPointer=tileId(p);
    let at=player;
    const route=p.side===player.side?L.path(level,player,p):['flip'];
    if(!route) return;
    for(const dir of route) {
      at=L.step(level,at,dir);
      if(!at) return;
      $(tileId(at))?.classList.add('route');
    }
    $(tileId(at))?.classList.add('hover');
  });
  board.addEventListener('pointerleave',clearHover);
  function walk() {
    if(!queue.length||document.hidden||modal.open) return;
    if(!move(queue.shift())) { stopWalking(); return; }
    if(queue.length) tick=setTimeout(walk,reduced.matches?65:173);
  }
  board.addEventListener('click',event=>{
    if(document.hidden||modal.open||L.won(level,player)) return;
    const p=hit(event);
    if(!p) return;
    stopWalking();
    if(p.side!==player.side) { move('flip'); return; }
    const route=L.path(level,player,p);
    if(!route) {
      if('ab'.includes(L.tile(level,p))&&!L.solid(level,{...p,phase:player.phase})) announce('Step on a round switch to raise this bridge.');
      else announce(level.switches?'Choose a nearer tile or step on a switch.':'That path is separate. Try the mirror.');
      return;
    }
    queue=route;
    walk();
  });
  flip.onclick=()=>control('flip');
  $('back').onclick=undo;
  $('reset').onclick=()=>openChamber(index);
  document.querySelectorAll('[data-dir]').forEach(btn=>{btn.onclick=()=>control(btn.dataset.dir);});
  function show(mode) {
    stopWalking();
    clearTimeout(after);
    const last=index===levels.length-1;
    dialogMode=mode;
    let label='',heading='',details='',action='Return';
    if(mode==='help') {
      label='A guide to the glass';
      heading='Through Silver';
      details='<div class="rules"><p><b>Walk</b> with the arrows or WASD, or tap any connected tile. The red traveler is you.</p>'+
        '<p><b>Turn the glass</b> with Space, the button or a tap on the opposite side. Your pale reflection must have stone beneath its feet.</p>'+
        '<p><b>Carry every star</b> across the two paths. Walk into the glowing arch to leave.</p>'+
        (level.switches?'<p><b>Round switches</b> trade red diamond bridges for turquoise circles. Walking or turning onto one changes both sides.</p>':'')+
        '<p>Press <b>Z</b> to undo a step or <b>R</b> to restart. Select the chamber title to revisit a path.</p></div>'+
        '<button class="row" id="clue"><span>Show a hint</span><span>↗</span></button>';
      action='Back to the path';
    } else if(mode==='menu') {
      label='Through Silver'; heading='The chambers';
      details=levels.map((l,i)=>'<button class="row" data-level="'+i+'" '+(i>reached?'disabled':'')+'><span>'+roman[i]+'</span><span>'+l.name+'</span><span>'+(i>reached?'Locked':i===index?'Here':i<reached?'✓':'Open')+'</span></button>').join('');
    } else {
      label=last?'All six chambers crossed':'Chamber '+roman[index]+' complete';
      heading=last?'Beyond the glass':level.name;
      details=last?'<p>For a moment, the two skies share one light. Your reflection bows and walks into the morning.</p>':
        '<p>Next · '+levels[index+1].name+'</p>';
      action=last?'Return to First Light':'Next chamber';
    }
    $('modalLabel').textContent=label;
    $('heading').textContent=heading;
    $('details').innerHTML=details;
    $('accept').textContent=action;
    $('dismiss').hidden=mode==='won';
    $('dismiss').style.display=mode==='won'?'none':'';
    if(mode==='help') $('clue').onclick=()=>{
      const route=L.path(level,player);
      let hint='Undo a step or restart this chamber.';
      if(route?.length) {
        if(route[0]==='flip') hint='Turn the glass from this tile.';
        else {
          const n=route.findIndex(d=>d!==route[0]);
          const count=n===-1?route.length:n;
          hint='Walk '+route[0]+' '+count+' '+(count===1?'tile.':'tiles.');
        }
      }
      $('clue').outerHTML='<p><b>Hint</b> · '+hint+'</p>';
    };
    $('details').querySelectorAll('[data-level]').forEach(btn=>{btn.onclick=()=>openChamber(+btn.dataset.level);});
    if(!modal.open) modal.showModal();
    $('accept').focus({preventScroll:true});
  }
  $('guide').onclick=()=>show(L.won(level,player)?'won':'help');
  $('select').onclick=()=>show(L.won(level,player)?'won':'menu');
  $('dismiss').onclick=()=>modal.close();
  $('accept').onclick=()=>dialogMode==='won'?openChamber((index+1)%levels.length):modal.close();
  modal.addEventListener('cancel',e=>{if(dialogMode==='won') e.preventDefault();});
  const keys={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',a:'left',s:'down',d:'right',' ':'flip'};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||modal.open||document.hidden) return;
    const key=e.key.toLowerCase();
    if(key===' ' && e.target.tagName==='BUTTON' && e.target!==flip && e.target.matches(':focus-visible')) return;
    const dir=keys[key];
    if(dir) {
      e.preventDefault();
      if(dir!=='flip'||!e.repeat) control(dir);
    } else if(!e.repeat) {
      if(key==='r') openChamber(index);
      else if(key==='z') undo();
      else if(key==='?'||key==='h'||key==='escape') { e.preventDefault(); $('guide').click(); }
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {
      stopWalking(); clearTimeout(after); clearTimeout(notification);
      document.getAnimations().forEach(a=>a.pause());
      if(audio) audio.suspend().catch(()=>{});
    } else {
      document.getAnimations().forEach(a=>a.play());
      if(enabled&&audio) audio.resume().catch(()=>{});
      $('instruction').textContent=reminder();
      if(L.won(level,player)&&!modal.open) show('won');
    }
  });
  openChamber(reached===levels.length ? 0 : reached);
})();

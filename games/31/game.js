'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const art=window.gardenArt, sound=window.chimes, nursery=window.nursery;
  const {icon,svg,flower,animate}=art;
  const grid=$('grid'), modal=$('modal');
  const orders=[
    ['First Light','A lantern bouquet for the last tram home.'],
    ['Moth Waltz','For the silver moths at the rooftop ball.'],
    ['Blue Hour','The night watch wants a little sky indoors.'],
    ['Solar Tea','A pot of sunshine for the moon café.'],
    ['Starfall','For a wish caught in the observatory roof.'],
    ['Daybreak','Wake the city with one last burst of light.']
  ];
  const species=['Star lily','Moonbell','Sun dahlia'];
  const scoreKey='blackout-florist.best.v1';
  const cells=[];
  let level=0,remix=false,plan,pots,live,history=[],longest=0,won=false;
  let shiftStars=0,shiftMoves=0,shiftBest=0;
  let held=-1,drag=null,comboAnimation=null,ignoreClickUntil=0;
  const moves=()=>history.length;
  const saveBest=stars=>{
    try {
      const best=Math.max(stars,parseInt(localStorage.getItem(scoreKey),10)||0);
      localStorage.setItem(scoreKey,String(best));
      return best;
    } catch (error) {return stars;}
  };

  function notes(html){
    $('guide').innerHTML=html||'<b>Tap to rotate.</b> Connect every flower to the bolt. Drag between tiles to swap them.';
  }
  function deselect(){
    held=-1;
    cells.forEach(b=>b.classList.remove('hint','to','picked','over'));
  }
  function start(retry=false){
    if(!retry)plan=nursery.make(level,remix);
    pots=plan.pots.slice();
    live=nursery.flow(pots,plan.source);
    history=[];longest=0;won=false;
    art.clear();deselect();notes();clearCombo();
    $('shift').textContent='Order 0'+(level+1)+' / 06';
    $('progress').innerHTML=orders.map((_,i)=>'<b class="'+(i<level?'done':i===level?'active':'')+'"></b>').join('');
    $('name').textContent=orders[level][0];
    $('story').textContent=orders[level][1];
    draw();updateStats();
    if(!retry && level>0){
      cells.forEach((b,i)=>{
        const offset=(i%5)*52+Math.floor(i/5)*23;
        animate(b,[{filter:'brightness(.2)'},{filter:'brightness(.35)',offset:.28},{filter:'brightness(1)'}],
          {duration:350,delay:offset,fill:'backwards',easing:'ease-in-out'});
      });
      art.shower(plan.source,-1,240);
      sound.play('light',0,.19);
    }
    animate(grid,[{opacity:.52,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:285,easing:'ease-out'});
  }
  function looseTips(i){
    if(live[i]<0)return 0;
    let open=0;
    for(let d=0;d<4;d++){
      if(!(pots[i].mask & (1<<d)))continue;
      if(i===plan.source && d===3)continue;
      const j=nursery.neighbor(i,d);
      if(j<0 || !(pots[j].mask & (1<<((d+2)%4))))open|=(1<<d);
    }
    return open;
  }
  function draw(){
    const need=[0,0,0],got=[0,0,0];
    pots.forEach((p,i)=>{
      const b=cells[i],on=live[i]>=0,source=i===plan.source;
      if(p.type>=0){
        need[p.type]++;
        if(on)got[p.type]++;
      }
      const tips=looseTips(i);
      const signature=[p.id,p.mask,p.type,on,source,tips].join('/');
      if(b.dataset.signature===signature)return;
      b.getAnimations?.().forEach(animation=>animation.cancel());
      b.dataset.signature=signature;
      b.className='tile'+(source?' source':'')+(on?' on':'');
      b.style.setProperty('--halo',art.colors[p.type]||'transparent');
      b.innerHTML=art.drawStem(p,on,source,tips);
      const dir=['north','east','south','west'].filter((n,d)=>p.mask&(1<<d)).join(', ');
      b.setAttribute('aria-label',(source?'Fixed power inlet':species[p.type]||'Stem')+
        ', row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+', '+dir+(on?', powered':', dark'));
    });
    const ticket=got.join(',')+'/'+need.join(',');
    if($('list').dataset.ticket!==ticket){
      $('list').dataset.ticket=ticket;
      $('list').innerHTML=species.map((name,t)=>{
        if(!need[t])return '';
        return '<div class="row '+(got[t]===need[t]?'full':'')+'">'+
          '<div class="illustration">'+svg(flower(t,true))+'</div>'+
          '<span class="label">'+name+'</span>'+
          '<strong aria-label="'+got[t]+' of '+need[t]+' '+name+'">'+got[t]+' / '+need[t]+'</strong>'+
          '<span class="check">'+icon('check')+'</span></div>';
      }).join('');
    }
    $('power').textContent=live.filter(n=>n>=0).length+'/25 lit';
    return got.every((n,t)=>n===need[t]);
  }
  function updateStats(){
    $('turns').innerHTML=icon('turn')+'Turns <strong>'+moves()+'<span class="goal">/'+plan.par+'</span></strong>';
    $('chain').innerHTML=icon('chain')+'<span><span class="bestLabel">Best </span>chain</span><strong>'+longest+'<span class="goal">/'+plan.chain+'</span></strong>';
    $('undo').disabled=!history.length||won;
    $('reset').disabled=!history.length||won;
    $('hint').disabled=won;
    $('bonus').innerHTML='<span class="bonusItem '+(moves()<=plan.par?'earned':'')+'">'+icon('star')+plan.par+' turns or less</span>'+
      '<span class="bonusItem '+(longest>=plan.chain?'earned':'')+'">'+icon('star')+plan.chain+'+ chain</span>';
  }
  function clearCombo(){
    if(comboAnimation)comboAnimation.cancel();
    comboAnimation=null;
  }
  function chainLabel(n,delay){
    clearCombo();
    $('combo').textContent=n+' stem chain!';
    if(!art.reduced && $('combo').animate){
      comboAnimation=$('combo').animate([
        {opacity:0,transform:'translate(-50%,20px) scale(.8)'},
        {opacity:1,transform:'translate(-50%,0) scale(1.05)',offset:.18},
        {opacity:1,transform:'translate(-50%,0) scale(1)',offset:.74},
        {opacity:0,transform:'translate(-50%,-12px) scale(.95)'}
      ],{delay,duration:1100,easing:'ease-out'});
    }
  }
  function wave(before){
    const fresh=live.map((dist,i)=>dist>=0 && before[i]<0?i:-1)
      .filter(i=>i>=0).sort((a,b)=>live[a]-live[b]);
    const step=art.reduced?0:Math.min(75,780/Math.max(1,fresh.length));
    fresh.forEach((i,n)=>{
      const delay=n*step, b=cells[i], type=pots[i].type;
      animate(b,[
        {filter:'brightness(.62)'},{filter:'brightness(1.7)',offset:.32},{filter:'brightness(1)'}
      ],{duration:455,delay,fill:'backwards',easing:'ease-out'});
      if(type>=0){
        animate(b.querySelector('.bloom'),[
          {transform:'scale(.64) rotate(-17deg)'},{transform:'scale(1.17) rotate(4deg)',offset:.6},{transform:'scale(1)'}
        ],{duration:580,delay,fill:'backwards',easing:'ease-out'});
        sound.play('bloom',type,delay/1000);
      }else if(n<11)sound.play('light',n,delay/1000);
      art.shower(i,type,delay+80);
    });
    if(fresh.length>=3)chainLabel(fresh.length,Math.min(300,fresh.length*step*.5));
    longest=Math.max(longest,fresh.length);
    return step*fresh.length;
  }
  function swapMotion(from,to){
    const first=cells[from].getBoundingClientRect();
    const last=cells[to].getBoundingClientRect();
    const x=last.left-first.left,y=last.top-first.top;
    // The displaced pot travels back to the vacated square. The pot under
    // the pointer settles in place, without jumping back to its old home.
    animate(cells[from],[
      {transform:'translate('+x+'px,'+y+'px) scale(.93)',zIndex:4,opacity:.8},
      {transform:'translate(0,0) scale(.95)',zIndex:4,opacity:1,offset:.81},
      {transform:'scale(1)',zIndex:4}
    ],{duration:270,easing:'cubic-bezier(.17,.72,.24,1)'});
    animate(cells[to].firstElementChild,[
      {transform:'scale(1.09) rotate(5deg)'},{transform:'scale(.96)',offset:.7},{transform:'scale(1)'}
    ],{duration:210,easing:'ease-out'});
  }
  function move(from,to=null,turns=1){
    if(won||from===plan.source||to===plan.source||to===from)return;
    if(to===null && pots[from].mask===15){
      notes('This four-way stem already reaches all four sides. Drag it to trade places with another tile.');return;
    }
    const before=live;
    history.push({pots,longest});
    pots=pots.slice();
    if(to!==null)[pots[from],pots[to]]=[pots[to],pots[from]];
    else pots[from]={...pots[from],mask:nursery.turn(pots[from].mask,turns)};
    live=nursery.flow(pots,plan.source);
    deselect();notes();sound.play('turn');
    const complete=draw();
    if(to===null){
      const offset=turns===1?-90:90;
      animate(cells[from].querySelector('.stem'),[{transform:'rotate('+offset+'deg)'},{transform:'rotate(0deg)'}],
        {duration:185,easing:'cubic-bezier(.16,.76,.26,1.14)'});
    }else{
      swapMotion(from,to);
    }
    const delay=wave(before);
    won=complete;
    updateStats();
    if(won){
      notes('<b>All flowers lit!</b> Wrapping the bouquet…');
      const final=level===orders.length-1;
      sound.play(final?'dawn':'win',0,delay/1000+.1);
      const n=art.reduced?0:delay;
      pots.forEach((p,i)=>{if(p.type>=0)art.shower(i,p.type,n+250)});
      setTimeout(finish,n+(art.reduced?350:1000));
    }
  }
  function back(){
    if(won||!history.length)return;
    cancelDrag();deselect();clearCombo();art.clear();sound.stop();
    const previous=history.pop();
    pots=previous.pots;longest=previous.longest;
    live=nursery.flow(pots,plan.source);
    draw();updateStats();notes();sound.play('back');
  }
  function giveHint(){
    if(won)return;
    cancelDrag();deselect();
    const h=nursery.hint(pots,plan);
    if(!h)return;
    cells[h.from].classList.add('hint');
    animate(cells[h.from],[{transform:'scale(.88)'},{transform:'scale(1.04)',offset:.55},{transform:'scale(1)'}],{duration:350,easing:'ease-out'});
    if(h.to!==undefined){
      cells[h.to].classList.add('to');
      notes('Drag the <b>gold tile</b> to the dashed green tile to restore this part of the route.');
    }else{
      notes('Tap the <b>gold tile</b> '+['','once','twice','three times'][h.times]+' to line up its stem.');
    }
    sound.play('hint');
  }
  function popup(content,button,action,retry=false){
    cancelDrag();deselect();
    $('copy').innerHTML=content;
    $('action').textContent=button;
    const previous=$('retry');
    if(previous)previous.remove();
    if(retry){
      const another=document.createElement('button');
      another.id='retry';another.textContent='Retry';
      another.onclick=()=>{modal.close();start(true)};
      $('actions').prepend(another);
    }
    $('action').onclick=()=>{modal.close();if(action)action()};
    modal.oncancel=e=>{if(retry)e.preventDefault()};
    if(!modal.open)modal.showModal();
    $('action').focus();
  }
  function finish(){
    const end=level===orders.length-1,quick=moves()<=plan.par,chain=longest>=plan.chain;
    const stars=1+Number(quick)+Number(chain);
    const total=shiftStars+stars,turns=shiftMoves+moves();
    let content='<div class="eyebrow">'+(end?'Six orders delivered':orders[level][0]+' · Order filled')+'</div>';
    if(end){
      const best=saveBest(total);
      content+='<div class="bouquet">'+[1,0,2].map(t=>svg(flower(t,true))).join('')+'</div>'+
        '<h2 id="modalHeading">Dawn breaks!</h2><p>The city wakes to six glowing bouquets. Your night earned <b>'+total+' of 18 stars</b> in '+turns+' turns.</p>'+
        '<div class="resultRow">Final order <strong>'+stars+' / 3 stars</strong></div>'+
        '<div class="resultRow">Longest chain <strong>'+Math.max(shiftBest,longest)+' stems</strong></div>'+
        '<div class="resultRow">Best night <strong>'+best+' / 18</strong></div>';
    }else{
      content+='<h2 id="modalHeading">'+['','In bloom!','Radiant!','Perfect bloom!'][stars]+'</h2>'+
        '<div class="stars" aria-label="'+stars+' out of 3 stars">'+[1,2,3].map(n=>'<span class="'+(n<=stars?'earned':'')+'">'+icon('star')+'</span>').join('')+'</div>'+
        '<div class="resultRow">Turns <strong>'+moves()+' / '+plan.par+(quick?' ✓':'')+'</strong></div>'+
        '<div class="resultRow">Best chain <strong>'+longest+' / '+plan.chain+(chain?' ✓':'')+'</strong></div>'+
        '<p>The blackout rolls on. The power inlet will move for <b>'+orders[level+1][0]+'</b>.</p>';
    }
    popup(content,end?'Play another night':'Next order',()=>{
      if(end){
        level=0;shiftStars=shiftMoves=shiftBest=0;remix=true;
      }else{
        level++;shiftStars=total;shiftMoves=turns;shiftBest=Math.max(shiftBest,longest);
      }
      start();
    },true);
  }
  function help(){
    if(won)return;
    notes();
    popup('<div class="eyebrow">Night shift · How to play</div><h2 id="modalHeading">Light the flowers</h2>'+
      '<p><b>Tap a tile</b> to turn it clockwise. Power starts at the fixed bolt and travels where two stem ends meet. Gold tips mark gaps in the live circuit. You can also <b>drag tiles</b> to swap them.</p>'+
      '<p>Light every flower at once to earn a star. Spare stems can stay dark. Deliver all six orders to win.</p>'+
      '<p><b>Bonus stars</b> come from finishing within '+plan.par+' turns and lighting '+plan.chain+' or more new tiles in a single move. Try joining a dark branch before connecting it to power.</p>'+
      '<p class="keyboard">Use arrow keys to navigate, Enter to rotate, Shift + Enter or right-click to turn back, and Space to pick up or drop. Z undoes and H gives a hint.</p>',
      'Back to the garden');
  }

  function cancelDrag(){
    if(!drag)return;
    const old=drag;
    drag=null;
    if(old.ghost)old.ghost.remove();
    cells[old.from].classList.remove('dragging');
    cells.forEach(cell=>cell.classList.remove('over'));
    if(cells[old.from].hasPointerCapture?.(old.id))cells[old.from].releasePointerCapture(old.id);
  }
  function pick(i){
    if(won||i===plan.source)return;
    if(held>=0){
      const from=held;deselect();notes();
      if(from!==i)move(from,i);
      return;
    }
    deselect();held=i;cells[i].classList.add('picked');
    notes('Choose another tile to swap with the gold tile. Press Esc to cancel.');
  }
  function tap(i,turns=1){
    if(won)return;
    if(i===plan.source){
      notes('The <b>bolt is fixed</b>. Look for the gold tips where power stops, then turn the next tile.');
      animate(cells[i],[{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:200});
      return;
    }
    if(held>=0)pick(i);
    else move(i,null,turns);
  }
  function pointerStart(e,i){
    if(won||drag||i===plan.source||e.button!==0||!e.isPrimary||held>=0)return;
    sound.open();ignoreClickUntil=0;
    drag={from:i,x:e.clientX,y:e.clientY,id:e.pointerId,to:-1};
    cells[i].setPointerCapture(e.pointerId);
  }
  function pointerMove(e) {
    if(!drag||drag.id!==e.pointerId)return;
    const i=drag.from;
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
      const ghost=cells[i].cloneNode(true);
      ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;
      ghost.className='tile ghost'+(live[i]>=0?' on':'');
      ghost.style.width=cells[i].getBoundingClientRect().width+'px';
      document.body.appendChild(ghost);
      drag.ghost=ghost;
      cells[i].classList.add('dragging');
    }
    drag.ghost.style.left=e.clientX+'px';
    drag.ghost.style.top=e.clientY+'px';
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#grid .tile');
    const next=target?Number(target.dataset.index):-1;
    if(drag.to!==next){
      if(drag.to>=0)cells[drag.to].classList.remove('over');
      drag.to=next===plan.source||next===i?-1:next;
      if(drag.to>=0)cells[drag.to].classList.add('over');
    }
  }
  function pointerEnd(e) {
    if(!drag||drag.id!==e.pointerId)return;
    const {from,to,ghost}=drag;
    cancelDrag();
    if(!ghost)return;
    // The following native click belongs to the drag. Keyboard clicks have detail 0.
    ignoreClickUntil=performance.now()+360;
    if(to>=0)move(from,to);
  }
  function key(e,i){
    const arrows={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3};
    if(e.key in arrows){
      e.preventDefault();
      const j=nursery.neighbor(i,arrows[e.key]);
      if(j>=0)cells[j].focus();
    }else if(e.key===' '){
      e.preventDefault();if(!e.repeat)pick(i);
    }else if(e.key==='Enter'&&e.shiftKey){
      e.preventDefault();tap(i,3);
    }
  }
  for(let i=0;i<25;i++){
    const b=document.createElement('button');
    b.type='button';b.dataset.index=i;b.className='tile';
    b.onclick=e=>{
      if(e.detail&&performance.now()<ignoreClickUntil){ignoreClickUntil=0;return;}
      tap(i);
    };
    b.oncontextmenu=e=>{
      e.preventDefault();if(drag?.ghost||e.pointerType==='touch')return;
      cancelDrag();tap(i,3);
    };
    b.onpointerdown=e=>pointerStart(e,i);
    b.onpointermove=pointerMove;b.onpointerup=pointerEnd;
    b.onpointercancel=cancelDrag;
    b.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)cancelDrag()};
    b.onkeydown=e=>key(e,i);
    grid.appendChild(b);cells.push(b);
  }
  function soundIcon(){
    $('sound').innerHTML=icon(sound.enabled?'sound':'mute');
    $('sound').setAttribute('aria-pressed',String(sound.enabled));
    $('sound').title=sound.enabled?'Mute sound':'Enable sound';
  }
  $('sound').onclick=()=>{sound.toggle();soundIcon()};
  $('undo').onclick=back;
  $('reset').onclick=()=>{
    if(!won){cancelDrag();sound.stop();sound.play('back');start(true);}
  };
  $('help').onclick=help;
  $('hint').onclick=giveHint;
  document.addEventListener('keydown',e=>{
    if(modal.open||won||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'){cancelDrag();deselect();notes()}
    if(e.key.toLowerCase()==='z')back();
    if(e.key.toLowerCase()==='h')giveHint();
    if(e.key==='?')help();
  });
  window.addEventListener('blur',cancelDrag);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.stop()});
  soundIcon();start();
})();

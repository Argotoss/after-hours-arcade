'use strict';
(() => {
  const {menu,prepare,advance,won,route,sequence}=window.Kitchen;
  const $=id=>document.getElementById(id);
  const rooms=[...document.querySelectorAll('.room')];
  const buttons=[...document.querySelectorAll('[data-dir]')];
  const stages=['Chop','Plate','Serve','Served!'];
  const names=['Tomato','Onion'];
  const digits=n=>String(n).padStart(2,'0');
  const icons={
    book:'<path d="M6 3H20V21H6Q3 21 3 18V6Q3 3 6 3ZM4 18Q4 16 7 16H20M8 7H15M8 11H13"/>',
    down:'<path d="M6 9L12 15L18 9"/>',
    volume:'<path d="M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19"/>',
    mute:'<path d="M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15"/>',
    help:'<path d="M6.5 8C6.5 1 17.5 1 17.5 8C17.5 12 12 11 12 15M12 19.5V20" stroke-width="3.3"/>',
    arrow:'<path d="M4 12H20M13 5L20 12L13 19" stroke-width="3.2"/>',
    undo:'<path d="M9 5L3 11L9 17M3 11H14Q21 11 21 19"/>',
    reset:'<path d="M4 5V11H10M4 10A8.5 8.5 0 1 1 5 17"/>',
    bulb:'<path fill="#ffdb61" d="M9 16C9 13 5 13 5 8A7 7 0 0 1 19 8C19 13 15 13 15 16ZM10 20H14M11 22H13"/>',
    mirror:'<path d="M2 12H8M5 8L1 12L5 16M16 12H22M19 8L23 12L19 16M12 3V21"/>',
    link:'<path d="M9 8L12 5A5 5 0 1 1 19 12L16 15M8 9L5 12A5 5 0 1 0 12 19L15 16M8 16L16 8"/>',
    tick:'<path d="M4 12L9 17L20 6" stroke-width="3.8"/>',
    star:'<path fill="#ffcf46" d="M12 1L15.5 8L23 9L17.5 14.5L19 22L12 18.5L5 22L6.5 14.5L1 9L8.5 8Z"/>',
    close:'<path d="M5 5L19 19M19 5L5 19"/>'
  };
  const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
  const key='mirror-kitchen.1';
  let best=[], index=0, sound=true;
  try{
    const old=JSON.parse(localStorage.getItem(key));
    if(old && Array.isArray(old.best)){
      best=old.best.slice(0,menu.length).map(n=>Number.isSafeInteger(n)&&n>0?n:null);
      if(menu[old.index] && Number.isInteger(old.index))index=old.index;
      sound=old.sound!==false;
    }
  }catch(e){ /* A private file window may have no storage. */ }
  function save(){
    try{localStorage.setItem(key,JSON.stringify({best,index,sound}))}catch(e){}
  }

  let ctx;
  function enableAudio(){
    if(!sound)return;
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      if(!ctx)ctx=new Context();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch(e){}
  }
  function note(hz,delay=.001,duration=.11,volume=.05,shape='sine',end=hz){
    if(!sound||!ctx)return;
    const o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay;
    o.type=shape;
    o.frequency.setValueAtTime(hz,t);
    o.frequency.exponentialRampToValueAtTime(end,t+duration);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(gain);gain.connect(ctx.destination);
    o.start(t);o.stop(t+duration+.01);
  }
  function feedback(stage){
    if(stage===1){
      note(510,0,.085,.09,'triangle',170);note(660,.086,.085,.075,'triangle',210);
    }else if(stage===2){
      note(880,0,.26,.055);note(1320,.06,.24,.035);
    }else{
      note(1046,0,.53,.06);note(1568,.04,.48,.032);
    }
  }
  function showSound(){
    $('sound').innerHTML=icon(sound?'volume':'mute');
    $('sound').title=sound?'Sound on':'Sound off';
    $('sound').setAttribute('aria-label',$('sound').title);
    $('sound').setAttribute('aria-pressed',String(sound));
  }
  $('sound').onclick=()=>{
    sound=!sound;enableAudio();showSound();save();note(740);
  };
  const illustrations=[0,1].map(i=>Object.fromEntries([...'CPS#B'].map(c=>[c,stationArt(c,i)])));
  const faces=[0,1].map(i=>[0,1,2,3].map(s=>chefArt(i,s)));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const stageOf=n=>Math.floor(n/25);
  let order,pair,stack,views,finishTimer,tipTimer,dialogKind;
  function tip(message){
    clearTimeout(tipTimer);
    $('tip').textContent=message||order.tip;
    if(message)tipTimer=setTimeout(()=>tip(),3900);
  }
  function start(n){
    clearTimeout(finishTimer);
    $('modal').close();
    dialogKind='';
    index=n;order=menu[n];prepare(order);
    pair=order.start.slice();stack=[];
    if(!order.par)order.par=route(order,pair)?.length;
    $('level').textContent=digits(index+1);
    $('count').textContent=' / '+menu.length;
    $('orders').setAttribute('aria-label','Open order book, order '+(index+1)+' of '+menu.length);
    $('dish').textContent=order.name;
    $('par').textContent=order.par||'–';
    $('best').textContent=best[index]||'–';
    tip();save();
    views=rooms.map((room,i)=>{
      const floor=room.querySelector('.floor');
      floor.innerHTML=[...order.floors[i]].map((c,p)=>{
        const j=sequence.indexOf(c), isTask=j>=0;
        const linked=isTask && order.together.includes(c);
        const type=isTask?' station':c==='#'?' stove':c==='B'?' butter':'';
        const marker=isTask?'<span class="number">'+(j+1)+'</span>'+(linked?'<span class="linked">'+icon('link')+'</span>':''):'';
        const item=illustrations[i][c];
        const description=isTask?stages[j]+(linked?' together':''):c==='#'?'Stove':c==='B'?'Butter':'';
        const label=description?' aria-label="'+description+', row '+(Math.floor(p/5)+1)+', column '+(p%5+1)+'"':' aria-hidden="true"';
        return '<div class="cell'+type+'"'+label+'>'+(item?'<div class="art">'+item+'</div>':'')+marker+'</div>';
      }).join('')+'<div class="chef"><div class="body"></div></div>';
      const token=floor.querySelector('.chef');
      return {floor,token,body:token.firstElementChild,recipe:room.querySelector('.recipe'),cells:[...floor.querySelectorAll('.cell')]};
    });
    draw();
  }
  function animate(element,frames,duration){
    if(reduce.matches||!element.animate)return;
    for(const a of element.getAnimations())if(!a.animationName)a.cancel();
    element.animate(frames,{duration,easing:'ease-out'});
  }
  function pop(i,p,word){
    const tag=document.createElement('span');
    tag.className='pop';tag.textContent=word;
    tag.style.left=(p%5*20+10)+'%';
    tag.style.top=(Math.floor(p/5)*20+5)+'%';
    views[i].floor.appendChild(tag);setTimeout(()=>tag.remove(),790);
  }
  function draw(previous=null,d=-1){
    buttons.forEach(b=>b.classList.remove('suggest'));
    document.querySelectorAll('.route-arrow').forEach(el=>el.remove());
    $('moves').textContent=stack.length;
    $('undo').disabled=!stack.length||won(pair);
    let status=[],tones=new Set(),waiting=false,slipped=false,wrong=-1;
    pair.forEach((n,i)=>{
      const {floor,token,body,recipe,cells}=views[i];
      const p=n%25,s=stageOf(n),x=p%5,y=Math.floor(p/5),before=previous?previous[i]:n;
      const row=order.floors[i],target=sequence[s];
      const ready=s<3 && row[p]===target && order.together.includes(target);
      const scored=previous && d>=0 && s>stageOf(before);
      const moved=p!==before%25;
      const slide=moved && (Math.abs(x-before%5)>1 || Math.abs(y-Math.floor((before%25)/5))>1);
      const isBlocked=previous && d>=0 && !moved && s<3 && !scored;
      waiting=waiting||ready;
      status.push(names[i]+', row '+(y+1)+', column '+(x+1)+'. '+(ready?'Waiting at '+stages[s]:stages[s]));
      if(!previous||s!==stageOf(before)){
        body.innerHTML=faces[i][s];
        recipe.innerHTML=stages.slice(0,3).map((text,j)=>{
          const type=s>j?'done':s===j?'current':'later';
          return '<span class="'+type+'"><i>'+(s>j?icon('tick'):j+1)+'</i>'+text+'</span>';
        }).join('');
        for(let j=0;j<3;j++){
          const tile=cells[row.indexOf(sequence[j])];
          tile.classList.toggle('used',s>j);
          tile.classList.toggle('next',s===j);
        }
      }
      token.style.transform='translate('+x*100+'%,'+y*100+'%)';
      token.classList.toggle('waiting',ready);
      token.classList.toggle('served',s===3);
      floor.classList.toggle('intro',!index&&!stack.length);
      cells.forEach((el,k)=>el.classList.toggle('occupied',p===k));
      if(scored){
        tones.add(s);pop(i,p,['','Chop!','Ta-da!','Ding!'][s]);
        animate(body,[{transform:'scale(.78,1.14)'},{transform:'translateY(-21%) rotate(9deg) scale(1.1)'},{transform:'scale(1)'}],335);
      }else if(isBlocked){
        const dx=[-1,0,0,1][d]*(i?-1:1),dy=[0,-1,1,0][d];
        animate(body,[{transform:'none'},{transform:'translate('+dx*11+'%,'+dy*11+'%) scale(1.07,.88)'},{transform:'none'}],145);
      }else if(moved){
        const direction=x===before%5?(i?-1:1):Math.sign(x-before%5);
        animate(body,[{transform:'translateY(0)'},{transform:'translateY(-13%) rotate('+direction*(slide?21:8)+'deg)'},{transform:'translateY(0)'}],slide?230:165);
        if(d>=0 && slide){slipped=true;pop(i,p,'Slip!')}
        if(d>=0 && sequence.indexOf(row[p])>s)wrong=s;
      }
    });
    $('status').textContent=status.join('. ')+'. '+stack.length+' moves.';
    if(d<0)return;
    if(tones.size)tones.forEach(feedback);
    else if(slipped)note(280,0,.17,.045,'sine',860);
    else if(previous[0]===pair[0] && previous[1]===pair[1])note(124,0,.09,.04,'triangle',60);
    else note(stack.length%2?325:390,0,.08,.04,'triangle',135);
    if(waiting)tip('Hold that spot! Both chefs need to stand on the linked tiles.');
    else if(wrong>=0)tip('A little early! Head to '+(wrong+1)+' · '+stages[wrong]+' first.');
    else if(!index && tones.has(1))tip('Nicely diced! Walk onto each plate marked 2.');
    else if(!index && tones.has(2))tip('Plates up! Reach both bells marked 3 to serve.');
    else tip();
  }
  function move(d){
    if($('modal').open||won(pair))return;
    enableAudio();
    const before=pair;
    pair=advance(order,before,d);
    if(pair[0]!==before[0]||pair[1]!==before[1])stack.push(before);
    animate(buttons[d],[{transform:'translateY(3px)',background:'#ffda66'},{transform:'none'}],170);
    draw(before,d);
    if(won(pair)){
      const record=!best[index]||stack.length<best[index];
      if(record)best[index]=stack.length;
      $('best').textContent=best[index];save();
      finishTimer=setTimeout(()=>finish(record),720);
    }
  }
  function undo(){
    if(!stack.length||won(pair))return;
    enableAudio();note(410,0,.13,.048,'triangle',230);
    const before=pair;pair=stack.pop();tip();draw(before);
  }
  // Show the actual landing squares, including a two-tile slide or a blocked chef.
  function showLanding(d){
    const next=advance(order,pair,d);
    document.querySelectorAll('.route-arrow').forEach(el=>el.remove());
    pair.forEach((value,i)=>{
      if(stageOf(value)===3)return;
      const p=value%25, q=next[i]%25;
      const x=p%5*20+10, y=Math.floor(p/5)*20+10;
      const u=q%5*20+10, v=Math.floor(q/5)*20+10;
      const angle=Math.atan2(v-y,u-x)*180/Math.PI;
      const distance=Math.abs(x-u)+Math.abs(y-v);
      const shape=distance?
        '<g transform="translate('+u+' '+v+') rotate('+angle+')"><path d="M'+(7-distance)+' -1.6H-3V-5L3 0L-3 5V1.6H'+(7-distance)+'Z"/></g>':
        '<g transform="translate('+Math.min(94,x+5)+' '+Math.max(6,y-6)+')"><circle r="5"/><path d="M-1.6 -2.3V2.3M1.6 -2.3V2.3"/></g>';
      const graphic='<svg class="route-arrow" aria-hidden="true" viewBox="0 0 100 100" fill="#ffdf53" stroke="#362535" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+
        '<g style="stroke:#fffaf0;stroke-width:3">'+shape+'</g>'+shape+'</svg>';
      views[i].floor.insertAdjacentHTML('beforeend',graphic);
    });
  }
  function hint(){
    if(won(pair))return;
    enableAudio();note(640);note(860,.08);
    const answer=route(order,pair);
    if(!answer){tip('That corner is too tight. Undo a move or restart this order.');return}
    const d=answer.first;
    buttons.forEach((b,j)=>b.classList.toggle('suggest',j===d));
    showLanding(d);
    tip('Try '+['← left','↑ up','↓ down','→ right'][d]+'. '+answer.length+' move'+(answer.length===1?'':'s')+' to serve from here.');
  }
  function modal(kind,html){
    dialogKind=kind;
    $('result').innerHTML=(kind==='win'?'':'<button id="close" aria-label="Close">'+icon('close')+'</button>')+html;
    if($('close'))$('close').onclick=()=>$('modal').close();
    $('modal').showModal();
  }
  function orders(){
    if(won(pair) && !$('modal').open)return;
    modal('orders','<h2 id="modalHeading">Order book</h2><p>Finish each order in par for a gold star.</p><div class="list">'+
      menu.map((o,n)=>{
        const available=n===0||best[n-1]||best[n]||index===n;
        const badge=best[n]?(best[n]===o.par?icon('star'):icon('tick')):'';
        return '<button data-order="'+n+'" '+(available?'':'disabled')+(index===n?' class="chosen"':'')+'><span>'+digits(n+1)+'</span>'+o.name+'<b>'+(best[n]?best[n]+' moves':available?'Play':'Locked')+'</b>'+badge+'</button>';
      }).join('')+'</div>');
    document.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>{
      if(+b.dataset.order===index&&!won(pair))$('modal').close();
      else start(+b.dataset.order);
    });
  }
  function help(){
    if(won(pair))return;
    modal('help','<h2 id="modalHeading">How to play</h2>'+
      '<div class="tutorial">'+faces[0][0]+icon('mirror')+faces[1][0]+'</div>'+
      '<p><b>One move, two chefs.</b> Arrows or WASD steer Tomato. Onion mirrors left and right. Up and down move both the same way. You can also tap the arrow buttons or swipe.</p>'+
      '<div class="legend">'+[...'CPS'].map((c,i)=>'<div>'+illustrations[0][c]+(i+1)+' · '+stages[i]+'</div>').join('')+'</div>'+
      '<p>Walk onto each station in order. The chefs work automatically. Once served, a chef stays put.</p>'+
      '<div class="rule">'+illustrations[0]['#']+'Stoves and walls stop only the chef who hits them.</div>'+
      '<div class="rule">'+illustrations[0].B+'Butter slides you one more tile if there’s room.</div>'+
      '<div class="rule">'+icon('link')+'Linked stations work when both chefs stand on them at once.</div>'+
      '<button class="primary" id="back">Got it!</button>');
    $('back').onclick=()=>$('modal').close();
  }
  function finish(record){
    const last=index===menu.length-1,perfect=stack.length===order.par;
    const jokes=['Even the crumbs match.','The stove gets an assist.','Bells in perfect harmony!','Butter late than never.','Two chops, zero tears.','A match made in crockery.','The lunch crowd goes wild.','Even the butter kept its cool.','A standing ovation from the soup.','The critics ate their words.'];
    const total=best.reduce((a,b)=>a+(b||0),0);
    const stars=menu.filter((o,i)=>best[i]&&best[i]===o.par).length;
    modal('win','<div class="stamp">'+(last?'Kitchen closed · 10 / 10':'Order '+digits(index+1)+' served')+'</div>'+
      '<div class="tutorial cheer">'+faces[0][3]+(perfect?icon('star'):illustrations[0].S)+faces[1][3]+'</div>'+
      '<h2 id="modalHeading">'+(last?'Dinner is served!':perfect?'Perfect pair!':'Two plates up!')+'</h2>'+
      '<p>'+jokes[index]+'</p><div class="tally"><span><b>'+stack.length+'</b>Moves</span><span><b>'+order.par+'</b>Par</span><span><b>'+best[index]+'</b>'+(record?'New best':'Best')+'</span></div>'+
      (last?'<p>20 plates served · '+stars+' gold stars<br>Best total of '+total+' moves</p>':'')+
      '<button class="primary" id="next" autofocus>'+(last?'Play again':'Next order')+icon('arrow')+'</button>'+
      '<div class="secondary"><button id="again">Retry order</button><button id="book">Order book</button></div>');
    if(!reduce.matches){
      const confetti=document.createElement('div');
      confetti.className='sprinkles';confetti.setAttribute('aria-hidden','true');
      const colors=['#f55a49','#15ab95','#ffbd27','#a478c7','#70bc4e'];
      for(let j=0;j<(last?54:24);j++){
        const bit=document.createElement('i');
        bit.style.cssText='left:'+Math.random()*100+'%;background:'+colors[j%colors.length]+
          ';animation-delay:'+Math.random()*.55+'s;--drift:'+(Math.random()-.5)*140+'px';
        confetti.appendChild(bit);
      }
      $('result').appendChild(confetti);
      setTimeout(()=>confetti.remove(),2300);
    }
    $('next').onclick=()=>start(last?0:index+1);
    $('again').onclick=()=>start(index);
    $('book').onclick=()=>{$('modal').close();start(index);orders()};
    (last?[523,659,784,1046,988,1175,1319,1568]:[523,659,784,1046]).forEach((n,i)=>note(n,.095*i,.28,.046));
  }
  $('modal').addEventListener('cancel',e=>{if(dialogKind==='win')e.preventDefault()});
  $('modal').addEventListener('click',e=>{
    if(e.target!==$('modal') || dialogKind==='win')return;
    const r=$('modal').getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('modal').close();
  });
  buttons.forEach((b,d)=>b.onclick=()=>move(d));
  $('retry').onclick=()=>{if(!won(pair)){enableAudio();note(470,0,.14,.04,'triangle',250);start(index)}};
  $('undo').onclick=undo;$('hint').onclick=hint;
  $('orders').onclick=orders;$('help').onclick=help;
  const controls={arrowleft:0,arrowup:1,arrowdown:2,arrowright:3,a:0,w:1,s:2,d:3};
  let lastPress=0;
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||$('modal').open)return;
    const k=e.key.toLowerCase(),d=controls[k];
    if(Number.isInteger(d)){
      e.preventDefault();
      if(!e.repeat||performance.now()-lastPress>128){lastPress=performance.now();move(d)}
    }else if(!e.repeat){
      if(k==='z'||k==='backspace'){e.preventDefault();undo()}
      if(k==='r')$('retry').click();
      if(k==='h')hint();
      if(k==='?')help();
      if(k==='m')$('sound').click();
    }
  });
  let swipe;
  $('boards').addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    swipe=[e.clientX,e.clientY,e.pointerId];
    $('boards').setPointerCapture(e.pointerId);
  });
  $('boards').addEventListener('pointerup',e=>{
    if(!swipe||swipe[2]!==e.pointerId)return;
    const x=e.clientX-swipe[0],y=e.clientY-swipe[1];swipe=null;
    if(Math.max(Math.abs(x),Math.abs(y))<14)return;
    move(Math.abs(x)>Math.abs(y)?(x>0?3:0):(y>0?2:1));
  });
  $('boards').addEventListener('pointercancel',()=>swipe=null);
  showSound();
  for(let n=0;n<menu.length;n++){
    if(best[n]){prepare(menu[n]);menu[n].par=route(menu[n],menu[n].start)?.length}
  }
  start(index);
})();

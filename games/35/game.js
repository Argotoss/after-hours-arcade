'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const icons = name => '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const names = ['Pip','Sol','Dew'];
  const colors = ['#ff829a','#ffcf59','#70edce'];
  const menu = [
    {pair:[0,1], name:'Sunset Soda'}, {pair:[1,2], name:'Comet Float'},
    {pair:[0,2], name:'Aurora Pop'}, {pair:[0,0], name:'Pip Jam'},
    {pair:[1,1], name:'Star Stack'}, {pair:[2,2], name:'Dew Drops'}
  ];
  const shifts = [
    {title:'Day shift', goal:10, time:60, patience:19, period:6},
    {title:'Night rush', goal:16, time:45, patience:11, period:4}
  ];
  // Every dish has three fans, so one is always free beside the other two guests.
  const tastes = [[0,2,3],[1,0,4],[2,1,5],[3,4,5],[0,1,2],[5,4,3]];
  const storageKey = 'microbe-cafe-v1';
  const pick = arr => arr[Math.floor(Math.random()*arr.length)];
  let mode=0, shift, phase, resumePhase, panes, queue, chosen, remaining, completed, score, chain, highChain, crankTime, last, summary, drag, context;
  let known=0, records=[0,0], muted=false, shiftMenu=0;
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved){
      known=(Number(saved.known)||0)&63;
      records=records.map((_,i)=>Math.max(0,Number(saved.records?.[i])||0));
      muted=!!saved.muted;
    }
  } catch {}
  function save(){
    try { localStorage.setItem(storageKey,JSON.stringify({known,records,muted})); } catch {}
  }
  function enableAudio(){
    if(muted)return;
    try {
      if(!context)context=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state==='suspended')context.resume().catch(()=>{});
    } catch {}
  }
  const sounds={
    pip:[392,523],sol:[494,659],dew:[587,784],ready:[660,880],
    spin:[330,495,660],oops:[260,195],serve:[523,659,784,1047],
    end:[392,330,294,262],win:[523,659,784,988,1047,1319],click:[440],hurry:[587]
  };
  function play(type){
    if(muted||!context||context.state!=='running')return;
    sounds[type].forEach((hz,i)=>{
      const at=context.currentTime+i*(type==='win' ? .105 : .061);
      const note=context.createOscillator(), amp=context.createGain();
      note.type=type==='spin'||type==='oops'?'triangle':'sine';
      note.frequency.setValueAtTime(hz*.94,at);
      note.frequency.exponentialRampToValueAtTime(hz,at+.021);
      amp.gain.setValueAtTime(.0001,at);
      amp.gain.exponentialRampToValueAtTime(.083,at+.012);
      amp.gain.exponentialRampToValueAtTime(.0001,at+.22);
      note.connect(amp);amp.connect(context.destination);
      note.start(at);note.stop(at+.24);
    });
  }
  function syncSound(){
    $('soundIcon').setAttribute('href',muted?'#i-muted':'#i-audio');
    $('sound').setAttribute('aria-label',muted?'Enable sounds':'Mute sounds');
    $('sound').setAttribute('aria-pressed',String(!muted));
  }
  function say(text){$('hint').textContent=text}
  function bite(k,mini=false){
    return '<span class="bite b'+k+'" aria-hidden="true">'+window.drawBite(k,mini)+'</span>';
  }
  function pair(id){
    const [a,b]=menu[id].pair;
    return bite(a,true)+'<span class="plus">+</span>'+bite(b,true);
  }
  function meal(food){
    if(food.length!==2)return -1;
    const a=Math.min(...food),b=Math.max(...food);
    return menu.findIndex(x=>x.pair[0]===a&&x.pair[1]===b);
  }
  function guestFor(id){return queue.findIndex(g=>g.id===id&&!g.rest)}
  function dish(food){
    return '<span class="dish" style="--syrup:'+colors[food[0]]+';--creamtop:'+colors[food[1]]+'">'+
      bite(food[0])+bite(food[1])+
      '<svg class="bowl" viewBox="0 0 144 54" aria-hidden="true"><g stroke="#17243f" stroke-width="4" stroke-linejoin="round"><path fill="#f98379" d="M47 48 53 33h38l6 15Z"/><path fill="#fff3cd" d="M7 8h130q-7 32-65 32T7 8Z"/><path fill="var(--syrup)" d="M15 17q55 14 114 0l-7 9q-49 14-99 0Z" stroke="none"/><rect x="3" y="3" width="138" height="12" rx="6" fill="var(--creamtop)"/><path d="M17 7h30" stroke="#fff9e6" stroke-linecap="round"/></g></svg></span>';
  }
  const panSVG='<svg class="dial" viewBox="0 0 220 220" aria-hidden="true">'+
    '<circle cx="110" cy="113" r="103" fill="#192943" stroke="#15213b" stroke-width="6"/>'+
    '<circle cx="110" cy="108" r="102" fill="#b46b52" stroke="#17243f" stroke-width="5"/>'+
    '<circle cx="110" cy="104" r="99" fill="#ffca7e" stroke="#17243f" stroke-width="4"/>'+
    '<circle cx="110" cy="104" r="90" fill="#30495d" stroke="#17243f" stroke-width="4"/>'+
    '<circle cx="110" cy="104" r="84" fill="none" stroke="#82a8ad" stroke-dasharray="2.2 6.596" stroke-width="6"/>'+
    '<circle cx="110" cy="104" r="75" fill="#24324c" stroke="#15233d" stroke-width="5"/>'+
    '<circle cx="110" cy="104" r="65" fill="none" stroke="#324665" stroke-width="2"/>'+
    '<path d="M31 55A93 93 0 0 1 101 11" stroke="#fff2b0" stroke-linecap="round" stroke-width="5" fill="none"/>'+
    '<circle class="heat" cx="110" cy="104" r="84" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" fill="none" stroke-linecap="round" stroke-width="7" transform="rotate(-90 110 104)"/></svg>';
  function buildCounter(){
    $('bins').innerHTML=names.map((name,i)=>
      '<button class="bin" data-add="'+i+'" style="--flavor:'+colors[i]+'" aria-label="Add '+name+' ('+(i+1)+')"><span class="ingredient">'+bite(i)+'</span><span class="ingredient-name">'+name+'</span><kbd>'+(i+1)+'</kbd></button>').join('');
    $('guests').innerHTML=[0,1,2].map(i=>
      '<button type="button" class="guest" data-seat="'+i+'" id="guest'+i+'"><span class="ticket"><span class="recipe"></span><span class="order"></span><span class="waitline"><span></span></span></span><span class="alien"></span></button>').join('');
    $('pans').innerHTML=[0,1].map(i=>
      '<div class="station" id="station'+i+'"><span class="handle"></span><span class="steam" aria-hidden="true"><i></i><i></i><i></i></span><button class="pan" id="pan'+i+'" data-pan="'+i+'">'+panSVG+
      '<span class="food"></span><span class="caption"></span></button>'+
      '<button class="clear" data-clear="'+i+'" title="Clear pan" aria-label="Clear '+(i?'right':'left')+' pan">'+icons('clear')+'</button></div>').join('');
  }
  function newGuest(id,face){
    const max=shift.patience+[-1,0,2,4,1,-2][face];
    return {id,face,max,wait:max,rest:0,urgent:false};
  }
  function nextGuest(i){
    const others=queue.map(g=>g.id);
    const available=menu.map((_,j)=>j).filter(j=>!others.includes(j));
    const unseen=available.filter(id=>!(known&(1<<id)));
    const id=pick(unseen.length&&Math.random()<.8?unseen:available);
    const likes=tastes.map((_,j)=>j).filter(j=>tastes[j].includes(id)&&!queue.some((g,n)=>g.face===j&&n!==i));
    const newcomers=likes.filter(j=>j!==queue[i].face);
    queue[i]=newGuest(id,pick(newcomers.length?newcomers:likes));
    drawGuest(i);
    renderPans();
  }
  function drawGuest(i){
    const g=queue[i],node=$('guest'+i),order=menu[g.id];
    node.classList.toggle('happy',!!g.rest);
    node.classList.toggle('urgent',g.urgent);
    node.querySelector('.recipe').innerHTML=g.rest?icons('check'):pair(g.id);
    node.querySelector('.order').textContent=g.rest?'Yum!':order.name;
    node.querySelector('.alien').innerHTML=window.drawGuest(g.face,g.rest?'happy':g.urgent?'hungry':'waiting');
    node.setAttribute('aria-label',g.rest?'Guest served':order.name+', '+order.pair.map(k=>names[k]).join(' and '));
    node.querySelector('.waitline span').style.transform='scaleX('+(g.wait/g.max)+')';
  }
  function renderPans(){
    const matches=panes.map(p=>guestFor(meal(p.food)));
    queue.forEach((g,i)=>$('guest'+i).classList.toggle('ready',matches.includes(i)));
    panes.forEach((p,i)=>{
      const node=$('station'+i),btn=$('pan'+i),food=btn.querySelector('.food');
      const n=p.food.length,ready=matches[i]!==-1;
      node.classList.toggle('active',chosen===i);
      node.classList.toggle('ready',ready);
      node.classList.toggle('filled',n>0);
      node.classList.toggle('mismatch',n===2&&!ready);
      node.querySelector('.clear').disabled=n===0;
      const key=p.food.join('-');
      if(food.dataset.food!==key){
        food.dataset.food=key;
        food.innerHTML=n===2?dish(p.food):n===1?bite(p.food[0]):'<span class="empty-pair"><i>+</i><i>+</i></span>';
      }
      const label=ready?'Serve!':n===2?'No match':n===1?'Add one more':chosen===i?'Add a pair':'Select pan';
      btn.querySelector('.caption').textContent=label;
      btn.setAttribute('aria-label',(i?'Right':'Left')+' pan. '+p.food.map(k=>names[k]).join(' and ')+'. '+label);
      btn.setAttribute('aria-pressed',String(chosen===i));
      setDial(i);
    });
  }
  function setDial(i){
    const p=panes[i],heat=$('pan'+i).querySelector('.heat');
    heat.style.strokeDashoffset=p.food.length?100*(1-p.time/shift.period):100;
    heat.style.stroke=p.time<1.6?'#ff8b89':'#7cebc4';
  }
  function hud(){
    $('sales').textContent=completed+' / '+shift.goal;
    $('score').textContent=score.toLocaleString('en-US');
    const t=Math.max(0,Math.ceil(remaining));
    $('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
    $('time').parentElement.classList.toggle('urgent',t<=10);
  }
  function updateCrank(){
    $('charge').style.strokeDashoffset=201.1*crankTime/4;
    $('crankLabel').textContent=crankTime>0?Math.ceil(crankTime)+'s':'Crank';
    $('crank').classList.toggle('cooling',crankTime>0);
  }
  function begin(next=0){
    mode=next;shift=shifts[mode];phase='idle';
    remaining=shift.time;chosen=0;score=0;completed=0;chain=0;highChain=0;crankTime=0;shiftMenu=0;
    panes=[0,1].map(()=>({food:[],time:shift.period,bonus:false}));
    queue=mode?[newGuest(3,3),newGuest(1,4),newGuest(5,5)]:[0,1,2].map((id,i)=>newGuest(id,i));
    $('effects').replaceChildren();
    $('cafe').classList.toggle('rush',mode===1);
    $('cafe').classList.remove('paused');
    queue.forEach((_,i)=>drawGuest(i));
    updateCrank();hud();renderPans();
    say('Serve '+shift.goal+' in '+shift.time+'s. Tap a matching pair to start!');
    $('tips').textContent='Match the pairs above • Tap or drag ingredients • Tap a glowing pan to serve';
    syncSound();
  }
  function clockIn(){
    if(phase!=='idle')return;
    phase='playing';last=performance.now();
    $('tips').textContent='Crank or wait to split a single or shift both colors. Tap a matching dish to serve.';
  }
  function burst(el,label,color='#fff0bb'){
    const r=el.getBoundingClientRect();
    const x=r.left+r.width*.5,y=r.top+r.height*.46;
    const flyer=document.createElement('span');
    flyer.className='toast';flyer.textContent=label;flyer.style.color=color;
    flyer.style.left=x+'px';flyer.style.top=y+'px';$('effects').append(flyer);
    setTimeout(()=>flyer.remove(),1150);
    for(let i=0;i<9;i++){
      const spark=document.createElement('span'),a=i*2*Math.PI/9;
      spark.className='spark';spark.style.background=colors[i%3];
      spark.style.left=x+'px';spark.style.top=y+'px';
      spark.style.setProperty('--x',Math.cos(a)*(46+Math.random()*65)+'px');
      spark.style.setProperty('--y',Math.sin(a)*(44+Math.random()*58)+'px');
      $('effects').append(spark);setTimeout(()=>spark.remove(),760);
    }
  }
  function moveFood(html,from,to){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
    const fly=document.createElement('div');fly.className='fly';fly.innerHTML=html;
    const x=a.x+a.width/2-37,y=a.y+a.height/2-37;
    const dx=b.x+b.width/2-37-x,dy=b.y+b.height/2-37-y;
    fly.style.left=x+'px';fly.style.top=y+'px';$('effects').append(fly);
    if(fly.animate)fly.animate([{transform:'scale(.85)'},{transform:'translate('+dx*.55+'px,'+(dy*.5-44)+'px) rotate(14deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.6)',opacity:.2}],{duration:270,easing:'ease-out',fill:'forwards'});
    setTimeout(()=>fly.remove(),290);
  }
  function add(k,into){
    let i=into??chosen;
    if(into===undefined&&panes[i].food.length===2)i=1-i;
    const p=panes[i];
    if(p.food.length===2){play('oops');say('Full pan! Serve, crank or clear it first.');return}
    clockIn();chosen=i;p.food.push(k);p.time=shift.period;p.bonus=false;
    const ready=guestFor(meal(p.food))!==-1;
    play(ready?'ready':names[k].toLowerCase());
    if(into===undefined)moveFood(bite(k),$('bins').children[k],$('pan'+i));
    if(ready)say('Order ready! Tap the glowing pan or its guest.');
    else if(p.food.length===1)say('Add another, or crank to split '+names[k]+' into twins.');
    else say('No match. Crank to change colors or empty the pan.');
    renderPans();
  }
  function clearPan(i){
    const p=panes[i];
    p.food=[];p.bonus=false;p.time=shift.period;chosen=i;
    renderPans();
  }
  function slideSingle(from,to){
    if(from===to)return;
    const source=panes[from],destination=panes[to];
    if(source.food.length!==1){say('It just split! Drag the finished dish to a guest.');return}
    if(destination.food.length===2){say('That pan is full. Serve or clear it first.');play('oops');return}
    const k=source.food.pop();
    const time=source.time;
    add(k,to);
    if(destination.food.length===1){destination.time=time;setDial(to)}
    source.time=shift.period;
  }
  function usePan(i,seat){
    const p=panes[i],id=meal(p.food),target=guestFor(id);
    chosen=i;
    if(id===-1){
      say(p.food.length?'Add one more ingredient or crank for twins.':'Pan selected. Tap two ingredients below.');
      renderPans();return;
    }
    if(target===-1||(seat!==undefined&&target!==seat)){
      say(target===-1?'No one wants this dish yet. Crank or clear it.':'That dish belongs to the glowing guest!');
      play('oops');renderPans();return;
    }
    const g=queue[target],node=$('guest'+target),fresh=!(known&(1<<id));
    g.rest=.93;g.urgent=false;
    completed++;chain++;highChain=Math.max(chain,highChain);
    const fullMenu=shiftMenu!==63&&(shiftMenu|(1<<id))===63;
    shiftMenu|=1<<id;
    const points=100+Math.ceil(g.wait/g.max*5)*10+Math.min(10,chain-1)*10+(p.bonus?50:0)+(fullMenu?300:0);
    score+=points;
    if(fresh){known|=1<<id;save()}
    moveFood(dish(p.food),$('pan'+i),node);
    burst(node,'+'+points,'#ffec92');
    say(fullMenu?'All six dishes served! +300 menu bonus!':(fresh?'New recipe! ':'')+menu[id].name+'  •  +'+points+(chain>1?'  •  '+chain+' in a row!':''));
    clearPan(i);drawGuest(target);hud();play('serve');
    if(completed>=shift.goal)finish(true);
  }
  function useSeat(i){
    const g=queue[i];if(g.rest)return;
    const j=[chosen,1-chosen].find(n=>meal(panes[n].food)===g.id);
    if(j!==undefined){usePan(j,i);return}
    say(menu[g.id].name+' needs '+menu[g.id].pair.map(k=>names[k]).join(' + ')+'.');
    play('click');
  }
  function transformPan(i){
    const p=panes[i];if(!p.food.length)return;
    const split=p.food.length===1;
    p.food=split?[p.food[0],p.food[0]]:p.food.map(k=>(k+1)%3);
    p.time=shift.period;p.bonus=true;
    if(drag&&!drag.fromBin&&drag.i===i){
      drag.single=false;
      if(drag.ghost)drag.ghost.innerHTML=dish(p.food);
      drag.hot?.classList.remove('over');drag.hot=null;
    }
    burst($('pan'+i),split?'Twins!':'Shift!');
  }
  function crank(){
    if(crankTime>0)return;
    if(!panes.some(p=>p.food.length)){say('Crank splits a single or shifts both colors. Add a bite first!');play('click');return}
    panes.forEach((_,i)=>transformPan(i));
    crankTime=4;updateCrank();renderPans();play('spin');
    const lever=$('crank').querySelector('.lever');
    if(lever.animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)lever.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:470,easing:'ease-out'});
    say(panes.some(p=>guestFor(meal(p.food))>=0)?'Clockwork bonus! Serve a glowing dish for +50.':'Colors rotate from Pip to Sol to Dew and back.');
  }
  function instructions(){
    return '<div class="guide"><p><b>1. Match a ticket</b>Tap two ingredients in any order, or drag them into a pan. You can also drag a single from one pan to the other.</p>'+
      '<p><b>2. Serve the dish</b>Tap the glowing pan or drag its dish to a guest. Clearing a pan or losing a guest breaks your streak.</p>'+
      '<p><b>3. Work the clock</b>Every '+shift.period+'s a single splits into twins, or both colors change. Crank both pans early for the same effect. Transformed dishes earn 50 extra points.</p></div>'+
      '<div class="cycle">'+bite(0,true)+' → '+bite(1,true)+' → '+bite(2,true)+' → '+bite(0,true)+'</div>'+
      '<p class="keys">1 2 3 &nbsp; Ingredients &nbsp; · &nbsp; Q W &nbsp; Pans &nbsp; · &nbsp; C &nbsp; Crank<br>Space &nbsp; Serve &nbsp; · &nbsp; Backspace &nbsp; Clear &nbsp; · &nbsp; Esc &nbsp; Pause</p>';
  }
  function showPanel(view){
    if(phase==='playing'||phase==='idle')resumePhase=phase;
    cancelDrag();phase=view;$('cafe').classList.add('paused');
    const isBook=view==='book',ended=view==='won'||view==='lost';
    $('other').hidden=false;
    $('modal').classList.toggle('book-mode',isBook);
    if(ended){
      $('eyebrow').textContent=shift.title+'  •  '+completed+' / '+shift.goal+' served';
      $('heading').textContent=view==='won'?'Stellar service!':'Closing time!';
      $('description').innerHTML=summary;
      $('again').textContent='Play again';
      $('other').textContent=mode?'Day shift':'Night rush';
    }else if(isBook){
      const count=menu.filter((_,i)=>known&(1<<i)).length;
      $('eyebrow').textContent=count+' of 6 discovered';
      $('heading').textContent='Recipe book';
      $('description').innerHTML='<div class="collection">'+menu.map((r,i)=>{
        const discovered=known&(1<<i);
        return '<div class="entry '+(discovered?'discovered':'')+'"><div class="formula">'+pair(i)+'</div><b>'+r.name+'</b><small>'+(discovered?'✓ Served':'Unserved')+'</small></div>';
      }).join('')+'</div><p class="explain">Serve a recipe to stamp it in your book. Serve all six in one shift for 300 bonus points!</p>';
      $('again').textContent=resumePhase==='idle'?'Back to café':'Resume';
      $('other').textContent='How to play';
    }else{
      $('eyebrow').textContent=shift.title+'  •  '+shift.goal+' guests in '+shift.time+'s';
      $('heading').textContent=resumePhase==='idle'?'How to play':'On a break';
      $('description').innerHTML=instructions();
      $('again').textContent=resumePhase==='idle'?'Back to café':'Resume';
      $('other').textContent=resumePhase==='idle'?(mode?'Try day shift':'Try night rush'):'Restart shift';
    }
    if(!$('modal').open)$('modal').showModal();
    $('modal').scrollTop=0;$('again').focus({preventScroll:true});
  }
  function finish(win){
    remaining=Math.max(0,remaining);
    const bonus=win?Math.ceil(remaining)*10:0;
    score+=bonus;
    const best=score>records[mode];
    if(best){records[mode]=score;save()}
    hud();
    summary='<div class="result-score">'+icons('star')+score.toLocaleString('en-US')+'</div>'+
      '<div class="result-grid"><div>Best streak<b>'+highChain+'</b></div><div>Time bonus<b>+'+bonus+'</b></div><div>Record<b>'+records[mode].toLocaleString('en-US')+'</b></div></div>'+
      '<p class="verdict">'+(best?'New high score! ':'')+(win?(mode?'You mastered the night rush.':'Try 16 orders in 45 seconds on the night shift.'):'Serve '+(shift.goal-completed)+' more next time. Use both pans to keep orders moving.')+'</p>'+
      '<div class="shift-menu" aria-label="Recipes served this shift">'+menu.map((r,i)=>'<span title="'+r.name+'" class="'+(shiftMenu&(1<<i)?'stamped':'unstamped')+'">'+dish(r.pair)+'</span>').join('')+'</div>'+
      '<p class="explain">'+(shiftMenu===63?'Full menu bonus earned! +300':menu.filter((_,i)=>shiftMenu&(1<<i)).length+' of 6 dishes this shift')+'</p>';
    play(win?'win':'end');showPanel(win?'won':'lost');
  }
  function closePanel(restart){
    const ended=phase==='won'||phase==='lost';
    $('modal').close();$('cafe').classList.remove('paused');
    if(ended||restart!==undefined)begin(restart??mode);
    else {phase=resumePhase;last=performance.now()}
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  function tick(now){
    if(phase==='playing'){
      const dt=Math.max(0,(now-last)/1000);last=now;
      const before=Math.ceil(remaining);remaining=Math.max(0,remaining-dt);
      if(Math.ceil(remaining)!==before){
        hud();if(remaining>0&&remaining<=5)play('hurry');
      }
      if(remaining<=0){finish(false);requestAnimationFrame(tick);return}
      if(crankTime>0){crankTime=Math.max(0,crankTime-dt);updateCrank()}
      queue.forEach((g,i)=>{
        if(g.rest){
          g.rest=Math.max(0,g.rest-dt);
          if(!g.rest)nextGuest(i);
          return;
        }
        g.wait=Math.max(0,g.wait-dt);
        if(!g.wait){
          chain=0;burst($('guest'+i),'Next!','#ff9b9e');nextGuest(i);
          say('A guest left. Serve before the ticket bar runs out!');return;
        }
        if(g.wait/g.max<.27&&!g.urgent){g.urgent=true;drawGuest(i)}
        $('guest'+i).querySelector('.waitline span').style.transform='scaleX('+(g.wait/g.max)+')';
      });
      panes.forEach((p,i)=>{
        if(!p.food.length)return;
        p.time-=dt;
        if(p.time<=0){
          transformPan(i);renderPans();play('spin');
          say(guestFor(meal(p.food))>=0?'Clockwork bonus! Tap the glowing dish to serve.':'The clock turned. Check your new colors!');
        }else setDial(i);
      });
    }
    requestAnimationFrame(tick);
  }
  function active(){return phase==='playing'||phase==='idle'}
  function action(button){
    if(!button||button.disabled)return;
    enableAudio();
    if(button.id==='again'){closePanel();return}
    if(button.id==='other'){
      if(phase==='book')showPanel('paused');
      else if(phase==='paused'&&resumePhase==='playing')closePanel(mode);
      else closePanel(1-mode);
      return;
    }
    if(!active())return;
    if(button.id==='book'){showPanel('book');return}
    if(button.id==='pause'){showPanel('paused');return}
    if(button.id==='sound'){muted=!muted;save();syncSound();enableAudio();play('click');return}
    if(button.id==='crank'){crank();return}
    const data=button.dataset;
    if('add' in data)add(+data.add);
    if('seat' in data)useSeat(+data.seat);
    if('pan' in data)usePan(+data.pan);
    if('clear' in data){clearPan(+data.clear);chain=0;play('oops');say('Clean pan. Match a new pair!')}
  }
  let suppressClickUntil=0;
  document.addEventListener('click',event=>{
    if(event.detail&&performance.now()<suppressClickUntil)return;
    action(event.target.closest('button'));
  });
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||event.repeat)return;
    if(!active())return;
    if(drag){
      if(event.key==='Escape'){cancelDrag();event.preventDefault()}
      return;
    }
    if((event.code==='Space'||event.code==='Enter')&&document.activeElement.matches('button:focus-visible'))return;
    let key=event.key.toLowerCase();
    if(!['1','2','3','q','w','c','b','m',' ','escape','backspace','p'].includes(key))return;
    event.preventDefault();enableAudio();
    if(['1','2','3'].includes(key))add(Number(key)-1);
    else if(key==='q'||key==='w')usePan(key==='q'?0:1);
    else if(key==='c')crank();
    else if(key==='b')showPanel('book');
    else if(key==='m')action($('sound'));
    else if(key==='backspace')action($('station'+chosen).querySelector('.clear'));
    else if(key===' '){
      let ready=[chosen,1-chosen].find(i=>guestFor(meal(panes[i].food))>=0);
      if(ready===undefined)say('Match the two ingredients on a ticket first.');
      else usePan(ready);
    }else showPanel('paused');
  });
  $('modal').addEventListener('cancel',e=>{
    e.preventDefault();if(phase==='book'||phase==='paused')closePanel();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&phase==='playing')showPanel('paused');
  });
  function cancelDrag(){
    if(!drag)return;
    drag.ghost?.remove();drag.hot?.classList.remove('over');
    drag.source.classList.remove('dragging');drag=null;
  }
  document.addEventListener('pointerdown',e=>{
    if(!active()||!e.isPrimary||e.button!==0||drag)return;
    suppressClickUntil=0;
    const source=e.target.closest('[data-add],[data-pan]');
    if(!source)return;
    const fromBin=source.dataset.add!==undefined;
    const i=Number(fromBin?source.dataset.add:source.dataset.pan);
    if(!fromBin&&!panes[i].food.length)return;
    enableAudio();
    const single=!fromBin&&panes[i].food.length===1;
    drag={source,fromBin,single,i,x:e.clientX,y:e.clientY,id:e.pointerId};
    if(source.setPointerCapture)source.setPointerCapture(e.pointerId);
  });
  function dragTarget(e){
    return document.elementFromPoint(e.clientX,e.clientY)?.closest(drag.fromBin||drag.single?'.station':'.guest');
  }
  document.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
    if(!drag.ghost){
      drag.ghost=document.createElement('span');drag.ghost.className='ghost';
      drag.ghost.innerHTML=drag.fromBin?bite(drag.i):drag.single?bite(panes[drag.i].food[0]):dish(panes[drag.i].food);
      $('effects').append(drag.ghost);drag.source.classList.add('dragging');
    }
    drag.ghost.style.transform='translate3d('+(e.clientX-43)+'px,'+(e.clientY-62)+'px,0) rotate(-8deg)';
    const target=dragTarget(e);
    if(drag.hot!==target){
      drag.hot?.classList.remove('over');drag.hot=target;target?.classList.add('over');
    }
  });
  document.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.ghost){
      const target=dragTarget(e);
      suppressClickUntil=performance.now()+95;
      if(target){
        if(drag.fromBin)add(drag.i,+target.querySelector('.pan').dataset.pan);
        else if(drag.single)slideSingle(drag.i,+target.querySelector('.pan').dataset.pan);
        else usePan(drag.i,+target.dataset.seat);
      }else say(drag.fromBin||drag.single?'Drop ingredients into either pan.':'Drop the dish on the matching guest.');
    }
    cancelDrag();
  });
  document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
  window.addEventListener('blur',cancelDrag);
  buildCounter();begin();requestAnimationFrame(tick);
})();

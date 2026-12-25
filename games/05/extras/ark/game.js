'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const deck = $('#deck'), modal = $('#modal');
  const icons = {
    book:'<path d="M12 6C8.5 3.6 5.2 3.5 2 4.7v14c3.2-1.2 6.5-1.1 10 1.3 3.5-2.4 6.8-2.5 10-1.3v-14C18.8 3.5 15.5 3.6 12 6Zm0 0v14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3ZM17 10l5 5m0-5-5 5"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    guide:'<path d="M8 8a4 4 0 0 1 8 0c0 3-4 3.2-4 6"/><circle cx="12" cy="18.5" r=".65" fill="currentColor"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    arrow:'<path d="M3 12h17M13 5l7 7-7 7"/>',
    send:'<path d="M5 19 19 5M6 5h13v13"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3m-6-5-3 7-7 3 3-7Z"/>',
    time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    home:'<path d="M3 11 12 3l9 8v9H3ZM9 20v-6h6v6"/>',
    gift:'<path d="M5 19C0 7 11 6 21 3c-1 7-1 19-16 16Zm-2 2 11-11"/>',
    duet:'<circle cx="9" cy="12" r="7"/><circle cx="15" cy="12" r="7"/>',
    wave:'<path d="M2 12c4-17 6 17 10 0s6 17 10 0" stroke-width="2.1"/>',
    diamond:'<path d="m12 2 9 10-9 10-9-10Z" stroke-width="2.1"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    rays:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" stroke-width="2.1"/>',
    again:'<path d="M4.6 9a8 8 0 1 1 .8 8M4 3v6h6"/>'
  };
  const icon = (name, size=21) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  const glyphs=['wave','diamond','rays'];
  const keys=['Q','W','E'];
  const orders=['first','second','last'];
  const pad=(value,n=2)=>String(value).padStart(n,'0');
  const capitalize=s=>s[0].toUpperCase()+s.slice(1);
  const label={home:'A place to return',gift:'A gift · No return',duet:'A shared home'};
  let phase, years, log, id, progress, selected, arrival, finalYear;
  const route=()=>Worlds.slice(log.length*3,log.length*3+3);
  const giftLog=()=>log.filter(item=>item.choice==='gift');
  const homes=()=>log.filter(item=>item.choice!=='gift');
  const destinations=()=>[...homes(),{choice:'ship'},...(homes().length?[]:[{choice:'fleet'}])];
  const entry=()=>log[log.length-1];
  function reset() {
    years=0;log=[];phase='course';id=0;progress=0;selected=0;arrival=null;finalYear=0;
  }
  function announce(s) {
    $('#announcement').textContent=s;
  }
  // The graph is turn-based. No clock advances on its own, even during transitions.
  function choose(i) {
    if(phase==='course') {
      if(!route()[i])return;
      id=log.length*3+i;years+=Worlds[id].years;progress=0;
      phase='contact';play([0,2,4,7]);
    } else if(phase==='contact') {
      const choice=['home','gift','duet'][i];
      if(!choice || (choice==='duet'&&progress!==Worlds[id].signal.length))return;
      log.push({id,choice,year:years});phase='answer';
      play(choice==='gift'?[4,9,12]:[0,4,7]);
    } else if(phase==='arrival') {
      arrival=destinations()[i];
      if(!arrival)return;
      finalYear=years;
      if(arrival.id!==undefined){
        id=arrival.id;
        finalYear+=years-arrival.year;
      }
      phase='ending';play([0,4,7,12,16]);
    } else return;
    selected=0;render();
  }
  function next() {
    if(phase!=='answer')return;
    if(log.length===3)phase='arrival';
    else {phase='course';id=log.length*3;}
    play([2,7]);selected=0;render();
  }
  function preview(i) {
    if(phase!=='course'&&phase!=='arrival')return;
    const target=phase==='course'?log.length*3+i:(destinations()[i]?.id??entry().id);
    selected=i;
    deck.querySelectorAll('.card').forEach((el,j)=>el.classList.toggle('selected',j===i));
    Art.show(target,phase);
  }
  function heading(line,title,opening=false) {
    return '<div class="eyebrow">'+line+'</div><h1 tabindex="-1"'+(opening?' class="title"':'')+'>'+title+'</h1>';
  }
  function row(title,count,html,extra='') {
    const m=Math.min(3,log.length+(phase==='arrival'?0:1));
    return '<section aria-labelledby="choose-heading"><div class="route-title"><span class="map">'+icon('compass',24)+'</span><h2 id="choose-heading">'+title+'</h2><div class="steps"><span>Crossing</span><b>'+pad(m)+'</b> / 03</div></div><div class="cards '+extra+'" data-count="'+count+'" style="--count:'+count+'">'+html+'</div></section>';
  }
  function card(i,type,inner,aria) {
    return '<button class="card '+type+'" data-choice="'+i+'" aria-keyshortcuts="'+(i+1)+'" aria-label="'+aria+'">'+inner+'<span class="card-end"><kbd>'+(i+1)+'</kbd><span class="go">'+icon('send',20)+'</span></span></button>';
  }
  function thumb(i) {
    return '<canvas class="thumb" aria-hidden="true" data-id="'+i+'"></canvas>';
  }
  function course() {
    let title,body;
    if(!log.length) {
      title=heading('A voyage in three crossings','Seedship',true);
      body='You are a ship with a forest in your ribs and 12,000 people living under its leaves. Find them a home among the stars.';
    } else if(log.length===1) {
      title=heading('Beyond '+Worlds[entry().id].name,'A new generation');
      body=homes().length?'You have a place to return to. The children want to know what else is out there. Three more worlds have begun to sing.':'The ship has changed. Somewhere ahead, three lights have begun to move against the stars. A new generation is ready to answer.';
    } else {
      title=heading('One crossing left','The last three lights');
      body=homes().length?'Beyond these stars the dark lasts a thousand years. Make one last visit, then choose where to put down roots.':'You carry two gifts and no invitations. Visit one more world, then choose between the ground and the open sky.';
    }
    const cards=route().map((w,i)=>card(i,'world'+(!i?' selected':''),
      thumb(i+3*log.length)+'<span class="card-text"><span class="name">'+w.name+'</span><span class="kind">'+w.habitat+'</span><span class="time">'+icon('time',15)+w.years+' years</span></span>',
      'Visit '+w.name+', '+w.habitat+', '+w.years+' years')).join('');
    return '<section class="hero">'+title+'<p class="story intro">'+body+'</p></section>'+
      row('Choose your '+orders[log.length]+' crossing',3,cards);
  }
  function signal(miss=false) {
    const call=Worlds[id].signal, done=progress===call.length;
    const melody=call.map((g,i)=>'<span class="'+(i<progress?'played':i===progress?'next':'')+'">'+icon(glyphs[g],21)+'</span>').join('');
    const controls=glyphs.map((g,i)=>'<button data-note="'+i+'" aria-label="Send '+g+'" aria-keyshortcuts="'+keys[i]+'">'+icon(g,21)+'<small>'+keys[i]+'</small></button>').join('');
    const caption=done?'In harmony. A third reply is open.':miss?'Try again from the first symbol.':'Echo the symbols to unlock a <strong>third reply</strong>';
    return '<div class="signal'+(done?' complete':miss?' miss':'')+'" id="signal"><p>'+caption+'</p><div class="signal-row"><div class="melody" role="img" aria-label="Call in order, '+call.map(n=>glyphs[n]).join(', ')+'. '+progress+' of '+call.length+' matched.">'+melody+'</div>'+(done?'':'<div class="keys">'+controls+'</div>')+'</div></div>';
  }
  function answers() {
    const world=Worlds[id],choices=progress===world.signal.length?['home','gift','duet']:['home','gift'];
    const html=choices.map((key,i)=>card(i,'reply '+key,
      '<span class="card-text"><span class="tag">'+icon(key,18)+label[key]+'</span><span class="name">'+world[key][0]+'</span></span>',
      world[key][0]+'. '+label[key])).join('');
    return row('How will you answer?',choices.length,html);
  }
  function contact() {
    const w=Worlds[id];
    const echo=entry()?.choice==='gift'?Worlds[entry().id].gift[3]:w.witness;
    return '<section class="hero encounter">'+heading(w.name+'  ·  '+w.species,w.headline)+
      '<p class="story">'+w.contact+'</p><p class="witness"><strong>'+w.years+' years pass.</strong> '+echo+'</p>'+signal()+'</section>'+
      '<div id="replies">'+answers()+'</div>';
  }
  function tone(i,fromKey) {
    if(phase!=='contact')return;
    const call=Worlds[id].signal;
    if(progress===call.length)return;
    const miss=call[progress]!==i;
    progress=miss?0:progress+1;
    play(miss?[-5]:[[0],[4],[7]][i]);
    $('#signal').outerHTML=signal(miss);
    document.body.classList.remove('pulse');
    void $('#being').offsetWidth;
    document.body.classList.add('pulse');
    if(progress===call.length) {
      $('#replies').innerHTML=answers();
      announce('Call matched. New reply available. '+Worlds[id].duet[0]+'. Press 3 to choose it.');
      if(fromKey)deck.querySelector('.duet').focus({preventScroll:true});
      play([7,12]);
    } else {
      announce((miss?'Start again. ':'')+progress+' matched. Next, '+glyphs[call[progress]]+'.');
      if(fromKey)deck.querySelector('[data-note="'+i+'"]').focus({preventScroll:true});
    }
  }
  function primary(text,action) {
    return '<button class="primary" data-action="'+action+'">'+text+icon('arrow',21)+'</button>';
  }
  function answer() {
    const w=Worlds[id],key=entry().choice;
    const title=key==='gift'?capitalize(w.gift[2]):key==='home'?'An open invitation':'A promise shared';
    const note=key==='gift'?'This gift stays aboard. You can no longer settle on '+w.name+'.':'The way back to '+w.name+' is open. You can settle here after the third crossing.';
    return '<section class="hero outcome">'+heading('Contact  '+pad(log.length)+'  ·  '+w.name,title)+
      '<p class="story">'+w[key][1]+'</p><p class="witness">'+note+'</p><div class="controls">'+primary(log.length===3?'Choose a home':'Plot the next crossing','next')+'</div></section>';
  }
  function arrive() {
    const options=destinations();
    const text=homes().length?'The children of the children who set out have taken the bridge. They can follow an invitation back or make a permanent home aboard.':'Three gifts, no invitations. Your people have learned enough to live between the stars. Will you stay together or grow a fleet?';
    const html=options.map((o,i)=>{
      const w=Worlds[o.id], name=w?w.name:o.choice==='ship'?'Stay aboard':'Grow a fleet';
      const desc=w?(o.choice==='duet'?'Shared home':'Settle here'):(o.choice==='ship'?'A travelling city':'Many orchards');
      const duration=w?(years-o.year):0;
      const travel=duration?'+'+duration+' years':w?'Land now':'Set sail';
      return card(i,'world'+(!i?' selected':''),
        (w?thumb(o.id):'<span class="ship-mark"><img src="seed.svg" alt=""></span>')+'<span class="card-text"><span class="name">'+name+'</span><span class="kind">'+desc+'</span><span class="time">'+travel+'</span></span>',
        name+', '+desc+', '+travel);
    }).join('');
    return '<section class="hero">'+heading('After '+years+' years','What is home?')+'<p class="story">'+text+'</p></section>'+row('Decide where to belong',options.length,html,'arrival');
  }
  function ending() {
    const gifts=giftLog();
    let title,body;
    if(arrival.choice==='ship') {
      title='A city in flight';
      body=log.every(a=>a.choice==='duet')?'Three worlds sing in your hull. You become a ferry between them. The generations measure their lives in reunions.':'The crew votes to take the word “destination” out of the dictionary. Someone hangs a swing from the oldest tree. Under it, two children are building a ship.';
    } else if(arrival.choice==='fleet') {
      title='A forest of ships';
      body='You plant your gifts in three empty lifeboats. By dawn each has grown a forest, a kitchen and a mind of its own. The first thing they ask is whether they may call you home.';
    } else {
      title='Home on '+Worlds[id].name;
      body=Worlds[id][arrival.choice][2];
    }
    const small=gifts.length?gifts.map(item=>Worlds[item.id].gift[3]).join(' '):'The first seed planted here is an apple pip. Your people have carried it for '+finalYear+' years.';
    return '<section class="hero ending">'+heading('Arrival  ·  Year '+pad(finalYear,4),title)+'<p class="story">'+body+'</p><p class="witness">'+small+'</p><div class="controls">'+primary('Sail again','reset')+'<button class="text-control" data-action="journal">Ship’s log</button></div></section>';
  }
  function render(initial=false) {
    document.body.dataset.phase=phase;
    document.body.classList.remove('pulse');
    const year=phase==='ending'?finalYear:years;
    $('#year').textContent='Year '+pad(year,4);
    $('#generation').textContent='Gen '+pad(1+log.length+(phase==='contact'?1:0)+(year>years?1:0));
    deck.classList.remove('enter');
    deck.innerHTML=({course,contact,answer,arrival:arrive,ending})[phase]();
    Art.show(phase==='arrival'?(destinations()[0].id??entry().id):id,phase);
    deck.querySelectorAll('.thumb').forEach(c=>Art.thumbnail(c,Number(c.dataset.id)));
    if(!initial) {
      window.scrollTo(0,0);
      deck.querySelector('h1').focus({preventScroll:true});
      void deck.offsetWidth;
      deck.classList.add('enter');
    }
  }
  function showModal(view) {
    let title,html;
    if(view==='guide') {
      title='How to play';
      html='<p>You are the generation ship <strong>Orchard</strong>. Visit one world per crossing. Every voyage takes decades. Your crew’s descendants will inherit your choices.</p>'+
        '<p><strong>A place to return</strong> lets you settle on that world at the end. <strong>A gift</strong> stays with your people, but closes the route back.</p>'+
        '<p>For a different invitation, echo the alien symbols from left to right with the three buttons. You can retry freely or skip the call. Sound is optional.</p>'+
        '<p>After three crossings, choose a home or keep sailing. Every route has an ending. Your voyage lasts until you restart or close this page.</p>'+
        '<div class="shortcuts"><p><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> Choose a numbered option</p><p><kbd>←</kbd><kbd>→</kbd> Browse &nbsp; <kbd>Enter</kbd> Choose or continue</p><p><kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> Echo a symbol</p><p><kbd>L</kbd> Log &nbsp; <kbd>M</kbd> Sound &nbsp; <kbd>R</kbd> Restart</p><p><kbd>?</kbd> Help &nbsp; <kbd>Esc</kbd> Close</p></div>';
    } else if(view==='confirm') {
      title='Begin again?';
      html='<p>This clears your three crossings and your ship’s log. Sound stays as you set it.</p><div class="controls"><button class="text-control" data-action="close">Keep sailing</button>'+primary('Restart','reset')+'</div>';
    } else {
      title='Ship’s log';
      html='<p>12,000 people · One forest · '+(phase==='ending'?finalYear:years)+' years in flight</p>';
      html+=log.map(e=>{
        const w=Worlds[e.id];
        const description=e.choice==='gift'?'Carried '+w.gift[2]:e.choice==='duet'?'A shared home':'An open invitation';
        return '<article class="log-entry"><h3><small>YEAR '+pad(e.year,4)+'</small>'+w.name+'</h3><p><strong>'+description+'</strong></p><p>'+w[e.choice][1]+'</p></article>';
      }).join('');
      if(phase==='contact')html+='<article class="log-entry"><h3>'+Worlds[id].name+'</h3><p>First contact. Your reply is still unwritten.</p></article>';
      else if(!log.length)html+='<article class="log-entry"><h3>Departure</h3><p>Aboard the Orchard, the last bird from Earth has begun to sing. Three worlds are within reach.</p></article>';
      if(phase==='ending')html+='<article class="log-entry"><h3>'+deck.querySelector('h1').textContent+'</h3><p>'+deck.querySelector('.story').textContent+'</p></article>';
    }
    if(view!=='confirm')html+='<div class="controls"><button class="text-control" data-action="confirm">Restart voyage</button>'+primary('Return','close')+'</div>';
    modal.innerHTML='<div class="modal-top"><h2 id="modal-heading">'+title+'</h2><button class="round" data-action="close" aria-label="Close">'+icon('close')+'</button></div>'+html;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;modal.querySelector('.round').focus({preventScroll:true});
  }
  let audio,enabled=false;
  function soundUI() {
    const button=$('#sound');
    button.innerHTML=icon(enabled?'sound':'mute',20);
    button.setAttribute('aria-pressed',String(enabled));
    button.title=(enabled?'Mute sound':'Enable sound')+' (M)';
  }
  function toggleSound() {
    if(enabled) {
      enabled=false;
      if(audio)audio.suspend().catch(()=>{});
    } else {
      try {
        if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
        enabled=true;
        audio.resume().then(()=>play([0,7,12])).catch(()=>{enabled=false;soundUI();});
      } catch {announce('Sound unavailable. All signals are visible.');}
    }
    soundUI();
  }
  function play(notes) {
    if(!audio||!enabled||document.hidden)return;
    notes.forEach((offset,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.095;
      o.type='sine';o.frequency.value=261.63*2**(offset/12);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.041,t+.035);
      g.gain.exponentialRampToValueAtTime(.0001,t+.86);
      o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.91);
    });
  }
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('paused',document.hidden);
    if(audio&&enabled) {
      if(document.hidden)audio.suspend().catch(()=>{});
      else audio.resume().catch(()=>{});
    }
  });
  const commands={
    sound:toggleSound,guide:()=>showModal('guide'),journal:()=>showModal('journal'),
    confirm:()=>showModal('confirm'),close:()=>modal.close(),next,
    reset:()=>{if(modal.open)modal.close();reset();render();}
  };
  document.addEventListener('click',e=>{
    if(e.target===modal) {
      const {top,right,bottom,left}=modal.getBoundingClientRect();
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)modal.close();
    }
    const b=e.target.closest('button');
    if(!b||document.hidden)return;
    if(b.dataset.action)commands[b.dataset.action]();
    else if(b.hasAttribute('data-choice'))choose(Number(b.dataset.choice));
    else if(b.hasAttribute('data-note'))tone(Number(b.dataset.note),e.detail===0);
  });
  function focusCard(e) {
    if(e.type==='pointerover'&&e.pointerType!=='mouse')return;
    const b=e.target.closest('.card');
    if(!b||b.contains(e.relatedTarget)||modal.open)return;
    selected=Number(b.dataset.choice);preview(selected);
  }
  deck.addEventListener('focusin',focusCard);
  deck.addEventListener('pointerover',focusCard);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||document.hidden||modal.open)return;
    const key=e.key.toLowerCase();
    const cards=[...deck.querySelectorAll('.card')];
    if(key==='?'||key==='h')showModal('guide');
    else if(key==='l')showModal('journal');
    else if(key==='r')showModal('confirm');
    else if(key==='m')toggleSound();
    else if(/^[1-4]$/.test(key)&&cards[+key-1])choose(+key-1);
    else if(phase==='contact'&&['q','w','e'].includes(key))tone(['q','w','e'].indexOf(key),true);
    else if(cards.length&&['arrowleft','arrowright','arrowdown','arrowup'].includes(key)) {
      const step=key==='arrowright'||key==='arrowdown'?1:-1;
      selected=(selected+step+cards.length)%cards.length;
      cards[selected].focus();
    } else if(key==='enter'&&!e.target.closest('button')) {
      if(phase==='answer')next();
      else if(phase==='ending')showModal('journal');
      else if(cards.length)choose(selected);
    } else return;
    e.preventDefault();
  });
  $('#journal').innerHTML=icon('book')+'<span>Ship’s log</span>';
  $('#journal').setAttribute('aria-label','Ship’s log');
  $('#guide').innerHTML=icon('guide',23);soundUI();reset();render(true);
})();

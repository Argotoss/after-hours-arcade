'use strict';

(() => {
  const {motifs, ages, tides, places, stories, pair, name, members, goal, era, create, preview, inspire, score} = Pantheon;
  const {icon, motif, seal} = Art;
  const $ = selector => document.querySelector(selector);
  const el = {
    sea: $('#sea'), sites: $('#villages'), voyages: $('#voyage'), choices: $('#choices'), age: $('#ageName'),
    steps: $('#steps'), turn: $('#turn'), reading: $('#reading'), target: $('#shrine'), prediction: $('#prediction'),
    button: $('#inspire'), verb: $('#verb'), goal: $('#goal'), history: $('#history'), hint: $('#hint'),
    logTitle: $('#logTitle'), news: $('#news'), dialog: $('#dialog'), page: $('#page'), spoken: $('#spoken')
  };
  const last = arr => arr[arr.length-1];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const divider = '<div class="separator" aria-hidden="true"><i></i>'+icon('spark')+'<i></i></div>';
  const labels = {branch:'A local telling', spread:'A pilgrim tale', union:'A union', rift:'A refusal', echo:'A familiar song'};
  const customs = [
    'Carvers cut the sign into a pair of shed antlers.',
    'The lake keeps a silver image of the new god.',
    'Children greet the first light from the harbor wall.',
    'Silk wings appear in the weavers’ borders.',
    'At midday the great bell rings without a hand to pull it.',
    'Every hearth sends a spark into the square.',
    'The village makes a hundred masks of painted wings.',
    'Glassblowers trap a tongue of fire in each bead.',
    'Families mark the high tide on their doors.'
  ];
  const refusals = [
    'The elders hear no familiar words. The boats return with their offerings.',
    'The shrine doors stay shut. The pilgrims spend the night among the goats.',
    'The crowd knows neither sign. The ferryman alone learns the song.',
    'A priest gives the visitors hot bread and sends them on their way.'
  ];
  const echoes = [
    'Two choirs know the very same tune. They sing it in a round.',
    'The visitors find their own god already waiting at the gate.',
    'The islanders finish the pilgrims’ story before supper.'
  ];
  const aftermath = [
    'A child writes the new name in flour on the quay.',
    'The two old processions leave by a single gate.',
    'For the first time, both choirs sing under one roof.',
    'The shrine keeper sews the two banners into one sail.'
  ];
  let state=create(), source=4, draft=[0,1];
  const over = () => state.turn >= goal.turns;
  const chosenKey = () => draft.length === 2 ? pair(...draft) : null;
  const location = n => places[n].name;
  const symbols = key => members(key).map(m => motifs[m]).join(' and ');
  const shrineText = n => state.shrines[n] ? name(state.shrines[n]) + ' · ' + symbols(state.shrines[n]) : 'Silent shrine';
  const nextStop = n => places[n].roads[era(state)];
  const announce = text => { el.spoken.textContent = text; };

  // Each pair has a single identity, irrespective of selection order.
  function forecast(event) {
    const {dest,key,kind,prior,result}=event;
    const town=location(dest);
    const change = state.shrines.slice();
    change[event.source]=key;
    change[dest]=result;
    const delta=score({...state,shrines:change}).living-score(state).living;
    const amount = delta>0 ? '+'+delta : '−'+Math.abs(delta);
    const count = delta===0 ? '' : ' <b>'+amount+' '+(Math.abs(delta)===1?'myth':'myths')+'</b>';
    if (kind==='spread') return '<b>'+town+'</b> shares a local motif. The same myth will spread there.' + count;
    if (kind==='branch') return '<b>'+town+'</b> adds '+motifs[places[dest].patron]+'. A new telling takes root as <em>'+name(result)+'</em>.' + count;
    if (kind==='echo') return '<b>'+town+'</b> already knows this myth. The two shrines will sing in unison.' + count;
    if (kind==='rift') return '<b>'+town+'</b> shares no motif. It will keep <em>'+name(prior)+'</em>.' + count;
    const common=members(prior).find(m => members(key).includes(m));
    return '<b>'+town+'</b> shares '+motifs[common]+'. Your tale joins <em>'+name(prior)+'</em> to form <em>'+name(result)+'</em>. <b>+1 union</b>'+count;
  }

  function chronicle(event, index) {
    const {dest,key,kind,prior,result,origin}=event;
    const town=location(dest);
    const home=location(event.source);
    const founded = origin===key ? home+' renews '+name(key)+'.' :
      origin ? home+' sets aside '+name(origin)+' for '+name(key)+'.' : home+' welcomes '+name(key)+'.';
    let short, detail;
    if(kind==='union') {
      short=town+' unites '+name(prior)+' and '+name(key)+' into '+name(result)+'.';
      detail=aftermath[(index+dest)%aftermath.length];
    } else if (kind==='rift') {
      short=town+' turns the pilgrims away and keeps '+name(prior)+'.';
      detail=refusals[(index+event.source)%refusals.length];
    } else if (kind==='echo') {
      short=town+' answers '+home+' with the same hymn to '+name(key)+'.';
      detail=echoes[(dest+index)%echoes.length];
    } else if (kind==='branch') {
      short=town+' gives '+name(key)+' a local face. The island now tells of '+name(result)+'.';
      detail=customs[dest];
    } else {
      short='From '+home+' to '+town+', two shrines now tell of '+name(result)+'.';
      detail=customs[dest];
    }
    return {founded, short, detail};
  }

  function bend(from,to) {
    const a=places[from], b=places[to];
    const x=b.x-a.x, y=b.y-a.y, len=Math.hypot(x,y);
    // Keep sea passages offshore and clear of the cartouche under each village.
    const side = from===4 ? -1 : (from<to ? 1 : -1);
    const k=side*Math.min(.39,110/len);
    const mx=(a.x+b.x)*.5-y*k, my=(a.y+b.y)*.5+x*k;
    return 'M'+a.x+' '+a.y+' Q'+mx+' '+my+' '+b.x+' '+b.y;
  }
  function drawRoutes(event) {
    const paths=new Set();
    let result='';
    for(let i=0;i<places.length;i++) {
      const j=nextStop(i), code=[i,j].sort().join('-');
      if(paths.has(code)) continue;
      paths.add(code);
      const d=bend(i,j);
      result+='<path d="'+d+'" stroke="#194d48" opacity=".58" stroke-width="2.3" stroke-dasharray="2 7"/>';
    }
    if(!over()) {
      const d=bend(source,nextStop(source));
      result+=`<path d="${d}" stroke="#fbe8b6" opacity=".84" stroke-width="6.4"/>
        <path d="${d}" stroke="#963d25" stroke-width="3.3" class="track"/>`;
      if(!reduced.matches) {
        result+=`<g><path d="M-9-6 10 0 -9 6 -4 0Z" fill="#843821" stroke="#fff1bc" stroke-width="1.7"/>
          <animateMotion dur="4.6s" repeatCount="indefinite" path="${d}" rotate="auto"/></g>`;
      }
    }
    if(event && !reduced.matches) {
      result+=`<g><path d="M0-15 4-4 14 0 4 4 0 15-4 4-14 0-4-4Z" fill="#ffdf79" stroke="#733f21" stroke-width="1.7"/>
        <animateMotion begin="indefinite" dur=".72s" path="${bend(event.source,event.dest)}" fill="freeze"/></g>`;
    }
    el.voyages.innerHTML='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+result+'</g>';
    const crossing=el.voyages.querySelector('[begin="indefinite"]');
    if(crossing) crossing.beginElement?.();
    pause();
  }
  function updateSites(event) {
    for(let n=0;n<places.length;n++) {
      const button=el.sites.children[n];
      const key=state.shrines[n];
      const active=source===n;
      const to=!over() && nextStop(source)===n;
      button.className='site '+(key?'lit':'mute')+(to?' to':'');
      if(event && (n===event.source || n===event.dest)) {
        button.classList.add('changed');
        if(n===event.dest)button.classList.add('later');
      }
      button.setAttribute('aria-pressed',String(active));
      button.setAttribute('aria-label',location(n)+'. '+shrineText(n)+(to?'. Receiving shrine.':'.'));
      button.tabIndex=active?0:-1;
      if(button.dataset.key!==(key||'')) {
        button.querySelector('.sigil').innerHTML=seal(key);
        button.dataset.key=key||'';
      }
      el.target.options[n].textContent=location(n);
    }
    el.target.value=String(source);
    drawRoutes(event);
  }
  function tooltip(n) {
    const elem=el.sites.children[n];
    const key=state.shrines[n];
    el.hint.innerHTML='<strong>'+location(n)+'</strong>'+name(key)+'<small>'+(key?symbols(key):'Local motif · '+motifs[places[n].patron])+'</small>'+
      (over()?'':'<small>Pilgrims sail to '+location(nextStop(n))+'</small>');
    el.hint.hidden=false;
    const w=el.hint.offsetWidth,h=el.hint.offsetHeight;
    const x=elem.offsetLeft,y=elem.offsetTop,r=elem.offsetWidth*.5;
    el.hint.style.left=Math.max(9,Math.min(x-w/2,el.sea.offsetWidth-w-9))+'px';
    el.hint.style.top=(y-r-h>12?y-r-h-11:y+r+39)+'px';
  }
  function conceal() {el.hint.hidden=true;}
  function showReading() {
    const key=chosenKey();
    const local=state.shrines[source];
    const done=over();
    const town=location(source);
    Array.from(el.choices.children).forEach((b,n) => {
      b.setAttribute('aria-pressed',String((done?members(local):draft).includes(n)));
      b.disabled=done;
    });
    let title,body;
    if(done) {
      title=name(local);
      body=local ? stories[local][1] : 'The old shrine is quiet. Only the gulls still come to hear the bell.';
    } else if(key) {
      [title,body]=stories[key];
    } else if(draft.length===1) {
      title=motifs[draft[0]]+' and …';
      body='Choose one more motif to hear the story the islanders will tell.';
    } else if(local) {
      title=name(local);
      body=stories[local][1];
    } else {
      title='A quiet shrine';
      body='Choose two motifs to give '+town+' its first god.';
    }
    el.reading.innerHTML=divider+'<h3>'+title+'</h3><p>'+body+'</p>';
    $('#origin label').textContent=done ? 'Visit a shrine' :
      local ? (key===local ? 'Renew ' : key ? 'Replace ' : 'Home of ') + name(local) : 'Silent shrine · '+motifs[places[source].patron];
    el.button.disabled=!done && !key;
    el.verb.textContent=done?'View ending':'Inspire rite';
    if(done) {
      const visits=state.log.filter(e => e.source===source || e.dest===source).length;
      el.prediction.innerHTML='<b>'+town+'</b> '+(visits?'appears in '+visits+(visits===1?' rite.':' rites.'):'remained beyond the pilgrim roads.')+' Choose any shrine to read its final belief.';
    } else if(key) {
      el.prediction.innerHTML=forecast(preview(state,source,key));
    } else {
      const dest=nextStop(source);
      const belief=state.shrines[dest];
      el.prediction.innerHTML='Pilgrims will sail to <b>'+location(dest)+'</b>. '+(belief?'Share just one of its motifs, '+symbols(belief)+', to form a union.':'Its local motif is '+motifs[places[dest].patron]+'.');
    }
    const a=score(state);
    const resultText=a.living+' of '+goal.myths+' living myths. '+state.unions+' of '+goal.unions+' unions.';
    el.goal.setAttribute('aria-label',resultText+' View goals and beliefs.');
    el.goal.title=resultText+' View goals and beliefs.';
    el.goal.innerHTML=`<span class="goal-item ${a.living>=goal.myths?'achieved':''}">${icon('myth')}Myths <b>${a.living}/${goal.myths}</b></span>
      <span class="goal-item ${state.unions>=goal.unions?'achieved':''}">${icon('union')}Unions <b>${state.unions}/${goal.unions}</b></span>`;
  }
  function draw(event) {
    const age=era(state);
    const done=over();
    el.sea.className='era-'+age;
    el.age.textContent=ages[age];
    el.steps.innerHTML=Array.from({length:goal.turns},(_,n) => '<b class="'+(n<state.turn?'done':n===state.turn?'current':'')+'"></b>').join('');
    el.steps.setAttribute('aria-label',state.turn+' of '+goal.turns+' rites complete');
    el.steps.title=tides[age];
    el.turn.textContent=done?'Nine rites complete':'Rite '+(state.turn+1)+' of '+goal.turns;
    $('#heading').textContent=done?'Your pantheon':'Weave a myth';
    $('#instruction').textContent=done?'Visit a shrine to read its story.':'Choose two motifs and a shrine on the map.';
    if(!state.turn) {
      el.logTitle.textContent='The Vesper Isles';
      el.news.textContent='Keep six myths alive and form three unions in nine rites. Match one motif to unite two tales.';
    } else {
      const latest=last(state.log);
      el.logTitle.textContent='Rite '+state.turn+' · '+labels[latest.kind]+(!done && state.turn%3===0 ? ' · Routes have changed':'');
      el.news.textContent=chronicle(latest,state.turn-1).short;
    }
    el.history.setAttribute('aria-label',el.logTitle.textContent+'. '+el.news.textContent+' Open chronicle.');
    updateSites(event);
    showReading();
  }
  function setSource(n) {
    source=n;
    conceal();
    updateSites();
    showReading();
    announce(location(n)+'. '+shrineText(n)+'. '+el.prediction.textContent);
  }
  function toggle(n) {
    if(over())return;
    if (draft.includes(n)) draft=draft.filter(m => m!==n);
    else draft=[...draft.slice(-1),n];
    showReading();
  }
  function cast() {
    if(over()){ending();return;}
    const key=chosenKey();
    if(!key || document.hidden)return;
    const buttonWasFocused=document.activeElement===el.button;
    const event=inspire(state,source,key);
    if(!event)return;
    source=event.dest;
    draft=[];
    draw(event);
    announce(el.logTitle.textContent+'. '+el.news.textContent+' '+el.goal.getAttribute('aria-label'));
    if(over()) {
      ending();
    } else {
      if(buttonWasFocused) el.choices.children[0].focus({preventScroll:true});
      if(el.sea.getBoundingClientRect().top < -40) window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});
    }
  }

  function showPage(kicker,title,content) {
    conceal();
    el.page.innerHTML='<div class="eyebrow"><i></i>'+kicker+'<i></i></div><h2 id="dialogTitle">'+title+'</h2>'+content;
    if(!el.dialog.open) el.dialog.showModal();
    el.dialog.scrollTop=0;
    $('.close').focus({preventScroll:true});
    pause();
  }
  function guide() {
    showPage('Field guide','How to play',`
      <p class="lead">After nine rites, keep at least <strong>six different myths</strong> alive. Form <strong>three unions</strong> along the way.</p>
      <h3>Give an island a story</h3>
      <p>Pick a shrine and two motifs. Two are ready for your first rite. Tap a chosen motif to remove it. Choosing a third replaces the oldest.</p>
      <p><strong>Inspire rite</strong> gives the shrine your myth, replacing any old belief. The red trail leads to a second shrine. Read the forecast before you act.</p>
      <h3>Where two tales meet</h3>
      <ul>
        <li><b>One shared motif</b> makes a union. The other two motifs form a new myth at the far shrine. Sun and Tide meeting Tide and Moon makes Sun and Moon.</li>
        <li><b>No shared motifs</b> means the far shrine refuses the tale. Two shared motifs mean it already knows the story.</li>
        <li><b>A silent shrine</b> adds its local motif if missing, keeping one of yours. Otherwise your tale spreads unchanged.</li>
      </ul>
      <h3>Three ages</h3>
      <p>Routes change every three rites. The marker follows your pilgrims. You can move it to any island. Unions count forever. A myth survives only while at least one shrine keeps it.</p>
      <p class="foot">Use 1–6 for motifs, S for shrines, I to inspire, C for the chronicle and ? for this guide. Tab to the map and use the arrow keys to visit shrines. Escape closes a page. Play waits for each choice.</p>
      <button class="primary" data-command="close">Return to the isles</button>`);
  }
  function register() {
    const entries=[...new Set(state.shrines.filter(Boolean))];
    return entries.map(key => {
      const towns=places.filter((_,n) => state.shrines[n]===key).map(p => p.name);
      return `<div class="legend">${seal(key)}<p><strong>${name(key)}</strong> · ${symbols(key)}<br>${towns.join(', ')}<em>${stories[key][1]}</em></p></div>`;
    }).join('');
  }
  function totals() {
    const a=score(state);
    return `<div class="tally"><span><b>${a.living} / ${goal.myths}</b>Living myths</span>
      <span><b>${state.unions} / ${goal.unions}</b>Unions</span><span><b>${state.turn} / ${goal.turns}</b>Rites</span></div>`;
  }
  function goals() {
    showPage('The Vesper Isles','Living myths', totals()+
      '<p class="lead">Keep at least six different myths alive by the ninth rite. Unite three pairs of tales by matching exactly one motif.</p>'+
      register()+'<button class="quiet" data-command="guide">How to play</button>');
  }
  function history() {
    let list='';
    for(let i=state.log.length-1;i>=0;i--) {
      const e=state.log[i], words=chronicle(e,i);
      if(i===state.log.length-1 || i%3===2) list+='<h3>'+ages[Math.floor(i/3)]+'</h3>';
      list+='<div class="entry"><div class="topic">Rite '+(i+1)+' · '+labels[e.kind]+'</div><p>'+words.founded+
          ' '+words.short+' <em>'+words.detail+'</em></p></div>';
    }
    showPage('Island records','Chronicle',
      '<p class="lead">'+tides[era(state)]+'</p>'+list+
      '<h3>Before the first rite</h3><p>Three islands kept a god apiece. Six others kept empty shrines, sweeping them every morning in case a story came ashore.</p>'+
      '<button class="quiet" data-command="goals">See living myths</button>');
  }
  function restart() {
    showPage('Start again','Restart the rites?',
      '<p class="lead">This will clear your chronicle and restore the three starting myths.</p>'+
      '<div class="choices"><button class="quiet" data-command="close">Keep playing</button><button class="primary" data-command="restart">Restart</button></div>');
  }
  function reset(newIsles=false) {
    state=create(newIsles?(state.seed+1)%24:state.seed);
    source=4;
    draft=[0,1];
    el.dialog.close();
    draw();
    window.scrollTo(0,0);
    announce('A new pantheon. '+el.news.textContent);
  }
  function ending() {
    const a=score(state);
    const united=state.unions>=goal.unions, diverse=a.living>=goal.myths;
    const title=a.win?'A living pantheon':united?'A smaller heaven':diverse?'Nine lonely bells':'The quiet years';
    const words=a.win?'The islands agree on one thing. No single story is large enough for the sea. Every spring the ferries carry nine kinds of incense.':
      united?'The priests have learned to listen to each other. In time their songs grow so alike that the children forget a few of the old names.':
      diverse?'Every island has its own story. The bells answer one another across the sea, each still keeping its own time.':
      'The boats come home. Somewhere under the wharf, a child scratches two new signs into a plank. The sea will hear another story yet.';
    const unions=state.log.filter(e => e.kind==='union');
    const branches=state.log.filter(e => e.kind==='branch');
    const memory=last(unions)||last(branches)||last(state.log);
    const story=state.shrines[memory.dest];
    const closing='At '+location(memory.dest)+', '+name(story)+' endures. '+stories[story][1];
    const advice=a.win?'Both goals met. The islanders will carry your tales into the next age.':
      'Next time, '+(!united?'send a myth that shares just one motif with a neighbor':'')+(!diverse&&!united?' and ':'')+
      (!diverse?'watch the forecast for rites that add a living myth':'')+'.';
    showPage('After nine rites',title,
      '<p class="lead">'+words+'</p>'+totals()+'<p class="epilogue">'+closing+'</p><p>'+advice+'</p>'+
      '<div class="choices"><button class="quiet" data-command="close">Visit shrines</button><button class="primary" data-command="new">New tales</button></div>'+
      '<button class="quiet" data-command="restart">Replay the same beginning</button>');
  }
  function pause() {
    const stopped=document.hidden || el.dialog.open;
    document.body.classList.toggle('away',stopped);
    if(stopped)el.voyages.pauseAnimations?.();
    else el.voyages.unpauseAnimations?.();
  }
  function init() {
    document.querySelectorAll('[data-icon]').forEach(node => {node.innerHTML=icon(node.dataset.icon);});
    Atlas.draw();
    places.forEach((p,n) => {
      const b=document.createElement('button');
      b.style.left=p.x/11+'%';
      b.style.top=p.y/7.7+'%';
      b.innerHTML='<span class="sigil"></span><span class="place">'+p.name+'</span>';
      b.addEventListener('click',() => setSource(n));
      b.addEventListener('pointerenter',e => {if(e.pointerType==='mouse')tooltip(n);});
      b.addEventListener('pointerleave',conceal);
      b.addEventListener('focus',() => {if(b.matches(':focus-visible'))tooltip(n);});
      b.addEventListener('blur',conceal);
      b.addEventListener('keydown',e => {
        const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3};
        if(!(e.key in offsets))return;
        e.preventDefault();
        const to=(n+offsets[e.key]+places.length)%places.length;
        setSource(to);
        el.sites.children[to].focus({preventScroll:true});
      });
      el.sites.append(b);
      el.target.add(new Option(p.name,String(n)));
    });
    motifs.forEach((m,n) => {
      const button=document.createElement('button');
      button.className='card';
      button.title=m+' · '+(n+1);
      button.setAttribute('aria-keyshortcuts',String(n+1));
      button.innerHTML=motif(n)+'<span>'+m+'</span><span class="check">'+icon('tick')+'</span>';
      button.addEventListener('click',() => toggle(n));
      el.choices.append(button);
    });
    el.target.addEventListener('change',() => setSource(Number(el.target.value)));
    $('#origin').addEventListener('click',e => {
      if(e.target===el.target || e.target.tagName==='LABEL')return;
      el.target.focus();
      try {el.target.showPicker?.();} catch {}
    });
    el.button.addEventListener('click',cast);
    $('#guide').addEventListener('click',guide);
    $('#restart').addEventListener('click',restart);
    el.goal.addEventListener('click',goals);
    el.history.addEventListener('click',history);
    el.dialog.addEventListener('close',pause);
    el.dialog.addEventListener('click',e => {
      const cmd=e.target.closest('[data-command]')?.dataset.command;
      if(cmd==='close')el.dialog.close();
      else if(cmd==='restart')reset();
      else if(cmd==='new')reset(true);
      else if(cmd==='goals')goals();
      else if(cmd==='guide')guide();
      else if(e.target===el.dialog) {
        const r=el.dialog.getBoundingClientRect();
        if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)el.dialog.close();
      }
    });
    document.addEventListener('keydown',e => {
      if(el.dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat || document.hidden)return;
      if(e.key==='Escape')conceal();
      if(e.target===el.target)return;
      const key=e.key.toLowerCase();
      if(/^[1-6]$/.test(key))toggle(Number(key)-1);
      else if(key==='s')el.target.focus();
      else if(key==='i')cast();
      else if(key==='c')history();
      else if(key==='?')guide();
      else return;
      e.preventDefault();
    });
    document.addEventListener('visibilitychange',pause);
    window.addEventListener('resize',conceal);
    reduced.addEventListener?.('change',() => drawRoutes());
    draw();
  }
  init();
})();

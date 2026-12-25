(() => {
  'use strict';
  const rooms = [
    {name:'Moonlit Lobby', marks:['key','moon'], note:'Every night, the bell rings once for a door that is still being drawn.'},
    {name:'Tidal Stacks', marks:['moon','tide'], note:'A little salt comes off on your fingers when you turn the sea atlases.'},
    {name:'Glass Orchard', marks:['tide','leaf'], note:'The fruit ripens from the inside out. At midnight it begins to glow.'},
    {name:'Horologist’s Attic', marks:['leaf','key'], note:'Every hour the hotel has misplaced hangs here on a thread.'},
    {name:'Starling Post', marks:['key','tide'], note:'Unsent letters flock to the roof to practice their takeoffs.'},
    {name:'Dream Observatory', marks:['moon','leaf'], note:'The brass telescope peers into the dreams of sleeping stars.'}
  ];
  const guests = [
    {
      name:'Pip', title:'The lamplighter moth', open:[0,1], stops:[1,2],
      lines:['“My lantern’s gone out. Could we dip it in the <em>Tidal Stacks</em>?”',
        '“A drop of moonwater! Now the oranges in the <em>Glass Orchard</em> will catch its light.”'],
      dilemma:'The lantern blooms into a hundred tiny lights. Pip has only one pocket. Where should they go?',
      choices:[
        ['Light the orchard','Keeper of the grove','Pip hangs a light on every branch. Through the coldest months, guests come to read beneath the fruit.','An orange glows in the orchard.'],
        ['Fill his pocket','The little night porter','Pip carries the lights from room to room, slipping one under the door of anyone afraid of the dark.','A night-light waits beneath each door.']
      ]
    },
    {
      name:'Drizzle', title:'The little raincloud', open:[2,4], stops:[3,1],
      lines:['“I’ve been raining for a year. I’d like one still minute from the <em>Horologist’s Attic</em>.”',
        '“It fits under my umbrella. Take me to the <em>Tidal Stacks</em> before it melts.”'],
      dilemma:'Drizzle holds a minute without a single drop of rain. There is room beneath the umbrella for someone else.',
      choices:[
        ['Keep it dry','A holiday from rain','Drizzle stretches the minute into a hammock and sleeps through a storm for the first time.','A hammock sways between the shelves.'],
        ['Share the minute','A pause at sea','A minute of calm floats out between the stacks. In every shipwreck story, a sailor finds time to breathe.','A calm minute floats on the tide.']
      ]
    },
    {
      name:'Postscript', title:'The letter bird', open:[4,0], stops:[5,4],
      lines:['“I’m addressed to a sleeping star. Please take me to the <em>Dream Observatory</em>.”',
        '“The star wrote back on my other side! Hurry, we must return to the <em>Starling Post</em>.”'],
      dilemma:'A reply shines through the envelope. It says, “I am awake now. Where shall we meet?”',
      choices:[
        ['Deliver the reply','An address at last','Postscript pecks a new address into the wax. Each night two lights blink hello across the city.','Two lamps blink across the rooftops.'],
        ['Fold a second bird','A wing for each word','You fold the reply into a tiny paper swallow. The two birds spend the night chasing the same comma.','A paper swallow circles the tower.']
      ]
    },
    {
      name:'Tempo', title:'The watchmaker snail', open:[3,2], stops:[1,5,0],
      lines:['“Dawn fell out of my watch. I heard a tick in the <em>Tidal Stacks</em>.”',
        '“There’s the tick. Its tock must be up in the <em>Dream Observatory</em>.”',
        '“The hands are moving again. Let’s bring morning down to the <em>Moonlit Lobby</em>.”'],
      dilemma:'The clock strikes almost six. A thin seam of daylight waits between the covers. How will the night end?',
      choices:[
        ['Ring for sunrise','The morning bell','Tempo climbs the desk bell and taps it with a silver hand. For one long note, every window faces east.','Sunlight reaches the front desk.'],
        ['Save a little night','The borrowed hour','Tempo tucks one last hour inside the binding. Whenever a reader opens the book, the moon slips out.','One quiet hour stays in the book.']
      ]
    }
  ];
  const $ = id => document.getElementById(id);
  const icon = key => `<svg class="icon" aria-hidden="true"><use href="#${key}"/></svg>`;
  const label = mark => mark[0].toUpperCase()+mark.slice(1);
  const num = n => String(n+1).padStart(2,'0');
  const sideName = i => i ? 'right' : 'left';
  const sequence = ['key','tide','moon','leaf'];
  const SAVE = 'afterHours.roomsByThePage.1';
  const dialog = $('dialog');
  const pages = [$('p0'),$('p1')];
  let serial = 0, busy = false, hinting = false, muted = true, notice = '', stored = true, keyboard = false;
  let marks = [null,null];
  const cue = (name,val) => window.PaperSound?.cue(name,val);
  const visitor = n => window.PaperVisitor(n,'guest'+(++serial));
  const artwork = n => (n<3 ? window.HotelPaper : window.LibraryPaper)(n,'room'+(++serial))+keepsake(n);
  const fresh = (fates=[]) => ({g:fates.length, fates, sides:guests[fates.length].open.slice(), here:0, stage:0, path:[], phase:'play'});
  let s = fresh();
  function save() {
    try { localStorage.setItem(SAVE,JSON.stringify(s)); stored=true; } catch { stored=false; }
  }
  const guest = () => guests[s.g];
  const current = () => s.sides[s.here];
  const other = () => s.sides[1-s.here];
  const goal = () => guest().stops[s.stage];
  const canTurn = () => s.phase==='play' || s.phase==='end';
  const shared = (a,b) => rooms[a].marks.find(m=>rooms[b].marks.includes(m));
  function permitted(g,stage,used,m) {
    if(g===1 && stage>0 && m==='tide') return false;
    if(g===2 && used.includes(m)) return false;
    return g!==3 || m===sequence[used.length%4];
  }
  function allowed(m) {
    return permitted(s.g,s.stage,s.path.map(x=>x.mark),m);
  }
  function advance(to,mark) {
    s.path.push({sides:[...s.sides],here:s.here,stage:s.stage,mark});
    s.here=1-s.here;
    if(to===goal()) s.stage++;
    if(s.stage===guest().stops.length) s.phase='decide';
  }
  // Recover the itinerary by replaying valid crossings, so a partially written save
  // cannot leave a guest on a room that has no exit or inject text into the book.
  function restore() {
    try {
      const t=JSON.parse(localStorage.getItem(SAVE));
      if(!t) return;
      if(!Number.isInteger(t.g) || !guests[t.g] || !Array.isArray(t.fates) ||
        !t.fates.every(x=>x===0||x===1) || !Array.isArray(t.path)) throw Error();
      const resolved = ['receipt','end'].includes(t.phase);
      if(t.fates.length!==t.g+Number(resolved)) throw Error();
      s=fresh(t.fates.slice(0,t.g));
      const validPage = n=>Number.isInteger(n) && rooms[n] && n!==current();
      for(const row of t.path) {
        const to=row.sides[1-s.here];
        if(s.phase!=='play' || !validPage(to) || !sequence.includes(row.mark) || shared(current(),to)!==row.mark || !allowed(row.mark)) throw Error();
        s.sides[1-s.here]=to;
        advance(to,row.mark);
      }
      const loose=t.sides[1-s.here];
      if(!validPage(loose)) throw Error();
      s.sides[1-s.here]=loose;
      if(resolved) {
        if(s.phase!=='decide' || (t.phase==='end' && t.g!==3)) throw Error();
        s.fates=t.fates;
        s.phase=t.phase;
      }
    } catch {s=fresh(); stored=false;}
  }
  // Search all six leaves. The letter's spent creases and the watch hand are part
  // of a position, so a hint looks past the guest's first destination.
  function route() {
    const queue=[{room:current(),stage:s.stage,used:s.path.map(p=>p.mark),first:null}];
    const seen=new Set(), order=rooms.map((_,n)=>n).sort((a,b)=>Number(b===other())-Number(a===other()));
    while(queue.length) {
      const v=queue.shift();
      if(v.stage===guest().stops.length) return v.first;
      const key=[v.room,v.stage,s.g===2?[...v.used].sort().join(''):s.g===3?v.used.length%4:0].join('/');
      if(seen.has(key)) continue;
      seen.add(key);
      for(const to of order) {
        if(v.room===to) continue;
        const mark=shared(v.room,to);
        if(!mark || !permitted(s.g,v.stage,v.used,mark)) continue;
        queue.push({room:to,stage:v.stage+Number(to===guest().stops[v.stage]),used:[...v.used,mark],first:v.first||{to,mark}});
      }
    }
    return null;
  }

  // The earlier guests leave their little paper alterations in later chapters.
  function keepsake(n) {
    const [light,rain,letter,time]=s.fates;
    const glint=(x,y,r)=>`<g transform="translate(${x} ${y})"><g class="glint">
      <circle r="${r}" fill="#ffda79" opacity=".23"/>
      <path d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9" fill="#ffffcd"/>
    </g></g>`;
    const lamp=(x,y)=>`<g transform="translate(${x} ${y})">
        <circle r="25" fill="#ffc859" opacity=".22"/>
        <path d="M0 -38V-16M-8 -10Q0 -24 8 -10" fill="none" stroke="#674229" stroke-width="2"/>
        <path d="M-11 -7L0 -16L11 -7L8 10H-8Z" fill="#fee78c" stroke="#542f21" stroke-width="2"/>
        <path d="M-11 -7L0 -16L11 -7ZM-8 9H8V13H-8Z" fill="#ac412f" stroke="#563421" stroke-width="1.5"/>
        ${glint(0,0,9)}</g>`;
    let art='';
    if(n===2 && light===0) art=[[67,111],[120,130],[78,155],[370,97],[331,105],[360,140]].map(([x,y])=>glint(x,y,23)).join('');
    if(n===0 && light===1) art=lamp(152,175)+lamp(286,174);
    if(n===1 && rain===0) art=`<path d="M35 185Q87 285 148 196Q94 248 35 185Z" fill="#d95238" stroke="#422b34" stroke-width="2"/>
        <path d="M37 188Q79 239 146 198M42 194L54 191M134 201L146 199" fill="none" stroke="#ffe59e" stroke-width="2.5"/>
        <path d="M77 211C54 189 98 184 102 209L99 214Z" fill="#95ddd0" stroke="#1b4255" stroke-width="2"/>
        <path d="M68 183H75L68 190H75M79 170H91L79 181H91" fill="none" stroke="#fff1bc" stroke-width="2"/>`;
    if(n===1 && rain===1) art=`<g fill="none" stroke="#ffe297" stroke-width="2"><ellipse cx="350" cy="264" rx="45" ry="5"/><ellipse cx="350" cy="264" rx="60" ry="9"/></g>`+glint(312,253,13)+glint(387,244,11);
    if(n===4 && letter===0) art=lamp(115,134)+lamp(325,134);
    if(n===4 && letter===1) art=`<g transform="translate(331 54) rotate(-12)" stroke="#643e32" stroke-linejoin="round" stroke-width="1.8">
      <path fill="#fff0bd" d="M-54 -8L-11 0L-34 -40L9 -12L36 -19L47 -10L31 -9L3 13L-20 8L-51 17L-34 2Z"/>
      <path d="M-10 0L23 -35L5 4L-50 16Z" fill="#e1af65"/><circle cx="34" cy="-14" r="1.5" fill="#202c46"/></g>`+glint(297,71,12);
    if(n===0 && time===0) art+='<circle cx="220" cy="110" r="56" fill="#ffb854" opacity=".46"/>'+glint(223,109,38);
    if(n===0 && time===1) art+=glint(163,88,17)+glint(280,125,18)+glint(234,69,12);
    return art?'<svg class="keepsake" aria-hidden="true" viewBox="0 0 440 330">'+art+'</svg>':'';
  }
  function roomNote(n) {
    const roomsKept=[s.fates[0]===0?2:0,1,4,0];
    return s.fates.map((f,i)=>roomsKept[i]===n?guests[i].choices[f][3]:'').filter(Boolean).join(' ') || rooms[n].note;
  }
  function pageHTML(i) {
    const n=s.sides[i], r=rooms[n], pinned=i===s.here;
    return `<div class="folio">${icon(pinned?'star':'book')} ${pinned?'Guest here':'Turn page'} ${icon(pinned?'star':'book')}</div>
      ${pinned?'':`<div class="turn-controls"><button data-do="prev" title="Previous room (←)" aria-label="Previous room">${icon('prev')}</button>
      <button data-do="next" title="Next room (→)" aria-label="Next room">${icon('next')}</button></div>`}
      <h2 class="room-title"><button data-do="index" title="Open the room index">${r.name}</button></h2>
      <div class="art" aria-hidden="true">${artwork(n)}</div>
      <div class="folds">${s.phase==='end'?`<p class="room-note">${roomNote(n)}</p>`:r.marks.map(m=>`<button class="fold" data-do="fold" data-mark="${m}" data-side="${i}" aria-label="Fold ${label(m)} on the ${sideName(i)} page" aria-pressed="false">${icon(m)}<span>${label(m)}</span></button>`).join('')}</div>
      <span class="number" aria-hidden="true">${num(n)}</span>`;
  }
  function rule() {
    if(s.g===1 && s.stage) return 'Keep the minute dry. <strong>No Tide folds.</strong>';
    if(s.g===2) {
      const left = sequence.filter(m=>allowed(m)).map(label);
      return 'Use each fold once. '+(left.length?'Left to use · <strong>'+left.join(' · ')+'</strong>':'No unused folds.');
    }
    if(s.g===3) return `Follow the watch · <strong>${label(sequence[s.path.length%4])} now</strong>, ${label(sequence[(s.path.length+1)%4])} next.`;
    return '';
  }
  function guidance() {
    const free=sideName(1-s.here), match=shared(current(),other()), one=marks.find(Boolean);
    if(marks[0] && marks[1]) return guest().name+' is crossing to the '+rooms[other()].name+'…';
    const plan=route();
    if(!plan) return 'No way through from here. <button data-do="undo">Undo the last crossing</button> to try a different room.';
    if(notice) return notice;
    if(hinting) {
      if(other()!==plan.to) return `Turn the ${free} page to <button data-do="jump" data-n="${plan.to}">${rooms[plan.to].name}</button>. Match the two ${label(plan.mark)} tabs.`;
      return `Fold <strong>${label(plan.mark)}</strong> on ${one===plan.mark?'the '+sideName(marks[0]?1:0)+' page':'both pages'} to cross.`;
    }
    if(one) {
      const opposite=marks[0]?1:0;
      if(rooms[s.sides[opposite]].marks.includes(one)) return `Now fold <strong>${label(one)}</strong> on the ${sideName(opposite)} page.`;
      return `No second ${label(one)} here. Turn the ${free} page or try a different tab.`;
    }
    if(s.g===0 && other()===goal() && match) return `Fold the <strong>${label(match)} tab on each page</strong> to make a bridge.`;
    if(s.g===3 && goal()===0 && allowed('key')) return 'One last <strong>Key</strong> fold to the Moonlit Lobby.';
    if(rule()) return rule();
    if(!match) return `No matching tabs. Turn the ${free} page to find a connecting room.`;
    if(other()===goal()) return 'Fold the matching tabs on both pages to cross.';
    return `Turn the <strong>${free} page</strong> with its arrows, then fold matching tabs.`;
  }
  function refresh() {
    const playing=s.phase==='play';
    const suggested=playing && hinting ? route() : null;
    const start=playing && s.g===0 && !s.path.length && other()===1;
    document.querySelectorAll('.spread .fold').forEach(button=>{
      const {mark,side}=button.dataset, selected=marks[side]===mark;
      const spent=!allowed(mark);
      button.setAttribute('aria-pressed',String(selected));
      button.setAttribute('aria-disabled',String(spent || !playing));
      button.classList.toggle('spent',spent);
      button.classList.toggle('shine',!selected && ((start && mark==='moon' && !notice) ||
        (suggested && suggested.to===other() && suggested.mark===mark)));
    });
    document.querySelectorAll('.half').forEach((el,i)=>el.classList.toggle('out',!!marks[i]));
    $('knot').innerHTML=icon(marks[0]||marks[1]||'star');
    $('undo').disabled=!playing || !s.path.length;
    $('hint').disabled=!playing;
    $('hint').setAttribute('aria-pressed',String(hinting));
    $('count').textContent=s.fates.length+' / 4';
    $('ledger').setAttribute('aria-label','Open register, '+s.fates.length+' of 4 guests settled');
    $('brief').innerHTML=`<h2>${guest().name} <span> · ${guest().title}</span></h2>`+
      (playing ? `<p>${guest().lines[s.stage]}</p><div class="tip${notice?' warn':''}">${guidance()}</div>` :
      `<p>${s.phase==='end'?'Turn the pages to see what the guests left behind.':'The last crease settles into place.'}</p><div class="tip"><button data-do="resume">${s.phase==='end'?'Read the final page':'Finish this guest’s story'} →</button></div>`);
  }
  function render() {
    document.body.classList.toggle('daybreak',s.fates[3]===0);
    document.body.classList.toggle('closed',s.phase==='end');
    pages.forEach((p,i)=>{p.innerHTML=pageHTML(i);});
    $('traveler').innerHTML=visitor(s.g);
    $('traveler').dataset.side=s.here;
    $('portrait').innerHTML=visitor(s.g);
    refresh();
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const delay = t=>new Promise(resolve=>setTimeout(resolve,still.matches?0:t));
  function animate(el,frames,duration,easing='ease-in-out') {
    if(!still.matches && el.animate) return el.animate(frames,{duration,easing,fill:'both'});
  }
  function foldDown(el) {
    return animate(el,[{transform:'perspective(650px) rotateX(0)'},{transform:'perspective(650px) rotateX(88deg)'}],180);
  }
  function popUp(el) {
    const opening=animate(el,[{transform:'perspective(650px) rotateX(87deg)'},{transform:'perspective(650px) rotateX(-6deg)',offset:.75},{transform:'none'}],390);
    if(opening) opening.onfinish=()=>opening.cancel();
  }
  function clearFolds() { marks=[null,null]; notice=''; }
  function nextRoom(direction) {
    let n=other();
    do { n=(n+direction+rooms.length)%rooms.length; } while(n===current());
    return n;
  }
  async function turn(to,dir=1) {
    if(busy || !canTurn() || !rooms[to] || s.sides.includes(to)) return;
    busy=true;
    stopGesture();
    const i=1-s.here, page=pages[i], turner=$('turner');
    const active=page.contains(document.activeElement) && document.activeElement.dataset.do;
    marks[i]=null;
    notice='';
    cue('turn',dir);
    const old=foldDown(page.querySelector('.art'));
    await delay(145);
    old?.cancel();
    // Move the old leaf instead of copying it. The two illustrations can have
    // gradient references, which must stay unique during the overlap.
    const leaf=document.createElement('div');
    leaf.className='page '+sideName(i);
    leaf.inert=true;
    while(page.firstChild) leaf.appendChild(page.firstChild);
    leaf.querySelector('.art').style.transform='scaleY(.04)';
    turner.replaceChildren(leaf);
    turner.hidden=false;
    s.sides[i]=to;
    page.innerHTML=pageHTML(i);
    page.querySelector('.art').style.visibility='hidden';
    save();
    const sign=i?-1:1;
    animate(leaf,[{transform:'rotateY(0)'},{transform:`rotateY(${sign*53}deg) skewY(${sign*3}deg)`,offset:.55},
      {transform:`rotateY(${sign*95}deg)`}],320);
    await delay(200);
    page.querySelector('.art').style.visibility='';
    popUp(page.querySelector('.art'));
    await delay(130);
    turner.hidden=true; turner.replaceChildren();
    busy=false;
    refresh();
    $('announcement').textContent=`${rooms[to].name}, ${rooms[to].marks.map(label).join(' and ')}.`;
    if(active) page.querySelector('[data-do="'+active+'"]')?.focus({preventScroll:true});
  }
  async function cross(mark) {
    busy=true;
    stopGesture();
    const from=s.here, to=other(), found=to===goal();
    await delay(330);
    cue('walk',s.g);
    const x=from?68.5:18.5, sign=from?-1:1;
    const walk=animate($('traveler'),Array.from({length:13},(_,k)=>({
      left:(x+sign*50*k/12)+'%',
      transform:`translateY(${-Math.sin(k/12*Math.PI)*9-(k%2)*5}%) rotate(${k===0||k===12?0:(k%2?4:-4)*sign}deg) scale(var(--guest-size,1))`
    })),880,'linear');
    await delay(885);
    advance(to,mark);
    walk?.cancel();
    clearFolds(); hinting=false;
    save(); render();
    if(found) cue('find',to);
    $('announcement').textContent=guest().name+' reached the '+rooms[to].name+'.';
    busy=false;
    if(s.phase==='decide') showStory();
    else if(document.activeElement===document.body && keyboard) focusPage();
  }
  function fold(i,m) {
    if(busy || s.phase!=='play') return;
    notice='';
    if(!allowed(m)) {
      notice=s.g===2?'That crease is already used. Try a fresh fold or undo a crossing.':rule();
      refresh(); return;
    }
    cue('fold',i);
    if(marks[i]===m) marks[i]=null;
    else {
      marks[i]=m;
      if(marks[1-i] && marks[1-i]!==m) {
        marks[1-i]=null;
        notice=`Those tabs differ. Find another <strong>${label(m)}</strong> or change the page.`;
      }
    }
    refresh();
    if(marks[0] && marks[0]===marks[1]) cross(m);
  }
  function undo() {
    if(!s.path.length || s.phase!=='play') return;
    const old=s.path.pop();
    s.sides=old.sides; s.stage=old.stage; s.here=old.here;
    clearFolds(); hinting=false;
    cue('turn',-1); save(); render();
    $('announcement').textContent='Crossing undone.';
  }
  const action = (name,title,extra='')=>`<button class="call" data-do="${name}" ${extra}>${title}</button>`;
  function sheet(title,eyebrow,html,close=true) {
    stopGesture();
    $('sheet').innerHTML=`${close?`<button class="dismiss" data-do="close" aria-label="Close">${icon('close')}</button>`:''}
      <small>${eyebrow}</small><h2 id="modal-title">${title}</h2>${html}`;
    if(!dialog.open) dialog.showModal();
    else {dialog.scrollTop=0; dialog.querySelector('button')?.focus({preventScroll:true});}
  }
  function showStory() {
    const g=guest(), pick=g.choices[s.fates[s.g]];
    const large=`<div class="visitor-large">${visitor(s.g)}</div>`;
    if(s.phase==='decide') {
      sheet(g.name+'’s ending','Guest '+num(s.g)+' · '+rooms[current()].name,
        large+`<p>${g.dilemma}</p><div class="choices">${g.choices.map((c,i)=>action('seal',c[0],'data-n="'+i+'"')).join('')}</div>`,false);
    } else if(s.phase==='receipt') {
      sheet(pick[1],'Signed into the register · '+num(s.g),large+`<p>${pick[2]}</p>`+
        action('continue',s.g===3?'Turn the final page':'Meet the next guest '+icon('next')),false);
    } else if(s.phase==='end') {
      sheet(s.fates[3]?'One more hour':'Daybreak','The last page · Four guests settled',
        `<div class="lineup">${guests.map((_,n)=>'<div class="mini">'+visitor(n)+'</div>').join('')}</div>
        <p>${s.fates.map((f,i)=>guests[i].choices[f][3]).join(' ')}</p>
        <p class="afterword">Somewhere in the infinite stacks, a book closes with the soft click of a hotel door.</p>
        <div class="choices">${action('ledger','Read the register')}${action('restart','Play again')}</div>`);
    }
  }
  function finish(n) {
    if(s.phase!=='decide') return;
    s.fates.push(n); s.phase='receipt';
    save(); cue('stamp',s.g); render(); showStory();
  }
  function begin(next) {
    dialog.close();
    s=next;
    clearFolds(); hinting=false;
    save(); render(); cue('bell',s.g);
    document.querySelectorAll('.art').forEach(popUp);
    if(keyboard) focusPage();
  }
  function ledger(index=false) {
    let html=`<div class="stepper">${action('ledger','Guests',index?'':'aria-pressed="true"')}${action('index','Rooms',index?'aria-pressed="true"':'')}</div>`;
    if(index) {
      html+='<div class="index">'+rooms.map((r,n)=>{
        const jump=canTurn() && !s.sides.includes(n);
        return `<button data-do="jump" data-n="${n}" ${jump?'':'disabled'}><span class="index-no">${num(n)}</span>
          <span>${r.name} <i>${n===current()?'Guest here':n===other()?'Open':n===goal()?'Destination':''}</i></span>
          <span class="tags">${r.marks.map(m=>`<span data-mark="${m}" aria-label="${label(m)}" title="${label(m)}">${icon(m)}</span>`).join('')}</span></button>`;
      }).join('')+'</div><p class="footnote">'+roomNote(other())+'</p>';
    } else {
      html+='<div class="entries">'+guests.map((g,n)=>{
        const pick=g.choices[s.fates[n]];
        return `<div class="entry"><div class="mini">${visitor(n)}</div><div><h3>${g.name} · ${pick?pick[1]:g.title}</h3>
          <p>${pick?pick[2]:s.g===n?'In the '+rooms[current()].name+' · '+s.stage+' of '+g.stops.length+' stops':'Waiting for the bell'}</p></div></div>`;
      }).join('')+'</div>';
    }
    html+=`<div class="choices">${action('close','Back to the book')}${action('restart','New night')}</div>`;
    sheet('Night register',stored?'Progress saved on this device':'Progress available this session',html);
  }
  function help() {
    sheet('How to play','The night desk',`<div class="guide">
      <p><b>Turn the loose page.</b> A guest holds one page open. Use the arrows on the other page, swipe it, or select a room from the register.</p>
      <p><b>Fold a bridge.</b> Tap matching tabs at the foot of both pages, or drag one onto its twin. The guest walks across. Their new room stays open.</p>
      <p><b>Find a way through.</b> If the destination has no matching tab, cross to another room first. Watch for your guest’s special rule. Undo and hints are free.</p>
      <p><b>Give each guest an ending.</b> Pick one of two fates. Each guest leaves a keepsake in the book.</p></div>
      <p class="footnote">← → turn · 1 / 2 left tabs · 3 / 4 right tabs · H hint · Z undo · R register · M sound · ? help</p>${action('close','Back to the book')}`);
  }
  function focusPage() {
    pages[1-s.here].querySelector('[data-do="next"]')?.focus({preventScroll:true});
  }
  function audio() {
    const on=muted;
    if(!window.PaperSound?.enable(on)) {
      $('announcement').textContent='Sound is unavailable in this browser.';
      return;
    }
    muted=!on;
    const b=$('sound-toggle');
    b.innerHTML=icon(on?'sound':'quiet');
    b.setAttribute('aria-pressed',String(on));
    b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on');
    b.title=b.getAttribute('aria-label')+' (M)';
    if(on) cue('bell',s.g);
  }
  function dispatch(type,n,m) {
    if(type==='audio') return audio();
    if(busy) return;
    switch(type) {
      case 'close': dialog.close(); break;
      case 'help': help(); break;
      case 'ledger': ledger(); break;
      case 'index': ledger(true); break;
      case 'prev': turn(nextRoom(-1),-1); break;
      case 'next': turn(nextRoom(1)); break;
      case 'jump':
        if(dialog.open) dialog.close();
        turn(n,n<other()?-1:1); break;
      case 'fold': fold(n,m); break;
      case 'undo': undo(); break;
      case 'hint':
        if(s.phase!=='play') break;
        hinting=!hinting; clearFolds();
        if(hinting) cue('hint');
        refresh(); break;
      case 'resume': showStory(); break;
      case 'seal': finish(n); break;
      case 'continue':
        if(s.phase!=='receipt') break;
        if(s.g===3) {
          s.phase='end'; save(); cue('end'); render(); showStory();
        } else begin(fresh(s.fates.slice()));
        break;
      case 'restart':
        sheet('Open a fresh book?','Another night',
          `<p>This clears your four guest entries and starts again with Pip.</p><div class="choices">${action('close','Keep this night')}${action('reset','Start over')}</div>`);
        break;
      case 'reset': begin(fresh()); break;
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-do]');
    if(b && !b.disabled) dispatch(b.dataset.do,Number(b.dataset.n??b.dataset.side),b.dataset.mark);
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    keyboard=true;
    const key=e.key.toLowerCase();
    if(key==='m') {audio(); return;}
    if(dialog.open) return;
    const shortcut={arrowleft:'prev',arrowright:'next',h:'hint',z:'undo',r:'ledger','?':'help'}[key];
    if(shortcut) {e.preventDefault(); dispatch(shortcut); return;}
    if(/^[1-4]$/.test(key)) {
      e.preventDefault();
      const k=Number(key)-1,i=Math.floor(k/2);
      fold(i,rooms[s.sides[i]].marks[k%2]);
    }
    if(key==='escape' && !busy) {clearFolds(); hinting=false; refresh();}
  });
  let gesture, dragged;
  const thread=$('thread');
  function stopGesture() {
    if(!gesture) return;
    gesture.page?.removeAttribute('style');
    gesture.source?.classList.remove('pulling');
    gesture.target?.classList.remove('receiving');
    thread.setAttribute('hidden','');
    gesture=null;
  }
  function otherTab(e) {
    const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.fold');
    if(b && b.dataset.side!==gesture.source.dataset.side) return b;
  }
  function pullRibbon(e) {
    const g=gesture;
    if(!g.pulling) {
      g.pulling=true;
      g.source.classList.add('pulling');
      thread.removeAttribute('hidden');
      const start=g.source.getBoundingClientRect();
      g.sx=start.x+start.width/2; g.sy=start.y+start.height/2;
    }
    const bounds=thread.getBoundingClientRect(), x=g.sx-bounds.x, y=g.sy-bounds.y;
    const dx=e.clientX-bounds.x, dy=e.clientY-bounds.y;
    const arch=Math.min(bounds.height*.18,Math.abs(dx-x)*.3);
    const curve='M'+x+' '+y+' Q'+(x+dx)/2+' '+(Math.min(y,dy)-arch)+' '+dx+' '+dy;
    for(const path of thread.querySelectorAll('path')) path.setAttribute('d',curve);
    const tip=thread.querySelector('circle');
    tip.setAttribute('cx',dx); tip.setAttribute('cy',dy);
    g.target?.classList.remove('receiving');
    g.target=otherTab(e);
    if(g.target && g.target.dataset.mark===g.source.dataset.mark) g.target.classList.add('receiving');
  }
  function releaseRibbon(e) {
    const source=gesture.source, target=otherTab(e), m=source.dataset.mark, i=Number(source.dataset.side);
    stopGesture();
    // Pointer capture sends a synthetic click to the source after a drag.
    dragged=source;
    clearFolds();
    marks[i]=m;
    if(target && m===target.dataset.mark) {
      fold(1-i,m);
    } else {
      if(target) notice='Those tabs differ. Drag between two '+label(m)+' tabs or try another room.';
      refresh();
    }
  }
  document.addEventListener('click',e=>{
    if(e.detail && dragged && dragged.contains(e.target)) {
      dragged=null;
      e.stopImmediatePropagation();
    }
  },true);
  document.addEventListener('pointerdown',()=>{keyboard=false;},true);
  $('spread').addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || busy || !canTurn()) return;
    dragged=null;
    const page=pages[1-s.here], source=e.target.closest('.fold');
    const start={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(source && allowed(source.dataset.mark)) {
      gesture={...start,source};
      source.setPointerCapture(e.pointerId);
    } else if(page.contains(e.target) && !e.target.closest('button')) {
      gesture={...start,page};
      page.setPointerCapture(e.pointerId);
    }
  });
  $('spread').addEventListener('pointermove',e=>{
    const g=gesture;
    if(!g || g.id!==e.pointerId) return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(g.source) {
      if(g.pulling || Math.hypot(dx,dy)>9) pullRibbon(e);
    } else if(!still.matches && Math.abs(dx)>Math.abs(dy)) {
      const bend=Math.min(1,Math.abs(dx)/g.page.offsetWidth);
      g.page.style.transform='rotateY('+(s.here?1:-1)*bend*33+'deg)';
      g.page.style.setProperty('--tilt',bend*65+'deg');
      g.page.style.boxShadow='0 8px '+(bend*28+6)+'px #40240e66';
    }
  });
  $('spread').addEventListener('pointerup',e=>{
    if(!gesture || gesture.id!==e.pointerId) return;
    if(gesture.source) {
      if(gesture.pulling) releaseRibbon(e);
      else stopGesture();
      return;
    }
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    stopGesture();
    if(Math.abs(dx)>28 && Math.abs(dx)>Math.abs(dy)*1.3) dispatch(dx<0?'next':'prev');
  });
  $('spread').addEventListener('pointercancel',stopGesture);
  $('spread').addEventListener('lostpointercapture',stopGesture);
  window.addEventListener('blur',stopGesture);
  function sky() {
    let seed=2951;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    let shapes='';
    for(let i=0;i<156;i++) {
      const x=Math.round(random()*1600),y=Math.round(random()*1000),r=.5+random()*1.45;
      shapes+=i%9?`<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" opacity="${(.16+random()*.52).toFixed(2)}"/>`:
        `<path transform="translate(${x} ${y}) scale(${(r*.7).toFixed(2)})" d="M0-8Q1 0 6 0Q0 1 0 8Q-1 0-6 0Q0-1 0-8" opacity=".8"/>`;
    }
    $('sky').innerHTML=`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" fill="#e1c281">
      <g fill="none" stroke="#dac285" opacity=".15"><ellipse cx="800" cy="500" rx="770" ry="426" transform="rotate(-17 800 500)"/>
      <ellipse cx="800" cy="500" rx="775" ry="431" transform="rotate(-17 800 500)" stroke-dasharray="2 7"/>
      <ellipse cx="800" cy="500" rx="835" ry="443" transform="rotate(19 800 500)"/></g>${shapes}</svg>`;
  }
  sky(); restore(); render();
  if(s.phase!=='play') showStory();
})();

(() => {
  'use strict';
  const {books,pairs,secrets,endings} = window.LORE;
  const {icon,points,flourish} = window.ATLAS;
  const art = window.ENGRAVING;
  const names = ['Atrium','Observatory','Conservatory','Tide Archive','Belfry','Scriptorium','Aviary','Orrery','Bindery'];
  const roman = ['I','II','III','IV','V','VI','VII','VIII','IX'];
  const $ = id => document.getElementById(id);
  const el = (action,label,cls='',n='') => `<button type="button" class="${cls}" data-action="${action}" data-n="${n}">${label}</button>`;
  const paras = str => str.split(/\n+/).map(s => `<p>${s}</p>`).join('');
  const key = 'infinite-library.coast.v1';
  const bookPair = id => pairs.findIndex(p => p.a === id || p.b === id);
  const partner = id => {
    const {a,b} = pairs[bookPair(id)];
    return a === id ? b : a;
  };
  function fresh(previous,shuffle=false) {
    const slots = [0,6,3,5,1,2,4,7];
    if (shuffle) {
      for (let i=7;i>1;i--) {
        const j = 1+Math.floor(Math.random()*i);
        [slots[i],slots[j]]=[slots[j],slots[i]];
      }
    }
    return {slots, here:0, opened:[], bound:[], solved:[], finds:[], indexGates:[], steps:0, turns:0, ending:null,
      edition:previous ? previous.edition+1 : 1, best:previous?.best ?? null,
      endings:previous?.endings || [], shuffled:shuffle};
  }
  const inRange = (v,limit) => Number.isInteger(v) && v>=0 && v<limit;
  function parseSave(text) {
    try {
      const v = JSON.parse(text);
      if (v && v.indexGates===undefined) v.indexGates=[];
      const valid = (a,size) => Array.isArray(a) && new Set(a).size===a.length && a.every(i=>inRange(i,size));
      if (v && valid(v.slots,8) && v.slots.length===8 && inRange(v.here,8) &&
          valid(v.opened,8) && valid(v.bound,4) && valid(v.solved,8) && valid(v.finds,4) && valid(v.indexGates,4) &&
          valid(v.endings,3) && (v.ending===null || inRange(v.ending,3)) &&
          [v.steps,v.turns,v.edition,v.best??0].every(n=>Number.isSafeInteger(n)&&n>=0) &&
          typeof v.shuffled==='boolean' && v.solved.every(i=>v.opened.includes(i)) &&
          v.finds.every((n,i)=>n===i) && v.finds.length<=v.solved.length/2 &&
          (v.ending===null || (v.bound.length===4 && v.endings.includes(v.ending))) &&
          v.bound.every(i=>v.opened.includes(pairs[i].a)&&v.opened.includes(pairs[i].b))) {
        return Object.fromEntries(Object.keys(fresh()).map(k=>[k,v[k]]));
      }
    } catch { /* Invalid bookmarks leave the current game untouched. */ }
    return null;
  }
  function load() {
    try {
      return parseSave(localStorage.getItem(key)) || fresh();
    } catch { /* Some browsers disable storage for local documents. */ }
    return fresh();
  }
  let state=load(), saved=true, reading=false, selection=null, flashTimer, context, sound=false;
  const dialog=$('dialog'), page=$('page');
  const has = (field,i) => state[field].includes(i);
  const done = () => state.bound.length===pairs.length;
  const spare = () => state.opened.filter(i=>!has('bound',bookPair(i)));
  const ready = () => spare().some(i=>has('opened',partner(i)));
  const quietMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rooms = [];
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); saved=true; }
    catch { saved=false; }
  }
  function announce(s) { $('announce').textContent=s; }
  function toast(s) {
    clearTimeout(flashTimer);
    $('notice').textContent=s;
    $('notice').classList.add('visible');
    flashTimer=setTimeout(()=>$('notice').classList.remove('visible'),2700);
  }
  function play(notes,space=.09) {
    if (!sound || !context) return;
    if (context.state==='suspended') context.resume().catch(()=>{});
    notes.forEach((f,i)=>{
      const start=context.currentTime+space*i;
      for (const [multiple,loudness] of [[1,.052],[2.005,.009]]) {
        const tone=context.createOscillator(), gain=context.createGain();
        tone.frequency.value=f*multiple;
        gain.gain.setValueAtTime(.00001,start);
        gain.gain.exponentialRampToValueAtTime(loudness,start+.018);
        gain.gain.exponentialRampToValueAtTime(.00001,start+.95);
        tone.connect(gain); gain.connect(context.destination);
        tone.start(start); tone.stop(start+1);
      }
    });
  }
  function soundUI() {
    const b=$('sound');
    b.innerHTML=icon(sound?'sound':'quiet');
    b.setAttribute('aria-pressed',String(sound));
    b.title='Turn sound '+(sound?'off':'on');
    b.setAttribute('aria-label',b.title);
  }
  function toggleSound() {
    try {
      if (!context) context=new (window.AudioContext||window.webkitAudioContext)();
      sound=!sound;
      if (sound) play([392,493.88,587.33]); else context.suspend().catch(()=>{});
    } catch { sound=false; toast('This browser cannot play the chimes.'); }
    soundUI();
  }
  // The ring never breaks. Each linked pair adds an undirected passage that
  // follows the books when their rooms exchange positions.
  function pathTo(target) {
    const queue=[[state.here]], seen=new Set([state.here]);
    while (queue.length) {
      const path=queue.shift(), tail=path[path.length-1];
      if (tail===target) return path;
      const i=state.slots.indexOf(tail);
      const next=[state.slots[(i+1)%8],state.slots[(i+7)%8]];
      for (const gate of state.indexGates) {
        const [a,b]=window.StackPassages[gate].books;
        if (tail===a || tail===b) next.push(tail===a?b:a);
      }
      if (has('bound',bookPair(tail))) next.unshift(partner(tail));
      for (const room of next) if (!seen.has(room)) {
        seen.add(room);
        queue.push([...path,room]);
      }
    }
  }
  function foldSlots() {
    const i=state.slots.indexOf(state.here);
    const dir=(state.here%2 ? -1 : 1)*(state.shuffled ? -1 : 1);
    return [(i+8+dir)%8,(i+8+dir*3)%8];
  }
  function coords(room) { return points[room===8 ? 8 : state.slots.indexOf(room)]; }
  function thread(a,b) {
    const [x,y]=coords(a),[u,v]=coords(b);
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    let midX=(x+u)/2,midY=(y+v)/2;
    const sign=(500-midX)*(-dy)+(356-midY)*dx<0 ? -1:1;
    const bulge=sign*(len>520 ? 220:90);
    midX-=bulge*dy/len; midY+=bulge*dx/len;
    return `M${x} ${y+20}Q${midX} ${midY} ${u} ${v+20}`;
  }
  function trail(path,animate) {
    const route=$('trail');
    route.replaceChildren();
    if (path.length<2) return;
    let d='';
    for (let i=1;i<path.length;i++) {
      const a=path[i-1], b=path[i];
      const [x,y]=coords(a), [u,v]=coords(b);
      const delta=Math.abs(state.slots.indexOf(a)-state.slots.indexOf(b));
      const leg=delta===1||delta===7 ? `M${x} ${y+24}L${u} ${v+24}` : thread(a,b);
      d+=i===1 ? leg : leg.replace(/^M[^LQ]*/, '');
    }
    route.innerHTML=`<path d="${d}" stroke="#fff1a7" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>
      ${animate&&!quietMotion()?`<circle r="7" fill="#ffffcd"><animateMotion path="${d}" dur=".55s" fill="freeze"/></circle>`:''}`;
    if (animate) {
      const first=route.firstChild;
      setTimeout(()=>{if(route.firstChild===first)route.replaceChildren();},680);
    }
  }
  function setPos(node,x,y) {
    node.style.left=x/10+'%'; node.style.top=y/7.6+'%';
  }
  function initMap() {
    $('mapFrame').innerHTML=ATLAS.corners;
    $('chart').innerHTML=ATLAS.chart();
    $('rooms').innerHTML=names.map((name,i)=>`
      <button data-action="room" data-n="${i}" id="room${i}" class="room ${i===8?'bindery':''}">
        <span class="halo"></span><span class="building">${art.room(i,'hall'+i)}</span>
        <span class="place"><span class="visited"></span>${name}</span>
        <span class="marker">${icon('pin')}</span>
        ${i===8?'<span id="seal"></span>':''}
      </button>`).join('');
    names.forEach((name,i)=>{
      const node=$('room'+i);
      rooms.push(node);
      const preview=()=>{if(i!==8 && i!==state.here)trail(pathTo(i),false);};
      node.addEventListener('mouseenter',preview);
      node.addEventListener('focus',preview);
      node.addEventListener('mouseleave',()=>trail([]));
      node.addEventListener('blur',()=>trail([]));
    });
  }
  function paintMap() {
    rooms.forEach((node,i)=>{
      node.classList.remove('forecast');
      setPos(node,...coords(i));
      const current=i===state.here, opened=has('opened',i), solved=has('solved',i);
      node.classList.toggle('current',current);
      node.classList.toggle('opened',opened);
      node.setAttribute('aria-current',current?'location':'false');
      node.querySelector('.visited').innerHTML=opened?icon(solved?'sparkle':'check'):'';
      const steps=i===8?0:pathTo(i).length-1;
      const label=i===8?(done()?'Restore the book':'View restored leaves'):current?(reading?'Close book':'Open book'):
        `Travel ${steps} ${steps===1?'hall':'halls'}${opened?', read':''}${solved?', riddle solved':''}`;
      node.title=names[i]+' · '+label;
      node.setAttribute('aria-label',node.title);
    });
    $('seal').innerHTML=(done()?icon('key'):icon('lock'))+' '+state.bound.length+' / 4';
    rooms[8].classList.toggle('unlocked',done());
    for (let i=0;i<8;i++) {
      $('bridge'+i).classList.toggle('lit',[state.slots[i],state.slots[(i+1)%8]].includes(state.here));
    }
    $('threads').innerHTML=state.indexGates.map(i=>{
      const d=thread(...window.StackPassages[i].books);
      return `<path d="${d}" stroke="#0a222f" stroke-width="6"/><path d="${d}" stroke="#d3b6ff" stroke-width="3" stroke-dasharray="10 5"/>`;
    }).join('')+state.bound.map(i=>{
      const d=thread(pairs[i].a,pairs[i].b);
      return `<path d="${d}" stroke="#0a222f" stroke-width="7"/><path d="${d}" stroke="#9fe7d2" stroke-width="2.5"/><path d="${d}" stroke="#fff5bf" stroke-dasharray="2 10" stroke-width="5"/>`;
    }).join('');
    $('noteCount').textContent=spare().length;
    $('journal').classList.toggle('ready',ready());
    $('distance').innerHTML=`<b>${state.steps}</b> ${state.steps===1?'hall':'halls'} walked<br><span>${state.turns} ${state.turns===1?'turn':'turns'}</span>`;
    $('mapCaption').innerHTML=done()?'The Bindery<br>is open':state.opened.length?'Travel to<br>any room':'Choose a room<br>to travel';
    $('extras').replaceChildren();
    if (state.finds.length<Math.floor(state.solved.length/2)) {
      $('extras').innerHTML=`<button class="moth" data-action="moth" aria-label="Catch a paper moth" title="Catch a paper moth">${ATLAS.moth}</button>`;
      const [x,y]=points[(state.turns+state.steps+state.finds.length*3)%8];
      setPos($('extras').firstChild,x+(x>500?-83:83),y-44);
    }
  }
  function charge() {
    let line='Restore the book no one wrote. Open a volume to collect its margin note.';
    if (state.ending!==null) line='The book is bound. Read your ending or hunt for hidden stories.';
    else if (done()) line='All four leaves are here. Visit the Bindery to finish the book.';
    else if (ready()) line='Two witnesses disagree. Open Marginalia and link their notes.';
    else if (state.opened.length) line='Visit another room. Find two notes about the same thing that disagree.';
    return `<button class="charge" data-action="${ready()?'journal':'bind'}">
      <span class="charge-title">The unwritten book<span>${state.bound.length} / 4</span></span>
      <span class="leaves">${pairs.map((p,i)=>`<i class="${has('bound',i)?'filled':''}"></i>`).join('')}</span>
      <span>${line}</span></button>`;
  }
  function renderDesk() {
    const i=state.here, b=books[i], read=has('opened',i);
    const [a,c]=foldSlots().map(slot=>names[state.slots[slot]]);
    const where=`<div class="location">${icon('pin')} ${names[i]}</div>`;
    if (reading) {
      const canLink=ready();
      page.innerHTML=`<article class="reader">
        <div class="read-head">${el('shelve',icon('back')+' Shelf','small-link')}${where}</div>
        <h2>${b.title}</h2><p class="by">${b.author}</p>
        <div class="prose">${paras(b.excerpt)}</div>
        <div class="scribble"><span>${icon('feather')} ${has('bound',bookPair(i))?'Notes linked':'Margin note saved'}</span><q>${b.note}</q></div>
        <div class="reading-actions">
        ${el(done()?'bind':canLink?'compare':'next',done()?'Visit the Bindery':canLink?'Link marginalia '+icon('link'):'Next unread book '+icon('arrow'),'primary',has('opened',partner(i))?i:-1)}
        ${el('riddle',icon(has('solved',i)?'sparkle':'lens')+(has('solved',i)?'Revisit discovery':'Solve a side riddle'),'outline',i)}
        ${!canLink&&!done()?el('compare','Examine marginalia','small-link',i):''}
        </div></article>`;
    } else {
      page.innerHTML=`<div class="shelf">
        <div class="ribbon" aria-hidden="true">${roman[i]}</div>
        ${where}
        <button data-action="read" class="cover" aria-label="Open ${b.title}">${art.cover(i,'binding'+i)}</button>
        <div class="details"><h2>${b.title}</h2><p class="by">${b.author}</p>
        ${flourish}
        ${el('read',icon('book')+(read?'Reopen book':'Open book')+icon('arrow'),'primary book-action')}
        <div class="prediction">${icon('swap')}<span>${a} and ${c} will trade places.</span></div></div>
        ${charge()}</div>`;
    }
    page.scrollTop=0;
    page.classList.toggle('reading',reading);
    if (!reading) {
      const forecast=show=>foldSlots().forEach(slot=>{
        rooms[state.slots[slot]].classList.toggle('forecast',show);
      });
      page.querySelectorAll('[data-action="read"]').forEach(button=>{
        button.addEventListener('mouseenter',()=>forecast(true));
        button.addEventListener('mouseleave',()=>forecast(false));
        button.addEventListener('focus',()=>forecast(true));
        button.addEventListener('blur',()=>forecast(false));
      });
    }
  }
  function refresh() { save(); paintMap(); renderDesk(); }
  function travel(i) {
    if (i===8) return bindery();
    if (i===state.here) return reading?shelve():readBook();
    const path=pathTo(i);
    const fromDesk=page.contains(document.activeElement);
    state.steps+=path.length-1;
    state.here=i; reading=false;
    refresh(); trail(path,true); play([261.63,329.63+i*12]);
    if (fromDesk) page.querySelector('.book-action').focus({preventScroll:true});
    announce(names[i]+'. '+books[i].title+'. '+path.slice(1).length+' halls travelled.');
  }
  function shelve() { reading=false; renderDesk(); page.querySelector('.book-action').focus({preventScroll:true}); }
  function readBook() {
    const [a,b]=foldSlots(), slots=state.slots;
    const first=!has('opened',state.here);
    if (first) state.opened.push(state.here);
    [slots[a],slots[b]]=[slots[b],slots[a]];
    state.turns++; reading=true;
    trail([]); refresh(); play([293.66,440,587.33],.07);
    toast(names[slots[b]]+'  ⇄  '+names[slots[a]]+'  ·  Rooms exchanged');
    page.focus({preventScroll:true});
    if (getComputedStyle(page).position==='relative' && page.getBoundingClientRect().top>window.innerHeight*.55) {
      page.scrollIntoView({block:'start',behavior:quietMotion()?'auto':'smooth'});
    }
  }
  function nextBook() {
    const candidates=state.slots.filter(i=>!has('opened',i));
    if (!candidates.length) return journal();
    const target=candidates.sort((a,b)=>pathTo(a).length-pathTo(b).length)[0];
    travel(target);
  }

  function modal(kicker,title,content,type='') {
    dialog.className='paper '+type;
    $('modal').innerHTML=`<div class="eyebrow">${kicker}</div><h2 tabindex="-1" id="modalTitle">${title}</h2>${content}`;
    if (!dialog.open) dialog.showModal();
    $('modalTitle').focus({preventScroll:true}); dialog.scrollTop=0;
  }
  function close() { dialog.close(); selection=null; }
  function tabs(active) {
    return `<nav class="tabs" aria-label="Notebook pages">${[
      ['journal','Notes',spare().length],['leaves','Leaves',state.bound.length+'/4'],['finds','Secrets',state.finds.length+'/4']
    ].map(([act,title,num])=>el(act,title+' <span>'+num+'</span>',act===active?'active':'')).join('')}</nav>`;
  }
  function journal(chosen=null,feedback='') {
    selection=spare().includes(chosen)?chosen:null;
    const notes=spare().map(i=>el('note',`<span>${icon(i===selection?'feather':'page')} ${names[i]}</span><q>${books[i].note}</q>`,
      'slip'+(selection===i?' picked':''),i)).join('');
    const clue = selection!==null ? el('hint',icon('key')+' Ask for a hint','small-link',selection) : '';
    const msg=feedback || (selection!==null ? 'Now choose a note that contradicts the marked one.' :
      'Choose two notes that disagree about the same thing.');
    modal('Your notebook','Marginalia',tabs('journal')+(notes?`
      <p class="instruction" role="status">${msg}</p>
      <div class="slips">${notes}</div>
      <div class="row">${clue}${el('close','Back to the map','outline')}</div>` :
      `<div class="empty">${flourish}<p>${done()?'Every contradiction has found its other half.':state.opened.length?'The other shelves still hold stories.':'Open a book and its margin note will appear here.'}</p>
      ${el(done()?'bind':'close',done()?'Visit the Bindery':'Back to the map','primary')}</div>`),'journal-modal');
  }
  function chooseNote(i) {
    if (selection===null || selection===i) return journal(selection===i?null:i);
    if (partner(selection)!==i) {
      play([246.94,220]);
      return journal(selection,'Those writers are talking about different things. Try another note or ask for a hint.');
    }
    const index=bookPair(i), pair=pairs[index];
    if (has('bound',index)) return journal();
    state.bound.push(index);
    selection=null;
    refresh(); play([293.66,369.99,440,587.33],.12);
    modal('Leaf '+roman[index]+' restored','The '+pair.word,`
      <div class="reveal">${flourish}<p>${pair.explanation}</p><blockquote>${pair.line}</blockquote>
      <p class="reward">${icon('link')} A shortcut now joins the ${names[pair.a]} and the ${names[pair.b]}.</p>
      ${el(done()?'bind':ready()?'journal':'close',done()?'Enter the Bindery':ready()?'Link another pair':'Keep exploring','primary')}</div>`);
  }
  function hint(i) {
    const j=partner(i);
    if (has('opened',j)) return journal(i,'Look for another account of the '+pairs[bookPair(i)].word+'. Both notes are here.');
    modal('A whisper from the stacks','A second witness',`<p>The ${names[j]} holds another account of the ${pairs[bookPair(i)].word}. Its shelves have moved, but you can still follow the brass path.</p>
      ${el('visit','Visit the '+names[j]+icon('arrow'),'primary',j)}`);
  }
  function manuscript() {
    return `<div class="manuscript">${pairs.map((p,i)=>`<div><span>${roman[i]}</span>${has('bound',i)?p.line:'<i>Missing leaf</i>'}</div>`).join('')}</div>`;
  }
  function leaves() {
    modal('Your notebook','The unwritten book',tabs('leaves')+manuscript()+
      state.bound.map(i=>`<details><summary>Leaf ${roman[i]} · The ${pairs[i].word}</summary><p>${pairs[i].explanation}</p></details>`).join('')+
      `<div class="row">${el(done()?'bind':'journal',done()?'Visit the Bindery':'Compare notes','primary')}</div>`,'journal-modal');
  }
  function findPage() {
    const waiting=state.finds.length<Math.floor(state.solved.length/2);
    modal('Your notebook','Paper moths',tabs('finds')+`<p>Every two side riddles wake a paper moth. Catch it on the map before it flutters to a new room. It will always wait for you.</p>
      <div class="reward">${icon('sparkle')} ${state.solved.length} of 8 riddles solved</div>
      ${state.finds.map(i=>`<details><summary>${secrets[i].title}</summary><p>${secrets[i].text}</p></details>`).join('')}
      <div class="row">${el('close',waiting?'Look for the moth':'Back to the map','primary')}</div>`,'journal-modal');
  }
  function catchMoth() {
    const i=state.finds.length;
    if (i>=Math.floor(state.solved.length/2)) return;
    state.finds.push(i); refresh(); play([659.25,783.99,987.77,1318.51],.07);
    modal('Secret '+roman[i]+' of IV',secrets[i].title,`<div class="moth-plate">${ATLAS.moth}</div><p>${secrets[i].text}</p>
      ${el('close','Keep the memory','primary')}`);
  }
  function riddle(i,wrong=-1) {
    if (has('solved',i)) return discovery(i);
    const b=books[i];
    modal('Optional riddle · '+names[i],b.question,`
      <div class="answers">${b.options.map((o,j)=>el('answer',`<span>${String.fromCharCode(65+j)}</span> ${o}`,'answer'+(j===wrong?' wrong':''),j)).join('')}</div>
      ${wrong>=0?'<p role="status">The ink fades. Try another answer, or check the passage.</p>':''}
      <details><summary>Read the passage</summary>${paras(b.excerpt)}</details>`);
  }
  function answer(n) {
    const i=state.here;
    if (n!==books[i].answer) { play([220,196]); return riddle(i,n); }
    if (!has('solved',i)) state.solved.push(i);
    refresh(); play([523.25,659.25,783.99]); discovery(i);
  }
  function discovery(i) {
    const waiting=state.finds.length<Math.floor(state.solved.length/2);
    modal('A discovery · '+state.solved.length+' / 8','Inside the '+names[i],`
      <div class="miniature">${art.room(i,'discovery')}</div>
      <p>${books[i].reward}</p><p class="reward">${icon('sparkle')} ${waiting?'A paper moth has appeared. Catch it on the map.':state.solved.length===8?'All eight riddles solved.':'One more riddle will wake a paper moth.'}</p>
      ${el('close',waiting?'Find the moth':'Return to the book','primary')}`);
  }
  function bindery() {
    if (state.ending!==null) return ending();
    if (!done()) {
      modal('The Bindery · '+state.bound.length+' / 4','The unwritten book',`
        <p>Eight witnesses remember a story no one ever wrote down. Link each pair of conflicting margin notes to restore a leaf.</p>
        ${manuscript()}${el(spare().length?'journal':'close',spare().length?'Compare notes':'Explore the shelves','primary')}`);
      return;
    }
    modal('The Bindery · All four leaves','A sea of her own',`
      <p>The eight accounts settle into one small voice. For the first time, Nell’s story has a page of its own.</p>
      ${manuscript()}<p class="instruction">How will you give the book a life?</p>
      <div class="choices">${endings.map((e,i)=>el('finish',e.choice,'primary',i)).join('')}</div>`,'finale');
  }
  function finish(i) {
    if (!done() || state.ending!==null) return;
    state.ending=i;
    if (!has('endings',i)) state.endings.push(i);
    state.best=Math.min(state.steps,state.best??Infinity);
    refresh(); play([293.66,440,587.33,739.99,880,1174.66],.155); ending();
  }
  function ending(index=state.ending) {
    if (!has('endings',index)) return;
    const e=endings[index];
    modal('Book restored · Ending '+roman[index]+' of III',e.title,`
      <div class="ending-art">${art.cover([3,6,2][index],'restored')}</div>
      <div class="ending-text">${paras(e.text)}</div>
      <p class="reward">${icon('book')} ${state.endings.length} / 3 endings · Best route in ${state.best} halls</p>
      <div class="row">${el('close','Keep exploring','outline')}\n${el('shuffle','New edition','primary')}</div>
      ${el('leaves','Read the leaves of this edition','small-link')}`,'finale');
  }
  const indexWindow=$('indexWindow'), indexFrame=$('indexFrame');
  function openIndex() {
    if (!indexFrame.hasAttribute('src')) indexFrame.src='extras/stacks/index.html#library';
    indexWindow.showModal();
    indexFrame.focus();
  }
  // Local files can have opaque origins. Only the frame opened above can transfer a plan.
  window.addEventListener('message',event=>{
    if (!indexWindow.open || event.source!==indexFrame.contentWindow) return;
    if (location.protocol!=='file:' && event.origin!==location.origin) return;
    const message=event.data;
    if (message?.type==='index-close') return indexWindow.close();
    if (message?.type!=='index-plan') return;
    const {slots,gates}=message;
    if (!Array.isArray(slots) || slots.length!==8 || new Set(slots).size!==8 || !slots.every(i=>inRange(i,8)) ||
        !Array.isArray(gates) || gates.length>4 || !gates.every(i=>inRange(i,4))) return;
    state.slots=slots;
    state.indexGates=[...new Set([...state.indexGates,...gates])];
    indexWindow.close();
    trail([]); refresh(); play([293.66,369.99,493.88]);
    const summary='Floor rewritten · '+state.indexGates.length+' index shortcut'+(state.indexGates.length===1?'':'s');
    announce(summary); toast(summary);
  });
  function help() {
    modal('A guide to the stacks','How to play',`<ol class="guide">
      <li><b>Open a book.</b> Its note goes into Marginalia and two other rooms swap places. Reopen it to reverse that swap if the floor hasn’t turned again.</li>
      <li><b>Choose any room.</b> You travel the shortest route. Gold bridges lead to your neighbours. A tick marks a book you’ve read.</li>
      <li><b>Link opposing notes.</b> Pick two witnesses who disagree about the same thing. Each pair restores a leaf and creates a shortcut. Select a note to ask for a hint.</li>
      <li><b>Visit the Bindery.</b> Give all four leaves an ending. Solve optional riddles for secret stories carried by paper moths.</li>
      </ol>
      <details><summary>The Living Index</summary><p>Swap words to move their books and cross between them. Choose “Use this floor” to bring the new order back here. Violet paths are index shortcuts. They stay with their books when the rooms move.</p></details>
      <details><summary>Keyboard controls</summary><p>← and → move one room. O opens or closes your book. J opens Marginalia. I opens the Living Index. B visits the Bindery. Press ? for this guide and Escape to go back. Tab and Enter operate all buttons.</p></details>
      <div class="row">${el('close','Back to the library','primary')}</div>`);
  }
  function settings() {
    modal('Edition '+state.edition,'Your library',`<p>${saved?'Your place is saved automatically in this browser.':'This browser blocked local saves. Your game will last until you close or reload this page.'}</p>
      <p class="reward">${state.opened.length}/8 books · ${state.endings.length}/3 endings · ${state.best===null?'No finished routes yet':'Best route in '+state.best+' halls'}</p>
      ${state.endings.length?`<details><summary>Collected endings</summary>
        ${state.endings.map(i=>el('ending',roman[i]+' · '+endings[i].title,'small-link',i)).join('')}</details>`:''}
      <details><summary>Save a portable bookmark</summary>
        <p>Keep this edition as a file, or return to an earlier one.</p>
        <div class="row">${el('export','Save file','outline')}${el('import','Open file','outline')}</div>
        <input hidden type="file" id="bookmark" accept=".json,application/json">
        <span role="alert" id="fileError"></span>
      </details>
      <div class="settings">
        ${el('annex',icon('book')+' Explore the annex','outline')}
        ${el('shuffle',icon('swap')+' Shuffle the floor plan','outline')}
        ${el('restart',icon('reset')+' Restart the original plan','outline')}
        ${el('reset','Erase all progress','small-link')}
      </div>`);
  }
  function exportFile() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url; a.download='infinite-library-'+state.edition+'.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function importFile() {
    const input=$('bookmark');
    input.onchange=async()=>{
      const file=input.files[0];
      if (!file) return;
      let candidate;
      try { if (file.size<16384) candidate=parseSave(await file.text()); } catch {}
      if (!input.isConnected || !dialog.open) return;
      if (!candidate) {
        $('fileError').textContent='This file is not a library bookmark.';
        input.value=''; return;
      }
      modal('Saved bookmark','Open edition '+candidate.edition+'?',`
        <p>This will replace your game and its records with the saved edition. It contains ${candidate.opened.length} open books and ${candidate.bound.length} restored leaves.</p>
        <div class="row">${el('settings','Cancel','outline')}<button class="primary" id="loadGame">Open bookmark</button></div>`);
      $('loadGame').onclick=()=>{
        state=candidate; reading=false; close(); trail([]); refresh(); toast('Bookmark opened.');
      };
    };
    input.click();
  }
  function annex() {
    modal('The library annex','Other games',`<p>Each game opens in its own tab. Your place in the stacks will be waiting.</p>
      <div class="annex">${window.ANNEX.map(([folder,title,blurb,cover],i)=>
        `<a href="extras/${folder}/index.html" target="_blank" rel="noopener">
          ${art.cover(cover,'annex'+i)}<span><b>${title}</b>${blurb}</span>${icon('arrow')}</a>`).join('')}</div>
      <div class="row">${el('settings',icon('back')+' Your library','small-link')}</div>`,'journal-modal');
  }
  function confirmNew(mode) {
    modal('A new beginning',mode===2?'Erase your library?':mode===1?'Shuffle the stacks?':'Restart the original plan?',`
      <p>${mode===2?'This clears the current game, all collected endings and your best route. You cannot undo it.':
        'This replaces the current game. You keep your ending record and best route.'+(mode===1?' The rooms will start in a new order and books will turn the opposite wing.':'')}</p>
      <div class="row">${el('close','Cancel','outline')}${el('new',mode===2?'Erase and restart':'Start again','primary',mode)}</div>`);
  }
  function startOver(mode) {
    state=fresh(mode===2?null:state,mode===1);
    reading=false; close(); trail([]); refresh();
    toast(mode===1?'A new floor plan unfolds.':'The library is ready.'); play([392,493.88,587.33]);
  }
  const actions={
    room:travel,read:readBook,shelve,next:nextBook,sound:toggleSound,close,help,settings,annex,index:openIndex,
    journal:()=>journal(),compare:journal,note:chooseNote,hint,leaves,finds:findPage,moth:catchMoth,
    riddle,answer,bind:bindery,finish,ending,shuffle:()=>confirmNew(1),restart:()=>confirmNew(0),
    reset:()=>confirmNew(2),new:startOver,visit:i=>{close();travel(i);},export:exportFile,import:importFile
  };
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-action]');
    if (button && !button.disabled) actions[button.dataset.action](Number(button.dataset.n));
    else if (e.target===dialog) {
      const r=dialog.getBoundingClientRect();
      if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close();
    }
  });
  document.addEventListener('keydown',e=>{
    if (e.ctrlKey||e.metaKey||e.altKey||dialog.open||indexWindow.open||e.repeat) return;
    const k=e.key.toLowerCase();
    if (k==='arrowright'||k==='arrowleft') {
      const offset=k==='arrowright'?1:7;
      e.preventDefault(); travel(state.slots[(state.slots.indexOf(state.here)+offset)%8]);
    } else if (k==='j') journal();
    else if (k==='i') openIndex();
    else if (k==='?') help();
    else if (k==='b') bindery();
    else if (k==='o') reading?shelve():readBook();
    else if (k==='escape'&&reading) shelve();
  });
  document.querySelectorAll('[data-icon]').forEach(node=>{node.innerHTML=icon(node.dataset.icon);});
  initMap(); soundUI(); refresh();
  if (!saved) toast('Local saves are unavailable in this browser.');
})();

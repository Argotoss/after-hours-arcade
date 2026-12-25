(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const gates = window.StackPassages;
  const {books} = window.LORE;
  const {icon, flourish} = window.ATLAS;
  const words = ['atlas', 'moon', 'pear', 'boat', 'bell', 'quill', 'starling', 'earth'];
  const names = ['Atrium', 'Observatory', 'Conservatory', 'Tide Archive', 'Belfry', 'Scriptorium', 'Aviary', 'Orrery'];
  const roman = ['I', 'II', 'III', 'IV'];
  const key = 'infinite-library.index.v1';
  const fresh = () => ({
    shelves:[0,1,5,2,4,6,7,3], here:0, opened:[], crossings:[],
    swaps:0, steps:0, finalLine:[0,1,2,3], ending:false
  });
  const pair = (a,b) => Math.min(a,b)*8 + Math.max(a,b);
  const unpack = n => [Math.floor(n/8), n%8];
  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      if (v && v.finalLine===undefined) v.finalLine=[0,1,2,3];
      const valid = (i,n) => Number.isInteger(i) && i>=0 && i<n;
      const list = (a,n) => Array.isArray(a) && new Set(a).size===a.length && a.every(i=>valid(i,n));
      if (v && list(v.shelves,8) && v.shelves.length===8 && valid(v.here,8) &&
          list(v.opened,4) && list(v.crossings,64) && v.crossings.every(n=>Math.floor(n/8)<n%8) &&
          v.opened.every(i=>v.crossings.includes(pair(...gates[i].books))) &&
          list(v.finalLine,4) && v.finalLine.length===4 &&
          [v.swaps,v.steps].every(n=>Number.isSafeInteger(n) && n>=0) &&
          typeof v.ending==='boolean' && (!v.ending || v.opened.length===4)) return v;
    } catch { /* Local documents can have storage disabled. */ }
    return fresh();
  }
  let state = load();
  const sheet = $('sheet');
  const inLibrary=location.hash==='#library' && window.parent!==window;
  const send = (type,data={}) => window.parent.postMessage({type,...data},
    location.protocol==='file:'?'*':location.origin);
  if (inLibrary) {
    $('transfer').hidden=false;
    $('back').addEventListener('click',e=>{
      e.preventDefault();
      send('index-close');
    });
  }
  const bookSlot = id => state.shelves.indexOf(id);
  const floor = () => Math.floor(bookSlot(state.here)/2);
  const side = () => bookSlot(state.here)%2;
  const shelf = row => state.shelves.slice(row*2,row*2+2);
  const aligned = row => gates[row].books.every((id,i)=>state.shelves[2*row+i]===id);
  const sentence = row => {
    const [a,b]=shelf(row);
    return `The ${words[a]} ${gates[row].verb} the ${words[b]}.`;
  };
  const button = (action,text,n='',cls='',extra='') =>
    `<button type="button" data-do="${action}" data-n="${n}" class="${cls}" ${extra}>${text}</button>`;
  const actionNode = (action, n='') => document.querySelector(n===''?
    `[data-do="${action}"]` : `[data-do="${action}"][data-n="${n}"]`);
  const opened = i => state.opened.includes(i);
  const available = () => gates.findIndex((g,i)=>!opened(i) && aligned(i));
  const next = () => available()>=0 ? available() : gates.findIndex((g,i)=>!opened(i));
  let selected = null, undo = [], hint = false, focusGate = next();
  let lastCross = state.crossings.includes(state.lastCross) && unpack(state.lastCross).includes(state.here)
    ? state.lastCross : null;
  let sound = false;
  function play(event,a,b) {
    if (sound) window.StackChimes?.play(event,a,b);
  }
  function save() {
    try {
      localStorage.setItem(key,JSON.stringify({...state,lastCross}));
      $('saved').textContent = 'Index saved on this device';
    } catch {
      $('saved').textContent = 'Storage unavailable · This visit only';
    }
  }
  function feedback(text) { $('feedback').textContent=text; }
  function focus(action,n) {
    const node=actionNode(action,n);
    if (!node) return;
    node.focus({preventScroll:true});
    if (node.matches(':focus-visible')) node.scrollIntoView({block:'nearest'});
  }
  function wordButton(slot) {
    const id=state.shelves[slot], chosen=id===selected, here=id===state.here;
    const label=`${words[id]}, ${books[id].title}${here?', you are here':''}`;
    const mark=window.StackEmblem?.(words[id]) || icon('book');
    return button('word',`<span class="stamp">${mark}</span><span class="type"><small>${slot%2?'the':'The'}</small>${words[id]}</span>
      ${here?`<span class="pin">${icon('pin')}</span>`:''}`,id,
      `word w${id}${here?' here':''}${chosen?' picked':''}`,
      `aria-pressed="${chosen}" aria-label="${label}" title="${books[id].title}" draggable="false"`);
  }
  function board() {
    const row=floor(), current=side();
    const galleryKey=state.opened.join('')+'-'+row;
    if ($('gallery').dataset.view!==galleryKey) {
      $('gallery').dataset.view=galleryKey;
      $('gallery').innerHTML=window.StackGallery(state.opened,row)+gates.map((gate,i)=>{
        const label=gate.name+' · '+(opened(i)?'Take shortcut':'Show clue');
        return button('arch','',i,'arch',`style="grid-column:${i+1}" aria-label="${label}" title="${label}"`);
      }).join('');
    }
    $('board').innerHTML=gates.map((gate,i)=>{
      const ready=aligned(i) && !opened(i);
      const classes=[row===i?'current':'',opened(i)?'open':'',ready?'ready':'',focusGate===i?'seeking':''].join(' ');
      const line=sentence(i), arrival=shelf(i)[1-current];
      return `<div class="shelf ${classes}" role="group" aria-label="Shelf ${roman[i]}. ${line}">
        ${button('clue',`<span>${roman[i]}</span>${icon(opened(i)?'check':ready?'key':'lock')}`,i,'gate',
          `title="${gate.name}" aria-label="${gate.name}, ${opened(i)?'open':'show clue'}"`)}
        ${wordButton(2*i)}
        ${button('cross',`<span>${gate.verb}</span><small>${ready?'Unlock':'Cross'} ${current?'←':'→'}</small>`,i,'bridge',
          `aria-label="${ready?'Unlock':'Cross'} shelf ${roman[i]} to the ${words[arrival]}. ${line}"`)}
        ${wordButton(2*i+1)}
      </div>`;
    }).join('');
    $('undo').disabled=undo.length===0;
    $('echoLink').hidden=lastCross===null;
    $('collected').textContent=state.crossings.length+'/28';
    $('walk').innerHTML=button('step','↑ Up',-1,'walk',row===0?'disabled':'')+
      `<span>${icon('pin')} ${names[state.here]}</span>`+
      button('step','Down ↓',1,'walk',row===3?'disabled':'');
  }
  function drawQuest() {
    const i=focusGate;
    const count=state.opened.length;
    const head=`<div class="section-title"><span>${icon('key')} Secret gates</span><strong>${count} / 4</strong></div>`;
    if (count===4) {
      $('quest').innerHTML=head+`<h2>${state.ending?'The other reader':'A fifth door'}</h2>
        <p>${state.ending?'A little light still shines between the shelves.':'Four words have fallen out of the locks. Someone has put them in the wrong order.'}</p>
        ${button('finale',state.ending?'Revisit the last page':'Arrange the last line','','primary')}`;
      return;
    }
    const gate=gates[i];
    const clue=aligned(i) ? `The lock has turned. Cross shelf ${roman[i]} to open this gate.` :
      hint ? `Place “${words[gate.books[0]]}” on the left of shelf ${roman[i]} and “${words[gate.books[1]]}” on its right.` : gate.clue;
    $('quest').innerHTML=head+`<div class="quest-title"><h2>${roman[i]} · ${gate.name}</h2>
       ${aligned(i)?button('cross','Unlock '+(side()?'←':'→'),i,'ink'):button('hint',hint?'Hide hint':'Hint','','ink')}</div>
       <p>${clue}</p>`;
  }
  function drawReader() {
    const id=state.here;
    const entry=id+'-'+lastCross;
    if ($('reading').dataset.entry===entry) return;
    $('reading').dataset.entry=entry;
    const cover=(book,suffix)=>window.ENGRAVING.cover(book,'index-'+suffix);
    const link=lastCross===null ? null : unpack(lastCross);
    const other=link?.find(x=>x!==id);
    const echo=link && window.StackEcho?.(...link.map(x=>words[x]));
    $('reading').innerHTML=`<div class="shelf-reading">
      <div class="covers ${link?'double':''}" aria-hidden="true">${link?cover(other,'other'):''}${cover(id,'here')}</div>
      <div><p class="kicker">${link?words[other]+' × '+words[id]:names[id]}</p><h2>${books[id].title}</h2>
      <p class="by">${books[id].author}</p></div></div>
      ${flourish}
      <p class="passage">${echo || books[id].excerpt.split('\n')[0]}</p>
      ${button('book',icon('book')+' Read this book',id,'ink read')}
      ${link?button('book','Also read '+books[other].title,other,'ink read-other'):''}`;
  }
  function render(message) {
    const moves=[];
    let oldPin;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const [slot,card] of $('board').querySelectorAll('.word').entries()) {
        const id=Number(card.dataset.n);
        if (state.shelves[slot]!==id) moves.push([id,card.getBoundingClientRect()]);
        if (card.classList.contains('here') && id!==state.here) oldPin=card.querySelector('.pin').getBoundingClientRect();
      }
    }
    board();
    drawQuest();
    drawReader();
    if (message) feedback(message);
    if (oldPin && !moves.length) {
      const pin=$('board').querySelector('.pin'), dest=pin.getBoundingClientRect();
      const x=oldPin.left-dest.left, y=oldPin.top-dest.top;
      const path=[{transform:`translate(${x}px, ${y}px)`}];
      if (Math.abs(x)>20 && Math.abs(y)>20) path.push({transform:`translateX(${x}px)`});
      path.push({transform:'none'});
      pin.animate?.(path,{duration:path.length===3?450:260,easing:'ease-in-out'});
    }
    for (const [id,before] of moves) {
      const card=actionNode('word',id), after=card.getBoundingClientRect();
      const x=before.left-after.left, y=before.top-after.top;
      if (Math.abs(x)+Math.abs(y)<16) continue;
      card.animate?.([
        {transform:`translate(${x}px, ${y}px)`,zIndex:3},
        {transform:`translate(${x*.45}px, ${y*.45-8}px) rotate(${x<0?2:-2}deg)`,zIndex:3},
        {transform:'none',zIndex:3}
      ],{duration:330,easing:'cubic-bezier(.25,.7,.25,1)'});
    }
    save();
  }
  function show(kicker,title,body) {
    $('sheetContents').innerHTML=`<p class="kicker">${kicker}</p><h2 id="sheetTitle" tabindex="-1">${title}</h2>${body}`;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop=0;
    $('sheetTitle').focus({preventScroll:true});
  }
  function showGate(i) {
    const gate=gates[i];
    show(`Gate ${roman[i]} · ${gate.name}`,gate.title,
      `<p>${gate.story}</p><div class="key-word">${gate.word}</div>
        <p>A word slips out of the lock. A permanent shortcut now joins the ${names[gate.books[0]]} and the ${names[gate.books[1]]}.</p>
        ${state.opened.length===4?button('finale','Read the four words','','primary'):button('close','Keep the word','','primary')}`);
  }
  function select(id) {
    if (selected===id) {
      selected=null;
      feedback('Word returned. Select two words to swap them.');
    } else if (selected===null) {
      selected=id;
      feedback(`“${words[id]}” lifted. Pick another word to swap places.`);
      play('pick',id);
    } else {
      return swap(selected,id);
    }
    for (const node of $('board').querySelectorAll('[data-do="word"]')) {
      const picked=Number(node.dataset.n)===selected;
      node.classList.toggle('picked',picked);
      node.setAttribute('aria-pressed',String(picked));
    }
  }
  function swap(a,b) {
    const l=bookSlot(a), r=bookSlot(b);
    if (l===r) return;
    undo.push(state.shelves.slice());
    if (undo.length>64) undo.shift();
    [state.shelves[l],state.shelves[r]]=[b,a];
    state.swaps++;
    selected=null;
    lastCross=null;
    const ready=available();
    if (ready!==-1) { focusGate=ready; hint=false; }
    play('swap',a,b);
    render(ready!==-1?`${sentence(ready)} Cross shelf ${roman[ready]} to unlock the gate.`:
      `The ${words[a]} and the ${words[b]} traded places. ${sentence(floor())}`);
    focus('word',a);
  }
  function walk(delta) {
    const dest=floor()+delta;
    if (dest<0 || dest>3) return;
    state.here=state.shelves[dest*2+side()];
    state.steps++;
    selected=lastCross=null;
    play('walk',state.here);
    render(`Shelf ${roman[dest]} · ${names[state.here]}. ${sentence(dest)}`);
    focus('word',state.here);
  }
  function distanceTo(id) {
    const position=bookSlot(id);
    return Math.abs(floor()-Math.floor(position/2))+(side()!==position%2?1:0);
  }
  function cross(row,shortcut=false) {
    const [a,b]=shortcut?gates[row].books:shelf(row);
    const useRight=shortcut?distanceTo(b)<distanceTo(a):side()===1;
    const from=useRight?b:a;
    state.steps+=distanceTo(from)+1;
    state.here=from===a?b:a;
    selected=null;
    lastCross=pair(a,b);
    const found=!state.crossings.includes(lastCross);
    if (found) state.crossings.push(lastCross);
    const unlocked=!shortcut && !opened(row) && aligned(row);
    if (unlocked) {
      state.opened.push(row);
      focusGate=next();
      hint=false;
    }
    play(unlocked?'gate':'cross',from,state.here);
    if (sheet.open) sheet.close();
    render(found && state.crossings.length===28?'All 28 crossings found. A new ticket is waiting in Discoveries.':
      `${found?'New crossing':'Crossed'} · ${words[from]} → ${words[state.here]}. ${state.crossings.length} of 28 found.`);
    if (shortcut) focus('word',state.here);
    else focus('cross',row);
    if (unlocked) showGate(row);
  }
  function remaining() {
    if (state.crossings.length===28) {
      return `<details class="afterword"><summary>The twenty-ninth crossing</summary>
        <p>Every volume is paired with every other. One ticket remains. The porter punches it twice and slips it between the first and last pages of the book in your hands.</p>
        <p>You turn one page too many. On the other side of the desk you find yourself, a little out of breath, asking for a ticket.</p></details>`;
    }
    return `<details><summary>Unwritten crossings · ${28-state.crossings.length}</summary>
      ${words.map((word,i)=>{
        const missing=words.filter((other,j)=>i<j && !state.crossings.includes(pair(i,j)));
        return missing.length ? `<p><b>${word}</b> × ${missing.join(', ')}</p>` : '';
      }).join('')}</details>`;
  }
  function ledger() {
    show('The archivist’s ledger','Discoveries',
      `<p>${state.swaps} word swaps · ${state.steps} steps</p>
        <h3>Secret shortcuts · ${state.opened.length} / 4</h3>
        <p>These passages stay open when the books move.</p>
        ${gates.map((gate,i)=>opened(i)?
          `<div class="record">${button('clue',roman[i]+' · '+gate.title,i,'ink')}${button('shortcut',gate.books.map(b=>words[b]).join(' ↔ '),i,'outline')}</div>`:
          `<div class="record">${roman[i]} · ${gate.name} ${icon('lock')}</div>`).join('')}
        <h3>Cross-references · ${state.crossings.length} / 28</h3>
        ${remaining()}
        ${state.crossings.length===0?'<p>Cross between two books to collect a story here.</p>':''}
        ${state.crossings.map(n=>{
          const [a,b]=unpack(n).map(id=>words[id]);
          return `<details><summary>${a} × ${b}</summary><p>${window.StackEcho?.(a,b) || ''}</p></details>`;
        }).join('')}`);
  }
  function help() {
    show('A guide to the stacks','How to play',
      `<p>You travel with the book marked by the red pin. Each word stands for a volume from the library.</p>
        <ol><li>Select two words to exchange them or drag one seal onto another word. Each shelf makes a new sentence.</li>
        <li>Use the clue to put the right two words on the numbered shelf in order. Select a lock to see its clue. Ask for a hint if you need one.</li>
        <li>Press the verb between the words to cross. You walk along your side, then cross to the other book. The right sentence opens a permanent shortcut.</li>
        <li>Choose an open arch in the picture to take its shortcut. Open all four gates to find a fifth door. Discoveries keeps all 28 crossing stories.</li></ol>
        <p>Use ↑ and ↓ to climb, ← or → to cross to the other side, O to open a book and D for Discoveries. Escape sets a word down or closes a page. Undo reverses your last swap. Discoveries stay with you.</p>
        ${button('close','Back to the index','','primary')}`);
  }
  let lifted=null;
  function drawLine() {
    const {finalLine}=state;
    const line=finalLine.map(n=>n===1 && finalLine[0]!==0?'READS':gates[n].word);
    $('finalWords').innerHTML=line.map((word,i)=>button('moveFinal',word,i,'tile',`aria-pressed="${i===lifted}"`)).join('');
    $('lineStatus').textContent=lifted===null?line.join(' ')+'.':line[lifted]+' lifted. Select another word.';
  }
  function moveFinal(i) {
    const {finalLine}=state;
    if (lifted===null) {
      lifted=i;
      play('pick',finalLine[i]);
    } else {
      [finalLine[lifted],finalLine[i]]=[finalLine[i],finalLine[lifted]];
      play('swap',finalLine[lifted],finalLine[i]);
      lifted=null;
      if (finalLine.join('')==='2310') {
        state.ending=true;
        play('finish');
        drawQuest();
        save();
        return finale();
      }
      save();
    }
    drawLine();
    focus('moveFinal',i);
  }
  function finale() {
    if (state.opened.length!==4) return;
    if (state.ending) {
      return show('The other side of the page','The library reads you',
        `${window.StackGlass?.(state.shelves,state.here) || flourish}
        <p>Eight books fall open on eight little stands. In every one you see a pair of hands, turning a page. You put your hands in your pockets. Seven pairs follow. The eighth goes on turning.</p>
        <p>On the next page, in the margin, a small hand has written, “There. I knew I could make you stop.”</p>
        ${button('close','Return to the shelves','','primary')}`);
    }
    lifted=null;
    show('The fifth door','A change of reader',
      `<p>A tiny eye looks out through the full stop. Exchange two words at a time until the library is the reader. The verb will change to match.</p>
       <div id="finalWords" role="group" aria-label="Rearrange the last line"></div>
       <p id="lineStatus" role="status"></p>
       <details><summary>A whisper through the keyhole</summary><p>Begin with THE LIBRARY. End with the person who turned the pages.</p></details>`);
    drawLine();
  }
  // Follow each sentence across the ring, turning at alternating ends.
  const plan = () => [0,1,3,2,4,5,7,6].map(slot=>state.shelves[slot]);
  function transfer() {
    show('The main library','Use this floor?',
      `<p>Your shelves will wind clockwise around the Bindery in this order.</p>
        <p class="route">${plan().map(i=>names[i]).join(' → ')}</p>
        <p>You keep your current book, notes and shortcuts. Every gate you opened here adds a violet path between two books.</p>
        <div class="choices">${button('close','Stay here','','outline')}${button('apply','Use this floor','','primary')}</div>`);
  }
  const actions={
    word:select, cross, step:walk, ledger, help, finale, moveFinal,
    transfer,
    apply() {
      sheet.close();
      if (inLibrary) send('index-plan',{slots:plan(),gates:state.opened});
    },
    sound() {
      const request=!sound;
      sound=window.StackChimes.enable(request);
      $('sound').innerHTML=icon(sound?'sound':'quiet');
      $('sound').setAttribute('aria-pressed',String(sound));
      $('sound').title='Turn sound '+(sound?'off':'on');
      $('sound').setAttribute('aria-label',$('sound').title);
      if (request && !sound) feedback('Sound is unavailable in this browser.');
      play('cross',state.here,shelf(floor())[1-side()]);
    },
    close:()=>sheet.close(),
    echo() {
      if (lastCross===null) return;
      const [a,b]=unpack(lastCross);
      show('A cross-reference',words[a]+' × '+words[b],
        `<p>${window.StackEcho(words[a],words[b])}</p>
        ${button('book',books[a].title,a,'ink read')}${button('book',books[b].title,b,'ink read')}
        ${button('close','Back to the index','','primary')}`);
    },
    arch:i=>opened(i)?cross(i,true):actions.clue(i),
    shortcut:i=>cross(i,true),
    clue(i) {
      if (opened(i)) return showGate(i);
      focusGate=i;
      hint=false;
      drawQuest();
      board();
      feedback(`${gates[i].name} · ${gates[i].clue}`);
      focus('clue',i);
    },
    hint() {
      hint=!hint;
      drawQuest();
      feedback($('quest').querySelector('p').textContent);
      focus('hint');
    },
    undo() {
      if (!undo.length) return;
      selected=lastCross=null;
      state.shelves=undo.pop();
      state.swaps--;
      focusGate=next();
      hint=false;
      play('undo');
      render('Swap undone. Your discoveries are safe.');
      if ($('undo').disabled) focus('word',state.here);
    },
    book(i) {
      show(names[i],books[i].title,`<p class="by">${books[i].author}</p>${books[i].excerpt.split('\n\n').map(p=>`<p>${p}</p>`).join('')}
        ${button('close','Shelve this book','','primary')}`);
    },
    restart() {
      show('A clean page','Reset this index?',
        `<p>You will lose this index’s words, gates and discoveries. The main library is separate.</p>
          <div class="choices">${button('close','Keep playing','','outline')}${button('reset','Reset index','','primary')}</div>`);
    },
    reset() {
      state=fresh();
      lifted=null;
      undo=[];
      selected=lastCross=null;
      focusGate=next();
      hint=false;
      sheet.close();
      render('The first sentence begins with the atlas.');
      focus('word',state.here);
    }
  };
  // The small engraved seal is the drag handle on touch screens. The rest of
  // each word stays available for scrolling or a two-tap swap.
  let drag=null, ignoreClick=false;
  const rack=$('board');
  document.addEventListener('pointerdown',()=>{ ignoreClick=false; },true);
  rack.addEventListener('pointerdown',e=>{
    const node=e.target.closest('.word');
    if (!node || !e.isPrimary || e.button!==0 || drag) return;
    if (e.pointerType==='touch' && !e.target.closest('.stamp')) return;
    drag={node,pointer:e.pointerId,x:e.clientX,y:e.clientY,id:Number(node.dataset.n)};
    node.setPointerCapture(e.pointerId);
  });
  rack.addEventListener('pointermove',e=>{
    if (!drag || drag.pointer!==e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.copy) {
      if (Math.hypot(dx,dy)<7) return;
      const box=drag.node.getBoundingClientRect();
      const copy=drag.copy=drag.node.cloneNode(true);
      copy.classList.add('carried');
      copy.setAttribute('aria-hidden','true');
      copy.tabIndex=-1;
      copy.removeAttribute('data-do');
      Object.assign(copy.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});
      document.body.append(copy);
      drag.node.classList.add('lifted');
      play('pick',drag.id);
    }
    drag.copy.style.transform=`translate(${dx}px,${dy}px) rotate(-4deg)`;
    const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.word');
    drag.target?.classList.remove('target');
    drag.target=over && over!==drag.node ? over : null;
    drag.target?.classList.add('target');
  });
  function drop(e) {
    if (!drag || drag.pointer!==e.pointerId) return;
    const {node,copy,target,id}=drag;
    drag=null;
    if (!copy) return;
    ignoreClick=true;
    copy.remove();
    node.classList.remove('lifted');
    target?.classList.remove('target');
    if (e.type==='pointerup' && target) swap(id,Number(target.dataset.n));
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) rack.addEventListener(event,drop);
  document.addEventListener('click',e=>{
    if (ignoreClick && e.detail) { ignoreClick=false; return; }
    if (e.target===sheet) {
      const box=sheet.getBoundingClientRect();
      if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) sheet.close();
    }
    const node=e.target.closest('button[data-do]');
    if (node && !node.disabled) actions[node.dataset.do](Number(node.dataset.n));
  });
  document.addEventListener('keydown',e=>{
    if (sheet.open || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    if (drag) {
      if (e.key==='Escape') {
        e.preventDefault();
        drop({pointerId:drag.pointer});
      }
      return;
    }
    if (e.key==='Escape' && selected!==null) { e.preventDefault(); select(selected); }
    else if (e.key==='Escape' && inLibrary) { e.preventDefault(); send('index-close'); }
    else if (e.key==='?') help();
    else if (e.key.toLowerCase()==='d') ledger();
    else if (e.key.toLowerCase()==='o') actions.book(state.here);
    else if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      if ((e.key==='ArrowRight')===(side()===0)) cross(floor());
    }
    else if (e.key==='ArrowDown' || e.key==='ArrowUp') {
      e.preventDefault();
      walk(e.key==='ArrowUp'?-1:1);
    }
  });
  $('sound').innerHTML=icon('quiet');
  render(state.opened.length===0 && state.swaps===0?'Try exchanging “moon” and “boat” to launch the first voyage.':
    `You are in the ${names[state.here]}. ${sentence(floor())}`);
})();

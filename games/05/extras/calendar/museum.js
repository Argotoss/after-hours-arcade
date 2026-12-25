(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const {draw, icon, tones, suns, sigil, sunKey} = window.TimePlates;
  const book = byId('book'), controls = byId('controls'), art = byId('art');
  const next = byId('next'), reveal = byId('reveal'), rewind = byId('rewind');
  const collection = byId('collection');
  const clocks = [
    {
      name: 'The Dawn Orchid', short: 'Bloom', plate: 'Iri  /  Surprise',
      description: 'Iri eyes are flowers. Each new colour grows a petal inside the pupil. Show one a thousand identical dawns and it will be one day old.',
      alt: 'A copper flower with three jewelled suns around a dark central eclipse.',
      clue: 'We played the heartbeat of the Vey through a prism. One petal in a thousand years. Somebody held the same note the whole time.'
    },
    {
      name: 'The Forking Seed', short: 'Seed', plate: 'Sile  /  Possibility',
      description: 'A Sile hatches remembering all its possible lives. It feels time pass each time a future slips beyond reach.',
      alt: 'A violet seed branches into two bodies, each with two possible futures.',
      clue: 'Even in its last instant, the Vey note had two living endings. Yes and no. The note was a question.'
    },
    {
      name: 'Borrowed Rain', short: 'Rain', plate: 'Oru  /  Memory',
      description: 'For the Oru, anything a living eye remembers is still happening. The clouds left six centuries ago. It is raining in three eyes.',
      alt: 'Three green eyes suspended in a storm. A single drop hangs below them.',
      clue: 'We found thirty generations inside the note. Before each voice failed, a newborn took up its breath.'
    },
    {
      name: 'The Echo Loom', short: 'Echo', plate: 'Oss  /  Distance',
      description: 'An Oss has a mouth on each of two worlds. It measures a second by how long a flash of light takes to cross its body and come back.',
      alt: 'Two blue horns face each other. Gold and blue threads trace the two legs of the trip.',
      clue: 'The Vey settled a little moon 500 light-years away. A thousand years is just long enough for a question to get there and an answer to get back.'
    },
    {
      name: 'The Long Heart', short: 'Heart', plate: 'Vey  /  Belonging',
      description: 'The Vey shared one heart across three worlds. Each beat began with a question. The heart stayed open until everyone had answered.',
      alt: 'Three orbiting worlds feed a many-chambered rose heart. Each reply lights another world.',
      clue: 'The Vey could have had a heartbeat every sixteen years. They waited another 984 for one small nursery. <strong>“Are we still everyone?”<br>“Now we are.”</strong><em>Behind the glass, the orchid grew a second petal.</em>'
    }
  ];
  const initial = [
    () => ({seen:[false,false,false], sun:null, repeat:false}),
    () => ({path:[]}),
    () => ({eyes:[true,true,true], last:null}),
    () => ({gap:150, moved:false, matched:false}),
    () => ({phase:0, test:false})
  ];
  let models = initial.map(make => make());
  let found = clocks.map(() => false);
  let page = 0;
  let drag = null;
  const count = list => list.filter(Boolean).length;
  const isLocked = i => i === 4 && !found.slice(0,4).every(Boolean);
  const ordinal = i => '0' + (i+1);
  const number = value => value.toLocaleString('en-US');
  const years = value => number(value) + (value === 1 ? ' year' : ' years');
  const text = (id, value) => { byId(id).textContent = value; };
  const announce = msg => text('announcement', msg);
  const option = (i,key,name,tone,active=false,style='option') =>
    `<button type="button" class="${style}${active ? ' selected' : ''}" data-press="${i}" style="--tone:${tone}">${icon(key)}<span>${name}</span></button>`;

  const sunNames = ['Ember','Tide','Ghost'];
  const light = [
    'Ember smells of hot iron. A petal uncurls.',
    'Tide is a colour the eye can hear.',
    'Ghost gives the shadow a colour of its own.'
  ];
  const branches = [
    [['root','Take root'],['fin','Grow fins']],
    [['bell','Sing'],['city','Shelter']],
    [['ice','Follow ice'],['fire','Dive for fire']]
  ];
  const destinies = [
    'You become a bell tree. A forest learns to ring in the wind.',
    'A thousand small citizens move into your hollow bones.',
    'You learn to read the sea through the feet of skaters.',
    'In the dark you tend a garden of small volcanoes.'
  ];
  const eyeNames = ['Cliff','Nest','Sea'];
  const memories = [
    'The cliff forgets the taste of wet stone.',
    'The nest forgets the weight of a drop.',
    'The sea forgets the sound of the sky coming home.'
  ];
  const wait = [
    'Send a question to all three worlds.',
    'The city answers. Two worlds are silent.',
    'The reef joins in. One world is still silent.',
    'A child answers from the outer moon.',
    ''
  ];
  const replies = [
    'The three valves are dark.',
    '“Here,” say the streets, all at once.',
    '“Here,” say the gardens under the sea.',
    'A little voice, out of tune. “I’m here too.”',
    'One beat. Every voice still inside it.'
  ];
  const dial = `
    <div id="range-wrap">
      <div class="range-head">
        <label for="distance">Mouths apart</label>
        <output for="distance" id="apart"></output>
      </div>
      <input type="range" min="50" max="750" step="50" id="distance" aria-describedby="prompt">
      <div class="ends" aria-hidden="true"><span>50 ly</span><span>750 ly</span></div>
    </div>`;

  // Keep the five experiments independent. A rewind only changes one model.
  function read(s) {
    switch (page) {
      case 0: {
        const days = count(s.seen);
        return {
          reading: days + (days === 1 ? ' day old' : ' days old'),
          prompt: days === 3 ? 'Try a familiar sunrise.' : 'Show the orchid three different suns.',
          controls: sunNames.map((name,i) => option(i,s.seen[i]?'check':sunKey[i],name,suns[i],s.seen[i])).join(''),
          response: s.repeat ? 'A familiar dawn. No time passes.' : days === 3 ? 'Three days old in the space of a breath.' : days ? light[s.sun] : 'The eye has never seen the sky.',
          started: days > 0, solved: days === 3
        };
      }
      case 1: {
        const steps = s.path.length, first = s.path[0];
        const phrases = [
          'Choose a body. Two futures will disappear.',
          first ? 'Where will you swim?' : 'What will your branches do?',''
        ];
        return {
          reading: ['4 possible lives','2 possible lives','1 possible life'][steps],
          prompt: phrases[steps],
          controls: steps === 2 ? '' : branches[steps ? 1+first : 0].map(([key,name],i)=>option(i,key,name,tones[1])).join(''),
          response: steps === 2 ? destinies[2*first+s.path[1]]
            : steps ? first ? 'You forget the patience of roots.' : 'You forget how the open sea felt.'
            : 'You remember being a forest. You remember being a fish.',
          started: steps > 0, solved: steps === 2
        };
      }
      case 2: {
        const open = count(s.eyes);
        return {
          reading: open ? open + (open === 1 ? ' living memory' : ' living memories') : '600 years pass',
          prompt: open ? 'Close all three eyes to let the rain end.' : '',
          controls: open ? eyeNames.map((name,i)=> option(i,s.eyes[i]?'eye':'shut',name,tones[2],!s.eyes[i])).join('') : '',
          response: !open ? 'The last drop lands. The river is a canyon.'
            : s.last === null ? 'An open eye can lend its rain to another.'
            : s.eyes[s.last] ? 'The eye borrows the storm again.' : memories[s.last],
          started: s.last !== null, solved: !open
        };
      }
      case 3: {
        return {
          reading: years(2*s.gap) + ' per second',
          prompt: s.matched ? 'Match found. Try another distance or follow the signal.' : 'Slide the mouths apart. Match the 1,000-year beat.',
          controls: dial,
          response: s.gap === 500 ? 'Light spends 500 years each way.'
            : s.matched ? 'Here, a second lasts '+years(Math.abs(1000-2*s.gap))+(s.gap < 500 ? ' less.' : ' longer.')
            : !s.moved ? 'Light has to make the journey twice.'
            : years(Math.abs(1000-2*s.gap)) + (s.gap < 500 ? ' too short. Widen the gap.' : ' too long. Bring them closer.'),
          started: s.moved, solved: s.matched
        };
      }
      case 4: {
        const turn = s.phase;
        const buttons = [
          option(0,'pulse','Send the question',tones[4],false,'primary'),
          option(0,'listen','Keep listening',tones[4],false,'primary') +
            option(1,'pulse',s.test ? 'Undo beat' : 'Try a beat',tones[4],false,'secondary'),
          option(0,'pulse','Let the heart beat',tones[4],false,'primary')
        ];
        return {
          reading: turn === 4 ? '1,000 years · 1 beat' : s.test ? years(turn === 1 ? 2 : 16) + ' · ' + turn + '/3 worlds' : 'Year ' + number([0,2,16,1000][turn]) + ' · ' + turn + '/3 replies',
          prompt: s.test ? 'What if the heart closed early?' : wait[turn],
          controls: turn === 4 ? '' : buttons[turn === 0 ? 0 : turn === 3 ? 2 : 1],
          response: s.test ? turn === 1 ? 'A two-year beat. The city wakes up alone. Keep listening to hear the others.'
            : 'A sixteen-year beat. On a distant moon, a nursery goes quiet. There is still time to wait.' : replies[turn],
          started: turn > 0, solved: turn === 4
        };
      }
    }
  }

  function nav() {
    text('tally',count(found)+'/5');
    byId('notes').setAttribute('aria-label','Open notes, '+count(found)+' of 5 discoveries');
    collection.innerHTML = clocks.map((clock,i) => {
      const locked = isLocked(i);
      return `<button type="button" data-page="${i}" style="--tone:${tones[i]}"
        class="${found[i] ? 'found' : ''}" ${page === i ? 'aria-current="page"' : ''}
        aria-label="${i+1}. ${clock.name}${locked ? ', locked. View requirements' : found[i] ? ', discovered' : ''}"
        title="${clock.name} (${i+1})${locked ? ' · Discover the first four clues to open' : ''}">
        ${sigil(i)}<span class="nav-name"><span class="number">${ordinal(i)}${found[i] ? icon('check') : locked ? icon('lock') : ''}</span>${clock.short}</span>
      </button>`;
    }).join('');
  }

  function paint(reason = 'open') {
    const clock = clocks[page], s = models[page], view = read(s);
    const first = view.solved && !found[page], wasHidden = reveal.hidden;
    const wasFocused = controls.contains(document.activeElement);
    const focusIndex = wasFocused && document.activeElement.dataset.press;
    if (view.solved) found[page] = true;
    if (reason === 'open' || first) nav();
    if (reason === 'open') {
      document.documentElement.style.setProperty('--accent', tones[page]);
      text('plate',ordinal(page)+'  ·  '+clock.plate);
      text('name',clock.name);
      text('description',clock.description);
      art.setAttribute('role','img');
      art.classList.toggle('adjustable',page === 3);
    }
    const alt = page === 2 && view.solved ? 'Three closed eyes above a dry canyon.' : clock.alt;
    art.setAttribute('aria-label',alt+' '+view.reading+'.');
    art.innerHTML = draw(page,s);
    text('reading',view.reading);
    text('prompt',view.prompt);
    text('response',view.response);
    // Keep the same native range input during a drag or a key repeat.
    if (page !== 3 || !byId('distance')) controls.innerHTML = view.controls;
    if (page === 3) {
      const range = byId('distance');
      range.value = s.gap;
      range.style.setProperty('--fill',((s.gap-50)/7)+'%');
      range.setAttribute('aria-valuetext',s.gap+' light-years apart, '+years(2*s.gap)+' per second');
      text('apart',s.gap+' light-years');
    } else if (page === 2) {
      controls.querySelectorAll('button').forEach((button,i) => {
        button.title = (s.eyes[i]?'Close ':'Reopen ')+eyeNames[i].toLowerCase()+' eye';
        button.setAttribute('aria-label',button.title);
      });
    } else if (page === 0) {
      controls.querySelectorAll('button').forEach((button,i) => {
        button.setAttribute('aria-label',sunNames[i]+' sun'+(s.seen[i]?', already seen':''));
      });
    }
    rewind.hidden = !view.started;
    reveal.hidden = !view.solved;
    if (view.solved) {
      text('label',page === 4 ? 'The meaning of the pulse' : 'Signal note  /  '+ordinal(page));
      byId('discovery').innerHTML = clock.clue;
      const all = found.every(Boolean);
      next.innerHTML = (all ? 'Read all five notes' : isLocked(4) ? 'Next clock' : 'Open the heart') + icon('arrow');
    }
    if (reason === 'open') return;
    if (reason === 'rewind') {
      controls.querySelector('button,input')?.focus({preventScroll:true});
    } else if (wasFocused && page !== 3) {
      const replacement = controls.querySelector('[data-press="'+focusIndex+'"]') || controls.querySelector('button') || next;
      replacement.focus({preventScroll:true});
    }
    const change = view.solved && wasHidden;
    const clue = change ? ' '+byId('discovery').innerText : '';
    announce([reason === 'rewind' ? 'Clock rewound.' : '',view.reading,view.prompt,view.response,clue].filter(Boolean).join(' '));
    if (change && page !== 3) reveal.scrollIntoView({block:'nearest'});
  }
  function visit(i, move = true) {
    if (!clocks[i]) return;
    if (isLocked(i)) { openNotes(true); return; }
    stopDrag();
    if (book.open) book.close();
    page = i;
    paint();
    if (move) {
      byId('name').focus({preventScroll:true});
      window.scrollTo(0,0);
      announce(clocks[i].name+'. '+byId('reading').textContent+'. '+byId('prompt').textContent);
    }
  }
  function press(key) {
    const s = models[page];
    switch (page) {
      case 0:
        s.repeat = s.seen[key];
        s.seen[key] = true;
        s.sun = key;
        break;
      case 1:
        if (s.path.length === 2) return;
        s.path.push(key);
        break;
      case 2:
        if (!s.eyes.some(Boolean)) return;
        s.eyes[key] = !s.eyes[key];
        s.last = key;
        break;
      case 4:
        if (s.phase >= 4) return;
        if (key === 1) s.test = !s.test;
        else { s.test = false; s.phase++; }
        break;
      default: return;
    }
    paint('action');
  }
  function setGap(gap) {
    const s = models[3];
    if (page !== 3 || gap === s.gap) return;
    s.gap = gap;
    s.moved = true;
    if (gap === 500) s.matched = true;
    paint('adjust');
  }
  function adjustArt(e) {
    if (!drag || drag.id !== e.pointerId || page !== 3) return;
    const x = Math.abs((e.clientX-drag.left)*620/drag.width-310);
    setGap(Math.max(50,Math.min(750,50*Math.round((x-60)/10.5))));
  }
  function stopDrag() {
    if (drag && art.hasPointerCapture(drag.id)) art.releasePointerCapture(drag.id);
    drag = null;
  }
  art.addEventListener('pointerdown', e => {
    if (page !== 3 || !e.isPrimary || e.button !== 0) return;
    const {left,width} = art.getBoundingClientRect();
    drag = {id:e.pointerId,left,width};
    art.setPointerCapture(e.pointerId);
    adjustArt(e);
  });
  art.addEventListener('pointermove', adjustArt);
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    art.addEventListener(type, e => { if (drag?.id === e.pointerId) stopDrag(); });
  }
  for (const area of [art,controls]) {
    area.addEventListener('click', e => {
      const button = e.target.closest('[data-press]');
      if (button) press(Number(button.dataset.press));
    });
  }
  controls.addEventListener('input',e => {
    if (e.target.id === 'distance') setGap(e.target.valueAsNumber);
  });
  collection.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button) visit(Number(button.dataset.page));
  });
  next.addEventListener('click',() => {
    if (found.every(Boolean)) { openNotes(); return; }
    for (let j = 1; j <= clocks.length; j++) {
      const i = (page+j)%clocks.length;
      if (!found[i] && !isLocked(i)) { visit(i); return; }
    }
  });
  rewind.addEventListener('click',() => {
    stopDrag();
    models[page] = initial[page]();
    paint('rewind');
    if (window.innerWidth <= 760) window.scrollTo(0,0);
  });

  function pausePlates() {
    document.documentElement.classList.toggle('paused',document.hidden || book.open);
    if (document.hidden || book.open) stopDrag();
  }
  function modal(markup) {
    byId('contents').innerHTML = markup;
    if (!book.open) book.showModal();
    book.scrollTop = 0;
    book.querySelector('.close').focus({preventScroll:true});
    pausePlates();
  }
  function openNotes(locked = false) {
    const title = locked ? 'The heart is sealed' : found[4] ? 'Are we still everyone?' : 'One beat in a millennium';
    const intro = found[4]
      ? 'Five clocks translated a single heartbeat. Revisit any of them to try a different life or listen again.'
      : 'The Vey left a signal that rose and fell like a heartbeat, once every thousand years. Four other species lent us their clocks. Use them in any order to open the Vey heart.';
    const entries = clocks.map((c,i) => `<li style="--tone:${tones[i]}">
        <button type="button" data-visit="${i}">${ordinal(i)} · ${c.name}${icon(isLocked(i)?'lock':'arrow')}</button>
        ${found[i] ? '<p>'+c.clue+'</p>' : '<p class="pending">'+(isLocked(i)?'Discover all four signal notes first.':'Try this clock to reveal its note.')+'</p>'}
      </li>`).join('');
    modal(`<div class="overline">Field notes · ${count(found)}/5</div>
      <h2 id="dialog-title">${title}</h2><p class="prose">${intro}</p>
      <ol class="records">${entries}</ol>
      <p class="keys">Touch the suns, seeds, eyes or heart, or drag the loom. The buttons and slider do the same things.</p>
      <p class="keys">Select a clock with 1–5. Use Tab and Enter to operate it, or the arrow keys on the loom. N opens these notes. Escape closes them.</p>
      <p class="keys">Rewind keeps your notes. Restart or reload to clear this visit. Nothing is saved to disk.</p>
      <div class="foot"><button type="button" data-close class="primary">Back to the clocks</button></div>`);
  }
  function askRestart() {
    modal(`<div class="overline">New visit</div><h2 id="dialog-title">Restart the exhibition?</h2>
      <p class="prose">This clears all five clocks and the notes from this visit. You can rewind a single clock without losing any notes.</p>
      <div class="foot"><button type="button" data-close class="secondary">Keep exploring</button><button type="button" data-confirm class="primary">Restart all</button></div>`);
  }
  book.addEventListener('click', e => {
    const target = e.target.closest('button');
    if (e.target === book || target?.matches('.close,[data-close]')) { book.close(); return; }
    if (!target) return;
    if (target.hasAttribute('data-visit')) {
      const i = Number(target.dataset.visit);
      if (isLocked(i)) { openNotes(true); return; }
      visit(i);
    } else if (target.hasAttribute('data-confirm')) {
      models = initial.map(make=>make());
      found = clocks.map(()=>false);
      visit(0);
    }
  });
  book.addEventListener('close',pausePlates);
  byId('notes').addEventListener('click',()=>openNotes());
  byId('question').addEventListener('click',()=>openNotes());
  byId('restart').addEventListener('click',askRestart);
  document.addEventListener('visibilitychange',pausePlates);
  document.addEventListener('keydown', e => {
    if (book.open || e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.isComposing) return;
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); visit(Number(e.key)-1); }
    else if (e.key.toLowerCase() === 'n' || e.key === '?') { e.preventDefault(); openNotes(); }
  });
  visit(0,false);
  pausePlates();
})();

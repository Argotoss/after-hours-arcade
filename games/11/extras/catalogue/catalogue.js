(() => {
  'use strict';
  const cases = window.ProvenanceFiles;
  const {plate, register, autograph} = window.ProvenanceArt;
  const $ = id => document.getElementById(id);
  const tabs = ['Paintings','Signatures','Sale records'];
  const symbols = ['art','pen','sales'];
  const letters = ['A','B','C'];
  const key = 'ninth-thief.provenance.v1';
  const icon = (id,extra='') => `<svg class="icon ${extra}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;
  const pad = n => String(n).padStart(2,'0');
  const dialog = $('dialog');
  const page = $('page');
  const blank = () => ({attempts:0,hints:0,solved:false,best:0});
  const first = () => ({version:1,current:0,tab:0,files:cases.map(blank)});
  const inRange = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  let storage = true;
  function read() {
    let raw;
    try {
      raw = localStorage.getItem(key);
    } catch {
      storage = false;
    }
    if (!raw || raw.length > 3000) return first();
    try {
      const data = JSON.parse(raw);
      if (data.version !== 1 || !inRange(data.current,cases.length-1) || !inRange(data.tab,2) ||
          !Array.isArray(data.files) || data.files.length !== cases.length) return first();
      const files = [];
      for (const f of data.files) {
        if (!f || !inRange(f.attempts,999) || !inRange(f.hints,2) || !inRange(f.best,2) ||
            typeof f.solved !== 'boolean' || (f.solved && !f.best) ||
            (files.length && !files[files.length-1].best && (f.best || f.attempts || f.hints))) return first();
        files.push({attempts:f.attempts,hints:f.hints,solved:f.solved,best:f.best});
      }
      if (data.current && !files[data.current-1].best) return first();
      return {version:1,current:data.current,tab:data.tab,files};
    } catch {
      return first();
    }
  }
  let state = read();
  let view = '';
  let selected = 0;
  let evidence = [];
  let returnTo = null;
  let activeTab = 0;
  const current = () => cases[state.current];
  const file = () => state.files[state.current];
  const count = () => state.files.filter(f=>f.best).length;
  const golds = () => state.files.filter(f=>f.best===2).length;

  function status() {
    $('save-status').innerHTML = storage ? icon('check')+'Saved locally' : 'Session only · saving unavailable';
    $('progress').textContent = count()+'/'+cases.length;
    $('cases').setAttribute('aria-label',`Casebook, ${count()} of ${cases.length} solved`);
  }
  function save() {
    try {
      localStorage.setItem(key,JSON.stringify(state));
      storage = true;
    } catch {
      storage = false;
    }
    status();
  }
  const action = (name,label,kind='',args='') =>
    `<button class="action ${kind}" data-do="${name}" ${args}>${label}</button>`;
  const actions = html => '<div class="dialog-actions">'+html+'</div>';
  const badge = n => '<span class="letter">'+letters[n]+'</span>';
  const heading = (over,title) =>
    `<p class="overline">${over}</p><h2 id="dialog-title" tabindex="-1">${title}</h2>`;
  const note = text => `<p class="note">${text}</p>`;
  const caseNumber = () => 'Case '+pad(state.current+1)+' of '+pad(cases.length);
  const numberOfProofs = () => current().proof.length;
  const sealText = best => best===2?'Gold seal':'Solved';
  const nextText = () => state.current===cases.length-1?'Finish investigation':'Next case';
  const next = () => action('next',nextText()+icon('next'),'brass');

  function marks(work) {
    const hand = register[work.hand];
    return `<span class="document marks" aria-hidden="true">
      <span class="specimen"><span class="micro">On the panel</span>${autograph(work.hand,work.altered)}</span>
      <span class="specimen"><span class="micro">Guild register · ${hand.studio}</span>${autograph(work.hand)}</span>
    </span>`;
  }
  const lot = n => String(103 + state.current*21 + n*6);
  function sale(work,n) {
    return `<span class="document record" aria-hidden="true">
      <span class="folio"><span>Lot ${lot(n)}</span><span>Sale ledger</span></span>
      <span class="record-section"><span class="micro">Auction buyer</span>
      <strong><b>${work.year}</b>${work.buyer}</strong></span>
      <span class="record-section"><span class="micro">Museum donor</span>
      <strong><b>${work.received}</b>${work.donor}</strong></span>
      <span class="repair">${work.repair?'Repair · '+work.repair:'No repairs recorded.'}</span>
    </span>`;
  }
  function framed(n,tab,zoom=false) {
    const work = current().works[n];
    const corners = [0,1,2,3].map(i=>`<svg class="corner c${i}" aria-hidden="true" viewBox="0 0 64 64"><use href="#corner"/></svg>`).join('');
    const picture = tab===0
      ? '<span class="print">'+plate(work.plate,(zoom?'detail':'wall')+n)+'</span>'
      : tab===1 ? marks(work) : sale(work,n);
    return '<span class="frame">'+corners+picture+'</span>';
  }
  function literal(w,tab) {
    if (tab===0) return w.seen;
    if (tab===1) {
      const hand = register[w.hand];
      return `The ${hand.studio} mark on the panel ends with ${w.altered?hand.altered:hand.correct}. The guild specimen ends with ${hand.correct}.`;
    }
    return `${w.buyer} bought the work in ${w.year}. The museum received it from ${w.donor} in ${w.received}. ${w.repair?'Repair recorded. '+w.repair:'No repairs recorded.'}`;
  }
  function caption(w,tab) {
    if (tab===0) return w.caption;
    if (tab===1) {
      const hand = register[w.hand];
      return `${hand.studio} workshop. The registered flourish ends with ${hand.correct}.`;
    }
    if (state.current===3) return 'Only the listed repair was approved. Check the work against its original entry.';
    return `The buyer, ${w.buyer}, must appear as donor in a later year.`;
  }
  function card(w,n) {
    const copy = current().suspect===n;
    const result = `<div class="outcome ${copy?'copy':''}">${icon(copy?'flag':'check')}${copy?'Copy identified':'Original'}</div>`;
    return `<article class="exhibit" aria-labelledby="name${n}">
      <button class="inspect" data-do="inspect" data-n="${n}" aria-label="Inspect ${letters[n]}, ${w.title}, ${tabs[state.tab]}" aria-describedby="seen${n}" aria-keyshortcuts="${n+1}" aria-haspopup="dialog" title="Inspect ${w.title} (${n+1})">
        ${framed(n,state.tab)}<span class="glass">${icon('zoom')}</span>
      </button>
      <span class="sr" id="seen${n}">${literal(w,state.tab)}</span>
      <div class="label">
        <div class="identity">${badge(n)}<h3 id="name${n}">${w.title}</h3></div>
        <p>${caption(w,state.tab)}</p>
        ${file().solved?result:`<button class="flag" data-do="report" data-n="${n}" aria-label="Flag ${letters[n]}, ${w.title} as the copy" aria-keyshortcuts="${letters[n]}" aria-haspopup="dialog" title="Report exhibit ${letters[n]} (${letters[n]})">${icon('flag')}Flag as copy</button>`}
      </div>
    </article>`;
  }
  function draw() {
    status();
    const solved = file().solved;
    $('case-number').textContent = caseNumber()+'   ·   '+current().room;
    $('case-name').textContent = current().title;
    $('briefing').textContent = solved ? 'Case solved. Review the evidence or continue the investigation.' : current().brief;
    tabs.forEach((name,i)=>{
      const tab = $('tab'+i);
      tab.setAttribute('aria-selected',String(i===state.tab));
      tab.tabIndex = i===state.tab ? 0 : -1;
    });
    $('exhibits').setAttribute('aria-labelledby','tab'+state.tab);
    $('exhibits').innerHTML = current().works.map(card).join('');
    $('below').innerHTML = solved ? '<p>'+icon('check')+' Case closed</p>'+next() : '';
    const hint = $('hint-button');
    hint.innerHTML = icon(solved?'book':'hint')+'<span>'+(solved?'Finding':'Hint')+'</span>';
    hint.title = solved?'Read the finding (H)':'Request a hint (H)';
    hint.setAttribute('aria-label',solved?'Read the finding':'Request a hint');
  }
  function changeTab(n,focus=false) {
    if (view==='lens') {
      activeTab=n;
      inspect(selected,true);
      page.querySelector('[data-do="lens-tab"][data-n="'+n+'"]').focus({preventScroll:true});
      return;
    }
    if (n!==state.tab) {
      const focused=document.activeElement;
      const previous = focused.closest('#exhibits button');
      state.tab=n;
      save();
      draw();
      $('announce').textContent = tabs[n]+' displayed for all three exhibits.';
      if (previous && !focus) {
        $('exhibits').querySelector('[data-do="'+previous.dataset.do+'"][data-n="'+previous.dataset.n+'"]').focus({preventScroll:true});
      }
    }
    if (focus) $('tab'+n).focus({preventScroll:true});
  }
  function show(kind,html) {
    if (!dialog.open) returnTo=document.activeElement;
    view=kind;
    dialog.classList.toggle('lens',kind==='lens');
    page.innerHTML=html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    $('dialog-title').focus({preventScroll:true});
  }
  function dismiss(focusHeading=false) {
    view='';
    if (dialog.open) dialog.close();
    if (focusHeading) {
      $('case-name').focus({preventScroll:true});
      window.scrollTo(0,0);
    } else if (returnTo?.isConnected) {
      returnTo.focus({preventScroll:true});
    } else {
      $('case-name').focus({preventScroll:true});
    }
    returnTo=null;
  }
  function inspect(n,keep=false) {
    selected=n;
    if (!keep) activeTab=state.tab;
    const w=current().works[n];
    const buttons=tabs.map((name,i)=>
      `<button data-do="lens-tab" data-n="${i}" aria-pressed="${i===activeTab}" class="${i===activeTab?'active':''}">${icon(symbols[i])}${name}</button>`
    ).join('');
    const flag = file().solved ? action('finding','Read finding') : action('report',icon('flag')+'Flag as copy','','data-n="'+n+'"');
    show('lens',
      heading('Exhibit '+letters[n]+' · '+current().room,w.title)+
      `<div class="tabs" role="group" aria-label="Evidence for ${w.title}">${buttons}</div>
      <div class="detail">
        <div id="magnifier" class="magnifier" role="region" aria-label="Detail of ${w.title}" aria-describedby="zoom-help">${framed(n,activeTab,true)}</div>
        <div class="zoom-controls"><button data-do="zoom" id="zoom-toggle" aria-controls="magnifier" aria-pressed="false">${icon('zoom')}2× zoom</button>
        <span id="zoom-help">Enlarge for a closer look</span></div>
      </div>
      <div class="description"><span class="evidence-label">${['On display','Signature details','Transfer details'][activeTab]}</span>
      <p>${literal(w,activeTab)}</p>`+
      (activeTab===0?'<span class="evidence-label">Catalogue note</span><p>'+w.caption+'</p>':'')+
      '</div>'+actions(
        action('prev-work',icon('next','back-icon')+'Previous','alt step','aria-label="Previous exhibit"')+
        flag+action('next-work','Next'+icon('next'),'alt step','aria-label="Next exhibit"')
      ));
  }
  function zoom() {
    const box=$('magnifier');
    const large=box.classList.toggle('enlarged');
    $('zoom-toggle').setAttribute('aria-pressed',String(large));
    $('zoom-help').textContent=large?'Drag or use arrow keys to pan':'Enlarge for a closer look';
    box.tabIndex=large?0:-1;
    box.scrollLeft=large?(box.scrollWidth-box.clientWidth)/2:0;
    box.scrollTop=large?(box.scrollHeight-box.clientHeight)/2:0;
    (large?box:$('zoom-toggle')).focus({preventScroll:true});
  }
  // Touch and trackpad users get native scrolling. For a mouse, grab and
  // drag the enlarged print without changing the document scroll position.
  page.addEventListener('pointerdown',event=>{
    const box=event.target.closest('.magnifier.enlarged');
    if (!box || event.pointerType!=='mouse' || event.button!==0) return;
    event.preventDefault();
    box.setPointerCapture(event.pointerId);
    box.focus({preventScroll:true});
    const x=event.clientX+box.scrollLeft, y=event.clientY+box.scrollTop;
    const pan=move=>{
      if (move.pointerId!==event.pointerId || document.hidden) return;
      box.scrollLeft=x-move.clientX;
      box.scrollTop=y-move.clientY;
    };
    box.addEventListener('pointermove',pan);
    box.addEventListener('lostpointercapture',()=>box.removeEventListener('pointermove',pan),{once:true});
  });
  function report(n) {
    const fromLens=view==='lens';
    if (file().solved) return finding();
    selected=n;
    const two=numberOfProofs()===2;
    evidence = two?[]:[fromLens?activeTab:state.tab];
    const choices=tabs.map((name,i)=>`<button class="choice" data-do="proof" data-n="${i}" aria-pressed="${evidence.includes(i)}">
      ${icon(symbols[i])}${name}<span class="tick">${icon('check')}</span></button>`).join('');
    show('report',heading('File a finding · Exhibit '+letters[n],current().works[n].title)+
      `<p>Which ${two?'two sources expose':'source exposes'} this copy?</p>`+
      note(two?'Select two kinds of evidence. A single error is allowed on an original.':
        state.current===3?'Cite the undocumented difference itself. Use the sale slip to rule out authorised repairs.':'Select the evidence that contradicts the archive.')+
      '<div class="choices" role="group" aria-label="Evidence to cite">'+choices+'</div>'+
      actions(action('close','Keep looking','alt')+action('submit',icon('pen')+'Seal report','seal','id="submit"'+(evidence.length!==numberOfProofs()?' disabled':''))));
  }
  function proof(n) {
    if (numberOfProofs()===1) evidence=[n];
    else if (evidence.includes(n)) evidence=evidence.filter(i=>i!==n);
    else evidence=[...evidence.slice(-1),n];
    page.querySelectorAll('[data-do="proof"]').forEach((el,i)=>el.setAttribute('aria-pressed',String(evidence.includes(i))));
    $('submit').disabled=evidence.length!==numberOfProofs();
  }
  function submit() {
    if (view!=='report' || evidence.length!==numberOfProofs() || file().solved) return;
    const f=file();
    if (selected===current().suspect && current().proof.every(i=>evidence.includes(i))) {
      f.solved=true;
      f.best=Math.max(f.best,(!f.attempts && !f.hints)?2:1);
      save();
      draw();
      finding();
    } else {
      f.attempts=Math.min(999,f.attempts+1);
      save();
      const suggestions=[
        'Check the number and shape of the objects mentioned in the catalogue note.',
        'The broad strokes can look alike. Compare the small marks at the end of each signature.',
        'A direct gift must come from the buyer, after the auction.',
        'A repair can explain a discrepancy. Cite only the change that the studio did not approve.',
        'An original may have one error. Check for two different kinds of discrepancy on a single panel.'
      ];
      show('retry',heading('Report returned','The evidence falls short')+
        '<p>The archive cannot support that finding. The exhibit and the cited evidence must both be correct.</p>'+
        note(suggestions[state.current])+actions(action('hint','Get a hint','alt')+action('close','Review evidence'+icon('next'))));
    }
  }
  function stamp(perfect) {
    const flutes=Array.from({length:24},(_,i)=>
      `<path transform="rotate(${i*15} 42 42)" d="M39 9Q42 -1 45 9L44 14H40Z" fill="currentColor"/>`).join('');
    return `<svg class="stamp ${perfect?'gilded':''}" viewBox="0 0 84 84" aria-hidden="true">
      ${flutes}<circle cx="42" cy="42" r="34" fill="currentColor"/>
      <g fill="none" stroke="#ffe8a6"><circle cx="42" cy="42" r="30" stroke-width="1.5"/>
        <circle cx="42" cy="42" r="26" stroke-width="2.7" stroke-dasharray="1 3.08"/>
        <path d="M20 42Q42 18 64 42Q42 66 20 42Z" stroke-width="1.7"/>
        <path d="M42 20V27M42 57V64M28 25L32 30M56 25L52 30M28 59L32 54M56 59L52 54" stroke-width="1.6"/>
      </g>
      <circle cx="42" cy="42" r="10" fill="#ffe8a6"/><path d="M42 33 44 40 50 42 44 44 42 51 40 44 34 42 40 40Z" fill="currentColor"/>
    </svg>`;
  }
  function finding() {
    if (!file().solved) return;
    const f=current();
    const perfect=!file().attempts && !file().hints;
    show('finding',heading(caseNumber()+' · Closed',f.works[f.suspect].title)+
      stamp(perfect)+'<p><span class="medal">'+icon(perfect?'star':'check')+(perfect?'Gold seal':'Copy identified')+'</span></p>'+
      '<p>'+f.reason+'</p><p class="ending note-line">'+f.ending+'</p>'+
      actions(action('review','Review exhibits','alt')+next()));
  }
  function hint(reveal=false) {
    if (file().solved) return finding();
    const f=file();
    if (reveal && f.hints<2) {
      f.hints++;
      save();
    }
    const intro=!f.hints;
    const body=intro?'<p>The registrar has left two clues for this case.</p>'+
      note('Opening a clue gives up the gold seal for this attempt. You can still solve the case and replay it later.'):
      current().hints.slice(0,f.hints).map(text=>'<p>'+text+'</p>').join('');
    show('hint',heading(caseNumber(),intro?'A note from the registrar':'Clue '+f.hints+' of 2')+
      body+actions(action('close','Return to exhibits',f.hints===2?'':'alt')+
        (f.hints<2?action('reveal',icon('hint')+(intro?'Open first clue':'Open second clue')):'')));
  }
  function book() {
    const list=cases.map((c,i)=>{
      const best=state.files[i].best;
      const locked=i>0 && !state.files[i-1].best;
      const label=locked?'Locked':best?sealText(best):'Open case';
      return `<button data-do="open" data-n="${i}" class="case-nav ${i===state.current?'current':''}" ${locked?'disabled':''}>
        <span class="digit">${pad(i+1)}</span><span>${c.title}<small>${label}${i===state.current?' · current':''}</small></span>
        ${locked?'':icon(best===2?'star':best?'check':'next')}</button>`;
    }).join('');
    show('book',heading('Museum archive · '+count()+' of '+cases.length+' solved','Casebook')+
      '<p class="ending">'+current().story+'</p><div class="choices">'+list+'</div>'+
      note('Earn a gold seal by solving a case on the first report without opening a hint. Your best seal survives a replay.')+
      actions(action('reset','Restart options','alt')+action('close','Back to desk')));
  }
  function begin(i,replay=false) {
    if (!inRange(i,cases.length-1) || (i && !state.files[i-1].best)) return;
    if (replay) state.files[i]={...blank(),best:state.files[i].best};
    if (state.current!==i || replay) state.tab=0;
    state.current=i;
    save();
    draw();
    dismiss(true);
  }
  function finish() {
    const complete=golds()===cases.length;
    show('finish',heading('Office of Provenance · Final report',complete?'Keeper of the archive':'The gallery is whole')+
      stamp(complete)+'<p><span class="medal">'+icon('star')+golds()+' of '+cases.length+' gold seals</span></p>'+
      '<p>All fifteen panels are accounted for. Five copies go into the study collection, each with a small red label bearing your finding.</p>'+
      '<p class="ending">At midnight the keeper counts the chimes. There are nine again.</p>'+
      note(complete?'Every case closed on the first report, unaided.': 'Open a solved case and choose Restart to try for its gold seal.')+
      actions(action('review','Review gallery','alt')+action('cases',icon('book')+'Casebook')));
  }
  function reset(all=false) {
    show('reset',heading('Restart',all?'Clear the entire casebook?':'Restart this case?')+
      (all?'<p>All five files, including their gold seals, will be cleared on this device. This cannot be undone.</p>':
        '<p>Start <em>'+current().title+'</em> again with no failed reports or hints. Your best seal and other cases will be kept.</p>')+
      actions(action('close','Cancel','alt')+(all?action('clear','Clear all cases','seal'):action('restart','Restart case')))+
      (all?'':'<div class="note-line">'+action('reset-all','Reset entire casebook…','alt')+'</div>'));
  }
  function guide() {
    show('help',heading('The Ninth Thief · Field guide','How to play')+
      '<p>Someone has replaced one work in each room. You are the museum’s last examiner before opening time.</p>'+
      '<div class="guide"><p><b>Read the brief.</b> Use the evidence tabs to compare all three exhibits. Open any frame to enlarge it and read a description.</p>'+
      '<p><b>Look for a contradiction.</b> Compare scenes with the catalogue and signatures with the guild register. A sale buyer must donate the same panel in a later year. Check any repair notes.</p>'+
      '<p><b>Flag the copy.</b> Choose the evidence that proves it, then seal your report. Later cases add exceptions. The final case needs two sources.</p></div>'+
      note('There is no timer or limit on retries. A first report with no hints earns a gold seal. Open the casebook for the story and your best results.')+
      '<details><summary>Keyboard controls</summary>'+
      note('<kbd>←</kbd> <kbd>→</kbd> Change evidence · <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> Inspect a frame · <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> Flag a work')+
      note('<kbd>K</kbd> Casebook · <kbd>H</kbd> Hint or finding · <kbd>R</kbd> Restart · <kbd>?</kbd> Guide · <kbd>Esc</kbd> Close')+
      note('Use Tab and Shift + Tab to move through controls. Press Enter or Space to activate a button. When the 2× detail has focus, use arrow keys to pan.')+
      '</details><details><summary>Local saving</summary>'+
      note('Only this casebook is saved in this browser when storage is available. Private browsing and local files may allow session-only progress. Restart options include a full reset.')+
      '</details>'+actions(action('close','Back to the gallery'+icon('next'))));
  }

  const commands = {
    tab:n=>changeTab(n,true),
    inspect:n=>inspect(n),
    'lens-tab':n=>changeTab(n),
    'prev-work':()=>inspect((selected+2)%3,true),
    'next-work':()=>inspect((selected+1)%3,true),
    report:n=>report(n),
    proof,submit,zoom,help:guide,cases:book,
    open:n=>begin(n),
    close:()=>dismiss(),
    review:()=>dismiss(true),
    hint:()=>hint(),
    reveal:()=>hint(true),
    finding,
    next:()=>{
      if (!file().solved) return;
      if (state.current===cases.length-1) finish();
      else begin(state.current+1);
    },
    reset:()=>reset(),
    'reset-all':()=>reset(true),
    restart:()=>begin(state.current,true),
    clear:()=>{
      if (view!=='reset') return;
      state=first();
      begin(0);
    }
  };
  document.addEventListener('click',event=>{
    if (document.hidden) return;
    if (event.target===dialog) {
      const box=dialog.getBoundingClientRect();
      if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dismiss();
      return;
    }
    const button=event.target.closest('button[data-do]');
    if (!button || button.disabled || (dialog.open && !dialog.contains(button))) return;
    const fn=commands[button.dataset.do];
    if (fn) fn(Number(button.dataset.n));
  });
  document.addEventListener('keydown',event=>{
    if (document.hidden || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        event.isComposing || (dialog.open && view!=='lens')) return;
    const k=event.key.toLowerCase();
    const lens=view==='lens';
    if (lens && event.target.matches('.magnifier.enlarged') && k.startsWith('arrow')) {
      event.preventDefault();
      const direction={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k];
      if (direction) {
        event.target.scrollLeft+=direction[0]*48;
        event.target.scrollTop+=direction[1]*48;
      }
      return;
    }
    const currentTab=lens?activeTab:state.tab;
    const index=letters.indexOf(k.toUpperCase());
    const fromTabs=Boolean(document.activeElement?.closest('[role="tablist"]'));
    let fn;
    if (k==='arrowright' || k==='arrowleft') {
      fn=()=>changeTab((currentTab+(k==='arrowright'?1:2))%3,fromTabs);
    } else if (fromTabs && (k==='home'||k==='end')) {
      fn=()=>changeTab(k==='home'?0:2,true);
    } else if (/^[123]$/.test(k)) {
      fn=()=>inspect(Number(k)-1,lens);
    } else if (index!==-1 && !file().solved) {
      fn=()=>report(index);
    } else if (!lens && ['?','h','k','r'].includes(k)) {
      fn=({'?':guide,h:commands.hint,k:book,r:commands.reset})[k];
    }
    if (!fn) return;
    event.preventDefault();
    if (!event.repeat) fn();
  });
  dialog.addEventListener('cancel',event=>{
    event.preventDefault();
    dismiss();
  });
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('paused',document.hidden);
  });
  draw();
  save();
})();

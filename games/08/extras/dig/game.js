'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const game = $('game');
  const panel = $('panel');
  const archiveKey = 'thread-archaeology.local.v1';
  const paths = {
    file: 'M6 3h8l5 5v13H5V3ZM14 3v6h5M9 13h6m-6 4h4',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    repost: 'm16 2 4 4-4 4m4-4H7Q3 6 3 10m5 12-4-4 4-4m-4 4h13q4 0 4-4',
    link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
    bulb: 'M9 17v-2a7 7 0 1 1 6 0v2Zm0 4h6',
    next: 'M4 12h16m-7-7 7 7-7 7',
    arrow: 'm9 5 7 7-7 7',
    check: 'm4 12 5 5L20 6',
    close: 'M5 5l14 14m0-14L5 19',
    done: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
    redo: 'M4 10a8 8 0 1 1 2 8M4 4v6h6',
    shelf: 'M3 3h5v17H3Zm5 0h5v17H8Zm6 2 4-1 4 15-4 1Z',
    prize: 'M7 3h10v6q0 7-5 7T7 9ZM7 6H2q0 7 6 7m9-7h5q0 7-6 7m-4 3v5m-5 0h10',
    warn: 'M12 3 2 21h20ZM12 10v4m0 3h.01',
    store: 'M4 3h12l5 5v11q0 2-2 2H5q-2 0-2-2V5q0-2 1-2ZM8 3v6h8V3M7 21v-8h10v8M13 6h.01'
  };
  const icon = key => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
  const number = n => String(n).padStart(2,'0');
  const count = bits => bits.toString(2).split('1').length - 1;
  const winner = step => step.posts.find(post => post.length === 4);
  const freshCase = () => ({n:0, miss:0, hints:0, medal:0});
  const freshArchive = () => ({i:0, runs:digCases.map(freshCase)});
  const solved = store => store.runs.filter(run => run.medal > 0).length;
  const clean = store => store.runs.filter(run => run.medal === 2).length;
  const isClean = run => !run.miss && !run.hints;
  const say = words => { $('announce').textContent = words; };
  const status = (text,fault=false) => {
    $('save-status').className = fault ? 'fault' : '';
    $('save-status').innerHTML = icon(fault?'warn':'done')+text;
  };
  const noStorage = () => status('Session only. Keep a save code from the save menu.',true);

  // The compact code is also the on-disk format. Each stage has three bits
  // for rejected accounts and one bit for a requested hint.
  function checkDigits(s) {
    let v=17;
    for (const c of s) v=(v*31+c.charCodeAt(0))%997;
    return v.toString(36);
  }
  function encode(store) {
    const data=store.runs.map(r=>[r.n,r.miss,r.hints,r.medal].map(n=>n.toString(36)).join('.'));
    const raw=['TA1',store.i,...data].join('-');
    return raw+'-'+checkDigits(raw);
  }
  function decode(input) {
    if(typeof input!=='string' || input.length>300) return null;
    const items=input.trim().replace(/\s/g,'').split('-');
    if(items.length!==digCases.length+3 || items[0]!=='TA1') return null;
    const tail=items.pop();
    if(checkDigits(items.join('-'))!==tail || !/^\d+$/.test(items[1])) return null;
    const i=Number(items[1]);
    if(i>=digCases.length) return null;
    const runs=[];
    for (let k=0;k<digCases.length;k++) {
      const row=items[k+2];
      if(!/^[a-z0-9]{1,3}(\.[a-z0-9]{1,3}){3}$/.test(row)) return null;
      const [n,miss,hints,medal]=row.split('.').map(v=>parseInt(v,36));
      const steps=digCases[k].steps;
      const touched=Math.min(n+1,steps.length);
      if(n>steps.length || medal>2 || hints>=2**touched || miss>=2**(3*touched)) return null;
      if(n===steps.length && (!medal || (!miss && !hints && medal!==2))) return null;
      for(let j=0;j<touched;j++){
        const right=steps[j].posts.findIndex(p=>p.length===4);
        if(miss & (1<<(j*3+right))) return null;
      }
      runs.push({n,miss,hints,medal});
    }
    return {i,runs};
  }
  let store=freshArchive();
  function save() {
    try {
      localStorage.setItem(archiveKey,encode(store));
      status('Saved on this device');
    } catch { noStorage(); }
  }
  function load() {
    try {
      const raw=localStorage.getItem(archiveKey);
      if(raw===null) {
        save();
        return;
      }
      const restored=decode(raw);
      if(!restored) {
        status('Unreadable local save. Playing a case starts a new save.',true);
        return;
      }
      store=restored;
      status('Local progress restored');
    } catch { noStorage(); }
  }
  const current = () => digCases[store.i];
  const run = () => store.runs[store.i];
  const done = () => run().n===current().steps.length;
  // Keep the rejection bits attached to the original records even when
  // replaying a solved case with its choices in a different order.
  const postIndex = j => run().medal ? (j+1+run().n%2)%3 : j;
  const asPost = post => `
    <span class="byline">
      <span class="handle">@${post[0]}</span><span class="board-name">${post[1]}</span>
      <span class="when">${post[2]}</span>
    </span><span class="transcript">${post[3]}</span>`;
  function caseTitle() {
    const c=current(), r=run(), length=c.steps.length;
    return `<div class="case-heading">
      <div class="title-pack">
        <span class="label">${icon('file')} Case ${number(store.i+1)}</span>
        <h2 tabindex="-1" id="case-title">${c.title}</h2>
      </div>
      <div class="pieces">
        <span class="eyebrow">${done()?'Origin found':r.n+' of '+length+' linked'}</span>
        <span class="pips" aria-hidden="true">${c.steps.map((_,j)=>'<span class="pip '+(j<r.n?'hit':j===r.n?'now':'')+'"></span>').join('')}</span>
      </div>
    </div>`;
  }
  function poster(){
    const c=current(), r=run();
    const heads=c.steps.slice(0,r.n).map(step=>portrait(winner(step)[0])).join('');
    return `<section class="display" aria-label="Viral copy">
      <figure class="poster">
        ${plate(store.i)}
        <figcaption>
          <div class="meta"><span class="handle">@${c.poster}</span><span class="pill">${icon('repost')} ${c.reach} reposts</span></div>
          <p>${c.caption}</p>
        </figcaption>
      </figure>
      <button type="button" class="trail" data-do="trail" aria-haspopup="dialog">
        <span>${icon('link')} Source trail <span class="miniheads">${heads}</span></span>
        <span class="trail-end">${r.n?'Review links':'Open notebook'} ${icon('arrow')}</span>
      </button>
    </section>`;
  }
  function card(post,j){
    const rejected=!!(run().miss & (1<<(run().n*3+postIndex(j))));
    return `<button class="choice${rejected?' miss':''}" type="button" data-do="pick" data-j="${j}" aria-disabled="${rejected}" aria-keyshortcuts="${j+1}">
      ${portrait(post[0])}
      <span class="copy">${asPost(post)}
      ${rejected?'<span class="reason">Ruled out. '+post[4]+'</span>':''}</span>
      <span class="shortcut" aria-hidden="true">${rejected?icon('close'):j+1}</span>
    </button>`;
  }
  function challenge(){
    const c=current(), r=run(), step=c.steps[r.n], used=!!(r.hints & (1<<r.n));
    const previous=r.n?winner(c.steps[r.n-1])[0]:'';
    return `${previous?'<div class="linked-mobile">'+icon('done')+' Linked @'+previous+'<button type="button" data-do="trail">View trail</button></div>':''}
    <div class="lead">
      <div class="row"><span class="eyebrow">${icon('search')} Clue ${r.n+1} of ${c.steps.length}</span>
      <button type="button" class="hint" data-do="hint" aria-expanded="${used}" aria-controls="hint-note" aria-keyshortcuts="H">${icon('bulb')} ${used?'Hide hint':'Get a hint'}</button></div>
      <p>${step.clue}</p>
      <p class="hintline" id="hint-note" ${used?'':'hidden'}><strong>Hint.</strong> ${step.hint}</p>
    </div>
    <div class="choice-title"><h3 id="question">${r.n===c.steps.length-1?'Which is the original post?':'Which post did they copy?'}</h3>
      <span class="mini${previous?' linked':''}">${previous?'✓ @'+previous+' linked':'Pick one post'}</span>
    </div>
    <div class="options" role="group" aria-labelledby="question">${step.posts.map((_,j)=>card(step.posts[postIndex(j)],j)).join('')}</div>`;
  }
  function nextCase(){
    for(let offset=1;offset<digCases.length;offset++){
      const index=(store.i+offset)%digCases.length;
      if(!store.runs[index].medal) return index;
    }
    return -1;
  }
  function reveal(){
    const c=current(), r=run(), all=solved(store)===digCases.length;
    const hintCount=count(r.hints);
    const stats = [r.n+' links',count(r.miss)+' ruled out',hintCount+(hintCount===1?' hint':' hints')];
    const original=winner(c.steps[c.steps.length-1]);
    return `<article class="reveal">
      <div class="reveal-top"><span class="eyebrow">The actual origin</span><span class="stamp">${icon('check')}${isClean(r)?'Clean trace':'Case closed'}</span></div>
      <h3 class="big-title">${c.truth}</h3>
      <p>${c.detail}</p>
      <details class="original">
        <summary>Original post and follow-up</summary>
        <div class="author-note">${portrait(original[0])}<div>
          <strong>@${original[0]}</strong><p>${original[3]}</p>
          <span class="eyebrow">One month later</span><p>${c.followup}</p>
        </div></div>
      </details>
      <div class="object">
        ${token(store.i)}
        <div><span class="mini">Collected evidence</span><strong>${c.artifact}</strong><p>${c.coda}</p></div>
      </div>
      <div class="run-stats">${stats.join(' · ')}</div>
      <div class="actions">
        <button type="button" class="btn primary" data-do="${all?'gallery':'next'}">${all?'View collection':'Next case'} ${icon(all?'prize':'next')}</button>
        <button type="button" class="btn" data-do="trail">${icon('link')} Full trail</button>
      </div>
      <button type="button" class="subaction" data-do="replay">${icon('redo')} Replay case</button>
    </article>`;
  }
  function render(mode='init') {
    const c=current(), r=run();
    document.title=c.title+' · Thread Archaeology';
    $('score').textContent=solved(store)+'/'+digCases.length;
    $('files').setAttribute('aria-label','Case files, '+solved(store)+' of '+digCases.length+' solved');
    game.style.setProperty('--case',c.color);
    game.innerHTML=caseTitle()+`<div class="board">${poster()}
      <section id="evidence" tabindex="-1" aria-label="${done()?'Origin revealed':'Evidence for link '+(r.n+1)}" class="${mode==='step'?'arrive':''}">
        ${done()?reveal():challenge()}
      </section>
    </div>`;
    if(mode==='step'){
      const evidence=$('evidence');
      evidence.focus({preventScroll:true});
      if(evidence.getBoundingClientRect().top<0 || window.matchMedia('(max-width: 790px)').matches) {
        evidence.scrollIntoView({block:'start'});
      }
    } else if(mode==='case'){
      window.scrollTo(0,0);
      $('case-title').focus({preventScroll:true});
    }
  }
  function pick(j) {
    if(done() || !Number.isInteger(j) || j<0 || j>2) return;
    const r=run(), c=current(), index=postIndex(j), post=c.steps[r.n].posts[index];
    const bit=1<<(r.n*3+index);
    if(r.miss & bit) return;
    if(post.length>4){
      r.miss|=bit;
      save();
      const option=game.querySelector('[data-j="'+j+'"]');
      const focused=document.activeElement===option;
      option.outerHTML=card(post,j);
      const rejected=game.querySelector('[data-j="'+j+'"]');
      if(focused) rejected.focus({preventScroll:true});
      if(rejected.getBoundingClientRect().bottom>window.innerHeight) rejected.scrollIntoView({block:'nearest'});
      say('Ruled out. '+post[4]+' Try another post.');
      return;
    }
    r.n++;
    if(done()) r.medal=Math.max(r.medal,isClean(r)?2:1);
    save();
    render('step');
    say('Linked @'+post[0]+'. '+(done()?'Origin found. '+c.truth:'Now on clue '+(r.n+1)+' of '+c.steps.length+'.'));
  }
  function hint() {
    if(done()) return;
    const r=run(), note=$('hint-note'), button=game.querySelector('[data-do="hint"]');
    const show=note.hidden;
    if(show && !(r.hints & 1<<r.n)) {
      r.hints|=1<<r.n;
      save();
    }
    note.hidden=!show;
    button.setAttribute('aria-expanded',String(show));
    button.innerHTML=icon('bulb')+(show?'Hide hint':'Show hint');
    if(show) say('Hint. '+current().steps[r.n].hint);
  }

  let pending=null;
  function modal(title,body){
    $('panel-content').innerHTML=`<div class="d-head">
      <h2 id="panel-title" tabindex="-1">${title}</h2>
      <button type="button" class="closer" data-do="close" aria-label="Close dialog">${icon('close')}</button>
      </div><div class="d-body">${body}</div>`;
    if(!panel.open) panel.showModal();
    panel.scrollTop=0;
    $('panel-title').focus({preventScroll:true});
  }
  function closePanel() {
    if(panel.open) panel.close();
    pending=null;
  }
  function help(){
    modal('How to play',`
      <p>A meme has gone viral. Follow its paper trail backwards to find the small, strange thing that actually happened.</p>
      <ol class="steps">
        <li><span class="stepno">1</span><div><strong>Read the yellow clue.</strong>Every detail you need is in the text. You can ignore dates unless a clue mentions one.</div></li>
        <li><span class="stepno">2</span><div><strong>Choose the earlier post.</strong>Pick the account that fits every detail. A mismatch tells you why it was ruled out. You can keep trying.</div></li>
        <li><span class="stepno">3</span><div><strong>Trace it back to the original.</strong>Each match adds a link to the source trail. Open the trail to reread the posts. Finish a case to collect an artifact.</div></li>
      </ol>
      <p class="rule">Every case is open from the start. A run with no hints or missed links earns a <b>Clean trace</b> stamp. Replay whenever you like. Your best stamp stays.</p>
      <p class="rule"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> choose a post · <kbd>H</kbd> hint · <kbd>?</kbd> help · <kbd>Esc</kbd> close a panel</p>
      <div class="actions"><button type="button" class="btn primary" data-do="close">Got it ${icon('check')}</button></div>`);
  }
  function files(){
    const total=solved(store);
    const list=digCases.map((c,i)=>{
      const r=store.runs[i], finished=r.n===c.steps.length;
      const progress=finished?(r.medal===2?'Clean trace':'Solved'):(r.medal?'Replay · ':'')+r.n+'/'+c.steps.length+' links';
      return `<button type="button" data-do="open" data-i="${i}" class="file-card ${i===store.i?'active':''}" ${i===store.i?'aria-current="true"':''}>
        ${plate(i,true)}
        <span class="file-info"><strong>${c.title}</strong><small>${number(i+1)} · ${progress}${i===store.i?' · Here':''}</small></span>
        ${r.medal?token(i):icon('arrow')}
      </button>`;
    }).join('');
    modal('Case files',`<p><b>${total} of ${digCases.length} solved.</b> Switch cases anytime. Each keeps its own trail.</p>
      <div class="file-list">${list}</div>
      ${total?'<div class="actions"><button class="btn" type="button" data-do="gallery">'+icon('shelf')+' View collection</button></div>':''}`);
  }
  function trail(){
    const c=current(), r=run();
    const records=c.steps.slice(0,r.n).map((step,j)=>{
      const post=winner(step);
      const label=j===c.steps.length-1?'Original post':'Link '+(j+1);
      return `<article class="record">
        <div class="eyebrow">${label}</div>${asPost(post)}
        <details><summary>Matching clue</summary><p>${step.clue}</p></details>
      </article>`;
    }).join('');
    modal('Source trail',`
      <p><b>${c.title}</b> · ${r.n} of ${c.steps.length} linked</p>
      <div class="notebook">
        <article class="record">
          <div class="eyebrow">Viral copy · ${c.year}</div><b>@${c.poster}</b>
          <p class="transcript">${c.caption}</p>
        </article>${records}
      </div>
      ${done()?'<p class="rule"><b>'+c.truth+'</b> '+c.detail+'</p>':'<p class="rule">Trace the post above to its source. Match all the details in the yellow clue to add the next link.</p>'}
      <div class="actions"><button class="btn primary" type="button" data-do="close">Back to case</button>
      ${!done()&&(r.n||r.miss||r.hints)?'<button type="button" class="btn" data-do="replay">'+icon('redo')+' Restart case</button>':''}</div>`);
  }
  function gallery(){
    const total=solved(store), full=total===digCases.length;
    const collected=digCases.map((c,i)=>store.runs[i].medal?token(i):'').join('');
    const contents=digCases.map((c,i)=>store.runs[i].medal?`
      <li><span class="eyebrow">Nº ${number(i+1)} ${store.runs[i].medal===2?' · Clean trace':''}</span>
      <strong>${c.artifact}</strong><p>${c.truth}</p></li>`:'').join('');
    modal(full?'The collection is complete':'Your collection',`
      <div class="collection">${collected}</div>
      <p><b>${total} of ${digCases.length} artifacts · ${clean(store)} clean ${clean(store)===1?'trace':'traces'}</b></p>
      <p>${full?'The Museum of Extremely Small Events is open. Admission is free. Please leave the receipt printer asleep.':'Each solved case adds one object to the Museum of Extremely Small Events.'}</p>
      <ol class="gallery-list">${contents}</ol>
      <div class="actions"><button class="btn primary" type="button" data-do="files">${icon('shelf')} Case files</button>
      <button class="btn" type="button" data-do="close">Back to case</button></div>`);
  }
  function settings(){
    pending=null;
    modal('Save & restore',`
      <p><b>${$('save-status').textContent}</b></p>
      <p>Progress is stored in this browser when available. Moving the game or clearing browser data can hide a save. Keep this code somewhere safe to restore it later.</p>
      <label class="codebox"><strong>Your current save code</strong>
        <textarea id="code" readonly spellcheck="false" rows="2">${encode(store)}</textarea>
      </label>
      <button class="subaction" type="button" data-do="select">Select code for copying</button>
      <label class="codebox"><strong>Restore from a saved code</strong>
        <textarea id="restore" maxlength="300" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Paste a Thread Archaeology code here" rows="2"></textarea>
      </label>
      <div id="error" class="error" role="alert"></div>
      <div class="actions"><button class="btn primary" type="button" data-do="preview">Review restore ${icon('arrow')}</button>
      <button class="btn" type="button" data-do="close">Done</button></div>
      <div class="rule">Only this game’s data is affected by a reset.
      <button class="subaction warn" type="button" data-do="reset">${icon('redo')} Reset all progress…</button></div>`);
  }
  function confirmAction(title,text,action,label,back='close'){
    modal(title,`<p>${text}</p><div class="actions">
      <button class="btn" type="button" data-do="${back}">Cancel</button>
      <button class="btn danger" type="button" data-do="${action}">${label}</button></div>`);
  }
  function previewRestore(){
    const imported=decode($('restore').value);
    if(!imported){
      $('error').textContent='That code looks incomplete or invalid. Your progress is unchanged.';
      $('restore').focus();
      return;
    }
    pending=imported;
    const c=digCases[imported.i],r=imported.runs[imported.i];
    confirmAction('Replace current progress?',
      'This code has <b>'+solved(imported)+' of '+digCases.length+' cases solved</b> and opens <b>'+c.title+'</b> with '+r.n+' of '+c.steps.length+' links. Restoring replaces all current trails and stamps on this device.',
      'confirm-restore','Restore code','settings');
  }
  function go(i){
    if(!Number.isInteger(i) || i<0 || i>=digCases.length) return;
    closePanel();
    store.i=i;
    save();
    render('case');
    say('Case '+(i+1)+'. '+current().title+'. '+run().n+' links found.');
  }
  function reset(){
    closePanel();
    store=freshArchive();
    try {
      localStorage.removeItem(archiveKey);
      status('Progress erased. Autosave is on.');
    } catch { noStorage(); }
    render('case');
    say('All Thread Archaeology progress reset.');
  }

  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-do]');
    if(!button || button.getAttribute('aria-disabled')==='true') return;
    if(panel.open && !panel.contains(button)) return;
    switch(button.dataset.do){
      case 'pick': if(event.detail<2) pick(Number(button.dataset.j)); break;
      case 'hint': hint(); break;
      case 'next': go(nextCase()); break;
      case 'files': files(); break;
      case 'open': go(Number(button.dataset.i)); break;
      case 'help': help(); break;
      case 'gallery': gallery(); break;
      case 'trail': trail(); break;
      case 'settings': settings(); break;
      case 'select': $('code').focus(); $('code').select(); break;
      case 'preview': previewRestore(); break;
      case 'confirm-restore':
        if(pending){
          store=pending;
          go(store.i);
          say('Progress restored. '+current().title+'.');
        }
        break;
      case 'reset':
        confirmAction('Erase all progress?',
          'This clears all five cases, rejected posts, hints and collected artifacts from this browser. You can only get them back with a save code.',
          'confirm-reset','Erase all progress','settings');
        break;
      case 'confirm-reset': reset(); break;
      case 'replay':
        confirmAction('Restart this case?',
          'Start <b>'+current().title+'</b> again with a fresh trail. '+(run().medal?'Your artifact and best stamp stay in the collection. ':'This case’s current links will be cleared. ')+'Other cases stay as they are.',
          'confirm-replay','Restart case');
        break;
      case 'confirm-replay':
        store.runs[store.i]={...freshCase(),medal:run().medal};
        go(store.i);
        break;
      case 'close': closePanel(); break;
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.repeat || panel.open || event.isComposing) return;
    if(event.key==='?') {event.preventDefault();help();return;}
    if(done()) return;
    if(event.key.toLowerCase()==='h') {event.preventDefault();hint();}
    if(/^[123]$/.test(event.key)){
      event.preventDefault();
      const j=Number(event.key)-1;
      const button=game.querySelector('[data-j="'+j+'"]');
      if(button) button.focus();
      pick(j);
    }
  });
  panel.addEventListener('cancel',()=>{ pending=null; });
  panel.addEventListener('click',event=>{
    if(event.target!==panel) return;
    const bounds=panel.getBoundingClientRect();
    if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) closePanel();
  });
  load();
  render();
})();

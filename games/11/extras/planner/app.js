(function () {
  'use strict';
  const F=window.Forge, art=window.Pixels, $=id=>document.getElementById(id);
  const canvas=$('map'), dialog=$('dialog'), content=$('content');
  const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const pieces=[
    ['#','Wall','Blocks movement and guard sight. Drag to draw a whole wall.'],
    ['.','Floor','Clears any tile. Drag to carve a path through walls.'],
    ['S','Thief','Sets your starting tile. Adding a new start moves the thief.'],
    ['>','Guard','Turns clockwise every two moves. Tap a placed guard to rotate it.'],
    ['$','Jewel','Collect every jewel before escaping. Add as many as you like.'],
    ['X','Exit','Reach this arch with all the jewels. Placing it again moves the exit.'],
    ['0','Clock door','Opens for two moves, shuts for two. Tap an existing door to shift its timing.'],
    ['~','Rug','A velvet runner for the gallery. Walk across it like any floor.'],
    ['P','Echo plate','Stand here and cast an echo. Your double will hold every violet gate open.'],
    ['G','Echo gate','Opens while a thief or echo stands on any violet plate.']
  ];
  const directions=['North','East','South','West'];
  const saveKey='ninthThief.forger.v1';
  const template=(name,cells,starter=-1)=>({name,cells,starter,original:{name,cells}});
  const loadStarter=i=>template(F.starters[i].name,F.starters[i].cells,i);
  function load() {
    try {
      const d=JSON.parse(localStorage.getItem(saveKey));
      if (d && F.valid(d.cells) && F.valid(d.original.cells) && typeof d.name==='string' &&
        typeof d.original.name==='string' && F.tidy(d.name) && F.tidy(d.original.name) &&
        Number.isInteger(d.starter) && d.starter>=-1 && d.starter<F.starters.length) {
        return {...template(F.tidy(d.name),d.cells,d.starter),
          original:{name:F.tidy(d.original.name),cells:d.original.cells}};
      }
    } catch { /* A file URL may have no storage. The code dialog is still available. */ }
    return loadStarter(0);
  }
  let draft=load(), undo=[],redo=[], history=[], future=[];
  let selected=0, guardDir=1, phase=0, cursor=-1, keyCursor=F.index(8,5), stroke=null;
  let run=null, paused=false, pathTimer=0, toastTimer=0, sparkKey='';
  let lastPointer='mouse', issue='';
  const columns=document.querySelector('.columns'), rows=document.querySelector('.rows');
  for (let i=0;i<F.W;i++) columns.appendChild(document.createElement('span')).textContent=String(i+1).padStart(2,'0');
  for (let i=0;i<F.H;i++) rows.appendChild(document.createElement('span')).textContent=String.fromCharCode(65+i);
  function say(text) { $('announce').textContent=text; }
  function hideToast() { clearTimeout(toastTimer); $('toast').hidden=true; }
  function flash(text) {
    hideToast(); $('toast').textContent=text; $('toast').hidden=false; say(text);
    toastTimer=setTimeout(hideToast,2300);
  }
  function save() {
    let ok=true;
    try { localStorage.setItem(saveKey,JSON.stringify(draft)); } catch { ok=false; }
    $('save').querySelector('span').textContent=ok?'Saved locally':'Session only';
    $('save').querySelector('svg').style.color=ok?'var(--mint)':'var(--gold)';
    $('save').title=ok?'This browser saved your plan locally.':'Use Share code to keep this plan. Local storage is unavailable.';
    $('save').setAttribute('aria-label',$('save').title);
  }
  const brush=()=>selected===3?F.facing[guardDir]:selected===6?String(phase):pieces[selected][0];
  const isTouch=()=>lastPointer==='touch' || matchMedia('(pointer:coarse)').matches;
  function selectTool(n) {
    if(run) return;
    selected=n;
    [...$('tiles').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
    $('activeTile').textContent=pieces[n][1];
    $('description').textContent=pieces[n][2];
    $('cycle').hidden=n!==3 && n!==6;
    if(n===3) $('cycle').textContent=directions[guardDir]+' ↻';
    if(n===6) {
      const d=F.door(phase,0);
      $('cycle').textContent=(d.open?'Open':'Shut')+' · '+d.left+' ↻';
      art.icon($('tiles').children[6].querySelector('canvas'),brush());
    }
    say(pieces[n][1]+' selected. '+pieces[n][2]);
    draw();
  }
  pieces.forEach(([tile,name],i)=>{
    const el=document.createElement('button');
    el.className='tile'; el.title=name+' ('+(i+1)%10+')';
    el.setAttribute('aria-keyshortcuts',String((i+1)%10));
    el.innerHTML='<canvas aria-hidden="true" width="48" height="48"></canvas><span>'+name+'</span><small aria-hidden="true">'+(i+1)%10+'</small>';
    $('tiles').appendChild(el);
    art.icon(el.firstChild,tile);
    el.onclick=()=>{selectTool(i); cursor=-1; draw();};
  });
  $('cycle').onclick=()=>{
    if(selected===3) guardDir=(guardDir+1)%4;
    if(selected===6) phase=(phase+1)%4;
    selectTool(selected);
  };
  function sparkles() {
    const key=draft.cells+'/'+(run?run.loot.join(','):'');
    if(key===sparkKey) return;
    sparkKey=key;
    $('sparks').replaceChildren();
    for(let i=0;i<F.SIZE;i++) if(draft.cells[i]==='$' && !run?.loot.includes(i)) {
      const el=document.createElement('i');
      el.style.cssText='left:'+((F.x(i)+.69)*100/F.W)+'%;top:'+((F.y(i)+.04)*100/F.H)+'%;animation-delay:-'+(i%31)/10+'s';
      $('sparks').appendChild(el);
    }
  }
  function routeTo(i,view) {
    if(i<0 || !run || run.result || paused) return null;
    return F.route(run.pos,i,k=>view.blocked(k)||view.danger.has(k));
  }
  function draw() {
    const state=run || F.fresh(draft.cells);
    // Keep the beam that caught the thief visible on the final frame.
    const preview=run?.result==='caught'?history[history.length-1]||state:state;
    const view=F.field(draft.cells,preview);
    const route=run && cursor>=0 && !pathTimer ? routeTo(cursor,view) : null;
    art.board(canvas,draft.cells,run,{cursor,view,route,brush:run||stroke?null:brush()});
    [...columns.children].forEach((el,i)=>el.classList.toggle('on',cursor>=0 && F.x(cursor)===i));
    [...rows.children].forEach((el,i)=>el.classList.toggle('on',cursor>=0 && F.y(cursor)===i));
    sparkles();
  }
  const focusMap=()=>canvas.focus({preventScroll:true});
  function instruction(text,icon='cursor',warning=false) {
    $('instruction').innerHTML=svg(icon);
    $('instruction').append(document.createTextNode(text));
    $('instruction').classList.toggle('issue',warning);
  }
  function editorStatus() {
    issue=F.issue(draft.cells);
    if(issue) instruction(issue,'tip',true);
    else instruction(isTouch()?'Tap or drag to paint. Select Floor to erase.':'Drag to paint · Right-click to erase','cursor');
    $('toggle').title=issue || 'Test heist (Enter)';
    $('toggle').setAttribute('aria-disabled',String(Boolean(issue)));
  }
  function render() {
    const playing=Boolean(run);
    $('sparks').hidden=false;
    $('tools').hidden=playing; $('gamepad').hidden=!playing;
    $('new').hidden=$('rename').hidden=$('save').hidden=playing;
    $('rotation').hidden=true;
    $('pauseBtn').hidden=!playing; $('pauseBtn').disabled=paused || Boolean(run?.result);
    $('planName').textContent=draft.name;
    $('plan').title=draft.name+' · Choose a starter plan';
    $('plan').setAttribute('aria-label',draft.name+', choose a starter plan');
    $('toggle').innerHTML=playing?svg('back')+'<span>Edit plan</span>':svg('play')+'<span>Test heist</span><kbd>↵</kbd>';
    $('resetBtn').querySelector('span').textContent=playing?'Restart':'Reset';
    $('resetBtn').title=playing?'Restart run (R)':'Restore the original floorplan';
    $('resetBtn').setAttribute('aria-label',playing?'Restart run':'Reset plan');
    $('undoBtn').disabled=paused || !(playing?history:undo).length;
    $('redoBtn').disabled=paused || !(playing?future:redo).length;
    $('outcome').hidden=!paused && !run?.result;
    $('keys').innerHTML=playing?
      '<span><kbd>WASD</kbd> Move</span><span><kbd>Space</kbd> Wait</span><span><kbd>Z</kbd> Undo</span><span><kbd>R</kbd> Restart</span><span><kbd>P</kbd> Pause</span>':
      '<span><kbd>1–0</kbd> Select tile</span><span><kbd>Z</kbd> Undo</span><span><kbd>Y</kbd> Redo</span><span><kbd>↵</kbd> Test heist</span>';
    canvas.style.cursor=playing?'pointer':'crosshair';
    canvas.setAttribute('aria-label',playing?
      'Heist in progress. Use arrows to move and space to wait. Question mark opens the guide.':
      'Museum editor. Arrows move the cursor, space paints, delete erases. Press question mark for help.');
    if (playing) {
      $('toggle').setAttribute('aria-disabled','false'); $('toggle').title='Return to the editor (Escape)';
      gameStatus();
    } else editorStatus();
    draw();
  }
  function pushBounded(stack,value) {
    stack.push(value); if(stack.length>100) stack.shift();
  }
  function replaceDraft(next,message) {
    finishStroke(); stopWalk(); hideToast();
    run=null; paused=false; history=[]; future=[]; cursor=-1;
    pushBounded(undo,draft); redo=[]; draft=next;
    save(); render();
    if(message) flash(message);
  }
  function restore() {
    if(run) { start(); return; }
    const original=draft.original;
    if(draft.cells===original.cells && draft.name===original.name) {
      flash('Already at the original plan.'); return;
    }
    replaceDraft(template(original.name,original.cells,draft.starter),'Original plan restored. Undo with Z.');
  }
  function rewind(back) {
    finishStroke(); stopWalk(); hideToast();
    if(paused) return;
    const from=run?(back?history:future):(back?undo:redo);
    const to=run?(back?future:history):(back?redo:undo);
    if(!from.length) return;
    pushBounded(to,run||draft);
    if(run) { run=from.pop(); cursor=-1; }
    else { draft=from.pop(); save(); }
    render();
    if(run) focusMap();
    say((back?'Undid':'Redid')+(run?' one turn.':' one edit.'));
  }
  function beginStroke(erase=false,id=-1) {
    stroke={before:draft,erase,id,seen:new Set(),last:-1};
  }
  function paint(i,first) {
    if(i<0 || stroke.seen.has(i)) return;
    stroke.seen.add(i);
    const cells=[...draft.cells], was=cells[i];
    let tile=stroke.erase?'.':brush();
    if(!stroke.erase && first) {
      if(selected===3 && F.guard(was)) tile=F.facing[(F.facing.indexOf(was)+1)%4];
      if(selected===6 && F.clock(was)) tile=String((+was+1)%4);
    }
    if(was===tile) return;
    if(tile==='S'||tile==='X') {
      const before=cells.indexOf(tile);
      if(before>=0) cells[before]='.';
    }
    cells[i]=tile;
    draft={...draft,cells:cells.join('')};
  }
  function lineTo(i) {
    if(!stroke || i<0 || i===stroke.last) return;
    if(stroke.last<0) paint(i,true);
    else {
      const dx=F.x(i)-F.x(stroke.last),dy=F.y(i)-F.y(stroke.last);
      const n=Math.max(Math.abs(dx),Math.abs(dy));
      for(let j=1;j<=n;j++) paint(F.index(F.x(stroke.last)+Math.round(dx*j/n),
        F.y(stroke.last)+Math.round(dy*j/n)),false);
    }
    stroke.last=keyCursor=i; draw();
  }
  function finishStroke() {
    if(!stroke) return;
    if(draft.cells!==stroke.before.cells) {
      pushBounded(undo,stroke.before); redo=[]; save();
    }
    stroke=null; render();
  }
  function point(e) {
    const box=canvas.getBoundingClientRect();
    return F.index(Math.floor((e.clientX-box.left)*F.W/box.width),Math.floor((e.clientY-box.top)*F.H/box.height));
  }
  let tap=null;
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || stroke || paused || run?.result || (e.button!==0 && e.button!==2)) return;
    e.preventDefault(); hideToast(); focusMap(); lastPointer=e.pointerType;
    const i=point(e); if(i<0) return;
    canvas.setPointerCapture(e.pointerId);
    if(run) { stopWalk(); if(e.button===0) tap=i; return; }
    cursor=keyCursor=i; beginStroke(e.button===2||e.ctrlKey,e.pointerId); lineTo(i);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary || paused || run?.result) return;
    const i=point(e);
    if(i===cursor) return;
    cursor=i;
    if(stroke && stroke.id===e.pointerId) { lineTo(i); return; }
    if(e.pointerType!=='touch') draw();
  });
  canvas.addEventListener('pointerup',e=>{
    if(!e.isPrimary) return;
    if(e.pointerType==='touch') cursor=-1;
    if(run) {
      if(tap!==null && point(e)===tap) goTo(tap);
      tap=null;
    } else if (stroke && stroke.id===e.pointerId) {
      lineTo(point(e)); finishStroke();
    }
  });
  function release() { tap=null; cursor=-1; finishStroke(); draw(); }
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',()=>{ if(stroke) release(); });
  canvas.addEventListener('pointerleave',()=>{if(!stroke && cursor!==-1) {cursor=-1; draw();}});
  canvas.addEventListener('focus',()=>{ if(!run && canvas.matches(':focus-visible')) {cursor=keyCursor;draw();} });
  canvas.addEventListener('blur',()=>{ if(cursor>=0) {cursor=-1;draw();} });
  function describe(i) {
    const tile=draft.cells[i];
    const label=F.guard(tile)?'Guard facing '+directions[F.facing.indexOf(tile)]:
      F.clock(tile)?'Clock door':pieces.find(p=>p[0]===tile)?.[1];
    say(F.coord(i)+', '+label+'. '+pieces[selected][1]+' brush.');
  }
  function stopWalk() { clearTimeout(pathTimer); pathTimer=0; }
  function start() {
    finishStroke(); hideToast(); stopWalk();
    const problem=F.issue(draft.cells);
    if(problem) { flash(problem); return; }
    run=F.fresh(draft.cells); history=[]; future=[]; paused=false; cursor=-1;
    render(); focusMap(); say('Test started at '+F.coord(run.pos)+'. Collect all jewels and reach the exit.');
  }
  function edit() {
    stopWalk(); hideToast(); paused=false; run=null; history=[]; future=[]; cursor=-1;
    render(); focusMap(); say('Back in the editor. Your plan is unchanged.');
  }
  function gameStatus() {
    const cells=draft.cells, total=F.count(cells,'$'), got=run.loot.length;
    const onPlate=cells[run.pos]==='P', echo=F.echoAt(run);
    const active=cells[echo]==='P';
    const canCast=onPlate && !run.tape;
    const note=F.starters[draft.starter];
    const over=paused || Boolean(run.result);
    const field=F.field(cells,run);
    const threatened=field.danger.has(run.pos);
    const guards=field.guards.length>0;
    const turnIn=2-run.turn%2;
    $('turn').textContent=String(run.turn).padStart(2,'0');
    $('loot').textContent=got+' / '+total;
    $('goal').textContent=canCast?'Cast an echo':got===total?'Reach the green exit':'Collect every jewel';
    $('advice').textContent=canCast?'Rewind and send your double back to this plate.':
      active?'Your echo is holding every violet gate open.':
      run.tape?'Your echo reaches the plate in '+(run.tape.length-1-run.turn)+' turns.':
      got===total?'You have all the jewels. Head for the green arch.':
      guards?'Avoid amber tiles. Guards turn clockwise every two moves.':'Walk onto each golden jewel before you leave.';
    if(threatened && !canCast) {
      $('goal').textContent='Step clear of the beam';
      $('advice').textContent='A guard has turned toward you. Move onto an unlit tile before waiting.';
    }
    if(over) {
      $('goal').textContent=paused?'Test suspended':run.result==='escaped'?'All jewels recovered':'Caught in the beam';
      $('advice').textContent=paused?'Resume to continue from this turn.':run.result==='escaped'?
        'Your floorplan has a winning route. Share the code to challenge a friend.':
        'Try waiting behind cover before crossing the gallery.';
    }
    $('goal').classList.toggle('warn',threatened && !over && !canCast);
    $('rotation').hidden=!guards || over;
    $('rotation').querySelector('span').textContent='Guards turn in '+turnIn;
    $('castBtn').hidden=!cells.includes('P');
    $('castBtn').disabled=!canCast || over;
    $('castBtn').querySelector('span').textContent=active?'Plate held':run.tape?'Echo moving':'Cast echo';
    $('castBtn').title=canCast?'Cast echo (E)':'Stand on a violet plate to cast one echo per run.';
    $('hint').querySelector('p').textContent=note && cells===note.cells?note.tip:
      cells.includes('G')?'Record a path to any violet plate. Your echo stays there while you head for the gates.':
      [...cells].some(F.clock)?'Clock doors switch every two turns. Pips count down to the next change.':
      guards?'Guards watch up to four tiles ahead. You can hide behind walls and closed doors.':
      'Tap a distant tile to walk there. Tap your thief to wait a turn.';
    for(const btn of document.querySelectorAll('.pad button')) btn.disabled=over;
    const prompt=matchMedia('(max-width: 520px)').matches?'Tap to walk · Thief to wait':'Tap a tile to walk · Tap your thief to wait';
    instruction(over?(paused?'Run paused.':'Run complete.'):prompt,'cursor');
    $('sparks').hidden=over;
    if(!over) return;
    const won=run.result==='escaped';
    const next=won && draft.starter>=0 && draft.starter<F.starters.length-1 && cells===note.cells;
    $('outcomeLabel').textContent=paused?'Test run':won?'Heist complete':'Guard alerted';
    $('outcomeTitle').textContent=paused?'Paused':won?'Clean escape':'Spotted!';
    $('outcomeText').textContent=paused?'The museum will wait for you.':won?
      got+' jewel'+(got===1?'':'s')+' recovered in '+run.turn+' turns'+(run.tape?' with an echo.':'.'):
      'You ended a move in a guard’s beam. Undo the step or try a different route.';
    $('resume').textContent=paused?'Resume':won?(next?'Next plan':'Run again'):'Undo step';
    $('secondary').textContent=paused||won?'Edit plan':'Restart';
    $('resume').onclick=()=>{
      if(paused) pause(false);
      else if(!won) rewind(true);
      else if(next) { replaceDraft(loadStarter(draft.starter+1)); start(); }
      else start();
    };
    $('secondary').onclick=paused||won?edit:start;
    if(!dialog.open) $('resume').focus({preventScroll:true});
  }
  function record(next) {
    pushBounded(history,run); future=[]; run=next; cursor=-1; render();
    if(!run.result) say(F.coord(run.pos)+', turn '+run.turn+', '+$('loot').textContent+' jewels.');
    else { stopWalk(); hideToast(); say($('outcomeTitle').textContent+'. '+$('outcomeText').textContent); }
  }
  function blockedMessage(i) {
    const t=draft.cells[i];
    if(F.clock(t)) return 'Clock door shut. Wait '+(F.door(t,run.turn).left===1?'one turn.':'two turns.');
    if(t==='G') return 'A violet plate must be held to open this gate.';
    if(F.guard(t)) return 'Guards block the way.';
    return 'That way is blocked.';
  }
  function move(i) {
    if(!run || paused || run.result || dialog.open) return false;
    hideToast();
    const next=F.advance(draft.cells,run,i);
    if(!next) { flash(blockedMessage(i)); return false; }
    const was=run; record(next);
    if(next.result) return false;
    if(next.loot.length>was.loot.length) flash(next.loot.length===F.count(draft.cells,'$')?'All jewels collected. Head for the exit!':'Jewel collected!');
    else if(draft.cells[i]==='X') flash('Collect the remaining jewels first.');
    else if(draft.cells[i]==='P' && !run.tape) flash('On the plate! Cast an echo with E.');
    return true;
  }
  function goTo(i) {
    if(!run || run.result || paused) return;
    stopWalk();
    if(Math.abs(F.x(i)-F.x(run.pos))+Math.abs(F.y(i)-F.y(run.pos))<=1) { move(i); return; }
    const view=F.field(draft.cells,run);
    if(view.blocked(i)) { flash(blockedMessage(i)); return; }
    const path=routeTo(i,view);
    if(!path) { flash('No clear route. Wait or choose a closer tile.'); return; }
    const plan=draft;
    function walk() {
      pathTimer=0;
      if(plan!==draft || !run || paused || dialog.open || run.result) return;
      const next=path.shift(), field=F.field(draft.cells,run);
      if(field.danger.has(next)) { flash('Stopped before a guard’s beam.'); return; }
      if(!move(next)) return;
      if(path.length) pathTimer=setTimeout(walk,155);
    }
    walk();
  }
  function cast() {
    if(!run || paused || run.result) return;
    const next=F.cast(draft.cells,run);
    if(!next) { flash(run.tape?'Your echo is already recorded.':'Stand on a violet plate to cast an echo.'); return; }
    record(next); focusMap(); flash('Rewound. Your echo is repeating the route.');
  }
  function pause(value) {
    if(!run || run.result) return;
    stopWalk(); hideToast(); paused=value; cursor=-1; render();
    if(!paused) focusMap();
    say(paused?'Run paused.':'Run resumed.');
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) { finishStroke(); if(run && !run.result) pause(true); }
  });
  window.addEventListener('blur',()=>{ finishStroke(); stopWalk(); });
  document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{
    stopWalk(); focusMap(); move(F.adjacent(run.pos,+b.dataset.dir));
  });
  $('waitBtn').onclick=()=>{stopWalk(); focusMap(); move(run.pos);};
  $('castBtn').onclick=()=>{stopWalk(); cast();};
  $('toggle').onclick=()=>run?edit():start();
  $('pauseBtn').onclick=()=>pause(true);
  $('undoBtn').onclick=()=>rewind(true);
  $('redoBtn').onclick=()=>rewind(false);
  $('resetBtn').onclick=restore;
  $('new').onclick=()=>{replaceDraft(template('Untitled museum',F.blank),'Blank plan ready. Undo with Z.');selectTool(0);};
  function modal(title,html,style='') {
    finishStroke(); stopWalk(); hideToast();
    dialog.className=style;
    $('dialogTitle').textContent=title;
    content.innerHTML=html;
    dialog.showModal();
  }
  $('closeBtn').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{ if(e.target===dialog) dialog.close(); });
  dialog.addEventListener('close',()=>{ if((paused || run?.result) && !dialog.open) $('resume').focus({preventScroll:true}); });
  $('plan').onclick=()=>{
    modal('Choose a floorplan','<div class="planList"></div><p>Loading a plan replaces your draft. Return to it with Undo in the editor.</p>','library');
    for(const [j,m] of F.starters.entries()) {
      const btn=document.createElement('button');
      btn.innerHTML='<canvas class="thumbnail" aria-hidden="true" width="816" height="528"></canvas><strong>'+m.name+'<small>'+m.level+'</small></strong><span>'+m.note+'</span>';
      art.board(btn.firstChild,m.cells);
      btn.onclick=()=>{dialog.close(); replaceDraft(loadStarter(j)); selectTool(0);};
      content.firstChild.appendChild(btn);
    }
  };
  $('rename').onclick=()=>{
    modal('Rename floorplan','<form id="renameForm"><label for="nameInput">Plan name</label><input id="nameInput" maxlength="32" autocomplete="off" required><div class="buttons"><button class="primary">Save name</button></div></form>');
    const input=$('nameInput'); input.value=draft.name; input.focus(); input.select();
    input.oninput=()=>input.setCustomValidity('');
    $('renameForm').onsubmit=e=>{
      e.preventDefault(); const name=F.tidy(input.value);
      if(!name) { input.setCustomValidity('Enter a plan name.'); input.reportValidity(); return; }
      dialog.close(); if(name!==draft.name) replaceDraft({...draft,name});
    };
  };
  $('shareBtn').onclick=()=>{
    modal('Share a floorplan',
      '<p>Copy this code to trade your original layout. It contains the plan name and tiles. No account or network is needed.</p>'+
      '<label for="outCode">Your code</label><textarea id="outCode" readonly spellcheck="false"></textarea>'+
      '<div class="buttons"><button id="copyBtn">'+svg('copy')+'Copy code</button></div><p id="copyStatus" role="status"></p><hr>'+
      '<label for="inCode">Open another plan</label><textarea id="inCode" placeholder="Paste an FF1- code here" spellcheck="false" maxlength="900" autocapitalize="off"></textarea>'+
      '<p id="error" class="formError" role="alert"></p>'+
      '<div class="buttons"><button id="importBtn" class="primary">Load plan</button></div>');
    $('outCode').value=F.encode(draft.name,draft.cells);
    $('outCode').onfocus=e=>e.target.select();
    $('copyBtn').onclick=async()=>{
      const output=$('outCode'), status=$('copyStatus');
      output.focus(); output.select();
      let success=false;
      try { await navigator.clipboard.writeText(output.value); success=true; }
      catch { try { success=document.execCommand('copy'); } catch { /* selection remains available */ } }
      status.textContent=success?'Copied to clipboard.':'Code selected. Use your device’s Copy command.';
    };
    $('importBtn').onclick=()=>{
      const next=F.decode($('inCode').value);
      if(!next) {
        $('error').textContent='That code looks incomplete or damaged. Paste the entire FF1- code.';
        $('inCode').focus(); return;
      }
      dialog.close(); replaceDraft(template(next.name,next.cells),'Plan loaded. Undo with Z.'); selectTool(0);
    };
  };
  function help() {
    const entries=[
      ['#','Draw the museum','Pick a tile, then tap or drag on the plan. Floor erases. Right-click also erases. Each drag counts as one edit. Use the plan name to browse four examples.'],
      ['S','Test a heist','Place one thief, at least one jewel and one exit. In a test, use arrows, WASD, the pad or tap a tile. Tap your thief or press Space to wait one turn.'],
      ['$','Escape with every jewel','Walk onto each golden jewel, then reach the green arch. Edit plan returns to your unchanged drawing.'],
      ['>','Dodge the sentries','Amber tiles are dangerous on your next move. Leave a lit tile before waiting. Guards turn clockwise every two turns. Tap a guard with its own brush to rotate it.'],
      ['2','Time the doors','A teal door is open. An orange one is closed. Each state lasts two turns. The pips count down. A closing door never traps you inside. Tap with the door brush to shift its timing.'],
      ['P','Cast an echo','Walk to a violet plate. Press E or Cast echo to rewind. A double repeats the recorded route and stays on the plate, opening every violet gate. The echo ignores guards and jewels. Restart to replace it.']
    ];
    modal('Workshop guide','<p>First visit? Try The Gilded Hall. Start with the lower jewel. Take the hallway below the red carpet and watch for amber tiles.</p>'+
      entries.map(([tile,label,desc])=>'<div class="guideRow"><canvas width="48" height="48" aria-hidden="true"></canvas><p><b>'+label+'.</b> '+desc+'</p></div>').join('')+
      '<h3>Keyboard controls</h3><p><b>Editor</b> · 1–0 select a brush. Arrows move the cursor. Space paints. Delete erases. Q rotates a guard brush or shifts a door. Enter tests.</p>'+
      '<p><b>Play</b> · Arrows or WASD move. Space waits. E casts. P pauses. R restarts. Escape returns to the editor.</p>'+
      '<p><b>Both</b> · Z undoes. Y redoes. ? opens this guide. Tab and Return operate buttons.</p>'+
      '<p><b>Saving</b> · Your latest draft stays in this browser when local storage is available. Keep a copy with Share code before switching devices.</p>'+
      '<div class="buttons"><button id="done" class="primary">Got it</button></div>');
    content.querySelectorAll('canvas').forEach((el,i)=>art.icon(el,entries[i][0]));
    $('done').onclick=()=>dialog.close();
  }
  $('help').onclick=help;
  const dirKeys={arrowup:0,w:0,arrowright:1,d:1,arrowdown:2,s:2,arrowleft:3,a:3};
  document.addEventListener('keydown',e=>{
    if(dialog.open || e.altKey || stroke) return;
    const k=e.key.toLowerCase(), mod=e.ctrlKey||e.metaKey;
    if(mod && k!=='z' && k!=='y') return;
    if((k==='enter'||k===' ') && e.target.closest('button')) return;
    if(e.repeat && !(k in dirKeys) && k!==' ') { e.preventDefault(); return; }
    if(k==='?') { e.preventDefault(); help(); return; }
    if(run && k==='p') { e.preventDefault(); pause(!paused); return; }
    if(run && k==='escape') { e.preventDefault(); if(paused) pause(false); else edit(); return; }
    if(run && k==='r') { e.preventDefault(); start(); return; }
    if(paused) return;
    if(k==='z' || k==='y') { e.preventDefault(); rewind(k==='z' && !e.shiftKey); return; }
    if(run) {
      if(run.result) return;
      if(k in dirKeys || k===' ' || k==='e') {
        e.preventDefault(); stopWalk(); focusMap();
        if(k==='e') cast(); else move(k===' '?run.pos:F.adjacent(run.pos,dirKeys[k]));
      }
      return;
    }
    if(k==='enter') { e.preventDefault(); start(); return; }
    if(/^[0-9]$/.test(k)) {
      e.preventDefault(); focusMap(); selectTool((Number(k)+9)%10); return;
    }
    if(k==='q' && (selected===3||selected===6)) { e.preventDefault(); $('cycle').click(); return; }
    if(k in dirKeys || k===' ' || k==='delete' || k==='backspace') {
      e.preventDefault(); focusMap();
      if(k in dirKeys) {
        const next=F.adjacent(keyCursor,dirKeys[k]);
        if(next>=0) keyCursor=next;
        cursor=keyCursor; draw();
      } else {
        cursor=keyCursor;
        beginStroke(k!==' '); lineTo(keyCursor); finishStroke();
      }
      describe(keyCursor);
    }
  });
  document.querySelectorAll('svg').forEach(el=>el.setAttribute('aria-hidden','true'));
  selectTool(0); save(); render();
})();

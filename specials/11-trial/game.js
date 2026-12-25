(() => {
  'use strict';
  const W=window.TrialWorld,E=window.TrialEngine,C=window.TrialCourt,M=window.TrialMap;
  const $=id=>document.getElementById(id);
  const score=window.TrialScore;
  const cue=name=>score?.play(name);
  const bird=original=>window.TrialCanary?.(original)||'';
  const face=(id,mood)=>window.TrialFace?.(id,mood)||'';
  const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const btn=(action,label,cls='',off=false,title='')=>'<button data-cmd="'+action+'" class="'+cls+'" '+(off?'disabled ':'')+(title?'title="'+safe(title)+'" aria-label="'+safe(title)+'"':'')+'>'+label+'</button>';
  const last=a=>a[a.length-1];
  const storage='trial-theft.1934.v1';
  const fresh=(history=[])=>({moves:[],tapes:[],phase:'heist',history,tribunal:null});
  const newCourt=traces=>({
    topic:0,source:'eyes',pressed:[],solved:[],
    trust:traces===0?5:traces<4?4:traces<7?3:2,wrong:0,closing:{},outcome:null
  });
  let state=fresh(), frames, docket=null, at=0, playing=0, walkTimer=0, muted=true;
  let notice='',bad=false, inspected='',hint=false, recentUndo=null;
  const commandPattern=/^[UDLR.ESV]$/;
  try {
    const saved=JSON.parse(localStorage.getItem(storage));
    const valid=a=>Array.isArray(a)&&a.length<=E.limit&&a.every(k=>typeof k==='string'&&commandPattern.test(k));
    if(saved&&valid(saved.moves)&&Array.isArray(saved.tapes)&&saved.tapes.length<=8&&
       saved.tapes.every(valid)&&Array.isArray(saved.history)&&['heist','court','verdict'].includes(saved.phase)) state=saved;
  } catch {}
  function save() {
    try {
      localStorage.setItem(storage,JSON.stringify(state));
      $('save').textContent='Saved on this device';
    } catch { $('save').textContent='Session only'; }
  }
  function restore() {
    frames=E.reconstruct(state.tapes,state.moves); at=frames.length-1;
    if(last(frames).finish) {
      state.moves=state.moves.slice(0,at);
      docket=C.prepare(frames);
      if(!Array.isArray(state.tribunal?.solved)||!Array.isArray(state.tribunal?.pressed)||state.phase==='heist') {
        state.tribunal=newCourt(last(frames).heat);state.phase='court';
      }
      if(state.phase==='verdict'&&!Array.isArray(state.tribunal.outcome)) state.phase='court';
      if(!Number.isInteger(state.tribunal.topic)||!docket.claims[state.tribunal.topic]) state.tribunal.topic=0;
      const r=state.tribunal, ids=docket.claims.map(q=>q.id);
      if(!Object.hasOwn(C.sources,r.source)) r.source='eyes';
      r.solved=[...new Set(r.solved.filter(id=>ids.includes(id)))];
      if(!Number.isInteger(r.trust)||r.trust<0||r.trust>5) r.trust=4;
      if(!Number.isInteger(r.wrong)) r.wrong=0;
      if(!r.closing||typeof r.closing!=='object') r.closing={};
      if(state.phase==='court') at=docket.claims[state.tribunal.topic].t;
    } else {state.phase='heist';state.tribunal=null;docket=null;}
    score?.scene(state.phase);
  }
  function report(message='',error=false) {
    notice=message; bad=error; $('announce').textContent=message;
  }
  const heist=()=>state.phase==='heist';
  const live=()=>heist()&&at===frames.length-1;
  const pos=f=>last(f.crew);
  const tile=f=>W.key(pos(f).x,pos(f).y);
  const carrying=f=>f.carrier!==null;
  const objectName={e:'Leave with bird',p:'Wedge with seal',j:'Lift the bird',m:'Enter the painting',u:'Enter the painting',c:'Loop camera',l:'Copy the register',b:'Ring the bell',d:'Send down chute'};
  function action(f) {
    const k=tile(f);
    if(k==='e'&&f.stashAt!==null) return 'Sign out empty-handed';
    if(k==='p'&&!pos(f).seal||k==='j'&&f.lift!==null||k==='l'&&f.ledger||
       (k==='e'||k==='d')&&!carrying(f)) return '';
    return objectName[k]||'';
  }
  function destination(f) {
    const p=pos(f);
    if(f.lift!==null) {
      if(tile(f)==='d'&&carrying(f)) return 'd';
      if(p.x>5&&!f.gate) return 'u';
      return 'e';
    }
    if(p.x>=5||E.gateDelay(f,state.tapes)>=0) return 'j';
    return 'p';
  }
  const marks={lift:'Lift',leave:'Exit',stash:'Urn',cross:'Iris',wedge:'Seal',plate:'Plate',portrait:'Canvas',bell:'Bell',deed:'Loan',loop:'Loop',trip:'Beam',film:'Photo',seen:'Sight'};
  function markers() {
    const list=[{t:0,label:'Start'}];
    for(const f of frames) {
      const main=e=>e.id===pos(f).id&&marks[e.kind]&&!['seen','film'].includes(e.kind);
      const e=f.events.find(main)||f.events.find(e=>['bell','loop','plate'].includes(e.kind))||
        f.events.find(e=>f.t>0&&e.id===pos(f).id&&['film','seen'].includes(e.kind)&&
          !frames[f.t-1].events.some(prior=>prior.id===e.id&&prior.kind===e.kind));
      if(e) list.push({t:f.t,label:marks[e.kind]+(e.id!==pos(f).id?' #'+(e.id+1):'')});
    }
    return list;
  }
  function stop() {
    clearInterval(playing); playing=0;
    clearTimeout(walkTimer); walkTimer=0;
  }
  function resetView() {
    stop(); report(); inspected=''; hint=false;
  }
  function frameChange(t,silent=false) {
    at=Math.min(frames.length-1,Math.max(0,Number(t)));
    inspected='';
    if(!silent) {stop();report();cue('page');}
    paint();
  }
  function playFilm() {
    if(playing) {stop();paint();return;}
    stop();report();
    if(frames.length===1)return;
    if(at===frames.length-1) at=0;
    cue('rewind');
    playing=setInterval(()=>{
      if(at+1>=frames.length-1) stop();
      frameChange(at+1,true);
    },470);
    paint();
  }
  function branch(t) {
    resetView(); recentUndo=heist()&&t<state.moves.length-1?{moves:state.moves.slice(),tapes:state.tapes.slice()}:null;
    state.moves=state.moves.slice(0,t);
    state.phase='heist'; state.tribunal=null; restore();
    cue('rewind'); report('Resumed at '+C.stamp(at)+'. The next move changes the film.');
    save();paint();
  }
  function record() {
    if(!live()||!state.moves.length||state.tapes.length>=8) return;
    resetView();recentUndo={moves:state.moves.slice(),tapes:state.tapes.slice()};
    state.tapes.push(state.moves.slice());state.moves=[];
    restore();cue('record');
    report('Coat '+state.tapes.length+' will repeat those steps and hold its last position. Move to start the next take.');
    save();paint();
  }
  function advance(cmd,auto=false) {
    if(!live()||at>=E.limit)return false;
    const before=last(frames), p=pos(before);
    if(W.turns[cmd]) {
      const [dx,dy]=W.turns[cmd];
      if(!E.walkable(before,p.x+dx,p.y+dy)) {
        const gate=W.key(p.x+dx,p.y+dy)==='g';
        report(gate?'The iris is shut. Let a recording reach the plate, wedge it with brass, or try the paintings.':'A wall blocks that step.',true);
        stop();paint();return false;
      }
    }
    if((cmd==='E'||cmd==='S')&&(!action(before)||cmd==='S'&&(tile(before)!=='j'||!p.seal)))return false;
    if(cmd==='V'&&(!carrying(before)||!W.besideUrn(p)))return false;
    const f=E.step(before,state.tapes,cmd);
    state.moves.push(cmd); frames.push(f); at=f.t;
    recentUndo=null;inspected='';report();
    const events=f.events.filter(e=>e.id===p.id);
    const heard=events.find(e=>['lift','bell','loop','portrait','leave'].includes(e.kind));
    if(heard)cue(heard.kind);
    else if(f.gate!==before.gate) cue('gate');
    else if(events.some(e=>e.kind==='trip')) cue('alarm');
    else cue(W.turns[cmd]?'step':'click');
    if(f.finish) {
      stop();state.phase='court';state.tribunal=newCourt(f.heat);docket=C.prepare(frames);
      score?.scene('court');
      report('You stand accused of stealing the original. Choose a record. Object to a lie or confirm the truth.');
      at=docket.claims[0].t;
    } else if(heard?.kind==='lift') report(f.swap?'620 grams for 620 grams. The needle never moved.':'The perch rises. A little paper strip prints “620 g”.');
    else if(heard?.kind==='portrait') report('You step out of the other canvas with varnish on your shoes.');
    else if(heard?.kind==='bell') report('The porter walks toward the bell for six seconds.');
    else if(heard?.kind==='loop') report('A single exposure will repeat for nine seconds.');
    else if(events.some(e=>e.kind==='stash')) report('The velvet bottom swallows the song. Now get yourself out.');
    else if(events.some(e=>e.kind==='deed')) report('Loan expired at midnight. Collection by the makers’ guild authorized. The register is now evidence.');
    else if(events.some(e=>e.kind==='wedge')) report('The seal holds the iris open. You can cross alone.');
    else if(f.events.some(e=>e.kind==='block')) report('A recorded step met a closed door. Check the film.',true);
    else if(!auto&&events.some(e=>e.kind==='trip')) report('The beam logged your coat. A trace raises the stakes in court.',true);
    save();paint();return true;
  }
  function walk(to) {
    stop();report();
    if(!live()) { inspected=W.key(to.x,to.y); paint();return; }
    const p=pos(last(frames));
    if(W.same(p,to)) { if(action(last(frames))) advance('E');else paint(); return; }
    const path=E.path(last(frames),p,to,true);
    if(!path?.length)return;
    if(E.gateDelay(last(frames),state.tapes)<0&&
      (p.x<5&&to.x>=5||p.x>5&&to.x<=5)) {
      report('The iris is locked. Stand on the brass plate and record a coat, or step into a painting.',true);paint();return;
    }
    function run() {
      walkTimer=0;
      if(!path.length||!live()||at>=E.limit)return;
      const current=last(frames), here=pos(current);
      const [dx,dy]=W.turns[path[0]]||[0,0];
      if(W.key(here.x+dx,here.y+dy)==='g'&&!current.gate) {
        const delay=E.gateDelay(current,state.tapes);
        if(delay>0) path.unshift(...Array(delay).fill('.'));
      }
      const a=path.shift();
      if(advance(a,!!path.length)&&path.length&&live()) walkTimer=setTimeout(run,155);
    }
    run();
  }
  function film(f) {
    const total=frames.length-1, wrap=$('film');
    if(!wrap.children.length) wrap.innerHTML='<div class="transport"><div id="playback"></div><input id="scrub" aria-label="Reconstruction time" type="range" min="0" max="0" value="0" step="1"><span id="counter"></span></div><div id="pins"></div>';
    $('playback').innerHTML=btn('play',playing?'Ⅱ':'▶','square',!total,playing?'Pause film':'Play film')+
      btn('back','‹','square',!f.t,'Previous second')+btn('next','›','square',at===total,'Next second');
    const range=$('scrub'); range.max=total;range.value=f.t;range.disabled=!total;
    range.style.setProperty('--progress',total?(100*f.t/total)+'%':'0%');
    range.setAttribute('aria-valuetext',C.stamp(f.t));
    $('counter').textContent=String(f.t).padStart(2,'0')+' / '+String(heist()?E.limit:total).padStart(2,'0');
    const pins=$('pins');
    pins.innerHTML=total?markers().map(m=>btn('seek-'+m.t,m.label+' <b>'+String(m.t).padStart(2,'0')+'</b>',at===m.t?'pin on':'pin')).join(''):'<span class="sub">Each step takes one second. Drag the film to rewind.</span>';
    const chosen=pins.querySelector('.on');
    if(chosen) {
      const bounds=pins.getBoundingClientRect(), item=chosen.getBoundingClientRect();
      if(item.right>bounds.right) pins.scrollLeft+=item.right-bounds.right+3;
      if(item.left<bounds.left) pins.scrollLeft-=bounds.left-item.left+3;
    }
    $('time').textContent=C.stamp(at);
  }
  function observations(i) {
    const kinds=[['seen','bell'],['lift','deed','wedge','leave','stash'],['film','loop','trip']][i];
    return frames.slice(0,at+1).flatMap(f=>f.events.filter(e=>
      kinds.includes(e.kind)&&(e.id===pos(f).id||e.kind==='bell'||e.kind==='loop'))
      .map(e=>({t:f.t,kind:e.kind})));
  }
  function watchers(f) {
    const box=$('watchers');box.hidden=!heist();
    if(box.hidden)return;
    if(!box.children.length) {
      box.innerHTML='<div class="where"><p class="eyebrow">Tomorrow’s witnesses</p>'+btn('endings','Verdicts','link')+'</div>'+
        '<div class="lineup">'+C.names.map((name,i)=>btn('watch-'+i,
          '<span class="face">'+face(i,'calm')+'</span><span>'+name.split(' ')[0]+'</span><b id="watch-'+i+'"></b>',
          'person',false,name+' · '+C.roles[i])).join('')+'</div>';
    }
    const count=k=>frames.slice(0,at+1).filter(s=>s.events.some(e=>e.id===pos(f).id&&e.kind===k)).length;
    $('watch-0').textContent=count('seen')+' in sight';
    $('watch-1').textContent=f.ledger?'Loan copied':f.lift!==null?'Lift filed':'Perch armed';
    $('watch-2').textContent=count('film')+' on film';
  }
  function witnessFile(i) {
    const records=observations(i);
    const summary=[
      'The porter can see along the amber tiles until a wall blocks him. The bell in the east gallery draws him away for six seconds.',
      'The director keeps the plinth readings and exit slips. A brass seal can hold the weight steady. Her loan register lies in the west gallery.',
      'The film technician sees every exposure inside the dashed blue box. The console loops the film for nine seconds. A recording can work it for you.'
    ];
    const label={seen:'Sight',bell:'Bell',lift:'Lift',deed:'Register',wedge:'Seal',leave:'Exit',stash:'Urn',film:'Frame',loop:'Loop',trip:'Beam'};
    const links=records.map(e=>btn('look-'+e.t,label[e.kind]+' · '+C.stamp(e.t),'pin')).join('');
    modal(C.names[i],'<div class="bio"><div class="face">'+face(i,'calm')+'</div><div><p class="eyebrow">'+C.roles[i]+'</p><p>'+summary[i]+'</p></div></div>'+
      '<h3>On the record</h3>'+(links?'<div class="choices">'+links+'</div>':'<p>No entries for this coat yet.</p>')+
      '<p class="caseNote">Each second seen by the porter, caught on film or in a live beam adds one trace. More traces mean less jury trust at the start of your trial.</p>'+
      '<div class="row">'+btn('dismiss','Back','main')+'</div>');
  }
  function heistDesk(f,goal) {
    const k=tile(f), p=pos(f), use=action(f), here=W.places[k];
    const canRecord=state.moves.length>0&&state.tapes.length<8&&live();
    let message, title, next;
    if(!live()) {
      title='Reconstruction';
      message='Previewing second '+at+' of '+(frames.length-1)+'. Resume here to change the route.';
      next=btn('branch','Resume here','main')+btn('return','Back to live');
    } else if(at>=E.limit) {
      title='The doors lock';
      message='The morning crew is here. Rewind to an earlier second or record this route for another coat.';
      next=btn('undo','Undo one second','main')+btn('retake','Retake');
    } else {
      title=f.stashAt!==null?'Walk away':carrying(f)?'Get it outside':'The Glass Canary';
      if(k==='p'&&!state.tapes.length&&!f.seal&&f.lift===null) {
        message='Record your route. Your past self will stand here while you slip through the iris.';
        next=btn('record','Record & rewind','main')+btn('use','Use seal instead');
      } else if(k==='j'&&f.lift===null) {
        message='The Canary rests on a pressure wire. Lift it, or leave a brass seal of equal weight.';
        next=btn('use','Lift bird','main')+btn('swap','Swap seal','',!p.seal);
      } else if((k==='m'||k==='u')&&goal!==k&&f.events.some(e=>e.kind==='portrait'&&e.id===p.id)) {
        message='You crossed the wall through wet paint. The iris never needed to open.';
        next=btn('go-'+goal,'To '+W.places[goal].name.toLowerCase(),'main')+btn('use','Go back');
      } else if(use) {
        message=k==='e'&&f.stashAt!==null?'Your pockets are empty. The bird is somewhere inside.':here.note;
        next=btn('use',use,'main');
        if(!['d','e'].includes(k)&&goal!==k) next+=btn('go-'+goal,'To '+W.places[goal].name.toLowerCase());
      } else {
        message=f.stashAt!==null?'The Canary is in the urn. Return to the staff exit and sign out empty-handed.':
          carrying(f)?'Leave through the staff exit or send the bird down the parcel chute. Then defend yourself in court.':
          goal==='p'?'Steal the bird, then cross-examine the witnesses. Walk to the brass plate and record a route to hold the gate open.':
          'Your recorded coats repeat their steps as you move. Head for the Canary, then find a way out.';
        if(goal==='j'&&!state.tapes.length) message='The path to the bird is open. Reach the plinth and choose how to lift it.';
        next=btn('go-'+goal,'Walk to '+({j:'Canary',e:'exit',p:'plate',u:'portrait'}[goal]||W.places[goal].name),'main');
        if(carrying(f)&&p.x>5) next+=btn('go-d','To chute');
      }
      if(carrying(f)&&W.besideUrn(p)) next+=btn('stash','Hide in urn');
    }
    const reel=state.tapes.length;
    return '<div class="brief"><div class="hero" data-art="bird"></div><div class="intro"><p class="eyebrow">'+(f.lift!==null?'Act I · Escape':'Act I · The heist')+'</p><h2>'+title+'</h2></div></div>'+
      '<div class="inset"><p class="lead">'+message+'</p><div class="row">'+next+'</div></div>'+
      '<div class="facts"><div><small>Coat</small><strong>'+(reel+1)+' / 9</strong></div><div><small>Iris</small><strong>'+(f.gate?'Open':'Shut')+'</strong></div><div><small>Traces</small><strong>'+f.heat+'</strong></div><div><small>Seal</small><strong>'+(p.seal?'Ready':'Used')+'</strong></div></div>'+
      '<div class="inset short">'+
      '<div class="where"><b>'+C.square(p)+' · '+(here?.name||(p.x<5?'West gallery':'East gallery'))+'</b><button data-cmd="floorplan" class="link">Floor plan</button></div>'+
      feedback(notice||instrument(f),bad)+
      '<div class="row actionrow">'+(k==='p'&&!reel&&!f.seal&&f.lift===null&&live()&&at<E.limit?'':btn('record','Record','',!canRecord,'Record this coat and rewind (Space)'))+btn('wait','Wait','',!live()||at>=E.limit,'Wait one second (.)')+btn('undo','Undo','',!live()||!at&&!recentUndo,'Undo last move or edit (Z)')+btn('reels','Tapes'+(reel?' · '+reel:''),'',!live())+'</div></div>'+
      '<div class="compass">'+[['U','↑'],['L','←'],['D','↓'],['R','→']].map(([d,m])=>btn('move-'+d,m,'',!live())).join('')+'</div>';
  }
  function instrument(f) {
    const count=f.freeze-f.t;
    const beam=f.beam?'Beam live':'Beam clear';
    const feed=count>0?'Camera loop '+count+'s':'Camera live';
    const seen=f.events.some(e=>e.id===pos(f).id&&e.kind==='seen');
    return [beam,feed,seen?'Porter sees you':f.bell>f.t?'Bell ringing':'Out of sight'].join(' · ');
  }
  const feedback=(message,error=false)=>'<div class="notice'+(error?' warn':'')+'" role="status">'+message+'</div>';
  function current() {return docket.claims[state.tribunal.topic];}
  function select(index) {
    resetView(); const r=state.tribunal;r.topic=index;
    if(r.solved.includes(current().id)) at=current().t;
    cue('page');save();paint();
  }
  function challenge(support) {
    stop();const r=state.tribunal, claim=current();
    if(r.solved.includes(claim.id)) return;
    if(at!==claim.t) {
      report('Wrong second. The court needs '+C.stamp(claim.t)+'. Use the marked time or drag the film.',true);
      cue('wrong'); paint(); return;
    }
    if(claim.answer!==r.source||claim.truth!==support) {
      r.trust=Math.max(0,r.trust-1);r.wrong++;
      report(claim.answer!==r.source?'That record cannot establish this point. Try another source.':'Read that evidence again. Does it support the witness or contradict them?',true);
      cue('wrong');
    } else {
      r.solved.push(claim.id);r.trust=Math.min(5,r.trust+1);hint=false;
      cue(support?'correct':'object');
      report((support?'Confirmed. ':'Objection sustained. ')+claim.note);
    }
    save();paint();
  }
  function courtDesk(f) {
    const r=state.tribunal,q=current(), solved=r.solved.includes(q.id), pressed=r.pressed.includes(q.id);
    const witnesses=C.names.map((name,i)=>{
      const topics=docket.claims.filter(c=>c.w===i);
      const n=topics.filter(t=>r.solved.includes(t.id)).length;
      const mood=i===q.w?(solved&&!q.truth?'caught':pressed&&!solved?'pressed':'calm'):'calm';
      return btn('call-'+i,'<span class="face" data-art="'+i+'-'+mood+'"></span><span>'+name.split(' ')[0]+' <b>'+n+'/'+topics.length+'</b></span>',i===q.w?'witness on':'witness',false,name+', '+C.roles[i]);
    }).join('');
    const topics=docket.claims.map((c,i)=>c.w===q.w?btn('topic-'+i,(r.solved.includes(c.id)?'✓ ':'')+c.title,i===r.topic?'topic on':'topic'):'').join('');
    const relevant=inspected&&W.places[inspected];
    return '<div class="hearing"><div class="witnesses">'+witnesses+'</div>'+
      '<div class="stand"><div class="where"><div><p class="eyebrow">'+C.roles[q.w]+'</p><h3>'+C.names[q.w]+'</h3></div>'+btn('seek-'+q.t,'↶ '+C.stamp(q.t),'pin on',false,'Find this statement on the film')+'</div>'+
      '<div class="topics">'+topics+'</div><blockquote>'+(solved?q.reply:q.line)+'</blockquote>'+
      (pressed&&!solved?'<p class="more">'+q.press+'</p>':'')+
      (hint&&!solved?feedback(q.hint):'')+
      (solved?'<p class="finding"><b>'+(q.truth?'Confirmed. ':'Objection sustained. ')+'</b>'+q.note+'</p>':'<div class="row">'+btn('press',pressed?'Hide detail':'Press further')+btn('hint',hint?'Hide hint':'Hint')+'</div>')+'</div>'+
      '<div class="evidence"><div class="where"><b>Exhibit · '+C.stamp(at)+'</b>'+btn('file','Case file','link')+'</div>'+
      '<div class="sources">'+Object.entries(C.sources).map(([k,label])=>btn('source-'+k,label,r.source===k?'on':'')).join('')+'</div>'+
      '<div class="readout">'+btn('inspect',M.exhibit(frames,at,r.source),'scanButton',false,'Enlarge this exhibit')+'<p class="proof">'+C.proof(f,r.source)+'</p></div>'+
      (relevant?'<small>'+relevant.name+' · '+relevant.note+'</small>':'')+
      (notice&&(!solved||bad)?feedback(notice,bad):'')+
      '<div class="row">'+(solved?btn('more',r.solved.length===docket.claims.length?'Closing argument':'Next statement','main'):btn('object','Object!','main')+btn('agree','Confirm'))+'</div></div>'+
      '<div class="jury"><div><b>Jury '+r.trust+'/5</b> · '+r.solved.length+'/'+docket.claims.length+' findings</div>'+btn('closecase','Closing →')+'</div></div>';
  }
  function verdictDesk() {
    const r=state.tribunal, [,title,copy]=r.outcome;
    return '<div class="verdict"><p class="eyebrow">The court has ruled</p><div class="portrait" data-art="bird"></div><h2>'+safe(title)+'</h2><p class="lead">'+safe(copy)+'</p>'+
      '<div class="notice">'+r.solved.length+' findings · '+r.trust+'/5 trust · '+btn('endings',state.history.length+' of 8 endings','link')+'</div>'+
      '<div class="row">'+btn('appeal','Reopen trial','main')+btn('fresh','New heist')+'</div>'+
      '<div class="row">'+btn('reedit','Rewind heist')+btn('file','Case file')+'</div></div>';
  }
  function paint() {
    const f=frames[at], r=state.tribunal;
    const active=document.activeElement?.dataset?.cmd;
    document.body.dataset.phase=state.phase;
    $('mode').textContent=heist()?(live()?'Midnight · Orpheum Museum':'Preview · Reconstruction'):
      state.phase==='court'?'Act II · Reconstruction':'Exhibit A · Sealed film';
    $('footer').textContent=heist()?'Click a tile or use arrows · Space records · E interacts':'Drag the film to inspect another second';
    const goal=heist()?destination(f):'';
    M.paint(f,frames,goal,!live(),r?.source);
    trackCoat(f);
    film(f);
    watchers(f);
    const desk=$('desk'), next=document.createElement('template');
    next.innerHTML=heist()?heistDesk(f,goal):state.phase==='court'?courtDesk(f):verdictDesk();
    // Keep the illustration nodes intact while scrubbing the film.
    for(const slot of next.content.querySelectorAll('[data-art]')) {
      const key=slot.dataset.art, [who,mood]=key.split('-');
      const existing=desk.querySelector('[data-art="'+key+'"] svg');
      if(existing) slot.append(existing);
      else slot.innerHTML=key==='bird'?bird(false):face(+who,mood);
    }
    desk.replaceChildren(next.content);
    if(active) document.querySelector('[data-cmd="'+active+'"]:not(:disabled)')?.focus({preventScroll:true});
  }
  function trackCoat(f,center=false) {
    const box=$('viewport');
    if(!box.classList.contains('zoomed'))return;
    const width=$('map').clientWidth/11, p=pos(f);
    const x=(p.x+.5)*width,y=(p.y+.5)*width, margin=width*.8;
    if(center||x<box.scrollLeft+margin||x>box.scrollLeft+box.clientWidth-margin) box.scrollLeft=x-box.clientWidth/2;
    if(center||y<box.scrollTop+margin||y>box.scrollTop+box.clientHeight-margin) box.scrollTop=y-box.clientHeight/2;
  }
  function modal(title,content) {
    stop();
    const sheet=$('sheet');
    const active=sheet.contains(document.activeElement)?document.activeElement.dataset.cmd:'';
    sheet.innerHTML='<header><h2 id="sheetTitle">'+title+'</h2>'+btn('dismiss','×','square',false,'Close dialog')+'</header><div class="sheetBody">'+content+'</div>';
    if(!sheet.open) sheet.showModal();
    else if(active) sheet.querySelector('[data-cmd="'+active+'"]')?.focus({preventScroll:true});
  }
  const dismiss=()=>{if($('sheet').open)$('sheet').close();};
  function guide() {
    modal('Field guide','<p class="eyebrow">I · Steal the Glass Canary</p><p>Click a tile or use the arrow keys. Each step costs one second. The building locks at 48 seconds. Time stands still while you decide.</p>'+
      '<p><b>First job.</b> Walk to the brass plate. Record your route. Walk to the Canary while your earlier coat holds the iris open. Lift the bird, return to the exit and leave. The museum will put you on trial.</p>'+
      '<p><b>Other ways in.</b> Wedge the brass plate with your seal, or look closely at the two paintings. A coat on tape can hold a plate, ring a bell, loop the film or use the paintings. Only the live thief handles physical evidence, the seal and the bird.</p>'+
      '<p><b>Stay unseen.</b> The porter sees the amber tiles. The camera watches the dashed box. The beam turns red for three seconds, then clears for three. Each exposed second adds one trace. More traces mean less jury trust.</p>'+
      '<p><b>Explore.</b> Tap a sculpture to read its label, or a witness to review their records. Zoom in to inspect the floor. Use Tapes to delay a recording or remove a waiting second.</p>'+
      '<p class="eyebrow">II · Defend yourself</p><p>Press a witness for details. Jump to the time on a statement and select the record that tests it. Object if the account is false, confirm if true. Correct findings restore jury trust. Tap an exhibit to enlarge it. Open the case file to review findings or rewrite the heist from the displayed second.</p>'+
      '<p><b>Shortcuts</b> · Arrows or WASD move. E interacts. Space records. Period waits. Z undoes. In court use 1–3 to call a witness, P to press, arrows to scrub, O to object, C to confirm and F for the file. M toggles sound. Escape closes a sheet.</p>'+
      '<div class="row">'+btn('dismiss','Understood','main')+btn(heist()?'floorplan':'file',heist()?'Floor plan':'Case file')+'</div>');
  }
  function floorplan() {
    modal('Floor plan','<p>Choose a landmark to walk there. You can stop midway by choosing another tile.</p><div class="landmarks">'+
      ['p','j','e','l','m','u','g','c','b','d'].map(k=>btn('go-'+k,'<strong>'+C.square(W.at(k))+' · '+W.places[k].name+'</strong><span>'+W.places[k].note+'</span>','landmark',!live())).join('')+'</div>'+
      '<h3>Exhibition labels</h3><div class="choices">'+W.exhibits.map((p,i)=>btn('exhibit-'+i,p.name)).join('')+'</div>');
  }
  function showExhibit(i) {
    const p=W.exhibits[i], f=frames[at];
    let cta='';
    if(live()&&p.goal) cta=btn('go-'+p.goal,'Walk to '+W.places[p.goal].name.toLowerCase(),'main');
    if(live()&&i===4&&carrying(f)) cta=W.besideUrn(pos(f))?btn('stash','Hide the Canary','main'):btn('urn','Walk beside the urn','main');
    const art='<svg class="museumPiece" viewBox="-50 -48 100 96" aria-hidden="true"><use href="#gal-plinth"/><use href="#gal-'+p.art+'" transform="scale('+(i===1?-1:1)+' 1)"/></svg>';
    modal(p.name,'<div class="bio">'+art+'<div><p class="eyebrow">Exhibit '+C.square(p)+' · '+p.year+'</p><p>'+p.text+'</p></div></div>'+
      '<div class="row">'+cta+btn('dismiss','Back')+'</div>');
  }
  function tapes() {
    const until=Math.max(at,...state.tapes.map(a=>a.length));
    const prediction=frames.slice();
    while(last(prediction).t<until) prediction.push(E.step(last(prediction),state.tapes,'.'));
    const reels=state.tapes.map((a,i)=>{
      const p=last(prediction).crew[i], k=W.key(p.x,p.y);
      const blocked=prediction.find(f=>f.events.some(e=>e.id===i&&e.kind==='block'));
      const route=a.map(k=>({L:'←',R:'→',U:'↑',D:'↓',E:'◆',S:'◇',V:'✧','.':'·'}[k])).join(' ');
      return '<div class="reel"><div><b>Coat '+(i+1)+' · '+a.length+' s · '+C.square(p)+' '+(W.places[k]?.name||'')+'</b><p>'+route+'</p>'+
        (blocked?feedback('Blocked at '+C.stamp(blocked.t)+'. The coat may miss its mark.',true):'')+
        '<div class="choices">'+btn('sooner-'+i,'−1 second','',a[0]!=='.'||a.length<2)+btn('later-'+i,'+1 second','',a.length>=E.limit)+btn('drop-'+i,'Discard')+'</div></div></div>';
    }).join('');
    modal('Recorded coats','<p>'+(reels?'A coat stands still after its last input. Add a second of waiting at the start to retime it. Below are the projected final positions if you wait.':'Walk a route and press Record. An earlier coat will replay your steps while you move.')+'</p>'+
      reels+'<div class="row">'+btn('retake','Restart current take','',!state.moves.length)+
      (recentUndo?btn('undo','Undo edit'):'')+btn('dismiss','Back','main')+'</div>');
  }
  function editTape(op,index) {
    const tape=state.tapes[index];
    if(!tape)return;
    recentUndo={moves:state.moves.slice(),tapes:state.tapes.slice()};
    if(op==='drop') state.tapes.splice(index,1);
    if(op==='later'&&tape.length<E.limit) state.tapes[index]=['.',...tape];
    if(op==='sooner'&&tape[0]==='.'&&tape.length>1) state.tapes[index]=tape.slice(1);
    restore();cue('rewind');report('Reconstructed the film with the edited tapes.');save();paint();
    if(heist()) tapes();else dismiss();
  }
  function casefile() {
    const r=state.tribunal;
    const entries=docket.claims.filter(c=>r.solved.includes(c.id)).map(c=>'<li><b>'+C.stamp(c.t)+' · '+C.names[c.w]+'</b><br>'+c.note+'</li>').join('');
    modal('The State v. Coat '+(state.tapes.length+1),'<p class="eyebrow">Charged with theft of the original Glass Canary</p><div class="comparison"><figure>'+bird(true)+'<figcaption>Maker’s plate • 1,840 g</figcaption></figure><figure>'+bird(false)+'<figcaption>Display photo • Midnight</figcaption></figure></div>'+
      '<p>The original has a fused cobalt ring around its ankle. Every gear sits on the same base as the bird. Read the untouched plinth at midnight to check the weight.</p>'+
      '<h3>Findings</h3>'+(entries?'<ol>'+entries+'</ol>':'<p>No findings yet. Press a witness and compare their statement with the matching film record.</p>')+
      '<p>Jury trust '+r.trust+'/5 · '+r.wrong+' missed challenges · '+last(frames).heat+' seconds exposed.</p><div class="row">'+btn('dismiss','Back','main')+(state.phase==='court'?btn('closecase','Closing argument'):'')+
      btn('recut','Rewrite from '+C.stamp(Math.min(at,frames.length-2)))+'</div>');
  }
  function inspect() {
    const s=state.tribunal.source, f=frames[at];
    const key={
      eyes:'The compass shows the porter’s line of sight. Amber tiles on the floor show the full extent of his view.',
      floor:'Gold marks your steps. Blue marks the recorded coats. Each dot comes from the floor contacts at this second.',
      film:'The box on the museum plan marks the camera’s field. A loop repeats the last real photograph while the clock keeps running.',
      scale:'The dial is connected to the bird’s perch. The object file also records loans and changes in the weight of the pottery.'
    };
    modal(C.sources[s]+' · '+C.stamp(at),'<div class="enlargement">'+M.exhibit(frames,at,s)+'</div><p class="proof">'+C.proof(f,s)+'</p><p>'+key[s]+'</p>'+
      '<div class="row">'+btn('dismiss','Back to the stand','main')+(s==='film'&&f.negative!==at?btn('look-'+f.negative,'Find original exposure'):'')+'</div>');
  }
  function endings() {
    const list=[
      ['guilty','Guilty','Let the museum tell the whole story.'],
      ['split','Hung jury','Raise a doubt and leave a question unanswered.'],
      ['clear','Not guilty','Prove which bird left the gallery and how.'],
      ['echo','An impossible alibi','Have a recording in another room at the moment of the lift.'],
      ['urn','Still on display','Inspect the blue urn. Can you leave empty-handed?'],
      ['guild','Restitution','Find the loan register, then defend the glassworkers’ claim.'],
      ['fraud','The director indicted','Connect the model, the scale, the negative and the departure.'],
      ['ghost','No one in the frame','Leave no traces. Challenge the sighting and the crossing, then account for the camera.']
    ];
    modal('Verdicts on file','<p>Discovered '+state.history.length+' of '+list.length+'. Reopen a trial to change your argument or rewind the heist to change the evidence.</p>'+
      '<ol class="endings">'+list.map(([id,title,clue])=>'<li><b>'+(state.history.includes(id)?'✓ '+title:'Sealed')+'</b><br>'+clue+'</li>').join('')+'</ol>'+
      '<div class="row">'+btn('dismiss','Back','main')+'</div>');
  }
  function closing() {
    const r=state.tribunal,a=r.closing;
    const choices=(key,values)=>'<div class="choices">'+Object.entries(values).map(([v,l])=>btn('choose-'+key+'-'+v,l,a[key]===v?'on':'')).join('')+'</div>';
    modal('Closing argument','<p>Jury trust '+r.trust+'/5 · '+r.solved.length+' findings. The jury can only consider points established on the stand.</p>'+
      '<h3>What came off the perch?</h3>'+choices('bird',{original:'The original',copy:'A model',nothing:'Nothing'})+
      '<h3>Where did it go?</h3>'+choices('exit',{e:'Out the staff door',d:'Down the chute',v:'Stayed in the museum'})+
      '<h3>What are you asking for?</h3>'+choices('plea',{doubt:'Dismiss for doubt',return:'Return it to the guild',expose:'Investigate the director'})+
      '<div class="row">'+btn('verdict','Ask for a verdict','main',!a.bird||!a.exit||!a.plea)+btn('dismiss','Keep questioning')+'</div>');
  }
  function submit() {
    const r=state.tribunal;r.outcome=C.verdict(r,last(frames),r.closing);
    if(!state.history.includes(r.outcome[0])) state.history.push(r.outcome[0]);
    state.phase='verdict';at=frames.length-1;
    dismiss();resetView();score?.scene('verdict');cue('gavel');save();paint();
  }
  function toggleSound() {
    muted=!score?.enable(muted);
    $('sound').textContent=muted?'Sound off':'Sound on';
    $('sound').setAttribute('aria-pressed',String(!muted));
    if(!muted)cue('click');
  }
  function restart() {
    modal('Start a new case?','<p>This replaces the current heist and hearing. Your discovered verdicts stay on file.</p><div class="row">'+btn('fresh','New case','main')+btn('dismiss','Keep playing')+'</div>');
  }
  function command(code) {
    const [op,arg,value]=code.split('-');
    const r=state.tribunal;
    if(op==='play') return playFilm();
    stop();
    switch(op) {
      case 'dismiss': dismiss();paint();return;
      case 'guide': return guide();
      case 'file': return casefile();
      case 'inspect': return inspect();
      case 'watch': return witnessFile(+arg);
      case 'exhibit': return showExhibit(+arg);
      case 'stash': dismiss();return advance('V');
      case 'urn': dismiss();return walk({x:9,y:3});
      case 'look': dismiss();return frameChange(+arg);
      case 'endings': return endings();
      case 'reels': return tapes();
      case 'floorplan': return floorplan();
      case 'go': dismiss();return walk(W.at(arg));
      case 'move': return advance(arg);
      case 'record': return record();
      case 'wait': return advance('.');
      case 'use': return advance('E');
      case 'swap': return advance('S');
      case 'undo':
        if(!live())return;
        if(recentUndo) {
          dismiss();
          state.moves=recentUndo.moves;state.tapes=recentUndo.tapes;recentUndo=null;
          restore();report('Last edit undone.');cue('rewind');break;
        }
        if(at) return branch(at-1);
        return;
      case 'retake': dismiss();return branch(0);
      case 'branch': return branch(at);
      case 'return': return frameChange(frames.length-1);
      case 'back':return frameChange(at-1);
      case 'next':return frameChange(at+1);
      case 'seek':return frameChange(+arg);
      case 'drop':case 'sooner':case 'later':return editTape(op,+arg);
      case 'fresh':
        dismiss();resetView();recentUndo=null;state=fresh(state.history);restore();break;
      case 'call': {
        let i=docket.claims.findIndex(q=>q.w===+arg&&!r.solved.includes(q.id));
        if(i===-1)i=docket.claims.findIndex(q=>q.w===+arg);
        return select(i);
      }
      case 'topic':return select(+arg);
      case 'more': {
        const i=docket.claims.findIndex(q=>!r.solved.includes(q.id));
        if(i<0)return closing();
        return select(i);
      }
      case 'press':
        if(r.solved.includes(current().id))return;
        if(r.pressed.includes(current().id))r.pressed=r.pressed.filter(id=>id!==current().id);
        else r.pressed.push(current().id);
        report();cue('press');break;
      case 'hint':hint=!hint;report();break;
      case 'source':r.source=arg;report();cue('page');break;
      case 'object':return challenge(false);
      case 'agree':return challenge(true);
      case 'closecase':return closing();
      case 'choose':r.closing[arg]=value;save();return closing();
      case 'verdict':return submit();
      case 'appeal':
        state.phase='court';r.outcome=null;r.trust=Math.max(3,r.trust);
        resetView();score?.scene('court');report('The hearing has reopened. Your findings are still on file.');break;
      case 'reedit':
        modal('Rewind the heist?','<p>Resume just before the bird was lifted. The current testimony will be replaced when you leave again.</p><div class="row">'+btn('rewrite','Resume before lift','main')+btn('dismiss','Cancel')+'</div>');return;
      case 'recut': {
        const t=Math.min(at,frames.length-2);
        modal('Rewrite the evidence?','<p>Keep the tapes and all actions through '+C.stamp(t)+'. The rest of the film and this hearing will be replaced. Discovered verdicts stay on file.</p><div class="row">'+btn('resume-'+t,'Resume heist','main')+btn('dismiss','Cancel')+'</div>');return;
      }
      case 'resume':dismiss();return branch(+arg);
      case 'rewrite':dismiss();return branch(last(frames).lift-1);
      default:return;
    }
    save();paint();
  }
  $('sound').addEventListener('click',toggleSound);
  $('zoom').addEventListener('click',()=>{
    const enlarged=$('viewport').classList.toggle('zoomed');
    $('zoom').textContent=enlarged?'Fit −':'Zoom +';
    $('zoom').title=enlarged?'Fit the museum to the screen':'Enlarge the museum';
    $('zoom').setAttribute('aria-pressed',String(enlarged));
    trackCoat(frames[at],true);
  });
  $('guide').addEventListener('click',guide);
  $('restart').addEventListener('click',restart);
  $('sheet').addEventListener('cancel',()=>requestAnimationFrame(paint));
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-cmd]');
    if(button&&!button.disabled)command(button.dataset.cmd);
    const cell=e.target.closest('[data-x]');
    if(cell)walk({x:+cell.dataset.x,y:+cell.dataset.y});
    const exhibit=e.target.closest('[data-plaque]');
    if(exhibit)showExhibit(+exhibit.dataset.plaque);
  });
  $('map').addEventListener('pointerover',e=>{
    const cell=e.target.closest('[data-x]');
    if(!live()||walkTimer||!cell||e.pointerType==='touch')return;
    M.preview(frames[at],{x:+cell.dataset.x,y:+cell.dataset.y});
  });
  $('map').addEventListener('pointerleave',()=>M.preview(frames[at],null));
  $('film').addEventListener('input',e=>{if(e.target.id==='scrub')frameChange(+e.target.value);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();paint();}});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||$('sheet').open)return;
    const k=e.key.toLowerCase();
    if(e.target.tagName==='INPUT'&&k.startsWith('arrow'))return;
    if(e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return;
    if(k==='?'){e.preventDefault();return guide();}
    if(k==='m'&&!e.repeat)return toggleSound();
    if(k==='escape'){stop();if(heist()&&!live())return frameChange(frames.length-1);paint();return;}
    const keys=live()?{arrowup:'move-U',arrowdown:'move-D',arrowleft:'move-L',arrowright:'move-R',
      w:'move-U',a:'move-L',s:'move-D',d:'move-R','.':'wait',' ':'record',z:'undo',e:'use',t:'reels',i:'floorplan'}:
      {arrowleft:'back',arrowright:'next',' ':'play',...(state.phase==='court'?{'1':'call-0','2':'call-1','3':'call-2',p:'press',o:'object',c:'agree',f:'file'}:{})};
    if(keys[k]) {e.preventDefault();if(!e.repeat||k.startsWith('arrow')||['w','a','s','d','.'].includes(k))command(keys[k]);}
  });
  restore();save();paint();
})();

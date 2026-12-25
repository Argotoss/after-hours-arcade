(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const {sites,questions}=MaydayCase, get=id=>sites.find(s=>s.id===id);
  const key='mayday-below.72.v1';
  const fresh=()=>({found:[],seen:[],x:280,y:438,time:0,delay:0,mark:null,aligned:false,answers:[-1,-1,-1],proof:['','',''],closed:false});
  const state=fresh();
  let station='dive',storage=true, audio=null, enabled=false;
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if(data) {
      for(const field of ['found','seen']) if(Array.isArray(data[field]))state[field]=[...new Set(data[field].filter(get))];
      for(const [field,min,max] of [['x',70,2370],['y',95,826],['time',0,72],['delay',-480,480],['mark',0,72]])
        if(Number.isFinite(data[field])&&data[field]>=min&&data[field]<=max)state[field]=data[field];
      questions.forEach((q,i)=>{
        if(q.options[data.answers?.[i]])state.answers[i]=Number(data.answers[i]);
        if(state.found.includes(data.proof?.[i]))state.proof[i]=data.proof[i];
      });
      state.aligned=data.aligned===true&&state.delay===360&&state.mark===60;
      state.closed=data.closed===true&&state.aligned&&state.found.length===7;
    }
  } catch { storage=false; }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { storage=false; }
    $('saveState').textContent=storage?'Saved locally':'Session only';
  }
  const icon=id=>`<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  function sound(id) {
    if(!enabled || !audio)return;
    const notes={ping:[945,651],echo:[1260],scan:[316,426,536],take:[392,494,588,784],click:[480],done:[392,494,588,784,988,1176],hit:[160,93,125]};
    (notes[id]||notes.click).forEach((hz,i)=>{
      const o=audio.createOscillator(),v=audio.createGain(),start=audio.currentTime+i*(id==='ping' ? .26 : .095);
      o.type=id==='hit'?'triangle':'sine';o.frequency.value=hz;
      v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(id==='echo' ? .027 : .065,start+.012);
      v.gain.exponentialRampToValueAtTime(.0001,start+(id==='ping'?1.45:.38));
      o.connect(v);v.connect(audio.destination);o.start(start);o.stop(start+1.6);
    });
  }
  $('audio').onclick=()=>{
    try {
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      enabled=!enabled;
      if(enabled){audio.resume();sound('ping');}else audio.suspend();
      $('audio').innerHTML=icon(enabled?'sound':'muted');
      $('audio').setAttribute('aria-pressed',String(enabled));
      $('audio').setAttribute('aria-label',enabled?'Mute sound':'Enable sound');
      $('audio').title=enabled?'Sound on':'Sound off';
    } catch { $('audio').textContent='–';$('audio').disabled=true; }
  };
  const sheet=$('sheet'), active=id=>station===id&&!sheet.open&&!document.hidden;
  const game={state,active,save,sound,refresh,tab,collect,exhibit,icon};
  const dive=MaydayDive(game), tape=window.MaydayRecorder?.(game);
  function open(html) {
    dive.stop();tape?.pause();
    $('page').innerHTML=html;
    if(!sheet.open) sheet.showModal();
    sheet.scrollTop=0;$('close').focus({preventScroll:true});
  }
  function close(){if(sheet.open)sheet.close();}
  $('close').onclick=close;
  sheet.addEventListener('click',e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();}});
  function tab(name) {
    close();dive.stop();tape?.pause();station=name;
    for(const id of ['dive','recorder','report'])$(id).hidden=id!==name;
    document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===name)));
    if(name==='dive'){refresh();dive.draw();}
    if(name==='recorder')tape?.mount();
    if(name==='report')report();
    window.scrollTo(0,0);save();
  }
  function refresh() {
    const n=state.found.length, known=sites.filter(s=>state.seen.includes(s.id)&&!state.found.includes(s.id));
    $('count').textContent=n+' / 7';
    $('brief').innerHTML=`<div class="overline"><span>Inquiry 72</span><span class="stamp">${state.closed?'Closed':'Open file'}</span></div>
      <h2>${state.closed?'One landing.':n===7?'Wreck surveyed.':'Two landings.'}</h2>
      <p>${state.closed?'The shore ledger has been corrected. The original evidence is still on file.':n===7?'Compare the flight recorder and the buoy clock. Then file your findings.':'The harbor logged Lark 72 landing twice, six minutes apart. The nearest runway is 90 miles away.'}</p>
      <div class="slip"><small>Harbor ledger &nbsp; / &nbsp; Lark 72</small><div><b>04:17:12</b> LAND <i>01</i></div><div><b>04:23:12</b> LAND <i>02</i></div></div>
      <div class="task"><small>${n===7?'Next station':'Dive objective'}</small><strong>${n===7?'Reconstruct the flight':!known.length?'Ping the wreck with sonar':'Approach a diamond and scan'}</strong></div>
      <button class="ink" data-action="${n===7?'recorder':known.length?'course':'ping'}">${n===7?'Open recorder':known.length?'Pilot to next echo':'Send sonar pulse'} ${icon('right')}</button>`;
    $('tracks').innerHTML=`<div class="overline"><span>Recovered</span><b>${n} / 7</b></div><div class="contacts">${sites.map(s=>{
      const found=state.found.includes(s.id),seen=state.seen.includes(s.id);
      return `<button data-site="${s.id}" class="${found?'found':seen?'seen':''}" title="${found?s.part:seen?'Pilot to '+s.title:'Uncharted signal '+s.code}" aria-label="${s.code} ${found?s.part:seen?'Pilot to '+s.title:'Find signal'}">${found?'✓':seen?s.code:'·'}</button>`;
    }).join('')}</div>
    <p>${n===7?'All seven exhibits logged.':known.length?'Select a code to set a course. Check marks reopen exhibits.':'Follow the gold bearing. Sonar reveals nearby sites.'}</p>`;
  }
  function collect(id) {
    if(!state.found.includes(id))state.found.push(id);
    save();refresh();sound('take');exhibit(id,true);
  }
  function exhibit(id,taken=false) {
    const s=get(id);if(!s||!state.found.includes(id))return;
    open(`<div class="overline">${taken?'Recovered':'Exhibit'} &nbsp; / &nbsp; ${s.code} &nbsp; / &nbsp; ${s.title}</div>
    <h2 id="sheetTitle">${s.part}</h2><canvas id="sketch" width="1040" height="540" aria-label="${s.item}"></canvas>
    <div class="overline line"><span>${s.source}</span><b>${s.tag}</b></div>
    <h3>${s.clue}</h3><p>${s.detail}</p><div class="actions">
    <button data-action="log">Evidence log</button>
    <button class="ink" data-action="${taken&&state.found.length===7?'recorder':'close'}">${taken&&state.found.length===7?'Open recorder':taken?'Continue dive':'Return'} ${icon('right')}</button></div>`);
    const c=$('sketch').getContext('2d');c.scale(2,2);
    window.MaydayExhibit?.(c,id);
  }
  const panorama='<canvas class="panorama" width="1470" height="490" aria-label="Wreck chart. Select a marked location or use the exhibit list."></canvas>';
  function chooseSite(id){
    if(state.found.includes(id))exhibit(id);
    else {tab('dive');dive.course(id);}
  }
  function log(){
    dive.remember();
    open(`<div class="overline">Salvage manifest &nbsp; / &nbsp; ${state.found.length} of 7</div>
      <h2 id="sheetTitle">Evidence log</h2>${panorama}
      <details class="witness"><summary>Original witness statements</summary>
      <p><b>04:17:12 · Trawler</b><br>“A white belly came over the bow. One long splash, then just the red tail.”</p>
      <p><b>04:23:12 · Harbor clerk</b><br>“The machine printed LAND again. I assumed they had flown another circuit.”</p></details>
      <div class="manifest">${sites.map(s=>{
        const found=state.found.includes(s.id),seen=state.seen.includes(s.id);
        return `<button data-site="${s.id}"><b>${s.code}</b><span><strong>${found?s.part:seen?s.title:'Uncharted signal'}</strong><small>${found?s.item:seen?'Set course':'Search this sector'}</small></span>${icon('right')}</button>`;
      }).join('')}</div><div class="actions"><button data-action="dive">Dive</button><button class="ink" data-action="recorder">Recorder ${icon('right')}</button></div>`);
    dive.chart($('page').querySelector('.panorama'),chooseSite);
  }
  $('log').onclick=log;
  $('guide').onclick=()=>open(`<div class="overline">Brass Tides × Black Box</div><h2 id="sheetTitle">Field manual</h2>
    <h3>01 &nbsp; Survey the wreck</h3><p>Steer with WASD, the arrows or a tap in open water. Drag to change course. Press Space for sonar. Follow the gold bearing and ping again to chart more of the wreck.</p>
    <p>Tap a diamond or select a signal in the log to pilot there. In range, press E or Scan. Recover all seven exhibits, including the buoy beyond the tail.</p>
    <h3>02 &nbsp; Compare clocks</h3><p>The orange flight recorder and the mooring receipt unlock two timelines. Scrub to the first wet reading and mark it. The left and right arrows step through seconds. M marks contact. Shift the shore record until the pulses coincide, then lock the comparison.</p>
    <h3>03 &nbsp; File findings</h3><p>Choose an explanation and a supporting exhibit for each question. You can revise a report without losing evidence. Use 1, 2 and 3 to switch stations, J for the log and Escape to close a sheet.</p>
    <p class="fine">This fictional inquiry saves progress locally when storage is available. Sound is optional. Opening a sheet pauses the dive and playback.</p>
    <div class="actions"><button data-action="reset">Reset case</button><button class="ink" data-action="close">Resume</button></div>`);
  function report(graded=false) {
    const ready=state.found.length===7&&state.aligned;
    const success=questions.map((q,i)=>state.answers[i]===q.key&&q.proof.includes(state.proof[i]));
    if(graded&&ready&&success.every(Boolean)){state.closed=true;sound('done');save();refresh();}
    const final=state.closed;
    $('report').innerHTML=`<div class="reportHead"><div><div class="overline">Board of inquiry &nbsp; / &nbsp; 72</div>
      <h2>${final?'One landing, two receipts.':'File your findings'}</h2></div><button data-action="log">${icon('book')} Evidence log</button></div>
      ${final?`<div class="verdict"><span class="stamp">Case closed</span><p>At 04:17:12 the crew put Lark 72 down beside the fishing fleet. Six minutes later, a buoy sent the same impact home. The harbor strikes its second landing from the ledger.</p></div>`:
        `<div class="requirements"><button data-action="dive">${state.found.length}/7 exhibits ${icon('right')}</button><button data-action="recorder">${state.aligned?'✓ Clocks aligned':'Align recorder clocks'} ${icon('right')}</button></div>`}
      ${final?panorama:''}<div class="questions">${questions.map((q,i)=>`<article class="paper">
        <div class="overline">0${i+1} &nbsp; / &nbsp; ${q.label}</div><h3>${q.title}</h3>
        <div class="options">${q.options.map((o,j)=>`<button data-q="${i}" data-a="${j}" aria-pressed="${state.answers[i]===j}" ${final?'disabled':''}><b>${'ABC'[j]}</b>${o}</button>`).join('')}</div>
        <label>Supporting exhibit<select data-proof="${i}" ${final?'disabled':''}><option value="">Select evidence…</option>
        ${sites.filter(s=>state.found.includes(s.id)).map(s=>`<option value="${s.id}" ${state.proof[i]===s.id?'selected':''}>${s.code} · ${s.part}</option>`).join('')}</select></label>
        <p class="response ${success[i]?'ok':''}">${graded||final?success[i]?'✓ '+q.why:state.answers[i]===q.key?'That explanation fits. Cite an exhibit that directly confirms it.':q.hint:''}</p></article>`).join('')}</div>
      <div class="reportFoot" role="status">${final?'The three findings are on record.':!ready?'Recover all seven exhibits and lock the recorder comparison to file.':graded?'Review the clues above, then resubmit.':'Select a finding and cite evidence in each column.'}
        <button class="primary" data-action="${final?'dive':'file'}" ${!ready?'disabled':''}>${final?'Revisit wreck':'File report'} ${icon('right')}</button></div>`;
    if(final)dive.chart($('report').querySelector('.panorama'),chooseSite);
    if(graded)window.scrollTo(0,0);
  }
  $('report').addEventListener('change',e=>{
    if(e.target.matches('[data-proof]')){
      state.proof[Number(e.target.dataset.proof)]=e.target.value;
      e.target.closest('article').querySelector('.response').textContent='';save();
    }
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const {action,site,q,a}=b.dataset;
    if(b.dataset.tab){tab(b.dataset.tab);return;}
    if(site){chooseSite(site);return;}
    if(q!==undefined&&!state.closed){
      state.answers[Number(q)]=Number(a);
      b.parentElement.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));
      b.closest('article').querySelector('.response').textContent='';sound('click');save();return;
    }
    switch(action){
      case 'dive':case 'recorder':case 'report':tab(action);break;
      case 'ping':dive.ping();break;
      case 'course':dive.course();break;
      case 'log':log();break;
      case 'close':close();break;
      case 'file':report(true);break;
      case 'reset':open(`<h2 id="sheetTitle">Start over?</h2><p>This clears your local evidence, comparison and findings for Lark 72.</p><div class="actions"><button data-action="close">Keep case</button><button class="ink" data-action="confirm">Clear case</button></div>`);break;
      case 'confirm':Object.assign(state,fresh());dive.reset();tab('dive');break;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||sheet.open||e.target.matches('select,input'))return;
    const name={'1':'dive','2':'recorder','3':'report'}[e.key];
    if(name)tab(name);
    if(e.key.toLowerCase()==='j')log();
    if(e.key==='?')$('guide').click();
  });
  function suspend(){dive.stop();tape?.pause();save();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  window.addEventListener('pagehide',suspend);
  let prev=0;
  function frame(now){
    requestAnimationFrame(frame);
    if(now-prev<1000/36)return;
    const dt=Math.min(.09,(now-prev)/1000);prev=now;
    if(active('dive'))dive.step(dt);
    if(active('recorder'))tape?.step(dt);
  }
  refresh();save();dive.draw();requestAnimationFrame(frame);
})();

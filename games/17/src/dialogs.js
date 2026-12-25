"use strict";

let modalView='',witnessIndex=0,trial=null,simFrame=0,simTime=0,simRunning=false,simStart=0,simClock=0;
const modalTitle=(label,title)=>`<header class="modal-head"><div><div class="eyebrow">${label}</div><h2 id="modal-heading" tabindex="-1">${title}</h2></div><button class="iconbtn close-modal" data-do="close" aria-label="Close dialog">${icon('close')}</button></header>`;
const actionBtn=(action,text,symbol='',style='border',attrs='')=>`<button class="btn ${style}" data-do="${action}" ${attrs}>${text}${symbol?icon(symbol):''}</button>`;
const modalFooter=buttons=>`<div class="modal-foot">${buttons}</div>`;
const caseLabel=()=>`Case ${c.number} &nbsp; / &nbsp; ${c.flight}`;
function linkRecord(key, label='') {
  const r=findRecord(c,key);
  return `<button class="cite" data-do="${r.sync?'strip':'revisit'}" data-key="${key}">${icon(typeIcons[r.type])}<time>${stamp(r.t)}</time><span>${label||r.title}</span>${icon('diagonal')}</button>`;
}
function timeLink(t,text='Go to tape'){
  return `<button class="cite" data-do="time" data-value="${t}">${icon('cross')}<time>${stamp(t)}</time>${text} ${icon('diagonal')}</button>`;
}
function wrapModal(head,content,foot=''){
  return head+`<div class="modal-content">${content}</div>`+(foot?modalFooter(foot):'');
}
function modalCases(){
  const solved=CASES.filter((_,i)=>isClosed(i)).length;
  const order=CASES.map((_,i)=>i);
  const featured=CASES.findIndex(file=>file.id==='ember');
  if(featured>0&&!isClosed(featured))order.unshift(...order.splice(featured,1));
  const cards=order.map(i=>{
    const file=CASES[i];
    const rec=state.cases[i];
    const g=rec.best?gradeReport(file,rec.best):null;
    const label=g?.closed?'Closed · '+g.rank:g?'Best '+g.score+'/100':state.active===i?'In review':stamp(file.time)+' tape';
    return `<button class="case-card ${file.id==='ember'?'featured':''} ${state.active===i?'current':''}" data-do="case" data-i="${i}">
      <canvas class="preview-img" data-i="${i}" aria-hidden="true"></canvas>
      <span class="case-body"><span class="eyebrow">Case ${file.number} &nbsp; · &nbsp; ${file.flight}</span>
      <strong>${file.title}</strong><span>${file.tagline}</span><small class="${g?.closed?'good':''}">${label}</small></span>${icon('right')}</button>`;
  }).join('');
  return wrapModal(modalTitle('Local archive','Case files'),`
    <div class="case-list">${cards}
      <button class="case-card bonus-card" data-do="bonus">
        <span class="bonus-seal">${icon('clock')}</span>
        <span class="case-body"><span class="eyebrow">Bonus &nbsp; / &nbsp; ${state.bonus.solved?'Solved':'Evidence puzzle'}</span>
        <strong>${BONUS.title}</strong><span>${BONUS.tagline}</span></span>${icon('right')}
      </button>
    </div>
    ${actionBtn('sideFiles','Side files · '+SIDE_FILES.length+' more investigations','arrow','border')}
    ${solved?actionBtn('keepsakes','Keepsakes · '+solved+' / '+CASES.length,'star','border'):''}`,`<button class="storage-note" data-do="storage">${icon(canStore?'tick':'warning')}Save &amp; restore</button>`+
    actionBtn('reset','Reset case','reset','quiet'));
}
function modalBrief(){
  return wrapModal(modalTitle(caseLabel(),c.title),`
    <div class="dossier-stats">${[c.craft,c.passengers,c.local+' local',stamp(c.time)+' tape'].map(s=>`<span>${s}</span>`).join('')}</div>
    <h3 class="lead">${c.hook}</h3>
    <p>${c.brief}</p><p>${c.detail}</p>
    ${c.id==='ember'?emberDesk():''}
    ${exhibitCard()}
    <div class="memo"><h3>${icon('info')}Field note</h3><p>${c.note}</p></div>
    <p><b>Your task</b> &nbsp;${c.objective} Mark up to three sources and file a report.</p>`,
    actionBtn('witnesses','Interview witnesses','people')+actionBtn('fromStart','Play from start','play','primary'));
}
function modalHelp() {
  const tips=[
    ['wave','Follow the recording','Press play or drag across the graphs. Select a recorder line or a small diamond above the traces to jump to a clue. Weather, route and all three traces share one clock.'],
    ['bookmark','Collect three clues','Bookmark a transmission or an event. Mark moment captures all three readings. Choose one source for each part of the story. You can swap them at any time.'],
    ['people','Check a claim','Question witnesses and compare the testimony with a record. Test theory gives you a prediction to check against two moments.'],
    ['file','File and revise','Choose a trigger, a link and an outcome. Earn 30, 20 and 20 points respectively, plus 10 per distinct evidence category. A case closes at 90. Even a wrong report can be filed and revised.'],
    ['fork','Change one thing','What if? lets you rewind to a particular second and try a different intervention in an illustrated model. The recorded tape stays intact.']
  ];
  if(c.id==='ember'){
    tips[2][2]='Compare witness claims with the record. Test theory puts a predicted picture beside the measured one. Move the frame slider until the evidence distinguishes the theories.';
    tips[3][2]='Earn 50 for the reconstruction, 30 for three distinct sources and 20 for clock corrections. Both tapes must align and the score must reach 90. File early to see what disagrees.';
    tips.splice(1,0,['camera','Compare the film','In Camera, drag the divider or use its arrow keys. The left picture follows the broadcast source at capture time. The right view stays with the wings. On the map, colored rings show where the plane was in each film. In Sync tapes, choose a scene and play the three reels together. The clock sliders work during playback. A marked strip keeps its original corrections. The main tape has optional effects and transcribed dialogue.']);
  }
  return wrapModal(modalTitle('Field guide','How to play'),`
    <div class="steps">${tips.map(([ic,title,text])=>`<div>${icon(ic)}<div><h3>${title}</h3><p>${text}</p></div></div>`).join('')}</div>
    <div class="shortcuts">${[['Space','Play / pause'],['← →','Seek 5 s'],['Shift + ← →','Change transmission'],['Home / End','Start / end'],['M','Mark reading'],['Esc','Close panel']].map(([key,text])=>`<span><kbd>${key}</kbd>${text}</span>`).join('')}</div>
    <p class="fineprint">All flights, people and systems are invented. The maps and alternate flights are illustrations for a mystery game. They have no real-world training use.</p>
    <p class="fineprint">${canStore?'Progress saves automatically in this browser on this device. Reopen this file at the same path to resume.':'This browser blocked local storage. Use Case files → Save &amp; restore to keep a local backup before closing this tab.'} Audio starts off each session.</p>`,
    actionBtn('reset','Reset case','reset','quiet')+actionBtn('brief','Open case brief','file','primary'));
}
function modalWeather() {
  return wrapModal(modalTitle(caseLabel(),'Weather log'),`<p>Local conditions along the recorded track. Select a time to inspect the instruments.</p>
    <div class="weather-list">${c.weather.map(([t,sky,wind],i)=>`<button class="${lastAt(c.weather,p.time)===i?'selected':''}" data-do="time" data-value="${t}"><time>${stamp(t)}</time>${icon(sky==='Clear'?'sun':'cloud')}<b>${sky}</b><span>${icon('wind')}${wind}</span>${icon('right')}</button>`).join('')}</div>
    <h3>Weather records</h3>${records(c).filter(r=>r.type==='weather').map(r=>`<div class="evidence-link">${linkRecord(r.key)}<p>${r.text}</p></div>`).join('')}`);
}
function modalInstruments() {
  return wrapModal(modalTitle(caseLabel(),'Flight data'),`
    <p>Readings at <b>${stamp(p.time)}</b>. Click the traces to sample another moment.</p>
    <div class="steps">${c.channels.map(([name,unit,min,max,help],i)=>`<div style="--ink:${inks[i]}">${icon(iconsByCase[c.id][i])}<div><h3>${name} &nbsp; <span class="mono">${displayValue(c,i,reading(c,p.time)[i])} ${unit}</span></h3><p>${help}</p></div></div>`).join('')}</div>
    <div class="memo"><p>${c.note}</p></div><p class="fineprint">ft means feet, kt means knots, kW means kilowatts and cm means centimeters. Distances and heights in the artwork are illustrative.</p>`,
    actionBtn('close','Back to tape')+actionBtn('pinMoment',p.pins.includes('t'+Math.floor(p.time))?'Remove moment':'Mark moment','bookmark','primary'));
}
function modalReset(){
  return wrapModal(modalTitle('Local save','Reset this case?'),`
    <p>This clears your evidence, interviews, trial and reports for <b>${c.title}</b>.${c.id==='ember'?' The clock corrections, camera settings and bench tests will also reset.':''} Your other case files and the bonus puzzle will stay as they are.</p><div class="memo"><p>Clearing a case cannot be undone.</p></div>`,
    actionBtn('close','Keep progress')+actionBtn('confirmReset','Reset '+c.title,'reset','danger'));
}
function modalReplace() {
  const r=findRecord(c,pendingPin);
  return wrapModal(modalTitle('Evidence file · 3 of 3','Replace a clue?'),`
    <p>Choose a clue to replace with <b>${stamp(r.t)} · ${r.title}</b>.</p>
    <div class="choice-stack">${p.pins.map((key,i)=>{
      const old=findRecord(c,key);
      return `<button class="choice" data-do="swap" data-i="${i}"><strong>${stamp(old.t)}</strong><span><b>${old.title}</b> · ${old.text}</span>${icon('reset')}</button>`;
    }).join('')}</div>`,actionBtn('close','Keep existing clues'));
}
function modalWitnesses() {
  const witnesses=INTERVIEWS[c.id].witnesses,w=witnesses[witnessIndex],choice=p.witness[witnessIndex];
  const r=findRecord(c,w.reference);
  const agrees=choice===w.verdict;
  const verdict=w.verdict==='supports'?'The record supports the claim.':'The record contradicts the claim.';
  return wrapModal(modalTitle(caseLabel(),'Witness interviews'),`
    <div class="subnav">${witnesses.map((item,i)=>`<button data-do="witness" data-i="${i}" aria-pressed="${i===witnessIndex}"><span>${i+1}</span> ${item.role}${p.witness[i]?icon('tick'):''}</button>`).join('')}</div>
    <div class="quote-block"><div class="eyebrow">${w.place} &nbsp; · &nbsp; ${stamp(w.time)}</div><blockquote>“${w.quote}”</blockquote></div>
    <h3>${w.challenge}</h3><p class="small-p">Compare the statement with the record below.</p>
    <div class="reference"><div>${linkRecord(r.key)}${pinButton(r.key)}</div><p>${r.text}</p></div>
    ${c.id==='ember'?interviewFilm(w):''}
    <div class="verdict-buttons">${['supports','contradicts'].map((v,i)=>`<button class="btn border" data-do="verdict" aria-pressed="${choice===v}" data-value="${v}">${i?'Contradicts':'Supports'} the claim</button>`).join('')}</div>
    ${choice?`<div class="result-note ${agrees?'positive':''}" role="status"><h3>${agrees?'Good reading. ':''}${verdict}</h3><p>${w.comparison}</p><q>${w.followup}</q></div>`:''}`,
    actionBtn('close','Back to tape')+actionBtn('witness',witnessIndex===2?'First witness':'Next witness','arrow','primary','data-i="'+((witnessIndex+1)%3)+'"'));
}
function modalTheory(){
  if(c.id==='ember')return EmberTheory.render();
  const theory=c.theories[p.theory];
  const choice=p.tests[p.theory],matches=c.questions[0][2]===p.theory;
  const samples=theory?theory.slice(2).map(t=>{
    const atTime=records(c).filter(r=>r.t===t);
    const row=atTime.find(r=>r.type!=='radio')||atTime[0];
    return `<div class="sample">
      ${row?linkRecord(row.key):timeLink(t)}
      <div>${reading(c,t).map((value,i)=>`<span>${c.channels[i][0]}<b style="color:${inks[i]}">${displayValue(c,i,value)} ${c.channels[i][1]}</b></span>`).join('')}</div>
    </div>`;
  }).join(''):'';
  return wrapModal(modalTitle(caseLabel(),'Test a theory'),`
    <h3>${c.hook}</h3>
    <p>Pick a possible trigger. Compare two moments, then judge the prediction.</p>
    <div class="choice-stack">${c.questions[0][1].map((title,i)=>choiceButton('test',i,title,p.theory===i)).join('')}</div>
    ${theory?`<div class="prediction"><div class="eyebrow">If this is true</div><h3>${theory[0]}</h3></div>
      <div class="samples">${samples}</div>
      <div class="verdict-buttons">
        <button class="btn border" data-do="predict" data-value="yes" aria-pressed="${choice===true}">Fits the tape</button>
        <button class="btn border" data-do="predict" data-value="no" aria-pressed="${choice===false}">Conflicts with the tape</button>
      </div>
      ${choice!==null?`<div class="result-note ${matches===choice?'positive':''}" role="status"><h3>${matches?'The prediction holds.':'The tape rules it out.'}</h3><p>${theory[1]}</p></div>`:''}`:''}`,
    actionBtn('close','Return to tape')+actionBtn('draft','Use in report','arrow','primary',theory?'':'disabled'));
}
function choiceButton(action,i,title,on,other=''){
  return `<button class="choice" data-do="${action}" data-i="${i}" aria-pressed="${on}" ${other}><span class="select-dot">${on?icon('tick'):''}</span><span>${title}</span></button>`;
}
function modalReport(){
  const selected=p.picks.every(i=>i>=0);
  return wrapModal(modalTitle(caseLabel(),'Reconstruct the flight'),`
    <p>Choose a cause, a link and an outcome. Mark up to three sources. You can revise any finding.</p>
    ${c.id==='ember'?clockEditorLink():''}
    <div id="report-form">${c.questions.map(([title,options],q)=>`<fieldset><legend><span>0${q+1}</span>${title}</legend><div class="options">${options.map((opt,i)=>choiceButton('answer',i,opt,p.picks[q]===i,'data-q="'+q+'"')).join('')}</div></fieldset>`).join('')}</div>
    <section class="attachments"><h3>Attached evidence <small>${p.pins.length} / 3</small></h3>
      ${p.pins.length?`<div class="attached-list">${p.pins.map(k=>linkRecord(k)).join('')}</div>`:`<p>Filing without sources is allowed. A case needs supporting evidence to close.</p>`}
      <button class="text-btn" data-do="reviewPins">Review evidence ${icon('diagonal')}</button>
    </section>
    <p class="fineprint">${c.id==='ember'?'50 points for the reconstruction, 30 for distinct evidence and 20 for time corrections. Align both tapes and score 90 to close.':'70 points for the reconstruction, 30 for distinct supporting clues. Close the case with 90 or more.'}</p>`,
    (p.last?actionBtn('debrief','Last debrief','file','quiet'):actionBtn('close','Keep investigating','','quiet'))+
    actionBtn('submit','File report','arrow','primary',selected?'':'disabled'));
}
function modalDebrief(){
  const {picks,pins}=p.last;
  const g=gradeReport(c,p.last);
  const finished=g.closed,correctCount=g.correct.filter(Boolean).length;
  const exam=c.id==='ember'?EmberTheory.examine(c,picks):null;
  return wrapModal(modalTitle(caseLabel(),finished?'Case closed':'Report returned'),`
    <div class="scorecard ${finished?'positive':''}"><div class="rank">${g.rank}</div>
    <div><h3>${g.score} / 100</h3><p>${correctCount} of 3 findings confirmed · ${g.support.filter(Boolean).length} of 3 evidence links${g.clocks.length?' · '+g.clocks.filter(row=>row.ok).length+' of 2 time corrections':''}</p></div></div>
    ${finished?`<p>${c.debrief}</p>`:`<p>${g.clocks.some(row=>!row.ok)?'The white flashes still disagree. Check the filed corrections below.':correctCount===3?'Your sequence holds up. Add independent evidence for the missing links.':'Follow a timestamp to inspect a contradiction. Your draft is saved.'}</p>`}
    ${g.clocks.length?clockResults(g)+reviewAttachments(g,pins):''}
    <div>${actionBtn('downloadReport','Download report','file','border')}</div>
    <div class="feedback-list">${picks.map((choice,i)=>{
      const item=FINDINGS[c.id][i][choice],right=g.correct[i];
      return `<section class="${right?'positive':''}"><div class="eyebrow">${icon(right?'tick':'close')}${right?'Confirmed':'Contradicted'} &nbsp; · &nbsp; ${right?g.weights[i]:0}/${g.weights[i]}</div>
        <h3>${c.questions[i][1][choice]}</h3><p>${item.reason}</p>
        ${i===0&&exam?`<div class="filed-test">${exam.chain?'<p>'+exam.chain+'</p>':''}<p>${exam.summary}</p>
          <button class="text-btn" data-do="recheck">${icon('camera')} Inspect this prediction</button></div>`:''}
        ${linkRecord(item.key)}
        <p class="source-credit">${g.support[i]?'+10 · '+stamp(findRecord(c,g.support[i]).t)+' · Relevant evidence collected'+(right?'':' despite the wrong conclusion'):'Missing source · '+c.proof[i][0]}</p>
        ${g.support[i]?.startsWith('x')?linkRecord(g.support[i],'Inspect marked strip'):''}</section>`;
    }).join('')}</div>
    ${finished?`<div class="memo epilogue"><div class="eyebrow">After the flight</div><p>${c.epilogue}</p></div>${memento(c)}`:''}`,
    actionBtn('report','Revise report','reset','quiet')+(finished?actionBtn('sim','What if?','fork')+actionBtn('cases','Case files','arrow','primary'):actionBtn('close','Return to tape','arrow','primary')));
}
function modalBonus(){
  return wrapModal(modalTitle('Bonus investigation',BONUS.title),BONUS.render(state.bonus));
}
function leaveSync(){
  if(modalView!=='sync')return;
  EmberSync.detach();
  refreshSyncButton();
  if(p.mode==='map')drawRecording();
  save();
}
function closeModal(){
  stopSim();
  leaveSync();
  if(dialog.open)dialog.close();
  document.body.classList.remove('dialog-open');modalView='';
}
function resizeDialog(){
  if(modalView==='cases')$$('.preview-img').forEach(canvas=>drawPreview(canvas,CASES[Number(canvas.dataset.i)]));
  if(modalView==='sim')drawSim(true);
  if(modalView==='theory'&&c.id==='ember')EmberTheory.paint(true);
}
function openModal(view,keep=false) {
  const builders={sync:modalSync,strip:modalStrip,drive:modalDrive,cases:modalCases,brief:modalBrief,help:modalHelp,weather:modalWeather,instruments:modalInstruments,
    witnesses:modalWitnesses,theory:modalTheory,report:modalReport,debrief:modalDebrief,reset:modalReset,replace:modalReplace,
    bonus:modalBonus,sim:modalSim,exhibit:modalExhibit,keepsakes:modalKeepsakes,storage:modalStorage,confirmBackup:modalConfirmBackup,compare:modalCompare,sideFiles:modalSideFiles};
  if(!builders[view])return;
  const old=dialog.scrollTop;
  const current=document.activeElement;
  const action=current?.dataset.do;
  const retain=keep&&modalView===view;
  let index=retain?$$('#modal button').indexOf(current):-1;
  if(!dialog.open){pauseTape();document.body.classList.add('dialog-open');}
  stopSim();
  leaveSync();
  if(!retain&&view==='sim')initializeSim();
  if(!retain&&view==='exhibit')exhibitZoom=false;
  if(!retain&&view==='sideFiles')sideFilter='all';
  if(view==='sync')syncFromInterview=modalView==='witnesses';
  if(view==='witnesses'&&modalView!=='witnesses'&&!(modalView==='sync'&&syncFromInterview)){
    witnessIndex=Math.max(0,p.witness.findIndex(v=>!v));
  }
  modalView=view;
  dialog.dataset.mode=view;
  $('#modal').innerHTML=builders[view]();
  if(!dialog.open)dialog.showModal();
  if(c.id==='ember')bindEmberDialog(view);
  const focus=$$('#modal button')[index];
  if(retain&&focus&&action===focus.dataset.do&&!focus.disabled)focus.focus({preventScroll:true});
  else $('#modal-heading').focus({preventScroll:true});
  dialog.scrollTop=retain?old:0;
  resizeDialog();
}
function dialogAction(btn){
  const {do:action,value,key,i,q,bonus}=btn.dataset;
  if(bonus){BONUS.act(state.bonus,bonus);save();openModal('bonus',true);return;}
  switch(action){
    case 'close':closeModal();break;
    case 'filter':sideFilter=value;openModal('sideFiles',true);break;
    case 'downloadReport':downloadReport();break;
    case 'backup':downloadLocal('black-box-save.json',JSON.stringify({format:'black-box-archive',...currentSave()}),'application/json');break;
    case 'pickBackup':$('#backup-picker').click();break;
    case 'restoreBackup':{
      if(!pendingRestore)return;
      closeModal();state=pendingRestore;pendingRestore=null;
      setupCase(state.active);toast('Backup restored · '+c.title);break;
    }
    case 'station':{
      p.sync.cursor=Math.floor(p.time);save();openModal('sync');
      const control=btn.dataset.source==='B'?'pier':'feed';
      const slider=$('#clock-bench [data-range="'+control+'"]');
      slider.focus({preventScroll:true});slider.scrollIntoView({block:'nearest'});break;
    }
    case 'sync':
      if(btn.classList.contains('sync-button'))p.sync.cursor=Math.floor(p.time);
      save();openModal('sync');break;
    case 'syncAt':p.sync.cursor=Number(value);save();openModal('sync');break;
    case 'markStrip':markContact();break;
    case 'strip':selectRetainedStrip(key);break;
    case 'replaceStrip':replaceRetainedStrip();break;
    case 'watchFilm':closeModal();p.mode='camera';paintScene();save();window.scrollTo(0,0);break;
    case 'case':{
      const target=Number(i);
      if(CASES[target].id==='ember'&&c.id!=='ember')state.cases[target].returnTo=state.active;
      closeModal();setupCase(target);window.scrollTo(0,0);break;
    }
    case 'confirmReset':{
      const currentIndex=state.active;closeModal();state.cases[currentIndex]=freshCase(c);
      if(c.id==='ember')state.cases[currentIndex].returnTo=p.returnTo;
      setupCase(currentIndex);toast('Case reset · '+c.title);break;
    }
    case 'magnify':{
      exhibitZoom=!exhibitZoom;
      btn.classList.toggle('zoomed',exhibitZoom);btn.setAttribute('aria-pressed',String(exhibitZoom));
      btn.querySelector('span').innerHTML=icon('search')+(exhibitZoom?'Full view':'Inspect detail');break;
    }
    case 'inspectAnswer':p.exhibit=Number(i);save();openModal('exhibit',true);$('.result-note')?.scrollIntoView({block:'nearest'});break;
    case 'pinExhibit':closeModal();togglePin(EXHIBITS[c.id].key);break;
    case 'time':closeModal();seekTo(Number(value));break;
    case 'fromStart':closeModal();seekTo(0);playTape();break;
    case 'pinMoment':closeModal();togglePin('t'+Math.floor(p.time));break;
    case 'swap':p.pins[Number(i)]=pendingPin;pendingPin=null;closeModal();refreshEntries(false);save();toast('Evidence replaced');break;
    case 'witness':witnessIndex=Number(i);openModal('witnesses',true);break;
    case 'verdict':p.witness[witnessIndex]=value;save();openModal('witnesses',true);$('.result-note')?.scrollIntoView({block:'nearest'});break;
    case 'test':p.theory=Number(i);save();openModal('theory',true);break;
    case 'recheck':{
      p.theory=p.last.picks[0];
      const exam=EmberTheory.examine(c,p.last.picks);
      if(p.probes[p.theory]!==exam.t)p.tests[p.theory]=null;
      p.probes[p.theory]=exam.t;
      save();openModal('theory');$('.film-probe').scrollIntoView({block:'nearest'});break;
    }
    case 'predict':p.tests[p.theory]=value==='yes';save();openModal('theory',true);$('.result-note')?.scrollIntoView({block:'nearest'});break;
    case 'draft':p.picks[0]=p.theory;save();openModal('report');break;
    case 'answer':{
      p.picks[Number(q)]=Number(i);save();
      for(const b of $$('#report-form [data-q="'+q+'"]')){
        b.setAttribute('aria-pressed',String(b===btn));
        b.querySelector('.select-dot').innerHTML=b===btn?icon('tick'):'';
      }
      $('[data-do="submit"]').disabled=p.picks.includes(-1);break;
    }
    case 'reviewPins':closeModal();setTab('evidence');if(innerWidth<=850)$('#recorder').scrollIntoView();break;
    case 'submit':{
      if(p.picks.includes(-1))return;
      p.last={picks:p.picks.slice(),pins:p.pins.slice()};
      if(c.id==='ember')p.last.sync={...p.sync};
      const nextGrade=gradeReport(c,p.last),previous=p.best&&gradeReport(c,p.best);
      if(!previous||nextGrade.score>previous.score||
          (nextGrade.score===previous.score&&(!previous.closed||nextGrade.closed)))p.best=p.last;
      save();openModal('debrief');break;
    }
    case 'simMove':chooseSim(Number(i));break;
    case 'run':runSim();break;
    case 'filmClock':setFilmClock(value);break;
    case 'audienceAt':
      stopSim();simTime=Number(value);setFilmClock('viewer');
      $('.film-clock').scrollIntoView({block:'nearest'});break;
    case 'hold':simRunning?stopSim():playSim();break;
    case 'rewind':stopSim();simTime=trial.at;drawSim();break;
    case 'trialFrame':stopSim();simTime=Number(value);drawSim();$('#sim-film')?.scrollIntoView({block:'nearest'});break;
    default:openModal(action);
  }
}

/* The alternate tape uses its own scene and playhead. Nothing here changes the
   evidence time or overwrites what the recorder heard. */
let branch=null;
function initializeSim(){
  trial=p.trial?{...p.trial}:{move:0,at:c.sim.start};
  branch=p.trial?simulate(c,trial.move,trial.at):null;
  simTime=branch?c.time:trial.at;
}
function modalSim(){
  const s=c.sim;
  return wrapModal(modalTitle('What if? &nbsp; / &nbsp; '+c.flight,s.title),`
    <p>${s.goal}</p>
    ${c.id==='ember'?trialFilmMarkup():`<div class="sim-scene"><canvas id="sim-terrain"></canvas><canvas id="sim-route"></canvas>
      <div id="sim-plane">${airframe(c,'trial')}</div><span class="sim-sign">Illustrative replay</span>
      <div class="sim-stats"></div>
    </div>`}
    <div class="sim-transport">
      <button class="iconbtn" data-do="rewind" aria-label="Rewind to intervention" title="Rewind to intervention">${icon('reset')}</button>
      <button class="iconbtn" data-do="hold" aria-label="Play simulation">${icon('play')}</button>
      <time id="sim-time">${stamp(simTime)}</time>
      <input id="sim-seek" aria-label="Seek alternate replay" type="range" min="0" max="${c.time}" step=".1" value="${simTime}">
      <time>${stamp(c.time)}</time>
    </div>
    <div id="trial-result"></div>
    <div class="branch-control"><label for="branch-at">Intervene at <output id="sim-at">${stamp(trial.at)}</output></label>
      <input type="range" id="branch-at" aria-label="Intervention time" min="${s.min}" max="${s.max}" step="1" value="${trial.at}"></div>
    <div class="options trial-options">${s.moves.map((title,i)=>choiceButton('simMove',i,'<b>'+title+'</b><small>'+s.explain[i]+'</small>',trial.move===i)).join('')}</div>
    <p class="fineprint">${c.id==='ember'?'Select a moment in the reply from the pier to see what the audience received.':'Illustrative model at 16×.'} Compare the original in orange with your replay in mint. Your marked evidence stays on the original tape.</p>`,
    actionBtn('close','Original tape','','quiet')+actionBtn('run','Run simulation','fork','primary'));
}
function comparisonPlot(index){
  const [,,min,max]=c.channels[index];
  const toY=v=>55-50*clamp((v-min)/(max-min),0,1);
  const lineFor=alt=>{
    const points=[];
    for(let i=0;i<=c.time;i++)points.push((i*600/c.time).toFixed(2)+','+toY(reading(c,i,alt)[index]).toFixed(2));
    return points.join(' ');
  };
  const at=600*trial.at/c.time;
  return `<div class="comparison" data-channel="${index}">
    <div class="comparison-values"><span>${c.channels[index][0]}</span>
      <span>Recorded <b id="original-value"></b></span><span>Replay <b id="trial-value"></b></span>
    </div>
    <div class="branch-plot">
      <svg viewBox="0 0 600 60" aria-hidden="true" preserveAspectRatio="none">
        <rect x="0" y="0" width="${at}" height="60" fill="#ffffff07"/>
        <path stroke="#b6bcc980" stroke-dasharray="3 4" d="M${at} 0v60"/>
        <polyline fill="none" stroke="#ff995e" stroke-dasharray="5 4" stroke-width="2.4" points="${lineFor(null)}"/>
        <polyline fill="none" stroke="#74e4c9" stroke-width="2" points="${lineFor(branch)}"/>
      </svg><div id="trial-cursor"></div>
    </div>
    <span class="compare-caption">Intervention at ${stamp(trial.at)} · ${branch.detail}</span>
  </div>`;
}
function drawSim(redraw=false){
  if(modalView!=='sim'||!dialog.open)return;
  if(c.id==='ember')drawTrialFilm(simTime,branch,redraw);
  else{
    if(redraw){resizeCanvas($('#sim-terrain'));paintLandscape($('#sim-terrain'),c);}
    drawCourse($('#sim-route'),$('#sim-plane'),c,simTime,'profile',branch,true);
  }
  $('#sim-time').textContent=stamp(simTime);
  $('#sim-seek').value=simTime;
  $('#sim-seek').setAttribute('aria-valuetext',stamp(simTime));
  $('#sim-at').textContent=stamp(trial.at);
  $('#branch-at').setAttribute('aria-valuetext',stamp(trial.at));
  const values=reading(c,simTime,branch);
  if(c.id!=='ember')$('.sim-stats').innerHTML=values.map((v,i)=>`<span>${c.channels[i][0]}<b>${displayValue(c,i,v)} ${c.channels[i][1]}</b></span>`).join('');
  const hold=$('[data-do="hold"]');
  hold.innerHTML=icon(simRunning?'pause':'play');hold.setAttribute('aria-label',simRunning?'Pause simulation':'Play simulation');
  const results=$('#trial-result');
  const summary=branch?[branch.at,branch.move,branch.outcome,c.id==='ember'&&viewerTime].join(':'):'preview';
  if(results.dataset.summary!==summary){
    results.dataset.summary=summary;
    if(!branch){
      results.innerHTML='<p class="fineprint">Choose a time and one change, then run the simulation.</p>';
    }else{
      const title=branch.outcome==='safe'?'Goal reached':branch.outcome==='close'?'Close call':'Goal missed';
      const channel=c.id==='echo'&&branch.move===1?0:2;
      results.innerHTML=`<div role="status" class="trial-feedback ${branch.outcome==='safe'?'positive':''}">
      <div><h3>${title}</h3><span>${branch.label} <b>${num(branch.value)} ${branch.unit}</b></span></div>
      <p>${branch.message}</p></div>${c.id==='ember'?filmPlot(branch):comparisonPlot(channel)}`;
    }
  }
  if(branch){
    const idx=Number($('.comparison').dataset.channel);
    const valueFor=path=>c.id==='ember'?filmAngle(projectedFrame(c,simTime,path,viewerTime)):displayValue(c,idx,reading(c,simTime,path)[idx])+' '+c.channels[idx][1];
    $('#original-value').textContent=valueFor(null);
    $('#trial-value').textContent=valueFor(branch);
    $('#trial-cursor').style.left=100*simTime/c.time+'%';
  }
}
function stopSim(){
  simRunning=false;cancelAnimationFrame(simFrame);
  if(modalView==='sim'&&dialog?.open&&$('[data-do="hold"]')){
    $('[data-do="hold"]').innerHTML=icon('play');
    $('[data-do="hold"]').setAttribute('aria-label','Play simulation');
  }
}
function chooseSim(move) {
  stopSim();trial.move=move;branch=null;simTime=trial.at;
  $$('.trial-options button').forEach((btn,i)=>{
    btn.setAttribute('aria-pressed',String(i===move));
    btn.querySelector('.select-dot').innerHTML=i===move?icon('tick'):'';
  });
  drawSim();
}
function simTick(now){
  if(!simRunning||document.hidden||!dialog.open||modalView!=='sim')return;
  simTime=Math.min(c.time,simStart+Math.max(0,now-simClock)*.001*(c.id==='ember'?filmRate:16));
  if(simTime>=c.time)stopSim();
  if(now-lastDraw>=1000/25||!simRunning){drawSim();lastDraw=now;}
  if(simRunning)simFrame=requestAnimationFrame(simTick);
}
function playSim(){
  if(!branch){runSim();return;}
  if(simTime>=c.time)simTime=trial.at;
  stopSim();simStart=simTime;simClock=performance.now();simRunning=true;drawSim();simFrame=requestAnimationFrame(simTick);
}
function runSim(){
  stopSim();p.trial={...trial};save();
  branch=simulate(c,trial.move,trial.at);
  simTime=trial.at;playSim();
  $(c.id==='ember'?'.film-clock':'#trial-result').scrollIntoView({block:'nearest'});
}
function initDialog(){
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeModal();
  });
  dialog.addEventListener('change',e=>{
    if(e.target.id==='backup-picker')previewBackup(e.target);
    if(e.target.id==='film-rate'){
      simStart=simTime;simClock=performance.now();filmRate=Number(e.target.value);
    }
  });
  dialog.addEventListener('input',e=>{
    if(e.target.id==='branch-at'){
      stopSim();trial.at=Number(e.target.value);simTime=trial.at;branch=null;drawSim();
    }
    if(e.target.id==='sim-seek'){
      stopSim();simTime=Number(e.target.value);drawSim();
    }
  });
}

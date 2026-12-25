(() => {
'use strict';
const $ = id => document.getElementById(id);
const {topics,witnesses,exhibits,questions,required,verdict} = window.CASE;
topics.push(...SIDE.topics);
exhibits.H = SIDE.exhibit;
const art = k => window.drawExhibit?.(k) || k;
const shapes = {
  scale:'M12 2v19M6 22h12M9 20h6M3 7l9-2 9 2M5 7 1 15h8L5 7ZM19 7l-4 8h8l-4-8ZM1 15q4 5 8 0m6 0q4 5 8 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',
  mute:'M3 9h5l5-4v14l-5-4H3ZM17 10l5 5m0-5-5 5',
  audio:'M3 9h5l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
  menu:'M3 6h18M3 12h18M3 18h18',
  file:'M2 5h8l2 3h10v12H2ZM2 10h20',
  notes:'M6 3H20V21H6ZM3 7h5m-5 5h5m-5 5h5M11 8h6m-6 4h6m-6 4h4',
  pin:'M14 2l8 8-2 2-2-1-5 6v3l-9-9h3l6-5-1-2ZM8 16l-6 6',
  next:'M4 12h16M14 6l6 6-6 6', right:'m9 6 6 6-6 6', check:'m4 12 5 5L20 6',
  close:'M5 5l14 14m0-14L5 19', up:'M6 18 18 6M8 6h10v10',
  press:'M3 4h18v13H9l-5 4v-4H3zM7 9h10M7 12h6',
  bluff:'m12 2 10 18H2zM12 8v5m0 3v.2',
  gavel:'M4 5l8 8M9 1l8 8M5 6l5-5m1 11 5-5m-5 0 10 10-2 2L9 9M2 21h12m-10-3h8v3',
  time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  person:'M8.5 12q-2-2-2-6C6.5 0 17.5 0 17.5 6q0 4-2 6l.5 1.5Q22 15 22 21H2q0-6 6-7.5Z',
  hint:'M9 18Q9 15 7 13a7 7 0 1 1 10 0q-2 2-2 5zM10 21h4',
  undo:'M3 11a9 9 0 1 1 1 6M3 4v7h7'
};
const icon = (k,cl='') => `<svg class="icon ${cl}" aria-hidden="true" viewBox="0 0 24 24"><path d="${shapes[k]}"/></svg>`;
const btn = (act,html,cl='',lbl='',extra='') => `<button type="button" class="${cl}" data-do="${act}" ${lbl?`aria-label="${lbl}" title="${lbl}"`:''} ${extra}>${html}</button>`;
const key = 'objection.canary.1';
const marker = key+'.bookmark';
const initial = () => ({w:0,id:'door',trust:4,solved:[],pressed:[],pin:null,misses:[],seen:[],choices:[],ended:false, follow:false, notes:false,visited:['door']});
let bookmark=null, state = initial(), sound=false, saved=true, opener='', step=0;
const t = id => topics.find(x=>x.id===id);
const known = id => state.solved.includes(id);
const unlocked = x => (!x.after || known(x.after)) && (x.id!=='green'||state.pressed.includes('west'));
const roster = w => topics.filter(x=>x.w===w && unlocked(x));
const letters = () => Object.keys(exhibits).filter(k=>(k!=='G'||known('cellar')) && (k!=='H'||state.pressed.includes('west')));
const add = (list,id) => {if(!list.includes(id)) list.push(id)};
const cue = k => { if(sound) window.trialSound?.cue(k) };
const modal = $('sheet');
function save(){
  try { localStorage.setItem(key,JSON.stringify(state)); saved=true } catch { saved=false }
}
function readSave(slot){
  try {
    const data = JSON.parse(localStorage.getItem(slot));
    if(!data) return null;
    if(!t(data.id)||t(data.id).w!==data.w||!Number.isInteger(data.trust)||data.trust<0||data.trust>6) throw Error();
    for(const k of ['solved','pressed','visited','misses','choices','seen']) if(!Array.isArray(data[k])) throw Error();
    if([...data.solved,...data.pressed,...data.visited].some(id=>!t(id)) || data.choices.length>3 ||
      data.choices.some(n=>![0,1,2,null].includes(n)) || (data.ended && (data.choices.length!==3||data.choices.includes(null)))) throw Error();
    if(data.solved.some(id=>!t(id).proof||(t(id).after&&!data.solved.includes(t(id).after)))) throw Error();
    if(data.pin!==data.id || data.solved.includes(data.id)) data.pin=null;
    if(t(data.id).after&&!data.solved.includes(t(data.id).after)) throw Error();
    if(data.id==='green'&&!data.pressed.includes('west')) throw Error();
    if(data.ended!==true) data.ended=false;
    return data;
  } catch { return null }
}
function mark(){
  const raw=JSON.stringify(state);
  bookmark=JSON.parse(raw);
  let kept=true;
  try {localStorage.setItem(marker,raw)} catch {kept=false}
  open('Place marked','<p>'+witnesses[state.w].name+' · '+t(state.id).title+'</p><p>'+state.solved.length+' findings · Trust '+state.trust+'/6</p><p>'+(kept?'Your bookmark stays here while the trial continues to autosave.':'This bookmark lasts until you close or reload this page.')+'</p>'+foot(primary('close','Continue')),'Trial bookmark');
}
function bar(){
  const s=state;
  $('mast').innerHTML=`<div class="brand">${icon('scale')}<h1>OBJECTION<span>.</span></h1></div>
    ${btn('brief','<span class="over">CASE № 01</span> <em>The Glass Canary</em>','title')}
    <a class="other-case" aria-label="Case II · The Paper Giant" href="giant/index.html">Case II <span>· The Paper Giant</span> ↗</a><div class="spacer"></div>
    ${btn('trust',`<span class="over">Jury trust</span><span class="heads">${Array.from({length:6},(_,i)=>icon('person',i<s.trust?'lit':'')).join('')}</span>`,'trust','Jury trust '+s.trust+' of 6')}
    <div class="tools">${btn('sound',icon(sound?'audio':'mute'),'tool',sound?'Mute sound':'Enable sound')+btn('help',icon('help'),'tool','How to play')+btn('menu',icon('menu'),'tool','Game menu')}</div>`;
}
function render(){
  const s=state,x=t(s.id),w=witnesses[s.w],done=known(x.id);
  const old=document.activeElement?.dataset.do;
  bar();
  $('star').innerHTML=`<img src="${['vivian','otis','nell'][s.w]}.svg" alt="${w.name} at the witness stand">`;
  $('star').className=done?'admit':s.follow?'press':'';
  $('cast').innerHTML=`<span class="over">Witnesses</span>`+witnesses.map((p,i)=>btn('w:'+i,`<img src="${['vivian','otis','nell'][i]}.svg" alt=""><b>${p.name.split(' ')[0]}</b>`,i===s.w?'active':'','Call '+p.name,`aria-pressed="${i===s.w}"`)).join('');
  $('name').innerHTML=`<h2>${w.name}</h2><span class="over">${w.role}</span>`;
  const tabs=roster(s.w).map(a=>btn('t:'+a.id,(known(a.id)?icon('check'):'')+a.title,(a.id===x.id?'current':'')+(!s.visited.includes(a.id)&&['green','casetune','pledge'].includes(a.id)?' new':''),'',`aria-pressed="${a.id===x.id}"`)).join('');
  $('talk').innerHTML=`<nav class="tabs" aria-label="Ask about"><span class="over">Ask about</span>${tabs}</nav>
    <div class="speech"><blockquote aria-live="polite">“${done?x.reply:s.follow?x.press:x.say}”</blockquote>
    <div class="actions">${done?btn('next',icon('next')+'Next topic','red action')+btn('review',icon('notes')+'Review exchange','action'):
    btn('pin',icon('pin')+(s.pin?'Unpin statement':'Pin statement'),s.pin?'action selected':'action red')+
    btn('bluff',icon('bluff')+'Call bluff','action')+btn('press',icon('press')+(s.follow?'First answer':'Press further'),'action light')}
    ${btn('hint',icon('hint'),'tool advice','Counsel’s hint')}</div></div>`;
  sidebar();
  if(old && !modal.open) focusAction(old);
  $('announcer').textContent=w.name+' · '+x.title+'. '+(done?x.reply:s.follow?x.press:x.say);
}
function focusAction(act){
  if(act) Array.from(document.querySelectorAll('button[data-do]')).find(el=>el.dataset.do===act)?.focus({preventScroll:true});
}
function sidebar(){
  const s=state, list=letters();
  const notes=s.solved.map(id=>t(id)).reverse().map(x=>btn('t:'+x.id,`<span class="over">${witnesses[x.w].name} · ${x.title}</span><span>${x.note}</span>`,'memo')).join('');
  const rows=list.map(k=>btn('ex:'+k,`<span class="art">${art(k)}</span><span><small class="over">Exhibit ${k}</small><strong>${exhibits[k].name}</strong></span>${icon('right')}`,'row'+(s.seen.includes(k)?' read':''))).join('');
  $('file').innerHTML=`<div class="brief"><div> <h2>Case file</h2> ${btn('brief','Brief '+icon('up'),'small')}</div><p>Defend Kit Rowe, accused of stealing the Glass Canary at the gala.</p></div>
  <div class="switch">${btn('evidence',icon('file')+'Evidence <b>'+list.length+'</b>',!s.notes?'on':'')+btn('notes',icon('notes')+'Notes <b>'+s.solved.length+'</b>',s.notes?'on':'')}</div>
  ${s.pin?'<div class="notice">Statement pinned · Choose an exhibit</div>':''}
  <div class="papers">${s.notes?notes||'<p class="empty">Prove a contradiction or expose a bluff to record a finding here.</p>':rows}</div>
  <div class="rest">${btn('closing',icon('gavel')+(s.ended?'Read verdict':'Closing argument')+icon('next'),'action dark')}</div>`;
}
function open(title,html,tag='Court record',kind=''){
  if(!modal.open) opener=document.activeElement?.dataset.do;
  modal.className=kind;
  modal.innerHTML=`<div class="heading"><span class="over">${tag}</span>${btn('close',icon('close'),'tool','Close')}</div><h2 id="modalName">${title}</h2>${html}`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('[data-do="close"]').focus({preventScroll:true});
}
function close(){
  modal.close();focusAction(opener);
}
const foot=(...buttons)=>`<div class="foot">${buttons.join('')}</div>`;
const primary=(a,v)=>btn(a,v,'action red');
const secondary=(a,v)=>btn(a,v,'action ink');
const quote=v=>`<blockquote>“${v}”</blockquote>`;
function showExhibit(k){
  if(!letters().includes(k))return;
  add(state.seen,k); save();
  document.querySelector('[data-do="ex:'+k+'"]')?.classList.add('read');
  const e=exhibits[k], x=t(state.pin), keys=letters(), ix=keys.indexOf(k);
  open(e.name,`<div class="bigart">${art(k)}${btn('ex:'+keys[(ix+keys.length-1)%keys.length],icon('right'),'tool prev','Previous exhibit')}${btn('ex:'+keys[(ix+1)%keys.length],icon('right'),'tool forward','Next exhibit')}</div><h3>${e.subtitle}</h3><div class="transcript">${e.detail}</div>
    <p>${e.clue}</p>${k==='E'?secondary('song',icon('audio')+'Play cylinder'):''}
    ${x?`<div class="pinned"><span class="over">Pinned · ${witnesses[x.w].name}</span>${quote(x.say)}${state.follow?quote(x.press):''}</div>`:''}
    ${foot(x?primary('give:'+k,'Present exhibit '+k):!known(state.id)?primary('fromex:'+k,icon('pin')+'Pin current statement'):'',secondary('close','Back to court'))}`,'Exhibit '+k+' / '+e.date,'evidence');
}
function pin(){
  state.pin=state.pin?null:state.id;
  state.notes=false;cue('pin');save();render();
  if(state.pin) open('Present evidence',quote(t(state.id).say)+(state.follow?quote(t(state.id).press):'')+`<p>Which exhibit directly challenges this answer? A miss costs one point of jury trust.</p><div class="pick">${letters().map(k=>btn('ex:'+k,`${art(k)}<span><small class="over">Exhibit ${k}</small>${exhibits[k].name}</span>`)).join('')}</div>`,'Statement pinned');
}
function challenge(proof){
  const x=t(state.id), bluff=proof==='bluff';
  if(known(x.id)||(!bluff&&state.pin!==x.id)) return;
  const prior=state.trust;
  const right=bluff?x.proof==='bluff':Array.isArray(x.proof)&&x.proof.includes(proof);
  const attempted=x.id+'-'+proof, repeat=state.misses.includes(attempted);
  if(right){
    add(state.solved,x.id); state.trust=Math.min(6,prior+1); state.pin=null; state.follow=false;
    cue('success');
  } else {
    add(state.misses,attempted);state.trust=Math.max(0,prior-(repeat?0:bluff?2:1));cue('miss');
  }
  save();render();
  const diff=state.trust-prior;
  const news={cellar:'Exhibit G entered. Ask Vivian about the pledge.',green:'Ask Nell about the three notes.'};
  open(right?(bluff?'Bluff exposed':'Contradiction proved'):'Objection overruled',
    (right?quote(x.reply)+`<p>${x.note}</p>${news[x.id]?'<p class="alert">'+news[x.id]+'</p>':''}`:
    `<p>${bluff?'The witness stands by the answer. You need a slip in their own words to call a bluff.':exhibits[proof].name+' does not contradict this statement.'}</p><p>${x.why}</p>`)+
    foot(primary('close','Continue'),right?secondary('next','Next topic '+icon('next')):secondary('hint','Get a hint')),
    'Jury trust '+(diff>0?'+':'')+diff+' / '+state.trust+' of 6','result');
}
function select(x){
  if(!x||!unlocked(x))return;
  const s=state;
  if(x.w!==s.w)cue('witness');else cue('paper');
  s.id=x.id;s.w=x.w;s.follow=false;s.pin=null;add(s.visited,x.id);
  save();render();
  if(window.innerWidth<=760)$('trial').scrollIntoView({block:'start'});
}
function closeCase(n){
  if(state.ended)return ending();
  step=n;
  const q=questions[n];
  const count=required.filter(known).length;
  const summary=`<p class="statusline">${count}/6 key findings · Jury trust ${state.trust}/6</p>`;
  if(!q){
    return open('Rest your case?',summary+state.choices.map((v,i)=>btn('step:'+i,`<b>${i+1}</b> ${questions[i][v+1]} ${icon('right')}`,'choice')).join('')+
    '<p>The jury will weigh only what you proved in court. You can revise each point before you deliver.</p>'+foot(primary('deliver','Deliver closing'),secondary('close','Keep examining')),'Closing argument / Review','closing');
  }
  open(q[0],summary+q.slice(1).map((ans,i)=>btn('ans:'+i,`<b>${String.fromCharCode(65+i)}</b> ${ans} ${icon('right')}`,'choice'+(state.choices[n]===i?' picked':''))).join('')+
    foot(secondary(n?'step:'+(n-1):'close',n?'Previous':'Keep examining'),secondary('summary','Court notes')),'Closing argument / '+(n+1)+' of 3','closing');
}
function ending(){
  const outcome=verdict(state,state.choices);
  const outcomes={
    truth:['Not guilty','The whole song','The clerk puts two slips together. Number 74, torn edge to torn edge. Vivian unfastens her gallery keys and sets them down. “Take the small one,” she says. “That’s where I keep the redemption money.”','On Friday the Canary comes home. In the front row, twelve people in their good coats listen to it sing. Kit listens for the catches. There are none.'],
    doubt:['Not guilty','Room for doubt','The forewoman folds the charge down the middle. “You asked us whether Kit Rowe took that bird. We can’t say he did.”','Kit steps out into the rain. The gallery keeps its empty dome. Somewhere along the quay, a clockwork spring runs down.'],
    hung:['No verdict','A divided jury','The jury sends back one question in six different hands. “What do we actually know?” By dusk they are still divided.','A second hearing is ordered. On the courthouse step Kit takes the long way round to avoid the photographers.'],
    guilty:['Guilty','The empty perch','The jury accepts the charge. Someone in the gallery starts to clap, and thinks better of it.','When the doors close, Kit’s case is still under the bench. The clerk lifts it by the handle. Three small notes ring through the empty room.']
  };
  const [title,sub,a,b]=outcomes[outcome];
  const missing=required.filter(id=>!known(id));
  open(title,`<h3>${sub}</h3><p>${a}</p><p>${b}</p>${known('casetune')&&outcome==='truth'?'<p>At the ward that night, a little girl spends her penny twice.</p>':''}
  <div class="transcript">${state.solved.length} findings · Trust ${state.trust}/6<br>${missing.length?'Unresolved: '+missing.map(id=>t(id).title).join(', '):state.trust<3?'The jury needed at least three points of trust.':outcome!=='truth'?'Reconsider the chain of events in your closing.':'All six key findings established.'}</div>
  ${foot(primary('retry','Reopen trial'),secondary('reset','New trial'))}<p><a class="linkcase" href="giant/index.html">Next case · The Paper Giant ↗</a></p>`,'Verdict / The Glass Canary','ending');
}

// Every entry leads back to a live witness. The chronology fills in as evidence is tested.
const moments = [
  ['8:00','wages','Doors open. Have the staff been paid?'],
  ['8:40','order','A light load travels up to the stage.'],
  ['8:46','lift','The little lift returns to the cellar.'],
  ['8:50','cellar','Who was below the stage?'],
  ['8:55','copy','The press photographer fires a flash.'],
  ['8:57','pledge','A mysterious credit appears.'],
  ['9:00','song','A song fills the hall.'],
  ['9:00','record','The sound booth is unattended.'],
  ['9:10','door','One witness reports seeing the bird.'],
  ['9:10','west','A stagehand leaves the hall.'],
  ['9:10','green','A tune comes from the green case.'],
  ['9:10','casetune','How faithfully can a tune be copied?']
];
function chronology(){
  const rows=moments.filter(([,id])=>unlocked(t(id))).map(([time,id,line])=>{
    const x=t(id), status=known(id)?'Proved':state.pressed.includes(id)?'Pressed':state.visited.includes(id)?'Heard':'Question';
    return btn('moment:'+id,`<time>${time}</time><span><small class="over">${witnesses[x.w].name} · ${status}</small>${known(id)?x.note:line}</span>${icon('right')}`,'moment'+(known(id)?' proved':''));
  });
  open('Gala timeline','<p>Choose a moment to question the witness. The court adds each new finding to this record.</p>'+rows.join('')+'<p class="fine">9:15 PM · The curator discovers the copy.</p>'+foot(primary('close','Back to court')),'17 October 1934 / PM','timeline');
}
const companionGames=[
  ['darkroom', 'Silver Witness', 'Develop the hidden photographic evidence.'],
  ['alibi', 'The Last Tram', 'Trace an alibi on the tram map.'],
  ['sightlines', 'Blind Corner', 'Test what witnesses could see.'],
  ['lineup', 'The Lineup', 'Identify faces from memory.'],
  ['scale','Pocket Scales','Find the counterfeit in two weighings.'],
  ['lab4','The Brass Ear','Rebuild the Canary song or compose a twelve-beat tune.'],
  ['lab3','Last Lift','Balance the cargo and reconstruct a freight journey.'],
  ['lab2','The Night Docket','Plan six hours in court on a shoestring budget.'],
  ['jury','The Jury Room','Sort the evidence and bring three jurors to a decision.'],
  ['lab1','The Cracked Seal','Reassemble torn tickets and expose a forgery.']
];
function otherGames(){
  const links=companionGames.map(([path,name,summary])=>
    `<a href="extras/${path}/index.html" class="companion"><span><strong>${name}</strong>${summary}</span>${icon('up')}</a>`).join('');
  open('More games',links+foot(primary('menu','Trial menu')),'Independent cases');
}
function act(command){
  const [a,k]=command.split(':'), s=state,x=t(s.id);
  if(s.ended && !['close','reset','clear','retry','menu','help','sound','closing','brief','trust','notes','evidence','ex','song','extras','returnmark','confirmreturn'].includes(a)) return ending();
  switch(a){
  case 'close': close(); break;
  case 'clock':cue('paper');chronology();break;
  case 'moment':close();select(t(k));focusAction('t:'+k);break;
  case 't': select(t(k));break;
  case 'w': {
    const pool=roster(+k);
    select(pool.find(y=>!s.visited.includes(y.id)) || pool.find(y=>!known(y.id)) || pool[0]);break;
  }
  case 'next': {
    if(modal.open) close();
    const pool=topics.filter(unlocked), i=pool.indexOf(x);
    const order=[...pool.slice(i+1),...pool.slice(0,i)];
    select(order.find(y=>!s.visited.includes(y.id))||order.find(y=>!known(y.id)&&y.proof)||order[0]);break;
  }
  case 'press':
    if(known(x.id))return act('review');
    s.follow=!s.follow;cue('paper');
    if(s.follow){
      const fresh=x.id==='west'&&!s.pressed.includes('west');
      add(s.pressed,x.id);
      if(fresh)open('A brass star',quote(x.press)+'<p>Kit’s solicitor passes you a watchmaker’s bill. Exhibit H is now in the file. Ask Otis about the green case.</p>'+foot(primary('close','Continue')),'New lead');
    }
    save();render();break;
  case 'review':open(x.title,quote(x.say)+'<h3>On further questioning</h3>'+quote(x.press)+'<h3>Admission</h3>'+quote(x.reply)+foot(primary('close','Continue')),witnesses[x.w].name);break;
  case 'pin': if(!known(x.id))pin();break;
  case 'fromex':s.pin=s.id;s.notes=false;cue('pin');save();render();showExhibit(k);break;
  case 'ex':cue('paper');showExhibit(k);break;
  case 'give':challenge(k);break;
  case 'bluff':
    if(known(x.id))break;
    cue('bluff');
    if(!s.pressed.includes(x.id)){
      open('Hear them out',quote(x.say)+'<p>Press further first. Listen for a detail the witness could not know. A failed bluff call costs two points of trust.</p>'+foot(primary('ask','Press further'),secondary('close','Back')),'Cross-examination');
    }else open('Call their bluff?',quote(x.say)+quote(x.press)+'<p>Use this when the witness contradicts their own words. An unsupported accusation costs two points of trust.</p>'+foot(primary('call','Call bluff'),secondary('close','Back')),'Cross-examination');
    break;
  case 'call':challenge('bluff');break;
  case 'ask':close();act('press');break;
  case 'evidence':case 'notes': s.notes=a==='notes';cue('paper');save();sidebar();focusAction(a);break;
  case 'hint':open(x.title,'<p>'+(known(x.id)?x.note:x.hint)+'</p>'+foot(primary('close','Back to court')),'Counsel’s hint · No penalty');break;
  case 'summary':open('Court notes',s.solved.map(id=>'<p>'+t(id).note+'</p>').join('')+'<p>'+(!s.solved.length?'No findings on record.':'')+'</p>'+foot(primary('step:'+step,'Resume closing')),'The Glass Canary');break;
  case 'trust':open('Jury trust · '+s.trust+'/6','<p>Each new contradiction or exposed bluff earns one point. A weak exhibit costs one. Calling a bluff without a slip costs two. Repeating the same mistake costs nothing.</p><p>At zero, you can still win the jury back. Aim for three or more and prove all six key facts for a complete resolution.</p>'+foot(primary('close','Continue')),'The jury');break;
  case 'brief':open('The Glass Canary',`<p>Gannet Hall · 17 October 1934</p><p>At 9:15 the curator lifted the dome. The famous singing automaton had been replaced by a cheap copy. Five minutes earlier, stagehand <b>Kit Rowe</b> had walked out with a case.</p><p>You defend Kit. Test the sighting, establish when the switch took place and trace the original. Your closing argument decides his fate.</p>${witnesses.map((p,i)=>btn('bio:'+i,`<img src="${['vivian','otis','nell'][i]}.svg" alt=""><span><b>${p.name}</b> · ${p.role}<br>${p.bio}</span>`,'bio')).join('')}${foot(primary('close','Back to court'),secondary('help','How to play'))}`,'Case № 01 / Defense brief');break;
  case 'bio':close();act('w:'+k);break;
  case 'help':open('How to play',`<p>Defend Kit by finding holes in the testimony. There’s no clock. You can recall anyone.</p>
    <p><b>1 · Question.</b> Choose a portrait and a topic. Press further for free. Some answers open new leads.</p>
    <p><b>2 · Challenge.</b> Pin the statement, inspect an exhibit, then present it. A mismatch costs one trust point. If the witness trips over their own words, call a bluff instead. A bad call costs two.</p>
    <p><b>3 · Close.</b> Every success restores one trust point and goes in Notes. Prove the sighting false, identify the copy, trace the lift and its recipient, then establish who ordered it and where the money went. Three trust points and a correct closing can reveal the whole truth.</p>
    <div class="transcript">1–3 Witnesses · ← → Topic · T Timeline<br>P Pin · R Press · B Bluff · C Closing<br>? Help · Esc Back · Tab / Enter Select</div>
    ${foot(primary('close','Continue'),secondary('brief','Case brief'))}`,'Defense handbook');break;
  case 'extras':otherGames();break;
  case 'mark':
    if(!bookmark)mark();
    else open('Replace bookmark?','<p>Your earlier bookmark has '+bookmark.solved.length+' findings and '+bookmark.trust+' jury trust. Replace it with this moment?</p>'+foot(primary('confirmmark','Replace'),secondary('menu','Cancel')),'Trial bookmark');break;
  case 'confirmmark':mark();break;
  case 'returnmark':
    if(!bookmark)break;
    open('Restore bookmark?','<p>Return to '+witnesses[bookmark.w].name+' · '+t(bookmark.id).title+' with '+bookmark.solved.length+' findings and '+bookmark.trust+' jury trust. This replaces your current progress.</p>'+foot(primary('confirmreturn','Restore'),secondary('menu','Cancel')),'Trial bookmark');break;
  case 'confirmreturn':if(bookmark){state=JSON.parse(JSON.stringify(bookmark));close();save();render()}break;
  case 'menu':open('Trial menu',`<p><a class="linkcase" href="giant/index.html">Case II · The Paper Giant ↗</a></p><p>${saved?'Progress saves automatically in this browser on this device.':'Local storage unavailable. Keep this page open to retain your progress.'}</p>
    ${secondary('help','How to play')} ${secondary('brief','Case brief')}<p><b>${s.solved.length} findings</b> · ${s.visited.length} topics explored</p>
    <div class="marking">${!s.ended?secondary('mark',bookmark?'Replace bookmark':'Add bookmark'):''} ${bookmark?secondary('returnmark','Restore bookmark'):''}</div>
    ${foot(primary('close','Resume'),secondary('reset','Restart trial'))}
    <p>${btn('extras','More games '+icon('next'),'small')}</p><p class="fine">A fictional courtroom mystery. No real cases or legal advice.</p>`,'Objection.');break;
  case 'reset':open('Restart this trial?','<p>This erases the current trial, autosave and bookmark on this device.</p>'+foot(primary('close','Keep progress'),secondary('clear','Erase and restart')),'Confirm restart');break;
  case 'clear':bookmark=null;try{localStorage.removeItem(marker)}catch{}state=initial();close();save();render();break;
  case 'sound':sound=!sound;window.trialSound?.enable(sound);bar();focusAction('sound');break;
  case 'song':
    if(!sound){sound=true;window.trialSound?.enable(true);bar()}
    cue('song');modal.querySelector('[data-do="song"]').innerHTML=icon('audio')+'Play again';break;
  case 'closing':cue('closing');closeCase(0);break;
  case 'step':closeCase(+k);break;
  case 'ans':s.choices[step]=+k;save();closeCase(step+1);break;
  case 'deliver':s.ended=true;save();render();cue(['truth','doubt'].includes(verdict(s,s.choices))?'won':'lost');ending();break;
  case 'retry':s.ended=false;close();save();render();break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(b) act(b.dataset.do);
});
modal.addEventListener('cancel',e=>{e.preventDefault();close()});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(modal.open){
    if(modal.classList.contains('evidence') && (k==='arrowleft'||k==='arrowright')){
      e.preventDefault();
      modal.querySelector(k==='arrowleft'?'.prev':'.forward').click();
    }
    return;
  }
  if(k===' ' && document.activeElement.tagName==='BUTTON')return;
  const cmd={'1':'w:0','2':'w:1','3':'w:2',p:'pin',r:'press',t:'clock',' ':'press',b:'bluff',c:'closing','?':'help',escape:state.pin?'pin':''}[k];
  if(cmd){ e.preventDefault(); act(cmd) }
  else if(['arrowleft','arrowright'].includes(k)){
    e.preventDefault();
    const list=roster(state.w), i=list.indexOf(t(state.id));
    act('t:'+list[(i+(k==='arrowleft'?-1:1)+list.length)%list.length].id);
  }
});
state=readSave(key)||initial();bookmark=readSave(marker);save();render();if(state.ended)ending();
})();

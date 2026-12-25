"use strict";

// Local copies are initiated only by a click. A backup contains case state, never
// a URL, a filesystem path, or a reference to data from outside the game.
let pendingRestore=null, priorEdition=false;
function downloadLocal(filename,content,type){
  const href=URL.createObjectURL(new Blob([content],{type}));
  const anchor=document.createElement('a');
  anchor.download=filename;
  anchor.href=href;
  document.body.appendChild(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(href),3000);
}
function downloadReport(){
  if(!p.last)return;
  const {picks,pins}=p.last;
  const g=gradeReport(c,p.last);
  const rows=['BLACK BOX   /   FICTIONAL FLIGHT INVESTIGATION','',
    c.title.toUpperCase()+'   ·   '+c.flight,
    c.route.join(' → ')+'   ·   '+stamp(c.time)+' recovered',
    'Grade '+g.rank+'   ·   '+g.score+'/100   ·   '+(g.closed?'CLOSED':'RETURNED FOR REVISION'),'',
    'FINDINGS'];
  picks.forEach((v,i)=>{
    const f=FINDINGS[c.id][i][v], source=findRecord(c,f.key);
    rows.push('',String(i+1)+'. '+c.questions[i][0],c.questions[i][1][v],
      (g.correct[i]?'Confirmed':'Contradicted')+'   ·   '+stamp(source.t)+'   '+source.title,
      f.reason);
  });
  if(g.clocks.length){
    const exam=EmberTheory.examine(c,picks);
    rows.push('','OPTICAL COMPARISON',exam.summary);
    if(exam.chain)rows.push(exam.chain);
    rows.push('','FILED TIME CORRECTIONS');
    for(const row of g.clocks)rows.push(row.name+' '+row.setting+' · '+(row.ok?'10':'0')+'/10',row.explain);
  }
  rows.push('','MARKED EVIDENCE');
  if(!pins.length)rows.push('No sources attached.');
  pins.map(k=>findRecord(c,k)).sort((a,b)=>a.t-b.t).forEach(item=>{
    rows.push('',stamp(item.t)+'   '+item.title,item.text);
    if(g.support.includes(item.key))rows.push('+10 · '+c.proof[item.proof][0]);
    else if(c.id==='ember')rows.push('No credit · '+attachmentNote(g,item));
  });
  if(g.closed)rows.push('','AFTER THE FLIGHT',c.debrief,c.epilogue);
  rows.push('','All incidents and instrument systems are invented for this game.');
  downloadLocal('black-box-'+c.id+'-report.txt',rows.join('\n'),'text/plain;charset=utf-8');
}

function modalStorage(){
  return wrapModal(modalTitle('Local archive','Save & restore'),`
    <p>${canStore?'This browser saves your progress automatically.':'Local storage is blocked in this browser. Download a backup before closing the tab.'} Keep a separate copy to return on another device or after moving the game folder.</p>
    <div class="memo"><h3>Download a backup</h3><p>Your four flight files and the bonus puzzle fit in a small JSON file. Standalone side games keep their own progress.</p>
      <div>${actionBtn('backup','Download save','file','primary')}</div></div>
    <div class="memo"><h3>Restore a backup</h3><p>Choose a BLACK BOX save from your device. Review it before replacing anything.</p>
      <input type="file" id="backup-picker" accept=".json,application/json" hidden>
      <div>${actionBtn('pickBackup','Choose save','folder')}</div>
      <p class="restore-error" id="restore-message" role="alert"></p></div>`,
    actionBtn('cases','Case files','folder','quiet')+actionBtn('close','Back to tape','arrow'));
}
async function previewBackup(input){
  const file=input.files?.[0];
  if(!file)return;
  try{
    if(file.size>48000)throw new Error('size');
    const data=JSON.parse(await file.text());
    if(data?.format!=='black-box-archive'||data.version!==1||!Array.isArray(data.cases)||
       ![3,CASES.length].includes(data.cases.length)||!data.cases.every(row=>row&&Number.isFinite(row.time)&&Array.isArray(row.picks)&&Array.isArray(row.pins)))throw new Error('format');
    if(modalView!=='storage')return;
    priorEdition=data.cases.length===3;
    pendingRestore=loadData(data);
    if(priorEdition)pendingRestore.cases[3]=state.cases[3];
    openModal('confirmBackup');
  }catch{
    if(modalView==='storage'){
      input.value='';
      $('#restore-message').textContent='That file is not a recognized BLACK BOX backup. Your current progress is unchanged.';
    }
  }
}
function modalConfirmBackup(){
  return wrapModal(modalTitle('Local archive','Replace current progress?'),`
    <p>${priorEdition?'This earlier backup replaces Cases 01–03 and the bonus puzzle. Your current progress on Case 04 stays intact.':'This replaces all four flights and the bonus puzzle with the progress shown below.'}</p>
    <div class="steps">${pendingRestore.cases.map((row,i)=>`<div>${icon('folder')}<div><h3>${CASES[i].title}</h3>
      <p>${stamp(row.time)} · ${row.pins.length} marked · ${row.best?gradeReport(CASES[i],row.best).score+' / 100':'No report'}</p></div></div>`).join('')}</div>
    <p>${BONUS.title} · ${pendingRestore.bonus.solved?'Solved':'In progress'}</p>`,
    actionBtn('storage','Cancel')+actionBtn('restoreBackup','Replace progress','reset','danger'));
}

// These are separate investigations. Links are relative to the original file,
// so the whole folder can move together and remain usable offline.
const SIDE_FILES=[
  ['witness','The Witness Map','Place a photograph and reconstruct what each observer could actually see.','map'],
  ['clock','Borrowed Seconds','Make three wandering clocks agree on a single flash.','clock'],
  ['dispatch','Missing Beacon','Follow a pattern of radio pulses to the far side of the water.','radio'],
  ['hangar','The Hangar Ledger','Find the departure that has no business being on the books.','log'],
  ['island','Island Mail','Rebuild three delivery routes from envelopes, stories and weather.','wind'],
  ['lab1','Signal Splicer','Splice torn strips and restore the order of three cockpit recordings.','wave'],
  ['lab2','Cold Circuit','Keep an orchid nursery alive through six turns of shifting power.','battery'],
  ['lab3','Flashline','Develop mountain negatives and isolate the decisive detail.','sun'],
  ['lab4','Skywriter','Draw an island route and play through your own delivery puzzle.','plane'],
  ['balance','Cargo Echo','Follow shifting freight and the instrument record to find the excess weight.','box'],
  ['glass','Looking Glass','Route light across the harbor with a chain of mirrors.','cross'],
  ['feather','Featherprint','Match incomplete paint transfers to a courier’s crest.','search'],
  ['bells','Bell Tower','Play back a pattern of light on the tower bells.','radio'],
  ['rain','Rain Window','Spend your few clear views of a fogged window to identify a skyline.','cloud'],
  ['shadow','Shadow Dial','Turn the light until the shadows match a witness photograph.','sun'],
  ['parcel','The Lost Parcel','Reunite four parcels with their mail planes using the dispatch clues.','box'],
  ['sweep','Signal Sweep','Tune the shape of a wave on a recorder scope.','wave'],
  ['fieldbook','The Black Ribbon','Register translucent witness sketches to see what stayed still.','file'],
  ['tides','The Drift File','Read the current in a handful of drifting postcards.','compass']
];
let sideFilter='all';
function fileCategory(id){
  if(['witness','dispatch','island','hangar','clock','tides','fieldbook','rain','shadow','parcel'].includes(id))return 'mystery';
  if(['lab2','lab4','balance'].includes(id))return 'strategy';
  return 'bench';
}
function modalSideFiles(){
  return wrapModal(modalTitle('Companion investigations','Side files'),`
    <p>These independent mysteries open from the same folder. Use your browser’s Back button to return to the recorder.</p>
    <div class="file-filter" role="group" aria-label="Investigation type">${[['all','All'],['mystery','Mysteries'],['strategy','Strategy'],['bench','Workshop']].filter(([group])=>group==='all'||SIDE_FILES.some(([id])=>fileCategory(id)===group)).map(([group,label])=>`<button data-do="filter" data-value="${group}" aria-pressed="${sideFilter===group}">${label}</button>`).join('')}</div>
    <div class="side-files">${SIDE_FILES.filter(([id])=>sideFilter==='all'||fileCategory(id)===sideFilter).map(([id,title,copy,symbol])=>`
      <a href="extras/${id}/index.html">${icon(symbol)}<span><b>${title}</b><small>${copy}</small></span>${icon('diagonal')}</a>`).join('')}</div>`,
    actionBtn('cases','Case files','folder')+actionBtn('close','Back to tape','arrow','primary'));
}

"use strict";

// The player edits copies of clocks B and C. Never rewrite a source timestamp.
function freshEmber(){
  return {mode:'camera',returnTo:0,probes:[77,72,82],wipe:.53,sync:{pier:0,feed:0,cursor:64},drive:{angle:0,spare:false,tried:0}};
}
function cleanClocks(raw){
  const shift=value=>Number.isInteger(value)?clamp(value,-15,15):0;
  return {pier:shift(raw?.pier),feed:shift(raw?.feed),cursor:Number.isInteger(raw?.cursor)?clamp(raw.cursor,0,150):64};
}
function restoreEmber(from,to){
  if(['profile','map','camera'].includes(from.mode))to.mode=from.mode;
  if(Number.isFinite(from.wipe))to.wipe=clamp(from.wipe,0,1);
  if([0,1,2].includes(from.returnTo))to.returnTo=from.returnTo;
  to.sync=cleanClocks(from.sync);
  if(Array.isArray(from.probes))to.probes=to.probes.map((t,i)=>Number.isInteger(from.probes[i])?clamp(from.probes[i],48,82):t);
  const d=from.drive;
  if(!d)return;
  to.drive={angle:Number.isFinite(d.angle)?clamp(Math.round(d.angle),0,180):0,spare:d.spare===true,
    tried:Number.isInteger(d.tried)&&d.tried>=0&&d.tried<=3?d.tried:0};
}
function drawEmberCamera(){
  const [,bank,pod]=reading(c,p.time);
  EmberCamera.draw($('#camera-view'),p.time,bank,pod,emberFeed(p.time));
}
function updateCaseShortcut(){
  const btn=$('.ember-entry'),back=c.id==='ember';
  const next=back?p.returnTo:CASES.findIndex(file=>file.id==='ember');
  const file=CASES[next],prefix=back?'Back to ':'';
  btn.dataset.i=String(next);
  btn.classList.toggle('back',back);
  btn.title=(back?'Return to ':'Open ')+'Case '+file.number+' · '+file.title;
  btn.innerHTML=icon(back?'arrow':'camera')+'<span>'+prefix+'Case '+file.number+' <b>· '+file.title+'</b></span>';
}
function refreshSyncButton(){
  const ok=EmberSync.aligned(p.sync),btn=$('.sync-button');
  btn.classList.toggle('aligned',ok);
  btn.innerHTML=icon(ok?'tick':'clock')+'<span>'+(ok?'Tapes aligned':'Sync tapes')+'</span>';
  btn.title=ok?'Review clock corrections':'Match the white flashes on three tapes';
}
let syncFromInterview=false;
function modalSync(){
  const back=syncFromInterview?actionBtn('witnesses','Back to interview','people','quiet'):actionBtn('close','Back to tape','','quiet');
  return wrapModal(modalTitle(caseLabel(),'Sync three tapes'),'<div id="clock-bench">'+EmberSync.render(p.sync)+'</div>',
    back+actionBtn('report','Draft report','arrow','primary'));
}
function modalDrive(){
  return wrapModal(modalTitle('Exhibit 04 · Moonwake 51','Test the drive collar'),
    '<div id="drive-bench">'+EmberDrive.render(p.drive)+'</div>',
    actionBtn('exhibit','View exhibit','search','quiet')+actionBtn('pinExhibit',p.pins.includes('e6')?'Remove exhibit':'Mark exhibit','bookmark','primary'));
}
function bindEmberDialog(view){
  if(view==='sync'){
    mountContacts();
    const film=$('.es-contact canvas');
    EmberSync.bind($('#clock-bench'),p.sync,{
      preview:showContacts,
      frame(cursor){
        const shots=contactShots({...p.sync,cursor});
        EmberCamera.contactStrip(film,shots);
      },
      save(){refreshSyncButton();save();},
      seek(t){closeModal();seekTo(t);if(innerWidth<=850)window.scrollTo(0,0);}
    });
  }
  if(view==='theory')EmberTheory.bind();
  if(view==='witnesses')bindInterviewFilm();
  if(view==='strip')paintRetainedStrip();
  if(view==='drive')EmberDrive.bind($('#drive-bench'),p.drive,save);
}
function emberDesk(){
  return '<div class="ember-desk">'+actionBtn('sync',EmberSync.aligned(p.sync)?'Review sync':'Sync three tapes','clock')+
    actionBtn('drive','Test drive collar','sliders')+actionBtn('watchFilm','Compare film','camera')+'</div>';
}
function clockEditorLink(){
  const clocks=evaluateClocks(p.sync);
  return '<div class="clock-draft"><div><b>Time corrections</b><p>Pier '+clocks[0].setting+' · Viewer '+clocks[1].setting+
    '</p></div>'+actionBtn('sync',clocks.every(row=>row.ok)?'Review sync':'Sync tapes','clock')+'</div>';
}
function clockResults(g){
  return '<div class="clock-results"><h3>Filed time corrections</h3>'+g.clocks.map(row=>
    '<div class="result-note '+(row.ok?'positive':'')+'"><h3>'+row.name+' · '+row.setting+' · '+(row.ok?'10':'0')+'/10</h3><p>'+
    row.explain+'</p></div>').join('')+'<div>'+actionBtn('sync','Return to sync desk','clock')+'</div></div>';
}

// In this case altitude alone cannot distinguish the alternatives. Compare the
// pictures that went to air, preserving the original 18-second shutter interval.
let viewerTime=false,filmRate=4;
function setFilmClock(mode){
  viewerTime=mode==='viewer';
  for(const button of $$('.film-clock button')){
    button.setAttribute('aria-pressed',String((button.dataset.value==='viewer')===viewerTime));
  }
  drawSim();
}
function trialFilmMarkup(){
  viewerTime=false;
  filmRate=4;
  return '<div class="film-clock" role="group" aria-label="Compare films by capture time or by time shown to the audience">'+
    '<button data-do="filmClock" data-value="capture" aria-pressed="true">Capture time</button>'+
    '<button data-do="filmClock" data-value="viewer" aria-pressed="false">Viewer time</button>'+
    '<select id="film-rate" aria-label="Replay speed"><option value="1">1×</option><option value="4" selected>4×</option><option value="16">16×</option></select></div>'+
    '<div class="sim-scene two-films"><canvas id="sim-film" aria-hidden="true"></canvas>'+
    '<div class="gate-labels"><b>Recorded</b><b id="film-side">Preview</b></div>'+
    '<div class="gate-captions"><span id="tape-shot"></span><span id="trial-shot"></span></div></div>';
}
function filmAngle(row){
  return row.feed==='leader'?'—':row.tilt===null?'Black':num(row.tilt)+'°';
}
function drawTrialFilm(t,branch,resize){
  const first=projectedFrame(c,t,null,viewerTime),second=projectedFrame(c,t,branch,viewerTime);
  EmberCamera.drawPair($('#sim-film'),t,first,second,resize);
  $('#film-side').textContent=branch?'Replay':'Preview';
  const describe=row=>{
    if(row.feed==='leader')return 'Waiting for relay';
    const timecode=viewerTime?'A '+stamp(row.at)+' · ':'';
    return timecode+(row.feed==='black'?'Shutter':(row.feed==='pod'?'Pod':'Wide')+' '+filmAngle(row));
  };
  $('#tape-shot').textContent=describe(first);
  $('#trial-shot').textContent=describe(second);
}
function replyFromPier(screen){
  const shot=(label,item)=>{
    const prefix=item.seen?'Show':'Check';
    const desc=prefix+' '+label+' at viewer time '+stamp(item.time)+'. '+item.note;
    return '<button data-do="audienceAt" data-value="'+item.time+'" aria-label="'+desc+'" class="'+(item.seen?'seen':'missed')+'">'+
      '<span>'+label+' <time>'+stamp(item.time)+'</time></span><b>'+item.note+'</b></button>';
  };
  return '<section class="pier-reply"><h3>From the pier <small>Viewer time · replay</small></h3>'+
    '<p>'+screen.response+'</p><div>'+shot('Last shell',screen.shell)+shot('Wish fan',screen.fan)+'</div></section>';
}
function filmPlot(branch){
  const bars=(path,color,top)=>{
    let markup='',from=0,last;
    for(let i=0;i<=c.time;i++){
      const frame=projectedFrame(c,i,path,viewerTime);
      const next=i===c.time?'end':frame.feed==='leader'?'leader':frame.tilt===null?'black':frame.lost?'tilt':'ok';
      if(next===last)continue;
      if(last&&last!=='leader'){
        const x=600*from/c.time,w=600*(i-from)/c.time;
        const fill=last==='black'?'url(#drop-shutter)':color;
        markup+='<rect x="'+x+'" y="'+top+'" width="'+w+'" height="19" rx="1" fill="'+fill+'" opacity="'+(last==='ok' ? .22 : 1)+'"/>';
      }
      last=next;from=i;
    }
    return markup;
  };
  const jumpTimes=[64,82,97,101].map(t=>t+(viewerTime?8:0));
  const jumps=jumpTimes.map((t,i)=>[t,['Drive','Tilt','Finale','Wide'][i]]);
  if(viewerTime&&branch.move===2)jumps[0]=[branch.at,'Bypass'];
  return '<div class="comparison film-comparison"><div class="comparison-values"><span>'+(viewerTime?'TV tilt':'On-air tilt')+'</span>'+
    '<span>Recorded <b id="original-value"></b></span><span>Replay <b id="trial-value"></b></span></div>'+
    '<div class="branch-plot"><svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">'+
    '<defs><pattern id="drop-shutter" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 7L7 0M6 8L8 6" stroke="#a9b5c8" stroke-width="2"/></pattern></defs>'+
    bars(null,'#ff995e',7)+bars(branch,'#74e4c9',32)+
    '<path d="M'+600*branch.at/c.time+' 0v60" stroke="#dbe4fa" stroke-dasharray="3 3"/></svg><div id="trial-cursor"></div></div>'+
    '<div class="compare-caption">Solid bars show excess tilt. Stripes show a closed shutter. '+
    (viewerTime?'A shows capture time. The recording reaches viewers eight seconds later. Loss is scored at capture.':branch.detail+'.')+'</div>'+
    '<div class="film-jumps">'+jumps.map(([t,label])=>'<button data-do="trialFrame" data-value="'+t+'">'+stamp(t)+' '+label+'</button>').join('')+'</div></div>'+
    replyFromPier(branch.screen);
}

function contactPlate(){
  return '<div class="contact-labels"></div><canvas width="1080" height="200" role="img"></canvas><div class="contact-readings"></div>';
}
// Compare a fixed cockpit event with the actual frame cited by this witness.
// The second position follows the investigator's correction, even when wrong.
function interviewFilm(w){
  const {source,raw,label,event}=w.film;
  const placed=raw+(source==='B'?p.sync.pier:p.sync.feed);
  const gap=placed-w.time;
  const cue=source+' '+stamp(raw);
  const note=gap?'Your clocks place '+cue+' '+Math.abs(gap)+' s '+(gap>0?'after':'before')+' the cockpit event.':
    'Your clocks place both frames at the same instant.';
  const tab=(title,t,caption,selected)=>'<button data-compare="'+t+'" aria-pressed="'+selected+'"><b>'+title+'</b> '+caption+'</button>';
  return '<section class="witness-film" aria-label="Compare the witness frame with the cockpit event">'+
    (gap?'<div class="witness-cues">'+tab('A '+stamp(w.time),w.time,event,true)+tab(cue,placed,label,false)+'</div>':'')+
    '<div class="es-contact" id="witness-contact">'+contactPlate()+'</div>'+
    '<div class="witness-align"><p>'+note+'</p>'+actionBtn('syncAt','Sync tapes','clock','border','data-value="'+w.time+'"')+'</div></section>';
}
function bindInterviewFilm(){
  const root=$('#witness-contact');
  const buttons=$$('.witness-cues button');
  const show=cursor=>{
    paintContact(root,{...p.sync,cursor});
    for(const button of buttons)button.setAttribute('aria-pressed',String(Number(button.dataset.compare)===cursor));
    $('.witness-align [data-do="syncAt"]').dataset.value=String(cursor);
  };
  for(const button of buttons)button.addEventListener('click',()=>show(Number(button.dataset.compare)));
  show(INTERVIEWS.ember.witnesses[witnessIndex].time);
}
function mountContacts(){
  const frame=$('.es-contact');
  frame.innerHTML=contactPlate()+'<div class="contact-tools">'+
    '<span>Turn to an instant, then mark the three frames together.</span>'+
    '<button data-do="markStrip" class="btn border"></button></div>';
  showContacts();
}
function contactShots(sync){
  return contactTimes(sync).map(({at,raw},i)=>{
    const source=['Cockpit','Pier','Viewer'][i];
    const valid=at>=0&&at<=c.time;
    const label=source+' '+(valid?stamp(raw):'—');
    if(!valid)return {at,feed:'leader',label,text:'No frame'};
    const frame=i===2?emberFrame(c,at):{tilt:reading(c,at)[1],feed:'fixed'};
    const cue=[22,124].includes(at)?(at===22?'Double flash':'Single flash'):[48,97].includes(at)?'Copper burst':'';
    const name=frame.feed==='wide'?'Wide':frame.feed==='pod'?'Pod':i===1?'Wings':'Bank';
    const text=frame.feed==='black'?'Shutter closed':cue||name+' '+num(frame.tilt)+'°';
    return {at,...frame,label,text};
  });
}
function paintContact(root,sync){
  const shots=contactShots(sync);
  const canvas=root.querySelector('canvas');
  canvas.setAttribute('aria-label',shots.map(row=>row.label+' · '+row.text).join('. '));
  EmberCamera.contactStrip(canvas,shots);
  root.querySelector('.contact-labels').innerHTML=shots.map(row=>'<b>'+row.label+'</b>').join('');
  root.querySelector('.contact-readings').innerHTML=shots.map(row=>'<span>'+row.text+'</span>').join('');
  return shots;
}
function showContacts(){
  const root=$('.es-contact');
  if(!root)return;
  const shots=paintContact(root,p.sync);
  const key=contactKey(p.sync), marked=p.pins.includes(key), btn=root.querySelector('button');
  btn.disabled=shots.some(row=>row.feed==='leader');
  btn.setAttribute('aria-pressed',String(marked));
  btn.innerHTML=icon(marked?'pinned':'bookmarkPlus')+(marked?'Remove strip':'Mark strip');
  const help=root.querySelector('.contact-tools span');
  help.textContent=btn.disabled?'Outside a recording. Move the ruler to find three frames.':
    marked?'Three frames marked together as one source.':
    EmberSync.aligned(p.sync)?'One instant on three films. Mark them as one source.':'The clocks disagree. Check the flashes before marking this strip.';
}
function markContact(){
  const key=contactKey(p.sync);
  if(!findRecord(c,key))return;
  togglePin(key);
  if(modalView==='sync')showContacts();
}
function attachmentNote(g,row){
  if(row.notes?.length)return row.notes.join(' ')+' Compare the strip with the corrected times.';
  if(row.proof!==undefined){
    const credited=findRecord(c,g.support[row.proof]);
    return 'This covers the same link as '+stamp(credited.t)+' · '+credited.title+'. Only one source can earn credit for '+c.proof[row.proof][0].toLowerCase()+'.';
  }
  if(row.sync)return 'The clocks agree, but this instant falls outside the drive, roll and blackout evidence. Try the beginning or end of the tilt.';
  return 'This gives context without establishing which part moved or why the screen went black.';
}
function reviewAttachments(g,pins){
  const failed=pins.filter(key=>!g.support.includes(key)).map(key=>findRecord(c,key));
  if(!failed.length)return '';
  return '<section class="memo"><h3>Attachments without credit</h3>'+failed.map(row=>{
    return '<p>'+stamp(row.t)+' · '+attachmentNote(g,row)+'</p>'+linkRecord(row.key,row.sync?'Inspect marked strip':row.title);
  }).join('')+'</section>';
}

// The retained strip and the working correction are deliberately kept apart.
// Replacing a draft attachment never changes the last submitted report.
let retainedKey='',stripReturn='';
function selectRetainedStrip(key){
  if(!findRecord(c,key)?.sync)return;
  retainedKey=key;
  stripReturn=['report','debrief','compare'].includes(modalView)?modalView:'close';
  openModal('strip');
}
function revisedStripKey(){
  return contactKey({...p.sync,cursor:findRecord(c,retainedKey).t});
}
function modalStrip(){
  const source=findRecord(c,retainedKey),draftKey=revisedStripKey();
  const draft=draftKey!==retainedKey?findRecord(c,draftKey):null;
  const editable=p.pins.includes(retainedKey)&&draft&&!p.pins.includes(draftKey);
  const strip=(row,tag,title)=>{
    const [pier,feed]=evaluateClocks(row.sync);
    return '<section class="retained-strip"><h3>'+title+'</h3>'+
      '<div class="es-contact" id="'+tag+'">'+contactPlate()+'</div>'+
      '<p>Pier '+pier.setting+' · Viewer '+feed.setting+'</p>'+
      '<p class="'+(row.notes.length?'drift':'match')+'">'+
      (row.notes.length?row.notes.join(' '):'The flashes match on all three tapes.')+'</p></section>';
  };
  const backs={report:'Back to report',debrief:'Back to debrief',compare:'Back to comparison',close:'Back to tape'};
  return wrapModal(modalTitle(caseLabel(),'Contact strip · '+stamp(source.t)),
    strip(source,'retained-contact','As marked')+
    (draft?strip(draft,'revised-contact','With current time corrections'):
      '<p>'+(draftKey===retainedKey?'Your working corrections still match this strip.':'Current corrections place a frame outside its recording.')+'</p>')+
    (editable?'<p class="fineprint">Replacing the draft strip leaves all filed reports intact.</p>':''),
    actionBtn(stripReturn,backs[stripReturn],'','quiet')+
    actionBtn('syncAt','Sync tapes','clock','border','data-value="'+source.t+'"')+
    (editable?actionBtn('replaceStrip','Replace draft strip','reset','primary'):''));
}
function paintRetainedStrip(){
  paintContact($('#retained-contact'),findRecord(c,retainedKey).sync);
  if($('#revised-contact'))paintContact($('#revised-contact'),findRecord(c,revisedStripKey()).sync);
}
function replaceRetainedStrip(){
  const i=p.pins.indexOf(retainedKey),replacement=revisedStripKey();
  if(i<0||p.pins.includes(replacement)||!findRecord(c,replacement))return;
  p.pins[i]=replacement;refreshEntries(false);save();
  openModal('report');
}

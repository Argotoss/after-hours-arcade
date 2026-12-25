/* The Paper Giant — local trial controller */
(() => {
  'use strict';
  const R=GiantRules, V=GiantViews, J=GiantJury;
  const {people,lines,file,studies,follow}=GIANT;
  const {b,tool,sub,primary,cap,icon,art,foot,quote}=V;
  const get=id=>document.getElementById(id);
  const el=get('court'), header=get('head'), sheet=get('folio');
  const saveKey='objection.paperGiant.1', checkpoint=saveKey+'.bookmark';
  let saved=true, audio=false, activeModule=null, modalType='', origin='', step=0;
  let frame=0, lastMark=-1, paused=false, lastTick=0;
  function read(k){
    try{return R.restore(JSON.parse(localStorage.getItem(k)))}
    catch{return null}
  }
  let s=read(saveKey)||R.initial();
  let bookmark=read(checkpoint);
  step=s.edit;
  const active=()=>R.line(s.id);
  const known=id=>R.filed(s,id);
  const proved=k=>R.measured(s,k);
  const focusAction=(key,root=document)=>{
    if(!key)return;
    const match=Array.from(root.querySelectorAll('[data-action]')).find(x=>x.dataset.action===key);
    match?.focus({preventScroll:true});
    return !!match;
  };
  function save(){
    try{localStorage.setItem(saveKey,JSON.stringify(s));saved=true}
    catch{saved=false}
  }
  const cue=name=>{if(audio)window.trialSound?.cue(name)};
  function say(text){get('callout').textContent=text}
  function dismiss(focus=true){
    if(sheet.open)sheet.close();
    if(focus&&!focusAction(origin)&&document.activeElement===document.body){
      const fallback=s.page==='court'?(known(s.id)?'next':'pin'):s.page==='replay'?'play':'';
      if(!focusAction(fallback,el))el.focus({preventScroll:true});
    }
    modalType='';
    origin='';
  }
  function show(title,body,section='The Paper Giant',type=''){
    stop();
    if(!sheet.open)origin=document.activeElement?.dataset.action||'';
    modalType=type;
    sheet.className='paper '+type;
    sheet.innerHTML=`<div class="top">${cap(section)}${tool('close','close','Close')}</div>
      <h2 tabindex="-1" id="modalHeading">${title}</h2>${body}`;
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
    get('modalHeading').focus({preventScroll:true});
  }
  function menu(){
    show('Trial menu',`<p>${saved?'Your place is saved automatically in this browser.':'Local storage is unavailable. Progress lasts until the page closes.'} The two cases have separate saves.</p>
      <div class="storage">${cap('Case II · Your place')}<strong>${s.findings.length} admissions · ${s.proof.length} studies · Trust ${s.trust}/6</strong>
      ${bookmark?`<p>Bookmark · ${bookmark.findings.length} admissions and ${bookmark.proof.length} studies</p>`:''}
      ${foot(sub('mark',icon('bookmark')+(bookmark?'Replace bookmark':'Add bookmark')),bookmark?sub('restore','Restore bookmark'):'')}</div>
      ${foot(primary('close','Resume'),sub('reset','Restart case II'))}
      ${foot(b('help','How to play','textbtn'),b('brief','Case brief','textbtn'))}
      <a class="return-link" href="../index.html">${icon('back')} Case I · The Glass Canary</a>
      <p class="fine">A fictional hearing. No real cases or legal advice.</p>`,'Objection.');
  }
  function mark(){
    const snapshot=JSON.stringify(s);
    bookmark=JSON.parse(snapshot);
    let persistent=true;
    try{localStorage.setItem(checkpoint,snapshot)}catch{persistent=false}
    show('Place marked',`<p>${persistent?'Your separate bookmark is saved. Return to it from the trial menu at any time.':'This bookmark will remain available until you close or reload this page.'}</p>${foot(primary('close','Continue'))}`,'Trial bookmark');
  }
  function reset(value){
    dismiss(false);
    if(!value){
      bookmark=null;
      try{localStorage.removeItem(checkpoint)}catch{}
    }
    s=value?R.restore(value):R.initial();
    step=s.edit;
    render(true);
  }

  // The replay is driven only by deliberate playback or a scrub gesture.
  function transport(){
    const play=el.querySelector('[data-action="play"]');
    if(!play)return;
    play.innerHTML=icon(frame?'pause':'play');
    const label=frame?'Pause replay':paused?'Resume replay':'Play all six seconds';
    play.setAttribute('aria-label',label);
    play.title=label;
  }
  function stop(){
    if(!frame)return;
    cancelAnimationFrame(frame);
    frame=0;
    paused=true;
    transport();save();
  }
  function seek(t){
    const previous=s.position;
    s.position=Math.max(0,Math.min(6,t));
    const at=s.position;
    if(frame&&audio){
      if(s.reverse&&previous<.12&&at>=.12)cue('railClick');
      if(previous<2&&at>=2)cue('theatreBell');
      if(previous<2.88&&at>=2.88)cue('silkDraw');
      if(previous<5.87&&at>=5.87)cue('railClick');
    }
    if(s.reverse)GiantBackstage.frame(el,at);
    else Meridian.frame(el,at);
    const shuttle=get('shuttle');
    shuttle.value=String(at);
    shuttle.style.setProperty('--pos',(at/6*100)+'%');
    const tenths=Math.round(at*10);
    const stamp=tenths<20?'9:16:'+(58+tenths/10).toFixed(1):'9:17:0'+(tenths/10-2).toFixed(1);
    get('timestamp').textContent=stamp;
    const m=V.activeMoment(s);
    shuttle.setAttribute('aria-valuetext',stamp+' · '+m.name);
    if(lastMark!==m.at){
      get('moment').innerHTML=V.replayPanel(s,m);
      el.querySelectorAll('.beat').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.action==='seek:'+m.at)));
      if(lastMark!==-1&&!frame)cue('paper');
      lastMark=m.at;
    }
  }
  function play(){
    if(frame){stop();return}
    if(!paused||s.position>=6)seek(0);
    const base=performance.now()-s.position*1000;
    paused=false;lastTick=0;
    function tick(now){
      if(s.page!=='replay'||document.hidden){stop();return}
      const at=Math.min(6,(now-base)/1000);
      if(now-lastTick>=40 || at===6){
        seek(at);lastTick=now;
      }
      if(at<6)frame=requestAnimationFrame(tick);
      else{frame=0;transport();save()}
    }
    frame=requestAnimationFrame(tick);
    transport();
  }
  function startReplay(){
    lastMark=-1;paused=false;
    seek(s.position);
    get('shuttle').addEventListener('input',event=>{
      stop();paused=true;seek(event.target.valueAsNumber);transport();
    });
    get('shuttle').addEventListener('change',save);
  }
  function leaveModule(){
    if(activeModule){activeModule.unmount();activeModule=null}
  }
  function go(page){
    if(s.ending && page!=='verdict'){
      if(page==='closing'){s.page='verdict';render(true);return}
      show('Reopen the hearing?',`<p>The verdict remains saved until you reopen the case. Your evidence and conclusions will be preserved.</p>${foot(primary('reopen:'+page,'Reopen'),sub('close','Keep verdict'))}`,'Trial concluded');
      return;
    }
    if(!['replay','court','workshop','record','closing','verdict'].includes(page))return;
    if(page==='closing'){step=s.closing.length;cue('closing')}
    else cue('paper');
    s.page=page;
    render(true);
  }
  function study(k){
    if(!studies[k])return;
    if(!R.canModel(s,k)){
      show('Follow both effects',`<p>Identify the figure and examine the silk first. The cue board connects what you prove in those two studies.</p>${R.examinations.slice(0,2).map(j=>sub('study:'+j,(proved(j)?'✓ ':'')+studies[j].title)).join(' ')}`,'Study III');
      return;
    }
    if(s.page!=='study')s.back=['court','replay','workshop','record'].includes(s.page)?s.page:'court';
    s.page='study';s.bench=k;
    cue('paper');render(true);
  }
  function mount(){
    const k=s.bench, module=window[studies[k].api];
    el.innerHTML=`<section class="study-host" id="studyHost" aria-label="${studies[k].title}"></section>`;
    activeModule=module;
    module.mount(get('studyHost'),{
      value:s.work[k]||null,
      onChange(value){
        const old=s.work[k];
        if(k==='shadow'&&['actor','puppet'].some(id=>value.stamps[id]&&!old?.stamps?.[id]))cue('pin');
        if(k==='silk'&&value.released===7&&old?.released!==7)cue('silkDraw');
        if(k==='rig'&&((!old?.seated&&value.seated)||(value.lever>=0&&old?.lever!==value.lever)))cue('railClick');
        s.work[k]=value;save();
      },
      onProve(value){
        const fresh=!proved(k);
        R.push(s.proof,k);s.work[k]=value;
        s.tab='bench';s.page=s.back;
        render(true);
        cue('success');
        const target=studies[k];
        const unlocked=R.unlocked(s,R.line(target.topic));
        const include=k==='rig'&&!unlocked;
        const action=include?'use:silk':'use:'+k;
        show(fresh?'Finding recorded':'Study confirmed',`${art(k,true)}
          <p>${file[k][2]}</p><p>${include?'Before you can press Rue on the lever, put the silk study to Fenn.':known(target.topic)?'You have already put this to the witness.':'Bring this finding to '+target.witness+' to challenge the testimony.'}</p>
          ${foot(primary(action,include?'Question Fenn':'Take to '+target.witness),k==='rig'?sub('demo','See both effects'):'',sub('close','Back'))}`,'Study '+target.roman+' · '+file[k][0],'proof-sheet');
      },
      onExit(){go(s.back)}
    });
  }
  function render(top=false,focus=''){
    stop();dismiss(false);leaveModule();
    if(s.page==='closing')s.edit=step;
    header.innerHTML=V.header(s,audio);
    el.dataset.page=s.page;
    if(s.page==='study')mount();
    else{
      el.innerHTML=V[s.page==='verdict'?'ending':s.page](s,step);
      if(s.page==='replay')startReplay();
      if(s.page==='verdict'&&s.ending==='whole')Meridian.mountComparison(el);
    }
    save();
    if(top){window.scrollTo(0,0);el.focus({preventScroll:true})}
    if(focus)focusAction(focus);
  }
  function select(id,focus=true){
    const was=active().w;
    R.select(s,id);
    cue(was===active().w?'paper':'witness');
    render(true,focus?'topic:'+id:'');
    say(people[active().w][0]+'. '+active().name+'. '+(known(s.id)?R.reply(s,s.id).answer:active().say));
  }
  function witness(w){
    const pool=R.roster(s,w);
    if(!pool.length)return;
    if(s.page==='court'&&active().w===w){act('bio:'+w);return}
    select((pool.find(x=>!s.visits.includes(x.id))||pool.find(x=>!known(x.id))||pool[0]).id);
  }
  function drawDrawer(focus){
    save();
    const node=get('drawer');
    if(!node)return;
    node.outerHTML=V.drawer(s);
    if(focus)focusAction(focus);
  }
  function exhibit(k){
    if(!R.documents(s).includes(k))return;
    const tag=el.querySelector('.paper-row[data-action="ex:'+k+'"] .cap');
    if(tag&&!s.seen.includes(k))tag.textContent+=' · read';
    R.push(s.seen,k);save();
    cue('paper');
    show(file[k][0],V.exhibit(s,k),k.length===1?'Exhibit '+k:'Physical finding','exhibit');
  }
  function useStudy(k){
    if(!proved(k)){study(k);return}
    const id=studies[k].topic;
    if(!R.unlocked(s,R.line(id))){
      show('A question of sequence',`<p>Rue won’t discuss a trigger until the court has established a seam. Put the silk study to Fenn first.</p>${foot(primary('use:silk','Take the silk study to Fenn'),sub('close','Back'))}`,'Study III');
      return;
    }
    s.pin=false;
    R.select(s,id);s.tab='bench';
    if(known(id)){render(true);act('review:'+id);return}
    s.pin=true;
    render(true);
    exhibit(k);
  }
  function pin(){
    if(known(s.id)){act('review:'+s.id);return}
    s.pin=true;s.tab='file';
    drawDrawer();
    const pinButton=el.querySelector('[data-action="pin"]');
    if(pinButton)pinButton.innerHTML=icon('pin')+'Present evidence';
    cue('pin');
    show('Present evidence',V.pin(s),people[active().w][0]+' · Pinned statement','pin-modal');
  }
  function bluff(){
    if(known(s.id))return;
    const x=active();
    if(!R.canBluff(s)){
      const prompt=x.id==='buyer'&&s.asked.includes('buyer-2')?'Ask about payment to check the story about the envelope.':'Get a second answer before you challenge the witness’s own words.';
      show('Press for a detail',`<p>${prompt}</p>${V.press(s)}`,'Call bluff');
      return;
    }
    cue('bluff');
    show('Call their bluff?',V.exchange(s,s.id,false)+
      `<p>Challenge only if the witness’s answers contradict each other. A failed call costs two trust points.</p>${foot(primary('give:bluff','Call bluff'),sub('close','Back'))}`,'Cross-examination');
  }
  function confront(k){
    const x=active(), result=R.submit(s,k);
    if(!result)return;
    const {accepted,delta,again}=result;
    if(accepted)s.tab='notes';
    render(false);
    cue(accepted?'success':'miss');
    const change=delta>0?'+'+delta:delta<0?String(delta):'unchanged';
    const gain='Jury trust '+change+' · '+s.trust+' of 6';
    if(!accepted){
      const bluffed=k==='bluff';
      const reason=bluffed?'The two answers can both be true.':file[k][0]+' does not settle this claim.';
      show('Overruled',`<p>${reason} ${follow[s.id].reason}</p>
        ${again?'<p>You already tried this challenge. No additional loss of trust.</p>':''}
        ${foot(primary('close','Continue'),sub('hint','Counsel’s hint'))}`,gain);
      return;
    }
    const unlocked=R.unlocks[x.id], answer=R.reply(s,s.id);
    const note=J.pending(s).find(q=>q.after===x.id);
    const title=k==='private'?'In confidence':k==='bluff'?'Bluff exposed':'Admission recorded';
    show(title,`${quote(answer.answer)}<p>${answer.note}</p>
      ${unlocked?`<p class="notice">${unlocked[1]}</p>`:''}
      ${note?b('juror:'+note.id,icon('notes')+'A note from '+note.job.toLowerCase()+icon('right'),'jury-link'):''}
      ${R.canRecall(s)&&!s.recall?V.recallLink(s):''}
      ${foot(primary('close','Continue'),unlocked?sub('topic:'+unlocked[0],'Follow lead '+icon('next')):R.canRecall(s)&&!s.recall?sub('page:closing','Prepare closing'):sub('next','Next lead '+icon('next')))}`,gain);
  }
  function hint(){
    const x=active();
    let action='';
    if(!known(s.id)){
      if(studies[x.proof])action=sub('use:'+x.proof,proved(x.proof)?'Review study':'Go to workshop');
      else if(x.id==='owner'&&!known('buyer'))action=sub('topic:'+(known('painter')?'buyer':'painter'),'Question Fenn');
      else if(x.id==='buyer')action=sub('press','Question the painter');
      else action=sub('pin','Browse evidence');
    }
    show(x.name,`<p>${known(s.id)?R.reply(s,s.id).note:x.hint}</p>${foot(primary('close','Back'),action)}`,'Counsel’s hint · No penalty');
  }


  function juryAction(op,k,card){
    const q=J.byId(k);
    if(!q||!J.open(s).includes(q))return;
    const label='Juror '+q.number+' · '+q.job;
    if(card&&(!q.cards.includes(card)||!R.documents(s).includes(card)))return;
    if(op==='inspect'){
      show(file[card][0],J.preview(q,card),label,'jury-inspect');
      return;
    }
    const offset=sheet.scrollTop;
    let miss=false;
    if(op==='pair'){
      J.toggle(s,q,card);save();
    }else if(op==='answer'){
      if(J.picks(s,q).length!==2||s.answered.includes(k))return;
      miss=!J.answer(s,q);
      if(!miss){
        save();
        // Preserve the live model and the scroll position under the slip.
        header.innerHTML=V.header(s,audio);
        if(s.page==='record'||s.page==='closing')el.innerHTML=V[s.page](s,step);
        if(s.page==='court'&&s.tab==='bench'){
          const lead=el.querySelector('#drawer .lead');
          if(lead)lead.outerHTML=V.nextLead(s);
        }
        cue('success');
        say('Answer accepted. Jury trust '+s.trust+' of six. '+J.secured(s)+' protected.');
      }
    }
    show(q.title,J.view(s,q,miss),label,'jury-panel');
    if(op==='pair'){
      sheet.scrollTop=offset;
      focusAction('pair:'+q.id+':'+card,sheet);
    }
  }
  function act(action){
    const [op,k,card]=action.split(':'), x=active();
    if(s.ending && !['page','menu','reset','clear','close','help','brief','reopen','restore','replace','mark','confirmmark','audio','trust','juror','inspect'].includes(op)){
      go('court');return;
    }
    switch(op){
    case 'close':dismiss();break;
    case 'page':go(k);break;
    case 'audio':
      audio=!audio;
      window.trialSound?.enable(audio);
      header.innerHTML=V.header(s,audio);
      focusAction('audio');break;
    case 'play':play();break;
    case 'demo':
      if(proved('rig')){s.reverse=true;s.position=2;go('replay')}
      break;
    case 'flip':
      if(s.page==='replay'&&proved('rig')){
        stop();s.reverse=!s.reverse;
        cue('paper');render(false,'flip');
        paused=true;transport();
        say((s.reverse?'Backstage. ':'Audience view. ')+V.activeMoment(s).caption);
      }
      break;
    case 'seek':stop();paused=true;seek(Number(k));transport();save();break;
    case 'brief':show('The Paper Giant',V.brief(s),'Case II · Defense brief');break;
    case 'help':show('How to play',V.help(),'Defense handbook');break;
    case 'trust':show('Jury trust · '+s.trust+'/6',J.list(s),'The jury','jury-panel');break;
    case 'juror':
    case 'pair':
    case 'inspect':
    case 'answer':juryAction(op,k,card);break;
    case 'study':study(k);break;
    case 'use':useStudy(k);break;
    case 'topic':select(k);break;
    case 'w':witness(k);break;
    case 'bio':{
      const p=people[k];
      show(p[0],`<div class="bio-portrait">${giantPortrait(k)}</div><p>${p[2]}</p>${R.roster(s,k).map(y=>b('topic:'+y.id,y.name+icon(known(y.id)?'yes':'right'),'open-line')).join('')}`,p[1]);break;
    }
    case 'next':act(R.recommendation(s)[0]);break;
    case 'recall':
      if(R.canRecall(s))show('Rue Voss',V.recall(s),'The last question','recall-sheet');
      break;
    case 'last':
      if(R.canRecall(s)&&!s.recall&&GIANT.recall.some(q=>q.id===k)){
        s.recall=k;
        if(['court','record','closing'].includes(s.page))el.innerHTML=V[s.page](s,step);
        save();cue('witness');act('recall');
      }
      break;
    case 'tab':s.tab=k;cue('paper');drawDrawer('tab:'+k);break;
    case 'locked':{
      const waiting=lines.filter(y=>y.w===x.w&&!R.unlocked(s,y));
      const items=waiting.map(y=>{const before=R.line(y.after);return `<p>First settle ${people[before.w][0]}’s testimony on <i>${before.name}</i>.</p>${sub('topic:'+before.id,'Go to '+before.name)}`});
      show('More to ask',items.join(''),'Follow-up testimony');break;
    }
    case 'press':
      if(known(x.id))act('review:'+x.id);
      else show('Press further',V.press(s),people[x.w][0]+' · '+x.name);
      break;
    case 'ask':{
      R.ask(s,Number(k));cue('paper');
      render(false,'press');
      say(s.transcript[s.id+'-'+k]);break;
    }
    case 'first':s.detail=0;render(false,'press');break;
    case 'review':show(R.line(k).name,V.exchange(s,k),'Witness statement');break;
    case 'hint':hint();break;
    case 'pin':pin();break;
    case 'attach':s.pin=true;render(false);exhibit(k);break;
    case 'unpin':s.pin=false;render(false,'pin');break;
    case 'ex':exhibit(k);break;
    case 'give':confront(k);break;
    case 'bluff':bluff();break;
    case 'private':
      if(R.offeredPrivate(s))show('Leave his name out?',`<p>Fenn offers the shipping document if you leave his accusation out of the public record. The court can still examine the document itself.</p>
        <p>You can instead ask how he was paid and challenge his answer in open court.</p>
        ${foot(primary('give:private','Accept in confidence'),sub('ask:1','Ask about payment'))}`,'A choice for the defense');
      break;
    case 'arg':
      if(!R.closing[step]?.options[Number(k)])return;
      s.closing[step]=Number(k);
      step++;
      cue('paper');render(true);break;
    case 'step':step=Math.min(s.closing.length,Number(k));render(true);break;
    case 'deliver':
      if(s.closing.length!==R.closing.length||step!==R.closing.length)return;
      s.ending=R.verdict(s);s.page='verdict';s.pin=false;
      cue(['guilty','split','painter'].includes(s.ending)?'lost':'won');render(true);break;
    case 'reopen':
      s.ending='';step=s.closing.length;
      if(J.byId(k)){go('record');juryAction('juror',k)}
      else go(k||'court');
      break;
    case 'menu':menu();break;
    case 'mark':
      if(!bookmark)mark();
      else show('Replace the bookmark?',`<p>The current bookmark contains ${bookmark.findings.length} admissions and ${bookmark.proof.length} physical findings.</p>${foot(primary('confirmmark','Replace'),sub('menu','Keep it'))}`,'Case II only');
      break;
    case 'confirmmark':mark();break;
    case 'restore':
      if(bookmark)show('Restore the bookmark?',`<p>This replaces your current place with the marked position. The bookmark holds ${bookmark.findings.length} admissions and ${bookmark.proof.length} studies.</p>${foot(primary('replace','Restore'),sub('menu','Cancel'))}`,'Case II only');
      break;
    case 'replace':if(bookmark)reset(bookmark);break;
    case 'reset':show('Restart The Paper Giant?',`<p>This erases the second trial’s autosave and bookmark, including work in progress. Your Glass Canary case and the companion games stay untouched.</p>
      ${foot(primary('close','Keep progress'),sub('clear','Erase case II and restart'))}`,'Confirm restart');break;
    case 'clear':reset(null);break;
    }
  }

  sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-action]');
    if(!button||button.disabled||(sheet.open&&!sheet.contains(button)))return;
    act(button.dataset.action);
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.defaultPrevented)return;
    const k=e.key.toLowerCase();
    if(sheet.open){
      if(modalType==='exhibit'&&['arrowleft','arrowright'].includes(k)){
        e.preventDefault();
        sheet.querySelectorAll('.enlargement button')[k==='arrowleft'?0:1].click();
      }
      return;
    }
    if(k==='escape'){
      if(s.page==='study')go(s.back);
      else if(s.page==='court'&&s.pin)act('unpin');
      else if(frame)stop();
      return;
    }
    if(k==='?'){act('help');return}
    if(s.page==='study'||e.target.matches('input,select,textarea,[contenteditable]'))return;
    let cmd=({'1':'w:ada','2':'w:fenn','3':'w:rue',t:'page:replay',w:'page:workshop',n:'page:record',c:'page:closing',j:'trust'})[k];
    if(s.page==='court'){
      cmd=cmd||({p:'pin',r:'press',b:'bluff'})[k];
      if(k==='arrowleft'||k==='arrowright'){
        const list=R.roster(s,active().w), sign=k==='arrowleft'?-1:1;
        cmd='topic:'+list[(list.indexOf(active())+sign+list.length)%list.length].id;
      }
    }
    if(s.page==='replay'&&['arrowleft','arrowright'].includes(k))
      cmd='seek:'+(V.activeMoment(s).at+(k==='arrowleft'?-2:2));
    if(cmd){e.preventDefault();act(cmd)}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',()=>{stop();save()});
  // A file:// navigation can preserve a page in the back-forward cache.
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    const restored=read(saveKey);
    if(restored){s=restored;step=s.edit;bookmark=read(checkpoint);render(false)}
  });
  render();
})();

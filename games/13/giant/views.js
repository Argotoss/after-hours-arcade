/* Words and artwork are authored locally. All actions are delegated by trial.js. */
window.GiantViews = (() => {
  'use strict';
  const R=GiantRules, J=GiantJury;
  const {people,lines,file,studies,follow,moments}=GIANT;
  const paths={
    scales:'M12 2v19M6 22h12M9 20h6M3 7l9-2 9 2M5 7 1 15h8L5 7ZM19 7l-4 8h8l-4-8ZM1 15q4 5 8 0m6 0q4 5 8 0',
    back:'M20 12H4M10 6l-6 6 6 6',next:'M4 12h16M14 6l6 6-6 6',
    left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
    close:'M5 5l14 14m0-14L5 19',yes:'m4 12 5 5L20 6',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',
    mute:'M3 9h5l5-4v14l-5-4H3ZM17 10l5 5m0-5-5 5',
    sound:'M3 9h5l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
    menu:'M3 6h18M3 12h18M3 18h18',
    notes:'M6 3H20V21H6ZM3 7h5m-5 5h5m-5 5h5M11 8h6m-6 4h6m-6 4h4',
    pin:'M14 2l8 8-2 2-2-1-5 6v3l-9-9h3l6-5-1-2ZM8 16l-6 6',
    press:'M3 4h18v13H9l-5 4v-4H3zM7 9h10M7 12h6',
    bluff:'m12 2 10 18H2zM12 8v5m0 3v.2',
    gavel:'M4 5l8 8M9 1l8 8M5 6l5-5m1 11 5-5m-5 0 10 10-2 2L9 9M2 21h12m-10-3h8v3',
    witness:'M6 8a6 6 0 1 0 12 0A6 6 0 1 0 6 8ZM3 22q0-7 9-7t9 7Z',
    hint:'M9 18Q9 15 7 13a7 7 0 1 1 10 0q-2 2-2 5zM10 21h4',
    stage:'M3 21V3h18v18H3ZM3 4q2 5 9 1 7 4 9-1M4 14q4-1 4-7m8 0q0 6 4 7M7 20l-3-6m16 0-3 6',
    glass:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M10 7v6M7 10h6',
    play:'M7 4l13 8-13 8Z',pause:'M8 5v14m8-14v14',
    bookmark:'M6 3h12v18l-6-4-6 4Z',again:'M3 11a9 9 0 1 1 1 6M3 4v7h7',
    hold:'M6 10V7a6 6 0 0 1 12 0v3M4 10h16v11H4ZM12 14v3'
  };
  const icon=id=>`<svg class="ii ii-${id}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;
  const b=(a,html,cl='',label='',attrs='')=>`<button type="button" class="bt ${cl}" data-action="${a}" ${label?`aria-label="${label}" title="${label}"`:''} ${attrs}>${html}</button>`;
  const tool=(a,i,label,cl='')=>b(a,icon(i),'tool '+cl,label);
  const primary=(a,html,attrs='')=>b(a,html,'main-action', '',attrs);
  const sub=(a,html)=>b(a,html,'subtle');
  const foot=(...buttons)=>`<div class="foot">${buttons.join('')}</div>`;
  const quote=text=>`<blockquote>“${text}”</blockquote>`;
  const cap=label=>`<small class="cap">${label}</small>`;
  const turned=on=>`aria-pressed="${on}"`;
  const shortName=w=>people[w][0].split(' ')[0];
  const art=(k,detail=false)=>`<span class="plate">${giantPlate(k,detail)}</span>`;
  const proofName=k=>k==='private'?'In confidence':k==='bluff'?'Conflicting answers':k.length===1?'Exhibit '+k:'Physical finding';
  const crest=`<svg class="crest" viewBox="0 0 170 24" aria-hidden="true"><path d="M0 12H61M109 12H170M15 7H56M114 7H155M15 17H56M114 17H155M59 12l8-5 8 5-8 5ZM95 12l8-5 8 5-8 5Z" fill="none" stroke="currentColor"/><path d="M85 0l4 9 9 3-9 3-4 9-4-9-9-3 9-3Z" fill="currentColor"/></svg>`;
  function trust(s){
    const count=J.pending(s).length;
    const seats=Array.from({length:6},(_,n)=>
      `<i class="${n<s.trust?'lit':''} ${n<J.secured(s)?'secured':''}">${icon('witness')}</i>`).join('');
    return b('trust',cap('Jury trust')+`<span class="heads">${seats}</span>`+
      (count?`<span class="mail-count">${count}</span>`:''),'trust','Jury trust '+s.trust+' of 6 · '+count+' pending questions');
  }
  function juryLink(s){
    const count=J.pending(s).length;
    if(!J.open(s).length)return '';
    return b('trust',icon('notes')+(count?count+' jury '+(count===1?'question':'questions'):'Review jury answers')+icon('right'),'jury-link');
  }
  const currentTab=s=>s.page==='study'?'workshop':s.page==='verdict'?'closing':s.page;
  function header(s,audio){
    const tabs=[
      ['replay','stage','Replay'],['court','witness','Witnesses'],
      ['workshop','glass','Workshop'],['record','notes','Record']
    ];
    return `<div class="mast">
      <a href="../index.html" class="prev-case" title="Return to The Glass Canary">${icon('back')} Case I</a>
      <div class="wordmark">${icon('scales')}<strong>OBJECTION<span>.</span></strong></div>
      ${b('brief',cap('Case II')+'<em>The Paper Giant</em>','title')}
      <div class="stretch"></div>${trust(s)}
      <div class="utility">${tool('audio',audio?'sound':'mute',audio?'Mute the score':'Enable sound')+tool('help','help','How to play')+tool('menu','menu','Trial menu')}</div>
    </div>
    <nav class="sections" aria-label="Trial sections">${tabs.map(([page,i,title])=>
       b('page:'+page,icon(i)+title+(page==='workshop'?`<small>${s.proof.length}/3</small>`:page==='record'?`<small>${s.findings.length}</small>`:''),'nav-button','',turned(currentTab(s)===page))).join('')}
       ${b('page:closing',icon('gavel')+(s.ending?'Verdict':'Closing')+'<span class="wide"> '+(s.ending?'record':'argument')+'</span>'+icon('right'),'nav-button close-case','',turned(currentTab(s)==='closing'))}
    </nav>`;
  }
  function activeMoment(s){
    const beats=s.reverse?GIANT.backstage:moments;
    return beats.reduce((last,x)=>x.at<=s.position+.85?x:last,beats[0]);
  }
  function replayPanel(s,scene){
    const stageAction=scene.study && R.measured(s,scene.study);
    const target=R.line(scene.topic);
    const talkId=R.unlocked(s,target)?target.id:target.after;
    const witness=shortName(R.line(talkId).w);
    return `<div class="scene-note">${cap((s.reverse?'Reconstruction':'Audience account')+' · '+scene.stamp+' PM')}<h3>${scene.name}</h3>
      <p>${scene.caption}</p></div>
      <div class="scene-actions">${scene.study?
        primary((stageAction?'ex:':'study:')+scene.study,(stageAction?'Read the finding':scene.verb)+icon('next')):
        primary('ex:'+scene.ex,scene.verb+icon('next'))}
        ${sub('topic:'+talkId,icon('press')+'Question '+witness)}</div>`;
  }
  function replay(s){
    const labels=s.reverse?['The lever','The rail','The stitch','Release']:moments.map(p=>p.name);
    return `<section class="replay-page">
      <div class="playhouse">
        <div class="stagebox">${s.reverse?GiantBackstage.svg():Meridian.svg()}
          ${R.measured(s,'rig')?b('flip',icon('again')+(s.reverse?'Audience view':'Behind the silk'),'turn-stage'):''}
        </div>
        <section class="transport" aria-label="Reconstruct the last six seconds">
          <div class="counter">${tool('play','play','Play all six seconds','play')}
            <div class="dial">
              <div><label class="cap" for="shuttle">Rewind the scene</label><output id="timestamp" for="shuttle"></output></div>
              <input id="shuttle" type="range" min="0" max="6" step=".05" value="${s.position}" aria-label="Move through six seconds of testimony">
            </div>
          </div>
          <div class="beats">${moments.map((p,i)=>b('seek:'+p.at,labels[i],'beat','Jump to '+labels[i])).join('')}</div>
        </section>
      </div>
      <aside class="paper playbill">
        <div class="poster-top">${crest}${cap('Meridian Theatre · 1935')}<h1>The Paper<br><i>Giant</i></h1></div>
        <p class="charge">${s.reverse?'Your studies tell a second story. Scrub back through the bell, then switch to the <strong>audience view</strong> at the same instant.':'A giant shadow slashed a priceless silk panorama. Defend <strong>Leo Pike</strong>, the actor whose hat everyone recognised.'}</p>
        <div id="moment">${replayPanel(s,activeMoment(s))}</div>
        ${b('brief','Read the case brief '+icon('right'),'textbtn')}
      </aside>
    </section>`;
  }
  function studyCard(s,k,wide=false){
    const p=studies[k],done=R.measured(s,k),locked=!R.canModel(s,k),inProgress=s.work[k]&&!done;
    const tag=done?'Recorded':locked?'Needs I + II':inProgress?'Resume':'Open';
    return b('study:'+k,`${art(k==='rig'&&!done?'coveredRig':k,wide)}<span class="description">
      ${cap('Study '+p.roman+' · '+tag)}<strong>${p.title}</strong>
      ${wide?`<span>${done?p.complete:p.clue}</span><b>${done?'Revisit study':locked?'View requirements':inProgress?'Continue study':p.verb} ${icon(locked?'hold':'next')}</b>`:''}
    </span>${wide?'':icon(done?'yes':locked?'hold':'right')}`,'study-card '+(wide?'roomy':'')+(done?' done':'')+(locked?' locked':''));
  }
  function workshop(s){
    return `<section class="workspace workshop"><div class="heading">
      <div>${cap('Defense workshop')}<h1>Reconstruct the act</h1></div>
      <p>Work the models, then use each result to question a witness. Experiments never cost jury trust.</p></div>
      <div class="benches">${R.examinations.map(k=>studyCard(s,k,true)).join('')}</div>
      <div class="carry">${R.measured(s,'rig')?primary('demo',icon('stage')+'Replay behind the silk'):''}
        ${s.proof.map(k=>b('use:'+k,icon('pin')+'Take '+file[k][0].toLowerCase()+' to '+studies[k].witness,'outline')).join('')}</div>
    </section>`;
  }
  function row(s,k){
    return b('ex:'+k,`${art(k)}<span>${cap(proofName(k)+(s.seen.includes(k)?' · read':''))}<strong>${file[k][0]}</strong></span>${icon('right')}`,'paper-row');
  }
  function nextLead(s){
    const [action,text]=R.recommendation(s);
    return b(action,`<span>${cap('Suggested lead')}<strong>${text}</strong></span>${icon('next')}`,'lead');
  }
  function note(s,id){
    const x=R.line(id);
    return b('topic:'+id,`${cap(shortName(x.w)+' · '+x.name)}<span>${R.reply(s,id).note}</span>`,'memo');
  }
  function drawer(s){
    const contents={
      bench:()=>R.examinations.map(k=>studyCard(s,k)).join('')+nextLead(s),
      file:()=>R.documents(s).map(k=>row(s,k)).join(''),
      notes:()=>s.findings.length?s.findings.slice().reverse().map(id=>note(s,id)).join(''):'<p class="empty">Admitted facts appear here. Challenge a statement with evidence or expose a contradiction in the witness’s own words.</p>'
    };
    return `<aside id="drawer" class="paper"><div class="file-title"><h2>Case file</h2>${b('brief','Brief '+icon('right'),'textbtn')}</div>
      <nav class="drawer-tabs" aria-label="Case file">${[['bench','Studies'],['file','Exhibits'],['notes','Notes']].map(([key,title])=>b('tab:'+key,title,'','',turned(s.tab===key))).join('')}</nav>
      ${s.pin?b('unpin',icon('pin')+'Pinned · '+R.line(s.id).name+icon('close'),'pin-status','Unpin statement'):''}
      <div class="sheets">${contents[s.tab]()}</div>
      <div class="file-footer">${b('page:record',icon('notes')+'Trial record · '+s.findings.length+' findings'+icon('right'),'dark-action')}</div>
    </aside>`;
  }
  function speech(s,x){
    if(R.filed(s,x.id))return R.reply(s,x.id).answer;
    if(!s.detail)return x.say;
    return s.transcript[x.id+'-'+s.detail]||R.prompts(s,s.id)[s.detail-1].text;
  }
  function court(s){
    const x=R.line(s.id),who=people[x.w],done=R.filed(s,x.id);
    const mood=done?'admit':s.detail?'pressed':'steady';
    const badge=done?'Admission':s.detail?R.prompts(s,s.id)[s.detail-1].label:'Testimony';
    const unasked=lines.filter(y=>y.w===x.w&&!R.unlocked(s,y));
    return `<div class="exam-page"><section class="hearing">
      <div class="portrait">
        <div class="speaker">${giantPortrait(x.w,mood)}</div>
        <nav class="cast" aria-label="Witnesses">${cap('Recall')}
          ${R.witnessIds.map(id=>b('w:'+id,giantPortrait(id)+`<span>${shortName(id)}</span>`,'portrait-button','Call '+people[id][0],turned(x.w===id))).join('')}
        </nav>
        ${b('bio:'+x.w,`<h1>${who[0]}</h1>${cap(who[1])}`,'byline','Read about '+who[0])}
        ${b('page:replay',icon('stage')+'Replay','on-scene')}
      </div>
      <article class="exam">
        <nav class="topics" aria-label="Question topics">${R.roster(s,x.w).map(y=>
          b('topic:'+y.id,(R.filed(s,y.id)?icon('yes'):'')+y.name,'topic'+((!s.visits.includes(y.id)&&y.after)||R.updated(s,y.id)?' fresh':''),'',turned(y.id===x.id))).join('')}
          ${unasked.length?tool('locked','hold','How to unlock more topics','topic-lock'):''}
        </nav>
        <div class="line-context">${cap(follow[x.id].time+' · '+badge)}${s.detail?b('first','First answer','textbtn'):''}</div>
        ${quote(speech(s,x))}
        <div class="controls">
          ${done?primary('next','Next lead '+icon('next'))+sub('review:'+x.id,icon('notes')+'Review exchange'):
          primary('pin',icon('pin')+(s.pin?'Present evidence':'Pin & present'))+sub('press',icon('press')+(R.updated(s,x.id)?'New reply':'Press further'))+b('bluff','Call bluff','plain')}
          ${tool('hint','hint','Counsel’s hint')}
        </div>
        ${R.offeredPrivate(s)?b('private','Take the freight copy in confidence '+icon('right'),'offer'):''}
      </article>
    </section>${drawer(s)}</div>`;
  }
  function record(s){
    const order=['sale','painter','buyer','owner','floor','seat','cue','threat','giant','seam','control','knife'];
    const open=order.map(R.line).filter(x=>R.unlocked(s,x)&&!R.filed(s,x.id));
    return `<section class="workspace record">
      <div class="heading"><div>${cap('Defense notebook')}<h1>Trial record</h1></div>
      <p>${s.findings.length} admissions · ${s.proof.length} physical findings · ${s.trust}/6 jury trust</p></div>
      <div class="record-grid"><section class="paper notebook">
        <h2>What the court heard</h2>${juryLink(s)}${s.recall?recallLink(s):''}
        ${s.findings.length?order.filter(id=>R.filed(s,id)).map(id=>{
          const x=R.line(id);
          return b('review:'+id,`<time>${follow[id].time}</time><span>${cap(people[x.w][0]+' · '+proofName(s.evidence[id]))}${R.reply(s,id).note}</span>${icon('right')}`,'fact');
        }).join(''):'<p>Start by testing a witness’s statement. Physical findings can be presented just like documents.</p>'}
        ${nextLead(s)}
      </section>
      <div class="bundle"><section class="paper notebook">
        <h2>Physical findings</h2>
        ${R.measured(s,'rig')?b('demo',icon('stage')+'Replay behind the silk'+icon('right'),'jury-link'):''}
        ${R.examinations.map(k=>R.measured(s,k)?row(s,k):studyCard(s,k)).join('')}
        </section>
        <section class="paper notebook"><h2>Open testimony</h2>
        ${open.map(x=>b('topic:'+x.id,`<span>${cap(follow[x.id].time+(R.updated(s,x.id)?' · New reply':''))}${shortName(x.w)} · ${x.name}</span>${icon('right')}`,'open-line')).join('')||'<p>All testimony has been tested.</p>'}
        </section>
      </div></div>
    </section>`;
  }


  function address(s,editable=true){
    return R.closing.map(({label,options},i)=>{
      const picked=options[s.closing[i]];
      const related=picked?picked[2].filter(id=>R.filed(s,id)).map(id=>R.line(id).name):[];
      const sources=related.length?`<small class="source-note">Related testimony · ${related.join(' / ')}</small>`:'';
      const text=cap(label)+`<span>${picked?picked[1]:'Yet to be argued'}${sources}</span>`;
      return editable ? b('step:'+i,text+icon('right'),'sentence','',i>s.closing.length?'disabled':'')
        : `<div class="sentence">${text}</div>`;
    }).join('');
  }
  function recall(s){
    const recorded=R.recordedRecall(s);
    const intro='I could tell the city I’d broken my promise. Or I could give them a tragedy. I chose a tragedy, and gave it Leo’s face.';
    return `<div class="recall-card"><div class="recall-face">${giantPortrait('rue','admit')}</div>${quote(intro)}</div>
      ${recorded?`<h3>${recorded.label}</h3>${quote(recorded.reply)}
        ${foot(primary('page:closing','Prepare closing'),sub('close','Return'))}`:
        `<p>You’ve proved how the trick was worked and where the original went. The judge allows one personal question. Choose the answer that will stay in the record.</p>
        ${GIANT.recall.map(q=>b('last:'+q.id,'<strong>'+q.label+'</strong>'+icon('right'),'question')).join('')}
        ${foot(sub('close','Decide later'))}`}`;
  }
  const recallLink=s=>R.canRecall(s)?b('recall',icon('press')+(s.recall?'Rue’s last answer':'One last question for Rue')+icon('right'),'jury-link'):'';
  function closing(s,step){
    const review=step===R.closing.length;
    const q=R.closing[step];
    const warnings=review?R.weigh(s).issues:[];
    return `<section class="workspace closing"><div class="heading">
      <div>${cap('Defense · Final address')}<h1>Closing argument</h1></div>
      <p>${s.findings.length} admissions · ${s.proof.length} physical findings · ${s.trust}/6 jury trust</p></div>
      <div class="closing-grid">
        <article class="paper summation">${cap(review?'Review your case':'Point '+(step+1)+' of 4 · '+q.label)}
          <h2>${review?'Rest your case?':q.question}</h2>
          ${review?`<div class="mini-summary">${address(s,false)}</div>${recallLink(s)}${juryLink(s)}
            ${warnings.length?`<h3>Before you speak</h3><ul>${warnings.map(text=>`<li>${text}</li>`).join('')}</ul>`:
              '<p>Review your four statements. The jury can clear Leo without accepting every detail of your explanation.</p>'}
            ${foot(primary('deliver','Deliver closing '+icon('gavel')),sub('step:3','Revise'))}`:
          q.options.map(([name,reason],i)=>b('arg:'+i,`<span class="letter">${String.fromCharCode(65+i)}</span><span><strong>${name}</strong>${reason}</span>${icon(s.closing[step]===i?'yes':'right')}`,'choice','',turned(s.closing[step]===i))).join('')}
          <div class="foot">
            ${!review&&step>0?sub('step:'+(step-1),icon('back')+'Previous'):''}
            ${b('page:court','Keep questioning','textbtn')}
            ${b('page:record','Read notes','textbtn')}
          </div>
        </article>
        <aside class="draft"><h2>Your address</h2>${address(s)}<p>Choose any completed line to reconsider it. An untested theory carries less weight than an admission.</p></aside>
      </div>
    </section>`;
  }
  function ending(s){
    const [title,subhead,first,last]=R.ended[s.ending];
    const echo=R.epilogue(s);
    const plates={lever:['E','rig'],doubt:['A'],painter:['D'],split:['D','C'],guilty:['C']};
    const picture=s.ending==='whole'?Meridian.comparison():
      `<div class="verdict-art">${plates[s.ending].map(k=>art(k,true)).join('')}</div>`;
    return `<section class="workspace end-page">
      <article class="paper verdict">${crest}${cap('The Meridian hearing · Verdict')}
        <h1 class="${['guilty','split'].includes(s.ending)?'bad':''}">${title}</h1>
        <h2>${subhead}</h2>
        <p>${first}</p>${picture}<p>${last}</p>${echo?`<p class="echo">${echo}</p>`:''}
        ${s.ending==='whole'&&s.recall&&s.discretion?'<p class="echo">In the evening paper the painter is still anonymous.</p>':''}
        <details><summary>How the jury weighed your case</summary>
          ${address(s,false)}
          ${s.recall?`<h3>${R.recordedRecall(s).label}</h3>${quote(R.recordedRecall(s).reply)}`:''}
          <p>${s.findings.length} admissions · ${s.proof.length} physical findings · Trust ${s.trust}/6.</p>
          ${juryLink(s)}
          ${R.weigh(s).issues.map(text=>`<p>${text}</p>`).join('')}
          <p>${s.ending==='whole'?'You established the substitution, the operator and the sale.':s.ending==='doubt'?'The evidence against Leo failed. A supported accusation could also establish what happened to the silk.':'The complete account needs a supported explanation of both stage effects, the private control, its operator and the original painting.'}</p>
        </details>
        ${foot(primary('reopen','Reopen hearing'),sub('reset','New trial'))}
        <a class="return-link" href="../index.html">${icon('back')} Case I · The Glass Canary</a>
      </article>
    </section>`;
  }
  function brief(s){
    return `<p>Meridian Theatre · 14 March 1935</p>
      <p>Tomorrow the city was to receive <i>Nine Bridges</i>, a silk panorama painted before the riverside houses were pulled down. Last night, in front of a full house, it split from top to bottom.</p>
      <p>Actor <b>Leo Pike</b> is charged with deliberately slashing the original silk. His words, his stage knife and the outline of his bent hat tie him to the scene. You are his defense.</p>
      <p>The six-second replay illustrates what the audience reported. It isn’t a film or independent proof. Work the physical models and use the results in court.</p>
      ${R.witnessIds.map(w=>b('w:'+w,`<span class="mini">${giantPortrait(w)}</span><span><strong>${people[w][0]}</strong>${people[w][2]}</span>${icon('right')}`,'bio-row')).join('')}
      ${foot(primary('page:replay','Replay the scene'),sub('help','How to play'))}`;
  }
  function help(){
    return `<p><b>Explore.</b> Use the replay handle to move through six seconds of audience testimony. Complete the first two workshop studies to open the cue board. After all three, switch between the audience view and the backstage mechanism at any instant.</p>
      <p><b>Question.</b> Choose a portrait, a topic and a follow-up. Some witnesses change their account after someone else speaks. Pin the claim and present an exhibit or a completed study. Studies stay available.</p>
      <p><b>Challenge.</b> Use a bluff call when two answers conflict. A weak exhibit costs one point of jury trust, a failed bluff costs two. Each new admission restores one. Reading and experimenting are free.</p>
      <p><b>Listen to the jury.</b> Select Jury trust to read questions from the box. Answer with a pair of exhibits to regain a point. The first three correct replies also safeguard one point each. Trying a pair is free.</p>
      <p><b>Close.</b> You can stop at reasonable doubt. For a full account, prove how both effects worked, who operated them and what became of the original. Aim for at least three trust points.</p>
      <div class="keys">1–3 · Witnesses &nbsp; ← → · Topics or exhibits<br>P · Pin &nbsp; R · Press &nbsp; B · Bluff &nbsp; ? · Help<br>T · Replay &nbsp; W · Workshop &nbsp; N · Record<br>J · Jury &nbsp; C · Closing &nbsp; Esc · Return<br>Tab / Enter · Select</div>
      ${foot(primary('close','Continue'),sub('brief','Case brief'))}`;
  }
  function pin(s){
    const x=R.line(s.id);
    return `${quote(x.say)}${s.detail?quote(speech(s,x)):''}
      <p>Inspect a piece of evidence before you present it. A mismatch costs one point of trust.</p>
      <div class="pick">${R.documents(s).map(k=>row(s,k)).join('')}</div>
      ${R.examinations.filter(k=>!R.measured(s,k)).map(k=>studyCard(s,k)).join('')}
      ${foot(sub('unpin','Unpin statement'))}`;
  }
  function exhibit(s,k){
    const x=R.line(s.id), [,stamp,desc,clue]=file[k], options=R.documents(s);
    const i=options.indexOf(k), canGive=s.page==='court'&&!R.filed(s,s.id);
    return `<div class="enlargement">
      ${art(k,true)}
      ${tool('ex:'+options[(i+options.length-1)%options.length],'left','Previous exhibit')}
      ${tool('ex:'+options[(i+1)%options.length],'right','Next exhibit')}
      </div>
      ${cap(stamp)}<p class="evi-copy">${desc}</p><p>${clue}</p>
      ${canGive?`<div class="attached">${cap((s.pin?'Pinned':'Current answer')+' · '+people[x.w][0])}${quote(x.say)}${s.detail?quote(speech(s,x)):''}</div>`:''}
      ${foot(canGive?(s.pin?primary('give:'+k,'Present to '+shortName(x.w)):primary('attach:'+k,icon('pin')+'Pin this statement')):
          studies[k]?primary('use:'+k,'Take to '+studies[k].witness):sub('page:court','Question witnesses'),
        s.pin&&canGive?sub('pin','Other evidence'):sub('close','Back'))}`;
  }
  function press(s){
    const x=R.line(s.id);
    return `${quote(x.say)}
      <p>Choose a follow-up. You can ask both without risking jury trust.</p>
      ${R.prompts(s,s.id).map((p,i)=>{
        const id=s.id+'-'+(i+1),asked=s.asked.includes(id);
        const changed=asked&&s.transcript[id]!==p.text;
        return b('ask:'+(i+1),`<span>${cap(changed?'New reply available':asked?'Ask again':'Ask')}<strong>${p.label}</strong></span>${icon('right')}`,'question');
      }).join('')}
      ${R.offeredPrivate(s)?b('private','Hear Fenn in confidence','textbtn'):''}`;
  }
  function exchange(s,id,includeFooter=true){
    const x=R.line(id);
    return `${cap(people[x.w][0]+' · '+follow[id].time)}${quote(x.say)}
      ${R.prompts(s,id).map((p,i)=>{
        const say=s.transcript[id+'-'+(i+1)];
        const earlier=i===1&&s.amended.includes(id)?
          cap('First reply')+quote(follow[id].aside)+cap('After '+R.line(follow[id].ifKnown).name):'';
        return say?'<h3>'+p.label+'</h3>'+earlier+quote(say):'';
      }).join('')}
      ${R.filed(s,id)?`<h3>${proofName(s.evidence[id])}</h3>${quote(R.reply(s,id).answer)}
        <p>${R.reply(s,id).note}</p>`:''}
      ${includeFooter?foot(primary('close','Back'),file[s.evidence[id]]?sub('ex:'+s.evidence[id],'See evidence'):''):''}`;
  }
  return {icon,b,tool,primary,sub,foot,quote,cap,art,trust,header,replay,activeMoment,replayPanel,
    court,drawer,workshop,record,closing,ending,brief,help,pin,exhibit,press,exchange,shortName,nextLead,recall,recallLink};
})();


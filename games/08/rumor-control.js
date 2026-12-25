(() => {
  'use strict';
  const E=RumorEngine,A=RumorAudience,root=document.querySelector('#rumor-room');
  const dialog=document.querySelector('#modal');
  const {people,circles}=Cast;
  const h=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
  const button=(act,txt,cls='',attrs='')=>`<button class="${cls}" data-rumor="${act}" ${attrs}>${txt}</button>`;
  const indexAttr=i=>'data-i="'+i+'"';
  const diff=n=>n>0?'+'+n:String(n);
  const number=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
  const colors=['belief','remix','echo','misquote'];
  const shortcuts={i:'verify',p:'context',s:'slow',q:'quote',w:'watch',u:'undo',m:'routes',r:'replay'};
  const accent=i=>'--community:var(--'+colors[i]+')';
  let host,run,mode,scenario,selected,frames,log,still,impact,readers;
  const current=()=>frames.at(-1);
  function switchCase(index) {
    const saved=E.records(run);
    const requested=Number.isInteger(index)?index:saved[0]?.witness;
    mode=saved.find(m=>m.witness===requested)||E.create(run,requested);
    run.clippings=saved.filter(m=>m.witness!==mode.witness);
    scenario=E.caseFor(run,mode);
    selected=mode.selected??scenario.circle;
  }
  function focusRoom(){
    root.scrollTop=0;window.scrollTo(0,0);
    root.querySelector('h2').focus({preventScroll:true});
  }
  function open(bridge,index) {
    host=bridge;run=host.run;
    switchCase(index);
    document.querySelector('main').hidden=true;
    document.body.classList.add('controlling');root.hidden=false;
    for(const nav of document.querySelectorAll('nav [data-act]')){
      nav.classList.toggle('active',nav.dataset.act==='rumor');
      if(nav.dataset.act==='rumor')nav.setAttribute('aria-current','page');
      else nav.removeAttribute('aria-current');
    }
    refresh();focusRoom();
  }
  function close() {
    if(root.hidden)return;
    document.querySelector('main').hidden=false;
    document.body.classList.remove('controlling');root.hidden=true;
    root.replaceChildren();
    document.querySelector('#rc-announcement').textContent='';
    for(const nav of document.querySelectorAll('nav [data-act]')){
      nav.classList.toggle('active',nav.dataset.act==='home');
      if(nav.dataset.act==='home')nav.setAttribute('aria-current','page');
      else nav.removeAttribute('aria-current');
    }
    host.returned();
  }
  function refresh(animate=false){
    frames=E.replay(run,mode);
    impact=E.compareMove(frames,run,scenario);
    readers=A.follow(frames,scenario);
    log=circles.map((_,i)=>{
      const prior=[];
      for(const frame of frames){
        const g=frame.groups[i],from=frame.hops.find(hop=>hop.to===i)?.from??-1;
        prior.push(RumorVoices.post({circle:i,turn:frame.turn,actor:g.actor,type:g.type,
          caseData:scenario,believers:g.believers,cleared:g.cleared,gained:g.gained,
          lost:g.type==='correct'?g.lost-g.checked:g.lost,from,prior,
          hold:frame.action==='hold'&&frame.target===i?frame.holds.at(-1):null}));
      }
      return prior;
    });
    if(current().turn===E.LIMIT){
      const result=RumorEdition.edition(frames,run,scenario);
      mode.best=Math.min(mode.best??240,result.count);
      mode.honors=(mode.honors||0)|result.earned;
    }
    mode.selected=selected;run.control=mode;host.save();render(animate);
  }
  function summary(f) {
    if(!f.turn)return 'A rumor crossed four feeds. Finish with '+E.GOAL+' believers or fewer. Choose a feed and make one move each round.';
    const hit=E.total(f,'quoted'),lost=E.total(f,'lost');
    const against=impact.delta===0?'Same total as watching.':
      Math.abs(impact.delta)+(impact.delta>0?' more':' fewer')+' than watching this round.';
    if(f.action==='quote'){
      const changed=f.groups[f.target].lost-f.groups[f.target].checked;
      return (impact.delta>0?'Correction backfired. ':'')+changed+' persuaded, '+hit+' believed the clipped headline. '+against;
    }
    if(f.action==='context')return 'Pinned in '+circles[f.target]+'. '+lost+' changed their minds and '+E.total(f,'protected')+' saw the source first. '+against;
    if(f.action==='hold'){
      const hold=f.holds.at(-1);
      return circles[hold.from]+' → '+circles[hold.to]+' held through round '+Math.min(E.LIMIT,f.turn+2)+'. '+number(hold.stopped,'copy','copies')+' stopped. '+against;
    }
    if(f.action==='slow')return 'Reposts paused in '+circles[f.target]+' through round '+Math.min(f.turn+1,E.LIMIT)+'. '+against;
    return number(E.total(f,'gained'),'new believer')+', '+lost+' reconsidered. '+f.event.name+' was on in '+circles[f.event.circle]+'.';
  }
  function post(i,t,link=true) {
    const g=frames[t].groups[i],name=h(people[g.actor].name);
    const byline=`<img src="${Art.avatar(g.actor)}" alt=""><b>${name}</b>`;
    const author=link?button('author',byline,'rc-author',indexAttr(g.actor)+' aria-label="Inspect '+name+'"'):byline;
    return `<div class="rc-post"><div>${author}<small>${t?'Round '+t:'Opening'}</small></div><p dir="auto">${h(log[i][t])}</p></div>`;
  }
  function author(id){
    const p=people[id],i=p.circle;
    const lines=frames.flatMap(f=>{
      const g=f.groups[i];
      if(g.actor!==id)return [];
      return [post(i,f.turn,false)+(g.reason?'<small>'+h(g.reason)+'</small>':'')];
    });
    const tie=(who,role)=>{
      const other=people[who];
      const latest=frames.findLast(f=>f.groups[other.circle].actor===who);
      return button('author',`<img src="${Art.avatar(who)}" alt=""><span><small>${role} · ${h(circles[other.circle])}</small>
        <strong>${h(other.name)}</strong><span dir="auto">${latest?h(log[other.circle][latest.turn]):'Hasn’t posted in this case yet.'}</span></span>${icon('arrow',15)}`,'box rc-tie',indexAttr(who));
    };
    host.view('In this case',`<div class="inline intro"><img src="${Art.avatar(id)}" alt=""><div><strong>${h(p.name)}</strong><small>@${h(p.handle)} · ${h(circles[i])}</small></div></div>
      <p class="rc-bio">${h(p.bio)}</p><p><strong>Believes</strong> · ${h(p.belief)}</p>
      <div class="controls">${button('detail','Open '+h(circles[i]),'primary',indexAttr(i))}${button('routes','Trace paths','secondary')}</div>
      <h3>${lines.length?'Posts in this case':'No posts in this case yet'}</h3>
      ${lines.reverse().map(line=>'<div class="rc-history-post">'+line+'</div>').join('')}
      <h3>Who’s in the conversation</h3>
      <div class="stack">${tie(p.friend,'Friend')}${tie(p.rival,'Rival')}</div>`);
  }
  function cropLabel(i,f){
    if(f.action!=='quote')return '';
    const g=f.groups[i],full=i===f.target;
    const held=f.holds.some(x=>x.from===f.target&&x.to===i&&x.quoted);
    const label=full?'Full correction':held?'Quote intercepted':g.quoted?'Headline only · +'+g.quoted:'No new takers';
    return button('impact',icon(full?'tick':held?'pause':'misquote',14)+label,
      'rc-preview '+(full?'rc-full':held||!g.quoted?'rc-blocked':'rc-clipped'),indexAttr(i));
  }
  function card(i,animate) {
    const f=current(),g=f.groups[i],old=(frames.at(-2)||f).groups[i],change=g.believers-old.believers;
    const art=RumorArt.banner(i,g.believers>20?2:g.believers>5?1:0);
    const before=animate?old:g,seats=readers.at(-1)[i],prev=animate&&f.turn?readers.at(-2)[i]:seats;
    const effects=[g.pinned>1&&f.turn<E.LIMIT&&'Pinned · '+Math.min(g.pinned-1,E.LIMIT-f.turn)+' left',g.slowed>1&&f.turn<E.LIMIT&&'Paused · 1 left',g.quoted&&i===f.target&&'+'+g.quoted+' from quote'].filter(Boolean);
    return `<article class="rc-card ${selected===i?'rc-picked':''}" data-channel="${i}" style="${accent(i)}">
      <button class="rc-banner" data-rumor="select" data-i="${i}" aria-pressed="${selected===i}" aria-keyshortcuts="${i+1}"><img src="${art}" alt=""><span><kbd>${i+1}</kbd>${h(circles[i])}${selected===i?icon('tick',16):''}</span></button>
      ${cropLabel(i,f)}
      <div class="rc-pop"><div class="row"><b>${g.believers} <small>${g.believers===1?'believes':'believe'}</small></b><small class="${change>0?'rc-warn':change<0?'rc-safe':''}">${change?diff(change)+' this round':g.cleared+' clear'}</small></div>
        <button class="rc-people" data-rumor="readers" data-i="${i}" title="Inspect a reader in ${h(circles[i])}" aria-label="Inspect ${h(circles[i])} readers. ${g.believers} believe, ${g.cleared} clear, ${E.SIZE-g.believers-g.cleared} unaware">${RumorArt.crowd(i,g.believers,g.cleared,before.believers,before.cleared,still,seats,prev)}</button>
        <div class="rc-effects">${effects.join(' · ')||g.cleared+' clear · '+(E.SIZE-g.cleared-g.believers)+' unaware'}</div></div>
      ${post(i,f.turn)}
      ${button('detail','Feed & movement '+icon('arrow',15),'rc-more',indexAttr(i))}
    </article>`;
  }
  function compactFeeds(f){
    return `<div class="rc-tabs" role="group" aria-label="Select a feed">${f.groups.map((g,i)=>{
      const change=g.gained-g.lost;
      const title=circles[i]+', '+g.believers+' believe, change '+diff(change);
      return button('select',`<span>${['Pond','Night','Lost','Food'][i]}</span><b>${g.believers}</b>
         <small class="${change>0?'rc-warn':change<0?'rc-safe':''}">${change?diff(change):'·'}</small>
         <i><i style="width:${100*g.believers/E.SIZE}%"></i><i style="width:${100*g.cleared/E.SIZE}%"></i></i>`,
        'rc-tab',indexAttr(i)+' aria-label="'+h(title)+'" aria-pressed="'+(selected===i)+'" style="'+accent(i)+'"');
    }).join('')}</div>`;
  }
  function heldPaths(f){
    if(!f.holds.length)return '';
    return `<div class="rc-holds">${f.holds.map(x=>button('routes',
      icon('pause',12)+h(circles[x.from])+' → '+h(circles[x.to])+' · '+x.stopped+' held'+
        (x.quoted?' ('+x.quoted+' quoted)':'')+' · '+(x.left>1&&f.turn<E.LIMIT?Math.min(E.LIMIT-f.turn,x.left-1)+' left':'ended'),
        'rc-held',indexAttr(f.turn))).join('')}</div>`;
  }
  function dock(f,end) {
    const pins=E.pins(mode);
    if(end){
      const watched=E.total(E.passive(run,mode).at(-1));
      return `<div class="rc-dock rc-finale"><div class="rc-target"><small>Best finish · ${mode.best} believe</small><strong>${E.total(f)} now · ${watched} if you watched</strong></div>
        ${button('edition',icon('trophy',17)+'Read final edition','primary')}${button('replay','Compare results','secondary')}${button('reset','Play again','secondary')}</div>`;
    }
    return `<div class="rc-dock">
        <div class="rc-target"><small>Round ${f.turn+1} · ${number(pins,'pin')} left</small><strong>${h(circles[selected])}</strong></div>
        ${button('verify',icon(mode.verified?'tick':'eye')+(mode.verified?'View proof':'Investigate'),'secondary')}
        ${button('context',pins?(mode.verified?'Pin source':'Verify & pin'):'No pins left','primary',pins?'title="Keep the original visible for three rounds"':'disabled')}
        ${button('slow',icon('pause',15)+'Pause reposts','secondary','title="Hold outgoing shares for two rounds"')}
        ${button('quote',icon('misquote',16)+'Quote & correct','secondary rc-quote','title="Correct the story publicly. Other feeds can crop your message."')}
        ${button('watch','Watch '+icon('step',15),'rc-link','title="Advance without intervening"')}
      </div>`;
  }
  function render(animate=false) {
    const f=current(),end=f.turn===E.LIMIT;
    still=host.quiet()||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const title=end?(E.total(f)<=E.GOAL?'Rumor contained':'The rumor lived on'):'Rumor control';
    const oldFocus=document.activeElement?.dataset.rumor,oldIndex=document.activeElement?.dataset.i;
    const event=end?null:E.eventFor(scenario,f.turn+1);
    const alarm=f.action==='quote'&&impact.delta>0;
    root.innerHTML=`<div class="rc-shell">
      <div class="row rc-head"><div class="inline">${button('back',icon('back')+'Simulator','rc-link')}<h2 tabindex="-1">${title}</h2></div>
        <div class="inline">${button('cases',icon('chat')+'Cases','rc-link')}${button('help',icon('help')+'Rules','rc-link')}${button('replay',icon('fork')+(mode.alternate?'Replay · 2':'Replay'),'rc-link')}${button('reset',icon('redo')+'Restart','rc-link',f.turn?'':'disabled')}</div></div>
      <div class="rc-incident">
        <div><div class="rc-kicker">${mode.verified?'False claim':'Unverified claim'} · Timeline ${run.uid}
          ${button('trail','Source trail '+icon('arrow',13),'rc-trail-link')}</div><h3 dir="auto">“${h(scenario.claim)}”</h3></div>
        <div class="rc-total"><strong>${E.total(f)} ${impact?`<span class="${impact.net>0?'rc-warn':impact.net<0?'rc-safe':''}">${diff(impact.net)}</span>`:''}</strong><small>of 240 believe</small></div>
        <div class="rc-total"><strong>${f.turn} <span>/ ${E.LIMIT}</span></strong><small>rounds played</small></div>
      </div>
      <div class="rc-note ${alarm?'rc-alarm':''}">
        ${icon('pulse',20)}<div class="rc-summary">${h(summary(f))}</div>
        <div class="inline">${impact?button('impact','Why?','rc-link rc-why'):''}${button('routes','Trace paths '+icon('graph',16),'rc-link')}</div></div>
      ${heldPaths(f)}${compactFeeds(f)}
      <div class="rc-board">${circles.map((_,i)=>card(i,animate)).join('')}</div>
      ${event?`<div class="rc-next" style="${accent(event.circle)}"><strong>Next · ${event.name}</strong><span>${h(circles[event.circle])} · ${event.text}</span></div>`:''}
      ${dock(f,end)}
      <div class="rc-foot"><span>Goal · ${E.GOAL} or fewer believers after ${E.LIMIT} rounds</span><span><i class="bad"></i> Believes <i class="good"></i> Clear <i></i> Unaware</span>${button('undo',icon('back',15)+'Undo','rc-link',f.turn?'':'disabled')}</div>
    </div>`;
    for(const [key,act] of Object.entries(shortcuts)){
      const control=root.querySelector('[data-rumor="'+act+'"]');
      if(!control)continue;
      control.setAttribute('aria-keyshortcuts',key);
      control.title=(control.title||control.textContent.trim())+' ('+key.toUpperCase()+')';
    }
    const origin=oldIndex==null?'':'[data-i="'+oldIndex+'"]';
    const focus=oldFocus&&root.querySelector('[data-rumor="'+oldFocus+'"]'+origin);
    if(focus&&!focus.disabled)focus.focus({preventScroll:true});
    else if(animate)root.querySelector(end?'h2':'.rc-picked .rc-banner').focus({preventScroll:true});
    if(animate){
      document.querySelector('#rc-announcement').textContent='Round '+f.turn+'. '+E.total(f)+' believe. '+summary(f);
      if(innerWidth<=1050||end)focusRoom();
    }
  }
  function play(action,i=selected,destination){
    if(mode.moves.length>=E.LIMIT)return;
    if(action==='context'&&!E.pins(mode))return;
    if(action==='context'&&!mode.verified)return evidence(true);
    if(action==='hold'){
      if(!Number.isInteger(destination)||destination===i||destination<0||destination>3)return;
      selected=i;
      mode.moves.push([action,i,destination]);
    }else mode.moves.push([action,action==='watch'?-1:i]);
    refresh(true);
    host.sound(current().turn===E.LIMIT&&E.total(current())<=E.GOAL?'win':action==='quote'?'misquote':action==='context'?'belief':'echo');
  }
  function evidence(pin=false){
    host.view('Check the source',`${pin?'<p>Using the verified source will spend one pin in '+h(circles[selected])+' this round.</p>':''}<div id="rc-evidence"></div>`,true);
    const mount=dialog.querySelector('#rc-evidence');
    if(!mode.verified){
      RumorEvidence.mount(mount,scenario,()=>{
        mode.verified=true;dialog.close();host.sound('win');
        if(pin)play('context');else refresh();
      });
      return;
    }
    mount.innerHTML=`<div class="stack"><div class="box"><small>Original · You</small><p dir="auto">${h(scenario.seed)}</p></div>
    <div class="box"><small>Circulating claim</small><p dir="auto">${h(scenario.claim)}</p></div><strong>${h(scenario.altered)}</strong><p>${h(scenario.truth)}</p>
    ${button('cancel','Back to feeds','primary')}</div>`;
  }
  function inspect(i) {
    const f=current(),g=f.groups[i];
    host.view(circles[i],`<div class="stack"><div class="box"><strong>${g.believers} believe · ${g.cleared} clear · ${E.SIZE-g.cleared-g.believers} unaware</strong>
      <p>${f.turn?g.local+' local + '+g.incoming+' from other feeds + '+g.quoted+' from quotes − '+g.lost+' persuaded.':'Each face in this feed stands for one reader.'}</p>
      <div class="controls">${button('choose','Select this feed','primary',indexAttr(i))}${button('readers','Inspect readers','secondary',indexAttr(i))}</div></div>
      ${frames.map((frame,t)=>{
        const change=frame.groups[i];
        const note=[change.reason,t&&change.believers+' believe',t&&diff(change.gained-change.lost)+' this round'].filter(Boolean);
        return `<div class="rc-history-post">${post(i,t)}${note.length?'<small>'+h(note.join(' · '))+'</small>':''}</div>`;
      }).reverse().join('')}</div>`);
  }
  function prefix(a,b){
    return a.length<=b.length&&a.every((move,k)=>move.every((part,j)=>b[k][j]===part));
  }
  function separateEnding(){
    return mode.alternate&&!prefix(mode.moves,mode.alternate)&&!prefix(mode.alternate,mode.moves);
  }
  function rewind(n,keepOther=false) {
    if(n<mode.moves.length){
      // Repeated Undo steps should keep the entire original ending.
      if(!keepOther&&(!mode.alternate||!prefix(mode.moves,mode.alternate)))mode.alternate=mode.moves;
      mode.moves=mode.moves.slice(0,n);
    }
    dialog.close();refresh();focusRoom();
  }
  function undo(){
    if(!mode.moves.length)return;
    const n=mode.moves.length-1;
    if(separateEnding())confirmRewind(n);
    else rewind(n);
  }
  function swap(){
    if(!mode.alternate)return;
    [mode.moves,mode.alternate]=[mode.alternate,mode.moves];
    dialog.close();refresh();focusRoom();
  }
  function choose(i){
    selected=i;mode.selected=i;
    if(dialog.open)dialog.close();
    host.save();render();
    const card=root.querySelector('[data-channel="'+i+'"]');
    card.querySelector('.rc-banner').focus({preventScroll:true});
    if(card.getBoundingClientRect().top<0||card.getBoundingClientRect().top>innerHeight-180)
      card.scrollIntoView({block:'center'});
  }
  function review(routes,againstBranch=false,focusRoute) {
    const other=mode.alternate&&E.replay(run,mode,mode.alternate);
    const branch=!routes&&other&&againstBranch;
    const length=branch?Math.min(frames.length,other.length):frames.length;
    const switcher=!routes&&other?`<div class="rc-branch">
      <div role="group" aria-label="Compare your run against">
        ${button('replay','Watch only','secondary','aria-pressed="'+!branch+'"')}
        ${button('branch','Other path','secondary','aria-pressed="'+!!branch+'"')}
      </div>
      ${button('swap',icon('remix',16)+'Swap paths','rc-link')}
      <small>${branch?'Comparing through round '+(length-1)+'. ':''}The other path stops at round ${other.length-1} with ${number(E.total(other.at(-1)),'believer')}. Swap to continue it.</small></div>`:'';
    host.view(routes?'Transmission paths':'Compare outcomes',switcher+'<div id="rc-review"></div>',true);
    const container=dialog.querySelector('#rc-review');
    const forecast=routes&&current().turn<E.LIMIT?E.step(current(),['watch',-1],scenario,run):null;
    const opts={frames:frames.slice(0,length),passive:branch?other.slice(0,length):E.passive(run,mode),
      forecast,onHold:confirmHold,focusRoute,onExplain:receipt,
      onReaders:(turn,hop)=>audience(frames[turn].hops[hop].to,null,{turn,hop}),
      caseData:scenario,selected,onSelect:choose,still,againstBranch:!!branch,onRewind:n=>confirmRewind(n)};
    (routes?RumorMap:RumorReplay).mount(container,opts);
  }
  function confirmHold(from,to){
    const t=current().turn;
    if(t===E.LIMIT)return;
    const preview=E.step(current(),['hold',from,to],scenario,run);
    const watch=E.step(current(),['watch',-1],scenario,run);
    const n=E.total(watch)-E.total(preview);
    host.view('Hold this route?',`<div class="box"><div class="inline"><strong>${h(circles[from])}</strong>${icon('arrow')}<strong>${h(circles[to])}</strong></div>
      <p>Round ${t+1} · ${n?n+' fewer believers than watching.':'Same total as watching.'}</p></div>
      <p>Spend this move to hold regular reposts and clipped headlines in this direction through round ${Math.min(E.LIMIT,t+3)}. The return route stays open. Messages held here expire.</p>
      <div class="controls">${button('routes','Back to paths','secondary')}${button('hold','Hold route · Round '+(t+1),'primary',indexAttr(from)+' data-to="'+to+'"')}</div>`);
  }
  function confirmRewind(n) {
    const title=n?'Rewind to round '+n+'?':'Restart this incident?';
    const safe='Your original cascade, verified source, stamps and best finish stay intact.';
    if(separateEnding()){
      const other=E.replay(run,mode,mode.alternate).at(-1);
      host.view(title,`<p>Replay can keep one path alongside the rewound one. Choose which ending to keep. The other ending will be lost.</p>
        <div class="stack">
          ${button('keep',`<span>Keep the other path<small>Round ${other.turn} · ${number(E.total(other),'believer')}</small></span>${icon('arrow',16)}`,'box rc-save-choice',indexAttr(n))}
          ${button('rewind',`<span>Keep the current path<small>Round ${current().turn} · ${number(E.total(current()),'believer')}</small></span>${icon('arrow',16)}`,'box rc-save-choice',indexAttr(n))}
        </div><p class="rc-bio">${safe}</p>${button('cancel','Cancel','secondary')}`);
    }else{
      host.view(title,`<p>Replay keeps the longer path so you can compare it with your next moves. ${safe}</p>
        <div class="controls">${button('cancel','Cancel','secondary')}${button('rewind',n?'Rewind':'Restart','primary',indexAttr(n))}</div>`);
    }
  }
  function trail(){
    const path=[];
    for(let n=mode.witness;n>0;n=run.posts[n].parent)path.unshift(n);
    path.unshift(0);
    host.view('Source trail',`<p>${mode.witness===-1?'There was no misquote yet. This case starts with a fictional offshoot of your sentence.':'Follow the replies that led to this misquote. The last card is the rumor that grew out of it.'}</p>
      <ol class="rc-thread">${path.map(i=>{
        const p=run.posts[i];
        return `<li><img src="${i?Art.avatar(p.id):'skull.svg'}" alt=""><div><strong>${h(people[p.id].name)}</strong> <small>· ${i?'Post '+(i+1)+' · '+p.kind:'Original'}</small><p dir="auto">${h(p.text)}</p></div></li>`;
      }).join('')}
      <li><div class="rc-stamp">${icon('misquote')}</div><div><strong class="rc-warn">Circulating claim</strong><p dir="auto">${h(scenario.claim)}</p></div></li></ol>
      <div class="controls">${button('verify',mode.verified?'View proof':'Check the source','primary')}${button('cases','Other cases','secondary')}</div>`);
  }
  function cases(){
    const records=[mode,...run.clippings];
    const choices=run.posts.flatMap((p,i)=>p.kind==='misquote'?[i]:[]);
    if(records.some(m=>m.witness===-1))choices.unshift(-1);
    host.view('Cases on timeline '+run.uid,`<p>Each misquote has its own moves and best finish. Your cases stay here when you switch.</p>
      <div class="stack">${choices.map(i=>{
        const p=run.posts[i],saved=records.find(m=>m.witness===i);
        const c=E.caseFor(run,{witness:i});
        const progress=saved?'Round '+saved.moves.length+' / '+E.LIMIT+(saved.best!=null?' · Best '+saved.best:''):'Unopened';
        return button('case',`<span><small>${p?'Post '+(i+1)+' · '+h(people[p.id].name):'Offshoot'} · ${h(circles[c.circle])}</small>
          <strong dir="auto">${h(c.claim)}</strong><small>${progress}${i===mode.witness?' · Current':''}</small></span>${icon(i===mode.witness?'tick':'arrow')}`,'box rc-case'+(i===mode.witness?' selected':''),indexAttr(i));
      }).join('')}</div>
      <div class="controls">${button('back','Back to simulator','secondary')}${button('cancel','Continue case','primary')}</div>`);
  }
  function edition(){
    if(current().turn!==E.LIMIT)return;
    host.view('Final edition','<div id="rc-edition"></div>',true);
    RumorEdition.mount(dialog.querySelector('#rc-edition'),{
      frames,run,scenario,mode,onRewind:confirmRewind,onFeed:inspect,onReplay:()=>review(false)
    });
  }
  function receipt(turn=current().turn){
    if(!turn)return;
    const historical=turn!==current().turn;
    const {actual:f,start,watch,delta}=historical?E.compareMove(frames.slice(0,turn+1),run,scenario):impact;
    const hit=E.total(f,'quoted'),isQuote=f.action==='quote';
    const caption=delta===0?'Same total either way.':Math.abs(delta)+(delta>0?' more':' fewer')+' than if you had watched this round.';
    const compare=`<div class="rc-compare">
      <div><small>Before</small><b>${E.total(start)}</b></div>
      <div><small>Watch instead</small><b>${E.total(watch)}</b></div>
      <div><small>Your move</small><b class="${delta>0?'rc-warn':delta<0?'rc-safe':''}">${E.total(f)}</b></div></div>`;
    const preview=isQuote?`<div class="rc-crop">
        <small>Full correction · ${h(circles[f.target])}</small>
        <div dir="auto">“${h(scenario.claim)}”</div>
        <div class="rc-cut"><span>Preview ends here</span></div>
        <div class="rc-safe">This got changed in transit. ${h(scenario.truth)}</div>
      </div>
      <p>${f.groups[f.target].lost-f.groups[f.target].checked} changed their minds after reading the whole correction. ${hit} believed the headline on its own.</p>`:'';
    host.view(isQuote&&delta>0?'The correction backfired':'Round '+f.turn+' explained',`<div class="rc-receipt">
      <strong>${h(E.names[f.action])}${f.target>=0?' · '+h(circles[f.target]):''}${f.action==='hold'?' → '+h(circles[f.destination]):''}</strong>
      ${compare}<p>${caption} All earlier moves stay the same.</p>${preview}
      <div class="rc-math-wrap"><table class="rc-math">
        <caption>Believers in round ${f.turn}</caption>
        <thead><tr><th>Circle</th><th>Start</th><th>Lost</th><th>Quotes</th><th>Shares</th><th>End</th></tr></thead>
        <tbody>${f.groups.map((g,i)=>`<tr><th>${h(circles[i])}</th><td>${start.groups[i].believers}</td><td class="rc-safe">−${g.lost}</td><td class="rc-warn">+${g.quoted}</td><td>+${g.local+g.incoming}</td><td>${g.believers}</td></tr>`).join('')}</tbody>
      </table></div><p><strong>${f.event.name}</strong> · ${f.event.text} Shares include both local and incoming reposts.</p>
      ${heldPaths(f)}
      <div class="controls">${historical?button('retry','Retry round '+f.turn,'primary',indexAttr(f.turn-1)):button('undo','Undo & try again','primary')}${button('routes','Trace paths','secondary',indexAttr(f.turn))}${button('cancel',historical?'Back to feeds':'Keep this move','secondary')}</div></div>`,true);
  }
  function routeButton(turn,hop,label){
    return button('route-at',label+icon('arrow',13),'rc-follow-link',indexAttr(turn)+' data-hop="'+hop+'"');
  }
  function visitText(visit,i){
    const f=frames[visit.turn];
    const hop=f.hops.findIndex(x=>x.from===visit.from&&x.to===i&&x.via===visit.via);
    const copy=visit.via==='quote'||visit.via==='opening'?scenario.claim:
      visit.via==='denial'||visit.via==='desk'?scenario.truth:
      visit.via==='source'||visit.via==='shield'?scenario.seed:null;
    return `<div class="rc-visit">
      <small>${visit.turn?'Round '+visit.turn:'Opening'}</small> · ${h(A.eventText(visit,i))}
      ${copy?`<blockquote dir="auto">${h(copy)}</blockquote>`:''}
      ${hop<0?'':routeButton(visit.turn,hop,'See this route')}</div>`;
  }
  function audience(i,seat,route){
    const t=current().turn,seats=readers[t][i];
    const hop=route&&frames[route.turn].hops[route.hop];
    const cohort=hop?readers[route.turn][i].flatMap((s,n)=>
      s&&s.turn===route.turn&&s.via===hop.via&&s.from===hop.from?[n]:[]):[];
    if(cohort.length)seat=cohort[0];
    if(!Number.isInteger(seat)||seat<0||seat>=E.SIZE){
      seat=seats.findIndex(s=>s&&s.turn===t&&s.via==='quote');
      if(seat<0)seat=seats.findIndex(s=>s&&s.turn===t);
      if(seat<0)seat=seats.findIndex(Boolean);
      if(seat<0)seat=0;
    }
    const passive=A.follow(E.passive(run,mode),scenario).at(-1)[i];
    const branch=mode.alternate?.length>=t?
      A.follow(E.replay(run,mode,mode.alternate.slice(0,t)),scenario).at(-1)[i]:null;
    const follow=cohort.length?`<div class="rc-cohort"><strong>${h(circles[hop.from])} → ${h(circles[i])} · Round ${route.turn}</strong>
      <p>${number(cohort.length,'reader')} believed ${hop.via==='quote'?'the clipped headline':'a repost'} on this route. The outlined seats show their status now.</p>
      <div class="row">${routeButton(route.turn,route.hop,'Back to route')}
        ${cohort.length>1?button('cycle','Next reader '+icon('arrow',14),'rc-follow-link'):''}</div></div>`:
      '<p>Choose any of the 60 readers. A white mark means their status changed this round.</p>';
    host.view(circles[i]+' readers',`<div class="rc-audience">${follow}
      <div class="rc-seats" role="group" aria-label="Readers in ${h(circles[i])}">${seats.map((s,n)=>{
        const state=s?.state??0;
        return button('seat',String(n+1),'rc-seat rc-state-'+state+(cohort.includes(n)?' rc-on-route':!hop&&s&&s.turn===t&&t?' rc-changed':''),indexAttr(i)+' data-seat="'+n+'" aria-label="'+h(A.handle(i,n))+', '+A.labels[state]+(cohort.includes(n)?', on this route':'')+'"');
      }).join('')}</div><div id="rc-person" aria-live="polite"></div>
      <div class="controls">${button('choose','Select this feed','primary',indexAttr(i))}${button('detail','Feed history','secondary',indexAttr(i))}${button('routes','Trace paths','secondary')}</div></div>`);
    const buttons=Array.from(dialog.querySelectorAll('.rc-seat'));
    function show(n){
      seat=n;
      const s=seats[n],other=passive[n],timeline=A.history(readers,i,n);
      buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',String(n===k));b.tabIndex=n===k?0:-1;});
      dialog.querySelector('#rc-person').innerHTML=`<div class="row"><strong>${h(A.handle(i,n))}</strong><b class="rc-state-${s?.state??0}">${A.labels[s?.state??0]}</b></div>
        ${timeline.map(v=>visitText(v,i)).join('')||'<p>'+A.eventText(null,i)+'</p>'}
        <small>With no interventions · ${A.labels[other?.state??0]}</small>
        ${branch?`<small>Other path, round ${t} · ${A.labels[branch[n]?.state??0]}</small>`:''}`;
    }
    buttons.forEach((b,n)=>{
      b.onclick=()=>show(n);
      b.onkeydown=e=>{
        const dx=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-10,ArrowDown:10})[e.key];
        if(!dx)return;
        e.preventDefault();
        const to=(n+E.SIZE+dx)%E.SIZE;
        show(to);buttons[to].focus();
      };
    });
    const cycle=dialog.querySelector('[data-rumor="cycle"]');
    if(cycle)cycle.onclick=()=>show(cohort[(cohort.indexOf(seat)+1)%cohort.length]);
    show(seat);
  }
  function rules(){
    host.view('Rumor control',`<p>Finish eight rounds with at most ${E.GOAL} believers. Each little face is a reader. Click one to see what they heard. Clear readers stay clear for the rest of the case.</p>
      <h3>Collect four stamps in each case</h3>${RumorEdition.honors(mode.honors||0,true)}
      <h3>Investigate for free</h3><p>Compare the claim to your original post. A verified source lets you pin context. Look ahead at the next event before spending a move.</p>
      <h3>Make one move per round</h3>
      <p><b>Pin source</b> uses one of four pins. For three rounds the original persuades readers, protects up to five new people each round and suppresses reposts.</p>
      <p><b>Pause reposts</b> stops outgoing and local shares for two rounds. Some copies still get in. Repeating a pause or a pin renews it.</p>
      <p><b>Trace paths</b> forecasts the next reposts. Hold one direction for three rounds to stop shares and clipped quotes on that route. Copies stopped can include duplicates.</p>
      <p><b>Quote & correct</b> persuades 72% of local believers, rounded up. Up to 20 others across the four feeds see only the headline. <b>Watch</b> lets a round play out.</p>
      <h3>Follow the result</h3><p><b>Why?</b> compares your last move to watching that round. <b>Replay</b> compares the whole investigation to watching every round. Rewind to play a different ending. Replay keeps one other path so you can swap between the two or compare through their last common round.</p>
      <h3>Keyboard</h3><p><kbd>I</kbd> Investigate · <kbd>P</kbd> Pin · <kbd>S</kbd> Pause reposts · <kbd>Q</kbd> Quote & correct · <kbd>W</kbd> Watch · <kbd>U</kbd> Undo · <kbd>M</kbd> Map · <kbd>R</kbd> Replay</p>
      <p>Choose a feed by its banner or keys <kbd>1</kbd>–<kbd>4</kbd>. Select a voice to inspect friends and rivals. They influence who speaks next, together with the posts you hearted before opening a case. Select a route to follow its readers. Use the arrow keys inside the reader grid. In Replay, choose a round and select Explain to inspect it without rewinding. Press <kbd>?</kbd> for help and <kbd>Esc</kbd> to close a panel or return to the simulator. The original timeline waits while you play.</p>`);
  }
  function handle(e) {
    const b=e.target.closest('button[data-rumor]');
    if(!b||root.hidden)return;
    const a=b.dataset.rumor,i=Number(b.dataset.i);
    if(a==='hold'){dialog.close();return play('hold',i,Number(b.dataset.to));}
    if(E.actions.includes(a))return play(a);
    switch(a){
      case 'back':if(dialog.open)dialog.close();close();break;
      case 'select':case 'choose':choose(i);break;
      case 'detail':inspect(i);break;
      case 'author':author(i);break;
      case 'readers':audience(i,Number(e.target.closest('[data-seat]')?.dataset.seat));break;
      case 'trail':trail();break;
      case 'cases':cases();break;
      case 'case':dialog.close();switchCase(i);refresh();focusRoom();break;
      case 'impact':receipt();break;
      case 'edition':edition();break;
      case 'undo':undo();break;
      case 'keep':rewind(i,true);break;
      case 'reset':confirmRewind(0);break;
      case 'cancel':dialog.close();break;
      case 'rewind':rewind(i);break;
      case 'verify':evidence();break;
      case 'retry':confirmRewind(i);break;
      case 'routes':review(true,false,Number.isInteger(i)?{turn:i}:undefined);break;
      case 'route-at':review(true,false,{turn:i,hop:Number(b.dataset.hop)});break;
      case 'replay':review(false);break;
      case 'branch':review(false,true);break;
      case 'swap':swap();break;
      case 'help':rules();break;
    }
  }
  root.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Enter'&&e.target.closest('button'))e.preventDefault();
  });
  root.addEventListener('click',handle);
  dialog.addEventListener('click',handle);
  function shortcut(e){
    if(e.repeat||e.isComposing||e.target.matches('input,textarea,select'))return;
    if(/^[1-4]$/.test(e.key)){
      e.preventDefault();choose(Number(e.key)-1);
      return;
    }
    const action=shortcuts[e.key.toLowerCase()];
    if(!action)return;
    const control=root.querySelector('[data-rumor="'+action+'"]');
    if(control&&!control.disabled){e.preventDefault();control.click();}
  }
  globalThis.RumorControl={open,close,render,shortcut,get active(){return !root.hidden;}};
})();

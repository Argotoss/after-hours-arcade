(() => {
  'use strict';
  const {players,lines,plans,rivals}=Reports, {face,pitch,badge}=ScoutArt;
  const byId=id=>document.getElementById(id);
  const root=byId('root'), modal=byId('modal'), toast=byId('toast');
  const storageKey='theAwayEnd.scout.book.v1', fund=1000;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const last=i=>players[i].name.split(' ')[1];
  const price=n=>'£'+n.toLocaleString('en-GB');
  const glyphs={
    play:'M7 4L20 12L7 20Z',pause:'M6 5H9V19H6ZM15 5H18V19H15Z',
    back:'M20 12H4M11 5L4 12L11 19',next:'M4 12H20M13 5L20 12L13 19',
    rewind:'M3 11A9 9 0 1 1 5 18M3 4V11H10',tick:'M4 13L9 18L20 6',
    flag:'M5 22V3M5 4Q9 1 13 4T21 4V14Q17 17 13 14T5 14',
    book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
    close:'M5 5L19 19M5 19L19 5',plus:'M4 12H20M12 4V20',
    skip:'M5 5L15 12L5 19ZM19 5V19',go:'M9 5L16 12L9 19',
    down:'M5 9L12 16L19 9', prev:'M15 5L8 12L15 19',
    shirt:'M8 3Q12 8 16 3L22 7L19 12L16 10V21H8V10L5 12L2 7Z',
    lens:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
    cup:'M6 3H18V9Q18 15 12 16Q6 15 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17'
  };
  const icon=(id,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','pause'].includes(id)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[id]}"/></svg>`;
  const btn=(action,body,cls='',attrs='')=>`<button type="button" data-do="${action}" class="${cls}" ${attrs}>${body}</button>`;
  const label=text=>`aria-label="${text}" title="${text}"`;
  const progress=(a,b)=>a===b?'aria-current="step"':'';
  const empty=()=>({version:1,line:0,picks:[-1,-1,-1],focus:[0,4,8],flags:[],seen:[],stage:'watch',games:[],plan:0,coach:0,archive:[]});
  const validPlayer=(v,i)=>Number.isInteger(v)&&v>=i*4&&v<i*4+4;
  const three=n=>Number.isInteger(n)&&n>=0&&n<3;
  const complete=picks=>Array.isArray(picks)&&picks.length===3&&picks.every(validPlayer);
  function validGames(games){
    return Array.isArray(games)&&games.length<=3&&games.every((g,i)=>g&&three(g.plan)&&three(g.coach)&&games.findIndex(m=>m.coach===g.coach)===i);
  }
  function valid(s){
    if(!s||s.version!==1||!three(s.line)||!three(s.plan)||!three(s.coach)||!complete(s.focus)||!validGames(s.games))return false;
    if(!['watch','review','prepare','report','fates'].includes(s.stage))return false;
    if(![s.flags,s.seen].every(a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n)&&n>=0&&n<24)))return false;
    if(!Array.isArray(s.picks)||s.picks.length!==3||!s.picks.every((v,i)=>v===-1||validPlayer(v,i)))return false;
    if(!Array.isArray(s.archive)||s.archive.length>20||!s.archive.every(a=>a&&complete(a.picks)&&validGames(a.games)&&a.games.length===3))return false;
    if(['watch','review'].includes(s.stage))return !s.games.length;
    return complete(s.picks)&&(s.stage==='prepare'?s.games.length<3&&!s.games.some(g=>g.coach===s.coach):s.stage==='report'?s.games.length>0:s.games.length===3);
  }
  function load(){
    try{
      const data=JSON.parse(localStorage.getItem(storageKey));
      if(valid(data))return data;
    }catch{}
    return empty();
  }
  let s=load(), stored=true, clip=0, frame=0, draw=null, running=false, elapsed=0, stamp=0, speed=1, scene=null, live=-1, noticeTimer=0;
  function save(){
    try{localStorage.setItem(storageKey,JSON.stringify(s));stored=true}catch{stored=false}
  }
  function notify(message){
    clearTimeout(noticeTimer);
    toast.textContent=message;
    noticeTimer=setTimeout(()=>toast.textContent='',2600);
  }
  const chosen=()=>s.picks.filter(i=>i>=0).length;
  const spent=()=>s.picks.reduce((v,i)=>v+(players[i]?.cost||0),0);
  function budgetFor(line){
    return fund-spent()+(players[s.picks[line]]?.cost||0);
  }
  function enough(i){
    const l=Math.floor(i/4);
    const reserve=s.picks.reduce((v,id,j)=>v+(id<0&&j!==l?Math.min(...players.slice(4*j,4*j+4).map(p=>p.cost)):0),0);
    return budgetFor(l)-players[i].cost>=reserve;
  }
  const nameFor=i=>players[i]?.name||'Open place';
  function header(){
    return `<header><div class="wrap top">
      <div class="brand">${badge}<div><h1><span>THE</span> SCOUT</h1><div class="over">Rookfield FC <b>·</b> Rookery Lane</div></div></div>
      <div class="tools">${btn('history',icon('rewind')+'<span>Records</span>','tool',label('Cup records and restart'))}
      ${btn('guide',icon('book')+'<span>Field guide</span>','tool',label('Field guide'))}</div>
    </div></header>`;
  }
  function bar(){
    const filled=chosen();
    return `<nav class="tabs wrap" aria-label="Recruitment">
    ${lines.map((line,i)=>btn('line:'+i,`<span class="step ${s.picks[i]>=0?'done':''}">${s.picks[i]>=0?icon('tick',16):'0'+(i+1)}</span><span>${line}<small>${s.picks[i]<0?'Choose one':players[s.picks[i]].name}</small></span>`,'tab '+(s.stage==='watch'&&s.line===i?'current':''),s.stage==='watch'?progress(s.line,i):'')).join('')}
    ${btn('review',icon('shirt',22)+`<span>Squad <em>${filled}/3</em><small>${filled===3?'Ready for the cup':'Review signings'}</small></span>`,'tab squadTab '+(s.stage==='review'?'current':''),s.stage==='review'?'aria-current="step"':'')}
    <div class="fund"><small>Budget left</small><strong>${price(fund-spent())}</strong></div>
    </nav>`;
  }
  function tile(i){
    const p=players[i], active=s.focus[s.line]===i, signed=s.picks.includes(i), tagged=s.flags.includes(i);
    const watched=s.seen.includes(i*2)&&s.seen.includes(i*2+1);
    return btn('look:'+i,`<span class="mug" style="--shirt:${p.looks[3]}">${face(i)}</span><span class="tileName"><strong>${p.name}</strong><small>${signed?'Signed':price(p.cost)} <b>·</b> ${p.age} yrs</small></span>
      <span class="corner ${signed?'check':''}">${signed?icon('tick',16):tagged?icon('flag',16):watched?icon('lens',15):''}</span>`,
      'tile '+(active?'active ':'')+(signed?'signed':''),`aria-pressed="${active}" aria-label="${p.name}, ${p.age}, ${price(p.cost)}${signed?', signed':''}${tagged?', flagged':''}"`);
  }
  function filmControls(){
    return `<div class="playerBar">
      ${btn('pause',icon('pause'),'plain','id="pause" '+label('Pause clip'))}
      ${btn('replay',icon('rewind'),'plain',label('Replay clip'))}
      <input type="range" min="0" max="700" step="1" value="0" id="scrub" aria-label="Scrub through clip">
      <output id="time">0:00 / 0:07</output>
      ${btn('speed',speed+'×','rate','id="speed" '+label('Change playback speed'))}
    </div>`;
  }
  function reel(i){
    const p=players[i], info=p.clips[clip];
    scene=pitch(i,i,info[1],false);
    return `<section class="reel panel" aria-label="Match footage">
      <div class="filmTabs">${p.clips.map(([title],k)=>btn('clip:'+k,`<span>0${k+1}</span> ${title}`,'filmTab '+(clip===k?'active':''),`aria-pressed="${clip===k}"`)).join('')}</div>
      <div class="screen" id="screen">${scene.html}
        <span class="filmLabel"><i></i> SCOUT CAM &nbsp; / &nbsp; ${p.side}</span>
        ${btn('pause','','screenTap',label('Play or pause footage'))}
      </div>
      ${filmControls()}
      <div class="caption"><strong>#${p.no}</strong><span>${info[2]}</span></div>
    </section>`;
  }
  function book(i){
    const p=players[i], signed=s.picks[s.line]===i, flag=s.flags.includes(i), can=enough(i), fits=p.cost<=budgetFor(s.line);
    const note=signed?'On the team sheet. You can still change your mind.':!can?(fits?'Leave enough to fill the other places.':'Free up '+price(p.cost-budgetFor(s.line))+' in another position.'):s.picks[s.line]>=0?'Replaces '+players[s.picks[s.line]].name+' at no penalty.':'You can change this pick before the cup.';
    return `<aside class="paper">
      <div class="paperInner">
        <div class="paperHead"><span class="over">Field notes &nbsp; / &nbsp; ${String(i+1).padStart(2,'0')}</span>
        ${btn('flag',icon('flag',20)+'<span>'+(flag?'Flagged':'Flag')+'</span>','flag '+(flag?'on':''),`aria-pressed="${flag}"`)}</div>
        <div class="identity"><div><h2>${p.name}<svg class="underline" viewBox="0 0 170 10" preserveAspectRatio="none" aria-hidden="true"><path d="M1 7Q82 -2 167 4Q93 2 42 8" stroke="#b65c39" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg></h2><p>${p.job} <b>·</b> ${p.age} yrs</p><p>${p.side} <b>·</b> #${p.no}</p></div><div class="photo" style="--shirt:${p.looks[3]}">${face(i)}</div></div>
        <p class="hand">${p.notes}</p>
        <div class="noteBottom">
          <div class="signing"><span><small>Signing fee</small><strong>${price(p.cost)}</strong></span>
          ${btn('sign',signed?'Release '+last(i):can?(s.picks[s.line]!==-1?'Swap for ':'Sign ')+last(i)+' '+icon('next'):'Over budget','action '+(signed?'release':''),!signed&&!can?'disabled':'')}</div>
          <div class="fine">${note}</div>
        </div>
      </div>
    </aside>`;
  }
  function watch(){
    const i=s.focus[s.line];
    return bar()+`<main class="wrap desk"><div class="brief"><div><b>Scout the ${['defenders','midfielders','forwards'][s.line]}.</b> <span>Pick one per position for the Three Bridges Cup.</span></div><small>${price(fund-spent())} left</small></div>
      <div class="candidates">${[0,1,2,3].map(k=>tile(s.line*4+k)).join('')}</div>
      <div class="workspace">${reel(i)}${book(i)}</div>
    </main>`;
  }
  function review(){
    const ready=chosen()===3;
    return bar()+`<main class="wrap chapter"><div class="heading"><div class="over">Rookery Lane &nbsp; / &nbsp; Team sheet</div><h2>Three places in the XI</h2><p>Eight regulars, three new faces. Pick a defender, a midfielder and a forward for the cup.</p></div>
      <div class="lineup">${lines.map((line,l)=>{
        const id=s.picks[l], p=players[id];
        return `<article class="playerCard panel"><div class="over">0${l+1} &nbsp; / &nbsp; ${line}</div><div class="playerID"><div class="headshot">${p?face(id,true):icon('shirt',44)}</div><div><h3>${nameFor(id)}</h3><p>${p?p.job+' · '+price(p.cost):'Four local prospects'}</p></div></div><div class="row">${btn('line:'+l,p?'Change pick':'Find a player','outline')}${p?btn('release:'+l,'Release','text'):''}</div></article>`;
      }).join('')}</div>
      <section class="ticket panel"><div><h3>Three Bridges Cup</h3><p>Three games. Seven points wins the cup. Entering locks your squad and reveals the players’ marks.</p></div>${btn(ready?'enter':'line:'+s.picks.indexOf(-1),(ready?'Enter the cup':'Fill next place')+icon('next'),'action')}</section></main>`;
  }
  const boosted=(games,j,stat)=>games.some(g=>g.coach===j&&g.plan===stat);
  function rating(picks,games,j,stat){
    return Math.min(5,players[picks[j]].marks[stat]+Number(boosted(games,j,stat)));
  }
  function evaluate(picks,games,k){
    const g=games[k], rival=rivals[k], target=rival.targets[g.plan];
    const stats=picks.map((_,j)=>rating(picks,games.slice(0,k+1),j,g.plan));
    const won=stats.map((v,j)=>v>=target[j]);
    const us=Number(won[1])+Number(won[2]), them=Number(!won[0]);
    return {us,them,stats,target,won,points:us>them?3:us===them?1:0};
  }
  const summary=(book=s)=>book.games.map((_,i)=>evaluate(book.picks,book.games,i));
  const points=(book=s)=>summary(book).reduce((a,r)=>a+r.points,0);
  function cupBar(){
    const current=s.games.length;
    return `<div class="wrap cupBar"><div>${icon('cup',23)} <b>Three Bridges Cup</b></div><div class="scores">${rivals.map((r,k)=>{
      const result=k<current&&!(live>=0&&k===current-1)?evaluate(s.picks,s.games,k):null;
      return `<span class="${result?'result'+result.points:''}">${r.short} ${result?result.us+'–'+result.them:'·'}</span>`;
    }).join('')}</div><strong>${points(live<0?s:{picks:s.picks,games:s.games.slice(0,-1)})} / 7 pts</strong></div>`;
  }
  function trainingCard(i,j){
    const used=s.games.some(g=>g.coach===j), selected=j===s.coach;
    return btn('coach:'+j,`<div class="playerID"><div class="headshot">${face(i,true)}</div><div><small>${lines[j]}</small><h3>${players[i].name}</h3></div></div>
      <div class="marks">${plans.map((p,k)=>{
        const score=rating(s.picks,s.games,j,k);
        const plus=selected&&s.plan===k&&score<5;
        return `<div class="${s.plan===k?'relevant':''}"><span>${p[1]}</span><div class="bars">${[1,2,3,4,5].map(b=>`<i class="${score>=b?'solid':plus&&b===score+1?'plus':''}"></i>`).join('')}</div><b>${score}${plus?' +1':''}</b></div>`;
      }).join('')}</div><div class="training">${used?'Already coached':selected?icon('tick')+(rating(s.picks,s.games,j,s.plan)===5?'At maximum':'Coaching booked'):icon('plus')+'Coach '+last(i)}</div>`,
      'trainingCard playerCard panel '+(selected?'selected':''),`aria-pressed="${selected}" ${used?'disabled':''}`);
  }
  function prepare(){
    const k=s.games.length,r=rivals[k];
    const capped=rating(s.picks,s.games,s.coach,s.plan)===5;
    return cupBar()+`<main class="wrap chapter">
      <div class="opponent heading"><div><div class="over">Match ${k+1} of 3 &nbsp; / &nbsp; ${r.ground}</div><h2>Rookfield v <span style="color:${r.colour}">${r.name}</span></h2></div>
        <div class="intel"><b>${r.shape}</b> ${r.clue}</div></div>
      <h3 class="prompt">1. Pick a game plan <span>All three players will use the highlighted skill.</span></h3>
      <div class="lineup plans">${plans.map((p,i)=>btn('plan:'+i,`<div><b>${p[0]}</b><span>${p[1]}</span></div><small>${p[2]}</small>`,'plan panel '+(s.plan===i?'selected':''),`aria-pressed="${s.plan===i}"`)).join('')}</div>
      <h3 class="prompt">2. Give one player extra coaching <span>+1 to that skill for the rest of the cup. One session each.</span></h3>
      <div class="lineup">${s.picks.map(trainingCard).join('')}</div>
      <div class="ticket tight panel"><p>${capped?last(s.picks[s.coach])+' is already at 5. This session won’t add a mark.':'A defender can prevent a goal. The other two can each create one.'}</p>${btn('kick','Kick off '+icon('play',16),'action')}</div>
    </main>`;
  }
  function incident(k,j){
    const who=last(s.picks[j]),g=s.games[k],r=evaluate(s.picks,s.games,k),success=r.won[j];
    const events=[
      [
        [who+' gets across just in time. A boot through the ball and the danger’s gone.',who+' sees the runner early. There’s the interception, nudged back into our half.',who+' chases down their winger and takes it cleanly. The away end roars.'],
        [who+' can’t make up the ground. Their winger goes clear and scores.',who+' misreads the turn. Their winger slips inside to score.',who+' can’t catch the runner. A low drive beats our keeper.']
      ],
      [
        [who+' slips a runner through before their line can turn. Our number ten does the rest!',who+' splits the defence with a beautiful pass. A simple finish for the skipper!',who+' wins it high and lays it on a plate. In off the post!'],
        [who+' pushes it too far into traffic. The break comes to nothing.',who+' takes one touch too many. The gap closes.',who+' gets crowded out in midfield. They come away with it.']
      ],
      [
        [who+' races onto the through ball. One on one and in!',who+' with a lovely little chip. The keeper can only turn and watch!',who+' gets there first. Near post, back of the net!'],
        [who+' takes a heavy touch and the last defender clears.',who+' can’t quite bring it under control. That was the chance.',who+' battles for the second ball. It falls to their centre-half instead.']
      ]
    ];
    return {text:events[j][success?0:1][g.plan],type:success?[g.plan===2?'steal':'chase',g.plan===2?'hunt':'split',['sprint','chip','finish'][g.plan]][j]:['beat','loose','loose'][j],
      time:[[14,56,84],[23,49,89],[10,65,90]][k][j]+'′',success};
  }
  function match(){
    const k=s.games.length-1, r=rivals[k], id=s.picks[live], event=incident(k,live);
    const result=evaluate(s.picks,s.games,k);
    const us=Number(live>1&&result.won[1]),them=Number(live>0&&!result.won[0]);
    scene=pitch(k+2,id,event.type,true,r.colour);
    return cupBar()+`<main class="wrap live chapter"><div class="scoreline"><span>Rookfield</span><strong id="liveScore">${us} – ${them}</strong><span style="color:${r.colour}">${r.name}</span></div>
      <section class="reel panel"><div class="screen" id="screen">${scene.html}<span class="filmLabel"><i></i> ${event.time} &nbsp; / &nbsp; ${players[id].name}</span>${btn('pause','','screenTap',label('Play or pause match'))}</div>
      <div class="caption"><strong>${event.time}</strong><span id="call">${['One over the top. Can we get back?','A chance to open them up here…','One last chance for our new forward…'][live]}</span></div>
      <div class="playerBar">${btn('pause',icon('pause'),'plain','id="pause" '+label('Pause match'))}<div class="runway"><span id="run"></span></div>${btn('skip','Full time '+icon('skip',16),'text')}</div></section>
    </main>`;
  }
  function report(){
    const k=s.games.length-1,r=rivals[k],g=s.games[k],res=evaluate(s.picks,s.games,k);
    return cupBar()+`<main class="wrap chapter report">
      <div class="over">Full time &nbsp; / &nbsp; ${r.ground} &nbsp; / &nbsp; ${plans[g.plan][0]}</div>
      <div class="scoreline"><span>Rookfield</span><strong>${res.us} – ${res.them}</strong><span style="color:${r.colour}">${r.name}</span></div>
      <p class="verdict">${res.points===3?'Three points for the Rooks.':res.points?'A point apiece.':'We leave empty-handed.'} ${last(s.picks[g.coach])} trained on ${plans[g.plan][1].toLowerCase()}.</p>
      <section class="panel incidents">${s.picks.map((id,j)=>{
        const e=incident(k,j);
        return `<article><b>${e.time}</b><div class="headshot">${face(id,true)}</div><div><h3>${players[id].name}</h3><p>${e.text}</p></div><div class="duel ${e.success?'yes':''}"><small>${plans[g.plan][1]} / needed</small><strong>${res.stats[j]} / ${res.target[j]}</strong></div></article>`;
      }).join('')}</section>
      <div class="row end">${btn('rerun',icon('rewind')+' Replay match','outline')}${btn('next',(k===2?'Where are they now?':'Next fixture')+icon('next'),'action')}</div></main>`;
  }
  function ending(){
    const pts=points(), won=pts>=7;
    return cupBar()+`<main class="wrap chapter fates"><div class="heading"><div class="over">From the Rookfield Gazette &nbsp; / &nbsp; Five years on</div>
      <h2>${won?'The cup came home.':pts>=4?'So close at the bridges.':'The year we took a chance.'}</h2>
      <p>${won?'There’s a ring on the clubhouse piano where the cup spent its first night. Nobody’s ever tried to polish it out.':'We finished on '+pts+' points, short of the seven we needed. But three names stayed in the programme long after the scores had faded.'}</p></div>
      <div class="lineup">${s.picks.map((id,j)=>{
        const total=summary().filter(m=>m.won[j]).length,p=players[id];
        return `<article class="playerCard panel"><div class="playerID"><div class="headshot">${face(id,true)}</div><div><div class="over">${total} / 3 duels won</div><h3>${p.name}</h3></div></div><p>${[ 'A season in the reserves gave him a second start.', 'He made the bench his own, and then the shirt.', 'Two big moments earned him a regular place.', 'Three perfect games. Our player of the cup.'][total]} ${p.signed}</p></article>`;
      }).join('')}</div>
      <div class="ticket panel"><div><h3>The other nine</h3><p>The old notebook still has a few stories in it.</p></div>${btn('elsewhere','Read their fates '+icon('book'),'outline')}</div>
      <div class="row end">${btn('history','Cup records','text')}${btn('restart','Scout again '+icon('rewind'),'action')}</div>
    </main>`;
  }
  function modalPage(title,body){
    halt();
    modal.innerHTML=`<div class="modalTop"><h2 id="dialogTitle">${title}</h2>${btn('close',icon('close'),'plain',label('Close'))}</div><div class="modalBody">${body}</div>`;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    modal.querySelector('[data-do="close"]').focus();
  }
  function guide(){
    modalPage('Field guide',`
      <h3>One place on each line</h3><p>The Rooks have £1,000 for three part-time players. Watch both clips, read the notes, then sign a defender, midfielder and forward. Flag any prospect to remember them. You can swap or release players for free until you enter the cup.</p>
      <h3>Read the play</h3><p>Follow the ring and shirt number. Look for pace in a foot race, touch in a tight spot and graft when possession changes. Price alone won’t tell you who’s good. Use the slider or half speed to study a move.</p>
      <h3>Win the Three Bridges Cup</h3><p>Read the rival’s habits before choosing a plan. All three of your players use its skill, marked out of five. Coach one each game for a permanent extra mark, up to five. Each player gets just one session.</p>
      <p>Match or beat the opposing mark to win a duel. Defence stops a goal. Midfield sets one up. Attack gets a chance of its own. Win two duels to win the match.</p>
      <p>A win earns three points, a draw one. Get seven from three games to lift the cup. Every outcome follows from your decisions.</p>
      <h3>Playback &amp; saves</h3><p>Use Space to pause, ← and → to switch clips and 1–4 to select a prospect. Your book saves in this browser when local storage is available. The last twenty finished cups stay under Records. This game has its own save.</p>`);
  }
  function history(){
    modalPage('Cup records',s.archive.map((a,k)=>`<div class="archiveEntry"><div><strong>${a.picks.map(last).join(' · ')}</strong><p>${summary(a).map((r,i)=>rivals[i].short+' '+r.us+'–'+r.them).join(' &nbsp; ')}</p></div><b>${points(a)} pts ${points(a)>=7?icon('cup',18):''}</b></div>`).join('')+
      (s.archive.length?'':'<p>Finish your first cup to record the scores here.</p>')+
      '<p>Starting again clears only this run. Finished cup records stay on this device.</p>'+btn('restart','Start a fresh scouting book','outline'));
  }
  function confirmRestart(){
    modalPage('Start again?',`<p>${s.stage==='fates'?'Your latest result is in Cup records.':'Your current picks, flags and any unfinished cup will be lost.'} Completed records will stay in this browser.</p><div class="row">${btn('close','Keep book','outline')}${btn('fresh','Start again','action')}</div>`);
  }
  function elsewhere(){
    modalPage('The other nine',players.map((p,i)=>s.picks.includes(i)?'':`<div class="other"><div class="headshot">${face(i)}</div><div><h3>${p.name}</h3><p>${p.missed}</p></div></div>`).join(''));
  }
  function halt(){
    cancelAnimationFrame(frame);frame=0;stamp=0;
  }
  function setPlayButton(){
    const b=byId('pause');
    if(!b)return;
    const desc=(running?'Pause':'Play')+(live>=0?' match':' clip');
    b.innerHTML=icon(running?'pause':'play');b.title=desc;b.setAttribute('aria-label',desc);
    byId('screen')?.classList.toggle('paused',!running);
  }
  function paint(){
    if(!draw)return;
    draw(Math.min(elapsed,7));
    if(live>=0){
      byId('run').style.width=Math.min(100,elapsed/8.8*100)+'%';
      if(elapsed>=6.8&&!byId('call').hasAttribute('data-resolved')){
        const k=s.games.length-1;
        const {won}=evaluate(s.picks,s.games,k);
        const goals=Number(live>=1&&won[1])+Number(live>=2&&won[2]);
        byId('liveScore').textContent=goals+' – '+Number(!won[0]);
        byId('call').textContent=incident(k,live).text;
        byId('call').setAttribute('data-resolved','');
      }
    }else{
      const current=Math.min(7,elapsed);
      byId('scrub').value=String(Math.round(current*100));
      const clock='0:0'+Math.floor(current)+' / 0:07';
      if(byId('time').textContent!==clock)byId('time').textContent=clock;
      if(current>=6.8){
        const n=s.focus[s.line]*2+clip;
        if(!s.seen.includes(n)){
          s.seen.push(n);save();
          if(s.seen.includes(n%2?n-1:n+1)){
            const mark=root.querySelector('.tile.active .corner');
            if(mark&&!mark.firstChild)mark.innerHTML=icon('lens',15);
          }
        }
      }
    }
  }
  function tick(now){
    frame=0;
    if(document.hidden||modal.open||!running||!draw)return;
    if(stamp&&now-stamp<1000/32){resume();return}
    const dt=stamp?Math.min((now-stamp)/1000,.1):0;stamp=now;
    elapsed+=dt*(live>=0?1.65:speed);
    if(live>=0&&elapsed>=8.8){
      if(live<2){live++;render(false,true)}else{live=-1;render()}
      return;
    }
    if(live<0&&elapsed>=8)elapsed=0;
    paint();resume();
  }
  function resume(){
    if(draw&&running&&!frame&&!document.hidden&&!modal.open)frame=requestAnimationFrame(tick);
  }
  function toggle(){
    if(!draw)return;
    running=!running;
    if(running&&live<0&&elapsed>=7)elapsed=0;
    setPlayButton();halt();resume();
  }
  function render(top=false,autoplay=false){
    halt();draw=null;scene=null;elapsed=0;
    save();
    const view=live>=0?match():({watch,review,prepare,report,fates:ending})[s.stage]();
    root.innerHTML=header()+view+`<footer class="wrap"><span>THE AWAY END &nbsp; / &nbsp; ROOKFIELD FC</span><span>${stored?'Saved on this device':'Storage unavailable · keep this tab open'}</span></footer>`;
    if(scene){
      draw=scene.bind(byId('screen'));running=autoplay||!reduced;
      paint();setPlayButton();resume();
    }
    if(top)window.scrollTo(0,0);
  }
  function setLine(n){
    s.line=n;s.stage='watch';clip=0;render(true);
  }
  function pick(id){
    if(!validPlayer(id,s.line))return;
    s.focus[s.line]=id;clip=0;render();
  }
  function sign(){
    const i=s.focus[s.line];
    if(s.picks[s.line]===i){
      s.picks[s.line]=-1;render();notify(nameFor(i)+' released. Fee returned.');return;
    }
    if(!enough(i))return;
    s.picks[s.line]=i;
    const next=s.picks.findIndex((v,j)=>v===-1&&j>s.line);
    if(chosen()===3){s.stage='review';render(true)}
    else setLine(next===-1?s.picks.indexOf(-1):next);
    notify(nameFor(i)+' signs for the Rooks.');
  }
  function prepareNext(){
    s.stage='prepare';s.coach=[0,1,2].find(j=>!s.games.some(g=>g.coach===j));s.plan=0;
    render(true);
  }
  function kick(){
    if(s.stage!=='prepare'||s.games.length>=3||s.games.some(g=>g.coach===s.coach))return;
    s.games.push({plan:s.plan,coach:s.coach});
    // Save the resolved game first. Reloading during the reel opens full time.
    s.stage='report';
    if(s.games.length===3){
      s.archive.unshift({picks:s.picks.slice(),games:s.games.map(g=>({...g}))});
      s.archive.length=Math.min(20,s.archive.length);
    }
    live=0;render(true,true);
  }
  function act(action){
    const [key,raw]=action.split(':'),n=Number(raw);
    switch(key){
      case 'guide':guide();break;
      case 'history':history();break;
      case 'close':modal.close();break;
      case 'restart':confirmRestart();break;
      case 'fresh':{
        modal.close();s={...empty(),archive:s.archive};live=-1;clip=0;speed=1;render(true);break;
      }
      case 'line':setLine(n);break;
      case 'look':pick(n);break;
      case 'clip':clip=n;render(false,true);break;
      case 'flag':{
        const id=s.focus[s.line],marked=s.flags.includes(id);
        s.flags=marked?s.flags.filter(i=>i!==id):[...s.flags,id];save();
        const b=root.querySelector('.flag');
        b.classList.toggle('on',!marked);b.setAttribute('aria-pressed',String(!marked));
        b.querySelector('span').textContent=marked?'Flag':'Flagged';
        root.querySelector('.tile.active').outerHTML=tile(id);
        break;
      }
      case 'sign':sign();break;
      case 'review':s.stage='review';render(true);break;
      case 'release':s.picks[n]=-1;render();break;
      case 'enter':if(complete(s.picks))modalPage('Enter the cup?',`<p>This locks in ${s.picks.map(last).join(', ')} for all three matches. You’ll see their marks and choose a plan before kick-off.</p><div class="row">${btn('close','Back','outline')}${btn('lock','Confirm squad','action')}</div>`);break;
      case 'lock':modal.close();prepareNext();break;
      case 'plan':s.plan=n;render();break;
      case 'coach':s.coach=n;render();break;
      case 'kick':kick();break;
      case 'skip':live=-1;render(true);break;
      case 'rerun':live=0;render(true,true);break;
      case 'next':if(s.games.length===3){s.stage='fates';render(true)}else prepareNext();break;
      case 'elsewhere':elsewhere();break;
      case 'pause':toggle();break;
      case 'replay':elapsed=0;running=true;paint();setPlayButton();resume();break;
      case 'speed':speed=speed===1 ? 0.5 : speed===0.5 ? 1.5 : 1;byId('speed').textContent=speed+'×';break;
    }
  }
  document.addEventListener('click',e=>{
    if(e.target===modal){
      const box=modal.getBoundingClientRect();
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
      return;
    }
    const b=e.target.closest('button[data-do]');
    if(!b||b.disabled)return;
    const action=b.dataset.do;
    act(action);
    if(e.detail===0&&!modal.open&&!b.isConnected){
      const focus=root.querySelector('[data-do="'+action+'"]')||root.querySelector('main button:not(:disabled)');
      focus?.focus({preventScroll:true});
    }
  });
  document.addEventListener('input',e=>{
    if(e.target.id!=='scrub')return;
    running=false;halt();setPlayButton();elapsed=Number(e.target.value)/100;paint();
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||modal.open||e.target.tagName==='INPUT')return;
    if(e.code==='Space'&&draw&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle();return}
    if(s.stage!=='watch')return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();act('clip:'+(1-clip))}
    if(/^[1-4]$/.test(e.key))pick(s.line*4+Number(e.key)-1);
  });
  modal.addEventListener('close',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?halt():resume());
  window.addEventListener('pagehide',halt);
  window.addEventListener('pageshow',resume);
  render();
})();

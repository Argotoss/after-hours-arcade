'use strict';
// Finite clips share one clock. Match outcomes are committed before playback.
// Neither seeking a film nor looking at a predicted route can spend a random roll.
const MatchFilm=(()=>{
  let current=null,board=false,frame=0,viaKeys=false;
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const model=m=>({opp:m.opp,atHome:m.atHome,cup:!!m.cup,rain:m.rain??s.rain,
    color:oppColour(m.opp),faces:s.players.slice(0,11).map(p=>p.face)});
  function move(e){
    // Legacy match logs predate passing routes and player snapshots.
    return {shape:s.shape,tactic:s.tactic,shooter:10,feeder:7,lane:1,route:'short',
      rival:'Wing trap',kind:e.goal?'drive':'save',by:'Forward',...e};
  }
  function preview(value){board=value}
  function plan(m){
    if(Corners.due(m))return Corners.preview(s,m);
    const read=Rival.preview(s,m);
    const signal=Bonds.signal(s,m),pair=signal?.active?signal:null;
    const link=pair&&!pair.wall;
    const shooter=link?pair.shooter:10;
    const feeder=link?pair.feeder:F.provider(s.shape,read.route,read.lane,shooter);
    return {...read,us:true,shape:s.shape,tactic:s.tactic,plan:m.cup?m.plan:null,edge:F.cupEdge(m),
      min:m.minute,shooter,feeder,pair:pair?.slots||null,pairTitle:pair?.names,goal:true,kind:'drive'};
  }
  const planning=m=>m.step<8&&(!m.events.length||board||Corners.due(m));
  const route=e=>Corners.routines[e.corner]?.name||(e.counter?'Counterattack':Pitch.sideName[e.route]);
  function toolbar(m){
    const e=planning(m)?plan(m):move(m.events[0]);
    const label=e.pairTitle?e.pairTitle:Corners.due(m)?e.odds+'% goal':planning(m)?`${e.chance}% ${e.rival.toLowerCase()}`:e.rival;
    return `<div class="film-strip"><span>${planning(m)?'Plan':e.min+'′'} · ${route(e)} <i> / ${label}</i></span>
    ${m.step&&m.step<8&&!Corners.due(m)?btn('preview',board?'Last play':'View plan','link'):''}
    ${m.step?btn('replay:0',icon('play',13)+' Replay','link'):''}</div>`;
  }
  function paint(){
    if(!$('pitch')){board=false;return}
    const m=s.match,isPlan=planning(m);
    const e=isPlan?plan(m):move(m.events[0]);
    const canvas=$('pitch');
    canvas.setAttribute('aria-label',isPlan?'Predicted '+e.rival+' against '+route(e)+'. Rookfield attack right in amber.':e.text);
    Pitch.create(canvas,model(m),e,isPlan)(isPlan?0:1);
  }
  function goals(m){
    const scores=m.events.map((e,i)=>e.goal?btn('replay:'+i,
      `<span>${icon('play',12)} ${e.min}′ · ${club(e.us?0:m.opp)}</span><b>${e.by}</b>`,'goal-film'):'').reverse().join('');
    return `<div class="goals">${scores||btn('replay:0',icon('play',14)+' Watch the closing chance','goal-film')}</div>`;
  }
  function update(){
    if(!current)return;
    const {draw,t,live,paused}=current;
    draw(t);
    if(live)return;
    $('film-slider').value=Math.round(t*1000);
    $('film-play').textContent=t>=1?'Replay':paused?'Play':'Pause';
  }
  function stop(){
    cancelAnimationFrame(frame);
    current=null;
  }
  function reveal(){
    const c=current;
    if(!c?.live)return;
    stop();
    render();
    if(!document.hidden&&(c.cue!=='shot'||!c.contact))Sound.cue(c.cue);
    const focus=game.querySelector('[data-act="next"],[data-act="finish"],[data-act="teamtalk"],[data-act="pen-next"]');
    if(c.keyboard)focus?.focus({preventScroll:true});
  }
  function tick(now){
    const c=current;
    if(!c||document.hidden||c.paused)return;
    if(!c.canvas.isConnected||(!c.live&&!modal.open))return stop();
    if(c.last===null)c.last=now;
    if(now-c.last>=32){
      c.t=Math.min(1,c.t+(now-c.last)*c.speed/c.duration);
      c.last=now;
      if(c.live&&!c.contact&&c.t>=c.strike){
        c.contact=true;Sound.cue('shot');
      }
      update();
      if(c.t>=1){
        if(c.live)return reveal();
        c.paused=true;return;
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    if(!current||current.paused||document.hidden)return;
    current.last=null;
    frame=requestAnimationFrame(tick);
  }
  function start(canvas,draw,duration,live=false,cue='shot'){
    stop();
    const still=reduced()||!!(live&&s.instant);
    current={canvas,draw,duration,live,cue,paused:still,t:still?1:0,speed:1,
      last:null,keyboard:viaKeys,strike:canvas.id==='pen-pitch'?.39:.76,contact:false};
    if(live&&still)return reveal();
    if(live){
      const panel=game.querySelector('.livegrid>.stack,.pen-panel');
      if(panel)panel.inert=true;
      const strip=game.querySelector('.film-strip');
      if(strip)strip.inert=true;
      const revealButton=canvas.parentElement.querySelector('[data-act="reveal"]');
      if(current.keyboard)revealButton?.focus({preventScroll:true});
    }
    update();schedule();
  }
  function play(e){
    board=false;
    save();
    const m=s.match,canvas=$('pitch');
    if(canvas.getBoundingClientRect().top<0)canvas.scrollIntoView({block:'start'});
    const strip=game.querySelector('.film-strip');
    strip.textContent=e.min+'′ · '+route(e)+' · '+e.rival;
    game.querySelector('.stadium .commentary').innerHTML=`<small>${club(e.us?0:m.opp)} · In play</small><h3>${e.read||'The ball breaks into space…'}</h3>`;
    game.querySelector('.stadium .actions').innerHTML=btn('reveal','Show result →','primary');
    canvas.setAttribute('aria-label','A chance for '+club(e.us?0:m.opp));
    start(canvas,Pitch.create(canvas,model(m),e),2390,true,e.goal?e.us?'goal':'concede':'shot');
  }
  function penalty(k){
    save();
    const canvas=$('pen-pitch');
    if(canvas.getBoundingClientRect().top<0)canvas.scrollIntoView({block:'start'});
    const caption=game.querySelector('.pen-caption');
    caption.innerHTML=`<small>Kick ${k.round} · ${club(k.us?0:s.match.opp)}</small>${btn('reveal','Show result →','link')}`;
    start(canvas,Shootout.scene(canvas,s,s.match),1550,true,k.us===k.goal?'goal':'concede');
  }
  function open(source,index,pen=false){
    const archive=source==='memory';
    const m=archive?s.cupHistory[index]:s.match||s.summary;
    const event=archive?m?.clip:m?.events[index];
    const spot=archive&&m?.spot;
    if(!m||(!event&&!spot))return;
    if(!event)pen=true;
    const kick=pen&&spot;
    const e=event?move(event):null;
    const canSwitch=spot&&event;
    const description=kick?kick.caption:e.text;
    const heading=kick?'Penalty · Round '+kick.round:e.min+'′ · '+route(e);
    const score=kick?m.pens.join('–')+' on pens':e.ours!==undefined?e.ours+'–'+e.theirs:'';
    const line=archive?'Season '+m.season+' · '+Cup.names[m.round]:m.cup?Cup.names[m.round]:'League · Week '+(s.week+1);
    const detail=kick?(kick.us?'Rookfield kick':'Rookfield in goal'):
      (e.pairTitle?e.pairTitle+' · ':'')+(e.assist&&e.goal?'Assist by '+e.assist+' · ':'')+e.shape+' · '+F.tactics[e.tactic]+' · '+e.rival;
    modal.classList.add('film');
    dialog('Match film',`<div class="film-title"><span>${line}</span><b>Rookfield ${score} ${club(m.opp)}</b></div>
      <canvas id="film-pitch" role="img" aria-label="${description}"></canvas>
      <div class="film-controls">
        <button id="film-play" data-act="film-play">Pause</button>
        <input id="film-slider" type="range" min="0" max="1000" value="0" aria-label="Scrub replay">
        ${btn('film-speed','1×','speed')}
      </div>
      <small>${heading}</small><h3>${description}</h3>
      <p>${detail}</p>
      ${canSwitch?btn((pen?'field-memory:':'memory:')+index,pen?'Watch the match highlight':'Watch the final kick','wide'):''}
      ${archive?'':`<div class="film-nav">${btn('replay:'+(index+1),'← Earlier','',index+1>=m.events.length)}<span>${m.events.length-index} of ${m.events.length}</span>${btn('replay:'+(index-1),'Later →','',index===0)}</div>`}`);
    const canvas=$('film-pitch');
    const draw=kick?Shootout.scene(canvas,s,m,kick):Pitch.create(canvas,{...model(m),cup:archive||!!m.cup},e);
    start(canvas,draw,kick?2200:3250);
    $('film-play').focus({preventScroll:true});
  }
  function act(a,n,keyboard=false){
    viaKeys=keyboard;
    if(current?.live){
      reveal();
      return !['help','settings','sound'].includes(a);
    }
    if(a==='preview'){board=!board;render();return true}
    if(a==='replay'||a==='memory'||a==='field-memory'){
      open(a==='replay'?a:'memory',n,a==='memory');return true;
    }
    if(current&&a==='film-play'){
      if(current.t>=1)current.t=0;
      current.paused=!current.paused;
      update();schedule();return true;
    }
    if(current&&a==='film-speed'){
      current.speed=current.speed===1?.5:current.speed===.5?.25:1;
      modal.querySelector('[data-act="film-speed"]').textContent=current.speed+'×';
      return true;
    }
    if(a.startsWith('duel-')||a==='tactic'||a==='pair-call')board=true;
    return false;
  }
  document.addEventListener('input',event=>{
    if(event.target.id!=='film-slider'||!current||current.live)return;
    current.paused=true;current.t=+event.target.value/1000;
    update();schedule();
  });
  document.getElementById('dialog').addEventListener('close',()=>{
    if(!modal.open){
      if(current&&!current.live)stop();
      modal.classList.remove('film');
    }
  });
  document.addEventListener('visibilitychange',schedule);
  return {toolbar,paint,preview,play,penalty,goals,act};
})();


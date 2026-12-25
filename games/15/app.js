'use strict';
const F=Football, $=id=>document.getElementById(id);
const game=$('game'),modal=$('dialog'),saveKey='theAwayEnd.v1';
let s=F.newGame(),tab='Clubhouse',selected=-1,noticeTimer,goAfter=false,stored=false,squadForCup=false;
s=readSlot(saveKey)||s;
if(s.cup?.returnXI&&!s.match&&!s.summary)tab='Cup';
function toast(msg){$('toast').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').textContent='',2900)}
const money=n=>(n<0?'−':'')+'£'+Math.abs(n).toLocaleString('en-GB');
const club=id=>F.clubs[id][0];
const crest=(i,w=72)=>`<span class="crest" style="width:${w}px;height:${w}px">${typeof Crests!=='undefined'?Crests.svg(i):'<b style="color:#'+F.clubs[i][1]+'">'+club(i).slice(0,3)+'</b>'}</span>`;
function toolLabel(a){
  const label={sound:Sound.enabled()?'Mute sound':'Enable sound',help:'How to play',settings:'Save & settings',close:'Close','photo-prev':'Previous player','photo-next':'Next player'}[a];
  return label?' aria-label="'+label+'" title="'+label+'"':''
}
const btn=(a,t,c='',off=false)=>`<button class="${c}" data-act="${a}"${toolLabel(a)} ${off?'disabled':''}>${t}</button>`;
const face=(i,a=25)=>`<canvas class="face" data-face="${i}" data-age="${a}" aria-hidden="true"></canvas>`;
const date=(w=s.week)=>new Date(Date.UTC(2025+s.season,7,8+(6-new Date(Date.UTC(2025+s.season,7,8)).getUTCDay()+7)%7+7*w)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const league=()=>F.leagues[s.div];
function companions(){
  dialog('Around Rookfield','<p>Each game opens separately. Your club career stays here.</p><div class="companions">'+companionGames.map(([path,name,info])=>'<a href="extras/'+path+'/index.html" target="_blank" rel="noopener"><b>'+name+' ↗</b><span>'+info+'</span></a>').join('')+'</div>');
}
const views=['Clubhouse','Squad','Transfers','League','Ground','Gazette','History','Cup'];
function nav(){
  return `<header><div class="wrap bar"><div class="logo">${icon('ball',29)} THE AWAY END</div>${s.match||s.summary?'':`<nav>${views.map((t,i)=>btn('tab:'+i,t,t===tab?'active':'')).join('')}</nav>`}<div class="tools">${btn('sound',icon(Sound.enabled()?'sound':'silent',20))+btn('help',icon('help',20))+btn('settings',icon('settings',20))}</div></div></header>`;
}
function hero(){
  const flag=CupTown.flying(s);
  return `<section class="hero"><canvas id="ground" aria-label="Rookery Lane at sunset"></canvas><div class="wrap inner"><div class="brand">${crest(0,110)}<div><small>Season ${s.season} &nbsp; / &nbsp; Week ${s.week+1}</small><h1>Rookfield FC</h1><b>${league()} · Tier ${3-s.div}</b></div></div><div class="stats"><div><span>${icon('coin',17)} Budget</span><strong>${money(s.money)}</strong></div><div><span>${icon('fans',17)} Supporters</span><strong>${s.fans}</strong></div><div><span>${icon('heart',17)} Morale</span><strong>${s.morale}%</strong></div></div>${flag&&(flag.clip||flag.spot)?btn('memory:'+s.cupHistory.indexOf(flag),icon('play',13)+' S'+flag.season+' · '+club(flag.opp)+' '+Cup.score(flag),'home-film'):''}${btn('tab:4',icon('pin',16)+' Rookery Lane '+icon('right',14),'location')}</div></section>`
}
function table(d=s.div){
  return `<section class="card"><h2><span>${icon('trophy',20)} ${F.leagues[d]}</span> <small>Tier ${3-d}</small></h2><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead><tbody>${F.standings(s,d).map((t,i)=>`<tr class="${t.id===0?'mine':''}"><td>${i+1}</td><td><span class="club">${crest(t.id,24)} ${club(t.id)}</span></td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('')}</tbody></table>${tab==='League'||s.summary?'':btn('tab:3','View league →','link')}</section>`
}
function pairing(m,live=false){
  return `<div class="pair"><div>${crest(m.home,82)}<h3>${club(m.home)}</h3></div><div class="vs">${live?(m.atHome?m.us:m.them)+' – '+(m.atHome?m.them:m.us):'VS'}</div><div>${crest(m.away,82)}<h3>${club(m.away)}</h3></div></div>`
}
function home(){
  const m=F.fixture(s),e=s.story;
  return `${CupUI.teaser()}<div class="grid"><div class="stack"><section class="card fixture"><h2><span>${icon('calendar',20)} Next match</span> <small>Matchday ${s.week+1} / 14</small></h2><div class="when">Sat ${date()} · 15:00 · ${F.grounds[m.home]} ${s.rain?icon('rain',16):''}</div>${pairing(m)}<div class="actions">${btn('tab:1',icon('shirt')+' Set lineup')+btn('play','Play league '+icon('play',17),'primary')}</div></section>
  ${e?btn('note',face(e.face)+`<div><small><i class="unread"></i> Club inbox · 1 new</small><h3>${e.title}</h3>${e.who}</div><b>→</b>`,'card note'):`<section class="card"><h2>Club news</h2><p>${s.log[0].text}</p></section>`}</div>${table()}</div>`
}
function dialog(title,html){
  modal.innerHTML=`<h2 id="modal-title">${title} ${btn('close','×','close')}</h2><div class="body">${html}</div>`;
  modal.querySelectorAll('canvas[data-face]').forEach(c=>Art.face(c,+c.dataset.face,+c.dataset.age));if(!modal.open)modal.showModal();modal.scrollTop=0
}
function note(){
  const e=s.story;
  dialog(e.title,`<div class="row">${face(e.face)}<b>${e.who}</b></div><p>${e.text}</p>`+[e.a,e.b].map((o,i)=>btn('choose:'+i,`<b>${o[0]}</b><span>${o[1]}</span>`,'choice',s.money<Number(o[1].match(/−£(\d+)/)?.[1]||0)&&o[1].includes('−£'))).join(''))
}
function play(confirmed=false){
  if(!confirmed&&s.week===13&&Cup.available(s)){
    dialog('Last call for the cup',`<p>Starting the last league match ends this season’s cup run. Play the remaining ties now or give the squad a rest.</p>${btn('cup-open','Go to the County Cup','primary wide')}${btn('league-only','Finish the league without the cup','wide')}`);
    return;
  }
  if(s.story){goAfter=true;return note()}
  if(s.players.slice(0,11).some(p=>p.out))F.bestXI(s);
  if(F.kickoff(s)){Sound.cue('kickoff');tab=views[0];render();scrollTo(0,0)}
}
function tactics(){
  return `<div class="actions">${F.tactics.map((t,i)=>btn('tactic:'+i,t,i===s.tactic?'chosen':'')).join('')}</div>`
}
function paint(){
  if($('ground'))Art.landscape($('ground'),s);
  document.querySelectorAll('canvas[data-face]').forEach(c=>Art.face(c,+c.dataset.face,+c.dataset.age));
  MatchFilm.paint();
  if($('pen-pitch'))Shootout.paint(s,s.match);
}
function screen(){
  if(s.match?.pens)return Shootout.render(s,s.match);
  if(s.match)return live();
  if(s.summary)return s.summary.cup?CupUI.report():report();
  if(tab==='Cup')return CupUI.page();
  return tab===views[0]?home():section();
}
function render(){
  const focused=document.activeElement?.dataset.act;
  const navOffset=game.querySelector('nav')?.scrollLeft||0;
  Cup.calendar(s);
  if(!s.match&&!s.summary){
    if(tab==='Cup'||(tab==='Squad'&&squadForCup))Cup.enter(s);
    else Cup.leave(s);
  }
  CupTown.ensure(s);
  Bonds.ensure(s);
  Rival.ensure(s);
  if(s.match)Rival.kickoff(s,s.match);
  save();Sound.scene(s.match?.pens&&!s.match.pens.done?'pens':s.match?'match':'club');
  game.innerHTML=nav()+(!s.match&&!s.summary&&(tab===views[0]||tab==='Ground')?hero():'')+`<main class="wrap">${screen()}</main>${s.match||s.summary?'':`<footer class="wrap foot"><span>${stored?'Saved on this device':'Autosave unavailable'}</span>${btn('companions','More games in Rookfield ↗','link')}</footer>`}`;
  paint();CupUI.paint();CupStories.paint();
  const navBar=game.querySelector('nav');
  if(navBar){
    navBar.scrollLeft=navOffset;
    const active=navBar.querySelector('.active');
    if(active){
      const edge=navBar.getBoundingClientRect(),item=active.getBoundingClientRect();
      if(item.left<edge.left)navBar.scrollLeft+=item.left-edge.left-10;
      else if(item.right>edge.right)navBar.scrollLeft+=item.right-edge.right+10;
    }
  }
  if(focused)game.querySelector('[data-act="'+focused+'"]')?.focus({preventScroll:true});
}
game.addEventListener('change',event=>{
  if(event.target.id==='pennant-index'&&CupTown.select(s,Number(event.target.value))){
    render();$('pennant-index')?.focus({preventScroll:true});
  }
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-act]');if(!button)return;
  const [a,val]=button.dataset.act.split(':'),n=Number(val);
  if(MatchFilm.act(a,n,event.detail===0)||TeamPhoto.act(a,n)||Rival.prep(s,a,n,render))return;
  if(Bonds.act(s,a)||Rival.act(s,a)||CupTown.act(s,a)){
    if(a.startsWith('town-')&&!['town-older','town-newer'].includes(a))Sound.cue(a.startsWith('town-march-')?'march':'decision');
    render();
    if(a==='town-flag')toast(s.cupTown.flying?'Flag raised at Rookery Lane':'Flag lowered');
    if(a.startsWith('duel-')||a==='pair-call')showPlan();
    return;
  }
  if(Shootout.act(s,a)){
    const k=s.match.pens.kicks.at(-1);
    if(a!=='pen-next')return MatchFilm.penalty(k);
    render();return;
  }
  if(CupUI.act(a,n)||saveAction(a)||clubAction(a,val,n)||matchAction(a,n))return;
  if(a==='close'){modal.close();return}
  if(a==='tab'){squadForCup=false;tab=views[n];selected=-1;leagueIndex=null;scrollTo(0,0)}
  if(a==='sound'){Sound.toggle();toast(Sound.enabled()?'Sound on':'Sound off')}
  if(a==='league-only'){modal.close();return play(true)}
  if(a==='play')return play();
  if(a==='note'){goAfter=false;return note()}
  if(a==='choose'){if(!F.choose(s,n===0))return;modal.close();Sound.cue('decision');if(goAfter)return play(true)}
  if(a==='tactic')s.tactic=n;

  if(a==='help')return help();
  if(a==='companions')return companions();
  render();
  if(a==='tactic'&&s.match)showPlan()
});
render();
if(!stored)toast('Autosave unavailable. See Save & settings.');

function showPlan(){
  if(!s.match||!$('pitch'))return;
  if(window.innerWidth<=780&&$('pitch').getBoundingClientRect().top<0){
    $('pitch').scrollIntoView({block:'start'});
  }
}
function help(){
  const topic=s.match?.pens?'pens':s.match?'match':tab==='Squad'?'partners':s.summary?.cup||tab==='Cup'?'cup':'club';
  const sections=[
    ['club','Fourteen Saturdays','Play each league rival home and away. A win is 3 points and a draw is 1. The top two go up and bottom two go down where possible. Win the National League for the title.',
      'Read the inbox before Saturday. In Squad, select two players to swap them. Wrong positions, tired legs and low morale all cost strength. Pay wages every week. Scout in Transfers and set ticket prices in Ground.'],
    ['cup','County Cup','Select the gold strip in the Clubhouse or press 8. Four rounds open in weeks 1, 4, 8 and 12. Beat a bigger side for 25 extra supporters. Catch up before starting the last league match.',
      'Wednesday has its own XI. You can play the striker who works Saturdays. Fitness carries over. Hold the line conserves energy. First whistle helps early. Late surge helps in the final three highlights.',
      'Choose a corner in the 29th minute. The percentages show a direct goal and a break the other way. A trusted outfield pair can work a short corner. The same opponent remembers your routine next time.'],
    ['match','Reading the match','Rookfield attack right in amber. There are eight highlights, a half-time talk and up to three substitutions. Quick finish keeps your call, takes the suggested corner unless you chose one, and rallies the team if the talk is still pending.',
      'Select an opponent in League to study the last five meetings and choose an opening call. At half-time watch the opposition dugout. Their change can catch your first-half plan out.',
      'A call previews the passing route on the pitch. The first row shows your change in strength against the likely defence, the second against its alternative. Go direct over a high press, wide against a low block and short to escape a wing trap. Repeating a pattern makes it easier to read.',
      'Switching formation mid-match rearranges players on the pitch. Attack increases scoring at both ends. Defend protects a lead and saves energy. Use Replay or select any match log entry to watch again.'],
    ['partners','Partners and promises','Choose two players in Squad or Cup. Play 45 minutes together to earn 1 trust in the league or 2 in the cup. A mentor gives the younger partner extra experience after 45 minutes together.',
      'A promise applies to the next match in either competition. Start both players and keep them on until half-time. Breaking your word costs strength, trust and morale. A player ruled out at kick-off is excused.',
      'At 4 trust you can spend 6 fitness each on one special move per match. Call it for the next highlight. A defensive pair can cover the line. An attacking pair can make the final pass and shot.'],
    ['pens','Penalty shootouts','Level after 90 minutes in the cup? Take five penalties each unless one team cannot catch up. Sudden death gives both teams a kick before checking the score.',
      'When you shoot, the bars predict the keeper’s position. When you defend, they predict the shot. Pick a side as you face the net. The middle is harder to miss but easier to save. Keepers notice repeat shots.'],
    ['town','The town remembers','Choose one celebration before the next tie or season’s end. A scarf march brings extra supporters every cup night from then on. Look in the Gazette after a cup tie for a special edition.',
      'History keeps a pennant and match film for each tie. Fly one of the flags over Rookery Lane. If the hero of a win is playing, the team gets +2 strength for the first two highlights of each home league game.'],
    ['keys','Keys and saving','Use 1–8 for club pages and P to start a match. During play, 1–3 choose the route or corner. R replays the latest chance. Space advances when no control has focus, or skips the current animation. In a shootout use ←, ↓ or → to choose left, centre or right.',
      'Use Tab and Enter to choose an action, ? for help and Escape to close a window. Settings lets you skip animations, save a checkpoint, restore a career or undo a reset. Keep the folder in place so the browser can find its local save.']
  ];
  const order=[...sections.filter(x=>x[0]===topic),...sections.filter(x=>x[0]!==topic)];
  dialog('The manager’s handbook',`<div class="handbook">${order.map(([id,label,...lines])=>
    `<details ${id===topic?'open':''}><summary>${label}</summary>${lines.map(t=>'<p>'+t+'</p>').join('')}</details>`).join('')}</div>`);
}
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(modal.open){
    if(modal.querySelector('#team-frame')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();TeamPhoto.move(e.key==='ArrowRight'?1:-1);
    }
    if(/^[123]$/.test(e.key)&&modal.querySelector('#scout-board')){
      e.preventDefault();modal.querySelectorAll('.scout-pick button')[+e.key-1]?.click();
    }
    return;
  }
  if(e.target.closest('select,input,textarea'))return;
  const key=e.key.toLowerCase(),blank=e.key===' '&&!e.target.closest('button,a,input,summary');
  let action;
  if(e.key==='?')action='help';
  else if(e.key===' '&&s.match&&game.querySelector('[data-act="reveal"]'))action='reveal';
  else if(s.match?.pens)action=({ArrowLeft:'pen-left',ArrowDown:'pen-centre',ArrowRight:'pen-right',' ':s.match.pens.done?'finish':'pen-next'})[e.key];
  else if(key==='r'&&(s.match||s.summary))action=s.summary?.cup?'memory:0':'replay:0';
  else if(s.match&&/^[123]$/.test(e.key))action=Corners.due(s.match)?'routine:'+(+e.key-1):['duel-short','duel-wide','duel-direct'][+e.key-1];
  else if(!s.match&&!s.summary&&/^[1-8]$/.test(e.key))action='tab:'+(+e.key-1);
  else if(!s.match&&!s.summary&&key==='p'){
    if(tab==='Cup'){
      if(!Cup.available(s))return toast(s.cup.phase==='alive'?'Next tie opens in week '+(1+Cup.opens[s.cup.round]):'This cup run is over. Press 1 for the league.');
      action='cup-play';
    }else if(tab==='Squad'&&squadForCup)action='cup-open';
    else{e.preventDefault();return play()}
  }
  else if(blank&&s.match)action=s.match.step===8?'finish':s.match.step===4&&s.match.talk===null?'teamtalk':'next';
  else if(blank&&s.summary)action='advance';
  const el=action&&game.querySelector('[data-act="'+action+'"]');
  if(el&&!el.disabled){e.preventDefault();el.click()}
  else if(key==='r'&&s.summary?.events?.length&&!s.summary.final){
    e.preventDefault();MatchFilm.act('replay',0,true);
  }
});


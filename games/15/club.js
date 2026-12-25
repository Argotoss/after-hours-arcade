'use strict';
let leagueIndex=null;
const ordinal=n=>n+(['th','st','nd','rd'][n]||'th');
const signed=n=>n>0?'+'+n:String(n);
const roleLabel=role=>`<strong class="role r${role}">${role==='G'?'GK':role+'F'}</strong>`;
const cashLabel=()=>`<span class="funds">${icon('coin')} ${money(s.money)} budget</span>`;
const title=(name,caption='')=>`<div class="titlebar"><div><small>Season ${s.season} · Week ${s.week+1}</small><h2>${name}</h2></div>${caption||cashLabel()}</div>`;
const heading=(name,caption)=>`<h2>${name}<small>${caption}</small></h2>`;
function section(){
  switch(tab){
    case 'Squad':return squad();
    case 'Transfers':return transfers();
    case 'League':return competition();
    case 'Ground':return groundPage();
    case 'Gazette':return Press.render(s);
    case 'History':return historyPage();
  }
}
function playerLine(p,i,sub=false){
  const pos=F.positions(s.shape)[i],off=Boolean(p.out)||(sub&&i>=11&&s.match.played.includes(p.id));
  const fatigue=Math.round(p.fit);
  const marker=pos&&p.role!==pos?`<span class="wrong" title="Playing out of position">→ ${pos}</span>`:'';
  return btn((sub?'subpick':'player')+':'+i,`<span class="number">${i<11?i+1:'–'}</span>${face(p.face,p.age)}${roleLabel(p.role)}
    <span class="name">${p.name} ${marker}</span><span class="rating">${p.rating}</span>
    <span class="fitness" style="--level:${fatigue}%;--colour:${fatigue>75?'var(--green)':fatigue>52?'var(--gold)':'var(--red)'}">${off?p.out?'Out':'Off':fatigue+'%'}</span>`,'lineup '+(i===selected?'selected':''),off);
}
function teamBoard(){
  let idx=0;
  const rows=[1,...s.shape.split('-').map(Number)].map(count=>{
    let row='';
    for(let j=0;j<count;j++){
      const i=idx++,p=s.players[i];
      row+=btn('player:'+i,`<span class="jersey ${p.role==='G'?'keeper':''}">${i+1}</span><span class="surname">${p.name.split(' ').pop()}</span>`,'pawn '+(i===selected?'selected':''));
    }
    return `<div>${row}</div>`;
  });
  return `<div class="chalk"><div class="markings"></div>${rows.reverse().join('')}</div>`
}
function squad(){
  const p=s.players[selected];
  const next=squadForCup?Cup.fixture(s):F.fixture(s);
  return title(squadForCup?'Cup squad':'Squad & tactics',squadForCup?btn('cup-open','Back to cup →','primary'):btn('play','Play league '+icon('play'),'primary'))+
  `<div class="grid squad"><div class="stack"><section class="card">
  ${heading('Team sheet',F.strength(s)+' strength')}
  <div class="body">
  <div class="switch">${F.shapes.map((x,i)=>btn('shape:'+i,x,x===s.shape?'chosen':'')).join('')}</div>
  ${squadForCup?CupUI.lineup():''}
  ${teamBoard()}<h3>Match plan</h3>${tactics()}
  <p>${planDescription()}</p>
  ${next?Rival.scout(s,next.opp):''}
  ${btn('auto',icon('wand')+' Pick best XI','wide')}</div></section>
  ${Bonds.render(s)}
  <div class="card guide"><b>Change the starting XI</b><p>Select two players to swap them. An orange arrow marks a position mismatch, which reduces strength. Playing develops younger players fastest.</p></div></div>
  <section class="card teamlist">${heading('Starting XI','Rating · Fitness')}
  ${p?`<div class="selection">${face(p.face,p.age)}<div><b>${p.name}, ${p.age}</b><span>${F.roles[p.role]} · Potential ${p.potential}<br>${p.apps} games · ${p.goals} goals</span></div>${btn('cancel','Cancel','link')}</div>`:''}
  ${s.players.map((p,i)=>(i===11?heading('Bench',s.players.length-11+' players'):'')+playerLine(p,i)).join('')}</section></div>`
}
function planDescription(){
  return ['Sit deep to protect a lead. Fewer goals at both ends and less fatigue.','A steady tempo. Keep the ball and take chances as they come.','Get bodies forward. More chances go in for both sides and players tire faster.'][s.tactic]+' '+({'4-4-2':'Two banks of four keep the shape simple.','4-3-3':'Three forwards make the game more open.','3-5-2':'An extra midfielder wins you more of the ball.','5-3-2':'Five at the back reduce the scoring rate.'})[s.shape]
}
function transfers(){
  const m=s.market;
  return title('Transfers')+`<div class="grid"><div class="stack">
  <section class="card">${heading('Scout network',s.scouted?'Report received':'£150 per trip')}
    <div class="body"><p>${s.scouted?'Your new report is in. Send another scout next week.':'Choose a position to find a stronger prospect. One trip per week.'}</p>
    <div class="switch">${Object.keys(F.roles).map(k=>btn('scout:'+k,F.roles[k], '',s.scouted||s.money<150)).join('')}</div></div></section>
  <section class="card">${heading('Local prospects','New list in '+(Math.min(3-s.week%3,14-s.week))+' wk')}
  ${m.map(p=>`<div class="candidate">${face(p.face,p.age)}<div><h3>${p.name} · ${p.age}</h3>
    <b>${F.roles[p.role]} · ${p.rating} → ${p.potential}</b><span>£${p.wage} / week</span></div>
    ${btn('buy:'+p.id,'Sign · '+money(p.fee),'',s.money<p.fee||s.players.length>=23)}</div>`).join('')||'<p>No more players on this list. Scout a position or wait for the next window.</p>'}
  </section><div class="card guide">Ratings show current ability → potential. New signings start on the bench. Choose them in Squad or use Pick best XI.</div></div>
  <section class="card">${heading('Your squad',s.players.length+'/23 · '+money(F.wages(s))+' weekly')}
    ${s.players.map(p=>`<div class="sell">${roleLabel(p.role)}<div><b>${p.name}</b> <span>${p.rating} · £${p.wage}/wk</span></div>${btn('sell:'+p.id,'Sell '+money(Math.round(F.value(p)*.65)),'link',!F.canSell(s,p))}</div>`).join('')}
    <div class="guide">Keep at least 14 players with cover in every position. Players who are unavailable, waiting for shift cover or promised a start cannot leave.</div></section></div>`
}
function archivedSeason(year){
  const h=s.history.find(x=>x.season===year);
  if(!h)return;
  dialog('Season '+year,'<small>'+F.leagues[h.div]+' · Final table</small><p>'+h.title+'</p>'+
    h.table.map((row,i)=>'<div class="split"><span class="club">'+(i+1)+' '+crest(row.id,23)+' '+club(row.id)+'</span><b>'+row.pts+' pts</b></div>').join('')+
    (h.goals?'<p>League top scorer · '+h.best+' ('+h.goals+')</p>':'')+
    (h.cup?`<hr><small>County Cup · ${h.cup.result}</small><p>${h.cup.wins} wins · ${h.cup.upsets} upsets · ${money(h.cup.prize)} earned${h.cup.champion===undefined?'':' · Winners '+club(h.cup.champion)}</p>`:'')+
    s.cupHistory.map((t,i)=>t.season===year&&(t.clip||t.spot)?btn('memory:'+i,Cup.names[t.round]+' · '+Cup.score(t)+' '+club(t.opp)+' '+icon('play',13),'wide'):'').reverse().join(''));
}
function competition(){
  const d=leagueIndex??s.div;
  return title('League & fixtures',btn('tab:0','Back to club'))+`<div class="grid competition"><div class="stack"><div class="switch">${F.leagues.map((t,i)=>btn('division:'+i,t,i===d?'chosen':'')).join('')}</div>
  ${table(d)}<div class="card guide"><b>Season rules</b><p>${d===2?'First place wins the national title.':'Top two win promotion.'} ${d>0?'The bottom two go down.':'This is the bottom tier.'} Three points for a win and one for a draw. Goal difference, then goals scored, break ties.</p></div></div>
  <section class="card calendar">${heading('Rookfield fixtures',league())}<div class="fixture-help">Select a league opponent to scout them and set your opening move.</div>${Array.from({length:14},(_,w)=>{
    const g=F.fixture(s,w),r=s.results[w]?.find(r=>!r.home||!r.away);
    return CupUI.calendar(w)+`<button data-act="notebook:${g.opp}" class="fixtureline ${w===s.week?'current':''}" title="Scout ${club(g.opp)}"><span>${date(w).slice(0,-5)}</span><strong>${g.atHome?'H':'A'}</strong>${crest(g.opp,24)}<b>${club(g.opp)}</b><em>${r?(g.atHome?r.x:r.y)+' – '+(g.atHome?r.y:r.x):w===s.week?'Next':'15:00'}</em>${icon('right',13)}</button>`
  }).join('')}</section></div>`
}
function groundPage(){
  return title('Ground & finances')+`<div class="grid"><section class="card">${heading('Rookery Lane',F.capacity(s)+' capacity')}
    ${F.upgrades.map(([name,detail],i)=>`<div class="upgrade"><div class="row"><b>${icon(['stand','ball','rain','home'][i])} ${name}</b><small>Level ${s.ground[i]} / 3</small></div><p>${detail}</p>${btn('build:'+i,s.ground[i]===3?'Fully built':'Upgrade · '+money(F.price(s,i)),'',s.ground[i]===3||s.money<F.price(s,i))}</div>`).join('')}
  </section><div class="stack"><section class="card">${heading('Ticket office','Home games')}
    <div class="body"><div class="switch">${[4,5,6,7,8].map(n=>btn('ticket:'+n,'£'+n,n===s.ticket?'chosen':'')).join('')}</div>
    <p>Lower prices draw a crowd and grow support. Expensive tickets can help with wages but put off regulars.</p>
    <div class="split"><span>Weekly wage bill</span><b>${money(F.wages(s))}</b></div><div class="split"><span>Sell-out income</span><b>${money(s.ticket*F.capacity(s)+s.ground[3]*100)}</b></div></div></section>
  <section class="card">${heading('Cashbook',money(s.money))}<div class="body">${s.ledger.slice(0,12).map(l=>`<div class="split"><span>W${l.week} · ${l.why}</span><b class="${l.amount>0?'good':'bad'}">${money(l.amount)}</b></div>`).join('')||'<p>Opening club fund · £3,200. Gate receipts, wages and transfers appear here.</p>'}</div></section></div></div>`
}
function historyPage(){
  const c=s.career;
  return title('Club history',crest(0,54))+`<div class="grid"><div class="stack"><section class="card">${heading('The record book',c.w+c.l+c.d+' league games')}<div class="body">
  <div class="split"><span>Wins · draws · losses</span><b>${c.w} · ${c.d} · ${c.l}</b></div>
  <div class="split"><span>Goals scored · conceded</span><b>${c.gf} · ${c.ga}</b></div>
  <div class="split"><span>Highest home gate</span><b>${c.crowd}</b></div>
  <div class="split"><span>League titles</span><b>${c.champions}</b></div>
  <div class="split"><span>County Cups</span><b>${s.cupHistory.filter(t=>t.champions).length}</b></div>
  <div class="split"><span>Cup wins · giant killings</span><b>${s.cupHistory.filter(t=>t.win).length} · ${s.cupHistory.filter(t=>t.upset).length}</b></div></div></section>
  ${CupTown.cabinet(s)}
  ${Bonds.archive(s)}
  <section class="card">${heading('Seasons','Since 2026')}${s.history.map(h=>`<div class="entry"><small>Year ${h.season} · ${F.leagues[h.div]}</small><h3>${ordinal(h.place)} · ${h.table[h.place-1].pts} pts</h3><span>${h.title}${h.cup?' · Cup · '+h.cup.result:''}</span>${btn('archive:'+h.season,'Final standings →','link')}</div>`).join('')||'<p>Your first season is underway. Results are archived after matchday 14.</p>'}</section>
  <section class="card">${heading('In the away end','Pip · Age '+(s.season+7))}<div class="body row">${face(73,s.season+7)}<div>${s.season<=4?'Two milk crates, a scarf and the best view on the street.':s.season<=8?'Pip has a scrapbook of every ground the Rooks have visited.':s.season<=10?'Now tall enough to reach the bolt on the turnstile.':'The child on the milk crates now has a coaching badge.'}<p>${s.fanPath} supporter projects funded</p></div></div></section></div>
  <section class="card">${heading('Club diary','Newest first')}${s.log.map(l=>`<div class="entry"><small>S${l.season} · W${l.week}</small><h3>${l.title}</h3><span>${l.text}</span></div>`).join('')}</section></div>`
}
function clubAction(a,val,n){
  switch(a){
    case 'archive':archivedSeason(n);return true;
    case 'player':
      if(s.players[n].out)return true;
      if(selected<0)selected=n;
      else{F.swap(s,selected,n);selected=-1}
      break;
    case 'cancel':selected=-1;break;
    case 'division':leagueIndex=n;break;
    case 'shape':s.shape=F.shapes[n];selected=-1;F.bestXI(s);break;
    case 'auto':F.bestXI(s);selected=-1;toast('Best available XI selected');break;
    case 'ticket':s.ticket=n;toast('Tickets set to £'+n);break;
    case 'scout':if(F.scout(s,val)){Sound.cue('sign');toast('Scout found '+s.market[0].name)}break;
    case 'buy':case 'sell':{
      const buy=a==='buy',p=(buy?s.market:s.players).find(p=>p.id===n);
      const leaving=buy?null:Bonds.departure(s,p);
      const flag=buy?null:CupTown.flying(s);
      const warning=(leaving?'<p class="bad">This breaks a trusted pair with '+leaving.name+'. The squad loses '+leaving.cost+' morale.</p>':'')+
        (flag?.heroId===p.id&&flag.win?'<p>Their flag will stay up. The opening strength bonus at home ends.</p>':'');
      dialog(buy?'Sign '+p.name+'?':'Sell '+p.name+'?',`<div class="row">${face(p.face,p.age)}<b>${F.roles[p.role]} · Age ${p.age}<br>Rating ${p.rating} / ${p.potential} potential</b></div><p>${buy?'Pay '+money(p.fee)+' now, plus '+money(p.wage)+' per week. He’ll join the bench.':'Receive '+money(Math.round(F.value(p)*.65))+'. This player leaves immediately. Your XI will be reselected.'}</p>${warning}${btn(a+'ok:'+n,buy?'Confirm signing':'Confirm sale','primary wide')}`);
      return true;
    }
    case 'buyok':case 'sellok':
      if(F.transfer(s,n,a==='buyok')){Sound.cue('sign');toast(a==='buyok'?'Signed to the bench':'Player sold')}
      modal.close();break;
    case 'build':if(F.build(s,n)){Sound.cue('build');toast(F.upgrades[n][0]+' upgraded');scrollTo(0,0)}break;
    default:return false;
  }
  render();return true;
}

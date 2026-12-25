'use strict';
// Give yellow opponents their contrasting change shirt under the lights.
const oppColour=id=>[5,9,16].includes(id)?'#9ed7f3':'#'+F.clubs[id][1];
function live(){
  const m=s.match,ht=m.step===4&&m.talk===null,ft=m.step===8,e=m.events[0],corner=Corners.due(m);
  const color=oppColour(m.opp);
  return `<div class="matchbar"><span>${m.cup?'County Cup · '+Cup.names[m.round]:league()+' · Matchday '+(s.week+1)}</span><span>${F.grounds[m.home]} · ${m.crowd} fans · ${s.rain?'Rain':'Dry'}</span></div>
  <div class="livegrid"><div class="card stadium"><div class="scoreboard">
  <div>${crest(m.home,46)} <b>${club(m.home)}</b></div>
  <div class="score"><small>${ft?'Full time':ht?'Half time':!m.step?'Kick-off':m.minute+'′'}</small><strong>${m.atHome?m.us:m.them} – ${m.atHome?m.them:m.us}</strong></div>
  <div><b>${club(m.away)}</b> ${crest(m.away,46)}</div></div>
  <canvas id="pitch" role="img" aria-label="Match highlight. Rookfield in amber attack to the right."></canvas>
  ${MatchFilm.toolbar(m)}
  <div class="commentary" role="status">${corner?`<small>29′ · Our corner · ${Corners.picked(s,m).name}</small><h3>${Corners.hint(s,m)}</h3>`:e?`<small style="color:${e.us?'var(--gold)':color}">${e.min}′ · ${e.goal?'GOAL! ':''}${club(e.us?0:m.opp)}</small><h3>${e.text}</h3>`:'<small>Kick-off · Rookfield in amber</small><h3>Eleven shirts, one small patch of grass.</h3>'}</div>
  <div class="actions">${ft?btn('finish',m.cup&&m.us===m.them?'Penalty shootout →':'Match report →','primary'):ht?btn('teamtalk','Half-time talk →','primary'):btn('skip','Quick finish')+btn('next',(corner?'Take corner ':'Next highlight ')+icon('play',16),'primary')}</div>
  </div><div class="stack">
  ${ht?`<section class="card teamtalk" id="talk">${heading('Half-time talk','45′')}<div class="body">${[['Rest up','XI +12 fitness'],['Rally together','+2 morale · +'+(m.us<=m.them?6:2)+' strength'],['All in','+9 strength · XI −8 fitness']].map(([t,d],i)=>btn('talk:'+i,'<b>'+t+'</b><span>'+d+'</span>','choice')).join('')}</div></section>`:''}
  ${ft?'':`<section class="card dugout">${heading('Touchline',s.shape)}
  ${corner?Corners.render(s,m):Rival.render(s,m)}
  ${tactics()}<p>${planDescription()}</p>
  <div class="live-shapes" role="group" aria-label="Switch formation with the players on the pitch">${F.shapes.map((shape,i)=>btn('reshape:'+i,shape,shape===s.shape?'chosen':'')).join('')}</div>
  ${CupTown.boost(s,m)?`<div class="linkup">${icon('trophy',16)} ${CupTown.flying(s).hero} · Flag at the Lane · +2 strength</div>`:''}
  <div class="linkup">${icon('fans',16)} ${Bonds.line(s,m)}</div>
  ${Bonds.button(s,m)}
  ${btn('subs',icon('shirt')+' Substitutions · '+(3-m.subs.length)+' left','wide',m.subs.length>=3)}</section>`}
  <section class="card events">${heading('Match log',(m.atHome?m.shots[0]:m.shots[1])+' – '+(m.atHome?m.shots[1]:m.shots[0])+' shots')}
    <div>${m.events.map((x,i)=>btn('replay:'+i,`<b style="color:${x.us?'var(--gold)':color}">${x.min}′</b><span>${x.goal?icon('ball',15):''} ${x.text}</span>${icon('play',12)}`,'event '+(x.goal?'goal':''))).join('')||'<p>Choose a passing route. Quick finish uses your current call and a rally at half-time.</p>'}</div></section>
  </div></div>`
}
function report(){
  const r=s.summary,f=r.final,stats=s.table[0];
  const left=`<section class="card match"><h2>${f?f.title:r.outcome} <small>${league()} · ${f?'Season '+f.season:'Full time'}</small></h2>
  ${f?`<div class="medal">${icon('trophy',68)}<div class="display">${ordinal(f.place)}</div><b>${stats.pts} points · ${stats.w} wins · ${stats.d} draws · ${stats.l} losses</b></div>`:pairing(r,true)}
  <div class="reportbody">${f?`<p>${f.up?'Next stop, the '+F.leagues[f.div+1]+'.':f.down?'Back to the '+F.leagues[f.div-1]+'. The faithful will follow.':f.place===1?'From muddy boots to the top of the country.':'The turnstiles close for another year.'}</p>
  ${f.cup?`<div class="split">County Cup<b>${f.cup.result}</b></div>`:''}
  <div class="split">League prize<b class="good">+${money(f.prize)}</b></div><div class="split">Top scorer<b>${f.goals?f.best+' · '+f.goals:'No goals'}</b></div>`:`
    ${r.partnership?'<p class="cup-linkup">'+r.partnership+'</p>':''}
    ${MatchFilm.goals(r)}
    <div class="split">${r.atHome?'Gate & concessions':'Away grant'}<b class="good">+${money(r.income)}</b></div>
    <div class="split">Wages<b class="bad">−${money(F.wages(s))}</b></div>
    <div class="split">New balance<b>${money(s.money)} · ${signed(r.fans)} fans</b></div>
    ${r.growth.length?'<p>+1 rating · '+r.growth.join(', ')+'</p>':''}`}</div>
  ${btn('advance',f?'Start season '+(s.season+1)+' →':s.week===13?'Season review →':'Next week →','primary')}</section>`;
  return `<div class="grid report">${left}${table()}</div>`
}
function subs(){
  const m=s.match;
  const prompt=selected===-1?'Choose a player to bring off':'Replace '+s.players[selected].name;
  dialog(prompt,`<div class="sublist"><div class="linkup">${Bonds.line(s,m)}</div><p>${selected<0?'Select a starter, then a substitute.':'Select a substitute from the bench.'} ${3-m.subs.length} changes left.</p>
    ${s.players.map((p,i)=>(selected<0?i<11:i>=11)?playerLine(p,i,true):'').join('')}
    ${selected>=0?btn('subs','Back to starters','wide'):''}</div>`);
  modal.scrollTop=0
}
function matchAction(a,n){
  switch(a){
    case 'routine':
      if(Corners.due(s.match)&&Corners.routines[n]){
        s.match.cornerChoice=n;MatchFilm.preview(true);
      }
      break;
    case 'reshape':
      if(F.reshape(s,F.shapes[n])){
        MatchFilm.preview(true);
        toast(s.shape+' · '+F.strength(s)+' strength · Same XI');
      }
      break;
    case 'subs':selected=-1;subs();return true;
    case 'subpick':case 'break-promise':
      if(selected<0){selected=n;subs();return true}
      if(a==='subpick'&&s.match.step<4&&s.bonds.plan==='promise'&&s.bonds.live?.started&&
         s.bonds.live.on&&!s.bonds.live.excused&&s.bonds.pair.includes(s.players[selected].id)){
        const pair=s.players.filter(p=>s.bonds.pair.includes(p.id));
        dialog('Break the promise?',`<div class="row">${face(s.players[selected].face)}<b>“You gave us until half-time.”</b></div>
          <p>Taking ${s.players[selected].name} off now breaks the promise to ${pair.map(p=>p.name.split(' ').pop()).join(' and ')}. The team loses 4 strength and 3 morale. The pair lose 2 trust.</p>
          ${btn('subs','Choose someone else','wide primary')}${btn('break-promise:'+n,'Bring on '+s.players[n].name+' anyway','wide danger')}`);
        return true;
      }
      if(F.substitute(s,selected,n)){MatchFilm.preview(true);toast(s.players[selected].name+' comes on');modal.close();selected=-1}
      break;
    case 'teamtalk':$('talk').scrollIntoView({block:'center'});$('talk').querySelector('button').focus();return true;
    case 'next':{
      const e=F.highlight(s);
      if(!e)return true;
      MatchFilm.play(e);return true;
    }
    case 'talk':F.talk(s,n);MatchFilm.preview(true);Sound.cue('whistle');scrollTo(0,0);break;
    case 'skip':
      MatchFilm.preview(false);
      while(s.match.step<8){
        if(s.match.step===4&&s.match.talk===null)F.talk(s,1);
        if(!F.highlight(s))break;
      }
      Sound.cue('whistle');break;
    case 'finish':
      F.settle(s);Sound.cue(s.summary.us>s.summary.them?'win':s.summary.us<s.summary.them?'loss':'whistle');scrollTo(0,0);break;
    case 'advance':
      F.advance(s);tab=views[0];selected=-1;
      if(s.summary?.final?.up||s.summary?.final?.place===1)Sound.cue('promotion');
      scrollTo(0,0);break;
    default:return false;
  }
  render();
  if(a==='reshape'||a==='routine')showPlan();
  return true;
}

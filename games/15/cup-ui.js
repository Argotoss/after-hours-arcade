'use strict';
const CupUI=(()=>{
  let viewing=null;
  const plans=[
    ['Hold the line','Keep it tight. Fewer goals at both ends and less fatigue.'],
    ['First whistle','+7 strength for the first three highlights. Starters lose 5 fitness.'],
    ['Late surge','+9 strength for the final three highlights. Give up 3 strength early.']
  ];
  function options(tie){
    return {round:tie?.round??s.cup.round,opp:tie?.opp??Cup.fixture(s)?.opp??1,season:s.season,upset:!!tie?.upset,
      stage:!tie?'draw':tie.champions?'champions':tie.win?'win':'loss'};
  }
  function teaser(){
    const fx=Cup.fixture(s),c=s.cup;
    const line=fx?Cup.names[c.round]+' · '+club(fx.opp):
      c.phase==='champions'?'Rookfield lift the trophy':c.champion!==undefined?club(c.champion)+' lift the trophy':
      Cup.names[c.rounds.length-1]+' · Week '+(Cup.opens[c.rounds.length-1]+1);
    const action=fx?(Cup.available(s)?'Play cup tie':'Opens week '+(Cup.opens[c.round]+1)):'View results';
    return btn('cup-open',icon('trophy',25)+`<b>County Cup</b><span>${line}</span><strong>${action} ${icon('right',15)}</strong>`,'cup-tease')
  }
  function banner(tie,report=false){
    return `<section class="cup-night"><canvas id="cup-night" aria-hidden="true"></canvas>
      <div><small>Season ${s.season} · ${Cup.names[tie?.round??s.cup.round]}</small><h1>${tie?tie.title:'County Cup'}</h1>
      <p>${tie?'Rookfield '+Cup.score(tie)+' '+club(tie.opp):'Sixteen clubs. Four nights. One silver cup.'}</p>
      ${report?btn('cup-mark','Pennant rail ↓','cup-jump'):Cup.available(s)?btn('cup-board','Game plan ↓','cup-jump'):''}</div></section>`
  }
  function bracket(){
    const c=s.cup,r=viewing!==null&&c.rounds[viewing]?viewing:c.rounds.length-1;
    const upset=Cup.surprise(s,r);
    const report=upset?`<p class="cup-wire"><b>Giant killing</b> ${club(upset.winner)} knock out ${club(upset.loser)}${upset.pens?' on penalties':''}, a side ${upset.gap===1?'one division':'two divisions'} above them.</p>`:
      c.rounds[r][0]?.winner===undefined?`<p class="cup-wire">${Cup.names[r]} · ${s.week<Cup.opens[r]?'Opens in week '+(Cup.opens[r]+1):'Waiting for kick-off'}</p>`:'';
    return `<section class="card knockout">${heading('The draw',c.champion===undefined?'Knockout':club(c.champion)+' won')}
      <div class="switch">${['Last 16','Quarters','Semis','Final'].map((n,i)=>btn('cup-round:'+i,n,i===r?'chosen':'',!c.rounds[i])).join('')}</div>
      ${c.rounds[r].map(g=>`<div class="cup-game ${g.home===0||g.away===0?'local':''}">
      <span class="${g.winner===g.home?'winner':''}">${club(g.home)} ${crest(g.home,23)}</span><b>${g.x===undefined?'v':g.x+'–'+g.y}</b>
      <span class="${g.winner===g.away?'winner':''}">${crest(g.away,23)} ${club(g.away)}</span>${g.pens?'<small>'+g.pens.join('–')+' on penalties</small>':''}</div>`).join('')}${report}</section>`
  }
  function calendar(week){
    const c=s.cup;
    const played=c.ties.filter(t=>t.week===week+1);
    let rows=played.map(t=>{
      const i=s.cupHistory.findIndex(item=>item.season===t.season&&item.round===t.round);
      const label=`<span>${icon('trophy',15)} ${Cup.names[t.round]}</span><b>${club(t.opp)}</b><strong>${Cup.score(t)}</strong>`;
      return i>=0&&(t.clip||t.spot)?btn('memory:'+i,label,'cup-row'):`<div class="cup-row">${label}</div>`;
    }).join('');
    const fx=Cup.fixture(s);
    if(fx&&week===Math.max(s.week,Cup.opens[c.round])){
      rows+=btn('cup-open',`<span>${icon('trophy',15)} ${Cup.names[c.round]}</span><b>${club(fx.opp)}</b><strong>${Cup.available(s)?'Play →':'Draw →'}</strong>`,'cup-row');
    }
    return rows;
  }
  function lineup(){
    const worker=s.players.find(p=>p.id===(s.saturdayShift??(s.story?.key==='shift'?s.story.player:null)));
    return `<div class="cup-sheet">
      <div><strong>Wednesday XI</strong><span>Saturday’s team sheet is saved separately.</span></div>
      ${btn('cup-copy','Copy league XI','link')}
      ${worker?`<p>${worker.name} can play tonight. The bakery shift only affects Saturday.</p>`:''}
    </div>`;
  }
  function fitness(){
    const xi=s.players.slice(0,11);
    const average=Math.round(xi.reduce((n,p)=>n+p.fit,0)/11);
    const low=xi.filter(p=>p.fit<80);
    return `<div class="split"><span>Saturday’s XI</span><b>${average}% fit</b></div>
    ${low.length?`<p class="cup-legs">Below 80% · ${low.map(p=>p.name).join(', ')}</p>`:''}`;
  }
  function page(){
    const c=s.cup,fx=Cup.fixture(s),ready=Cup.available(s),last=c.ties.at(-1);
    const top=`<section class="card cup-tie">${heading(fx?Cup.names[c.round]:c.phase==='champions'?'Cup winners':'Our cup run',fx?(fx.atHome?'Home':'Away'):'Season '+c.season)}
      ${fx?`<div class="when">${F.grounds[fx.home]} · Wednesday · 19:45</div>${pairing(fx)}
      <div class="actions">${btn('cup-squad',icon('shirt')+' Squad')+btn('cup-play',ready?'Kick off '+icon('play',16):'Week '+(1+Cup.opens[c.round]),'primary',!ready)}</div>
      <div class="cup-brief"><div class="split"><span>Cup XI · ${s.shape}</span><b>${F.strength(s)} vs ${s.ratings[fx.opp]}</b></div>
      <p>${Cup.level(s,fx.opp)>s.div?F.leagues[Cup.level(s,fx.opp)]+' opponents. An upset brings 25 extra supporters. ':''}Win ${money(Cup.purse[c.round])} plus a share of the gate. Saturday’s squad carries the fatigue.</p>
      <small>Cup game plan</small>
      <div class="switch">${plans.map(([p],i)=>btn('cup-plan:'+i,p,i===c.plan?'chosen':'')).join('')}</div>
      <p>${plans[c.plan][1]}</p>
      ${Rival.scout(s,fx.opp)}${Rival.manager(s,fx.opp)}${lineup()}</div>`:`<div class="body"><h3>${last.title}</h3><p>${club(0)} ${Cup.score(last)} ${club(last.opp)}</p>${btn('tab:0','Return to the league','primary')}</div>`}</section>`;
    return `<div class="cup-header">${btn('tab:0','← Clubhouse','link')} ${cashLabel()}</div>${banner(fx?null:last)}
      <div class="grid cup-grid"><div class="stack">${top}
      ${fx?Bonds.render(s):''}</div><div class="stack">${bracket()}${CupTown.render(s)}
      <section class="card guide"><b>Under the floodlights</b><p>Rounds open in weeks 1, 4, 8 and 12. Play before the last league match. A level score goes straight to penalties. A cup tie leaves the league table and Saturday’s inbox untouched.</p></section></div></div>`
  }
  function report(){
    const m=s.summary,t=m.tie;
    const pin=CupArt.medal(options(t));
    const march=s.cupTown.stitches[t.season+'-'+t.round]?.extra||0;
    return banner(t,true)+`<div class="grid cup-grid"><div class="stack"><section class="card cup-tie">
      ${heading(Cup.names[t.round],t.win?'Victory':'Out of the cup')}
      <div class="body"><div class="cup-rosette"><div>${pin}</div><section>
      <h3>${t.upset?'An upset for the ages':t.champions?'Lift it high':t.win?'The run goes on':'Heads up, Rooks'}</h3>
      <p>${t.hero?t.hero+' takes the applause. ':''}${t.win&&!t.champions?'Next up, '+club(Cup.fixture(s).opp)+'.':'The last bus waits for the team.'}</p></section></div>
      <div class="keepsake-actions">${t.clip||t.spot?btn('memory:0',icon('play',15)+(t.spot?' Deciding kick':t.win?' Replay winner':' Match film'),'cup-replay'):''}
      ${t.photo?btn('photo:0',icon('photo',17)+' Team photo'):''}</div>
      ${t.partnership?'<p class="cup-linkup">'+t.partnership+'</p>':''}
      <div class="split"><span>Prize and gate</span><b class="good">+${money(t.cash)}</b></div>
      <div class="split"><span>New supporters${march?' · includes '+march+' from the march':''}</span><b class="good">+${t.fans+march}</b></div>
      ${m.growth?.length?`<div class="split"><span>+1 rating</span><b>${m.growth.join(', ')}</b></div>`:''}
      ${fitness()}${MatchFilm.goals(m)}</div>
      <div class="actions">${btn('cup-return','Cup draw')+btn('advance','Back to Saturday →','primary')}</div></section>${CupStories.postcard(t,0)}</div><div class="stack">${CupTown.render(s)}${bracket()}</div></div>`
  }
  function paint(){
    const canvas=$('cup-night');
    if(!canvas)return;
    const last=s.summary?.tie??(s.cup.phase==='alive'?null:s.cup.ties.at(-1));
    CupArt.draw(canvas,options(last));
  }
  function act(a,n){
    switch(a){
      case 'cup-board':case 'cup-mark':{
        const target=game.querySelector(a==='cup-board'?'.cup-brief':'.cup-town');
        if(target){
          target.scrollIntoView({block:'center'});
          const focus=target.querySelector('.chosen,button:enabled')||target;
          if(focus===target)target.tabIndex=-1;
          focus.focus({preventScroll:true});
        }
        return true;
      }
      case 'cup-copy':
        if(Cup.useLeagueSide(s)){selected=-1;toast('League XI copied to Wednesday')}
        break;
      case 'cup-squad':squadForCup=true;selected=-1;tab='Squad';scrollTo(0,0);break;
      case 'cup-open':if(modal.open)modal.close();squadForCup=false;viewing=null;tab='Cup';selected=-1;scrollTo(0,0);break;
      case 'cup-plan':if(plans[n])s.cup.plan=n;break;
      case 'cup-round':viewing=n;break;
      case 'cup-play':
        if(!Cup.start(s))return true;
        viewing=null;selected=-1;Sound.cue('kickoff');scrollTo(0,0);break;
      case 'cup-return':case 'advance':
        if(!s.summary?.cup)return false;
        s.summary=null;tab=a==='advance'?views[0]:'Cup';viewing=null;selected=-1;scrollTo(0,0);break;
      case 'finish':
        if(!s.match?.cup)return false;
        if(s.match.us===s.match.them&&!s.match.pens){
          Shootout.start(s,s.match);Sound.cue('whistle');scrollTo(0,0);break;
        }
        if(!Cup.settle(s))return true;
        CupTown.settle(s,s.summary.tie);
        viewing=s.summary.tie.win?null:s.summary.tie.round;
        const t=s.summary.tie;
        Sound.cue(t.champions?'promotion':t.upset?'upset':t.win?'cup':'loss');scrollTo(0,0);break;
      default:return false;
    }
    render();return true;
  }
  return {page,teaser,act,report,paint,plans,lineup,calendar};
})();

'use strict';
// A separate knockout draw lives alongside each league season. It never advances the league clock.
const Cup=(()=>{
  const names=['Round of 16','Quarter-final','Semi-final','Final'];
  const opens=[0,3,7,11];
  const purse=[320,520,850,1600];
  const level=(s,id)=>s.groups.findIndex(g=>g.includes(id));
  function roll(c){
    c.seed=(Math.imul(c.seed,1664525)+1013904223)>>>0;
    return c.seed/4294967296;
  }
  function draw(ids){
    const games=[];
    for(let i=0;i<ids.length;i+=2)games.push({home:ids[i],away:ids[i+1]});
    return games;
  }
  function ensure(s){
    s.cupHistory??=[];
    if(s.cup?.season===s.season)return s.cup;
    const c={season:s.season,seed:(Math.imul(s.season,2654435761)^s.seed)>>>0,round:0,rounds:[],phase:'alive',ties:[],plan:0};
    const pool=s.groups.flat().filter(id=>id!==0);
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(roll(c)*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    // Every third cycle includes a return to the ground of a giant-killing,
    // or a chance to settle up with the club that ended the previous run.
    const past=s.cupHistory.filter(t=>t.season===s.season-1);
    const rematch=s.season%3===2&&(past.find(t=>t.upset)||past[0]);
    const first=s.season===1?10:rematch?rematch.opp:pool.find(id=>level(s,id)===Math.min(2,s.div+1));
    pool.splice(pool.indexOf(first),1);
    const away=rematch?rematch.atHome:s.season!==1&&roll(c)<.5;
    c.rounds=[draw([...(away?[first,0]:[0,first]),...pool.slice(0,14)])];
    s.cup=c;
    return c;
  }
  function fixture(s){
    const c=ensure(s);
    if(c.phase!=='alive')return null;
    const pair=c.rounds[c.round]?.find(g=>!g.home||!g.away);
    return pair?{...pair,opp:pair.home||pair.away,atHome:pair.home===0}:null;
  }
  const available=s=>ensure(s).phase==='alive'&&s.week>=opens[s.cup.round];
  // A Wednesday team sheet stores player IDs only. Fitness, appearances,
  // trust and development always belong to the same player in both sides.
  function sheet(s){
    return {shape:s.shape,tactic:s.tactic,order:s.players.map(p=>p.id)};
  }
  function applySheet(s,selection){
    if(!selection)return;
    const roster=new Map(s.players.map(p=>[p.id,p]));
    const chosen=[];
    for(const id of selection.order){
      if(roster.has(id)){chosen.push(roster.get(id));roster.delete(id)}
    }
    s.shape=selection.shape;s.tactic=selection.tactic;
    s.players=chosen.concat([...roster.values()]);
    const missing=s.players.slice(0,11).some((p,i)=>p.out||p.id!==selection.order[i]);
    if(missing)Football.bestXI(s);
  }
  function enter(s){
    const c=ensure(s);
    if(c.returnXI||s.match||s.summary||c.phase!=='alive')return;
    c.returnXI=sheet(s);
    const shift=s.players.find(p=>p.id===s.saturdayShift&&p.out);
    if(shift){
      c.returnXI.shift=shift.id;
      shift.out=0;
    }
    if(c.cupXI)applySheet(s,c.cupXI);
    else if(shift)Football.bestXI(s);
  }
  function leave(s,remember=true){
    const c=s.cup;
    if(!c?.returnXI||s.match)return;
    if(remember)c.cupXI=sheet(s);
    const shift=s.players.find(p=>p.id===c.returnXI.shift);
    if(shift)shift.out=1;
    applySheet(s,c.returnXI);
    delete c.returnXI;
    if(s.bonds)s.bonds.picking=null;
  }
  function useLeagueSide(s){
    if(!s.cup?.returnXI||s.match||s.summary)return false;
    applySheet(s,s.cup.returnXI);return true;
  }
  function start(s){
    if(s.match||s.summary||!available(s))return false;
    const fx=fixture(s),c=s.cup;
    if(!fx)return false;
    enter(s);
    if(s.players.slice(0,11).some(p=>p.out))Football.bestXI(s);
    c.cupXI=sheet(s);
    if(!Football.kickoff(s,{...fx,cup:true,round:c.round,plan:c.plan}))return false;
    const m=s.match;
    m.xi=Football.strength(s);
    m.underdog=level(s,m.opp)>s.div||s.ratings[m.opp]>=m.xi+7;
    m.crowd=m.atHome?Math.min(Football.capacity(s),Math.round(s.fans*(1.15+.1*c.round))):Math.round(394+level(s,m.opp)*275+roll(c)*170);
    m.startFit=s.players.map(p=>[p.id,p.fit]);
    if(m.plan===1)s.players.slice(0,11).forEach(p=>p.fit=Football.clamp(p.fit-5,20));
    return true;
  }
  function simulate(s,g){
    const c=s.cup;
    const chance=Football.clamp(.53+(Football.power(s,g.home)-Football.power(s,g.away))*.015,.24,.8);
    g.x=g.y=0;
    for(let i=0;i<8;i++)if(roll(c)<.33)g[roll(c)<chance?'x':'y']++;
    if(g.x===g.y)g.pens=roll(c)<chance?[5,4]:[3,4];
    g.winner=(g.pens?g.pens[0]>g.pens[1]:g.x>g.y)?g.home:g.away;
  }
  function progress(s){
    const c=s.cup,round=c.rounds.at(-1);
    for(const g of round)if(g.winner===undefined)simulate(s,g);
    if(round.length===1){c.champion=round[0].winner;return}
    const winners=round.map(g=>g.winner);
    const next=draw(winners);
    for(const g of next)if(roll(c)<.5)[g.home,g.away]=[g.away,g.home];
    c.rounds.push(next);
  }
  // A losing side can follow the draw. Only advance a round once the relevant
  // Wednesday has arrived, so the August paper cannot reveal the final.
  function calendar(s){
    const c=ensure(s);
    if(c.phase!=='out'||c.champion!==undefined)return;
    for(let i=c.rounds.length-1;i<4&&s.week>=opens[i];i++){
      progress(s);
      if(c.champion!==undefined){
        Football.record(s,'A new name on the cup',Football.clubs[c.champion][0]+' win the County Cup.');
        break;
      }
    }
  }
  function surprise(s,index){
    const games=s.cup.rounds[index]||[];
    const stories=[];
    for(const g of games){
      if(g.winner===undefined)continue;
      const loser=g.winner===g.home?g.away:g.home;
      const gap=level(s,loser)-level(s,g.winner);
      if(gap>0)stories.push({gap,winner:g.winner,loser,pens:!!g.pens});
    }
    return stories.sort((a,b)=>b.gap-a.gap)[0];
  }
  function settle(s){
    const c=s.cup,m=s.match;
    if(!m?.cup||m.step!==8||c.phase!=='alive'||m.round!==c.round)return false;
    if(m.us===m.them&&!m.pens?.done)return false;
    Football.finishMove(s,m);
    const win=m.pens?m.pens.us>m.pens.them:m.us>m.them;
    const upset=m.underdog&&win,champions=win&&c.round===3;
    const pair=c.rounds[m.round].find(g=>!g.home||!g.away);
    pair.x=m.atHome?m.us:m.them;pair.y=m.atHome?m.them:m.us;
    if(m.pens)pair.pens=m.atHome?[m.pens.us,m.pens.them]:[m.pens.them,m.pens.us];
    pair.winner=win?0:m.opp;
    progress(s);
    if(!win)c.phase='out';
    else if(champions)c.phase='champions';
    else c.round++;
    const prize=win?purse[m.round]:100+m.round*50;
    const fans=win?18+10*m.round+(upset?25:0):5;
    const cash=prize+Math.floor(m.crowd*1.1);
    Football.cash(s,cash,'County Cup · '+names[m.round]);
    s.fans+=fans;s.morale=Football.clamp(s.morale+(win?6:m.underdog?1:-3),15);
    m.growth=[];
    for(const p of s.players){
      const on=m.played.includes(p.id);
      if(on){
        p.apps++;
        if(Football.develop(p,(p.age<23?18:8)+s.ground[1]*5))m.growth.push(p.name);
      }
      const original=m.startFit.find(([id])=>id===p.id)?.[1]??p.fit;
      p.fit=on?Math.min(original,Math.round(p.fit+18)):Football.clamp(p.fit+12);
    }
    if(m.atHome)s.career.crowd=Math.max(s.career.crowd,m.crowd);
    const goals=m.events.filter(e=>e.us&&e.goal).reverse();
    const decisive=win&&!m.pens?goals[m.them]:goals.at(-1);
    const lastKick=m.pens?.kicks?.at(-1);
    const lastScorer=m.pens?.kicks.filter(k=>k.us&&k.goal).at(-1);
    const shootoutHero=lastKick?.result==='saved'?s.players[0]:s.players[lastScorer?.index??0];
    const hero=win&&lastKick?shootoutHero.name:decisive?.by||null;
    const title=champions?'The cup comes home':upset?(m.atHome?'Giant killers at the Lane':'The away end erupts'):win?'Into the next round':'The run ends here';
    const tie={season:s.season,week:s.week+1,opp:m.opp,round:m.round,atHome:m.atHome,us:m.us,them:m.them,
      pens:m.pens?[m.pens.us,m.pens.them]:null,hero,upset,win,champions,fans,cash,title,plan:m.plan,crowd:m.crowd,
      spot:lastKick?{...lastKick,face:s.players[lastKick.index].face,caption:Shootout.story(s,lastKick)}:null,
      clip:decisive||m.events.find(e=>!e.us&&e.kind==='save')||m.events[0],rain:s.rain,
      photo:TeamPhoto.snapshot(s,m),initialShape:m.initialShape||s.shape,
      partnership:m.partnership||'',level:level(s,m.opp),homeLevel:s.div,
      gap:s.ratings[m.opp]-(m.xi??Football.strength(s)),heroId:s.players.find(p=>p.name===hero)?.id??null,
      behind:m.events.some(e=>e.theirs>e.ours),routine:m.corner?.index??null};
    c.ties.push(tie);c.plan=0;
    s.cupHistory.unshift(tie);
    Football.record(s,title,'County Cup · '+names[m.round]+' · Rookfield '+score(tie)+' '+Football.clubs[m.opp][0]+(hero?' · '+hero:''));
    s.summary={...m,tie};s.match=null;
    leave(s,false);
    return true;
  }
  function review(s){
    const c=s.cup,last=c.ties.at(-1);
    if(!last)return {result:'Did not enter',wins:0,upsets:0,prize:0};
    const result=last.champions?'Winners':last.win?'Withdrew before the '+names[c.round].toLowerCase():
      last.round===3?'Runners-up':'Out in the '+names[last.round].toLowerCase();
    return {result,wins:c.ties.filter(t=>t.win).length,upsets:c.ties.filter(t=>t.upset).length,
      prize:c.ties.reduce((n,t)=>n+t.cash,0),champion:c.champion};
  }
  function score(t){return t.us+'–'+t.them+(t.pens?' ('+t.pens.join('–')+' pens)':'')}
  return {ensure,enter,leave,useLeagueSide,fixture,available,names,opens,purse,start,settle,score,level,review,calendar,surprise};
})();

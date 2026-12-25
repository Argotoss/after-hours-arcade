'use strict';
// A single rehearsed corner in each cup tie. The selector and the simulation
// share these exact numbers so moving a tired player changes the forecast too.
const Corners=(()=>{
  const routines=[
    {name:'Near post',route:'direct',kind:'head',base:28,break:18},
    {name:'Back post',route:'wide',kind:'volley',base:32,break:31},
    {name:'Short corner',route:'short',kind:'drive',base:22,break:8}
  ];
  const due=m=>!!m?.cup&&m.step===2;
  const surname=p=>p.name.split(' ').pop();
  function markings(s,m){
    const old=s.rivals?.[m.opp]?.corner;
    const target=old?.index??(m.opp%3);
    const watched=['a defender on the near post','two shirts at the back post','a forward blocking the short pass'][target];
    return {target,watched,old};
  }
  function options(s,m){
    const xi=s.players.slice(0,11);
    const ability=i=>xi[i].rating-(100-xi[i].fit)*.14;
    const ranked=(role,avoid=[])=>xi.map((p,i)=>i).slice(1).filter(i=>!avoid.includes(i))
      .sort((a,b)=>ability(b)+(xi[b].role===role?13:0)-ability(a)-(xi[a].role===role?13:0))[0];
    const pair=s.bonds.pair.map(id=>xi.findIndex(p=>p.id===id));
    const together=pair.length===2&&pair.every(i=>i>0);
    const trust=s.bonds.pairs[[...s.bonds.pair].sort((a,b)=>a-b).join('-')]?.trust||0;
    const {target}=markings(s,m);
    return routines.map((routine,index)=>{
      const combo=together&&index===2;
      const shooter=combo?pair[1]:ranked(['F','D','M'][index]);
      const feeder=combo?pair[0]:ranked('M',[shooter]);
      const mismatch=(ability(shooter)*2+ability(feeder))/3-s.ratings[m.opp];
      const edge=Football.cupEdge(m),aggressive=s.tactic-1;
      const marked=target===index;
      const plus=combo?3+2*trust:0;
      const raw=routine.base+mismatch*.42+aggressive*3+edge*.4+(s.morale-70)*.09
        +(s.rain?(index===2?3:-3):0)+plus-(marked?11:0);
      const odds=Football.clamp(Math.round(raw),8,52);
      const risk=Football.clamp(routine.break+aggressive*5+(m.plan===0?-4:0)
        +(s.shape==='5-3-2'?-3:s.shape==='3-5-2'?3:0)+(marked?4:0),3,41);
      return {...routine,index,odds,risk,combo,plus,feeder,shooter,marked,lane:(s.week+m.round)%2?2:0,
        assist:xi[feeder].name,by:xi[shooter].name};
    });
  }
  function picked(s,m){
    const list=options(s,m);
    return list[m.cornerChoice]||list.reduce((best,p)=>p.odds-p.risk*.28>best.odds-best.risk*.28?p:best);
  }
  function preview(s,m){
    const x=picked(s,m);
    return {...x,us:true,shape:s.shape,plan:m.plan,edge:Football.cupEdge(m),tactic:s.tactic,
      goal:true,corner:x.index,rival:'Low block',min:29};
  }
  function resolve(s,m){
    const x=picked(s,m),book=s.rivals[m.opp];
    book.corner={index:x.index,season:s.season,seen:(book.corner?.seen||0)+1};
    const roll=Math.floor(Football.roll(s.cup)*100);
    const goal=roll<x.odds;
    const counter=roll>=100-x.risk;
    const message=x.name+' · '+(counter?'They clear it and race away.':x.assist+' finds '+x.by+'.');
    m.duel.last={route:x.route,bonus:0,text:message,rival:'Low block',corner:true};
    m.corner={index:x.index,counter,goal,combo:x.combo,by:x.by,assist:x.assist};
    return {...x,counter,goal,text:message,rival:'Low block',bonus:0};
  }
  function render(s,m){
    const marks=markings(s,m),choice=picked(s,m);
    const read=marks.old?'They remember our '+routines[marks.old.index].name.toLowerCase()+' from season '+marks.old.season+'. ':'';
    return `<section class="corner-call"><div><small>Our corner · 29′</small><strong>Choose a routine</strong></div>
      <p>${read}They’ve left ${marks.watched}. A break gives them a shot at the other end.</p>
      ${options(s,m).map(x=>`<button data-act="routine:${x.index}" aria-pressed="${x.index===choice.index}">
        <span><b>${x.name}${x.marked?' · Marked':''}</b><em>${surname(s.players[x.feeder])} → ${surname(s.players[x.shooter])}</em></span>
        <span><b>${x.odds}% goal</b><em>${x.risk}% break</em></span></button>`).join('')}
      <p>${choice.combo?'The pair’s timing adds '+choice.plus+' percentage points.':choice.marked?'Their extra cover takes 11 points off our chance.':'A change of shape or a fresh pair of legs can change the odds.'}</p>
    </section>`;
  }
  function hint(s,m){
    const x=picked(s,m);
    const descriptions=[
      'whips it in low for a glancing header from',
      'hangs it up beyond the crowd for',
      'plays it along the line for a run by'
    ];
    return x.assist+' '+descriptions[x.index]+' '+x.by+'.';
  }
  return {due,picked,preview,resolve,render,hint,routines};
})();


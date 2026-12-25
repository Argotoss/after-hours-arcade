// An edition is reconstructed from the eight moves. The save only needs
// the four earned stamp bits, so earlier finishes can survive a rewind.
(() => {
  'use strict';
  const E=RumorEngine;
  const {circles}=Cast;
  const stamps=[
    {
      title:'Stop press',description:'Finish with '+E.GOAL+' believers or fewer.',
      color:'#b6f96e',symbol:[
        '    xxx    ',
        '   x   x   ',
        '  x  x  x  ',
        '  x  x  x  ',
        '  x  x  x  ',
        ' x         ',
        ' x       x ',
        '  x     x  ',
        '   xxxxx   ',
        '  x     x  ',
        '  xxxxxxx  ']
    },
    {
      title:'Quiet hours',description:'Contain a rumor without a public correction.',
      color:'#bda2ff',symbol:[
        '     xxx   ',
        '   xxx     ',
        '  xxx   x  ',
        ' xxx   xxx ',
        ' xxx    x  ',
        ' xxx       ',
        '  xxx    xx',
        '  xxxxxxxx ',
        '   xxxxxx  ',
        '     xx    ',
        '           ']
    },
    {
      title:'Second thoughts',description:'Contain it after a correction backfires.',
      color:'#ff9787',symbol:[
        '   x       ',
        '  xx       ',
        ' xxxxxxx   ',
        '  xx   xx  ',
        '   x    xx ',
        '        xx ',
        '  x     xx ',
        ' xx    xx  ',
        '  xxxxxx   ',
        '           ',
        '           ']
    },
    {
      title:'Single digits',description:'Finish with fewer than ten believers.',
      color:'#75dbff',symbol:[
        '   xxxxx   ',
        '  x     x  ',
        ' x   x   x ',
        ' x  xxx  x ',
        ' x   x   x ',
        '  x     x  ',
        '   xxxxx   ',
        '   xx xx   ',
        '  xx   xx  ',
        '  x     x  ',
        '           ']
    }
  ];
  // Re-evaluate the *one* decision at each turn, leaving its starting
  // population and scheduled event unchanged. Rank by absolute difference.
  function edition(frames,run,scenario){
    const changes=frames.slice(1).map(f=>{
      const comparison=E.compareMove(frames.slice(0,f.turn+1),run,scenario);
      return {turn:f.turn,delta:comparison.delta,action:f.action,target:f.target,destination:f.destination,
        count:E.total(f),idle:E.total(comparison.watch)};
    });
    const pivotal=changes.reduce((best,c)=>Math.abs(c.delta)>Math.abs(best.delta)?c:best,changes[0]);
    const peak=frames.reduce((p,f)=>E.total(f)>E.total(p)?f:p);
    const final=frames.at(-1),count=E.total(final);
    const contained=count<=E.GOAL;
    const reversal=changes.find(c=>c.action==='quote'&&c.delta>0);
    const noQuotes=changes.every(c=>c.action!=='quote');
    const quotes=frames.reduce((n,f)=>n+E.total(f,'quoted'),0);
    const earned=contained?(1|(noQuotes?2:0)|(reversal?4:0)|(count<10?8:0)):0;
    return {final,changes,pivotal,peak,count,contained,reversal,quotes,earned};
  }
  function stamp(n,unlocked){
    const badge=stamps[n];
    const d=badge.symbol.flatMap((line,y)=>Array.from(line,(dot,x)=>dot==='x'?'M'+(x+4)+' '+(y+4)+'h1v1h-1Z':'')).join('');
    return `<svg class="rd-stamp" viewBox="0 0 19 19" aria-hidden="true" style="color:${unlocked?badge.color:'currentColor'}" shape-rendering="crispEdges">
      <path d="M3 0H16V2H18V3H19V16H17V18H16V19H3V17H1V16H0V3H2V1H3ZM4 1V2H3V3H2V4H1V15H2V16H3V17H4V18H15V17H16V16H17V15H18V4H17V3H16V2H15V1Z" fill="currentColor" fill-rule="evenodd"/>
      <path d="${d}" fill="currentColor"/></svg>`;
  }
  function honors(mask,detail=false){
    return `<div class="rd-honors ${detail?'rd-detail':'rd-small'}">${stamps.map((item,n)=>{
      const won=!!(mask&(1<<n));
      return `<div class="rd-award ${won?'rd-won':''}" title="${item.description}" aria-label="${item.title}, ${won?'earned':'not earned'}">
        ${stamp(n,won)}<div><strong>${item.title}</strong>${detail?`<small>${item.description}</small>`:''}</div></div>`;
    }).join('')}</div>`;
  }
  const stories=[
    [
      'The duck handed back the press hat. For the first time all week the ripples were just wind.',
      'A few people still check under the lily pads. The duck has posted a gently worded sign.',
      'A queue has formed on the bank. Nobody remembers who called the press conference.',
      'The duck sold out of extra editions. The pond is a single sheet of wet newspaper.'
    ],[
      'The last caller hung up. For three minutes the station broadcast the sound of turning a page.',
      'Somebody is still requesting the old version. The host plays the B-side instead.',
      'The host asked for a moment of silence. The rumor got a whole hour of requests.',
      'Every frequency is playing the same rumor. Two callers have already learned the harmony.'
    ],[
      'The desk returned the story to its owner. No one came forward to claim the extra details.',
      'There are still a few loose copies in the box marked “might belong to someone”.',
      'The clerk has given the story its own drawer. A smaller drawer holds the disputed parts.',
      'Every pigeonhole contains the same slip of paper. The clerk has started filing by fold.'
    ],[
      'Somebody wiped the rumor off the chalkboard. The soup of the day is soup again.',
      'One table keeps asking for the secret menu. The cook brings out a clean sheet of paper.',
      'The night cook found the claim on a napkin. By dawn it was on the specials board.',
      'The rumor has its own number on the menu. Nobody can remember what it comes with.'
    ]
  ];
  function mount(container,{frames,run,scenario,mode,onRewind,onFeed,onReplay}){
    const result=edition(frames,run,scenario);
    const {final,pivotal,peak,contained,reversal,count,quotes,earned}=result;
    const title=count===0?'Last copy goes quiet':contained&&reversal?'Correction gets a second chance':
      contained?'Rumor loses the front page':count>140?'The rumor becomes the record':'The story is still making the rounds';
    const desk=final.groups.reduce((lead,g,i,all)=>g.believers>all[lead].believers?i:lead,scenario.circle);
    const swing=pivotal.delta===0?'No single move changed that round’s total compared with watching.':
      'Round '+pivotal.turn+' · '+E.names[pivotal.action]+' in '+circles[pivotal.target]+(pivotal.action==='hold'?' → '+circles[pivotal.destination]:'')+
      ' left '+Math.abs(pivotal.delta)+(pivotal.delta>0?' more':' fewer')+' believers than watching that round.';
    const extra=quotes?quotes+(quotes===1?' reader':' readers')+' picked up the story from a clipped correction.':'No clipped correction won a new reader.';
    const paper=document.createElement('article');
    paper.className='rd-paper';
    paper.innerHTML=`<div class="rd-mast"><span>Timeline ${run.uid}</span><b>The Last Word</b><span>Final edition</span></div>
      <h3>${title}</h3>
      <div class="rd-deck"><img class="rd-cover" alt="" src="${RumorArt.banner(desk,final.groups[desk].believers>20?2:final.groups[desk].believers>5?1:0)}">
        <div><small>Before the first edit</small><blockquote dir="auto"></blockquote><small>Filed by you</small></div></div>
      <div class="rd-lead"><p><b>${count} of 240</b> still believe the story. It peaked at ${E.total(peak)} ${peak.turn?'in round '+peak.turn:'before the first move'}. ${extra}</p>
        <p><b>Biggest immediate effect</b> · ${swing}</p></div>
      <div class="rd-columns">${final.groups.map((g,i)=>{
        const level=g.believers===0?0:g.believers<10?1:g.believers<30?2:3;
        return `<button data-edition-feed="${i}"><strong>${circles[i]} · ${g.believers} ${icon('arrow',14)}</strong>
          <span>${stories[i][level]}</span></button>`;
      }).join('')}</div>
      <div class="rd-rule">${contained?'Contained':'Still in circulation'} · Best finish ${mode.best} · ${E.LIMIT} rounds</div>`;
    paper.querySelector('blockquote').textContent='“'+scenario.seed+'”';
    for(const b of paper.querySelectorAll('button[data-edition-feed]'))b.onclick=()=>onFeed(Number(b.dataset.editionFeed));
    const footer=document.createElement('div');
    footer.innerHTML=`<h3>${earned?'Stamps in this edition':'Stamps to try for'}</h3>${honors(earned,true)}
      <div class="controls"><button class="primary" data-edition-replay>Compare results</button>
      ${pivotal.delta?`<button class="secondary" data-edition-rewind>Retry round ${pivotal.turn}</button>`:''}</div>`;
    footer.querySelector('[data-edition-replay]').onclick=onReplay;
    const retry=footer.querySelector('[data-edition-rewind]');
    if(retry)retry.onclick=()=>onRewind(pivotal.turn-1);
    container.replaceChildren(paper,footer);
  }
  globalThis.RumorEdition={edition,honors,mount};
})();

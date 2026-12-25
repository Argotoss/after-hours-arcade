/* Jurors can ask counsel to connect evidence which was admitted separately.
   A correct reply protects part of the trust already earned in court. */
window.GiantJury = (() => {
  'use strict';
  const slips = [
    {
      id:'distance', after:'giant', lead:'floor', number:'2', job:'The surveyor', title:'A matter of inches',
      question:'“You got two shadows the same height. If both measurements fit, why are we ruling out the man?”',
      cards:['D','shadow','C','B','A'], pair:['shadow','B'],
      nudge:'The height gives two positions. A second observation tells us which position was unusable.',
      rebuttal:'Leo would have to stand 4.5 metres from the lamp. The inspector found no shoe impressions in the wet strip. Only the puppet’s one-metre position was dry.',
      response:'He draws a line through one figure on his pad. “Yes. I was only looking up.”'
    },
    {
      id:'stain', after:'seam', lead:'knife', number:'4', job:'The dressmaker', title:'The blue stain',
      question:'“A prop can be harmless, I grant you. But what was that blue on the knife? And how do we know some other blade didn’t do the damage?”',
      cards:['silk','B','D','A','C'], pair:['C','silk'],
      nudge:'Identify the blue material on the prop, then show what happened to the threads in the cloth.',
      rebuttal:'The smear was paint. Even a different knife would leave cut threads. These two edges were finished separately and held together by a removable stitch.',
      response:'She rubs a thumb along her own cuff. “I’d have known that seam with my eyes shut.”'
    },
    {
      id:'access', after:'control', lead:'seat', number:'1', job:'The forewoman', title:'The hand at the lever',
      question:'“I’m satisfied someone built the trick. That doesn’t tell us who performed it. Can you put one person beside a working control at the bell?”',
      cards:['D','E','silk','rig','C'], pair:['rig','E'],
      nudge:'One record isolates the lever. The other accounts for who could reach it between 9:05 and 9:21.',
      rebuttal:'Only the private lever connects to the double yoke. The usher’s matching punches place Rue Voss alone in Box C before and after the ninth bell.',
      response:'The forewoman passes the brush-stained card back to the clerk. “Then I’ll stop looking at the painter.”'
    },
    {
      id:'lot', after:'owner', lead:'sale', number:'6', job:'The railway clerk', title:'Two paintings, one name',
      question:'“I’ve sent three hundred parcels labelled ‘Wedding Dress’. How can you tell the shipment and the auction lot were the very same silk?”',
      cards:['A','E','F','D','G'], pair:['G','F'],
      nudge:'A title can belong to many paintings. Find two independent descriptions of the artist’s stitched mark.',
      rebuttal:'The catalogue describes a seventh boat in silver thread on lot 17. The buyer checked that boat before crate 17 was sealed at the depot.',
      response:'He underlines a single word. “Silver. That’s better than a title.”'
    }
  ];
  const byId=id=>slips.find(x=>x.id===id);
  const open=s=>slips.filter(x=>s.findings.includes(x.after));
  const pending=s=>open(s).filter(q=>!s.answered.includes(q.id));
  const secured=s=>Math.min(3,s.answered.length);
  const picks=(s,q)=>s.plies[q.id]||[];
  function restore(s,raw){
    s.answered=[];
    s.plies={};
    for(const q of open(s)){
      const saved=raw.plies?.[q.id];
      const list=Array.isArray(saved) ? [...new Set(saved.filter(k=>q.cards.includes(k)))].slice(0,2):[];
      if(Array.isArray(raw.answered)&&raw.answered.includes(q.id)&&q.pair.every(k=>list.includes(k)))s.answered.push(q.id);
      s.plies[q.id]=list;
    }
    s.trust=Math.max(s.trust,secured(s));
  }
  function toggle(s,q,k){
    if(!open(s).includes(q)||s.answered.includes(q.id)||!q.cards.includes(k))return;
    const list=picks(s,q);
    if(list.includes(k))s.plies[q.id]=list.filter(x=>x!==k);
    else if(list.length<2)s.plies[q.id]=[...list,k];
  }
  function answer(s,q){
    if(!open(s).includes(q)||s.answered.includes(q.id))return false;
    if(!q.pair.every(k=>picks(s,q).includes(k)))return false;
    s.answered.push(q.id);
    s.trust=Math.min(6,s.trust+1);
    return true;
  }
  // Individually engraved stamps on the four slips.
  function badge(q){
    const motif={
      distance:'M12 30L23 10L35 30M19 11L26 11M17 25Q24 31 30 25M8 35H39M11 35V31M16 35V33M21 35V31M26 35V33M31 35V31M36 35V33',
      stain:'M8 32C11 41 29 32 22 17C15 2 7 11 15 13Q22 15 35 36M17 31L36 12Q37 11 35 10L32 10L17 31ZM31 15L33 13M21 25L27 23',
      access:'M11 13L23 16L35 13L35 34L23 37L11 34ZM23 16V37M14 18L20 20M14 22L20 24M26 20L32 18M26 24L32 22M14 26L20 28M26 28L32 26M15 10L24 13L32 10',
      lot:'M10 15H36V20Q30 23 36 26V32H10V26Q16 23 10 20ZM27 15V18M27 21V25M27 29V32M16 20H23M16 24H23M16 28H20'
    }[q.id];
    return `<svg class="juror-seal" aria-hidden="true" viewBox="0 0 46 46">
      <g fill="none" stroke="currentColor"><circle cx="23" cy="23" r="22"/><circle cx="23" cy="23" r="19.5" stroke-dasharray="2 2"/>
      <path d="${motif}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g>
    </svg>`;
  }
  function list(s){
    const {b,cap,icon,foot,primary}=GiantViews;
    const items=open(s);
    return `<p>Each new admission wins one point. A weak exhibit costs one and a misplaced bluff costs two. Repeating the same mistake costs nothing. Aim for three points or more to expose the entire scheme.</p>
      <div class="jury-intro">${cap('Questions from the box')}<p>Answer a note with two exhibits to regain one trust point and protect one against later mistakes. Up to three can be protected. There’s no penalty for trying.</p>
      <strong>${secured(s)} protected · ${pending(s).length} pending</strong></div>
      ${items.map(q=>b('juror:'+q.id,`${badge(q)}<span>${cap('Juror '+q.number+' · '+q.job)}<strong>${q.title}</strong></span>${icon(s.answered.includes(q.id)?'yes':'right')}`,'juror-row')).join('')||'<p class="fine">Notes arrive when you establish the shadow, the seam, the control or the shipment in court.</p>'}
      ${foot(primary('close','Return'))}`;
  }
  function view(s,q,miss=false){
    const {b,cap,icon,foot,primary,sub,tool,art}=GiantViews;
    const picked=picks(s,q), done=s.answered.includes(q.id);
    const cards=q.cards.filter(k=>GiantRules.documents(s).includes(k));
    const lead=GiantRules.line(q.lead);
    const next=!s.ending&&!GiantRules.filed(s,q.lead);
    const action=s.ending&&!done?sub('reopen:'+q.id,'Reopen to answer'):
      primary('answer:'+q.id,'Answer the jury',picked.length===2?'':'disabled');
    return `<div class="juror-letter">${badge(q)}<p>${q.question}</p></div>
      ${done?`<div class="juror-result">${q.pair.map(k=>art(k)).join('')}</div>
        ${cap('Your answer')}<p>${q.rebuttal}</p>
        <p class="notice">${q.response}</p>
        ${cap('Jury trust '+s.trust+'/6 · '+secured(s)+' protected')}
        ${next?'<p class="fine">The jury has your explanation. Put it to the witness to enter the admission in the record.</p>':''}
        ${foot(next?primary('topic:'+q.lead,'Ask '+GiantViews.shortName(lead.w)+' · '+lead.name):primary('close','Continue'),sub('trust','All notes'))}`:
      `<div class="pair-hint">${s.ending?'Reopen the hearing to answer. You can still inspect the exhibits.':miss?q.nudge:'Choose two records. Use the magnifier to inspect either before answering.'}</div>
        <div class="juror-options">${cards.map(k=>`<div class="jury-option">${b('pair:'+q.id+':'+k,art(k)+`<span>${cap(k.length===1?'Exhibit '+k:'Finding')}<strong>${GIANT.file[k][0]}</strong></span>${icon('yes')}`,'pair-btn','',`aria-pressed="${picked.includes(k)}" ${s.ending||(!picked.includes(k)&&picked.length===2)?'disabled':''}`)}
          ${tool('inspect:'+q.id+':'+k,'glass','Inspect '+GIANT.file[k][0])}</div>`).join('')}</div>
        <div class="jury-count" role="status">${miss?'That pairing leaves a gap. ':''}${picked.length} of 2 selected${picked.length===2?' · Tap either to clear it.':''}</div>
        ${foot(action,sub('trust','All notes'))}`}`;
  }
  function preview(q,k){
    const {art,cap,primary,foot}=GiantViews;
    const [,stamp,text]=GIANT.file[k];
    return `<div class="enlargement">${art(k,true)}</div>${cap(stamp)}<p class="evi-copy">${text}</p>${foot(primary('juror:'+q.id,'Back to question'))}`;
  }
  return {slips,byId,open,pending,secured,restore,picks,toggle,answer,list,view,preview};
})();


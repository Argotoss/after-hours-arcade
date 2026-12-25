'use strict';
function sessionLink(){
  if(!s.sitting&&s.phase==='end')return '';
  const status=s.sitting?.outcome?'Session record':s.sitting?'Resume talks':'Constitutional crisis';
  return act('sitting',icon('bank',21)+`<span><small>${status}</small>The Midnight Session</span>`+icon('arrow',19),'session-link');
}

const Midnight=(()=>{
  const box=document.getElementById('sitting');
  let selected='labor',tab='floor',timer=null,deadline=0,notice='',reading=false,opener=null,minute=null;
  const btn=(id,label,style='secondary',off=false,attrs='')=>
    `<button type="button" class="${style}" data-cmd="${id}" ${off?'disabled':''} ${attrs}>${label}</button>`;
  const clock=r=>r.timed?Math.floor(r.remaining/60)+':'+String(r.remaining%60).padStart(2,'0'):'No timer';
  const actions=r=>r.events.map(a=>Chamber.describe(r,a));
  function context(r){
    const t=Chamber.tally(r);
    return {...r,...t,selected,disputed:Chamber.challenged(r),lastEvent:r.events.at(-1),
      last:r.events.length?Chamber.describe(r,r.events.at(-1)):''};
  }
  function brief(){
    const first=!s.history.length;
    return `<section class="sit-intro">
      <div class="sit-posters">
        <div class="illustration">${scene('assembly')}</div>
        <div class="sit-cuttings" aria-label="Conflicting editions">
          <div><small>The Bellor Post</small><b>Parliament shall sit</b></div>
          <div><small>The Orra Star</small><b>Parliament dissolved</b></div>
        </div>
      </div>
      <div class="eyebrow">From the Speaker · Private</div>
      <h2>Two orders. One seal.</h2>
      <p>The presses have printed opposite orders on the fate of Parliament. Both carry your seal. At midnight, the guards will either admit the deputies or lock them out.</p>
      ${first?openingOrder():openingRules()}
    </section>`;
  }
  function openingOrder(){
    const issue=E.brief(s);
    return `<div class="sit-paper">
      <div class="eyebrow">Before the chamber meets · Spring 1961</div>
      <h3>${issue.title}</h3>
      <p>${issue.body}</p>
      <p>Choose your first order to review. After signing, you can convene the chamber.</p>
      <div class="choices">${issue.choices.map((c,i)=>btn('bread/'+i,
        `<kbd>${'ABC'[i]}</kbd><strong>${c.label}</strong><span class="cost">${c.votes!=null?icon('bank',16):''}${c.effects.cash?sign(c.effects.cash)+'B':''}</span>${icon('chev',16)}`,'choice')).join('')}</div>
    </div>`;
  }
  function openingRules(){
    const last=s.history.at(-1);
    const capacity=Chamber.create(s,false).capacity;
    return `<p class="sit-quote">${last.turn===0?last.result:'The Speaker sends for the file on your first order. Someone kept a copy.'}</p>
      <div class="sit-rulebook">
        <div><b>24</b>loyal seats</div>
        <div><b>6</b>meetings</div>
        <div><b>${capacity}</b>influence</div>
      </div>
      <p>Win <b>67 votes</b> to restore Parliament. A simple majority of <b>51</b> buys thirty days. Prove the dissolution order reached a sitting House and those same 51 votes will void it.</p>
      <div class="bottom">
        ${btn('free','Play without a timer')}
        ${btn('begin',icon('clock',18)+' Start · 3 minutes','primary')}
      </div>
      <p class="hint">One sitting per term. The clock stops at the desk or in a hidden tab. At zero the clerk calls the vote. Finish the sitting before signing another order.</p>`;
  }
  function guide(){
    return `<section class="sit-guide">
      <div class="eyebrow">Speaker’s handbook · Clock paused</div>
      <h2>How to hold the floor</h2>
      <p>Your usual parliamentary support counts deputies inclined to back a bill. This emergency vote begins with only the 24 members of your own bench. Your usual support determines whether you have five, six or seven influence.</p>
      <h3>Six meetings</h3>
      <p>Choose a bench and offer a concession. Each pledge, withdrawal, press intervention, ruling or exhibit uses one meeting. A withdrawal returns the influence you spent. A meeting cannot be recovered.</p>
      <p>A cheap offer can rule out another delegation. The first deal may draw objections from your side when the second signs. Hear the chief whip or look for a witness. Every proposed deal shows the net change in votes.</p>
      <h3>Three ways through the night</h3>
      <p>A majority of 51 stays the order for thirty days. Win 67 to settle the dispute outright. A verified exhibit lets 51 void the writ. Below 51, the dissolution stands. You can also consider a decree before time runs out.</p>
      <p>Promises bind if Parliament passes the motion. If it falls or you issue a decree, the caucus bargains lapse. The price of speaking to the press or settling an internal objection always stands.${s.sitting.procedure>=3?' Each rejected exhibit costs two points of press trust.':''}</p>
      ${s.sitting.procedure>=3?`
      <h3>After midnight</h3>
      <p>A truce keeps allies together for one season, an accord for two, a witness ruling for three. On later bills a partner adds two votes if its priority gains at least three points. A loss of three or more costs three votes. Sign any order that crosses that line and the partner leaves, taking one point of parliamentary support.</p>`:''}
      <p>Choose a seat with the pointer or numbers 1–6. Use F for the floor, E for evidence, P for the press, V for the vote preview and ? for this page. Escape returns to the desk.</p>
      ${btn('guide','Resume the sitting '+icon('arrow',17),'primary wide')}
    </section>`;
  }
  function divisionStatus(ctx){
    const {threshold,yes,absent,left,projected}=ctx;
    const target=threshold-yes;
    const direction=target>0?`${target} more for ${threshold===51?'a challenge':'an accord'}`:threshold===51?'Writ can be voided':'Accord within reach';
    const tabs=[['floor','Chamber'],['proof',ctx.evidence?'Witness ✓':'Bread file'],['press','Rival press'],['vote','Call vote']];
    return `<div class="sit-status">
      <div class="sit-count">
        <div><b>${yes}<small> / 100</small></b><small>${direction}</small></div>
        <span>${icon('people',18)} ${ctx.available} influence</span>
        <span>${icon('book',18)} ${left} ${left===1?'meeting':'meetings'}</span>
        <strong id="remaining" role="timer" class="${ctx.timed&&ctx.remaining<=30?'urgent':''}" aria-label="Time remaining">${clock(ctx)}</strong>
      </div>
      <div class="sit-tabs" role="group" aria-label="Session papers">
        ${tabs.map(([a,l])=>{
          const on=tab===a||(a==='vote'&&tab==='force');
          return btn(a,l,on?'primary':'secondary',false,`aria-pressed="${on}"`);
        }).join('')}
      </div>
    </div>
    <div class="sit-note" role="status">
      <span>${notice||(left?'Select a bench. Each deal costs one meeting and the influence shown.':`No meetings left. ${Chamber.names[projected]}.`)}</span>
      ${!left&&tab!=='vote'&&tab!=='force'?btn('vote','Review ballot →','sit-short'):
        absent&&!(selected==='core'&&tab==='floor')?btn('bloc/core',`${absent} abstain · Hear the whip →`,'sit-short'):''}
    </div>`;
  }
  function board(ctx,archive=false){
    const {blocs,absent,seats,swing,yes}=ctx;
    const legend=blocs.map(b=>{
      const display=b.id==='core'&&absent?`${b.support}/${b.seats}`:b.seats;
      return btn('bloc/'+b.id,`<i style="background:${b.color}"></i>${b.short} · ${display}${b.support===b.seats?' ✓':''}`,
        selected===b.id?'primary':'secondary',false,`aria-pressed="${selected===b.id}"`);
    }).join('');
    return `<div class="sit-board">
      ${window.ChamberArt(ctx)}
      <div class="sit-arithmetic"><span>${seats} pledged</span><span>+ ${swing} swing</span><b>= ${yes} yes</b></div>
      <div class="sit-majorities ${ctx.evidence?'has-proof':''}">
        <div class="sit-scale" aria-hidden="true">
          <i style="width:${seats}%"></i><i style="width:${swing}%"></i>
          <i style="width:${absent}%"></i>
        </div>
        <div class="sit-targets">
          <span class="${yes>=51?'reached':''}">${yes>=51?'✓ ':''}51 · ${ctx.evidence?'Void writ':'Truce'}</span>
          <span class="${!ctx.evidence&&yes>=67?'reached':''}">${ctx.evidence?'Witness admitted':(yes>=67?'✓ ':'')+'67 · Accord'}</span>
        </div>
      </div>
      <div class="sit-keys">${legend}</div>
      ${!archive&&ctx.events.length?`<details class="sit-minutes"><summary>Clerk’s minutes · ${ctx.events.length} of 6</summary><ol>${actions(ctx).map(a=>`<li>${a}</li>`).join('')}</ol></details>`:''}
    </div>`;
  }
  function whip(ctx){
    const issue=Chamber.objection(ctx);
    if(ctx.absent){
      return `<h4>${issue.title}</h4>
        <p>${issue.text}</p>
        <p><b>${ctx.absent} seats at risk.</b> Offer a ruling or prove the writ invalid. Either brings the deputies back.</p>
        ${issue.offers.map((a,i)=>`<div class="sit-offer">${btn('rule/'+i,a.label,'secondary wide',!ctx.left)}${effects(a.effects)}</div>`).join('')}
        ${btn('proof','Look for evidence '+icon('arrow',17),'link')}`;
    }
    let report='The presidential delegation has committed all 24 of its votes.';
    if(ctx.ruling!=null)report+=' Your ruling brought the hesitant deputies back. The concession will stand even if the ballot fails.';
    else if(ctx.walkout&&ctx.evidence)report+=' The witness has put the objection to rest.';
    else if(ctx.procedure>=2&&!ctx.evidence)report+=` A second caucus deal could cost us ${ctx.dissent} of those votes unless we find a witness.`;
    return `<p>${report}</p>${btn('proof',ctx.evidence?'Read the testimony':'Examine the bread file','link')}`;
  }
  function talk(ctx){
    const m=Chamber.member(selected),mine=m.id==='core',signed=ctx.deals[selected]!=null;
    const blocked=mine?ctx.absent:!signed&&[0,1].every(i=>Chamber.block(ctx,m.id,i));
    const mood=blocked?'blocked':signed||mine?'signed':'open';
    let body;
    if(mine)body=whip(ctx);
    else if(signed){
      const a=Chamber.offer(ctx,selected,ctx.deals[selected]);
      body=`<div class="sit-promised"><small>Signed · ${a.cost} influence</small><h4>${a.label}</h4>
        <p>${a.reply}</p>${effects(a.effects)}</div>
        ${btn('drop/'+selected,'Withdraw · refund '+a.cost+' influence','secondary wide',!ctx.left)}
        <p class="hint">Withdrawing costs one meeting.</p>`;
    }else{
      body=[0,1].map(i=>{
        const a=Chamber.offer(ctx,selected,i),err=Chamber.block(ctx,selected,i);
        const estimate=err?null:Chamber.preview(ctx,'deal/'+selected+'/'+i);
        const rule=a.exclude?'Excludes '+Chamber.member(a.exclude).short:'No exclusions';
        const net=estimate?`${sign(estimate.yes-ctx.yes)} votes`:'';
        return `<div class="sit-offer">
          ${btn('deal/'+selected+'/'+i,`<span>${a.label}</span><b>${a.cost} influence</b>`,'secondary wide',!!err)}
          ${effects(a.effects)}
          <small>${err||`${net} · ${rule}`}</small>
        </div>`;
      }).join('');
      if(ctx.discount[selected])body+=`<p class="hint">High support has cut the cost of the larger offer.</p>`;
      if(ctx.procedure>=2&&!ctx.walkout&&!ctx.evidence&&Object.keys(ctx.deals).length===1){
        body+=`<p class="sit-warning">Your whip expects ${ctx.dissent} abstentions when a second caucus signs. The figures above include them.</p>`;
      }
    }
    return `<div class="sit-talk" id="negotiator" tabindex="-1">
      <div class="sit-person">${window.ChamberPortrait(selected,mood,m.color)}
        <div><small>${m.name} · ${m.seats}</small><h3>${m.leader}</h3>
        ${!mine&&ctx.procedure===3?`<span class="sit-cause">Priority · ${labels[Chamber.causes[selected]]}</span>`:''}</div></div>
      ${!signed&&!(mine&&ctx.absent)?`<p class="sit-quote">“${m.quote}”</p>`:''}${body}
    </div>`;
  }
  function floor(ctx){
    const {post,star}=window.ChamberPress.editions(ctx);
    return `<section class="sit-grid">${board(ctx)}${talk(ctx)}</section>
      <section class="sit-headlines" aria-label="Latest press reports">
        ${btn('press',`<small>The Bellor Post</small><b>${post[0]}</b>`,'sit-paper-link')}
        ${btn('press',`<small>The Orra Star</small><b>${star[0]}</b>`,'sit-paper-link')}
      </section>`;
  }
  function consequenceLines(o){
    return `<details class="sit-ledger"><summary>What the promises cost</summary>
      ${o.lines.map(line=>`<div class="entry"><b>${line.label}</b>${effects(line.effects)}</div>`).join('')}
      <p class="hint">Totals stop at the limits of each measure. Public opinion can carry over into later seasons.</p>
    </details>`;
  }

  function forecast(after){
    if(!after)return '';
    const warnings=[];
    if(after.cash<0)warnings.push('The next budget opens in debt. Interest will cost '+E.balance(after).interest+'B.');
    if(after.press<35)warnings.push('With press trust below 35, hostile coverage can cost family support and votes in Parliament.');
    if(after.press>=65)warnings.push('At 65 or more, favorable coverage can win over families and the middle benches.');
    if(after.tension>=60)warnings.push('Tension with Veyra is high enough to hurt trade.');
    for(const k of E.ministers){
      if(after[k]<40&&s[k]>=40&&!s.used.includes(k))
        warnings.push(names[k]+' will no longer be able to grant a favor.');
      if(after[k]<30&&s[k]>=30)warnings.push('The minister for '+labels[k]+' is ready to dissent in public.');
    }
    const metric=(label,was,will)=>`<div><small>${label}</small><b>${was===will?will:was+' → '+will}</b></div>`;
    const later=Chamber.aftermath(after.sitting);
    return `<div class="sit-forecast">
      ${metric('Approval',E.approval(s)+'%',E.approval(after)+'%')}
      ${metric('Treasury',money(s.cash),money(after.cash))}
      ${metric('Parliament',s.house,after.house)}
      ${metric('Press trust',s.press+'%',after.press+'%')}
    </div>
    ${effects(after.sitting.delta)}
    ${later&&warnings.length?`<div class="sit-warning">${warnings.join(' ')}</div>`:''}
    ${later?`<p class="sit-cause">Another dispatch is due in ${date(later.turn)}. These figures show only the immediate result.</p>`:''}`;
  }
  function ballot(ctx){
    const force=tab==='force',method=force?'decree':'vote';
    const o=Chamber.settlement(ctx,method);
    const lapses=force||o.outcome==='dissolved';
    const need=ctx.threshold-ctx.yes;
    const agreement=Chamber.agreement(ctx,o.outcome);
    return `<section class="sit-ballot">
      <div class="eyebrow">${force?'Emergency powers · Unsigned':'Division paper · Projection'}</div>
      <h2>${o.title}</h2>
      <p>${force?'The guards will keep Parliament seated by force. This bypasses the vote, leaving the press and your own ministers to answer for it.':
        `${ctx.seats} pledged + ${ctx.swing} swing votes = <b>${ctx.yes} in favor</b>. ${ctx.evidence?'Your witness lowers the threshold to 51.':'67 for an accord. 51 for a truce.'}`}</p>
      ${!force&&need>0&&ctx.left?`<p class="sit-warning">${need} votes short of ${ctx.evidence?'voiding the writ':'an accord'}. You can still negotiate.</p>`:''}
      <p>${lapses?'Caucus bargains will lapse.':'Signed caucus bargains will bind.'} Press interventions, rulings and any retractions still take effect.</p>
      ${agreement?`<p class="sit-quote">Your partners will vote together through ${date(agreement.end)}, unless a new measure turns them against you.</p>`:''}
      ${forecast(E.forecastSession(s,method))}${consequenceLines(o)}
      <div class="bottom">
        ${btn(force?'vote':'floor',force?'Back to ballot':'Back to the floor','secondary')}
        ${force?'':btn('force','Consider decree','secondary danger')}
        ${btn('resolve/'+method,force?'Sign decree':'Confirm vote · '+ctx.yes+' yes','primary')}
      </div>
      <p class="hint">The decision is final.${ctx.timed?' If the clock expires first, the clerk counts the pledged and swing votes.':''}</p>
    </section>`;
  }

  function readBench(ctx){
    const b=ctx.blocs.find(x=>x.id===selected);
    const signed=ctx.deals[selected]!=null;
    const terms=signed&&Chamber.offer(ctx,selected,ctx.deals[selected]);
    const closed=selected==='core'?ctx.absent:!signed&&[0,1].every(i=>Chamber.block(ctx,b.id,i));
    const mood=closed?'blocked':signed||selected==='core'?'signed':'open';
    let line=b.quote;
    if(signed)line=terms.reply;
    if(selected==='core'){
      if(ctx.absent)line=Chamber.objection(ctx).text;
      else if(ctx.ruling!=null)line='The chair accepted a ruling. All 24 deputies returned to the bench.';
      else if(ctx.evidence)line='The witness settled the question of service. All 24 stood by the Speaker.';
    }else if(!signed&&ctx.events.includes('drop/'+b.id)){
      line='The delegation withdrew its signatures. The clerk returned the influence spent on its promise.';
    }
    const position=ctx.absent&&selected==='core'?ctx.absent+' abstaining':terms?terms.label:selected==='core'?'Presidential bench':'No pact in force';
    return `<article class="sit-talk" id="negotiator" tabindex="-1">
      <div class="sit-person">${window.ChamberPortrait(selected,mood,b.color)}
        <div><small>${b.name}</small><h3>${b.leader}</h3></div></div>
      <p class="sit-cause">${b.support} pledged · ${b.swing} swing · ${b.seats} seats</p>
      <h4>${position}</h4>
      <p class="sit-quote">${line}</p>
      ${terms?effects(terms.effects):''}
      <p class="hint">Select a bench to inspect its position at this meeting.</p>
    </article>`;
  }
  function review(r){
    const steps=Chamber.minutes(r).map(context);
    const ctx=steps[minute],before=steps[minute-1];
    const change=before?ctx.yes-before.yes:0;
    const meeting=ctx.last||'The clerk opens the roll';
    let note='';
    if(ctx.absent&&!before?.absent)note=ctx.absent+' deputies walked out. ';
    if(before?.absent&&!ctx.absent)note=before.absent+' deputies returned. ';
    if(ctx.evidence&&!before?.evidence)note+='A witness made 51 votes sufficient. ';
    if(ctx.disputed>before?.disputed)note+='The clerk rejected the exhibit. ';
    return `<section class="sit-replay">
      <div class="sit-replay-top">
        <div class="eyebrow">Clerk’s minutes · ${date(r.turn)}</div>
        ${btn('verdict','Back to verdict')}
      </div>
      <div class="sit-scrub" role="group" aria-label="Review a meeting">
        ${steps.map((step,i)=>btn('review/'+i,
          `<span>${i?'№ '+i:'Open'}</span><b>${step.yes}</b><i style="width:${step.yes}%"></i>`,
          i===minute?'primary':'secondary',false,
          `aria-pressed="${i===minute}" aria-label="${i?'Meeting '+i:'Opening roll'}, ${step.yes} votes in favor"`)).join('')}
      </div>
      <div class="sit-reading" role="status">
        <h3>${meeting}${change?' · '+sign(change)+' votes':''}</h3>
        <p>${note}If called now · <b>${Chamber.names[ctx.projected]}</b></p>
      </div>
      <div class="sit-grid">${board(ctx,true)}${readBench(ctx)}</div>
      <div class="sit-step">
        ${btn('review/'+(minute-1),'← Previous','secondary',minute===0)}
        <span>${minute} / ${r.events.length}</span>
        ${minute===r.events.length?btn('verdict','Verdict →','primary'):btn('review/'+(minute+1),'Next →','primary')}
      </div>
      ${window.ChamberPress.render({...ctx,readOnly:true})}
      <p class="hint">Use the arrow keys to step through the minutes. This copy cannot change your term.</p>
    </section>`;
  }
  function visit(step){
    const r=s.sitting;
    if(!Number.isInteger(step)||step<0||step>r.events.length)return;
    const [kind,id]=(r.events[step-1]||'').split('/');
    if(kind==='deal'||kind==='drop')selected=id;
    else if(kind!=='media')selected='core';
    minute=step;
    draw(`.sit-scrub [data-cmd="review/${step}"]`,true);
    cue('paper');
  }
  function verdict(ctx){
    const o=Chamber.settlement(ctx,ctx.method),later=Chamber.aftermath(ctx);
    const status=later&&(s.history.length>later.turn?'After the session':'Due '+date(later.turn));
    return window.ChamberVerdict({...ctx,...o})+
      `<section class="sit-record">
        ${ctx.events.length?btn('review/0',icon('book',19)+' Revisit the negotiations','secondary wide'):''}
        <div class="rule">Effect on your term</div>${effects(ctx.delta)}
        ${consequenceLines(o)}
        ${partners()}
        ${later?`<p class="echo"><b>${status}</b> · ${s.history.length>later.turn?later.text:'The next seasonal report will carry the consequences.'}</p>`:''}
        ${btn('close','Return to the desk '+icon('arrow',18),'primary wide')}
      </section>`+window.ChamberPress.render(ctx);
  }
  function partners(){
    const pact=Chamber.caucuses(s);
    if(!pact)return '';
    const rows=pact.partners.map(p=>{
      const m=Chamber.member(p.id);
      const mood=p.left!=null?'blocked':'signed';
      const standing=p.left!=null?'Left in '+date(p.left):pact.expired?'Term served':'Pledged';
      return `<div class="sit-ally">${window.ChamberPortrait(p.id,mood,m.color)}
        <div><b>${m.name}</b><small>${m.leader} · ${labels[p.priority]}</small></div>
        <span class="${p.left!=null?'bad':''}">${standing}</span></div>`;
    }).join('');
    return `<section class="sit-pact"><h3>Midnight compact</h3>
      <p class="hint">${pact.expired?'Closed in':'In force through'} ${date(pact.end)}</p>${rows}
      ${pact.expired?'':'<p class="sit-cause">For each partner, a bill that raises its priority by 3 or more brings 2 extra votes. A drop of 3 or more costs 3 votes. Signing any such cut ends that partnership and costs 1 point of parliamentary support.</p>'}
    </section>`;
  }
  function partnerAdvice(c){
    const pact=Chamber.caucuses(s,c);
    if(!pact||pact.expired)return '';
    const affected=pact.partners.filter(p=>p.shift||p.atRisk);
    if(!affected.length)return '';
    return `<div class="sit-advice"><b>Midnight compact</b>
      ${affected.map(p=>`<div>${Chamber.member(p.id).short}${p.shift?' · '+sign(p.shift)+' votes':''}${p.atRisk?' · Leaves if enacted (−1 support)':''}</div>`).join('')}</div>`;
  }
  function voteRecord(h){
    if(!h.compact?.shifts.length)return '';
    return `<p class="sit-cause">Votes from the compact · ${h.compact.shifts.map(p=>Chamber.member(p.id).short+' '+sign(p.votes)).join(' · ')}</p>`;
  }

  function electionFile(){
    const report=E.withoutSession(s);
    if(!report)return '';
    const {actual,alternate,bills,exceptions}=report;
    const spread=E.round(actual.share-alternate.share);
    const result=x=>x.won?'Second mandate':x.share===50?'Tie':'Voss wins';
    const flip=result(actual)!==result(alternate);
    const amount=Math.abs(spread);
    const finding=spread===0?'Your share is identical in both counts.':
      `The sitting left you ${amount} ${amount===1?'point':'points'} ${spread>0?'ahead of':'behind'} the alternate count.`;
    const slip=(name,r)=>`<div class="sit-slip">
      <small>${name}</small><b>${r.share}%</b>
      <div class="sit-score"><i style="width:${r.share}%"></i></div>
      <strong>${result(r)}</strong>
    </div>`;
    const compare=(name,x,y)=>`<tr><th scope="row">${name}</th><td>${x}</td><td>${y}</td></tr>`;
    const ledger=(name,body)=>`<table class="sit-compare"><thead><tr>
      <th scope="col">${name}</th><th scope="col">Record</th><th scope="col">No sitting</th>
      </tr></thead><tbody>${body}</tbody></table>`;
    const turnout=actual.rows.map((v,i)=>compare(labels[v.g],v.support+'%',alternate.rows[i].support+'%')).join('');
    const factors=[['press','Press'],['economy','Economy'],['debt','Debt'],['peace','Foreign relations']]
      .map(([k,name])=>compare(name,sign(actual[k]),sign(alternate[k]))).join('');
    const tally=value=>value==null?'Order':`${value} ${value>=51?'✓':'×'}`;
    const divisions=bills.map(b=>compare(`<small>${date(b.turn)}</small>${b.label}${b.changed?' <em>Result changed</em>':''}`,
      tally(b.actual),tally(b.alternate))).join('');
    const caveats=exceptions.map(e=>`<div class="entry"><b>${date(e.turn)}</b>
      ${e.substitute?`<p>“${e.substitute.from}” became “${e.substitute.to}” on the alternate brief.</p>`:''}
      ${e.missing?`<p>The minister for ${labels[e.missing]} could no longer supply a favor.</p>`:''}</div>`).join('');
    return `<section class="sit-comparison">
      <div class="eyebrow">The Bellor Post · Election desk</div>
      <p>The presses are idle. A night editor has counted the election again, leaving out the Midnight Session of ${date(s.sitting.turn)}.</p>
      <div class="sit-slips">${slip('Official count',actual)}${slip('No sitting',alternate)}</div>
      <p><b>${flip?'The result changes.':'The result holds.'}</b> ${finding}</p>
      <p class="sit-quote">The editor kept your A, B and C choices, budgets and lobbying pledges. After removing the sitting, she recalculated every later bill, delay and cabinet response.</p>
      ${caveats}
      <details open><summary>Where the votes went</summary>
        ${ledger('Support',turnout+compare('After turnout',actual.base+'%',alternate.base+'%')+factors)}
        <p class="sit-cause">Both counts include the same three-point advantage for the challenger. Turnout responds to what voters remember. Values are rounded.</p>
      </details>
      ${bills.length?`<details><summary>Parliament after midnight</summary>
        ${ledger('Measure',divisions)}
        <p class="sit-cause">Each bill needed 51 votes. An executive order took effect without a vote.</p>
      </details>`:''}
      <div class="bottom">${act('count','Election returns','secondary')}${act('sitting','Read the record','primary')}</div>
    </section>`;
  }
  function page(){
    const r=s.sitting;
    if(!r)return brief();
    if(r.outcome&&minute!==null)return review(r);
    const ctx=context(r);
    if(ctx.outcome)return verdict(ctx);
    if(reading)return guide();
    const sheets={floor,proof:window.ChamberEvidence.render,press:window.ChamberPress.render,vote:ballot,force:ballot};
    const back=tab==='proof'||tab==='press'?`<div class="bottom">${btn('floor','Return to the chamber')}${btn('vote','Review ballot','primary')}</div>`:'';
    return divisionStatus(ctx)+sheets[tab](ctx)+back;
  }
  function draw(focus,top=false){
    const live=E.pending(s),oldScroll=box.scrollTop;
    box.innerHTML=`<div class="modal-top">
      <span id="session-title">The Midnight Session</span>
      <div class="sit-controls">${live?btn('guide',reading?'Resume':'Rules'):''}${btn('close',live?'Pause & return':'Return to desk')}</div>
    </div>${page()}`;
    box.scrollTop=top?0:oldScroll;
    const target=focus?box.querySelector(focus):null;
    if(target)target.focus({preventScroll:true});
  }
  function stopClock(){
    clearInterval(timer);timer=null;
  }
  function tick(){
    const r=s.sitting;
    if(!r||r.outcome||!r.timed||timer===null)return;
    const was=r.remaining;
    r.remaining=Math.max(0,Math.ceil((deadline-performance.now())/1000));
    if(!r.remaining){finish('timeout');return}
    if(was===r.remaining)return;
    const display=$('remaining');
    if(display){
      display.textContent=clock(r);
      display.classList.toggle('urgent',r.remaining<=30);
    }
    if(r.remaining%15===0)save();
    if([60,30,10].includes(r.remaining))cue('select');
  }
  function pause(){
    if(!E.pending(s))return;
    tick();stopClock();save();
  }
  function run(){
    if(box.open&&E.pending(s)&&s.sitting.timed&&!reading&&!document.hidden&&timer===null){
      deadline=performance.now()+s.sitting.remaining*1000;
      timer=setInterval(tick,250);
    }
  }
  function finish(method){
    stopClock();
    if(!E.decideSession(s,method)){run();return}
    save();render();reading=false;
    draw('[data-cmd="close"]',true);cue('vote');
  }
  function open(){
    if(box.open||(s.phase==='end'&&!s.sitting))return;
    opener=document.activeElement;
    tab='floor';selected='labor';notice='';reading=false;minute=null;
    if(E.pending(s)&&Chamber.tally(s.sitting).absent)selected='core';
    draw(null,true);box.showModal();box.scrollTop=0;run();cue('paper');
  }
  function leave(){
    const refresh=!!s.sitting;
    pause();box.close();
    if(refresh)render();
    const target=opener?.isConnected&&opener!==document.body?opener:
      document.querySelector('#dossier .session-link,#side .session-link,[data-act="house"]');
    target?.focus({preventScroll:true});
  }
  function selectBloc(id){
    if(!Chamber.member(id))return;
    selected=id;tab='floor';
    draw('#negotiator');
    if(window.matchMedia('(max-width:760px)').matches)$('negotiator')?.scrollIntoView({block:'nearest'});
  }
  function advance(action){
    const r=s.sitting;
    const before=Chamber.tally(r);
    if(!Chamber.attempt(r,action)){
      notice='No meetings remain. Call the vote.';draw('[data-cmd="vote"]',true);return;
    }
    const now=Chamber.tally(r);
    const change=now.yes-before.yes;
    notice=Chamber.describe(r,action)+(change?' · '+sign(change)+' votes.':'.');
    if(action.startsWith('proof/')&&!r.evidence&&r.procedure>=3)notice+=' The morning papers will print a correction. Press trust −2.';
    if(now.absent&&!before.absent){
      selected='core';tab='floor';
      notice=`The presidential bench splits. ${now.absent} deputies have stepped outside.`;
    }else if(!now.absent&&before.absent){
      notice=`All ${before.absent} abstaining deputies are back. ${now.yes} votes in favor.`;
    }
    if(!now.left)notice+=' No meetings left.';
    cue(action.startsWith('drop/')?'paper':'stamp');
    save();
    const focus=!now.left?'[data-cmd="vote"]':tab==='floor'?'#negotiator':`[data-cmd="${tab}"]`;
    draw(focus,true);
  }
  function command(a){
    if(a==='close'){leave();return}
    if(a.startsWith('bread/')&&!s.history.length){
      leave();perform('pick'+a.slice(-1),true);return;
    }
    tick();
    if(s.sitting?.outcome){
      if(a.startsWith('review/'))visit(Number(a.slice(7)));
      else if(a==='verdict'){minute=null;draw('[data-cmd="review/0"]',true);cue('paper')}
      else if(minute!==null&&a.startsWith('bloc/'))selectBloc(a.slice(5));
      return;
    }
    if(a==='begin'||a==='free'){
      if(s.sitting)return;
      s.sitting=Chamber.create(s,a==='begin');
      if(!s.sitting)return;
      save();draw('[data-cmd="floor"]',true);run();cue('paper');return;
    }
    if(!E.pending(s))return;
    if(a==='guide'){
      if(!reading)pause();
      if(s.sitting.outcome)return;
      reading=!reading;draw('[data-cmd="guide"]',true);run();return;
    }
    if(reading)return;
    if(a.startsWith('bloc/')){cue('select');selectBloc(a.slice(5));return}
    if(a.startsWith('resolve/')){finish(a.slice(8));return}
    if(a.includes('/')){advance(a);return}
    if(!['floor','vote','force','proof','press'].includes(a))return;
    tab=a;notice='';
    draw(`[data-cmd="${a==='force'?'vote':a}"]`,true);cue('paper');
  }
  box.addEventListener('click',e=>{
    const node=e.target.closest('[data-cmd],[data-bloc],[data-media],[data-exhibit]');
    if(!node||node.disabled)return;
    const d=node.dataset;command(d.cmd||(d.bloc?'bloc/'+d.bloc:d.media?'media/'+d.media:'proof/'+d.exhibit));
  });
  box.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(!s.history.length&&/^[abc]$/i.test(e.key)){
      e.preventDefault();command('bread/'+'abc'.indexOf(e.key.toLowerCase()));return;
    }
    if(e.target.dataset.bloc&&['Enter',' '].includes(e.key)){
      e.preventDefault();command('bloc/'+e.target.dataset.bloc);return;
    }
    const key=e.key.toLowerCase();
    if(s.sitting?.outcome&&minute!==null){
      if(key==='arrowleft'||key==='arrowright'){
        e.preventDefault();visit(minute+(key==='arrowleft'?-1:1));
      }else if(/^[1-6]$/.test(key)){
        e.preventDefault();selectBloc(Chamber.tally(s.sitting).blocs[Number(key)-1].id);
      }
      return;
    }
    if(!E.pending(s))return;
    if(reading&&key!=='?')return;
    const shortcut={f:'floor',e:'proof',p:'press',v:'vote','?':'guide'}[key];
    if(shortcut){e.preventDefault();command(shortcut)}
    if(/^[1-6]$/.test(key)){
      e.preventDefault();command('bloc/'+Chamber.tally(s.sitting).blocs[Number(key)-1].id);
    }
  });
  box.addEventListener('cancel',e=>{e.preventDefault();leave()});
  document.addEventListener('visibilitychange',()=>{if(box.open)document.hidden?pause():run()});
  window.addEventListener('pagehide',()=>{if(box.open)pause()});
  window.addEventListener('pageshow',run);
  return {open,context,partners,partnerAdvice,voteRecord,electionFile};
})();

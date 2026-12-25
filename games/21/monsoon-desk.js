/* The chart room shares the dispatch desk's modal and campaign controller. */
(() => {
  'use strict';
  const M=window.Monsoon,G=window.Sea,{ports:P,goods:W,captains:C}=G;
  const {icon:I}=window.Ink;
  function comparison(s,v,q,ui){
    const {button,signed}=ui,{r,g}=q;
    const coastal=G.route(s,v,r.to);
    const local=G.prices(s,r.from,g),away=G.prices(s,r.to,g);
    const next=s.turn<G.maxTurn&&s.works.charts?G.prices(s,r.to,g,s.turn+1):null;
    const cargo=[...new Set(v.cargo.map(l=>l.g))].filter(k=>k!==g);
    const note=next?'Next sell '+next.sell+' before new deliveries, rival activity or favor changes.':'Prices change after each crossing.';
    return `<div class="ms-compare"><b>${I('shop',16)} Private trade today</b>
      <div class="ms-rate"><span>${W[g].name}</span><b>Buy ${local.buy} → Sell ${away.sell}</b></div>
      ${cargo.map(k=>`<div class="ms-rate"><span>${W[k].name} aboard</span><b>Sell ${G.prices(s,r.to,k).sell}</b></div>`).join('')}
      <p class="fine">${P[r.to].name}${away.percent?' · '+signed(away.percent)+'% on '+W[g].name.toLowerCase():''}. ${note}</p>
      ${button('free:'+r.to,'Coastal route · '+coastal.duration+(coastal.duration===1?' turn':' turns')+' · '+coastal.risk+'% delay '+I('right',13),'plain-link')}
    </div>`;
  }
  function show(s,v,order,ui){
    const {button,disable,esc,unique,cash,signed,popup}=ui;
    const phase=M.phase(s.turn),sky=M.phases[phase];
    const late=s.turn===G.maxTurn;
    const body=`<div class="ms-sky">${window.MonsoonSky(phase,unique())}</div>
      <div class="ms-tide"><strong>${I(sky.icon,18)} ${sky.name}</strong>${button('mday:'+s.turn,I('book',15)+' Tide table '+I('right',12),'ms-table')}</div>
      <p class="ms-story">${sky.story}</p>`;
    if(v.voyage){
      const a=v.voyage;
      const bill=a.pact?`<p><b>${esc(a.pact.name)}</b> · ${a.pact.lots} × ${W[a.pact.g].name}<br>${a.pact.pay} ducats on delivery · ${a.pact.bond} held in bond</p>
        <p>${a.hit&&!a.pact.grace?'The rush deadline passed.':a.pact.grace?'One storm delay accepted before the vote.':'Rush order due without delay.'}</p>`:'';
      popup('monsoon','Monsoon · '+C[v.id].ship,'At sea for '+P[a.to].name,body+
        `<div class="note">${a.current?esc(a.current.name)+' · '+(a.premium?'Insured for '+a.premium+' ducats':'Uninsured'):'Coastal passage'}${bill}
        ${a.stolen?'<p>The pirates took one lot of '+W[a.stolen].name.toLowerCase()+'.</p>':''}
        ${a.replaced?'<p>Insurance replaced one lot of '+W[a.replaced].name.toLowerCase()+'.</p>':''}</div>
        <p>New orders open on arrival.</p>`+
        (a.current&&a.started===s.turn?button('recall','Recall ship · refund '+a.total+' ducats','outline wide'):'')+
        button('close','Return to ship','primary'));
      return;
    }
    const {offer,insured}=order,q=M.quote(s,v,offer,insured);
    const {r,pact,offers,cover}=q;
    const heading=P[v.port].name+' → '+P[r.to].name;
    const atRisk=pact?.g==='fruit'&&v.cargo.some(l=>l.g==='fruit'&&s.turn+1-l.turn>=(s.works.ice?5:3));
    const choice=(key,name,detail)=>button('mpact:'+key,`<b>${name}</b><span>${detail}</span>`,
      'ms-option','aria-pressed="'+(offer===key)+'"');
    const terms=pact?`<div class="ms-contract">
        <div class="ms-buyer"><b>${pact.name}</b>${cash(pact.pay)}</div>
        <p>${pact.story}</p>
        <div><b>${pact.lots} × ${W[pact.g].name}</b> · +1 favor${pact.renown?' · +'+pact.renown+' renown':''}</div>
        <p class="fine">${late?'The vote closes the docks this turn. No delays accepted.':pact.grace?'One storm delay accepted.':'Rush order. Any delay breaks the pact.'} Deliver in full by the vote or forfeit the ${q.stake}-ducat bond and 1 favor. Keep any unsold cargo.</p>
        ${atRisk?'<p class="warn">A delay will spoil oranges already aboard.</p>':''}
        ${late?'':'<p class="fine">Delivery lowers the local price for up to two turns. A shortfall lifts it.</p>'}
      </div>`:`<div class="ms-contract"><b>Independent passage</b><p>Keep all sales in your own hands. ${v.cargo.length?v.cargo.length+(v.cargo.length===1?' lot aboard.':' lots aboard.'):'Your hold is empty.'}</p>
        ${button('tab:market','Load goods in Market '+I('right',14),'plain-link')}</div>`;
    const policy=button('mcover',`${window.MonsoonSeal(cover,unique())}
      <span><b>Pirate insurance ${q.premium?'· '+q.premium+' ducats':''}</b>
      <span>${q.premium?'Replace one stolen lot at sea. Storm delays are excluded.':'Load a lot to insure your cargo.'}</span></span>
      <i>${cover?I('check',15):''}</i>`,'ms-cover','aria-pressed="'+cover+'" '+disable(!q.premium));
    const bill=`<div class="ms-bill" aria-live="polite">
      ${pact?`<div><span>${q.added?'Buy '+q.added+' × '+W[q.g].name+' at '+q.buy:'Use cargo aboard'} · Bond ${q.stake}</span><b>${q.cost+q.stake}</b></div>`:''}
      ${cover?'<div><span>Insurance premium</span><b>'+q.premium+'</b></div>':''}
      <div><strong>Due now · ${s.gold} in hand</strong>${cash(q.total)}</div>
      ${pact?`<div class="ms-profit"><span>Pact profit · bond returned</span><b class="${q.margin<0?'warn':''}">${signed(q.margin)}</b></div>`:''}
      </div>`;
    const sail=q.bad?button(v.hull<25?'repair':'tab:market',esc(q.bad)+' '+I('right',17),'primary warning'):
      button('msail',I('sail',22)+' Sail to '+P[r.to].name+' '+I('arrow',18),'primary');
    const summary=body+`<div class="ms-risk"><span>${I('clock',16)} 1 turn</span><span>${I('storm',17)} ${r.risk}% delay</span><span>${I('flag',17)} ${q.premium?r.raid:0}% raid</span></div>
      <p class="fine">${r.withWind?'With the current':'Against the current · higher risk'}. Raiders take one random lot. A squall costs hull and one turn.</p>
      ${r.modifiers?'<p class="fine"><b>'+r.modifiers+'</b> · included above</p>':''}`;
    const choices=`<div class="ms-choices" role="group" aria-label="Passage terms">${choice('free','Free sail','Your cargo')}${choice('supply','Supply pact','1 lot · '+offers[0].pay+' ducats')}${choice('rush','Rush pact','2 lots · '+offers[1].pay+' ducats')}</div>`;
    popup('monsoon','Monsoon · '+C[v.id].ship+' · '+r.current.name,heading,
      `<div class="ms-layout"><section>${summary}</section>
        <section class="ms-sign">${choices}${terms}${policy}${bill}${sail}</section>
        ${comparison(s,v,q,ui)}</div>`);
  }
  window.MonsoonDesk=show;
})();

/* The same order book supplies forecasts, price negotiations and settlement. */
(() => {
  'use strict'
  const S=Sim,E=Engineering,M=S.currency
  const txt=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const count=n=>n.toLocaleString('en-US')
  const btn=(act,body,c='',off=false)=>'<button type="button" class="'+c+'" data-a="'+act+'" '+(off?'disabled ':'')+'>'+body+'</button>'
  const row=(k,v,c='')=>'<div class="row '+c+'"><span>'+k+'</span><strong>'+v+'</strong></div>'
  const total=(xs,key)=>xs.reduce((n,x)=>n+x[key],0)
  const screen=(key,name)=>'<canvas width="224" height="158" class="book-product" data-id="'+key+'" role="img" aria-label="'+txt(name)+'"></canvas>'
  function strip(s){
    const q=S.orders(s)
    return btn('forecast',icon('date',26)+'<span><b>Quarter forecast</b><small>'+count(q.units)+' shipments · '+count(q.lost)+' unfilled</small></span><strong class="'+(q.end<0?'negative':'')+'">'+M(q.end)+' closing cash</strong>'+line('right',17),'book-strip')
  }
  function shipment(s,x){
    const p=x.p,retail=x.sold-x.reserved
    const warn=x.unfilled?'Short by '+count(x.unfilled)+' · '+(p.turn===s.turn?'First batches are manual':p.auto?'Check capacity and cash':'Automatic batches off'):null
    return '<details class="book-line"><summary><span>'+txt(p.name)+'<small>'+(warn||count(x.club)+' direct · '+count(x.sold-x.club)+' through dealers')+'</small></span><b>'+count(x.sold)+' / '+count(x.demand)+'</b><strong>'+M(x.amount)+'</strong></summary>'+
      '<div class="book-breakdown">'+row('In stock',count(p.stock))+row('Automatic batch',count(x.build)+' units · '+M(x.cost))+
      (p.pilot&&x.reserved?row(txt(Pilots.buyers[p.pilot.client].name),count(x.reserved)+' × '+M(p.pilot.price)):'')+
      row('Other sales',count(retail)+' × '+M(p.price))+row('Stock left',count(p.stock+x.build-x.sold))+
      row('Cash from sales less new builds',M(x.amount-x.cost),x.amount<x.cost?'negative':'')+'</div></details>'
  }
  function outlook(s){
    const q=S.orders(s),auto=total(q.lines,'cost'),built=total(q.lines,'build')
    const capacity=S.capacity(s)-s.used
    const risk=q.end<0?'Closing now will bankrupt the company. You can still change prices and production.':
      q.lost?count(q.lost)+' orders will go unfilled. Open a product below to see why.':
      !q.lines.length?'There are no active products. Rent and salaries still come due.':'There is enough stock and funding for all expected orders.'
    return '<div class="book-layout"><section class="book-receipt">'+
      '<div class="eyebrow">'+S.date(s)+' · Estimate</div><h2>'+txt(s.company)+'</h2>'+
      row('Opening cash',M(s.cash+s.spent))+row(s.spent<0?'Already received':'Already spent',M(-s.spent))+
      row('On hand',M(s.cash),'book-rule')+row('Automatic production',M(-auto))+row('Sales receipts',M(q.sales))+row('Rent and payroll',M(-q.fixed))+
      row('Closing cash',M(q.end),'book-rule book-end '+(q.end<0?'negative':''))+
      row('Net change',M(q.profit),q.profit<0?'negative':'')+row('Research earned','+'+count(S.points(s))+' RP')+
      '<p class="'+(q.end<0?'negative':'')+'">'+risk+'</p></section>'+
      '<section class="book-orders"><div class="eyebrow">Dispatch list · newest first</div><h2>'+count(q.units)+' shipments</h2>'+
      '<p>Automatic batches use '+count(built)+' of '+count(capacity)+' free assembly slots. The factory needs cash before it collects any sales.</p>'+
      (q.lines.length?'<div class="book-columns"><span>Model</span><span>Ships / orders</span><span>Revenue</span></div>'+q.lines.map(x=>shipment(s,x)).join(''):
        btn('tab:0','Design a machine '+line('arrow',17),'secondary full'))+
      (q.direct?'<p>'+count(q.direct)+' shipments go direct to specialists, including '+count(total(q.lines,'reserved'))+' at signed prices.</p>':'')+
      '<div class="actions">'+btn('close','Back','secondary')+(q.lines.length?btn('tab:1','Production','secondary'):'')+btn('advance',q.end<0?'Close at a loss':'Sell this quarter '+line('next',16),'primary')+'</div></section></div>'
  }
  function scenario(s,p){
    const state={...s,draft:p},a=S.info(state,p)
    const max=S.maxBatch(state,p,S.fee(state)),n=Math.min(max,Math.max(1,a.demand))
    const preview=a.compatible&&n?Premiere.preview(state,p,n):null
    return {p,a,n,preview}
  }
  function comparison(s,desk){
    const reference=s.reference||desk.initial
    const source=s.reference?'Saved design':'At desk entry'
    const left=scenario(s,reference),right=scenario(s,s.draft)
    const block=(q,id,label)=>'<div class="proof-card">'+screen(id,q.p.name)+'<div><div class="eyebrow">'+label+'</div><h2>'+txt(q.p.name)+'</h2><p>'+txt(S.types[q.p.type][0])+' · '+txt(E.styles[q.p.style||'demo'][0])+'</p></div></div>'
    function pair(label,get,format=txt,prefer=0){
      const a=get(left),b=get(right)
      const direction=prefer*Math.sign(b-a)
      const cls=!Number.isFinite(direction)||!direction?'':direction>0?'positive':'negative'
      const display=v=>v==null?'—':format(v)
      return '<div class="proof-row"><span>'+txt(label)+'</span><strong>'+display(a)+'</strong><strong class="'+cls+'">'+display(b)+'</strong></div>'
    }
    const a=left.a,b=right.a
    const locked=s.products[0]?.turn===s.turn
    const label=locked?'You have launched this quarter. Demand figures assume a fresh launch at today’s market conditions.':
      !a.compatible||!b.compatible?'Repair board conflicts to get a production quote.':'Each estimate uses the suggested first batch and includes the rest of the company. A dash means you cannot fund a launch now.'
    return '<div class="proof-top">'+block(left,s.reference?'reference':'initial',source)+block(right,'draft','Current draft')+'</div>'+
      '<div class="proof-table">'+pair('Unit cost',q=>q.a.cost,M,-1)+pair('Retail price',q=>q.p.price,M)+pair('Unit margin',q=>q.a.margin,M,1)+
      pair('Dealer orders',q=>q.a.ordinary,count,1)+pair('Direct orders',q=>q.a.direct,count,1)+
      pair('First batch',q=>q.preview?q.n:null,count)+pair('Ships',q=>q.preview?.first.sold,count,1)+
      pair('Closing cash',q=>q.preview?.plan.end,M,1)+'</div>'+
      '<details class="detail"><summary>Hardware and workload scores</summary><div class="proof-table">'+
        E.sockets.map((k,i)=>pair(E.labels[i],q=>Desk.label(s,q.p,k))).join('')+
        pair('Power left',q=>q.a.bench.limit-q.a.bench.watts,v=>v+' W',1)+pair('Cooling left',q=>q.a.bench.cooling-q.a.bench.heat,v=>v+' W',1)+
        Object.entries(E.scores).map(([k,name])=>pair(name,q=>q.a.bench[k],count,1)).join('')+
        pair('Audience',q=>q.a.bench.niche)+pair('Audience fit',q=>q.a.bench.specialty,count,1)+'</div></details>'+
      '<p class="proof-foot">'+label+' You can save one reference per company. Both sides use current wages, tooling and prices.</p>'+
      '<div class="actions proof-buttons">'+btn('close','Back to desk','secondary')+btn('usepattern','Use left design','secondary')+btn('pinpattern',s.reference?'Replace saved design':'Save current draft','primary')+'</div>'
  }
  globalThis.Books={outlook,strip,comparison}
})()

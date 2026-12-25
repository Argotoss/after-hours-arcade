/* A final dealer circular compares the machines actually shipped in a sale. */
(() => {
  'use strict'
  const S=Sim,R=Rivalry,M=S.currency
  const txt=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const count=n=>n.toLocaleString('en-US')
  const btn=(act,body,c)=>'<button type="button" class="'+c+'" data-a="'+act+'">'+body+'</button>'
  const verdict=r=>r.draw?'A dead heat':r.win?'You won the shipment race':'Your rival shipped more'
  const heads=['The last order slips are in','The clearance signs come down','The stopwatches go back in their boxes']
  const values=(title,x)=>'<div><small>'+title+'</small><b>'+x+'</b></div>'
  function alert(s){
    const r=R.outcome(s)
    if(!r?.fresh||s.over||s.won)return ''
    return btn('rounds',icon(r.win?'star':'market',32)+'<span class="war-intro"><small>Price war over · '+txt(s.rivals[r.last.rival].name)+'</small><b>'+verdict(r)+' · '+count(r.units)+' to '+count(r.rivalUnits)+'</b></span><span class="war-button">See results '+line('right',17)+'</span>','price-alert '+(r.win?'answered':''))
  }
  function chart(result){
    const max=Math.max(1,...result.rounds.map(e=>Math.max(e.price,e.retail)))
    const track=(v,klass)=>'<div class="bid-price"><i class="'+klass+'" style="width:'+100*v/max+'%"></i><b>'+M(v)+'</b></div>'
    return '<div class="bid-chart"><div class="bid-key"><span>Your price</span><span>Rival price</span></div>'+
      result.rounds.map(e=>'<div class="bid-pair"><time>'+S.date({turn:e.turn})+'</time><div>'+track(e.retail,'home')+track(e.price,'away')+'</div></div>').join('')+'</div>'
  }
  function offer(s,r){
    if(!r.fresh||r.p.price===r.opening||r.p.retired||s.event||s.over||s.won)return ''
    const replacement={...r.p,price:r.opening}
    const next={...s,products:s.products.map(p=>p===r.p?replacement:p)}
    const now=S.orders(s),future=S.orders(next)
    return '<div class="bid-relist"><p>With the current '+M(r.p.price)+' price, the company closes this quarter at <b>'+M(now.end)+'</b>. Returning to the pre-sale price would leave <b>'+M(future.end)+'</b>.</p>'+btn('relist:'+r.p.id,'Restore '+M(r.opening)+' retail','secondary')+'</div>'
  }
  function report(s,r){
    const rival=s.rivals[r.last.rival].name
    return '<div class="bid-result"><div class="eyebrow">'+txt(r.p.name)+' · '+txt(rival)+' · '+r.rounds.length+' quarters</div>'+
      '<h2>'+heads[r.last.rival]+'</h2><p>'+verdict(r)+'. '+txt(r.p.name)+' shipped <b>'+count(r.units)+'</b> units against <b>'+count(r.rivalUnits)+'</b> for '+txt(rival)+'. '+(r.win?'Victory earns two reputation points, up to 100.':'')+'</p>'+
      chart(r)+(r.receipts!=null?'<div class="war-math">'+values('Receipts',M(r.receipts))+values('Promotions',M(r.fees))+values('Specialist sales',count(r.direct))+values('Dealer sales',count(r.units-r.direct))+'</div>':'')+offer(s,r)+'</div>'
  }
  function archive(s){
    const results=(s.war?.history||[]).map((_,i)=>R.outcome(s,i)).filter(Boolean)
    const recent=results.shift()
    return (recent?report(s,recent):'')+
      results.map(r=>'<details class="detail"><summary>'+S.date({turn:r.last.turn})+' · '+txt(r.p.name)+' vs. '+txt(s.rivals[r.last.rival].name)+'</summary>'+report(s,r)+'</details>').join('')+
      '<div class="eyebrow">Recent rounds · '+(s.war?.wins||0)+' price wars won</div>'+Trading.rows(s)+
      '<div class="actions">'+btn('close','Back','secondary')+btn('tab:1','Manage production','primary')+'</div>'
  }
  function restore(s,id){
    const r=R.outcome(s)
    if(!r?.fresh||r.p.id!==id||r.p.retired||r.p.price===r.opening||s.event||s.over||s.won)return false
    r.p.price=r.opening
    S.log(s,r.p.name+' returns to its pre-sale price of '+M(r.p.price)+'.','market')
    return true
  }
  globalThis.Circular={archive,alert,restore}
})()

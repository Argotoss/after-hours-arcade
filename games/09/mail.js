/* Purchase enquiries are a window onto the same offers the simulator signs. */
(() => {
  'use strict'
  const P=Pilots,E=Engineering,S=Sim,M=S.currency
  const txt=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const count=n=>n.toLocaleString('en-US')
  const btn=(act,body,c='',off=false,attrs='')=>'<button type="button" class="'+c+'" data-a="'+act+'" '+(off?'disabled ':'')+attrs+'>'+body+'</button>'
  const cuts=[
    '<path d="M17 7v7m8-7v7m8-7v7m8-7v7M17 42v7m8-7v7m8-7v7m8-7v7M6 17h7m-7 8h7m-7 8h7m-7 8h7m30-24h7m-7 8h7m-7 8h7m-7 8h7M13 13h30v30H13zM19 19h18v18H19z"/><path d="M23 27h10m-5-5v11"/>',
    '<path d="M7 29h5l4-11 5 19 6-29 5 40 6-33 4 22 3-8h4M7 9h11M7 47h11M41 9h8M41 47h8"/>',
    '<path d="M6 40 19 19l8 13 9-22 14 30H6zm2 6h40M32 20l5 4 3-4M7 12l5-3 5 3M28 34l2 6"/>',
    '<path d="M7 35h42L39 45H17zM19 35V24h19v11M28 24V11M20 18a11 11 0 0 1 0-13m16 0a11 11 0 0 1 0 13M13 21a18 18 0 0 1-3-15m36 0a18 18 0 0 1-3 15M8 50l10-2 10 2 10-2 10 2"/>',
    '<path d="M12 9h32l-3 7 3 19H12l3-19zM13 16h30M12 35l-4 9h40l-4-9M8 44v5h40v-5M19 29h7v-4h5v-3h6M16 40h8m10 0h1m4 0h1"/>',
    '<path d="M8 25h40v20H8zM15 25v-6h26v6M20 19V9h16v10M12 39h32M15 32h6m4 0h3m8 0h5M28 45v5h16"/>'
  ]
  function stamp(n){
    const c=P.buyers[n].ink
    return '<svg class="mail-stamp" viewBox="0 0 64 76" aria-hidden="true" color="'+c+'"><path fill="currentColor" d="M2 2h60v72H2z"/><path fill="none" stroke="#fff5d9" stroke-width="4" stroke-dasharray="2 4" d="M1 1h62v74H1z"/><g transform="translate(4 4)" fill="none" stroke="#fff5d9" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+cuts[n]+'</g><path stroke="#fff5d9" stroke-width="2" d="M9 60h46M9 66h24m4 0h18"/></svg>'
  }
  function letter(s,client){
    const p=s.draft,offer=P.inspect(s,p,client),{buyer,prior,price,qty,checks,signed,ready}=offer
    const page=P.buyers.map((b,i)=>{
      const q=P.inspect(s,p,i)
      return btn('letter:'+i,stamp(i)+'<span><b>'+b.name+'</b><small>'+(q.prior?P.status(s,q.prior):q.signed?'Ready to sign':q.ready?'Hardware ready':count(q.qty)+' units · up to '+M(q.price))+'</small></span>','mail-index-row '+(i===client?'on':''),false,'aria-pressed="'+(i===client)+'"')
    }).join('')
    const sheet='<div class="mail-letter" style="--post:'+buyer.ink+'"><div class="mail-address"><div><div class="eyebrow">'+S.date(s)+' · '+S.types[p.type][0]+'</div><h2>'+buyer.name+'</h2><i>'+buyer.tag+'</i></div>'+stamp(client)+'</div>'+
      '<blockquote>“'+buyer.ask+'”</blockquote><div class="mail-totals"><b>'+count(qty)+' machines</b><strong>Up to '+M(price)+' each</strong></div>'+
      (prior?'<p>'+txt(P.progress(s,prior))+' with '+txt(prior.name)+'. Each buyer orders once per product line.</p>'+btn('review:'+s.products.indexOf(prior),'View launch record '+line('right',16),'secondary full'):
      '<div class="mail-criteria">'+checks.map(([slot,label,ok])=>btn('request:'+client+':'+slot,'<span>'+(ok?line('check',16):'<i></i>')+txt(label)+'</span>'+line('right',16),'mail-rule '+(ok?'met':''))).join('')+'</div>'+
      '<p>Choose <b>Specialist preview</b> at or below the budget. Signed orders ship first at the launch price, even during a price war. You have two selling quarters.</p>'+
      (signed?'<div class="mail-seal">Ready to sign at '+M(p.price)+'</div>':'')+
      (ready&&!signed?btn('prepare:'+client,'Plan specialist preview · '+M(Math.min(price,p.price)),'primary full'):btn('request:'+client+':'+(checks.find(x=>!x[2])?.[0]||'card'),signed?'Back to the board':'Work on this request '+line('arrow',18),'primary full')))+'</div>'
    return '<div class="mail-layout"><div class="mail-index">'+page+'</div>'+sheet+'</div>'
  }
  function dock(s,desk){
    const p=s.draft,n=desk.client??E.board(p).card
    const {buyer,prior,price,qty,checks,signed,ready}=P.inspect(s,p,n)
    const next=checks.find(x=>!x[2])
    const label=prior?P.status(s,prior):signed?'Ready to sign at launch':ready?'Choose specialist preview':next[1]
    return '<section class="panel bd-mail">'+
      '<div class="mail-summary">'+stamp(n)+'<div><div class="eyebrow">Buyer request</div><h2>'+buyer.name+'</h2><p>'+count(qty)+' machines · budget '+M(price)+' each</p></div></div>'+
      '<div class="mail-step"><b>'+txt(label)+'</b>'+btn('letter:'+n,'Read letter '+line('right',15),'link')+'</div>'+
      (desk.client!=null?'<div class="mail-track">'+checks.map(([,label,met])=>'<span class="'+(met?'met':'')+'">'+(met?line('check',13):'○')+txt(label)+'</span>').join('')+btn('unfollow','Unpin','link')+'</div>':'')+'</section>'
  }
  function booking(s,p,info){
    const a=P.inspect(s,p,E.board(p).card,info.bench)
    if(a.prior||!a.ready)return ''
    return '<div class="mail-promise">'+stamp(a.client)+'<div><b>'+txt(a.buyer.name)+'</b><p>'+(a.signed?count(info.reserved)+' of the direct orders are reserved at '+M(p.price)+' each for two quarters.':'Book a specialist preview at '+M(a.price)+' or less to secure '+count(a.qty)+' direct orders.')+'</p></div></div>'
  }
  globalThis.BuyerMail={letter,dock,booking}
})()

/* One dealer circular per quarter. Pricing previews use the settlement rules. */
(() => {
  'use strict'
  const S=Sim, R=Rivalry, money=S.currency, L=line
  const txt=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const count=n=>n.toLocaleString('en-US')
  const hues=['#65a7a4','#f39e48','#a491c4']
  const choiceName={hold:'Held',undercut:'Undercut',bundle:'Bundle',niche:'Specialist', '':'No response'}
  const logos=[
    '<path d="M1 4h13v6H9v13H4V10H1zM14 4h13v6h-4v13h-5V10h-4z"/>',
    '<path d="M13 1L26 12 13 24 2 12z"/><path d="M13 1v23M2 12h24" stroke="var(--rival)" stroke-width="2"/><path d="M13 22h2v3h4v3h-5v-2h-1z"/>',
    '<path d="M1 3h7l5 13L20 3h7L16 25h-6z"/><path fill="#fff3cd" d="M14 1h6l-6 7h3l-6 8 2-6h-3z"/>'
  ]
  function logo(i){return '<svg class="trademark" viewBox="0 0 28 28" aria-hidden="true" fill="#282532">'+logos[i]+'</svg>'}
  function target(s){return s.products.find(p=>p.id===s.war?.active?.id&&!p.retired)}
  function current(s){
    const p=target(s)
    if(!p||s.over||s.won)return null
    const offer=R.offer(s,p)
    return offer?{p,offer,i:s.war.active.rival}:null
  }
  function banner(s){
    const war=current(s)
    if(!war)return Circular.alert(s)
    const {p,offer:a,i}=war
    return '<button type="button" class="price-alert '+(a.response?'answered':'')+'" data-a="war" style="--rival:'+hues[i]+'">'+logo(i)+
      '<span class="war-intro"><small>Price war · Round '+a.round+'</small><b>'+txt(a.rival)+' offers the '+txt(a.model)+' for '+money(a.price)+'</b></span>'+
      '<span class="war-ship">'+txt(p.name)+' · '+money(p.price)+'<small>'+(a.response?txt(a.response):Math.round(a.factor*100)+'% of dealer demand')+'</small></span>'+
      '<span class="war-button">'+(a.response?'View terms':'Respond')+' '+L('right',17)+'</span></button>'
  }
  function rows(s,n=24){
    const items=s.war?.history?.slice(0,n)||[]
    if(!items.length)return ''
    return '<div class="war-log">'+items.map(h=>{
      const p=s.products.find(v=>v.id===h.id),r=s.rivals[h.rival]
      return '<div class="war-log-row"><div><small>'+S.date({turn:h.turn})+' · '+txt(choiceName[h.key])+'</small><b>'+txt(p.name)+' vs. '+txt(r.name)+'</b></div><div><small>Our price / theirs</small><b>'+money(h.retail)+' / '+money(h.price)+'</b></div><div><small>Shipments</small><b>'+count(h.units)+' / '+count(h.rivalUnits)+'</b></div></div>'
    }).join('')+'</div>'
  }
  function estimate(s,p,key){
    const q={...p}
    const preview={...s,products:s.products.map(model=>model===p?q:model),war:{...s.war,active:{...s.war.active}},log:[]}
    if(key&&!R.respond(preview,q.id,key))return null
    const flow=S.orders(preview)
    const line=flow.lines.find(x=>x.p===q)
    return {...line,end:flow.end,profit:flow.profit,margin:S.info(preview,q).margin}
  }
  function panel(s){
    const war=current(s)
    if(!war)return ''
    const {p,offer:a,i}=war, info=S.info(s,p), q=estimate(s,p),remaining=a.remaining
    const forecast='<div class="war-math"><div><small>Dealer orders</small><b>'+count(info.ordinary)+'</b></div><div><small>Specialists</small><b>'+count(info.direct)+'</b></div><div><small>Can ship</small><b>'+count(q.sold)+' / '+count(q.demand)+'</b></div><div><small>Closing cash</small><b class="'+(q.end<0?'negative':'')+'">'+money(q.end)+'</b></div></div>'
    const actions=a.response?'<div class="war-set">'+L('check',24)+'<span><b>'+txt(a.response)+'</b><br>Terms set for this quarter. Change retail in Production.</span></div>':
      '<div class="war-actions">'+a.actions.map(c=>{
        const plan=c.disabled?null:estimate(s,p,c.key)
        return '<button type="button" class="option" data-a="bid:'+p.id+':'+c.key+'" '+(c.disabled?'disabled':'')+'>'+
          '<span class="war-cost"><b>'+txt(c.label)+'</b><strong>'+(c.cost?money(c.cost):'Free')+'</strong></span>'+
          '<span>'+txt(c.description)+'</span>'+(plan?
          '<small class="'+(plan.end<0||plan.margin<0?'negative':'')+'">'+count(plan.sold)+' ship · '+money(plan.margin)+' retail margin · '+money(plan.end)+' closing cash</small>':'<small>'+(c.cost>s.cash?'Insufficient cash':'Unavailable')+'</small>')+'</button>'
      }).join('')+'</div>'
    return '<div class="war-panel" style="--rival:'+hues[i]+'"><div class="war-showdown">'+
      '<div class="war-rival">'+logo(i)+'<div><small>'+txt(a.rival)+' · '+txt(a.model)+'</small><strong>'+money(a.price)+'</strong></div></div>'+
      '<div class="war-home"><div><small>'+txt(p.name)+' · Retail</small><strong>'+money(p.price)+'</strong></div><canvas class="war-machine" width="224" height="158" data-id="'+s.products.indexOf(p)+'"></canvas></div></div>'+
      '<div class="war-story"><div class="eyebrow">'+S.date(s)+' · Round '+a.round+' of '+(a.round+remaining-1)+'</div><h2>'+txt(a.headline)+'</h2><p>'+txt(a.body)+'</p></div>'+
      forecast+actions+'<p class="war-fine">Closing cash includes the entire company. Dealer discounts leave specialist orders untouched. '+(a.response?'':'Pick one response, or advance to accept current demand.')+'</p>'+
      '<div class="actions"><button type="button" class="secondary" data-a="tab:1">Production</button><button type="button" class="primary" data-a="close">Back to the company '+L('arrow',18)+'</button></div>'+
      (s.war.history.length?'<details class="detail"><summary>Recent rounds</summary>'+rows(s,5)+'</details>':'')+'</div>'
  }
  globalThis.Trading={banner,panel,current,rows}
})()

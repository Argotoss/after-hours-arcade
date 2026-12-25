(() => {
'use strict'
const S=Sim, $=id=>document.getElementById(id), modal=$('modal'), money=S.currency, I=icon, L=line
const esc=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const key='the-company.1975.v1', backup=key+'.checkpoint',original=key+'.before-desk'
let s=S.fresh(), tab=0, sound=false, saved=true, qty=1, timer, popup='', chartKey='cash', frame=0, animation
let desk=null, customBatch=false, opener=null, importCandidate=null
const E=Engineering
function enterDesk(selected='card'){
  if(!desk)desk={selected,initial:Desk.clone(s.draft),undo:[],redo:[],client:s.pinnedBuyer}
  desk.selected=selected;tab=0;close();render();window.scrollTo(0,0);cue('part')
}
function remember(){
  if(!desk)return
  desk.undo.push(Desk.clone(s.draft))
  if(desk.undo.length>60)desk.undo.shift()
  desk.redo=[]
}
function setSocket(k,focusTray=false){
  if(!desk||!E.sockets.includes(k))return
  desk.selected=k;render();cue('tap')
  const tray=document.querySelector('.bd-tray')
  if(!tray)return
  const top=tray.getBoundingClientRect().top
  if(innerWidth<761||top<-65||top>innerHeight-140)tray.scrollIntoView({block:'start'})
  if(focusTray)tray.querySelector('.bd-option.installed')?.focus()
}
function highlightPart(k){
  if(document.hidden||motion.matches)return
  const part=document.querySelector('[data-socket="'+k+'"] > g')
  if(part)part.classList.add('chip-insert')
}
function fixBoard(){
  const p=E.suggest(s.draft)
  const changes=E.sockets.filter(k=>Desk.choice(p,k)!==Desk.choice(s.draft,k))
  show('repair','Compatibility repair',changes.map(k=>row(E.labels[E.sockets.indexOf(k)],Desk.label(s,p,k))).join('')+row('Current unit cost',money(S.info(s).cost))+row('New unit cost',money(S.info(s,p).cost))+'<div class="actions">'+btn('close','Cancel','secondary')+btn('applyfix','Fit these parts','primary')+'</div>')
}
const tabs=[['workshop','Workshop'],['box','Production'],['team','Team'],['research','Research'],['market','Market'],['history','History']]
const colors=['#f7dfb4','#f37741','#5ba5ac','#a0bb82','#a592c0','#4d5061']
const names=['Ivory','Tangerine','Lagoon','Sage','Lavender','Graphite']
const px=['chip','ram','display']
const count=n=>n.toLocaleString('en-US')
function shortCash(n){
  const rounded=Math.abs(n)
  const unit=rounded>=1e9?[1e9,'B']:rounded>=1e6?[1e6,'M']:rounded>=100000?[1e3,'K']:null
  return unit?(n<0?'−':'')+'$'+(rounded/unit[0]).toFixed(1)+unit[1]:money(n)
}
function read(k){try{const a=JSON.parse(localStorage.getItem(k));return S.valid(a)?a:null}catch{return null}}
const recovered=read(key)
let recoveryMessage='',saveBlocked=false
if(recovered){
  s=recovered
  if(!s.deskVersion){
    try{
      if(localStorage.getItem(original)===null)localStorage.setItem(original,JSON.stringify(recovered))
      s.deskVersion=1
    }catch{saved=false;saveBlocked=true}
  }
}
else {
  try {
    const raw=localStorage.getItem(key)
    if(raw!==null){
      let prior
      try{prior=JSON.parse(raw)}catch{}
      if(prior?.v>1||prior?.deskVersion>1){
        saved=false;saveBlocked=true
        recoveryMessage='A newer save is protected. This session cannot overwrite it.'
      }else{
        localStorage.setItem(key+'.unreadable.'+Date.now(),raw)
        const fallback=read(backup)
        if(fallback)s=fallback
        recoveryMessage='Unreadable save preserved. '+(fallback?'Checkpoint restored.':'Started a new company.')
      }
    }
  } catch { saved=false;saveBlocked=true }
}
function save(k=key){
  if(saveBlocked||!S.valid(s)){saved=false;return false}
  try{
    s.deskVersion=1
    localStorage.setItem(k,JSON.stringify(s));saved=true
  }catch{saved=false}
  return saved
}
function cue(n){if(sound)globalThis.Score?.cue(n)}
function toast(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3200)}
const btn=(a,t,c='',off=false,label='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+(off?'disabled ':'')+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+t+'</button>'
const tool=(a,id,label,c='')=>btn(a,L(id),'tool '+c,false,label)
const row=(a,b,c='')=>'<div class="row '+c+'"><span>'+a+'</span><strong>'+b+'</strong></div>'
const head=(k,t,extra='')=>'<div class="section-head"><div><div class="eyebrow">'+k+'</div><h1>'+t+'</h1></div>'+extra+'</div>'
const ico=(k,t)=>I(k,24)+t
const text=(t,c='')=>'<p class="'+c+'">'+t+'</p>'
const title=(t)=>'<h2>'+t+'</h2>'
const list=(items,n=items.length)=>items.slice(0,n).map(m=>'<div class="entry">'+I(m.kind||'star',19)+'<time>'+esc(m.date)+'</time><span>'+esc(m.text)+'</span></div>').join('')
function header(){
  $('hud').innerHTML='<div class="wrap top"><div class="brand">'+I('brand',39)+wordmark()+'</div><div class="stats">'+
    btn('tab:4',I('cash',29)+'<span class="full-balance">'+money(s.cash)+'</span><span class="small-balance">'+shortCash(s.cash)+'</span>','stat balance',false,money(s.cash)+' cash · open market report')+
    btn('tab:3',I('research',27)+s.rp+' RP','stat',false,'Research points')+
    btn('forecast',I('date',27)+S.date(s)+L('down',13),'stat date',false,S.date(s)+' · Quarter forecast (F)')+'</div><div class="tools">'+tool('sound',sound?'sound':'mute',sound?'Mute sound':'Enable sound')+tool('help','help','How to play (?)')+tool('menu','menu','Company and saved games')+'</div></div>'
  $('nav').innerHTML='<div class="wrap tabs"><div class="departments">'+tabs.map(([k,t],i)=>btn('tab:'+i,I(k,24)+t,'tab'+(tab===i?' active':''))).join('')+'</div>'+btn('advance',s.over?'Final report':s.event?'Decision due':s.won?'Legacy report':'Next quarter '+L('next',19),'next')+'</div>'
  document.title='The Company · '+S.date(s)
}
function scene(){
  const ready=S.info(s).compatible
  return '<div class="scene"><canvas class="garage" width="480" height="288" role="img" aria-label="Your '+esc(S.types[s.draft.type][0])+' in the '+S.sites[s.site][0]+'"></canvas>'+btn('facilities',I('pin',21)+S.sites[s.site][0],'location')+tool('expand','expand','See your hardware up close','expand')+btn('desk',I('chip',22)+(ready?'Open design desk':'Fix compatibility')+L('right',15),'design-entry'+(ready?'':' problem'))+'</div>'
}
function logPanel(){
  return '<section class="panel journal"><div class="paneltitle"><h2>'+I('history',24)+'Company log</h2>'+btn('log','View all '+L('right',15),'link')+'</div>'+list(s.log,2)+'</section>'
}
function adjust(p,id){
  return '<div class="stepper">'+btn('price:'+id+':-25',L('minus',17),'',p.price<=25,'Decrease price')+btn('setprice:'+id,money(p.price),'amount',false,'Set retail price')+btn('price:'+id+':25',L('plus',17),'',p.price>=5000,'Increase price')+'</div>'
}
function workshop(){
  if(desk)return Desk.view(s,desk)
  const p=s.draft, a=S.info(s),locked=s.products[0]?.turn===s.turn
  return '<div class="workspace"><div class="left">'+scene()+logPanel()+'</div><section class="panel bench">'+
    '<div class="design-head"><div><div class="eyebrow">Product design</div>'+btn('rename','<span>'+esc(p.name)+'</span>'+L('edit',18),'product-name',false,'Rename '+p.name)+'</div>'+btn('type',I(p.type,23)+S.types[p.type][0]+L('down',15),'type')+'</div>'+
    '<div class="parts">'+S.slots.map((slot,i)=>btn('part:'+i,'<span class="partpic">'+I(px[i],36)+'</span><span class="parttext"><small>'+slot+'</small><b>'+S.partName(s,p,i)+'</b></span><span class="price">'+money(Math.round(S.components[i][p.parts[i]][1]*S.types[p.type][3]))+'</span>'+L('right',17),'part')).join('')+'</div>'+
    '<div class="colors"><b>Case color</b><div>'+colors.map((c,i)=>btn('color:'+i,'<span style="background:'+c+'">'+(p.color===i?L('check',16):'')+'</span>','swatch '+(p.color===i?'chosen':''),false,names[i])).join('')+'</div></div>'+
    '<div class="specs">'+row('Quality','<span class="meter" style="--pct:'+a.quality+'%"></span>'+a.quality+'<em>/100</em>')+row('Unit cost',money(a.cost))+
    '<div class="row"><span>Retail price</span>'+adjust(p,'d')+'</div>'+row('Profit per unit',money(a.margin),'margin '+(a.margin<0?'negative':''))+'</div>'+
    btn(locked?'tab:1':a.compatible?'build':'desk',locked?'Manage production '+L('arrow'):a.compatible?I('wrench',25)+'Build &amp; launch '+L('arrow',21):I('wrench',24)+'Resolve '+a.bench.issues.length+' conflict'+(a.bench.issues.length>1?'s':''),'primary build')+'</section></div>'
}
function production(){
  const cap=S.capacity(s)-s.used
  return head('Manufacturing','Production',btn('facilities',I('box',23)+cap+' / '+S.capacity(s)+' capacity','secondary'))+
    (s.products.length?Books.strip(s)+'<div class="grid">'+s.products.map((p,i)=>{
      const a=S.info(s,p)
      return '<section class="panel card"><div class="product-intro"><canvas class="mini" width="224" height="158" data-id="'+i+'"></canvas><div><div class="eyebrow">'+S.types[p.type][0]+' · '+p.year+'</div><h2>'+esc(p.name)+'</h2>'+stars(p.rating)+'</div></div>'+
        (p.retired?text('Retired after '+count(p.sold)+' sales.') :row('Orders expected',count(a.demand)+' / quarter')+(a.direct?row(esc(a.bench.niche),count(a.direct)+' direct'):'')+(p.pilot?text(esc(Pilots.progress(s,p)),'mail-progress'):'')+row('In stock',count(p.stock))+row('Unit cost',money(a.cost))+'<div class="row"><span>Retail price</span>'+adjust(p,i)+'</div>'+row('Automatic batches',btn('auto:'+i,p.auto?'On':'Off','toggle '+(p.auto?'on':''))) )+
        row('Lifetime sales',count(p.sold)+' units')+row('Net after production',money(p.sales-p.costs))+'<div class="actions">'+btn('review:'+i,'Review','secondary')+(p.retired?'':btn('retire:'+i,'Retire','secondary')+btn('stock:'+i,'Build batch','primary',S.maxBatch(s,p)<1))+'</div></section>'
    }).join('')+'</div>':'<section class="panel card empty">'+I('box',64)+title('Your assembly line is ready')+text('Launch a design to sell your first batch. Prices and future production stay under your control.')+btn('tab:0','Design a product '+L('arrow'),'primary')+'</section>')
}
function team(){
  return head(esc(s.company)+' · '+s.staff.length+' employees','Team',btn('facilities',S.sites[s.site][0]+' '+L('right'),'secondary'))+
    '<div class="summary">'+row('Quarterly costs',money(S.overhead(s)))+row('Research',S.points(s)+' RP / quarter')+row('Reputation',s.rep+' / 100')+'</div><div class="grid">'+S.people.map(([name,desc,cost,pay],i)=>'<section class="panel card">'+I(['chip','research','box','market','pencil','research'][i],38)+title(name)+text(desc)+row('Quarterly salary',money(pay))+(s.staff.includes(i)?btn('fire:'+i,'Dismiss','secondary'):btn('hire:'+i,'Hire · '+money(cost),'primary',s.cash<cost))+'</section>').join('')+'</div>'
}
function research(){
  return head('Lab · +'+S.points(s)+' RP per quarter','Research',btn('invest','Fund lab · $750 for 5 RP','secondary',s.cash<750))+
    '<div class="grid">'+Object.entries(S.tech).sort((a,b)=>a[1][1]-b[1][1]).map(([id,[name,y,rp,cost,desc,need]])=>{
      const done=S.has(s,id), note=done?'Completed':y>S.year(s)?'Opens in '+y:need&&!S.has(s,need)?'Requires '+S.tech[need][0]:'Develop · '+rp+' RP'
      return '<section class="panel card">'+I(S.types[id]?id:'research',36)+title(name)+text(desc)+row(rp+' RP',money(cost))+btn('research:'+id,note,done?'secondary':'primary',done||y>S.year(s)||!!(need&&!S.has(s,need))||s.rp<rp||s.cash<cost)+'</section>'
    }).join('')+'</div>'
}
function chart(){
  const series=s.chart.slice(-24).map(v=>v[chartKey]),hi=Math.max(1,...series),lo=Math.min(0,...series)
  const yy=n=>Math.round(155-(n-lo)/(hi-lo)*140)
  const path=series.map((n,i)=>(i?'L':'M')+(10+490*i/Math.max(1,series.length-1))+' '+yy(n)).join(' ')
  return '<div class="plot"><svg role="img" aria-label="'+chartKey+' over time" viewBox="0 0 510 170">'+[15,50,85,120,155].map(y=>'<path stroke="#d7ccaf" stroke-dasharray="4 4" d="M0 '+y+'h510"/>').join('')+'<path stroke="#b19b7c" d="M0 '+yy(0)+'h510"/><path d="'+path+'" stroke="#da5e29" stroke-linejoin="round" fill="none" stroke-width="4"/><circle fill="#da5e29" cx="'+(series.length===1?10:500)+'" cy="'+yy(series.at(-1))+'" r="6"/></svg>'+row('Low '+money(Math.min(...series)),'High '+money(Math.max(...series)))+'</div>'
}
function market(){
  const rivals=[{name:s.company,units:s.last?.units||0,ours:true},...s.rivals].sort((a,b)=>b.units-a.units),total=rivals.reduce((n,r)=>n+r.units,0)
  return head('Industry report','Market',btn('year','Advance up to a year '+L('next'),'secondary'))+
    '<div class="grid two"><section class="panel card">'+title('Financial history')+'<div class="actions">'+['cash','sales','profit'].map(k=>btn('chart:'+k,{cash:'Cash',sales:'Sales',profit:'Net flow'}[k],chartKey===k?'primary':'secondary')).join('')+'</div>'+chart()+text('Up to 24 quarters · latest '+money(s.chart.at(-1)[chartKey]))+'</section><section class="panel card">'+title('Unit market share')+rivals.map((r,i)=>'<div class="rival">'+row(esc(r.name),count(r.units)+' units · '+Math.round(r.units/total*100)+'%')+'<div class="bar"><span style="width:'+r.units/total*100+'%;background:'+(r.ours?'#f5783d':'#649793')+'"></span></div></div>').join('')+'</section><section class="panel card">'+title('Last quarter')+row('Revenue',money(s.last?.sales||0))+row('Outgoings',money(s.last?.spent||0))+row('Net movement',money(s.last?.profit||0))+row('Direct specialist sales',count(s.last?.direct||0))+row('Missed orders',count(s.last?.lost||0))+'</section><section class="panel card">'+title('Company books')+row('Cash on hand',money(s.cash))+row('Overhead per quarter',money(S.overhead(s)))+row('Lifetime revenue',money(s.revenue))+row('Units shipped',count(s.sold))+'</section><section class="panel card">'+title('Buying season')+text('Relative interest this quarter and next. A new platform gets an early rush, then settles into a seasonal pattern.')+Object.entries(S.types).map(([id,t])=>row(t[0],S.year(s)<t[1]?'Opens '+t[1]:Math.round(S.climate(s,id)*100)+'% → '+Math.round(S.climate(s,id,1)*100)+'%')).join('')+'</section><section class="panel card">'+title('Rival watch')+(s.war?.history?.length?btn('rounds','Price war archive '+L('right',15),'secondary'):'')+text('Rivals chase different platforms after each launch. Fewer competitors leave more buyers for you.')+s.rivals.map((r,i)=>row(esc(r.name),S.types[S.focus(s,i)][0])).join('')+text('“'+esc(Stories.news({year:S.year(s),turn:s.turn,seed:s.turn}))+'”','wire')+'</section></div>'
}
function history(){
  const completed=s.products.filter(p=>p.pilot&&p.pilot.qty===p.pilot.filled)
  const communities=new Set(completed.map(p=>p.pilot.client)).size
  return head(esc(s.company)+' · est. 1975','History',btn('log','Company log','secondary'))+'<div class="grid two"><section class="panel card">'+title('Milestones')+'<div class="goals">'+row('Years in business',Math.floor(s.turn/4)+' / 60')+row('Lines sold',new Set(s.products.filter(p=>p.sold).map(p=>p.type)).size+' / 5')+row('Led the market',s.leader?'Yes':'Not yet')+row('Buyer groups supplied',communities+' / '+Pilots.buyers.length)+row('Pilot runs delivered',completed.length)+row('Price wars won',s.war?.wins||0)+'</div>'+list(s.marks)+'</section><section class="panel card">'+title('Product archive')+(s.products.map((p,i)=>btn('review:'+i,'<canvas class="mini" width="224" height="158" data-id="'+i+'"></canvas><span>'+esc(p.name)+'<small>'+p.year+' · '+count(p.sold)+' sold</small></span>'+L('right'),'archive')).join('')||text('Your first launch will go down in history.'))+'</section></div>'
}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function animate(){
  clearTimeout(animation)
  if(document.hidden||tab!==0||desk||motion.matches||(modal.open&&popup!=='expand'))return
  animation=setTimeout(()=>{
    frame=(frame+1)%8
    const g=document.querySelector(modal.open?'dialog .garage':'main .garage')
    if(g&&g.getBoundingClientRect().bottom>=0)drawGarage(g,{...s.draft,year:S.year(s),site:s.site,frame})
    animate()
  },frame===6?140:660)
}
motion.addEventListener('change',animate)
document.addEventListener('visibilitychange',animate)
function paint(root=$('main')){
  for(const g of root.querySelectorAll('.garage')) if(globalThis.drawGarage) drawGarage(g,{...s.draft,year:S.year(s),site:s.site,frame:0})
  frame=0;animate()
  root.querySelectorAll('canvas[data-id]').forEach(c=>{
    const key=c.dataset.id,ctx=c.getContext('2d')
    const p=key==='reference'?s.reference:key==='initial'?desk?.initial:s.products[Number(key)]||s.draft
    if(!p)return
    ctx.clearRect(0,0,c.width,c.height);ctx.save();ctx.translate(c.width/2,c.height-6)
    globalThis.drawHardware?.(ctx,{year:S.year(s),...p,frame:0});ctx.restore()
  })
}
function render(){
  const focus=document.activeElement?.dataset?.a, socketFocus=document.activeElement?.dataset?.socket
  const scroll=document.querySelector('.departments')?.scrollLeft||0
  header();$('main').innerHTML=Trading.banner(s)+[workshop,production,team,research,market,history][tab]()
  paint();globalThis.Score?.era(S.year(s))
  const nav=document.querySelector('.departments'),active=nav.querySelector('.active')
  nav.scrollLeft=scroll
  if(active.offsetLeft<nav.offsetLeft+nav.scrollLeft||active.offsetLeft+active.offsetWidth>nav.offsetLeft+nav.scrollLeft+nav.clientWidth)nav.scrollLeft=active.offsetLeft-nav.offsetLeft-8
  active.setAttribute('aria-current','page')
  document.querySelectorAll('.swatch').forEach(el=>el.setAttribute('aria-pressed',el.classList.contains('chosen')))
  if(socketFocus) document.querySelector('[data-socket="'+socketFocus+'"]')?.focus({preventScroll:true})
  if(focus) document.querySelector('[data-a="'+focus+'"]')?.focus({preventScroll:true})
}
function show(id,t,body,wide=false){
  Premiere.stop()
  if(!modal.open)opener=document.activeElement?.dataset?.a||null
  const keep=id===popup&&modal.open
  const top=keep?modal.scrollTop:0
  const focused=keep?document.activeElement?.dataset?.a:null
  if(popup==='instrument')globalThis.Instrument?.unmount()
  popup=id
  modal.className=wide?'wide':''
  modal.innerHTML='<div class="dialogtitle"><h2 id="modal-title">'+t+'</h2>'+tool('close','close','Close')+'</div><div class="dialogbody">'+body+'</div>'
  if(!modal.open)modal.showModal()
  else if(!keep)modal.querySelector('.dialogtitle .tool')?.focus({preventScroll:true})
  modal.scrollTop=top;paint(modal)
  if(focused)modal.querySelector('[data-a="'+focused+'"]')?.focus({preventScroll:true})
}
function close(){
  Premiere.stop();globalThis.Instrument?.unmount()
  const opened=modal.open
  modal.close();modal.innerHTML='';popup='';animate()
  if(opened&&opener)document.querySelector('[data-a="'+opener+'"]')?.focus({preventScroll:true})
  opener=null;importCandidate=null
}
function change(note='',effect='tap'){
  if(modal.open) close()
  save();render();cue(effect)
  if(note)toast(note)
  if(!saved)toast('Autosave is off. Download a save file from the menu.')
}
function stars(n){return '<div class="stars" aria-label="'+n+' out of five stars">'+[1,2,3,4,5].map(i=>'<span style="opacity:'+(i<=n?1:.22)+'">'+I('star',21)+'</span>').join('')+'</div>'}
function report(i){
  const p=s.products[i],a=S.info(s,p)
  const k=p.bench?E.sockets:E.sockets.slice(0,3)
  const test=p.bench?E.effects(p,p.bench,p.style):null
  return '<details class="detail"><summary>Hardware &amp; economics</summary>'+k.map((slot,j)=>row(E.labels[j],Desk.label(s,p,slot))).join('')+
    (p.bench?Desk.bench(p.bench)+row('Show',esc(E.styles[p.style||'demo'][0]))+row('Speed score / show target',test.trial+' / '+test.target)+row('Audience',esc(p.bench.niche))+row('Fit',p.bench.specialty+'/100')+row('Launch price',money(p.launchPrice)):'')+
    (p.pilot?row('Buyer request',esc(Pilots.progress(s,p))):'')+row('Launch quality',p.quality+'/100')+row('Current retail',money(p.price))+row('Current build cost',money(a.cost))+row('Total sales',money(p.sales))+row('Production & show costs',money(p.costs))+'</details>'
}
function review(i){
  const p=s.products[i]
  if(!p)return
  const live=p.turn===s.turn&&!p.retired
  show('review',live?'Trade show · '+p.year:'Launch archive · '+p.year,Premiere.review(s,p,i,stars(p.rating),report(i)),true)
  Premiere.paint(p,p.year,p.rating,true)
}
function updateLaunchSize(n,manual=true){
  customBatch=manual
  const max=S.maxBatch(s,s.draft,S.fee(s))
  qty=Math.min(max,Math.max(1,n))
  const slider=$('quantity')
  if(slider)slider.value=qty
  $('expo-count').textContent=count(qty)
  modal.querySelector('[data-a="qty:d:-1"]').disabled=qty<=1
  modal.querySelector('[data-a="qty:d:1"]').disabled=qty>=max
  $('expo-quote').innerHTML=Premiere.quote(s,s.draft,qty)
}
function batch(i,reset=true){
  const launch=i==='d',p=launch?s.draft:s.products[i],a=S.info(s,p),max=S.maxBatch(s,p,launch?S.fee(s):0)
  if(reset){qty=Math.min(max,Math.max(1,a.demand-(p.stock||0)));customBatch=false}
  else qty=Math.min(max,Math.max(1,qty))
  if(launch){
    if(!a.compatible)return enterDesk(a.bench.issues[0].slot)
    show('launch','Build & launch',Premiere.configure(s,qty),true)
    Premiere.paint(p,S.year(s),a.rating,false)
    return
  }
  const total=qty*a.cost
  show('batch','Build batch',
    '<div class="eyebrow">'+esc(p.name)+' · '+S.date(s)+'</div>'+text('Unsold units stay in inventory.')+
    row('Expected demand',count(a.demand)+' units')+row('Stock',count(p.stock)+' units')+row('Margin per sale',money(a.margin))+row('Cost per unit',money(a.cost))+
    '<div class="row"><b>Batch size</b><div class="stepper">'+btn('qty:'+i+':-1',L('minus'),'',qty<=1,'One fewer')+'<b class="amount">'+count(qty)+'</b>'+btn('qty:'+i+':1',L('plus'),'',qty>=max,'One more')+'</div></div>'+
    (max>1?'<input type="range" id="quantity" min="1" max="'+max+'" value="'+qty+'" data-batch="'+i+'" aria-label="Batch size">':'')+
    row('Cash remaining',money(s.cash-total))+row('Quarterly overhead',money(S.overhead(s)))+
    btn('confirmbatch:'+i,'Manufacture · '+money(total),'primary full',qty<1||qty>max))
}
function eventView(){
  if(s.over||s.won){
    show('result',s.over?'Out of cash':'The class of 2035',text(s.over?'The rent came due. The last machine leaves the garage in a cardboard box. Your history is still here to explore.':'Sixty years since that first garage. The machines you built have outlived their manuals.')+row('Units sold',count(s.sold))+row('Lifetime revenue',money(s.revenue))+row('Cash',money(s.cash))+btn(s.over?'menu':'continue',s.over?'Saved games & reset':'Keep playing','primary full'));return
  }
  if(!s.event)return
  show('event',esc(s.event.title),text(esc(s.event.body))+s.event.choices.map((c,i)=>btn('choice:'+i,'<b>'+esc(c.label)+'</b><small>'+[c.cash?money(c.cash):'',c.rp?'+'+c.rp+' RP':'',c.rep?(c.rep>0?'+':'')+c.rep+' reputation':'',c.demand!==1?Math.round(c.demand*100)+'% demand':''].filter(Boolean).join(' · ')+'</small>','option',s.cash+c.cash<0)).join(''))
}
function go(n){
  if(s.over||s.event||s.won)return eventView()
  for(let i=0;i<n;i++){S.advance(s);if(s.over||s.event||s.won||s.war?.active?.round===1||Rivalry.outcome(s)?.fresh)break}
  change(s.last.units+' sold · '+money(s.last.profit)+' net this quarter',s.over?'loss':'quarter')
  eventView()
}
function facilities(){
  const site=S.sites[s.site+1]
  show('facility',S.sites[s.site][0],row('Capacity',S.capacity(s)+' units / quarter')+row('Facility costs',money(S.sites[s.site][2])+' / quarter')+row('Total fixed costs',money(S.overhead(s))+' / quarter')+(site?title('Move to '+site[0])+text(site[3]*(S.has(s,'automation')?2:1)+' units per quarter, '+money(site[2])+' in facility costs, and +1 RP per quarter.')+btn('upgrade','Move · '+money(site[1]),'primary full',s.cash<site[1]):text('Maximum capacity reached.')))
}
function menu(){
  const b=read(backup),old=read(original)
  const status=saved?'Progress is saved in this browser on this device. Make a separate checkpoint before taking a risk.':
    'Autosave is off. Download a local file before closing this window.'
  show('menu',esc(s.company),btn('company','Rename company '+L('edit',17),'secondary')+
    btn('games',I('console',24)+'Workshop games '+L('right',17),'secondary')+text(status)+
    (b?row('Checkpoint',esc(b.company)+' · '+S.date(b)):'')+
    '<div class="stack">'+btn('checkpoint',b?'Replace checkpoint':'Save checkpoint','primary',!saved)+
      btn('restore','Restore checkpoint','secondary',!b)+
      (old?btn('original','Restore pre-expansion save · '+S.date(old),'secondary'):'')+
      '<div class="file-actions">'+btn('exportfile',L('save',16)+'Download save','secondary')+btn('loadfile','Open save file','secondary')+'</div>'+
      '<input hidden type="file" id="importfile" accept=".json,application/json"><p id="file-status" role="status"></p>'+
      btn('reset','Start a new company','secondary danger')+'</div>')
}
async function inspectFile(field){
  const file=field.files[0]
  if(!file)return
  $('file-status').textContent='Reading campaign…'
  const next=await SaveFile.load(file)
  if(!field.isConnected||popup!=='menu')return
  field.value=''
  if(!next){$('file-status').textContent='This file could not be opened as a campaign. Your company is unchanged.';return}
  importCandidate=next
  ask('Load this campaign?',esc(next.company)+' · '+S.date(next)+' · '+money(next.cash)+' in cash. This replaces your current company. Your separate checkpoint stays intact.','importconfirm','Load file')
}
function ask(t,desc,act,label){show('ask',t,text(desc)+'<div class="actions">'+btn('close','Cancel','secondary')+btn(act,label,'primary')+'</div>')}
function input(t,value,act,numeric=false){
  show('input',t,'<form id="edit" data-action="'+act+'"><input id="field" aria-label="'+t+'" '+(numeric?'type="number" min="25" max="5000"':'maxlength="24"')+' value="'+esc(value)+'" required><button class="primary full">Apply</button></form>')
  $('field').select()
}
function help(){
  show('help','How to play',title('From a garage to 2035')+text('Stay solvent for sixty years. Sell a machine in every category and try to lead the market. Time only moves when you advance it.')+
    title('1. Design and launch')+text('Select components and a case color. Higher quality attracts buyers. An expensive price pushes them away. Start with the suggested batch and allow for rent.')+
    title('2. Engineer the board')+text('Open the design desk on the workshop scene. Choose any socket to try a part. Check your power and heat limits, preview repairs and run diagnostics. Use Compare to keep a reference design across sessions. Strong niche designs attract direct orders even when dealers cut prices.')+
    title('A first customer')+text('Open Buyer requests in the design desk. Choose a letter to see its hardware requirements. Click a requirement to pin it and jump to that socket. Match the brief and use a specialist preview within budget. The buyer reserves units at the launch price for two quarters. Each group buys one pilot run per product line.')+
    title('3. Book a show')+text('Try different presentations before launching. Price reveals suit bargains. Speed trials reward fast processors, graphics and spare cooling. A specialist preview rewards a design tailored to one group.')+
    title('4. Ship the goods')+text('Next quarter sells available stock and pays bills. Automatic batches start after the first sales quarter. They use cash on hand, newest model first. Similar models compete with each other. Retire aging designs in Production.')+
    title('5. Compete on price')+text('When a rival posts a discount, use Respond to compare expected shipments and cash. One response is allowed per round. Your price carries forward. A promotion ends after the round. Outsell the rival over the full sale for two reputation points. The results let you restore your old price.')+
    title('6. Stay ahead')+text('Hire engineers and spend research points to open categories. Upgrade your garage for capacity. The Market report includes an option to advance up to four quarters at once.')+
    title('Keyboard')+text('1–6 switch departments. N advances one quarter. D opens the design desk. F forecasts production and cash. In the desk, use arrow keys to move around the board, Enter to select a socket and B to run diagnostics. Use Command or Control with Z to undo in the desk, and add Shift to redo. ? opens this guide. Tab and Enter operate controls. Escape closes a window. Use the menu to download a local save file, open one, make a checkpoint or reset.'))
}
function act(str){
  const [a,b,c]=str.split(':'),i=Number(b),j=Number(c),d=s.draft,p=b==='d'?d:s.products[i]
  if(a==='close')return close()
  if(a==='tab'){desk=null;close();tab=i;render();cue('tap');window.scrollTo(0,0);return}
  if(a==='menu')return menu()
  if(a==='games')return show('games','Workshop games',text('Your company stays saved while you play. Each game has its own progress. Use Back to return.')+'<div class="game-list">'+Games.map(([id,name,desc,icon])=>'<a class="option horizontal" href="extras/'+id+'/index.html">'+I(icon,30)+'<span>'+name+'<small>'+desc+'</small></span>'+L('right',16)+'</a>').join('')+'</div>',true)
  if(a==='help')return help()
  if(a==='sound'){sound=!sound;globalThis.Score?.enable(sound);header();cue('tap');return}
  if(a==='rounds')return show('rounds','Price war archive',Circular.archive(s),true)
  if(a==='log')return show('log','Company log',list(s.log),true)
  if(a==='expand')return show('expand',esc(d.name),scene()+row('Components',d.parts.map((_,k)=>S.partName(s,d,k)).join(' · '))+row('Expected demand',count(S.info(s,d).demand)+' units / quarter'),true)
  if(a==='review')return review(i)
  if(a==='chart'){chartKey=b;render();return}
  if(a==='loadfile')return $('importfile').click()
  if(a==='exportfile'){
    let ok=false
    try{ok=SaveFile.download(s)}catch{}
    $('file-status').textContent=ok?'Requested a local JSON file. Check your browser’s downloads.':'Could not create the file. Keep this window open.'
    return
  }
  if(a==='checkpoint'){if(read(backup))return ask('Replace checkpoint?','This overwrites your previous checkpoint.','save','Replace');return act('save')}
  if(a==='save'){close();toast(save(backup)?'Checkpoint saved.':'Unable to save.');return}
  if(a==='restore')return ask('Restore checkpoint?','Your current progress will be replaced by the checkpoint.','load','Restore')
  if(a==='original')return ask('Restore the original save?','This replaces current progress with the untouched campaign from before the design desk was installed. Your checkpoint remains available.','rewind','Restore original')
  if(a==='reset')return ask('Start over in 1975?','This replaces the current company. Your separate checkpoint stays intact.','new','Start over')
  if(a==='load'||a==='new'||a==='rewind'||a==='importconfirm'){
    const next=a==='new'?S.fresh():a==='importconfirm'?importCandidate:read(a==='load'?backup:original)
    if(!next){close();toast('That save is no longer available. Your company is unchanged.');return}
    desk=null;s=next;tab=0;change();eventView();return
  }
  if(a==='continue'){s.won=false;change();return}
  if(a==='advance')return go(1)
  if(s.over||(s.event&&a!=='choice')||s.won)return eventView()
  if(a==='forecast')return show('forecast','Quarter forecast',Books.outlook(s),true)
  if(a==='compare'&&desk)return show('compare','Compare designs',Books.comparison(s,desk),true)
  if(a==='usepattern'&&desk){
    remember();s.draft=Desk.clone(s.reference||desk.initial)
    return change('Reference loaded. Undo to bring back your draft.','part')
  }
  if(a==='pinpattern'&&desk){
    if(s.reference)return ask('Replace saved design?','Your current draft will become the new reference for this company.','storepattern','Replace')
    return act('storepattern')
  }
  if(a==='storepattern'&&desk){
    s.reference=Desk.clone(d)
    return change('Design saved for comparison.','part')
  }
  if(a==='clone'&&p){
    ask('Revise '+esc(p.name)+'?', 'Replace the draft with this model’s parts, color and current price. The original model and its sales history stay intact.','copy:'+i,'Copy to desk');return
  }
  if(a==='copy'&&p){
    s.draft={type:p.type,parts:p.parts.slice(),color:p.color,board:E.board(p),price:p.price,name:S.types[p.type][5]+' '+String(s.products.length+1).padStart(2,'0')}
    desk=null;save();return enterDesk()
  }
  if(a==='encore'){
    if(Premiere.respond(s,p,c)){save();render();review(i);cue(c==='tour'?'cash':'research')}
    return
  }
  if(a==='war'){
    if(Trading.current(s))show('war','Rival price war',Trading.panel(s),true)
    return
  }
  if(a==='relist'){
    if(Circular.restore(s,i))change('Pre-sale retail price restored.','cash')
    return
  }
  if(a==='bid'){
    if(Rivalry.respond(s,i,c)){
      save();render();cue(c==='undercut'?'cash':'part')
      show('war','Response recorded',Trading.panel(s),true)
    }
    return
  }
  if(a==='desk')return enterDesk(S.info(s).bench.issues[0]?.slot||b||'card')
  if(a==='backdesk'){desk=null;change('Design saved.');window.scrollTo(0,0);return}
  if((a==='letters'||a==='letter')&&desk){
    const client=a==='letters'?desk.client??E.board(d).card:i
    show('letters','Buyer requests',BuyerMail.letter(s,client),true)
    if(innerWidth<761)modal.querySelector('.mail-letter')?.scrollIntoView({block:'start'})
    return
  }
  if(a==='request'&&desk){
    desk.client=i;s.pinnedBuyer=i;save();close();return setSocket(c)
  }
  if(a==='unfollow'&&desk){desk.client=null;delete s.pinnedBuyer;save();render();return}
  if(a==='prepare'&&desk){
    const offer=Pilots.inspect(s,d,i)
    if(!offer.ready)return
    remember();desk.client=i;s.pinnedBuyer=i;d.price=Math.min(d.price,offer.price);d.style='niche'
    return change('Specialist preview selected. Sign when you launch.','part')
  }
  if(a==='topboard'&&desk){
    document.querySelector('.bd-slot.selected')?.focus({preventScroll:true})
    document.querySelector('.bd-board')?.scrollIntoView({block:'start'})
    return
  }
  if(a==='socket')return setSocket(b)
  if(a==='fit'&&desk){
    if(!E.sockets.includes(b)||E.sockets.indexOf(b)<3&&j>S.tier(s)||Desk.choice(d,b)===j)return
    remember();E.set(d,b,j);change('','part');highlightPart(b);return
  }
  if(a==='fixboard')return fixBoard()
  if(a==='applyfix'){remember();s.draft=E.suggest(d);return change('The board is ready.','build')}
  if(desk&&(a==='undo'||a==='redo')){
    if(!desk[a].length)return
    desk[a==='undo'?'redo':'undo'].push(Desk.clone(d))
    s.draft=desk[a].pop();return change('','part')
  }
  if(desk&&a==='revert'){remember();s.draft=Desk.clone(desk.initial);return change('Restored the original design.','part')}
  if(a==='insapply'&&desk&&popup==='instrument'){
    const replacement=Instrument.fit(d,i,S.tier(s),S.year(s))
    if(!replacement)return
    remember()
    s.draft={...d,board:E.board(replacement),parts:[...replacement.parts]}
    change('Diagnostic fit installed. Undo to compare.','build')
    return
  }
  if(a==='instrument'&&desk&&globalThis.Instrument){
    const estimate=proposal=>{
      const before=S.info(s,d)
      const after=S.info(s,{...d,parts:proposal.parts,board:proposal.board})
      return 'At '+money(d.price)+', orders go from '+count(before.demand)+' to '+count(after.demand)+
        ' ('+count(after.direct)+' direct). Unit margin '+money(before.margin)+' → '+money(after.margin)+'.'
    }
    show('instrument','Diagnostic bench',Instrument.render({
      spec:Desk.clone(d),metrics:E.analyze(d),baseline:E.analyze(desk.initial),year:S.year(s),tier:S.tier(s),estimate
    }),true)
    Instrument.mount();return
  }
  if(a==='year')return ask('Run up to four quarters?','Sales, manufacturing and expenses continue. The calendar stops at a decision or the start or end of a price war. Open rounds will proceed without further responses.','skip','Advance')
  if(a==='skip')return go(4)
  if(a==='rename')return input('Product name',d.name,'rename')
  if(a==='company')return input('Company name',s.company,'company')
  if(a==='type')return show('type','Product line',Object.entries(S.types).map(([id,[name,y]])=>btn('select:'+id,I(id,32)+'<span>'+name+'<small>'+(S.has(s,id)?'Available':y>S.year(s)?'Opens in '+y:'Unlock in Research')+'</small></span>'+L('right'),'option horizontal',!S.has(s,id))).join('')+btn('tab:3','Open research '+L('arrow'),'secondary full'))
  if(a==='select'){d.type=b;d.name=S.types[b][5]+' '+String(s.products.length+1).padStart(2,'0');d.price=S.types[b][4]}
  if(a==='part')return show('part',S.slots[i],S.components[i].map((v,n)=>{const a=S.info(s,{...d,parts:d.parts.map((j,m)=>m===i?n:j)});return btn('pick:'+i+':'+n,I(px[i],32)+'<span>'+S.partName(s,d,i,n)+'<small>'+(n>S.tier(s)?'Requires '+S.tech[['','','silicon','digital','optics'][n]][0]:a.quality+' quality · '+money(a.cost)+' unit cost')+'</small></span>'+(n===d.parts[i]?L('check'):L('right')),'option horizontal '+(n===d.parts[i]?'selected':''),n>S.tier(s))}).join('')+btn('tab:3','Open research '+L('arrow'),'secondary full'))
  if(a==='pick')d.parts[i]=j
  if(a==='color')d.color=i
  if(a==='price')p.price=S.clamp(p.price+j,25,5000)
  if(a==='setprice')return input('Retail price',p.price,'price:'+b,true)
  if(a==='build')return batch('d')
  if(a==='stock')return batch(b)
  if(a==='matchbatch')return updateLaunchSize(S.info(s,d).demand,false)
  if(a==='topup'&&p&&popup==='review'&&p.turn===s.turn&&!p.retired){
    const more=Math.min(S.maxBatch(s,p),S.info(s,p).demand-p.stock)
    if(more>0&&S.make(s,p,more)){save();render();review(i);cue('build')}
    return
  }
  if(a==='qty'){
    if(b==='d')return updateLaunchSize(qty+j)
    qty+=j;return batch(b,false)
  }
  if(a==='program'||a==='ticket'){
    if(a==='program'&&b===(d.style||'demo'))return
    remember()
    if(a==='program')d.style=b
    else d.price=S.clamp(d.price+i,25,5000)
    save();render();cue('part');return batch('d',!customBatch)
  }
  if(a==='confirmbatch'){
    if(b==='d'){if(S.launch(s,qty)){desk=null;change('','launch');window.scrollTo(0,0);review(0)}return}
    if(S.make(s,p,qty))change('Batch ready.','build')
    return
  }
  if(a==='auto')p.auto=!p.auto
  if(a==='retire')return ask('Retire '+esc(p.name)+'?','Remaining stock will be scrapped. This model will stay in your archive.','stop:'+b,'Retire')
  if(a==='stop'){p.retired=true;p.stock=0}
  if(a==='hire')S.hire(s,i)
  if(a==='fire')return ask('Dismiss '+S.people[i][0]+'?','Salary and benefits end immediately. Rehiring costs the full fee.','dismiss:'+i,'Dismiss')
  if(a==='dismiss')s.staff=s.staff.filter(n=>n!==i)
  if(a==='invest'&&s.cash>=750){s.cash-=750;s.spent+=750;s.rp+=5}
  if(a==='research')S.research(s,b)
  if(a==='facilities')return facilities()
  if(a==='upgrade')S.upgrade(s)
  if(a==='choice'){const after=s.event.choices[i].after;S.choose(s,i);return change(after,'event')}
  change('',({pick:'part',color:'part',hire:'hire',research:'research',upgrade:'milestone'})[a])
}
document.addEventListener('click',e=>{const socket=e.target.closest('[data-socket]');if(socket)return setSocket(socket.dataset.socket);const target=e.target.closest('button[data-a]');if(target)act(target.dataset.a)})
document.addEventListener('submit',e=>{
  e.preventDefault();const [a,b]=e.target.dataset.action.split(':'),v=$('field').value.trim()
  if(!v)return
  if(a==='rename')s.draft.name=v
  if(a==='company')s.company=v
  if(a==='price'&&b==='d')remember()
  if(a==='price')(b==='d'?s.draft:s.products[Number(b)]).price=Math.round(Number(v))
  change()
})
document.addEventListener('input',e=>{
  if(e.target.id==='quantity'&&e.target.dataset.batch==='d')updateLaunchSize(Number(e.target.value))
})
document.addEventListener('change',e=>{
  if(e.target.id==='importfile')return inspectFile(e.target)
  if(e.target.id==='quantity'&&e.target.dataset.batch!=='d'){qty=Number(e.target.value);batch(e.target.dataset.batch,false)}
})
document.addEventListener('keydown',e=>{
  if(modal.open||e.repeat||e.target.matches('input'))return
  if(desk&&e.key==='Escape'){act('backdesk');return}
  if(desk&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();act(e.shiftKey?'redo':'undo');return}
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const socket=e.target.closest('[data-socket]')
  if(socket&&['Enter',' '].includes(e.key)){e.preventDefault();setSocket(socket.dataset.socket,true);return}
  if(socket&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault()
    const pos=E.sockets.indexOf(socket.dataset.socket)
    const next={ArrowLeft:(pos+5)%6,ArrowRight:(pos+1)%6,ArrowUp:(pos+3)%6,ArrowDown:(pos+3)%6,Home:0,End:5}
    document.querySelector('[data-socket="'+E.sockets[next[e.key]]+'"]')?.focus()
    return
  }
  if(desk&&e.key.toLowerCase()==='b'){act('instrument');return}
  if(e.key==='?')help()
  if(e.key.toLowerCase()==='n')go(1)
  if(e.key.toLowerCase()==='d')act('desk')
  if(e.key.toLowerCase()==='f')act('forecast')
  if(/^[1-6]$/.test(e.key))act('tab:'+(Number(e.key)-1))
})
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
if(saved)save();render();eventView()
if(recoveryMessage)toast(recoveryMessage)
else if(!saved)toast('Autosave is off. Use Download save before closing this tab.')
})()

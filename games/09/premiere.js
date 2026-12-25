/* Trade-show bookings and the two different markets listening to a pitch. */
(() => {
  'use strict'
  const S=Sim,E=Engineering, money=S.currency, L=line, I=icon
  const txt=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const count=n=>n.toLocaleString('en-US')
  const row=(title,value,c='')=>'<div class="row '+c+'"><span>'+title+'</span><strong>'+value+'</strong></div>'
  const btn=(act,body,c='',off=false,attrs='')=>'<button type="button" class="'+c+'" data-a="'+act+'" '+(off?'disabled ':'')+attrs+'>'+body+'</button>'
  const names={demo:'Live demo',technical:'Speed trial',value:'Price reveal',niche:'Specialist preview'}
  const questions=[
    ['“If we take the lid off right here, will you show us what every part does?”','The repair club numbers every screw. A week later, the first illustrated service guide arrives.','The dealer loads a transparent case into a van. At the third stop, a child spots a loose connector.'],
    ['“Can we get one for the midnight show? Our keyboard player wants to hear the circuits sing.”','A tape turns up on the bench. Every note on it came from one chip.','At every stop, someone asks to sample the startup sound. A record store puts a machine in its window.'],
    ['“The survey crew has a case of bad measurements. Can we run them on this board?”','The crew sends back a perfect contour map and three pages of suggestions.','A turning wireframe bridge brings an aisle of builders to a standstill.'],
    ['“How much can we send from a boat in the middle of the bay?”','A postcard arrives by radio. It carries a hand-drawn map of every dead spot in the harbor.','The traveling demo takes orders from a train before the booth even opens.'],
    ['“Could our arcade keep one running until the last bus leaves?”','The night shift finds a trick for drawing twice as many sprites without tearing.','A pair of shop windows become opposing ends of a very public tournament.'],
    ['“Can our students remap every control, including the one that turns it on?”','The class returns a one-switch layout the engineers never thought of.','Shoppers line up to try the hands-free demonstration. A dealer asks for a permanent display.']
  ]
  const hosts=['a repair club','a late-night radio station','a surveying team','a ferry dispatcher','a neighborhood arcade','a classroom workshop']
  const liveDetails=[
    'A shopkeeper starts counting the sockets. Someone in the front row has already brought a screwdriver.',
    'A drummer taps the tempo against a chair. The board answers in eight voices.',
    'A surveyor hands over a rolled map. The last coordinate lands before the paper lies flat.',
    'The receiver crackles. The reply is coming from a van three blocks away.',
    'The demonstrator loses the first race. The second player gets a standing ovation.',
    'A visitor with a single switch takes over the demonstration. The sales staff step aside.'
  ]
  function floor(p){
    const c=p.board?.card||0
    return {guest:hosts[c],question:questions[c][0],lab:questions[c][1],tour:questions[c][2],
      cost:Math.max(100,25*Math.round((p.launchPrice||p.price)*Math.max(1,p.initial||1)*.025/25)),
      points:2+Math.floor((p.bench?.specialty||0)/25)}
  }
  function respond(s,p,choice){
    if(!p||!s.products.includes(p)||!p.bench||p.encore||p.retired||s.event||s.over||s.won||s.turn!==p.turn)return false
    const f=floor(p)
    if(choice==='lab'&&p.stock>0){p.stock--;s.rp+=f.points;s.rep=Math.min(100,s.rep+1)}
    else if(choice==='tour'&&s.cash>=f.cost){s.cash-=f.cost;s.spent+=f.cost;p.costs+=f.cost}
    else return false
    p.encore=choice
    S.log(s,p.name+' · '+f[choice],'star')
    return true
  }
  function outcome(p){
    const m=p.bench
    if(!m)return ''
    if(p.encore)return floor(p)[p.encore]
    const effect=E.effects(p,m,p.style)
    if(p.style==='technical')return effect.trial>=effect.target?'The stopwatch stops at '+effect.trial+' points. The technicians had set a target of '+effect.target+'. They ask for a second run.':'The board scores '+effect.trial+' against a target of '+effect.target+'. A technician quietly puts the stopwatch away.'
    if(p.style==='value')return effect.publicity>=1.3?'When the price appears, two dealers tear up their order slips and ask for bigger ones.':effect.publicity<1?'The price tag is met with a long, careful study of the carpet.':'A dealer checks the price twice and starts drawing up a small order.'
    if(p.style==='niche'&&m.specialty<60)return 'The invited buyers have a lot of questions. Most of them start with “Could it also…”'
    return liveDetails[p.board?.card||0]
  }
  function pitchLine(s,p,info){
    const kind=p.style||'demo',m=info.bench,e=info.effect
    const cap=Math.floor(S.types[p.type][4]*.87)
    if(kind==='value')return (p.price<=cap?'Bargain pricing. ':'Aim for '+money(cap)+' or less. ')+'Your launch price sets the tone for five quarters.'
    if(kind==='technical')return 'Speed trial '+e.trial+' / '+e.target+' points. '+(m.cooling-m.heat>=12?'Cooling reserve earns 9 points.':'Keep 12 W of spare cooling for a 9-point bonus.')
    if(kind==='niche')return m.niche+' · '+m.specialty+'/100 fit. A focused preview trades broad appeal for lasting direct orders.'
    return 'A general audience. Top up stock in Production after the show or leave future batches on automatic.'
  }
  function stage(p,year,preview=false){
    return '<figure class="expo-stage"><canvas id="expo-scene" width="480" height="240" aria-label="'+txt(p.name)+' at the '+year+' trade show"></canvas><figcaption><span>'+txt(p.name)+'</span><b>'+(preview?'Rehearsal':names[p.style||'demo'])+'</b></figcaption></figure>'
  }
  // Quote the first round using a private copy. Sales, overhead, previous stock
  // and competing lines follow the same code as a real launch and settlement.
  function preview(s,p,qty){
    const next={...s,draft:p,products:s.products.slice(),marks:[],log:[]}
    if(!S.launch(next,qty))return null
    const plan=S.orders(next)
    return {plan,first:plan.lines[0],rep:next.rep}
  }
  function quote(s,p,n){
    const a=S.info(s,p),fee=S.fee(s),total=fee+n*a.cost,remaining=s.cash-total
    const next=preview(s,p,n)
    const shipping=next?.first
    return row('Production',count(n)+' × '+money(a.cost))+row('Trade show fee',money(fee))+
      row('Cash after build',n?money(remaining):'—')+
      '<div class="launch-cash">'+(next?row('Ships this quarter',count(shipping.sold)+' / '+count(shipping.demand))+
        row('Closing cash',money(next.plan.end),next.plan.end<0?'negative':'')+
        '<small>'+(next.plan.end<0?'The company will run out of cash.':shipping.unfilled?'Short by '+count(shipping.unfilled)+' units.':n>shipping.sold?count(n-shipping.sold)+' will remain in stock.':'Your batch covers expected orders.')+'</small>':
        '<p class="negative">'+(S.capacity(s)<=s.used?'No capacity left this quarter.':'You need '+money(Math.max(0,fee+a.cost-s.cash))+' more to exhibit one unit.')+'</p>')+'</div>'+
      btn('confirmbatch:d','Launch · '+money(total)+' '+L('arrow',18),'primary full',!next)
  }
  function configure(s,qty){
    const p=s.draft, info=S.info(s,p),style=p.style||'demo',max=S.maxBatch(s,p,S.fee(s))
    const programs=Object.entries(names).map(([k,name])=>{
      const a=S.info(s,{...p,style:k})
      return btn('program:'+k,'<b>'+name+'</b><small>'+count(a.demand)+' expected</small>','expo-program '+(k===style?'on':''),false,'aria-pressed="'+(k===style)+'"')
    }).join('')
    const price='<div class="stepper">'+btn('ticket:-25',L('minus',16),'',p.price<=25,'aria-label="Lower launch price"')+'<b class="amount">'+money(p.price)+'</b>'+btn('ticket:25',L('plus',16),'',p.price>=5000,'aria-label="Raise launch price"')+'</div>'
    const batch='<div class="stepper">'+btn('qty:d:-1',L('minus',16),'',qty<=1,'aria-label="Build one fewer"')+'<b class="amount" id="expo-count">'+count(qty)+'</b>'+btn('qty:d:1',L('plus',16),'',qty>=max,'aria-label="Build one more"')+'</div>'
    return '<div class="launch-layout"><div class="launch-side">'+stage(p,S.year(s),true)+
      '<div><div class="eyebrow">Choose a show</div><div class="expo-programs">'+programs+'</div></div><p class="program-tip">'+txt(pitchLine(s,p,info))+'</p>'+BuyerMail.booking(s,p,info)+'</div>'+
      '<div class="launch-side launch-order"><div class="eyebrow">'+S.date(s)+' · Production order</div>'+
      '<div class="row"><span>Retail price</span>'+price+'</div>'+row('Margin per sale',money(info.margin),info.margin<0?'negative':'')+
      row('Dealer orders',count(info.ordinary))+row(txt(info.bench.niche),count(info.direct)+' direct')+
      '<div class="row"><span>First batch</span>'+batch+'</div>'+
      (max>1?btn('matchbatch','Match orders · '+count(Math.min(max,Math.max(1,info.demand)))+' units','link size-launch'):'')+
      (max>1?'<input type="range" id="quantity" min="1" max="'+max+'" value="'+qty+'" data-batch="d" aria-label="First production batch">':'')+
      '<div id="expo-quote" aria-live="polite">'+quote(s,p,qty)+'</div><p class="launch-fine">Closing cash includes all products and overhead. Sales settle when you advance.</p></div></div>'
  }
  function audience(s,p,i){
    if(!p.bench||p.retired||s.turn!==p.turn||s.over||s.event||s.won||p.encore)return ''
    const f=floor(p)
    return '<div class="floor-call"><div class="eyebrow">One last question from '+txt(f.guest)+'</div><p>'+txt(f.question)+'</p>'+
      '<div class="expo-programs">'+btn('encore:'+i+':lab','<b>Give a sample</b><small>−1 unit · +'+f.points+' RP · +1 rep</small>','expo-program',!p.stock)+
      btn('encore:'+i+':tour','<b>Tour the shops</b><small>'+money(f.cost)+' · +20% dealer orders for 3 quarters</small>','expo-program',s.cash<f.cost)+'</div></div>'
  }
  function review(s,p,i,stars,report){
    const active=p.turn===s.turn&&!p.retired&&!s.over&&!s.won&&!s.event
    const r=p.review,info=S.info(s,p)
    const more=active?Math.min(S.maxBatch(s,p),info.demand-p.stock):0
    return '<div class="launch-layout review-layout"><div class="launch-side">'+stage(p,p.year)+
      '<div class="press-report"><div class="eyebrow">'+txt(r.outlet)+'</div><h2>'+txt(r.headline)+'</h2>'+stars+'<blockquote>“'+txt(r.quote)+'”</blockquote></div>'+
      '</div><div class="launch-side launch-record"><div class="eyebrow">On the show floor</div><p>'+txt(r.crowd)+'</p>'+
      (p.bench?'<p class="stage-note">'+txt(outcome(p))+'</p>':'')+audience(s,p,i)+(p.pilot?'<p class="mail-progress">'+txt(Pilots.progress(s,p))+' · '+money(p.pilot.price)+' each</p>':'')+
      (active?'<div>'+row('Ready to sell',count(p.stock)+' units')+row('Dealer orders',count(info.ordinary))+row('Direct orders',count(info.direct))+'</div>':
        '<div>'+row('Lifetime sales',count(p.sold))+row('Specialist sales',count(p.direct||0))+row('Revenue',money(p.sales))+'</div>')+
      (more>0?btn('topup:'+i,'Build '+count(more)+' more · '+money(more*info.cost),'secondary full'):'')+
      report+'<div class="actions">'+btn('close',active?'Back':'Close','secondary')+(active?btn('advance','Sell this quarter '+L('next',16),'primary'):btn('clone:'+i,'Revise design '+L('arrow',16),'primary',s.over||!!s.event||s.won))+'</div></div></div>'
  }
  let timer=0,scene=null
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function stop(){
    clearTimeout(timer);scene=null
  }
  function cycle(){
    clearTimeout(timer)
    if(!scene||document.hidden||!scene.canvas.isConnected)return
    const {canvas,p,year,rating,step}=scene
    ExpoArt.draw(canvas,{spec:{...p,year},year,style:p.style||'demo',rating,frame:motion.matches?0:step%8})
    if(scene.live&&step<16&&!motion.matches){
      scene.step++
      timer=setTimeout(cycle,step===6||step===14?170:460)
    }
  }
  function paint(p,year,rating,live){
    stop()
    const canvas=document.getElementById('expo-scene')
    if(!canvas)return
    scene={canvas,p,year,rating:live?rating:3,step:0,live}
    cycle()
  }
  document.addEventListener('visibilitychange',cycle)
  motion.addEventListener('change',cycle)
  globalThis.Premiere={configure,review,paint,stop,respond,quote,preview}
})()

/* The Company — the calendar only moves at the player's request. */
(() => {
  'use strict'
  if(typeof module!=='undefined'&&module.exports&&!globalThis.Engineering)require('./engineering.js')
  if(typeof module!=='undefined'&&module.exports&&!globalThis.Pilots)require('./pilots.js')
  const E=globalThis.Engineering, P=globalThis.Pilots
  const types = {
    pc:       ['Personal computer',1975,0,1,650,'Orbit'],
    console:  ['Game console',1978,18,.72,475,'Arcade'],
    phone:    ['Mobile phone',1985,42,1.3,895,'Relay'],
    wearable: ['Wearable',1995,75,.88,590,'Tempo'],
    neural:   ['Neural link',2010,120,1.72,1295,'Dream']
  }
  const slots = ['Processor','Memory','Display']
  const components = [
    [['N4 Micro',55,6],['Vector 8',90,14],['Atlas 16',155,20],['Helix 32',225,26],['Photon X',320,32]],
    [['4 KB RAM',35,6],['16 KB RAM',70,12],['64 KB RAM',115,19],['1 MB RAM',165,24],['Core array',245,29]],
    [['Green CRT',65,8],['Amber CRT',95,13],['Color CRT',155,19],['Liquid crystal',240,25],['Light field',315,30]]
  ]
  const people = [
    ['Systems engineer','Adds 5 quality points to new designs.',650,175],
    ['Lab engineer','Generates 4 extra research points each quarter.',950,275],
    ['Production lead','Cuts future manufacturing costs by 12%.',1600,420],
    ['Sales director','Boosts demand for every model by 25%.',2750,800],
    ['Industrial designer','Adds 7 quality points to new designs.',5400,1250],
    ['Field scientist','Generates 8 extra research points each quarter.',7500,1700]
  ]
  const tech = {
    silicon:['Integrated circuits',1975,8,500,'Unlock tier 3 parts.'],
    digital:['Digital architecture',1979,26,2400,'Unlock tier 4 parts.','silicon'],
    optics:['Optical computing',1990,65,12500,'Unlock tier 5 parts.','digital'],
    tooling:['Precision tooling',1975,12,1200,'Reduce production cost by 10%.'],
    networks:['Dealer network',1980,32,5500,'Reach 40% more buyers.'],
    automation:['Automated assembly',1986,50,9000,'Double production capacity.','tooling']
  }
  for(const [k,v] of Object.entries(types)) if(k!=='pc') tech[k]=[v[0],v[1],v[2],v[2]*100,'Open a new product line.']
  const sites=[['Home garage',0,175,20],['Assembly loft',6500,750,75],['Silicon works',45000,3900,300],['Research campus',250000,18500,1250],['Orbital foundry',1500000,85000,6000]]
  const rivalNames=['Tandem','Kite Electric','Volta']
  const year=s=>1975+Math.floor(s.turn/4)
  const date=s=>'Q'+(s.turn%4+1)+' '+year(s)
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  const currency=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US')
  const has=(s,id)=>s.tech.includes(id)
  const tier=s=>has(s,'optics')?4:has(s,'digital')?3:has(s,'silicon')?2:1
  const overhead=s=>sites[s.site][2]+s.staff.reduce((n,i)=>n+people[i][3],0)
  const capacity=s=>sites[s.site][3]*(has(s,'automation')?2:1)
  const points=s=>1+Number(s.staff.includes(1))*4+Number(s.staff.includes(5))*8+s.site
  function log(s,text,kind='note') {
    s.log.unshift({text,kind,date:date(s)})
    s.log.length=Math.min(300,s.log.length)
  }
  function mark(s,text) {s.marks.unshift({date:date(s),text});log(s,text,'star')}
  function fresh(){
    return {v:1,deskVersion:1,turn:0,company:'Orbit Works',cash:5000,rp:0,rep:0,site:0,staff:[],tech:['pc'],products:[],event:null,over:false,won:false,
      draft:{type:'pc',name:'Orbit 01',parts:[1,0,0],price:650,color:0},sold:0,revenue:0,spent:0,last:null,boost:1,used:0,
      rivals:rivalNames.map((name,i)=>({name,units:[14,10,7][i],strength:[1,.8,.65][i],launch:0})),
      chart:[{turn:0,cash:5000,sales:0,profit:0,units:0}],marks:[{date:'Q1 1975',text:'Founded in a rented garage with $5,000.'}],
      log:[{date:'Q1 1975',kind:'flag',text:'Design your first computer and launch it at the trade show.'},{date:'Q1 1975',kind:'note',text:'The garage is yours. Rent and utilities cost $175 a quarter.'}]}
  }
  function context(s,p=s.draft,seed=s.turn) {
    return {...p,year:year(s),turn:s.turn,seed,company:s.company,rival:seed%3}
  }
  function partName(s,p,i,j=p.parts[i]){
    if(i===2 && p.type!=='pc')return ({
      console:['RF video','Coax video','RGB video','Digital video','Holo output'],
      phone:['Dot matrix','Backlit LCD','Color LCD','Touch panel','Edge display'],
      wearable:['LED digits','Mono LCD','Color LCD','OLED panel','Micro prism'],
      neural:['Light strip','Eye tracker','Retinal HUD','Sensory mesh','Dream lens']
    })[p.type][j]
    if(i===1 && (p.year||year(s))>=1985){
      const offset=Math.min(3,Math.floor(((p.year||year(s))-1975)/10))
      return [['4 KB','16 KB','64 KB','1 MB','4 MB'],['64 KB','256 KB','1 MB','4 MB','16 MB'],['4 MB','16 MB','64 MB','256 MB','1 GB'],['1 GB','4 GB','8 GB','16 GB','32 GB']][offset][j]+' RAM'
    }
    return components[i][j][0]
  }
  // Every product line has a different buying season and adoption curve.
  function climate(s,id,delta=0){
    const t=s.turn+delta,y=1975+Math.floor(t/4), q=t%4
    if(y<types[id][1])return 0
    if(y===1975)return 1
    const age=y-types[id][1]
    const seasons={pc:[.96,.89,1.3,1.05],console:[.78,.85,1.08,1.62],phone:[.96,1.18,.88,1.2],wearable:[1.34,.9,.95,1.18],neural:[1.17,.92,1.15,1.02]}
    const phase=age<3?1.32:age<12?1.15:age<26?1:.84
    return Math.round(100*phase*seasons[id][q])/100
  }
  const lines=Object.keys(types)
  function focus(s,i){
    const open=lines.filter(k=>year(s)>=types[k][1])
    return open[(Math.floor((s.rivals[i].launch+i*3)/4)+i)%open.length]
  }
  function info(s,p=s.draft){
    const t=types[p.type]
    const parts=p.parts.map((j,i)=>components[i][j])
    const legacy=p.id&&!p.bench
    const bench=p.bench||E.analyze(p)
    const style=p.style||'demo'
    const age=s.turn-(p.turn??s.turn)
    const effect=legacy?{multiplier:1,premium:0,following:0}:E.effects({...p,year:p.year||year(s)},bench,style,age)
    const base=p.base??(65+parts.reduce((n,a)=>n+a[1],0)+bench.extra)*t[3]
    const cost=Math.ceil(base*(s.staff.includes(2)?.88:1)*(has(s,'tooling')?.9:1))
    const quality=p.quality??Math.min(100,10+bench.qualityDelta+parts.reduce((n,a)=>n+a[2],0)+(s.staff.includes(0)?5:0)+(s.staff.includes(4)?7:0))
    const expected=Math.min(86,35+(year(s)-1975)*1.12)
    const value=t[4]*(1+(quality-expected)/97+effect.premium)
    const rating=p.rating??clamp(Math.round(3.35+(quality-expected)/20+(value-p.price)/t[4]*3.8),1,5)
    const competition=s.rivals.reduce((n,r)=>n+r.strength,0)/3
    const scale=Math.pow(1.115,year(s)-1975)
    const appeal=clamp(.95+(quality-expected)/55,.08,2)*clamp(1.08+(value-p.price)/t[4]*1.6,.01,2)
    const crowded=s.products.filter(q=>q.type===p.type&&!q.retired&&q.id!==p.id).length
    const share=year(s)===1975?1:1.13-.08*s.rivals.filter((r,i)=>focus(s,i)===p.type).length
    const pressure=globalThis.Rivalry?.factor(s,p)??1
    const compatible=!!legacy||!bench.issues.length
    const reputation=p.id?s.rep:clamp(s.rep+rating-2,0,100)
    const pool=climate(s,p.type)*share*(8+reputation*.16)*scale*(.8+rating*.07)*s.boost*
      (s.staff.includes(3)?1.25:1)*(has(s,'networks')?1.4:1)*(1.12-.13*competition)/(1+crowded*.4)
    const promotion=p.encore==='tour'&&age<3?1.2:1
    const ordinary=compatible?Math.max(0,Math.round(promotion*effect.multiplier*pressure*pool*appeal*Math.pow(.916,age))):0
    // Specialty buyers base their decision on task fit and tolerate a premium.
    // They shop direct, bypassing a rival's dealer sale.
    const audiencePrice=t[4]*(.66+bench.specialty/130+(quality-expected)/165)
    const willingness=clamp(1.05+(audiencePrice-p.price)/t[4]*1.45,0,1.35)
    const pilot=p.id?p.pilot:P.book(s,p,bench)
    const reserved=pilot&&age<2&&!p.retired?pilot.qty-pilot.filled:0
    const direct=compatible?reserved+Math.round(pool*effect.following*willingness*Math.pow(.94,age)):0
    const demand=ordinary+direct
    return {cost,quality,rating,demand,ordinary,direct,pilot,reserved,margin:p.price-cost,value:Math.round(value),bench,base,compatible,pressure,effect}
  }
  const available=s=>!s.over&&!s.event&&!s.won
  const canPay=(s,n)=>available(s)&&n>=0&&s.cash>=n
  function pay(s,n){s.cash-=n;s.spent+=n}
  function maxBatch(s,p=s.draft,fee=0){return Math.max(0,Math.min(capacity(s)-s.used,Math.floor((s.cash-fee)/info(s,p).cost)))}
  const fee=s=>Math.round(350*types[s.draft.type][3])
  function launch(s,qty){
    const p=s.draft
    if(!available(s)||!Number.isInteger(qty)||qty<1||qty>maxBatch(s,p,fee(s))||!has(s,p.type)||p.parts.some(j=>j>tier(s))||s.products.some(q=>q.turn===s.turn))return false
    const a=info(s,p)
    if(!a.compatible)return false
    const product={...p,parts:p.parts.slice(),board:E.board(p),bench:a.bench,style:p.style||'demo',launchPrice:p.price,initial:qty,id:s.products.length+1,year:year(s),turn:s.turn,quality:a.quality,rating:a.rating,stock:qty,auto:true,sold:0,sales:0,retired:false,
      base:a.base,costs:qty*a.cost+fee(s)}
    if(a.pilot){
      product.pilot={...a.pilot}
      if(s.pinnedBuyer===a.pilot.client)delete s.pinnedBuyer
    }
    pay(s,product.costs);s.used+=qty
    product.review=globalThis.Stories?.review(context(s,product,s.products.length))||{headline:'A new name takes the floor',outlet:'Signal',quote:'A whole desk of ideas in one little box.',crowd:'A line forms two booths deep.'}
    s.products.unshift(product)
    s.rep=clamp(s.rep+a.rating-2,0,100)
    if(s.products.filter(q=>q.type===p.type).length===1) mark(s,'First '+types[p.type][0].toLowerCase()+' unveiled at the expo.')
    if(product.style==='technical'&&a.effect.trial>=a.effect.target&&!s.firstTrial){
      s.firstTrial=true
      mark(s,p.name+' cleared the speed trial with '+a.effect.trial+' points against a target of '+a.effect.target+'.')
    }
    log(s,p.name+' earns '+a.rating+'/5 from '+product.review.outlet+'.','star')
    s.draft={...p,board:E.board(p),style:'demo',name:types[p.type][5]+' '+String(product.id+1).padStart(2,'0'),parts:p.parts.slice()}
    return true
  }
  function make(s,p,qty){
    if(!available(s)||!s.products.includes(p)||p.retired||!Number.isInteger(qty)||qty<1||qty>maxBatch(s,p))return false
    const n=qty*info(s,p).cost
    pay(s,n);s.used+=qty;p.stock+=qty;p.costs+=n
    return true
  }
  function hire(s,i){
    if(!Number.isInteger(i)||!people[i]||s.staff.includes(i)||!canPay(s,people[i][2]))return false
    pay(s,people[i][2]);s.staff.push(i);log(s,people[i][0]+' joined the team.','team');return true
  }
  function research(s,id){
    const t=tech[id]
    if(!Object.hasOwn(tech,id)||has(s,id)||!canPay(s,t[3])||s.rp<t[2]||year(s)<t[1]||(t[5]&&!has(s,t[5])))return false
    s.rp-=t[2];pay(s,t[3]);s.tech.push(id);mark(s,'Researched '+t[0].toLowerCase()+'.');return true
  }
  function upgrade(s){
    const site=sites[s.site+1]
    if(!site||!canPay(s,site[1]))return false
    pay(s,site[1]);s.site++;mark(s,'Moved into the '+site[0].toLowerCase()+'.');return true
  }
  function choose(s,index){
    const c=s.event?.choices[index]
    if(!c||!Number.isInteger(index)||s.cash+c.cash<0||s.over)return false
    pay(s,-c.cash);s.rp+=c.rp;s.rep=clamp(s.rep+c.rep,0,100);s.boost=c.demand;log(s,c.after,'flag');s.event=null;return true
  }
  // One allocation pass backs the public forecast and the actual quarter.
  // Reserve funds for every auto-batch before collecting the first receipt.
  function orders(s){
    let cash=s.cash, room=capacity(s)-s.used, sales=0,units=0,lost=0,direct=0
    const lines=[]
    for(const p of s.products){
      if(p.retired)continue
      const a=info(s,p)
      const want=p.auto&&p.turn!==s.turn?Math.max(0,a.demand-p.stock):0
      const build=Math.max(0,Math.min(want,room,Math.floor(cash/a.cost)))
      const sold=Math.min(p.stock+build,a.demand)
      const club=Math.min(sold,a.direct)
      // Deliver promised machines first. A markdown for dealers never alters
      // the price of an order already agreed on the show floor.
      const reserved=Math.min(club,a.reserved)
      const amount=(sold-reserved)*p.price+reserved*(p.pilot?.price||0)
      cash-=build*a.cost;room-=build
      lost+=a.demand-sold;units+=sold;sales+=amount;direct+=club
      lines.push({p,build,sold,club,demand:a.demand,unfilled:a.demand-sold,amount,reserved,cost:build*a.cost})
    }
    const fixed=overhead(s), spent=s.spent+s.cash-cash+fixed, profit=sales-spent
    return {lines,units,sales,lost,direct,fixed,profit,spent,end:cash+sales-fixed}
  }
  function advance(s){
    if(!available(s)||s.won)return false
    const {lines:plan,sales,units,lost,direct,fixed,spent,profit,end}=orders(s)
    for(const {p,build,sold,club,unfilled,amount,reserved,cost} of plan){
      p.stock+=build-sold;p.costs+=cost;p.sold+=sold;p.sales+=amount;p.last=sold
      p.direct=(p.direct||0)+club;p.lastDirect=club;p.lastLost=unfilled;p.lastReceipts=amount
      if(reserved){
        const ticket=p.pilot
        ticket.filled+=reserved
        if(ticket.filled===ticket.qty){
          const buyer=P.buyers[ticket.client]
          mark(s,p.name+' delivered to '+buyer.name+'. '+buyer.done)
        }
      }
      if(p.pilot&&s.turn-p.turn===1&&p.pilot.filled<p.pilot.qty){
        log(s,P.buyers[p.pilot.client].name+' closed its order with '+(p.pilot.qty-p.pilot.filled)+' units unfilled.','note')
      }
    }
    s.cash=end;s.revenue+=sales
    s.last={sales,units,profit,lost,fixed,spent,direct}
    s.spent=0;s.rp+=points(s);s.used=0;s.boost=1
    s.rivals.forEach((r,i)=>{
      if((s.turn+i*3)%11===5){
        r.strength=.85+((s.turn*31+i*7)%13)/14;r.launch=s.turn
        log(s,globalThis.Stories?.rival({...context(s),rival:i})||r.name+' announces a new flagship.','market')
      }
      r.units=Math.round((12+3*Math.sin((s.turn+i*4)/2))*r.strength*Math.pow(1.115,year(s)-1975))
    })
    for(const threshold of [1,100,1000,10000,100000,1000000]) if(s.sold<threshold&&s.sold+units>=threshold)mark(s,threshold===1?'The first unit found a home.':threshold.toLocaleString('en-US')+' units reached customers.')
    if(!s.allLines&&lines.every(id=>s.products.some(p=>p.type===id&&p.sold))){
      s.allLines=true;mark(s,'Shipped a product in all five industries.')
    }
    s.sold+=units
    log(s,(units?units.toLocaleString('en-US')+' sold • ':'')+currency(profit)+' net cash flow.'+(lost?' '+lost+' orders missed.':''),profit<0?'down':'cash')
    s.turn++
    s.chart.push({turn:s.turn,cash:s.cash,sales,profit,units})
    if(s.cash<0){s.over=true;mark(s,'The workshop closed its doors.');return true}
    globalThis.Rivalry?.tick(s)
    if(units>Math.max(...s.rivals.map(r=>r.units))&&!s.leader){
      s.leader=true;mark(s,'Led the market in shipments for the first time.')
    }
    if(!s.specialist&&direct>0){
      s.specialist=true
      const first=plan.find(item=>item.club)
      mark(s,first.p.bench.niche+' placed the first specialist order for '+first.p.name+'.')
    }
    if(s.turn%4===0){
      const newTech=Object.values(tech).filter(t=>t[1]===year(s))
      if(newTech.length)log(s,'Research available — '+newTech.map(t=>t[0]).join(', ')+'.','research')
      else if(globalThis.Stories) log(s,Stories.news(context(s,s.draft,s.turn/4)),'note')
    }
    if(s.turn===240){s.won=true;mark(s,'Sixty years in business. The board salutes you.')}
    if(s.turn%9===4&&globalThis.Stories&&!s.won)s.event=Stories.event(context(s,s.draft,Math.floor(s.turn/9)))
    return true
  }
  function valid(s){
    const int=Number.isSafeInteger
    const positive=n=>int(n)&&n>=0
    const string=x=>typeof x==='string'&&x.trim().length>0
    const array=(xs,check)=>Array.isArray(xs)&&xs.every(check)
    const distinct=xs=>new Set(xs).size===xs.length
    if(!s||s.v!==1||(s.deskVersion!==undefined&&s.deskVersion!==1)||!string(s.company)||s.company.length>24||![s.turn,s.rp,s.rep,s.site,s.used,s.sold,s.revenue].every(positive)||
      !int(s.cash)||!int(s.spent)||s.rep>100||!sites[s.site]||!(s.boost>0&&s.boost<=2)||typeof s.over!=='boolean'||typeof s.won!=='boolean'||s.over!==(s.cash<0))return false
    if(s.pinnedBuyer!==undefined&&(!positive(s.pinnedBuyer)||!P.buyers[s.pinnedBuyer]))return false
    if(!array(s.tech,i=>i==='pc'||Object.hasOwn(tech,i))||!s.tech.includes('pc')||!distinct(s.tech)||
      !array(s.staff,i=>positive(i)&&people[i])||!distinct(s.staff)||s.used>capacity(s))return false
    if(globalThis.Rivalry&&!globalThis.Rivalry.valid(s))return false
    const built=p=>!p.bench||[...Object.keys(E.scores),'watts','limit','heat','cooling','specialty','qualityDelta','extra'].every(k=>int(p.bench[k]))&&string(p.bench.niche)&&Array.isArray(p.bench.issues)&&!p.bench.issues.length&&typeof p.bench.tuned==='boolean'
    const spec=p=>p&&E.valid(p.board)&&P.valid(p)&&built(p)&&(p.encore===undefined||['tour','lab'].includes(p.encore))&&(p.style===undefined||typeof p.style==='string'&&Object.hasOwn(E.styles,p.style))&&typeof p.type==='string'&&Object.hasOwn(types,p.type)&&has(s,p.type)&&string(p.name)&&p.name.length<=28&&positive(p.color)&&p.color<6&&
      int(p.price)&&p.price>=25&&p.price<=5000&&array(p.parts,i=>positive(i)&&i<=tier(s))&&p.parts.length===3
    const draftKeys=['type','name','parts','price','color','board','style']
    const draft=p=>spec(p)&&Object.keys(p).every(k=>draftKeys.includes(k))
    if(!draft(s.draft)||(s.reference!==undefined&&!draft(s.reference))||!array(s.products,p=>spec(p)&&positive(p.stock)&&positive(p.costs)&&positive(p.sold)&&positive(p.sales)&&positive(p.turn)&&p.turn<=s.turn&&
      positive(p.id)&&p.id>0&&positive(p.year)&&positive(p.quality)&&
      (p.initial===undefined||positive(p.initial))&&(p.direct===undefined||positive(p.direct)&&p.direct<=p.sold)&&
      ['last','lastDirect','lastReceipts','lastLost'].every(k=>p[k]===undefined||positive(p[k]))&&
      (p.launchPrice===undefined||int(p.launchPrice)&&p.launchPrice>=25&&p.launchPrice<=5000)&&p.quality<=100&&int(p.rating)&&p.rating>=1&&p.rating<=5&&Number.isFinite(p.base)&&p.base>0&&
      typeof p.auto==='boolean'&&typeof p.retired==='boolean'&&p.review&&[p.review.quote,p.review.headline,p.review.crowd,p.review.outlet].every(string)))return false
    if(!distinct(s.products.map(p=>p.id)))return false
    const entry=e=>e&&string(e.date)&&string(e.text)
    if(!array(s.chart,v=>v&&positive(v.turn)&&int(v.cash)&&positive(v.sales)&&int(v.profit)&&positive(v.units))||s.chart.length!==s.turn+1||
      !array(s.rivals,r=>r&&string(r.name)&&positive(r.units)&&Number.isFinite(r.strength)&&r.strength>0&&positive(r.launch))||s.rivals.length!==3||
      !array(s.log,entry)||!array(s.marks,entry))return false
    if(s.last&&(![s.last.sales,s.last.units,s.last.profit,s.last.lost,s.last.spent,s.last.fixed].every(int)||
      s.last.direct!==undefined&&!positive(s.last.direct)))return false
    return s.event===null||!!(s.event&&string(s.event.title)&&string(s.event.body)&&
      array(s.event.choices,c=>c&&string(c.label)&&string(c.after)&&int(c.cash)&&positive(c.rp)&&int(c.rep)&&c.demand>0&&c.demand<=2)&&
      s.event.choices.some(c=>s.cash+c.cash>=0))
  }
  globalThis.Sim={fresh,orders,climate,focus,types,sites,slots,components,people,tech,year,date,tier,has,partName,info,capacity,overhead,points,launch,make,fee,maxBatch,hire,research,upgrade,choose,advance,valid,currency,log,mark,clamp}
})()

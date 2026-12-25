/* A board is a bill of materials. Scores describe the hardware as shipped. */
(() => {
  'use strict'
  const clamp=(n,lo=0,hi=100)=>Math.min(hi,Math.max(lo,Math.round(n)))
  const sockets=['cpu','ram','display','power','chassis','card']
  const labels=['Processor','Memory','Display','Power supply','Enclosure','Expansion']
  const defaults={power:1,chassis:1,card:0}
  const board=p=>({...defaults,...p.board})
  const valid=b=>b===undefined||!!(b&&['power','chassis','card'].every(k=>Number.isInteger(b[k])&&b[k]>=0&&b[k]<kit[k].length))
  const kit={
    power:[
      ['Compact',-18,57,3,'Low draw and easy to carry. Best for simple builds.'],
      ['Standard',0,78,6,'The garage staple. Enough for most early designs.'],
      ['High output',52,180,13,'Feeds the fastest chips but adds heat and fan noise.'],
      ['High efficiency',82,134,2,'A cool, quiet supply for demanding portable systems.']
    ],
    chassis:[
      ['Open frame',-15,79,0,'Exposed sockets for repair clubs. Noisy on a desk.'],
      ['Steel shell',0,54,0,'A tough all-round enclosure with a single fan.'],
      ['Quiet shell',32,40,0,'Sound damping delights studios. Watch the heat.'],
      ['Finned case',58,114,0,'Deep heat sinks and twin fans for high sustained loads.']
    ],
    card:[
      ['Empty socket',0,0,0,'Leave room for owners to add their own boards.'],
      ['Audio synthesizer',43,8,6,'Eight voices for small studios and composers.'],
      ['Math coprocessor',55,15,12,'Run complex calculations for engineers and surveyors.'],
      ['Radio modem',62,11,7,'Send field reports from beyond the telephone grid.'],
      ['Video accelerator',80,26,19,'Draw quick sprites and fine lines for game rooms.'],
      ['Access controller',37,5,3,'Switch input and speech cues for accessible workplaces.']
    ]
  }
  const scores={speed:'Computation',graphics:'Graphics',comfort:'Ergonomics',connectivity:'Connectivity'}
  const styles={
    demo:['Live demo','Show a little of everything. The standard trade show fee covers it.'],
    value:['Price reveal','Dealers want a bargain. A strong discount moves extra boxes.'],
    technical:['Speed trial','Run a demanding workload. A fast, cool board wins the room.'],
    niche:['Specialist preview','Invite one community. A close match can support a premium.']
  }
  function analyze(p){
    const [cpu,ram,display]=p.parts,{power,chassis,card}=board(p)
    const supply=kit.power[power],shell=kit.chassis[chassis],addon=kit.card[card]
    const issues=[]
    const fail=(slot,msg)=>issues.push({slot,msg})
    const watts=[10,18,29,44,61][cpu]+[5,7,10,14,18][ram]+[23,26,35,18,31][display]+addon[2]+7
    const limit=supply[2],cooling=shell[2]
    const heat=[8,14,22,32,44][cpu]+[3,4,6,9,12][ram]+[10,12,20,7,17][display]+addon[3]+supply[3]
    if(watts>limit)fail('power','Needs '+(watts-limit)+' W more. Fit a larger supply or reduce the load.')
    if(heat>cooling)fail('chassis','Heat exceeds capacity by '+(heat-cooling)+' W. Add cooling or use lower-power parts.')
    if(card===4&&ram<1)fail('ram','The video buffer needs tier 2 memory or higher.')
    if(card===2&&cpu<1)fail('cpu','The coprocessor requires a tier 2 data bus.')
    if(display>=3&&cpu<2)fail('cpu','The panel driver needs a tier 3 processor or higher.')
    if(display>=2&&ram<1)fail('ram','Color output needs tier 2 memory or higher.')
    if(cpu>=3&&ram<cpu-2)fail('ram','This fast processor needs tier '+(cpu-1)+' memory or higher.')
    const speed=clamp(19+cpu*13+ram*6+(card===2?24:0)-Math.max(0,cpu-ram-1)*7)
    const graphics=clamp(17+display*13+ram*5+cpu*3+(card===4?29:0))
    const comfort=clamp(37+display*5+[9,0,-13,15][power]+[-13,0,23,-7][chassis]+(card===5?26:0)+(card===1?8:0))
    const connectivity=clamp(17+cpu*6+ram*5+(card===3?49:card===5?17:0)+(chassis===0?10:0))
    const niche=['Home enthusiasts','Independent studios','Engineering firms','Field correspondents','Arcade operators','Adaptive classrooms'][card]
    let specialty=[
      30+ram*5+cpu*4+(chassis===0?30:0)+(power===0?19:0),
      49+ram*7+(chassis===2?25:0)+(power===3?14:0)+display*2,
      speed+ram*3+(chassis===3?12:0),
      connectivity+(power===0||power===3?17:0),
      graphics+cpu*4+(display>=2?17:0),
      comfort+(ram>=1?13:0)+(power===3?7:0)
    ][card]
    specialty=clamp(specialty)
    const tuned=power!==1||chassis!==1||card!==0
    const qualityDelta=tuned?clamp((specialty-39)/9+(chassis===0?-3:0)+(power===2?-1:0),-5,9):0
    const extra=supply[1]+shell[1]+addon[1]
    return {speed,graphics,comfort,connectivity,watts,limit,heat,cooling,niche:card===0&&chassis===0?'Repair clubs':niche,specialty,qualityDelta,extra,issues,tuned}
  }
  // Every platform weights the same hardware differently. The launch program
  // is a short-lived source of orders. Specialist communities stay for longer.
  function effects(p,m,style,age=0){
    const key=Object.hasOwn(styles,style)?style:'demo'
    const list=Sim.types[p.type][4]
    const target=clamp(50+((p.year||1975)-1975)*.4)
    const balance=clamp((m.speed+m.graphics+m.comfort+m.connectivity)/4)
    const fit={pc:m.speed,console:m.graphics,phone:m.connectivity,wearable:m.comfort,neural:(m.speed+m.comfort)/2}[p.type]
    const standard={pc:32,console:20,phone:23,wearable:37,neural:34.5}[p.type]
    const specialty=m.specialty/100
    const base=1+(fit-standard)/260+(m.tuned?(specialty-.5)*.13:0)
    const trial=clamp(m.speed*.65+m.graphics*.35+(m.cooling-m.heat>=12?9:0))
    let publicity=1, premium=0
    if(key==='value') publicity=(p.launchPrice??p.price)<=list*.87?1.38:(p.launchPrice??p.price)<=list?1.12:.84
    if(key==='technical'){
      publicity=trial>=target?1.27:.86
      if(trial>=target)premium=.045
    }
    if(key==='niche'){
      publicity=.67+specialty*.5
      premium=.08*specialty
    }
    const news=Math.max(0,1-age/5)
    const multiplier=base*(1+(publicity-1)*news)
    const following=m.tuned||key==='niche'?Math.max(0,(specialty-.38)*.62)*(key==='niche'?1.5:1):0
    return {multiplier,premium:premium*news,fit:clamp(fit),balance,trial,target,publicity,following}
  }
  function set(p,slot,value){
    const i=sockets.indexOf(slot)
    if(i<0||!Number.isInteger(value)||value<0||value>=(i<3?5:kit[slot].length))return false
    if(i<3)p.parts[i]=value
    else p.board={...board(p),[slot]:value}
    return true
  }
  function suggest(p){
    const q={...p,parts:[...p.parts],board:board(p)}
    if(q.board.card===2)q.parts[0]=Math.max(1,q.parts[0])
    if(q.parts[2]>=3)q.parts[0]=Math.max(2,q.parts[0])
    q.parts[1]=Math.max(q.parts[1],q.parts[0]-2,(q.board.card===4||q.parts[2]>=2)?1:0)
    const m=analyze(q)
    if(m.watts>m.limit)q.board.power=m.watts<=78?1:2
    const a=analyze(q)
    if(a.heat>a.cooling)q.board.chassis=a.heat<=54?1:3
    return q
  }
  globalThis.Engineering={sockets,labels,defaults,board,kit,scores,styles,valid,analyze,effects,set,suggest}
})()

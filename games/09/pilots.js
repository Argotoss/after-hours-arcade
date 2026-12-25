/* Each community buys one small pilot run per product family.
   Their promises are written into the launch record, never into global flags. */
(() => {
  'use strict'
  const E=Engineering
  const buyers=[
    {
      name:'Socket Street Co-op',tag:'Lids off',rate:.92,size:5,ink:'#33806f',
      ask:'We mend our own gear at the Saturday swap. Leave the slot free, the screws visible and the power brick small enough to share.',
      done:'At the next swap, a twelve-page repair manual is already on sale beside the spare fuses.',
      checks:(p,b)=>[['chassis','Open frame',b.chassis===0],['power','Compact supply',b.power===0]]
    },
    {
      name:'Afterlight Studios',tag:'Room tone',rate:1.13,size:4,ink:'#b74838',
      ask:'We record in the old tram depot. The room has a beautiful echo. A cooling fan does too. We need eight voices and a quiet box.',
      done:'The first record made on the new machines arrives in a plain sleeve. The label reads “Side B recorded entirely after midnight.”',
      checks:(p,b,m)=>[['chassis','Quiet shell',b.chassis===2],['power','Heat at most 40 W',m.heat<=40]]
    },
    {
      name:'Meridian Survey',tag:'The long traverse',rate:1.24,size:3,ink:'#416a9d',
      ask:'Our crew closes a survey loop every night. A fast first minute is no use if the last calculation cooks the machine.',
      done:'A rolled survey map comes back with a tiny drawing of your machine tucked into the compass rose.',
      checks:(p,b,m)=>[['ram','Computation of 60+',m.speed>=60],['chassis','8 W cooling to spare',m.cooling-m.heat>=8]]
    },
    {
      name:'Channel Nine Ferry',tag:'Signal at sea',rate:1.19,size:4,ink:'#396779',
      ask:'We send tide tables from a battery on the bridge. A portable supply and a steady radio signal matter more than speed.',
      done:'A receipt flashes in from the outer harbor. For the first time, all the departure boards agree.',
      checks:(p,b,m)=>[['power','Compact or efficient supply',[0,3].includes(b.power)],['cpu','Connectivity of 70+',m.connectivity>=70]]
    },
    {
      name:'Sundown Arcade',tag:'Last bus home',rate:1.31,size:4,ink:'#914577',
      ask:'Our doors stay open for fourteen hours. The last race of the night should be as smooth as the first one.',
      done:'The arcade puts your name under the high scores. Someone has set a record using only the left hand.',
      checks:(p,b,m)=>[['display','Graphics of 65+',m.graphics>=65],['chassis','12 W cooling to spare',m.cooling-m.heat>=12]]
    },
    {
      name:'Windmill School',tag:'Every switch',rate:1.09,size:5,ink:'#93601a',
      ask:'Every desk has a different switch layout. Give us enough memory to save the settings and controls a child can use all morning.',
      done:'The class sends a drawing of six different controllers. The seventh page is an invitation to graduation.',
      checks:(p,b,m)=>[['ram','Tier 2 memory or higher',p.parts[1]>=1],['chassis','Ergonomics of 80+',m.comfort>=80]]
    }
  ]
  function inspect(s,p,client=E.board(p).card,m=E.analyze(p)){
    const buyer=buyers[client],b=E.board(p)
    const checks=[['card',E.kit.card[client][0],b.card===client],...buyer.checks(p,b,m)]
    if(m.issues.length)checks.push([m.issues[0].slot,'Resolve board conflicts',false])
    const price=Math.floor(Sim.types[p.type][4]*buyer.rate/25)*25
    const qty=Math.round(buyer.size*Math.pow(1.09,Math.min(60,Sim.year(s)-1975)))
    const prior=s.products.find(q=>q.type===p.type&&q.pilot?.client===client)
    const ready=!prior&&checks.every(item=>item[2])
    return {buyer,client,qty:prior?.pilot.qty??qty,price,checks,prior,ready,
      signed:ready&&p.price<=price&&p.style==='niche'}
  }
  function book(s,p,m){
    if(p.id||p.style!=='niche'||m.issues.length)return null
    const a=inspect(s,p,E.board(p).card,m)
    return a.signed?{client:a.client,qty:a.qty,filled:0,price:p.price}:null
  }
  function valid(p){
    const t=p.pilot, int=Number.isSafeInteger
    return t===undefined||!!(t&&p.id&&p.bench&&p.style==='niche'&&
      int(t.client)&&buyers[t.client]&&t.client===E.board(p).card&&int(t.qty)&&t.qty>0&&t.qty<=10000&&
      int(t.filled)&&t.filled>=0&&t.filled<=t.qty&&t.filled<=(p.direct||0)&&t.filled<=p.sold&&
      int(t.price)&&t.price===p.launchPrice&&t.price>=25&&t.price<=5000)
  }
  function status(s,p){
    if(!p.pilot)return ''
    if(p.pilot.filled===p.pilot.qty)return 'Delivered'
    if(p.retired||s.over||s.turn-p.turn>=2)return 'Expired'
    return s.turn===p.turn?'Two quarters left':'Last quarter'
  }
  function progress(s,p){
    const t=p.pilot
    return t?buyers[t.client].name+' · '+t.filled.toLocaleString('en-US')+' / '+t.qty.toLocaleString('en-US')+' · '+status(s,p):''
  }
  globalThis.Pilots={buyers,inspect,book,valid,status,progress}
})()

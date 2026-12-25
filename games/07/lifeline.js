'use strict'
// The rescue branch is opt-in. A base-game save has no lifeline key at all.
const Lifeline = (() => {
  const lanes=['ridge','basin']
  const carriages={
    infirmary:{name:'Infirmary',product:'spirit',base:2,verb:'Triage',slots:2,detail:'A staffed infirmary saves 1 food per watch and protects one person on a failed rescue.'},
    winch:{name:'Crane car',product:'scrap',base:1,verb:'Rig',slots:2,detail:'A staffed crane raises rescue odds by 14 points. Bolt it beside the engine for 1 more scrap.'}
  }
  Object.assign(types,carriages)
  neighbors.winch='engine'
  const sites=[
    {
      ridge:{name:'Needle Bridge',title:'Throw a line from the bridge',people:3,skill:1,difficulty:8,fee:{scrap:-1},reward:{scrap:4,heat:2},text:'A red locomotive lies tilted in the snow. Three mechanics are on its roof, winding a tow rope round the chimney.',success:'The hook catches the red handrail. One by one the mechanics cross the gap, a brass throttle key dangling from the last coat.'},
      basin:{name:'Bell Cut',title:'Open the buried mail van',people:2,skill:4,difficulty:0,fee:{power:-1},reward:{water:5,food:4},text:'The tracks sink under a drift. Two postmen ring a handbell inside a buried van. Through the ice we can see a red headlamp.',success:'An avalanche of mail spills into the cutting. The postmen emerge laughing. In a canvas sack they carry the spare starter for No. 7.'}
    },
    {
      ridge:{name:'Beacon Stairs',title:'Lower the lantern cradle',people:4,skill:5,difficulty:14,fee:{water:-2},reward:{food:6,spirit:3},text:'Four children are inside the lighthouse lens. Their breath clouds the glass in turns like a slow white signal.',success:'Four children slide down in a wicker coal scuttle. The last one insists on bringing the lamp. It burns beside the bunk room door.'},
      basin:{name:'Low Tide Pier',title:'Pull the ferry through',people:3,skill:3,difficulty:5,fee:{scrap:-1},reward:{water:7,power:4},text:'A ferry bumps the frozen pier. The keepers have tied themselves to its bow so that no one will be lost in the fog.',success:'The fog lifts. Three lighthouse keepers step from their ferry, bringing enough copper wire to make a second radio.'}
    },
    {
      ridge:{name:'Cloud Crossing',title:'Interlock the cable wheels',people:5,skill:4,difficulty:18,fee:{power:-2},reward:{scrap:4,heat:7},text:'High above the treeline, five silhouettes pull a cable car hand over hand. One more gust will take the rope.',success:'The cable sings. Five surveyors come down together, each carrying a different piece of the same enormous map.'},
      basin:{name:'Fern Hollow',title:'Cut through the root cellar',people:3,skill:0,difficulty:6,fee:{heat:-2},reward:{food:10,water:3},text:'Pine roots have stitched a cellar door to its frame. Three gardeners tap a spade against a hot water pipe.',success:'Three gardeners emerge from the dark. One has been carrying a bowl of soup the whole time. Almost none of it has spilled.'}
    },
    {
      ridge:{name:'Chimney Row',title:'Vent the upper furnace',people:3,skill:2,difficulty:9,fee:{water:-2},reward:{heat:10,scrap:3},text:'The last furnace crew are gathered in the narrow shadow of a cooling tower. A steam valve is screaming.',success:'The whistle cuts off. In the sudden quiet, three soot-black workers begin to applaud.'},
      basin:{name:'The Sump',title:'Drain the turbine gallery',people:4,skill:3,difficulty:15,fee:{power:-2},reward:{power:9,scrap:3},text:'Rising salt water has driven four electricians onto the instrument desk. The pumps still work if we can spin them up.',success:'Four electricians step lightly over the draining floor. One points to a switch marked TIDE.'}
    },
    {
      ridge:{name:'White Door',title:'Lift the rockfall cage',people:3,skill:1,difficulty:13,fee:{scrap:-2},reward:{power:5,spirit:6},text:'Behind the avalanche fence the last shift of the mountain railway waits in a wire cage. They can see the sea from here.',success:'The cage door lifts. Three track walkers bring the mountain wind with them, and the smell of salt.'},
      basin:{name:'Hearth Tunnel',title:'Carry the sleepers out',people:4,skill:5,difficulty:18,fee:{heat:-3},reward:{food:8,spirit:5},text:'The clinic has three occupied beds. A young doctor sits on the floor, listening for a whistle between each breath.',success:'The doctor walks beside the last stretcher. When the doors close, somebody in the sleeper starts to hum.'}
    }
  ]
  endings.convoy=['Two trains at dawn','The two locomotives roll onto opposite sides of the tidal wheel. We cut their motors together. For a moment every needle hangs at zero. Then the sea pulls one train east, the other west, and twelve shelter windows light. The people we brought with us lay a table on the platform. There are places set for the next arrival.']
  const active=s=>!!s.lifeline?.active
  const stop=s=>Math.min(5,Math.floor(s.step/2))
  const at=s=>s.event==='station'?s.step/2-1:stop(s)
  const site=(s,n=at(s),lane=s.lifeline?.lane||'ridge')=>sites[n]?.[lane]
  const staffed=(s,c)=>s.cars.includes(c)&&staff(s,c).length>0
  const other=lane=>lane==='ridge'?'basin':'ridge'
  const away=s=>!!(s.lifeline?.linked && active(s) && s.lifeline.order==='ferry' && at(s)<5)
  function ferry(s, lane=s.lifeline?.lane){
    const diverted=site(s,at(s),other(lane))
    if(!diverted)return null
    return {name:diverted.name,people:Math.min(2,diverted.people-1),lane:other(lane)}
  }
  function charges(s,lane=active(s)&&s.step<10?s.lifeline.lane:'main'){
    if(!s.lifeline)return []
    const bill=[],f=s.lifeline
    if(lane==='ridge')bill.push(['Open ridge','heat',-2])
    if(lane==='basin')bill.push(['Flood pumps','power',-2])
    if(f.survivors>=4)bill.push(['Passenger meals','food',-1])
    if(f.survivors>=9)bill.push(['Passenger water','water',-1])
    if(staffed(s,'infirmary'))bill.push(['Infirmary kitchen','food',1])
    if(f.linked){
      if(f.order==='ferry'&&lane!=='main'){
        bill.push(['No. 7 · Remote heater','heat',-1],['No. 7 · Haulage','power',-1])
      }else bill.push(['No. 7 · Dynamo','power',1])
    }
    if(Number.isInteger(f.shift))bill.push(...Passengers.charges(s))
    return bill
  }
  function costs(s,lane){
    const bill={}
    for(const [,k,v] of charges(s,lane))bill[k]=(bill[k]||0)+v
    return Object.fromEntries(Object.entries(bill).filter(([,v])=>v))
  }
  function approach(s,missing){
    const f=s.lifeline
    if(!f||!active(s)||s.step>=10)return
    f.onDuty=staffed(s,f.car)
    if(away(s)&&(missing.includes('heat')||missing.includes('power')))f.stranded=true
  }
  const attendant=(s,c)=>s.lifeline?.car===c&&(s.event==='station'?s.lifeline.onDuty??staffed(s,c):staffed(s,c))
  function techniques(s,n){
    const f=s.lifeline
    if(typeof RescueTeam==='object')return RescueTeam.effect(s,f.team,n,f.lane)
    return {name:'',description:'',chance:0,reward:{},rest:0,shield:0}
  }
  const score=(s,n=at(s))=>{
    const f=s.lifeline,[a,b]=f.team,job=site(s,n)
    const skill=f.team.includes(job.skill)?18:0
    const bond=isBonded(s,a,b)?12:0
    const fatigue=4*(s.crew[a].tired+s.crew[b].tired)
    const crane=attendant(s,'winch')?14:0
    const skillset=f.team.some(i=>people[i].skill===s.crew[i].car)?4:0
    const pair=techniques(s,n)
    const guide=f.charted?10:0
    const raw=74-job.difficulty+skill+bond+crane+skillset-fatigue+pair.chance+guide
    const base=clamp(raw,24,98)
    const rigBonus=Math.min(20,100-base)
    const rig=f.rigged===n?rigBonus:0
    const chance=base+rig
    const reward={...job.reward}
    for(const [key,value] of Object.entries(pair.reward))reward[key]=(reward[key]||0)+value
    return {chance,skill,bond,fatigue,crane,skillset,pair,rig,guide,rigBonus,adjustment:base-raw,reward,spirit:5-pair.shield,tired:2-pair.rest}
  }
  function start(s,lane,car){
    if(s.lifeline||s.event||s.ending||s.step>=8||!carriages[car]||!lanes.includes(lane)||s.stock.scrap<3)return false
    change(s,{scrap:-3})
    s.cars.unshift(car)
    s.lifeline={active:true,joinedAt:stop(s),car,lane,team:[0,1],history:[],linked:false,survivors:0,order:'dynamo',stranded:false}
    s.car=car
    log(s,'No. 7 · Relief line','We bolted on a '+types[car].name.toLowerCase()+' and took the '+lane+' track. The red engine is still transmitting.')
    return true
  }
  function resolve(s,mode){
    const f=s.lifeline,n=at(s),job=site(s,n)
    if(!active(s)||s.event!=='station'||!job||f.history.some(h=>h.stop===n))return
    const [a,b]=f.team,plan=score(s,n),odds=plan.chance
    let reward={},peopleSaved=0,text='',status=mode
    if(mode==='lift'){
      if(!afford(s,job.fee))return
      change(s,job.fee)
      delete f.charted
      s.seed=s.seed*16807%2147483647
      const success=s.seed%100<odds
      peopleSaved=success?job.people:Number(attendant(s,'infirmary'))
      if(success){
        reward=plan.reward;text=job.success
        if(!f.linked){f.linked=true;text+=' No. 7 answers with a whistle. The red engine will share 1 power each watch.'}
        s.records.push(job.name)
        friendship(s,a,b,2)
      }else{
        status='failed';reward={spirit:-plan.spirit}
        text='The cable tears loose. '+(peopleSaved?'The infirmary crew pull one person through the window.':'The platform disappears into the snow before we can try again.')
        friendship(s,a,b)
      }
      f.team.forEach(i=>s.crew[i].tired=Math.min(6,s.crew[i].tired+plan.tired))
    }else if(mode==='car'){
      const operation=Operations.plan(s)
      if(!operation||operation.reason)return
      status=operation.crane?'tow':'ward'
      peopleSaved=operation.saved
      reward=operation.reward
      text=operation.text
      f.team.forEach(i=>s.crew[i].tired=clamp(s.crew[i].tired+(operation.crane?1:-1),0,6))
      friendship(s,a,b)
    }else if(mode==='relay'){
      if(s.stock.food<2)return
      peopleSaved=Math.max(1,job.people-2)
      reward={food:-2,spirit:2}
      text='A supply sled leaves our rear door. On the way back it carries '+(peopleSaved===1?'one person':peopleSaved+' people')+' to safety. The relay team lights a stove for those who stay.'
      s.crew[a].tired=Math.min(6,s.crew[a].tired+1)
    }else if(mode==='salvage'){
      reward=f.lane==='ridge'?{scrap:3,heat:5,spirit:-3}:{food:6,power:5,spirit:-3}
      text='We take the emergency cache. The lanterns on the platform grow small and disappear.'
    }else return
    let support=0
    if(away(s)){
      const mission=ferry(s)
      support=f.stranded?0:mission.people
      text+=support?' No. 7 rejoins us from '+mission.name+' with '+(support===1?'one more passenger.':'two more passengers.'):' No. 7 had to turn back when we ran short of supplies.'
    }
    f.survivors+=peopleSaved+support
    f.history.push({stop:n,lane:f.lane,people:peopleSaved,support,status,team:[a,b],technique:plan.pair.name,rigged:mode==='lift'&&!!plan.rig})
    delete f.cable
    f.order='dynamo';f.stranded=false
    const reportTitle=job.name+' · '+(peopleSaved+support)+' rescued'
    if(status==='lift')log(s,'Relay record · '+job.name,record(s,n,f.lane))

    change(s,reward);s.event=null
    if(!s.stock.spirit)s.ending='dark'
    log(s,reportTitle,text)
    return {title:reportTitle,text,reward,clue:status==='lift'?record(s,n,f.lane):''}
  }
  function record(s,n,lane){
    const messages=[
      ['The throttle key bears two engine numbers. They were built to run in pairs.','Inside the starter, the switch marked BRAKE is wired to a row of little houses.'],
      ['The lamp flashes faster every time we accelerate. Its filament is wired into the rail.','The ferry’s spare copper came from a sunken town. The coils are still warm.'],
      ['The surveyors’ map shows twelve sets of stairs going down. No roads lead to them.','Every roof heater in the nursery draws its current from one thin black rail.'],
      ['An old load chart records the exact minute our last driver slowed down. Twelve districts dipped together.','The electricians say the tidal plant has two drives. A single engine would tear the axle apart.'],
      ['The track walkers found paired grooves cut into the sea wall. They match our wheelbase.','The doctor shows us a power ration card. The last line reads “Reserve one lamp for each returning train.”']
    ]
    return messages[n][lane==='ridge'?0:1]
  }
  function valid(s){
    const f=s.lifeline
    if(!f)return s.ending!=='convoy'&&!s.cars.some(c=>carriages[c])
    if(s.cars.filter(c=>carriages[c]).length!==1)return false
    const pair=ids=>Array.isArray(ids)&&ids.length===2&&ids[0]!==ids[1]&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<6)
    if(!s.cars.includes(f.car)||!Object.hasOwn(carriages,f.car)||!lanes.includes(f.lane)||!pair(f.team))return false
    if(!Array.isArray(f.history)||f.history.length>5||!Number.isInteger(f.survivors)||f.survivors<0||f.survivors>28)return false
    if(typeof f.linked!=='boolean'||typeof f.active!=='boolean'||!Number.isInteger(f.joinedAt)||f.joinedAt<0||f.joinedAt>3)return false
    if(f.feeders!==undefined&&(!Number.isInteger(f.feeders)||f.feeders<0||f.feeders>63))return false
    if(f.cable!==undefined&&(!Array.isArray(f.cable)||f.cable.length!==20||!f.cable.every(k=>Number.isInteger(k)&&k>=0&&k<=3)))return false
    if(f.rigged!==undefined&&(!Number.isInteger(f.rigged)||f.rigged<0||f.rigged>4))return false
    if(f.order!==undefined&&!['dynamo','ferry'].includes(f.order))return false
    if(f.charted!==undefined&&typeof f.charted!=='boolean')return false
    if(f.shift!==undefined&&(!Number.isInteger(f.shift)||f.shift<0||f.shift>9))return false
    let previous=-1,people=0
    for(const h of f.history){
      if(!Number.isInteger(h.stop)||h.stop<=previous||h.stop>4||!lanes.includes(h.lane)||!pair(h.team))return false
      if(!Number.isInteger(h.people)||h.people<0||h.people>5||![0,1,2].includes(h.support??0))return false
      if(!['lift','failed','salvage','relay','tow','ward'].includes(h.status))return false
      if(h.aid!==undefined){
        if(!Number.isInteger(h.aid)||Math.floor(h.aid/2)!==h.stop)return false
        if(!(h.lane===lanes[h.aid%2]?h.people:h.support))return false
      }
      previous=h.stop;people+=h.people+(h.support||0)
    }
    if(f.shift!==undefined&&!Passengers.booked(s))return false
    return people===f.survivors
  }
  const ready=s=>s.lifeline?.linked&&s.lifeline.survivors>=8&&s.stock.power>=3&&s.stock.scrap>=2
  return {active,site,at,stop,lanes,carriages,costs,charges,score,start,resolve,valid,ready,away,other,ferry,approach,attendant,record}
})()

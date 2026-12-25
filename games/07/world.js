'use strict';
// Each leg is a watch. Only travel advances the simulation.
const stores = ['food','water','heat','power','scrap','spirit']
const capital = s => s[0].toUpperCase()+s.slice(1)
const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v))
const stockNames = {food:'Food',water:'Water',heat:'Heat',power:'Power',scrap:'Scrap',spirit:'Spirit'}
const types = {
  berth:{name:'Sleeper', product:'spirit',base:2,verb:'Rest',slots:3,detail:'Everyone here recovers 3 fatigue per watch. Next to the boiler, gain 1 more spirit.'},
  garden:{name:'Greenhouse',product:'food',base:3,verb:'Tend',slots:2,detail:'Grows food for the train. Put the still beside it for 1 more food per watch.'},
  boiler:{name:'Boiler',product:'heat',base:5,verb:'Stoke',slots:2,detail:'Keeps frost off the pipes. Next to the engine, reclaimed steam gives 1 more heat.'},
  still:{name:'Water still',product:'water',base:5,verb:'Distill',slots:2,detail:'Distills snowmelt. Next to the boiler it produces 1 more water.'},
  engine:{name:'Engine',product:'power',base:4,verb:'Drive',slots:2,detail:'Drives the wheels and charges batteries. The flywheel can coast without a driver.'},
  shop:{name:'Salvage car',product:'scrap',base:2,verb:'Salvage',slots:2,detail:'Sifts the track for scrap. Put it by the engine for 1 extra scrap.'},
  galley:{name:'Dining car',product:'spirit',base:3,verb:'Cook',slots:2,detail:'A shared table raises spirits. Each cook also saves 2 food per watch.'}
}
const neighbors = {berth:'boiler',garden:'still',boiler:'engine',still:'boiler',shop:'engine'}
const people = [
  {name:'Iona',job:'Grower',skill:'garden',color:'#9cc873',bio:'Keeps a peach stone in her cheek like a small, sweet tooth. It came from the last tree to flower outdoors.'},
  {name:'Kit',job:'Apprentice',skill:'shop',color:'#efab5c',bio:'Counts the windows in every house we pass. A light in any one of them would mean his brother might be alive.'},
  {name:'Mara',job:'Stoker',skill:'boiler',color:'#e97955',bio:'Knows a dozen lullabies, all of them at the exact tempo of the pistons. She used to sing them on the night ferry.'},
  {name:'Sol',job:'Hydrologist',skill:'still',color:'#7dc5cc',bio:'Carves little birds from soap. At the end of each month she washes them away, so they can go where we cannot.'},
  {name:'Bram',job:'Engineer',skill:'engine',color:'#ce9972',bio:'Built this engine before the lowlands froze. Never answers a question about the brass box beneath the throttle.'},
  {name:'Nell',job:'Medic',skill:'berth',color:'#c29bcd',bio:'Her book of prescriptions is full of addresses. She intends to deliver every letter, even the ones without a stamp.'}
]
const route = [
  {land:'Ember Vale',name:'Briar Junction',weather:['Clear skies','Light snow'],temp:[-4,-6],cost:[5,6],scene:0,
   text:'A green signal swings over an empty platform. In the ticket hall, a kettle has only just boiled dry.',
   safe:['Break into the buffet','The pies are stone hard. The tins are good.',{food:7,water:3}],
   risk:['Search the signal loft','A ledger lists our engine as a mobile power station. The last entry is dated tomorrow.',{scrap:5,power:4},'engine']},
  {land:'The Drowned Mile',name:'Rook Reservoir',weather:['River mist','Cold rain'],temp:[-6,-3],cost:[6,5],scene:1,
   text:'The lake has climbed the stairs to the platforms. A rowboat hangs by its painter from the departures board.',
   safe:['Skim the ice tanks','There is clean water under the black skin of ice.',{water:9,heat:2}],
   risk:['Dive to the relay','A glass cable leads inland. A label reads “Maintain current or sluices will fail closed.”',{scrap:4,water:7},'still']},
  {land:'Glasswood',name:'Orchard Nine',weather:['First frost','Whiteout'],temp:[-10,-15],cost:[7,9],scene:2,
   text:'Trees grow through the glass of a municipal hothouse. Their shadows are very long. The sun is barely up.',
   safe:['Harvest the root beds','Beneath the dead leaves, a small country of potatoes.',{food:10}],
   risk:['Climb the seed vault','The seed freezer hums to the rhythm of our wheels. Someone has been drawing power all winter.',{food:6,spirit:6,scrap:3},'garden']},
  {land:'The Cinder Coast',name:'Saint Orra Works',weather:['Ashfall','Dry lightning'],temp:[-7,-9],cost:[6,7],scene:3,
   text:'Iron teeth rise through the ash. A furnace door hangs open, its hinges hot to the touch.',
   safe:['Strip an ore wagon','The bolts come out as easily as milk teeth.',{scrap:6}],
   risk:['Cross the turbine floor','In a brass frame, a map of twelve underground towns. All are wired to our rail.',{power:8,heat:8,scrap:3},'boiler']},
  {land:'Hush Pass',name:'Radio Lark',weather:['Blowing snow','Deep freeze'],temp:[-13,-17],cost:[8,10],scene:4,
   text:'A red light blinks from the mast. Out of the static, someone is very slowly reading a list of names.',
   safe:['Shelter in the post office','We open a parcel addressed to “Whoever makes it this far.”',{heat:6,food:6,spirit:2}],
   risk:['Scale the transmitter','A child answers the handset. “When you slow down, all the lights go small.”',{spirit:9,scrap:4,power:4},'shop']},
  {land:'Daybreak Sound',name:'Terminus',weather:['Thaw','Clear skies'],temp:[-6,1],cost:[6,4],scene:5}
]
function newGame(){
  return {version:1,step:0,car:'garden',cars:['berth','garden','boiler','still','engine'],
    crew:['garden','garden','boiler','still','engine','berth'].map(car=>({car,tired:0})),
    stock:{food:24,water:18,heat:16,power:12,scrap:8,spirit:78},
    levels:{},wear:{},bonds:{},flags:{},records:[],event:null,ending:null,
    log:[['The first watch','Six aboard. The driver’s book has one order, underlined twice. Whatever happens, keep moving.']],
    seed:Math.floor(Math.random()*2147483646)+1}
}
const currentLand = s => route[Math.min(5,Math.floor(s.step/2))]
const watch = s=>s.step%2
const staff = (s,c) => s.crew.map((p,i)=>p.car===c?i:-1).filter(i=>i>=0)
const condition = (s,c)=>100-(s.wear[c]||0)
const bondKey = (a,b) => [a,b].sort().join('-')
const isBonded = (s,a,b) => (s.bonds[bondKey(a,b)]||0)>=2
const affinity = (s,c) => s.cars.includes(neighbors[c]) && Math.abs(s.cars.indexOf(c)-s.cars.indexOf(neighbors[c]))===1
// Production, projections and the supply inspector share a single breakdown.
function production(s,c) {
  const car=types[c], workers=staff(s,c)
  if(!workers.length)return {total:0,parts:[]}
  const friends=workers.some(i=>workers.some(j=>j!==i && isBonded(s,i,j)))
  const parts=workers.map(i=>[people[i].name+' · '+car.verb,car.base])
  for(const i of workers){
    if(people[i].skill===c)parts.push([people[i].name+' · Specialist',1])
    if(s.crew[i].tired>=4)parts.push([people[i].name+' · Tired',-2])
  }
  if(affinity(s,c))parts.push(['Beside '+types[neighbors[c]].name,1])
  if(friends)parts.push(['Crew bond',1])
  if(s.levels[c])parts.push(['Upgrades',s.levels[c]*2])
  if(condition(s,c)<=50)parts.push(['Worn equipment',-2])
  if(s.stock.spirit<30)parts.push(['Low spirit',-1])
  return {total:Math.max(0,parts.reduce((n,row)=>n+row[1],0)),parts}
}
const output=(s,c)=>production(s,c).total
function budget(s){
  const balance=Object.fromEntries(stores.map(k=>[k,0]))
  const rows=Object.fromEntries(stores.map(k=>[k,[]]))
  function add(label,k,amount,car){
    if(!amount&&!car)return
    balance[k]+=amount
    rows[k].push({label,amount,car})
  }
  for(const c of s.cars)add(types[c].name,types[c].product,output(s,c),c)
  add('Crew meals','food',-s.crew.length)
  add('Drinking water','water',-s.crew.length)
  add(currentLand(s).weather[watch(s)]+' · '+currentLand(s).temp[watch(s)]+'°C','heat',-currentLand(s).cost[watch(s)])
  add('Running the train','power',-4)
  add('Additional carriages','power',5-s.cars.length)
  add('Long hours','spirit',-2)
  if(s.cars.includes('galley'))add('Dining car · Shared meals','food',2*staff(s,'galley').length)
  if(s.flags.insulation)add('Insulated pipes','heat',1)
  if(s.flags.rations){
    add('Rationing','food',2)
    add('Rationing','spirit',-2)
  }
  if(s.lifeline)for(const entry of Lifeline.charges(s))add(...entry)
  for(const key of stores.slice(0,4)){
    if(s.stock[key]+balance[key]<0)add(stockNames[key]+' shortage','spirit',-12)
  }
  return {balance,rows}
}
const forecast=s=>budget(s).balance
function change(s,delta){
  for(const [k,v] of Object.entries(delta))s.stock[k]=clamp(s.stock[k]+v,0,k==='spirit'?100:99)
}
function log(s,title,body){s.log.unshift([title,body])}
function friendship(s,a,b,add=1) {
  const key=bondKey(a,b),old=s.bonds[key]||0
  s.bonds[key]=clamp(old+add,0,3)
  if(old<2 && s.bonds[key]>=2)log(s,'New bond',people[a].name+' and '+people[b].name+' can finish each other’s sentences. Together they add 1 to their carriage’s output.')
}
function travel(s){
  if(s.event||s.ending||s.step>=12)return
  const d=forecast(s)
  const missing=stores.slice(0,4).filter(k=>s.stock[k]+d[k]<0)
  const guests=s.lifeline&&Passengers.nextCar(s)
  if(s.lifeline)Lifeline.approach(s,missing)
  change(s,d)
  const report=[]
  for(const c of s.cars){
    const working=staff(s,c)
    for (let a=0;a<working.length;a++)for(let b=0;b<a;b++)friendship(s,working[a],working[b])
    if(working.length)s.wear[c]=Math.min(100,(s.wear[c]||0)+10)
  }
  const fatigue=s.crew.map(p=>p.tired)
  s.crew.forEach(p=>{p.tired=clamp(p.tired+(p.car==='berth'?-3:1),0,6)})
  if(guests)Passengers.settle(s,guests)
  for(const c of s.cars)if(condition(s,c)===50&&staff(s,c).length)report.push(types[c].name+' needs repair.')
  s.crew.forEach((p,i)=>{
    if(fatigue[i]<4&&p.tired>=4)report.push(people[i].name+' needs rest.')
  })
  if(missing.length)report.push('Short of '+missing.join(', ')+'. Lost '+missing.length*12+' spirit.')
  const land=currentLand(s)
  s.step++
  log(s,'Watch '+s.step+' · '+land.land,report.join(' ')||'We made another 40 km. The rails are clear.')
  if(s.stock.spirit===0){s.ending='dark';return}
  if(s.step===12){s.event='final';return}
  s.event=s.step%2?'story':'station'
}
function assign(s,i,c){
  const p=s.crew[i],old=p.car
  if(!s.cars.includes(c)||c===old)return
  if(staff(s,c).length>=types[c].slots)return
  p.car=c
}
function swap(s,a,b){
  const p=s.crew[a],q=s.crew[b]
  ;[p.car,q.car]=[q.car,p.car]
}
const stories=[
  {title:'A light in the valley',who:1,body:'“There. In the upstairs window.” Kit presses his nose to the pane. “Three short flashes. We used to do that when we were locked out.” Iona has already unscrewed the lamp from above the beans.',
   choices:[['Flash our headlamp three times',{power:-3,spirit:4},'Three lights answer. Kit puts a hand over his mouth. Iona keeps count until the house disappears.','signal',[0,1]],['Save the charge', {spirit:-2},'Iona puts the lamp back. Kit draws the house on the glass in his own breath, one brick at a time.','silence']]},
  {title:'The bath rota',who:3,body:'Sol wants to fill the copper tub. Mara says the boiler cannot spare a drop. They have been carrying this argument for years, from the ferry to the train.',
   choices:[['Give everyone a hot bath',{water:-4,heat:-2,spirit:6},'By midnight they’re singing the same ferry song. For one watch, everybody sleeps through the whistle.','bath',[2,3]],['Wrap the pipes together',{scrap:-3},'They use the old ferry flags as insulation. Mara sews the last seam. Heat costs 1 less each watch.','insulation',[2,3]],['Keep the water back',{},'Mara sleeps on a coal sack beside the gauge, one hand round the valve.','dry']]},
  {title:'The orchard in a tin',who:0,body:'The peach stone has cracked. A pale hook of root tests the air. Iona will have to pull up a whole tray of onions to give it room. “It won’t fruit for years,” she says. “I know.”',
   choices:[['Plant it for the next crew',{food:-5,spirit:6},'Kit writes TOMORROW on a wooden label. It is the only word big enough for the pot.','peach',[0,1]],['Dig up the last onions',{food:5,spirit:-3},'Iona wraps the seed in a damp cloth and tucks it into her cuff. Nothing is said at supper.','onions']]},
  {title:'Under the throttle',who:4,body:'Bram lifts the brass cover. There is no brake beneath it. Only a meter, a dozen needles and a wire that runs straight into the rail. “We feed the shelters as we move. A train stops, a town goes cold. I helped build it.”',
   choices:[['Tell the whole train',{spirit:-5},'Nell asks how many people are down there. Bram says he stopped counting at nine thousand. They take the next watch together.','truth',[4,5]],['Give Bram time',{spirit:2},'He sets the cover back in place. The questions go on ticking under his feet.','secret']]},
  {title:'Letters from below',who:5,body:'Nell has found a mail slot in the relay cabinet. It takes power to drive the pneumatic pump. Her bundle of letters is tied with a bootlace. “I’ve spent four winters writing that we’re still here.”',
   choices:[['Send the letters',{power:-4,spirit:5},'The receipt comes back warm, stamped by twelve different hands. A diagram of the old tidal generator is folded inside.','post',[4,5]],['Use the pump for water',{water:7,spirit:-2},'Nell divides the mail between six coat pockets. “One day then,” she says.','pockets']]},
  {title:'A seat for the sea',who:2,body:'From the pass we can see the ocean moving. Real tides, under broken ice. Mara says that on the ferry, the first person to spot open water got to choose the last song.',
   choices:[['Sing the ferry home',{spirit:4},'The wheels take the bass line. Even Sol knows every verse. Below us, the lights of Terminus come on.','song',[2,3]],['Spend the night at the workbench',{heat:-3,scrap:4},'By first light there is a new coupling on the bench, warm as a loaf of bread.','bench']]}
]
function chooseStory(s,n){
  const story=stories[(s.step-1)/2], option=story.choices[n]
  const [title,cost,text,key,pair]=option
  if(!afford(s,cost))return
  change(s,cost);s.flags[key]=true
  if(pair)friendship(s,...pair,2)
  if(key==='bath')s.crew.forEach(p=>p.tired=clamp(p.tired-2,0,6))
  log(s,title,text)
  s.event=null
  if(!s.stock.spirit)s.ending='dark'
  return {title,text}
}
function afford(s,d){return Object.entries(d).every(([k,v])=>v>=0||s.stock[k]+v>=0)}
function expeditionChance(s,i){
  const land=route[s.step/2-1]
  return clamp(78+(people[i].skill===land.risk[3]?20:0)-s.crew[i].tired*7,30,98)
}
function expedition(s,mode,i){
  const land=route[s.step/2-1]
  let title='Stay on the train',text='The platform slips away. The crew take turns resting. Everyone recovers 1 fatigue.',reward={}
  if(mode==='pass')s.crew.forEach(p=>p.tired=Math.max(0,p.tired-1))
  else {
    const trip=land[mode]
    title=trip[0]
    const chance=expeditionChance(s,i)
    s.seed=s.seed*16807%2147483647
    const success=mode==='safe'||s.seed%100<chance
    s.crew[i].tired=clamp(s.crew[i].tired+(mode==='safe'?1:2),0,6)
    if(success){
      reward=trip[2]
      text=people[i].name+' makes it back. '+trip[1]
      if(mode==='risk')s.records.push(land.name)
    } else {
      reward={spirit:-4,scrap:1}
      text=people[i].name+' catches the rear ladder with a second to spare. Only a length of cable makes it back with them.'
    }
  }
  change(s,reward);s.event=null
  log(s,land.name+' · '+title,text)
  if(!s.stock.spirit)s.ending='dark'
  return {title,text,reward}
}
const fullCircuit=s=>s.records.length+Number(!!s.flags.truth)+Number(!!s.flags.post)
const endings={
  dark:['The quiet carriage','No one answers the bell this morning. The flywheel turns for another mile, then a few yards. Beneath the snow, a thousand families light their candles. In the last carriage, someone strikes a match.'],
  loop:['Another first morning','You take the long curve back into the valley. In the shelters below, twelve towns wake to hot water and light. The next winter will be hard. This time, a dozen voices on the wire will tell you when the cherries bloom.'],
  shore:['The first still night','You pull the contact shoes clear and coast to a halt beside the sea. One by one the towns go dark. In the morning, figures climb the shelter stairs, blinking in the sun. We will have to build a place for all of them.'],
  tide:['The thirteenth light','You couple the flywheel to the tidal plant. For a terrible second the whole coast flickers. Then the sea takes the load. Twelve towns light up, and one small train. For the first time in four winters, we sleep without moving.']
}

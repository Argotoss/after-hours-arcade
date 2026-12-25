'use strict'
const $ = id=>document.getElementById(id)
let s=Journal.load()||newGame(),tab='Train',audio=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,timer
function toast(text){$('notice').textContent=text;$('notice').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('notice').classList.remove('show'),3100)}
const pic=(n,sz=22)=>'<canvas class="sprite" width="18" height="18" data-icon="'+n+'" style="width:'+sz+'px" aria-hidden="true"></canvas>'
const face=(i,sz=48)=>'<canvas class="face" width="28" height="28" data-person="'+i+'" style="width:'+sz+'px;background:'+people[i].color+'55" aria-hidden="true"></canvas>'
const btn=(a,t,cl='',off=false,extra='')=>'<button class="'+cl+'" data-do="'+a+'" '+(off?'disabled':'')+' '+extra+'>'+t+'</button>'
const sign=d=>d>0?'+'+d:d<0?'−'+(-d):'0'
const price=d=>Object.entries(d).map(([k,v])=>'<span class="cost '+(v<0?'minus':'plus')+'">'+pic(k,17)+sign(v)+' '+stockNames[k]+'</span>').join(' ')
function paintUI(){
  document.querySelectorAll('[data-person]').forEach(el=>portrait(el,+el.dataset.person))
  document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
  document.querySelectorAll('[data-station]').forEach(el=>drawStation(el,+el.dataset.station))
}
const tabs=['Train','Crew','Workshop','Logbook']
const briefNames={garden:'Grow',still:'Water',berth:'Beds',boiler:'Heat',engine:'Engine',galley:'Meals',shop:'Scrap',winch:'Crane',infirmary:'Aid'}
function focusAction(root,action){
  if(!action)return false
  const target=[...root.querySelectorAll('button[data-do]')].find(el=>el.dataset.do===action&&!el.disabled&&!el.hidden)
  if(!target)return false
  target.focus({preventScroll:true})
  return true
}
function workerCard(i,roster=false){
  const p=people[i],x=s.crew[i],tired=x.tired>=4
  const detail=roster?types[x.car].name:p.job
  const rank=tired?'Tired':x.car===p.skill?'Specialist':p.job
  const bar=Array.from({length:6},(_,n)=>'<i'+(n<x.tired?' class="filled"':'')+'></i>').join('')
  const meter='<span class="fatigue '+(tired?'weary':'')+'" aria-hidden="true">'+bar+'</span>'
  const label=p.name+' · '+detail+' · '+rank+' · Fatigue '+x.tired+' of 6'
  return btn('person:'+i,face(i,roster?42:48)+'<span><strong>'+p.name+'</strong><small>'+(tired?'Tired · ':'')+detail+'</small>'+meter+'</span>','worker',false,'title="'+label+'" aria-label="'+label+'"')
}
function render(){
  const focused=!$('dialog').open&&document.activeElement?.dataset?.do
  const d=forecast(s),land=route[Lifeline.at(s)]
  const atPlatform=s.event==='station',late=atPlatform?1:watch(s),terminal=s.step>=12||s.ending
  Relief.banner()
  const short=stores.slice(0,4).filter(k=>s.stock[k]+d[k]<0)
  $('stock').innerHTML=stores.map(k=>btn('stock:'+k,pic(k,30)+'<span><small>'+stockNames[k]+'</small><b>'+s.stock[k]+'</b> <em class="'+(d[k]<0?'minus':d[k]?'plus':'')+'">'+(terminal?'':d[k]?sign(d[k]):'–')+'</em></span>','resource '+(!terminal&&s.stock[k]+d[k]<0?'danger':''))).join('')
  $('sound').innerHTML=pic(audio?'on':'off')
  $('sound').title=audio?'Mute (S)':'Turn sound on (S)'
  $('sound').setAttribute('aria-label',$('sound').title)
  $('help').innerHTML=pic('help');$('menu').innerHTML=pic('menu')
  $('place').innerHTML='<div class="eyebrow">'+pic(late?'moon':'sun',21)+' DAY 0'+(1+Math.floor(s.step/2)-Number(atPlatform))+' <i></i> '+(late?'Dusk':'Dawn')+'</div><h2>'+land.land+'</h2>'
  $('weather').innerHTML=pic('temp',21)+' '+land.temp[late]+'°C <i></i> '+land.weather[late]
  const sleepy=s.crew.filter(p=>p.tired>=4).length
  const count=sleepy?'<span class="tired-count" aria-label="'+sleepy+' tired">'+sleepy+'</span>':''
  $('tabs').innerHTML=tabs.map(t=>btn('tab:'+t,pic(t,21)+t+(t==='Crew'?count:''),t===tab?'active':'',false,'aria-pressed="'+(t===tab)+'"')).join('')
  $('cars').innerHTML=s.cars.map((c,i)=>btn('car:'+c,'<span data-brief="'+briefNames[c]+'">'+(condition(s,c)<=50?'! ':'')+types[c].name+'</span>',c===s.car?'selected':'',false,'aria-label="'+types[c].name+'" aria-pressed="'+(c===s.car)+'" title="'+(i+1)+' · '+types[c].name+'"')).join('')
  const c=s.car,t=types[c],members=staff(s,c)
  const shift=Number.isInteger(s.lifeline?.shift)&&Passengers.nextCar(s)===c?Passengers.booked(s):null
  const visit=shift?btn('relief:guests',shift.name+' · Passenger watch →','link guest-status'):''
  const hdr='<div class="title"><h3>'+t.name+'</h3>'+btn('output:'+c,pic(t.product,19)+' +'+output(s,c)+' '+stockNames[t.product]+' / watch','badge',false,'title="View production details"')+'</div>'
  if(tab==='Train'){
    $('panel').innerHTML='<div class="overview"><div>'+hdr+'<div class="desc">'+t.detail+'</div></div>'+btn('tab:Workshop',pic('wrench',16)+' '+condition(s,c)+'%','health '+(condition(s,c)<=50?'minus':''),false,'title="Condition · Open workshop"')+'</div>'+visit+'<div class="workers">'+members.map(i=>workerCard(i)).join('')+btn('assign',pic('swap',20)+(members.length<t.slots?'Assign crew':'Reassign'),'outline')+'</div>'
  }
  if(tab==='Crew')$('panel').innerHTML='<div class="gridcrew">'+people.map((p,i)=>workerCard(i,true)).join('')+'</div><small class="roster-key">Fatigue · At 4 of 6, output falls by 2. A watch in the sleeper clears 3.</small>'+Supper.link()
  if(tab==='Workshop'){
    const idx=s.cars.indexOf(c),lvl=s.levels[c]||0
    $('panel').innerHTML=hdr+'<p class="desc">Condition '+condition(s,c)+'% · Level '+(lvl+1)+' · '+(affinity(s,c)?'Adjacency bonus active.':'Move cars to improve their output.')+'</p><div class="actions">'+btn('move:-1','←','outline',idx===0||c==='engine','aria-label="Move left"')+btn('move:1','→','outline',idx>=s.cars.length-2,'aria-label="Move right"')+btn('repair','Repair '+pic('scrap',17)+'2','outline',!s.wear[c]||s.stock.scrap<2,'title="Restore 100% condition for 2 scrap"')+btn('upgrade',lvl>=2?'Max level':'Upgrade '+pic('scrap',17)+'4','outline',lvl>=2||s.stock.scrap<4,'title="Add 2 output for 4 scrap"')+btn('build','+ Add car','outline')+'</div>'
  }
  if(tab==='Logbook')$('panel').innerHTML='<div class="entries">'+s.log.slice(0,2).map(([a,b])=>'<div><strong>'+a+'</strong> '+b+'</div>').join('')+'</div>'+btn('log','Read full log →','link')
  const near=watch(s),pending=s.event||s.ending
  $('next').innerHTML='<div class="between"><div class="eyebrow">'+pic('flag',17)+' '+(s.ending?'Journey complete':atPlatform?'Passing station':Lifeline.active(s)&&s.step<10?capital(s.lifeline.lane)+' line':'Next station')+'</div>'+btn('route',pic('map',18)+' Route','link')+'</div><div class="between"><h3>'+(Relief.destination()||land.name)+'</h3><b>'+(s.step>=12||atPlatform?0:near?40:80)+' km</b></div><div class="track">'+Array.from({length:7},(_,i)=>'<i class="'+(i*2<=s.step?'passed':'')+'"></i>').join('')+'<u style="width:'+s.step/12*100+'%"></u></div>'+btn('travel','<span>'+pic('arrow',21)+(s.ending?'View ending':s.event?'Continue story':'Travel onward')+'</span><kbd>Space</kbd>','gold')+'<div class="hint">'+(pending?'Watch '+s.step+' of 12':short.length?'Short of '+short.join(', ')+' · '+sign(d.spirit)+' spirit':'1 watch  ·  40 km  ·  '+(12-s.step)+' watches left')+'</div>'
  paintUI();drawScene(true);RailAudio.journey(s.step);save()
  if(focused)focusAction(document.querySelector('main'),focused)
}
let originAction
function modal(label,title,body,top=''){
  const dialog=$('dialog')
  const same=dialog.open&&$('modal-heading')?.textContent===title
  const position=same?dialog.scrollTop:0
  const focused=document.activeElement?.dataset?.do
  if(!dialog.open)originAction=focused
  $('inside').innerHTML='<div class="dismiss">'+btn('close','×','close',false,'aria-label="Close dialog"')+'</div>'+top+'<div class="content"><div class="eyebrow">'+label+'</div><h2 id="modal-heading" tabindex="-1">'+title+'</h2>'+body+'</div>'
  if(!dialog.open)dialog.showModal()
  paintUI()
  if(!same||!focusAction(dialog,focused))$('modal-heading').focus({preventScroll:true})
  dialog.scrollTop=position
}
$('dialog').addEventListener('close',()=>{
  if(!$('dialog').open&&document.activeElement===document.body)focusAction(document.querySelector('main'),originAction)
})
function closeBox(){$('dialog').close()}
const choice=(a,title,detail='',off=false)=>btn(a,'<strong>'+title+'</strong>'+(detail?'<small>'+detail+'</small>':''),'choice',off)
const stationArt=i=>'<canvas data-station="'+i+'" class="station"></canvas>'
function finish(key){
  s.ending=key
  s.event=null
  render()
  RailAudio.cue(key==='dark'?'loss':'ending')
  eventBox()
}
function eventBox(){
  if(s.ending){
    const [title,body]=endings[s.ending]
    const endingArt=s.lifeline?Relief.plate(Lifeline.at(s),s.lifeline.lane):stationArt(Lifeline.at(s))
    modal('End of the line · '+s.step*40+' km',title,'<p>'+body+'</p>'+(s.lifeline?Relief.stats():'')+people.map((p,i)=>'<div class="memory">'+face(i,40)+'<p><b>'+p.name+'</b> · '+Echoes.epilogue(s,i)+'</p></div>').join('')+choice('reset','Start a new journey')+(s.lifeline?'<details><summary>Passenger manifest</summary>'+Relief.ledger()+'</details>':'')+choice('menu','Game menu'),endingArt);Relief.paint();return
  }
  if(s.event==='story'){
    const a=stories[(s.step-1)/2]
    const leavesSpirit=cost=>s.stock.spirit+(cost.spirit||0)>0
    const choices=a.choices.map(([title,cost,desc,key,pair],i)=>{
      const extras=[]
      if(key==='insulation')extras.push('Save 1 heat/watch')
      if(key==='bath')extras.push('Everyone recovers 2 fatigue')
      if(pair&&!isBonded(s,...pair))extras.push('Form a bond')
      if(!leavesSpirit(cost))extras.push('This ends the journey')
      return choice('story:'+i,title,[price(cost),...extras].filter(Boolean).join(' · ')||'No cost',!afford(s,cost))
    }).join('')
    const canContinue=a.choices.some(([,cost])=>afford(s,cost)&&leavesSpirit(cost))
    const fallback=canContinue?'':choice('decline','Sit together quietly','No cost')
    modal('Aboard · Watch '+s.step,a.title,'<div class="memory">'+face(a.who,60)+'<p>'+a.body+'</p></div>'+choices+fallback)
  }else if(s.event==='station'){
    if(Lifeline.active(s))return Relief.station()
    const n=s.step/2-1,a=route[n]
    if(!Number.isInteger(s.runner)||!people[s.runner])s.runner=people.map((_,j)=>j).sort((j,k)=>expeditionChance(s,k)-expeditionChance(s,j))[0]
    const runner=s.runner,chance=expeditionChance(s,runner)
    modal('Passing station · Watch '+s.step,a.name,'<p>'+a.text+'</p><div class="eyebrow">Choose a runner</div><div class="runners">'+people.map((p,i)=>btn('runner:'+i,face(i,38)+p.name+'<small>'+expeditionChance(s,i)+'%</small>','runner '+(i===runner?'chosen':''),false,'aria-pressed="'+(i===runner)+'"')).join('')+'</div><p class="fine">'+people[runner].name+' · '+people[runner].job+' · Fatigue '+s.crew[runner].tired+'/6 · '+(people[runner].skill===a.risk[3]?'Specialist on this run':'Best suited to '+types[a.risk[3]].name)+'</p>'+choice('safe',a.safe[0]+' · Safe',price(a.safe[2])+' · +1 fatigue')+choice('risk',a.risk[0]+' · '+chance+'% chance',price(a.risk[2])+' · +1 clue<br>+2 fatigue. Failure costs 4 spirit and brings 1 scrap.'+(s.stock.spirit<=4?' Failure ends the journey.':''))+choice('pass','Stay aboard','Everyone recovers 1 fatigue'),stationArt(n))
  }else if(s.event==='final'){
    if(s.lifeline?.synchronizing&&Lifeline.ready(s))return TideWheel.show()
    modal('The last switch','Terminus','<p>The track bends back inland. A siding runs down to the sea. If we leave the loop, the line that keeps twelve shelters warm will go dead. Unless the tides can turn our wheel for us.</p>'+Relief.finale()+choice('end:loop','Take the loop','Keep the towns alive. Stay on the train.')+choice('end:shore','Take the siding','Stop at last. Bring the people above ground.')+choice('end:tide','Connect the tidal plant',fullCircuit(s)+'/3 clues · '+s.stock.scrap+'/4 scrap · '+s.stock.power+'/4 power',fullCircuit(s)<3||s.stock.scrap<4||s.stock.power<4),s.lifeline?Relief.plate(5,s.lifeline.lane):stationArt(5));Relief.paint()
  }
}
function outcome(result){
  const echo=!s.ending&&Echoes.after(s)
  if(echo)s.log[0][1]+=' '+echo
  render()
  if(s.ending){eventBox();return}
  modal('Watch '+s.step+' · '+s.step*40+' km',result.title,'<p>'+result.text+'</p>'+(result.reward?price(result.reward):'')+(echo?'<blockquote>'+echo+'</blockquote>':'')+btn('close','Back to the train →','gold'))
}
function person(i){
  const p=people[i],x=s.crew[i]
  const close=people.filter((_,j)=>s.bonds[bondKey(i,j)]===1).map(q=>q.name)
  const next=close.length?' One more watch together to bond with '+close.join(', ')+'.':''
  modal(p.job+' · Fatigue '+x.tired+'/6',p.name,'<div class="memory">'+face(i,74)+'<p>'+p.bio+'</p></div><blockquote>“'+Echoes.profile(s,i)+'”</blockquote><p>Bonded with '+(people.filter((_,j)=>isBonded(s,i,j)).map(q=>q.name).join(', ')||'no one yet')+'. Best at '+types[p.skill].name+'.'+next+'</p>'+btn('supper:pick:'+i,'Choose a table companion →','link supper-link')+'<div class="eyebrow">Change assignment</div>'+s.cars.map(c=>{
    const f=staff(s,c),full=f.length>=types[c].slots
    if(c===x.car)return choice('',types[c].name+' · Current','',true)
    if(full)return f.map(j=>choice('swap:'+i+':'+j,types[c].name+' · Swap with '+people[j].name,Inspector.delta(i,c,j))).join('')
    return choice('assignTo:'+i+':'+c,types[c].name+' · '+f.length+'/'+types[c].slots,Inspector.delta(i,c))
  }).join(''))
}
function manageAssignment(){
  const target=s.car,full=staff(s,target).length>=types[target].slots
  const body=people.map((p,i)=>{
    const current=s.crew[i],here=current.car===target
    const details=types[current.car].name+' · Fatigue '+current.tired+'/6'
    const impact=here||full?'':'<br>'+Inspector.delta(i,target)
    return choice('to:'+i,p.name+' · '+p.job,details+impact,here)
  }).join('')
  modal('Crew roster','Assign to '+types[target].name,'<p class="fine">'+(full?'Choose someone to swap in. You’ll see the effect before the swap.':'Each line shows how the move changes your next watch.')+'</p>'+body)
}
function handle(action){
  const [a,b,z]=action.split(':'),i=+b,c=s.car,t=types[c]
  if(a!=='sound'&&a!=='stepcar')RailAudio.cue('click')
  if(a==='relief')return Relief.act(b,z)
  if(a==='supper')return Supper.act(b,z)
  if(a==='zoom')return Panorama.toggle()
  if(a==='stepcar')return handle('car:'+s.cars[(s.cars.indexOf(s.car)+i+s.cars.length)%s.cars.length])
  if(a==='close')return closeBox()
  if(a==='sound'){audio=RailAudio.setEnabled(!audio);render();return}
  if(a==='menu')return Journal.menu()
  if(a==='journal')return Journal.act(b,z)
  if(a==='reset')return Journal.act('ask','new')
  if(a==='extras')return modal('Side journeys','Along the line','<p>Each game runs independently. Use your browser’s Back button to return.</p>'+[
    ['ticket','The Ticket Collector','Find the fragments of an impossible ticket.'],
    ['boiler','Frostline','Keep the boiler alive for twelve winter turns.'],
    ['signals','Frostline · Signal Memory','Read a growing sequence of four railway lanterns.'],
    ['radio','Whiteout Radio','Tune a receiver to recover three dispatches.'],
    ['seeds','Snowline Seeds','Plant a greenhouse and ration three watering stops.'],
    ['cargo','Snowline Freight','Balance five loads of cargo before the passes.'],
  ].map(([dir,title,body])=>'<a class="choice" href="extras/'+dir+'/index.html"><strong>'+title+' ↗</strong><small>'+body+'</small></a>').join(''))
  if(a==='motion'){paused=!paused;closeBox();drawScene(true);return}
  if(a==='help')return FieldGuide.show()
  if(a==='log')return modal('Logbook · '+fullCircuit(s)+' clues','The journey so far',s.log.map(([x,y])=>'<h4>'+x+'</h4><p>'+y+'</p>').join(''))
  if(a==='route'&&b!=='main'&&Lifeline.active(s)&&!s.ending)return Relief.act('map')
  if(a==='route')return NorthLine.show()
  if(a==='output')return Inspector.car(b)
  if(a==='stock')return Inspector.stock(b)
  if(a==='tab'){tab=b;render();return}
  if(a==='car'){closeBox();s.car=b;tab=tab==='Workshop'?tab:'Train';render();return}
  if(a==='travel' && !s.event && !s.ending && forecast(s).spirit+s.stock.spirit<=0){
    return modal('Last warning','The crew will give up','<p>With the current assignments this watch will cost all your remaining spirit. Check the supplies above before you commit.</p>'+choice('close','Review assignments')+choice('override','Travel anyway'))
  }
  if(a==='travel'||a==='override'){
    if(!s.event&&!s.ending){RailAudio.cue('travel');travel(s);delete s.runner;render();if(s.ending)RailAudio.cue('loss')}
    eventBox();return
  }
  if(a==='story'&&s.event==='story'){const r=chooseStory(s,i);if(r)outcome(r);return}
  if(a==='decline'&&s.event==='story'){s.event=null;log(s,'Quiet','We stay with one another.');closeBox();render();return}
  if(a==='runner'&&s.event==='station'){s.runner=i;save();eventBox();return}
  if(['pass','safe','risk'].includes(a)&&s.event==='station'){const r=expedition(s,a,s.runner);RailAudio.cue(r.reward.spirit<0?'loss':'success');outcome(r);return}
  if(a==='end'&&s.event==='final'){
    if(b==='convoy')return TideWheel.show()
    if(b==='tide'){
      if(fullCircuit(s)<3||!afford(s,{scrap:-4,power:-4}))return
      change(s,{scrap:-4,power:-4})
    }
    if(['loop','shore','tide'].includes(b))finish(b)
    return
  }
  if(s.ending)return eventBox()
  if(a==='person')return person(i)
  if(a==='assign')return manageAssignment()
  if(a==='to'){
    if(staff(s,c).length>=t.slots)return modal('New assignment','Swap with '+people[i].name,staff(s,c).map(j=>choice('swap:'+i+':'+j,people[j].name+' → '+types[s.crew[i].car].name,Inspector.delta(i,c,j))).join(''))
    assign(s,i,c)
  }
  if(a==='swap'){swap(s,i,+z);s.car=s.crew[i].car}
  if(a==='assignTo'){assign(s,i,z);s.car=s.crew[i].car}
  if(a==='ration'){s.flags.rations=!s.flags.rations;render();return Inspector.stock('food')}
  if(a==='move'){
    const j=s.cars.indexOf(c)
    if(j+i>=0 && j+i<s.cars.length-1 && c!=='engine'){s.cars[j]=s.cars[j+i];s.cars[j+i]=c}
  }
  if(a==='repair'&&s.stock.scrap>=2&&s.wear[c]){s.stock.scrap-=2;s.wear[c]=0;RailAudio.cue('repair');toast(t.name+' repaired')}
  if(a==='upgrade'&&s.stock.scrap>=4&&!(s.levels[c]>=2)){s.stock.scrap-=4;s.levels[c]=(s.levels[c]||0)+1;RailAudio.cue('repair');toast(t.name+' upgraded · +2 output when staffed')}
  if(a==='build')return modal('Workshop · '+s.stock.scrap+' scrap','Couple a carriage','<p>Each extra carriage consumes 1 power per watch. Move a crew member inside to start work.</p>'+['shop','galley'].map(k=>choice('buy:'+k,types[k].name+(s.cars.includes(k)?' · Aboard':' · 6 scrap'),types[k].detail,s.cars.includes(k)||s.stock.scrap<6)).join(''))
  if(a==='buy'&&!s.cars.includes(b)&&s.stock.scrap>=6){s.stock.scrap-=6;s.cars.unshift(b);s.car=b;tab='Train';RailAudio.cue('repair')}
  closeBox();render()
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-do]');if(el&&!el.disabled)handle(el.dataset.do);else if(e.target===$('dialog'))closeBox()})
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('dialog').open)return
  const k=e.key.toLowerCase(),j=s.cars.indexOf(s.car)
  if(k===' '&&document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return
  const a={' ':'travel','?':'help',m:'route',z:'zoom',r:'relief:board',s:'sound',escape:'menu',arrowleft:'car:'+s.cars[(j+s.cars.length-1)%s.cars.length],arrowright:'car:'+s.cars[(j+1)%s.cars.length]}[k]||(/^[1-8]$/.test(k)&&s.cars[+k-1]?'car:'+s.cars[+k-1]:'')
  if(a){e.preventDefault();handle(a)}
})
render()
if(s.ending||s.event)eventBox()

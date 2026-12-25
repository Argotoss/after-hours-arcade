'use strict'
const Relief=(()=>{
  let lane='ridge',car='infirmary'
  const L=Lifeline
  const canJoin=()=>!s.lifeline&&!s.ending&&!s.event&&s.step<8
  const canTurn=()=>!s.event&&!s.ending&&s.step<10&&s.step%2===0
  const card=(a,t,d='',off=false)=>choice('relief:'+a,t,d,off)
  const small=(a,t,cls='outline',off=false)=>btn('relief:'+a,t,cls,off)
  const plate=(n,l)=>typeof drawLifeline==='function'?'<canvas class="station" id="relief-art" data-stage="'+n+'" data-lane="'+l+'"></canvas>':stationArt(n)
  function paint(){
    const el=$('relief-art')
    if(el)drawLifeline(el,+el.dataset.stage,el.dataset.lane,s.lifeline?.survivors||0,!!s.lifeline?.linked)
  }
  function display(label,title,body,top=''){
    modal(label,title,'<div class="relief-body">'+body+'</div>',top)
    paint()
  }
  function banner(){
    const f=s.lifeline
    $('radio-call').hidden=!!s.ending||(!f&&!canJoin())
    if($('radio-call').hidden)return
    $('radio-call').className=f?'answered':''
    $('radio-call').innerHTML='<i></i><span>'+(f?(f.active?'Relief line':'No. 7')+' · '+f.survivors+' rescued':'Distress call · No. 7')+'</span><b>›</b>'
    $('radio-call').title='Rescue dispatch (R)'
  }
  function destination(){
    if(!L.active(s)||s.ending)return null
    return L.site(s)?.name||null
  }
  function preview(n,choice){
    const j=L.site(s,n,choice)
    let report=''
    if(!s.event&&(!s.lifeline||canTurn()&&L.active(s))){
      const next={...s,stock:{...s.stock},cars:[...s.cars],log:[]}
      if(s.lifeline)next.lifeline={...s.lifeline,lane:choice}
      else L.start(next,choice,car)
      if(next.lifeline){
        const d=forecast(next)
        const missing=stores.slice(0,4).filter(k=>next.stock[k]+d[k]<0)
        const status=missing.length?'Short of '+missing.join(', '):'Heat '+clamp(s.stock.heat+d.heat,0,99)+' · Power '+clamp(s.stock.power+d.power,0,99)
        report='<small class="track-preview '+(missing.length?'minus':'')+'">Next watch<br>'+status+'</small>'
      }
    }
    return '<b>'+j.name+'</b><small>'+j.people+' stranded · '+(choice==='ridge'?'−2 heat':'−2 power')+' / watch<br>'+people[j.skill].name+' knows this terrain</small>'+report
  }
  function orders(){
    const f=s.lifeline
    if(!L.active(s)||!f.linked||L.at(s)>=5)return ''
    const mission=L.ferry(s),away=L.away(s)
    const details=away?'No. 7 is bound for '+mission.name+' to bring back '+mission.people+'. Both watches need enough heat and power.':'The relief engine shares its charge on the parallel line.'
    if(!canTurn())return '<p class="fine">'+(f.stranded?'No. 7 is out of range. A shortage stopped the second pickup.':details)+'</p>'
    return '<div class="eyebrow">Orders for No. 7</div><div class="fork">'+
      small('order:dynamo','<b>Run alongside</b><small>+1 power each watch</small>',!away?'chosen':'')+
      small('order:ferry','<b>Split the convoy</b><small>−1 heat and −1 power each watch · Rescue '+mission.people+' at '+mission.name+'</small>',away?'chosen':'')+
      '</div><p class="fine">'+details+'</p>'
  }
  function ledger(){
    const f=s.lifeline
    if(!f)return ''
    const rows=f.history.map(h=>{
      const job=L.site(s,h.stop,h.lane)
      const story={lift:'Full rescue',relay:'Supply sled',salvage:'Cache recovered',failed:'Cable lost',tow:'Crane tow',ward:'Travelling ward'}[h.status]
      const opposite=h.support?'<small>No. 7 brought '+h.support+' from '+L.site(s,h.stop,L.other(h.lane)).name+'.</small>':''
      const crew=h.team.map(i=>people[i].name).join(' &amp; ')
      return '<div class="rescue-entry"><div class="between"><strong>'+job.name+'</strong><span>+'+h.people+'</span></div><small>'+story+' · '+crew+(h.rigged?' · Cable secured':'')+'</small>'+opposite+Passengers.historyNote(h)+'</div>'
    }).join('')
    return rows||'<p class="fine">Nobody has boarded yet. A successful lift will get No. 7 rolling.</p>'
  }
  function manifest(){
    const f=s.lifeline
    if(!f)return board()
    const bill=L.charges(s)
    display('Relief train · Manifest',f.survivors+' aboard from the line',stats()+Passengers.link()+ledger()+
      '<h4>Relief duties per watch</h4><div class="mini-bill">'+bill.map(([reason,k,d])=>'<div class="between">'+reason+price({[k]:d})+'</div>').join('')+'<div class="between">Hauling the '+types[f.car].name+price({power:-1})+'</div></div>'+
      '<p class="fine">All costs are included in the forecast. At 4 passengers, meals cost 1 extra food each watch. At 9, add 1 water.</p>'+small('board','← Dispatch','link'),plate(L.at(s),f.lane))
  }
  function board(){
    if(s.ending){eventBox();return}
    const f=s.lifeline,n=L.at(s)
    if(s.event==='station'&&f?.active)return station()
    if(!f&&!canJoin())return display('Radio · North line','Signal out of reach','<p>Answer the relief call from the train between decisions, before the fourth station.</p>'+choice('close','Return'))
    if(!f){
      const picks=['infirmary','winch'].map(c=>small('pick:'+c,'<b>'+types[c].name+'</b><small>'+(c==='infirmary'?'Protect lives · spare food':'Raise odds · recover scrap')+'</small>',car===c?'chosen':'')).join('')
      display('Distress call · Relief engine 07','Someone else is moving',
        '<p>“This is Seven. Our drive rod snapped. There are people on both sides of the cutting. We can only reach one side before the thaw.”</p>'+
        '<div class="eyebrow">01 · Choose your relief car</div><div class="fork">'+picks+'</div>'+
        '<p class="fine">'+types[car].detail+' '+(car==='winch'?'Kit or a bonded pair can tow people and scrap.':'Nell or a bonded pair can evacuate an entire ward.')+' Each car draws 1 power per watch.</p>'+
        '<div class="eyebrow">02 · Choose your first branch</div>'+branches(n,lane,true)+
        '<p class="fine">This replaces station expeditions with rescue missions. You can rejoin the main line at each junction and keep the car. A separate checkpoint saves this moment.</p>'+
        small('start','Answer No. 7 · 3 scrap','gold enlist',s.stock.scrap<3)+(s.stock.scrap<3?'<p>You have '+s.stock.scrap+' scrap. Find more at a station.</p>':'')+
        '<div class="between">'+small('map','See route','link')+btn('close','Stay on main line','link')+'</div>',plate(n,'signal'))
      return
    }
    const job=L.site(s)
    const previewText=n<5?'<div class="eyebrow">Next junction</div>'+branches(n,f.lane,false):''
    display('Rescue dispatch · No. 7',f.linked?'Two trains on the wire':'Bring Seven home',
      '<p class="fine">'+(f.active&&job?'Travelling to '+job.name+' via the '+f.lane+'.':n>=5?'The last junction lies behind us.':'You’re on the main line.')+' '+(f.linked?(L.away(s)?'No. 7 is on the other track.':'No. 7 shares 1 power each watch.'):'Complete a successful lift to bring the red engine online.')+'</p>'+
      stats()+Passengers.link()+small('manifest','Passenger manifest & costs →','link manifest-link')+previewText+orders()+
      (f.active&&job?team():'')+
      '<p class="fine">Bring 8 people, a running No. 7, 2 scrap and 3 power to couple both engines at Terminus. At 4 rescued, meals cost 1 extra food per watch. At 9, add 1 water.</p>'+
      (canTurn()?card('toggle',f.active?'Rejoin the main line':'Resume rescue missions',f.active?'Return to station expeditions. Keep your crew and survivors.':'Take a branch instead of a regular station expedition.'):(n<5?'<p class="fine">The next switch opens after this station.</p>':''))+
      '<div class="between">'+small('map','Switch map','link')+btn('close','Back to train →','link')+'</div>',plate(n,f.active?f.lane:'signal'))
  }
  function branches(n,current,picking){
    if(n>=5)return ''
    return '<div class="fork">'+L.lanes.map(k=>small((picking?'lane:':'turn:')+k,'<em>'+capital(k)+'</em>'+preview(n,k),k===current?'chosen':'',!picking&&(!canTurn()||!L.active(s)))).join('')+'</div>'
  }
  function stats(){
    const f=s.lifeline
    return '<div class="relief-stats"><span><b>'+f.survivors+'</b> rescued</span><span>'+types[f.car].name+'</span><span>'+(f.linked?(L.away(s)?'No. 7 away':'No. 7 online'):'No. 7 silent')+'</span></div>'
  }
  function team(){
    const f=s.lifeline,[a,b]=f.team,odds=L.score(s)
    return '<div class="between pair"><div class="pair-portraits">'+face(a,36)+face(b,36)+'</div><div><b>'+people[a].name+' &amp; '+people[b].name+'</b><small>'+odds.chance+'% '+(s.event==='station'?'':'now ')+'· '+(odds.pair.name||'Rescue detail')+'</small></div>'+small('team','Change team','outline')+'</div>'
  }
  function picker(){
    const f=s.lifeline
    if(!f||L.at(s)>=5)return board()
    if(typeof RescueTeam==='object'){
      display('Two-person detail','Rescue team','<div id="team-picker">'+RescueTeam.html(s)+'</div>'+small('board','← Dispatch','link'))
      RescueTeam.mount($('team-picker'),s,pair=>{f.team=pair.slice();render();board()})
      return
    }
    display('Relief crew · '+L.site(s).name,'Choose two people','<p>Pick your next lead. The former lead stays as their partner. A bonded team gets +12 points.</p>'+people.map((p,i)=>card('lead:'+i,p.name+' · '+p.job,'Fatigue '+s.crew[i].tired+'/6'+(f.team.includes(i)?' · Selected':''),i===f.team[0])).join('')+small('board','← Dispatch','link'))
  }
  function station(){
    const n=L.at(s),j=L.site(s),f=s.lifeline,odds=L.score(s)
    const corrected=f.rigged===n
    const rigLabel=corrected?'Secured · +'+odds.rig+' pts':(f.cable?'Resume cable':'Rig cable')+' → '+(odds.chance+odds.rigBonus)+'%'
    const rig=small('rig',rigLabel,'link',corrected)
    const chanceInfo=[['Base',74-j.difficulty],['Terrain',odds.skill],['Team',odds.pair.chance],['Surveyors',odds.guide],['Bond',odds.bond],['Crane',odds.crane],['Specialist',odds.skillset],['Fatigue',-odds.fatigue],['24–98% limit',odds.adjustment],['Cable',odds.rig]].filter(([,v])=>v).map(([k,v])=>k+' '+sign(v)).join(' · ')
    const failure=odds.chance===100?'The cable and crew guarantee success.':'Failure costs '+odds.spirit+' spirit. '+(L.attendant(s,'infirmary')?'The infirmary saves one person.':'')
    const lossRisk=odds.chance<100&&s.stock.spirit<=odds.spirit?' This could end the journey.':''
    const plan='<details class="odds"><summary>Lift odds · '+odds.chance+'%</summary><p>'+chanceInfo+'</p><p>'+odds.pair.description+'</p></details>'
    display('Rescue stop · '+capital(f.lane)+' line',j.name,
      '<p>'+j.text+'</p>'+(L.away(s)?orders():'')+team()+'<div class="between rig-line">'+plan+rig+'</div>'+
      card('resolve:lift',j.title+' · '+odds.chance+'%',price(j.fee)+' · '+j.people+' people · +1 clue<br>Recover '+price(odds.reward)+'<br>Both gain '+odds.tired+' fatigue. '+failure+lossRisk,!afford(s,j.fee))+
      Operations.card(s)+
      card('resolve:relay','Run the supply sled · Safe','−2 food · Rescue '+Math.max(1,j.people-2)+' · +2 spirit · Lead gains 1 fatigue',s.stock.food<2)+
      card('resolve:salvage','Take the cache and leave',price(f.lane==='ridge'?{scrap:3,heat:5,spirit:-3}:{food:6,power:5,spirit:-3})+(s.stock.spirit<=3?' · This ends the journey.':''))+
      '<div class="between">'+small('map','Switch map','link')+btn('close','Review train','link')+'</div>',plate(n,f.lane))
  }
  function switchMap(){
    if(typeof RescueMap==='object'){
      display('Branch atlas','The relief line','<div id="switch-map">'+RescueMap.html(s)+'</div><div class="between">'+small('board','← Dispatch','link')+btn('route:main','North line →','link')+'</div>')
      RescueMap.mount($('switch-map'),s,k=>act('turn',k));return
    }
    display('Branch atlas','The relief line',Array.from({length:5},(_,n)=>'<div class="stop">'+(n+1)+' · '+L.site(s,n,'ridge').name+' / '+L.site(s,n,'basin').name+'</div>').join('')+small('board','← Dispatch','link'))
  }
  function act(a,b){
    const f=s.lifeline
    if(a==='board')return board()
    if(a==='map')return switchMap()
    if(a==='manifest')return manifest()
    if(a==='guests')return Passengers.show()
    if(a==='invite')return Passengers.invite(+b)
    if(a==='pick'){car=b;return board()}
    if(a==='lane'){lane=b;return board()}
    if(a==='start'&&canJoin()&&s.stock.scrap>=3){
      Journal.write('fork')
      if(!L.start(s,lane,car))return
      closeBox();tab='Train';RailAudio.cue('repair');render();toast('Relief car coupled · Assign a worker for its bonus');return
    }
    if(!f||s.ending)return
    if(a==='turn'&&canTurn()&&f.active&&L.lanes.includes(b)){f.lane=b;render();return board()}
    if(a==='order'&&canTurn()&&f.active&&f.linked&&['ferry','dynamo'].includes(b)){f.order=b;render();return board()}
    if(a==='toggle'&&canTurn()){f.active=!f.active;f.order='dynamo';log(s,'Points changed',f.active?'We took the relief branch.':'We returned to the main line.');render();return board()}
    if(a==='team')return picker()
    if(a==='lead'){f.team=[+b,f.team[0]];render();return board()}
    if(a==='rig'&&s.event==='station'&&typeof RescueRig==='object'){
      const n=L.at(s)
      display('Rescue preparation','The cable rig','<div id="cable">'+RescueRig.html(s)+'</div>')
      RescueRig.mount($('cable'),s,()=>{f.rigged=n;delete f.cable;save();RailAudio.cue('repair');station()},station);return
    }
    if(a==='resolve'&&s.event==='station'){
      const r=L.resolve(s,b)
      if(!r)return
      render()
      if(s.ending)return eventBox()
      RailAudio.cue(f.history.at(-1).status==='failed'?'loss':'success')
      display('Relief report · '+s.step*40+' km',r.title,'<p>'+r.text+'</p>'+price(r.reward)+(r.clue?'<blockquote>'+r.clue+'</blockquote>':'')+stats()+Passengers.link()+
        (s.step<10?card('board','Choose the next track','Change branch or return to regular stations.'):'')+btn('close','Back to the train →','gold'),plate(s.step/2-1,f.lane))
    }
  }
  function finale(){
    if(!s.lifeline)return ''
    return choice('end:convoy','Bring both trains to the tide wheel',s.lifeline.survivors+'/8 rescued · '+(s.lifeline.linked?'No. 7 online':'No. 7 offline')+' · '+s.stock.scrap+'/2 scrap · '+s.stock.power+'/3 power',!L.ready(s))
  }
  return {banner,destination,act,station,finale,board,stats,ledger,plate,paint}
})()

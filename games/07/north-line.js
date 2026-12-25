'use strict'

const NorthLine=(()=>{
  function entry(l,n){
    const f=s.lifeline,record=f?.history.find(h=>h.stop===n)
    const here=Lifeline.at(s)===n,passed=s.step>=2*n+2&&(!here||!!s.ending)
    const planned=here&&Lifeline.active(s)&&n<5&&!s.ending
    const lane=record?.lane||(planned?f.lane:null)
    const site=lane?Lifeline.site(s,n,lane):null
    const name=site?.name||l.name
    const badge=passed?'✓':here?'◆':String(n+1)
    const location=l.land+' · '+(n+1)*80+' km'
    const status=record?(record.people+(record.support||0))+' rescued':planned?capital(lane)+' line':passed?'Passed':here?'Current leg':''
    const art=site?'<canvas class="strip" data-valley="'+lane+'" data-stop="'+n+'" aria-hidden="true"></canvas>':
      '<canvas class="strip" data-station="'+n+'" aria-hidden="true"></canvas>'
    const weather=['Dawn','Dusk'].map((label,i)=>'<div>'+label+' · '+l.weather[i]+' · '+l.temp[i]+'°C · '+l.cost[i]+' heat</div>').join('')
    let detail=''
    if(record){
      const rescue=s.log.find(([title])=>title.startsWith(name+' · '))
      detail='<p>'+(rescue?rescue[1]:site.text)+'</p>'+Passengers.historyNote(record)
    }else if(site){
      detail='<p>'+site.people+' people on the '+lane+' line. The lift costs '+price(site.fee)+'. '+people[site.skill].name+' knows the terrain.</p>'
    }else if(n===5){
      detail='<p>The tracks reunite for the last two watches. What we bring to Terminus will decide which lines are open.</p>'
    }else if(passed){
      const result=s.log.find(([title])=>title.startsWith(name+' · '))
      detail=result?'<p>'+result[1]+'</p>':''
    }else{
      const best=people.find(p=>p.skill===l.risk[3])
      detail='<p>'+l.text+'</p><div>'+l.safe[0]+' · Safe<br>'+price(l.safe[2])+'</div><div>'+l.risk[0]+' · '+best.name+'’s specialty<br>'+price(l.risk[2])+' · 1 clue</div>'
    }
    return '<details class="north-stop'+(here?' current':'')+'">'+
      '<summary><span class="mile">'+badge+'</span>'+art+'<span><b>'+name+'</b><small>'+location+'</small>'+(status?'<small>'+status+'</small>':'')+'</span></summary>'+
      '<div class="stop-note">'+weather+detail+'</div></details>'
  }
  function show(){
    const f=s.lifeline
    const radio=f?choice('relief:map','Inspect both rescue tracks',f.survivors+' rescued'):
      (!s.event&&!s.ending&&s.step<8?choice('relief:board','Answer the distress call','Choose a relief car and inspect both branches.'):'')
    modal('480 km · '+fullCircuit(s)+'/3 clues','The north line',
      '<p class="fine">Open a stop to read the weather and see what you can bring aboard. Heat costs here exclude carriage bonuses and branch costs.</p>'+
      '<div class="timetable">'+route.map(entry).join('')+'</div>'+radio+
      '<p class="fine">Risky expeditions, lifts and conversations reveal clues. Bring three clues, 4 scrap and 4 power to Terminus for a different future.</p>'+choice('close','Back to the train'))
    for(const canvas of $('inside').querySelectorAll('[data-valley]')){
      const n=+canvas.dataset.stop
      const history=f.history.filter(h=>h.stop<=n)
      const total=history.reduce((sum,h)=>sum+h.people+(h.support||0),0)
      drawLifeline(canvas,n,canvas.dataset.valley,total,history.some(h=>h.status==='lift'))
    }
  }
  return {show}
})()

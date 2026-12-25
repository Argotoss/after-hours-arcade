'use strict'

// Six feeder cables fan out to twelve shelter lamps. The switches stay live
// while the driver inspects the route or a checkpoint is reloaded.
const TideWheel=(()=>{
  const feeders=[
    ['Breakwater',3],['Ice house',1],['Lantern row',2],
    ['Old market',2],['Orchard hill',3],['The well',1]
  ]
  const target=6
  const load=mask=>feeders.reduce((sum,[,n],i)=>sum+(mask&(1<<i)?n:0),0)
  function meter(id,label,paint){
    const ticks=Array.from({length:13},(_,i)=>
      '<path transform="rotate('+(-69+i*11.5)+' 80 74)" d="M80 10v'+(i%3===0?10:5)+'" stroke="'+(i===6?'#80dca0':i>6?'#db8565':'#deb77c')+'" stroke-width="'+(i%3===0?2.5:1.2)+'"/>').join('')
    return '<div class="generator"><svg aria-hidden="true" viewBox="0 0 160 85">'+
      '<path d="M4 78a76 76 0 0 1 152 0v5H4z" fill="#161925" stroke="#99714d" stroke-width="2"/>'+
      '<path d="M14 74a66 66 0 0 1 132 0" fill="#242a37" stroke="#615543"/>'+
      '<path d="M73 9q7-1 14 0" stroke="#93d8a8" stroke-width="4" fill="none"/>'+ticks+
      '<g fill="#e1ceb0" text-anchor="middle" font-family="monospace" font-size="10"><text x="34" y="59">0</text><text x="80" y="31">6</text><text x="124" y="59">12</text></g>'+
      '<path id="needle-'+id+'" class="dial-needle" d="M78 75L80 15 82 75Z" fill="'+paint+'"/>'+
      '<circle cx="80" cy="74" r="6" fill="#c38a53" stroke="#ffdda0" stroke-width="1.5"/>'+
      '<circle cx="80" cy="74" r="2" fill="#4a3030"/></svg>'+
      '<span>'+label+' <b id="meter-'+id+'"></b></span></div>'
  }
  function stationSwitch([name,count],i){
    const lamps=Array.from({length:count},()=>'<i></i>').join('')
    return '<button class="feeder" type="button" data-wire="'+i+'"><span class="feeder-name">'+name+'</span>'+
      '<span class="lamps" aria-hidden="true">'+lamps+'</span>'+
      '<span class="knife" aria-hidden="true"><em>1</em><u><b></b></u><em>7</em></span></button>'
  }
  function show(){
    if(s.event!=='final'||!Lifeline.ready(s))return
    const f=s.lifeline
    f.synchronizing=true
    if(!Number.isInteger(f.feeders))f.feeders=0
    save()
    const body='<div id="wheel"><p>Each lamp is a shelter. Tap a feeder to switch it between engines. Give <b>six lamps to each</b> before you connect the tide wheel.</p>'+
      '<div class="meter-bank">'+meter('one','Our engine','#71d2c5')+meter('seven','No. 7','#ff9671')+'</div>'+
      '<div class="feeders">'+feeders.map(stationSwitch).join('')+'</div>'+
      '<p class="wheel-status" role="status"></p>'+
      '<button class="gold" type="button" id="couple-wheel">Engage the wheel <span>2 scrap · 3 power</span></button>'+
      '<div class="between"><button class="link" id="wheel-back" type="button">← Other endings</button><button class="link" id="wheel-hint" type="button">Ask Bram</button></div></div>'
    modal('Terminus · Distribution cabinet','Twelve lights',body)
    const panel=$('wheel'),couple=$('couple-wheel'),switches=panel.querySelectorAll('.feeder')
    function update(){
      const seven=load(f.feeders),one=12-seven,balanced=seven===target
      for(const [id,n] of [['one',one],['seven',seven]]){
        $('needle-'+id).style.transform='rotate('+(-69+n*11.5)+'deg)'
        $('meter-'+id).textContent=n+' / 6'
        $('meter-'+id).className=n>target?'minus':n===target?'plus':''
      }
      switches.forEach((b,i)=>{
        const red=!!(f.feeders&(1<<i))
        b.setAttribute('aria-pressed',String(red))
        b.setAttribute('aria-label',feeders[i][0]+', '+feeders[i][1]+' shelters on engine '+(red?'7':'1')+'. Move to engine '+(red?'1':'7'))
      })
      const d=Math.abs(one-target)
      panel.classList.toggle('balanced',balanced)
      panel.querySelector('.wheel-status').textContent=balanced?'Both needles steady. All twelve shelters are ready.':
        'Move '+d+(d===1?' lamp':' lamps')+' to '+(one>seven?'No. 7.':'our engine.')
      couple.disabled=!balanced||!Lifeline.ready(s)
    }
    function flip(i){
      if(!f.synchronizing)return
      f.feeders^=1<<i
      update();save();RailAudio.cue(load(f.feeders)===target?'bond':'click')
    }
    switches.forEach((b,i)=>{b.onclick=()=>flip(i)})
    panel.onkeydown=e=>{
      if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&/^[1-6]$/.test(e.key)){
        e.preventDefault();switches[+e.key-1].focus();flip(+e.key-1)
      }
    }
    $('wheel-hint').onclick=()=>{
      panel.querySelector('.wheel-status').textContent='“Put Breakwater and Orchard Hill on Seven. I’ll take the other four.”'
    }
    $('wheel-back').onclick=()=>{
      f.synchronizing=false;save();eventBox()
    }
    couple.onclick=()=>{
      if(s.event!=='final'||!Lifeline.ready(s)||load(f.feeders)!==target)return
      f.synchronizing=false
      change(s,{scrap:-2,power:-3})
      log(s,'The tide wheel','Twelve green lamps. '+f.survivors+' rescued. Both engines can rest.')
      finish('convoy')
    }
    update()
  }
  return {show}
})()

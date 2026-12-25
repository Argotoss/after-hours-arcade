'use strict'

// A daily meal lets two people make time for each other without first
// moving them into the same carriage or spending a watch on travel.
const Supper=(()=>{
  const day=()=>Math.floor(s.step/2)+1
  const served=()=>s.flags.supperDay===day()
  const kitchen=()=>staff(s,'galley').length>0
  const bill=()=>kitchen()?{food:-2,water:-1,spirit:2}:{food:-3,water:-1,heat:-1,spirit:2}
  const dispatch=()=>Lifeline.active(s)&&Lifeline.at(s)<5&&!s.event&&!s.ending
  const names=([a,b])=>people[a].name+' &amp; '+people[b].name
  const valid=pair=>pair.length===2&&pair[0]!==pair[1]&&pair.every(i=>Number.isInteger(i)&&i>=0&&i<people.length)
  function link(){
    if(s.ending)return ''
    return btn('supper:open',pic('food',21)+(served()?'Crew bonds':'Share a meal')+' →','link supper-link')
  }
  function draw(pair){
    const g=$('table-scene').getContext('2d')
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    const ink='#211c2c',brass='#ce884d'
    r(0,0,240,64,'#473040')
    for(let i=0;i<240;i+=8){
      r(i,0,7,64,i%3?'#57313c':'#5d3441')
      r(i,7,1,39,'#774340');r(i+3,3,1,1,'#e1a061')
    }
    for(const x of [3,83,163]){
      r(x,5,74,40,ink);r(x+2,7,70,36,'#a15939')
      const sky=g.createLinearGradient(0,9,0,42)
      sky.addColorStop(0,'#38395d');sky.addColorStop(.8,'#da7791');sky.addColorStop(1,'#ffa866')
      r(x+4,9,66,32,sky)
      for(let i=0;i<65;i++){
        const h=Math.round(8+5*Math.sin(i*.14+x)+4*Math.cos(x+i*.09))
        r(x+4+i,41-h,1,h,'#4e3b58')
        if(i%5===0)r(x+4+i,10+(i*31+x)%14,1,1,'#ffe7c0')
      }
      r(x+36,7,3,36,'#582c34');r(x+4,19,66,2,'#633038');r(x,44,74,2,brass)
    }
    for(let j=0;j<2;j++){
      const index=pair[j],left=j?145:53
      r(left,36,42,18,ink);r(left+2,37,38,12,'#8e423a')
      if(index===undefined)continue
      const tile=document.createElement('canvas')
      tile.width=tile.height=28
      portrait(tile,index)
      g.save();g.imageSmoothingEnabled=false
      g.translate(j?left+42:left,9);if(j)g.scale(-1,1)
      g.drawImage(tile,0,0,42,42);g.restore()
    }
    r(0,50,240,14,ink);r(0,51,240,9,'#a05836');r(0,51,240,2,'#e39852')
    for(let i=0;i<240;i+=13)r(i,56,i%8+3,1,'#7c3930')
    for(const x of [88,139]){
      r(x,48,13,3,ink);r(x+2,51,9,3,ink)
      r(x+1,48,11,2,'#ffe6b4');r(x+3,50,7,3,'#9b9091');r(x+3,47,7,2,'#d17439')
      r(x+5,42,1,4,'#ffecbb9e');r(x+4,40,1,3,'#ffecbb6e')
    }
    const halo=g.createRadialGradient(120,34,2,120,34,34)
    halo.addColorStop(0,'#ffd76abb');halo.addColorStop(1,'#ff902000');r(86,0,68,64,halo)
    r(114,52,13,2,ink);r(118,38,5,14,'#ffd191');r(121,41,2,11,'#cc8154')
    r(119,31,3,6,'#ffd268');r(120,29,1,7,'#fff5b4')
    r(0,0,240,3,ink);r(0,3,240,1,brass)
  }
  const art='<canvas class="station" id="table-scene" width="240" height="64" aria-hidden="true"></canvas>'
  function formed(pair){
    const active=isBonded(s,...pair),half=s.bonds[bondKey(...pair)]===1
    return active?'Bonded':half?'One step from a bond':'Getting acquainted'
  }
  function show(pair){
    const complete=valid(pair)
    const buttons=people.map((p,i)=>{
      const order=pair.indexOf(i),on=order>=0
      const next=pair.length===1&&i!==pair[0]?pair[0]+'-'+i:String(i)
      const closeness=pair.length===1&&!on?formed([pair[0],i]):on?(order?'Second seat':'First seat'):p.job
      return btn('supper:pick:'+next,face(i,34)+'<span>'+p.name+'<small>'+closeness+'</small></span>','seat '+(on?'chosen':''),false,'aria-pressed="'+on+'"')
    }).join('')
    let box='<p>Pick a second seat to see the effect on this pair.</p>'
    if(complete){
      const current=s.bonds[bondKey(...pair)]||0
      const plan=served()?'The pot is empty for today.':current>=2?'Already bonded.':current===1?'This meal forms a bond.':'One more shared watch after dinner will form a bond.'
      const strain=pair.map(i=>people[i].name+' '+s.crew[i].tired+' → '+Math.max(0,s.crew[i].tired-1)).join(' · ')
      const required=Object.entries(bill()).filter(([k,v])=>v<0&&s.stock[k]<-v).map(([k])=>k)
      const label=s.event?'Resolve the pending decision first':required.length?'Short of '+required.join(', '):'Serve the meal'
      const meal=served()?'':choice('supper:serve:'+pair.join('-'),label,price(bill())+'<br>Fatigue · '+strain,!!s.event||!!required.length)
      const technique=dispatch()?RescueTeam.effect(s,pair):null
      const join=technique?choice('supper:send:'+pair.join('-'),'Set as rescue team · '+technique.name,technique.description):''
      box='<div class="table-summary"><b>'+names(pair)+'</b> · '+formed(pair)+'<p class="fine">'+plan+'</p></div>'+meal+join
    }
    const note=served()?'Pick a crew member to see their bonds.':'Pick two crew. One meal each day builds a bond and clears 1 fatigue each.'+(kitchen()?' The dining car saves 1 food and 1 heat.':'')
    modal('Day '+day()+' · '+(kitchen()?'Dining car':'By the stove'),'A table for two',
      '<p class="fine">'+note+'</p><div class="seats">'+buttons+'</div>'+box+choice('close','Back to the train'),art)
    draw(pair)
  }
  function serve(pair){
    if(!valid(pair)||s.event||served()||!afford(s,bill()))return
    const [a,b]=pair,before=isBonded(s,a,b)
    change(s,bill());s.flags.supperDay=day()
    for(const i of pair)s.crew[i].tired=Math.max(0,s.crew[i].tired-1)
    friendship(s,a,b)
    const formed=!before&&isBonded(s,a,b)
    const key='conversation-'+bondKey(a,b)
    const lines=s.flags[key]?pair.map(i=>Echoes.profile(s,i)):Echoes.conversation(pair)
    s.flags[key]=true
    const caption=lines.map((line,i)=>people[pair[i]].name+' · “'+line+'”').join(' ')
    log(s,'Supper · Day '+day(),caption)
    render();RailAudio.cue(formed?'bond':'success')
    const result=lines.map((line,i)=>'<div class="memory">'+face(pair[i],40)+'<p><b>'+people[pair[i]].name+'</b> · “'+line+'”</p></div>').join('')
    modal(formed?'A new bond':'After supper',names(pair),
      result+'<p class="fine">'+(formed?'Together they now add 1 carriage output and 12 points to a rescue lift.':'The dishes are washed and the plates put away.')+'</p>'+
      (dispatch()?choice('supper:send:'+pair.join('-'),'Send this pair on the next rescue'):'')+btn('close','Back to the train →','gold'),art)
    draw(pair)
  }
  function act(action,value){
    if(s.ending)return
    if(action==='open'){
      const seats=staff(s,s.car).slice(0,2)
      return show(dispatch()?s.lifeline.team:valid(seats)?seats:[0,1])
    }
    const pair=value.split('-').map(Number)
    if(action==='pick'&&(valid(pair)||(pair.length===1&&people[pair[0]])))return show(pair)
    if(action==='serve')return serve(pair)
    if(action==='send'&&valid(pair)&&dispatch()){
      s.lifeline.team=pair;save();Relief.board()
    }
  }
  return {act,link}
})()

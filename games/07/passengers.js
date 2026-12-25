'use strict'

// A rescue stop earns one invitation. If Seven brought a second party home,
// the driver can choose either group. Booking is free to change until travel.
const Passengers=(()=>{
  const offers=[
    {name:'Bridge fitters',task:'Find the loose rivet',car:'repair',stock:{scrap:1},color:'#dd8256',
      voice:'Can you hear the extra beat? Once every eight turns. Let us sit on the floor a minute.',
      result:'A spanner comes up through a gap in the boards. Someone underneath asks if the knocking has stopped.'},
    {name:'Bell Cut post',task:'Make the evening round',car:'berth',stock:{spirit:4},color:'#6cafbb',
      voice:'There’s a letter for each of you. We did have to write a few on the way over.',
      result:'Six envelopes appear under six pillows. Kit sits up grinning at a single sentence on the back of a receipt.'},
    {name:'Lantern choir',task:'Teach the counting song',car:'berth',stock:{spirit:5},color:'#f1c855',
      voice:'You sing a number and the person next to you has to make it rhyme. You can have six. Six is easy.',
      result:'By the last verse even the people who said they couldn’t sing have found someone to sing with.'},
    {name:'Ferry keepers',task:'Run the ballast pump',car:'still',stock:{heat:-1,water:3,power:3},color:'#509bb3',
      voice:'A pump works just as well upside down. Give us steam and a good strong strap.',
      result:'A brace of copper pots rattles against the still. The new turbine sounds exactly like a boiling kettle.'},
    {name:'Cable surveyors',task:'Mark the safe approaches',car:'relief',stock:{heat:2},color:'#f4b65b',
      voice:'Half these paths look like rivers on your map. We’ve walked them all.',
      result:'Five ragged corners of a map fit together on the table. The new path is just the width of a boot.'},
    {name:'Cellar gardeners',task:'Divide the winter bulbs',car:'garden',stock:{water:-1,food:6},color:'#86b465',
      voice:'We keep one clove for next year. The rest will make the whole carriage smell like supper.',
      result:'The bulbs come apart in neat white teeth. A whole row of them has already sprouted.'},
    {name:'Furnace crew',task:'Bank the fire',car:'boiler',stock:{water:-1,heat:5,scrap:1},color:'#cf5b46',
      voice:'The grey dust under the grate is half coal. Dampen it and it holds together like bread.',
      result:'Mara stamps the new fuel bricks with the heel of her boot. The boiler ticks up a full division.'},
    {name:'Gallery electricians',task:'Wind a second coil',car:'relief',stock:{heat:-1,power:5},color:'#ca904b',
      voice:'We’ll take the wire out of the waiting room bell. Nobody’s waiting there any more.',
      result:'The bell gives one short last ring when the coils touch. All down the train the lamps burn white.'},
    {name:'Track walkers',task:'Lift the spare fishplates',car:'relief',stock:{food:-1,scrap:3,power:2},color:'#83aabd',
      voice:'We stowed a tool chest outside the tunnel in case we ever came back this way. Hold out that hook.',
      result:'The catch opens on a row of bright steel and two dry cells, each neatly wrapped in newspaper.'},
    {name:'Tunnel clinic',task:'Give the crew a break',car:'berth',stock:{water:-1,spirit:3},color:'#d2b2c5',
      voice:'Before anybody says they’re fine, we’ve put a hot stone in each bed.',
      result:'For half an hour the crew hear their own train the way passengers do, through a pillow.'}
  ]
  function find(s,id){
    if(!Number.isInteger(id)||!offers[id])return null
    const h=s.lifeline?.history.find(h=>h.stop===Math.floor(id/2))
    if(!h||h.aid!==undefined)return null
    const lane=Lifeline.lanes[id%2],count=lane===h.lane?h.people:h.support
    return count?{...offers[id],id,h,lane,count}:null
  }
  const available=s=>offers.map((_,id)=>find(s,id)).filter(Boolean)
  const booked=s=>find(s,s.lifeline?.shift)
  function destination(s,o){
    if(o.car==='relief')return s.lifeline.car
    if(o.car!=='repair')return o.car
    // Include wear incurred on this watch when choosing the most worn car.
    const expected=c=>Math.min(100,(s.wear[c]||0)+(staff(s,c).length?10:0))
    return s.cars.reduce((a,b)=>expected(b)>expected(a)?b:a)
  }
  function goods(s,o){
    if(o.id===5&&s.flags.peach)return {...o.stock,food:8}
    if(o.id===7&&s.lifeline.linked)return {...o.stock,power:6}
    return o.stock
  }
  function charges(s){
    const o=booked(s)
    return o?Object.entries(goods(s,o)).map(([k,v])=>[o.name+' · Passenger watch',k,v]):[]
  }
  function rest(s,n){
    for(const worker of s.crew)worker.tired=Math.max(0,worker.tired-n)
  }
  function settle(s,target){
    const o=booked(s)
    if(!o)return
    if(o.id===0)s.wear[target]=Math.max(0,(s.wear[target]||0)-40)
    if(o.id===1)rest(s,1)
    if(o.id===2){
      for(const c of s.cars){
        const ids=staff(s,c)
        for(let i=1;i<ids.length;i++)for(let j=0;j<i;j++)friendship(s,ids[i],ids[j])
      }
    }
    if(o.id===4)s.lifeline.charted=true
    if(o.id===9)rest(s,2)
    o.h.aid=o.id
    delete s.lifeline.shift
    log(s,o.name+' · '+types[target].name,o.result)
  }
  function nextCar(s){
    const o=booked(s)
    return o?destination(s,o):null
  }
  function note(s,o){
    if(o.id===0)return 'Restore up to 40% condition on the most worn car.'
    if(o.id===1)return 'Everyone recovers 1 fatigue.'
    if(o.id===2)return 'All crew sharing a carriage become bonded.'
    if(o.id===4&&s.step<10)return 'Add 10 points to the next rescue lift.'
    if(o.id===9)return 'Everyone recovers 2 fatigue.'
    return ''
  }
  function link(){
    if(!s.lifeline?.survivors||s.event||s.ending)return ''
    const list=available(s),o=booked(s)
    if(!list.length)return ''
    return choice('relief:guests',o?o.name+' · Booked':'Share the next watch',o?'Working in the '+types[destination(s,o)].name.toLowerCase()+' · Change or cancel':list.length+(list.length===1?' passenger group offers':' passenger groups offer')+' to help.')
  }
  function show(){
    const list=available(s),current=booked(s)
    if(!list.length||s.event||s.ending)return Relief.board()
    const rows=list.map(o=>{
      const place=Lifeline.site(s,o.h.stop,o.lane).name
      const selected=current?.id===o.id
      const target=types[destination(s,o)].name
      const title='<span class="guest-place">'+place+' · '+target+'</span>'+o.task
      const copy='<q>'+o.voice+'</q>'+price(goods(s,o))+' '+note(s,o)
      const sample={...s,lifeline:{...s.lifeline,shift:o.id}}
      const d=forecast(sample)
      const missing=stores.slice(0,4).filter(k=>s.stock[k]+d[k]<0)
      const warning=missing.length?'<span class="warning">Short of '+missing.join(', ')+' · '+sign(d.spirit)+' spirit this watch</span>':''
      return btn('relief:invite:'+o.id,'<strong>'+title+'</strong><small>'+copy+warning+'</small><span class="guest-invite">'+(selected?'Booked · Tap to cancel':o.name+' →')+'</span>',
        'choice guest-offer '+(selected?'chosen':''),false,'aria-pressed="'+selected+'" style="--cloth:'+o.color+'"')
    }).join('')
    modal('Passengers · Watch '+(s.step+1),'Share the next watch',
      '<p class="fine">Invite one group for one watch. If both trains brought people back at a stop, choose which group helps. The others get some sleep. Change your mind any time before travel.</p>'+
      rows+btn('close','Back to the train →','gold')+btn('relief:board','← Dispatch','link'))
  }
  function invite(id){
    if(s.event||s.ending||!find(s,id))return
    const f=s.lifeline
    if(f.shift===id)delete f.shift
    else f.shift=id
    const o=booked(s)
    if(o){s.car=destination(s,o);tab='Train'}
    closeBox();render()
    toast(o?o.name+' aboard for the next watch':'The invitation is open again')
  }
  const historyNote=h=>Number.isInteger(h.aid)&&offers[h.aid]?'<small class="plus">'+offers[h.aid].name+' helped on board.</small>':''
  function guest(g,w,y,t,o){
    const x=Math.min(14,Math.floor(w*.2)),short=o.id===2
    const ink='#282235',skin=['#be724a','#f0b185','#d58d62'][o.id%3]
    const wave=Math.round(Math.sin(.004*t+o.id)*1.5)
    const r=(a,b,c,d,paint)=>{g.fillStyle=paint;g.fillRect(a,b,c,d)}
    g.save();g.translate(x,y)
    r(-3,-8,3,8,ink);r(1,-8,3,8,ink)
    if(short)g.translate(0,4)
    r(-5,-15,10,10,ink);r(-4,-14,8,8,o.color);r(-3,-13,1,6,'#ffe9b6')
    r(-4,-22,9,8,ink);r(-1,-21,6,6,skin);r(3,-19,1,2,ink)
    r(-4,-23,8,3,o.color);r(-5,-21,11,2,o.color);r(-2,-24,4,1,'#eee0a1')
    r(-5,-15,10,2,'#efbf7b');r(-6,-14,2,5,'#c75343')
    r(3,-13,4,3,o.color);r(5,-13+wave,3,3,skin)
    switch(o.id){
      case 0:case 6:case 8:
        r(8,-18+wave,2,10,'#8894a8');r(6,-19+wave,6,3,'#c7c7b6');r(8,-20+wave,2,2,ink);break
      case 2:case 7:
        r(7,-13+wave,4,8,ink);r(8,-11+wave,2,4,'#ffe57b');break
      case 3:case 5:case 9:
        r(7,-14+wave,6,5,'#c4d2be');r(7,-13+wave,6,1,'#648898');break
      default:
        r(6,-16+wave,9,6,'#fff0c4');r(8,-14+wave,5,1,'#af7e54');r(10,-12+wave,3,1,'#be6856')
    }
    g.restore()
  }
  return {booked,nextCar,charges,settle,show,invite,link,historyNote,guest}
})()

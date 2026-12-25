'use strict'

// A staffed relief car can carry out a guaranteed evacuation instead of a
// full lift. Each pair of entries describes two uses of the same landmark.
const Operations=(()=>{
  const sites=[
    [
      ['Slide a stretcher down the handrail','Nell’s canvas stretches the whole length of the rail. The mechanics arrive feet first, shedding frost like iron filings.'],
      ['Swing the bridge ladder across','The ladder comes round slowly, with a coat sleeve tied to every rung. Kit cuts the last two sound bolts out of the rail.']
    ],[
      ['Open the sorting room stove','A copper pipe carries steam down through the mail slot. Two pink faces appear in the opening, and the bell rings once more.'],
      ['Unzip the roof of the van','The chain pulls a bright strip of tin from the roof. An arm comes through the slit, clutching a whole sheaf of postcards.']
    ],[
      ['Make a lantern tent','Four pairs of boots line up by the stove. A broad white sheet turns the whole ward into a lantern, and four small wolves howl on its wall.'],
      ['Bring the service cradle alongside','The crane catches a basket of lamp oil. Children scramble in, passing the glass bottles back out through the bars.']
    ],[
      ['Heat the keepers’ diving suits','The diving suits inflate like bellows. Inside the last helmet a keeper is laughing too hard to unscrew the collar.'],
      ['Hook the capstan','The ferry swings towards the train. Just as the bow touches our steps, the iron capstan comes away in one piece.']
    ],[
      ['Run a heated sling under the cable','Hand over hand, the surveyors run a blanket along the wire. The person in the middle makes marks on it with a pencil to show the way back.'],
      ['Land the inspection trolley','The yellow trolley bumps against the crane. A surveyor climbs out with both boots tucked under one arm, still brushing snow off the compass.']
    ],[
      ['Feed a warm hose through the roots','Heat travels down the hose. Under the garden a small round door thaws open. A bowl of hot soup comes through first.'],
      ['Peel back the cold frame','Glass rains into the beds. Below it a tangle of green turns out to be a rope plaited from bean vines.']
    ],[
      ['Flood the wash house with mist','The soot falls in slow black drops. One by one the furnace crew cross the wash house floor, leaving perfect white footprints.'],
      ['Catch the furnace skip','The skip swings out over the rail, trailing sparks. The first hand through our door carries a pair of steel tongs still glowing at the tips.']
    ],[
      ['Float the folding cots','The cots ride high on a dozen stoppered bottles. An electrician lies staring at the ceiling, calling out the number of each passing light.'],
      ['Lift the switchboard platform','The hook straightens a crooked girder. Salt water pours off the platform in sheets. Someone has chalked a tiny boat on its side.']
    ],[
      ['Pass hot packs through the fence','The track walkers wedge the packs into the frozen latch. They come through with enough feeling in their fingers to do up each other’s coats.'],
      ['Pull out the avalanche grille','The grille folds neatly in half like the cover of a book. Underneath, the old track is still as shiny as a needle.']
    ],[
      ['Roll out the travelling ward','For a moment the two wards line up exactly, bed for bed. When the tunnel drops away, the doctor is still holding the same hand.'],
      ['Bring the bed platform across','The whole floor rolls on a pair of pipes. Even after we cut away the last guide rail, a glass of water stands on the bedside table.']
    ]
  ]
  function plan(s){
    const f=s.lifeline,n=Lifeline.at(s),site=Lifeline.site(s)
    if(!site||!Lifeline.active(s))return null
    const crane=f.car==='winch',expert=crane?1:5
    const [title,text]=sites[n*2+Lifeline.lanes.indexOf(f.lane)][Number(crane)]
    const onDuty=Lifeline.attendant(s,f.car)
    const trained=f.team.includes(expert)||isBonded(s,...f.team)
    const tandem=f.linked&&!Lifeline.away(s)
    const terrain=f.team.includes(site.skill)
    const reward=crane?{power:tandem?-2:-3,scrap:2}:{water:-3,heat:tandem?-1:-2,spirit:2}
    const saved=crane&&!terrain?site.people-1:site.people
    const short=Object.entries(reward).filter(([k,v])=>v<0&&s.stock[k]<-v).map(([k])=>k)
    const reason=!onDuty?'The '+types[f.car].name.toLowerCase()+' needed a worker on the way here.':
      !trained?'Choose '+people[expert].name+' or a bonded pair.':
      short.length?'Short of '+short.join(' and ')+'.':''
    return {title,text,crane,reward,saved,tandem,reason,expert,terrain}
  }
  function card(s){
    const o=plan(s),site=Lifeline.site(s)
    if(!o)return ''
    const extra=o.crane&&!o.terrain?' Bring '+people[site.skill].name+' for one more seat.':''
    const help=o.tandem?' · No. 7 saves 1 '+(o.crane?'power':'heat'):''
    const cost=price(o.reward)+' · Rescue '+o.saved+help
    const detail=o.reason?'<span class="warning">'+o.reason+'</span>':
      (o.crane?'Both gain 1 fatigue.':'Both recover 1 fatigue.')+extra+' No clue.'+(!s.lifeline.linked?' Seven stays silent.':'')
    return btn('relief:resolve:car','<strong>'+o.title+'</strong><small>'+types[s.lifeline.car].name+' · Safe · '+cost+'<br>'+detail+'</small>','choice relief-option',!!o.reason)
  }
  return {plan,card}
})()

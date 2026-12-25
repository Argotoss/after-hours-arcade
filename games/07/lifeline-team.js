'use strict'
const RescueTeam = (() => {
  const technique=(name,description,bonus)=>({name,description,chance:0,reward:{},rest:0,shield:0,...bonus})

  function effect(s,pair,stopIndex=Lifeline.at(s),lane=s.lifeline.lane){
    const [a,b]=pair,job=Lifeline.site(s,stopIndex,lane),flags=s.flags
    const ridge=lane==='ridge',bonded=isBonded(s,a,b)
    const tired=pair.some(i=>s.crew[i].tired>=4)
    const bothOnDuty=pair.every(i=>s.crew[i].car===people[i].skill)

    // Lifeline.score handles specialist, bond, crane, assignment and fatigue odds.
    // Bonds, assignments and strain only affect rewards or costs here.
    switch(bondKey(a,b)){
      case '0-1':
        return technique('Three short flashes',flags.signal
          ? 'Kit repeats the valley code with Iona’s grow lamp.'
          : 'Iona lights the handholds while Kit counts the windows.',
          {chance:flags.signal?8:4})
      case '0-2':
        return technique('Hotbed',flags.onions
          ? 'Mara bakes Iona’s last onions in the banked coals.'
          : 'Iona packs the stove bricks in straw to carry their heat home.',
          {reward:flags.onions?{food:2,heat:1}:{heat:ridge?3:2}})
      case '0-3':
        return technique('The wick garden','Sol threads a wick through Iona’s seed trays to catch the runoff.',
          {reward:{food:1,water:ridge?1:2},rest:Number(bonded)})
      case '0-4':
        return technique('Trellis brake','Bram fits a ratchet to Iona’s trellis. It holds a crowd between pulls.',
          {chance:job.people>=4?7:3,reward:bothOnDuty?{scrap:1}:{}})
      case '0-5':
        return technique('Pocket orchard',flags.peach
          ? 'Nell passes the peach seedling down the line. Each hand shelters it from the wind.'
          : 'Iona slips a seed packet into every coat Nell buttons up.',
          {reward:{spirit:flags.peach?3:1},shield:flags.peach?3:2})
      case '1-2':
        return technique('Red-hot hook',ridge
          ? 'Mara heats Kit’s hook until it bites straight through the ridge ice.'
          : 'Kit works a rusted shackle loose over Mara’s coals.',
          {chance:ridge?7:3,reward:{scrap:1}})
      case '1-3':
        return technique('Sounding line',ridge
          ? 'Sol lowers Kit’s knotted cord to measure the drop.'
          : 'Kit knots a window cord by the foot. Sol sounds the basin for solid ground.',
          {chance:ridge?2:8,reward:{water:1}})
      case '1-4':
        return technique('Return pulley','Kit catches the returning cable on Bram’s flywheel. The next pull is easier.',
          {reward:{power:job.fee.power?3:1},rest:Number(tired)})
      case '1-5':
        return technique('Window roll',flags.post
          ? 'Nell reads the names on the receipts. Kit counts the answering lights.'
          : 'Nell calls out each address. Kit watches for a hand at the glass.',
          {chance:flags.post?8:4,shield:bonded?3:1})
      case '2-3':
        return technique('Ferry rhythm',flags.insulation
          ? 'Mara and Sol wrap the steam hose in the last of the ferry flags.'
          : 'Mara sings the old ferry song. Sol hauls on the downbeat.',
          {chance:flags.bath?7:4,rest:Number(!!flags.bath),reward:flags.insulation?{heat:2}:{}})
      case '2-4':
        return technique('Second wind','Mara saves the last head of steam for Bram’s auxiliary piston.',
          {chance:job.fee.heat?6:3,reward:bothOnDuty?{heat:2,power:1}:{heat:1}})
      case '2-5':
        return technique('Blanket sling','Mara warms the blankets. Nell knots them into slings to spare tired arms.',
          {reward:{spirit:1},rest:Number(tired),shield:job.people>=4?3:2})
      case '3-4':
        return technique('Siphon drive','Sol sends the thaw water through a pocket turbine Bram made from a fan.',
          {chance:job.fee.power?6:2,reward:{power:ridge?1:2}})
      case '3-5': {
        const lighthouse=ridge&&stopIndex===1
        return technique('Soap birds',lighthouse
          ? 'Nell flies Sol’s little birds down the lantern cradle. The children follow.'
          : 'Sol carves a bird for every stretcher. Nell pockets one for the walk back.',
          {chance:lighthouse?9:3,shield:bonded?3:1})
      }
      case '4-5':
        return technique('Twelve needles',flags.truth
          ? 'Bram reads the shelter gauges aloud as Nell calls the towns in turn.'
          : 'Nell taps a pulse on the brass cover. Bram sends it down the rail.',
          {chance:flags.truth?6:3,shield:flags.post?3:1,reward:flags.truth&&flags.post?{power:1}:{}})
    }
  }

  function odds(s,pair){
    const previewState={...s,lifeline:{...s.lifeline,team:[...pair]}}
    return Lifeline.score(previewState).chance
  }

  function preview(s,pair){
    if(pair.length===1){
      const lead=pair[0],friends=people.filter((p,i)=>i!==lead&&isBonded(s,lead,i))
      return `<strong>Choose a partner for ${people[lead].name}</strong>
        <div>Each portrait shows the pair’s lift chance at current fatigue.</div>
        <div class="llt-note">${friends.length?'Bonded with '+friends.map(p=>p.name).join(', '):'No bonds yet'}</div>`
    }
    const job=Lifeline.site(s),move=effect(s,pair),chance=odds(s,pair)
    const extras=Object.entries(move.reward).map(([k,v])=>'+'+v+' '+k).join(', ')
    const perks=[move.chance?'+'+move.chance+' pts':'',extras?extras+' bonus on success':'',
      isBonded(s,...pair)?'Bonded':''].filter(Boolean)
    const fee=Object.entries(job.fee).map(([k,v])=>-v+' '+k).join(', ')
    const cost=2-move.rest
    const fatigue=pair.some(i=>s.crew[i].tired+cost>6)
      ? 'Fatigue after lift · '+pair.map(i=>people[i].name+' '+Math.min(6,s.crew[i].tired+cost)+'/6').join(', ')
      : '+'+cost+' fatigue each'
    const loss=5-move.shield,infirmary=Lifeline.attendant(s,'infirmary')
    return `<div class="llt-line"><strong>${move.name}</strong>
        <span class="llt-odds">${chance}% lift chance${s.event==='station'?'':' now'}</span></div>
      <div>${move.description}</div>
      <div class="llt-perks">${perks.join(' · ')}${chance===98&&s.lifeline.rigged!==Lifeline.at(s)?' · 98% cap':''}</div>
      <div class="llt-note">Lift costs ${fee}${afford(s,job.fee)?'':' · Short on supplies'} · ${fatigue}</div>
      <div class="llt-risk">${chance===100?'Secured by the cable rig':'Failure −'+loss+' spirit · '+(infirmary?'1 rescued':'None rescued')+(s.stock.spirit<=loss?' · Journey ends':'')}</div>`
  }

  const styles=`<style>
    .llt-picker{container-type:inline-size;max-width:510px;margin:12px auto 0;color:#fff1dc;font-size:14px;line-height:1.4;font-variant-numeric:tabular-nums}
    .llt-picker .llt-line{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:3px 8px}
    .llt-picker .llt-site,.llt-picker .llt-odds{font-weight:700;color:#ffca76}
    .llt-picker .llt-note{color:#c1c6d6;font-size:13px;margin-top:4px}
    .llt-picker .llt-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0}
    .llt-picker .llt-member{min-width:0;justify-content:flex-start;gap:9px;padding:8px;background:#171c28;border:1px solid #464d61;text-align:left;line-height:1.25}
    .llt-picker .llt-member:hover{border-color:#ffca76}
    .llt-picker .llt-member[aria-pressed=true]{border-color:#ffca76;background:#362f2d;color:#ffca76}
    .llt-picker .llt-photo{position:relative;flex:none}
    .llt-picker .llt-photo canvas{display:block}
    .llt-picker .llt-order:not(:empty){position:absolute;top:-5px;left:-5px;background:#ffca76;border:1px solid #171c28;border-radius:50%;width:18px;text-align:center;color:#171c28;font:bold 12px/16px monospace}
    .llt-picker .llt-member small{font-size:12px;color:#c1c6d6;margin-top:2px}
    .llt-picker .llt-member .llt-worn,.llt-picker .llt-risk{color:#ffac98}
    .llt-picker .llt-member .llt-option,.llt-picker .llt-perks{color:#a7dcae;font-weight:600}
    .llt-picker .llt-preview{background:#171c28;border-left:3px solid #ffca76;padding:12px 14px;display:grid;align-content:start;gap:5px;min-height:154px}
    .llt-picker .llt-preview strong{font:bold 20px/1.2 Georgia,serif}
    .llt-picker .llt-perks,.llt-picker .llt-risk{font-size:13px}
    .llt-picker .llt-commit{width:100%;margin-top:12px;min-height:46px;color:#171c28;background:#ffca76;box-shadow:0 3px #a5643c;font-size:16px;font-weight:bold}
    .llt-picker .llt-commit:enabled:hover{background:#ffde95}
    .llt-picker .llt-commit:disabled{cursor:default}
    @container (max-width:435px){
      .llt-picker .llt-member{flex-direction:column;align-items:center;text-align:center;padding:8px 2px 6px;gap:5px}
      .llt-picker .llt-member small{font-size:11px;overflow-wrap:anywhere}
      .llt-picker .llt-preview{padding:10px;min-height:176px}
    }
  </style>`

  const label=pair=>pair.length===2?'Choose '+pair.map(i=>people[i].name).join(' & '):'Choose a partner'
  function html(s){
    const pair=s.lifeline.team,job=Lifeline.site(s)
    const cards=people.map((p,i)=>{
      const order=pair.indexOf(i)+1,tired=s.crew[i].tired
      return `<button type="button" class="llt-member" aria-pressed="${!!order}">
        <span class="llt-photo">${face(i,44)}<span class="llt-order">${order||''}</span></span>
        <span><b>${p.name}</b><small class="llt-job">${p.job}</small>
          <small class="${tired>=4?'llt-worn':''}">Fatigue ${tired}/6</small></span>
      </button>`
    }).join('')
    return `<section class="llt-picker">${styles}
      <div class="llt-line"><span class="llt-site">${job.name} · ${job.people} people</span>
        <span>${people[job.skill].name}’s specialty</span></div>
      <div class="llt-note">Pick a lead, then a partner. The lead runs relays.</div>
      <div class="llt-grid" role="group" aria-label="Rescue crew">${cards}</div>
      <div class="llt-preview" role="status" aria-atomic="true">${preview(s,pair)}</div>
      <button type="button" class="llt-commit">${label(pair)}</button>
    </section>`
  }

  function mount(root,s,onChoose){
    let pair=[...s.lifeline.team]
    const cards=root.querySelectorAll('.llt-member'),report=root.querySelector('.llt-preview')
    const commit=root.querySelector('.llt-commit')
    cards.forEach((card,i)=>{
      card.onclick=()=>{
        pair=pair.length===1&&pair[0]!==i?[pair[0],i]:[i]
        const picking=pair.length===1
        cards.forEach((button,j)=>{
          const order=pair.indexOf(j)+1,job=button.querySelector('.llt-job')
          button.setAttribute('aria-pressed',String(!!order))
          button.querySelector('.llt-order').textContent=order||''
          job.classList.toggle('llt-option',picking&&!order)
          job.textContent=picking?(order?'Lead':odds(s,[pair[0],j])+'% lift'):people[j].job
        })
        report.innerHTML=preview(s,pair)
        commit.disabled=picking
        commit.textContent=label(pair)
      }
    })
    commit.onclick=()=>{if(pair.length===2)onChoose([...pair])}
    // Only the initial mount creates canvases. Selection keeps portraits and focus intact.
    paintUI()
  }

  return {effect,html,mount}
})()

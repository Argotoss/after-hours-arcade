'use strict'

const FieldGuide=(()=>{
  const tips=[
    ['Crew, fatigue and bonds',
      'Pick a portrait on the train or in Crew. Each destination shows how a move will change your next watch. If the car is full, choose someone to swap with.',
      'Working in your specialty adds 1 output. Work adds 1 fatigue each watch. At 4 of 6 fatigue a crew member produces 2 less. A watch in the sleeper clears 3 fatigue instead.',
      'Once per day, choose Share a meal in Crew. Two people recover 1 fatigue and gain a step towards a bond. A staffed dining car reduces the cost.',
      'Share two watches or work through a problem together to form a bond. A car with a bonded pair gets 1 extra output. Bonded rescue teams get 12 extra percentage points.'],
    ['Supplies and spirit',
      'Select any supply to see who produces it and where it goes. Running exactly dry is safe for that watch. Each shortfall in food, water, heat or power costs 12 spirit.',
      'Below 30 spirit every staffed car produces 1 less. At zero the crew gives up. Open Food to ration meals, saving 2 food at the cost of 2 spirit per watch.'],
    ['Workshop and wear',
      'Switch the positions of cars with the Workshop arrows. A still beside the greenhouse feeds its roots. A boiler at the engine recovers steam. Select the output beside a carriage name for the full list of bonuses.',
      'Each staffed watch costs 10% condition. At 50% or less you lose 2 output. A repair costs 2 scrap. Each upgrade costs 4 scrap and adds 2 output. Hauling each additional carriage costs 1 power per watch.'],
    ['Station expeditions',
      'The train never stops. Send a runner as the platform passes. A safe trip adds 1 fatigue. A risky trip adds 2 and can reveal a clue. The odds beside each runner include their specialty and fatigue.',
      'Stay aboard for everyone to recover 1 fatigue. Check the logbook after conversations and risky trips. Three clues, 4 scrap and 4 power unlock an extra choice at Terminus.'],
    ['The call from No. 7',
      'Answer the distress call between decisions before the fourth station. Spend 3 scrap on a relief car. At junctions use R to choose the ridge, the basin or the main line. Main-line expeditions remain available when you return.',
      'The ridge takes 2 extra heat per watch. The flooded basin takes 2 extra power. Choose two crew to attempt the lift. The terrain expert adds 18 points. Each point of fatigue on either worker costs 4 points.',
      'Lift chances range from 24% to 98% before the cable. Turn plates until the amber cable connects the winch and hook, then secure it for up to 20 extra points. A successful lift earns a clue and brings Seven online.'],
    ['Crane or infirmary',
      'Staff the relief car on the watch before a station. A staffed crane adds 14 points to the lift. With Kit or a bonded team you can instead tow passengers and scrap to safety. Bring a terrain expert too for the last seat.',
      'An infirmary saves 1 food per staffed watch and one person on a failed lift. With Nell or a bonded team it can evacuate everyone for water and heat. These safer plans leave the station clue behind.'],
    ['Two trains and passenger watches',
      'Seven adds 1 power per watch alongside you and discounts car rescues. At a junction, send it down the opposite branch for additional passengers. It uses 1 heat and 1 power per watch in transit. A shortage of either forces Seven back.',
      'From 4 rescued people, budget 1 extra food per watch. At 9, add 1 water. Invite one passenger group from each stop to share a watch. You can change that choice until the train moves.',
      'At Terminus, bringing a working No. 7, 8 passengers, 2 scrap and 3 power unlocks the tide wheel. Divide its twelve lights equally between the two engines.'],
    ['Saving and returning',
      'Autosave follows each decision. In Journey menu → Checkpoints, make a manual save, return to the moment before the last distress call or undo a restart or restore.',
      'Local file storage depends on the browser. The journey menu warns if progress will last only in this tab. The menu also lets you pause the panorama.']
  ]
  const keys=[['Space','Travel or activate a focused button'],['1–8','Select a carriage'],['← →','Move between cars'],['Z','Close view'],['R','Rescue dispatch'],['M','Route map'],['S','Sound'],['?','Field guide'],['Esc','Close a dialog or open the menu']]
  function show(){
    const pages=tips.map(([title,...lines])=>'<details><summary>'+title+'</summary>'+lines.map(line=>'<p>'+line+'</p>').join('')+'</details>').join('')
    const shortcuts=keys.map(([key,label])=>'<div><dt><kbd>'+key+'</kbd></dt><dd>'+label+'</dd></div>').join('')
    modal('Field guide · North line','Keep moving',
      '<p>Reach Terminus in 12 watches. Time passes only when you travel. The small numbers beside supplies forecast the next watch.</p>'+
      '<div class="guide"><details open><summary>Controls</summary><dl>'+shortcuts+'</dl></details>'+pages+'</div>'+
      choice('close','Back to the train'))
  }
  return {show}
})()

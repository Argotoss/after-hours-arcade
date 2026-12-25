/* Each set of blue-pencil hints is a playable construction. */
(() => {
  const {levels,piece:P} = Office;
  const [wake,dinner,loft,door,mail,night] = levels;
  wake.solution=[wake.guide];
  dinner.solution=[dinner.guide,P('ramp',555,285)];
  loft.solution=[loft.guide];
  door.solution=[door.guide,P('ramp',430,240)];
  mail.solution=[mail.guide];
  night.solution=[night.guide,P('ramp',395,220),P('spring',820,350,30)];
  levels.splice(-1,0,...BonusCases);

  // The notes live on the inside of the case folder.
  const letters = [
    ['Office of Oversleeping','Our town crier keeps sleeping through the dawn. The cat works nights and has a very good union. One polite ding at the bedside, please.','The cat is billing us for a replacement dream.'],
    ['Canteen, Second Sitting','We have two soup counters and one waiter. If both bells ring before the soup develops a skin, lunch can legally be called hot.','A hungry cat has claimed both lunches.'],
    ['Department of Lost Heights','We put the doorbell in the attic to deter visitors. Now the post has arrived and we urgently need to visit ourselves.','The attic cat would prefer a bungalow.'],
    ['Keyless Entry Bureau','Our doorman has swallowed the key again. Lower the striped barrier with the red button. Then announce yourself in the traditional spherical manner.','The new doorman has whiskers and refuses entry.'],
    ['Circular Post','The outgoing mail chute now leads back here. We have decided to call this an express service. Stamp the parcel at both windows, in order.','The parcel has been marked “return to bender.”'],
    ['Night Watch, Bell Division','First clock in at the switch. Then make the three rounds, ending upstairs. The other watchmen are curled up on their regulation cushions.','Two witnesses have submitted identical paw prints.'],
    ['Society of Amateur Gusts','Our first concert uses only moving air and one very heavy note. Lift it through the high passage and bring it down for the finale.','The front row demands a refund in sardines.'],
    ['High Court of Small Objects','The first two judges sit downstairs. The appeals panel is directly above them, on the return flight. Please respect the seating plan.','Order in the court! Especially in the basket.'],
    ['Committee for Perfect Balance','Our chairman is stuck in the middle again. A small vote on the right should get the motion rolling toward the upper chamber.','The opposition is wide awake.'],
    ['Patent Office, Internal Mail','Press the dispatch button. Send the application out, blow it back for corrections, then bounce it through the last two desks. We will keep the original ball.','The entire file has been shredded into bedding.']
  ];
  letters.forEach(([client,letter,complaint],i)=>Object.assign(levels[i],{client,letter,complaint}));

  // Sandbox specimens are ordinary editable parts, with no special behavior.
  Office.specimens=[
    {title:'The pocket orchestra',note:'A descending run of five practice bells.',
      pieces:[P('ball',95,65),P('ramp',160,154),P('ramp',360,215),P('belt',565,275,0),
        P('ramp',765,323,15),P('bell',155,122),P('bell',329,180),P('bell',512,235),P('bell',693,253),P('bell',880,345)]},
    {title:'Flying lessons',note:'A conveyor, a trampoline and a very short flight.',
      pieces:[P('ball',120,60),P('ramp',185,160,30),P('belt',410,285,0),P('spring',660,365,30),P('bell',855,135),P('bell',970,110)]},
    {title:'Delayed gratification',note:'A steel ball presses a switch to release its neighbor.',
      pieces:[P('ball',230,55),P('switch',230,380),P('ball',525,88),P('gate',525,160,0),P('ramp',575,245,15),P('bell',720,295)]},
    {title:'The tipping point',note:'Two steel marbles argue about the middle.',
      pieces:[P('ball',285,60),P('lever',285,220),P('ball',350,160),P('belt',400,350),P('belt',580,300,-30),P('belt',740,205,-30),P('bell',975,210)]}
  ];
})();

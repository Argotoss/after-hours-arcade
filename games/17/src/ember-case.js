"use strict";

// Recorder A is the only time base used by the flight model. B and C retain their
// original timecodes in the synchronization desk, even after the player edits them.
CASES.push({
  id:'ember', number:'04', title:'The Copper Rain', flight:'Moonwake 51', call:'51',
  route:['Vesper Point','Ember Bay'], region:'EMBER BAY', local:'21:16', time:150, start:77,
  craft:'Twinwing Cine-8', passengers:'4 aboard', place:'The Ferris Pier', livery:'#ff9863',
  tagline:'A whole city watched the aircraft roll. The pilot says the tea never spilled.',
  hook:'What made Ember Bay turn upside down?',
  brief:'For eighteen seconds the city watched a wheel of lights roll past vertical. Then every television went dark. The aircraft landed with four people aboard and no dents on its wings.',
  detail:'Every year the lantern makers send one paper fan up with the film crew. The children on the pier had written their wishes on this one. They want to know if their names went out over the bay.',
  note:'The bank trace measures the wings. Pod roll measures the camera relative to those wings. The pier camera has its own clock. Viewers saw the show through a broadcast delay. Match the white flashes on all three tapes.',
  objective:'Line up the three clocks, identify what moved and explain the blackout.',
  sky:'festival', weather:[[0,'Harbor haze','S 5 kt',5],[34,'Clear','S 4 kt',4],[47,'Sparks aloft','SW 6 kt',6],[57,'Clear','SW 4 kt',4],[92,'Smoke veil','S 3 kt',3],[113,'Clear','S 3 kt',3]],
  channels:[
    ['Altitude','ft',1600,2300,'Height above the bay. The crew planned a slow descent after the last firework.'],
    ['Bank angle','°',-12,12,'Tilt of the wings relative to level. A tiny change on this magnified trace can look dramatic. Read the number.'],
    ['Pod roll','°',-6,124,'Rotation of the camera inside its mount. This sensor travels with the pod, even when a different camera is on air.']
  ],
  data:[
    [0,1820,0,0],[10,1890,-2,0],[22,1950,1,0],[32,1980,2,0],[42,2000,0,0],[48,2003,3,0],
    [52,1998,1,0],[58,2001,-1,0],[62,2000,0,0],[64,2000,0,0],[66,2001,1,5],[69,2003,2,19],
    [72,2003,1,40],[75,2000,0,66],[77,2000,-1,83],[79,1999,-1,98],[82,2000,0,112],
    [83,2000,0,112],[90,2002,2,112],[97,2001,1,112],[101,2000,0,112],[108,1998,-2,112],
    [117,1980,-1,112],[124,1940,0,112],[137,1870,1,112],[150,1780,0,112]
  ],
  radio:[
    [0,'Director','Moonwake, give us the pier. All those little coats in a row.'],
    [10,'Camera operator','The fan’s taped to the spare lens hood. Can you see the writing?'],
    [18,'Director','Only on the wide shot. Hold the close one for the copper rain.'],
    [22,'System','[ Two white cue flashes · two soft bells ]'],
    [33,'Captain','We’ll keep the wheel just off the left wing.'],
    [48,'Camera operator','There it is. Copper falling right through the spokes.'],
    [53,'Director','That one looked close. You all right up there?'],
    [58,'Captain','A little nudge, that’s all. Tea’s still in the cup.',1],
    [62,'Camera operator','Bringing the head back to its mark.',0],
    [64,'System','[ A dry snap, then a short motor whine ]',0],
    [69,'Director','Stop the turn. The pier’s sliding out of the picture.',1],
    [74,'Captain','What turn? The wheel’s still off my left wing.',1],
    [78,'Camera operator','I can hear the motor running. The white lines have come apart.',0],
    [82,'Director','That’s enough. Take the picture down.',2],
    [83,'Camera operator','Shutter closed. Keep my sound up.',2],
    [90,'Captain','I’ve got the spare lead. Here, over my shoulder.'],
    [97,'Camera operator','There goes the last one. I wanted them to see that.',2],
    [101,'Director','Wide is up. Hold it there. I can make out the names.',2],
    [112,'Captain','Same cup. Same tea. Tell the pier we’re fine.',1],
    [124,'System','[ Single white cue flash · one soft bell ]'],
    [136,'Camera operator','Counting them now. Twenty-seven wishes, all in frame.'],
    [147,'Director','Leave the tape running. Listen to the pier.']
  ],
  events:[
    [5,'log','Three time sources','A is the aircraft recorder. B is a clock stamped into the pier film. C is a viewer’s recording with a correct local clock, downstream of a broadcast buffer.'],
    [22,'system','Opening double flash','A records a pair of white lights at 00:22. The pier film marks the same pair 00:33. The viewer’s copy marks them 00:30.'],
    [48,'weather','Copper burst','Three degrees of bank and a brief puff of wind. The pod reads 0° here and remains at zero for another sixteen seconds.',1],
    [59,'statement','Pier note · B 00:59','The pier film shows the copper burst at its own 00:59. Look for its first clear view of the wing lights at B 01:15. Use the white cue flashes to place these on A.'],
    [62,'system','Return signal','The remote head accepts one command to return to its center mark. No rotation is requested. The drive motor engages.',0],
    [64,'system','Two shaft marks','The drive clicks. The motor turns toward center while the pod starts moving the other way. The two painted lines on the coupling separate.',0],
    [68,'log','Recovered collar','After landing, the drive collar comes away in two pieces. The inner shaft spins freely inside the outer ring. Both wings are unmarked.',0],
    [72,'statement','Viewer note · C 01:12','On the living room copy, the turn starts at C 01:12. The tilt grows smoothly across consecutive frames. There are no repeated frame numbers.',1],
    [82,'system','Independent angle check','Wings 0°. Pod 112° at its stop. The same tilted image exists on the camera’s own film, upstream of the broadcast buffer.',1],
    [83,'system','Shutter contact','The operator closes the picture shutter. Both radio and camera power stay on. The viewer’s screen goes black at C 01:31.',2],
    [97,'weather','Last shell','The last copper burst is visible from the aircraft and on the pier film at B 01:48. The picture shutter is still closed.',2],
    [101,'system','Source selector','The separate wide camera goes on air. The horizon returns to level. The pod still reads 112°. The viewer sees the change at C 01:49.',2],
    [124,'log','Closing single flash','A 02:04, B 02:15, C 02:12. This single white cue is visible on the wide view. The spacing between opening and closing cues is the same on all three tapes.'],
    [142,'log','Pier negatives','The developed strip shows the wing lights side by side throughout the long turn on television. The wheel stays in the same part of the window.',1]
  ],
  proof:[['Drive failure','The return command separates two marks on the drive collar.'],['Independent motion','The pod turns 112° while the wings stay near level.'],['Picture cut','The operator closes the shutter and switches to the wide camera.']],
  windows:[[62,67,0],[68,82,1],[83,111,2]],
  questions:[
    ['What started the apparent roll?',['A copper shell struck the wing','The camera drive collar slipped','The relay replayed a bad turn'],1],
    ['What actually rotated?',['The aircraft and camera together','Only the picture at the relay','The camera inside its mount'],2],
    ['Why did the picture go black?',['The operator cut to a spare camera','Smoke hid the entire bay','A power failure reset the radio'],0]
  ],
  theories:[
    ['At the burst, the wings should start a sustained roll.','The shell opens at 00:48. The 3° nudge has already settled by 01:04, just as the drive clicks. The wings never reach even 4°.',48,64],
    ['The motor should engage just before the marks separate.','At 01:02 the motor starts toward center. Two seconds later the marks split apart. The pod turns independently of both motor and wings.',62,64],
    ['If the relay invented a turn, the local camera should have a level original.','The viewer’s delayed frames are consecutive. The undelayed film aboard the aircraft already shows the 112° tilt at 01:22.',72,82]
  ],
  debrief:'The return command put a load on a split collar. Its inner shaft turned without carrying the camera. The unrestrained pod rolled to its stop. The operator shut the picture for eighteen seconds and switched to the wide camera. The audience saw all of it eight seconds late.',
  epilogue:'The final shell opened while the screen was black. When the picture came back, the last sparks were drifting down behind a paper fan with twenty-seven wishes.',
  map:{start:'Vesper',end:'Ember',hazard:'Firework barge',feature:'Ferris Pier',course:[[0,.08,.66],[32,.25,.54],[62,.43,.45],[82,.55,.42],[110,.72,.44],[150,.91,.56]],plan:[[0,.08,.66],[62,.43,.44],[82,.55,.41],[110,.72,.43],[150,.91,.56]]},
  sim:{title:'Keep the festival on air',goal:'Keep a level picture on air for the whole show. A tilt over 15° or a closed shutter costs a second of footage.',
    start:57,min:35,max:105,metric:'Lost footage',unit:'s',
    moves:['Cue the wide camera','Cancel the return','Empty the relay buffer'],
    explain:['Allow six seconds to warm up the spare.','Stop the drive before the collar separates.','Send the very next frame immediately.'],
    success:'The picture stays steady through the closing flash.',partial:'The show returns, but a late change cannot recover earlier frames.',fail:'Removing the delay delivers the same wrong picture earlier. The local camera keeps rolling.'}
});

INTERVIEWS.ember={
  witnesses:[
    {role:'Pier keeper',place:'Ferris wheel gate',time:64,quote:'My film says one minute fifteen. The two wing lamps are level with the lettering on the ticket booth. I could put a ruler through them.',
      film:{source:'B',raw:75,label:'Pier lamps',event:'Drive click'},
      challenge:'Can a level plane on the pier film coincide with the start of the tilt?',reference:'e5',verdict:'supports',
      comparison:'Subtract the pier’s eleven extra seconds. Its 01:15 is the drive click at 01:04. The first movement belongs to the camera. The wings read 0°.',
      followup:'The clock? I set it when the long hand came round. Never looked at the little one.',proof:0},
    {role:'Relay editor',place:'Pier broadcast tent',time:82,quote:'We were eight seconds behind all night. Someone must have spliced an old shot of a turn into that gap.',
      film:{source:'C',raw:90,label:'Television tilt',event:'Pod at stop'},
      challenge:'Could a splice in the relay have created the entire tilt?',reference:'e8',verdict:'contradicts',
      comparison:'The airborne copy precedes the relay. At 01:22 it already shows a 112° tilt. The delay changes when the picture arrives, never its angle.',
      followup:'I kept thinking of those eight seconds as a hole in the tape.',proof:1},
    {role:'Lantern maker',place:'Television in the workshop',time:101,quote:'I knew they’d changed lenses when the picture came back. A little patch of folded paper was poking in at the edge.',
      film:{source:'C',raw:109,label:'Picture returns',event:'Wide selected'},
      challenge:'Was a second camera on air when the picture returned?',reference:'e11',verdict:'supports',
      comparison:'The wide lens comes online at 01:41. The crew had taped the fan to its hood. The original pod stays at its stop.',
      followup:'I was reading the wishes upside down until I realized I could just turn the fan in my hand.',proof:2}
  ],
  artifact:'The wish fan',dispatch:'A strip of three frames tucked into the folds shows the pier before the roll, at the stop and through the wide lens. Someone has drawn a level line across all three.'
};

FINDINGS.ember=[
  [
    {key:'e2',reason:'The copper burst comes at 00:48. Bank peaks at 3° then settles. The pod waits another 16 seconds to move. The inspection also found both wings unmarked.'},
    {key:'e5',reason:'The motor engages at 01:02. At 01:04 the two painted shaft marks diverge. A split collar lets the motor turn without carrying the pod.'},
    {key:'e8',reason:'The undelayed film shows the same 112° turn at 01:22. The viewer sees it at 01:30. A fixed eight-second delay cannot introduce a turn upstream.'}
  ],[
    {key:'e8',reason:'At 01:22 the aircraft is at 0° while the pod is at 112° relative to it. A rigid camera on a rolling aircraft would keep the same angle to the wings.'},
    {key:'e7',reason:'The viewer has consecutive frame numbers. The onboard pod sensor measures the same motion independently of both the relay and television.'},
    {key:'e8',reason:'The wings remain within 3° of level. The camera moves through 112° inside its mount and remains at that stop after the picture returns.'}
  ],[
    {key:'e11',reason:'The operator closes the shutter at 01:23. The independent wide camera takes over at 01:41. The 18-second gap is identical on the delayed viewer tape.'},
    {key:'e10',reason:'The cockpit and pier both see the final burst at 01:37 on the master tape. The blank picture begins nine seconds before the smoke veil arrives.'},
    {key:'e9',reason:'The shutter contact closes at 01:23. Radio and camera power stay on. The operator speaks over the blank picture at 01:37.'}
  ]
];

EXHIBITS.ember={
  key:'e6',title:'Head drive · recovered collar',file:'Moonwake 51 · Bench examination',
  caption:'A hairline split crosses the ring between the two painted alignment marks on the drive coupling.',
  point:[385,175],question:'If the split opened when the motor engaged, what could happen?',
  options:['The two marks could move apart','The aircraft would bank with the shaft','The relay clock would stop'],right:0,
  notes:['A slipping ring breaks the mechanical link. Compare the shaft marks at the return command and two seconds later.','This ring transmits motion only inside the camera mount. The aircraft has a separate bank sensor.','The relay records a separate timecode. A split in the mount cannot change its clock.'],link:'e5'
};

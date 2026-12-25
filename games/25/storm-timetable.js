// Perfect runs below use seconds from the bell, shown as entry → arrival.
window.Breakwater.shifts.push(
  {
    title:'White Water', subtitle:'Stone for the sea wall',
    briefing:'Get the first load of stone to Beacon before a breaker swamps both crossovers. The crew from Haven needs the first crossing after the water drains.',
    tip:'Hold F07 for R08 and L09. Release it once both straight trains are in the yard.',
    plans:[
      'Hold F07 and F12. Set B and C to cross. Release F07 as R08 and L09 enter. After F07 enters, straighten B and cross D. Pair E10 with M11. Release F12 as R13 enters, then run L14 straight.',
      'Hold both goods trains. Cross B and release F07 as R08 and L09 enter. Reset B after F07 for E10 alongside M11. Cross D for R13 and C for F12. Release F12 when L14 enters the reopened upper line.'
    ],
    start:'21:30', theme:'night', target:7,
    closures:[
      {line:'X',start:24,end:48,reason:'Breaker over the points'},
      {line:'AC',start:53,end:65,reason:'Shingle on the rails'}
    ],
    // R08 9→25, L09 10→26, F07 20→38, E10 32→48, M11 33→49, R13 48→66.
    // F12 60→78, L14 72→88. Or L14 65→81, F12 75→93.
    trains:[
      {id:'F07',kind:'freight',from:'B',to:'C',at:0,due:42},
      {id:'R08',kind:'rescue', from:'A',to:'C',at:3,due:29},
      {id:'L09',kind:'local',  from:'D',to:'B',at:4,due:32},
      {id:'E10',kind:'express',from:'B',to:'D',at:26,due:53},
      {id:'M11',kind:'mail',   from:'A',to:'C',at:27,due:54},
      {id:'F12',kind:'freight',from:'C',to:'B',at:31,due:96},
      {id:'R13',kind:'rescue', from:'D',to:'A',at:38,due:70},
      {id:'L14',kind:'local',  from:'A',to:'C',at:51,due:91}
    ]
  },
  {
    title:'Lee Shore', subtitle:'A trawler aground',
    briefing:'A trawler has struck the rocks off Beacon. The first crews take opposite crossovers. Only one goods train can squeeze through before the relief crew leaves for Haven.',
    tip:'The upper signal stops L15 for you. Hold M16 yourself and set B for Beacon.',
    plans:[
      'Hold M16 and F18. Cross B and C. Reset B and release M16 as R17 enters. After L15 enters, cross A for R19, then reset it. As L20 and E21 enter, cross D and release F18. M23 and R24 pass while F22 waits for A–D to reopen.',
      'Hold M16 and F18. Cross B and C. Release M16 and reset B as R17 enters. After L15 enters, cross A for R19, then reset it. Cross D as L20 and E21 enter so F22 beats the closure. Release F18 as M23 and R24 enter.'
    ],
    start:'22:45', theme:'night', target:9,
    closures:[
      {line:'AC',start:4,end:26,reason:'Rockfall below Clifftop'},
      {line:'BC',start:30,end:46,reason:'Driftwood in the points'},
      {line:'AD',start:64,end:82,reason:'Washout inspection'}
    ],
    // R17 10→28, M16 22→38, L15 26→42, R19 36→54, L20 + E21 48→64.
    // F18 58→76, M23 + R24 70→86, F22 82→100. Or F22 58→76, same pair, F18 80→98.
    trains:[
      {id:'L15',kind:'local',  from:'A',to:'C',at:0,due:45},
      {id:'M16',kind:'mail',   from:'D',to:'B',at:1,due:42},
      {id:'R17',kind:'rescue', from:'B',to:'C',at:4,due:31},
      {id:'F18',kind:'freight',from:'C',to:'B',at:24,due:101},
      {id:'R19',kind:'rescue', from:'A',to:'D',at:25,due:58},
      {id:'L20',kind:'local',  from:'D',to:'B',at:35,due:68},
      {id:'E21',kind:'express',from:'A',to:'C',at:40,due:68},
      {id:'F22',kind:'freight',from:'D',to:'A',at:51,due:104},
      {id:'M23',kind:'mail',   from:'A',to:'C',at:57,due:90},
      {id:'R24',kind:'rescue', from:'B',to:'D',at:61,due:89}
    ]
  },
  {
    title:'Lights Out', subtitle:'Midnight at Beacon',
    briefing:'The lighthouse goes dark at midnight. The backup floodlights still work. Get crews to Beacon and Haven before both crossovers close. Send the keepers home on R36 before the next wave hits the causeway.',
    tip:'Hold L29 for R30. At midnight, keep F32 and E35 on hold so R36 gets the first clear crossing.',
    plans:[
      'Cross C and D for F25 and M26. The closure lets R27 and E28 run straight between them. After R27 enters, cross A. Hold L29 for R30. Once R30 enters, release L29 and set all points straight. Hold F32 and E35. After L34 enters, cross B, C and D. Release both holds as R36 enters.',
      'Cross C and D but hold F25 until R27 and E28 enter together behind M26. Cross A after R27. Hold L29 until R30 enters, then reset all four switches and release L29. Hold F32 and E35 for R36. Cross C after S31 enters, B after E28 and D after L34. Release E35 and F32 as R36 enters.'
    ],
    start:'23:59', theme:'night', target:11,
    closures:[
      {line:'AD',start:12,end:25,reason:'Fallen signal wire'},
      {line:'AC',start:34,end:55,reason:'Debris in the cutting'},
      {line:'X',start:60,end:80,reason:'Signal power failure',blackout:true},
      {line:'BC',start:86,end:108,reason:'Wave over the causeway'}
    ],
    // F25 6→24, R27 + E28 18→34, M26 28→46, R30 40→58, L29 52→68.
    // Or M26 7→25, R27 + E28 19→35, F25 29→47, R30 41→59, L29 53→69.
    // Both: S31 55→71, M33 + L34 65→81, R36 82→100, E35 94→112, F32 108→126.
    trains:[
      {id:'F25',kind:'freight',from:'C',to:'B',at:0,due:50},
      {id:'M26',kind:'mail',   from:'D',to:'A',at:1,due:49},
      {id:'R27',kind:'rescue', from:'A',to:'C',at:8,due:38},
      {id:'E28',kind:'express',from:'B',to:'D',at:10,due:39},
      {id:'L29',kind:'local',  from:'D',to:'B',at:25,due:72},
      {id:'R30',kind:'rescue', from:'A',to:'D',at:31,due:60},
      {id:'S31',kind:'steam',  from:'C',to:'A',at:33,due:74},
      {id:'F32',kind:'freight',from:'B',to:'C',at:52,due:129},
      {id:'M33',kind:'mail',   from:'A',to:'C',at:54,due:84},
      {id:'L34',kind:'local',  from:'D',to:'B',at:59,due:84},
      {id:'E35',kind:'express',from:'D',to:'A',at:74,due:115},
      {id:'R36',kind:'rescue', from:'C',to:'B',at:76,due:103}
    ]
  }
);

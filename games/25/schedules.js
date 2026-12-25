window.YARD_SHIFTS = [
  {
    title: 'First Whistle',
    subtitle: 'Down to the pier',
    briefing: 'Seaford wants two locals and a van of ice. Pinewood has a straight run. Millbrook needs the crossover.',
    tip: 'Only the departure switch matters. Set it before the train reaches the points.',
    plans: [
      'Set B to cross for L02 and leave it there for F04. Both upper trains run straight.',
      'Hold B until L03 enters from Seaford. Release L02 on cross and keep B set for F04.'
    ],
    start: '07:00',
    theme: 'morning',
    target: 3,
    trains: [
      { id: 'L01', kind: 'local',   from: 'A', to: 'C', at:  0, due: 34 },
      { id: 'L02', kind: 'local',   from: 'B', to: 'C', at: 12, due: 62 },
      { id: 'L03', kind: 'local',   from: 'C', to: 'A', at: 20, due: 57 },
      { id: 'F04', kind: 'freight', from: 'B', to: 'C', at: 40, due: 76 }
    ]
  },
  {
    title: 'Quarry Bell',
    subtitle: 'Two tracks at once',
    briefing: 'The day gang rides L06 to Quarry. Give the two opening locals a clear run side by side.',
    tip: 'The straight tracks can run together. A crossover needs both tracks clear.',
    plans: [
      'Run both locals straight. Once L05 enters, set D and C to cross. Let F07 lead M08.',
      'After L05 enters, set both eastern switches to cross. Hold F07 until M08 takes the junction.'
    ],
    start: '08:15',
    theme: 'morning',
    target: 4,
    trains: [
      { id: 'L05', kind: 'local',   from: 'C', to: 'A', at:  0, due: 33 },
      { id: 'L06', kind: 'local',   from: 'B', to: 'D', at:  0, due: 33 },
      { id: 'F07', kind: 'freight', from: 'D', to: 'A', at: 12, due: 60 },
      { id: 'M08', kind: 'mail',    from: 'C', to: 'B', at: 17, due: 55 },
      { id: 'E09', kind: 'express', from: 'A', to: 'C', at: 32, due: 71 }
    ]
  },
  {
    title: 'Milk and Mail',
    subtitle: 'The Pinewood connection',
    briefing: 'The milk churns can wait. The post has a connection at Pinewood. Hold F10 for M11.',
    tip: 'Release a hold as soon as the priority train enters. Busy track keeps the next train waiting.',
    plans: [
      'Run M11 and L12 together, then cross F10. Give F13 the next crossing, followed by L14.',
      'Hold F10 for both straights. Later, hold F13 at D until L14 crosses. Leave B straight for M15.'
    ],
    start: '10:30',
    theme: 'day',
    target: 5,
    trains: [
      { id: 'F10', kind: 'freight', from: 'A', to: 'D', at:  0, due: 49 },
      { id: 'M11', kind: 'mail',    from: 'C', to: 'A', at:  4, due: 31 },
      { id: 'L12', kind: 'local',   from: 'B', to: 'D', at:  5, due: 36 },
      { id: 'F13', kind: 'freight', from: 'D', to: 'A', at: 30, due: 76 },
      { id: 'L14', kind: 'local',   from: 'C', to: 'B', at: 34, due: 72 },
      { id: 'M15', kind: 'mail',    from: 'B', to: 'D', at: 54, due: 85 }
    ]
  },
  {
    title: 'Market Day',
    subtitle: 'The noon rush',
    briefing: 'Every seat on E18 is sold. Keep both straight tracks clear for its dash to Seaford.',
    tip: 'Hold A and D at the opening bell. Release both once E18 takes the crossover.',
    plans: [
      'Lead with E18, then pair L16 and F17. Cross L19 before the next pair. Finish with M22.',
      'After E18 and the first pair, hold L19. Run F20 and L21 together, then cross L19 and M22 in turn.'
    ],
    start: '12:00',
    theme: 'day',
    target: 6,
    trains: [
      { id: 'L16', kind: 'local',   from: 'A', to: 'C', at:  0, due: 45 },
      { id: 'F17', kind: 'freight', from: 'D', to: 'B', at:  2, due: 47 },
      { id: 'E18', kind: 'express', from: 'B', to: 'C', at:  5, due: 35 },
      { id: 'L19', kind: 'local',   from: 'A', to: 'D', at: 27, due: 73 },
      { id: 'F20', kind: 'freight', from: 'B', to: 'D', at: 33, due: 68 },
      { id: 'L21', kind: 'local',   from: 'C', to: 'A', at: 34, due: 66 },
      { id: 'M22', kind: 'mail',    from: 'D', to: 'A', at: 52, due: 87 }
    ]
  },
  {
    title: 'Steam Rally',
    subtitle: 'Brass and bunting',
    briefing: 'The excursion engines are out in their Sunday polish. Slip E25 through behind the first one.',
    tip: 'Hold F24 until E25 takes the straight. Switch D back to straight after S23 for L26.',
    plans: [
      'After S23, run E25 with L26. Cross F24, M27 and S28 in order. Finish on both straights.',
      'Hold F24 for E25 and L26. Later, hold M27 at A to let S28 cross first. Reset A for L30.'
    ],
    start: '15:20',
    theme: 'day',
    target: 7,
    trains: [
      { id: 'S23', kind: 'steam',   from: 'D', to: 'A', at:  0, due: 32 },
      { id: 'F24', kind: 'freight', from: 'B', to: 'C', at:  5, due: 57 },
      { id: 'E25', kind: 'express', from: 'C', to: 'A', at:  9, due: 39 },
      { id: 'L26', kind: 'local',   from: 'D', to: 'B', at: 17, due: 43 },
      { id: 'M27', kind: 'mail',    from: 'A', to: 'D', at: 40, due: 87 },
      { id: 'S28', kind: 'steam',   from: 'C', to: 'B', at: 45, due: 81 },
      { id: 'E29', kind: 'express', from: 'D', to: 'B', at: 60, due: 97 },
      { id: 'L30', kind: 'local',   from: 'A', to: 'C', at: 67, due: 98 }
    ]
  },
  {
    title: 'Shift Change',
    subtitle: 'Hot pies for Quarry',
    briefing: 'The night gang has ordered supper by express. Save E38 a gap between the two late crossings.',
    tip: 'Hold E33 at C for M34. Once the mail enters, E33 can share the yard with L35.',
    plans: [
      'Give M34 priority over E33. Cross S36 first, hold L37 for E38, then send L39 straight.',
      'Let M34 beat E33. Hold S36 at A while L37 crosses and E38 enters. Release S36, then reset A.'
    ],
    start: '18:10',
    theme: 'dusk',
    target: 8,
    trains: [
      { id: 'L31', kind: 'local',   from: 'A', to: 'C', at:  0, due: 31 },
      { id: 'F32', kind: 'freight', from: 'D', to: 'B', at:  1, due: 33 },
      { id: 'E33', kind: 'express', from: 'C', to: 'A', at:  4, due: 50 },
      { id: 'M34', kind: 'mail',    from: 'B', to: 'C', at:  9, due: 40 },
      { id: 'L35', kind: 'local',   from: 'D', to: 'B', at: 24, due: 51 },
      { id: 'S36', kind: 'steam',   from: 'A', to: 'D', at: 33, due: 90 },
      { id: 'L37', kind: 'local',   from: 'C', to: 'B', at: 38, due: 90 },
      { id: 'E38', kind: 'express', from: 'B', to: 'D', at: 49, due: 77 },
      { id: 'L39', kind: 'local',   from: 'A', to: 'C', at: 75, due: 105 }
    ]
  },
  {
    title: 'Curtain Call',
    subtitle: 'The pier theatre empties',
    briefing: 'Four straight runs and a platform full of playgoers. Give E42 the upper track before F40.',
    tip: 'Run the two locals between crossings. Hold F48 at B until M49 enters.',
    plans: [
      'Hold F40 for E42. Cross M44, pair L46 with L47, then cross F45. Hold F48 for M49.',
      'Let E42 beat F40. Hold M44 while F45 crosses and both locals enter. Give M49 priority over F48.'
    ],
    start: '21:45',
    theme: 'night',
    target: 10,
    trains: [
      { id: 'F40', kind: 'freight', from: 'A', to: 'C', at:  0, due: 41 },
      { id: 'F41', kind: 'freight', from: 'B', to: 'D', at:  1, due: 42 },
      { id: 'E42', kind: 'express', from: 'C', to: 'A', at:  4, due: 30 },
      { id: 'M43', kind: 'mail',    from: 'D', to: 'B', at:  5, due: 38 },
      { id: 'M44', kind: 'mail',    from: 'D', to: 'A', at: 23, due: 76 },
      { id: 'F45', kind: 'freight', from: 'C', to: 'B', at: 25, due: 77 },
      { id: 'L46', kind: 'local',   from: 'B', to: 'D', at: 32, due: 63 },
      { id: 'L47', kind: 'local',   from: 'A', to: 'C', at: 35, due: 64 },
      { id: 'F48', kind: 'freight', from: 'B', to: 'D', at: 55, due: 99 },
      { id: 'M49', kind: 'mail',    from: 'D', to: 'A', at: 58, due: 87 },
      { id: 'L50', kind: 'local',   from: 'C', to: 'A', at: 62, due: 99 }
    ]
  },
  {
    title: 'Midnight Mail',
    subtitle: 'The last packet boat',
    briefing: 'Two minutes to sailing. Hold D at the bell so L52 and E53 can lead. The last bags ride M63 to Seaford.',
    tip: 'Keep F55 at A until E58 enters. The four departures from B alternate straight, cross, straight, cross.',
    plans: [
      'After L52 and E53, cross F51 before M54. Run L56 and M57, then E58 and F55. Hold F60 for E62.',
      'Follow the opening pair with M54, then F51. Hold F55 for the next pair and E58. Pair E62 with S61, then F60 with L59.'
    ],
    start: '23:58',
    theme: 'night',
    target: 12,
    trains: [
      { id: 'F51', kind: 'freight', from: 'D', to: 'A', at:  0, due:  55 },
      { id: 'L52', kind: 'local',   from: 'A', to: 'C', at:  2, due:  30 },
      { id: 'E53', kind: 'express', from: 'B', to: 'D', at:  3, due:  31 },
      { id: 'M54', kind: 'mail',    from: 'C', to: 'B', at:  8, due:  55 },
      { id: 'F55', kind: 'freight', from: 'A', to: 'D', at: 30, due:  89 },
      { id: 'L56', kind: 'local',   from: 'D', to: 'B', at: 35, due:  65 },
      { id: 'M57', kind: 'mail',    from: 'C', to: 'A', at: 36, due:  64 },
      { id: 'E58', kind: 'express', from: 'B', to: 'C', at: 45, due:  76 },
      { id: 'L59', kind: 'local',   from: 'C', to: 'A', at: 61, due: 109 },
      { id: 'F60', kind: 'freight', from: 'D', to: 'B', at: 65, due: 109 },
      { id: 'S61', kind: 'steam',   from: 'A', to: 'C', at: 70, due: 109 },
      { id: 'E62', kind: 'express', from: 'B', to: 'D', at: 71, due:  98 },
      { id: 'M63', kind: 'mail',    from: 'B', to: 'C', at: 89, due: 119 }
    ]
  }
];

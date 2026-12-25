'use strict';

const FINDINGS = {
  echo: [
    [
      {key: 'e2', reason: 'Before the sustained turn began, the wind had dropped from 24 to 6 kt and the nose had returned to 088°.'},
      {key: 'e4', reason: 'The receiver switched to the quarry’s stronger two-bell signal. The destination name on the display stayed the same.'},
      {key: 'e5', reason: 'The heading changed from 088° to 042°. Independent ground tracking confirms the turn, ruling out a frozen reading.'}
    ],
    [
      {key: 'r7', reason: 'The first officer reported a centered needle as the aircraft turned left. By then the needle was following the quarry relay.'},
      {key: 'r11', reason: 'The crew first mentioned the mast after the turn was complete. The heading had already settled at 042°.'},
      {key: 'e6', reason: 'Well into the turn, the guide was still sending a continuous command to steer north.'}
    ],
    [
      {key: 'r14', reason: 'The gust had faded more than a minute before the captain called for the climb that cleared the ridge.'},
      {key: 'e9', reason: 'The crew disconnected the guide as the climb began. Neither beacon was steering the aircraft over the saddle.'},
      {key: 'e10', reason: 'The manual climb put the aircraft at 7,180 ft over the 7,100 ft saddle. That left just 80 ft to spare.'}
    ]
  ],
  frost: [
    [
      {key: 'e3', reason: 'The two heaters account for all 24 kW of the new load. The light rail stayed connected for another 76 seconds.'},
      {key: 'e5', reason: 'Even with the window heat off, demand stood at 53 kW. The generators could supply only 40 kW.'},
      {key: 'e3', reason: 'One sensor started both 12 kW bed heaters together. Their combined draw accounts for the entire jump from 33 to 57 kW.'}
    ],
    [
      {key: 'e4', reason: 'The generators held steady at 40 kW against 57 kW of demand. The reserve supplied the missing 17 kW.'},
      {key: 'e5', reason: 'Both generators were still delivering 20 kW each while the reserve fell, well before the squall appeared.'},
      {key: 'e9', reason: 'Unplugging the spare heater made the reserve reading climb faster. A frozen gauge couldn’t have tracked that change.'}
    ],
    [
      {key: 'e8', reason: 'Both engines kept running through the blackout. Keeper disconnected only the 18 kW light rail.'},
      {key: 'e8', reason: 'At exactly 10% reserve, Keeper disconnected the lights as the handbook predicted.'},
      {key: 'e7', reason: 'The camera caught a distant squall. No strike registered, and the lights stayed on for another 27 seconds.'}
    ]
  ],
  swell: [
    [
      {key: 'e3', reason: 'The latch contact opened during the first left roll. The bell slid left, confirming that the cracked latch had let go.'},
      {key: 'e6', reason: 'The wing controls still responded normally after the gust, even with the cradle against the right stop.'},
      {key: 'r8', reason: 'The crew could still read the wind speed as the cradle rolled across the floor. It had dropped to 3 kt.'}
    ],
    [
      {key: 'e4', reason: 'The weather log shows a single gust. Wind stayed below 9 kt for the rest of the flight, including the second roll.'},
      {key: 'e5', reason: 'The cradle was rolling right while the bank was easing. The tape records that shift in weight but no automatic turn command.'},
      {key: 'e6', reason: 'When the cradle hit the right stop at +116 cm, the bank was only 8°. Four seconds later it reached 22°.'}
    ],
    [
      {key: 'r12', reason: 'The first officer linked the recovery to each pull on the winch. The wind held steady at 3 kt.'},
      {key: 'e9', reason: 'The winch brought the cradle back to center. The chain held it there as the wings leveled and the aircraft regained height.'},
      {key: 'e8', reason: 'The controls were already responding normally. The bank eased in step with the winch drawing the bell back toward center.'}
    ]
  ]
};

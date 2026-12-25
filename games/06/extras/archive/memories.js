// Each print leads to one slip. The slip describes a rhythm or pitch on its tape.
const fieldBook = [
  {
    day: 8, weather: 'Lantern fog', place: 'East jetty',
    alt: 'In violet fog, golden lanterns with long tails float past a striped lighthouse. A small figure in a red coat watches from the jetty.',
    note: 'Each little sun rang twice. Milo tried to put one in his pocket.',
    sound: 'Two chimes', timbre: 'bell', score: [[0, 660, .96], [.56, 880, 1.15]],
    notes: [3,0,1], tapes: [1,4,0],
    hint: 'Nell calls those lanterns little suns. Count the rings in her note.',
    story: 'The fog lifted at six. All the way home, every time my brother took a step, his coat went ding, ding.'
  },
  {
    day: 17, weather: 'Glass tide', place: 'The north cut',
    alt: 'Great blue crystal spires and rafts of ice surround a little red fishing hut on a frozen lake.',
    note: 'We stamped on the blue ice three times. Something stamped back.',
    sound: 'Three knocks', timbre: 'wood', score: [[0,215,.15],[.29,186,.14],[.59,212,.18]],
    notes: [1,10,5], tapes: [5,1,7],
    hint: 'Look for blue ice. Boots make a dull sound, quite unlike metal.',
    story: 'I put the microphone down a fishing hole. Under a foot of ice there was a whole second winter, and it was very busy.'
  },
  {
    day: 23, weather: 'Ribbon wind', place: 'Cable House incline',
    alt: 'Long scarlet ribbons spiral up over a little yellow cable car high above the water.',
    note: 'Away went my red scarf. Up went the whistle, right after it.',
    sound: 'Rising whistle', timbre: 'air', score: [[0,390,1.52,1100]],
    notes: [9,6,2], tapes: [2,6,10],
    hint: 'Follow the red cloth. Listen for a single pitch sliding uphill.',
    story: 'We followed that scarf for three tram stops. A woman on the fourth floor caught it with a soup ladle.'
  },
  {
    day: 11, weather: 'Upward rain', place: 'The ferry steps',
    alt: 'Raindrops leap up from rings on the water. A bright yellow umbrella is open upside down at the end of a wooden pier.',
    note: 'We turned the brolly over. One drop on the silk, then a quick pair.',
    sound: 'Drip, then two', timbre: 'drop', score: [[0,420,.19,760],[.73,490,.19,820],[.91,415,.24,795]],
    notes: [5,3,7], tapes: [7,3,5],
    hint: 'Brolly means umbrella. A gap separates the first drop from the pair.',
    story: 'For once our heads were dry and our socks were soaked. Pip spent the ride home sitting in a teacup full of rice.'
  },
  {
    day: 30, weather: 'Bloom tide', place: 'The lily beds',
    alt: 'Giant pink water lilies spread across the canal. A bee rests on the largest flower as a tiny boat threads between the lily pads.',
    note: 'A bee slept in the pink petals. One low buzz, all afternoon.',
    sound: 'Steady buzz', timbre: 'buzz', score: [[0,143,1.87]],
    notes: [4,9,0], tapes: [8,2,4],
    hint: 'Find the flower with a sleeping visitor. Its note stays level.',
    story: 'Milo held the boat steady while I recorded a sleeping bee. He says I snore at exactly the same pitch.'
  },
  {
    day: 21, weather: 'Honeyfall', place: 'Goldfinch viaduct',
    alt: 'A great melting sun spills long trails of gold over the arches of a stone railway bridge. A red train passes above.',
    note: 'Sunlight ran like honey off the bridge. Four slow plunks below.',
    sound: 'Four drops', timbre: 'drop', score: [[0,260,.27,490],[.51,240,.3,460],[1.02,265,.27,510],[1.53,260,.34,495]],
    notes: [0,3,5], tapes: [5,10,3],
    hint: 'Look under the railway arches. The drops land at an even pace.',
    story: 'We set four jam jars under the arches. By dusk we had three inches of light and a very warm sandwich.'
  },
  {
    day: 6, weather: 'Cloud shoal', place: 'Porpoise point',
    alt: 'A huge white cloud in the shape of a whale with a forked tail swims in a turquoise sky above a sailboat.',
    note: 'When the cloud grew a tail, a deep call slid down to the water.',
    sound: 'Falling moan', timbre: 'air', score: [[0,253,1.94,74]],
    notes: [2,6,8], tapes: [2,6,8],
    hint: 'A cloud is swimming. Its voice slides continuously from high to low.',
    story: 'My field recorder ran out of tape halfway through the song. Milo sang the rest into an empty lemonade bottle.'
  },
  {
    day: 14, weather: 'Star hail', place: 'Camp at Reed Island',
    alt: 'A shower of golden stars falls over a tent on a little island of pines. One star glows in a tin cup.',
    note: 'Three silver pings in a row. Pip caught a star in a tin cup.',
    sound: 'Three pings', timbre: 'bell', score: [[0,1300,.47],[.24,1515,.4],[.48,1350,.72]],
    notes: [7,0,11], tapes: [1,0,7],
    hint: 'It’s a night for catching stars. The tin cup sounds high and bright.',
    story: 'In the morning all that was left in the cup was a round hole. We had to drink our tea very quickly.'
  },
  {
    day: 4, weather: 'Mirror wind', place: 'Little Bell village',
    alt: 'A green island village with a clock tower floats upside down above an identical village on the reservoir.',
    note: 'One village above another. Our foghorn came back much softer.',
    sound: 'Horn & echo', timbre: 'horn', score: [[0,167,.67],[1,167,.74,167,.31]],
    notes: [6,11,8], tapes: [8,9,4],
    hint: 'There are two villages. The second call is quieter than the first.',
    story: 'For a minute I could see into our own kitchen from below. I finally know where the missing teaspoons go.'
  },
  {
    day: 18, weather: 'Copper squall', place: 'Cinder Mill',
    alt: 'Red and copper leaves spiral around the sails of a hillside windmill beside a russet forest.',
    note: 'Every leaf turned to copper. The mill gave two rusty groans.',
    sound: 'Two creaks', timbre: 'wood', score: [[0,134,.61,200],[.85,155,.71,101]],
    notes: [4,9,2], tapes: [6,8,9],
    hint: 'The sails up on the hill are turning. Both groans are rough and low.',
    story: 'Milo oiled the axle on his lunch break. By tea time three neighbours had asked him to put the squeak back.'
  },
  {
    day: 27, weather: 'Thread frost', place: 'Lookout ridge',
    alt: 'A lattice of long, icy strings strung between two tall signal towers gleams above a snow-covered pine forest.',
    note: 'Milo plucked the frost like a harp. Four notes climbed the hill.',
    sound: 'Rising plucks', timbre: 'pluck', score: [[0,294,.63],[.28,370,.63],[.56,440,.65],[.84,588,.9]],
    notes: [10,1,11], tapes: [11,10,2],
    hint: 'The frost looks like strings. You want four separate notes going up.',
    story: 'My brother fixes violins for a living. He spent all morning tuning a quarter mile of frost, then the sun came out.'
  },
  {
    day: 31, weather: 'Moon orchard', place: 'Cable House garden',
    alt: 'A dark branching tree bears many small luminous crescent moons like fruit. Snow falls over the warm windows of a house.',
    note: 'Little moons grew on our tree. A music box played down the scale.',
    sound: 'Falling bells', timbre: 'bell', score: [[0,1046,.8],[.31,988,.8],[.62,880,.85],[.93,784,.88],[1.24,698,1.2]],
    notes: [7,0,11], tapes: [11,6,10],
    hint: 'The crescents are growing on branches. Follow the little bells down.',
    story: 'I asked Milo what he wanted to keep from this year. He said, “That bit where you laughed before every recording.”'
  }
];

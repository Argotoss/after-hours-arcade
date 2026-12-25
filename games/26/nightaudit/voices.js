(() => {
  'use strict';

  // Each first arrival has a different story for the lift, glasshouse and post room.
  const arrivals = [
    [
      {
        opening: 'Otis used to whistle the blackbird’s part in Borrowed June. Tonight something in my purse stood in for him.',
        question: 'How could you tell it was his part?',
        reply: 'I held my high note and it came in a beat late. Dear Otis. He never once came in on time.',
        object: 'Pastille tin',
        proof: 'The tin kept the porter’s whistle. Its three notes are sound.',
        echo: ['A blackbird whistles from an empty pastille tin upstairs.', 'A small blackbird claws at the underside of the floor. Its beak opens in silence.'],
        evidence: 'The tin is empty. Put the lid to your ear and a blackbird whistles three notes, then waits for you.',
        hint: 'What could you catch with your ear alone?'
      },
      {
        opening: 'The flood put out the footlights halfway through my encore. Otis still had a whole roomful of people to lead downstairs.',
        question: 'How did he find the first step?',
        reply: 'I took a bow. A little patch of gold slipped off my dress and went down the stairs ahead of him.',
        object: 'Loose gold sequin',
        proof: 'Your finger cast a shadow in the gold circle. The sequin held light.',
        echo: ['Gold slips under a door above the stairs. The porter shields his eyes.', 'A gold sequin sinks through the flagstones at the porter’s feet.'],
        evidence: 'Under the desk, the sequin casts a gold circle on the floor. Your finger leaves a shadow in it.',
        hint: 'What must the sequin give off for your finger to cast a shadow?'
      },
      {
        opening: 'I sang Borrowed June twice while Otis led the diners out. The second time, the last verse came clean off the page.',
        question: 'Could you still sing it?',
        reply: 'I could hum it. There was a damp square on the music where I’d laid my handkerchief.',
        object: 'Linen handkerchief',
        proof: 'The missing verse soaked into the linen as written words.',
        echo: ['Four lines of a song emerge on the back of the pay slip in a familiar blue hand.', 'A corner of wet linen catches on the porter’s shoe. Half a verse runs into the gutter.'],
        evidence: 'Four lines of blue handwriting bleed through the linen. The first ends in June, the second in moon.',
        hint: 'The tune stayed with Nell. What part of the song soaked into the linen?'
      }
    ],
    [
      {
        opening: 'I’d just waved to the printer across the courtyard when my engine started up. My plane was under twelve feet of water.',
        question: 'How close did it seem?',
        reply: 'Right against my cheek. I took my flying helmet off and the engine went with it.',
        object: 'Flying helmet',
        proof: 'The leather is still, yet the engine roars. The helmet kept the sound.',
        echo: ['Somewhere upstairs a propeller coughs twice and finds its rhythm.', 'A leather ear flap drifts past the glass doors in the floodwater.'],
        evidence: 'Inside the ear flap, an engine coughs twice and settles into a steady roar. The leather lies perfectly still.',
        hint: 'The plane is underwater. What reaches you through the ear flap?'
      },
      {
        opening: 'I put the signal lamp out as soon as the printer waved back. I’ve had to sleep with my gloves over my eyes.',
        question: 'What do you see when you take them off?',
        reply: 'Every vein in a fig leaf. I pressed one in my logbook that night, under the lamp.',
        object: 'Pressed fig leaf',
        proof: 'The outline of the leaf shines through leather. It kept the signal lamp’s light.',
        echo: ['The veins of a fig leaf shine through the silver lid.', 'A dark fig leaf sticks to the wall below the old water line.'],
        evidence: 'Slip the leaf beneath the closed ledger. A delicate green skeleton shines through the leather cover.',
        hint: 'What gets through the cover and keeps Kit awake?'
      },
      {
        opening: 'By the time I waved to the printer across the courtyard, every town on my route had disappeared.',
        question: 'What was left on your chart?',
        reply: 'The rivers. The little dots. A blank beside each one. I’d wiped the rain off with my glove.',
        object: 'Pilot’s glove',
        proof: 'The mirror reveals five place names. The glove carries written words.',
        echo: ['Five town names stamp themselves on the silver in reverse.', 'Five ink stains come off the silver and slide under the door.'],
        evidence: 'Five smudges of ink run backwards across the palm. In the desk mirror you can read the names of five towns.',
        hint: 'The dots stayed on the chart. What did Kit wipe away?'
      }
    ],
    [
      {
        opening: 'The little boy and I sat on the steps till dawn. Three times I stood up to answer a door that wasn’t there.',
        question: 'Who was at the door?',
        reply: 'I knew my husband’s knock. Two quick taps and a soft one. It followed me home on the chain round my neck.',
        object: 'Wedding band',
        proof: 'The ring kept Albert’s knock. The three taps are sound.',
        echo: ['Two quick taps and a soft one come through the banister from upstairs.', 'A wedding band rolls down the stairs and falls between the boards.'],
        evidence: 'The ring hangs clear of the counter. From inside the little gold circle come two quick taps and a soft one.',
        hint: 'Close your eyes. How can you still tell it’s his knock?'
      },
      {
        opening: 'The boy fell asleep on my lap just before sunrise. I saved him a little of the morning he missed.',
        question: 'How did you manage that?',
        reply: 'I snapped my locket shut as the sun came up between the cranes. It’s been dawn in there ever since.',
        object: 'Oval locket',
        proof: 'The shadows of the cranes come from the light inside the locket.',
        echo: ['The clasp on the little locket opens upstairs. Pink light spills down the steps.', 'The shadow of a crane stretches up the steps from somewhere underwater.'],
        evidence: 'Open it a crack. A pink stripe stretches across the desk. Two harbour cranes cast long shadows over your hands.',
        hint: 'What spills out of the locket and makes those shadows?'
      },
      {
        opening: 'My husband left me half a note on our supper bill. On the steps, the boy helped me look for the rest.',
        question: 'Where did the trail end?',
        reply: 'At a little hole in the paper. Albert always pressed so hard with his pen. I’d tucked my napkin underneath.',
        object: 'Supper napkin',
        proof: 'Steam brings back the last line of a note. The napkin carries written words.',
        echo: ['A folded napkin glides downstairs. Someone has drawn a pear under the last line.', 'A single thread of damask comes up through the floorboards. Its end drips ink.'],
        evidence: 'Steam from your cup brings up the missing line in the damask. Please keep my pear for me.',
        hint: 'What did Albert leave behind that you can read?'
      }
    ]
  ];

  const partners = [
    {
      opening: 'I counted every diner through the service door. I forgot to count the woman who got them there.',
      question: 'How did she get them moving?',
      reply: 'She sang her encore again in the dark. They followed her voice. I did the blackbird’s bit from behind the palms.',
      object: 'Porter’s pay slip',
      evidence: 'A rehearsal reminder on the back. Borrowed June. Hold the high note until the porter finds his whistle.',
      hint: 'Otis whistled for Nell Arden. Check her entry in the ledger.'
    },
    {
      opening: 'I know I’m grown. Only, when I get to those steps, I have to hold somebody’s hand.',
      question: 'Whose hand did you hold that night?',
      reply: 'The lady from my supper table. The maid led us out together. We waited till dawn for her husband to come back with her wrap.',
      object: 'Courier’s cap',
      evidence: 'A child’s drawing inside the band shows a boy and a veiled woman sitting on the steps. There’s room for one more.',
      hint: 'Iris Shaw waited with Robin. Check her entry in the ledger.'
    },
    {
      opening: 'I took my smoke break when she took hers. Across that little courtyard it was almost like sharing a cigarette.',
      question: 'What was different that night?',
      reply: 'She signalled from the winter garden. The maid had opened the service door. I raised two inky fingers so she’d know I’d seen.',
      object: 'Cigarette case',
      evidence: 'Inside the lid, a tiny aeroplane scratched in silver trails a line of smoke all the way to a printing press.',
      hint: 'Kit Marlow sent Emil the signal. Check her entry in the ledger.'
    }
  ];

  window.TideVoice = (i, room) => ({ ...(i < 3 ? arrivals[i][room] : partners[i - 3]) });
})();

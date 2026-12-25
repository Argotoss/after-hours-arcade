/* Each fragment records a handle, board, date, transcription and, for a
   competing account, the surviving detail that rules it out. */
const digCases = [
  {
    title: 'The Moon Is Busy', slug: 'moon', color: '#b3a5ff', year: '2021',
    reach: '2.4M', poster: 'phase_cancelled',
    caption: 'An all-purpose excuse for staying home. Especially popular during eclipses.',
    steps: [
      {
        clue: 'A sliver of the credit says <b>Night Bus</b>. In the uncropped drawing, two stars are caught <b>inside the phone cord</b>.',
        hint: 'Check the board name, then count the stars in the cord. Stars on the headset don’t count.',
        posts: [
          ['windowseat', 'Night Bus', '12 Jun 21', 'My moon has two stars on her headphones. That curly cord took longer than my entire degree.', 'Right board, wrong drawing. Those stars are on the headphones.'],
          ['smallhours', 'Night Bus', '08 Jun 21', 'Drew the moon from that weird voice note. Got two stars stuck in the curly wire. They live there now.'],
          ['lacewing', 'Sky Club', '02 Jun 21', 'Two stars in a telephone cord is an old constellation. My uncle saw it once from a very fast train.', 'A convincing family legend, but the surviving credit names Night Bus.']
        ]
      },
      {
        clue: 'In the drawing’s file notes, @smallhours thanks someone for <b>four seconds of audio</b>. You can hear <b>a coin fall</b> at the end.',
        hint: 'Look for a voice recording of the right length with a clink at the end.',
        posts: [
          ['tonepoem', 'Pocket Tape', '05 Jun 21', '4 sec · “The moon is busy.” That beep at the end is my microwave voting to end the call.', 'It runs four seconds, but the last sound is a beep.'],
          ['milkteeth', 'After Dark', '29 May 21', '0:14 · Our singer whispers THE MOON IS BUSY, then drops a coin into a mug. We call it space jazz.', 'The space jazz track runs fourteen seconds. The artist used four.'],
          ['tinymic', 'Pocket Tape', '24 May 21', '0:04 · Read the sign by the payphone out loud. That final clink is me losing a quarter to the grate.']
        ]
      },
      {
        clue: 'The recording was made at <b>Laundry 6</b>. In a reply, @tinymic remembers that the person who wrote the sign <b>signed with an umbrella</b>.',
        hint: 'Two notices end with a little umbrella. Which one was posted to Laundry 6?',
        posts: [
          ['sudsdesk', 'Laundry 6', '23 May 21', 'By the phone today, in case you missed it. “The Moon is busy till four. Please use Sun. I still have the striped one to do. ☂”'],
          ['lostsock', 'Laundry 6', '21 May 21', 'Pinned by the phone. “Moon out of order. Don’t hit it with the umbrella again. — Management”', 'An umbrella features in the incident, but Management signed the note.'],
          ['bigtowel', 'Laundry 9', '18 May 21', '“For questions about Moon, ring the desk. We’ve run out of smaller change. ☂” Found this by the dryers.', 'The signature fits. The recording came from a different laundry.']
        ]
      }
    ],
    truth: 'Moon was a tumble dryer.',
    detail: 'Laundry 6 named its two dryers Sun and Moon. A striped duvet had the second one booked until four. A customer read the sign into a phone, and three weeks later the entire internet had a way to turn down dinner.',
    artifact: 'One warm quarter', coda: 'Sun was free the whole time.',
    followup: 'Thank you all for the photos of the moon. If anybody has a photo of what happened to basket 3, I could actually use that.'
  },
  {
    title: 'Crab Approved', slug: 'crab', color: '#ffac92', year: '2019',
    reach: '868K', poster: 'clawful_good',
    caption: 'A seal of approval for decisions made with absolutely no authority.',
    steps: [
      {
        clue: 'Behind the crab is a <b>blue-ruled recipe card</b>. The only measurement that escaped the crop is <b>⅓ cup</b>.',
        hint: 'The blue lines have to be on the recipe card itself. Check the fraction too.',
        posts: [
          ['softboil', 'Tiny Kitchen', '04 Sep 19', 'Blue-lined index card, red crab stamp, ½ cup of sugar. A perfectly normal way to write down a pickle recipe.', 'The recipe in the crop calls for a third of a cup.'],
          ['tidetable', 'Shore Watch', '01 Sep 19', 'This crab signed my tide chart! Each blue line marks ⅓ cup of rain in the gauge. Yes, I know it leaks.', 'A tide chart has blue lines too. The scrap in the crop is a recipe.'],
          ['parsleyplease', 'Tiny Kitchen', '28 Aug 19', '⅓ cup of oil on a blue-ruled card. Borrowed a crab from the aquarium crowd to certify my aunt’s pesto.']
        ]
      },
      {
        clue: 'The pesto post links to the <b>Tank Club</b> forum. Under the red ink you can just make out the original typo, <b>APROVED</b>.',
        hint: 'The original stamp lost a P. The club name is part of the evidence.',
        posts: [
          ['brinefan', 'Tank Club', '26 Aug 19', 'Cut this crab out of a school form. Added a red circle. APROVED. My shrimp have accepted its jurisdiction.'],
          ['pebblefish', 'Tank Club', '25 Aug 19', 'APPROVED. Made my own very official crab stamp so the water test results feel less personal.', 'Both Ps survived on this stamp.'],
          ['clamjam', 'Shell Swap', '24 Aug 19', 'APROVED by the Council of Sand. We meet under the small pier until the big pier apologizes.', 'Same missing letter, different forum. The link still points to Tank Club.']
        ]
      },
      {
        clue: 'The school scan has a dog-eared <b>blue form numbered 18</b>. The little crab is in the margin by the <b>indoor use</b> box.',
        hint: 'Match all three details, including which box was checked.',
        posts: [
          ['propdrawer', 'Stage Crew', '22 Aug 19', 'Blue sheet 18. Outdoor use only. Drew the crab by the tick so nobody tries bringing her in the hall again.', 'This version of form 18 was for outdoor use.'],
          ['keysplease', 'Stage Crew', '20 Aug 19', 'Blue slip 18 · Indoor use ✓ · Crab aproved. Little sketch in the margin shows which end goes through first.'],
          ['paintpot', 'School Office', '18 Aug 19', 'Blue slip 81, indoor use. That tiny crab is my unofficial signature. In ink I’m technically a crustacean.', 'The digits are reversed. The crop reads 18.']
        ]
      }
    ],
    truth: 'A prop fit through a door.',
    detail: 'The school play needed a papier-mâché crab. A caretaker measured the gym doors and drew how to turn the shell sideways. The drawing made it onto a jar of pesto before anyone bothered to fix the spelling.',
    artifact: 'A tiny tape measure', coda: 'The lobster had to use the loading dock.',
    followup: 'The crab went through sideways. The child inside it did not know we were turning. We have since agreed on a signal.'
  },
  {
    title: 'The Last Bus Is a Fish', slug: 'fish', color: '#79dce3', year: '2023',
    reach: '1.1M', poster: 'late_again',
    caption: 'Posted when an evening out has developed a transportation problem.',
    steps: [
      {
        clue: 'A reflection in the fish’s eye shows a <b>backward 7</b>. The illustrator left a tiny <b>green boot</b> for a signature.',
        hint: 'It’s a mirrored route number and an artist’s mark, not anything the fish is wearing.',
        posts: [
          ['mudlark', 'Drawbridge', '19 Apr 23', 'I sign everything with a green boot. Forgot to flip the 7 back after tracing that bus in a shop window.'],
          ['dockstar', 'Night Ferry', '17 Apr 23', 'My fish wears two green boots, one for each important fin. The backward 7 is a scar from his racing days.', 'The boots here are clothes. The mark on the viral copy is a signature.'],
          ['route_zero', 'Drawbridge', '14 Apr 23', 'Little green boot in the corner means it’s mine. Painted the route 7 the right way round for once!', 'This artist took the trouble to turn the 7 around.']
        ]
      },
      {
        clue: 'The shop window was posted to <b>Glass Atlas</b>. One blue sticker had peeled loose, leaving <b>only the tail</b> stuck to the glass.',
        hint: 'What stayed on the window after the sticker peeled off?',
        posts: [
          ['frontage', 'Glass Atlas', '09 Apr 23', 'Blue fish on the night route display. Its tail fell off, so it’s going to have to steer with confidence.', 'The tail came off here. In the traced window it stayed behind.'],
          ['barepane', 'Glass Atlas', '06 Apr 23', 'All that’s left of the blue fish sticker is a tail. Compare the old map in the book club newsletter.'],
          ['fishlens', 'Sticker Exchange', '02 Apr 23', 'A lonely blue tail in a bus window. I am starting a support group for the rest of the fish.', 'The torn sticker matches, but the window photo was filed in Glass Atlas.']
        ]
      },
      {
        clue: 'The newsletter printed <b>two Friday stops</b> in a box shaped like a bookmark. A handwritten correction changes <b>six to seven</b>.',
        hint: 'Count the stops. Then check which number was crossed out.',
        posts: [
          ['shelfhelp', 'Book Club', '29 Mar 23', 'Friday bookmark · Pool, Pier, Promenade. Cross out 6 and write 7. We have overestimated the speed of books.', 'Three stops. The printed box only has room for two.'],
          ['fourthfloor', 'Book Club', '24 Mar 23', 'Pier and Pool this Friday! Change 7 to 6 on your bookmark. Bring a pencil for future developments.', 'This changes seven to six. The correction ran the other way.'],
          ['littlebranch', 'Book Club', '22 Mar 23', 'Friday bookmark · Pool, then Pier. Make that a 7 over the 6. The last bus is a fish. Sorry about the key.']
        ]
      }
    ],
    truth: 'They ran out of bus stickers.',
    detail: 'The mobile library marked its stops on a children’s map. On Friday the sticker sheet ran out one stop short. A blue trout filled in for the bookmobile, and the explanation got separated from the map.',
    artifact: 'A spare trout', coda: 'The next sheet contained only tractors.',
    followup: 'The children at the Pier have asked to keep the fish. I put it to a vote and lost eighteen to one. I was the one.'
  },
  {
    title: 'Do Not Wake the Bread', slug: 'bread', color: '#ffcd72', year: '2020',
    reach: '3.7M', poster: 'quiet_crust',
    caption: 'The universal reply to an early meeting request. Best sent from bed.',
    steps: [
      {
        clue: 'The first sleeping loaf has <b>three cuts</b> in its crust. The blanket pattern is copied from a <b>purple shop awning</b>.',
        hint: 'Look for three scores on the loaf and a blanket based on an awning.',
        posts: [
          ['rye_smile', 'Dough Show', '16 Nov 20', 'Three little slashes for a serious loaf. Blanket based on my purple pajamas. The pajamas were based on regret.', 'Three cuts, but the blanket came from pajamas.'],
          ['mothmilk', 'Pillow Fort', '15 Nov 20', 'Scored the crust three times. Turned the purple awning from that bakery photo into a very small duvet.'],
          ['rumply', 'Pillow Fort', '12 Nov 20', 'A blanket striped like a purple shop awning. Two cuts on top. My bread has expressed a need for boundaries.', 'There should be three cuts across the crust.']
        ]
      },
      {
        clue: 'The photo has a <b>clock stuck at 8:05</b>. A folded warning is taped <b>inside</b> the shop window, facing the staff.',
        hint: 'If a passerby can read the warning normally, it faces the wrong way.',
        posts: [
          ['cameraroll', 'Shop Watch', '10 Nov 20', 'Clock says 8:05 every day. The folded paper reads backwards from the street. I flipped the photo to snoop.'],
          ['crumby', 'Shop Watch', '07 Nov 20', '8:05 again. A folded warning on the outside of the window, addressed to hungry pigeons with excellent literacy.', 'This warning is on the outside of the glass.'],
          ['firstlight', 'Up Early', '04 Nov 20', 'Sign faces the staff, clock stuck at five to eight. Someone has folded the note into an excellent little tent.', 'Five to eight is 7:55. The photo shows five past.']
        ]
      },
      {
        clue: 'The warning is a torn-off <b>carbon copy</b> from a shift book. Below the fold there’s a smear of <b>red jam</b> and a circled <b>2</b>.',
        hint: 'The red mark needs to be the stain, not the ink. Check the circled numeral.',
        posts: [
          ['stickyfingers', 'Back Counter', '01 Nov 20', 'Carbon copy ②. That red blot is stamp ink. We switched from jam after the incident with the bees.', 'The stain here is ink. The folded copy carries jam.'],
          ['biga', 'Back Counter', '29 Oct 20', 'Red jam on carbon sheet ③. “Never wake it during the lunch rush.” My coworkers are very mysterious.', 'Sheet three has a similar warning. The photo shows a circled two.'],
          ['bunsen', 'Back Counter', '27 Oct 20', 'Carbon sheet ②, now with raspberry fingerprints. Copied the exact wording from the repair log, capitals and all.']
        ]
      },
      {
        clue: 'The repair log records a <b>double chime</b>. Whoever wrote the warning drew a box around <b>one word in capitals</b>.',
        hint: 'Listen for two sounds in the transcription. Only one word gets the box.',
        posts: [
          ['rollcall', 'Repair Log', '25 Oct 20', 'Ding, ding. [DO NOT WAKE THE BREAD]. Someone please bring the short cable and a very long lunch.', 'The box surrounds the entire warning.'],
          ['paperjam', 'Repair Log', '24 Oct 20', 'Ding, ding. Do not wake the [BREAD]. It’s still doing Wednesday. Leave the cable out until I get there.'],
          ['bageltech', 'Repair Log', '22 Oct 20', 'Ding. Do not wake the [BREAD]. Single alert means it has finally stopped trying. We should all be so lucky.', 'This entry records a single chime.']
        ]
      }
    ],
    truth: 'BREAD was a receipt printer.',
    detail: 'The bakery named its printers BREAD and CAKE. BREAD kept a queue of 412 old receipts. Each time somebody nudged the power button, Wednesday started coming out again.',
    artifact: 'Receipt 413', coda: 'CAKE was out of paper.',
    followup: 'All fixed. I asked what they’d done with Wednesday. They showed me a very long paper chain and asked if I was free to help hang it.'
  },
  {
    title: 'The Council Has Decided', slug: 'council', color: '#afe492', year: '2022',
    reach: '5.2M', poster: 'quorumofthree',
    caption: 'A verdict delivered by three pigeons. Appeals must be submitted in crumbs.',
    steps: [
      {
        clue: 'The famous trio came from a <b>panorama</b>. There’s a stitching error in the middle bird’s <b>left foot</b>.',
        hint: 'The camera joined multiple frames together. Look for an extra part on the correct side.',
        posts: [
          ['wideangle', 'Square Cam', '07 Jul 22', 'Panned too slowly. The pigeon in the middle gets a second left foot. The council has decided to keep both.'],
          ['crumbcop', 'Bird Court', '03 Jul 22', 'The second left foot on my judge is intentional. Carved this whole scene out of one potato for a print.', 'The extra foot matches. A potato print has no panorama seam.'],
          ['pavement', 'Square Cam', '28 Jun 22', 'Panorama of the council in session! The middle pigeon has a duplicate right foot. Double parking is legal now.', 'The seam in the viral copy is on the bird’s left.']
        ]
      },
      {
        clue: 'The photographer borrowed the caption from a <b>seven-word</b> message. Its final punctuation was <b>two question marks</b>.',
        hint: 'Count the words, including “the”. The original reads like a question asked twice.',
        posts: [
          ['cornfed', 'Block Talk', '24 Jun 22', 'The council has decided on the bin!!', 'Seven words, but the punctuation is much more confident.'],
          ['northdoor', 'Block Talk', '20 Jun 22', 'The council has finally decided on the bin??', '“Finally” makes this the eight-word version.'],
          ['magnolia', 'Block Talk', '16 Jun 22', 'The council has decided on the bin??']
        ]
      },
      {
        clue: 'That question quoted a <b>violet photocopy</b> from the residents’ lift. It still has <b>two different meeting dates</b> printed on it.',
        hint: 'A crossed-out date still counts. Both dates need to be on the sheet.',
        posts: [
          ['flatbread', 'Lift Notes', '12 Jun 22', 'Purple copy from the lift. The date says 8 June. Someone added “at last” in a hand I recognize as my own.', 'Only one date survives here.'],
          ['landingfour', 'Lift Notes', '10 Jun 22', 'Violet sheet in the lift. June 6 crossed out, June 8 below. Copied from the minutes. The bin gets a whole paragraph.'],
          ['doorstop', 'Lift Notes', '09 Jun 22', 'Our copier only does green. Lift notice has June 6 AND June 8 so I attended twice out of spite.', 'Both dates match, but this was printed in green.']
        ]
      },
      {
        clue: 'The minutes show a <b>unanimous</b> vote. Someone changed the unit from <b>metres to centimetres</b> without changing the number.',
        hint: 'Find a vote with nobody against or abstaining and the same number on both sides of the correction.',
        posts: [
          ['minutehand', 'Hall Records', '08 Jun 22', 'Carried 3–0. The council has decided to move it 40 m to the left. Correction in pen, please read 40 cm.'],
          ['chairperson', 'Hall Records', '06 Jun 22', 'Carried 2–1. Correct “40 m” to “40 cm”. Nobody wants to lose the bin to the neighboring district.', 'One member voted against it. The recorded decision was unanimous.'],
          ['tea_break', 'Hall Records', '03 Jun 22', 'Carried 3–0. Corrected 0.4 m to 40 cm. We regret that this took the entire evening.', 'A very sensible conversion, but the handwritten edit left the number alone.']
        ]
      }
    ],
    truth: 'A bin moved 40 centimetres.',
    detail: 'The hall door kept bumping into a recycling bin. Three residents voted to slide it left. A neighbor quoted the notice under a photograph of pigeons, and a tiny maintenance decision acquired a supreme court.',
    artifact: 'The deciding crumb', coda: 'The door opens all the way now.',
    followup: 'We have received eleven applications from people wishing to serve on the council. We have never had enough people to use the big table before.'
  }
];

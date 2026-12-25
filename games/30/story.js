(function () {
  'use strict';

  const members = [
    {
      id: 'vox', name: 'Mara Lin', role: 'Vocals',
      bio: 'Mara learned to sing over the hammer in her dad’s shoe repair shop. Three quick taps still count her in.',
      goal: 'Get the sound of the shop on tape before the lease runs out.'
    },
    {
      id: 'guitar', name: 'Kit Vega', role: 'Guitar',
      bio: 'Kit built his first fuzz box in a mint tin. His old band, Soft Focus, still play half his riffs.',
      goal: 'Write a hook even Soft Focus will admit is his.'
    },
    {
      id: 'bass', name: 'Ida Bell', role: 'Bass',
      bio: 'Ida can tune a bass in a moving van. Her kid brother has heard most of her sets through a locked door.',
      goal: 'Give the kids in town a regular all-ages gig.'
    },
    {
      id: 'drums', name: 'Sol Cruz', role: 'Drums',
      bio: 'Sol plays drums at night and bakes bread at dawn. The night crew at the bakery know all her songs.',
      goal: 'Step out from behind the kit and sing one of her own.'
    }
  ];

  const scenes = [
    {
      id: 'basement', name: 'The Cellars',
      description: 'Hand-cut flyers, borrowed amps and a crowd close enough to turn your lyric sheets.'
    },
    {
      id: 'coast', name: 'Breakwater',
      description: 'Ferry horns, live radio and a crowd that sings harmony if you leave a little room.'
    },
    {
      id: 'downtown', name: 'Glass Mile',
      description: 'Late clubs and sharp critics. A good hook travels the length of the tram line by morning.'
    }
  ];

  const rivals = [
    {
      name: 'Bent Pins', scene: 'basement',
      bio: 'A punk trio with the keys to a print shop. They can paper the town in an hour and fill a cellar in half that.'
    },
    {
      name: 'Tide Tables', scene: 'coast',
      bio: 'Three voices around one ribbon mic. They run the dawn show on First Ferry FM and guard the best hour for themselves.'
    },
    {
      name: 'Soft Focus', scene: 'downtown',
      bio: 'Kit’s old band turn two guitars into a dance floor. Ask who wrote the big riff and pull up a chair.'
    }
  ];

  const events = [
    [
      {
        id: 'shop', member: 'vox', title: 'Three taps',
        body: 'Mara’s dad hands back the shop keys on Friday. On her phone, three taps of his hammer lead straight into a verse. There’s one night left to get it right.',
        choices: [
          {
            label: 'Rent a tape deck',
            detail: 'Record just the two of them in the empty shop.',
            result: 'On playback you can hear her dad whisper “good take” before Mara even starts.',
            effects: { cash: -35, vox: 15, bond: 5 }
          },
          {
            label: 'Open the shutters',
            detail: 'Play a free farewell gig on the doorstep.',
            result: 'The grocer comes over with two spoons. By closing time the whole block knows the three taps.',
            effects: { energy: -10, fans: 15, scene: 10, vox: 5 }
          },
          {
            label: 'Keep the phone take',
            detail: 'Give them the night off together. The bus outside can stay on the tape.',
            result: 'Over chips, her dad renames the file “First Try, Best Try”. Mara backs it up twice.',
            effects: { energy: 10, vox: 5 }
          }
        ]
      }
    ],
    [
      {
        id: 'hook', member: 'guitar', title: 'Four notes in dispute',
        body: 'Soft Focus send over a demo. It has the exact four-note climb Kit brought to rehearsal. On the old practice tape, both guitars come in together.',
        choices: [
          {
            label: 'Split the credit',
            detail: 'Put both bands on a single and trade guest spots.',
            result: 'They write the deal on a napkin. Kit folds it neatly down the middle, right between the two names.',
            effects: { fans: 20, scene: 10, guitar: -10 }
          },
          {
            label: 'Give Kit the room',
            detail: 'Spend the next rehearsal building a brand-new hook.',
            result: 'Kit runs his mint tin through an old organ amp. Out comes the sound of a train learning to sing.',
            effects: { energy: -10, guitar: 15, bond: 10 }
          }
        ]
      }
    ],
    [
      {
        id: 'matinee', member: 'bass', title: 'Under eighteen',
        body: 'Bent Pins offer Ida the print shop basement for an all-ages matinee. Her brother has a band, a hand-drawn flyer and a grand total of one working speaker.',
        choices: [
          {
            label: 'Buy the bingo hall PA',
            detail: 'Give Ida a rig she can use every weekend.',
            result: 'The first thing her brother says into the mic is “number eight, garden gate”. Ida nearly drops the bass.',
            effects: { cash: -45, bass: 15, scene: 10 }
          },
          {
            label: 'Borrow from Bent Pins',
            detail: 'Cover two late door shifts in exchange for their speakers.',
            result: 'The kids get their first proper soundcheck. You get two folding chairs and a stamp that says PAID.',
            effects: { energy: -15, scene: 15, bass: 10, bond: 5 }
          },
          {
            label: 'Take the soda deal',
            detail: 'A drinks rep will pay for the rig if everyone buys a can.',
            result: 'The speakers shine. Ida quietly buys cans for three kids who turn up with empty pockets.',
            effects: { cash: 40, fans: 15, bass: -10, scene: -5 }
          }
        ]
      }
    ],
    [
      {
        id: 'dawn', member: 'drums', title: 'First ferry, first verse',
        body: 'Tide Tables give up their sunrise slot for a song Sol wrote on the flour sacks. It’s her first shot at lead vocals. It’s also the start of her bakery shift.',
        choices: [
          {
            label: 'Cover Sol’s shift',
            detail: 'Pay a relief baker so Sol can sing live on the pier.',
            result: 'She misses the cue by a beat. The ferry horn comes in right on it. Tide Tables ask for a second song.',
            effects: { cash: -30, drums: 15, fans: 20 }
          },
          {
            label: 'Send Mara to sing',
            detail: 'Take the session fee and keep Sol’s writing credit on air.',
            result: 'Mara finds a high note that makes the switchboard light up. Sol hears it on a little radio over the sink.',
            effects: { cash: 35, fans: 25, vox: 5, drums: -15, bond: -5 }
          },
          {
            label: 'Broadcast from work',
            detail: 'Haul the radio gear to the bakery before dawn.',
            result: 'Sol sings in her apron. On the last chorus, three bakers and a dough mixer join in.',
            effects: { energy: -15, drums: 10, scene: 10, bond: 10 }
          }
        ]
      }
    ],
    [
      {
        id: 'whisper', member: 'vox', title: 'Good take',
        when: s => s.decisions.shop === 0,
        body: 'Tide Tables loop the whispered “good take” from the shop tape into a radio jingle. Mara’s dad loves the joke. Mara thought those words were just for her.',
        choices: [
          {
            label: 'License the loop',
            detail: 'Take the station fee and a week of heavy airplay.',
            result: 'Her dad rings in to request his own voice. Mara reaches for the dial before the next replay.',
            effects: { cash: 40, fans: 25, vox: -10 }
          },
          {
            label: 'Send only the taps',
            detail: 'Trade the fee for a session with the three singers.',
            result: 'Three voices rise between hammer strokes. The little “good take” goes home on a reel for two.',
            effects: { energy: -5, vox: 15, scene: 10 }
          }
        ]
      },
      {
        id: 'shutters', member: 'vox', title: 'The second Saturday',
        when: s => s.decisions.shop === 1,
        body: 'A dozen shopkeepers want their own doorstep gig. Bent Pins are cutting stencils. Mara is still trying to say goodbye to the first shop.',
        choices: [
          {
            label: 'Start a street festival',
            detail: 'Let Bent Pins book the block. Play the first stop.',
            result: 'By the fish stall the whole street is drumming on shutters. Mara’s dad has the loudest stick.',
            effects: { energy: -15, fans: 30, scene: 15 }
          },
          {
            label: 'Press a live record',
            detail: 'Collect the phone tapes and give each shop a copy.',
            result: 'The grocer gets a credit for spoons. Mara delivers every copy by hand, saving one for an empty shop.',
            effects: { cash: -35, vox: 15, bond: 10 }
          }
        ]
      },
      {
        id: 'chime', member: 'vox', title: 'The number nine',
        body: 'A bus chimes through the best line on Mara’s phone take. Tide Tables want to play it on air. They’ve worked out the exact two notes, just in case.',
        choices: [
          {
            label: 'Leave the bus in',
            detail: 'Give the station the recording straight off the phone.',
            result: 'A driver calls in. “That’s the nine to the docks. I knew I was on a record.” Mara asks for his autograph.',
            effects: { fans: 15, vox: 10, scene: 5 }
          },
          {
            label: 'Sing the chime',
            detail: 'Stay late and turn the two notes into a full refrain.',
            result: 'It takes until two. The last bus pulls away just as everybody nails the harmony.',
            effects: { energy: -10, fans: 30, bond: 10 }
          }
        ]
      }
    ],
    [
      {
        id: 'sleeve', member: 'guitar', title: 'Under the price sticker',
        when: s => s.decisions.hook === 0,
        body: 'Both names made it onto the shared single. A price sticker covers yours. Soft Focus offer to split a reprint. Kit is already uncapping a marker.',
        choices: [
          {
            label: 'Reprint the sleeves',
            detail: 'Give both bands equal space and let Kit draw the cover.',
            result: 'Kit draws an ampersand out of two tangled guitar leads. Both bands want it on a shirt.',
            effects: { cash: -30, guitar: 15, scene: 10 }
          },
          {
            label: 'Hand-sign the lot',
            detail: 'Turn the printing mistake into a numbered edition.',
            result: 'Two hundred sleeves, four dead pens. Copy 001 goes in the record shop window.',
            effects: { energy: -15, cash: 35, fans: 25, guitar: 5 }
          }
        ]
      },
      {
        id: 'duel', member: 'guitar', title: 'Duel on Glass Mile',
        body: 'A promoter wants Kit and Soft Focus to fight for a headline slot. Kit’s new riff fits their four-note climb perfectly. Nobody else knows yet.',
        choices: [
          {
            label: 'Go for the slot',
            detail: 'Keep the riffs separate and let the crowd vote.',
            result: 'Kit wins by one hand. It belongs to the old Soft Focus drummer.',
            effects: { cash: 45, fans: 25, guitar: 10, scene: -10 }
          },
          {
            label: 'Play both at once',
            detail: 'Risk the booking and rehearse Kit’s secret arrangement.',
            result: 'Halfway in, even the person counting votes puts both hands up.',
            effects: { energy: -10, guitar: 15, scene: 15, bond: 10 }
          }
        ]
      }
    ],
    [
      {
        id: 'sponsor', member: 'bass', title: 'Naming rights',
        when: s => s.decisions.matinee === 2,
        body: 'The soda rep wants a year of matinees under a neon logo. Ida’s brother has a counteroffer, written on the back of his bus pass.',
        choices: [
          {
            label: 'Take the guarantee',
            detail: 'Secure a year of paid gigs and keep the one-can minimum.',
            result: 'The first cheque arrives on time. Ida spends soundcheck peeling a sticker off her bass.',
            effects: { cash: 60, fans: 20, bass: -10, scene: -5 }
          },
          {
            label: 'Back the kids’ terms',
            detail: 'Trade the fee for free entry and space for local art.',
            result: 'It takes two long meetings. On Saturday a six-foot drawing of Ida’s bass swallows the logo whole.',
            effects: { energy: -10, bass: 20, scene: 15 }
          }
        ]
      },
      {
        id: 'library', member: 'bass', title: 'One PA, three bands',
        when: s => s.decisions.matinee === 0,
        body: 'Three bands need Ida’s bingo hall speakers on Saturday. Bent Pins have a stack of library cards and a plan to put gear in every basement.',
        choices: [
          {
            label: 'Start a gear library',
            detail: 'Lend out the PA and take the first repair shift.',
            result: 'The first return comes with a new cable and a thank-you note tucked inside the speaker grille.',
            effects: { energy: -10, scene: 20, bass: 15 }
          },
          {
            label: 'Book a triple bill',
            detail: 'Put everyone in one room. Adults pay, kids get in free.',
            result: 'Ida’s brother draws three headliners in equal type. The adults bring enough cash for a second mic.',
            effects: { cash: 35, fans: 30, bass: 5 }
          }
        ]
      },
      {
        id: 'door', member: 'bass', title: 'Every Sunday',
        body: 'Bent Pins can give Ida every Sunday if she can staff the door. Her brother has drawn up a rota. All four of you appear on it twice.',
        choices: [
          {
            label: 'Work the door',
            detail: 'Take the shifts and teach the younger bands to run a night.',
            result: 'By week two the kids are doing the books. They catch a mistake in your change.',
            effects: { energy: -15, scene: 15, bass: 15, bond: 5 }
          },
          {
            label: 'Hire two regulars',
            detail: 'Pay the crew and keep Sundays free for the band.',
            result: 'Ida buys her first ticket in years. She spends the whole set down front, yelling for her brother.',
            effects: { cash: -45, energy: 10, bass: 10, scene: 10 }
          },
          {
            label: 'Go monthly',
            detail: 'Keep the first Sunday and give the rest back to Bent Pins.',
            result: 'One date fits on a pocket flyer. Her brother prints a hundred and hands them out on the school bus.',
            effects: { fans: 15, energy: 5, scene: 5 }
          }
        ]
      }
    ],
    [
      {
        id: 'berth', member: 'drums', title: 'One spare berth',
        when: s => s.decisions.dawn === 0,
        body: 'That song on the pier earned Sol a month on tour singing with Tide Tables. They sail on Monday. “What would you do with my seat?” she asks.',
        choices: [
          {
            label: 'Hold her seat',
            detail: 'Give the band a month off while Sol sings at sea.',
            result: 'Sol packs her brushes anyway. On the first night off, four phones light up at the usual count-in.',
            effects: { energy: 15, drums: 15, fans: -10, bond: 10 }
          },
          {
            label: 'Book a stand-in',
            detail: 'Keep the dates at home while Sol takes the trip.',
            result: 'The new drummer brings a stool. Nobody has to adjust Sol’s.',
            effects: { cash: -50, fans: 35, drums: 10 }
          },
          {
            label: 'Pitch a double bill',
            detail: 'Take both bands to sea. Sol plays two sets a night.',
            result: 'Tide Tables count the bunks twice and finally say yes. Sol writes her name on two set lists.',
            effects: { energy: -15, scene: 15, fans: 40, bond: 5 }
          }
        ]
      },
      {
        id: 'lower', member: 'drums', title: 'A fourth lower',
        when: s => s.decisions.dawn === 1,
        body: 'The queue outside is singing Mara’s high note in Sol’s song. Sol wants one crack at the lead, a fourth lower. Mara has already loosened the mic stand.',
        choices: [
          {
            label: 'Hand Sol the mic',
            detail: 'Let the crowd learn a different version.',
            result: 'Sol sings the first line alone. A roomful of voices feel their way down to meet her.',
            effects: { drums: 20, bond: 10, fans: 15 }
          },
          {
            label: 'Keep the radio lead',
            detail: 'Take a live recording fee for the version people know.',
            result: 'Mara hits it clean. Sol folds the lyric sheet into a neat square and puts it in her sock.',
            effects: { cash: 45, fans: 40, drums: -15, bond: -10 }
          }
        ]
      },
      {
        id: 'bread', member: 'drums', title: 'For the night crew',
        body: 'Sol wants to sing one last song for the bakers who heard it first. They’re already weighing flour across town. The first batch is due before daylight.',
        choices: [
          {
            label: 'Call First Ferry FM',
            detail: 'Give Tide Tables a live feed for the bakery radio.',
            result: 'A voice crackles back from the kitchen. “Lovely, Sol. Now the one you only sing on Thursdays.”',
            effects: { scene: 10, drums: 10, fans: 30 }
          },
          {
            label: 'Carry the kit over',
            detail: 'Stay up for a second set by the ovens.',
            result: 'Mara takes the snare. Sol sings until the first customer asks if this happens every morning.',
            effects: { energy: -15, drums: 20, bond: 15 }
          }
        ]
      }
    ]
  ];

  function review(s, show) {
    const band = s.band;
    const venue = show.venue;
    const open = '“' + show.opener + '”';
    const close = '“' + show.closer + '”';
    const columns = {
      basement: {
        byline: 'Carbon Copy · The Cellars',
        S: [
          ['The ceiling owes us rent', `${open} shook a coin out of the rafters at ${venue}. By ${close}, we’d have paid it straight back for another verse.`],
          ['We ran out of wall', `Somebody wrote the words to ${close} in chalk around the room. ${band} had the whole cellar reading aloud.`],
          ['Pass the mic back', `Mara let go of the mic during ${open}. It made a lap of the room and came back just in time for her next line.`]
        ],
        A: [
          ['Worth the walk home', `We missed the last bus for ${close}. Six of us walked home singing it in three different keys.`],
          ['A very good kind of loud', `Ida found a bass note in ${open} that made the folding chairs dance. Nobody needed them after that.`],
          ['No room for coats', `${venue} filled up fast. By ${close} the coats were in a heap and the strangers beside us knew our names.`]
        ],
        B: [
          ['A keeper on side two', `${band} took a few songs to get the floor moving. We’d put ${close} on a tape for someone we liked.`],
          ['Four feet from the kit', `From here, Sol held ${open} together with two sticks and a look. The rest of the set found its feet.`],
          ['Good enough to borrow', `The verses got a little lost at ${venue}. Two kids were working out the bass part to ${close} on the steps.`]
        ],
        C: [
          ['The back row leans in', `We could see Mara singing ${open}. We heard her properly only when the amps eased up near the end.`],
          ['A little more elbow room', `Every part of ${close} wanted the same bit of space. The few bars with just bass and voice got us closer.`],
          ['Hold that thought', `${band} found a lovely scrape of guitar in ${open}, then hurried past it. We’d have stayed there a while.`]
        ],
        D: [
          ['Back to the practice room', `We counted three different endings to ${close} at ${venue}. The first one would have done nicely.`],
          ['Mind the stairs', `${open} got away from the band early. By the time the beat came back, half the room was on the steps.`],
          ['The room wins this round', `The pipes at ${venue} rattled through every quiet part. ${band} tried to drown them out and lost the tunes too.`]
        ]
      },
      coast: {
        byline: 'First Ferry FM · Breakwater',
        S: [
          ['Hold the boat', `The deckhands stayed for ${close}. For three minutes at ${venue}, nobody in town was checking a timetable.`],
          ['Straight into rotation', `We put a minute of ${open} on the breakfast show. The first caller asked for the other minutes.`],
          ['All the way to the pier', `${band} left a gap in ${close}. The crowd put a harmony there that carried halfway down the pier.`]
        ],
        A: [
          ['A chorus with sea legs', `A gust took the first line of ${open}. Mara waited it out and came back with a chorus built for open water.`],
          ['Save this for sunrise', `Kit let the last chord of ${close} ring over the harbour noise. We left the recorder running.`],
          ['The long way home', `After ${venue}, we walked the length of the sea wall just to hear how far people kept singing ${close}.`]
        ],
        B: [
          ['A clear signal by the end', `A cloudy mix made ${open} hard to follow. By ${close}, the voices were coming through bright and close.`],
          ['Take the window seat', `The quieter half of the set suited ${band}. We could pick out every turn in Ida’s bass line from the window.`],
          ['One for the morning tape', `${venue} took its time warming up. We saved ${close} for the early commuters who like a patient build.`]
        ],
        C: [
          ['A tune in the distance', `We kept catching little pieces of ${open} between bursts of guitar. A bit more space would let the melody travel.`],
          ['Waiting for the turn', `${band} hit a good rolling beat and stayed there. Even ${close} could have used a change of weather.`],
          ['A short stretch of calm', `Sol’s soft count into ${close} brought ${venue} to a hush. The first big chord sent everyone back to talking.`]
        ],
        D: [
          ['Lost in the harbour noise', `Even up front at ${venue}, the words to ${open} barely reached us. The guitar followed them overboard.`],
          ['A rough crossing', `${band} spent most of the set chasing the beat. Sol finally caught it alone in the last bars of ${close}.`],
          ['One for the archive', `We tried to find a clean minute of ${close} for airplay. Every promising stretch ended in another howl from the monitors.`]
        ]
      },
      downtown: {
        byline: 'The Late Tram · Glass Mile',
        S: [
          ['Stop the presses', `We’d filed our column before ${close}. One audacious key change at ${venue} cost us a complete rewrite.`],
          ['An instant A-side', `${band} opened with ${open}. The other musicians in the room spent the next four minutes pretending they’d thought of it first.`],
          ['Even the bar went quiet', `A glass hung halfway to the shelf through the last verse of ${close}. On Glass Mile, that’s a standing ovation.`]
        ],
        A: [
          ['Sharp enough for the Mile', `From the clean snap of ${open} to the last kick of ${close}, ${band} barely wasted a beat.`],
          ['An excellent alibi', `Everyone who arrived late at ${venue} claimed to have heard ${open} from the street. That guitar line makes it plausible.`],
          ['The hook follows you out', `Three stops down the line, a stranger tapped the rhythm of ${close} on the tram window. Entirely understandable.`]
        ],
        B: [
          ['A solid night’s work', `${band} played it safe through the middle. One sharp left turn in ${close} suggested a much bolder band.`],
          ['A promising first line', `${open} made a fine entrance at ${venue}. The set sagged a little before Sol put some spring back in it.`],
          ['Keep the last one', `Kit spent a while picking the right sound. The wiry little figure he found in ${close} earned its own round of applause.`]
        ],
        C: [
          ['Too much in the window', `There are three good ideas in ${open}. ${band} could give each one a song of its own.`],
          ['A slow night on the Mile', `The pauses between songs at ${venue} grew longer than the applause. A tighter run into ${close} helped.`],
          ['Nearly there', `Mara gave ${close} a terrific first verse. The band came in at full tilt and left the chorus nowhere to go.`]
        ],
        D: [
          ['An early tram home', `${band} hit the opening chord of ${open} together. Agreement proved harder to come by after that.`],
          ['All elbows on stage', `Each instrument fought for the lead at ${venue}. By ${close}, the melody had slipped out the side door.`],
          ['Still in rehearsal', `The count into ${close} took two attempts. A few more nights working on the stops would do this set a favour.`]
        ]
      }
    };
    const column = columns[show.scene];
    const night = s.gig - 1;
    const variation = (night + Math.floor(night / 3)) % 3;
    const [headline, body] = column[show.grade][variation];
    return { headline, body, byline: column.byline };
  }

  function epilogues(s) {
    const d = s.decisions;
    const trust = s.trust;

    function mara() {
      if (trust.vox < 35) return 'Mara changes the password on her phone. The next batch of demos is just for her dad.';
      if (d.whisper === 0) return 'Mara’s dad gets fan mail addressed to “Good Take”. She reads it to him over chips.';
      if (d.whisper === 1) return 'Mara plays the private reel on birthdays. Her dad still whispers along a beat early.';
      if (d.shutters === 0) return 'Mara leads the second street festival with three taps on the grocer’s shutters.';
      if (d.shutters === 1) return 'Mara spots a copy of the live record in the old shop window. The new tenants play it every Friday.';
      if (d.chime === 0) return 'Mara pins a signed bus ticket inside the lid of her dad’s old toolbox.';
      if (d.chime === 1) return 'Mara can no longer catch the bus without hearing three people sing the chime.';
      return 'Mara keeps a copy of the shop tape in the pocket of her dad’s old work coat.';
    }

    function kit() {
      if (trust.guitar < 35) return 'Kit takes his mint tin home. The next riff goes onto a tape with just one name on it.';
      if (d.sleeve === 0) return 'Kit’s tangled ampersand turns up on shirts all over Glass Mile. Both bands pay him for the drawing.';
      if (d.sleeve === 1) return 'Kit buys back copy 001. Inside, Soft Focus have written “Your four notes were better.”';
      if (d.duel === 0) return 'Kit puts the winning riff on a tiny flexi disc and mails the first one to the drummer who voted for him.';
      if (d.duel === 1) return 'Kit teaches both guitar parts at the print shop. He makes every pupil learn the other side first.';
      return 'Kit builds another fuzz box. Inside the lid he writes out the four notes in pencil.';
    }

    function ida() {
      if (trust.bass < 35) return 'Ida starts a free afternoon show under her own name. Her brother gets the first set and a spare key.';
      if (d.sponsor === 0) return 'Ida keeps a jar of change on the door for kids who can’t cover the price of a can.';
      if (d.sponsor === 1) return 'Ida’s brother turns his bus-pass counteroffer into a one-page guide for other young bands.';
      if (d.library === 0) return 'Ida’s gear library gets its hundredth card. The bingo hall PA is checked out every weekend.';
      if (d.library === 1) return 'Ida keeps the triple bill running. Nobody over eighteen gets to pick the running order.';
      if (d.door === 0) return 'Ida’s trainees run Sundays on their own now. They still make her show a ticket.';
      if (d.door === 1) return 'Ida’s door crew get their own band together. Her brother insists on opening for them.';
      if (d.door === 2) return 'Ida circles the first Sunday of every month in ink. Her brother is already booking next spring.';
      return 'Ida saves her brother’s first flyer. The next one has her band in the support slot.';
    }

    function sol() {
      if (d.lower === 1) return 'Sol unfolds the lyric sheet and records the lower version alone. The night crew get the only copy.';
      if (trust.drums < 35) return 'Sol leaves her sticks at the bakery. She wants a little time to find out what her voice can do.';
      if (d.berth === 0) return 'Sol brings home a song for each week at sea. The fourth one starts with the sound of four phones ringing.';
      if (d.berth === 1) return 'Sol returns to find her stool exactly the right height. She buys the stand-in breakfast.';
      if (d.berth === 2) return 'Sol frames the two salt-stained set lists side by side, her name at the top of each.';
      if (d.lower === 0) return 'Sol gets a letter asking for the chords in her key. Mara writes them out while Sol signs the envelope.';
      if (d.bread === 0) return 'Sol gets ten minutes on First Ferry FM every Thursday. The bakery names a loaf after the show.';
      if (d.bread === 1) return 'Sol puts a little stage by the bakery window. The first set ends when the loaves come out.';
      return 'Sol buys a mic stand that fits between the bread racks. The night crew take requests.';
    }

    return [mara(), kit(), ida(), sol()];
  }

  function ending(s) {
    const band = s.band;
    const home = scenes.reduce((best, place) =>
      s.affinity[place.id] > s.affinity[best.id] ? place : best
    );
    const finish = (title, body) => ({ title, body, epilogues: epilogues(s) });

    if (s.bond < 30) {
      return finish('Four copies of the master',
        `When the last booking comes off the calendar, nobody reaches for a pen. At the final rehearsal, ${band} make four copies of the tapes. Somebody stays behind to make a fifth for the room.`);
    }
    if (s.energy <= 12) {
      return finish('A very long Sunday',
        `The van sits outside for an hour before anyone moves. ${band} cross out the next month in the diary. By the second quiet Sunday, somebody is tapping out a beat on the kitchen table.`);
    }
    if (s.bond >= 80 && members.every(member => s.trust[member.id] >= 65)) {
      return finish('Four first tracks',
        `Everyone brings a song to the next rehearsal. Nobody can pick an opener, so ${band} cut four little singles instead. Each one has the other three voices on the back.`);
    }
    if (s.scene >= 70) {
      const invitations = {
        basement: 'Bent Pins slide a set of print shop keys across the table. The first poster off the press has space for six new bands.',
        coast: 'Tide Tables hand over the best hour on First Ferry FM. Six bands crowd around one ribbon mic before breakfast.',
        downtown: 'Soft Focus bring six blank contracts for a new club night. The smallest bands on the bill get first pick of the dates.'
      };
      return finish('Leave a light on',
        `${invitations[home.id]} ${band} take the last slot and pay everyone else first.`);
    }
    if (s.fans >= 1100) {
      return finish('A second night added',
        `The first big room sells out while the posters are still wet. At the second show, ${band} hear the opening line coming through the wall before anyone has plugged in.`);
    }
    if (s.cash >= 2300) {
      return finish('A room of your own',
        `Eight gigs pay the deposit on a rehearsal room with a window. ${band} spend the first afternoon there playing quietly, just because nobody has to watch the clock.`);
    }
    if (s.cash < 1450 && s.records.length) {
      return finish('Petrol money',
        `The pressing bills take most of the money home. The next morning, ${band} put out a live tape on a pay-what-you-can basis. The first order comes with a spare fuel card.`);
    }
    return finish('Pencil us in',
      `Back in ${home.name}, a booker slides next month’s calendar across the bar. ${band} circle a Friday. By the time the van is packed, someone has gone over it in ink.`);
  }

  window.BackstageStory = { members, scenes, rivals, events, review, ending };
}());

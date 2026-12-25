(function () {
  "use strict";

  const types = ["pc", "console", "phone", "wearable", "neural"];
  const products = ["The new PC", "The console", "The phone", "The wearable", "The neural set"];
  const rivals = ["Tandem", "Kite Electric", "Volta"];

  function integer(value, fallback, low, high) {
    return Number.isFinite(value) ? Math.min(high, Math.max(low, Math.trunc(value))) : fallback;
  }

  function context(input) {
    const o = input || {};
    const elapsed = integer(o.turn, 0, 0, 243);
    const year = integer(o.year, 1975 + Math.floor(elapsed / 4), 1975, 2035);
    const turn = integer(o.turn, (year - 1975) * 4, 0, 243);
    const kind = Math.max(0, types.indexOf(o.type));
    const quality = integer(o.quality, integer(o.rating, 3, 1, 5) * 20 - 10, 0, 100);
    const rating = integer(o.rating, Math.min(5, 1 + Math.floor(quality / 20)), 1, 5);
    const seed = integer(o.seed, 0, 0, Number.MAX_SAFE_INTEGER);
    const name = typeof o.name === "string" && o.name.trim() || products[kind];
    const maker = integer(o.rival, 0, 0, 2);
    return { year, turn, kind, quality, rating, seed, name, maker, era: Math.floor((year - 1970) / 10) };
  }

  // Local rolls keep a newspaper lookup from moving the next event or review.
  function roll(seed, index, length) {
    let n = (seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0;
    n = Math.imul(n ^ (n >>> 16), 0x21f0aaad);
    n = Math.imul(n ^ (n >>> 15), 0x735a2d97);
    return ((n ^ (n >>> 15)) >>> 0) % length;
  }

  const press = [
    ["The Solder Sheet", "Relay Club Circular", "The Parts Drawer", "Bench Number Nine"],
    ["The Beige Pages", "Cursor Weekly", "Spare Port", "The Living Room Lab"],
    ["Hot Plastic", "Raster Parade", "The Boot Disk", "Modem County"],
    ["The Sleep Light", "Cable Drawer", "The Upload Desk", "Pocket Weather"],
    ["Swipe Test", "The Last Socket", "Thumbprint Daily", "Glass & Glue"],
    ["The Repair Column", "Human Settings", "Unboxed Monthly", "Quiet Mode"],
    ["The Manual Override", "Borrowed Senses", "Off Switch Review", "Local Thought"]
  ];

  // Each row runs from one star through five. Criticism belongs to the device.
  const verdicts = [
    [
      [
        "We lost a morning's work. The machine kept the morning.",
        "The most reliable key on our sample was the one to the office.",
        "A fine way to learn why the accounts clerk still owns a pencil.",
        "The cursor blinked twice. That was the whole demonstration."
      ],
      [
        "Quick at sums, slow at giving them back.",
        "A competent little computer hidden behind a very bad keyboard.",
        "Every desk needs a machine like this. Give it another revision.",
        "Printing a letter took more nerve than writing it."
      ],
      [
        "We balanced the books and still had time for a hand of cards.",
        "The manual has a tea ring on page six. You will know why.",
        "A sensible box. Keep the quick reference card within reach.",
        "Steady enough to give the night clerk the key."
      ],
      [
        "The keys make a sound that gets a second paragraph out of you.",
        "We gave it the ugly end of payroll. It gave us Friday off.",
        "For once the person who laid out the ports had a desk.",
        "You can get inside with a coin and back to work before lunch."
      ],
      [
        "We called in a typist to try it. She brought her desk over.",
        "An entire print run went out before anyone opened the manual.",
        "The first machine in the shop to earn a chair of its own.",
        "I meant to test the keyboard. I finished a novel."
      ]
    ],
    [
      [
        "Player two has the better deal. That controller never worked.",
        "The title screen gave a stirring performance all evening.",
        "First we blamed the television. We owe it an apology.",
        "Three races, four crashes. Only one of them on the track."
      ],
      [
        "A sharp picture and a very distant relationship with the jump button.",
        "The pad leaves a better impression on your thumb than the games do.",
        "Good fun until the room warms up.",
        "There's a lovely game here if you can keep the picture still."
      ],
      [
        "Nothing to cancel dinner over. We did let it get cold.",
        "Two good games, a fair pad and a very long rainy Sunday.",
        "It gets the ball across the screen. Bring a friend for the rest.",
        "You will remember the tunes longer than the scores."
      ],
      [
        "Someone measured the distance from a sofa to a television.",
        "The pad disappears in your hands around the second lap.",
        "Grand fun. We caught the referee leaning into the turns.",
        "That little click on the last hit is worth a second match."
      ],
      [
        "The losing player asked for another round. So did the janitor.",
        "Our rule is one game per review. We made a new rule.",
        "We played until the television went pink at the corners.",
        "On the last lap the whole room stood up."
      ]
    ],
    [
      [
        "Excellent for ending a conversation. Often before it starts.",
        "We called the next booth and got most of a vowel.",
        "The battery went flat while we were reading its rating.",
        "An expensive way to find out where the payphones are."
      ],
      [
        "It rings beautifully. What follows is a little rough.",
        "Clear reception from one very particular end of the kitchen.",
        "Hold it like a teacup and the line stays open.",
        "A sharp little speaker in a case too slippery to answer."
      ],
      [
        "We could hear the train announcement at both ends of the call.",
        "A good voice and a day's patience in the battery.",
        "It survives the walk home. Keep a charger at work.",
        "Easy to answer in gloves. Surprisingly hard to hang up."
      ],
      [
        "Halfway through a tunnel we could still hear the dog snoring.",
        "The first ring woke us. The second was in the next room.",
        "We heard a smile from three counties away.",
        "At dusk there was enough charge left to get lost on purpose."
      ],
      [
        "I could tell which cup the spoon was stirring.",
        "The line went quiet. For once it was a comfortable silence.",
        "The call lasted all night. The little battery outlasted us.",
        "We tried it at the foundry. The whisper came through."
      ]
    ],
    [
      [
        "It counted the bus ride as a sprint and slept through the sprint.",
        "The strap knows exactly where the bone is. So do we now.",
        "We got a personal best taking it out of the box.",
        "Our coat hook has apparently had a very active week."
      ],
      [
        "An hour to fit, an afternoon to leave a mark.",
        "The numbers are bright until you take them outside.",
        "A good little instrument let down by a spiteful clasp.",
        "It measures every step. We would like it to skip the stairs."
      ],
      [
        "It gets the walk to work right to within a bakery.",
        "A week under a shirt cuff settled most of our doubts.",
        "Useful on a run, a bit chatty in a meeting.",
        "The dial is a pleasure. The strap needs breaking in."
      ],
      [
        "We wore it in a downpour. The only thing that ran was the ink on our notes.",
        "A glance at speed told us everything we needed.",
        "The clasp shuts with one cold hand. Buy that designer lunch.",
        "You can read it in sunlight without doing a little dance."
      ],
      [
        "On day eight I checked my wrist for it while wearing it.",
        "A tiny, private tap at precisely the right instant.",
        "The only thing in our kit that came back from the hills fully charged.",
        "We sent the review unit back and missed it by the first crossing."
      ]
    ],
    [
      [
        "I thought about lunch. The blinds opened.",
        "The machine took a passing doubt as a firm instruction.",
        "It knows when I blink. That seems to be the whole vocabulary.",
        "The calibration finished just in time to start it again."
      ],
      [
        "Works well in a silent room with absolutely nothing on your mind.",
        "A good ear for intent and a tin one for second thoughts.",
        "We managed a sentence. The punctuation was the chair's idea.",
        "It takes an alarming amount of concentration to do nothing."
      ],
      [
        "By the fourth cup of tea the cursor felt almost tame.",
        "A careful thought moves a tile. A careless one moves it back.",
        "Good with a list, less sure of itself in a crowd.",
        "Give it a quiet minute to learn your particular kind of quiet."
      ],
      [
        "It lets a half-formed thought stay that way.",
        "We could point to a word while both hands were making lunch.",
        "A physical cutoff within reach of either hand. Finally.",
        "We wrote a line of music without once looking at the keys."
      ],
      [
        "I drew a circle by thinking about its edge.",
        "We played a duet. Nobody could tell which part was silent.",
        "The cursor waited for the decision, even as I changed my mind.",
        "For ten clean minutes the alphabet felt like a set of piano keys."
      ]
    ]
  ];

  const headlines = [
    ["stalls at the starting line", "has a rough first outing", "needs a reset", "loses the room"],
    ["shows its seams", "comes up a little short", "needs another pass", "has one good trick"],
    ["earns a place on the shelf", "holds its own", "gets the job done", "passes the road test"],
    ["wins over the skeptics", "makes a strong debut", "gets a second look", "punches above its weight"],
    ["steals the show", "sets the pace", "stops traffic", "earns a standing ovation"]
  ];

  // A beautifully made flop and an unlikely hit deserve their own copy.
  const surprises = [
    [
      "A gorgeous board. Try typing a whole line without touching reset.",
      "A flawless picture of a game nobody wants to finish.",
      "Velvet sound, jewel finish. Try finding the answer key in the dark.",
      "A watchmaker's little miracle that catches on every cuff.",
      "It can pick up a flicker of intent. It cannot leave one alone."
    ],
    [
      "The case rattles in three keys. We still wrote the whole issue on it.",
      "The lid needs a book on top. Pass us the other pad.",
      "Half the trim came off. The call stayed up all the way to the coast.",
      "The band looks cut from a boot. It fits like a second skin.",
      "A nest of wires, a little tape and the sweetest cursor we have tried."
    ]
  ];

  // Each show has a piece of local color and three possible receptions.
  const showFloor = [
    [
      ["A club treasurer calls for a show of hands. One goes up to fix the lamp.",
       "The demonstration ends with three hobbyists tracing the same wire.",
       "The crowd drifts back to the table selling resistors by the pound."],
      ["A visitor sketches the layout on the back of a bus timetable.",
       "Two radio enthusiasts spend lunch arguing over the parts list.",
       "The club secretary asks for a photograph for the next circular."],
      ["The order book runs out of carbon paper before the coffee goes cold.",
       "Someone trades a box of vacuum tubes for a place in line.",
       "The club votes to hold its next meeting right here at the bench."]
    ],
    [
      ["A school group finishes the demo by making paper planes out of the leaflets.",
       "The emcee turns the music up a little further each time it fails.",
       "Even the man filming the booth lowers his enormous camera."],
      ["An electronics teacher circles three features in red grease pencil.",
       "The demonstrator agrees to do it all again for a local cable crew.",
       "A dealer carries the brochure around all day, folded open to the price."],
      ["A rental shop owner buys the floor sample, right down to the little plinth.",
       "The hotel lends the booth a velvet rope from its ballroom.",
       "The line snakes past a van airbrushed with a chrome eagle."]
    ],
    [
      ["The camera crew gets its best shot from a visitor's raised eyebrow.",
       "A kid asks for a second demo to win a bet about where it breaks.",
       "Three visitors stay for the giveaway and leave the sample disks behind."],
      ["A magazine editor measures the box against a full page of ad space.",
       "A pair of students film the demo for their after-school computer club.",
       "A shop buyer makes a careful note on the back of a pager bill."],
      ["One fan starts a waiting list on the lid of a pizza box.",
       "The hall runs out of lanyards. People start coming in with ink stamps.",
       "A dealer faxes an order straight from the hotel reception desk."]
    ],
    [
      ["A blogger posts a photo of the stalled demo before the lights come up.",
       "The booth next door borrows six empty stools.",
       "A visitor in the front row offers to run the troubleshooting wizard."],
      ["A reviewer stays behind to try the one thing missing from the press kit.",
       "Two students upload a grainy tour of the booth from the hotel lobby.",
       "A buyer compares notes with a rival over the last free wall socket."],
      ["The demo clip takes down a fan site on its first afternoon.",
       "A line forms at the empty booth during the fire drill.",
       "A forum regular prints out six pages of orders and brings them to the show."]
    ],
    [
      ["A slow-motion replay of the glitch gets a bigger audience than the booth.",
       "The livestream chat starts counting the seconds between restarts.",
       "The demo team quietly takes the countdown clock off the wall."],
      ["A commuter tests it with one hand full of coffee and luggage.",
       "Two reviewers trade places to see how it looks in direct sunlight.",
       "A repair club takes close-ups of every visible screw."],
      ["A fan streams the queue until the person behind her offers a spare battery.",
       "The first ten unboxing videos all feature the same borrowed penknife.",
       "The hall starts issuing timed tickets on the backs of coffee receipts."]
    ],
    [
      ["The live captions pick up a very clear sigh from the front row.",
       "A teardown host puts the lid back on after one look inside.",
       "The booth's own feedback screen politely asks for a second opinion."],
      ["A library buyer checks whether the instructions fit on a single card.",
       "The repair café asks for a loan unit and a rainy weekend.",
       "A visitor tries it with all wireless links switched off. Others take notes."],
      ["The quiet trial room is booked solid before the opening remarks.",
       "An entire row of remote viewers asks for a closer look at the hinge.",
       "The repair club gives it a rare honor, a spot on the lending shelf."]
    ],
    [
      ["The floor guide escorts a confused delivery cart out of the silent demo.",
       "A visitor presses the manual override to a scattered round of applause.",
       "The hall's courtesy recorder marks the entire demo as dead air."],
      ["An archivist asks which parts will still work after the network closes.",
       "A delegate from the night market tries the display under a paper shade.",
       "Half the questions come from a classroom joining over a narrowband link."],
      ["The show lends the queue a second stretch of moving pavement.",
       "An off-grid school bids for the demonstration unit with a year's roof power.",
       "Even the attendants at the no-signal pavilion come over on their break."]
    ]
  ];

  const handsOn = [
    [
      ["A typist finds the sticking key before the salesman finishes his pitch.",
       "The printout stops halfway through the word READY."],
      ["An accountant brings a real ledger to the booth and checks the totals.",
       "A student times the boot sequence with a chess clock."],
      ["A typesetter comes back after lunch with an entire newsletter to finish.",
       "A teacher gets the machine to draw the school crest. The line cheers."]
    ],
    [
      ["Someone marks the dead spot on the controller with a strip of tape.",
       "The crowd starts cheering whenever the ball gets past the halfway line."],
      ["A pair of siblings take turns timing the jump on the first level.",
       "A dealer tries the second controller before asking about the first."],
      ["A tournament breaks out. The prize is another turn.",
       "The queue agrees on house rules before the staff can set a time limit."]
    ],
    [
      ["A visitor calls the other side of the booth and ends up shouting across it.",
       "The demonstration call goes through just as the caller gives up."],
      ["A courier tries dialing in winter gloves and asks about a belt clip.",
       "The hall operator gets nine polite calls asking what time it is."],
      ["A call from the noisy loading dock comes through clear enough to hear rain.",
       "Visitors queue to call home. One puts the family dog on the line."]
    ],
    [
      ["A demonstrator borrows a dab of soap to get the strap undone.",
       "The sample logs a brisk walk while sitting under glass."],
      ["The first volunteer takes two laps of the hall and compares the count.",
       "A tailor tests the fit under six different sleeves."],
      ["A running club moves its starting line to the booth.",
       "Three visitors get back to the door before remembering to return the samples."]
    ],
    [
      ["A sneeze sends the demo cursor straight into the exit sign.",
       "A volunteer tries to select a square and orders another demonstration."],
      ["A pianist asks to try again with the room lights down.",
       "The floor crew tapes up a quiet corner for a second calibration."],
      ["A visitor draws a tiny sailboat without lifting either hand.",
       "The crowd holds its breath as a volunteer silently spells ENCORE."]
    ]
  ];

  // The trade press puts the expansion card to work on its own bench.
  const benchReviews = [
    [
      "It takes a minute to trace a fault and a whole afternoon to justify the price.",
      "Our repair desk opened the carton first. We are still negotiating its return.",
      "A machine we could take apart on Friday and teach from on Monday."
    ],[
      "Eight lovely voices. The ninth is the sound of the accounts department objecting.",
      "There is a little brass band hiding in that chip. Give it a decent pair of speakers.",
      "We unplugged the keyboard to end the review. The engineer plugged it back in to finish the song."
    ],[
      "It found the missing decimal place in our bridge estimate. We wish it would find one in its price.",
      "A stack of survey notes went in before lunch. We came back to a map.",
      "We checked its figures by hand. By the time we finished, it had checked the rest of the county."
    ],[
      "The signal made it to the other shore. The purchase order stayed on this one.",
      "We sent this review from the last seat of a moving bus.",
      "Four flights of stairs, two brick walls and one very surprised editor. Every word arrived."
    ],[
      "The picture stayed smooth through the hairpin turn. The price still made us brake.",
      "The crowd along the racetrack waves now. It used to be a fence.",
      "We went looking for a dropped frame and came back with a high score."
    ],[
      "We could assign any control to any switch. A smaller price tag would put it on more desks.",
      "We tried a dozen layouts. The machine remembered which one belonged to each of us.",
      "A reader sent in a switch made from a doorbell. Ten minutes later she was editing the front page."
    ]
  ];

  function review(input) {
    const c = context(input);
    let key = c.seed ^ Math.imul(c.turn, 131) ^ Math.imul(c.kind, 47) ^ c.quality;
    for (let i = 0; i < c.name.length; i++) key = Math.imul(key, 31) + c.name.charCodeAt(i);
    const pick = (list, salt) => list[roll(key, salt, list.length)];
    const stars = c.rating - 1;
    const reception = c.rating < 3 ? 0 : c.rating > 3 ? 2 : 1;
    const crowd = pick([showFloor[c.era], handsOn[c.kind]], 1)[reception];
    let quote = pick(verdicts[c.kind][stars], 2);
    if (c.quality >= 80 && c.rating <= 2) quote = surprises[0][c.kind];
    if (c.quality < 40 && c.rating >= 4) quote = surprises[1][c.kind];
    const card = input?.board?.card;
    if (input?.bench?.tuned && benchReviews[card] && (card || input.board.chassis === 0) &&
        (input.pilot || input.style === "niche" || roll(key, 9, 3) === 0)) {
      quote = benchReviews[card][reception];
    }
    return {
      outlet: pick(press[c.era], 3),
      quote,
      crowd: pick(crowd, 4),
      headline: c.name + " " + pick(headlines[stars], 5)
    };
  }

  // A scene has a title, a setup and two ways out. Choice columns are
  // label, cash, research points, reputation, demand this quarter, aftermath.
  const decades = [
    [
      [
        "The church hall circuit",
        "The radio club offers a folding table at every swap meet this winter. The only other exhibitor sells hot pies.",
        ["Take the circuit", -120, 2, 2, 1.24, "The pie seller starts saving the corner table for you. Orders arrive on greasy paper."],
        ["Send the schematics", 0, 7, 1, 0.96, "Six envelopes come back. One contains a much better power supply."]
      ],
      [
        "The blue batch",
        "A supplier has a crate of perfectly good blue switches. Every drawing and every advertisement shows red ones.",
        ["Take the discount", 180, 0, -1, 0.93, "A dealer crosses out RED in forty manuals. The blue ones sell slowly."],
        ["Wire up the samples", 0, 5, 1, 1, "The bench crew learns why the new switch has an extra lug."]
      ],
      [
        "Three minutes on air",
        "The local weather broadcast has a gap before the fishing report. The studio needs a working demonstration by dusk.",
        ["Hire a studio van", -240, 1, 2, 1.38, "The picture rolls once. By the fishing report the switchboard is full."],
        ["Invite the crew over", 0, 3, 3, 1.04, "A short film about the workshop airs on Sunday. The apprentice gets the last word."]
      ],
      [
        "The pencil correction",
        "A club member finds a drawing reversed in the assembly booklet. Five hundred copies are already tied up with string.",
        ["Reprint the booklet", -160, 1, 4, 1.12, "The new drawing earns a full page in the club circular."],
        ["Mark every copy", 0, 4, 2, 0.88, "Shipping loses two days. The last penciled arrow is as neat as the first."]
      ],
      [
        "A window on Main Street",
        "The appliance shop will clear its best window for a live exhibit if it can put its own badge on every unit.",
        ["License the badge", 360, 0, -2, 1.17, "Sales pick up. Half the town thinks a refrigerator maker built it."],
        ["Keep the lettering", 0, 2, 3, 1.02, "The sign painter leaves a crisp new stencil by the workshop door."]
      ]
    ],
    [
      [
        "The computer bus",
        "A school district has put desks in a retired city bus. It needs six rugged demonstration kits for the hill route.",
        ["Outfit the bus", -380, 4, 5, 1.13, "By spring every village on the route has its own troubleshooting club."],
        ["Open the workshop", 0, 6, 2, 0.95, "The bus visits on Fridays. The youngest class spots a loose connector."]
      ],
      [
        "Side B",
        "A cassette magazine wants to put your guided tour on the flip side of its summer games issue.",
        ["Book the whole side", -310, 2, 1, 1.34, "A generation learns the startup sequence to the beat of a drum machine."],
        ["Record a reader tip", 0, 4, 2, 1.06, "Your sixty seconds on cleaning contacts become the most copied part of the tape."]
      ],
      [
        "The midnight shift",
        "A department store needs another pallet before its midnight sale. The assembly crew has a bowling final that night.",
        ["Pay a relief crew", -430, 1, 2, 1.31, "The pallet arrives at eleven. The team brings a silver cup to work."],
        ["Cap the order", 0, 3, 4, 0.9, "The store sells out in an hour. On Monday the crew redraws the packing line."]
      ],
      [
        "An extra socket",
        "An engineer has found room on the board for an expansion socket. A catalog house wants that space for its warranty seal.",
        ["Fit the socket", -260, 8, 2, 1.05, "An adapter for a device nobody has heard of arrives in the first week."],
        ["Rent out the space", 0, 1, 0, 1.29, "The catalog gives you the inside cover. A gold sticker hides the empty pads."]
      ],
      [
        "Heat on the top shelf",
        "Under a shop's new halogen lamps the display case bows just enough to stick. The summer window contest is tomorrow.",
        ["Mill a vented lid", -340, 7, 2, 1.12, "The new lid stays straight. The vents leave a striped shadow on the counter."],
        ["Move to the shade", 0, 3, 2, 0.89, "The back counter is cool and quiet. Customers have to ask where you went."]
      ],
      [
        "The orange price gun",
        "A warehouse chain wants to splash a bargain sticker across every box. It will cover the markdown if you take back returns.",
        ["Take the floor space", 0, 0, -2, 1.36, "The boxes vanish by Saturday. A week later the returns cart fills up."],
        ["Train the dealers", -290, 5, 4, 1.12, "Sales staff learn the setup by heart. The returns cart stays by the door."]
      ],
      [
        "A second alphabet",
        "An import dealer has sent a sheet of unfamiliar lettering and a promise of orders if the labels match.",
        ["Cut new molds", -520, 3, 3, 1.37, "The first overseas order arrives wrapped around a rubbing of the new keys."],
        ["Print a paper guide", 0, 6, 1, 1.02, "Someone mails back a guide with better lettering and a lesson in spacing."]
      ],
      [
        "The blinking sign",
        "A sign maker offers a pulsing wall of little red lights for the trade fair. It draws as much power as the booth.",
        ["Rent a second feed", -230, 0, 1, 1.29, "The red glow finds its way into every photograph of the hall."],
        ["Build a hand crank", 0, 5, 2, 1.04, "Visitors take turns lighting the sign. One goes home with a wiring diagram."]
      ],
      [
        "A drawer full of stamps",
        "The warranty desk has a drawer full of handwritten suggestions. A research bureau wants to buy a tally of the frequent faults.",
        ["Sell the tally", 270, 2, -1, 0.97, "A trade circular prints the three most common faults in very large type."],
        ["Hold a repair night", 0, 8, 3, 0.93, "The repair crew works through two pots of coffee and most of the list."]
      ],
      [
        "Snow on channel six",
        "A neighbor says the test bench fills the evening quiz show with snow. The factory open house is on Saturday.",
        ["Shield the benches", -410, 6, 3, 1.15, "The picture clears. The neighbor wins a toaster in the studio draw."],
        ["Test after midnight", 0, 3, 1, 0.91, "The open house goes quiet. The late shift learns the whole broadcast schedule."]
      ]
    ],
    [
      [
        "The cover disk",
        "A magazine will put your interactive catalog on its cover disk. To fit, the editor has to drop a very popular fishing game.",
        ["Buy a second disk", -460, 1, 3, 1.32, "The fishing club orders two cases. Both disks get passed around."],
        ["Share a directory", 0, 7, 1, 1.04, "The catalog fits in a quarter of the space once the spinning logo goes."]
      ],
      [
        "A voice on hold",
        "The support line is full. The phone exchange can offer another bank of lines or a single recorded message that lasts four minutes.",
        ["Staff the new lines", -610, 3, 5, 1.16, "The first caller is so surprised to get through that he forgets his question."],
        ["Record a walkthrough", 0, 6, 0, 0.96, "The four-minute fix works for most callers. The rest memorize the tune."]
      ],
      [
        "The overnight mirror",
        "A university computer room can host your updates after midnight. The students want permission to publish their own annotated manual.",
        ["Let them publish", 0, 9, 2, 0.91, "The annotations include a frank ranking of the bugs. Three have fixes attached."],
        ["Lease your own line", -590, 3, 1, 1.27, "Dealers start downloading updates before opening time."]
      ],
      [
        "Smoke-colored plastic",
        "The plastics shop has a spare run of translucent shells. You can show every circuit inside, including the ugly patch wire.",
        ["Order the clear run", -480, 1, 1, 1.35, "The patch wire appears in a fashion spread wound around a silver ring."],
        ["Show a cutaway", 0, 5, 3, 1.06, "The display model becomes a permanent exhibit at the technical college."]
      ],
      [
        "The fax at closing time",
        "A chain of airport shops wants a shipment tonight. Its order form takes the last line of your independent dealers' allocation.",
        ["Serve the airports", 790, 0, -3, 0.89, "Travelers see your boxes in five terminals. Two dealers clear their shelves."],
        ["Keep the allocation", 0, 1, 4, 1.12, "The dealers pool their window space for a Saturday demonstration."]
      ],
      [
        "One long weekend",
        "The biggest club in town is wiring a skating rink for a weekend network party. They need a sponsor for the cable reels.",
        ["Wire the rink", -660, 5, 2, 1.31, "At dawn a lap of the rink takes forty steps and twelve careful hops."],
        ["Lend a bench crew", 0, 8, 2, 0.97, "The crew returns on Monday with a box of bent plugs and a better connector."]
      ],
      [
        "A clock with two digits",
        "A repair shop sets a sample clock ahead to the next century. The receipt comes out dated a hundred years too early.",
        ["Ship a clock patch", -530, 7, 4, 1.1, "The shop prints a test receipt for a date none of the staff expect to see."],
        ["Publish the reset", 0, 4, 1, 0.93, "The reset fits on an index card. Dealers tape one to every till."]
      ],
      [
        "The kiosk key",
        "An exhibit builder wants your demonstration to start with a single big green button. The working controls would sit behind glass.",
        ["Sell the kiosk kit", 510, 1, -1, 1.09, "The display runs all day. A handwritten sign asks where the rest of the buttons are."],
        ["Leave it unlocked", 0, 7, 3, 1.02, "By the second night visitors have invented a shortcut the engineers missed."]
      ],
      [
        "Busy signal",
        "Your dial-up board has become a meeting place for night workers. Dealers want the lines cleared for order entry.",
        ["Give dealers priority", 0, 1, -2, 1.28, "Orders fly through. The night workers move their club to another number."],
        ["Add a modem rack", -720, 5, 4, 1.11, "At three in the morning the club posts a complete guide to the new model."]
      ],
      [
        "The shopping channel",
        "A late-night host wants an exclusive color for a live sale. The paint shop can manage exactly one run of electric plum.",
        ["Run the plum batch", -570, 0, 1, 1.4, "The host matches the case with a tie. Every line lights up."],
        ["Send a repair expert", 0, 4, 3, 1.05, "The segment runs long when callers start asking about old models."]
      ]
    ],
    [
      [
        "A cart that forgets",
        "The new web store empties its shopping cart every time a slow connection drops. A banner campaign starts on Friday.",
        ["Rebuild checkout", -740, 6, 2, 1.3, "The first completed order comes from a village sharing one telephone line."],
        ["Take orders by mail", 0, 2, 3, 0.91, "The shipping room gets its first order on a postcard from the coast."]
      ],
      [
        "A box of tiny disks",
        "A chain wants a pocket-size promotional disk in every box. The support desk has just bought a player with a slot drive.",
        ["Sell the insert space", 650, 0, -2, 0.96, "The sponsor loves it. The support desk spends Friday explaining eject buttons."],
        ["Print a short address", 0, 5, 2, 1.08, "The one-page download site gets visitors from three unexpected time zones."]
      ],
      [
        "Free after six weeks",
        "A retailer proposes a mail-in rebate. It expects half the buyers to lose the little strip of cardboard they need to claim it.",
        ["Fund instant credit", -910, 1, 4, 1.39, "Customers see the lower total at the till. The cardboard stays on the box."],
        ["Hold the list price", 0, 2, 2, 0.98, "The weekend crowd is thin. The few buyers leave with simple receipts."]
      ],
      [
        "The coffee shop test",
        "A row of cafés offers table space for public trials. The owners want help paying for their first wireless access points.",
        ["Connect the cafés", -830, 4, 2, 1.28, "The best demonstration table turns out to be the one nearest the sugar."],
        ["Run an offline trial", 0, 8, 1, 1.01, "A waitress invents a three-minute demonstration that fits between orders."]
      ],
      [
        "The mirror finish",
        "Buyers like the polished sample in the studio shots. The photographer has been wiping it with a soft cloth between takes.",
        ["Keep the shine", 0, 0, -1, 1.26, "The first reviews include some exceptionally clear photographs of fingerprints."],
        ["Tool a matte shell", -620, 6, 4, 1.09, "A week of travel leaves only one mark, a dot of mustard that wipes right off."]
      ],
      [
        "The fan translation",
        "A forum has finished a translation of your setup guide. The jokes are local, the diagrams excellent and the spelling inventive.",
        ["Pay for an edition", -670, 3, 4, 1.26, "The printed guide keeps the best joke. Its authors get a carton of copies."],
        ["Host the draft", 0, 7, 1, 1.05, "Corrections arrive all night. The last one is a drawing of the right plug."]
      ],
      [
        "A crate on the pier",
        "The first shipment is sitting on a fogbound pier. An express carrier can get the display stock to the launch by air.",
        ["Fly in the samples", -980, 0, 2, 1.43, "The boxes reach the hall with luggage tags still tied to the handles."],
        ["Broadcast from port", 0, 4, 2, 0.95, "Viewers hear a foghorn between questions. The dock crew gets a round of applause."]
      ],
      [
        "The spare charger",
        "A hotel has an entire lost-property drawer of chargers. The manager offers it to your engineers in return for a universal guide.",
        ["Sort the drawer", 0, 10, 2, 0.93, "Fourteen plugs fit the same hole. The guide gets a foldout warning page."],
        ["Back a common plug", -760, 4, 5, 1.14, "Three small suppliers agree on a shape and send samples in the same envelope."]
      ],
      [
        "A little search box",
        "A shopping directory will put your listing first for every misspelling of a rival's model.",
        ["Buy the mistakes", -470, 0, -2, 1.36, "Traffic jumps overnight. Several visitors ask why your logo looks different."],
        ["Write a buying guide", 0, 4, 3, 1.06, "A price comparison club links the guide under the heading Start Here."]
      ],
      [
        "Last call for paper",
        "The printer is retiring the press that made your thick manuals. There is enough paper left for one more edition.",
        ["Print a field guide", -530, 2, 5, 1.08, "Technicians pass around a pocket edition with a ruler down one edge."],
        ["Go searchable", 0, 8, 0, 1.13, "The first search is for the page that explains how to get online."]
      ]
    ],
    [
      [
        "Ten seconds of fame",
        "A ten-second clip of your prototype sliding off a moving train has gone around the world. Everyone wants to see where it landed.",
        ["Film the recovery", -780, 1, 1, 1.41, "It lands in a cabbage patch. The grower sells a week of produce by noon."],
        ["Publish the damage", 0, 7, 4, 1.02, "The cracked corner gets a close-up and an appointment with the design team."]
      ],
      [
        "The empty storefront",
        "A fashionable shopping street has a vacant shop for nine days. The landlord will let you paint the whole place one color.",
        ["Open a pop-up shop", -1150, 2, 2, 1.45, "Someone sleeps outside on opening night. The landlord keeps the paint."],
        ["Host a walking tour", 0, 5, 3, 1.05, "The tour ends at an independent shop with a window full of your designs."]
      ],
      [
        "A red dot",
        "A trial store puts a bright red dot next to unfinished purchases. More people come back. A few come back to complain.",
        ["Keep the reminder", 0, 1, -3, 1.29, "Orders climb. A design column devotes an entire page to the little dot."],
        ["Offer a quiet list", -440, 5, 4, 1.07, "The first saved list has one item and a note that says Payday."]
      ],
      [
        "The backer edition",
        "A club wants to fund a limited run in advance. Every buyer gets to vote on the finish, down to the color of the screws.",
        ["Take preorders", 1030, 0, -1, 0.9, "The vote splits five ways. A carton of violet screws arrives before the cases."],
        ["Open a sample lab", 0, 9, 3, 0.96, "The visitors reject the bright finish and discover a grip that works in the rain."]
      ],
      [
        "A screw with six petals",
        "A fastener supplier will pay for new tooling if you use its unusual screw head. Only its service centers own the driver.",
        ["Sign the tool deal", 810, 2, -4, 1.05, "The service centers put up a new sign. A repair club puts up a much bigger one."],
        ["Keep common screws", 0, 5, 4, 1.02, "A repair guide appears with a single tool in the photograph."]
      ],
      [
        "The overnight review",
        "A video channel wants to test a sealed retail unit live at midnight. The last sample on the shelf has a dented box.",
        ["Hand it over", 0, 5, 2, 1.09, "The dent becomes a running joke. The host gives the packing crew full marks."],
        ["Stage a launch show", -1260, 1, 1, 1.46, "The curtain rises on a perfect stack of boxes. The clip fills the morning feeds."]
      ],
      [
        "Made of daylight",
        "A solar racing team wants your equipment for a desert crossing. At noon its dashboard gets hot enough to curl a receipt.",
        ["Sponsor the crossing", -1090, 7, 3, 1.24, "The race log contains a record time and six excellent notes on heat."],
        ["Borrow the dashboard", 0, 11, 0, 0.9, "The lab smells of hot vinyl for a week. Two weak joints give themselves away."]
      ],
      [
        "A thousand little boxes",
        "A subscription club wants a miniature sample in its winter parcel. It plans to keep the maker a secret until delivery day.",
        ["Fill the parcels", -870, 1, 2, 1.34, "A thousand kitchen tables host launch parties on the same morning."],
        ["Send a paper model", 0, 4, 2, 1.04, "A teacher adds wheels to the pattern. The little paper machines race down a ramp."]
      ],
      [
        "A voice in the lift",
        "The new talking elevator at the convention center has room for a sponsor between the lobby and the fourth floor.",
        ["Buy the ride", -570, 0, -1, 1.32, "Everyone knows your slogan. The staff discover a fondness for stairs."],
        ["Run a quiet booth", 0, 4, 4, 1, "The booth becomes a refuge for tired visitors. Several stay to try the samples."]
      ],
      [
        "The battery drawer",
        "A recycler offers credit for sealed packs. An engineer wants to take the oldest returns apart to see how they aged.",
        ["Trade in the packs", 720, 1, 1, 1, "A truck leaves with the old packs. The credit covers a fresh shipment of cells."],
        ["Study the returns", 0, 12, 2, 0.94, "The oldest pack has the healthiest contacts. Its spring design goes back on the bench."]
      ]
    ],
    [
      [
        "The kitchen table trial",
        "The exhibition hall has closed for repairs. The organizers propose a week of live demonstrations from kitchen tables.",
        ["Send out trial kits", -1060, 6, 3, 1.28, "A cat walks through the best take. A hundred viewers spot the same loose foot."],
        ["Host one long call", 0, 5, 2, 1.03, "Four time zones join in. Breakfast becomes dinner without a break in questions."]
      ],
      [
        "Chips by the teaspoon",
        "Your distributor has enough controllers for half a run. A broker has a full tray at three times the price.",
        ["Buy the tray", -1490, 0, 2, 1.47, "The line keeps running. Each empty tray goes back to the broker by registered mail."],
        ["Design around it", 0, 13, 1, 0.77, "A slower part does the job with two fewer pins. The waiting list gets longer."]
      ],
      [
        "The last working server",
        "An old companion service is running on one noisy tower under a desk. A user group offers to take over the software.",
        ["Release the tools", 0, 8, 5, 0.94, "By Monday the service runs on a school computer and a box above a bakery."],
        ["Rebuild the service", -1200, 5, 2, 1.31, "The tower goes silent. A new compatibility badge appears on every listing."]
      ],
      [
        "Parts for the library",
        "The public library wants a shelf of replacement parts next to its tool collection. It can supply the little labeled drawers.",
        ["Stock the drawers", -890, 4, 6, 1.12, "The most borrowed item is a screwdriver. The most returned item is a working device."],
        ["Teach a workshop", 0, 9, 3, 0.96, "A roomful of first-time repairers spots a hidden clip in under a minute."]
      ],
      [
        "The borrowed voice",
        "A studio offers a synthetic announcer in forty languages. A local radio troupe has a free afternoon and one good microphone.",
        ["Book the studio", -990, 3, 0, 1.36, "The campaign lands in forty markets. A town name gets forty different readings."],
        ["Give radio a turn", 0, 2, 4, 1.07, "The troupe makes the startup noise with a spoon and a glass of water."]
      ],
      [
        "The roof at noon",
        "A neighboring warehouse has spare solar power every afternoon. It wants a predictable load to soak up the excess.",
        ["Move the test shift", 0, 6, 3, 0.93, "The line runs to the sun. The crew gets very good at reading clouds."],
        ["Fit a storage bank", -1390, 8, 4, 1.21, "The night shift assembles its first batch on yesterday's sunshine."]
      ],
      [
        "The glass showroom",
        "A virtual mall wants a model of every part for a showroom visitors can pull apart. It offers a bonus for an exclusive month.",
        ["Sell the first month", 1190, 1, -2, 0.9, "The virtual shop is busy. Dealers put up paper signs explaining the wait."],
        ["Share the models", 0, 8, 3, 1.09, "A maker club prints a cutaway large enough for a class to stand inside."]
      ],
      [
        "A rare mineral",
        "A small batch of motors needs a scarce magnetic alloy. A lab across town is testing a bulkier ceramic substitute.",
        ["Back the ceramic", -1320, 14, 3, 0.97, "The part grows by a thumbnail. The sourcing list shrinks to one page."],
        ["Recover old motors", 0, 4, 2, 1.12, "A quiet sorting line turns retired desk fans into a new supply of magnets."]
      ],
      [
        "Receipts for repairs",
        "A buying cooperative wants a repair estimate printed beside the price. It will feature the first company to show its figures.",
        ["Open the ledger", 0, 2, 4, 1.06, "The figures start a lively debate about the price of a single hinge."],
        ["Fund fixed fees", -1450, 3, 2, 1.44, "A dealer puts the whole fee schedule on a card the size of a postage stamp."]
      ],
      [
        "One quiet square",
        "A station concourse reserves one square of floor for devices that can run a complete demonstration without a network.",
        ["Build a local demo", -1150, 9, 3, 1.25, "A signal outage stops every display in the concourse except yours."],
        ["Show the bare parts", 0, 5, 3, 1.04, "Commuters stop to guess which component costs the most. Almost everyone is wrong."]
      ]
    ],
    [
      [
        "The right to go dark",
        "A coastal town switches off its public network after supper. The mayor wants a flagship store that can keep trading by lamplight.",
        ["Fit a local till", -1380, 6, 5, 1.26, "The first offline receipt bears a thumbprint in blue ink and a sketch of the harbor."],
        ["Run a day market", 0, 3, 1, 1.15, "A bell rings at sunset. The last three buyers finish counting out coins."]
      ],
      [
        "A minute of silence",
        "A commuter railway is auctioning the final minute before each arrival. No visual ads are allowed, only a tone passengers can feel.",
        ["Bid for the minute", -1670, 2, -2, 1.53, "Your signature pulse travels under ten thousand seats. The quiet car files a protest."],
        ["Study the carriage", 0, 11, 3, 0.95, "The lab maps the exact frequency at which a loose window starts to sing."]
      ],
      [
        "The thirty-year shelf",
        "A public archive wants a working unit and instructions its future staff can read with no power, passwords or special equipment.",
        ["Etch a metal manual", -1210, 7, 6, 1.1, "A steel sheet joins the archive. A visitor reads it by the light of a pocket mirror."],
        ["Deposit a paper kit", 0, 4, 2, 1.04, "The archivist files the kit with a pencil, a magnifier and a spare spring."]
      ],
      [
        "The drifting showroom",
        "A chain of floating workshops offers a launch tour along the flooded tram route. The cases will need saltproof seals.",
        ["Seal the fleet", -1810, 8, 3, 1.42, "At every old tram stop a line of small boats gathers around the demonstration deck."],
        ["Lend a window model", 0, 2, 2, 1.06, "The model circles the district inside a glass fishing float."]
      ],
      [
        "A pocket of yesterday",
        "A collector has found a warehouse of working parts made in 1975. A museum wants the intact stock. Your lab wants a crate.",
        ["Buy a crate", -1020, 15, 1, 1.03, "A spring contact from the first crate outlasts everything in the modern test rig."],
        ["Catalog the stock", 0, 5, 5, 1.12, "Families arrive at the museum with devices the catalog can finally identify."]
      ],
      [
        "The long warranty",
        "A cooperative offers a gold window seal to shops that keep repair drawings available for a generation.",
        ["Endow a parts bank", -1930, 5, 6, 1.39, "The new bank opens with a brass key and a wall of neatly folded drawings."],
        ["Publish the drawings", 0, 10, 4, 0.92, "An old machine shop starts making spares. A rival orders the first set."]
      ]
    ]
  ];

  const workshops = [
    [
      [
        "The missing key",
        "A typist wants the PC's least used key replaced with one that saves a document. The programmers defend the old layout.",
        ["Cut a new keycap", -390, 4, 3, 1.19, "The first key wears smooth in a month. Its owner asks for another."],
        ["Print a shortcut strip", 0, 7, 1, 1.02, "The strip fits above the keys. Someone pencils in three more shortcuts."]
      ],
      [
        "Desks with drawers",
        "A furniture maker wants the PC inside a sliding desk drawer. The cooling fan would breathe through the keyhole.",
        ["Build a side vent", -670, 6, 2, 1.28, "A tiny curtain lifts when the fan starts. The furniture catalog keeps the detail."],
        ["Offer a desk plan", 0, 3, 3, 1.04, "The plan leaves room for cables, elbows and a cup just out of spilling range."]
      ],
      [
        "A friendly prompt",
        "The PC boots to a blank screen with a blinking mark. The school lab asks for a first lesson built into the machine.",
        ["Write the lesson", -550, 8, 3, 1.17, "The lesson ends with a little drawing of the pupil's own initials."],
        ["Ship a practice card", 0, 3, 2, 1.08, "The card comes back in the post with a perfect score and a request for homework."]
      ]
    ],
    [
      [
        "The second player",
        "A toy chain wants a cheaper console bundle with a single pad. The launch game is best with a friend.",
        ["Split the bundle", 480, 1, -2, 1.12, "The lower price draws a crowd. The last spare controller sells before lunch."],
        ["Keep the pair", 0, 2, 4, 1.06, "The box art gains a second chair. Families start asking for a tournament bracket."]
      ],
      [
        "One more life",
        "An arcade owner wants a punishing home edition of a hit game. Testers keep handing the controller to a younger sibling.",
        ["Add a family mode", -620, 6, 3, 1.26, "A six-year-old finds the secret door before the designer finishes explaining it."],
        ["Run a score contest", 0, 3, 1, 1.13, "The high score holds for nine minutes. The next one lasts all winter."]
      ],
      [
        "The sofa test",
        "The controller works at a desk. From the far end of a sofa the console occasionally ignores a perfect jump.",
        ["Rework the controller", -730, 9, 4, 1.12, "The lab acquires a secondhand sofa and an unbeatable long jump record."],
        ["Set up a floor demo", 0, 3, -1, 1.24, "A crowd gathers on the rug. A reviewer brings a folding chair."]
      ]
    ],
    [
      [
        "The blue tunnel",
        "Calls drop on the last bend of the morning train route. A rail engineer offers a week of night rides to measure the gap.",
        ["Send the radio team", -870, 12, 3, 1.09, "The train returns at dawn with a perfect drawing of the dead spot."],
        ["Print a signal map", 0, 3, 2, 1.04, "Commuters start ending calls with the same four words, Here comes the bend."]
      ],
      [
        "The night bell",
        "A hotel wants a wake-up tone its guests can hear without waking everyone on the floor.",
        ["Tune the earpiece", -510, 5, 3, 1.21, "A soft rising note reaches the pillow and stops there."],
        ["Test old melodies", 0, 8, 1, 0.97, "The staff identify one two-note tune that gets sleepers upright every time."]
      ],
      [
        "A pocket full of sand",
        "A lifeguard station wants phones that can survive a day in a beach bag. Their test is a bucket and one hard shake.",
        ["Seal the openings", -790, 7, 3, 1.23, "A week later the sample comes back in a bag full of shells, still ringing."],
        ["Sew a cloth sleeve", 0, 4, 2, 1.05, "The beach kiosk starts stocking sleeves with little pockets for change."]
      ]
    ],
    [
      [
        "A left-handed mile",
        "The running club notices that the clasp opens easily on only one wrist. Its next race is on Saturday.",
        ["Tool a reversible band", -690, 7, 4, 1.2, "Two runners swap bands at the starting line without missing the gun."],
        ["Hold a fitting day", 0, 5, 2, 1.07, "The crew makes a dozen careful adjustments and a list of unusual wrist sizes."]
      ],
      [
        "The pastry record",
        "A bakery reports that kneading dough earns a day's walking badge before sunrise. The bakers want a league of their own.",
        ["Train a new counter", -850, 11, 2, 1.12, "The test kitchen produces a reliable motion profile and forty loaves of rye."],
        ["Sponsor the league", 0, 2, 1, 1.22, "The bakery puts a floury trophy beside the till. Runners demand a recount."]
      ],
      [
        "The velvet cuff",
        "A theater wants the wearable to cue actors silently from the wings. Even a pinprick of light will spoil the blackout.",
        ["Add a dark setting", -580, 7, 4, 1.16, "Every actor enters on time. The audience never sees a single dial."],
        ["Supply fabric covers", 0, 3, 2, 1.03, "The costume shop returns the covers embroidered with tiny stage directions."]
      ]
    ],
    [
      [
        "A thought on loan",
        "A poet wants to stage a silent reading with your neural set. The venue asks to keep a replay of every signal.",
        ["Build a text relay", -1240, 9, 5, 1.19, "Words appear on the back wall. Everything between the words stays private."],
        ["Keep it live only", 0, 4, 4, 1.03, "The audience takes paper notes. No two copies agree on the last line."]
      ],
      [
        "The pause switch",
        "A test pianist wants a foot pedal that cuts the neural link while both hands are busy. The prototype clicks loudly.",
        ["Fit a silent pedal", -910, 7, 4, 1.26, "The first public performance contains a full minute of deliberate silence."],
        ["Keep the click", 0, 5, 2, 1.06, "The pianist writes a short percussion part for the pedal and takes a bow."]
      ],
      [
        "A room for daydreams",
        "The neural lab needs examples of people deciding to do nothing. A chess club offers its slowest afternoon of the year.",
        ["Hire the whole hall", -1400, 15, 2, 1.08, "After six hours the cursor has barely moved. The engineers applaud."],
        ["Study the spectators", 0, 7, 2, 0.97, "Three spectators nearly move a knight. The lab finds the signal just before a decision."]
      ]
    ]
  ];

  function event(input) {
    const c = context(input);
    const deck = decades[c.era];
    const yearIndex = c.year - Math.max(1975, 1970 + 10 * c.era);
    const quarter = c.turn % 4;
    const slot = yearIndex + 3 * quarter + roll(c.seed, 10 + c.era, deck.length);
    const productScene = (c.year + quarter + roll(c.seed, 20, 5)) % 5 === 0;
    const specialty = workshops[c.kind];
    const scene = productScene
      ? specialty[(Math.floor((c.year - 1975) / 5) + quarter + roll(c.seed, 21, specialty.length)) % specialty.length]
      : deck[slot % deck.length];
    const [title, body, first, second] = scene;
    const choices = [first, second].map(([label, cash, rp, rep, demand, after]) =>
      ({ label, cash, rp, rep, demand, after }));
    return { title, body, choices };
  }

  // Tandem sells dependable equipment, Kite Electric likes a spectacle,
  // and Volta pursues speed even when it takes a second power lead.
  const launches = [
    [
      ["Daybook", "a spare row of keys under the lid", "a handle rated for a full flight of stairs",
       "a paper fault chart inside the case", "a built-in stand for the office ledger",
       "a keyboard that drains spilled tea into a tray"],
      ["Two Seats", "two pads and a referee's whistle", "a pause button on each controller",
       "a scoreboard that remembers sibling rivalries", "a cabinet that doubles as a footstool",
       "a cooperative game about running a busy post office"],
      ["Doorbell", "a battery you can change during a call", "a dial big enough for a gloved thumb",
       "a charging cradle made for a dashboard", "an extra earpiece for family calls",
       "a loud ring tuned to carry across a factory floor"],
      ["Loopline", "a washable band in seven sizes", "a brass clasp that doubles as a safety whistle",
       "a dial you can read through a wet sleeve", "a second face for the night shift",
       "a lifetime supply of replacement pins"],
      ["Stillroom", "a cutoff switch you can find by touch", "a calibration game for two",
       "a public repair manual in large print", "an indicator that lights when a link is open",
       "a washable liner and a spare for guests"]
    ],
    [
      ["Paper Kite", "a bright case that folds into a music stand", "a paint set for the blank keycaps",
       "a tiny melody for every startup fault", "a transparent lid and a map of the circuits",
       "a drawing program that refuses to draw straight lines"],
      ["Rumpus", "a drum pad for a controller", "a racing game played by leaning on the sofa",
       "a pack of glow-in-the-dark button caps", "a game that changes its rules at midnight",
       "a party mode for twelve people and one button"],
      ["Whistlebox", "a ring recorded in a train station", "a glowing edge that pulses with laughter",
       "a case in six shades of lemonade", "a dial shaped like a flower",
       "a pocket mirror that doubles as the answer button"],
      ["Firefly Band", "a strap that changes color in the rain", "a tiny dance lesson for every mile",
       "a clasp that hides a miniature compass", "a face that draws a portrait of your day",
       "a bright little light show for the finish line"],
      ["Wild Static", "a game about thinking of almost nothing", "a halo of lights tuned to concentration",
       "a silent choir for its first application", "a thought-controlled puppet theater",
       "a drawing tool that turns hesitation into shading"]
    ],
    [
      ["Blast Furnace", "a cooling fan borrowed from a small boat", "two processors racing through the same sum",
       "a speed dial under a red safety cover", "a separate power brick for the fastest setting",
       "a boot time measured against a falling coin"],
      ["Breakneck", "an invitation to beat the house lap record", "a controller with hair-trigger switches",
       "a graphics board on its own cooling loop", "a tournament clock accurate to a thousandth",
       "a launch title that puts a hundred cars on one bridge"],
      ["Thunderhead", "an antenna tested halfway up a mountain", "a charging dock with its own fan",
       "a speaker tuned for an open convertible", "a call placed from a moving speedboat",
       "a case carved from one block of alloy"],
      ["Split Second", "a race clock that starts at the first twitch", "a band woven from racing sailcloth",
       "a dial rated for the bottom of the harbor", "a sprint sensor in each shoe",
       "a polished shell lighter than its own price tag"],
      ["Quickening", "a response timer visible to the audience", "a reflex game played against a strobe",
       "a cooling collar for long tournament sessions", "a chess clock that waits for a decision",
       "an exhibition race against a concert pianist"]
    ]
  ];

  const launchStages = [
    ["on a rented card table at the radio fair", "between two weather reports on local television",
     "in a shop window crowded with homebuilt speakers", "at a club meeting that spills into the car park"],
    ["in a shopping mall under a silver balloon", "on a breakfast show beside a talking vending machine",
     "at a roller rink lit entirely in pink", "on a school tour in a converted furniture van"],
    ["in a midnight broadcast from a record shop", "in a catalog with a playable cover disk",
     "during a dial-up chat with three hundred dealers", "at a warehouse party with a laser harp"],
    ["in a webcast that overwhelms the hotel connection", "through a chain of airport vending machines",
     "on a fan forum two days before the press gets a look", "at a launch party in an old telephone exchange"],
    ["in a temporary shop made from packing crates", "in a live broadcast from a moving tram",
     "in a twelve-second clip filmed through a shop window", "at a rooftop event powered by exercise bikes"],
    ["in a repair contest against its previous model", "at a fair where every display runs off the roof",
     "in a live teardown broadcast from the assembly line", "at a library that lends samples overnight"],
    ["aboard a floating department store", "at a festival held entirely off the public network",
     "in a showroom shared by three time zones", "at a night market lit by last summer's sunshine"]
  ];

  const deviceLabels = ["PC", "console", "phone", "wearable", "neural set"];
  const launchVerbs = ["unveils", "launches", "debuts", "rolls out", "shows off"];

  function rival(input) {
    const c = context(input);
    const line = launches[c.maker][c.kind];
    const key = c.seed ^ Math.imul(c.maker + 1, 347) ^ Math.imul(c.kind + 1, 127);
    const stages = launchStages[c.era];
    const detail = roll(key, c.turn + 30, 4) === 0
      ? stages[roll(key, c.turn + 31, stages.length)]
      : "with " + line[1 + roll(key, c.turn + 32, line.length - 1)];
    const verb = launchVerbs[roll(key, c.turn + 33, launchVerbs.length)];
    return rivals[c.maker] + " " + verb + " the " + line[0] + " " + deviceLabels[c.kind] + " " + detail + ".";
  }

  // Two reports per quarter, always drawn from the right year. Even a fresh
  // seed each turn cannot repeat the previous quarter's front page.
  const ticker = [
    // 1975
    [
      "Radio club rents half a ballroom for the first home computer fair",
      "City library lends its first soldering iron against a book deposit",
      "Surplus pocket calculators sell by weight at the rail depot",
      "West Pier installs a public phone that takes brass ferry tokens",
      "College sells midnight computer time to pay for a new roof",
      "Local grocer clocks a month of sales on a homemade adding machine",
      "Mail-order computer kit arrives in seventeen separate envelopes",
      "School chess team demands a rematch after the fuse blows"
    ],
    // 1976
    [
      "Basement parts exchange adopts the jam jar as a unit of sale",
      "Teen radio operators send a picture of a pear across the bay",
      "Night school adds a typing class for engineers",
      "Department store puts a computer between the radios and the rugs",
      "Music shop finds a brisk trade in blank tapes for programs",
      "Railway promises a printed seat number for every sleeper",
      "A Christmas tree lights up in time with the telephone exchange",
      "First home weather station reports snow inside a warm kitchen"
    ],
    // 1977
    [
      "Kit makers agree which end of the ribbon cable gets the red stripe",
      "City hall buys a printer and retires two rubber stamps",
      "Chess column publishes a program in place of its usual puzzle",
      "Television repair school opens a night class in computer memory",
      "A bakery sells bread in the shape of the new square chips",
      "A home computer wins third prize at the county livestock fair",
      "Switch shortage puts a premium on old doorbells",
      "Paper tape garlands hang over the new electronics district"
    ],
    // 1978
    [
      "Vacant laundromat becomes the city's first coin-operated typing room",
      "Office suppliers unveil a desk with a hole for wires",
      "Museum buys a working computer younger than its accession ledger",
      "Library patrons vote to keep one terminal free for games",
      "First computer dating dance delayed by a paper jam",
      "A circular saw factory starts turning out disk drive motors",
      "Home users trade spare memory for lessons in bookkeeping",
      "Television guide adds a weekly column of programs to type in"
    ],
    // 1979
    [
      "Electronic mail reaches both ends of a department store",
      "Arcade owner offers free tea to parents who learn the controls",
      "A newspaper prints a weather map made entirely of punctuation",
      "Amateur network carries the results of a three-day pigeon race",
      "Town council debates whether a home terminal counts as a second television",
      "Cassette club bans recordings made beside open windows",
      "The decade ends with a waiting list for blank disks",
      "An accountant fits the firm's entire year on one shelf"
    ],
    // 1980
    [
      "School bus fitted with computers begins its first rural route",
      "Arcade league recognizes the milk crate as regulation seating",
      "Cable viewers can now vote for a film by pressing the doorbell",
      "Typing championship adds a heat for two-finger entrants",
      "Vacuum cleaner blamed for a sudden run of high scores",
      "Computer shop offers a free desk fan with every color screen",
      "Toy catalog devotes two full pages to electronic pets",
      "City switchboard opens a line for callers stuck on the last level"
    ],
    // 1981
    [
      "A farm cooperative buys its own computer to predict the price of eggs",
      "Magazine launches a missing persons column for borrowed disks",
      "Court typists win the right to choose the sound of their keyboards",
      "An office plant survives six months under a green monitor",
      "Beach arcade issues waterproof score cards for swimmers",
      "Public television sends a recipe program over the closing credits",
      "First downtown computer club splits over the width of a tab",
      "Dealers advertise free delivery of machines up three flights of stairs"
    ],
    // 1982
    [
      "The city gets its first drive-through floppy disk exchange",
      "After-school programmers sell a game to fund the brass band",
      "A tax office computer mails every refund to the same village",
      "Stereo shops begin stocking cables in eleven shades of gray",
      "Ocean liner opens an arcade that tilts with the waves",
      "Amateur astronomers share a telescope by telephone",
      "Holiday shoppers pay double for machines with lowercase letters",
      "A printer performs the percussion solo in a school concert"
    ],
    // 1983
    [
      "West Pier payphone acquires a second receiver for chess partners",
      "Home computer catalog offers a beige color matching service",
      "A local cable channel devotes mornings to slow-motion game replays",
      "School reports first case of homework eaten by a disk drive",
      "Glut of unsold game cartridges inspires a new kind of garden border",
      "An arcade converts half its floor into a repair school",
      "Bargain bins sell enough joysticks to start a city league",
      "Parents form a cooperative to swap games before winter break"
    ],
    // 1984
    [
      "Office workers ask for a quiet room after the third printer arrives",
      "First neighborhood bulletin board sets a bedtime for its modem",
      "A mouse pad maker buys out a struggling coaster factory",
      "Bus drivers get a computer game to practice the steepest turn in town",
      "Electronic scoreboards put the village cricket scorer in charge of the mains",
      "Tourists can print a portrait in six shades of black",
      "One household now has a computer in every heated room",
      "A charity telethon accepts pledges from dial-up callers"
    ],
    // 1985
    [
      "Arcade cabinets return to diners disguised as coffee tables",
      "School boards approve the first computer lab with a carpet",
      "A five-note loading tune enters the local singles chart",
      "Computer club elects its first member to attend entirely by modem",
      "Heat wave sends a portable computer salesman to the ice rink",
      "Rail station tests a ticket kiosk that speaks three dialects",
      "Console makers try a new sales pitch built around family arguments",
      "A mail-order business ships its millionth little plastic dust cover"
    ],
    // 1986
    [
      "Art academy opens a studio with a single expensive color printer",
      "Typography contest won by a font small enough to fit on a stamp",
      "Town library adds a rewind desk for software cassettes",
      "Warehouse workers use a light pen to draw the shortest lunch route",
      "Portable phone booth draws a crowd and a parking ticket",
      "Sailing club races two boats designed on rival home computers",
      "Magazine runs out of staples after a record issue on memory upgrades",
      "Children ask for a second television just for the computer"
    ],
    // 1987
    [
      "A dentist's waiting room gets the first appointment game",
      "A shopping arcade installs a scoreboard visible from the street",
      "Train commuters form a club for sharing very heavy portable computers",
      "Desktop publishing boom gives the city twelve new neighborhood papers",
      "A video rental store starts a weekend shelf for games",
      "Modem duet wins the experimental category at the summer music festival",
      "Office party invitations arrive on disks smaller than the envelopes",
      "Department store opens an express lane for batteries and excuses"
    ],
    // 1988
    [
      "Pagers outsell pocket diaries in the garment district",
      "Electronic spelling contest halted over a word missing from memory",
      "A club publishes the first road atlas of public power sockets",
      "City pigeons complete a file transfer ahead of a busy phone line",
      "Campers gather by a portable screen to play electronic horseshoes",
      "West Pier phone gets a solar panel and a permanent queue",
      "Computer paint contest ends in a tie between two pictures of the moon",
      "Office supply company introduces a mouse ball cleaning service"
    ],
    // 1989
    [
      "Game designers win their first mention in the theatre listings",
      "Local fax circle starts exchanging a daily newspaper one sheet at a time",
      "A laptop completes a full train journey on a single battery",
      "Electronics market opens a nursery for shoppers' virtual pets",
      "Ice cream vans test a digital tune request service",
      "A football crowd choreographs its first computer-plotted wave",
      "Clock shops offer a free calendar check for the coming decade",
      "The last cassette column signs off with a minute of clean tape"
    ],
    // 1990
    [
      "Office tower adds a second lift just for computer deliveries",
      "A new search service finds files on all seven city library computers",
      "Amateur weather boards agree on a single symbol for disappointing rain",
      "A laser printer sets off a neighborhood wedding invitation boom",
      "Schoolchildren trade game hints over a payphone conference call",
      "Portable game tournament runs out of shade before batteries",
      "Game stores test a quiet hour for adults buying presents",
      "The station lost-property office dedicates a drawer to styluses"
    ],
    // 1991
    [
      "Computer fair offers a checkroom for detachable car phones",
      "Music shops rent an hour at a time on digital recording desks",
      "University opens a public index of machines willing to share files",
      "Two neighborhood networks connect through a hole in a garden fence",
      "A digital camera captures eight complete pictures of the same picnic",
      "Courier company tests pagers small enough for a shirt pocket",
      "Bookshop sells a whole encyclopedia in a little plastic case",
      "Holiday catalog lists a home fax beside the fondue sets"
    ],
    // 1992
    [
      "A modem manufacturer sponsors the dial tone at the bus depot",
      "First computer virus museum displays an empty case for safety",
      "Twelve schools link up to stage a spelling bee by electronic mail",
      "New pen computer reads the handwriting of almost every pharmacist",
      "Seaside resort offers printed copies of holiday snapshots by breakfast",
      "Cyclists map the steepest streets with a borrowed survey computer",
      "Arcade owners agree to honor one another's tokens on snowy days",
      "A choir performs the startup sounds of forty office computers"
    ],
    // 1993
    [
      "First public web directory fills one side of a library card",
      "Train schedules go online with a stern warning about Sundays",
      "The art college opens a gallery you can visit over a phone line",
      "A student sells the first animated advertisement for a stationary bike",
      "Shopping channel offers a pocket phone with a matching belt",
      "A game show lets viewers play from home at the cost of a local call",
      "Holiday rail delays blamed for a record in portable game sales",
      "Office workers send a greeting card large enough to jam the mail server"
    ],
    // 1994
    [
      "City's first internet café charges extra for a quiet keyboard",
      "A bakery takes online orders for bread within walking distance",
      "An entire music festival fits on a pair of shining disks",
      "Students put a live picture of the laundry queue on the web",
      "A lost pager completes a tour of the coast in a rented car",
      "The first virtual tour of city hall skips the permit office",
      "Game publishers start printing age guides on the outside of boxes",
      "Toy shop advertises a robot dog with a two-year obedience guarantee"
    ],
    // 1995
    [
      "West Pier phone booth becomes a one-person internet café",
      "A dial-up provider offers cheaper rates on rainy afternoons",
      "Every shop on the high street now has a home page except the computer shop",
      "A newspaper sells a classified ad with a moving picture of a sofa",
      "The city's tallest office block gets its own multiplayer league",
      "A cable crew broadcasts a live tour of a family's home network",
      "Auction site opens with a single slightly used snow shovel",
      "A delivery company starts letting customers follow a parcel by modem"
    ],
    // 1996
    [
      "A laptop orchestra asks concertgoers to bring spare extension leads",
      "Collectors queue for the first pocket games that trade secrets by cable",
      "Schools replace the class pen pal with a shared digital garden",
      "Shopkeepers start reserving web addresses for their grandchildren",
      "Digital map sends half a summer's tourists to the same quiet cove",
      "A pager poetry contest sets a limit of twelve digits",
      "Virtual pet boarding house opens for the winter holidays",
      "A city chess match draws a bigger audience online than in the hall"
    ],
    // 1997
    [
      "A computer beats every member of a chess club except the caretaker",
      "The phone directory adds a final blue section for email addresses",
      "A corner shop offers a paper receipt for every hour spent online",
      "Book publishers hire their first professional hyperlink checker",
      "A digital camera crosses the country by post for a group portrait",
      "Radio station puts a tiny silent camera in the studio",
      "A home computer arrives with more free software than disk space",
      "Games tournament awards a college place and a very large chair"
    ],
    // 1998
    [
      "Search site adds a button for people who have forgotten what they wanted",
      "Desktop speakers turn translucent as buyers demand to see the magnets",
      "A city of a million people registers its millionth web address",
      "Public library starts lending a portable scanner with every atlas",
      "A new pocket music player holds the whole journey to the beach",
      "Surf club begins posting wave reports from a waterproof keyboard",
      "Computer shops offer a trade-in bonus for visibly yellowed plastic",
      "Moviegoers buy tickets online and collect them from a talking wall"
    ],
    // 1999
    [
      "Retired programmers return to work for the price of a seaside holiday",
      "Insurance clerks spend January pretending it is already next January",
      "The city's oldest clock passes a computer audit without modification",
      "A website promising instant groceries buys its first bicycle",
      "Dial-up traffic falls as teenagers rediscover the last summer outdoors",
      "Music collectors trade recordings of dial tones from distant cities",
      "Midnight support crews reserve every pizza oven downtown",
      "A town rehearses New Year's Eve twice and forgets to invite the band"
    ],
    // 2000
    [
      "Midnight passes quietly except for a parking meter billing by the century",
      "Emergency generators go straight from city hall to the winter carnival",
      "Online florist sells its warehouse and keeps the bicycle",
      "Vacant web offices flood the market with bright orange chairs",
      "Camera phones catch their first blurry seaside sunsets",
      "Library loans out broadband by the hour",
      "An electronic greeting card takes twelve minutes to unfold",
      "Shoppers discover a second use for empty disc towers"
    ],
    // 2001
    [
      "Music player stores an entire record shop's jazz section",
      "A commuter builds a playlist exactly one train delay long",
      "Volunteers begin writing an encyclopedia over lunch",
      "Book club edits a digital dictionary down to pocket size",
      "Campsite offers wireless access near one particular tree",
      "Coffee shops add password boards above the sugar",
      "First online snowball fight overwhelms a college server",
      "The city retires its last talking parking meter"
    ],
    // 2002
    [
      "Phone owners pay extra to hear a duck when work calls",
      "Text messages overtake postcards at the ski resort",
      "A city bus experiments with next-stop announcements by satellite",
      "Online maps add an option to avoid steep hills",
      "Beachgoers rent waterproof bags for their digital cameras",
      "Hotel installs a printer for instant holiday postcards",
      "A game world opens its first lost-property office",
      "An online guild holds its first real winter banquet"
    ],
    // 2003
    [
      "Photo archive posts a million pictures of unlabelled relatives",
      "A family blog outsells the village newspaper at the print shop",
      "West Pier booth gains a wireless mast and a coffee hatch",
      "Commuters publish a map of open wireless networks",
      "Pocket drives earn a place beside keys at the locksmith",
      "Office staff wear the annual accounts on lanyards",
      "Game studio hires a full-time virtual weather forecaster",
      "Digital cinema sells its old reels as wedding decorations"
    ],
    // 2004
    [
      "Students vote to keep their online yearbook open all year",
      "A school reunion fills two halls and one message board",
      "An amateur radio show tops the weekly download chart",
      "Commuters subscribe to a daily audio crossword",
      "Harbor webcam becomes a surprise hit in landlocked towns",
      "Internet café starts charging by the battery charge",
      "Memory cards outsell film at the holiday counter",
      "A camera shop offers free portrait retouching for pets"
    ],
    // 2005
    [
      "A video of a folding chair breaking earns a film award",
      "Public access television moves into a cupboard with a webcam",
      "City taxis add a socket for passenger music players",
      "Satellite directions revive a long-forgotten toll bridge",
      "Festival wristbands start paying for lemonade",
      "Travelers print boarding passes on the backs of menus",
      "Toy robot learns to put away its own batteries",
      "Game shops establish an overnight queue etiquette code"
    ],
    // 2006
    [
      "Bookshop experiments with a shelf of electronic paper",
      "Rail passengers test a newspaper that updates between stations",
      "A bowling club swaps its broken lanes for motion controllers",
      "Appliance store clears a safety zone around the tennis game",
      "Tourists follow a digital treasure trail into a wedding",
      "The coast gets its first solar phone charging bench",
      "Video rental club offers movies before the mail arrives",
      "A whole season of television crosses town in a pocket"
    ],
    // 2007
    [
      "Glass phone screens create a market for gloves with one thin finger",
      "Touchscreen demonstration leaves the front row covered in fingerprints",
      "Local restaurant posts its entire menu as tiny pictures",
      "A bakery sells the first loaf reserved from a tram",
      "Joggers start publishing their routes as drawings",
      "A music festival hires a technician just for chargers",
      "Children ask why the television ignores their fingers",
      "Holiday shopping guide rates screens by winter glare"
    ],
    // 2008
    [
      "Phone software shop opens with seven different spirit levels",
      "Developers fit a tiny piano into a shirt pocket",
      "Small laptops outsell briefcases at the station",
      "A cloud storage firm moves into a disused umbrella factory",
      "Maps begin showing which streets have shade",
      "A cycling race streams live from the last bicycle",
      "Parents trade downloadable bedtime stories at the school gate",
      "Library adds a waiting list for invisible books"
    ],
    // 2009
    [
      "A phone game earns more than the billboard advertising it",
      "The district gets its first mobile repair bicycle",
      "A camera car photographs the same marching band eleven times",
      "Online map offers a pedestrian route through a bakery",
      "Beach lifeguards start posting tide alerts by text",
      "A campground bans video calls after sunset",
      "Office holiday party takes place on three kitchen screens",
      "Digital picture frames gain a physical button for grandparents"
    ],
    // 2010
    [
      "Tablet launch puts a dent in the clipboard business",
      "Museum guides swap flags for glowing slates",
      "Photographers bring back faded colors by popular demand",
      "City archive opens a collection of deliberately blurry photographs",
      "Festival installs a bicycle-powered charging tent",
      "West Pier booth gets a touchscreen tide table",
      "A drawing game sends rubber-tipped pens out of stock",
      "A toy catalog fits inside its own cover"
    ],
    // 2011
    [
      "Phones learn the difference between rain and drizzle",
      "Voice assistant mistakes a grocery list for a poem",
      "Kitchen-table inventors sell a thousand clocks before building one",
      "A public pledge drive rescues a discontinued keyboard",
      "A drone films a wedding from the wrong side of a hedge",
      "Remote pilots form a model aircraft rescue club",
      "Cloud outage gives a town an unexpected paper holiday",
      "A corner shop begins offering receipt backups on paper"
    ],
    // 2012
    [
      "Pedometer league investigates an exceptionally active family dog",
      "The office step contest makes the stairs a traffic hazard",
      "A library printer makes its own replacement handle",
      "Local tailor begins printing buttons on demand",
      "Virtual beach headset sells out in a rainy resort",
      "A museum lends goggles for a tour of vanished streets",
      "Schoolchildren build a computer inside a biscuit tin",
      "A credit-card computer powers the winter light parade"
    ],
    // 2013
    [
      "Watchmakers add a charging drawer to the bedside table",
      "A wrist display politely asks a conductor to sit down",
      "Delivery aircraft makes a successful landing in a laundry basket",
      "Rooftop gardens welcome the first airborne seed orders",
      "Self-portrait boom revives the pocket mirror",
      "Art museum opens a gallery for photographs of visitors",
      "An online game fills the town arena with spectators",
      "Sports desk hires a commentator fluent in game maps"
    ],
    // 2014
    [
      "Kitchen speaker orders twenty lemons during a cooking show",
      "A talking lamp wins the silent auction",
      "Online repair guide reaches its millionth tiny screw",
      "Hardware store introduces a tool library for sealed gadgets",
      "A trail camera catches a squirrel taking a portrait",
      "City park tests benches that display the pollen count",
      "Streaming catalog adds a button for choosing at random",
      "A neighborhood screens the same film on every window"
    ],
    // 2015
    [
      "A wristwatch becomes the smallest ticket accepted on the railway",
      "Transit gates acquire a second reader at elbow height",
      "Virtual furniture shop sells a real measuring tape",
      "Headset users request a warning before reaching the sofa",
      "Beach umbrella rental includes an hour of solar power",
      "A boat crosses the lake following a phone drawing",
      "Repair café opens a special desk for tangled headphones",
      "Wireless earbuds revive the single-ear lost-property drawer"
    ],
    // 2016
    [
      "Software learns a board game and invents an unpopular opening",
      "A strategy club hires a machine as its practice opponent",
      "Goggle arcade offers a spotter with every ticket",
      "School gym hosts a field trip to a simulated volcano",
      "Treasure game sends crowds to the town's smallest monument",
      "Parks department appoints a keeper of imaginary creatures",
      "A smart kettle joins the office message group",
      "Household appliances vote to postpone a software update"
    ],
    // 2017
    [
      "Phone shop opens a listening room for headphone adapters",
      "A missing socket sparks a cable collecting boom",
      "City streetlights begin reporting their own burnt bulbs",
      "A neighborhood builds a weather network from spare phones",
      "Translation earpiece turns a fish market into a poetry reading",
      "Museum lends talking badges in twenty local dialects",
      "A repair club fashions a phone stand from its last manual",
      "Toy makers return to paper instructions after a server jam"
    ],
    // 2018
    [
      "Sleep trackers register a restless night at the mattress fair",
      "An alarm clock learns to wait for the end of a dream",
      "A library opens a cupboard of borrowable household sensors",
      "Residents use pocket monitors to map the quietest streets",
      "Electric bicycles trade hill warnings over shortwave radio",
      "A scooter fleet gathers outside the only free charging point",
      "Foldable display survives winter inside a coat pocket",
      "A flexible screen wins a prize at the paper craft fair"
    ],
    // 2019
    [
      "The first folding phone case gets a hinge of its own",
      "Designers turn an old wallet into a double screen",
      "A game streams to every desk in the municipal waiting room",
      "Commuters play the same match across three train changes",
      "West Pier booth becomes a charging station for humming ferries",
      "The harbor tests a battery exchange for fishing boats",
      "Online archive saves a generation of forgotten home pages",
      "A museum opens its first gallery of defunct login sounds"
    ],
    // 2020
    [
      "Kitchen tables become the city's largest office district",
      "A furniture shop rents tidy backdrops by the week",
      "Video calls revive the art of the handwritten sign",
      "A school choir records one voice at a time",
      "A remote summer camp mails everyone a pine cone",
      "Theater streams a play performed in adjacent windows",
      "Webcam shortage brings old pocket cameras out of retirement",
      "An office holds a retirement party for its conference table"
    ],
    // 2021
    [
      "Chip shortage makes a broken printer worth more in pieces",
      "A factory trades spare controllers for a winter of coffee",
      "Repair network keeps public computers running with donated boards",
      "Builder fits a library terminal inside an old ticket machine",
      "Outdoor office rents desks by the square foot of shade",
      "Park installs the city's longest weatherproof extension lead",
      "Delivery robot learns to wait behind a snowplow",
      "The winter market paints tiny lanes for delivery carts"
    ],
    // 2022
    [
      "Neighborhood solar roofs start trading spare afternoon power",
      "An old cinema heats its lobby with a server cabinet",
      "A drawing program invents a bicycle with five pedals",
      "Design contest adds a category for impossible kitchen utensils",
      "Students build a pocket translator for birds at the lake",
      "Game studio records an entire forest for one quiet scene",
      "A writing machine wins a prize for the longest apology",
      "Library introduces a shelf for books with disputed authorship"
    ],
    // 2023
    [
      "A talking search box recommends a restaurant that closed in 1986",
      "City museum offers tours led by an argumentative archive",
      "The repair district elects a common charging plug",
      "A hardware stall melts obsolete connectors into a park bench",
      "Lightweight goggles put street signs above the summer crowd",
      "Tourists rent subtitles for the open-air opera",
      "Local paper starts stamping photographs with camera receipts",
      "School debate club assigns a machine both sides of a motion"
    ],
    // 2024
    [
      "School opens a room where every device works offline",
      "A hand-cranked network serves the valley during a blackout",
      "A voice double takes the night shift at the speaking clock",
      "Radio drama gives a talking elevator its own credit",
      "The city tests crossing signals felt through a wristband",
      "Silent festival transmits three dances through the floor",
      "Electronic shelf labels join a storewide spelling contest",
      "A corner shop gives its price screens a weekly day off"
    ],
    // 2025
    [
      "Home assistants learn to ask before buying milk",
      "A home robot folds its first fitted sheet",
      "The city opens a lending library for repair tools",
      "A chip factory moves into an old wool mill",
      "A solar jacket powers a seaside radio show",
      "West Pier booth grows a tiny rooftop garden",
      "A silent keyboard wins the night shift vote",
      "Memory prices bring back the family file cabinet"
    ],
    // 2026
    [
      "Window glass learns to display the weather",
      "A pocket projector finds a market in blank walls",
      "An open workshop prints a replacement tram bell",
      "The repair district launches a spare parts exchange",
      "School buses carry overnight data between villages",
      "Rural libraries share a traveling server",
      "A concert crowd votes to keep one song unrecorded",
      "Quiet cafés start checking smart glasses at the door"
    ],
    // 2027
    [
      "A commuter ferry runs on yesterday's return trips",
      "Old car batteries power the night market",
      "A chess player moves a pawn by looking at it",
      "Neural headband learns three kinds of hesitation",
      "Public fountains begin broadcasting cooling maps",
      "A heat wave moves the computing fair underground",
      "An archive opens its first shelf of digital smells",
      "A kitchen printer wins a prize for uneven biscuits"
    ],
    // 2028
    [
      "A wristband translates the station clock into taps",
      "Silent cinema returns with vibrating seats",
      "A robot orchestra elects a human triangle player",
      "Theater hires a technician to tune the floor",
      "A bridge starts reporting loose bicycle bells",
      "A commuter tunnel gets its own weather channel",
      "Schoolchildren design a computer made to come apart",
      "Hardware store offers screws sorted by decade"
    ],
    // 2029
    [
      "A paper battery powers a postcard across the bay",
      "Library cards gain a week of emergency power",
      "A thought cursor passes the moving train test",
      "Neural typing club adopts a rule about sneezing",
      "West Pier opens a tide-powered computer room",
      "A floating market tests waterproof receipts",
      "A family buys back its first home network",
      "The decade closes with a record market for switches"
    ],
    // 2030
    [
      "City declares a weekly hour without recommendations",
      "A music service lets listeners get lost again",
      "Museum exhibits a working cloud in a glass cabinet",
      "A desk computer hosts an entire neighborhood",
      "Ferry passengers borrow translation collars",
      "A beach concert offers captions on the fog",
      "The first silent spelling bee ends in a tie",
      "A neural orchestra gives its conductor a pause switch"
    ],
    // 2031
    [
      "A tram driver designs a glove for feeling traffic",
      "Commuters share a map of streets without signals",
      "A public archive adopts etched steel index cards",
      "A hand press prints instructions for rebuilding itself",
      "Sailboats trade wind reports through their rigging",
      "A lighthouse streams its beam inland",
      "A sleep mask learns to ignore the family cat",
      "A dream diary gets a physical lock"
    ],
    // 2032
    [
      "A school teaches handwriting to neural typists",
      "Stationers sell pencils with a lifetime offline guarantee",
      "Chess league introduces a spectator thought barrier",
      "A silent auction accepts bids by deliberate blink",
      "A neighborhood buys the afternoon shade above its roofs",
      "Market traders accept surplus power as change",
      "The winter fair lights up on stored July sunshine",
      "An old server heats the public skating pavilion"
    ],
    // 2033
    [
      "A street terminal celebrates fifty repairs",
      "West Pier booth regains its brass token slot",
      "A shipyard launches a floating electronics school",
      "Repair apprentices qualify by rebuilding a radio blindfolded",
      "A ferry ticket holds a full local map",
      "A city network goes to sea on a tide buoy",
      "A thought painter opens an exhibition of second drafts",
      "An electronic choir performs a breath in twelve parts"
    ],
    // 2034
    [
      "The city opens a museum of obsolete gestures",
      "A swipe earns a place in the dance archive",
      "A neural keyboard adds a key for reconsidering",
      "A writing club sets a record for patient silence",
      "A solar kite keeps the coast library online",
      "Beach huts trade computing time after sunset",
      "A toy computer comes with plans for its successor",
      "A school rebuilds its first lab from memory"
    ],
    // 2035
    [
      "Radio club rents the whole ballroom for its sixtieth fair",
      "A rebuilt kit computer reads a tape from 1975",
      "The oldest electronic letter in town gets a reply",
      "A library retires its first soldering iron after sixty years",
      "West Pier phone connects a call to a passing satellite",
      "A floating workshop docks beside the original parts market",
      "The city packs a working computer into a time capsule",
      "A new computer club holds its first meeting in a garage"
    ]
  ];

  function news(input) {
    const c = context(input);
    return ticker[c.year - 1975][2 * (c.turn % 4) + roll(c.seed, c.turn + 40, 2)];
  }

  globalThis.Stories = { review, event, rival, news };
}());

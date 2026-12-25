(() => {
  "use strict";

  // Same one-based order as Cast.people. Backfires are heard by a
  // different circle from the one where the correction was posted.
  const voices = [null,
    { // moss
      origin: "pond desk got “{seed}” duck printed “{claim}”",
      pass: "duck just called it in. “{story}” going to print wet.",
      arrive: "a copy from {from} just washed up. “{story}” duck wants page one.",
      doubt: "the duck’s second source is his reflection. who saw the original?",
      backfire: "got the denial from {from}. the ink ran. all that’s left is the headline and now they believe it.",
      correct: "pond paper retracts. {truth} trouble is, the old headline floats.",
      context: "pinned the first edition above the waterline. {clue}",
      slow: "holding the presses. duck’s sitting on the send key.",
      quiet: "no takers for the story. duck’s gone back to doing the crossword."
    },
    { // wisp
      origin: "first beep … “{seed}” second beep … “{claim}”",
      pass: "after the beep there’s this tiny voice going “{story}”",
      arrive: "a message from {from} at 3:03 … “{story}” i played it twice",
      doubt: "… why does every witness take a breath in exactly the same place?",
      backfire: "tape from {from} ran out before the denial. now they believe the bit it tried to erase.",
      correct: "i take it back. {truth} … i wish i could take back the replay too.",
      context: "saved the whole message this time … {clue}",
      slow: "turned off playback. can we leave a little silence after the beep",
      quiet: "nobody’s asking for that message anymore … you can hear the sea in here"
    },
    { // miso
      origin: "inside my box “{seed}” on the lid “{claim}”",
      pass: "“{story}” found it in the bottom of my box. it’s mine now.",
      arrive: "new box from {from}. “{story}” i’m keeping the packing peanuts.",
      doubt: "six minutes and nobody’s claimed this quote. suspicious even for me.",
      backfire: "sat on the word FALSE in the note from {from}. now everyone thinks it’s proof.",
      correct: "fine. i was wrong. {truth} they’re still copying the rumor off the lid.",
      context: "dug out the label. you can look. {clue}",
      slow: "sitting on the forward button for a bit. warm.",
      quiet: "nobody believes it. i’ve put the story in a box inside another box."
    },
    { // daisychain
      origin: "I planted “{seed}” How did I grow “{claim}”",
      pass: "“{story}” I’ll put a copy by the spare keys in case anyone misses it.",
      arrive: "Someone from {from} left this under my flowerpot. “{story}”",
      doubt: "I peeled up a corner of that poster. Why’s there another sentence underneath?",
      backfire: "{from} crossed it out. From the bus it looks underlined. Now people believe it.",
      correct: "I was wrong. {truth} Oh dear, they’re taking cuttings of the old story.",
      context: "I put the first post where everyone can see it from the bus. {clue}",
      slow: "Let’s stop handing out leaflets until the next bus comes.",
      quiet: "Everyone’s let that story go. I’ve planted sweet peas where the poster was."
    },
    { // patch
      origin: "Input. “{seed}” Printer output. “{claim}”",
      pass: "Ticket received. “{story}” Sending to every printer with a pulse.",
      arrive: "Incoming ticket from {from}. “{story}” Priority raised by a toaster.",
      doubt: "Ran a diagnostic. All the witnesses have the same serial number.",
      backfire: "Bug report. Preview cuts off the denial from {from}. Readers accept the rumor as a system notice.",
      correct: "Ticket resolved. {truth} Side effect detected. Quoting the bug copies it.",
      context: "Restored original input. {clue}",
      slow: "Repost queue paused. Please enjoy this small rotating circle.",
      quiet: "Zero believers. Routing all further copies to the municipal shredder."
    },
    { // crumb
      origin: "[Order] “{seed}” [What the cook heard] “{claim}”",
      pass: "“{story}” says the cook. [The entire diner turns to table four.]",
      arrive: "[Enter a waiter from {from}, out of breath.] “{story}”",
      doubt: "Wait. Who wrote that line? It’s in the play but it’s missing from the order.",
      backfire: "Tonight’s show from {from}. Act I, the rumor. Act II, the correction. They left at intermission believing Act I.",
      correct: "[The cook takes it back.] {truth} [Offstage, the old line gets an encore.]",
      context: "Found the first draft on the back of an order. {clue}",
      slow: "[The cook closes the hatch on a very long line of messengers.] Intermission.",
      quiet: "[The last believer exits. The cook finally gets to eat.]"
    },
    { // bunnyhop
      origin: "you said “{seed}” my invite says “{claim}” UH",
      pass: "wait “{story}” WHO’S TELLING THE PICNIC CHAT. okay i did",
      arrive: "train just got in from {from} and EVERY CARRIAGE is saying “{story}”",
      doubt: "hold on did anyone actually get the invite or did we all just see my reply",
      backfire: "{from} said DO NOT FORWARD and everyone forwarded it!! now they think it’s happening",
      correct: "MY BAD!! {truth} wait did i just send the rumor to the whole train again",
      context: "everyone gather round the ORIGINAL please!! {clue}",
      slow: "PAWS OFF SEND. quick picnic break while we check",
      quiet: "zero hands up for that story!! who wants the last sandwich"
    },
    { // mort
      origin: "In life, “{seed}” On the headstone, “{claim}”",
      pass: "“{story}” I’ll see what the florist can do at this hour.",
      arrive: "The evening edition of {from} just reached the chapel. “{story}”",
      doubt: "I hesitate to order a wreath on the strength of a cropped photograph.",
      backfire: "The retraction from {from} gave the rumor a lovely second life. It has new admirers.",
      correct: "I retract. {truth} May the rumor rest in peace despite the publicity.",
      context: "A few words from the very first edition. {clue}",
      slow: "A moment of silence, please. That includes the photocopier.",
      quiet: "Here lies a rumor, survived by no believers and one very tasteful wreath."
    },
    { // pip.fm
      origin: "“{seed}” ♪ ding dong ♪ Did I hear “{claim}”",
      pass: "♪ ding dong ♪ “{story}” Please repeat this down the platform.",
      arrive: "Now arriving from {from}, a very important announcement. “{story}”",
      doubt: "Would the owner of the original announcement kindly come to the booth?",
      backfire: "The train drowned out “false.” Passengers took the correction from {from} as confirmation.",
      correct: "Disregard my announcement. {truth} Oh. Is this mic live on every platform?",
      context: "Passengers, please read the original on the departures board. {clue}",
      slow: "All connecting announcements are delayed. Even the little ding.",
      quiet: "The rumor has left the station with no passengers aboard. ♪"
    },
    { // morel
      origin: "“{seed}” went in. we voted. “{claim}” came out",
      pass: "word from beneath the footpath. “{story}” passing it root to root",
      arrive: "the roots under {from} are humming “{story}” motion to hum along?",
      doubt: "we followed every root back. did we just vote on our own echo?",
      backfire: "{from} voted to bury the rumor. the minutes reached fresh roots who voted to believe it.",
      correct: "we withdraw the motion. {truth} now the minutes are spreading it again.",
      context: "we put the first post where every root can reach it. {clue}",
      slow: "motion to stop passing it root to root for a bit. motion carried",
      quiet: "all caps accounted for. no votes for the rumor. back to making soil"
    },
    { // orbit
      origin: "First orbit, “{seed}” Second orbit, “{claim}”",
      pass: "“{story}” I’ve circled the date. I’ve circled the whole planet.",
      arrive: "The light from {from} finally got here. “{story}”",
      doubt: "I’ve seen this come round twice. Does anyone have the first sighting?",
      backfire: "The denial from {from} sent it round again. People counted the second lap as a second witness.",
      correct: "Crossing it out of my diary. {truth} Quoting it gives it another orbit.",
      context: "I turned the sky back to the first post. {clue}",
      slow: "Holding the next transmission for half a rotation. Give the facts time to catch up.",
      quiet: "It came round one last time. Nobody looked up."
    },
    { // biscuit
      origin: "you threw “{seed}” i fetched “{claim}” good?",
      pass: "“{story}” ran all the way here to tell you. still got your lunch too",
      arrive: "ran here from {from} with “{story}” did i get here first did i",
      doubt: "i followed the scent of that story and it led back to my own tail",
      backfire: "{from} sent it back marked WRONG. i chewed the tag off. now they believe it",
      correct: "i got it wrong. {truth} oh no i fetched the old story with it",
      context: "found the first post!! little bit wet sorry. {clue}",
      slow: "put the story down. staying. staying. can i have a treat",
      quiet: "nobody believes it anymore so i buried it beside my good stick"
    },
    { // velvet
      origin: "side A “{seed}” flip the tape … “{claim}”",
      pass: "“{story}” dropping that between tracks while i’ve got the whole pool here",
      arrive: "fresh bootleg from {from}. “{story}” the deep end knows all the words",
      doubt: "same little scratch on every copy. who’s got the master?",
      backfire: "{from} played it to debunk it. they sampled the hook and now the deep end believes it",
      correct: "pulling that track. {truth} the rumor still gets a spin every time i explain.",
      context: "listen to the bit before the beat drops. {clue}",
      slow: "taking it out of the rotation for a minute. let the echo die down",
      quiet: "nobody’s buying that story anymore. just the squeak of the ladder now"
    },
    { // diskette
      origin: "First draft. “{seed}” FINAL_v2. “{claim}”",
      pass: "“{story}” Saved under FINAL. Deleted a vowel to make room.",
      arrive: "Recovered an attachment from {from}. “{story}” That’s my last kilobyte.",
      doubt: "Every copy has the same typo. Can I see the file before the crop?",
      backfire: "The correction from {from} got saved as a thumbnail. Just the rumor fits. Now it looks verified.",
      correct: "Reverted. {truth} The edit history still gives away a free copy of the rumor.",
      context: "Pinned the oldest file, right down to the last space. {clue}",
      slow: "Auto-copy disabled while I compare timestamps. 11 KB should do it.",
      quiet: "Zero believers. Moved the rumor to Trash. Kept the typo."
    },
    { // peachpit
      origin: "table one said “{seed}” table two heard “{claim}”",
      pass: "“{story}” babe i told one table and now the tables are pushing themselves together",
      arrive: "someone from {from} slid me a folded napkin. “{story}” babe who else knows",
      doubt: "those two witnesses are sharing a milkshake. can we get a third opinion",
      backfire: "{from} whispered that it was false. now everyone thinks it’s a real secret because they whispered",
      correct: "babe i take it back. {truth} i told one booth and now the whole room knows the rumor",
      context: "sat the original right next to the copy. look. {clue}",
      slow: "seating the two biggest gossips at separate tables until we sort this out",
      quiet: "nobody fell for it in the end. those two did fall for each other though"
    },
    { // sloane
      origin: "Letter enclosed. “{seed}” Postscript. “{claim}”",
      pass: "“{story}” I’ve a whole bag of these. Mind the damp corner.",
      arrive: "Postmarked {from}. “{story}” I only stopped twice on the way here.",
      doubt: "The postmark’s newer than the news. May I see the first envelope?",
      backfire: "{from} mailed a denial. They kept the envelope with the rumor on it as proof.",
      correct: "Please disregard my last letter. {truth} I fear I’ve mailed the rumor twice.",
      context: "At last, the very first letter. {clue}",
      slow: "I’ll take the long way with the next batch. Plenty of time to check the address.",
      quiet: "No believers left at this address. Returned to sender with a little silver trail."
    },
    { // finn
      origin: "Fine print, “{seed}” Big print, “{claim}”",
      pass: "“{story}” Taking preorders for the commemorative mug.",
      arrive: "Just in from {from}. “{story}” Can I put you down for a dozen mugs?",
      doubt: "I’ll put a coin on it when somebody shows me an itemized receipt.",
      backfire: "{from} printed a denial on the bottom of the mugs. Everyone trusts the rumor on the front.",
      correct: "Refunds all round. {truth} Every refund comes with a copy of the old ad. Oops.",
      context: "Here’s the original receipt. Check the fine print. {clue}",
      slow: "Putting a temporary hold on all reprints. Keep your receipt.",
      quiet: "No buyers for that story. I’m drinking out of 600 identical mugs."
    },
    { // hexley
      origin: "I cast “{seed}” The mirror said “{claim}”",
      pass: "“{story}” The mirror said it first. I merely gave it a little volume.",
      arrive: "The mirror’s tuned to {from} again. “{story}” Splendid diction.",
      doubt: "Three identical witnesses? I know a duplication spell when I see one.",
      backfire: "{from} read it aloud to break the spell. More people believe it now. Wrong spell.",
      correct: "I undo my words. {truth} Ah. Even a counterspell repeats the incantation.",
      context: "The revealing spell worked. Here’s the missing bit. {clue}",
      slow: "A brief binding spell on the copy quill. Mind your sleeves.",
      quiet: "No believers left. The spell wore off. The cupboard’s still a horse."
    },
    { // zipzap
      origin: "Earth text. “{seed}” Translation. “{claim}”",
      pass: "New entry in my Earth guide. “{story}” Is a towel customary?",
      arrive: "Transmission from {from} translated at last. “{story}” Is this courtship?",
      doubt: "Is it an Earth custom to cite the person standing right behind you in a circle?",
      backfire: "The guide from {from} says it’s false. Visitors think getting into the guide makes it true.",
      correct: "Guide amended. {truth} How odd. The errata page teaches visitors the rumor.",
      context: "Earth guide, first edition. Read this before boarding. {clue}",
      slow: "I’ve paused the relay home while I look up the Earth word for evidence.",
      quiet: "Earth custom recorded. A story disappears when the last person stops believing it."
    },
    { // ember
      origin: "the wish was “{seed}” the icing says “{claim}”",
      pass: "“{story}” passed a light down the counter so everybody could read it",
      arrive: "a spark blew in from {from}. “{story}” now the whole counter’s glowing",
      doubt: "can we hold the paper up to a candle? i think there’s a line missing",
      backfire: "{from} lit up the rumor to show the mistake. now they believe it. nobody saw the tiny arrow",
      correct: "i take it back. {truth} trying to blow out the rumor just spread the sparks",
      context: "held the first post up to the light for you. {clue}",
      slow: "cupping my hands round this one till the wind drops. no more sparks for a bit",
      quiet: "last little spark went out. nobody’s asking me to light it again"
    }
  ];

  // A directed hold catches the copy addressed to a particular circle.
  // Local copies can still circulate, even while the route is closed.
  const heldLines = [null,
    "duck has eaten the dispatch for {to}. last seen looking very innocent.",
    "you’ve reached {to} … no you haven’t … leave it after the tone.",
    "Found. One outgoing envelope marked {to}. In storage until further notice.",
    "the path to {to} is resting. taking the little arrows inside before it rains.",
    "Delivery to {to} paused. For once, turning it off was the plan.",
    "[Ticket for {to}] Keep under the lamp. Do not ring the bell.",
    "wait why did the whole relay to {to} stop at MY chair",
    "Here lies the express line to {to}. Briefly. Flowers unnecessary.",
    "♪ attention please ♪ the next announcement for {to} is staying right here.",
    "we voted to let this one compost for a bit. sorry {to}.",
    "Signals bound for {to} are in a holding orbit. Plenty of legroom up here.",
    "i was supposed to take this to {to} but someone said STAY. still staying.",
    "the tape to {to} is on pause. it’s making that nice little hum.",
    "Dispatch for {to} saved to Drafts. First time I’ve used that folder.",
    "please tell {to} the delivery is off. actually how are we telling them",
    "To {to}, a letter I am not sending. Love, the person at the window.",
    "Clause 4. An arrow pointing at {to} does not constitute delivery.",
    "I put a very small sleep spell on the road to {to}. Don’t step on it.",
    "EARTH CUSTOM. Sometimes a message for {to} stays on this side of the sky.",
    "put the envelope for {to} under the cake stand. all the crumbs can vouch for me."
  ];

  const openings = [
    "first ripple, “{seed}” now the pond paper says “{claim}”",
    "Before midnight I heard “{seed}” By the next shift it was “{claim}”",
    "Found two labels on the same box. “{seed}” and “{claim}”",
    "It went into the kitchen as “{seed}” Came out the hatch as “{claim}”"
  ];
  const places = ["by the reeds", "on the night wire", "at the returns desk", "in the lunch line"];
  const callbacks = [
    "last ripple was “{heard}” this one from {from} says “{story}”",
    "I taped “{heard}” Now {from} is playing “{story}”",
    "Old label, “{heard}” New label from {from}, “{story}”",
    "We ordered “{heard}” but {from} just served us “{story}”"
  ];

  // Four early retellings and four late embellishments per case. Rotate
  // the speakers through each set so adjacent feeds tell different versions.
  const retellings = [
    [/^The Moon Club is closing on Friday\.?$/i,
      "Friday is the Moon Club’s last dance.", "Moon Club shuts at moonrise this Friday.",
      "The Moon Club’s taking down the disco ball.", "Last Friday ever at the Moon Club!",
      "The Moon Club sold its last mirror tile.", "Friday’s last dance is invitation only.",
      "The moon’s keeping the club sign as a souvenir.", "They’ll switch off the moon after the last song."],
    [/^The moon has been hired as the new club DJ\.?$/i,
      "The moon’s on the decks tonight.", "Moon DJ set starts at moonrise.",
      "The club hired the moon for the late shift.", "The moon’s taking requests after dark.",
      "The moon plays one long set every month.", "They built a DJ booth with its own tide.",
      "The moon’s first record went platinum.", "The moon wants two turntables and an eclipse."],
    [/^Silver shoes are compulsory at the moon party on Friday\.?$/i,
      "Friday’s moon party is silver shoes only.", "Moon party guests must shine from the ankles down.",
      "They’ll check your shoes at the moon door.", "Friday dress code just changed to silver feet.",
      "The moon party’s renting out silver slippers.", "Only mirror heels get you into the moon party.",
      "They’re turning away gold shoes at the door.", "All the silver shoes sold out before moonrise."],
    [/^The library has banned ghosts\.?$/i,
      "Ghosts have to hand in their library cards.", "No haunting the stacks after hours.",
      "The library’s put up a NO GHOSTS sign.", "Ghosts can only use the book drop now.",
      "Even the ghost stories have been evicted.", "The library’s checking for reflections.",
      "The ghost librarian has to work from home.", "They’ve bricked up the library’s ghost door."],
    [/^The pond’s last umbrella maker has retired\.?$/i,
      "The umbrella stall is closing for good.", "Last chance for a handmade pond umbrella.",
      "No more tiny umbrellas after this rain.", "The umbrella maker’s packing up the stall.",
      "The last umbrella is going to auction.", "There’s a waiting list for dry lily pads.",
      "They’re turning the umbrella stall into a shrine.", "The pond has to share one last umbrella."],
    [/^A standing ovation in the park is scheduled for noon\.?$/i,
      "Meet under the big tree at noon to clap.", "The whole park’s rehearsing for noon.",
      "They need an audience at noon sharp.", "The park’s reserved for applause at noon.",
      "The park has hired professional clappers.", "The encore’s scheduled for twelve oh five.",
      "They’ve sold out of front row branches.", "Even the quiet trees have to clap at noon."],
    [/^There’s a hidden island on every piece of toast\.?$/i,
      "Every toaster prints a secret island map.", "Check both sides of your toast for islands.",
      "Every slice has its own little coastline.", "The island shows up when the butter melts.",
      "Someone sailed to the island on a crust.", "The toast islands have their own tiny ferry.",
      "The island is selling plots by the crumb.", "Burnt toast means a volcano on the island."],
    [/^The goodbye train leaves tonight\.?$/i,
      "Goodbye train at dusk. Bring a hankie.", "Last call for the goodbye train tonight.",
      "They’re clearing the platform for goodbyes.", "The goodbye train is a one-way service.",
      "The goodbye train only stops if you wave.", "There’s a waiting list for window seats.",
      "The last carriage is just for long goodbyes.", "They’re selling tickets to wave at the train."],
    [/^The machine at the station has gone missing\.?$/i,
      "The station vending machine ran away.", "The snack machine’s missing from the platform.",
      "They’ve put up missing machine posters.", "The vending machine left a trail of coins.",
      "Someone saw the snack machine board a train.", "The machine bought a one-way ticket.",
      "The machine sent a postcard from the coast.", "There’s a reward for the last bag of crisps."],
    [/^The entire evening concert has been rained off\.?$/i,
      "Tonight’s concert is off. Wet stage.", "The rain washed out the whole set.",
      "Even the opening act’s been cancelled.", "The band packed up at the first drop.",
      "They’re refunding tickets in rain checks.", "The orchestra pit is a swimming pool now.",
      "The piano just floated past the box office.", "They’re rescheduling for the first dry year."],
    [/^The mountains will be closed for a day off\.?$/i,
      "The mountains are taking tomorrow off.", "All summits closed for a rest day.",
      "No climbing until the mountains wake up.", "The last trail closes at bedtime.",
      "Someone tucked the foothills in for the night.", "The peaks have asked for a long weekend.",
      "They’re rolling up the trails for storage.", "The mountains left a postcard in the valley."],
    [/^Pigeons have taken over the morning commute\.?$/i,
      "The morning trains are run by pigeons.", "A pigeon’s checking tickets at the gate.",
      "The commuter map is in pigeon now.", "The first train leaves at the first coo.",
      "Morning fares are payable in crumbs.", "The express is skipping every stop with a cat.",
      "Every commuter now gets a window ledge.", "The rush hour trains are flying in formation."],
    [/^Every spoon must pass a taste test at the diner\.?$/i,
      "The diner’s inspecting every spoon.", "Soup spoons need a tasting permit now.",
      "All spoons report to the kitchen for testing.", "The diner’s giving spoons a flavor exam.",
      "Three spoons failed on a technicality.", "The best spoon got a little gold sticker.",
      "The ladles have asked for a separate exam.", "The diner’s hiring an official spoon taster."],
    [/^Someone installed a giant cooling fan under the pier\.?$/i,
      "There’s a huge fan under the boardwalk.", "The pier has a new cooling system.",
      "That hum is the fan below the pier.", "Someone saw the giant fan switch on at high tide.",
      "The pier fan is blowing boats out to sea.", "There’s a dial under the pier marked GALE.",
      "They’re cooling the whole ocean with one fan.", "The pier fan takes a week to spin down."],
    [/^All borrowed dreams must be returned before sunrise\.?$/i,
      "All library dreams are due at dawn.", "Return your dreams before the sun comes up.",
      "The dream drop closes at first light.", "No overnight renewals on borrowed dreams.",
      "Late dreams cost a whole night’s sleep.", "Even daydreams count toward the dawn deadline.",
      "They’re sending alarm clocks to late borrowers.", "The dream queue goes halfway round the block."]
  ];

  const customCases = [
    [/^Official bulletin • (.+) night starts at the pond this Friday\.$/i,
      "night is on for Friday.", "night starts at sunset.", "night has a dress code.", "night is taking bookings.",
      "night sold out in minutes.", "night has a secret guest.", "night needs a bigger pond.", "night is going weekly."],
    [/^The entire Night Shift just voted for “(.+)”\.$/i,
      "won the vote.", "got every vote.", "passed in one ballot.", "won by a landslide.",
      "is the new night anthem.", "gets its own holiday.", "is law after dark.", "won the recount too."],
    [/^The lost property desk has a file on “(.+)”\.$/i,
      "has a case number.", "is on file.", "got a folder of its own.", "made the desk log.",
      "fills three filing cabinets.", "is in the vault.", "has a sealed appendix.", "has a whole shelf now."],
    [/^Today only • “(.+)” is on the menu at the food court\.$/i,
      "is the daily special.", "comes with fries.", "is on the lunch menu.", "is served till dusk.",
      "sold out before lunch.", "has a secret sauce.", "won a golden fork.", "has a queue down the block."]
  ];

  function retell(claim, turn, circle) {
    if (!turn) return headline(claim);
    const set = retellings.find(([cue]) => cue.test(claim));
    const late = turn > 4;
    const offset = (circle + turn - 1) % 4;
    const index = (late ? 5 : 1) + offset;
    if (set) return set[index];

    // Keep the user's subject literal, even when it contains template
    // syntax. Other cases without a recognized frame mutate attribution.
    for (const entry of customCases) {
      const match = claim.match(entry[0]);
      if (match) return "‘" + clip(match[1], 29) + "’ " + entry[index];
    }
    const labels = late
      ? ["Final notice", "Confirmed twice", "Front page", "Official copy"]
      : ["Just heard", "Word going round", "Someone saw it", "Second report"];
    return labels[offset] + " · " + claim;
  }

  function clean(value) {
    return typeof value === "string" ? value.slice(0, 512)
      .replace(/[<>]/g, c => c === "<" ? "‹" : "›")
      .replace(/[\s\u0000-\u001f\u007f-\u009f]+/gu, " ")
      .replace(/[\u200b\u202a-\u202e\u2066-\u2069]/g, "")
      .replace(/[\ud800-\udfff]/gu, "").trim() : "";
  }

  function clip(value, limit) {
    if (value.length <= limit) return value;
    const head = value.slice(0, limit - 1).replace(/[\ud800-\udbff\u200d]+$/, "");
    const whole = head.replace(/\s+\S*$/u, "");
    return (whole.length >= head.length * 0.6 ? whole : head) + "…";
  }

  // Keep the part after a long custom subject, e.g. “is on the menu”.
  function headline(claim) {
    const event = claim.match(/^(Official bulletin • )(.+)( night starts at the pond this Friday\.)$/i);
    if (event && claim.length > 64) return "Official bulletin • " + clip(event[2], 23) + " night this Friday.";
    const value = claim.replace(/“(.+)”/u, (quote, topic) => {
      const room = 64 - (claim.length - quote.length) - 2;
      return "‘" + clip(topic, Math.max(12, room)) + "’";
    });
    return clip(value, 64);
  }

  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  // User text is only ever inserted once, as data. Trim excerpts first
  // to make room for the punch line and the closing quotation mark.
  function render(pattern, fields) {
    const fill = () => pattern.replace(/\{(\w+)\}/g, (_, key) => fields[key]);
    let text = fill();
    if (text.length <= 160) return text;
    fields = { ...fields };
    for (const key of ["seed", "heard", "story", "claim", "clue", "truth"]) {
      if (!pattern.includes("{" + key + "}")) continue;
      fields[key] = clip(fields[key], Math.max(12, fields[key].length - (text.length - 160)));
      text = fill();
      if (text.length <= 160) return text;
    }
    return clip(text, 160);
  }

  // Match a template by its longest fixed phrase. A different subject or
  // sender alone shouldn't make a familiar joke count as a new one.
  function choose(patterns, fields, previous) {
    let fallback;
    for (const pattern of patterns) {
      const line = render(pattern, fields);
      if (previous.includes(line)) continue;
      fallback ||= line;
      const hook = pattern.split(/\{\w+\}/g).reduce((a, b) => a.length > b.length ? a : b);
      if (!previous.some(text => text.includes(hook))) return line;
    }
    return fallback || render(patterns[0], fields);
  }

  function post({ circle, turn, actor, type, caseData = {}, believers, cleared,
    gained, lost, from, hold = null, prior = [] }) {
    const { people, circles } = globalThis.Cast;
    const person = people[actor];
    if (hold) return render(heldLines[actor], {to: circles[hold.to]});
    const friend = people[person.friend], rival = people[person.rival];
    const seed = clean(caseData.seed) || "the original post";
    const claim = clean(caseData.claim) || seed;
    const source = clean(caseData.source) || "the author";
    const fact = clean(caseData.truth) || "The original doesn’t support that version.";
    const truth = /[.!?…。！？]$/u.test(fact) ? fact : fact + ".";
    const clue = clean(caseData.clue) || truth;
    const altered = clean(caseData.altered).replace(/[.!?]+$/, "") || "The wording changed";
    const previous = prior.map(clean);
    const last = previous.at(-1) || "";
    const salt = hash([seed, claim, circle, turn, actor, type, believers, cleared, gained, lost, from, last].join("|"));
    const story = clip(retell(claim, turn, circle), 64);
    // Only echo an actual retelling. Clues and denials can also contain
    // quotation marks, and are never evidence of another share.
    const heard = turn ? clip(retell(claim, turn - 1, circle), 64) : "";
    const evidence = [clue, truth, altered + ".", "The first post read “" + clip(seed, 65) + "”"]
      .map(text => clip(text, 92)).find(text => !previous.some(line => line.includes(text))) || truth;
    const fields = {
      seed: clip(seed, 52), claim: headline(claim), story, heard,
      source: clip(source, 20), truth: clip(truth, 96), clue: clip(evidence, 92), altered: clip(altered, 50),
      friend: friend.name, rival: rival.name, place: places[circle],
      from: circles[from] || (caseData.circle !== circle && circles[caseData.circle]) || "another feed",
      believers, cleared, lost, gained
    };
    const local = voices[actor][type];
    const replies = {
      origin: [openings[circle], "“{seed}” Wait, how did that turn into “{claim}”", "{friend}, I blinked and “{seed}” became “{claim}”"],
      pass: ["{friend}, have you heard? “{story}”", "They’re saying “{story}” {place}.", "“{story}” Pass it on before {rival} gets here."],
      doubt: ["{rival}, where did “{claim}” come from?", "I went looking for a witness {place}. Everybody pointed at somebody else."],
      backfire: ["{from} tried to knock it down. All we saw was “{claim}” Now people believe it.",
        "That correction from {from} was my first time seeing the story. It looked so official I fell for it."],
      correct: ["{friend}, I got it wrong. {truth} Quoting it gives the rumor another audience.",
        "I take it back. {truth} Whoops. The preview shows just the old headline."],
      slow: ["Holding the next copy {place}. Let’s check first.", "Wait, {friend}. Give me a minute before you pass that along."],
      quiet: ["No more takers {place}. Leaving it there.", "{friend}, the rumor’s finally gone quiet. Save me a seat."],
      context: ["Original post by {source} pinned here. “{seed}”", "Check the two copies side by side. {altered}.", "Keep this in view. {truth}"],
      arrive: ["“{story}” That’s the version that made it here from {from}.",
        "Everyone {place} is passing round the same note from {from}. “{story}”"]
    }[type];
    const followups = [];
    if (type === "arrive") {
      if (from === friend.circle) followups.push("{friend}, your lot in {from} just sent this over. “{story}” Save me a copy?");
      if (from === rival.circle) followups.push("Even {rival}’s crowd in {from} is saying it now. “{story}”");
      if (heard && heard !== story && last.includes("“" + heard + "”")) {
        followups.push(callbacks[circle]);
      }
    }
    if (type === "pass" && gained > 1) followups.push("“{story}” That’s {gained} more of us who believe it {place}.");
    if (type === "doubt" && believers > 1) followups.push("{believers} of us believe this. How many of us have actually seen the first post?");
    if (type === "correct") {
      if (lost > 1) followups.push("{truth} {lost} changed their minds here. The quote still carries the rumor away.");
      if (lost === 1) followups.push("{truth} One person here changed their mind. The quote still repeats the rumor.");
      if (!lost) followups.push("{truth} Nobody here needed convincing. The quote still gives the rumor a lift.");
    }
    if (type === "backfire") {
      if (from === friend.circle) followups.push("{friend}, the correction from {from} lost its last line. Now they’re using it as proof!");
      if (from === rival.circle) followups.push("I hate to agree with {rival}, but that denial from {from} just made the rumor sound official.");
    }
    if (type === "context" && cleared > 1) followups.push("The original’s right here. {cleared} of us are clear now. {clue}");
    if (type === "slow" && gained > 0) followups.push("Reposts are on hold here. Copies are still getting in from {from}.");

    const start = salt % replies.length;
    const alternatives = [...replies.slice(start), ...replies.slice(0, start)];
    const preferReply = salt % 3 === 0 || (type === "correct" && !lost) || (type === "slow" && gained);
    const index = followups.length ? (salt >>> 8) % followups.length : 0;
    const responses = [...followups.slice(index), ...followups.slice(0, index)];
    const preferred = preferReply ? [...responses, local] : [local, ...responses];
    return choose([...preferred, ...alternatives], fields, previous);
  }

  globalThis.RumorVoices = { post };
})();

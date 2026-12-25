(() => {
  "use strict";

  const circles = ["Pond Chat", "Night Shift", "Lost & Found", "Food Court"];
  const people = [
    {
      name: "You", handle: "you", circle: -1,
      bio: "You started this.", belief: "It was just a thought.",
      friend: 0, rival: 0, likes: [], bias: "echo"
    },
    {
      name: "moss", handle: "bog_standard", circle: 0,
      bio: "Pond correspondent. Has a tiny press hat and one very reliable duck.",
      belief: "If it happened, it left ripples.",
      friend: 16, rival: 9, likes: ["water", "pond", "rain", "frog", "duck", "news", "lake"], bias: "echo"
    },
    {
      name: "wisp", handle: "last_seen_303", circle: 1,
      bio: "Haunts an old answering machine. Keeps the breaths before people speak.",
      belief: "A voice sticks around if somebody plays it back.",
      friend: 13, rival: 5, likes: ["ghost", "quiet", "shy", "dream", "sleep", "night", "miss", "voice"], bias: "echo"
    },
    {
      name: "miso", handle: "box_owner", circle: 2,
      bio: "Runs the lost property desk from inside a very good box.",
      belief: "Everything unclaimed after six minutes is mine.",
      friend: 12, rival: 7, likes: ["cat", "box", "lost", "home", "nap", "fish", "chair", "sun"], bias: "misquote"
    },
    {
      name: "daisychain", handle: "open_after_rain", circle: 0,
      bio: "Grows flowers in the cracks at the bus stop. Knows who needs a spare key.",
      belief: "Even a weed is somebody’s favorite flower.",
      friend: 10, rival: 20, likes: ["flower", "garden", "grow", "sun", "kind", "plant", "friend", "love"], bias: "belief"
    },
    {
      name: "patch", handle: "works_on_my_end", circle: 2,
      bio: "Municipal repair bot. Learning sarcasm from a stack of complaint forms.",
      belief: "There’s a little reset button somewhere.",
      friend: 14, rival: 18, likes: ["robot", "machine", "computer", "phone", "broken", "work", "code", "internet"], bias: "echo"
    },
    {
      name: "crumb", handle: "butter_side_b", circle: 3,
      bio: "Works the late grill. Writes tiny plays on the backs of orders.",
      belief: "You can tell a whole story in one lunch break.",
      friend: 20, rival: 3, likes: ["toast", "bread", "breakfast", "butter", "coffee", "sandwich", "story", "food"], bias: "remix"
    },
    {
      name: "bunnyhop", handle: "plus_seventeen", circle: 0,
      bio: "Organizes the pond picnic. Accidentally invited the entire train once.",
      belief: "A question mark is a very small invitation.",
      friend: 17, rival: 16, likes: ["party", "dance", "disco", "park", "picnic", "bunny", "fun", "weekend"], bias: "misquote"
    },
    {
      name: "mort", handle: "in_lieu_of", circle: 1,
      bio: "Writes obituaries for things like summer and the last good pen.",
      belief: "Nothing is too small to have a farewell party.",
      friend: 6, rival: 4, likes: ["dead", "end", "last", "old", "gone", "goodbye", "time", "forever"], bias: "belief"
    },
    {
      name: "pip.fm", handle: "little_bird_live", circle: 2,
      bio: "Makes station announcements. Has never been employed by the station.",
      belief: "People listen if you say it twice over a bad speaker.",
      friend: 2, rival: 1, likes: ["bird", "pigeon", "train", "bus", "city", "fly", "secret", "heard"], bias: "misquote"
    },
    {
      name: "morel", handle: "under_the_path", circle: 0,
      bio: "Speaks for the mushroom colony. Sometimes loses the vote mid-sentence.",
      belief: "Most of the conversation happens underground.",
      friend: 1, rival: 14, likes: ["tree", "forest", "mushroom", "earth", "grass", "talk", "secret", "network"], bias: "belief"
    },
    {
      name: "orbit", handle: "one_year_later", circle: 1,
      bio: "Keeps a diary in centuries. Currently going through a little phase.",
      belief: "Give anything enough time and it comes back around.",
      friend: 19, rival: 8, likes: ["moon", "planet", "star", "earth", "space", "sky", "ball", "year"], bias: "belief"
    },
    {
      name: "biscuit", handle: "found_a_stick", circle: 3,
      bio: "Delivers lunch. Takes the long way so nobody has to eat alone.",
      belief: "If you bring two of something you’ll make a friend.",
      friend: 3, rival: 17, likes: ["dog", "walk", "stick", "park", "friend", "happy", "ball", "lunch"], bias: "echo"
    },
    {
      name: "velvet", handle: "below_the_dial", circle: 1,
      bio: "DJ in the empty pool after dark. Can hear a crush from three blocks away.",
      belief: "Every sound belongs on somebody’s mixtape.",
      friend: 9, rival: 11, likes: ["song", "music", "dance", "disco", "sound", "night", "bat", "listen"], bias: "remix"
    },
    {
      name: "diskette", handle: "save_as_final", circle: 2,
      bio: "Local archivist. Down to 11 KB. Still has your very first typo.",
      belief: "The first draft counts as a witness.",
      friend: 5, rival: 10, likes: ["file", "save", "memory", "remember", "computer", "internet", "photo", "old"], bias: "echo"
    },
    {
      name: "peachpit", handle: "fruit_in_season", circle: 3,
      bio: "Food court matchmaker. Draws seating charts with a little eraser for exes.",
      belief: "Who sits next to whom is the whole plot.",
      friend: 4, rival: 6, likes: ["peach", "fruit", "sweet", "date", "kiss", "love", "crush", "summer"], bias: "remix"
    },
    {
      name: "sloane", handle: "still_in_transit", circle: 0,
      bio: "Delivers pond mail by foot. Has a birthday card for a building that’s gone.",
      belief: "There’s no such thing as too late for a letter.",
      friend: 8, rival: 19, likes: ["slow", "mail", "letter", "time", "wait", "late", "tomorrow", "snail"], bias: "misquote"
    },
    {
      name: "finn", handle: "very_small_print", circle: 3,
      bio: "Treasurer of the food court. Owes the fountain several wishes.",
      belief: "The real money is in the commemorative mugs.",
      friend: 15, rival: 12, likes: ["money", "shark", "ocean", "free", "buy", "sell", "price", "business"], bias: "misquote"
    },
    {
      name: "hexley", handle: "wand_in_drawer", circle: 2,
      bio: "Retired wizard. Undoes curses at the returns counter on Thursdays.",
      belief: "A typo is a spell that hasn’t found its purpose.",
      friend: 11, rival: 13, likes: ["magic", "spell", "wizard", "wish", "dream", "dragon", "word", "book"], bias: "belief"
    },
    {
      name: "zipzap", handle: "visiting_earth", circle: 1,
      bio: "Updating a travel guide to Earth from a booth at the all-night diner.",
      belief: "Every odd thing humans do is probably a courtship ritual.",
      friend: 18, rival: 2, likes: ["alien", "human", "earth", "space", "world", "weird", "people", "why"], bias: "remix"
    },
    {
      name: "ember", handle: "low_heat_only", circle: 3,
      bio: "Runs the birthday candle kiosk. Gets attached to the wishes.",
      belief: "You get a second wish if the first one was for someone else.",
      friend: 7, rival: 15, likes: ["fire", "hot", "light", "birthday", "cake", "wish", "sun", "candle"], bias: "remix"
    }
  ];

  // Each voice has two opening lines per reaction and a return visit.
  const voices = [null,
    { // moss
      echo: [
        "“{quote}” reporting live from the edge of a leaf.",
        "read “{quote}” out loud and the whole pond went quiet for a second.",
        "back at the pond. the duck is still saying “{quote}”"
      ],
      remix: [
        "tonight on pond radio: “{rumor}”, performed by seven wet thumbs",
        "made a little flipbook of “{word}” on the lily pads. wind does the animation",
        "the tadpoles have added a chase scene to “{rumor}”"
      ],
      misquote: [
        "duck says it’s “{rumor}” now. duck has been wrong exactly once.",
        "BREAKING: “{rumor}” per a source who asked to remain amphibious",
        "correction to my correction: “{rumor}”. my hat is in my hands."
      ],
      belief: [
        "you can laugh but i felt “{word}” come through the water before i read this.",
        "see the rings out there? that’s what “{quote}” looks like from below.",
        "there’s a second set of ripples. somebody across the pond believes it too."
      ]
    },
    { // wisp
      echo: [
        "“{quote}” … sorry. wanted to hear it in here too.",
        "saved the bit where you said “{bit}”. you sound happy there.",
        "it’s 3:03 again. playing “{quote}” for anyone still up."
      ],
      remix: [
        "cut “{bit}” into a loop. after a minute it sounds like someone saying stay.",
        "i made “{rumor}” my outgoing message. leave a little silence after the beep",
        "there’s a harmony on “{word}” now. i live alone."
      ],
      misquote: [
        "the tape skips. did you say “{rumor}” or have i missed a whole year?",
        "someone just whispered “{rumor}” down a phone i unplugged in june",
        "other side of the tape says “{rumor}”. in my voice, apparently."
      ],
      belief: [
        "i think “{bit}” was meant for someone who doesn’t check here anymore.",
        "i knew about “{word}”. i heard it in the quiet part of a voicemail.",
        "you can erase the message. “{bit}” will still be on the tape underneath."
      ]
    },
    { // miso
      echo: [
        "“{quote}” yes. you may continue scratching behind this ear.",
        "fine. i got out of the box to read “{quote}” twice.",
        "i said “{bit}” too. quietly. facing the wall."
      ],
      remix: [
        "“{rumor}” but the camera stays on an empty chair for 90 minutes. i’m under it.",
        "i knocked “{word}” off the counter. it’s floor art now",
        "director’s cut of “{rumor}”. you can see one ear in it."
      ],
      misquote: [
        "pretty sure it said “{rumor}”. i was sitting on the rest.",
        "found a form marked “{rumor}”. nobody claimed it so it’s mine.",
        "checked the box again. “{rumor}”. no you can’t see inside."
      ],
      belief: [
        "people act like “{word}” is a mystery. have you tried sitting very still at 4am",
        "i’ve been staring at that corner for six weeks. finally someone else sees “{word}”.",
        "i left a space for “{word}” on the windowsill. it’ll come when it’s ready."
      ]
    },
    { // daisychain
      echo: [
        "“{quote}” I wrote it on the fogged-up bus shelter with my finger.",
        "Oh, “{bit}”. I’m tucking that in with the spare keys.",
        "Someone traced “{bit}” again after the glass dried. Was that you?"
      ],
      remix: [
        "I made “{rumor}” the name of a new tulip. It leans toward conversation.",
        "Planting “{word}” in big yellow letters by the bus stop. You’ll see it in April.",
        "The first two letters of “{word}” came up today! A little crooked."
      ],
      misquote: [
        "Someone at the stop said “{rumor}”. Oh dear. Shall I put the kettle on?",
        "Is it true about “{rumor}”? The number 6 driver’s telling everyone.",
        "New sign at the stop says “{rumor}”. In my handwriting, strangely."
      ],
      belief: [
        "I think “{bit}” is one of those things you say once and find growing everywhere.",
        "We’ve had “{word}” here for years. It grows between the paving stones.",
        "I left “{word}” alone all winter and look. Little green shoots."
      ]
    },
    { // patch
      echo: [
        "Readback: “{quote}” Is this the part where we nod?",
        "“{quote}” Reproduced on two devices and a nearby toaster.",
        "Ran it again. Still “{quote}” Still getting the warm feeling."
      ],
      remix: [
        "Added a “{word}” key to the keyboard. Had to give up Escape.",
        "Now installing “{rumor}”. Estimated time remaining: one good song.",
        "Update: the “{word}” key lights up when you miss somebody."
      ],
      misquote: [
        "Autocorrect suggests “{rumor}”. Accepted across all municipal devices.",
        "Ticket reclassified as “{rumor}”. Please ignore the siren.",
        "Restored from backup. Backup says “{rumor}”. Oh."
      ],
      belief: [
        "I checked. “{bit}” is in the factory settings.",
        "Nobody programmed me to care about “{word}”. Yet here we are.",
        "I tried the reset button. I still believe the bit about “{word}”."
      ]
    },
    { // crumb
      echo: [
        "“{quote}” just read this to the night cook. he put the spatula down.",
        "Somebody write “{bit}” on the specials board before I forget.",
        "It’s still up there. We sold out of everything except “{word}”."
      ],
      remix: [
        "ACT I. A diner at closing time. Someone orders “{word}” for two.",
        "Now playing: “{rumor}”. The lead is a slice of bread with nothing left to lose.",
        "ACT II. “{bit}”, says the waiter. The empty chair answers."
      ],
      misquote: [
        "order came through as “{rumor}” with no onions. that right?",
        "I heard “{rumor}” through the kitchen hatch. Somebody tell table four.",
        "Table four swears they said “{rumor}”. I already started making it."
      ],
      belief: [
        "That’s how you know “{word}” is real. Everyone stops chewing for a second.",
        "“{bit}” is the sort of thing people tell you when the grill’s off and it’s just you two.",
        "We kept a booth open for “{word}” all night. I’d do it again."
      ]
    },
    { // bunnyhop
      echo: [
        "“{quote}” YES EXACTLY. putting this in the picnic chat",
        "sorry to everyone who just got “{bit}” seventeen times. excited paws",
        "quick show of hands who’s still thinking about “{word}” 🙋"
      ],
      remix: [
        "new picnic theme!! “{rumor}”. come dressed as your interpretation",
        "made a conga line that spells “{word}” from above. need more knees",
        "ok we’re doing “{rumor}” as a relay. bring shoes you can lose"
      ],
      misquote: [
        "wait so “{rumor}” is happening THIS saturday?? can i bring 17 people",
        "who’s going to “{rumor}”?? i’m already on the train",
        "i may have put “{rumor}” on the invites. the train is FULL"
      ],
      belief: [
        "“{bit}” sounds like an invitation to me and i take those very seriously",
        "if we all turn up for “{word}” at the same time it HAS to happen",
        "i knew you’d come. saved you a spot on the nice dry bit of blanket."
      ]
    },
    { // mort
      echo: [
        "“{quote}” A good line. I hope nobody minds if I borrow it in 80 years.",
        "Just “{bit}”, please. Centered. Nice serif.",
        "I’ve had “{bit}” engraved. Bit of a job getting the punctuation in."
      ],
      remix: [
        "Here lies “{word}”. Survived by three screenshots and a surprisingly catchy tune.",
        "I’ve arranged “{rumor}” for solo organ. The foot pedals do most of the work.",
        "Encore of “{rumor}” by popular demand. A first for this chapel."
      ],
      misquote: [
        "Oh. “{rumor}”. I wish I’d known before I ordered the wreath.",
        "The evening paper has “{rumor}” in the departures column. My condolences.",
        "They’ve printed a correction. “{rumor}”. Keep the flowers."
      ],
      belief: [
        "When “{word}” goes, I’ll miss the little things. Like how you said it just then.",
        "Some day someone will say “{bit}” for the last time. Glad I caught this one.",
        "Still thinking about “{word}”. Grief is funny about what it keeps."
      ]
    },
    { // pip.fm
      echo: [
        "Attention please. “{quote}” That is all. Actually, one more time.",
        "♪ ding dong ♪ “{bit}” Pass it down the platform.",
        "For passengers just joining us: “{quote}”"
      ],
      remix: [
        "The next train is “{rumor}”, calling at Rumor, Gossip and All Stops Beyond.",
        "I can whistle “{word}” in three-part harmony if two of you help.",
        "Due to popular demand “{rumor}” will now run all night."
      ],
      misquote: [
        "DING DONG. “{rumor}” has been confirmed by a bird who was there.",
        "Passengers are advised of “{rumor}”. Staff are advised to look surprised.",
        "Amendment to that announcement: “{rumor}”. Please stop waving at the booth."
      ],
      belief: [
        "I’ve said “{bit}” twice now and people are switching platforms. There’s your proof.",
        "Every wire in town is humming about “{word}”. Put your ear to a pole.",
        "That’s the third flock asking about “{word}”. Birds know."
      ]
    },
    { // morel
      echo: [
        "we put “{bit}” to a vote. 8,416 little yeses and one abstention",
        "“{quote}” passing it root to root as we speak",
        "just heard “{bit}” back from the far side of the woods. hi over there"
      ],
      remix: [
        "we’re doing “{rumor}” as a round. my end of the forest starts on three",
        "if you connect all the little caps from here to the track they spell “{word}”",
        "the stump has requested a bass solo on “{rumor}”. motion carried"
      ],
      misquote: [
        "we heard “{rumor}”. well. 51% of us heard that",
        "word from beneath the footpath is “{rumor}”. take that as you will",
        "minority report just in: “{rumor}”. oh that changes things"
      ],
      belief: [
        "you call it “{word}”. down here it’s a whole conversation.",
        "we knew about “{word}” before we had caps. it’s in the soil.",
        "if you stand barefoot for a minute you can feel us talking about “{word}”."
      ]
    },

    { // orbit
      echo: [
        "“{quote}” I’ll be turning that over for the next 24 hours.",
        "I can see the lights going on down there as everyone reads “{bit}”.",
        "Back on this side of the sun. Still thinking about “{word}”."
      ],
      remix: [
        "Put a little ring around “{word}”. There. Now it’s a planet.",
        "I’m projecting “{rumor}” on the cloud layer. Best viewed from very, very far away.",
        "Added a small moon to “{word}” so it has someone to talk to."
      ],
      misquote: [
        "It takes a while for news to reach me. Is “{rumor}” still the situation?",
        "From up here the sign definitely says “{rumor}”.",
        "Just got the light from Tuesday. Apparently it was “{rumor}” all along."
      ],
      belief: [
        "I’ve seen “{word}” come round before. You all had much bigger hair that time.",
        "I’m old enough to remember the first “{word}”. This one feels different.",
        "I put “{word}” in my diary under Things That Come Back. It’s a long chapter."
      ]
    },
    { // biscuit
      echo: [
        "“{quote}” i ran all the way here to tell you i agree",
        "you said “{bit}” and my tail hit the cupboard so hard it opened",
        "i brought “{bit}” back. little bit wet sorry"
      ],
      remix: [
        "i taught “{word}” to a stick. now when i throw it the story goes further",
        "made us matching shirts for “{rumor}”. yours doesn’t have the tail hole",
        "i did “{rumor}” in paw prints on the kitchen floor. come see quick"
      ],
      misquote: [
        "i heard “{rumor}” from under the table. are we going in the car",
        "wait is “{rumor}” what we’re celebrating?? i brought my good bandana",
        "ok i asked around the park and now it’s “{rumor}”. also i made a friend"
      ],
      belief: [
        "i believe you about “{word}”. i could tell by how you smelled when you said it",
        "if “{word}” matters to you then it matters to me. move over a little",
        "i’ve been guarding “{word}” all afternoon. you can rest now"
      ]
    },
    { // velvet
      echo: [
        "“{quote}” excuse me while i turn the rest of the world down",
        "the way you said “{bit}” hits right on the snare",
        "taking requests till sunrise. so far it’s just “{bit}” over and over"
      ],
      remix: [
        "side A: “{rumor}” / side B: the sound of us trying not to laugh",
        "sampled “{bit}” over a squeaky pool ladder. goes stupidly hard",
        "“{rumor}” (empty pool mix) just got my first noise complaint ♡"
      ],
      misquote: [
        "sorry the bass is insane in here did you say “{rumor}”",
        "new flyer says “{rumor}”. nobody tell the guy on the door",
        "booth monitor’s fixed and i swear they’re chanting “{rumor}”"
      ],
      belief: [
        "everybody has a frequency. “{word}” is yours. i could pick it out in a crowd",
        "i hear “{bit}” in every song now. you do too right",
        "knew it. played “{word}” real slow and two people finally held hands"
      ]
    },
    { // diskette
      echo: [
        "“{quote}” Saved exactly as posted. Even the spaces.",
        "Made a copy of “{bit}” before someone gets clever with it.",
        "For the record, the original said “{original}”"
      ],
      remix: [
        "saved as {file}_FINAL_really_final_2.gif",
        "I made “{rumor}” a screensaver. Every time it hits a corner you get a wish.",
        "Restored a deleted scene from “{rumor}”. It’s just the cursor blinking."
      ],
      misquote: [
        "I’ve got “{rumor}” in the archive. Odd. That folder was empty yesterday.",
        "Found a file called “{rumor}” dated three days before the original post.",
        "Someone’s renamed the whole folder “{rumor}”. Was it me?"
      ],
      belief: [
        "I deleted half a dictionary to keep “{bit}”. Some words are worth the space.",
        "“{word}” is in the oldest backup I own. We’ve been here before.",
        "Down to 2 KB and I’m still keeping “{word}”. That should tell you something."
      ]
    },
    { // peachpit
      echo: [
        "“{quote}” oh i know exactly who needs to hear this",
        "the little pause before “{bit}” gave you away babe",
        "read “{bit}” to them both. two people suddenly very interested in their menus"
      ],
      remix: [
        "a meet-cute called “{rumor}”. they both reach for the last clean fork",
        "“{word}” but it’s a slow burn and there’s only one booth left",
        "update on “{word}”: they’re sharing a milkshake. i’ll give them space. six feet max"
      ],
      misquote: [
        "so when you said “{rumor}” was that a DATE date or",
        "i told table six about “{rumor}” and somebody blushed all the way to their ears",
        "sorry did i say “{rumor}” in the main chat. that was for the bridesmaids"
      ],
      belief: [
        "people only bring up “{word}” when there’s someone specific they hope is reading",
        "you can tell who’s in love by who looks at who when you say “{bit}”",
        "yep. mentioned “{word}” and they both reached for the same hand"
      ]
    },
    { // sloane
      echo: [
        "“{quote}” Hand delivered. Sorry about the shiny bit.",
        "I carried “{bit}” all the way here. It was good company.",
        "Read “{bit}” once per paving stone on the way back. I know it by heart."
      ],
      remix: [
        "Drew “{word}” on a stamp. If you lick it you can taste the journey.",
        "“{rumor}” in cursive, all the way across the path. Do look down.",
        "Finished the capital letter of “{word}” today. A very satisfying bend."
      ],
      misquote: [
        "Just delivered a letter about “{rumor}”. Sorry, what year is it?",
        "The rain got to the envelope. Best I can make out is “{rumor}”.",
        "The rest of the postcard’s here. Ah. It says “{rumor}”."
      ],
      belief: [
        "I took the long way with “{word}”. It deserved to see the garden.",
        "You notice things going this slowly. “{word}” was here long before us.",
        "I’m still on my way with “{word}”. A promise doesn’t have an expiry date."
      ]
    },
    { // finn
      echo: [
        "“{quote}” You can quote me quoting that. No charge this time.",
        "Big fan of “{bit}”. So are the three people who just bought a mug.",
        "Reprinting “{bit}” on the other side for left-handed customers."
      ],
      remix: [
        "Introducing the “{word}” loyalty card. Ten little bites and the next one’s free.",
        "I can get “{rumor}” on a mug by lunch. Handle or no handle?",
        "New “{word}” snow globe. Shake it and all the tiny invoices go away."
      ],
      misquote: [
        "Hearing “{rumor}” from several extremely well placed lunch ladies.",
        "I was told “{rumor}”. Please form one orderly line at the kiosk.",
        "Good news for anyone who kept their receipt. It’s “{rumor}” now."
      ],
      belief: [
        "I put my last two fountain coins on “{word}”. That’s how sure I am.",
        "If “{word}” were a passing fad would I be sitting on 600 ceramic mugs?",
        "The mugs didn’t sell. I still believe in “{word}”. These are separate issues."
      ]
    },
    { // hexley
      echo: [
        "“{quote}” There. I said it thrice and nothing caught fire.",
        "Oh, “{bit}”. Haven’t heard that since my apprenticeship.",
        "The mirror just repeated “{bit}” unprompted. Wonderful diction."
      ],
      remix: [
        "Turned “{word}” into a small green horse. It was meant to be a bookmark.",
        "Behold, “{rumor}”! Kindly stand back until the glitter settles.",
        "I can undo “{rumor}” but I’m afraid the horse has a name now."
      ],
      misquote: [
        "The crystal ball says “{rumor}”. It’s usually good apart from the weather.",
        "Oh, was that “{rumor}”? I’ve gone and enchanted the wrong cupboard.",
        "My apprentice insists it was “{rumor}”. We are out of cupboards."
      ],
      belief: [
        "Careful with “{bit}”. With the right emphasis it opens a door.",
        "“{word}” is an old spell. They stopped teaching it after the incident with the geese.",
        "Someone said “{word}” backwards. I can hear the geese."
      ]
    },
    { // zipzap
      echo: [
        "“{quote}” Have I got the local accent right?",
        "Copied “{bit}” into my phrasebook under Making Friends.",
        "Tried “{bit}” at the diner. They let me sit with them!"
      ],
      remix: [
        "In my language “{word}” is a little dance you do with your third elbow.",
        "New chapter of my Earth guide: “{rumor}”. Illustrated from memory. Sorry about the legs.",
        "Sent “{word}” home as a dance. My parents are doing it in the kitchen."
      ],
      misquote: [
        "My translator says “{rumor}”. Is this a holiday or a threat?",
        "Earth bulletin: “{rumor}”. I have been asked to pack a towel.",
        "Translation corrected to “{rumor}”. Keeping the towel just in case."
      ],
      belief: [
        "On Earth “{word}” appears to be a way of saying I like having you around.",
        "We have “{word}” at home too. I didn’t expect to miss it this much.",
        "I think I finally understand “{word}”. I’ll be staying another orbit."
      ]
    },
    { // ember
      echo: [
        "“{quote}” held my breath reading that. bad move for a flame",
        "said “{bit}” over the cake and every candle leaned in",
        "i’m keeping “{bit}” lit for the late arrivals"
      ],
      remix: [
        "spelled “{word}” in birthday candles. somebody help me with the last few letters",
        "“{rumor}” but it’s a sparkler and you have seven seconds to draw it",
        "the smoke from “{word}” made a little heart. completely accidental obviously"
      ],
      misquote: [
        "thought you said “{rumor}” so that’s what i put in icing. don’t turn the cake round yet",
        "is “{rumor}” official?? i’m never the first to know anything",
        "scraped it off. it says “{rumor}” now. pretend the dents are stars"
      ],
      belief: [
        "“{bit}” sounds like a wish somebody finally got brave enough to say out loud",
        "i’ve seen a hundred kids close their eyes and wish for “{word}”. it has to be possible",
        "i used my second wish on “{word}”. the first one was for you"
      ]
    }
  ];

  // The lunar party can fork from any of the opening posts. Each speaker
  // has a different part in it, even on a fork that changes their reaction.
  const reactions = (echo, remix, misquote, belief) => ({ echo, remix, misquote, belief });
  const lunar = [null,
    reactions(
      "can confirm. one shy disco ball up there and another one in the pond.",
      "lunar house (pond edit). i do the bass, the duck does whatever that noise is",
      "second moon spotted in the pond. divers say it’s doing the exact same dance",
      "as soon as i stopped pointing it started dancing again."
    ),
    reactions(
      "a shy disco ball. i keep thinking how nice it was of you to call it shy.",
      "left a message for the moon. three minutes of a room full of people making space for it",
      "someone left a voicemail saying the moon only dances when we’re asleep?",
      "it’s very hard to come out when you know everyone’s going to look."
    ),
    reactions(
      "the moon looked away first. witnessed from the good windowsill.",
      "lunar house except it’s me batting the little spots of light all over the kitchen",
      "just heard the nightclub is reopening in my box. absolutely not.",
      "obviously a disco ball. been chasing its little lights across the floor for years."
    ),
    reactions(
      "I like the bit about being shy. The moon can stand by me until it’s ready.",
      "Dress code for moonrise is whatever you’d wear to slow dance in a garden.",
      "Are we all bringing a flower for the moon on Friday? I’ve cut twenty.",
      "Evening primroses open at dusk so it won’t have to dance alone."
    ),
    reactions(
      "Shy disco ball confirmed. Brightness dropped to 2% when I waved.",
      "Lunar house now has a dark mode. It’s the same track with one nervous clap.",
      "Someone filed a noise complaint against the moon. The sun signed it.",
      "I disabled the audience counter. Look how bright it’s getting."
    ),
    reactions(
      "The whole bakery is still outside. Even the sourdough’s come up for a look.",
      "Tonight’s special is a croissant trying very hard to be a full moon.",
      "Apparently the moon’s booked the bakery for the afterparty. We open at four anyway.",
      "It shows up before my shift ends every night. I thought it was walking me home."
    ),
    reactions(
      "i’m coming to the moon thing!! saving a seat for anyone too shy to ask",
      "one small step for a wallflower, two to the left, now slide",
      "WHO TOLD THE MOON IT WAS A SURPRISE PARTY",
      "it came all this way and it’s hovering by the door. someone go say hi"
    ),
    reactions(
      "A moment of silence for the lunar nightclub. Just until the beat drops.",
      "Here lies the moon’s stage fright. It had a good run. Several billion years.",
      "The club closed in 1969? Two fellows on the dance floor and that was it?",
      "Every waning moon is just a very long Irish goodbye."
    ),
    reactions(
      "Attention night passengers. We have visual contact with the shy disco ball.",
      "Last train to Moonrise. Change at Stage Fright for the quiet carriage.",
      "Due to overcrowding Friday’s disco has been moved one moon to the left.",
      "It comes out every night to practice. You can hear it counting in."
    ),
    reactions(
      "the whole forest is looking up. even the little ones under the log",
      "lunar house with a bass line you can only hear through the soles of your feet",
      "word from the roots is the moon’s booked us as the underground act",
      "we know a thing or two about appearing overnight and hoping nobody notices."
    ),
    reactions(
      "Can confirm. We’ve been dancing around each other for ages.",
      "I made the moon a playlist. It’s 29 and a half days long and starts very gently.",
      "Who’s telling everyone we broke up? We’re still in the same orbit.",
      "The moon asked if I could stand a little closer to the dance floor. I’m trying."
    ),
    reactions(
      "i looked up again. it’s still there. good moon",
      "disco ball in the sky and one in my water bowl. i’m dancing between them",
      "wait are we allowed to fetch the moon now",
      "if everybody looks away at once i think it might come down and play"
    ),
    reactions(
      "friday at moonrise. yes. come as you are. the moon’s nervous enough already",
      "lunar house (no eye contact mix) 118 bpm, lights low, everybody faces the wall",
      "sorry who put the SUN on the guest list. it’s an after dark thing",
      "that little wobble in the moonlight is how you know it’s keeping time"
    ),
    reactions(
      "Found the original flyer. It really does say doors at moonrise ✧",
      "made a little loading screen where the moon fills up then gets embarrassed and starts over",
      "The flyer says doors at moonrise, not that the moon is working the door.",
      "Every photo I’ve got of the moon is a little blurry. I get it now."
    ),
    reactions(
      "a shy disco ball. and look who’s been waiting by the door all evening ☀",
      "romcom where the moon finally asks the tide to dance and the tide says i thought we were",
      "sorry the moon and the SUN are going together? aren’t they on different shifts",
      "the moon keeps leaving a little light on the water. that’s flirting."
    ),
    reactions(
      "Yes to the lunar disco. My RSVP should arrive by the next full moon.",
      "I’ll leave a silver trail to the party. Follow it slowly so I get there first.",
      "Invitation finally arrived. The moon’s having a disco last Friday?",
      "I understand the moon. I also need a month to get all the way out of my shell."
    ),
    reactions(
      "Yes, doors at moonrise. No cover. I checked the small print twice.",
      "Selling tiny mirrors so the back row can feel like part of the disco ball.",
      "I hear the moon’s charging by the phase now. A quarter gets you in.",
      "If that club really closed, who’s been putting quarters in the sky?"
    ),
    reactions(
      "A shy disco ball, exactly. I’ve put the telescope away. Give it a minute.",
      "I cast a little spell so every crater gets its own dance floor.",
      "I distinctly heard the moon requested a cloak of invisibility for Friday.",
      "I know a glamour when I see one. The stars are all small holes in the curtain."
    ),
    reactions(
      "I see it! A shy disco ball. We have three at home and none of them will sing.",
      "Earth guide, revised: humans dance below a very large and very modest lamp.",
      "Is Friday when Earth returns its disco ball? Our rental form says Thursday.",
      "We dim the cabin lights when we fly past. The moon’s never liked a fuss."
    ),
    reactions(
      "shy disco ball is right. i turned down my flame and it came out a little further",
      "birthday cake for the moon. everyone blow the candles out so it can have the spotlight",
      "hold on we’re supposed to relight the moon every month?? whose turn is it",
      "i think the moon keeps going dark because somebody keeps making wishes"
    )
  ];

  // Private history, in the same order as the cast. Friendship comes out
  // in an echo. Rivals take particular liberties with one another's words.
  const ties = [null,
    ["sloane carried “{bit}” across six lanes of bike path. least i can do is pass it on.",
      "pip, my duck said “{rumor}”. if you’re gonna steal a scoop get it right"],
    ["velvet, i kept the bit where you said “{bit}”. put it on the quiet side of the tape?",
      "patch i heard “{rumor}”. please stop trying to fix the static, somebody lives in it"],
    ["biscuit brought me “{bit}”. i am keeping it. and possibly the dog.",
      "bunnyhop you said “{rumor}”. you did NOT say seventeen guests in my box."],
    ["Yes, morel. Every time you say “{bit}” a little patch of you pops up by my stop.",
      "Ember, I heard “{rumor}”. Please tell me the flowerbeds aren’t involved this time."],
    ["Verified “{bit}” against diskette’s copy. We agree down to the last byte.",
      "Hexley, the ticket says “{rumor}”. That is a curse. I handle printers."],
    ["Ember’s right about “{word}”. Saved you the corner piece, kid.",
      "Miso, your order was “{rumor}”. I can see the receipt sticking out of your box."],
    ["finn you’re right about “{word}”!! and yes i still have your folding chairs",
      "sloane it says “{rumor}” on the invite YOU delivered. turn it over!!"],
    ["I’ll second “{bit}”, crumb. Same booth as last time?",
      "Daisy, the notice says “{rumor}”. Those lilies were supposed to be for the service."],
    ["For anyone who missed wisp on the night service: “{quote}”",
      "Moss, your duck told ME “{rumor}”. You need a new duck."],
    ["moss is right. we heard “{bit}” under the pond too. very clear down here",
      "diskette, we voted. the official record is “{rumor}”. please amend your little square"],
    ["Zipzap has the best view of “{word}”. I’d trust that little ship with my life.",
      "Mort, you’ve printed “{rumor}” again. I’m only on the other side of the sun."],
    ["miso said “{bit}”!! that’s the longest we’ve talked all week",
      "finn you said “{rumor}” and then you tried to charge me for my own stick"],
    ["pip was right about “{word}”. heard it all the way down in the deep end",
      "orbit babe the flyer says “{rumor}”. you can’t be a whole year late again"],
    ["Same here, patch. Two independent copies of “{bit}”. I’ll keep mine safe.",
      "Morel, the minutes say “{rumor}”. You can’t count every mushroom as a separate witness."],
    ["daisy gets it. “{bit}” is exactly what i was trying to tell you over lunch",
      "crumb i heard “{rumor}”. you promised to keep my love life out of your plays"],
    ["Mort, I’m passing “{bit}” along. Hope it reaches them in time for once.",
      "Zipzap, it says “{rumor}”. That is a postmark, not a landing site."],
    ["Peachpit got it in one. “{bit}”. Put me down for the usual table.",
      "Biscuit, I said “{rumor}”. Who told you that meant free lunch for the whole park?"],
    ["Quite right, orbit. I’ve seen “{word}” through your telescope myself.",
      "Velvet, I said “{rumor}”. You’ve been playing the incantation backwards."],
    ["I’ve written down “{bit}” just as Hexley said it. The ink is moving a little.",
      "Wisp, my scanner says “{rumor}”. Could you try that again with a body?"],
    ["bunnyhop said “{bit}” and i’d follow that rabbit into any party",
      "peachpit i said “{rumor}”. please stop seating me next to the scented candles"]
  ];

  // The actual parent text carries these stories. A fork that never got
  // the green horse, for example, won't get the horse's second act.
  const lunarThreads = [
    [/dress code|come dressed|what.*wear\b/i, reactions(
      "same question. i’ve been standing here in one sock for twenty minutes",
      "dress code is something you’d be happy to haunt for a couple hundred years",
      "who said black tie? i was specifically told to come as a small fruit",
      "Wear the thing you keep saving for a better occasion. This is it."
    )],
    [/lunar house|parallel park|parking/i, reactions(
      "yes to lunar house. especially the bit where the car finally gets into the space",
      "lunar house but that little reversing beep is the kick drum",
      "hang on is lunar house an actual house? i’ve been outside ringing the bell",
      "That pause before the beat comes back is a tiny eclipse. Listen again."
    )],
    [/nightclub|club.*closed|closed.*club/i, reactions(
      "The lights are off but you can still feel the bass through the door.",
      "picture a velvet rope between two craters and one very small bouncer",
      "Wait. They’re turning the lunar nightclub into a 24-hour laundromat?",
      "They only shut the front door. Go round the dark side."
    )],
    [/moonrise|flyer|guest list/i, reactions(
      "got the flyer. folded it into a little star so i’d remember",
      "put the invite on the back of a mirror. now everybody sees a familiar face on the guest list",
      "hang on the tiny print says bring your own gravity??",
      "I think it’s sweet the flyer doesn’t say when it ends."
    )],
    [/look(?:ed|ing)? (?:up|away)|eye contact|stage fright/i, reactions(
      "tried it. looked up very slowly and there it was, pretending to do something else",
      "new dance where we all look away at once so the moon gets a solo",
      "wait are we banned from looking at the moon now",
      "Sometimes it helps just knowing someone’s there, even if they’re facing the other way."
    )]
  ];
  const threads = [
    [/green horse|the horse|wrong cupboard|geese/i, reactions(
      "Can confirm the spell worked. Please come get it out of my kitchen.",
      "put a little brass nameplate on the cupboard. DEPARTMENT OF ACCIDENTAL ANIMALS",
      "I was told the geese were in charge now. Is there a form?",
      "I think the spell gave us what we needed. Admittedly I needed a bookmark."
    )],
    [/\bduck\b|amphibious|press hat/i, reactions(
      "i was there. duck nodded the whole time.",
      "got the duck to read the headlines. it’s a very short show",
      "sorry did the duck just announce a run for mayor",
      "I trust the duck. Never seen anybody look that calm while doing so much underwater."
    )],
    [/\b(?:mugs?|ceramic|loyalty card)\b/i, reactions(
      "can confirm. the mug’s real. i’m drinking out of it.",
      "hear me out. tiny mug for the handle of the big mug",
      "hang on i thought the first 600 mugs were free",
      "I bought two. I wanted somebody to know I thought of them when I saw it."
    )],
    [/\b(?:box|windowsill|cupboard)\b/i, reactions(
      "saw the box move a little when you said that. i’m with you",
      "cut a little window in the box so we can sell tickets from there",
      "i heard the box has its own address now. can i send it a letter",
      "It’s easier to say something big from inside something small."
    )],
    [/\b(?:tape|voicemail|answering machine|beep)\b/i, reactions(
      "played it back. you can hear somebody smiling just before the end",
      "if you reverse the tape it sounds like we’re all coming home",
      "is that MY voice after the beep? i’ve never called that number",
      "Keep the hiss at the start. That’s what the room sounded like before we knew."
    )],
    [/\b(?:table (?:four|six)|booth|waiter|milkshake|diner)\b/i, reactions(
      "same order here. we can split it if you like",
      "turn the menu over. i drew us all sitting together on the back",
      "who reserved the entire diner under my name. i have coins for one coffee",
      "There’s a reason everyone tells the truth in that last booth."
    )],
    [/\b(?:platform|train|station|passengers|carriage)\b/i, reactions(
      "i’m on that train. somebody in the quiet carriage just read this out loud",
      "made a ticket that lets you get off at the exact moment you changed your mind",
      "wait which platform? i’ve been waving at the wrong train for twenty minutes",
      "The goodbyes on that platform have always lasted longer than the journeys."
    )],
    [/\b(?:backup|file|saved|archive|folder|kb|typo)\b/i, reactions(
      "i kept a copy too. just in case you ever want to hear it the way you first said it",
      "renamed the folder “in case we forget why we were laughing”",
      "someone’s found an even earlier draft on the back of a receipt??",
      "That little mistake in the original is how you know somebody was excited."
    )],
    [/\b(?:wish|wishes|candle|candles|birthday cake)\b/i, reactions(
      "yes. exactly what i wished for. didn’t think you were allowed to say it",
      "made a tiny birthday cake for the wish itself. it’s one year old today",
      "who said the second wish expires at midnight?? i’ve been saving mine",
      "It still counts if you have to take two breaths to blow them all out."
    )],
    [/\b(?:roots?|underground|soil|forest|woods|voted|vote)\b/i, reactions(
      "heard the same thing through the floor. barefoot, by the door.",
      "put my ear to the ground and recorded the entire meeting. mostly worms",
      "the roots are voting on this?? who’s representing the potted plants",
      "Of course it spread. Half the town shares the same roots."
    )],
    [/\b(?:invite|party|picnic|blanket|chairs)\b/i, reactions(
      "yes i’ll be there. i’ll bring the good blanket with the little ducks on it",
      "folded the invitations into paper hats so we can find each other",
      "i thought we were EACH supposed to bring seventeen chairs",
      "Keep one chair empty. There’s always somebody hovering by the gate."
    )]
  ];

  // A few shared local events for each of the suggested stories. The
  // reaction is chosen by the world, so even the opening can go four ways.
  const localNews = [
    [/mushroom.*umbrella|umbrella.*mushroom/i, "mushroom", "tiny umbrella",
      reactions(
        "a tiny umbrella with retirement plans. i’m looking at a whole pension fund on this log",
        "picture a mushroom on a beach under a much tinier mushroom",
        "sorry who said all the mushrooms are retiring on friday",
        "That’s why you only see them when it rains. They’ve gone part-time."
      ),
      reactions(
        "Just saw an ant wait out the rain under one. No charge, apparently.",
        "Opening a little retirement village in a hollow log. Every room has a damp view.",
        "wait the ants have to start paying rent for the umbrellas?",
        "You work your whole life keeping strangers dry. You deserve a little sun."
      ),
      reactions(
        "found a mushroom with its feet up on a pine cone. you were right",
        "made the retiring mushrooms a gold watch small enough to wear round the stem",
        "heard the whole forest is closed for a leaving party",
        "I hope they still come back for the first rain. Just to see everyone."
      )],
    [/rain.*(?:song|remember|sing)|sky.*remember.*song/i, "rain", "remember a song",
      reactions(
        "yes. listen to the bit on the drainpipe. it almost has the tune",
        "somebody get a bucket under that chorus before we lose it",
        "wait the sky forgot the words to its own song?",
        "That’s why it starts with a few little taps. It’s finding the key."
      ),
      reactions(
        "the same four notes on my window too. i wish i could help",
        "a duet between a tin roof and the one loose gutter on our street",
        "they’re saying thunder is somebody upstairs moving the piano",
        "Somebody down here must know the next line. Try humming out the window."
      ),
      reactions(
        "it remembered!! you can hear the whole thing in the puddles",
        "recorded the last verse on a row of half-full glasses",
        "the forecast says they’re doing an encore all weekend?",
        "I think it stopped raining because somebody finally sang along."
      )],
    [/vending machine|snack machine/i, "vending machine", "misses me",
      reactions(
        "mine lights up when i walk by too. even when i don’t have any change",
        "love letter from a vending machine, signed in little spirals",
        "the vending machine’s been asking about you by NAME?",
        "Of course it misses you. You’re the only one who waits for the second clunk."
      ),
      reactions(
        "i saw it keep your favorite snack right there in B7",
        "press B7 for crisps, B8 for a long talk about where we went wrong",
        "who put a little RESERVED sign on the last bag in B7",
        "Maybe the coin that keeps coming back is an excuse to see you again."
      ),
      reactions(
        "just walked past. it’s still got the light on for you",
        "two cans fell out holding hands. that’s the whole movie",
        "someone’s left a bunch of flowers in the change tray??",
        "It doesn’t want your money. Just lean against it for a minute."
      )],
    [/train.*(?:wave|goodbye)|(?:wave|goodbye).*train/i, "train", "wave goodbye",
      reactions(
        "yes please. i’d buy a ticket just to wave at somebody who wasn’t expecting it",
        "a train that goes round the block once so you can get the goodbye right",
        "are they really building a whole station just for goodbyes?",
        "The best bit of a journey is the ten seconds you can still see each other."
      ),
      reactions(
        "all window seats. exactly like you said.",
        "the last carriage is just a giant white handkerchief",
        "i heard the driver has to wave back at every single person",
        "I think some people go to the platform just to be in the background of a goodbye."
      ),
      reactions(
        "i waved at a stranger on the train today and they did the two-handed wave back",
        "return ticket includes one person waiting for you when you get home",
        "why did nobody tell me the waving train never actually leaves",
        "Everyone stayed on the platform after it left. That’s the bit I’ll remember."
      )],
    [/cloud.*mountain|mountain.*cloud/i, "clouds", "on their day off",
      reactions(
        "mountains on their day off. i can see one lying on its back right now",
        "a little out-of-office sign where the mountain used to be. back when it rains",
        "wait the mountains get weekends off now?",
        "That explains the snow. They forgot to take their hats off."
      ),
      reactions(
        "look at that one over the park. still got the exact shape of the peak",
        "postcard from a cloud: finally got to see what’s on the other side of me",
        "apparently the hikers have to come back monday. the path’s floating away",
        "I think a mountain deserves a day where nobody tries to get on top of it."
      ),
      reactions(
        "cloud’s back over the ridge now. hope it had a good day",
        "the mountain came back with a little airplane trail as a souvenir",
        "i heard the hills are taking next week off too",
        "I bet the valley missed having someone to echo with."
      )],
    [/librar.*dream|dream.*librar/i, "library", "lending out dreams",
      reactions(
        "oh i would absolutely take out a dream. something short for the bus home",
        "a little stamp inside your eyelid that says DUE BACK BEFORE BREAKFAST",
        "hang on we’re supposed to RETURN the dreams?",
        "That’s why you forget them when you wake up. Somebody else has a hold."
      ),
      reactions(
        "found the dream section. it’s on a floor that wasn’t there yesterday",
        "new shelf for dreams where you can fly but only a few inches off the ground",
        "there’s a six-month wait for the one where your teeth stay in?",
        "I bet a familiar face in a dream is just the last person who borrowed it."
      ),
      reactions(
        "got my old dream back. somebody had folded down my favorite part",
        "I slipped a note in mine for the next sleeper. Take the blue door.",
        "you can renew the dream by hitting snooze??",
        "Somebody returned the dream with a kinder ending. I hope they leave it that way."
      )],
    [/toast.*(?:map|ocean)|(?:map|ocean).*toast/i, "toaster", "maps of the ocean",
      reactions(
        "just checked my toast. little coastline right along the crust",
        "treasure map where X marks the exact spot for the butter",
        "your toaster has been to sea??",
        "The crumbs are islands. You have to stop shaking the tray."
      ),
      reactions(
        "second slice has the other half of the bay. they line up perfectly",
        "i’m launching a little pat of butter from the port of breakfast",
        "the toaster’s been put in charge of navigation?",
        "A map you can eat makes sense if you’re going somewhere you can’t come back from."
      ),
      reactions(
        "followed the map. i can hear the waves from here",
        "sent a postcard home on a very lightly toasted slice",
        "heard the whole bakery’s setting sail at dawn",
        "I think the toaster wants to go home. Let it see the sea once."
      )],
    [/ghost.*librar|librar.*ghost/i, "ghost", "library card",
      reactions(
        "good question. the card’s easy. it’s the proof of address i’m worried about",
        "library card with a little empty square where the photo should be",
        "wait are ghosts banned from the library unless they bring a body",
        "A ghost who haunts the library is technically a resident."
      ),
      reactions(
        "asked at the desk. they said a gravestone counts as two forms of ID",
        "a little bell at the returns desk that only rings for invisible hands",
        "apparently you can borrow a ghost now if you have a library card",
        "Every library has a ghost. Who else do you think keeps going shhh?"
      ),
      reactions(
        "saw the card. lovely signature, all the way through the desk",
        "new reading group at midnight. bring a book you didn’t get to finish",
        "the ghost has 134 years of late fees??",
        "Maybe the unfinished book was the whole reason for coming back."
      )],
    [/pigeon.*(?:map|transit|train)|transit.*pigeon/i, "pigeons", "public transit map",
      reactions(
        "followed a pigeon to the right platform twice this week. i believe you",
        "pigeon transit map where the stops are named after what fell on the ground there",
        "are the pigeons running the buses now",
        "That little head bob is them checking the timetable."
      ),
      reactions(
        "watched one change lines at the bakery without breaking stride",
        "next stop: Half a Pretzel. change here for Bench With Regular Old Man",
        "i heard pigeons ride free if they show both feet",
        "The pigeons know every shortcut because they’ve seen the map from above."
      ),
      reactions(
        "got home nine minutes early following that bird. thank you",
        "printed the map on a cracker. very bad decision in hindsight",
        "the entire pigeon line is delayed by one really good chip?",
        "It waited at the corner until I caught up. I think it knew I was lost."
      )],
    [/soup.*spoon|spoon.*soup/i, "soup", "favorite spoon",
      reactions(
        "yes and tomato soup’s favorite is the slightly bent one with the flowers",
        "a dating show where five spoons have to carry the same pea across the room",
        "wait is the soup choosing the cutlery now",
        "Of course soup has a favorite spoon. You have a favorite mug."
      ),
      reactions(
        "tried the wrong spoon. the soup went very still",
        "little velvet case for the spoon so it can travel with the soup",
        "i heard the ladle found out and took it really badly",
        "It’s the spoon that stays when the bowl is nearly empty."
      ),
      reactions(
        "put them back together and the soup got warm again",
        "wedding at noon. the fork’s giving a speech and the napkin’s already crying",
        "the spoon’s been seeing another soup on thursdays??",
        "I washed that spoon by hand tonight. It felt important."
      )],
    [/tree.*(?:clap|applaud)|(?:clap|applaud).*tree/i, "trees", "trees to applaud",
      reactions(
        "walked past the park and got a standing ovation just for getting outside",
        "one whole avenue doing a slow clap every time the bus arrives on time",
        "who’s teaching the trees to ask for an encore",
        "That’s why the wind goes down the whole street. It’s taking a bow."
      ),
      reactions(
        "heard the little one outside my window practicing with just two leaves",
        "the willows are doing jazz hands. someone please film this",
        "apparently the park is sold out for the first windy day",
        "I think the trees have always wanted to thank the birds for the music."
      ),
      reactions(
        "they’re still clapping. i’ve taken three bows and i need to go home",
        "pressed two leaves in a book so i can keep a little bit of applause",
        "i heard the forest has started doing requests",
        "I’m going to clap back before autumn. They should hear it too."
      )],
    [/ocean.*(?:fan|computer)|computer.*ocean/i, "ocean", "computer fan",
      reactions(
        "put my ear to a shell. definitely a fan, and it’s working very hard",
        "a loading bar made of little waves that keeps starting over on the beach",
        "wait the whole ocean is cooling ONE computer?",
        "That explains why the sea gets louder when I open too many tabs."
      ),
      reactions(
        "there’s a little click between waves. i hear it now",
        "imagine trying to untangle the cable at the bottom of the atlantic",
        "apparently low tide is when they take the cover off to clean it",
        "All that blue. Somewhere under there a screen must be asleep."
      ),
      reactions(
        "closed a few tabs and it went quiet for a second. you were right",
        "made a desktop background of the sea trying to remember its password",
        "who left a single unsaved document running under the ocean",
        "I think we should let the ocean cool down for a while."
      )]
  ];

  // Each room has its own way of passing a story round. These also give
  // a third-time poster somewhere to take the joke beyond their own bio.
  const chatter = [
    reactions(
      "both banks of the pond are saying it now. you can hear one side start before the other finishes. {tag}",
      "we wrote “{word}” on a leaf and set it loose. somebody downstream draw the next panel",
      "when did the picnic turn into an emergency meeting about “{word}”",
      "the pond held still for a whole minute when you said that. we should probably listen."
    ),
    reactions(
      "for everyone on the night shift who missed it the first time: “{bit}”",
      "you can hear “{word}” on the little station between stations if you turn the dial very slowly",
      "i fell asleep for FIVE minutes and now we’re calling it “{rumor}”?",
      "at this hour you’re down to the people who really mean it. {tag}"
    ),
    reactions(
      "Found the original behind the counter. “{original}”",
      "Filed under {tag} between Lost Keys and Found Opportunities. Someone drew a star on the tab.",
      "Apparently “{rumor}” is official. There’s a laminated sign and everything.",
      "Nobody’s come to claim “{word}” yet. I think it belongs to all of us."
    ),
    reactions(
      "We’re passing this down the long table. So far even the picky eaters agree. {tag}",
      "Wrote “{word}” on the back of a receipt. It’s a whole comic strip by the time it gets back to me.",
      "Something got lost between the counter and the kitchen. They’re yelling “{rumor}” in there.",
      "They’ve stacked all the chairs around us and we’re still here talking about “{word}”."
    )
  ];

  const responses = {
    echo: reactions(
      "the way you picked out “{bit}”. that was my favorite bit too",
      "if you and i both say it a little out of time it sounds like a train starting up",
      "hang on {name}, i heard “{rumor}”. are we reading the same thing",
      "It sounds different coming from you, {name}. I think I believe it now."
    ),
    remix: reactions(
      "ok i’ve had your version stuck in my head all day. please make another",
      "can i borrow that idea for about three minutes and give it back slightly louder",
      "wait that was a joke? i’ve already told everyone about “{rumor}”",
      "There’s more truth in your version than anyone wants to admit, {name}."
    ),
    misquote: reactions(
      "went back to check. the first post was “{original}” how did we get here",
      "we should put the original in one ear and your version in the other",
      "no no {name} it gets weirder. now i’m hearing “{rumor}”",
      "I was there when it changed, {name}. I still like your version best."
    ),
    belief: reactions(
      "thought i was the only one. it’s a relief to hear you say it, {name}",
      "putting that on a little badge so we can recognize each other in public",
      "so you’re saying “{rumor}”? i have to sit down",
      "You know what, {name}? I’ve been looking for a reason to believe that all week."
    )
  };

  // In the second wave, a regular may reply to their own earlier branch.
  // Leave them a new line even when their reaction hasn't changed.
  const secondSet = [
    reactions(
      "i see it too. look at the little tiles of light on everybody’s faces",
      "moonwalk except you’re slowly backing out of a conversation at a party",
      "the guest list just says EVERYONE? even the people who can’t dance?",
      "I think it was waiting for one person to start. Look at it go."
    ),
    reactions(
      "friday at moonrise. yes. i’m the one waving both arms by the door",
      "hang a little moon in every room so nobody has to dance in the middle",
      "who told the moon it had to bring a plus one? now there’s a tide in the hallway",
      "I bet the moon used to practice in the reflection of a very still lake."
    ),
    reactions(
      "just heard that same beat through the soles of my shoes. good work everyone",
      "here comes the quiet bit where all you can hear is shoes on the floor",
      "did somebody really request a slow dance with the entire planet",
      "The moon’s keeping time for us. That’s why nobody’s looked at a clock."
    ),
    reactions(
      "yeah the whole place went silver for a second. i saw it too.",
      "the stars do the backing vocals but they’re a few light years late",
      "apparently they’ve run out of floor. we’re dancing on the ceiling now",
      "Maybe the clouds have been standing guard this whole time."
    ),
    reactions(
      "the moon finally came out from behind the speaker. everybody be cool",
      "i’m cutting a little record with a dark side and a slightly less dark side",
      "wait that wasn’t the disco ball? that was the moon’s earring?",
      "There’s a point in every good night when you forget to be shy."
    ),
    reactions(
      "yes to one more song. tell the sun we’ll only be a minute",
      "somebody put a little echo on that last laugh so it goes all the way round the world",
      "is it true the sun’s outside waiting to pick the moon up",
      "It takes a lot of nerve to be the brightest thing in the room."
    ),
    reactions(
      "still dancing. even the people who came to hold everybody’s coats",
      "an entire song made from the little squeak when two people dance too close",
      "apparently sunrise is postponed until we find the moon’s other shoe",
      "We’re all going to remember this slightly differently. I like that."
    )
  ];

  const closingRumors = [
    "wait the moon’s doing a secret second set in the next time zone?",
    "i heard the sun’s on the door now and it’s checking everyone for glitter",
    "who said the disco ball has to be back at the rental place by dawn",
    "they’re turning this place into a breakfast club in five minutes??",
    "hold on. same time next month? the moon asked for us by NAME?"
  ];

  const closingMixes = [
    "last song is just the whole room singing the part we only know as la la la",
    "made a little constellation out of all the lights switching on across town",
    "lunar house (coat check edit) with the clack of a hundred empty hangers",
    "cut a tiny crescent out of the ticket stub. now you can take the moon home",
    "credits roll over an empty dance floor. one little patch of moonlight still spinning."
  ];

  const lastDance = [null,
    "field notes from the pond: tonight even the duck stayed up past bedtime",
    "someone left the sound of the whole party on my machine. saving that one",
    "it’s fine. the moon can stay on my windowsill till the first bus.",
    "Found a little silver sequin in the flowerbed. Planted it just in case.",
    "Power saving mode activated. Left one small light on for the walk home.",
    "Sun’s coming up. First tray out of the oven is all little crescents.",
    "anyone missing a jacket?? i’ve got seventeen and one is full of stars",
    "To the little lunar nightclub. May it open again every night.",
    "Last call for the night train. The moon has requested a window seat.",
    "the bass has stopped and the roots are still humming along",
    "I’ve never seen the moon stay out this late. Give us a little more time.",
    "walked everybody home. the moon followed me all the way back",
    "last song for the moon. everybody else go get your coats nice and slow",
    "Saved every blurry picture. Especially the blurry ones.",
    "they left separately but look at the water. the tide’s walking the moon home",
    "Just reached the dance floor. Oh. Would someone put the music back on?",
    "Closing the till. Came up one moon short. Keep it.",
    "The spell wore off at dawn. The moon kept dancing anyway.",
    "Earth guide, final note: even a shy moon gets asked to dance.",
    "stayed till the end to light the way out. the moon said thanks really quietly"
  ];

  // Give each story one opening, a development and a payoff. Even if
  // several people echo the same post, they don't repeat the punchline.
  function localLine(scene, turn, kind) {
    if (!scene) return;
    const [, , , opening, middle, ending] = scene;
    const beat = turn === 1 ? opening : turn === 9 ? middle : turn === 30 ? ending : null;
    return beat?.[kind];
  }

  // Keep the text a pure function of the post. Replaying a fork must never
  // consume another timeline's jokes or change the world's random sequence.
  function clip(text, limit) {
    const chars = Array.from(text);
    if (chars.length <= limit) return text;
    const head = chars.slice(0, limit - 1).join("");
    const whole = head.replace(/\s+\S*$/u, "");
    return (whole.length >= head.length * 0.6 ? whole : head) + "…";
  }

  // The graph tracks keywords, which needn't be adjacent in the sentence.
  // Use a continuous stretch of the actual sentence when quoting someone.
  function fragments(source, topic, phrase, parent, tag, scene) {
    const subject = String(topic || "").trim();
    const lower = source.toLowerCase();
    const adjacent = lower.includes(subject.toLowerCase());
    const focus = scene && lower.includes(scene[1]) ? scene[1] : adjacent ? subject : subject.split(/\s+/u)[0];
    const word = clip((subject === "the signal" && !adjacent ? source : focus) || source || "this", 24);
    const original = clip(source, 58);
    const changed = phrase && !source.startsWith(phrase.replace(/…$/u, ""));
    const rumor = changed && subject ? phrase.replace(subject, () => word) : phrase || original;
    const quote = changed ? clip(rumor, 52) : original;
    const quoted = parent.text?.match(/“([^”]+)”/u)?.[1];
    const last = scene && lower.includes(scene[2]) ? scene[2]
      : source.replace(/[.!?…]+$/u, "").split(/\s+/u).slice(-3).join(" ");
    const bit = clip(quoted || (changed ? rumor : last) || word, 34);
    const file = word.replace(/\s+/gu, "_").toLowerCase();
    const name = parent.name || people[parent.id]?.name || "you";
    return { word, original, quote, rumor: clip(rumor, 46), bit, file, tag: tag || "#" + file, name };
  }

  function write({ id, kind, seed, topic, phrase, parent = {}, turn = 1, variant = 0, repeat, friend, rival, tag }) {
    if (!id) return seed;
    const source = String(seed || "").replace(/\s+/gu, " ").trim();
    const scene = localNews.find(([cue]) => cue.test(source));
    const fields = fragments(source, topic, phrase, parent, tag, scene);
    const options = voices[id][kind];
    const moon = /\bmoon\b/i.test(source) && /\bdisco ball\b/i.test(source);
    const branch = (variant + turn + id) % 10;
    let pattern = options[repeat ? 2 : variant % 2];
    if (moon) {
      const encore = repeat && secondSet[turn - 21];
      pattern = (encore && (id > 14 || branch < 5) ? encore : lunar[id])[kind];
    }
    if (parent.id && parent.id !== id && !moon) {
      if (branch === 0 || (repeat && branch === 8)) pattern = chatter[people[id].circle][kind];
      if (branch === 1 || branch === 2) pattern = responses[parent.kind]?.[kind] || pattern;
    }
    if (parent.id && branch < (moon ? 4 : 7)) {
      const thread = (moon ? lunarThreads : threads).find(([cue]) => cue.test(parent.text));
      const response = thread?.[1][kind];
      if (response && response !== parent.text) pattern = response;
    }
    if (!moon) {
      if (friend && kind === "echo") pattern = ties[id][0];
      if (rival && kind === "misquote") pattern = ties[id][1];
      pattern = localLine(scene, turn, kind) || pattern;
    } else if (turn >= 28 && turn <= 32) {
      if (kind === "misquote") pattern = closingRumors[turn - 28];
      else if (kind === "remix") pattern = closingMixes[turn - 28];
      else pattern = lastDance[id];
    }
    const render = line => line.replace(/\{(\w+)\}/g, (_, key) => fields[key]);
    const text = render(pattern);
    if (text !== parent.text) return text;
    return render(options.find(line => render(line) !== text) || options[0]);
  }

  globalThis.Cast = { people, circles, write };
})();

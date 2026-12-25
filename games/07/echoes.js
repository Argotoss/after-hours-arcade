'use strict'

// Crew order follows people in world.js. Each line is read from the current save.
const Echoes = (() => {
  const found = (s, stop) => s.records.includes(route[stop].name)

  const voices = [
    function iona(s, f) {
      if (f.peach) {
        if (f.song || f.bench) return 'I turned the pot round twice today. That little head keeps turning back to the sea.'
        if (found(s, 2)) return 'All those seeds sleeping in the vault, and here’s mine with its elbows out, taking up a whole tray.'
        return 'Kit wants a birthday for the tree. Do we count from the day it sprouted or the day we made room?'
      }
      if (f.onions) {
        if (f.post || f.pockets) return 'Will you undo this button for me? There’s a root through the buttonhole.'
        if (found(s, 2)) return 'All that machinery to keep a seed asleep. I woke mine up by carrying it round in my mouth.'
        return 'My cuff’s a fair little greenhouse, as it turns out. I have to sleep on my other side.'
      }
      if (f.rations) return 'Cut the bread thick on one end. A thin slice all the way across feels like a telling-off.'
      if (f.signal) return 'You know what I miss about keeping supper warm? The bit where you hear the gate click.'
      if (f.silence) return 'I left a patch of glass for Kit when I wiped the windows. Right over the beans, where his house is.'
      return 'Gran tied a little bell to the first peach every summer. Mum and I slept under the tree to hear it fall.'
    },
    function kit(s, f) {
      if (found(s, 4)) return 'She knew Hal’s voice straight off. I wish I’d asked if he still whistles when he says an S.'
      if (f.pockets) return 'Nell put the letter I wrote Hal in my own pocket. Reckon she expects me to hand it over myself.'
      if (f.post) return 'I wrote Hal half a page about a loose screw. We never were much good at saying we missed each other.'
      if (f.peach) return 'I can make Iona a bell out of a thimble and a nut. How long do you reckon Nell can go without a thimble?'
      if (f.onions && isBonded(s, 0, 1)) return 'I stitched Iona a pocket that’ll hold a whole fistful of soil. Don’t tell her till I get the lining in.'
      if (f.signal) return 'Did you catch that gap before the third flash? Hal always did like to make me sweat.'
      if (f.silence) return 'If you breathe on the window you can still see the roof. I got the chimney on the wrong side, though.'
      return 'Hal’s my twin, nine minutes younger. He says I went out first to see if it was safe.'
    },
    function mara(s, f) {
      if (f.song) return 'My mother swore there were only eleven verses. Where did my daughter learn the one about the vicar?'
      if (f.bench) return 'Give that coupling a tap with your spoon. There’s the first note of the old ferry song.'
      if (found(s, 3)) return 'Twelve towns on that map and I know a lullaby for each. What a long night that’d be.'
      if (f.bath) return 'First time I’ve washed my girl’s hair in twenty years and she still shuts her eyes before I pick up the jug.'
      if (f.insulation) return 'Sol sewed her first letter on that flag. Crooked as a fishhook, and I’ll thank you to leave it so.'
      if (f.dry) return 'I can sleep on a coal sack, love. I spent half my life on a bench with a sleeping child across my knees.'
      return 'My mother could bring the ferry in blind. I’d sing into the fog and she’d steer by the echo.'
    },
    function sol(s, f) {
      if (f.song) return 'Gran taught me that extra verse in strict confidence. I lasted twenty years.'
      if (f.bench) return 'The pitch changes as the metal cools. Mum can hear half a degree, though she’ll swear she can’t do sums.'
      if (f.post) return 'My tide book starts in Gran’s handwriting. On page twelve the numbers go wobbly and the writing’s mine.'
      if (found(s, 1)) return 'Gran took the soundings at Rook. If she’d known they’d be printed on a chart she’d have used her good pen.'
      if (f.bath) return 'Six baths, one tub, half a bar of soap. I’m down to carving sparrows.'
      if (f.insulation) return 'Blue flag meant a baby born aboard. According to the boiler we’ve had nine since breakfast.'
      if (f.dry) return 'Mum’s right about the water. If you repeat that, I’ll deny it under oath.'
      return 'Mara’s my mum. She still calls me Minnow, although I’ve explained it’s Doctor Minnow now.'
    },
    function bram(s, f) {
      if (f.bench) return 'Ran my thumb round that joint twice looking for the seam. I’d hire the lot of you.'
      if (f.post) return 'Ada’s drawn the plant to scale, right down to the bolt holes. I taught her that on the back of a shopping list.'
      if (f.pockets) return 'Addressing a letter to my daughter took a minute. Signing it took most of the watch.'
      if (f.truth) return 'I used to read those needles left to right. Now I start with the one that feeds my girl’s street.'
      if (f.secret) return 'I’ve rehearsed it a dozen times. It’s the bit after I finish talking that worries me.'
      if (found(s, 0)) return 'Dad used to enter tomorrow’s trains in pencil. That entry’s in ink.'
      return 'Dad marked his work with a star. I stamp a sun and my girl Ada does a neat little crescent moon.'
    },
    function nell(s, f) {
      if (f.post) return 'See that smudge beside the stamps? Somebody put a baby’s thumb to the ink pad for me.'
      if (f.pockets) return 'I’ve made a map of the mail, just in case. The whole west bank is in Bram’s left pocket.'
      if (f.truth) return 'Bram said nine thousand. I told him we could manage one name a night.'
      if (f.secret) return 'If Bram asks for something to help him sleep, send him over. I’ve got two chairs and all night.'
      if (f.peach) return 'Has anyone seen my thimble? The little note in its place says I can have it back in five years.'
      if (f.bath) return 'Six clean ears on each side of the table. I’ll put that down as a very good day.'
      return 'Gran delivered the post and Mum delivered babies. I’m the fool who said yes to both.'
    }
  ]

  const resting = [
    'Wake me if the frost gets inside the glass. The leaves go black so quietly.',
    'If there’s a lit window, wake me up. Even if it’s only the moon in the glass.',
    'All these years singing other people to sleep and I can’t keep my eyes open past the first line.',
    'I counted the same drop three times. I’m fairly sure it was the same drop.',
    'Leave the door open a crack. I sleep better if I can hear the bearings.',
    'I’ve written myself a prescription for a long lie-down. For once I intend to follow medical advice.'
  ]

  // At a stop, bonded crewmates in the same car tell two sides of one story.
  const exchanges = {
    '0-1': [
      'Kit asked if two stones off one tree would grow up alike. I let him go on believing we were talking about peaches.',
      'Iona says two trees can grow a mile apart and still blossom on the same day. Funny the things you want to hear.'
    ],
    '0-2': [
      'I told Mara the beans lean towards her when she sings. You should see how straight she stands.',
      'Iona’s got me singing to the beans now. Two rows of them and only one ever bows.'
    ],
    '0-3': [
      'I asked Sol for a bit of rain. She’s gone off with a nail and a perfectly good tin.',
      'Thirty pinholes in a tin, held a yard over Iona’s lettuces. Closest I can get to a summer shower.'
    ],
    '0-4': [
      'Bram says a root can split a rail. You should hear the respect in his voice.',
      'Iona’s got a shoot coming straight through a rivet hole. I’ve put the spare rivet away.'
    ],
    '0-5': [
      'Nell had six empty pill bottles on the sill. I couldn’t just leave them there.',
      'Iona’s peas have taken over my medicine chest. I’ve filed them under P.'
    ],
    '1-2': [
      'Mara taught me to whistle through two fingers. I’m allowed to practise after Nell gets up.',
      'Kit’s learnt the ferry whistle. Every time he does it I reach for a rope.'
    ],
    '1-3': [
      'Sol made us two little soap birds. You can tell which one’s Hal because he’s got the bigger beak.',
      'Two wrens for Kit, identical to the last feather. He knew which was his brother before I’d finished the tails.'
    ],
    '1-4': [
      'Bram reckons I’m ready to put my mark on a job. Can’t decide between a comet and a little screw.',
      'Kit’s choosing a maker’s mark. I’ve kept him a space beside my sun.'
    ],
    '1-5': [
      'Nell says to write down what I’d say to Hal. I’m on page four and we’re still arguing.',
      'Kit asked how much postage goes on an argument. I told him it depends who started it.'
    ],
    '2-3': [
      'My Minnow ties her bowlines left-handed. I’d know my mother’s handiwork anywhere.',
      'Gran was left-handed. The knot Mum’s been trying to teach me for years is mine in a mirror.'
    ],
    '2-4': [
      'Bram once took the whole engine apart so I could get a breath in before the chorus.',
      'Had the stroke just right and Mara wanted it a shade slower. Something about needing to breathe.'
    ],
    '2-5': [
      'Nell’s writing my songs down for the children. How’s she going to spell the bit where I whistle?',
      'I’ve got every word of Mara’s songs down on paper. I’ve left a little wavy line for the whistle.'
    ],
    '3-4': [
      'Bram bet me a biscuit there was no leak. The biscuit got wet before either of us could eat it.',
      'Got a very small leak here. Sol puts it at roughly one biscuit an hour.'
    ],
    '3-5': [
      'Nell wants a bird small enough for an envelope. She’s very particular about the wings.',
      'Sol’s carving me a little flat swallow. I know a boy who’s never seen one.'
    ],
    '4-5': [
      'Nell asked for my worst gloves. I gave her the pair I keep for best.',
      'Once I put in the second palm, all that’s left of Bram’s old gloves will be his initials.'
    ]
  }

  function exchange(s, i) {
    if (s.step % 2) return ''
    const stop = s.step / 2 - 1
    // Let the crew member with a personal tie to a new discovery speak about it first.
    if (!stations[stop] || (stations[stop].voice === i && found(s, stop))) return ''
    const mate = s.crew.findIndex((p, j) => i !== j && p.car === s.crew[i].car && isBonded(s, i, j))
    return mate < 0 ? '' : exchanges[bondKey(i, mate)][i < mate ? 0 : 1]
  }

  function profile(s, i) {
    const p = s.crew[i]
    if (!p || !voices[i]) return ''
    if (p.car === 'berth' && p.tired >= 4) return resting[i]
    return exchange(s, i) || voices[i](s, s.flags)
  }

  const storyReplies = {
    signal: () => 'Kit teaches Iona the rest of the code. Four flashes mean “keep supper warm”.',
    silence: () => 'Nell lays a page of her prescription book against the glass and traces Kit’s house.',
    bath: () => '“Chin up, Minnow,” Mara says, pouring the rinse water. For a moment Sol is six again.',
    insulation: () => 'Mara leaves one patch of blue showing. Sol runs a finger over the crooked S she sewed there at seven.',
    dry: () => 'Sol folds a towel under Mara’s head. Before she can pull away, her mother catches her hand.',
    peach: s => s.flags.signal
      ? 'That night Kit flashes the lamp four times at the pot. Iona slips a warm saucer under it.'
      : 'Iona turns the label over and writes Kit’s name beside her own.',
    onions: s => isBonded(s, 0, 1)
      ? 'Under the table Kit slips Iona a spoonful of earth in a folded napkin.'
      : 'In the morning there are six onion ends rooting in a saucer on the sill.',
    truth: () => 'Nell opens her book at a blank page. “Start with your daughter,” she says, and hands Bram the pen.',
    secret: () => 'Bram writes his daughter’s name in the dust on the lid. He wipes it away when the door opens.',
    post: s => s.flags.truth
      ? 'Bram points to a little crescent on the plan. “That’s my daughter Ada’s mark.”'
      : 'Nell recognises the little moon on the plan. She leaves it folded open on Bram’s seat.',
    pockets: () => 'Nell buttons Bram’s coat for him. The envelope over his heart is addressed to Ada.',
    song: s => s.flags.bath
      ? 'Sol sings a verse she left out in the bath. Mara laughs so hard she has to sit down.'
      : 'Mara lets the high part go. Beside her, Sol is singing it in her grandmother’s voice.',
    bench: () => 'Mara strikes the coupling with a spoon. Across the carriage Sol hums the note back, dead on.'
  }

  // Only successful risks enter records. The station log distinguishes the other outcomes.
  const stations = [
    {
      voice: 4,
      risk: f => f.signal
        ? 'Kit finds three dots pencilled beside tomorrow’s date. He tears off the corner before Bram can turn the page.'
        : 'Bram rubs the date with a wet thumb. The ink is still fresh.',
      safe: 'One tin holds six peaches in syrup. Iona makes everyone describe the taste before she tries hers.',
      miss: 'By supper the cable has become an extra rung on the rear ladder, a foot below the last.',
      pass: 'Kit falls asleep against the window. Iona counts the houses for him.'
    },
    {
      voice: 3,
      risk: () => 'Sol knows the handwriting on the chart brought back from the relay. Her grandmother made her sevens like little flags.',
      safe: 'A green marble rolls out with the ice. Sol swears she dropped it through the ferry planks when she was five.',
      miss: 'For the rest of the watch, wet socks steam on the pipes and the whole carriage smells of lake mud.',
      pass: 'Mara shuts her eyes as the lake slips past. In her lap, her hands are tying the boat up.'
    },
    {
      voice: 0,
      risk: f => {
        if (f.peach) return 'Iona tips the peach tin towards the hum. “Hear your cousins singing, little one?”'
        if (f.onions) return 'Iona slips a finger under her cuff. “Too late to put you back to bed.”'
        return 'Iona hums the note of the freezer into her cupped hands. A white root peeks between her fingers.'
      },
      safe: 'Iona cuts the eyes from the potatoes before supper. Kit makes each one a little bed in a dented spoon.',
      miss: 'A twig has caught in the cable. Iona trims the broken end and stands it in a cup of water.',
      pass: 'Iona names the trees by the shape of their bare branches. Kit gets the last three right on his own.'
    },
    {
      voice: 2,
      risk: f => f.truth
        ? 'Bram finds Ada’s street on the map. Just round the corner, Nell pencils in the old maternity ward.'
        : 'Bram goes very still when the map comes out. This time he leaves the brass cover open.',
      safe: 'Bram wipes the soot off a bolt and finds a tiny star. His father still has work out here.',
      miss: 'Bram picks the hot strands apart with pliers. Nobody asks him to let go until his hands are steady.',
      pass: 'Ash settles on the windows. Bram draws a star, a sun and a little crescent in a row.'
    },
    {
      voice: 1,
      risk: () => 'When the call reaches the train, the child mistakes Kit for Hal. It takes him three tries to say, “I’m his twin.”',
      safe: 'The parcel is wrapped in a page from an old register. Nell reads out the names of four children she delivered.',
      miss: 'Kit winds the cable round the aerial. For a second the roll call comes through as clearly as a voice in the room.',
      pass: 'Nell listens until the names dissolve into static. Even in her sleep her hand goes on writing.'
    }
  ]

  function after(s) {
    if (s.event || s.step < 1 || s.step > 11) return ''
    if (s.step % 2) {
      const story = stories[(s.step - 1) / 2]
      const choice = story.choices.find(option => s.flags[option[3]])
      return choice ? storyReplies[choice[3]](s) : ''
    }
    const stop = s.step / 2 - 1
    const place = route[stop], replies = stations[stop]
    if (found(s, stop)) return replies.risk(s.flags)
    const prefix = place.name + ' · '
    const title = s.log?.find(([heading]) => heading.startsWith(prefix))?.[0]
    if (!title) return ''
    if (title === prefix + place.safe[0]) return replies.safe
    if (title === prefix + place.risk[0]) return replies.miss
    return replies.pass
  }

  // The ending screen supplies the names. The train can stop before the first story.
  const lastPages = {
    dark: [
      f => {
        if (f.peach) return 'Inside her coat, the earth in the tin is still warm. She lets Kit feel it with the back of his hand.'
        if (f.onions) return 'She sleeps with her wrist tucked under her chin. In her cuff the pale root grows another inch.'
        return 'Under her tongue, the stone is the one bit of the orchard she can keep warm.'
      },
      f => f.silence
        ? 'He draws the house again in the frost. This time he leaves the door open.'
        : 'He shutters the match with his hand three times. He gives the dark as long as it needs to answer.',
      () => 'She starts the song her mother saved for fog. By the second verse she can hear five people breathing in time.',
      (f, s) => f.dry && s.stock.water > 0
        ? 'The water they saved fills six little flasks. She tucks the warmest into her mother’s coat.'
        : 'She slips a soap wren into her mother’s fist. It comes back warm.',
      () => 'He taps his daughter’s workshop call down the rail. Long after the metal stops singing, he keeps his ear there.',
      () => 'Into her book goes the number of the nearest milepost. For the first time in four winters, all six have an address.'
    ],
    loop: [
      f => f.peach
        ? 'Five summers on, a thimble bell wakes the sleepers. Iona cuts the first peach into six.'
        : 'She plants the sprout at Orchard Nine. Each time the train comes round, someone has tied it to a taller stick.',
      (f, s) => {
        if (found(s, 4)) return 'At Radio Lark, Kit takes a call from his twin. The argument over who ought to have called first lasts nine glorious minutes.'
        if (f.signal) return 'On the next circuit Hal flashes four times. Kit spends the run back planning supper for seven.'
        return 'Every night Kit describes the house over the wire. One night a voice says, “You’ve got the chimney on the wrong side.”'
      },
      f => f.song
        ? 'At dusk she sings into the wire. Within a year the twelve towns have given her twelve new verses.'
        : 'On every bend the new coupling gives a low, true note. Mara takes her pitch from it and sings the night watch in.',
      f => f.insulation
        ? 'The night Sol gives birth to a daughter, Mara unpicks the blue pennant and flies it from the engine.'
        : 'A coil round the exhaust pipe heats the copper tub. She draws the first bath of the new run for her mother.',
      f => f.truth
        ? 'He teaches each new apprentice to read the needles. Ada calls up the trick questions from below.'
        : 'On the long curve back, Bram tells the crew what he hid. His daughter stays on the wire until he’s answered every question.',
      f => {
        if (f.post) return 'She moves her bunk beside the mail slot. Some nights the replies come so fast she hardly sleeps.'
        if (f.pockets) return 'Six pockets of mail go out on the next circuit. When the train comes round again, Nell needs a sack for the replies.'
        return 'On the second run she finally unties the bootlace. Her letters go down the line one at a time.'
      }
    ],
    shore: [
      f => {
        if (f.peach) return 'She plants her tree beside the schoolhouse. By the time her granddaughter starts school, the whole orchard is called Tomorrow.'
        if (f.onions) return 'She buries her cuff, seed and all, behind a wall of driftwood. The first peaches taste faintly of salt.'
        return 'In a sheltered patch behind the huts she plants the stone. The first peaches taste faintly of salt.'
      },
      (f, s) => f.signal || found(s, 4)
        ? 'He counts the faces coming up the shelter stairs until he reaches his own. For once neither twin has a word to say.'
        : 'He pins Nell’s tracing to the shelter stairs. A week later someone has moved the chimney and signed it Hal.',
      f => f.song
        ? 'The first ferry bears her mother’s name. A verse of the old song buys you a crossing.'
        : 'She hangs the coupling from a beam on the new pier. One clear note brings the boats home through the fog.',
      f => f.dry
        ? 'A stone bird marks the spring she finds above the beach. The first bucket goes straight into her mother’s tub.'
        : 'She digs a well above the tide line. By spring everyone on the beach knows the way to Doctor Minnow’s baths.',
      f => f.truth
        ? 'He and Ada raise the first roof together. From underneath you can see a crescent and a sun on every bolt.'
        : 'He starts an apology on the stairs. His daughter puts one end of a heavy beam in his hands and takes the other.',
      f => f.pockets
        ? 'Six coats hang on the clinic wall. One by one the people in her book come in for their letters.'
        : 'She delivers the first child on the beach. Her mother’s old medical bag becomes the town’s first postbox.'
    ],
    convoy: [
      (f,s) => {
        if(f.peach && helped(s,2,'basin'))return 'The gardeners build a glasshouse over the warm axle. Iona’s peach is the first tree in a wood planted by people from both trains.'
        if(f.peach)return 'A child rings the bell on the peach tree every time the tide changes. It takes three years for the bell to hang above her head.'
        return 'She unwraps the root from her cuff. On the first patch of shore the two crews clear together, she gives it room.'
      },
      (f,s) => {
        if(helped(s,1,'ridge'))return 'One of the children teaches him to grind a lens. Through his new lamp he sees three flashes from the far shore. Hal has beaten him home.'
        if(f.signal)return 'His brother comes down to the sea on a fish cart. Kit keeps waving his lantern long after Hal is close enough to shout.'
        return 'He builds a line of signal lamps from the cutting to the sea. One night he finds his twin halfway along, coming the other way.'
      },
      (f,s) => helped(s,3,'ridge')
        ? 'The furnace crew help her hang a copper kettle between the engines. When the tide turns, it whistles in harmony with the wheel.'
        : f.song?'Her ferry song becomes the harbour clock. The children know to run for supper at the third verse.':'She calls her new ferry The Coupling. It crosses the basin twice a day and costs one good story each way.',
      (f,s) => helped(s,1,'basin')
        ? 'The lighthouse keepers give her the old ferry chart. She and Mara mark the shoals where their boat once went aground, then sail past them together.'
        : 'She scratches the tide marks into the brass switchboard. Beside the very highest one she carves a tiny bird, its wings spread.',
      (f,s) => {
        if(helped(s,0,'ridge'))return 'The bridge mechanics cut a new pair of keys. Bram gives one to Ada. The other hangs beside a door that never has to be locked.'
        if(f.truth)return 'Ada stamps a small moon by each of the twelve needles. Bram stamps a sun beside it, and they take the first watch ashore together.'
        return 'He opens both brass covers and invites the children to look inside. He never puts the covers back.'
      },
      (f,s) => helped(s,4,'basin')
        ? 'A doctor from the tunnel takes the morning rounds. Nell spends the extra hour walking up the steps to deliver a letter in person.'
        : 'The first thing she writes on shore is a list of '+s.lifeline.survivors+' names. A week later every name has an address beside it.'
    ],
    tide: [
      f => f.peach
        ? 'The first child born under the tide lamps is six when Iona lifts her up to tie a bell to the first peach.'
        : 'She pots the sprout on the warm sill of the turbine hall. In time the tree grows through the roof.',
      (f, s) => {
        if (found(s, 4)) return 'At the sound of Hal’s voice, Kit drops the receiver. The child at Radio Lark has to introduce the twins all over again.'
        if (f.signal) return 'A lamp outside Kit’s window flashes twice, then once more. This time he can open the door himself.'
        return 'He wires a lamp above his workshop door. Every night he leaves it burning for his brother.'
      },
      f => f.song
        ? 'The first night ashore, Mara lies awake waiting for the pistons. Sol sings her to sleep.'
        : 'At flood tide the new coupling sings a low C. Mara sleeps best with the window open.',
      f => f.insulation
        ? 'She copies her grandmother’s tide tables onto the wall of the turbine hall. Above them she hangs a square of blue.'
        : 'She takes a dozen little soap birds down to the sea. For the first time she can watch them go.',
      f => f.truth
        ? 'He stamps a sun beside Ada’s moon on the turbine. It’s the first machine father and daughter have signed together.'
        : 'On the schoolroom wall he hangs the brass cover. He tells every class exactly what he kept under it.',
      f => {
        if (f.post) return 'A letter comes for Nell addressed to “The woman who caught me”. Inside is a careful drawing of two hands.'
        if (f.pockets) return 'She takes all six coats down in the lift. She comes back in her shirtsleeves with a sack of replies.'
        return 'She rides the first lift down with a bundle of letters. The bootlace comes back tied round a bundle of replies.'
      }
    ]
  }

  function helped(s,stop,lane){
    const visit=s.lifeline.history.find(h=>h.stop===stop)
    return visit && (visit.lane===lane?visit.people:visit.support)>0
  }
  function epilogue(s, i) {
    return lastPages[s.ending]?.[i]?.(s.flags, s) || ''
  }

  function conversation([a,b]){
    const lines=exchanges[bondKey(a,b)]
    return a<b?lines:[lines[1],lines[0]]
  }
  return {profile,after,epilogue,conversation}
})()
